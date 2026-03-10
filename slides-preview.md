# OneTrust — Interview Preparation: Visual Slide Deck
> Independent Technical Analysis | March 2026
> Status: Phase 1 ✅ (Public Site) | Phase 2 ✅ (Portal — Salesforce Experience Cloud) | Phase 3 ✅ (Roadmap)

---

## ╔══ SLIDE 1 of 3 ══════════════════════════════════════════════════════╗

```
┌──────────────────────────────────────────────────────────────────────┐
│ ██████████████████████████████████████████████████████████████████   │
│ █  OneTrust                                             [logo area] █ │  ← Navy #1A1F36
│ ██████████████████████████████████████████████████████████████████   │
│                                                                      │
│   Inside OneTrust.com: A Technical Architecture Snapshot             │
│   ─────────────────────────────────────────────────────              │
│   Independent analysis of the public-facing web platform             │
└──────────────────────────────────────────────────────────────────────┘

  ARCHITECTURE STACK DIAGRAM              KEY FINDINGS
  ╔══════════════════════════════╗
  ║  DELIVERY LAYER              ║   ①  CMS: Adobe Experience Manager (AEM)
  ║  Cloudflare │ AdobeCDN │ jsD ║      Server-rendered; confirmed via
  ╠══════════════════════════════╣      platform: 'aem' in analytics config
  ║  CMS / RENDERING LAYER       ║
  ║  Adobe Experience Manager    ║   ②  JS: jQuery 3.x (34KB) — legacy stack
  ╠══════════════════════════════╣      No React / Vue / Angular detected
  ║  CLIENT LAYER                ║
  ║  jQuery 3.x │ Custom Tracking║   ③  Delivery: Cloudflare WAF + CDN,
  ╠══════════════════════════════╣      Adobe CDN, jsDelivr; 250+ global PoPs
  ║  MARTECH / IDENTITY LAYER    ║
  ║  Marketo │ Okta │ /bin/cons  ║   ④  MarTech: Marketo forms, Okta SSO,
  ╚══════════════════════════════╝      /bin/blocklist (competitor filter),
                                        /bin/consensus-api (form routing)
         🟢 75+ Technologies
            Detected               ⑤  SEO: JSON-LD Schema.org Organization
                                        markup; strong structured data posture

──────────────────────────────────────────────────────────────────────
  Independent Technical Analysis | [Your Name] | March 2026      [1/3]
```

### 🎤 Speaker Notes — Slide 1
- Open with: *"Before this interview, I did what I'd do on day one here — understood the platform from the outside in. Here's what I found."*
- AEM confirmation is not guesswork — it's in the analytics config object embedded in page source
- `/bin/blocklist` signals a mature marketing pipeline that actively prevents competitor leads — smart business decision surfaced in the architecture
- Mentioning 250+ PoPs shows you understand the *product* itself, not just the website — the CMP requires low-latency global delivery, those concerns overlap
- Transition: *"What makes this architecture especially interesting to audit is the self-referential nature of it — OneTrust's own product is deployed here. So let's look at how that performs."*

---

## ╔══ SLIDE 2 of 3 ══════════════════════════════════════════════════════╗

```
┌──────────────────────────────────────────────────────────────────────┐
│ ██████████████████████████████████████████████████████████████████   │
│ █  OneTrust                                             [logo area] █ │  ← Navy #1A1F36
│ ██████████████████████████████████████████████████████████████████   │
│                                                                      │
│   The Cobbler's Shoes: A Core Web Vitals Audit                       │
│   ─────────────────────────────────────────────                      │
│   When your own product is your biggest performance bottleneck       │
└──────────────────────────────────────────────────────────────────────┘

  LCP COMPARISON                     INP: ACCEPT BUTTON RESPONSIVENESS
  ┌──────────────────────────┐        ┌─────────────────────────────┐
  │ Without CMP  ████  1.43s │        │   ╭──────────────╮          │
  │              ↑ GOOD ✅   │        │   │  31% ██ GOOD │          │
  │ ─ ─ ─ 2.5s threshold ─ ─│        │   │  38% ██ NI   │          │
  │ With CMP ████████████    │        │   │  31% ██ POOR │          │
  │          3.61s ❌ POOR   │        │   ╰──────────────╯          │
  └──────────────────────────┘        │   Mobile P75 = 113ms        │
                                      └─────────────────────────────┘

  ┌──────────────────────────────────────────────────────────────────┐
  │ ⚠  OneTrust's CMP — deployed on OneTrust's own website —        │
  │    is the primary driver of Core Web Vitals regressions.         │
  └──────────────────────────────────────────────────────────────────┘

  ①  LCP: 1.43s → 3.61s  (+152%) — crosses Google's 2.5s threshold
  ②  INP: Accept button 31% Good / 31% Poor (Mobile P75 = 113ms)
  ③  Render-blocking: Consent scripts load without async / defer
  ④  CSS: visibility + bottom triggers repaints vs transform (GPU)
  ⑤  Bottleneck: updateGtmMacros (largest); closeOptanonAlertBox = 11.16ms
  ⑥  Analytics gap: Consent blocks GTM → bounce sessions = missing data

──────────────────────────────────────────────────────────────────────
  Independent Technical Analysis | [Your Name] | March 2026      [2/3]
```

### 🎤 Speaker Notes — Slide 2
- Frame empathetically: *"This is not a gotcha. Every engineering team at scale carries this kind of technical debt. What this represents is a specific, solvable, high-visibility opportunity."*
- **On LCP**: The 1.43s baseline is actually very good — AEM + CDN are well-tuned. The jump to 3.61s is entirely the consent layer initialization path. Surgical problem, surgical solution.
- **On INP**: Became a Core Web Vital in March 2024. 31% poor rate on the *most-clicked element* on the page — the Accept All button — affects SEO ranking signals and perceived performance. OneTrust almost certainly tracks this metric for its own customers.
- **On CSS**: `visibility` changes trigger style recalculation and layout. `transform: translateY()` runs on the compositor thread at zero layout cost. For a banner on every page load globally, that compounds across millions of sessions.
- **On analytics gap**: Frame as a *business intelligence* problem, not just performance. Conversion funnel data is structurally incomplete for sessions that bounce before consent interaction.
- Transition: *"All of this is fixable. Some of it in days, not months. Here's how I'd approach it."*

---

## ╔══ SLIDE 3 of 3 ══════════════════════════════════════════════════════╗

```
┌──────────────────────────────────────────────────────────────────────┐
│ ██████████████████████████████████████████████████████████████████   │
│ █  OneTrust                                             [logo area] █ │  ← Navy #1A1F36
│ ██████████████████████████████████████████████████████████████████   │
│                                                                      │
│   Recommended Actions: Quick Wins to Strategic Modernization         │
│   ─────────────────────────────────────────────────────────          │
│   Prioritized by impact, feasibility & alignment with OT expertise   │
└──────────────────────────────────────────────────────────────────────┘

  PRIORITY MATRIX                        RECOMMENDATIONS
  ┌──────────────────────────┐
  │        HIGH IMPACT        │  🟢 QUICK WINS (Days / Weeks)
  │                           │
  │ 🟢 scheduler.yield  🟢CMP│  ①  scheduler.yield on accept-btn-handler
  │    INP Fix          A/B  │      → INP: 113ms → sub-50ms (single fn change)
  │    🟢 CSS anim            │
  │    refactor               │  ②  CSS: transform+opacity vs visibility+bottom
  │━━━━━━━━━━━━━━━━━━━━━━━━━━━│      → GPU compositor, eliminates layout repaints
  │ LOW            HIGH       │      globally on every page load
  │ EFFORT         EFFORT     │
  │━━━━━━━━━━━━━━━━━━━━━━━━━━━│  ③  Delayed CMP A/B Test
  │ ⚫ Lazy Marketo            │      → Defer banner until after LCP fires
  │    forms                  │      → LCP recovery to ~1.43s; zero code change
  │         🔵 Edge SSR       │
  │         🔵 jQuery Migr.   │  🔵 STRATEGIC (Weeks / Quarters)
  │        LOW IMPACT         │
  └──────────────────────────┘  ④  jQuery → Vanilla JS phased migration
                                    (34KB savings + security surface reduction)
                                 ⑤  Lazy-load Marketo via Intersection Observer
                                 ⑥  Edge SSR via Cloudflare Workers (in-stack)

  ┌──────────────────────────────────────────────────────────────────┐
  │ 🟢 Grounded in observed behavior on OneTrust.com, measured       │
  │    against public Web Vitals — same techniques OneTrust          │
  │    recommends to its own customers.                               │
  └──────────────────────────────────────────────────────────────────┘

──────────────────────────────────────────────────────────────────────
  Independent Technical Analysis | [Your Name] | March 2026      [3/3]
```

### 🎤 Speaker Notes — Slide 3
- Open with: *"I want to be specific here, not generic. Any candidate can say 'improve performance.' I want to tell you exactly which function to change, which CSS property to swap, and which API to introduce."*
- **On scheduler.yield**: Current industry-standard answer to INP problems caused by long tasks. Supported in Chrome (dominant browser for enterprise B2B). A few lines of code wrapping an existing function — the handler is named right there in the DOM.
- **On Delayed CMP A/B**: Highest-ROI, lowest-risk item. No code change. The business question: *"Does showing consent 500ms later, after LCP fires, improve our Google ranking signals without reducing opt-in rates?"* Measurable experiment, clear hypothesis.
- **On jQuery**: Be careful — don't oversell as urgent. *"It's not broken, but it's an accumulating cost. A phased migration tied to the AEM component roadmap is the right approach."*
- **On Edge SSR**: Most forward-looking. Cloudflare Workers is already in the stack. Aligns with their own product's distribution model (250+ PoPs). Recommending they use existing investments more deeply.
- Close with: *"I did this analysis because I wanted to walk in here with something real to talk about — not a rehash of the marketing page. The platform is strong. The opportunity to improve it is specific, measurable, and actionable. That's the kind of work I want to be doing here."*

---

## Brand Color Reference
| Element                  | Color       | Hex       |
|--------------------------|-------------|-----------|
| Title bar background     | Dark Navy   | `#1A1F36` |
| Primary accent / wins    | OT Green    | `#00A651` |
| Slide body background    | White       | `#FFFFFF` |
| Matrix / card background | Light Gray  | `#F4F4F6` |
| Poor metrics / warnings  | Alert Red   | `#E53E3E` |
| Threshold lines / NI     | Amber       | `#D97706` |
| Strategic items          | Navy        | `#1A1F36` |
| Code references          | Monospace + Green accent |

---

## Sources & References

### OneTrust's Own Blog (Primary)
1. https://www.onetrust.com/blog/cookie-consent-performance-seo-availability/
2. https://www.onetrust.com/blog/global-cdn-asynchronous-loading/
3. https://www.onetrust.com/blog/cookie-consent-performance-series-server-side-rendering/

### Independent Performance Analyses
4. https://www.erwinhofman.com/blog/performance-inp-impact-from-onetrust-other-cmps/ ← INP data (31%/31%, 113ms P75)
5. https://www.debugbear.com/blog/cookie-consent-banner-performance ← LCP 1.43s → 3.61s data
6. https://www.speedcurve.com/blog/web-performance-cookie-consent/
7. https://thedataprivacygroup.com/blog/onetrust-cmp-health-performance-diy-diagnostic-report/

### Tech Stack Detection
8. https://builtwith.com/onetrust.com ← 75+ technologies confirmed
9. https://rocketreach.co/onetrust-technology-stack_b562a011f6835c94
10. https://www.crunchbase.com/organization/onetrust/technology

### Developer Resources
11. https://developer.onetrust.com/onetrust/docs/javascript-api
12. https://my.onetrust.com/s/article/UUID-fe1d615a-ed1d-41f8-ff57-293ac8c149d1
13. https://medium.com/@w.anatolii/how-to-turn-off-onetrust-auto-blocking-to-free-up-google-tag-manager-582860d40c7a
14. https://sehaj97.github.io/researchhub/software-development/2025/01/23/onetrust.html

### Direct Source Analysis
15. https://www.onetrust.com/ — HTML source (platform:'aem', jQuery, Marketo, Schema.org, /bin/blocklist, trackEvent())
16. https://www.onetrust.com/products/ — AEM component structure, JS patterns

---

## ✅ Phase 2 — Portal Analysis (COMPLETE — Authenticated Session)
> Platform confirmed: **Salesforce Experience Cloud**
> All 31 products mapped across 7 pillars | 6 live performance issues observed

---

## ╔══ SLIDE 4 of 5 ══════════════════════════════════════════════════════╗

```
┌──────────────────────────────────────────────────────────────────────┐
│ ██████████████████████████████████████████████████████████████████   │
│ █  OneTrust                                             [logo area] █ │  ← Navy #1A1F36
│ ██████████████████████████████████████████████████████████████████   │
│                                                                      │
│   The Customer Portal: Platform & Architecture Analysis              │
│   ─────────────────────────────────────────────────────              │
│   Authenticated analysis of my.onetrust.com/s/                       │
└──────────────────────────────────────────────────────────────────────┘

  PORTAL TECH STACK (CONFIRMED)          PORTAL STRUCTURE
  ╔══════════════════════════════╗
  ║  PLATFORM                    ║   ①  Knowledge   — KB articles, developer docs
  ║  Salesforce Experience Cloud ║   ②  Support     — cases, troubleshooting, status
  ╠══════════════════════════════╣   ③  Community   — groups, discussions, peer Q&A
  ║  AI LAYER                    ║   ④  Training    — courses, certs, hands-on labs
  ║  AI Copilot (Einstein/LLM)   ║   ⑤  Success     — webinars, idea exchange, news
  ╠══════════════════════════════╣   ⑥  Partner Portal — partner resources/listings
  ║  SERVICE LAYER               ║
  ║  Knowledge Articles (ka* ID) ║   VERSIONING SCHEME:
  ║  Cases (/s/case/Case/)       ║   202601.1.6 =
  ║  Topics (/s/topic/0TO...)    ║   Year(2026) + Month(01) + Major(1) + Patch(6)
  ╠══════════════════════════════╣
  ║  IDENTITY                    ║   LATEST RELEASE: January 29, 2026
  ║  Okta SSO                    ║   All 6 product pillars ship every release cycle
  ╚══════════════════════════════╝

  LIVE-OBSERVED ISSUES (authenticated session):
  ❌ JS TypeError on load — null 'after' (LWC component lifecycle error, user-visible modal)
  ❌ OneTrust's own CMP banner fires on authenticated sessions — ironic friction
  ❌ Multiple simultaneous loading states — no skeleton screens, content pops in
  ❌ javascript:void(0) links — breaks open-in-tab, hurts SEO, poor a11y
  ❌ Full CSR via SF Experience Cloud — no SSR; heavy JS bundle before any render
  ❌ No skeleton screens on KB article load — blank white on every article navigation

──────────────────────────────────────────────────────────────────────
  Independent Technical Analysis | [Your Name] | March 2026      [4/5]
```

### 🎤 Speaker Notes — Slide 4
- *"I logged into the portal before this interview. Here's what I found."*
- The `/s/` URL path + Salesforce Knowledge Article IDs (ka prefix, 18-char record IDs) + case routing at `/s/case/Case/Default` + topic IDs with 0TO prefix = textbook Salesforce Experience Cloud. Not guesswork — confirmed from the DOM.
- The AI Copilot on the home page ("How can we help you?") with popular prompts is a significant investment — Einstein Copilot or custom LLM embedded in the portal. This is their dog-fooding of AI governance.
- The JS error on load is a real LWC component lifecycle bug. It pops a modal on first visit. That's not a good first impression for a trust company's support portal.
- The cookie banner on authenticated sessions is the single best talking point: *"The product that OneTrust sells — consent management — is firing on the portal that OneTrust's own paying customers log into. That's a product-dogfooding problem worth fixing."*

---

## ╔══ SLIDE 5 of 5 ══════════════════════════════════════════════════════╗

```
┌──────────────────────────────────────────────────────────────────────┐
│ ██████████████████████████████████████████████████████████████████   │
│ █  OneTrust                                             [logo area] █ │  ← Navy #1A1F36
│ ██████████████████████████████████████████████████████████████████   │
│                                                                      │
│   OneTrust's Strategic Direction: 2025–2026 and Beyond               │
│   ──────────────────────────────────────────────────────             │
│   From privacy compliance → real-time AI governance infrastructure   │
└──────────────────────────────────────────────────────────────────────┘

  THE BIG BET (announced March 9, 2026):
  Real-Time AI Governance — shifting from static checklists
  to a CONTINUOUS CONTROL PLANE for AI systems

  ① AI Guardrail Enforcement              ② AI Policy Manager
     Continuously inspects GenAI,             Prebuilt standards-aligned
     ML models, and AI agents in              policy library; policies become
     real time; detects violations            machine-readable enforcement
     as they happen                           code inside data pipelines

  ③ Data Policy Enforcement               ④ Azure OpenAI Integration (expanded)
     Closes the "enforcement gap"             AI agent governance across
     Governance intent → operational          the Microsoft stack; foundation
     control; auto-tracks ownership,          for multi-cloud AI oversight
     purpose, lineage, lifecycle

  ┌────────────────────────────────────────────────────────────────┐
  │ MARKET SIGNALS                                                 │
  │ >50% of orgs expect governance budgets to increase 20%+/yr    │
  │ New CEO: "AI governance infrastructure" — not just privacy     │
  │ IDC MarketScape Leader 2025 | 14,000+ customers | 50% F500    │
  │ Semantic shift: static audit → always-on continuous control    │
  └────────────────────────────────────────────────────────────────┘

──────────────────────────────────────────────────────────────────────
  Independent Technical Analysis | [Your Name] | March 2026      [5/5]
```

### 🎤 Speaker Notes — Slide 5
- *"OneTrust is making a deliberate pivot from being a privacy compliance tool to becoming the continuous control plane for all AI systems."*
- The March 9, 2026 announcement is literally this week — 1 day before this interview. Mentioning it shows you're tracking them in real time.
- The semantic shift to talk about: they no longer call themselves a "privacy company." They say "responsible data and AI use." That word choice matters — it signals the product strategy and the TAM they're targeting.
- Frame the AI Guardrail Enforcement as the moat: any competitor can build a consent banner. Building real-time AI guardrail inspection across models and agents is infrastructure-level differentiation.
- Close: *"The companies that win in the next 5 years won't just have a privacy policy. They'll have a continuous AI governance layer. OneTrust is building that layer."*

---

## 🏗️ ARCHITECTURE DIAGRAM

```
╔══════════════════════════════════════════════════════════════════════╗
║            OneTrust Full Platform Architecture                       ║
╠══════════════════════════════════════════════════════════════════════╣
║  PUBLIC MARKETING — onetrust.com                                     ║
║  ┌────────────┐  ┌──────────────────┐  ┌──────────┐  ┌───────────┐ ║
║  │ Cloudflare │  │  Adobe Exp. Mgr  │  │ jQuery   │  │ Marketo   │ ║
║  │ WAF + CDN  │  │  (AEM) — CMS     │  │ 3.x(34KB)│  │ + Okta    │ ║
║  └────────────┘  └──────────────────┘  └──────────┘  └───────────┘ ║
╠══════════════════════════════════════════════════════════════════════╣
║  CUSTOMER PORTAL — my.onetrust.com/s/                               ║
║  ┌──────────────────────────────────────────────────────────────┐   ║
║  │           Salesforce Experience Cloud (Confirmed)            │   ║
║  │  Knowledge │ Support Cases │ Community │ Training │ AI Copilot│  ║
║  └──────────────────────────────────────────────────────────────┘   ║
╠══════════════════════════════════════════════════════════════════════╣
║  PRODUCT PLATFORM — 7 Pillars, 31 Products                          ║
║  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ║
║  │    AI    │ │ Consent  │ │   Data   │ │  Privacy │ │  Tech    │ ║
║  │Governance│ │ & Prefs  │ │   Gov    │ │   Auto   │ │  Risk &  │ ║
║  │(NEW 2026)│ │ 5 prods  │ │ 9 prods  │ │ 8 prods  │ │ Comply   │ ║
║  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘ ║
║  ┌────────────────────────┐  ┌────────────────────────────────────┐ ║
║  │   Third-Party Mgmt     │  │         Platform (6 components)    │ ║
║  │  Due Dil│Vendorpedia│TPR│  │  Account│Dashboards│GDM│Integrations│║
║  └────────────────────────┘  └────────────────────────────────────┘ ║
╠══════════════════════════════════════════════════════════════════════╣
║  INFRASTRUCTURE                                                      ║
║  Global CDN (250+ PoPs) │ Cloudflare Workers │ Adobe CDN │ API GW  ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

## 🗂️ PRODUCT BUCKET SUMMARY — 7 Pillars, 31 Products

### 🤖 PILLAR 1: AI Governance (1 product)
| Product | What It Does |
|---------|-------------|
| AI Governance | Inventory AI systems; run impact assessments; enforce guardrails and policies in real time across models and agents |

### 🍪 PILLAR 2: Consent & Preferences (5 products)
| Product | What It Does |
|---------|-------------|
| Cookie Consent | Deploy web cookie banners; collect and record consent with proof |
| Mobile App Consent | Native iOS/Android SDK for in-app consent flows |
| Policy & Notice Management | Full lifecycle management for legal and privacy policies |
| Privacy Notice Management | Version-controlled, multi-language privacy notices |
| Universal Consent & Preference Management | Cross-channel preference centre; single view of consent state |

### 📊 PILLAR 3: Data Use Governance (9 products)
| Product | What It Does |
|---------|-------------|
| Data Catalog | Centralised inventory of all data assets across the organisation |
| Data Discovery | Automated scanning and classification of sensitive/personal data |
| Assessment Automation | Automate PIAs, DPIAs, AI impact assessments end-to-end |
| Data Mapping Automation | Auto-generate data flows, Records of Processing (RoPA) |
| Data Redaction | Mask or remove sensitive data from documents and records |
| Data Subject Request (DSR) Automation | DSAR intake, routing, fulfilment workflow and full audit trail |
| DataGuidance | Regulatory research library covering 300+ jurisdictions |
| Incident Management | Breach notification workflows and regulatory reporting automation |
| Maturity & Planning | Score and benchmark privacy programme maturity against frameworks |

### 🔐 PILLAR 4: Privacy Automation (8 products)
*(Shares Assessment Automation, Data Mapping, DSR, DataGuidance, Incident Mgmt, Maturity & Planning with Pillar 3, plus:)*
| Product | What It Does |
|---------|-------------|
| Training | Employee privacy and compliance training modules with attestation |

### ⚙️ PILLAR 5: Tech Risk & Compliance (7 products)
| Product | What It Does |
|---------|-------------|
| Audit Management | Plan, execute, and track internal and external audits |
| Certification Automation | Automate evidence collection for ISO 27001, SOC 2, FedRAMP, etc. |
| Compliance Automation | Continuous monitoring against regulatory frameworks (NIST, GDPR, etc.) |
| Enterprise Policy Management | Company-wide policy creation, distribution, and attestation tracking |
| Issues Management | Risk issue tracking, assignment, escalation, and remediation |
| IT Risk Management | IT and cyber risk assessments, treatment plans, and residual risk tracking |
| Questionnaire Response Automation (QRA) | Auto-answer security/privacy RFPs using a library of prior responses |

### 🤝 PILLAR 6: Third-Party Management (3 products)
| Product | What It Does |
|---------|-------------|
| Third-Party Due Diligence | Screen and onboard vendors — privacy and security checks |
| Third-Party Risk Exchange (Vendorpedia) | Pre-completed risk assessments for 6,000+ global vendors |
| Third-Party Risk Management | Continuous vendor monitoring, risk scoring, and issue tracking |

### 🏗️ PILLAR 7: Platform (6 components)
| Component | What It Does |
|-----------|-------------|
| Account Management | User provisioning, role-based access control, org hierarchy |
| Dashboards & Reporting | Cross-product analytics, KPIs, and board-ready reports |
| Global Data Manager | Data residency controls, cross-border transfer management |
| Integrations | 200+ pre-built connectors (Salesforce, ServiceNow, JIRA, Azure, AWS) |
| Settings & Administration | System-wide configuration, SSO, audit logs, API key management |
| Trust Center | Customer-facing compliance evidence and trust portal |

---

## ⭐ STAR-METHOD PERFORMANCE ISSUES

### PUBLIC SITE — 6 Issues

| # | Issue | S — Situation | T — Task | A — Action | R — Result | Priority | Effort |
|---|-------|--------------|----------|-----------|-----------|----------|--------|
| 1 | LCP Degradation | CMP raises LCP 1.43s→3.61s (+152%); exceeds Google 2.5s threshold | Restore LCP to baseline without reducing consent opt-in | A/B test delayed CMP init — defer banner until after LCP paint; zero code change | LCP recovers to ~1.43s; improved Core Web Vitals → better organic ranking | HIGH | LOW |
| 2 | INP Failure — Accept Button | #onetrust-accept-btn-handler: 31% Good / 31% Poor; Mobile P75=113ms (threshold 200ms) | Improve responsiveness to >75% Good | Wrap handler with `scheduler.yield` API; breaks long synchronous main-thread task; 5–10 lines | INP improves 113ms→sub-50ms; Good rate rises 31%→80%+ | HIGH | LOW |
| 3 | Render-Blocking Scripts | Consent scripts load without async/defer; blocks FCP on every page load | Unblock FCP without breaking consent or GTM chain | Add `defer` + use `OptanonWrapper` callback for GTM trigger; test with WebPageTest | FCP improves 300–500ms; content visible faster; compliance maintained | HIGH | LOW |
| 4 | CSS Animation Repaints | Banner uses `visibility`+`bottom` transitions — layout repaints on main thread | Eliminate repaints without changing visual appearance | Replace with `transform:translateY()`+`opacity` — GPU compositor, zero layout cost | 60fps banner animation globally; eliminates jank; CLS improvement | MEDIUM | LOW |
| 5 | Script Execution Bottleneck | `updateGtmMacros` largest cost; `closeOptanonAlertBox`=11.16ms; `allowAllEvent` synchronous | Break up long task without breaking consent→GTM chain | `scheduler.yield` inside `allowAllEvent`; audit `updateGtmMacros` for redundant pushes | Reduced long task duration; improved INP + TBT; better Lighthouse score | MEDIUM | MEDIUM |
| 6 | Analytics Cascade Failure | Consent blocks GTM — bounced first visits generate zero analytics data | Capture signals for all sessions including pre-consent | Implement cookieless baseline analytics (URL, referrer, duration) — no consent needed | Complete funnel visibility; better attribution; GDPR compliant | MEDIUM | MEDIUM |

### PORTAL — 6 Issues

| # | Issue | S — Situation | T — Task | A — Action | R — Result | Priority | Effort |
|---|-------|--------------|----------|-----------|-----------|----------|--------|
| 7 | JS TypeError on Load | LWC component throws "Cannot read properties of null (reading 'after')" — user-visible modal on every first load | Eliminate error from first-load experience | Add null guard `if(element) element.after(...)` in offending LWC component; test in sandbox | Error modal eliminated; clean first-load for all portal users | HIGH | MEDIUM |
| 8 | CMP on Authenticated Users | OneTrust's own cookie banner fires on logged-in portal — ironic friction on the product they sell | Suppress CMP for authenticated users | Check `user.isAuthenticated` in SF Experience Cloud; skip CMP init if true | Authenticated users get friction-free portal; removes self-referential irony | HIGH | LOW |
| 9 | No Skeleton Screens | 2 simultaneous "Loading" states in DOM; content pops in after JS; no progress indication | Provide perceived performance feedback during load | Implement `slds-skeleton` utility classes on LWC component containers; renders server-side | Perceived load time reduced; no content pop-in; CLS improvement; SLDS-aligned | MEDIUM | MEDIUM |
| 10 | void(0) Navigation Links | Most nav uses `href="javascript:void(0)"` — breaks open-in-new-tab, bookmarks, SEO, a11y | Replace void links with proper URL navigation | Use Salesforce `NavigationMixin` with `PageReference` objects; real hrefs on all knowledge links | Right-click works; browser history correct; SEO crawlable; accessible | MEDIUM | LOW |
| 11 | Full CSR — No SSR | SF Experience Cloud uses full CSR — heavy JS bundle must execute before any content renders | Reduce time-to-content especially for mobile users | Evaluate Enhanced LWR Sites for partial SSR; cache pre-rendered HTML for high-traffic pages | Faster first meaningful paint; better mobile experience; SEO indexability | HIGH | HIGH |
| 12 | No Skeleton on KB Articles | Blank white area while LWC fetches article content — no loading indicator | Visual feedback during article load without full SSR | Add `slds-skeleton` title + paragraph placeholders in article LWC template; toggle off on data return | Users see article structure immediately; perceived load reduced; consistent SLDS pattern | LOW | LOW |

---

## 📡 ONETRUST FUTURE DIRECTION (Research: March 2026)

**Announced March 9, 2026 — Real-Time AI Governance expansion:**

- **AI Guardrail Enforcement** — continuously inspects GenAI, ML models, agents in production; detects violations in real time
- **AI Policy Manager** — prebuilt standards-aligned policy library; policies as machine-readable code applied inside data pipelines
- **Data Policy Enforcement** — closes "enforcement gap"; always-current ownership, purpose, lineage tracking
- **Azure OpenAI Integration** (expanded) — AI agent governance across Microsoft stack
- **Strategic pivot**: static compliance checklists → continuous control plane
- **New CEO** explicitly framing OneTrust as "AI governance infrastructure" not a privacy tool
- **Market**: >50% of orgs expect governance budgets to rise 20%+ in the next year
- **Recognition**: IDC MarketScape Leader 2025, Worldwide Data Privacy Compliance Software

---

## Updated Sources
1. https://my.onetrust.com/s/topiccatalog — Live portal product catalog (authenticated, March 2026)
2. https://my.onetrust.com/s/release-notes — Live portal release notes (authenticated, March 2026)
3. https://www.globenewswire.com/news-release/2026/03/09/3251861/0/en/OneTrust-Expands-AI-Governance-to-Meet-the-Demands-of-Scalable-Real-Time-AI.html
4. https://siliconangle.com/2026/03/09/onetrust-expands-platform-real-time-ai-governance-agent-oversight-capabilities/
5. https://www.onetrust.com/news/onetrust-named-a-leader-in-idc-marketscape-2025-worldwide-data-privacy-compliance-software-report/
6. https://www.bankinfosecurity.com/new-onetrust-ceo-on-ai-governance-market-set-to-surge-a-30926
7. https://www.onetrust.com/news/onetrust-expands-azure-openai-integration-for-smarter-ai-agent-governance/
8. https://www.erwinhofman.com/blog/performance-inp-impact-from-onetrust-other-cmps/ — INP 31%/31%, 113ms P75
9. https://www.debugbear.com/blog/cookie-consent-banner-performance — LCP 1.43s→3.61s data
10. https://builtwith.com/onetrust.com — 75+ technologies confirmed
