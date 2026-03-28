# Command: /translate-for-stakeholder

## Purpose
Convert architecture recommendations into the language each stakeholder speaks. Same architecture, five different translations. Prevents technically correct recommendations from dying in committee because no one spoke the CFO's or Board's language.

## Inputs Required
- Architecture recommendation or engagement plan
- Target stakeholder role: `cfo | cmo | ciso | cto | board | clinician | operations`
- Client context (industry, scale, burning platform, budget)

---

## Stakeholder Translation Patterns

---

### 🔵 CFO Translation

**What CFOs care about:** Risk-adjusted ROI, payback period, cost of inaction, total cost of ownership

**Translation rules:**
- Lead with: "Here's what this costs vs. what it saves or generates"
- Frame risk as dollars: "The compliance gap creates $X expected loss per year"
- Payback period is more convincing than IRR for mid-sized orgs
- Never say "data lake" or "Medallion architecture" — say "the system that generates X revenue"

**Template output:**

```
FINANCIAL SUMMARY — [Project Name]

Investment:     $[X]M over [Y] years (Year 1: $[X]M | Year 2: $[X]M | ...)
Value Created:  $[X]M cumulative NPV at [discount rate]%
Payback Period: [X] months from Year 1 initiatives
IRR:            [X]%

VALUE STREAMS:
  Clinical Quality Gains:     $[X]M/yr by Year 3
  Operational Efficiency:     $[X]M/yr by Year 3
  Revenue (coding/research):  $[X]M/yr by Year 3
  Risk Avoidance:             $[X]M/yr (breach + compliance)

COST OF INACTION:
  [Risk 1]:  $[X]M expected loss/yr — [probability]% likelihood
  [Risk 2]:  $[X]M revenue forgone/yr
  Break-even: Every month we wait costs $[X]K in unrealised value

THE ASK: Approve $[X]M for Phase 1. We deliver 3:1 ROI before the next budget cycle.
```

---

### 🟢 CMO / Chief Medical Officer Translation

**What CMOs care about:** Patient outcomes, physician experience, clinical safety, regulatory risk, competitive differentiation

**Translation rules:**
- Lead with: "Here's what this does for patients and physicians"
- Use clinical KPIs: readmission rate, sepsis detection time, medication error rate, physician burnout
- Frame AI as supporting physicians, not replacing them
- Safety is the CMO's #1 concern — address it first, not as a footnote

**Template output:**

```
CLINICAL IMPACT SUMMARY — [Project Name]

PATIENT OUTCOMES:
  Sepsis Detection:   [X] hours earlier → estimated [Y] preventable deaths/yr averted
  Readmissions:       ↓[X]% → [Y] fewer readmissions/yr → $[Z]M avoided cost
  Medication Errors:  ↓[X]% → flagged at prescribing point, not dispensing

PHYSICIAN EXPERIENCE:
  Documentation Load: 30 min/day saved per physician via AI dictation + summarisation
  Clinical Q&A:       Evidence-based answers in <3 sec (RAG from NICE/WHO guidelines)
  Burnout Risk:       Reduced by eliminating [X] manual documentation tasks

PATIENT SAFETY DESIGN:
  All AI is advisory — physician confirmation required before any clinical action
  PHI de-identified before any AI processing — HIPAA compliant by design
  Human-in-the-loop enforced at every clinical decision point

COMPETITIVE DIFFERENTIATION:
  [Competitor] is already detecting sepsis [X] hours earlier with similar platform
  Research partnerships: [X] pharma partners available for de-ID data licensing
```

---

### 🔴 CISO Translation

**What CISOs care about:** Threat surface, compliance posture, incident response, data residency, vendor risk

**Translation rules:**
- Lead with: "Here's your current risk surface and how this reduces it"
- Be specific about controls: Zero Trust, encryption, network isolation, audit trails
- Compliance certifications matter: HITRUST, ISO 27001, SOC 2
- Frame PHI handling explicitly — this is their career risk

**Template output:**

```
SECURITY & COMPLIANCE ASSESSMENT — [Project Name]

CURRENT RISK SURFACE:
  [Gap 1]: [e.g., PHI accessible via unmonitored flat-file exports — data residency unknown]
  [Gap 2]: [e.g., No audit trail for clinical AI model outputs — HIPAA §164.312(b) gap]
  [Gap 3]: [e.g., No DLP on analytics queries — insider threat undetected]

PLATFORM SECURITY CONTROLS:
  Network:      Zero Trust (Front Door → Conditional Access → Private Endpoints)
  Encryption:   AES-256 at rest (Customer Managed Keys) + TLS 1.3 in transit
  Identity:     Azure AD MFA + Privileged Identity Management (JIT access)
  PHI:          De-ID pipeline (Presidio + Azure Cognitive Services) before any external call
  Audit:        Immutable audit logs (Azure Monitor + Sentinel) — 7-year retention
  Compliance:   HIPAA BAA signed | HITRUST CSF ready | SOC 2 Type II path | Azure Government

RESIDENCY CONTROLS:
  EU PHI:       Stays in EU regions (Azure West/North Europe) — GDPR Art. 44 compliant
  China PHI:    Azure China (21Vianet) air-gap — PIPL compliant
  US PHI:       Azure US Government or commercial with BAA — HIPAA compliant

INCIDENT RESPONSE:
  Breach detection: Azure Defender for Cloud → Sentinel SIEM → PagerDuty
  Response SLA:     <1 hour for Critical (PHI exposure); <4 hours for High
  HIPAA reporting:  Workflow automated in Azure Logic Apps — 60-day notification window tracked

VENDOR RISK:
  Azure: HIPAA BAA, ISO 27001, SOC 2, FedRAMP High
  Databricks: HIPAA BAA, ISO 27001, SOC 2 Type II
  Microsoft Presidio: Open source de-ID; no external PHI transmission
```

---

### 🟡 CTO Translation

**What CTOs care about:** Architecture quality, technical debt, scalability, developer velocity, build vs buy

**Translation rules:**
- Lead with: "Here's the architecture and why each decision was made"
- Reference ADRs — shows decisions are documented and reversible
- Address technical debt explicitly — CTOs know it's there
- Build vs buy decisions with rationale
- Scalability numbers matter: can this handle 10x growth?

**Template output:**

```
ARCHITECTURE DECISION SUMMARY — [Project Name]

ARCHITECTURE PATTERN: [Medallion Lakehouse | Data Mesh | Data Fabric | ...]
  Rationale: [Why this pattern for this scale/maturity/industry]
  Key ADRs: ADR-001 (Delta Lake vs Iceberg), ADR-002 (FHIR vs proprietary API), ...

BUILD vs BUY DECISIONS:
  ✅ Buy: [Component] → [Tool] — [why: time-to-market, compliance cert, support]
  🔨 Build: [Component] — [why: differentiation, no good OSS option, control required]
  🚫 Defer: [Component] — [why: premature at current scale]

SCALABILITY:
  Current: [X] TB/day | [Y] concurrent users | [Z] API calls/min
  3-Year Target: [10x current] — handled by [Databricks auto-scale / ADLS tiered storage]
  Cost Model: Linear at current scale; sublinear above [X] TB/day

TECHNICAL DEBT ASSESSMENT:
  Critical (fix now): [1-2 items blocking scalability or compliance]
  High (fix in 6 mo): [2-3 items creating operational risk]
  Acceptable (track): [items that are legacy but not blocking]

DEVELOPER VELOCITY:
  CI/CD: GitHub Actions → [environment] | IaC: Terraform
  Time to new feature: [X weeks] for standard data product
  Time to new ML model: [Y weeks] end-to-end with MLOps pipeline
```

---

### 🏛️ Board Translation

**What Boards care about:** Strategic positioning, existential risks, capital allocation, competitive moat, regulatory exposure

**Translation rules:**
- Maximum 1 page; minimum jargon
- Lead with: "What is the strategic risk of not doing this?"
- Frame data as competitive moat — not plumbing
- End with a clear ask and a clear accountability
- Never say "data lake," "Medallion," "FHIR," or "MLOps"

**Template output:**

```
BOARD BRIEFING — [Project Name]

THE SITUATION:
[2 sentences. What competitive/regulatory pressure has made this urgent?]

THE OPPORTUNITY:
[2 sentences. What business outcomes become possible with this investment?]

THE RISK OF INACTION:
[2-3 bullets. Quantified. Regulatory, competitive, clinical.]
  • $[X]M compliance exposure (breach probability × severity)
  • $[X]M/yr revenue not captured (research partnerships, coding accuracy)
  • [Competitor] advantage widens by [X] months for every quarter we delay

THE INVESTMENT:
$[X]M over [Y] years. Returns positive in [Z] months.
Approved by [CDO / CFO / CIO]. External vendor: [Azure / SI Partner].

THE ASK:
Approve Phase 1 ($[X]M, [Y] months). Deliver [specific outcome] by [date].
CDO accountable. Review at [date] board meeting.
```

---

### 🩺 Clinician (End User) Translation

**What Clinicians care about:** Does this make my day easier? Is it safe for my patients? Do I have to learn a new system?

**Translation rules:**
- Lead with: "Here's what changes in your daily workflow — and what stays the same"
- Use concrete scenarios: "When you ask about the sepsis bundle for this patient..."
- Address the trust question directly: "The AI is advisory — you are always the decision-maker"
- Quantify time savings in minutes per day, not in infrastructure terms

**Template output:**

```
FOR CLINICAL STAFF — What Changes for You

WHAT YOU'LL BE ABLE TO DO:
  → Ask "What is the NICE protocol for sepsis in a patient with AKI?" — get an answer in 3 seconds, with citations
  → See a patient's risk score (sepsis, readmission) in your EHR alongside their vitals
  → Review a draft discharge summary that took 30 seconds to generate instead of 15 minutes

WHAT STAYS THE SAME:
  → You are always the decision-maker. The AI advises; you decide.
  → No new passwords or separate system — accessed through [Epic / Cerner / your current EHR]
  → Your existing workflow stays intact. This adds information; it doesn't replace your judgment.

WHAT ABOUT MY PATIENTS' DATA?
  → All AI is run on de-identified data — patient names and identifiers are never sent to any AI system
  → Your patients' records stay in [region] — they don't go to any external database
  → Every AI suggestion is logged and auditable — full transparency

TIME IMPACT:
  → Save 30 min/day on documentation
  → Sepsis alert 4-6 hours earlier than current NEWS2 scoring
  → ICD-10 coding suggestions: 80% of codes in the top-3 suggestions
```

---

## Reference Files
→ `references/stakeholder-translation.md`
→ `${PLUGIN_DIR}/knowledge-base/regulatory-compliance.md`
