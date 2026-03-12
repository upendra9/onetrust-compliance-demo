# Architecture Overview — my-angular-custom-project

> 100,000-foot view for anyone new to the project.

---

## How the App Works (High Level)

```mermaid
flowchart LR
    U["👤 User"] --> B["App Loads"]
    B --> R["Router picks a Page"]
    R --> P["Page renders"]
    P --> S["Service provides data"]
    S --> U

    style U fill:#455a64,color:#fff
    style B fill:#1a73e8,color:#fff
    style R fill:#e65100,color:#fff
    style P fill:#1b5e20,color:#fff
    style S fill:#4a148c,color:#fff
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

---

## Live vs Mock Data Flow

### What this means

This app has **two data modes** — mock (what runs now) and live (what would run in production against a real OneTrust API).

| | Mock (current) | Live (production) |
|---|---|---|
| **Data source** | `public/assets/data/dsr-mock.json` — a static JSON file bundled with the app | Real REST API endpoint e.g. `https://api.onetrust.com/dsr/v1/requests` |
| **Who serves it** | The Angular dev server / Netlify CDN | OneTrust backend (or any REST API) |
| **Auth** | Interceptor adds a fake `Authorization: Bearer mock-token` header | Interceptor adds a real JWT from an AuthService |
| **State (Consent, AI Gov)** | In-memory `BehaviorSubject` — seeded with hardcoded data, resets on refresh | Would call an API to load + persist records |
| **How to switch** | Change `dsr.service.ts` URL from the asset path to a real endpoint | No other code changes needed — interceptor already handles headers |

### The flow — current (mock)

```mermaid
flowchart LR
    DSR["DSR Component<br/>user clicks Load Requests"] --> SVC["dsr.service.ts<br/>HttpClient.get()"]
    SVC --> INT["auth-interceptor.ts<br/>adds Authorization header<br/>logs request timing"]
    INT --> MOCK["dsr-mock.json<br/>static file on CDN<br/>returns fake DSR records"]
    MOCK --> INT2["Interceptor<br/>receives 200 response<br/>logs response time"]
    INT2 --> SVC2["dsr.service.ts<br/>BehaviorSubject.next(data)"]
    SVC2 --> DSR2["DSR Component<br/>OnPush CD triggers<br/>table renders in UI"]

    style DSR fill:#1b5e20,color:#fff
    style SVC fill:#4a148c,color:#fff
    style INT fill:#bf360c,color:#fff
    style MOCK fill:#37474f,color:#fff
    style INT2 fill:#bf360c,color:#fff
    style SVC2 fill:#4a148c,color:#fff
    style DSR2 fill:#1b5e20,color:#fff
```

### The flow — live (production-ready)

```mermaid
flowchart LR
    DSR["DSR Component<br/>user clicks Load Requests"] --> SVC["dsr.service.ts<br/>HttpClient.get()"]
    SVC --> INT["auth-interceptor.ts<br/>adds real JWT token<br/>from AuthService"]
    INT --> API["Real REST API<br/>e.g. api.onetrust.com<br/>returns live DSR records"]
    API --> INT2["Interceptor<br/>handles 401 errors<br/>retries or logs out"]
    INT2 --> SVC2["dsr.service.ts<br/>BehaviorSubject.next(data)"]
    SVC2 --> DSR2["DSR Component<br/>OnPush CD triggers<br/>table renders in UI"]

    style DSR fill:#1b5e20,color:#fff
    style SVC fill:#4a148c,color:#fff
    style INT fill:#e65100,color:#fff
    style API fill:#0d47a1,color:#fff
    style INT2 fill:#e65100,color:#fff
    style SVC2 fill:#4a148c,color:#fff
    style DSR2 fill:#1b5e20,color:#fff
```

### Key insight — the interceptor is the only thing that changes

The component and service code stays **identical** between mock and live. Only two things change when going to production:

1. **`dsr.service.ts`** — swap the URL from `assets/data/dsr-mock.json` to the real API endpoint
2. **`auth-interceptor.ts`** — read a real JWT from an `AuthService` instead of using the hardcoded `mock-token`

Everything else — the component, the template, the BehaviorSubject, the OnPush change detection — works exactly the same way.

---

> For detailed file-level and runtime sequence diagrams → see [`docs/diagrams.md`](docs/diagrams.md)
