# OneTrust Interview Preparation — Master Plan
> Phase 1 (public site) ✅ | Phase 2 (portal) ✅ | Phase 3 (roadmap research) ✅

---

## CONTEXT
User has an OneTrust interview tomorrow. Goal: produce a complete, file-based interview prep kit covering (a) portal product overview, (b) tech stack analysis of the logged-in app, (c) STAR-method performance issues, (d) OneTrust's future direction, and (e) an architecture Mermaid diagram. All written to `slides-preview.md` plus an Excel sheet.

---

## OUTPUT FILES
| File | Path | Purpose |
|------|------|---------|
| `slides-preview.md` | `/Users/upendrakonangi/dev/4archive/learn/github-repo/WORK-Projects/onetrust-company/` | Full interview deck (visual slides + portal summary + STAR analysis) |
| `onetrust-performance.xlsx` | Same folder | STAR-method performance issues table |

---

## RESEARCH FINDINGS (ALL CONFIRMED)

### A — Portal Tech Stack (my.onetrust.com/s/)
**Platform**: Salesforce Experience Cloud (100% confirmed)
- URL pattern `/s/` = Salesforce Experience Cloud sites
- Article IDs: `ka0RO000000uhYXYAY` = Salesforce Knowledge Article (ka prefix + 18-char ID)
- Case URL: `/s/case/Case/Default` = Salesforce Service Cloud
- Topic IDs: `/s/topic/0TORO0000003d9h4AA/` = 18-char Salesforce record IDs
- Navigation component: "Multilevel Navigation Menu" = standard SF Experience Cloud component
- AI Copilot: Einstein Copilot or custom LLM embedded via Experience Cloud components

**Portal Sections (6 nav areas)**:
1. Knowledge — technical documentation, KB articles, developer resources
2. Support — contact support, view/submit cases, system status
3. Community — groups, discussions, peer Q&A
4. Training — courses, certifications, hands-on labs
5. Success — customer success, product webinars, idea exchange
6. Partner Portal — partner resources and listings

**Portal Performance Issues (live-observed)**:
1. **JS Error on Load** — `Uncaught TypeError: Cannot read properties of null (reading 'after')` — displayed in a modal interrupt dialog on first load; Salesforce LWC component lifecycle issue
2. **CMP Banner on Authenticated Portal** — OneTrust's own cookie consent banner fires even for logged-in users — ironic and unnecessary friction for authenticated sessions
3. **Multiple Loading States** — 2 simultaneous "Loading" generic elements in DOM — Experience Cloud lazy-loading components without skeleton screens
4. **JavaScript void(0) Links** — Most navigation uses `javascript:void(0)` — hurts SEO, breaks right-click/open-in-tab, poor UX pattern
5. **Client-Side Rendering** — Full CSR via Salesforce Experience Cloud — no SSR/ISR; every page load is a cold JS render hit
6. **No Skeleton Screens** — Content pops in after JS renders — no perceived performance optimisation

---

### B — Complete Product Catalog (from portal Knowledge Base)

**🤖 AI Governance (1 product)**
- AI Governance — inventory, assess, and monitor AI risk; real-time guardrail enforcement; AI policy manager

**🍪 Consent & Preferences (5 products)**
- Cookie Consent — web cookie banner and consent collection
- Mobile App Consent — native mobile consent flows
- Policy & Notice Management — create and manage legal policies
- Privacy Notice Management — version-controlled privacy notices
- Universal Consent & Preference Management — cross-channel preference centre

**📊 Data Use Governance (9 products)**
- Data Catalog — centralised data asset inventory
- Data Discovery — automated data scanning and classification
- Assessment Automation — PIA/DPIA/AI impact assessments
- Data Mapping Automation — data flow mapping and RoPA
- Data Redaction — automated sensitive data masking
- Data Subject Request (DSR) Automation — DSAR intake and fulfilment
- DataGuidance — regulatory research and guidance library
- Incident Management — breach and incident response workflows
- Maturity & Planning — privacy programme maturity scoring

**🔐 Privacy Automation (also includes Training)**
- Training — employee privacy and compliance training

**⚙️ Tech Risk & Compliance (7 products)**
- Audit Management — audit planning, tracking, and reporting
- Certification Automation — ISO/SOC certification workflows
- Compliance Automation — continuous compliance monitoring
- Enterprise Policy Management — company-wide policy lifecycle
- Issues Management — risk issue tracking and remediation
- IT Risk Management — IT/cyber risk assessment
- Questionnaire Response Automation (QRA) — automated RFP/security questionnaire responses

**🤝 Third-Party Management (3 products)**
- Third-Party Due Diligence — vendor onboarding screening
- Third-Party Risk Exchange (Vendorpedia) — pre-assessed vendor profiles (6,000+ vendors)
- Third-Party Risk Management — ongoing vendor monitoring

**🏗️ Platform (6 components)**
- Account Management — user, role, and org management
- Dashboards & Reporting — cross-product analytics and reports
- Global Data Manager — centralised data residency controls
- Integrations — 200+ pre-built integrations
- Settings & Administration — system configuration
- Trust Center — external-facing trust and compliance portal

---

### C — OneTrust Strategic Direction & Roadmap (2025–2026)

**Biggest bet: Real-Time AI Governance (announced March 9, 2026)**
- Shift from static compliance checklists → continuous control plane
- AI Guardrail Enforcement: continuously inspects GenAI, ML models, agents in real time
- AI Policy Manager: prebuilt standards-aligned policy library; machine-readable enforcement
- Data Policy Enforcement: transforms policies into code applied inside data pipelines
- Azure OpenAI expanded integration for AI agent governance
- Always-current system of record: ownership, purpose, lineage, lifecycle changes

**Market signal**:
- >50% of organisations expect governance budgets to rise 20%+ in next year
- New CEO explicitly positioning OneTrust as AI governance infrastructure, not just privacy
- IDC MarketScape Leader 2025 — Worldwide Data Privacy Compliance Software
- 14,000+ customers; 50%+ of Fortune 500

**Release cadence** (from portal):
- Version scheme: `202601.1.6` = Year(2026) + Month(01) + Major(1) + Patch(6)
- Most recent release: January 29, 2026 — 202601.1.6
- Products in every release: AI Governance, Consent & Preferences, Data Use Governance, Privacy Automation, Tech Risk & Compliance, Third-Party Management

---

## DELIVERABLES TO PRODUCE

### 1. Update `slides-preview.md` — Add 3 new sections:

**Section A: Portal Overview Slide (Slide 4)**
- Platform: Salesforce Experience Cloud
- 6 portal modules mapped
- AI Copilot feature highlighted
- Release versioning scheme

**Section B: Bucket Summary — All Products (formatted for quick recall)**
- 7 product pillars, 31 total products
- One-liner per product

**Section C: OneTrust Future Direction Slide (Slide 5)**
- Real-time AI Governance
- AI Guardrail Enforcement
- Data Policy Enforcement
- Market trajectory

**Section D: STAR-method performance issues (in-file)**
- 6 issues from public site + 6 from portal
- Each formatted: Situation → Task → Action → Result

**Section E: Mermaid Architecture Diagram (rendered in chat + saved in file)**

---

### 2. `onetrust-performance.xlsx` — STAR Table

Columns: `#` | `Surface` | `Issue` | `Situation (S)` | `Task (T)` | `Action (A)` | `Result (R)` | `Priority` | `Effort`

Rows (12 total):
**Public Site (6):**
1. LCP degradation from CMP (High / Low effort)
2. INP on accept button — 31% poor (High / Low effort)
3. Render-blocking scripts — no async/defer (High / Low effort)
4. CSS animation repaints — visibility+bottom (Medium / Low effort)
5. Script bottleneck — updateGtmMacros (Medium / Medium effort)
6. Analytics cascade failure — GTM blocked by consent (Medium / Medium effort)

**Portal (6):**
7. JS TypeError on load — null 'after' property (High / Medium effort)
8. CMP banner shown to authenticated users (High / Low effort)
9. Multiple simultaneous loading states — no skeleton UI (Medium / Medium effort)
10. javascript:void(0) links — SEO + UX impact (Medium / Low effort)
11. Full CSR via SF Experience Cloud — no SSR (High / High effort)
12. No skeleton screens — content pop-in (Low / Low effort)

---

### 3. Mermaid Diagram — OneTrust Full Architecture

Show 4 layers:
- **Public Marketing Layer**: AEM, Cloudflare CDN, jQuery, Marketo, Okta
- **Customer Portal Layer**: Salesforce Experience Cloud, Einstein Copilot, KB Articles, Cases, Community
- **Product Platform Layer**: 7 pillars (AI Governance, Consent, Data Gov, Privacy Auto, Tech Risk, 3P Mgmt, Platform)
- **Data & Infrastructure Layer**: Global CDN (250+ PoPs), Cloudflare Workers, Adobe CDN, API Gateway

---

## STANDARD WORKFLOW (apply to all future sessions)
After writing any plan to `~/.claude/plans/`, also copy that same plan file to the current working folder so the user can review it independently of the Claude session. This ensures the plan is always accessible even after tokens expire.

Working folder for this project: `/Users/upendrakonangi/dev/4archive/learn/github-repo/WORK-Projects/onetrust-company/`

---

## EXECUTION PLAN

### Step 0 — Copy plan files to working folder
- Copy `~/.claude/plans/melodic-marinating-treasure.md` → working folder as `PLAN-melodic-marinating-treasure.md`
- `EXECUTION-PLAN.md` already written to working folder ✅

### Step 1 — Update slides-preview.md (append new sections)
Use `Edit` tool to append Slides 4+5, bucket product summary, STAR analysis, and Mermaid code to existing file

### Step 2 — Render Mermaid diagram in chat
Use `mcp__319f7618-b74b-4271-8f7c-1f5653212c25__validate_and_render_mermaid_diagram` to render and display architecture diagram live

### Step 3 — Create Excel file
Use `anthropic-skills:xlsx` skill to create `onetrust-performance.xlsx` with STAR table

### Step 4 — Display final bucket summary in chat
Output the formatted product bucket summary directly in chat for quick interview reference

---

## VERIFICATION
- [ ] slides-preview.md opens and all 5 slides render cleanly in markdown viewer
- [ ] Mermaid diagram renders without errors (check in chat)
- [ ] Excel file opens in Numbers/Excel with all 12 STAR rows and correct columns
- [ ] Product bucket summary covers all 7 pillars and ~31 products
- [ ] STAR analysis includes both public site AND portal issues
