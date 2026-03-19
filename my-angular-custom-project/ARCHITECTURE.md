# Architecture Overview — OneTrust Interview Prep

> 100,000-foot view for anyone new to the project.

---

## How the App Works (High Level)

```mermaid
flowchart TD
    A["Browser"] --> B["main.ts\nbootstrapApplication"]
    B --> C["app.config.ts\nRouter + HttpClient + Interceptor"]
    C --> D["app.component\nHeader + Sidebar + router-outlet"]
    D --> E["auth.guard.ts\nCanActivateFn — allow or redirect"]

    E -->|"lazy loadComponent"| F1["Dashboard\ncombineLatest 3 services\nasync pipe + OnPush"]
    E -->|"lazy loadComponent"| F2["Consent Manager\nReactive Form + CRUD\nlive banner preview"]
    E -->|"lazy loadComponent"| F3["AI Governance\nBehaviorSubject filter\nRiskLevelPipe"]
    E -->|"lazy loadComponent"| F4["DSR Workflow\nHttpClient on init\nKafka events panel"]

    F1 & F2 --> G1["consent.service\nBehaviorSubject\nGET · POST · PUT · DELETE"]
    F1 & F3 --> G2["ai-governance.service\nBehaviorSubject\nGET · POST · PATCH\nlive + mock"]
    F1 & F4 --> G3["dsr.service\nBehaviorSubject\nGET · POST · PATCH · events\nnotification polling"]

    G1 & G2 & G3 --> AM["ApiModeService\nsessionStorage toggle\nisLive: boolean"]

    AM -->|"isLive = false"| MOCK["Mock Mode\nIn-memory BehaviorSubject\npre-seeded data — no HTTP"]
    AM -->|"isLive = true"| LIVE["Live Mode\nHTTP → real microservices\nempty on backend failure\nwarning banner shown"]

    LIVE --> H["auth-interceptor.ts\nadds X-App-Name + X-Request-Id\nlogs timing · shows error toast"]

    H -->|"GET POST PUT DELETE"| CS["consent-service :3001\nNode.js + Express\nRedis read-through cache"]
    H -->|"GET POST PATCH"| DS["dsr-service :3002\nNode.js + Express\nKafka consumer\nnotification aggregator"]
    H -->|"GET /api/events"| DS
    H -->|"GET POST PATCH"| AGS["ai-governance-service :3003\nNode.js + Express\nMongoDB-backed"]

    CS --> Redis[("Redis\nread-through cache\n60s TTL")]
    CS --> Mongo[("MongoDB\nconsents collection")]
    DS --> Mongo2[("MongoDB\ndsrRequests\nKafkaEventLog\nProcessedEvent")]
    AGS --> Mongo3[("MongoDB\naiSystems collection")]
    CS -->|"consent.updated event"| Kafka["Kafka\nconsent.updated topic"]
    Kafka -->|"consumed by"| DS

    style A fill:#455a64,color:#fff
    style B fill:#0d47a1,color:#fff
    style C fill:#1565c0,color:#fff
    style D fill:#4a148c,color:#fff
    style E fill:#e65100,color:#fff
    style F1 fill:#1b5e20,color:#fff
    style F2 fill:#1b5e20,color:#fff
    style F3 fill:#1b5e20,color:#fff
    style F4 fill:#1b5e20,color:#fff
    style G1 fill:#2e7d32,color:#fff
    style G2 fill:#2e7d32,color:#fff
    style G3 fill:#2e7d32,color:#fff
    style AM fill:#e65100,color:#fff
    style MOCK fill:#37474f,color:#fff
    style LIVE fill:#0d47a1,color:#fff
    style H fill:#bf360c,color:#fff
    style CS fill:#1b5e20,color:#fff
    style DS fill:#1b5e20,color:#fff
    style AGS fill:#1b5e20,color:#fff
    style Redis fill:#4a148c,color:#fff
    style Mongo fill:#0d47a1,color:#fff
    style Mongo2 fill:#0d47a1,color:#fff
    style Mongo3 fill:#0d47a1,color:#fff
    style Kafka fill:#e65100,color:#fff
```

---

## The 4 Feature Pages

```mermaid
flowchart LR
    Shell["Shell Layout<br/>Header + Sidebar<br/>router-outlet"]

    Shell --> D["Dashboard<br/>Stats from all services<br/>async pipe + OnPush CD"]
    Shell --> C["Consent Manager<br/>Add · Toggle · Delete records<br/>Live mode: persists to MongoDB<br/>Mock mode: in-memory seed data"]
    Shell --> A["AI Governance<br/>Risk filter + badges<br/>Live mode: ai-governance-service :3003<br/>Mock mode: in-memory seed data"]
    Shell --> R["DSR Workflow<br/>Submit · update status<br/>Kafka Event Feed panel<br/>Notification polling (live mode)<br/>Backend warning banner"]

    style Shell fill:#4a148c,color:#fff
    style D fill:#1b5e20,color:#fff
    style C fill:#1b5e20,color:#fff
    style A fill:#1b5e20,color:#fff
    style R fill:#1b5e20,color:#fff
```

---

## Layer by Layer

```mermaid
flowchart TB
    L1["BROWSER<br/>index.html — entry point"]
    L2["BOOTSTRAP<br/>main.ts bootstraps the app<br/>app.config.ts registers providers"]
    L3["ROUTING<br/>app.routes.ts — 4 lazy routes<br/>auth.guard.ts — access control"]
    L4["SHELL<br/>app.component — header + sidebar + outlet"]
    L5["FEATURE COMPONENTS<br/>dashboard · consent · ai-governance · dsr"]
    L6["SERVICES<br/>consent.service · ai-governance.service<br/>dsr.service · notification.service · api-mode.service"]
    L7["DATA LAYER<br/>BehaviorSubject state · HTTP REST · MongoDB · Redis · Kafka"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7

    style L1 fill:#0d47a1,color:#fff
    style L2 fill:#1565c0,color:#fff
    style L3 fill:#e65100,color:#fff
    style L4 fill:#4a148c,color:#fff
    style L5 fill:#1b5e20,color:#fff
    style L6 fill:#2e7d32,color:#fff
    style L7 fill:#37474f,color:#fff
```

---

## Deployment & Infrastructure Overview

A 100,000-foot view of how the platform is orchestrated and connected.

```mermaid
flowchart TB
    User["User / Browser<br/>(Angular :4200)"]

    subgraph K8S["Kubernetes Cluster / Docker Compose"]
        direction TB

        subgraph APPS["Microservices"]
            direction LR
            Consent["Consent Service :3001<br/>Node.js + Express<br/>GET /api/consents<br/>POST /api/consents<br/>PUT /api/consents/:id<br/>DELETE /api/consents/:id<br/>GET /api/consents/count"]
            DSR["DSR Service :3002<br/>Node.js + Express<br/>GET /api/dsrs<br/>POST /api/dsrs<br/>PATCH /api/dsrs/:id<br/>GET /api/events<br/>GET /api/notifications"]
            AIGSVC["AI Governance Service :3003<br/>Node.js + Express<br/>GET /api/ai-systems<br/>GET /api/ai-systems/summary<br/>POST /api/ai-systems<br/>PATCH /api/ai-systems/:id/risk<br/>PATCH /api/ai-systems/:id/guardrails"]
        end

        subgraph MSG["Messaging Layer"]
            Kafka["Apache Kafka<br/>topic: consent.updated<br/>Producer: consent-service<br/>Consumer: dsr-service"]
        end

        subgraph DATA["Data and Cache Layer"]
            Mongo[("MongoDB<br/>consents<br/>dsrRequests<br/>KafkaEventLog<br/>ProcessedEvent<br/>aiSystems")]
            Redis[("Redis<br/>consent:domain:all<br/>consent:domain:count<br/>TTL 60s / 30s")]
        end
    end

    User -->|"GET · POST · PUT · DELETE"| Consent
    User -->|"GET · POST · PATCH"| DSR
    User -->|"GET /api/events"| DSR
    User -->|"GET /api/notifications"| DSR
    User -->|"GET · POST · PATCH"| AIGSVC

    Consent -->|"publishEvent consent.updated"| Kafka
    Kafka -->|"consumeMessages"| DSR

    Consent -->|"read-through cache"| Redis
    Consent -->|"write on cache miss"| Redis
    Consent -->|"findByIdAndUpdate"| Mongo
    DSR -->|"find · create · updateOne"| Mongo
    DSR -->|"save KafkaEventLog"| Mongo
    AIGSVC -->|"find · create · updateOne"| Mongo

    style User fill:#455a64,color:#fff
    style Consent fill:#1b5e20,color:#fff
    style DSR fill:#1b5e20,color:#fff
    style AIGSVC fill:#1b5e20,color:#fff
    style Kafka fill:#e65100,color:#fff
    style Mongo fill:#0d47a1,color:#fff
    style Redis fill:#4a148c,color:#fff
```

### Infrastructure Summary
- **Orchestration:** Three microservices containerized via **Docker Compose** for local development. Kubernetes manifests exist in `/backend/k8s/` but are not wired to a live cluster — promotion to K8s is a future step.
- **Messaging (Kafka):** Asynchronous event bus — `consent-service` publishes `consent.updated` when a record status changes; `dsr-service` consumes and updates linked DSR requests automatically.
- **Persistence (MongoDB):** Five collections — `consents`, `dsrRequests`, `KafkaEventLog` (full audit trail of every Kafka message received), `ProcessedEvent` (idempotency — prevents double-processing), `aiSystems` (AI inventory managed by ai-governance-service).
- **Caching (Redis):** Read-through cache on the Consent Service. Cache is invalidated on every write (POST / PUT / DELETE). Two key patterns: `consent:{domain}:all` (60s TTL) and `consent:{domain}:count:active` (30s TTL).
- **Angular Proxy:** `proxy.conf.json` routes `/api/consents` → `:3001`, `/api/dsrs` → `:3002`, and `/api/ai-systems` → `:3003` for local dev. Environment URLs are absolute (`http://localhost:3001/3002/3003`) for direct cross-origin calls with CORS.
- **Notification Polling (live mode only):** Angular DSR component runs three independent pollers — notifications every **5s**, Kafka events every **5s**, DSR list every **10s** — all using `interval()` + `switchMap` + `takeUntil(destroy$)`. The `/api/notifications` endpoint aggregates new DSRs, overdue DSRs, and linked Kafka events. Toast notifications fire only for IDs not seen in the current session (`Set<string>` dedup), with a suppression guard on the first load to prevent toast floods.

---

## Live vs Mock Data Flow (Strict Separation)

This app supports two **mutually exclusive** modes, controlled by a single URL parameter. There is **no automatic fallback** between modes — if you are in Live mode, you see only live data; if in Mock mode, you see only mock data.

### How to Toggle Modes
| Mode | URL Parameter | Behaviour |
|---|---|---|
| **Mock (Default)** | `?api=mock` or no param | In-memory BehaviorSubject, pre-seeded data. Zero backend calls. |
| **Live** | `?api=live` | HTTP calls to real microservices only. Empty tables if backend is unreachable. |

> **Note:** Mode is persisted in `sessionStorage` — once set, it survives navigation and refresh until you explicitly switch back with `?api=mock`.

### The Strategy — Strict Live / Mock Separation

Each service (`ConsentService`, `DsrService`) implements the following pattern:

1. **At startup:** `BehaviorSubject` initialises with `isLive ? [] : seedData()` — Live starts empty; Mock starts pre-seeded.
2. **On component init:** `loadFromApi()` is called.
   - **Mock mode:** Returns current subject value immediately — no HTTP, no backend needed.
   - **Live mode:** Fires `GET` to the real backend, normalises the response, updates the subject.
3. **If Live backend is unreachable:** `catchError` clears the subject to `[]` (no mock fallback), emits a message to `backendDown$`, and the UI shows a **prominent warning banner** with a Retry button.
4. **Writes (add / update / delete):**
   - **Mock mode:** In-memory only — no HTTP fired.
   - **Live mode:** Optimistic local update first (instant UI response), then HTTP in background to persist to MongoDB.

### Flow Diagram

```mermaid
flowchart TD
    Start["Component ngOnInit"] --> SVC["Service loadFromApi()"]
    SVC --> MODE{"ApiModeService\nisLive?"}

    MODE -->|"false — Mock"| MSEED["Return BehaviorSubject value\n(pre-seeded in constructor)\nNo HTTP call made"]
    MSEED --> UI_M["UI renders mock data\nAdd button hidden\n(mock adds locally only)"]

    MODE -->|"true — Live"| HTTP["HTTP GET backend API\n/api/consents or /api/dsrs"]
    HTTP -->|"200 OK"| NORM["Normalize response\nUpdate BehaviorSubject\nClear backendDown warning"]
    HTTP -->|"Error / timeout"| ERR["catchError:\nBehaviorSubject.next([])\nbackendDown$.next(errorMsg)\nNO mock fallback"]

    NORM --> UI_L["UI renders live data\nAdd · Toggle · Delete active"]
    ERR --> WARN["Warning Banner shown\n⚠ Live backend unreachable\n[Retry] button"]

    UI_L --> WRITE{"User writes\n(add / update / delete)"}
    WRITE --> OPT["Optimistic local update\n(instant UI — no flicker)"]
    OPT --> BG["Background HTTP\nPOST / PUT / DELETE\nto backend"]
    BG -->|"Success"| SYNC["Replace optimistic ID\nwith server _id"]
    BG -->|"Error"| KEEP["Keep local state\nconsole.warn only"]

    style Start fill:#455a64,color:#fff
    style SVC fill:#4a148c,color:#fff
    style MODE fill:#e65100,color:#fff
    style MSEED fill:#37474f,color:#fff
    style UI_M fill:#37474f,color:#fff
    style HTTP fill:#0d47a1,color:#fff
    style NORM fill:#1b5e20,color:#fff
    style ERR fill:#b71c1c,color:#fff
    style UI_L fill:#1b5e20,color:#fff
    style WARN fill:#e65100,color:#fff
    style WRITE fill:#4a148c,color:#fff
    style OPT fill:#2e7d32,color:#fff
    style BG fill:#0d47a1,color:#fff
    style SYNC fill:#1b5e20,color:#fff
    style KEEP fill:#37474f,color:#fff
```

### Key architectural benefit
Components are **completely agnostic** of the data source — they subscribe to an Observable. Whether data came from in-memory seed data or a real MongoDB-backed microservice is entirely abstracted by the service layer. Switching modes requires only changing a URL param.

---

## Kafka Event-Driven Flow

```mermaid
flowchart LR
    UI["Angular UI\nConsent Manager"] -->|"PUT /api/consents/:id\n(status change)"| CS["consent-service\n:3001"]
    CS -->|"Mongoose findByIdAndUpdate"| Mongo1[("MongoDB\nconsents")]
    CS -->|"redis.invalidate"| Redis[("Redis\ncache cleared")]
    CS -->|"publishEvent\nconsent.updated"| Kafka["Kafka\ntopic: consent.updated"]

    Kafka -->|"consumeMessage\ndsr-service consumer"| DS["dsr-service\n:3002"]
    DS -->|"Step 1: idempotency check"| PIE[("ProcessedEvent\ncollection")]
    DS -->|"Step 2: link DSR\nif email matches"| Mongo2[("dsrRequests\ncollection")]
    DS -->|"Step 3: audit log"| KEL[("KafkaEventLog\ncollection")]

    UI2["Angular UI\nDSR Workflow\nKafka Event Feed"] -->|"GET /api/events?limit=10"| DS
    DS -->|"KafkaEventLog.find\nsort by receivedAt desc"| KEL

    style UI fill:#455a64,color:#fff
    style CS fill:#1b5e20,color:#fff
    style Mongo1 fill:#0d47a1,color:#fff
    style Redis fill:#4a148c,color:#fff
    style Kafka fill:#e65100,color:#fff
    style DS fill:#1b5e20,color:#fff
    style PIE fill:#37474f,color:#fff
    style Mongo2 fill:#0d47a1,color:#fff
    style KEL fill:#0d47a1,color:#fff
    style UI2 fill:#455a64,color:#fff
```

### Kafka Flow Steps
1. **User toggles consent status** in Angular → Angular fires `PUT /api/consents/:id`.
2. **consent-service** saves to MongoDB, invalidates Redis, then publishes `consent.updated` to Kafka.
3. **dsr-service** Kafka consumer receives message:
   - **Step 1 — Idempotency:** Checks `ProcessedEvent` collection by `messageId`. If already processed, skips. Prevents duplicate processing if Kafka redelivers.
   - **Step 2 — Business logic:** Finds any DSR requests matching the consent's `requesterEmail`. Updates their `notes` field with an `[auto]` entry and stores the linked `consentId`.
   - **Step 3 — Audit log:** Persists the full event payload to `KafkaEventLog`, including `linkedDsrId` if a match was found.
4. **Angular DSR Workflow** polls `GET /api/events?limit=10` on load and refresh, displaying the last 10 Kafka messages in the Event Feed panel.

---

> For detailed file-level diagrams → see [`docs/app-flow.mmd`](docs/app-flow.mmd)
