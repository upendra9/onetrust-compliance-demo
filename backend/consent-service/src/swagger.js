'use strict';

const swaggerJsdoc = require('swagger-jsdoc');

// ── OpenAPI 3.0 definition ────────────────────────────────────────────────────

const definition = {
  openapi: '3.0.3',
  info: {
    title: 'Consent Service API',
    version: '1.0.0',
    description:
      'REST API for managing consent records. ' +
      'Implements a read-through Redis cache (responses include `source: "cache" | "db"`) ' +
      'and publishes `consent.updated` events to Kafka so the dsr-service can react to ' +
      'opt-out changes automatically.',
    contact: {
      name: 'OneTrust Platform Engineering',
      email: 'platform-eng@onetrust.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:3001',
      description: 'Local development',
    },
  ],
  tags: [
    {
      name: 'Consents',
      description: 'CRUD operations on consent records',
    },
  ],
  components: {
    schemas: {
      // ── Core domain model ────────────────────────────────────────────────────
      Consent: {
        type: 'object',
        description: 'A single consent record stored in MongoDB.',
        properties: {
          _id: {
            type: 'string',
            description: 'MongoDB ObjectId string.',
            example: '664a1f2e3c4b5d6e7f8a9b0c',
          },
          domain: {
            type: 'string',
            description: 'The domain this consent is associated with.',
            example: 'onetrust.com',
          },
          category: {
            type: 'string',
            description: 'The consent category (e.g. analytics, marketing).',
            example: 'analytics',
          },
          status: {
            type: 'string',
            enum: ['active', 'withdrawn', 'pending', 'opted-out'],
            description: 'Current lifecycle status of the consent.',
            example: 'active',
          },
          requesterEmail: {
            type: 'string',
            format: 'email',
            description: 'Email of the person who submitted or last modified the consent.',
            example: 'user@example.com',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'ISO 8601 timestamp — set by MongoDB on insert.',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'ISO 8601 timestamp — updated automatically by Mongoose.',
          },
        },
        required: ['domain', 'category', 'status'],
      },

      // ── Request bodies ───────────────────────────────────────────────────────
      CreateConsentBody: {
        type: 'object',
        description: 'Payload for creating a new consent record.',
        required: ['domain', 'category', 'status'],
        properties: {
          domain: { type: 'string', example: 'onetrust.com' },
          category: { type: 'string', example: 'marketing' },
          status: {
            type: 'string',
            enum: ['active', 'withdrawn', 'pending', 'opted-out'],
            example: 'active',
          },
          requesterEmail: {
            type: 'string',
            format: 'email',
            example: 'user@example.com',
          },
        },
      },

      UpdateConsentBody: {
        type: 'object',
        description:
          'Payload for updating a consent record. ' +
          'After saving the record a `consent.updated` Kafka event is published ' +
          'so downstream services (dsr-service) can react.',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: ['active', 'withdrawn', 'pending', 'opted-out'],
            example: 'opted-out',
          },
          domain: {
            type: 'string',
            description: 'Used to scope Redis cache invalidation. Defaults to "onetrust.com".',
            example: 'onetrust.com',
          },
          previousStatus: {
            type: 'string',
            enum: ['active', 'withdrawn', 'pending', 'opted-out'],
            description: 'Previous status included in the Kafka event payload for auditing.',
            example: 'active',
          },
          requesterEmail: {
            type: 'string',
            format: 'email',
            description: 'If supplied, the requesterEmail field on the record is also updated.',
            example: 'user@example.com',
          },
        },
      },

      // ── Response envelopes ───────────────────────────────────────────────────
      ConsentListResponse: {
        type: 'object',
        description: 'Paginated list response with cache-source indicator.',
        properties: {
          source: {
            type: 'string',
            enum: ['cache', 'db'],
            description: '"cache" when the result was served from Redis, "db" when fetched from MongoDB.',
            example: 'cache',
          },
          data: {
            type: 'array',
            items: { $ref: '#/components/schemas/Consent' },
          },
        },
        required: ['source', 'data'],
      },

      ConsentCountResponse: {
        type: 'object',
        description: 'Aggregate count response used by Dashboard KPI cards.',
        properties: {
          source: {
            type: 'string',
            enum: ['cache', 'db'],
            example: 'db',
          },
          active: {
            type: 'integer',
            description: 'Number of consents with status "active" for the queried domain.',
            example: 42,
          },
          total: {
            type: 'integer',
            description: 'Total number of consents for the queried domain.',
            example: 75,
          },
        },
        required: ['source', 'active', 'total'],
      },

      ConsentMutationResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { $ref: '#/components/schemas/Consent' },
        },
        required: ['success', 'data'],
      },

      DeleteConsentResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          deleted: {
            type: 'string',
            description: 'ID of the deleted consent record.',
            example: '664a1f2e3c4b5d6e7f8a9b0c',
          },
        },
        required: ['success', 'deleted'],
      },

      // ── Shared error shapes ──────────────────────────────────────────────────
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
    // ── GET /api/consents ────────────────────────────────────────────────────
    '/api/consents': {
      get: {
        tags: ['Consents'],
        summary: 'List consent records',
        description:
          'Returns all consent records for the given domain. ' +
          'Implements a **read-through Redis cache** — on a cache hit the response is ' +
          'returned immediately and `source` is `"cache"`. On a miss, MongoDB is queried, ' +
          'the result is written to Redis with a TTL, and `source` is `"db"`.',
        operationId: 'listConsents',
        parameters: [
          {
            name: 'domain',
            in: 'query',
            required: false,
            description: 'Filter by domain. Defaults to `onetrust.com`.',
            schema: { type: 'string', example: 'onetrust.com' },
          },
        ],
        responses: {
          200: {
            description: 'Consent list with cache-source indicator.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ConsentListResponse' },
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
        tags: ['Consents'],
        summary: 'Create a consent record',
        description:
          'Creates a new consent record and **invalidates the Redis cache** for the ' +
          'affected domain so the next list/count read reflects the new record.',
        operationId: 'createConsent',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateConsentBody' },
            },
          },
        },
        responses: {
          201: {
            description: 'Consent record created.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ConsentMutationResponse' },
              },
            },
          },
          409: {
            description: 'A consent record already exists for this domain + category combination.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { error: 'Consent record already exists for this domain+category' },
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

    // ── GET /api/consents/count ──────────────────────────────────────────────
    '/api/consents/count': {
      get: {
        tags: ['Consents'],
        summary: 'Get active and total consent counts',
        description:
          'Returns `{ source, active, total }` for the given domain. ' +
          'Cached with a short TTL because the Angular Dashboard polls this endpoint frequently.',
        operationId: 'getConsentCount',
        parameters: [
          {
            name: 'domain',
            in: 'query',
            required: false,
            description: 'Domain to count consents for. Defaults to `onetrust.com`.',
            schema: { type: 'string', example: 'onetrust.com' },
          },
        ],
        responses: {
          200: {
            description: 'Consent count summary.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ConsentCountResponse' },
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

    // ── PUT /api/consents/:id ────────────────────────────────────────────────
    '/api/consents/{id}': {
      put: {
        tags: ['Consents'],
        summary: 'Update a consent record',
        description:
          'Updates the status (and optionally `requesterEmail`) of an existing consent record. ' +
          'After saving:\n' +
          '1. Redis cache for the affected domain is invalidated.\n' +
          '2. A `consent.updated` event is published to Kafka — the dsr-service consumes ' +
          '   this event and may automatically link or create a DSR when the status is `opted-out`.',
        operationId: 'updateConsent',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            description: 'MongoDB ObjectId of the consent record.',
            schema: { type: 'string', example: '664a1f2e3c4b5d6e7f8a9b0c' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateConsentBody' },
            },
          },
        },
        responses: {
          200: {
            description: 'Consent record updated and Kafka event published.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ConsentMutationResponse' },
              },
            },
          },
          404: {
            description: 'Consent record not found.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { error: 'Consent record not found' },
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
      delete: {
        tags: ['Consents'],
        summary: 'Delete a consent record',
        description:
          'Permanently removes a consent record by ID and invalidates the Redis cache ' +
          'for the domain it belonged to.',
        operationId: 'deleteConsent',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            description: 'MongoDB ObjectId of the consent record to delete.',
            schema: { type: 'string', example: '664a1f2e3c4b5d6e7f8a9b0c' },
          },
        ],
        responses: {
          200: {
            description: 'Consent record deleted.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/DeleteConsentResponse' },
              },
            },
          },
          404: {
            description: 'Consent record not found.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { error: 'Consent record not found' },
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
// We supply the full spec via `definition` and pass no `apis` glob because all
// route annotations live here rather than as JSDoc comments on the route files.
const options = {
  definition,
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

// ── swagger-ui-express display options ───────────────────────────────────────
const swaggerUiOptions = {
  customSiteTitle: 'Consent Service API Docs',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'list',
    filter: true,
    tryItOutEnabled: true,
  },
};

module.exports = { swaggerSpec, swaggerUiOptions };
