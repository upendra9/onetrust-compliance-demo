# OneTrust Privacy & AI Governance

> Full-stack compliance platform · Angular 19 · Event-driven microservices · Built for OneTrust's AI-Ready Governance strategy

---

## How It Works

```mermaid
flowchart LR
    FE["🖥️ Angular Frontend<BR>─────────────────<BR>Dashboard · Consent Manager<BR>DSR Workflow · AI Governance<BR><BR>?api=mock — offline demo<BR>?api=live — real backend"]

    BE["⚙️ Three Microservices<BR>─────────────────<BR>consent-service :3001<BR>dsr-service :3002<BR>ai-governance-service :3003<BR><BR>Kafka links consent → DSR<BR>Notifications poll every 15s"]

    DATA["🗄️ Data Layer<BR>─────────────────<BR>MongoDB — persistence<BR>Redis — 60s read cache<BR>Kafka — event bus<BR><BR>Docker Compose · K8s ready"]

    FE -->|"REST"| BE
    BE -->|"read / write"| DATA

    style FE   fill:#0d47a1,color:#fff
    style BE   fill:#1b5e20,color:#fff
    style DATA fill:#4a148c,color:#fff
```

---

## Features

| Page | What It Does |
|------|-------------|
| **Dashboard** | Live KPIs — active consents, AI risk posture, open DSRs, guardrail coverage |
| **Consent Manager** | Add · toggle · delete consent records — status changes publish Kafka events |
| **DSR Workflow** | Submit data rights requests — auto-linked to consent changes via Kafka · 30-day deadline tracking |
| **AI Governance** | AI system inventory — risk classification · guardrail toggle · EU AI Act alignment |

---

## Quick Start

```bash
./backend/start.sh                        # starts Docker + 3 services + Angular

open http://localhost:4200                # mock mode  — no backend needed
open http://localhost:4200?api=live       # live mode  — full stack
open http://localhost:8080                # Kafka UI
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
