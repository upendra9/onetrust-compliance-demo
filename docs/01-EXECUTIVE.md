# Executive Overview
### OneTrust Privacy & AI Governance — Interview Demo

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
    C --> D["🔔 Toast fires<BR>within 15 seconds<BR>automatically"]

    style A fill:#455a64,color:#fff
    style B fill:#e65100,color:#fff
    style C fill:#0d47a1,color:#fff
    style D fill:#1b5e20,color:#fff
```

**One action. Four automatic steps. Zero manual handoffs.**

---

### Why It's Production-Ready

```mermaid
flowchart LR
    subgraph Reliability["Reliability"]
        R1["Idempotent Kafka<BR>no double-processing"]
        R2["Optimistic UI<BR>instant feedback"]
        R3["OnPush + CDR<BR>no missed renders"]
    end
    subgraph Scale["Scale"]
        S1["Redis cache<BR>60s TTL · auto-invalidate"]
        S2["switchMap<BR>cancels stale requests"]
        S3["Docker → K8s<BR>3 independent services"]
    end
    subgraph Demo["Demo"]
        D1["?api=mock<BR>zero backend · offline"]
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

## OneTrust Strategic Alignment

| OneTrust 2026 Direction | This Demo |
|-------------------------|-----------|
| AI-Ready Governance | AI system inventory · risk tiers · guardrail toggle |
| Automated DSR Workflows | 30-day deadline · auto-link via Kafka · status lifecycle |
| Real-Time Compliance Alerts | Polling every 15s · dedup · toast notification |
| API-First / OneConnector | 3 REST microservices · Postman collection included |

---

*See [`02-FUNCTIONAL.md`](02-FUNCTIONAL.md) → [`03-TECHNICAL.md`](03-TECHNICAL.md) → [`04-DEMO.md`](04-DEMO.md)*
