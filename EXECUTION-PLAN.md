# OneTrust Interview Prep — Full Execution Plan
> Self-contained. All research pre-done. Execute immediately in a fresh session.
> Last updated: March 2026 | Status: READY TO EXECUTE

---

## HOW TO USE THIS FILE IN A FRESH SESSION
1. Read this file in full
2. Execute Step 1 → Step 2 → Step 3 → Step 4 in order
3. Do NOT re-browse the portal or do new web searches — all data is here

---

## FOLDER
All output files go to:
```
/Users/upendrakonangi/dev/4archive/learn/github-repo/WORK-Projects/onetrust-company/
```

---

## OUTPUT FILES TO CREATE/UPDATE
| File | Action | Tool |
|------|--------|------|
| `slides-preview.md` | Append Slides 4+5 + bucket summary + STAR analysis + Mermaid code | Write/Edit |
| `onetrust-performance.xlsx` | Create new with STAR table (12 rows, 9 columns) | `anthropic-skills:xlsx` skill |

---

# ══════════════════════════════════════════
# STEP 1 — APPEND TO slides-preview.md
# ══════════════════════════════════════════

Append the following content to the END of the existing file at:
`/Users/upendrakonangi/dev/4archive/learn/github-repo/WORK-Projects/onetrust-company/slides-preview.md`

---

### CONTENT TO APPEND (copy verbatim):

```
---

## ╔══ SLIDE 4 of 5 ══════════════════════════════════════════════════════╗
## Portal Deep-Dive: my.onetrust.com/s/

┌──────────────────────────────────────────────────────────────────────┐
│ ██████████████████████████████████████████████████████████████████   │
│ █  OneTrust                                             [logo area] █ │  ← Navy #1A1F36
│ ██████████████████████████████████████████████████████████████████   │
│                                                                      │
│   The Customer Portal: Platform & Architecture Analysis              │
│   ────────────────────────────────────────────────────               │
│   Authenticated analysis of my.onetrust.com/s/                       │
└──────────────────────────────────────────────────────────────────────┘

  PORTAL TECH STACK (CONFIRMED)          PORTAL STRUCTURE
  ╔══════════════════════════════╗
  ║  PLATFORM                    ║   ① Knowledge  — KB articles, developer docs
  ║  Salesforce Experience Cloud ║   ② Support    — cases, troubleshooting, status
  ╠══════════════════════════════╣   ③ Community  — groups, discussions, peer Q&A
  ║  AI LAYER                    ║   ④ Training   — courses, certifications, labs
  ║  AI Copilot (Einstein/LLM)   ║   ⑤ Success    — webinars, idea exchange, news
  ╠══════════════════════════════╣   ⑥ Partner Portal — partner resources/listings
  ║  SERVICE LAYER               ║
  ║  Knowledge Articles (ka*)    ║   VERSIONING SCHEME
  ║  Cases (/s/case/Case/)       ║   202601.1.6 =
  ║  Topics (/s/topic/0TO...)    ║   Year(2026)+Month(01)+Major(1)+Patch(6)
  ╠══════════════════════════════╣
  ║  IDENTITY                    ║   LATEST RELEASE: Jan 29, 2026
  ║  Okta SSO                    ║   All 6 product pillars ship every cycle
  ╚══════════════════════════════╝

  LIVE-OBSERVED ISSUES:
  ❌ JS TypeError on load: Cannot read properties of null (reading 'after')
  ❌ OneTrust's own CMP banner fires on authenticated sessions (ironic)
  ❌ Multiple simultaneous loading states — no skeleton screens
  ❌ javascript:void(0) links — breaks open-in-tab, hurts SEO
  ❌ Full CSR via Salesforce Experience Cloud — no server-side rendering

  HOW TO TALK ABOUT THIS:
  "I logged into the portal before this interview. The /s/ URL path,
   Salesforce Knowledge Article IDs (ka prefix + 18-char record IDs),
   and case routing patterns confirm Salesforce Experience Cloud.
   There's also a live JS error on every first load — a null reference
   in an LWC component lifecycle. And OneTrust's own cookie banner fires
   even for authenticated users — the very thing they sell."

──────────────────────────────────────────────────────────────────────
  Independent Technical Analysis | [Your Name] | March 2026      [4/5]


## ╔══ SLIDE 5 of 5 ══════════════════════════════════════════════════════╗
## Where OneTrust Is Going

┌──────────────────────────────────────────────────────────────────────┐
│ ██████████████████████████████████████████████████████████████████   │
│ █  OneTrust                                             [logo area] █ │  ← Navy #1A1F36
│ ██████████████████████████████████████████████████████████████████   │
│                                                                      │
│   OneTrust's Strategic Direction: 2025–2026 and Beyond               │
│   ───────────────────────────────────────────────────────            │
│   From privacy compliance to real-time AI governance infrastructure  │
└──────────────────────────────────────────────────────────────────────┘

  THE BIG BET (announced March 9, 2026):
  Real-Time AI Governance — shifting from static checklists
  to a continuous control plane for AI systems

  NEW CAPABILITIES LAUNCHED:
  ① AI Guardrail Enforcement
     → Continuously inspects GenAI, ML models, and AI agents
     → Detects guardrail violations and policy breaches in real time
     → No more point-in-time audits

  ② AI Policy Manager
     → Prebuilt standards-aligned policy library
     → Transforms policies into machine-readable, enforceable code
     → Applied dynamically inside data pipelines

  ③ Data Policy Enforcement
     → Closes the "enforcement gap" — governance intent → operational control
     → Ownership, purpose, lineage, lifecycle — always current
     → Eliminates manual assessments for AI data flows

  ④ Azure OpenAI Integration (expanded)
     → AI agent governance across Microsoft stack
     → Foundation for multi-cloud AI oversight

  MARKET SIGNALS:
  ┌────────────────────────────────────────────────────┐
  │ >50% of orgs expect governance budgets to          │
  │ increase 20%+ in next year                         │
  │                                                    │
  │ New CEO: explicitly positioning OneTrust as        │
  │ "AI governance infrastructure" — not privacy tool  │
  │                                                    │
  │ IDC MarketScape Leader 2025 — Data Privacy         │
  │ 14,000+ customers | 50%+ of Fortune 500            │
  └────────────────────────────────────────────────────┘

  HOW TO TALK ABOUT THIS:
  "OneTrust is making a deliberate pivot from being a privacy
   compliance tool to becoming the continuous control plane for
   all AI systems. The March 2026 launch of real-time AI guardrail
   enforcement is their biggest product bet. They're not just
   tracking consent anymore — they're governing AI behaviour in
   production, in real time, across models and agents."

──────────────────────────────────────────────────────────────────────
  Independent Technical Analysis | [Your Name] | March 2026      [5/5]


---

## 🗂️ PRODUCT BUCKET SUMMARY — All 31 Products Across 7 Pillars

### 🤖 PILLAR 1: AI Governance (1 product)
| Product | What It Does |
|---------|-------------|
| AI Governance | Inventory AI systems, run impact assessments, enforce guardrails and policies in real time |

### 🍪 PILLAR 2: Consent & Preferences (5 products)
| Product | What It Does |
|---------|-------------|
| Cookie Consent | Deploy cookie banners, collect and record web consent |
| Mobile App Consent | Native SDK for iOS/Android in-app consent flows |
| Policy & Notice Management | Lifecycle management for legal/privacy policies |
| Privacy Notice Management | Version-controlled, multi-language privacy notices |
| Universal Consent & Preference Management | Cross-channel preference centre — one view of consent state |

### 📊 PILLAR 3: Data Use Governance (9 products)
| Product | What It Does |
|---------|-------------|
| Data Catalog | Centralised inventory of all data assets across the org |
| Data Discovery | Automated scanning and classification of sensitive data |
| Assessment Automation | Automate PIAs, DPIAs, AI impact assessments |
| Data Mapping Automation | Auto-generate data flows, RoPA (Records of Processing) |
| Data Redaction | Mask or remove sensitive data from documents/records |
| Data Subject Request (DSR) Automation | DSAR intake, routing, fulfilment and audit trail |
| DataGuidance | Regulatory research library — 300+ jurisdictions |
| Incident Management | Breach notification workflows, regulatory reporting |
| Maturity & Planning | Score and benchmark privacy programme maturity |

### 🔐 PILLAR 4: Privacy Automation (also includes Training)
| Product | What It Does |
|---------|-------------|
| Training | Employee privacy and compliance training modules |
(Note: Assessment Automation, Data Mapping, DSR Automation, DataGuidance, Incident Management, Maturity & Planning all span Pillars 3 and 4)

### ⚙️ PILLAR 5: Tech Risk & Compliance (7 products)
| Product | What It Does |
|---------|-------------|
| Audit Management | Plan, execute, and track internal and external audits |
| Certification Automation | Automate evidence collection for ISO 27001, SOC 2, etc. |
| Compliance Automation | Continuous monitoring against regulatory frameworks |
| Enterprise Policy Management | Company-wide policy creation, distribution, attestation |
| Issues Management | Risk issue tracking, assignment, and remediation tracking |
| IT Risk Management | IT/cyber risk assessments and treatment plans |
| Questionnaire Response Automation (QRA) | Auto-answer security/privacy RFPs using prior responses |

### 🤝 PILLAR 6: Third-Party Management (3 products)
| Product | What It Does |
|---------|-------------|
| Third-Party Due Diligence | Screen and onboard vendors — privacy and security checks |
| Third-Party Risk Exchange (Vendorpedia) | Pre-assessed profiles for 6,000+ global vendors |
| Third-Party Risk Management | Continuous vendor monitoring and risk scoring |

### 🏗️ PILLAR 7: Platform (6 components)
| Component | What It Does |
|-----------|-------------|
| Account Management | User provisioning, role-based access, org hierarchy |
| Dashboards & Reporting | Cross-product analytics, KPIs, board-ready reports |
| Global Data Manager | Data residency controls, cross-border transfer management |
| Integrations | 200+ pre-built connectors (Salesforce, ServiceNow, JIRA, etc.) |
| Settings & Administration | System-wide config, SSO, audit logs, API keys |
| Trust Center | Customer-facing trust and compliance evidence portal |


---

## ⭐ STAR-METHOD PERFORMANCE ISSUES

### PUBLIC SITE ISSUES (6)

---
**ISSUE 1: LCP Degradation from Cookie Banner**
- **S (Situation)**: OneTrust.com's own CMP script increases Largest Contentful Paint from 1.43s to 3.61s — a 152% degradation — pushing the site above Google's 2.5s "Needs Improvement" threshold on every page load for every new visitor globally.
- **T (Task)**: Restore LCP to baseline (~1.43s) without reducing consent opt-in rates or removing the consent banner.
- **A (Action)**: A/B test delayed CMP initialisation — defer the banner until after the LCP element has been painted and measured. Zero code change required; only initialisation timing changes. Measure LCP with and without delay using RUM data.
- **R (Result)**: Estimated LCP recovery to ~1.43s baseline. Improved Google Core Web Vitals score → better organic search ranking. Measurable experiment with clear hypothesis and rollback path.
- **Priority**: HIGH | **Effort**: LOW

---
**ISSUE 2: INP Failure on Accept All Button**
- **S (Situation)**: The `#onetrust-accept-btn-handler` — the most-clicked element on every page — achieves "Good" INP responsiveness only 31% of the time. 31% rates as "Poor". Mobile P75 = 113ms against a 200ms good threshold. INP has been a Core Web Vital since March 2024.
- **T (Task)**: Improve interaction responsiveness of the accept button to >75% "Good" rating without changing the consent flow UX.
- **A (Action)**: Wrap the accept button handler using the `scheduler.yield` API. This yields to the browser between tasks, breaking up the long synchronous main-thread work (`allowAllEvent`, `updateGtmMacros`, `closeOptanonAlertBox`). Single-function change, 5–10 lines of code.
- **R (Result)**: Estimated INP improvement from 113ms to sub-50ms. "Good" rating increases from 31% to projected 80%+. Directly impacts Core Web Vitals score used in Google ranking signals.
- **Priority**: HIGH | **Effort**: LOW

---
**ISSUE 3: Render-Blocking Consent Scripts**
- **S (Situation)**: OneTrust consent scripts load synchronously (without `async` or `defer` attributes), blocking First Contentful Paint on every page load. The browser cannot render any content until these scripts finish downloading and executing.
- **T (Task)**: Unblock FCP without breaking consent collection or the downstream GTM/analytics load order dependency.
- **A (Action)**: Add `defer` to the OneTrust script tag and use the OneTrust `OptanonWrapper` callback pattern to ensure GTM and analytics fire only after consent is established. Test with a staging environment using WebPageTest to confirm FCP improvement.
- **R (Result)**: Estimated FCP improvement of 300–500ms on typical connections. Users see content faster. Consent still collected before any marketing pixels fire.
- **Priority**: HIGH | **Effort**: LOW

---
**ISSUE 4: CSS Animation Layout Repaints**
- **S (Situation)**: The cookie consent banner uses CSS `visibility` and `bottom` property transitions for its show/hide animation. Both properties trigger full style recalculation and layout repaints on the browser's main thread, causing frame jank on every page load for every new visitor.
- **T (Task)**: Eliminate layout repaints from the banner animation without changing the visual appearance.
- **A (Action)**: Replace `visibility`/`bottom` transitions with `transform: translateY()` combined with `opacity`. These properties run on the GPU compositor thread with zero layout cost. Two CSS property changes, no JavaScript changes.
- **R (Result)**: Banner entry/exit animation runs at 60fps on the compositor thread. Eliminates jank on every page load globally. For a banner serving millions of sessions, this compounds into measurable CLS and paint improvement.
- **Priority**: MEDIUM | **Effort**: LOW

---
**ISSUE 5: Script Execution Bottleneck — updateGtmMacros**
- **S (Situation)**: `updateGtmMacros` is the single largest script execution cost on the page. `closeOptanonAlertBox` takes 11.16ms. `allowAllEvent` attempts too many synchronous tasks in a single call, creating a long task on the main thread that blocks user interaction.
- **T (Task)**: Break up the long task without breaking the consent → GTM → analytics firing chain.
- **A (Action)**: Use `scheduler.yield` inside `allowAllEvent` to break work into microtasks. Audit `updateGtmMacros` for any redundant operations (duplicate pushes to `dataLayer`, synchronous loops). Profile with Chrome DevTools Performance panel to identify the heaviest subtasks.
- **R (Result)**: Reduced long task duration → improved INP and TBT (Total Blocking Time). Better Lighthouse scores. More responsive page during the critical first-interaction window.
- **Priority**: MEDIUM | **Effort**: MEDIUM

---
**ISSUE 6: Analytics Cascade Failure**
- **S (Situation)**: Because consent scripts load synchronously and block GTM, any user who bounces before interacting with the consent banner generates zero analytics data. This means conversion funnel data is structurally incomplete — the most important sessions (first-time visitors who bounce) are invisible to analytics.
- **T (Task)**: Capture meaningful analytics signals for all sessions, including pre-consent bounces, without violating GDPR/CCPA consent requirements.
- **A (Action)**: Implement a consent-free, cookieless analytics baseline using privacy-safe signals (page URL, referrer, session duration) that do not require consent under most regulations. Fire these before the consent check. Full tracking (cookies, fingerprinting) fires only post-consent as today.
- **R (Result)**: Complete funnel visibility including pre-consent sessions. Better attribution for SEO and paid campaigns. Compliance maintained — cookieless baseline requires no consent under GDPR Article 6 legitimate interests for analytics.
- **Priority**: MEDIUM | **Effort**: MEDIUM

---

### PORTAL ISSUES (6)

---
**ISSUE 7: JavaScript TypeError on Portal Load**
- **S (Situation)**: On every first load of my.onetrust.com/s/, a modal error dialog appears: "Uncaught TypeError: Cannot read properties of null (reading 'after') throws at https://my.onetrust.c..." — This is a Salesforce LWC (Lightning Web Component) component lifecycle error. The error is user-visible, interrupting the first experience.
- **T (Task)**: Eliminate the error dialog from the first-load experience for all portal users.
- **A (Action)**: Identify the LWC component calling `.after()` on a null DOM node — likely a component trying to insert an element before its parent is rendered. Add a null guard: `if (element) element.after(...)`. Review Salesforce component lifecycle hooks (`connectedCallback`, `renderedCallback`) for the offending component. Test fix in a sandbox org.
- **R (Result)**: Error dialog eliminated. Clean first-load experience. Reduces support tickets from confused customers who see the error. Reflects well on the company's own platform quality.
- **Priority**: HIGH | **Effort**: MEDIUM

---
**ISSUE 8: CMP Banner Shown to Authenticated Portal Users**
- **S (Situation)**: OneTrust's own cookie consent banner fires on every page of my.onetrust.com/s/ — including for fully authenticated, logged-in users. This is the product OneTrust sells. Showing it to paying customers who are already logged into the platform creates friction and is ironic.
- **T (Task)**: Suppress the CMP banner for authenticated portal users while maintaining it for anonymous/public visitors.
- **A (Action)**: Check for active session/authentication state before initialising the CMP. If `user.isAuthenticated` is true in the Salesforce Experience Cloud context, skip CMP initialisation. Alternatively, use OneTrust's own `OptanonWrapper` to check for a session cookie before displaying the banner.
- **R (Result)**: Authenticated users get a clean, friction-free portal experience. Removes an embarrassing self-referential inconsistency. Demonstrates product maturity. Likely reduces bounce rate on authenticated portal sessions.
- **Priority**: HIGH | **Effort**: LOW

---
**ISSUE 9: Multiple Simultaneous Loading States — No Skeleton UI**
- **S (Situation)**: The portal DOM contains 2 simultaneous "Loading" generic elements during page initialisation, with no skeleton screens or content placeholders. Content pops in abruptly after JavaScript finishes rendering, creating a jarring visual experience and giving users no sense of progress.
- **T (Task)**: Provide perceived performance improvement and reduce layout shift during component loading.
- **A (Action)**: Implement Salesforce Experience Cloud skeleton screens using SLDS (Salesforce Lightning Design System) `slds-skeleton` utility classes on component containers. Add skeleton placeholders that match the shape of the content that will load. These render server-side before LWC hydration, so users see structure immediately.
- **R (Result)**: Perceived load time reduction — users see content shape immediately. Eliminates abrupt content pop-in. Reduces CLS (Cumulative Layout Shift). Aligns with SLDS design system patterns already in use.
- **Priority**: MEDIUM | **Effort**: MEDIUM

---
**ISSUE 10: javascript:void(0) Navigation Links**
- **S (Situation)**: Most navigation links in the Salesforce Experience Cloud portal use `href="javascript:void(0);"` — this means links cannot be right-clicked → Open in New Tab, cannot be bookmarked, break browser back/forward navigation, and are invisible to search engine crawlers.
- **T (Task)**: Replace void(0) links with proper URL-based navigation while preserving client-side routing behaviour.
- **A (Action)**: Use Salesforce Experience Cloud's `NavigationMixin` with proper `PageReference` objects instead of void(0) href patterns. For all knowledge article and topic links, use the standard `/s/article/{id}` path pattern with real hrefs that also trigger client-side navigation via NavigationMixin.
- **R (Result)**: Right-click and open-in-new-tab works. Browser navigation history works correctly. Search engines can crawl portal pages. Accessibility improved — screen readers can announce destinations. Aligns with Salesforce Experience Cloud best practices.
- **Priority**: MEDIUM | **Effort**: LOW

---
**ISSUE 11: Full Client-Side Rendering — No SSR**
- **S (Situation)**: Salesforce Experience Cloud uses full client-side rendering (CSR) by default. Every portal page load requires the browser to download, parse, and execute the full Salesforce JavaScript bundle before rendering any content. Time to First Byte (TTFB) is fast but Time to Interactive (TTI) is slow due to heavy JS.
- **T (Task)**: Reduce time-to-content for portal pages, especially for users on slower connections or mobile devices.
- **A (Action)**: Evaluate Salesforce's Enhanced LWR (Lightning Web Runtime) Sites which supports partial server-side rendering. Alternatively, cache pre-rendered HTML snapshots of high-traffic portal pages (home, topic catalog, release notes) using Salesforce's CDN edge caching. For the Knowledge Base specifically, consider static site generation of popular articles.
- **R (Result)**: Faster first meaningful paint for portal users. Improved experience on mobile and slower networks. Better Core Web Vitals for the portal. Enables search engine indexing of portal content (currently blocked by CSR).
- **Priority**: HIGH | **Effort**: HIGH

---
**ISSUE 12: No Skeleton Screens on Knowledge Article Load**
- **S (Situation)**: When navigating to a Knowledge Base article (e.g., /s/article/ka0RO000000uhYXYAY), the page renders a blank white area while the LWC component fetches and renders the article content. There is no loading indicator, skeleton, or content placeholder.
- **T (Task)**: Provide visual feedback during article load without a full SSR rewrite.
- **A (Action)**: Add an `slds-skeleton` placeholder with a title-shaped div and 3–4 paragraph-shaped divs inside the article LWC component's template, conditionally shown while `isLoading === true`. Toggle off once data returns from the Salesforce knowledge API.
- **R (Result)**: Users see article structure immediately. Perceived load time reduced. Consistent with SLDS design patterns. Low-effort, high-visibility improvement. Deliverable in a single sprint.
- **Priority**: LOW | **Effort**: LOW


---

## 🏗️ MERMAID ARCHITECTURE DIAGRAM

Render this using the Mermaid MCP tool. Code to use:

```mermaid
graph TB
    subgraph PUBLIC["🌐 PUBLIC MARKETING LAYER — onetrust.com"]
        AEM["Adobe Experience Manager\n(AEM) — CMS"]
        CF["Cloudflare\nWAF + CDN"]
        JQ["jQuery 3.x\n(Legacy JS)"]
        MK["Marketo\nForms + Lead Routing"]
        OKT["Okta\nEnterprise SSO"]
    end

    subgraph PORTAL["🔐 CUSTOMER PORTAL — my.onetrust.com/s/"]
        SFEC["Salesforce Experience Cloud\n(Portal Platform)"]
        COPA["AI Copilot\n(Einstein / LLM)"]
        KB["Knowledge Base\nArticles (ka prefix IDs)"]
        CASE["Support Cases\nService Cloud"]
        COMM["Community\nDiscussions + Groups"]
        REL["Release Notes\nVersioned by Product"]
    end

    subgraph PRODUCTS["📦 PRODUCT PLATFORM — 7 Pillars, 31 Products"]
        P1["🤖 AI Governance\nGuardrails · Policy Manager · Real-time"]
        P2["🍪 Consent & Preferences\nCookie · Mobile · Universal"]
        P3["📊 Data Use Governance\nCatalog · Discovery · DSR · DataGuidance"]
        P4["🔐 Privacy Automation\nAssessments · Data Mapping · Incidents"]
        P5["⚙️ Tech Risk & Compliance\nAudit · Cert · QRA · IT Risk"]
        P6["🤝 Third-Party Management\nDue Diligence · Risk Exchange · Vendorpedia"]
        P7["🏗️ Platform\nAccount · Dashboards · Integrations · Trust Center"]
    end

    subgraph INFRA["☁️ INFRASTRUCTURE LAYER"]
        CDN["Global CDN\n250+ PoPs"]
        ADOBE["Adobe CDN\nAsset Delivery"]
        CW["Cloudflare Workers\n(Edge SSR — planned)"]
        API["REST + GraphQL API\nGateway"]
        GDM["Global Data Manager\nData Residency Controls"]
    end

    CF --> AEM
    AEM --> JQ
    AEM --> MK
    OKT --> SFEC
    SFEC --> COPA
    SFEC --> KB
    SFEC --> CASE
    SFEC --> COMM
    SFEC --> REL
    SFEC --> PRODUCTS
    P7 --> API
    API --> PRODUCTS
    INFRA --> PUBLIC
    INFRA --> PORTAL
    CDN --> PORTAL
    ADOBE --> PUBLIC
    GDM --> P3
```


---

## 🏗️ ARCHITECTURE DIAGRAM — SIMPLIFIED (for slides-preview.md)

```
╔══════════════════════════════════════════════════════════════════════╗
║          OneTrust Full Platform Architecture                         ║
╠══════════════════════════════════════════════════════════════════════╣
║  PUBLIC MARKETING (onetrust.com)                                     ║
║  ┌────────────┐ ┌──────────────┐ ┌──────────┐ ┌──────────────────┐ ║
║  │ Cloudflare │ │    Adobe     │ │ jQuery   │ │ Marketo + Okta   │ ║
║  │ WAF + CDN  │ │ Exp. Manager │ │ (Legacy) │ │ MarTech+Identity │ ║
║  └────────────┘ └──────────────┘ └──────────┘ └──────────────────┘ ║
╠══════════════════════════════════════════════════════════════════════╣
║  CUSTOMER PORTAL (my.onetrust.com/s/)                               ║
║  ┌─────────────────────────────────────────────────────────────────┐ ║
║  │ Salesforce Experience Cloud                                     │ ║
║  │ Knowledge │ Support Cases │ Community │ Training │ AI Copilot  │ ║
║  └─────────────────────────────────────────────────────────────────┘ ║
╠══════════════════════════════════════════════════════════════════════╣
║  PRODUCT PLATFORM — 7 Pillars, 31 Products                          ║
║  ┌──────────┐┌──────────┐┌──────────┐┌──────────┐┌──────────────┐ ║
║  │    AI    ││ Consent  ││   Data   ││  Privacy ││    Tech      │ ║
║  │Governance││& Prefs   ││   Gov    ││   Auto   ││   Risk &     │ ║
║  └──────────┘└──────────┘└──────────┘└──────────┘│  Compliance  │ ║
║  ┌──────────────────────┐              ┌──────────┤              │ ║
║  │  Third-Party Mgmt    │              │ Platform └──────────────┘ ║
║  │  Due Dil│Risk Ex│TPR │              │ Account│Dashboards│Integr  ║
║  └──────────────────────┘              └──────────────────────────┘ ║
╠══════════════════════════════════════════════════════════════════════╣
║  INFRASTRUCTURE                                                      ║
║  Global CDN (250+ PoPs) │ Cloudflare Workers │ Adobe CDN │ API GW  ║
╚══════════════════════════════════════════════════════════════════════╝
```


---

# ══════════════════════════════════════════
# STEP 2 — RENDER MERMAID DIAGRAM
# ══════════════════════════════════════════

Use the Mermaid MCP tool: `mcp__319f7618-b74b-4271-8f7c-1f5653212c25__validate_and_render_mermaid_diagram`

Title: "OneTrust Full Platform Architecture"
Use the mermaid code block from the MERMAID ARCHITECTURE DIAGRAM section above.


---

# ══════════════════════════════════════════
# STEP 3 — CREATE EXCEL FILE
# ══════════════════════════════════════════

Use the `anthropic-skills:xlsx` skill.

File: `onetrust-performance.xlsx`
Folder: `/Users/upendrakonangi/dev/4archive/learn/github-repo/WORK-Projects/onetrust-company/`

Sheet name: "STAR Performance Analysis"

COLUMNS (A through I):
A: #
B: Surface (Public Site / Portal)
C: Issue Title
D: Situation (S)
E: Task (T)
F: Action (A)
G: Result (R)
H: Priority (HIGH / MEDIUM / LOW)
I: Effort (LOW / MEDIUM / HIGH)

ROWS (header + 12 data rows):

ROW 1 (header): # | Surface | Issue Title | Situation (S) | Task (T) | Action (A) | Result (R) | Priority | Effort

ROW 2: 1 | Public Site | LCP Degradation from Cookie Banner | CMP script increases LCP from 1.43s to 3.61s (+152%) — exceeds Google's 2.5s threshold on every page load | Restore LCP to ~1.43s without reducing consent opt-in rates | A/B test delayed CMP initialisation — defer banner until after LCP element is painted; zero code change | LCP recovers to ~1.43s baseline; improved Core Web Vitals → better organic search ranking | HIGH | LOW

ROW 3: 2 | Public Site | INP Failure on Accept Button | #onetrust-accept-btn-handler achieves Good INP only 31% of time; 31% Poor; Mobile P75=113ms (threshold: 200ms) | Improve button responsiveness to >75% Good rating | Wrap handler with scheduler.yield API to break up main-thread long task; 5–10 line change | INP improves from 113ms to sub-50ms; Good rating rises from 31% to projected 80%+ | HIGH | LOW

ROW 4: 3 | Public Site | Render-Blocking Consent Scripts | Consent scripts load without async/defer — blocks First Contentful Paint on every page load | Unblock FCP without breaking consent collection or GTM load order | Add defer attribute + use OptanonWrapper callback for GTM trigger; test with WebPageTest | FCP improvement of 300–500ms; users see content faster; compliance maintained | HIGH | LOW

ROW 5: 4 | Public Site | CSS Animation Layout Repaints | Banner uses visibility+bottom transitions — triggers layout repaints on main thread; causes frame jank | Eliminate layout repaints from banner animation without changing visual appearance | Replace visibility/bottom with transform:translateY()+opacity — GPU compositor thread, zero layout cost | Banner animates at 60fps; eliminates jank on every page load globally; CLS improvement | MEDIUM | LOW

ROW 6: 5 | Public Site | Script Execution Bottleneck | updateGtmMacros is largest single execution cost; closeOptanonAlertBox=11.16ms; allowAllEvent blocks main thread | Break up long task without breaking consent→GTM→analytics chain | Apply scheduler.yield inside allowAllEvent; audit updateGtmMacros for redundant dataLayer pushes | Reduced long task duration; improved INP and Total Blocking Time; better Lighthouse score | MEDIUM | MEDIUM

ROW 7: 6 | Public Site | Analytics Cascade Failure | Consent blocks GTM — first-time visitor bounces generate zero analytics; funnel data structurally incomplete | Capture meaningful signals for all sessions including pre-consent bounces | Implement cookieless baseline analytics (URL, referrer, session duration) that require no consent; fire pre-consent | Complete funnel visibility; better attribution; compliance maintained under GDPR Article 6 | MEDIUM | MEDIUM

ROW 8: 7 | Portal | JS TypeError on Load | Uncaught TypeError: Cannot read properties of null (reading after) — user-visible modal error on every first load | Eliminate error dialog from first-load experience | Find LWC component calling .after() on null node; add null guard if(element) element.after(...); test in sandbox | Error dialog eliminated; clean first-load; reduces support tickets from confused customers | HIGH | MEDIUM

ROW 9: 8 | Portal | CMP Banner Shown to Authenticated Users | OneTrust's own cookie banner fires for logged-in portal users — ironic friction on the product they sell | Suppress CMP for authenticated users; keep for anonymous visitors | Check user.isAuthenticated in SF Experience Cloud; skip CMP init if true; or use session cookie check in OptanonWrapper | Authenticated users get friction-free portal; removes self-referential inconsistency | HIGH | LOW

ROW 10: 9 | Portal | No Skeleton Screens / Loading States | 2 simultaneous loading generics in DOM; content pops in abruptly after JS renders; no progress indication | Provide perceived performance improvement during component loading | Implement SLDS slds-skeleton utility classes on component containers; render server-side before LWC hydration | Perceived load time reduced; eliminates content pop-in; reduces CLS; aligns with SLDS patterns | MEDIUM | MEDIUM

ROW 11: 10 | Portal | javascript:void(0) Navigation Links | Most nav links use href=javascript:void(0) — breaks open-in-new-tab, bookmarking, back/forward, and SEO crawling | Replace void(0) links with proper URL navigation | Use Salesforce NavigationMixin with PageReference objects; use real /s/article/{id} hrefs | Right-click/new-tab works; browser history works; search engines can crawl portal; accessibility improved | MEDIUM | LOW

ROW 12: 11 | Portal | Full Client-Side Rendering — No SSR | SF Experience Cloud uses full CSR — heavy JS bundle must execute before any content renders; slow TTI | Reduce time-to-content especially for mobile/slow connection users | Evaluate Enhanced LWR Sites for partial SSR; cache pre-rendered HTML for high-traffic pages; static gen for KB articles | Faster first meaningful paint; improved mobile experience; better Core Web Vitals; SEO indexability | HIGH | HIGH

ROW 13: 12 | Portal | No Skeleton on Knowledge Article Load | Blank white area while LWC fetches article content — no loading indicator or placeholder | Provide visual feedback during article load without full SSR rewrite | Add slds-skeleton placeholder (title-shape + paragraph-shapes) inside article LWC template; toggle off on data return | Users see article structure immediately; perceived load reduced; consistent with SLDS patterns | LOW | LOW

FORMATTING:
- Row 1 (header): Bold, background color #1A1F36 (dark navy), font color white
- Column H (Priority): HIGH = red fill (#E53E3E), MEDIUM = amber fill (#D97706), LOW = green fill (#00A651)
- Column I (Effort): LOW = green fill (#00A651), MEDIUM = amber fill (#D97706), HIGH = red fill (#E53E3E)
- Column A: Center-aligned, width 4
- Columns D, E, F, G: Word-wrap enabled, width 35 each
- Columns B, C: Width 18 each
- Columns H, I: Center-aligned, width 12 each
- Freeze Row 1 (header)
- Auto-filter on Row 1
- Surface column: "Public Site" rows = light blue fill (#EBF5FB), "Portal" rows = light green fill (#EAFAF1)


---

# ══════════════════════════════════════════
# STEP 4 — DISPLAY BUCKET SUMMARY IN CHAT
# ══════════════════════════════════════════

After creating all files, display the following directly in the chat as a clean formatted summary
for the user to read as quick interview prep:

Display this as formatted markdown:
- 7 pillar headers (bold, with emoji)
- Each product as a bullet with a one-liner
- Follow with 5 "What OneTrust Is Betting On" bullets for the roadmap
- End with 5 "Portal Tech Talking Points" bullets

(All content is in the PRODUCT BUCKET SUMMARY and STAR sections above)


---

## SOURCES (include in slides-preview.md footer)

1. https://my.onetrust.com/s/topiccatalog — Live portal product catalog (authenticated)
2. https://my.onetrust.com/s/release-notes — Live release notes (authenticated)
3. https://www.globenewswire.com/news-release/2026/03/09/3251861/0/en/OneTrust-Expands-AI-Governance-to-Meet-the-Demands-of-Scalable-Real-Time-AI.html
4. https://siliconangle.com/2026/03/09/onetrust-expands-platform-real-time-ai-governance-agent-oversight-capabilities/
5. https://www.onetrust.com/news/onetrust-named-a-leader-in-idc-marketscape-2025-worldwide-data-privacy-compliance-software-report/
6. https://www.bankinfosecurity.com/new-onetrust-ceo-on-ai-governance-market-set-to-surge-a-30926
7. https://www.onetrust.com/news/onetrust-expands-azure-openai-integration-for-smarter-ai-agent-governance/
8. https://www.erwinhofman.com/blog/performance-inp-impact-from-onetrust-other-cmps/ — INP 31%/31% data
9. https://www.debugbear.com/blog/cookie-consent-banner-performance — LCP 1.43s→3.61s data
10. https://builtwith.com/onetrust.com — 75+ technologies confirmed
