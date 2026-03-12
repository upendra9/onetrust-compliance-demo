# Architecture Overview — my-angular-custom-project

> 100,000-foot view for anyone new to the project.

---

## How the App Works (High Level)

```mermaid
flowchart TD
    A["Browser"] --> B["main.ts\nbootstrapApplication"]
    B --> C["app.config.ts\nRouter + HttpClient + Interceptor"]
    C --> D["app.component\nHeader + Sidebar + router-outlet"]
    D --> E["auth.guard.ts\nCanActivateFn\nallow or redirect"]
    E -->|"lazy loadComponent"| F1["Dashboard\ncombineLatest 3 services\nasync pipe + OnPush"]
    E -->|"lazy loadComponent"| F2["Consent Manager\nReactive Form\nvalueChanges live preview"]
    E -->|"lazy loadComponent"| F3["AI Governance\nBehaviorSubject filter\nRiskLevelPipe"]
    E -->|"lazy loadComponent"| F4["DSR Workflow\nHttpClient on init\nActivatedRoute query params"]
    F1 & F2 --> G1["consent.service\nBehaviorSubject state"]
    F1 & F3 --> G2["ai-governance.service\nBehaviorSubject state"]
    F1 & F4 --> G3["dsr.service\nBehaviorSubject + HttpClient"]
    G3 --> H["auth-interceptor.ts\nadds Auth header\nlogs timing + catches errors"]
    H --> I["dsr-mock.json\nmock API response"]
    G1 & G2 & G3 --> J["BehaviorSubject\nasObservable to components\nasync pipe auto-manages lifecycle"]
    J -->|"emits on change"| F1 & F2 & F3 & F4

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
    style H fill:#bf360c,color:#fff
    style I fill:#37474f,color:#fff
    style J fill:#6a1b9a,color:#fff
```

---

## The 4 Feature Pages

```mermaid
flowchart LR
    Shell["Shell Layout<br/>Header + Sidebar<br/>router-outlet"]

    Shell --> D["Dashboard<br/>Stats from all services<br/>async pipe + OnPush CD"]
    Shell --> C["Consent Manager<br/>Reactive Form<br/>Live banner preview"]
    Shell --> A["AI Governance<br/>Risk filter + badges<br/>BehaviorSubject state"]
    Shell --> R["DSR Workflow<br/>HTTP call on load<br/>Route query params"]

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
    L6["SERVICES<br/>consent.service · ai-governance.service<br/>dsr.service · notification.service"]
    L7["DATA LAYER<br/>BehaviorSubject state · HTTP · mock JSON"]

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
    User["User / Browser<br/>(Angular Dashboard)"]

    subgraph K8S["Kubernetes Cluster / Docker Compose"]
        direction TB
        
        subgraph APPS["Microservices"]
            Consent["Consent Service<br/>(Node.js)"]
            DSR["DSR Service<br/>(Node.js)"]
        end

        subgraph MSG["Messaging Layer"]
            Kafka["Apache Kafka<br/>(Event Bus)"]
        end

        subgraph DATA["Data & Cache Layer"]
            Mongo[("MongoDB<br/>(Primary DB)")]
            Redis[("Redis<br/>(Fast Cache)")]
        end
    end

    User --> |HTTP / REST| Consent
    User --> |HTTP / REST| DSR

    Consent <--> |Pub/Sub| Kafka
    DSR <--> |Pub/Sub| Kafka

    Consent --> Redis
    Consent --> Mongo
    DSR --> Mongo

    style User fill:#455a64,color:#fff
    style K8S fill:#f5f5f5,stroke:#9e9e9e,stroke-dasharray: 5 5
    style Consent fill:#1b5e20,color:#fff
    style DSR fill:#1b5e20,color:#fff
    style Kafka fill:#e65100,color:#fff
    style Mongo fill:#0d47a1,color:#fff
    style Redis fill:#4a148c,color:#fff
```

### Infrastructure Summary
- **Orchestration:** The backend is containerized and managed via **Kubernetes** or **Docker Compose**.
- **Messaging (Kafka):** Acts as the asynchronous backbone, allowing services to communicate via events (e.g., `consent.updated`) without direct coupling.
- **Persistence (MongoDB):** Standard document store for consent records and DSR requests.
- **Caching (Redis):** Provides a high-speed read-through cache for the Consent Service.

---

---

## Live vs Mock Data Flow (Implemented)

This app features a **dynamic data-switching architecture**. It can run entirely standalone (Mock mode) or connect to real Node.js/Docker microservices (Live mode) with a single URL parameter.

### How to Toggle Modes
| Mode | URL Parameter | Description |
|---|---|---|
| **Mock (Default)** | `?api=mock` | Fetches static JSON from `assets/data/`. No backend needed. |
| **Live** | `?api=live` | Calls real backend APIs at `localhost:3002`. |

> **Note:** The mode is persisted in `sessionStorage`. Once you add `?api=live`, the app stays in Live mode even after refreshing or navigating, until you manually switch back.

### The Strategy — Smart Services & Fallbacks

The `ApiModeService` acts as a global toggle, while feature services like `DsrService` implement the following logic:

1. **Check Mode:** Service checks `ApiModeService.isLive`.
2. **If Mock:** Directly load the bundled JSON asset.
3. **If Live:** 
    - Attempt to call the Express/MongoDB backend.
    - **Graceful Fallback:** If the backend is unreachable (e.g., Docker not running), the service automatically catches the error and falls back to the Mock JSON data. This ensures a "zero-downtime" developer experience.
4. **Optimistic Updates:** For writes (submitting DSRs), the UI updates **instantly** in the local state, then attempts to sync with the backend in the background.

### Flow Diagram

```mermaid
flowchart TD
    U["User / Component"] --> S["Service (e.g. DsrService)"]
    S --> MODE{Is Live?}
    
    MODE -->|No| M["Load Mock JSON<br/>(assets/data/dsr-mock.json)"]
    MODE -->|Yes| L["Call Backend API<br/>(localhost:3002)"]
    
    L -->|Success| R["Normalize & Update UI"]
    L -->|Failure| F["Fallback to Mock JSON"]
    F --> R
    M --> R

    style U fill:#455a64,color:#fff
    style S fill:#4a148c,color:#fff
    style MODE fill:#e65100,color:#fff
    style M fill:#37474f,color:#fff
    style L fill:#0d47a1,color:#fff
    style F fill:#bf360c,color:#fff
```

### Key architectural benefit
The component code remains **completely agnostic** of the data source. It simply subscribes to an Observable. Whether that data came from a static file, a local cache, or a remote microservice (with a fallback) is abstracted away by the service layer.

---

> For detailed file-level and runtime sequence diagrams → see [`docs/diagrams.md`](docs/diagrams.md)
