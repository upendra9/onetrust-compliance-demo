# Functional Overview
### User Journeys · Business Requirements · Feature Flows

---

## User Journey Map

> Four goals. Four features. All connected automatically.

```mermaid
flowchart TD
    U["👤 User"]

    U --> G1["I want to manage<BR>who can use my data"]
    U --> G2["I want my data deleted<BR>or to see what you hold"]
    U --> G3["I want to know which<BR>AI tools we're running"]
    U --> G4["I want to be alerted<BR>when anything changes"]

    G1 --> F1["Consent Manager<BR>────────────────<BR>Add · toggle · delete records<BR>Per domain · per category<BR>Live: persists to MongoDB<BR>Mock: in-memory"]

    G2 --> F2["DSR Workflow<BR>────────────────<BR>Submit access · deletion request<BR>Track status + due date<BR>Auto-linked to consent changes<BR>Kafka event feed visible"]

    G3 --> F3["AI Governance<BR>────────────────<BR>Browse AI system inventory<BR>Risk: High · Limited · Minimal<BR>Toggle guardrails per system<BR>Live: persists to MongoDB"]

    G4 --> F4["Notifications<BR>────────────────<BR>Toast in header — auto-fires<BR>New DSR · overdue · linked event<BR>No refresh needed<BR>Polls every 5 seconds"]

    style U  fill:#455a64,color:#fff
    style G1 fill:#37474f,color:#fff
    style G2 fill:#37474f,color:#fff
    style G3 fill:#37474f,color:#fff
    style G4 fill:#37474f,color:#fff
    style F1 fill:#1b5e20,color:#fff
    style F2 fill:#1b5e20,color:#fff
    style F3 fill:#1b5e20,color:#fff
    style F4 fill:#4a148c,color:#fff
```

---

## Consent → DSR Auto-Link Flow

> The most important cross-feature behaviour: changing a consent automatically links to the most recent DSR for the same email — any type, any status.

```mermaid
flowchart LR
    TOGGLE["User toggles consent<BR>to opted-out"]
    CONSENT["consent-service<BR>saves to MongoDB<BR>clears Redis<BR>publishes Kafka event"]
    KAFKA["Kafka<BR>consent.updated"]
    DSR_SVC["dsr-service<BR>consumes event<BR>finds DSR by email<BR>sets linkedConsentId"]
    UI["DSR page<BR>🔗 LINKED badge appears<BR>⚡ NEW pulse badge<BR>auto-linked note in history"]

    TOGGLE --> CONSENT --> KAFKA --> DSR_SVC --> UI

    style TOGGLE fill:#455a64,color:#fff
    style CONSENT fill:#1b5e20,color:#fff
    style KAFKA fill:#e65100,color:#fff
    style DSR_SVC fill:#0d47a1,color:#fff
    style UI fill:#1b5e20,color:#fff
```

---

## DSR Status Lifecycle

```mermaid
flowchart LR
    S1["submitted"] --> S2["in-progress"]
    S2 --> S3["completed"]
    S2 --> S4["rejected"]
    S1 --> S4

    S1 -.->|"dueDate +30 days<BR>auto-computed"| DUE["⏰ Due Date<BR>overdue alert fires<BR>if not resolved"]

    style S1 fill:#bee3f8,color:#2c5282
    style S2 fill:#fefcbf,color:#744210
    style S3 fill:#c6f6d5,color:#276749
    style S4 fill:#fed7d7,color:#c53030
    style DUE fill:#b71c1c,color:#fff
```

---

## Business Requirements

### Functional Requirements

| # | Capability | What It Does |
|---|-----------|--------------|
| FR-01 | Consent CRUD | Create · read · update · delete consent records with full audit trail |
| FR-02 | Redis Cache | Read-through cache — `source: cache` vs `source: db` on every GET |
| FR-03 | DSR Submission | Submit typed request — access · deletion · portability · correction · opt-out |
| FR-04 | DSR Status Update | Progress through `submitted` → `in-progress` → `completed` / `rejected` |
| FR-05 | Kafka Auto-Link | Consent change auto-links to open DSR by `requesterEmail` — idempotent |
| FR-06 | Notification Aggregation | `/api/notifications` merges new DSRs · overdue · linked events into one feed |
| FR-07 | Toast Rendering | Header toast fires on `NotificationService` emit — OnPush safe via `markForCheck()` |
| FR-08 | Live Polling | DSR: 10s · Kafka events: 5s · notifications: 5s — all use `interval()` + `switchMap` + `takeUntil` |
| FR-09 | AI Inventory | List · register · risk-rate · toggle guardrails — seeded on first startup |
| FR-10 | Live / Mock Isolation | `?api=live` vs `?api=mock` — strict separation, no cross-mode fallback |
| FR-11 | DSR Visual Feedback | Row-flash animation (3s green→orange pulse) on newly linked DSRs · "🔗 LINKED" badge · loading spinner + "Last refreshed at HH:MM:SS" timestamp |
| FR-12 | Mock Event Simulation | In mock mode, toggling consent to opted-out sets `window._mockPendingNotification` flag — dsr.service picks this up to auto-link a matching DSR locally; full demo flow without any backend |
| FR-13 | Universal Kafka Linking | dsr-service consumer links consent events to the most recent DSR by `requesterEmail` regardless of DSR type or status — maximises demo reliability |

### Non-Functional Requirements

| # | Requirement | Approach |
|---|-------------|----------|
| NFR-01 | Performance | Redis read-through cache · optimistic UI updates |
| NFR-02 | Reliability | Idempotency via `ProcessedEvent` collection · `catchError` on every HTTP call |
| NFR-03 | Observability | `KafkaEventLog` audit trail · Kafka UI at `:8080` · `source: cache/db` on GET |
| NFR-04 | Scalability | 3 independently deployable services · Docker Compose → Kubernetes manifests |
| NFR-05 | UX | `ChangeDetectionStrategy.OnPush` · `async pipe` · no render on unrelated changes |
| NFR-06 | Demo Flexibility | Mock mode: zero backend, pre-seeded · Live mode: real MongoDB + Kafka |
| NFR-07 | Notification UX | Session dedup via `Set<string>` · page-load suppression via `initialNotificationLoadDone` |
