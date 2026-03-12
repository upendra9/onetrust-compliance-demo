# Technical Deep-Dive — Angular Architecture

> **Raw Mermaid source files (open in VS Code or mermaid.live):**
> - [`app-flow.mmd`](./app-flow.mmd) — Full end-to-end app flow (Browser → Bootstrap → Shell → Guard → Pages → Services → BehaviorSubject loop)
> - [`test-flow.mmd`](./test-flow.mmd) — Full test flow (Jasmine unit → TestBed integration → HttpTestingController → Karma runner → Mocha comparison)

This guide explains the "how" behind the dashboard. If the interviewer asks about **Angular best practices**, **Performance**, or **State Management**, use these diagrams.

---

## 1. The "Shell" Architecture (UI Layout)
The app uses a **Standalone Shell** pattern. The main layout is loaded once, and features are swapped out dynamically.

```mermaid
flowchart TD
    Main["main.ts<br/>(Bootstrap)"] --> Config["app.config.ts<br/>(Global Providers)"]
    Config --> Shell["app.component.html<br/>(Main Layout)"]

    subgraph LAYOUT["The User's View"]
        Shell --> Header["Header Component<br/>(Notifications & Mode Badge)"]
        Shell --> Sidebar["Sidebar Component<br/>(Navigation)"]
        Shell --> Outlet["Router-Outlet<br/>(Feature Pages Load Here)"]
    end

    style Shell fill:#e8eaf6,stroke:#3f51b5
    style Outlet fill:#fff9c4,stroke:#fbc02d,stroke-width:2px
```
**Why this matters:** 
- **Performance:** Only the shell loads initially. Feature code is "Lazy Loaded" only when the user clicks a link.
- **Maintainability:** Changing the Sidebar doesn't require touching any feature code.

---

## 2. The "Feature" Pattern (Clean Code)
Every feature (Consent, DSR, AI Governance) follows the exact same 3-layer pattern. This makes the codebase predictable and easy to scale.

```mermaid
flowchart LR
    View["Component<br/>(The HTML/UI)"] <--> Logic["Service<br/>(The Brains)"]
    Logic <--> State["BehaviorSubject<br/>(The State)"]
    Logic --> API["HTTP / Mock Data<br/>(The Data Source)"]

    style View fill:#f1f8e9,stroke:#558b2f
    style Logic fill:#e3f2fd,stroke:#1565c0
    style State fill:#f3e5f5,stroke:#7b1fa2
```
**Why this matters:**
- **Separation of Concerns:** The UI (Component) doesn't care where the data comes from; it only talks to the Service.
- **Testability:** You can test the Service logic without needing to render the UI.

---

## 3. The "Data Engine" (Reactive State)
We use **RxJS BehaviorSubjects** for state management. This is a "Push" model—when data changes, the UI updates automatically.

```mermaid
sequenceDiagram
    participant UI as Component (UI)
    participant SVC as Service (Logic)
    participant BS as BehaviorSubject (State)
    participant API as External API / JSON

    UI->>SVC: Request Data (e.g. Load Consents)
    SVC->>API: GET Request
    API-->>SVC: JSON Response
    SVC->>BS: .next(new_data)
    BS-->>UI: (Async Stream) Automatically Updates UI
```
**Why this matters:**
- **OnPush Change Detection:** The app only re-renders when the data stream emits a new value, making it extremely fast.
- **Real-time feel:** Multiple parts of the UI can listen to the same stream and update simultaneously.

---

## 4. Live Mode & Fallback Strategy
This shows how the app handles the switch between **Mock** (offline) and **Live** (backend) modes.

```mermaid
flowchart TD
    Req["UI Request"] --> Mode{isLive Mode?}
    
    Mode -->|Yes| Backend["Call Node.js API"]
    Mode -->|No| Mock["Load Mock JSON File"]
    
    Backend -->|Error / Timeout| Fallback["Graceful Fallback to Mock"]
    
    Fallback --> Update["Update UI State"]
    Backend -->|Success| Update
    Mock --> Update

    style Mode fill:#fff3e0,stroke:#e65100
    style Fallback fill:#ffebee,stroke:#c62828
```
**Why this matters:**
- **Zero-Downtime DX:** Developers can work on the frontend even if the backend team hasn't finished the API yet.
- **Resilience:** If a microservice goes down in production, the app can still show "last known good" or fallback data instead of a blank screen.

---
