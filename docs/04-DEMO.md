# Demo Guide
### Four Slides · Live Walkthrough · API Quick Tests

---

## Slide 1 — Architecture at a Glance

```mermaid
flowchart LR
    UI["Angular 19<BR>4 pages · mock + live"] -->|"HTTP"| GW["nginx Gateway<BR>Developer Portal :80"]
    GW -->|"/consent/*"| CS["consent-service :3001"]
    GW -->|"/dsr/*"| DS["dsr-service :3002"]
    GW -->|"/ai-governance/*"| AG["ai-governance-service :3003"]
    CS -->|"Kafka event"| DS
    CS & DS & AG -->|"OTLP spans"| JAE["Jaeger :16686"]
    CS & DS & AG -->|"/metrics"| PROM["Prometheus :9090"]
    PROM --> GRAF["Grafana :3000"]

    style UI   fill:#0d47a1,color:#fff
    style GW   fill:#37474f,color:#fff
    style CS   fill:#1b5e20,color:#fff
    style DS   fill:#1b5e20,color:#fff
    style AG   fill:#1b5e20,color:#fff
    style JAE  fill:#1565c0,color:#fff
    style PROM fill:#bf360c,color:#fff
    style GRAF fill:#e65100,color:#fff
```

> One URL param switches everything: `?api=mock` (offline) or `?api=live` (real backend).

---

## Slide 2 — User Perspective

```mermaid
flowchart LR
    U["👤 User"] --> C["Consent Manager<BR>Manage opt-in · opt-out"]
    U --> D["DSR Workflow<BR>Request deletion · access"]
    U --> A["AI Governance<BR>Review AI inventory + risk"]
    U --> N["Notifications<BR>Auto-alerts — no refresh"]

    style U fill:#455a64,color:#fff
    style C fill:#1b5e20,color:#fff
    style D fill:#1b5e20,color:#fff
    style A fill:#1b5e20,color:#fff
    style N fill:#4a148c,color:#fff
```

---

## Slide 3 — Business Requirements

```mermaid
flowchart LR
    B1["GDPR · CCPA<BR>Consent must be<BR>recorded + withdrawable"] --> S1["✅ Consent Manager<BR>audit trail · instant opt-out"]
    B2["30-day DSR deadline<BR>regulatory obligation"] --> S2["✅ DSR Workflow<BR>auto due-date · auto-link"]
    B3["EU AI Act<BR>high-risk AI must<BR>be inventoried"] --> S3["✅ AI Governance<BR>risk tiers · guardrail toggle"]
    B4["Real-time alerts<BR>teams need signals now"] --> S4["✅ Notifications<BR>5s polling · toast · dedup"]

    style B1 fill:#b71c1c,color:#fff
    style B2 fill:#b71c1c,color:#fff
    style B3 fill:#b71c1c,color:#fff
    style B4 fill:#b71c1c,color:#fff
    style S1 fill:#1b5e20,color:#fff
    style S2 fill:#1b5e20,color:#fff
    style S3 fill:#1b5e20,color:#fff
    style S4 fill:#1b5e20,color:#fff
```

---

## Slide 4 — Live Technical Demo

```mermaid
flowchart TD
    L1["▶ Start<BR>./backend/start.sh<BR>Kafka · MongoDB · Redis · 3 services<BR>nginx gateway · Grafana · Jaeger · Angular"]
    L2["▶ Open<BR>localhost:4200/dsr?api=live<BR>🟢 LIVE badge · polling starts"]
    L3["▶ Action<BR>Consent Manager: toggle to opted-out<BR>MongoDB saved · Redis cleared · Kafka published"]
    L4["▶ Automatic<BR>dsr-service consumes event<BR>DSR linked by email · KafkaEventLog written"]
    L5["▶ Visible<BR>🔗 LINKED badge · row flash · 🔔 toast<BR>within 5–10 seconds — no refresh"]
    L6["▶ Observability<BR>Grafana: Kafka spike + HTTP rate<BR>Jaeger: full trace browser → MongoDB"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6

    style L1 fill:#37474f,color:#fff
    style L2 fill:#0d47a1,color:#fff
    style L3 fill:#e65100,color:#fff
    style L4 fill:#4a148c,color:#fff
    style L5 fill:#1b5e20,color:#fff
    style L6 fill:#bf360c,color:#fff
```

---

## Live Demo Checklist

> **Local only.** All URLs below are `localhost` — the full backend (MongoDB, Redis, Kafka, 3 microservices, Grafana, Jaeger) runs in Docker on your machine. The Netlify deploy preview only supports `?api=mock`. To demo the live event-driven flow, Docker Desktop must be running.

**Before the demo:**
```bash
./backend/start.sh          # wait for "All 3 microservices are healthy"
cd backend && bash test-flow.sh   # optional: seed data + verify metrics
```

**Open these tabs:**
| Tab | URL | Watch For |
|-----|-----|-----------|
| Developer Portal | `localhost` | All 9 service cards visible |
| Angular Consent | `localhost:4200/consent?api=live` | Records load from MongoDB |
| Angular DSR | `localhost:4200/dsr?api=live` | `🟢 LIVE` badge · Kafka event feed |
| Angular AI | `localhost:4200/ai-governance?api=live` | 4 AI systems seeded |
| Grafana | `localhost:3000/d/onetrust-overview` | 12-panel dashboard live |
| Jaeger | `localhost:16686` | Traces from consent-service |
| Kafka UI | `localhost:8080` | Messages on `consent.updated` topic |

---

## API Quick Tests

**Consent Service (:3001)**
```bash
# Create consent
curl -X POST http://localhost:3001/api/consents \
  -H "Content-Type: application/json" \
  -d '{"domain":"demo.com","category":"analytics","status":"active","requesterEmail":"alice@demo.com"}'

# Trigger Kafka event — opt out
curl -X PUT http://localhost:3001/api/consents/<id> \
  -H "Content-Type: application/json" \
  -d '{"status":"opted-out","domain":"demo.com","previousStatus":"active"}'

# Verify cache hit vs miss
curl http://localhost:3001/api/consents   # source: "db"
curl http://localhost:3001/api/consents   # source: "cache"
```

**DSR Service (:3002)**
```bash
# Create DSR for same email — will auto-link when consent opts out
curl -X POST http://localhost:3002/api/dsrs \
  -H "Content-Type: application/json" \
  -d '{"type":"deletion","requesterEmail":"alice@demo.com","requesterName":"Alice Demo"}'

# Check DSRs — linkedConsentId should be set after Kafka event
curl http://localhost:3002/api/dsrs

# Check Kafka event feed
curl http://localhost:3002/api/events?limit=5

# Check notification aggregator
curl http://localhost:3002/api/notifications
```

**AI Governance Service (:3003)**
```bash
# List AI systems (seeded on startup)
curl http://localhost:3003/api/ai-systems

# Risk summary
curl http://localhost:3003/api/ai-systems/summary

# Toggle guardrails
curl -X PATCH http://localhost:3003/api/ai-systems/<id>/guardrails

# Update risk level
curl -X PATCH http://localhost:3003/api/ai-systems/<id>/risk \
  -H "Content-Type: application/json" \
  -d '{"riskLevel":"high"}'
```
