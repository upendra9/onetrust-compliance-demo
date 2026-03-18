'use strict';

const swaggerJsdoc = require('swagger-jsdoc');

// ── OpenAPI 3.0 definition ────────────────────────────────────────────────────

const definition = {
  openapi: '3.0.3',
  info: {
    title: 'DSR Service API',
    version: '1.0.0',
    description:
      'REST API for managing Data Subject Requests (DSRs) under GDPR / CCPA. ' +
      'The service also exposes a read-only Kafka event log and a real-time ' +
      'notifications feed that the Angular frontend polls to surface actionable alerts. ' +
      'DSRs are automatically created or linked when the consent-service publishes a ' +
      '`consent.updated` event with status `opted-out`.',
    contact: {
      name: 'OneTrust Platform Engineering',
      email: 'platform-eng@onetrust.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:3002',
      description: 'Local development',
    },
  ],
  tags: [
    {
      name: 'DSRs',
      description: 'Data Subject Request lifecycle management',
    },
    {
      name: 'Events',
      description: 'Kafka event log — read-only audit trail of consumed events',
    },
    {
      name: 'Notifications',
      description: 'Aggregated compliance-activity notifications for the UI',
    },
  ],
  components: {
    schemas: {
      // ── Core domain model ────────────────────────────────────────────────────
      Dsr: {
        type: 'object',
        description: 'A single Data Subject Request record.',
        properties: {
          _id: {
            type: 'string',
            description: 'MongoDB ObjectId string.',
            example: '664b2a3c4d5e6f7a8b9c0d1e',
          },
          type: {
            type: 'string',
            enum: ['access', 'deletion', 'portability', 'rectification', 'opt-out'],
            description: 'The DSR type — maps to GDPR/CCPA right categories.',
            example: 'deletion',
          },
          requesterEmail: {
            type: 'string',
            format: 'email',
            example: 'subject@example.com',
          },
          requesterName: {
            type: 'string',
            example: 'Jane Doe',
          },
          status: {
            type: 'string',
            enum: ['submitted', 'in-progress', 'awaiting-verification', 'completed', 'rejected'],
            example: 'submitted',
          },
          notes: {
            type: 'string',
            description: 'Free-text notes about this request.',
            example: 'Please delete all personal data from analytics systems.',
          },
          dueDate: {
            type: 'string',
            format: 'date-time',
            description: 'GDPR compliance deadline. Defaults to 30 days from creation if not supplied.',
          },
          completedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Set automatically when status transitions to "completed".',
            nullable: true,
          },
          assignedTo: {
            type: 'string',
            description: 'Email or name of the staff member handling this DSR.',
            nullable: true,
            example: 'privacy-team@onetrust.com',
          },
          linkedConsentId: {
            type: 'string',
            description:
              'ObjectId of the consent record that triggered this DSR via Kafka ' +
              '(only present on opt-out DSRs created by the Kafka consumer).',
            nullable: true,
            example: '664a1f2e3c4b5d6e7f8a9b0c',
          },
        },
        required: ['type', 'requesterEmail', 'requesterName', 'status'],
      },

      // ── Kafka event log ──────────────────────────────────────────────────────
      KafkaEventLog: {
        type: 'object',
        description: 'A Kafka event persisted by the DSR service consumer for auditing.',
        properties: {
          _id: { type: 'string', example: '664c3b4d5e6f7a8b9c0d1e2f' },
          topic: {
            type: 'string',
            description: 'Kafka topic the event was received from.',
            example: 'consent.updated',
          },
          eventId: { type: 'string', example: 'evt-1716220800000-664a1f2e3c4b5d6e7f8a9b0c' },
          eventType: { type: 'string', example: 'consent.updated' },
          payload: {
            type: 'object',
            description: 'Raw event payload as stored from the Kafka message.',
            additionalProperties: true,
          },
          receivedAt: { type: 'string', format: 'date-time' },
          linkedDsrId: {
            type: 'string',
            nullable: true,
            description: 'If the event triggered a DSR, the DSR ObjectId is stored here.',
            example: '664b2a3c4d5e6f7a8b9c0d1e',
          },
        },
      },

      // ── Notification item ────────────────────────────────────────────────────
      Notification: {
        type: 'object',
        description: 'A single compliance-activity notification item.',
        properties: {
          id: {
            type: 'string',
            description:
              'Stable dedup key used by Angular to prevent the same toast firing twice. ' +
              'Format: `<type>:<entityId>` e.g. `new_dsr:664b2a3c…`',
            example: 'new_dsr:664b2a3c4d5e6f7a8b9c0d1e',
          },
          type: {
            type: 'string',
            enum: ['new_dsr', 'overdue_dsr', 'linked_event'],
            example: 'overdue_dsr',
          },
          severity: {
            type: 'string',
            enum: ['info', 'warning', 'success'],
            description: 'Maps to Angular NotificationService display methods.',
            example: 'warning',
          },
          message: {
            type: 'string',
            example: 'Overdue deletion request for subject@example.com',
          },
          entityId: {
            type: 'string',
            description: 'ObjectId of the DSR or Kafka event this notification references.',
            example: '664b2a3c4d5e6f7a8b9c0d1e',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
        },
        required: ['id', 'type', 'severity', 'message', 'entityId', 'createdAt'],
      },

      // ── Request bodies ───────────────────────────────────────────────────────
      CreateDsrBody: {
        type: 'object',
        description: 'Payload for submitting a new Data Subject Request.',
        required: ['type', 'requesterEmail', 'requesterName'],
        properties: {
          type: {
            type: 'string',
            enum: ['access', 'deletion', 'portability', 'rectification', 'opt-out'],
            example: 'deletion',
          },
          requesterEmail: {
            type: 'string',
            format: 'email',
            example: 'subject@example.com',
          },
          requesterName: {
            type: 'string',
            example: 'Jane Doe',
          },
          notes: {
            type: 'string',
            example: 'Please delete all personal data.',
          },
          dueDate: {
            type: 'string',
            format: 'date-time',
            description: 'Compliance deadline. Defaults to 30 days from submission if omitted.',
          },
        },
      },

      UpdateDsrStatusBody: {
        type: 'object',
        description: 'Payload for updating DSR status. Sets `completedAt` automatically when status is `completed`.',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: ['submitted', 'in-progress', 'awaiting-verification', 'completed', 'rejected'],
            example: 'in-progress',
          },
          assignedTo: {
            type: 'string',
            description: 'Staff member assigned to handle this DSR.',
            example: 'privacy-team@onetrust.com',
          },
        },
      },

      // ── Response envelopes ───────────────────────────────────────────────────
      DsrListResponse: {
        type: 'array',
        description: 'Array of DSR records, sorted newest-first.',
        items: { $ref: '#/components/schemas/Dsr' },
      },

      DsrCountsResponse: {
        type: 'object',
        description: 'Aggregated DSR counts for Dashboard KPI cards.',
        properties: {
          open: {
            type: 'integer',
            description: 'DSRs with status submitted | in-progress | awaiting-verification.',
            example: 12,
          },
          overdue: {
            type: 'integer',
            description: 'Non-terminal DSRs whose dueDate is in the past.',
            example: 3,
          },
          total: {
            type: 'integer',
            description: 'Total number of DSRs across all statuses.',
            example: 45,
          },
        },
        required: ['open', 'overdue', 'total'],
      },

      DsrMutationResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { $ref: '#/components/schemas/Dsr' },
        },
        required: ['success', 'data'],
      },

      // ── Shared error shape ───────────────────────────────────────────────────
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Internal server error' },
        },
        required: ['error'],
      },
    },
  },
  paths: {
    // ── GET /api/dsrs ────────────────────────────────────────────────────────
    '/api/dsrs': {
      get: {
        tags: ['DSRs'],
        summary: 'List Data Subject Requests',
        description:
          'Returns all DSRs sorted newest-first. Optionally filter by `status`. ' +
          'No Redis caching — DSRs change on every status update so MongoDB reads are ' +
          'used directly.',
        operationId: 'listDsrs',
        parameters: [
          {
            name: 'status',
            in: 'query',
            required: false,
            description: 'Filter by DSR status.',
            schema: {
              type: 'string',
              enum: ['submitted', 'in-progress', 'awaiting-verification', 'completed', 'rejected'],
            },
          },
        ],
        responses: {
          200: {
            description: 'Array of DSR records.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/DsrListResponse' },
              },
            },
          },
          500: {
            description: 'Internal server error.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
      post: {
        tags: ['DSRs'],
        summary: 'Submit a new Data Subject Request',
        description:
          'Creates a new DSR. `dueDate` defaults to 30 days from submission if not provided, ' +
          'matching the GDPR response deadline. The initial `status` is always `submitted`.',
        operationId: 'createDsr',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateDsrBody' },
            },
          },
        },
        responses: {
          201: {
            description: 'DSR created successfully.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/DsrMutationResponse' },
              },
            },
          },
          500: {
            description: 'Internal server error.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },

    // ── GET /api/dsrs/counts ─────────────────────────────────────────────────
    '/api/dsrs/counts': {
      get: {
        tags: ['DSRs'],
        summary: 'Get DSR aggregate counts',
        description: 'Returns `{ open, overdue, total }` — used by the Angular Dashboard KPI cards.',
        operationId: 'getDsrCounts',
        responses: {
          200: {
            description: 'DSR count summary.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/DsrCountsResponse' },
              },
            },
          },
          500: {
            description: 'Internal server error.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },

    // ── PATCH /api/dsrs/:id/status ───────────────────────────────────────────
    '/api/dsrs/{id}/status': {
      patch: {
        tags: ['DSRs'],
        summary: 'Update DSR status',
        description:
          'Transitions a DSR to a new status. When `status` is `completed`, ' +
          '`completedAt` is set automatically. Optionally assigns the DSR to a staff member.',
        operationId: 'updateDsrStatus',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            description: 'MongoDB ObjectId of the DSR.',
            schema: { type: 'string', example: '664b2a3c4d5e6f7a8b9c0d1e' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateDsrStatusBody' },
            },
          },
        },
        responses: {
          200: {
            description: 'DSR status updated.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/DsrMutationResponse' },
              },
            },
          },
          404: {
            description: 'DSR not found.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { error: 'DSR not found' },
              },
            },
          },
          500: {
            description: 'Internal server error.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },

    // ── GET /api/events ──────────────────────────────────────────────────────
    '/api/events': {
      get: {
        tags: ['Events'],
        summary: 'List Kafka event logs',
        description:
          'Returns the most recent Kafka events consumed by this service, newest-first. ' +
          'Used by the Angular UI to display the live event feed panel on the DSR page.',
        operationId: 'listEvents',
        parameters: [
          {
            name: 'limit',
            in: 'query',
            required: false,
            description: 'Maximum number of events to return. Default 50, max 200.',
            schema: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
          },
          {
            name: 'topic',
            in: 'query',
            required: false,
            description: 'Filter events by Kafka topic.',
            schema: { type: 'string', example: 'consent.updated' },
          },
        ],
        responses: {
          200: {
            description: 'Array of Kafka event log records.',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/KafkaEventLog' },
                },
              },
            },
          },
          500: {
            description: 'Internal server error.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },

    // ── GET /api/notifications ───────────────────────────────────────────────
    '/api/notifications': {
      get: {
        tags: ['Notifications'],
        summary: 'List compliance activity notifications',
        description:
          'Aggregates recent compliance activity into a unified notification list. ' +
          'Combines three sources:\n' +
          '- **new_dsr** — DSRs created within the `since` window\n' +
          '- **overdue_dsr** — Non-terminal DSRs whose `dueDate` is in the past\n' +
          '- **linked_event** — Kafka events that were linked to a DSR\n\n' +
          'The `id` field is a stable dedup key (`<type>:<entityId>`) the Angular frontend ' +
          'uses to avoid firing the same toast notification twice in a session.',
        operationId: 'listNotifications',
        parameters: [
          {
            name: 'since',
            in: 'query',
            required: false,
            description: 'ISO 8601 timestamp. Only events after this time are included. Defaults to last 24 hours.',
            schema: { type: 'string', format: 'date-time' },
          },
          {
            name: 'limit',
            in: 'query',
            required: false,
            description: 'Maximum number of notifications to return. Default 20, max 100.',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          },
        ],
        responses: {
          200: {
            description: 'Array of notification items sorted newest-first.',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Notification' },
                },
              },
            },
          },
          500: {
            description: 'Internal server error.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
  },
};

// ── swagger-jsdoc options ─────────────────────────────────────────────────────
const options = {
  definition,
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

// ── swagger-ui-express display options ───────────────────────────────────────
const swaggerUiOptions = {
  customSiteTitle: 'DSR Service API Docs',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'list',
    filter: true,
    tryItOutEnabled: true,
  },
};

module.exports = { swaggerSpec, swaggerUiOptions };
