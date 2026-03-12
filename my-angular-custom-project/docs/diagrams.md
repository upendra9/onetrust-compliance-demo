# Detailed Flow Diagrams — my-angular-custom-project

> Deep-dive file-level and runtime diagrams. For the high-level overview → see [`ARCHITECTURE.md`](../ARCHITECTURE.md)

---

## Detailed Diagram 1 — Full Architecture (File Level)

```mermaid
flowchart TB
    subgraph BOOT["Bootstrap"]
        A["index.html"] --> B["main.ts<br/>bootstrapApplication"]
        B --> C["app.config.ts<br/>ApplicationConfig"]
    end

    subgraph PROV["Providers — app.config.ts"]
        P1["provideRouter(routes)<br/>withComponentInputBinding"]
        P2["provideHttpClient<br/>withInterceptors"]
        P3["provideZoneChangeDetection<br/>eventCoalescing"]
    end

    C --> P1 & P2 & P3

    subgraph ROUTE["app.routes.ts — Lazy Routes"]
        R1["path '' → dashboard.component.ts"]
        R2["path 'consent' → consent.component.ts"]
        R3["path 'ai-governance' → ai-governance.component.ts"]
        R4["path 'dsr' → dsr.component.ts"]
        R5["path '**' → redirectTo ''"]
    end

    P1 --> ROUTE

    subgraph GUARD["core/guards"]
        G["auth.guard.ts<br/>CanActivateFn<br/>returns true or navigate '/'"]
    end

    R2 & R3 & R4 --> G

    subgraph INT["core/services"]
        I["auth-interceptor.ts<br/>HttpInterceptorFn<br/>clone + setHeaders + log + catchError"]
    end

    P2 --> I

    subgraph SHELL["app.component — Shell Layout"]
        SC["app.component.ts<br/>sidebarOpen toggle"]
        SH["app.component.html<br/>router-outlet"]
    end

    ROUTE --> SH

    subgraph SHARED["shared/components"]
        HD["header.component.ts<br/>Output: menuToggled<br/>NotificationService subscriber"]
        SB["sidebar.component.ts<br/>Input: isOpen<br/>navItems array"]
        RB["risk-badge.component.ts<br/>Input: level<br/>Output: badgeClicked<br/>uses RiskLevelPipe"]
    end

    SC --> HD & SB

    subgraph FEAT["features — loaded on demand"]
        F1["dashboard.component.ts<br/>combineLatest · OnPush<br/>takeUntil · async pipe · trackBy"]
        F2["consent.component.ts<br/>FormBuilder · Validators<br/>valueChanges live preview · patchValue"]
        F3["ai-governance.component.ts<br/>BehaviorSubject filter<br/>RiskLevelPipe · toggleGuardrails"]
        F4["dsr.component.ts<br/>HttpClient · ActivatedRoute query params<br/>Router programmatic nav · DsrStatus enum"]
    end

    SH --> F1 & F2 & F3 & F4
    F3 --> RB

    subgraph SVC["core/services"]
        S1["consent.service.ts<br/>BehaviorSubject ConsentRecord<br/>upsert · updateStatus · activeCount$"]
        S2["ai-governance.service.ts<br/>BehaviorSubject AiSystem<br/>highRiskSystems$ · riskSummary$ · guardrailCoverage$"]
        S3["dsr.service.ts<br/>HttpClient via inject<br/>loadFromApi · submit · updateStatus"]
        S4["notification.service.ts<br/>Subject fire-and-forget<br/>success · error · warning · info"]
    end

    F1 --> S1 & S2
    F2 --> S1
    F3 --> S2
    F4 --> S3
    HD --> S4

    subgraph MDL["core/models"]
        M1["consent.model.ts<br/>ConsentRecord · ConsentStatus · ConsentCategory"]
        M2["ai-system.model.ts<br/>AiSystem · RiskLevel · RiskAssessment"]
        M3["dsr.model.ts<br/>DsrRequest · DsrType · DsrStatus"]
    end

    S1 --> M1
    S2 --> M2
    S3 --> M3

    subgraph PIPE["shared/pipes"]
        PI["risk-level.pipe.ts<br/>PipeTransform · pure: true<br/>high · limited · minimal · unacceptable"]
    end

    F3 --> PI

    subgraph HTTP["HTTP Layer"]
        HJ["public/assets/data/dsr-mock.json<br/>Mock GET response"]
    end

    S3 --> I
    I --> HJ

    style BOOT fill:#1565c0,color:#fff
    style PROV fill:#1a73e8,color:#fff
    style ROUTE fill:#0d47a1,color:#fff
    style GUARD fill:#e65100,color:#fff
    style INT fill:#bf360c,color:#fff
    style SHELL fill:#4a148c,color:#fff
    style SHARED fill:#6a1b9a,color:#fff
    style FEAT fill:#1b5e20,color:#fff
    style SVC fill:#2e7d32,color:#fff
    style MDL fill:#33691e,color:#fff
    style PIPE fill:#827717,color:#fff
    style HTTP fill:#37474f,color:#fff
```

---

## Detailed Diagram 2 — Runtime Application Flow (Sequence)

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Router as app.routes.ts
    participant Guard as auth.guard.ts
    participant Chunk as Lazy Chunk (JS)
    participant Component
    participant Service as BehaviorSubject Service
    participant Template
    participant Interceptor as auth-interceptor.ts
    participant API as dsr-mock.json

    User->>Browser: Types URL or clicks nav link

    Browser->>Router: URL change detected
    Router->>Guard: canActivate(route, state)
    alt Not authenticated
        Guard-->>Router: navigate(['/'])
        Router-->>Browser: Redirect to Dashboard
    else Authenticated
        Guard-->>Router: return true
    end

    Router->>Chunk: loadComponent() — dynamic import()
    Chunk-->>Browser: Download code-split JS chunk (~8-28 kB)
    Browser->>Component: Instantiate component class

    Note over Component: inject() pulls services from DI

    Component->>Service: subscribe via takeUntil(destroy$)
    Service-->>Component: BehaviorSubject emits current state

    Component->>Template: Change detection runs (OnPush)
    Template-->>Browser: DOM updated — @if / @for render

    Note over Template: async pipe auto-subscribes/unsubscribes

    User->>Component: Clicks Load Requests (DSR page)
    Component->>Service: loadFromApi()
    Service->>Interceptor: HttpClient GET request
    Interceptor->>Interceptor: clone req + setHeaders(Authorization)
    Interceptor->>API: GET /assets/data/dsr-mock.json
    API-->>Interceptor: 200 JSON response
    Interceptor->>Interceptor: log response time
    Interceptor-->>Service: Observable DsrRequest array
    Service->>Service: BehaviorSubject.next(data)
    Service-->>Component: New emission via takeUntil stream
    Component->>Template: OnPush CD triggered
    Template-->>Browser: DSR table renders with data

    User->>Component: Submits Consent Form
    Component->>Component: markAllAsTouched() — show validation
    alt Form invalid
        Component-->>Template: Show error messages
    else Form valid
        Component->>Service: upsert(newRecord)
        Service->>Service: BehaviorSubject.next(updatedRecords)
        Service-->>Component: Updated stream emits
        Template-->>Browser: Live preview + record list update
    end

    User->>Component: Toggles Sidebar (Header click)
    Component->>Component: Output menuToggled.emit()
    Component-->>Browser: app.component sidebarOpen flips
    Browser-->>Template: sidebar Input isOpen changes
    Template-->>Browser: Sidebar slides in/out (CSS transition)

    Note over Component: ngOnDestroy — destroy$.next() + complete()
    Component->>Service: takeUntil unsubscribes all streams
```

---

## Detailed Diagram 3 — Data Flow Strategy (Live vs. Mock)

This project implements a flexible data-fetching strategy that allows it to run entirely standalone (Mock mode) or connected to real microservices (Live mode).

### Data Flow Diagram

```mermaid
flowchart TD
    subgraph START["Mode Selection (ApiModeService)"]
        U["Browser URL / Session Storage"] --> |"?api=live"| LMODE["🟢 Live Mode"]
        U --> |Default / "?api=mock"| MMODE["🟡 Mock Mode"]
    end

    subgraph REQ["Request Execution (DsrService)"]
        COMP["Component"] --> |"loadFromApi()"| DSR_SVC["DsrService"]
        DSR_SVC --> |"check apiMode.isLive"| MODE_CHECK{Is Live?}
    end

    subgraph LIVE_PATH["Live Data Path"]
        MODE_CHECK --> |"Yes"| BACKEND["Express Backend<br/>(localhost:3002)"]
        BACKEND --> |"Success"| NORM["Normalize Data<br/>(_id -> id)"]
        NORM --> SUBJ["BehaviorSubject.next()"]
        
        BACKEND --> |"Failure / Unreachable"| FALLBACK["Graceful Fallback"]
        FALLBACK --> |"GET assets/data/dsr-mock.json"| MOCK_FILE_LIVE["Mock JSON Asset"]
        MOCK_FILE_LIVE --> SUBJ
    end

    subgraph MOCK_PATH["Mock Data Path"]
        MODE_CHECK --> |"No"| MOCK_FILE["Mock JSON Asset<br/>(assets/data/dsr-mock.json)"]
        MOCK_FILE --> SUBJ
    end

    SUBJ --> |"Async Stream"| COMP_UI["Component UI Update"]

    subgraph WRITE_FLOW["Write Strategy (Submit/Update)"]
        SCOMP["Component"] --> |"submit(request)"| S_SVC["DsrService"]
        S_SVC --> OPTI["Optimistic Update<br/>(Update local state immediately)"]
        OPTI --> W_CHECK{Is Live?}
        W_CHECK --> |"Yes"| POST["HTTP POST to Backend"]
        POST --> |"Success"| SYNC["Sync Server ID back to local state"]
        POST --> |"Failure"| LOG["Log Warning<br/>(Local state persists)"]
        W_CHECK --> |"No"| DONE["Done (Local only)"]
    end

    style LMODE fill:#c8e6c9,stroke:#2e7d32
    style MMODE fill:#fff9c4,stroke:#fbc02d
    style BACKEND fill:#bbdefb,stroke:#1976d2
    style FALLBACK fill:#ffccbc,stroke:#e64a19
    style OPTI fill:#f3e5f5,stroke:#7b1fa2
```

### Flow Explanations

#### 1. Mode Determination (`ApiModeService`)
The application determines its data source at startup.
- **Mock Mode (Default):** The app runs without needing the Node.js/Docker backend. It fetches static `.json` files from the `assets/` folder.
- **Live Mode:** Activated by adding `?api=live` to the URL. This setting is persisted in `sessionStorage`, so it remains active across refreshes until manually cleared or set back to `?api=mock`.

#### 2. Graceful Fallback Strategy
In **Live Mode**, the services attempt to reach the backend microservices. If the backend is down (e.g., service not started, 503 error), the `DsrService` catches the error and automatically falls back to the **Mock JSON** files. This ensures the UI remains functional and interactive even if the infrastructure is partially unavailable.

#### 3. Data Normalization
The backend uses MongoDB (returning `_id` and `createdAt`), while the frontend models use `id` and `submittedAt`. The `DsrService` performs a normalization step on the live data stream to ensure the UI components receive a consistent interface regardless of the data source.

#### 4. Optimistic Updates
For write operations (like submitting a new DSR or updating a status):
1. The service **immediately** updates the local `BehaviorSubject`.
2. The UI reflects the change instantly (zero latency).
3. If in **Live Mode**, the HTTP request is sent in the background.
4. On success, any server-generated fields (like the MongoDB ID) are patched back into the local state.
5. On failure, the app logs a warning but keeps the local change, allowing the user to continue their workflow.
