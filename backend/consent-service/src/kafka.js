const { Kafka } = require('kafkajs');
const { kafkaProducedTotal } = require('./metrics');

// ── Kafka Client ──────────────────────────────────────────────────────────────
// KAFKA_BROKERS from env — comma-separated list of broker addresses
const kafka = new Kafka({
  clientId: 'consent-service',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  retry: {
    retries: 5,
    initialRetryTime: 1000, // ms between first retry
  },
});

const producer = kafka.producer();

async function connectProducer() {
  await producer.connect();
  console.log('[Kafka] Producer connected');
}

// ── Publish Event ─────────────────────────────────────────────────────────────
// topic     — Kafka topic name (e.g. 'consent.updated')
// payload   — the full event object (will be JSON-serialised as the message value)
//
// The message KEY is the consentId.
// Using a key ensures all events for the same consent record always land on the
// same partition → events for one record are processed in order by consumers.
async function publishEvent(topic, payload) {
  await producer.send({
    topic,
    messages: [
      {
        key: payload.payload.consentId,
        value: JSON.stringify(payload),
        headers: {
          'event-type': payload.eventType,
          'source': payload.source,
        },
      },
    ],
  });
  kafkaProducedTotal.inc({ status: 'success' });
  console.log(`[Kafka] Published → topic="${topic}" eventId="${payload.eventId}"`);
}

module.exports = { connectProducer, publishEvent };
