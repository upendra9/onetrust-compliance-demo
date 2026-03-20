# Executive Overview
### OneTrust Privacy & AI Governance — Engineering Demo

---

## What Is This?

A full-stack compliance platform built to align with OneTrust's 2026 strategy:
**AI-Ready Governance** — automated DSR workflows, real-time compliance alerts, event-driven integrations.

---

## TL;DR — 3 Slides

### The Problem

```mermaid
flowchart LR
    P1["📋 Consent<BR>Who agreed, to what?<BR>Did they change their mind?"]
    P2["📬 Data Rights<BR>30-day deadline<BR>No one was notified"]
    P3["🤖 AI Risk<BR>Which AI tools are we running?<BR>Are guardrails on?"]

    P1 & P2 & P3 --> GAP["❌ Today<BR>Spreadsheets · Email threads<BR>No single source of truth"]
    GAP --> SOL["✅ This Platform<BR>Real-time · Automated · Auditable"]

    style P1 fill:#b71c1c,color:#fff
    style P2 fill:#b71c1c,color:#fff
    style P3 fill:#b71c1c,color:#fff
    style GAP fill:#37474f,color:#fff
    style SOL fill:#1b5e20,color:#fff
```

---

### How It Works

```mermaid
flowchart LR
    A["User opts out<BR>of consent"] --> B["Event published<BR>to Kafka"]
    B --> C["DSR auto-linked<BR>by email match"]
    C --> D["🔔 Toast fires<BR>within 5–10 seconds<BR>automatically"]

    style A fill:#455a64,color:#fff
    style B fill:#e65100,color:#fff
    style C fill:#0d47a1,color:#fff
    style D fill:#1b5e20,color:#fff
```

**One action. Four automatic steps. Zero manual handoffs.**

---

### Why It's Functionally Complete (Demo Scope)

> **Note:** This is a local demo built to showcase architectural patterns and engineering depth — not a production deployment. It runs entirely on your machine via Docker Compose. See the [Production Roadmap](#production-roadmap) below for what would be added before a real launch.

```mermaid
flowchart LR
    subgraph Reliability["Reliability Patterns"]
        R1["Idempotent Kafka<BR>no double-processing"]
        R2["Optimistic UI<BR>instant feedback"]
        R3["OnPush + markForCheck()<BR>no missed renders"]
    end
    subgraph Scale["Scale Patterns"]
        S1["Redis cache<BR>60s TTL · auto-invalidate"]
        S2["switchMap<BR>cancels stale requests"]
        S3["Docker → K8s<BR>3 independent services"]
    end
    subgraph Demo["Demo Flexibility"]
        D1["?api=mock<BR>zero backend · fully offline"]
        D2["?api=live<BR>real MongoDB + Kafka"]
        D3["Session dedup<BR>no notification flood"]
    end

    style R1 fill:#1b5e20,color:#fff
    style R2 fill:#1b5e20,color:#fff
    style R3 fill:#1b5e20,color:#fff
    style S1 fill:#0d47a1,color:#fff
    style S2 fill:#0d47a1,color:#fff
    style S3 fill:#0d47a1,color:#fff
    style D1 fill:#4a148c,color:#fff
    style D2 fill:#4a148c,color:#fff
    style D3 fill:#4a148c,color:#fff
```

---

## Production Roadmap

The following would be required before a real-world deployment. These are intentionally out of scope for this demo but demonstrate awareness of enterprise requirements:

| # | Feature | Why It's Needed |
|---|---------|----------------|
| 1 | **OAuth2 / PKCE Authentication** | All API routes are currently open. Real deployment needs JWT validation at the gateway and per-service. |
| 2 | **API Gateway with Rate Limiting + Circuit Breakers** | Replace nginx with Kong or AWS API Gateway — adds throttling, auth enforcement, and failure isolation. |
| 3 | **Kafka Schema Registry** | Avro schemas prevent producer/consumer contract drift. Without it, a field rename is a silent breaking change. |
| 4 | **CI/CD Pipeline (GitHub Actions)** | Automated build → test → deploy on every PR merge. Currently no pipeline exists. |
| 5 | **Kubernetes with HPA** | Docker Compose is local-only. K8s manifests exist in `/backend/k8s/` but are not wired to a cluster. HPA scales DSR/consent services under load. |
| 6 | **MongoDB Atlas (Encryption at Rest)** | Local MongoDB has no encryption or backup. Atlas adds encryption, point-in-time restore, and compliance-grade audit logs. |
| 7 | **Backend Cron — Overdue DSR Enforcement** | The 30-day deadline is displayed in the UI but no backend job auto-flags or escalates overdue requests. |
| 8 | **Consent Expiry Enforcement** | `expiresAt` field exists in the schema but nothing enforces it. Expired consent records should auto-transition to `expired` status. |
| 9 | **Expanded Test Coverage** | Only `consent.service.spec.ts` exists on the frontend. Backend Node.js services have no unit tests. |
| 10 | **E2E Test Suite** | `test-flow.sh` is a manual bash script. A Cypress or Playwright suite would automate the full user journey on every deploy. |

---

## OneTrust Strategic Alignment

| OneTrust 2026 Direction | This Demo |
|-------------------------|-----------|
| AI-Ready Governance | AI system inventory · risk tiers · guardrail toggle |
| Automated DSR Workflows | 30-day deadline · auto-link via Kafka · status lifecycle |
| Real-Time Compliance Alerts | Notifications poll every 5s · DSR poll every 10s · dedup · toast |
| API-First / OneConnector | 3 REST microservices · Postman collection included |

---

*See [`02-FUNCTIONAL.md`](02-FUNCTIONAL.md) → [`03-TECHNICAL.md`](03-TECHNICAL.md) → [`04-DEMO.md`](04-DEMO.md)*
