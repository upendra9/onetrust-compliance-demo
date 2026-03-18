# OneTrust Privacy & AI Governance

A **full-stack compliance demo** built to mirror OneTrust's 2026 AI-Ready Governance strategy — event-driven microservices, real-time DSR automation, and live AI risk tracking. Works fully offline (`?api=mock`) or against a real backend (`?api=live`).

---

## What Is This?

Three compliance obligations — one platform. Companies must track consent, respond to data rights requests within 30 days, and govern every AI system they run. This demo automates all three and connects them through a live event pipeline.

---

## What You See — The Four Pages

```mermaid
flowchart TD
    User(["👤 Compliance Officer<BR>/ Data Subject"])

    User --> C["📋 Consent Manager<BR>─────────────────────<BR>Record every opt-in and opt-out<BR>per user · per domain · per category<BR>Persists to MongoDB in live mode"]

    User --> D["📬 DSR Workflow<BR>─────────────────────<BR>Submit deletion · access · portability<BR>Auto-linked to consent changes<BR>30-day deadline enforced"]

    User --> A["🤖 AI Governance<BR>─────────────────────<BR>Inventory every AI system<BR>Rate risk: High · Limited · Minimal<BR>Toggle guardrails · track EU AI Act"]

    User --> N["🔔 Live Notifications<BR>─────────────────────<BR>Toast alerts fire automatically<BR>New DSR · overdue · consent linked<BR>No refresh · polls every 15 seconds"]

    style User fill:#1a1f36,color:#fff
    style C    fill:#1565c0,color:#fff
    style D    fill:#2e7d32,color:#fff
    style A    fill:#6a1b9a,color:#fff
    style N    fill:#e65100,color:#fff
```

---

## What Happens Automatically — The Event Chain

> Change a consent status → the entire system reacts. No manual steps.

```mermaid
flowchart LR
    S1["1<BR>User opts out<BR>Consent Manager"]
    S2["2<BR>MongoDB saved<BR>Redis cache cleared"]
    S3["3<BR>Kafka publishes<BR>consent.updated"]
    S4["4<BR>DSR service consumes<BR>links DSR by email"]
    S5["5<BR>🔔 Toast fires<BR>within 15 seconds"]

    S1 --> S2 --> S3 --> S4 --> S5

    style S1 fill:#1a1f36,color:#fff
    style S2 fill:#1565c0,color:#fff
    style S3 fill:#e65100,color:#fff
    style S4 fill:#2e7d32,color:#fff
    style S5 fill:#6a1b9a,color:#fff
```

---

## Quick Start

```bash
./backend/start.sh                    # Docker + Kafka + MongoDB + Redis + 3 services

open http://localhost:4200            # mock mode — no backend needed
open http://localhost:4200?api=live   # live mode — full event-driven stack
open http://localhost:8080            # Kafka UI — watch events in real time
```

---

## Documentation

| | |
|---|---|
| [01-EXECUTIVE.md](docs/01-EXECUTIVE.md) | TL;DR · OneTrust alignment · 3-slide summary |
| [02-FUNCTIONAL.md](docs/02-FUNCTIONAL.md) | User journeys · feature flows · FR/NFR requirements |
| [03-TECHNICAL.md](docs/03-TECHNICAL.md) | Architecture · Kafka flow · notification polling · infra |
| [04-DEMO.md](docs/04-DEMO.md) | Demo walkthrough · API curl tests · live checklist |

---

## Stack

`Angular 19` · `RxJS` · `Node.js` · `Express` · `Apache Kafka` · `MongoDB` · `Redis` · `Docker Compose` · `Kubernetes`
