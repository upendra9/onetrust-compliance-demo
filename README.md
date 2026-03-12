# OneTrust Privacy Dashboard

An Angular 19 privacy management dashboard with an event-driven microservices backend.
Built as an interview preparation project demonstrating Angular, Kafka, Redis, MongoDB, and Kubernetes.

**Live demo (mock mode):** [Deployed on Netlify](https://onetrust-interview-prep.netlify.app)

---

## Project Structure

```
onetrust-company/
├── my-angular-custom-project/   Angular 19 frontend
└── backend/                     Node.js microservices (Kafka + Redis + MongoDB)
```

---

## Architecture & Design

For a deep dive into the system design, file-level structure, and runtime sequences, see the following:

- **[Main Architecture Guide](my-angular-custom-project/ARCHITECTURE.md)**: High-level overview of the app layers, feature pages, and the Live vs Mock data strategy.
- **[Detailed Flow Diagrams](my-angular-custom-project/docs/diagrams.md)**: Comprehensive Mermaid diagrams covering bootstrap, lazy loading, and sequence flows.

---

## Quick Start

### Frontend only (mock data — no backend needed)

```bash
cd my-angular-custom-project
npm install
ng serve
```
Open [http://localhost:4200](http://localhost:4200)

### Full stack (Angular + real backend)

```bash
# 1. Start all backend services (Docker required)
./backend/start.sh

# 2. In a new terminal, start Angular
cd my-angular-custom-project && ng serve
```
Open [http://localhost:4200?api=live](http://localhost:4200?api=live)

> Add `?api=live` to any URL to switch from mock data to the real backend.
> Remove it (or refresh without it) to go back to mock mode.

---

## All Local URLs

### Angular App
| URL | Description |
|-----|-------------|
| [http://localhost:4200](http://localhost:4200) | Dashboard — **mock mode** |
| [http://localhost:4200?api=live](http://localhost:4200?api=live) | Dashboard — **live backend** |
| [http://localhost:4200/consent?api=live](http://localhost:4200/consent?api=live) | Consent Manager (live) |
| [http://localhost:4200/dsr?api=live](http://localhost:4200/dsr?api=live) | DSR Workflow (live) |
| [http://localhost:4200/ai-governance](http://localhost:4200/ai-governance) | AI Governance Registry |

### Kafka UI — watch messages arrive in real time
| URL | Description |
|-----|-------------|
| [http://localhost:8080](http://localhost:8080) | Kafka UI dashboard |
| [http://localhost:8080/ui/clusters/local/topics](http://localhost:8080/ui/clusters/local/topics) | All Kafka topics |
| [http://localhost:8080/ui/clusters/local/topics/consent.updated/messages](http://localhost:8080/ui/clusters/local/topics/consent.updated/messages) | Live `consent.updated` messages |
| [http://localhost:8080/ui/clusters/local/consumer-groups](http://localhost:8080/ui/clusters/local/consumer-groups) | Consumer groups + lag |

### consent-service REST API (port 3001)
| URL | Description |
|-----|-------------|
| [http://localhost:3001/health](http://localhost:3001/health) | Health check |
| [http://localhost:3001/api/consents](http://localhost:3001/api/consents) | All consents — `"source": "db"` vs `"source": "cache"` |
| [http://localhost:3001/api/consents?domain=onetrust.com](http://localhost:3001/api/consents?domain=onetrust.com) | Filter by domain |
| [http://localhost:3001/api/consents/count](http://localhost:3001/api/consents/count) | Active + total counts |

### dsr-service REST API (port 3002)
| URL | Description |
|-----|-------------|
| [http://localhost:3002/health](http://localhost:3002/health) | Health check |
| [http://localhost:3002/api/dsrs](http://localhost:3002/api/dsrs) | All DSRs |
| [http://localhost:3002/api/dsrs?status=submitted](http://localhost:3002/api/dsrs?status=submitted) | Filter by status |
| [http://localhost:3002/api/dsrs/counts](http://localhost:3002/api/dsrs/counts) | Open / overdue / total |

### Infrastructure
| Service | URL / Host | Credentials |
|---------|-----------|-------------|
| MongoDB Compass | `localhost:27017` | `admin` / `secret` |
| Redis CLI | `localhost:6379` | no auth |
| Kafka broker | `localhost:9092` | no auth |

**MongoDB Compass connection string:**
```
mongodb://admin:secret@localhost:27017/onetrust?authSource=admin
```
Collections: `consents` · `dsrs` · `processedevents`

---

## System Overview & Event Flow

```
Angular (?api=live)
  └─ consent-service :3001  ──Kafka──▶  dsr-service :3002
       │ Redis read-through cache            │ idempotency log (processed_events)
       │ MongoDB (consents)                  │ MongoDB (dsrs)
       │                                     │
       └─ publishes consent.updated ─────────┘
         event when status changes
```

**Event flow:**
1. Angular changes a consent status → `PUT /api/consents/:id`
2. consent-service saves to MongoDB, invalidates Redis cache, publishes `consent.updated` to Kafka
3. dsr-service consumes the event, checks idempotency, links matching deletion DSRs

> For full architectural details including Live vs Mock data flow, see [ARCHITECTURE.md](my-angular-custom-project/ARCHITECTURE.md).

---

## Backend Details

See [backend/README.md](backend/README.md) for the full backend guide including:
- Docker Compose setup
- curl examples to seed and test data
- Redis cache verification
- Kubernetes deployment reference
- Stop / restart commands

---

## Angular Features

| Route | Feature | Key Patterns |
|-------|---------|--------------|
| `/` | Dashboard | `combineLatest`, `OnPush`, KPI cards |
| `/consent` | Consent Manager | Reactive forms, live preview, BehaviorSubject |
| `/dsr` | DSR Workflow | HttpClient, query params, form submission |
| `/ai-governance` | AI Registry | Risk filtering, RxJS `map`/`filter` |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 19, RxJS, SCSS |
| Backend | Node.js, Express |
| Messaging | Apache Kafka (KafkaJS) |
| Cache | Redis |
| Database | MongoDB (Mongoose) |
| Containers | Docker Compose |
| Orchestration | Kubernetes (manifests in `backend/k8s/`) |
| Deployment | Netlify (frontend, main branch only) |
