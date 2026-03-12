# OneTrust API Reference — Summary
> Source: https://developer.onetrust.com/onetrust/reference/onetrust-api-reference
> Summarized: March 2026 | Independent Technical Analysis

---

## Authentication

| Method | Details |
|--------|---------|
| **OAuth 2.0** | Primary auth; client credentials flow; scoped access tokens |
| **API Keys** | Used for access management integrations |
| **Access Tokens** | Generated via OAuth token endpoint; required in `Authorization: Bearer` header |

Multi-version support: **V1 → V4** — backward compatible; newer versions add richer filtering and pagination.

---

## API Surface — 10 Categories

### 1. Platform — Access Management
User authentication, org structure, audit records, user groups, role management.
- Manage organizations, users, roles
- Audit log retrieval
- Bulk user/group operations

### 2. Platform — Bulk Export
- Credit-tracked data export operations
- Download management with continuation tokens

### 3. Platform — Document & Integration Management
- File uploads and attachments
- System credential storage
- Workflow import/export (JSON/YAML)

---

### 4. AI Governance *(newest pillar)*
| Resource | Description |
|----------|-------------|
| Tasks | AI system task tracking and assignment |
| Attributes | Metadata fields for AI models/agents |
| Relationships | Entity-to-entity links (model → dataset, agent → API) |
| Entities | AI system inventory records |

> **Interview angle**: This is the real-time AI governance layer OneTrust announced March 9, 2026. The API lets customers programmatically register AI systems, attach governance metadata, and monitor compliance state — not just point-in-time audits.

---

### 5. Consent & Preferences

#### Cookie Consent
- Domain management and scanning
- Cookie categorization (Strictly Necessary / Functional / Analytics / Targeting)
- Script publishing and CMP banner configuration

#### CMP (Consent Management Platform)
- Banner data retrieval
- Consent event logging
- Preference center management
- Collection point configuration

#### Universal Consent & Preference Management
- Collection points (web, mobile, email, in-store)
- Data subject management
- Purpose definition and versioning
- Consent group parent-child hierarchies

#### Policy & Notice Management
- Privacy notice versioning and publishing
- Document lifecycle management

> **Key concept — Collection Points**: Configurable endpoints for gathering consent across any channel. Each has its own ID, version, and purpose mapping.

---

### 6. Data Use Governance

#### Catalog Search
- Asset metadata discovery
- Continuation token pagination for large datasets

#### Data Discovery
- Custom classifiers for sensitive data detection
- Data source and credential management
- Scan job scheduling and result retrieval
- Automated data classification workflows

---

### 7. Privacy Automation

#### Assessment Automation
- Template-based PIA/DPIA/AI impact assessment launching
- Workflow state management (draft → in-review → approved)

#### Data Mapping
- Inventory management with hierarchical relationships
- Personal data category classification
- Processing activity, vendor, and legal entity linkage
- RoPA (Record of Processing Activities) generation support

#### DSR Automation (Data Subject Requests)
- DSAR intake and intake form management
- Identity verification methods (email, ID document)
- Request routing and fulfillment tracking
- Right-to-erasure, right-of-access, portability workflows

#### Incident Management
- Breach and incident record creation
- Inventory linking (which data assets are affected)
- Workflow stage tracking (detected → contained → notified → resolved)

---

### 8. Tech Risk & Compliance

| Module | Key Operations |
|--------|---------------|
| Audit Management | Create audits, manage scope, track workpapers |
| Enterprise Policy Management | Document versioning, approval, publishing |
| IT Risk Management | Control implementation, risk scoring, threat/vulnerability tracking |
| Issues Management | Issue creation, status tracking, entity relationship linking |
| Training | Course enrollment, completion recording, certification tracking |

---

### 9. Third-Party Management
- Contract and engagement lifecycle management
- Vendor risk assessment creation and scoring
- Third-party monitoring and continuous assessment
- Vendorpedia pre-assessed profile retrieval (6,000+ vendors)

---

### 10. ESG Reporting *(emerging)*
- Carbon metric tracking and reporting
- Sustainability goal management
- Emissions data ingestion

---

## Cross-Cutting API Features

| Feature | Description |
|---------|-------------|
| **Pagination** | Continuation tokens for large result sets; `pageSize` + `pageToken` parameters |
| **Bulk Operations** | Batch create/update for efficiency (users, assets, consents) |
| **Webhooks** | Event-driven integration for consent changes, DSR status, risk state changes |
| **Attachments** | File upload endpoints for evidence, documents, and audit workpapers |
| **Audit Logging** | Every API write action creates an immutable audit record |
| **Multi-version** | V1-V4 coexist; clients can pin to version or adopt latest |
| **Rate Limiting** | Documented per-endpoint rate limits; SLOs documented for consent endpoints |

---

## Key Data Concepts

### Data Subject
An individual tracked across consent, DSR, and data mapping modules. Unified identity with consent history, active preferences, and DSR status.

### Consent Group
Organizational structure grouping related consent purposes. Supports parent-child hierarchies and priority scoring — e.g., "Analytics" parent with "Google Analytics" and "Hotjar" children.

### Purpose
A defined use case for personal data processing. Versioned and publishable. Maps to legal basis (consent, legitimate interest, contract, etc.).

### Collection Point
A configured touchpoint for gathering consent — web banner, mobile app, email, in-store terminal. Each has its own ID, SDK configuration, and purpose mapping.

### Inventory Item (Data Mapping)
A data flow node: processing activity, data asset, vendor, system, or legal entity. Connected via Inventory Relationships to build the full data map.

---

## API Versioning Pattern

```
/api/v1/...   → Stable, widely supported
/api/v2/...   → Enhanced filtering, richer payloads
/api/v3/...   → Bulk ops, advanced querying
/api/v4/...   → Latest; AI Governance endpoints
```

---

## Interview Talking Points

1. **Consent API is the core product** — Every CMP banner write (accept/reject/custom) generates a consent event logged via API. This is the data pipeline that OneTrust's customers pay for.

2. **DSR API is legally mandated** — GDPR Art. 15-22 rights (access, erasure, portability) must be fulfilled within 30 days. The DSR API automates the intake→fulfill→respond pipeline.

3. **AI Governance API is the growth bet** — Announced March 9, 2026. The entity/relationship model lets companies build a live graph of all their AI systems with governance state — not a spreadsheet, a continuous control plane.

4. **Data Mapping API enables the RoPA** — GDPR requires a Record of Processing Activities. The inventory relationship model is the programmatic backbone of that requirement.

5. **Webhook-first for real-time** — Consent changes must propagate instantly to downstream systems (ad platforms, analytics). Webhooks ensure GTM/analytics layers receive consent state without polling.

---

## Source
https://developer.onetrust.com/onetrust/reference/onetrust-api-reference
