# OneTrust Demo Deck
### Four Perspectives · High Level

---

## Slide 1 — Architecture (Technical)

> Three independent microservices, one Angular frontend, one event bus.
> Each service owns its data. They talk only through Kafka.

```mermaid
flowchart TD
    UI["Angular 19<BR>4 pages · mock + live mode<BR>OnPush · async pipe · RxJS"]

    UI -->|"REST"| CS["consent-service :3001<BR>Node.js · Express"]
    UI -->|"REST"| DS["dsr-service :3002<BR>Node.js · Express"]
    UI -->|"REST"| AG["ai-governance-service :3003<BR>Node.js · Express"]

    CS -->|"publishes"| K["Kafka<BR>consent.updated"]
    K  -->|"consumes"| DS

    CS & DS --> M["MongoDB"]
    AG       --> M
    CS       --> R["Redis<BR>60s cache"]

    style UI fill:#0d47a1,color:#fff
    style CS fill:#1b5e20,color:#fff
    style DS fill:#1b5e20,color:#fff
    style AG fill:#1b5e20,color:#fff
    style K  fill:#e65100,color:#fff
    style M  fill:#4a148c,color:#fff
    style R  fill:#37474f,color:#fff
```

**Three rules the architecture follows:**
- Each service deploys, scales, and fails independently
- No service calls another service directly — only through Kafka
- Angular is completely agnostic of data source — one URL param (`?api=live`) switches everything

---

## Slide 2 — User Perspective (Functional)

> What a user sees, clicks, and gets notified about — no tech jargon.

```mermaid
flowchart LR
    U["👤 User"]

    U --> A["I want to manage<BR>who can use my data"]
    U --> B["I want to request<BR>my data be deleted"]
    U --> C["I want to see<BR>which AI tools we run"]
    U --> D["I want to know<BR>when something changes"]

    A --> A1["Consent Manager<BR>Toggle opt-in · opt-out<BR>per category · per domain"]
    B --> B1["DSR Workflow<BR>Submit request<BR>Track status · due date"]
    C --> C1["AI Governance<BR>Browse inventory<BR>See risk level · guardrails"]
    D --> D1["Live Notifications<BR>Toast in header<BR>Auto — no refresh needed"]

    style U  fill:#455a64,color:#fff
    style A1 fill:#1b5e20,color:#fff
    style B1 fill:#1b5e20,color:#fff
    style C1 fill:#1b5e20,color:#fff
    style D1 fill:#4a148c,color:#fff
```

**What the user never has to do manually:**
- Link a consent change to an open deletion request — the system does it automatically
- Check if their AI tools are compliant — the dashboard always shows current state
- Refresh to see new alerts — notifications poll every 15 seconds

---

## Slide 3 — Product / Business Perspective

> Four compliance obligations this platform satisfies out of the box.

```mermaid
flowchart TD
    OB["Business Obligation"]

    OB --> P1["GDPR · CCPA<BR>Consent must be recorded,<BR>withdrawable, and auditable"]
    OB --> P2["Data Subject Rights<BR>Respond within 30 days<BR>or face regulatory penalty"]
    OB --> P3["EU AI Act<BR>High-risk AI must be<BR>inventoried and controlled"]
    OB --> P4["Real-Time Compliance<BR>Teams need alerts now,<BR>not in next week's report"]

    P1 --> S1["✅ Consent Manager<BR>Full audit trail<BR>instant opt-out"]
    P2 --> S2["✅ DSR Workflow<BR>Auto due-date · status tracking<BR>auto-linked to consent changes"]
    P3 --> S3["✅ AI Governance<BR>Risk tiers · guardrail toggle<BR>last assessed date"]
    P4 --> S4["✅ Notification Engine<BR>Polling · dedup · toast<BR>overdue alerts auto-fire"]

    style OB fill:#0d47a1,color:#fff
    style P1 fill:#b71c1c,color:#fff
    style P2 fill:#b71c1c,color:#fff
    style P3 fill:#b71c1c,color:#fff
    style P4 fill:#b71c1c,color:#fff
    style S1 fill:#1b5e20,color:#fff
    style S2 fill:#1b5e20,color:#fff
    style S3 fill:#1b5e20,color:#fff
    style S4 fill:#1b5e20,color:#fff
```

**Business metrics this enables:**
| Metric | Before | After |
|--------|--------|-------|
| DSR response tracking | Spreadsheet · manual | Automated · deadline enforced |
| Consent change visibility | Email chain | Real-time event + audit log |
| AI risk visibility | None | Inventory · rated · monitored |
| Time to alert | Days | Seconds |

---

## Slide 4 — Live Technical Demo

> What actually happens under the hood when you run `?api=live`.

```mermaid
flowchart TD
    L1["Start<BR>./backend/start.sh<BR>Docker: Kafka · MongoDB · Redis<BR>Node.js: 3 microservices<BR>Angular: localhost:4200"]

    L1 --> L2["Open<BR>localhost:4200/dsr?api=live<BR>Angular calls real backends<BR>DSR · Kafka events load<BR>Notification polling starts 15s"]

    L2 --> L3["Action<BR>Change consent to opted-out<BR>PUT /api/consents/:id fires<BR>MongoDB updated · Redis cleared<BR>Kafka publishes consent.updated"]

    L3 --> L4["Automatic<BR>dsr-service consumes event<BR>idempotency check passes<BR>DSR linked by email match<BR>KafkaEventLog written"]

    L4 --> L5["Visible<BR>Within 15s — toast fires<BR>Kafka feed updates<BR>DSR row shows 🔗 LINKED<BR>No manual refresh"]

    style L1 fill:#37474f,color:#fff
    style L2 fill:#0d47a1,color:#fff
    style L3 fill:#e65100,color:#fff
    style L4 fill:#4a148c,color:#fff
    style L5 fill:#1b5e20,color:#fff
```

**What to watch during the demo:**
- `?api=live` → green `🟢 LIVE` badge appears in every page header
- Kafka UI at `localhost:8080` → watch `consent.updated` messages appear in real time
- DSR page → `🔗 LINKED` badge and `⚡ NEW` pulse appear within 15 seconds, automatically
- Toast notification fires in the header — no click, no refresh

---

*Angular 19 · Node.js · Apache Kafka · MongoDB · Redis · Docker Compose*
