# OneTrust Privacy & AI Governance Dashboard

An enterprise-grade privacy management platform demonstrating **Angular 19** standalone architecture and an **event-driven microservices** backend — built to align with OneTrust's AI-Ready Governance strategy.

---

## Documentation

| Document | Contents |
|----------|----------|
| [docs/01-EXECUTIVE.md](docs/01-EXECUTIVE.md) | Executive overview · TL;DR · OneTrust alignment |
| [docs/02-FUNCTIONAL.md](docs/02-FUNCTIONAL.md) | User journeys · business requirements · feature flows |
| [docs/03-TECHNICAL.md](docs/03-TECHNICAL.md) | System architecture · frontend · backend · Kafka · infrastructure |
| [docs/04-DEMO.md](docs/04-DEMO.md) | Demo slides · live walkthrough · API curl tests |

---

## Quick Start

```bash
./backend/start.sh                              # start full stack
open http://localhost:4200                      # mock mode
open http://localhost:4200?api=live             # live mode
open http://localhost:8080                      # Kafka UI
```

---

## 🏛️ Unified System Architecture (100,000-Foot View)

Three independent microservices — each with its own MongoDB collection — connected by a shared event bus and consumed by a smart Angular frontend that supports both Mock and Live modes.

```mermaid
flowchart TB
    User["User / Browser\n(Angular 19 Dashboard)"]

    subgraph FRONTEND["Frontend Logic (Standalone)"]
        direction TB
        UI["UI Components\n(Dashboard · Consent · DSR · AI Governance)"]
        MODE{API Mode Toggle\n?api=live}
        MOCK_DATA["Local Seed Data\n(In-memory BehaviorSubject)"]
        NOTIF["NotificationService\n(Toast alerts + live polling)"]
    end

    subgraph BACKEND["Backend Infrastructure (Docker Compose / K8s)"]
        direction TB

        subgraph SERVICES["Node.js Microservices"]
            direction LR
            Consent["Consent Service\n:3001\nGET · POST · PUT · DELETE"]
            DSR["DSR Service\n:3002\nGET · POST · PATCH\n/api/notifications"]
            AIGov["AI Governance Service\n:3003\nGET · POST · PATCH"]
        end

        subgraph MESSAGING["Event Bus"]
            Kafka["Apache Kafka\nTopic: consent.updated\nProducer: consent-service\nConsumer: dsr-service"]
        end

        subgraph STORAGE["Data & Cache Layer"]
            Mongo[("MongoDB\nconsents · dsrs\nkafkaEventLogs\nprocessedEvents\naisystems")]
            Redis[("Redis\nRead-through cache\n60s TTL")]
        end
    end

    User --> UI
    UI --> MODE
    MODE -->|"Mock Mode"| MOCK_DATA
    MODE -->|"Live Mode"| SERVICES

    Consent -->|"publishEvent consent.updated"| Kafka
    Kafka -->|"consumeMessages"| DSR

    Consent --> Redis
    Consent --> Mongo
    DSR --> Mongo
    AIGov --> Mongo

    DSR -->|"notifications feed"| NOTIF

    style User fill:#455a64,color:#fff
    style FRONTEND fill:#f1f8e9,stroke:#558b2f,stroke-width:2px
    style BACKEND fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    style SERVICES fill:#bbdefb,stroke:#1976d2
    style MESSAGING fill:#fff3e0,stroke:#e65100
    style STORAGE fill:#f3e5f5,stroke:#7b1fa2
    style NOTIF fill:#fff9c4,stroke:#fbc02d
```

### High-Level Summary
1. **Smart Frontend:** Angular 19 with a service layer that toggles between **Mock JSON** and **Live REST APIs** (`?api=live`) — all four pages (Dashboard, Consent, DSR, AI Governance) support live mode.
2. **Event-Driven Backend:** Three Node.js microservices. Consent and DSR are decoupled via **Kafka** — consent opt-outs automatically link to deletion DSRs. AI Governance runs independently.
3. **Real-Time Notifications:** DSR service exposes `/api/notifications`. Angular polls every 15s in live mode and fires toast alerts for new DSRs, overdue requests, and consent-to-DSR links.
4. **High Performance:** **Redis** read-through cache on Consent Service. **MongoDB** for all persistence.
5. **Resilient Design:** If live backend is unreachable, services fall back to seed data and show a warning banner — zero-downtime demo experience.

---

## 💼 Functional Business Overview

| Section | Business Function | Live API | Value Add |
| :--- | :--- | :---: | :--- |
| **🏠 Dashboard** | Executive Privacy Overview | ✅ | Real-time KPIs: Active Consents, AI Risk posture, Open DSRs, Guardrail Coverage — all from live backends. |
| **🍪 Consent Manager** | Preference Compliance | ✅ | Manage cookie/privacy consent per domain. Status changes trigger Kafka events, driving downstream DSR automation. |
| **📋 DSR Queue** | Rights Fulfillment (GDPR/CCPA/LGPD) | ✅ | Submit and track data subject requests. Automatically linked to consent opt-outs via Kafka. Live polling + toast notifications. |
| **🤖 AI Governance** | Risk & Ethical AI Oversight | ✅ | MongoDB-backed AI system inventory. Toggle guardrails, update risk levels, track EU AI Act / NIST AI RMF compliance. Persists across restarts. |

---

## 🔄 The Lifecycle of a Privacy Event

```mermaid
flowchart LR
    A["1. User Opts Out\n(Consent Manager)"] -->|"PUT /api/consents/:id"| B["2. Consent Service\n:3001\nSave + Cache Invalidate"]
    B -->|"Publish event"| C(("3. Kafka Bus\nconsent.updated"))
    C -->|"Async consume"| D["4. DSR Service\n:3002\nIdempotency → Link DSR"]
    D -->|"Persist audit"| E["5. MongoDB\nlinkedConsentId set\nKafkaEventLog written"]
    E -->|"Poll /api/notifications"| F["6. Angular Toast\n🟢 Linked notification\nfires within 15s"]

    subgraph FRONTEND ["User Experience"]
        A
        F
    end

    subgraph BACKEND ["Event Automation"]
        B
        C
        D
    end

    subgraph STORAGE ["Compliance State"]
        E
    end

    style A fill:#fff9c4,stroke:#fbc02d
    style C fill:#fff3e0,stroke:#e65100,stroke-width:4px
    style E fill:#f1f8e9,stroke:#558b2f
    style F fill:#e8f5e9,stroke:#2e7d32
```

### How to narrate this flow:
1. **The Trigger:** User opts out in the Consent Manager → Angular fires `PUT /api/consents/:id`.
2. **The Event:** Consent Service saves to MongoDB, invalidates Redis, publishes `consent.updated` to Kafka.
3. **The Reaction:** DSR Service consumes the event, checks idempotency, links any pending deletion DSR for that email.
4. **The Result:** A verifiable audit log in MongoDB + an automatic toast notification in the Angular UI within 15 seconds — no manual refresh.

---

## 🤖 AI Governance Flow

```mermaid
flowchart LR
    UI["Angular\nAI Governance Page"] -->|"GET /api/ai-systems"| AGS["AI Governance Service\n:3003"]
    AGS -->|"First startup: seedIfEmpty()"| Mongo[("MongoDB\naisystems collection")]
    Mongo -->|"4 systems returned"| AGS
    AGS -->|"Normalized JSON"| UI

    UI -->|"Toggle Guardrails\nPATCH /api/ai-systems/:id/guardrails"| AGS
    AGS -->|"guardrailsEnabled flipped"| Mongo

    UI -->|"Update Risk\nPATCH /api/ai-systems/:id/risk"| AGS
    AGS -->|"riskLevel + lastAssessedAt updated"| Mongo

    DASH["Angular\nDashboard"] -->|"Reads AiGovernanceService\nriskSummary$ · highRisk$\nguardrailCoverage$"| UI

    style UI fill:#1b5e20,color:#fff
    style AGS fill:#0d47a1,color:#fff
    style Mongo fill:#4a148c,color:#fff
    style DASH fill:#455a64,color:#fff
```

---

## 📡 Notification & Live Polling Flow

```mermaid
flowchart TD
    INIT["DsrComponent.ngOnInit()\n(live mode only)"] --> SEED["loadNotifications()\nseeds seenNotificationIds\nno toasts on first load"]
    SEED --> POLL["Three polling intervals start\ntakeUntil(destroy$)"]

    POLL --> P1["interval(30s)\nstartDsrPolling()\nGET /api/dsrs → table refresh"]
    POLL --> P2["interval(15s)\nstartKafkaPolling()\nGET /api/events → event feed refresh"]
    POLL --> P3["interval(15s)\nstartNotificationPolling()\nGET /api/notifications"]

    P3 --> DEDUP{"ID in\nseenNotificationIds?"}
    DEDUP -->|"Already seen"| SKIP["Skip — no toast"]
    DEDUP -->|"New ID"| ADD["Add to seenNotificationIds"]
    ADD --> FIRE["Fire NotificationService\n.info() / .success() / .warning()"]
    FIRE --> TOAST["Header toast appears\n(OnPush + ChangeDetectorRef.markForCheck)"]

    style INIT fill:#455a64,color:#fff
    style POLL fill:#0d47a1,color:#fff
    style P3 fill:#1b5e20,color:#fff
    style DEDUP fill:#e65100,color:#fff
    style FIRE fill:#2e7d32,color:#fff
    style TOAST fill:#fff9c4,stroke:#fbc02d
```

---

## 🎥 Interview Demo Walkthrough (Live Flow)

### Prerequisites
- **Start Backend:** `./backend/start.sh`
- **Open App (Live):** [http://localhost:4200?api=live](http://localhost:4200?api=live)
- **Open Kafka UI:** [http://localhost:8080](http://localhost:8080)

### Demo Flow (5 Minutes)

**Act 1 — Consent → Kafka → DSR Linking**
1. Go to [Consent Manager](http://localhost:4200/consent?api=live)
2. Change any consent to `opted-out` for an email that has a deletion DSR
3. Switch to Kafka UI → see `consent.updated` message appear
4. Go to [DSR Queue](http://localhost:4200/dsr?api=live) → see **🔗 LINKED** badge appear within 15s (no refresh)
5. A success toast fires automatically: "Consent opted-out — linked to DSR…"

**Act 2 — AI Governance Live Persistence**
1. Go to [AI Governance](http://localhost:4200/ai-governance?api=live)
2. Note the **🟢 LIVE** badge — data comes from MongoDB (not mock)
3. Toggle any guardrail OFF → ON
4. Watch **Guardrail Coverage** update in real-time (50% → 75%)
5. Navigate to Dashboard → confirm the stat card reflects the new coverage
6. Refresh the page → guardrail state persists (MongoDB-backed)

**Act 3 — Resilience Check**
1. Stop the Docker containers: `cd backend && docker compose down`
2. Refresh the Angular app
3. All pages degrade gracefully: warning banners appear, seed data loads
4. Restart: `./backend/start.sh` → click Retry → live data returns

---

## 🚀 Quick Start

```bash
# 1. Start all backend infrastructure (Docker + Kafka + Redis + MongoDB)
./backend/start.sh

# 2. Start the Angular Dashboard
cd my-angular-custom-project && npm install && ng serve
```

Open **[http://localhost:4200?api=live](http://localhost:4200?api=live)** to see the full stack in action.

---

## 📋 Requirements Summary

### Functional Requirements

| ID | Requirement | Status | Service |
|:---|:------------|:------:|:--------|
| FR-01 | Users can view and manage consent records per domain/category | ✅ | consent-service :3001 |
| FR-02 | Consent status changes publish events to Kafka asynchronously | ✅ | Kafka `consent.updated` |
| FR-03 | DSR service automatically links opted-out consents to deletion requests | ✅ | dsr-service :3002 |
| FR-04 | Users can submit, view, and update DSR request status | ✅ | dsr-service :3002 |
| FR-05 | Real-time toast notifications fire when new DSRs or links are detected | ✅ | /api/notifications |
| FR-06 | AI systems inventory is persisted and editable (risk, guardrails) | ✅ | ai-governance-service :3003 |
| FR-07 | Dashboard shows live KPIs from all three services | ✅ | All services |
| FR-08 | All pages degrade gracefully to seed data when backend is unreachable | ✅ | ApiModeService |
| FR-09 | Full audit trail of all Kafka events received | ✅ | KafkaEventLog collection |
| FR-10 | Idempotent event processing — no duplicate DSR linking on Kafka replay | ✅ | ProcessedEvent collection |

### Non-Functional Requirements

| ID | Requirement | Implementation |
|:---|:------------|:--------------|
| NFR-01 | Read performance on consent lookups | Redis read-through cache, 60s TTL |
| NFR-02 | Decoupled service communication | Apache Kafka (no direct HTTP between services) |
| NFR-03 | Optimistic UI updates | Local BehaviorSubject update before HTTP call returns |
| NFR-04 | Change detection efficiency | OnPush on all components + async pipe |
| NFR-05 | Subscription lifecycle management | takeUntil(destroy$) pattern throughout |
| NFR-06 | Scalable container orchestration | Docker Compose + K8s manifests included |
| NFR-07 | Session-level notification dedup | In-memory Set<string> — no repeat toasts per session |

---

## 💻 API Reference & Test Commands

### Health Checks

```bash
curl http://localhost:3001/health   # → {"status":"ok","service":"consent-service"}
curl http://localhost:3002/health   # → {"status":"ok","service":"dsr-service"}
curl http://localhost:3003/health   # → {"status":"ok","service":"ai-governance-service"}
```

### Consent Service (:3001)

```bash
# List all consents (watch "source": "cache" vs "db" — Redis hit indicator)
curl http://localhost:3001/api/consents

# Filter by domain
curl "http://localhost:3001/api/consents?domain=onetrust.com"

# Active consent count
curl http://localhost:3001/api/consents/count

# Create a consent record
curl -X POST http://localhost:3001/api/consents \
  -H "Content-Type: application/json" \
  -d '{"domain":"onetrust.com","category":"analytics","status":"active","requesterEmail":"alice@example.com"}'

# Toggle status to opted-out (triggers Kafka event → dsr-service links DSR)
curl -X PUT http://localhost:3001/api/consents/<_id> \
  -H "Content-Type: application/json" \
  -d '{"status":"opted-out","domain":"onetrust.com","previousStatus":"active"}'

# Delete a consent record
curl -X DELETE http://localhost:3001/api/consents/<_id>
```

### DSR Service (:3002)

```bash
# List all DSRs
curl http://localhost:3002/api/dsrs

# Filter by status (submitted | in-progress | awaiting-verification | completed | rejected)
curl "http://localhost:3002/api/dsrs?status=submitted"

# KPI counts: open / overdue / total
curl http://localhost:3002/api/dsrs/counts

# Submit a new DSR
curl -X POST http://localhost:3002/api/dsrs \
  -H "Content-Type: application/json" \
  -d '{"type":"deletion","requesterEmail":"alice@example.com","requesterName":"Alice Johnson"}'

# Update status (triggers completedAt if status=completed)
curl -X PATCH http://localhost:3002/api/dsrs/<_id>/status \
  -H "Content-Type: application/json" \
  -d '{"status":"completed"}'

# Kafka event audit log (last 10 events)
curl "http://localhost:3002/api/events?limit=10"

# Notification feed (new DSRs + overdue + linked events in last 24h)
curl http://localhost:3002/api/notifications

# Notifications since a specific timestamp
curl "http://localhost:3002/api/notifications?since=2026-03-17T00:00:00Z&limit=5"
```

### AI Governance Service (:3003)

```bash
# List all AI systems (auto-seeded with 4 systems on first startup)
curl http://localhost:3003/api/ai-systems

# Risk summary for dashboard KPIs
curl http://localhost:3003/api/ai-systems/summary

# Register a new AI system
curl -X POST http://localhost:3003/api/ai-systems \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Privacy Breach Agent",
    "vendor": "Anthropic",
    "type": "agent",
    "riskLevel": "high",
    "status": "under-review",
    "owner": "Privacy Team",
    "department": "Legal",
    "frameworks": ["EU AI Act"],
    "dataAccess": ["Incident Reports"]
  }'

# Toggle guardrails ON/OFF (persists to MongoDB)
curl -X PATCH http://localhost:3003/api/ai-systems/<_id>/guardrails

# Update risk level + set lastAssessedAt
curl -X PATCH http://localhost:3003/api/ai-systems/<_id>/risk \
  -H "Content-Type: application/json" \
  -d '{"riskLevel":"limited"}'
```

### End-to-End Kafka Test (Consent → DSR Link)

```bash
# Step 1: Create a consent record for alice
CONSENT=$(curl -s -X POST http://localhost:3001/api/consents \
  -H "Content-Type: application/json" \
  -d '{"domain":"onetrust.com","category":"marketing","status":"active","requesterEmail":"alice@example.com"}')
CONSENT_ID=$(echo $CONSENT | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['_id'])")

# Step 2: Create a deletion DSR for alice
curl -X POST http://localhost:3002/api/dsrs \
  -H "Content-Type: application/json" \
  -d '{"type":"deletion","requesterEmail":"alice@example.com","requesterName":"Alice Johnson"}'

# Step 3: Opt-out alice's consent → triggers Kafka event
curl -X PUT http://localhost:3001/api/consents/$CONSENT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"opted-out","domain":"onetrust.com","previousStatus":"active"}'

# Step 4: Wait 2s then verify DSR was linked
sleep 2 && curl -s http://localhost:3002/api/dsrs | python3 -c \
  "import sys,json; [print(f\"DSR: {d['requesterEmail']} | linked: {d.get('linkedConsentId','none')}\") for d in json.load(sys.stdin)]"

# Step 5: Check the Kafka audit log
curl "http://localhost:3002/api/events?limit=5"
```

### Redis Cache Test

```bash
# First call — MongoDB hit (source: "db")
curl http://localhost:3001/api/consents | python3 -m json.tool | grep source

# Second call — Redis cache hit (source: "cache")
curl http://localhost:3001/api/consents | python3 -m json.tool | grep source

# Inspect Redis keys directly
docker compose -f backend/docker-compose.yml exec redis redis-cli KEYS "*"
docker compose -f backend/docker-compose.yml exec redis redis-cli TTL "consent:onetrust.com:all"
```

---

## 📂 Project Structure

| Component | Description | Port |
|-----------|-------------|:----:|
| `my-angular-custom-project/` | Angular 19 Dashboard — 4 feature pages, OnPush CD, mock/live modes | 4200 |
| `backend/consent-service/` | Consent CRUD + Kafka producer + Redis cache | 3001 |
| `backend/dsr-service/` | DSR queue + Kafka consumer + notifications API | 3002 |
| `backend/ai-governance-service/` | AI system inventory + risk/guardrail management | 3003 |
| `backend/k8s/` | Kubernetes manifests (namespace, deployments, services) | — |

---

## 🛠️ Tech Stack

- **Frontend:** Angular 19, RxJS (BehaviorSubject state), SCSS, OnPush change detection
- **Messaging:** Apache Kafka (async event bus — consent-service → dsr-service)
- **Cache:** Redis (read-through cache, 60s TTL on consent queries)
- **Database:** MongoDB 7.0 (persistent storage for all three services)
- **Orchestration:** Docker Compose (dev) + Kubernetes manifests (prod)

---

## 💡 Key Design Patterns

- **Smart Service Layer:** All 4 Angular services implement mock/live duality — components are completely agnostic of data source.
- **Optimistic UI Updates:** Mutations update the local BehaviorSubject immediately; HTTP persists in background.
- **Event-Driven Idempotency:** ProcessedEvent collection prevents duplicate DSR linking on Kafka redelivery.
- **Session-Scoped Notification Dedup:** `Set<string>` of seen notification IDs prevents toast floods.
- **OnPush + ChangeDetectorRef:** Correct pattern for notifications in push-only change detection mode.
- **Graceful Degradation:** Unreachable backend → seed data loads, warning banner shown, Retry available.

---

© 2026 OneTrust Preparation Project
