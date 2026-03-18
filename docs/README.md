# Documentation Index
### OneTrust Privacy & AI Governance Platform

---

| # | Document | Audience | Contents |
|---|----------|----------|----------|
| [01-EXECUTIVE.md](01-EXECUTIVE.md) | Leadership · Interviewers | TL;DR 3-slide summary · OneTrust alignment · strategic context |
| [02-FUNCTIONAL.md](02-FUNCTIONAL.md) | Product · Business | User journey map · feature flows · DSR lifecycle · FR/NFR requirements table |
| [03-TECHNICAL.md](03-TECHNICAL.md) | Engineers · Architects | System architecture · Angular layers · microservices · Kafka flow · notification polling · infrastructure |
| [04-DEMO.md](04-DEMO.md) | Anyone running the demo | 4-slide deck · live demo checklist · API quick-test curl commands |

---

## Quick Start

```bash
# Start everything
./backend/start.sh

# Open the app
open http://localhost:4200            # mock mode — no backend needed
open http://localhost:4200?api=live   # live mode — requires Docker stack
open http://localhost:8080            # Kafka UI
```

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 19 · TypeScript · RxJS · SCSS |
| Backend | Node.js · Express (×3 microservices) |
| Messaging | Apache Kafka |
| Database | MongoDB |
| Cache | Redis |
| Infra | Docker Compose · Kubernetes manifests |
