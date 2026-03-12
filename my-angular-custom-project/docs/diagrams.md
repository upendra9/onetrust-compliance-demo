# Detailed Flow Diagrams — my-angular-custom-project

> Deep-dive file-level and runtime diagrams. For the high-level overview → see [`ARCHITECTURE.md`](../ARCHITECTURE.md)

---

## Detailed Diagram 1 — Full Architecture (File Level)

```mermaid
flowchart TB
    subgraph BOOT["Bootstrap"]
        A["index.html"] --> B["main.ts\nbootstrapApplication"]
        B --> C["app.config.ts\nApplicationConfig"]
    end

    subgraph PROV["Providers — app.config.ts"]
        P1["provideRouter(routes)\nwithComponentInputBinding"]
        P2["provideHttpClient\nwithInterceptors"]
        P3["provideZoneChangeDetection\neventCoalescing"]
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
        G["auth.guard.ts\nCanActivateFn\nreturns true or navigate '/'"]
    end

    R2 & R3 & R4 --> G

    subgraph INT["core/services"]
        I["auth-interceptor.ts\nHttpInterceptorFn\nclone + setHeaders + log + catchError"]
    end

    P2 --> I

    subgraph SHELL["app.component — Shell Layout"]
        SC["app.component.ts\nsidebarOpen toggle"]
        SH["app.component.html\nrouter-outlet"]
    end

    ROUTE --> SH

    subgraph SHARED["shared/components"]
        HD["header.component.ts\nOutput: menuToggled\nNotificationService subscriber"]
        SB["sidebar.component.ts\nInput: isOpen\nnavItems array"]
        RB["risk-badge.component.ts\nInput: level\nOutput: badgeClicked\nuses RiskLevelPipe"]
    end

    SC --> HD & SB

    subgraph FEAT["features — loaded on demand"]
        F1["dashboard.component.ts\ncombineLatest · OnPush\ntakeUntil · async pipe · trackBy"]
        F2["consent.component.ts\nFormBuilder · Validators\nvalueChanges live preview · patchValue"]
        F3["ai-governance.component.ts\nBehaviorSubject filter\nRiskLevelPipe · toggleGuardrails"]
        F4["dsr.component.ts\nHttpClient · ActivatedRoute query params\nRouter programmatic nav · DsrStatus enum"]
    end

    SH --> F1 & F2 & F3 & F4
    F3 --> RB

    subgraph SVC["core/services"]
        S1["consent.service.ts\nBehaviorSubject ConsentRecord\nupsert · updateStatus · activeCount$"]
        S2["ai-governance.service.ts\nBehaviorSubject AiSystem\nhighRiskSystems$ · riskSummary$ · guardrailCoverage$"]
        S3["dsr.service.ts\nHttpClient via inject\nloadFromApi · submit · updateStatus"]
        S4["notification.service.ts\nSubject fire-and-forget\nsuccess · error · warning · info"]
    end

    F1 --> S1 & S2
    F2 --> S1
    F3 --> S2
    F4 --> S3
    HD --> S4

    subgraph MDL["core/models"]
        M1["consent.model.ts\nConsentRecord · ConsentStatus · ConsentCategory"]
        M2["ai-system.model.ts\nAiSystem · RiskLevel · RiskAssessment"]
        M3["dsr.model.ts\nDsrRequest · DsrType · DsrStatus"]
    end

    S1 --> M1
    S2 --> M2
    S3 --> M3

    subgraph PIPE["shared/pipes"]
        PI["risk-level.pipe.ts\nPipeTransform · pure: true\nhigh · limited · minimal · unacceptable"]
    end

    F3 --> PI

    subgraph HTTP["HTTP Layer"]
        HJ["public/assets/data/dsr-mock.json\nMock GET response"]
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

    User->>Component: Clicks "Load Requests" (DSR page)
    Component->>Service: loadFromApi()
    Service->>Interceptor: HttpClient GET request
    Interceptor->>Interceptor: clone req + setHeaders(Authorization)
    Interceptor->>API: GET /assets/data/dsr-mock.json
    API-->>Interceptor: 200 JSON response
    Interceptor->>Interceptor: log response time
    Interceptor-->>Service: Observable<DsrRequest[]>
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
