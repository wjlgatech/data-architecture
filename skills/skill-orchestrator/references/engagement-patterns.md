# Engagement Patterns — Orchestrator Reference

## Common Engagement Types

### Type 1: Architecture Assessment + Roadmap
**Trigger:** Client has data problems but doesn't know where to start
**Duration:** 4-8 weeks
**Deliverables:** Maturity assessment, architecture gap analysis, 3-year roadmap, business case
**Team:** 1 Architect + 1 Business Analyst
**Starting commands:** `/discover-client` → `/assess-maturity` → `/orchestrate-engagement` → `/translate-for-stakeholder`

### Type 2: Platform Build (Greenfield)
**Trigger:** Building from scratch or replacing a failed platform
**Duration:** 12-36 months
**Deliverables:** Full Medallion Lakehouse, FHIR API, MDM, DQ framework, first analytics layer
**Team:** 6-12 FTE across architecture, data engineering, governance, MLOps
**Starting commands:** Full workflow: `/discover-client` → `/assess-maturity` → `/orchestrate-engagement` → Day 1-5 skill sequence

### Type 3: AI/ML Accelerator
**Trigger:** Client has platform; wants first production AI fast
**Duration:** 3-6 months per model
**Deliverables:** Feature Store, MLOps pipeline, first production model, drift monitoring
**Team:** 2 Data Scientists + 2 MLOps + 1 Architect
**Starting commands:** `/assess-maturity` (validate platform readiness) → day4-analytics → `/estimate-effort`

### Type 4: GenAI Integration
**Trigger:** Client wants LLM/GenAI capabilities; existing platform in place
**Duration:** 4-8 months
**Deliverables:** De-ID pipeline, vector store, RAG pipeline, clinical copilot, audit log
**Team:** 1 GenAI Engineer + 1 Data Engineer + 1 Privacy Officer (governance)
**Starting commands:** `/assess-maturity` (GenAI dimension) → day5-strategy `/design-genai-architecture` → `/translate-for-stakeholder` (CISO)

### Type 5: Compliance Emergency
**Trigger:** Audit coming; breach occurred; regulatory deadline
**Duration:** 6-12 weeks (remediation) + ongoing
**Deliverables:** Compliance gap report, remediation plan, governance controls, audit evidence package
**Team:** 1 Architect + 1 Governance + 1 Security + External auditor
**Starting commands:** `/discover-client` → `/assess-maturity` (Governance + Security dimensions) → day2-data-management `/security-review` → `/translate-for-stakeholder` (CISO + Board)

### Type 6: Migration Wave (Scale)
**Trigger:** Pilot successful; need to migrate 50-300 sites
**Duration:** 18-30 months
**Deliverables:** Migration playbook, wave plan, training program, legacy sunset tracker
**Team:** 8-18 FTE + SI delivery team + client domain teams
**Starting commands:** `/discover-client` → day5-strategy `/modernization-roadmap` → `/estimate-effort` (per-wave)

### Type 7: Data Product Launch
**Trigger:** Specific data product needed by internal consumer or external customer
**Duration:** 2-4 months
**Deliverables:** Data product (schema, SLA, catalog entry, access workflow, monitoring)
**Team:** 1 Product Owner + 1 Data Engineer + 1 Steward
**Starting commands:** `/assess-maturity` (Governance dimension) → day5-strategy `/build-data-product`

### Type 8: Operating Model Design
**Trigger:** Platform exists; no governance model; chaos growing
**Duration:** 4-8 weeks
**Deliverables:** CDO office design, ADR registry, governance cadence, RACI, ADR process
**Team:** 1 Architect + CDO + HR
**Starting commands:** `/assess-maturity` → day5-strategy `/operating-model-design`

---

## Sequencing Anti-Patterns

### The "Start with GenAI" Anti-Pattern
Client wants to start with GenAI before building governance or DQ.
**Response:** "GenAI is the top of the capability stack. It requires: clean data (DQ ≥ Level 3) + governed access (Governance ≥ Level 3) + a de-ID pipeline. Without these, GenAI will generate confident wrong answers on dirty data. Let's build the foundation in parallel with a minimal GenAI pilot on existing public knowledge."

### The "All Layers at Once" Anti-Pattern
Client wants to build everything simultaneously.
**Response:** "Building everything at once means building nothing well. The dependencies are linear: infrastructure → governance → modeling → analytics → AI → GenAI. Each layer enables the next. We can run tracks in parallel, but the platform foundation must complete before analytics consumes it."

### The "Skip the Pilot" Anti-Pattern
Client wants to deploy to all sites simultaneously.
**Response:** "Clinical data migration has zero tolerance for failure. A pilot with 10 sites teaches us the HL7 edge cases, the clinical workflow issues, and the training gaps — cheaply. Skipping the pilot means discovering these problems at site 200 when they're 20x harder to fix."

### The "Platform Without Products" Anti-Pattern
Client builds an infrastructure-first platform with no data products consuming it.
**Response:** "Infrastructure without use cases becomes a monument to good intentions. Every platform build should have 2-3 specific data products committed before Day 1. These products pull the platform into existence — they're not optional additions."

---

## Scope Management Rules

**What goes in Phase 1 (flywheel):**
- Single highest-impact use case that demonstrates value
- Minimum viable governance that enables the use case
- Infrastructure that scales to Phase 2 without major rework

**What goes in the backlog (not Phase 1):**
- Second and third analytics use cases
- Advanced AI capabilities (imaging AI, full NLP suite)
- Full GenAI integration (after DQ and governance are solid)
- Cross-departmental data sharing (after golden records are established)

**The scope protection question:** "If we added this to Phase 1, what would we have to remove?"
If the answer is "nothing" → the Phase 1 plan is under-scoped; something important is missing.
If the answer is "the sepsis alerting" → "Then we defer the new item, because sepsis alerting is the flywheel."

---

## Stakeholder Management Patterns

### The "Too Many Cooks" Scenario
Five different executives have five different priorities.
**Fix:** CDO (or equivalent) must be the single point of authority. Facilitate the priority alignment session before architecture work begins. "We need one sponsor with final decision authority. Without this, the project will stall at the first disagreement."

### The "Invisible CIO" Scenario
IT leadership is absent from discovery sessions.
**Fix:** Architecture decisions without IT input will generate resistance at implementation. Require IT representation in week 1. "We need your CIO/CTO in the next session — they'll need to approve the Azure architecture before we proceed."

### The "Enthusiastic Clinician, Resistant IT" Pattern
Clinical champions love the product; IT sees it as a threat.
**Fix:** Flip the framing for IT: "This gives your team a governed, secure platform with real tooling and real SLAs instead of shadow IT sprawl." IT resistance often comes from fear of being bypassed — address it early.
