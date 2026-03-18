const { Kafka } = require('kafkajs');
const { Dsr, ProcessedEvent, KafkaEventLog } = require('./db');
const { kafkaConsumedTotal, kafkaEventLinksTotal } = require('./metrics');

// ── Kafka Client ──────────────────────────────────────────────────────────────
const kafka = new Kafka({
  clientId: 'dsr-service',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  retry: {
    retries: 5,
    initialRetryTime: 1000,
  },
});

// ── Consumer ──────────────────────────────────────────────────────────────────
// groupId: All instances of dsr-service share this group ID.
//   → Kafka load-balances partitions across instances in the same group.
//   → If you scale to 2 replicas, each partition goes to one replica only (no double processing).
//
// fromBeginning: false
//   → On first start, consume only new messages (not the full event history).
//   → Set to true only if you need to replay historical events on fresh startup.
const consumer = kafka.consumer({
  groupId: 'dsr-service-group',
  sessionTimeout: 30000,
});

async function startConsumer() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'consent.updated', fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const event = JSON.parse(message.value.toString());
      console.log(`[Kafka] Received "${event.eventType}" | eventId=${event.eventId}`);

      // ── Step 1: Idempotency check ───────────────────────────────────────────
      // Try to insert the eventId into the processed_events collection.
      // If it already exists (MongoDB error code 11000 = duplicate key),
      // this event was already handled — skip processing.
      try {
        await ProcessedEvent.create({ eventId: event.eventId });
      } catch (err) {
        if (err.code === 11000) {
          console.log(`[Kafka] Duplicate event — already processed ${event.eventId}, skipping`);
          return;
        }
        throw err; // re-throw unexpected errors
      }

      // ── Step 2: Business logic ──────────────────────────────────────────────
      // When a consent is opted-out, check if there's a pending deletion DSR
      // for the same requester. If so, link the consent event to the DSR.
      // This simulates cross-service coordination via events (not direct HTTP calls).
      console.log(`[Kafka] Processing payload: status=${event.payload.status}, email=${event.payload.requesterEmail}`);
      let linkedDsrId = null;

      if (event.payload.status === 'opted-out' && event.payload.requesterEmail) {
        // Find the LATEST open request for this user (any type: deletion, access, opt-out, etc.)
        // This provides an 'automated signal' that the user is active and verifying their identity
        // via a consent change.
        const linkedDsr = await Dsr.findOne({
          requesterEmail: event.payload.requesterEmail,
          status: { $in: ['submitted', 'in-progress', 'awaiting-verification'] },
        }).sort({ createdAt: -1 });

        if (linkedDsr) {
          linkedDsr.linkedConsentId = event.payload.consentId;
          linkedDsr.notes += `\n[auto] Consent opted-out for category "${event.payload.category}" at ${event.timestamp}`;
          await linkedDsr.save();
          linkedDsrId = linkedDsr._id.toString();
          console.log(`[Kafka] Linked consent event to DSR ${linkedDsr._id} for ${event.payload.requesterEmail}`);
        } else {
          console.log(`[Kafka] No matching deletion DSR found for ${event.payload.requesterEmail}`);
        }
      }

      // ── Step 3: Audit log ───────────────────────────────────────────────────
      // Persist full event to KafkaEventLog so the Angular UI can display it.
      await KafkaEventLog.create({
        messageId:   event.eventId,
        topic:       'consent.updated',
        eventType:   event.eventType,
        content:     event.payload,
        linkedDsrId,
        receivedAt:  new Date(event.timestamp || Date.now()),
      });

      // ── Step 4: Metrics ────────────────────────────────────────────────────
      kafkaConsumedTotal.inc({ status: 'success' });
      if (linkedDsrId) kafkaEventLinksTotal.inc();
    },
  });

  console.log('[Kafka] Consumer running — listening to topic "consent.updated"');
}

module.exports = { startConsumer };
