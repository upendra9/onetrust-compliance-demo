# OneTrust Privacy & AI Governance Platform
### Executive Overview — Interview Demo

---

## TL;DR — 3-Slide Summary

> If you only have 2 minutes, read these three slides. The full 10-slide deck follows below.

---

### Summary Slide 1 — What We Built & Why

```mermaid
flowchart LR
    WHY["Why It Exists<BR>────────────────<BR>Companies can't keep up with<BR>privacy law manually.<BR>GDPR · CCPA · EU AI Act<BR>require real-time tracking,<BR>30-day DSR deadlines,<BR>and AI accountability."]

    WHAT["What We Built<BR>────────────────<BR>A unified compliance platform:<BR>📋 Consent — who agreed, to what<BR>📬 DSR — delete / access requests<BR>🤖 AI Governance — risk inventory<BR>🔔 Real-time alerts — automatic"]

    WHO["Built For<BR>────────────────<BR>OneTrust interview demo<BR>aligning to 2026 strategy:<BR>AI-Ready Governance<BR>Automated DSR Workflows<BR>Event-driven OneConnector model"]

    WHY --> WHAT --> WHO

    style WHY fill:#b71c1c,color:#fff
    style WHAT fill:#1b5e20,color:#fff
    style WHO fill:#0d47a1,color:#fff
```

---

### Summary Slide 2 — How the System Works (One Flow)

```mermaid
flowchart TD
    A["👤 User opts out of consent"] --> B["consent-service saves + publishes<BR>Kafka: consent.updated"]
    B --> C["dsr-service consumes event<BR>auto-links to open DSR by email"]
    C --> D["Angular polls /api/notifications<BR>every 15 seconds"]
    D --> E["🔔 Toast appears in header<BR>✅ Consent linked to DSR #xyz"]

    A2["👤 User registers AI system"] --> F["ai-governance-service<BR>stores in MongoDB<BR>risk-rated · guardrail-tracked"]
    F --> G["Dashboard shows<BR>live risk summary + coverage %"]

    style A fill:#455a64,color:#fff
    style B fill:#e65100,color:#fff
    style C fill:#0d47a1,color:#fff
    style D fill:#4a148c,color:#fff
    style E fill:#1b5e20,color:#fff
    style A2 fill:#455a64,color:#fff
    style F fill:#0d47a1,color:#fff
    style G fill:#1b5e20,color:#fff
```

**The key insight:** A single user action triggers an automated chain — no manual handoffs, no missed deadlines, no stale dashboards.

---

### Summary Slide 3 — What Makes It Production-Ready

```mermaid
flowchart LR
    subgraph Reliability["Reliability"]
        R1["Idempotent Kafka consumer<BR>ProcessedEvent dedup<BR>no double-processing"]
        R2["Optimistic UI updates<BR>instant feedback<BR>backend syncs async"]
        R3["OnPush change detection<BR>ChangeDetectorRef.markForCheck<BR>no missed renders"]
    end

    subgraph Scale["Scale"]
        S1["Redis read-through cache<BR>60s TTL · auto-invalidate<BR>sub-ms repeat reads"]
        S2["switchMap cancels stale requests<BR>polling never overlaps<BR>takeUntil cleans up on nav"]
        S3["Docker Compose today<BR>Kubernetes manifests ready<BR>3 independently deployable services"]
    end

    subgraph Demo["Demo Flexibility"]
        D1["?api=mock — zero backend<BR>pre-seeded data<BR>works fully offline"]
        D2["?api=live — real MongoDB<BR>real Kafka events<BR>real notifications"]
        D3["Session-scoped notif dedup<BR>suppress flood on load<BR>only new alerts fire"]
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

*Full 10-slide deep-dive below ↓*

---

## Slide 1 — The Problem We Solve

> Companies face three compliance obligations simultaneously:
> managing **consent**, responding to **data rights requests**, and governing **AI systems**.
> Today these are handled in silos — manually, slowly, and without real-time visibility.

```mermaid
flowchart LR
    P1["⚠️ Consent<BR>Who agreed to what?<BR>Did they change their mind?<BR>Is the cache stale?"]
    P2["⚠️ Data Rights<BR>Someone said delete my data<BR>30-day deadline<BR>No one was notified"]
    P3["⚠️ AI Risk<BR>Which AI tools are we running?<BR>Are any high-risk?<BR>Are guardrails on?"]

    P1 & P2 & P3 --> GAP["❌ Today:<BR>Spreadsheets · Email threads<BR>Manual tracking · Missed deadlines<BR>No single source of truth"]

    GAP --> SOL["✅ This Platform:<BR>Real-time · Automated · Auditable<BR>One dashboard for all three"]

    style P1 fill:#b71c1c,color:#fff
    style P2 fill:#b71c1c,color:#fff
    style P3 fill:#b71c1c,color:#fff
    style GAP fill:#37474f,color:#fff
    style SOL fill:#1b5e20,color:#fff
```

---

## Slide 2 — Three Core Capabilities

```mermaid
flowchart TD
    Platform["🏛️ Privacy &amp; AI Governance Platform"]

    Platform --> C1["📋 Consent Management<BR>─────────────────<BR>Track opt-in · opt-out<BR>per user, domain, category<BR>Persisted · Cached · Auditable"]

    Platform --> C2["📬 DSR Workflow<BR>─────────────────<BR>Access · Delete · Portability<BR>Auto-linked to consent changes<BR>Deadline tracking · Status updates"]

    Platform --> C3["🤖 AI Governance<BR>─────────────────<BR>AI system inventory<BR>Risk rating: High · Limited · Minimal<BR>Guardrail on/off per system"]

    C1 & C2 & C3 --> OUT["🔔 Real-Time Alerts<BR>─────────────────<BR>Toast notifications<BR>No manual refresh needed<BR>New DSRs · Overdue · Linked events"]

    style Platform fill:#0d47a1,color:#fff
    style C1 fill:#1b5e20,color:#fff
    style C2 fill:#1b5e20,color:#fff
    style C3 fill:#1b5e20,color:#fff
    style OUT fill:#4a148c,color:#fff
```

---

## Slide 3 — Capability 1: Consent Management

> **Business value:** Know exactly who consented, to what, and when — and react instantly when they change their mind.

```mermaid
flowchart LR
    U["👤 User"] -->|"Gives or revokes consent"| CM["Consent Manager<BR>Add · Toggle · Delete"]

    CM --> DB[("📦 MongoDB<BR>Permanent record")]
    CM --> Cache[("⚡ Redis Cache<BR>60s fast-read layer")]
    CM -->|"Triggers downstream"| Event["📡 Event Published<BR>consent.updated"]

    DB & Cache --> API["GET /api/consents<BR>source: cache ← fast path<BR>source: db ← cache miss"]

    Event --> Auto["✅ Downstream systems<BR>notified automatically<BR>no manual handoff"]

    style U fill:#455a64,color:#fff
    style CM fill:#1b5e20,color:#fff
    style DB fill:#0d47a1,color:#fff
    style Cache fill:#4a148c,color:#fff
    style Event fill:#e65100,color:#fff
    style API fill:#2e7d32,color:#fff
    style Auto fill:#1b5e20,color:#fff
```

**Key stats at a glance:**
- Active consent count shown on dashboard in real time
- Redis cache reduces database load — sub-millisecond reads on repeat queries
- Every write invalidates cache automatically — no stale data

---

## Slide 4 — Capability 2: DSR Workflow

> **Business value:** Never miss a deletion or access request. Auto-link consent changes to open requests. Meet your 30-day regulatory deadline every time.

```mermaid
flowchart TD
    Sub["👤 Data Subject<BR>files a request"] -->|"Access · Delete<BR>Portability · Correction"| DSR["DSR System<BR>POST /api/dsrs"]

    DSR --> Created["📄 Request Created<BR>status: submitted<BR>dueDate: +30 days"]

    Created --> Track["Status Lifecycle<BR>submitted<BR>↓ in_progress<BR>↓ completed / rejected"]

    ConsentChange["🔄 Consent change<BR>on same email"] -->|"Kafka event<BR>auto-consumed"| Link["🔗 Auto-Linked<BR>linkedConsentId set<BR>audit note appended"]

    Link --> Track

    Track --> Alert["🔔 Overdue alert<BR>if dueDate &lt; today<BR>warning toast fired"]

    style Sub fill:#455a64,color:#fff
    style DSR fill:#1b5e20,color:#fff
    style Created fill:#0d47a1,color:#fff
    style Track fill:#2e7d32,color:#fff
    style ConsentChange fill:#e65100,color:#fff
    style Link fill:#4a148c,color:#fff
    style Alert fill:#b71c1c,color:#fff
```

**Why this matters:**
- GDPR / CCPA require response within **30 days** — the system enforces this automatically
- Consent changes are **auto-linked** to open DSRs — no human needed to connect the dots
- Full audit trail: every status change, every Kafka event, every link is logged

---

## Slide 5 — Capability 3: AI Governance

> **Business value:** Know every AI tool your company runs, its risk level, and whether safety guardrails are active — before a regulator asks.

```mermaid
flowchart LR
    Inv["📋 AI System Inventory<BR>─────────────────<BR>Name · Vendor · Owner<BR>Department · Type<BR>EU AI Act framework tags"]

    Inv --> Risk["🎯 Risk Classification<BR>─────────────────<BR>🔴 High — strict controls<BR>🟡 Limited — monitored<BR>🟢 Minimal — standard ops"]

    Risk --> Guard["🛡️ Guardrail Control<BR>─────────────────<BR>Toggle ON / OFF per system<BR>Coverage % tracked<BR>Last assessed date logged"]

    Guard --> Dash["📊 Dashboard Summary<BR>─────────────────<BR>Total systems<BR>High-risk count<BR>Guardrail coverage %"]

    style Inv fill:#0d47a1,color:#fff
    style Risk fill:#e65100,color:#fff
    style Guard fill:#4a148c,color:#fff
    style Dash fill:#1b5e20,color:#fff
```

**Regulatory alignment:**
| Framework | Coverage |
|-----------|----------|
| EU AI Act | Risk tiers map to Unacceptable / High / Limited / Minimal |
| NIST AI RMF | Guardrail toggle tracks control implementation |
| ISO 42001 | Last assessed date enables audit evidence |

---

## Slide 6 — How It All Connects (Event-Driven Architecture)

> **Business value:** A single user action ripples through the entire system automatically — no manual coordination, no missed steps.

```mermaid
flowchart TD
    Action["👤 User changes<BR>a consent to opted-out"]

    Action --> S1["1️⃣ Consent Service<BR>Saves to MongoDB<BR>Clears Redis cache<BR>Publishes event to Kafka"]

    S1 --> S2["2️⃣ Kafka Message Bus<BR>topic: consent.updated<BR>Delivered in milliseconds"]

    S2 --> S3["3️⃣ DSR Service<BR>Receives event<BR>Checks for duplicate (idempotent)<BR>Finds DSR by email<BR>Links consent → DSR"]

    S3 --> S4["4️⃣ Angular polls every 15s<BR>GET /api/notifications<BR>New linked event detected"]

    S4 --> S5["5️⃣ Toast appears in header<BR>✅ Consent opted-out —<BR>linked to DSR #abc123"]

    style Action fill:#455a64,color:#fff
    style S1 fill:#1b5e20,color:#fff
    style S2 fill:#e65100,color:#fff
    style S3 fill:#0d47a1,color:#fff
    style S4 fill:#4a148c,color:#fff
    style S5 fill:#2e7d32,color:#fff
```

**End-to-end in under 15 seconds. Zero manual steps.**

---

## Slide 7 — Real-Time Alerting Engine

> **Business value:** Compliance teams are notified the moment something needs attention — not when they remember to check a spreadsheet.

```mermaid
flowchart LR
    subgraph Sources["Alert Sources"]
        A1["📥 New DSR submitted"]
        A2["⏰ DSR past due date"]
        A3["🔗 Consent linked to DSR"]
    end

    Sources -->|"Aggregated by<BR>GET /api/notifications"| Engine["🧠 Notification Engine<BR>─────────────────<BR>Dedup by ID<BR>Suppress on page load<BR>Fire only NEW alerts"]

    Engine -->|"info"| T1["🔵 Blue toast<BR>New request filed"]
    Engine -->|"warning"| T2["🟡 Yellow toast<BR>Overdue — action needed"]
    Engine -->|"success"| T3["🟢 Green toast<BR>Consent auto-linked"]

    style A1 fill:#0d47a1,color:#fff
    style A2 fill:#b71c1c,color:#fff
    style A3 fill:#1b5e20,color:#fff
    style Engine fill:#4a148c,color:#fff
    style T1 fill:#0d47a1,color:#fff
    style T2 fill:#e65100,color:#fff
    style T3 fill:#1b5e20,color:#fff
```

**Smart alerting rules:**
- First page load → silently seeds "already seen" list — no toast flood
- Subsequent polls → only fire toasts for IDs not seen this session
- Auto-dismisses after 4 seconds — non-intrusive

---

## Slide 8 — Demo Flexibility (Live vs Mock)

> **Business value:** Demo to any audience, anywhere — with or without a running backend.

```mermaid
flowchart LR
    URL["URL Parameter<BR>?api=live<BR>?api=mock"]

    URL -->|"mock"| Mock["🟡 MOCK MODE<BR>─────────────────<BR>Pre-seeded demo data<BR>Zero backend needed<BR>Works offline<BR>Instant — no latency"]

    URL -->|"live"| Live["🟢 LIVE MODE<BR>─────────────────<BR>Real MongoDB data<BR>Real Kafka events<BR>Real notifications<BR>Full event-driven chain"]

    Mock --> Same["Same Angular UI<BR>Same components<BR>Seamless switch"]
    Live --> Same

    style URL fill:#e65100,color:#fff
    style Mock fill:#37474f,color:#fff
    style Live fill:#1b5e20,color:#fff
    style Same fill:#0d47a1,color:#fff
```

| | Mock Mode | Live Mode |
|---|---|---|
| Backend required | No | Yes |
| Data | Pre-seeded, in-memory | Real MongoDB |
| Kafka events | Simulated | Real consumer |
| Notifications | Silent | Polling every 15s |
| Best for | Offline demo · UI showcase | Technical deep-dive · E2E proof |

---

## Slide 9 — Technology at a Glance

```mermaid
flowchart TB
    subgraph Frontend["🖥️ Frontend — Angular 19"]
        F1["Standalone Components<BR>OnPush Change Detection<BR>Lazy-loaded routes"]
        F2["RxJS Observables<BR>BehaviorSubject state<BR>async pipe + takeUntil"]
        F3["Live · Mock mode<BR>sessionStorage toggle<BR>HttpClient interceptor"]
    end

    subgraph Backend["⚙️ Backend — Node.js Microservices"]
        B1["consent-service :3001<BR>Express · Redis · MongoDB<BR>Kafka producer"]
        B2["dsr-service :3002<BR>Express · MongoDB<BR>Kafka consumer · Notifications"]
        B3["ai-governance-service :3003<BR>Express · MongoDB<BR>AI inventory + risk API"]
    end

    subgraph Infra["🏗️ Infrastructure — Docker Compose"]
        I1["Apache Kafka<BR>Async event bus"]
        I2["MongoDB<BR>Primary data store"]
        I3["Redis<BR>Read-through cache"]
    end

    Frontend --> Backend
    Backend --> Infra

    style F1 fill:#1b5e20,color:#fff
    style F2 fill:#1b5e20,color:#fff
    style F3 fill:#1b5e20,color:#fff
    style B1 fill:#0d47a1,color:#fff
    style B2 fill:#0d47a1,color:#fff
    style B3 fill:#0d47a1,color:#fff
    style I1 fill:#e65100,color:#fff
    style I2 fill:#4a148c,color:#fff
    style I3 fill:#37474f,color:#fff
```

---

## Slide 10 — OneTrust Strategic Alignment

> This demo was built to mirror OneTrust's 2026 product direction under CEO John Heyman:
> **AI-Ready Governance** — automated workflows, real-time compliance signals, and webhook-driven integrations (OneConnector).

```mermaid
flowchart LR
    OT["OneTrust 2026<BR>Strategic Pillars"]

    OT --> P1["🤖 AI-Ready Governance<BR>AI system inventory<BR>Risk classification<BR>Guardrail enforcement"]

    OT --> P2["⚡ Automated DSR Workflows<BR>30-day deadline tracking<BR>Auto-link via Kafka events<BR>Zero manual handoff"]

    OT --> P3["🔔 Real-Time Compliance Alerts<BR>Event-driven notifications<BR>Polling · Dedup · Toast UI<BR>OneConnector webhook model"]

    OT --> P4["🔌 API-First Integration<BR>REST endpoints per service<BR>Live · Mock mode toggle<BR>Postman collection included"]

    style OT fill:#0d47a1,color:#fff
    style P1 fill:#1b5e20,color:#fff
    style P2 fill:#1b5e20,color:#fff
    style P3 fill:#1b5e20,color:#fff
    style P4 fill:#1b5e20,color:#fff
```

---

*Built as an interview showcase — Angular 19 · Node.js · Kafka · MongoDB · Redis · Docker Compose*
