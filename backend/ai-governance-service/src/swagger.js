'use strict';

const swaggerJsdoc = require('swagger-jsdoc');

// ── OpenAPI 3.0 definition ────────────────────────────────────────────────────

const definition = {
  openapi: '3.0.3',
  info: {
    title: 'AI Governance Service API',
    version: '1.0.0',
    description:
      'REST API for the AI Systems inventory and risk governance module. ' +
      'Tracks AI systems across the organisation, manages EU AI Act risk classifications ' +
      '(unacceptable / high / limited / minimal), and toggles guardrail status. ' +
      'Provides summary KPI data consumed by the Angular Dashboard.',
    contact: {
      name: 'OneTrust Platform Engineering',
      email: 'platform-eng@onetrust.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:3003',
      description: 'Local development',
    },
  ],
  tags: [
    {
      name: 'AI Systems',
      description: 'AI system inventory registration, risk assessment, and guardrail management',
    },
  ],
  components: {
    schemas: {
      // ── Core domain model ────────────────────────────────────────────────────
      AiSystem: {
        type: 'object',
        description: 'An AI system registered in the governance inventory.',
        properties: {
          id: {
            type: 'string',
            description: 'MongoDB ObjectId string. Mapped from `_id` by the API layer.',
            example: '664d4c5d6e7f8a9b0c1d2e3f',
          },
          name: {
            type: 'string',
            description: 'Human-readable name of the AI system.',
            example: 'Customer Churn Predictor',
          },
          description: {
            type: 'string',
            example: 'ML model that predicts customer churn probability from CRM events.',
          },
          type: {
            type: 'string',
            enum: ['generative', 'traditional-ml', 'agent', 'decision-support'],
            description: 'Architectural category of the AI system.',
            example: 'traditional-ml',
          },
          vendor: {
            type: 'string',
            description: 'Third-party vendor, or "internal" for in-house systems.',
            example: 'DataRobot',
          },
          department: {
            type: 'string',
            description: 'Business department that owns / operates the system.',
            example: 'Customer Success',
          },
          riskLevel: {
            type: 'string',
            enum: ['high', 'limited', 'minimal', 'unacceptable'],
            description: 'EU AI Act risk classification for this system.',
            example: 'limited',
          },
          guardrailsEnabled: {
            type: 'boolean',
            description: 'Whether technical guardrails (output filters, monitoring, etc.) are active.',
            example: true,
          },
          owner: {
            type: 'string',
            description: 'Email or name of the accountable owner within the organisation.',
            example: 'alice@onetrust.com',
          },
          status: {
            type: 'string',
            description: 'Operational status of the system.',
            example: 'active',
          },
          registeredAt: {
            type: 'string',
            format: 'date-time',
            description: 'ISO 8601 timestamp when the system was first registered.',
          },
          lastAssessedAt: {
            type: 'string',
            format: 'date-time',
            description: 'ISO 8601 timestamp of the most recent risk assessment.',
            nullable: true,
          },
        },
        required: ['name', 'type', 'riskLevel', 'guardrailsEnabled'],
      },

      // ── Request bodies ───────────────────────────────────────────────────────
      RegisterAiSystemBody: {
        type: 'object',
        description: 'Payload for registering a new AI system in the inventory.',
        required: ['name', 'type', 'riskLevel'],
        properties: {
          name: {
            type: 'string',
            example: 'Customer Churn Predictor',
          },
          description: {
            type: 'string',
            example: 'ML model that predicts customer churn probability.',
          },
          type: {
            type: 'string',
            enum: ['generative', 'traditional-ml', 'agent', 'decision-support'],
            example: 'traditional-ml',
          },
          vendor: {
            type: 'string',
            example: 'DataRobot',
          },
          department: {
            type: 'string',
            example: 'Customer Success',
          },
          riskLevel: {
            type: 'string',
            enum: ['high', 'limited', 'minimal', 'unacceptable'],
            example: 'limited',
          },
          guardrailsEnabled: {
            type: 'boolean',
            default: false,
            example: false,
          },
          owner: {
            type: 'string',
            example: 'alice@onetrust.com',
          },
        },
      },

      UpdateRiskLevelBody: {
        type: 'object',
        description:
          'Payload for updating the risk classification of an AI system. ' +
          '`lastAssessedAt` is set automatically to the current timestamp.',
        required: ['riskLevel'],
        properties: {
          riskLevel: {
            type: 'string',
            enum: ['high', 'limited', 'minimal', 'unacceptable'],
            example: 'high',
          },
        },
      },

      // ── Response envelopes ───────────────────────────────────────────────────
      AiSystemListResponse: {
        type: 'array',
        description: 'Array of registered AI systems, sorted by most recently registered.',
        items: { $ref: '#/components/schemas/AiSystem' },
      },

      AiSystemSummaryResponse: {
        type: 'object',
        description: 'Aggregated risk and guardrail statistics for Dashboard KPI cards.',
        properties: {
          total: {
            type: 'integer',
            description: 'Total number of registered AI systems.',
            example: 24,
          },
          high: {
            type: 'integer',
            description: 'Count of systems classified as high-risk.',
            example: 5,
          },
          limited: {
            type: 'integer',
            description: 'Count of systems classified as limited-risk.',
            example: 9,
          },
          minimal: {
            type: 'integer',
            description: 'Count of systems classified as minimal-risk.',
            example: 8,
          },
          unacceptable: {
            type: 'integer',
            description: 'Count of systems classified as unacceptable-risk.',
            example: 2,
          },
          guardrailCoverage: {
            type: 'integer',
            description: 'Percentage (0–100) of registered systems that have guardrails enabled.',
            minimum: 0,
            maximum: 100,
            example: 75,
          },
        },
        required: ['total', 'high', 'limited', 'minimal', 'unacceptable', 'guardrailCoverage'],
      },

      AiSystemMutationResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { $ref: '#/components/schemas/AiSystem' },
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
    // ── GET /api/ai-systems ──────────────────────────────────────────────────
    '/api/ai-systems': {
      get: {
        tags: ['AI Systems'],
        summary: 'List all registered AI systems',
        description:
          'Returns all AI systems in the inventory sorted by most recently registered. ' +
          'MongoDB `_id` is mapped to `id` in the response so Angular models work without ' +
          'special handling.',
        operationId: 'listAiSystems',
        responses: {
          200: {
            description: 'Array of AI system records.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AiSystemListResponse' },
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
        tags: ['AI Systems'],
        summary: 'Register a new AI system',
        description:
          'Adds a new AI system to the governance inventory. `registeredAt` is set ' +
          'automatically to the current timestamp.',
        operationId: 'registerAiSystem',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterAiSystemBody' },
            },
          },
        },
        responses: {
          201: {
            description: 'AI system registered successfully.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AiSystemMutationResponse' },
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

    // ── GET /api/ai-systems/summary ──────────────────────────────────────────
    '/api/ai-systems/summary': {
      get: {
        tags: ['AI Systems'],
        summary: 'Get AI system risk and guardrail summary',
        description:
          'Returns aggregated counts by risk level and the guardrail coverage percentage. ' +
          'Used by the Angular Dashboard KPI cards. ' +
          'This route is defined before `/:id` routes in Express to prevent `"summary"` ' +
          'being treated as a MongoDB ObjectId.',
        operationId: 'getAiSystemSummary',
        responses: {
          200: {
            description: 'Risk level counts and guardrail coverage.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AiSystemSummaryResponse' },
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

    // ── PATCH /api/ai-systems/:id/risk ───────────────────────────────────────
    '/api/ai-systems/{id}/risk': {
      patch: {
        tags: ['AI Systems'],
        summary: 'Update AI system risk level',
        description:
          'Updates the EU AI Act risk classification for a system and records the ' +
          'assessment timestamp in `lastAssessedAt`.',
        operationId: 'updateAiSystemRisk',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            description: 'MongoDB ObjectId of the AI system.',
            schema: { type: 'string', example: '664d4c5d6e7f8a9b0c1d2e3f' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateRiskLevelBody' },
            },
          },
        },
        responses: {
          200: {
            description: 'Risk level updated and assessment timestamp recorded.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AiSystemMutationResponse' },
              },
            },
          },
          404: {
            description: 'AI system not found.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { error: 'AI system not found' },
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

    // ── PATCH /api/ai-systems/:id/guardrails ─────────────────────────────────
    '/api/ai-systems/{id}/guardrails': {
      patch: {
        tags: ['AI Systems'],
        summary: 'Toggle guardrails on/off',
        description:
          'Toggles the `guardrailsEnabled` flag on the AI system — no request body required. ' +
          'Each call flips the current value (true → false, false → true).',
        operationId: 'toggleAiSystemGuardrails',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            description: 'MongoDB ObjectId of the AI system.',
            schema: { type: 'string', example: '664d4c5d6e7f8a9b0c1d2e3f' },
          },
        ],
        requestBody: {
          required: false,
          description: 'No request body needed — the guardrail state is toggled server-side.',
          content: {
            'application/json': {
              schema: { type: 'object', nullable: true },
            },
          },
        },
        responses: {
          200: {
            description: 'Guardrail state toggled successfully.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AiSystemMutationResponse' },
              },
            },
          },
          404: {
            description: 'AI system not found.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { error: 'AI system not found' },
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
  customSiteTitle: 'AI Governance Service API Docs',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'list',
    filter: true,
    tryItOutEnabled: true,
  },
};

module.exports = { swaggerSpec, swaggerUiOptions };
