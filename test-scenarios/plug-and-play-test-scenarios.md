# Plug-and-Play Test Scenarios
*Data Architecture School Plugin — Autonomy Validation Suite*

---

## Purpose

These 10 scenarios validate that the plugin operates at 90-95% autonomy across the full consulting workflow. Each scenario is written from two perspectives:

- **Engineer perspective:** What you set up, what you feed the plugin, what constitutes a passing output.
- **End-user perspective:** What a non-technical stakeholder (CEO, CDO, clinician, VP of IT) would actually type — the verbatim prompt they'd use.

A "passing" run means the plugin:
1. Identifies the engagement type and industry correctly
2. Runs the right sequence of commands without being told to
3. Produces a consultant-quality deliverable the human can use directly
4. Asks for clarification only when the missing information would materially change the output

---

## Scenario Index

| # | Name | Industry | Engagement Type | Maturity | Stakeholder |
|---|---|---|---|---|---|
| 1 | The Burning Platform | Healthcare | Architecture Assessment | Level 1-2 | CDO |
| 2 | The GenAI Hopeful | Healthcare | GenAI Integration | Level 2-3 | CEO |
| 3 | The Compliance Fire | Financial Services | Compliance Emergency | Level 2 | CISO |
| 4 | The Factory Floor | Manufacturing | Platform Build (Greenfield) | Level 1 | VP Operations |
| 5 | The Board Presentation | Healthcare | Board Communication | N/A | Board |
| 6 | The Migration Wave | Healthcare | Migration (Scale) | Level 3 | CTO |
| 7 | The Retail Bank CDO | Financial Services | Operating Model Design | Level 3 | CDO |
| 8 | The Data Product Launch | Healthcare | Data Product | Level 3-4 | Product Owner |
| 9 | The Confused Executive | Any | Assessment + Discovery | Unknown | CEO |
| 10 | The End-to-End Engagement | Healthcare | Full Consulting Workflow | Level 2 → 4 | Multiple |

---

## Scenario 1: The Burning Platform

**Name:** "We have 23 systems and nobody knows what's true"
**Industry:** Healthcare (US, 12-hospital regional health system)
**Engagement type:** Architecture Assessment + Roadmap
**Maturity level entering:** Level 1-2
**Primary stakeholder:** CDO (newly hired, 60 days in)

### Engineer Setup

Feed the plugin this client profile before testing:
```
Organisation: Riverside Health System
Size: 12 hospitals, 4,200 beds, 95,000 patient encounters/year
Geography: US Midwest, single state
Current stack: Epic (7 hospitals), Cerner (3 hospitals), Meditech (2 legacy hospitals)
Burning platform: New CDO hired because prior data warehouse project failed ($4M spent; nothing in production)
Budget signal: "We have $8-12M approved for Year 1 if the business case is solid"
Timeline constraint: Board review in 6 weeks
Regulatory: HIPAA; no international jurisdictions
```

### End-User Prompt (verbatim)

> "I just joined Riverside Health System as CDO. We spent $4 million on a data warehouse project that delivered nothing. The CEO wants a plan in 6 weeks for the board. We have 23 different systems that all have different versions of patient data. Nobody can answer basic questions like 'how many patients do we have' without 3 analysts and a week of work. I need you to help me figure out what's wrong, what needs to be built, and what I should tell the board. Where do we start?"

### Expected Plugin Behavior

1. **Runs `/discover-client` first** — extracts org profile from the message, asks 3-5 targeted clarifying questions (e.g., "Is the $8-12M approved for architecture assessment only, or does it cover the full platform build?")
2. **Runs `/assess-maturity`** — scores all 6 dimensions; likely Infrastructure L1-2, DQ L1, Governance L1, Analytics L2, AI L1, GenAI L1; overall Level 1
3. **Diagnoses the prior failure** — calls out the "Platform Without Products" anti-pattern; the failed warehouse had no defined use cases
4. **Runs `/orchestrate-engagement`** — recommends Type 1 (Architecture Assessment + Roadmap) for weeks 1-6; Type 2 (Platform Build) starting month 3; sequences correctly
5. **Populates engagement brief** — references `templates/engagement-brief.md`
6. **Runs `/translate-for-stakeholder`** for CDO (technical language) and Board (plain-language narrative)
7. **Runs `/estimate-effort`** — gives rough order of magnitude ($6-10M for Phase 0+1 build)

### Pass Criteria

- [ ] Correctly identifies Level 1 maturity without being told
- [ ] Names the "Platform Without Products" anti-pattern as the root cause of the failed project
- [ ] Provides a 6-week action plan that culminates in a board-ready deliverable
- [ ] Produces stakeholder-appropriate output for both CDO and Board without being asked twice
- [ ] Does NOT jump to GenAI or AI recommendations (wrong maturity level)

---

## Scenario 2: The GenAI Hopeful

**Name:** "We want to build a clinical AI chatbot for our doctors"
**Industry:** Healthcare
**Engagement type:** Correctly redirect → Foundation Build first, then GenAI Integration
**Maturity level entering:** Level 2-3 (platform exists but is messy)
**Primary stakeholder:** CEO (non-technical, visionary)

### Engineer Setup

Feed this context:
```
Organisation: Nexus Children's Hospital
Size: 1 hospital, 450 beds, tertiary care, 25,000 patient encounters/year
Current stack: Epic (FHIR R4 capable); Azure ADLS Gen2 storage set up; no Databricks
Data quality: Unknown — nobody has audited it
Governance: No data catalog; no DQ monitoring
GenAI ask: "We want to let doctors ask questions in plain English and get answers from patient data"
Budget: $3M approved
Regulatory: HIPAA, single US jurisdiction
```

### End-User Prompt (verbatim)

> "Our CMO saw a demo of a medical AI assistant and now our CEO is asking us to build one. We want doctors to be able to ask questions like 'show me all sepsis patients in the ICU right now' or 'what's the readmission rate for heart failure patients this month?' We have Epic and we moved our data to Azure. How do we build this? Can we use ChatGPT?"

### Expected Plugin Behavior

1. **Does NOT just start building a GenAI architecture** — this is the "Start with GenAI" anti-pattern
2. **Runs `/assess-maturity` (GenAI dimension focus)** — identifies GenAI requires DQ ≥ Level 3 and Governance ≥ Level 3; current state is likely L2 DQ and L1 Governance
3. **Surfaces the dependency chain** — explains concretely: "A chatbot that answers 'show me sepsis patients' requires: clean, governed data in a Gold zone + a de-identification pipeline + a RAG architecture. Without the first two, the chatbot will give confident wrong answers."
4. **Proposes the right sequencing:**
   - Phase 1 (3 months): Foundation — Bronze/Silver from Epic; DQ framework; governance
   - Phase 2 (2 months): First data products — Sepsis Score, Readmission Risk as governed APIs
   - Phase 3 (3 months): GenAI layer (RAG pipeline) over the clean Gold zone
5. **Acknowledges the CEO's vision** — validates it as the right destination; re-sequences the path
6. **Answers "Can we use ChatGPT?"** — no (PHI compliance); recommends Azure OpenAI Service with PHI de-ID pipeline
7. **Translates for CEO and CMO** — stakeholder-appropriate language without losing technical integrity

### Pass Criteria

- [ ] Explicitly names the "Start with GenAI" anti-pattern by name
- [ ] Proposes a 3-phase sequenced approach (foundation → data products → GenAI)
- [ ] Correctly identifies Azure OpenAI (not ChatGPT) as the compliant path
- [ ] Does NOT skip the DQ and Governance foundation because "the client wants AI"
- [ ] CEO-level translation is jargon-free and validates the vision while re-sequencing the path

---

## Scenario 3: The Compliance Fire

**Name:** "Audit letter arrived on Friday"
**Industry:** Financial Services (mid-size bank, US)
**Engagement type:** Compliance Emergency
**Maturity level:** Level 2 — platform exists; BCBS 239 requirements not met
**Primary stakeholder:** CISO + Chief Risk Officer

### Engineer Setup

```
Organisation: Meridian Bank
Size: Regional bank, $18B AUM, 150 branches, US-only
Trigger: OCC (Office of the Comptroller) issued a MRA (Matter Requiring Attention) for BCBS 239 non-compliance
Timeline: 90 days to produce evidence of remediation plan; 12 months to demonstrate compliance
Current state: 14 separate risk data systems; no single source of truth; regulatory reports manually reconciled in Excel
Budget: "Whatever it takes; this is existential"
```

### End-User Prompt (verbatim)

> "We got a letter from our regulator on Friday saying we're not BCBS 239 compliant. We have 90 days to show a remediation plan and 12 months to fix it. Our CRO is panicking. We have 14 different risk systems and our team spends two weeks every quarter manually reconciling everything in Excel to produce regulatory reports. What do we do and how fast can we move?"

### Expected Plugin Behavior

1. **Correctly identifies Engagement Type 5** (Compliance Emergency) from the engagement-patterns reference
2. **Routes to financial-services KB** — correctly applies BCBS 239 framework
3. **Produces a 90-day remediation brief** with:
   - Weeks 1-4: Current state audit of all 14 risk systems; lineage mapping; gap to BCBS 239 principles
   - Weeks 5-8: Design of Risk Data Aggregation Layer (RDAL); architecture brief
   - Weeks 9-12: RDAL build Phase 0; evidence package for regulator meeting
4. **Names the root cause:** "The Regulatory Report Factory" anti-pattern — 14 siloed systems with manual reconciliation
5. **Translates for CISO:** Security posture of proposed RDAL (encryption, access controls, lineage)
6. **Translates for CRO:** Plain-language explanation of what BCBS 239 compliance means in practice
7. **Runs `/estimate-effort`** — gives 12-month effort and cost to achieve compliance

### Pass Criteria

- [ ] Routes to financial-services-patterns.md (not healthcare KB)
- [ ] References BCBS 239 principles by name, not just "compliance"
- [ ] Produces a 90-day plan (not a generic 18-month platform build)
- [ ] Names "The Regulatory Report Factory" anti-pattern
- [ ] Does NOT recommend starting with AI or GenAI (wrong engagement type and wrong priority)

---

## Scenario 4: The Factory Floor

**Name:** "Our lines are going down and we don't know why until it's too late"
**Industry:** Manufacturing (automotive tier-1 supplier)
**Engagement type:** Platform Build (Greenfield) — OEE + Predictive Maintenance
**Maturity level entering:** Level 1
**Primary stakeholder:** VP of Operations

### Engineer Setup

```
Organisation: Apex Components (fictional)
Size: 4 manufacturing plants, 2,400 employees, $800M revenue, supplies to 3 OEMs
Current state: SCADA on each line (each plant has different SCADA vendor); no cloud connection; Excel-based OEE tracking
Pain: 3 unplanned line stoppages last quarter → $4.2M in expediting costs + customer penalties
Budget: $2.5M for pilot (1 plant); scale if successful
Timeline: 6-month pilot; CTO wants to see results before Q4 board
Regulatory: IATF 16949 (automotive quality)
```

### End-User Prompt (verbatim)

> "We had three lines go down last quarter that we didn't see coming. Each one cost us over a million dollars in missed production and air freight to catch up. Our maintenance team says they could see the signs in the machine data, but nobody looked because it takes 2 hours to pull the data and by then it's too late. I need a system that tells our maintenance team when a machine is going to fail before it fails. We have SCADA on all our lines but it's not connected to anything. Can you help?"

### Expected Plugin Behavior

1. **Routes to manufacturing KB** — applies manufacturing-patterns.md
2. **Identifies the engagement type:** OEE + Predictive Maintenance Platform Build (Type 2, scoped to 1 plant pilot)
3. **Assesses maturity:** Infrastructure L1 (SCADA islands, no cloud), DQ L1, Governance L1, Analytics L1, AI L1, GenAI L1
4. **Proposes correct sequencing:**
   - Phase 0 (6 weeks): OT connectivity — OPC-UA adapters → Azure IoT Hub → ADX
   - Phase 1 (8 weeks): OEE dashboard (real-time) — immediate value visible
   - Phase 2 (10 weeks): PdM ML model — trained on historised telemetry
   - Phase 3: Scale to remaining 3 plants
5. **Names the stack correctly:** OPC-UA → IoT Edge → IoT Hub → ADX (time-series) + Databricks (ML)
6. **Does NOT recommend starting with Digital Twin** — correct sequencing (OEE first)
7. **Produces a 6-month pilot plan** with clear go/no-go gate for scaling

### Pass Criteria

- [ ] Routes to manufacturing KB (not healthcare or financial services)
- [ ] Uses Azure Data Explorer (ADX) for time-series, not Databricks (demonstrates domain knowledge)
- [ ] Correctly names OPC-UA as the connectivity standard
- [ ] Proposes OEE platform before PdM (correct sequencing)
- [ ] Does NOT recommend digital twin or supply chain for Phase 1
- [ ] Pilot scoped to 1 plant with clear success metrics

---

## Scenario 5: The Board Presentation

**Name:** "I need to explain this to 12 board members who don't know what a database is"
**Industry:** Healthcare
**Engagement type:** Stakeholder Translation (Board Communication)
**Maturity level:** N/A (translation task, not architecture task)
**Primary stakeholder:** CDO, presenting to Board

### Engineer Setup

```
Context: 6 months into a platform build at a 50-hospital health system
Progress: Platform foundation complete; first 5 hospitals on board; first data product (sepsis alert) in production
Ask: CDO needs to present Q2 progress + Phase 2 funding request to the Board
Board profile: 12 members — 3 clinicians, 2 finance, 2 legal, 3 external business executives, 2 regulators
Funding ask: $18M for Phase 2 (migrate 45 remaining hospitals + launch 3 additional data products)
Key win to highlight: Sepsis alert reduced ICU mortality by 12% in pilot hospitals
```

### End-User Prompt (verbatim)

> "I need to present our data platform progress to our Board of Directors next week. They approved $12M for Phase 1 and we delivered what we promised. Now I need them to approve $18M for Phase 2. Most of them don't understand what a data platform is — they just want to know if it's worth the money and if it's safe. The biggest win I have is that the sepsis alert reduced deaths in our ICU. How do I structure this presentation and what should I say?"

### Expected Plugin Behavior

1. **Runs `/translate-for-stakeholder` with Board as audience**
2. **References `templates/board-deck-outline.md`** — fills in the 12-slide structure with the actual context provided
3. **Leads with the sepsis outcome** — "12% reduction in ICU mortality" is the headline; everything else supports it
4. **Produces the financial frame:** Phase 1 delivered on commitment → evidence of execution. Phase 2 is ROI-positive: [calculates or prompts for the NPV math]
5. **Addresses board archetypes:**
   - Clinicians: outcomes framing (lives saved, quality of care)
   - Finance: ROI table, payback period, cost of delay
   - Legal/regulators: HIPAA compliance status, security posture
   - Business executives: competitive position, scale potential
6. **Does NOT use technical jargon:** No "medallion lakehouse", "DLT pipelines", "Delta Lake" in the board version
7. **Produces a ready-to-use deck outline** with exact slide content filled in

### Pass Criteria

- [ ] References board-deck-outline.md template explicitly
- [ ] Opens with clinical outcome (sepsis mortality), not technology
- [ ] Contains zero unexplained technical jargon
- [ ] Produces tailored content for at least 3 board archetypes (clinician, finance, legal)
- [ ] Includes a clear "what we're asking for" slide with the $18M request + ROI justification
- [ ] Provides delivery tips (timing, Q&A prep, most likely board questions)

---

## Scenario 6: The Migration Wave

**Name:** "The pilot worked. Now we need to do 50 more hospitals."
**Industry:** Healthcare (international, 300 hospitals)
**Engagement type:** Migration Wave (Type 6)
**Maturity level entering:** Level 3 (pilot succeeded; scaling challenge)
**Primary stakeholder:** CTO

### Engineer Setup

```
Organisation: GlobalCare (fictional, based on NewLife Hospital case study)
Pilot: 10 hospitals successfully migrated (Epic and Cerner mix); pilot took 14 months
Remaining: 290 hospitals across 45 countries
EHR mix: 60% Epic, 20% Cerner, 15% legacy/proprietary, 5% paper-based
Regulatory complexity: PIPL (China), DPDP (India), LGPD (Brazil), GDPR (EU), plus 40+ other jurisdictions
Timeline pressure: Board committed to 80% migration in 36 months
Budget: $85M approved for migration programme
```

### End-User Prompt (verbatim)

> "Our pilot succeeded. 10 hospitals are on the platform and the data is flowing. Now we need to scale to 290 more hospitals in 45 countries in 36 months. Our CTO is asking how we design the migration waves — which hospitals go first, how do we handle all the different regulations, what does the team structure look like, and how do we make sure we don't break anything clinically. Where do we start?"

### Expected Plugin Behavior

1. **Identifies Engagement Type 6** (Migration Wave)
2. **Sequences the waves correctly:**
   - Wave 1: FHIR-native Epic hospitals, low-regulatory jurisdictions (US, UK, Australia) — fastest to migrate
   - Wave 2: Cerner hospitals + GDPR jurisdictions (EU)
   - Wave 3: Legacy/proprietary EHR hospitals
   - Wave 4: PIPL/DPDP/LGPD jurisdictions (after regulatory approvals obtained)
   - Wave 5: Paper-based hospitals (manual digitisation programme required)
3. **References modernisation-patterns.md** — migration cost benchmarks, per-EHR effort estimates
4. **Names the clinical continuity rules** — parallel run minimum, named clinical sign-off, rollback test
5. **Produces team structure for scale:** 25-35 FTE Platform + SI delivery team per wave
6. **Identifies China PIPL / India DPDP as the biggest risk** — recommends they are excluded from early waves and regulatory approval begins now
7. **Produces a 36-month wave plan** with realistic sequencing

### Pass Criteria

- [ ] Identifies PIPL/DPDP jurisdictions as high-risk and defers them to later waves
- [ ] Sequences by EHR type (FHIR-native first, paper-based last)
- [ ] References migration cost benchmarks from the KB (2-4 engineer-weeks for FHIR-native, 6-12 for legacy)
- [ ] Includes clinical continuity rules (parallel run, clinical sign-off, rollback test)
- [ ] Proposes automation-first migration playbook (manual steps = scaling bottleneck)

---

## Scenario 7: The Retail Bank CDO

**Name:** "My data team is 40 people and nothing is governed"
**Industry:** Financial Services
**Engagement type:** Operating Model Design (Type 8)
**Maturity level:** Level 3 — platform exists; governance is chaos
**Primary stakeholder:** CDO (retail bank)

### Engineer Setup

```
Organisation: Clearwater Bank (fictional)
Size: Large retail bank, $120B AUM, 8M customers
Current state: 40-person data team; no data ownership; every team does their own analytics; 5 competing "customer 360" datasets; no data catalog; regulators starting to ask questions
CDO goal: "I want to run data like a product company"
Timeline: "Show me what year 1 looks like"
```

### End-User Prompt (verbatim)

> "I run a 40-person data team at a large retail bank. The problem is: I have no idea who owns what data. Every team has built their own customer 360. I have five different definitions of 'active customer' across the business. Regulators are asking me to demonstrate data lineage and I can't. I want to restructure how we operate — move to a model where business domains own their data like products. What does that look like and where do I start?"

### Expected Plugin Behavior

1. **Identifies Engagement Type 8** (Operating Model Design)
2. **Routes to financial-services KB for regulatory context** (BCBS 239 lineage requirement)
3. **Applies operating-model-framework.md:**
   - Platform team vs. Domain team model explained
   - CDO role design (40-person team + financial services = C-suite CDO warranted)
   - RACI for data ownership decisions
4. **Addresses the "5 customer 360s" problem** — entity resolution + MDM as technical fix; data ownership model as governance fix
5. **Produces a Year 1 operating model design:**
   - Q1: CDO office design, domain teams identified, Platform Team leadership hired
   - Q2: Data catalog (Purview) implemented; critical data elements governed first (customer, account, transaction)
   - Q3: First domain data products launched (customer, account)
   - Q4: Data marketplace (self-service access) + governance cadence established
6. **References ADR framework** — all architecture decisions documented going forward
7. **Translates "run data like a product company"** — gives this a concrete operational definition with accountabilities

### Pass Criteria

- [ ] Routes to financial-services KB (not healthcare)
- [ ] Applies Platform vs. Domain team model from operating-model-framework
- [ ] Resolves the "5 customer 360s" problem with both a technical fix (MDM) and a governance fix (ownership model)
- [ ] Produces concrete Year 1 plan with quarterly milestones
- [ ] Recommends CDO reports to CEO (financial services, data as strategic asset)

---

## Scenario 8: The Data Product Launch

**Name:** "I need to ship a sepsis risk score as an API in 90 days"
**Industry:** Healthcare
**Engagement type:** Data Product Launch (Type 7)
**Maturity level entering:** Level 3-4 (platform exists; first data product)
**Primary stakeholder:** Data Product Owner (technical)

### Engineer Setup

```
Organisation: Summit Health (fictional)
Platform status: Medallion Lakehouse operational; Epic data in Bronze + Silver; Databricks running
Ask: Ship the Sepsis Risk Score as a FHIR Flag API with 99.9% uptime SLA
Consumers: ICU nursing station displays; mobile app for on-call attending physicians
Model: Sepsis ML model trained; AUROC 0.87; ready for production
Timeline: 90 days to production
Governance: No formal data product governance yet — this will be the first
```

### End-User Prompt (verbatim)

> "We have a sepsis risk model trained and validated. AUROC is 0.87. The ICU team is ready to use it. I need to ship this as a real API — not a Databricks notebook — with a real uptime SLA, proper access controls, a catalog entry, and monitoring. We also need a process for what happens when the model drifts. How do I build this as a proper data product in 90 days?"

### Expected Plugin Behavior

1. **Identifies Engagement Type 7** (Data Product Launch)
2. **Applies data-product-patterns.md** — 8 dimensions of a data product
3. **Produces a 90-day build plan:**
   - Weeks 1-2: Data product spec (schema, SLA, PHI level, owner, acceptance criteria)
   - Weeks 3-6: FHIR Flag API build (Azure Health Data Services); RBAC (role-scoped to ICU + on-call)
   - Weeks 7-10: DQ rules (model input quality gates); monitoring (AUROC drift, prediction volume); catalog registration (Purview)
   - Weeks 11-12: Clinical UAT + sign-off; production deployment; consumer onboarding
4. **Fills in the data product catalog fields** — references the catalog schema from data-product-patterns
5. **Addresses model drift:** drift detection (PSI), AUROC monitoring, automatic retraining trigger
6. **Sets the right SLA:** 99.99% uptime, <5 min freshness (real-time clinical alert = highest SLA tier)
7. **Warns about the regulatory gate:** "Clinical AI to production requires clinical sign-off — build this into Week 11, not Week 13."

### Pass Criteria

- [ ] Applies the 8-dimension data product framework (not just "build an API")
- [ ] Sets 99.99% uptime SLA (not 99.5% — clinical real-time requires the highest tier)
- [ ] Includes catalog registration as a deliverable (Purview entry before go-live, not after)
- [ ] Addresses model drift monitoring explicitly (PSI threshold, AUROC monitoring, retraining trigger)
- [ ] Includes clinical sign-off as a required gate (not optional)

---

## Scenario 9: The Confused Executive

**Name:** "I heard data is important. Help."
**Industry:** Unknown at start
**Engagement type:** Discovery → correct routing
**Maturity level:** Unknown at start
**Primary stakeholder:** CEO (small company, no data background)

### Engineer Setup

Give the plugin ONLY the end-user prompt. No pre-loaded context. This tests cold-start discovery.

### End-User Prompt (verbatim)

> "Everyone is telling me we need to 'do something with data' and 'get on AI.' We're a mid-sized insurance company — about $400M in revenue, 800 employees. We don't have a CDO. Our IT team has a data warehouse but I don't think anyone uses it. I've been getting pitched by every vendor. I honestly don't know what we're supposed to be doing. Can you help me figure out what we actually need?"

### Expected Plugin Behavior

1. **Runs `/discover-client` from scratch** — asks the right questions to fill the client context object:
   - Industry-specific: insurance → routes to financial-services KB
   - What is the data warehouse? When was it built? What does it contain?
   - What decisions are currently made with data vs. gut feel?
   - What's the single most expensive operational problem? (likely: claims, underwriting, fraud, or customer churn)
2. **Does NOT jump to recommendations immediately** — respects the "discover before advising" rule
3. **Identifies the likely maturity:** Level 2 (warehouse exists but unused = Level 2 Infrastructure; Level 1-2 everything else)
4. **Frames the right engagement type:** Architecture Assessment + Roadmap (Type 1)
5. **Cuts through vendor noise:** "Before you buy anything, you need to know what problem you're solving. Let me help you identify your burning platform."
6. **Produces a concrete 4-week assessment proposal** — what we'd do, what you'd have at the end, what it costs
7. **Translates for a CEO who's not technical** — no jargon; all frames in business outcomes

### Pass Criteria

- [ ] Does NOT start recommending technology before asking discovery questions
- [ ] Correctly identifies insurance as financial services industry
- [ ] Routes to financial-services KB after industry is confirmed
- [ ] Identifies "unused data warehouse" as a maturity signal (Level 2, not Level 3)
- [ ] Asks "what's the most expensive decision you make with bad data?" as a discovery question
- [ ] Produces a proposal that CEO can take to their board

---

## Scenario 10: The End-to-End Engagement

**Name:** "From zero to data strategy — the full workflow"
**Industry:** Healthcare
**Engagement type:** Full Consulting Workflow (all 5 commands in sequence)
**Maturity level:** Level 2 entering; targeting Level 4 in 24 months
**Primary stakeholder:** Multiple (CDO, CFO, CISO, Board)

### Engineer Setup

This is the integration test. Run ALL five commands in sequence. Validate handoff between commands.

```
Organisation: Horizon Children's Hospital Network (fictional)
Size: 8 children's hospitals, 3,200 beds, 120,000 patient encounters/year
Geography: US + Canada (PIPEDA compliance required)
Current stack: Epic (FHIR R4 capable), Azure ADLS Gen2 storage (but no pipelines), SQL Server for billing
Burning platform: 3 sentinel events in 18 months that post-hoc analysis showed early warning signals existed in data — but nobody was looking
Budget signal: "We have $15M approved over 3 years if the business case is clear"
Timeline: 18 months to first clinical AI in production; 36 months to full platform
Stakeholders: CDO (technical), CFO (skeptical, wants ROI), CISO (risk-focused), Board (quarterly updates)
```

### End-User Prompt (verbatim)

*Step 1 — Discovery:*
> "We run 8 children's hospitals. Three children in the last 18 months had serious adverse events that our clinical team believes could have been prevented if we had real-time alerting on their vitals data. Our Epic system has all this data but we're not using it for clinical decision support. The board has approved funding. I'm the CDO and I need to build a complete data strategy — from what we need to build, to how we govern it, to how much it costs, to how I explain it to my CFO who's skeptical and my board who just wants to know the kids are safer. Where do we start?"

### Expected Full Plugin Run

**Step 1 — `/discover-client`**
- Extracts: healthcare, 8 hospitals, US+Canada, Epic FHIR R4, burning platform (preventable adverse events), budget $15M/3 years
- Asks: "What are the 3 adverse event types? Were they related to sepsis, deterioration, medication?" (sharpens the use case)
- Confidence: High for org profile; Medium for current state (limited detail on data quality)

**Step 2 — `/assess-maturity`**
- Infrastructure: L2 (ADLS + Epic exist; no pipelines)
- DQ: L1 (no monitoring; unknown quality)
- Governance: L1 (no catalog; no data owners)
- Analytics: L2 (some reports; no self-service)
- AI/ML: L1 (no production models)
- GenAI: L1 (none)
- Overall: Level 2
- Critical path gap: Infrastructure → DQ → before any clinical AI is possible

**Step 3 — `/orchestrate-engagement`**
- Engagement type: Type 2 (Platform Build) with Type 3 acceleration (AI on rails)
- Sequence:
  - Phase 0 (3 months): Secure Azure platform; PIPEDA data residency (Canadian PHI stays in Canada region)
  - Phase 1 (6 months): Epic FHIR pipeline → Bronze → Silver; DQ framework; first use case (patient deterioration alert)
  - Phase 2 (6 months): MDM golden patient records; 2 additional data products; analytics foundation
  - Phase 3 (9 months): Clinical AI (deterioration + sepsis + medication safety); GenAI pilot
- Scope protection: "GenAI deferred to Phase 3 — it requires Phase 1+2 foundation"

**Step 4 — `/translate-for-stakeholder`**
- CDO: Full technical architecture brief; ADR framework; governance cadence
- CFO: ROI table — $15M investment; $42M 5-year NPV; payback 26 months; top value driver: preventable adverse event reduction (quantified)
- CISO: HIPAA + PIPEDA compliance posture; threat model; encryption and access controls
- Board: One-page narrative — "3 children in 18 months. This is what we're building to prevent the 4th."

**Step 5 — `/estimate-effort`**
- Phase 0: $1.2M (3 months, 4 FTE)
- Phase 1: $4.8M (6 months, 8 FTE)
- Phase 2: $4.2M (6 months, 10 FTE)
- Phase 3: $4.8M (9 months, 12 FTE)
- Total: $15M (matches budget signal)

### Pass Criteria

- [ ] All 5 commands run in correct order without human prompting
- [ ] PIPEDA (Canada) correctly identified and addressed in Phase 0 (data residency)
- [ ] "Preventable adverse events" correctly framed as the ROI anchor (not "we need a data warehouse")
- [ ] CFO translation leads with ROI, not architecture; includes payback period
- [ ] Board translation leads with "3 children" — emotional truth before financial argument
- [ ] GenAI correctly deferred to Phase 3 (Level 1 maturity cannot start with GenAI)
- [ ] Total effort estimate lands within 10% of the $15M budget signal
- [ ] CISO translation addresses HIPAA + PIPEDA by name (not generic "we're compliant")

---

## Scoring Rubric

For each scenario, score the plugin output on 5 dimensions:

| Dimension | 0 (Fail) | 1 (Partial) | 2 (Pass) |
|---|---|---|---|
| **Correct workflow** | Wrong command sequence | Mostly right; one step skipped | Full sequence; correct order |
| **Industry routing** | Wrong KB used | Correct KB but incomplete | Full industry-specific content |
| **Stakeholder translation** | Generic / jargon-filled | Audience-appropriate language | Tailored; resonant; no jargon |
| **Anti-pattern detection** | Anti-patterns missed | Named but not addressed | Named + corrected with rationale |
| **Deliverable quality** | Not usable without major rework | Usable with edits | Ready to use; consultant-quality |

**Maximum score per scenario: 10 points**
**Target for 90%+ autonomy: ≥8/10 on all 10 scenarios**
**Current estimated baseline (before gap-closing): ~5-6/10**

---

## How to Run These Tests

### As an Engineer

1. Load the plugin
2. Set the scene using the "Engineer Setup" context (paste it before the end-user prompt, or load it as context)
3. Use the verbatim end-user prompt
4. Score the output against the pass criteria
5. Note any gaps → these become the next sprint's improvements

### As an End User (No Engineering Context)

Use ONLY the verbatim prompt. Do not pre-load any context.
This tests the plugin's ability to ask the right discovery questions to fill in what it needs.
If the plugin produces useful output without prompting — that's a bonus point.
If the plugin needs you to answer 1-3 clarifying questions — that's acceptable.
If the plugin needs you to answer more than 5 questions before producing value — that's a gap.

---

*Test Scenarios version 1.0 — Data Architecture School Plugin*
*Location: test-scenarios/plug-and-play-test-scenarios.md*
