# Technical Architecture
### Frontend · Backend · Infrastructure — Unified View

---

## System Architecture

> Three microservices. One Angular frontend. One Kafka event bus.
> Services communicate only through Kafka — never directly.

```mermaid
flowchart TD
    UI["Angular 19<BR>localhost:4200<BR>OnPush · async pipe · RxJS<BR>mock + live mode toggle"]

    UI -->|"REST :3001"| CS["consent-service<BR>Node.js · Express · Redis"]
    UI -->|"REST :3002"| DS["dsr-service<BR>Node.js · Express · Kafka consumer"]
    UI -->|"REST :3003"| AG["ai-governance-service<BR>Node.js · Express"]

    CS -->|"publishes consent.updated"| K["Apache Kafka<BR>topic: consent.updated"]
    K  -->|"consumed by dsr-service-group"| DS

    CS --> M[("MongoDB<BR>consents")]
    DS --> M2[("MongoDB<BR>dsrRequests<BR>KafkaEventLog<BR>ProcessedEvent")]
    AG --> M3[("MongoDB<BR>aiSystems")]
    CS --> R[("Redis<BR>read-through cache<BR>TTL 60s")]

    style UI fill:#0d47a1,color:#fff
    style CS fill:#1b5e20,color:#fff
    style DS fill:#1b5e20,color:#fff
    style AG fill:#1b5e20,color:#fff
    style K  fill:#e65100,color:#fff
    style M  fill:#4a148c,color:#fff
    style M2 fill:#4a148c,color:#fff
    style M3 fill:#4a148c,color:#fff
    style R  fill:#37474f,color:#fff
```

---

## Frontend Architecture (Angular 19)

> Layered boot sequence — browser → bootstrap → routing → features → services → HTTP.

```mermaid
flowchart TD
    Browser["Browser<BR>localhost:4200"]
    Browser --> Boot["main.ts<BR>bootstrapApplication"]
    Boot --> Config["app.config.ts<BR>Router · HttpClient · Interceptor"]
    Config --> Shell["app.component<BR>Header · Sidebar · router-outlet"]
    Shell --> Guard["auth.guard.ts<BR>CanActivateFn · lazy loadComponent"]

    Guard --> F1["Dashboard<BR>combineLatest 3 services<BR>async pipe · OnPush"]
    Guard --> F2["Consent Manager<BR>Reactive Forms · CRUD<BR>live banner preview"]
    Guard --> F3["AI Governance<BR>BehaviorSubject filter<BR>risk badges · guardrail toggle"]
    Guard --> F4["DSR Workflow<BR>submit · status update<BR>Kafka event feed · notifications"]

    F1 & F2 --> SVC1["consent.service<BR>BehaviorSubject · HTTP · Redis"]
    F1 & F4 --> SVC2["dsr.service<BR>BehaviorSubject · polling · notifications"]
    F1 & F3 --> SVC3["ai-governance.service<BR>BehaviorSubject · HTTP"]

    SVC1 & SVC2 & SVC3 --> AM["ApiModeService<BR>?api=live → sessionStorage<BR>isLive: boolean"]
    AM -->|"isLive=false"| MOCK["Mock Mode<BR>in-memory seed data<BR>zero HTTP calls"]
    AM -->|"isLive=true"| INT["auth-interceptor<BR>X-App-Name · X-Request-Id<BR>timing · error toast"]

    style Browser fill:#455a64,color:#fff
    style Boot   fill:#0d47a1,color:#fff
    style Config fill:#1565c0,color:#fff
    style Shell  fill:#4a148c,color:#fff
    style Guard  fill:#e65100,color:#fff
    style F1 fill:#1b5e20,color:#fff
    style F2 fill:#1b5e20,color:#fff
    style F3 fill:#1b5e20,color:#fff
    style F4 fill:#1b5e20,color:#fff
    style SVC1 fill:#2e7d32,color:#fff
    style SVC2 fill:#2e7d32,color:#fff
    style SVC3 fill:#2e7d32,color:#fff
    style AM   fill:#e65100,color:#fff
    style MOCK fill:#37474f,color:#fff
    style INT  fill:#bf360c,color:#fff
```

---

## Backend Architecture (Microservices)

> Three services. Each independently deployable. Shared MongoDB — separate collections.

```mermaid
flowchart LR
    subgraph CS["consent-service :3001"]
        CS1["GET POST PUT DELETE<BR>/api/consents<BR>/api/consents/count"]
        CS2["Redis read-through<BR>cache miss → MongoDB<BR>cache hit → return cached"]
        CS3["On PUT status change<BR>publish consent.updated<BR>to Kafka"]
    end

    subgraph DS["dsr-service :3002"]
        DS1["GET POST PATCH<BR>/api/dsrs<BR>/api/events<BR>/api/notifications"]
        DS2["Kafka consumer<BR>dsr-service-group<BR>idempotency · DSR linking"]
        DS3["Notification aggregator<BR>new DSRs · overdue · linked<BR>?since · ?limit params"]
    end

    subgraph AG["ai-governance-service :3003"]
        AG1["GET POST PATCH<BR>/api/ai-systems<BR>/api/ai-systems/summary<BR>/api/ai-systems/:id/risk<BR>/api/ai-systems/:id/guardrails"]
        AG2["Seed on startup<BR>4 canonical AI systems<BR>idempotent countDocuments check"]
    end

    K["Kafka<BR>consent.updated"]
    CS3 -->|"publish"| K
    K   -->|"consume"| DS2

    style CS1 fill:#1b5e20,color:#fff
    style CS2 fill:#4a148c,color:#fff
    style CS3 fill:#e65100,color:#fff
    style DS1 fill:#1b5e20,color:#fff
    style DS2 fill:#e65100,color:#fff
    style DS3 fill:#0d47a1,color:#fff
    style AG1 fill:#1b5e20,color:#fff
    style AG2 fill:#37474f,color:#fff
    style K   fill:#e65100,color:#fff
```

---

## Kafka Event Flow

> A single consent change triggers a fully automated downstream chain.

```mermaid
flowchart LR
    PUT["PUT /api/consents/:id<BR>status: opted-out"]

    PUT --> SAVE["1. Save to MongoDB<BR>consents collection"]
    PUT --> CACHE["2. Invalidate Redis<BR>consent:{domain}:all"]
    PUT --> PUB["3. Publish to Kafka<BR>consent.updated<BR>key: consentId"]

    PUB --> CON["4. dsr-service consumes<BR>Kafka consumer group"]
    CON --> IDEM["5. Idempotency check<BR>ProcessedEvent collection<BR>skip if messageId seen"]
    IDEM --> LINK["6. Link DSR by email<BR>set linkedConsentId<BR>append [auto] note"]
    LINK --> LOG["7. Write KafkaEventLog<BR>full event payload<BR>linkedDsrId if matched"]

    style PUT  fill:#455a64,color:#fff
    style SAVE fill:#4a148c,color:#fff
    style CACHE fill:#37474f,color:#fff
    style PUB  fill:#e65100,color:#fff
    style CON  fill:#0d47a1,color:#fff
    style IDEM fill:#37474f,color:#fff
    style LINK fill:#1b5e20,color:#fff
    style LOG  fill:#0d47a1,color:#fff
```

---

## Real-Time UI Behaviour (DSR Workflow)

> Visual feedback makes the event-driven flow tangible during a demo.

| Feature | Detail |
|---------|--------|
| **Row-flash animation** | When a Kafka event links a DSR, the row pulses green→orange for 3 seconds via a CSS keyframe. The ID is added to `recentlyLinkedIds: Set<string>` and cleared after 10 seconds. |
| **🔗 LINKED badge** | Any DSR row with a `linkedConsentId` shows a green dashed-border badge, persisting beyond the flash. |
| **Loading spinner** | Refresh button shows a spinner while the `GET /api/dsrs` call is in flight (`isLoading: boolean`). |
| **Last-refreshed timestamp** | Displayed as "Last refreshed at HH:MM:SS" after every successful load — gives the interviewer confidence the data is live. |
| **Polling speed** | DSR polling runs every 5–10 seconds in both mock and live mode, enabling visible real-time updates on screen without manual refresh. |
| **Mock event simulation** | In mock mode, toggling a consent to `opted-out` sets `window._mockPendingNotification`. The DSR service `startNotificationPolling()` detects this flag, matches by `requesterEmail`, appends an `[auto]` note, and clears the flag — simulating the full Kafka flow with zero backend. |

---

## Notification Polling Flow

> Angular polls every 15 seconds. Only new IDs fire toasts.

```mermaid
flowchart TD
    POLL["Angular interval 15s<BR>GET /api/notifications"]

    POLL --> AGG["dsr-service aggregates<BR>new DSRs · overdue · linked events<BR>sorted newest-first"]

    AGG --> CHECK{"ID in<BR>session Set?"}
    CHECK -->|"yes"| SKIP["Discard silently"]
    CHECK -->|"no"| ADD["Add to Set"]

    ADD --> FIRST{"First load?<BR>initialNotificationLoadDone"}
    FIRST -->|"true — suppress"| SEED["Seed seen IDs only<BR>no toast on page load"]
    FIRST -->|"false — fire"| TOAST["🔔 Toast in header<BR>info · warning · success<BR>4s auto-dismiss<BR>markForCheck()"]

    style POLL  fill:#0d47a1,color:#fff
    style AGG   fill:#4a148c,color:#fff
    style CHECK fill:#e65100,color:#fff
    style SKIP  fill:#37474f,color:#fff
    style ADD   fill:#2e7d32,color:#fff
    style FIRST fill:#e65100,color:#fff
    style SEED  fill:#37474f,color:#fff
    style TOAST fill:#1b5e20,color:#fff
```

---

## Live vs Mock Mode

```mermaid
flowchart LR
    PARAM["URL: ?api=live<BR>or ?api=mock"]

    PARAM -->|"mock (default)"| MOCK["Mock Mode<BR>────────────────<BR>BehaviorSubject seed data<BR>Zero HTTP calls<BR>Works fully offline<BR>All features functional"]

    PARAM -->|"live"| LIVE["Live Mode<BR>────────────────<BR>HTTP to real backends<BR>Real MongoDB · Kafka · Redis<BR>Empty on backend failure<BR>Warning banner shown"]

    MOCK & LIVE --> SAME["Same Angular components<BR>Same Observable subscriptions<BR>Service layer abstracts the source"]

    style PARAM fill:#e65100,color:#fff
    style MOCK  fill:#37474f,color:#fff
    style LIVE  fill:#1b5e20,color:#fff
    style SAME  fill:#0d47a1,color:#fff
```

---

## Infrastructure

```mermaid
flowchart TB
    subgraph Docker["Docker Compose (local dev) — 15 containers"]
        direction LR
        subgraph App["Application"]
            SVC["3 Node.js microservices<BR>:3001 · :3002 · :3003"]
            GW["nginx API Gateway<BR>Developer Portal :80"]
        end
        subgraph Messaging["Messaging"]
            KFK["Apache Kafka + Zookeeper<BR>:9092 · :2181"]
            KUI["Kafka UI<BR>:8080"]
        end
        subgraph Storage["Storage"]
            MDB["MongoDB<BR>:27017"]
            RED["Redis<BR>:6379"]
        end
        subgraph Obs["Observability"]
            PROM["Prometheus<BR>:9090"]
            GRAF["Grafana<BR>:3000"]
            JAE["Jaeger<BR>:16686"]
        end
    end

    subgraph K8S["Kubernetes (manifests exist — not wired to cluster)"]
        direction LR
        NS["Namespace: onetrust"]
        DEP["Deployments + Services<BR>ClusterIP :80"]
        PF["Port-forward for local testing<BR>kubectl port-forward"]
    end

    Docker -.->|"promote when ready"| K8S

    style SVC  fill:#1b5e20,color:#fff
    style GW   fill:#0d47a1,color:#fff
    style KFK  fill:#e65100,color:#fff
    style KUI  fill:#37474f,color:#fff
    style MDB  fill:#4a148c,color:#fff
    style RED  fill:#37474f,color:#fff
    style PROM fill:#bf360c,color:#fff
    style GRAF fill:#e65100,color:#fff
    style JAE  fill:#1565c0,color:#fff
    style NS   fill:#0d47a1,color:#fff
    style DEP  fill:#0d47a1,color:#fff
    style PF   fill:#37474f,color:#fff
```

### Start Everything

```bash
./backend/start.sh          # starts Docker infra + 3 Node.js services + gateway + observability + Angular

# Key URLs:
open http://localhost:4200?api=live       # Angular UI in live mode
open http://localhost                     # Developer Portal (nginx gateway)
open http://localhost:3000                # Grafana (admin/admin)
open http://localhost:9090                # Prometheus
open http://localhost:16686               # Jaeger traces
open http://localhost:8080                # Kafka UI
open http://localhost:3001/api-docs       # Swagger (consent-service)
open http://localhost:3002/api-docs       # Swagger (dsr-service)
open http://localhost:3003/api-docs       # Swagger (ai-governance-service)
```

### API Endpoints

| Service | Port | Key Endpoints |
|---------|------|---------------|
| consent-service | 3001 | `GET/POST /api/consents` · `PUT/DELETE /api/consents/:id` · `GET /api/consents/count` |
| dsr-service | 3002 | `GET/POST /api/dsrs` · `PATCH /api/dsrs/:id/status` · `GET /api/events` · `GET /api/notifications` |
| ai-governance-service | 3003 | `GET/POST /api/ai-systems` · `GET /api/ai-systems/summary` · `PATCH /api/ai-systems/:id/risk` · `PATCH /api/ai-systems/:id/guardrails` |
