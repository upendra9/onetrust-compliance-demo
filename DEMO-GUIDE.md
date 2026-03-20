# OneTrust Platform — Interview Demo Guide
> Role: Platform / Backend Engineering

---

> **Before the demo — important:** This is a **local-only demo** for live mode. The GitHub Pages URL only supports `?api=mock` (no backend). To show the full live event-driven flow (Kafka, MongoDB, Redis, Grafana, Jaeger), Docker Desktop must be running on your machine. Run `./backend/start.sh` and use `http://localhost:4200?api=live`.
>
> **Why live mode can't run on GitHub Pages (or any free hosting):** The backend requires 12 Docker containers — MongoDB, Redis, Apache Kafka, Zookeeper, 3 Node.js microservices, nginx, Prometheus, Grafana, Jaeger, and Kafka UI. Deploying this to the cloud requires a paid provider (AWS ECS, GCP Cloud Run, or a managed Kubernetes cluster). That's intentionally out of scope for this demo.

---

## 🔖 Bookmarks — Open These Before the Interview

| # | What | URL | Creds |
|---|---|---|---|
| 1 | **Angular UI** | http://localhost:4200 | — |
| 2 | **Developer Portal** | http://localhost | — |
| 3 | **Grafana Dashboard** | http://localhost:3000/d/onetrust-overview | admin / admin |
| 4 | **Consent Swagger** | http://localhost:3001/api-docs | — |
| 5 | **DSR Swagger** | http://localhost:3002/api-docs | — |
| 6 | **AI Gov Swagger** | http://localhost:3003/api-docs | — |
| 7 | **Jaeger Traces** | http://localhost:16686 | — |
| 8 | **Kafka UI** | http://localhost:8080 | — |
| 9 | **Prometheus** | http://localhost:9090 | — |

---

## 🏗️ Technical Architecture

```mermaid
graph TB
    subgraph Browser["🌐 Browser (Angular 19)"]
        UI[Angular SPA<br/>localhost:4200]
        OTel_W[OTel WebTracer<br/>traceparent header]
    end

    subgraph Gateway["🔀 API Gateway (nginx :80)"]
        GW[nginx Reverse Proxy<br/>Developer Portal]
    end

    subgraph Services["⚙️ Microservices"]
        CS[Consent Service<br/>:3001]
        DS[DSR Service<br/>:3002]
        AI[AI Governance<br/>:3003]
    end

    subgraph Messaging["📨 Event Streaming (Kafka)"]
        KF[Apache Kafka<br/>:9092]
        ZK[Zookeeper :2181]
        KUI[Kafka UI :8080]
    end

    subgraph Storage["🗄️ Persistence"]
        MDB[(MongoDB :27017)]
        RDS[(Redis Cache :6379)]
    end

    subgraph Observability["📊 Observability Stack"]
        PROM[Prometheus :9090<br/>scrapes /metrics every 15s]
        GRAF[Grafana :3000<br/>12-panel dashboard]
        JAE[Jaeger :16686<br/>distributed traces]
    end

    UI -->|HTTP + traceparent| GW
    GW -->|/consent/*| CS
    GW -->|/dsr/*| DS
    GW -->|/ai-governance/*| AI
    CS -->|consent.updated| KF
    KF -->|consumer group| DS
    CS --> MDB
    CS --> RDS
    DS --> MDB
    AI --> MDB
    ZK --> KF
    KF --> KUI
    CS -->|OTLP spans| JAE
    DS -->|OTLP spans| JAE
    AI -->|OTLP spans| JAE
    OTel_W -->|OTLP spans| JAE
    CS -->|/metrics| PROM
    DS -->|/metrics| PROM
    AI -->|/metrics| PROM
    PROM --> GRAF
```

---

## 🎬 5-Minute Demo Script

### Slide 1 — "What I Built" (30 sec)
> *"I built a privacy compliance platform in the spirit of OneTrust — event-driven microservices, real-time observability, and full end-to-end tracing. Three services: Consent, DSR, and AI Governance, all talking through Kafka."*

**Show:** http://localhost (Developer Portal) — point to the 3 services, 5 tools

---

### Slide 2 — Angular UI (60 sec)
> *"The UI is Angular 19 with standalone components and OnPush change detection for performance."*

**Click through:**
1. **Dashboard** tab → KPI cards (active consents, open DSRs, AI systems)
2. **Consent Management** tab → toggle a consent to `opted-out`
3. **DSR Management** tab → watch the linked DSR row **flash green→orange** and the **🔗 LINKED** badge appear within seconds — no manual refresh
4. Expand a Kafka event in the event feed to show the raw JSON payload
5. **AI Governance** tab → show risk matrix

**Key talking points:**
- *"Consent toggle fires a Kafka event. The DSR service consumes it and auto-links to the most recent DSR for the same email — any request type — zero direct HTTP coupling."*
- *"The row-flash animation uses a CSS keyframe triggered by a `recentlyLinkedIds` Set in the component — the component detects the notification, adds the DSR ID, and clears it after 10 seconds. No polling hack — it's clean RxJS."*
- *"In mock mode this works identically — a `window._mockPendingNotification` flag bridges consent→DSR locally, so the entire demo runs offline."*

---

### Slide 3 — Kafka Event Flow (60 sec)
> *"This is the core pattern. Let me show you the event flowing live."*

```bash
# Terminal — run this during the demo
cd backend && bash test-flow.sh
```

**Then open:** http://localhost:8080 → Topics → `consent.updated` → Messages → show the event JSON

**Key talking point:** *"Idempotency is handled via a ProcessedEvent collection — if Kafka delivers the same event twice, the duplicate key check in MongoDB prevents double-processing."*

---

### Slide 4 — Observability (60 sec)
> *"OneTrust operates at massive scale. Observability is non-negotiable."*

**Open Grafana:** http://localhost:3000/d/onetrust-overview

Point to panels:
- **HTTP Request Rate** → *"Real-time req/s across all 3 services"*
- **P95 Latency** → *"SLA tracking — I'd alert at >200ms"*
- **Kafka Produced vs Consumed** → *"Lag monitoring — if consumed falls behind produced, we have a bottleneck"*
- **Heap/CPU** → *"Node.js memory profiling — catches leaks before prod"*

**Then open Jaeger:** http://localhost:16686 → search `consent-service` → click a trace → show the span waterfall from browser → service → MongoDB

**Key talking point:** *"W3C traceparent header propagates from the Angular browser through nginx, through the microservice, through Kafka message headers, into the consumer — full end-to-end trace, one click."*

---

### Slide 5 — API & Enterprise Structure (30 sec)
> *"Every service has Swagger docs auto-generated from the OpenAPI spec."*

**Open:** http://localhost:3001/api-docs → expand PUT /api/consents/{id} → show the request body

**Key talking point:** *"In production this would sit behind an API gateway with auth (OAuth2/PKCE), rate limiting, and circuit breakers. The nginx gateway here models that pattern."*

---

## 💬 Likely Interview Questions — Answers

**Q: Why Kafka instead of direct HTTP calls between services?**
> Decoupling. Consent service doesn't need to know DSR service exists. We get replay, durability, and fan-out for free. If DSR service is down, events queue — no data loss.

**Q: How do you handle duplicate Kafka events?**
> Idempotency via MongoDB — each eventId is inserted into a `processed_events` collection with a unique index. Duplicate key error = already processed = skip. KafkaJS `retries: 5` handles transient failures.

**Q: How does the Redis cache work?**
> Read-through pattern. GET /api/consents checks Redis first (60s TTL). On PUT/DELETE, we invalidate the key immediately. The response includes `source: 'cache'|'db'` so you can verify in DevTools.

**Q: What's your testing strategy?**
> Angular: 21 unit tests (Jasmine/Karma) covering all components and services. Backend: E2E bash test-flow script exercises every API endpoint, verifies Kafka event propagation, and diffs Prometheus metrics before/after. TDD for the happy path.

**Q: How would you scale this for OneTrust's volume (millions of consent records)?**
> Kafka partitions by consentId — same record always same partition → ordered processing. MongoDB sharded on domain. Redis cluster. Consent service horizontal scale behind nginx (or k8s HPA). Consumer group auto-distributes partitions across DSR replicas.

**Q: OneTrust is adding AI governance features — how does your AI service relate?**
> Directly aligned with the EU AI Act — risk levels match the Act's tiers (unacceptable/high/limited/minimal), guardrail coverage metric maps to Art.9 technical standards. In a real implementation I'd add a workflow triggering a DPIA when a system is registered as high-risk.

**Q: What would you do differently in production?**
> 1. Replace nginx with Kong/API Gateway (auth, rate limiting, circuit breakers). 2. Jaeger → Grafana Tempo for traces storage. 3. MongoDB Atlas with encryption at rest. 4. GitHub Actions CI/CD. 5. Kubernetes with HPA. 6. Schema Registry for Kafka Avro schemas — prevents breaking changes.


---

## 🧪 DSR Flow — Step-by-Step Demo Script

This shows the full Data Subject Request lifecycle with real IDs.

### Step 1 — Create a consent record
```bash
curl -s -X POST http://localhost:3001/api/consents \
  -H "Content-Type: application/json" \
  -d '{"domain":"demo-user.com","category":"analytics","status":"active","requesterEmail":"jane.doe@demo.com"}' \
  | python3 -m json.tool
```
→ Copy the `_id` from the response. Call it `CONSENT_ID`.

### Step 2 — Submit a deletion DSR for same email
```bash
curl -s -X POST http://localhost:3002/api/dsrs \
  -H "Content-Type: application/json" \
  -d '{"type":"deletion","requesterEmail":"jane.doe@demo.com","requesterName":"Jane Doe","notes":"I want all my data deleted"}' \
  | python3 -m json.tool
```
→ Copy `_id`. Call it `DSR_ID`.

### Step 3 — Withdraw consent (fires Kafka event)
```bash
curl -s -X PUT http://localhost:3001/api/consents/CONSENT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"opted-out","domain":"demo-user.com","requesterEmail":"jane.doe@demo.com","previousStatus":"active"}' \
  | python3 -m json.tool
```
→ **"consent.updated" Kafka event published**

### Step 4 — Watch DSR service auto-link (wait 2s)
```bash
sleep 2 && curl -s http://localhost:3002/api/dsrs/DSR_ID | python3 -m json.tool
```
→ `linkedConsentId` is now populated automatically — the Kafka consumer linked them.

### Step 5 — Progress the DSR through workflow
```bash
# Assign and start
curl -s -X PATCH http://localhost:3002/api/dsrs/DSR_ID/status \
  -H "Content-Type: application/json" \
  -d '{"status":"in-progress","assignedTo":"privacy-team@onetrust.com"}' | python3 -m json.tool

# Complete
curl -s -X PATCH http://localhost:3002/api/dsrs/DSR_ID/status \
  -H "Content-Type: application/json" \
  -d '{"status":"completed"}' | python3 -m json.tool
```

### Step 6 — Verify Kafka event in Grafana
- Open http://localhost:3000/d/onetrust-overview
- **Kafka Produced vs Consumed** panel shows a spike
- **HTTP Request Rate** shows the DSR workflow hits

### Step 7 — See the full trace in Jaeger
- Open http://localhost:16686
- Service: `consent-service` → Find Traces
- Click the trace → see `PUT /api/consents/:id` → MongoDB write → Kafka produce
- **This is the money shot** for the interviewer

---

## 🚀 One-Command Start Everything

```bash
./backend/start.sh   # starts Docker infra + 3 microservices + gateway + observability + Angular
```

Then seed data and verify all metrics:
```bash
cd backend && bash test-flow.sh
```

All URLs after startup:
```
Angular UI       →  http://localhost:4200?api=live
Developer Portal →  http://localhost
Grafana          →  http://localhost:3000   (admin/admin)
Prometheus       →  http://localhost:9090
Jaeger           →  http://localhost:16686
Kafka UI         →  http://localhost:8080
Swagger (all)    →  http://localhost:3001/api-docs  |  :3002  |  :3003
```

---

## 📁 Enterprise Folder Structure

```
onetrust-company/
├── my-angular-custom-project/    # Angular 19 frontend
│   └── src/app/
│       ├── core/
│       │   ├── services/         # ConsentService, DsrService, AiService
│       │   └── telemetry/        # OTel browser instrumentation
│       └── features/
│           ├── dashboard/        # KPI cards
│           ├── consent/          # Consent management
│           ├── dsr/              # DSR + Kafka event log
│           └── ai-governance/    # AI system inventory
├── backend/
│   ├── consent-service/          # :3001 — Kafka producer
│   ├── dsr-service/              # :3002 — Kafka consumer
│   ├── ai-governance-service/    # :3003 — AI risk registry
│   ├── gateway/                  # nginx API gateway + developer portal
│   ├── grafana/                  # Grafana provisioning (datasource + dashboard)
│   ├── prometheus.yml            # Scrape config
│   ├── docker-compose.yml        # Full stack orchestration
│   └── test-flow.sh              # E2E test + Prometheus diff
└── docs/
    ├── 01-EXECUTIVE.md
    ├── 02-FUNCTIONAL.md
    ├── 03-TECHNICAL.md
    └── 04-DEMO.md
```
