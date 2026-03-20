# OneTrust Privacy & AI Governance Platform

> A full-stack compliance engineering demo — event-driven microservices, real-time DSR automation, and AI risk tracking.

> [!NOTE]
> **Mock mode live demo:** [upendra9.github.io/onetrust-compliance-demo](https://upendra9.github.io/onetrust-compliance-demo) — no backend required, runs entirely in the browser.
>
> [!WARNING]
> **Live mode is local only.** Requires Docker running locally. To run `?api=live`, start Docker with `./backend/start.sh`.

---

## The Problem

Enterprise compliance teams manage three overlapping obligations manually — spreadsheets for consent, email threads for data rights requests, and no single inventory of AI tools in use. This platform automates all three and connects them through a live event pipeline with full observability.

---

## Documentation

Start here. Each doc is written for a different audience:

| | |
|---|---|
| [01-EXECUTIVE.md](docs/01-EXECUTIVE.md) | **3-slide TL;DR** — problem, solution, OneTrust alignment. Read this first. |
| [02-FUNCTIONAL.md](docs/02-FUNCTIONAL.md) | **User journeys + requirements** — FR/NFR table, DSR lifecycle, consent→DSR auto-link flow |
| [03-TECHNICAL.md](docs/03-TECHNICAL.md) | **Architecture deep-dive** — Kafka flow, notification polling, live vs mock, infra diagram |
| [04-DEMO.md](docs/04-DEMO.md) | **Demo walkthrough** — step-by-step script, API curl tests, Grafana/Jaeger callouts |
| [DEMO-GUIDE.md](DEMO-GUIDE.md) | **Interview prep guide** — bookmarks, 5-minute script, likely Q&A with prepared answers |

---

## System Architecture

> Three microservices. One Angular frontend. One Kafka event bus. Zero direct service-to-service HTTP calls.

```mermaid
flowchart TD
    Browser["🌐 Angular 19\nlocalhost:4200\nOnPush · async pipe · RxJS\n?api=mock or ?api=live"]

    Browser -->|"REST :3001"| CS["📋 consent-service\nNode.js · Express · Redis\nGET POST PUT DELETE"]
    Browser -->|"REST :3002"| DS["📬 dsr-service\nNode.js · Express\nKafka consumer"]
    Browser -->|"REST :3003"| AG["🤖 ai-governance-service\nNode.js · Express\nMongoDB-backed"]

    CS -->|"publishes consent.updated"| K["⚡ Apache Kafka\ntopic: consent.updated"]
    K  -->|"consumed by dsr-service-group"| DS

    CS --> Redis[("🔴 Redis\nread-through cache\nTTL 60s")]
    CS --> Mongo[("🍃 MongoDB\nconsents")]
    DS --> Mongo2[("🍃 MongoDB\ndsrRequests\nKafkaEventLog\nProcessedEvent")]
    AG --> Mongo3[("🍃 MongoDB\naiSystems")]

    GW["🔀 nginx Gateway\nDeveloper Portal :80\nSwagger UI proxy"]
    Obs["📊 Observability\nGrafana · Prometheus\nJaeger · Kafka UI"]

    Browser --> GW
    CS & DS & AG --> Obs

    style Browser fill:#0d47a1,color:#fff
    style CS fill:#1b5e20,color:#fff
    style DS fill:#1b5e20,color:#fff
    style AG fill:#1b5e20,color:#fff
    style K  fill:#e65100,color:#fff
    style Redis fill:#b71c1c,color:#fff
    style Mongo fill:#1b5e20,color:#fff
    style Mongo2 fill:#1b5e20,color:#fff
    style Mongo3 fill:#1b5e20,color:#fff
    style GW fill:#4a148c,color:#fff
    style Obs fill:#37474f,color:#fff
```

---

## What's Built

### The Four Features

```mermaid
flowchart LR
    User(["👤 Compliance Officer\n/ Data Subject"])

    User --> C["📋 Consent Manager\n─────────────────────\nAdd · toggle · delete records\nper domain · per category\nLive: persists to MongoDB\nMock: in-memory seed data"]

    User --> D["📬 DSR Workflow\n─────────────────────\nSubmit deletion · access · portability\nAuto-linked to consent changes\n30-day deadline enforced\nKafka event feed visible"]

    User --> A["🤖 AI Governance\n─────────────────────\nInventory every AI system\nRisk: High · Limited · Minimal\nToggle guardrails · EU AI Act tiers\nLive: persists to MongoDB"]

    User --> N["🔔 Live Notifications\n─────────────────────\nToast alerts fire automatically\nNew DSR · overdue · consent linked\nSession dedup — no flood\nPolls every 5 seconds"]

    style User fill:#1a1f36,color:#fff
    style C    fill:#1565c0,color:#fff
    style D    fill:#2e7d32,color:#fff
    style A    fill:#6a1b9a,color:#fff
    style N    fill:#e65100,color:#fff
```

### The Automated Event Chain

> One consent toggle → the entire system reacts. No manual steps, no direct service coupling.

```mermaid
flowchart LR
    S1["1\nUser opts out\nConsent Manager"]
    S2["2\nMongoDB saved\nRedis cache cleared"]
    S3["3\nKafka publishes\nconsent.updated"]
    S4["4\nDSR service consumes\nlinks DSR by email\n🔗 LINKED badge fires"]
    S5["5\n🔔 Toast fires\nwithin 5–10 seconds"]

    S1 --> S2 --> S3 --> S4 --> S5

    style S1 fill:#1a1f36,color:#fff
    style S2 fill:#1565c0,color:#fff
    style S3 fill:#e65100,color:#fff
    style S4 fill:#2e7d32,color:#fff
    style S5 fill:#6a1b9a,color:#fff
```

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | Angular 19 · RxJS · TypeScript | Standalone components, OnPush CD, async pipe — same patterns used at OneTrust scale |
| **State** | BehaviorSubject · optimistic updates | Instant UI feedback; background sync to backend |
| **API Services** | Node.js · Express | Lightweight, fast to iterate, familiar in microservice contexts |
| **Event Bus** | Apache Kafka | Decouples consent changes from DSR processing — no direct HTTP coupling between services |
| **Database** | MongoDB | Schema flexibility for evolving compliance data models |
| **Cache** | Redis | Read-through cache on consent queries — 60s TTL, invalidated on every write |
| **Gateway** | nginx | Reverse proxy + developer portal; models Kong/API Gateway pattern |
| **Observability** | Prometheus · Grafana · Jaeger · OpenTelemetry | W3C traceparent propagated browser → service → Kafka → consumer |
| **Containers** | Docker Compose | Single command to start all 12 containers; K8s manifests exist for promotion |

---

## Quick Start

> **Two ways to run this demo:**
> - **Mock mode** — works instantly, zero setup. Also live at [upendra9.github.io/onetrust-compliance-demo](https://upendra9.github.io/onetrust-compliance-demo)
> - **Live mode** — requires Docker running locally with all backend services

```bash
# ── OPTION A: Mock mode (no backend needed) ──────────────────────────────────
open http://localhost:4200?api=mock   # or just open http://localhost:4200
# All 4 pages work with pre-seeded in-memory data. No Docker required.
# Also live at https://upendra9.github.io/onetrust-compliance-demo

# ── OPTION B: Live mode (full event-driven stack — local only) ────────────────
# Live mode requires Docker Desktop running on your machine.
# MongoDB, Redis, Kafka, and all 3 microservices must be up.
# This cannot run on any free hosting tier — local Docker only.
./backend/start.sh                    # starts all 12 Docker containers

# Angular UI
open http://localhost:4200            # mock mode — no backend needed, fully offline
open http://localhost:4200?api=live   # live mode — real MongoDB + Kafka + Redis (local only)

# Developer Portal & API Gateway
open http://localhost                 # nginx gateway + Swagger links

# Observability
open http://localhost:3000            # Grafana dashboards (admin/admin)
open http://localhost:9090            # Prometheus metrics
open http://localhost:16686           # Jaeger distributed traces
open http://localhost:8080            # Kafka UI — watch events in real time

# Swagger API Docs
open http://localhost:3001/api-docs   # consent-service
open http://localhost:3002/api-docs   # dsr-service
open http://localhost:3003/api-docs   # ai-governance-service
```

---

## Repository Structure

```
onetrust-company/
├── README.md                          ← You are here
├── DEMO-GUIDE.md                      ← Interview prep: bookmarks, script, Q&A
├── docs/
│   ├── 01-EXECUTIVE.md                ← 3-slide TL;DR
│   ├── 02-FUNCTIONAL.md               ← User journeys + FR/NFR
│   ├── 03-TECHNICAL.md                ← Architecture deep-dive
│   └── 04-DEMO.md                     ← Live demo walkthrough
├── backend/
│   ├── consent-service/               ← :3001 · Kafka producer · Redis cache
│   ├── dsr-service/                   ← :3002 · Kafka consumer · notifications
│   ├── ai-governance-service/         ← :3003 · AI risk registry
│   ├── gateway/                       ← nginx reverse proxy + developer portal
│   ├── grafana/                       ← Dashboard provisioning
│   ├── docker-compose.yml             ← Full 12-container stack
│   ├── start.sh                       ← One-command startup
│   └── test-flow.sh                   ← E2E API test + Prometheus diff
└── my-angular-custom-project/
    ├── ARCHITECTURE.md                ← Angular-specific architecture diagrams
    └── src/app/
        ├── core/services/             ← ConsentService · DsrService · AiGovernanceService
        ├── core/telemetry/            ← OpenTelemetry browser instrumentation
        └── features/                  ← dashboard · consent · dsr · ai-governance
```

---

## Production Roadmap

This is a **functionally complete local demo** — not a production deployment. The following would be required before a real-world launch:

| # | Item | Notes |
|---|------|-------|
| 1 | OAuth2 / PKCE authentication | All routes currently open; needs JWT validation at gateway + per-service |
| 2 | Kong API Gateway | Rate limiting, circuit breakers, auth enforcement replacing nginx |
| 3 | Kafka Schema Registry | Avro schemas prevent producer/consumer contract drift |
| 4 | GitHub Actions CI/CD | Automated build → test → deploy on every PR |
| 5 | Kubernetes with HPA | K8s manifests exist in `/backend/k8s/`; not wired to a cluster |
| 6 | MongoDB Atlas | Encryption at rest, point-in-time restore, compliance audit logs |
| 7 | Backend cron — overdue DSRs | 30-day deadline shown in UI; no backend job auto-flags breaches |
| 8 | Consent expiry enforcement | `expiresAt` field exists in schema; nothing enforces it yet |
| 9 | Expanded test coverage | Frontend: `consent.service.spec.ts` only; backend: no unit tests |
| 10 | E2E test suite | `test-flow.sh` is manual bash; needs Cypress or Playwright |
