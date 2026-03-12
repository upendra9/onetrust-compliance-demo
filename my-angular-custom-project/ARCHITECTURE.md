# Architecture Overview — my-angular-custom-project

> 100,000-foot view for anyone new to the project.

---

## How the App Works (High Level)

```mermaid
flowchart TD
    User(["👤 User<br/>Opens Browser"]) --> App

    subgraph App["Angular SPA — my-angular-custom-project"]
        Boot["Bootstrap<br/>main.ts + app.config.ts<br/>Wires up the whole app"] --> Router

        Router["Router + Guard<br/>app.routes.ts + auth.guard.ts<br/>Decides which page to show"] --> Pages

        subgraph Pages["Feature Pages — loaded on demand"]
            P1["Dashboard<br/>Summary stats"]
            P2["Consent Manager<br/>Form + live preview"]
            P3["AI Governance<br/>Risk tracking"]
            P4["DSR Workflow<br/>Data subject requests"]
        end

        Pages --> State

        State["Services and State<br/>BehaviorSubject holds app data<br/>Emits updates to all subscribers"] --> Data

        Data["HTTP + Mock Data<br/>auth-interceptor.ts adds headers<br/>dsr-mock.json = sample records"]
    end

    App --> UI(["🖥️ Rendered UI<br/>Header · Sidebar · Page Content"])

    style Boot fill:#1a73e8,color:#fff
    style Router fill:#e65100,color:#fff
    style Pages fill:#1b5e20,color:#fff
    style State fill:#4a148c,color:#fff
    style Data fill:#37474f,color:#fff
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

> For detailed file-level and runtime sequence diagrams → see [`docs/diagrams.md`](docs/diagrams.md)
