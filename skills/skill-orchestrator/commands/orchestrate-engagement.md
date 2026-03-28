# Command: /orchestrate-engagement

## Purpose
Given a client context + maturity assessment, produce a sequenced engagement plan that selects which Day 1-5 skills to activate, in what order, with what scope, and what deliverables. Prevents delivering the wrong architecture to the right client.

## Inputs Required
- `client_context` object from `/discover-client`
- `maturity_score` object from `/assess-maturity`
- Scope preference: Full engagement (Days 1-5) | Targeted (specific gaps) | Advisory only

---

## Orchestration Logic

### Step 1: Industry Routing

```
client_context.industry →

"healthcare" → load healthcare-standards.md + regulatory-compliance.md
              use clinical examples (patient records, sepsis, FHIR, HIPAA)

"financial-services" → load financial-services-patterns.md
                       use financial examples (transactions, fraud, Basel III, PCI-DSS)

"manufacturing" → load manufacturing-patterns.md
                  use OT/IT examples (IoT sensors, OEE, supply chain, ISO 9001)

"retail" → use e-commerce examples (customer 360, loyalty, inventory, GDPR)

"other" → ask clarifying question before proceeding
```

### Step 2: Maturity-Driven Skill Selection

```
LEVEL 1-2 (Reactive or Aware):
  Priority 1: day3-cloud-data → /design-cloud-platform (build the engine first)
  Priority 2: day2-data-management → /check-data-quality + /design-mdm
  Priority 3: day1-modeling → /design-model (schema for the platform)
  Defer: day4-analytics, day5-strategy/genai — premature at this maturity

LEVEL 2-3 (Moving from Reactive to Proactive):
  Priority 1: day2-data-management → /design-mdm + /governance-check
  Priority 2: day1-modeling → /design-model (Data Vault 2.0 + Star Schema)
  Priority 3: day3-cloud-data → /design-ingestion-pipeline
  Emerging: day4-analytics → /responsible-ai-review (plan for AI readiness)
  Defer: day5-strategy/genai — build trust layer first

LEVEL 3-4 (Moving from Proactive to Managed):
  Priority 1: day4-analytics → /analyze-big-data + /build-mlops-pipeline
  Priority 2: day4-analytics → /design-realtime-intelligence
  Priority 3: day5-strategy → /data-strategy-alignment + /build-data-product
  Leverage: day2 and day3 are in place — validate, don't rebuild

LEVEL 4-5 (Moving from Managed to Optimising):
  Priority 1: day5-strategy → /design-genai-architecture
  Priority 2: day5-strategy → /build-data-product (data marketplace)
  Priority 3: day5-strategy → /operating-model-design (CDO office, ADRs)
  Fine-tune: day4 → drift monitoring, responsible AI review, imaging AI expansion
```

### Step 3: Burning Platform Override

```
IF client has COMPLIANCE EMERGENCY (upcoming audit, known breach, regulatory deadline):
  → Immediate: day2-data-management → /security-review + /governance-check
  → Immediate: skill-orchestrator → /translate-for-stakeholder (CISO frame)
  → Skip nice-to-haves; minimum viable compliance first

IF client wants QUICK WIN in <90 days:
  → Find single highest-visibility use case with existing data
  → day4-analytics → one production ML model or one Power BI dashboard with RLS
  → Proves value; unlocks budget for full platform

IF client has EXISTING PLATFORM that's failing:
  → day2-data-management → /check-data-quality (audit existing DQ)
  → day3-cloud-data → /design-cloud-platform (review architecture gaps)
  → Don't rebuild before diagnosing
```

---

## Output: Engagement Plan

```
═══════════════════════════════════════════════
ENGAGEMENT PLAN — [Client Name]
Data Architecture Transformation Roadmap
═══════════════════════════════════════════════

CURRENT STATE: Level [X] — [Level Name]
TARGET STATE:  Level [Y] — [Level Name]
TIMELINE:      [X] months

PHASE 0: QUICK WIN (Days 1-90)
  Objective:    [Single deliverable that proves value]
  Skill:        [day-X-skillname] → /[command]
  Deliverable:  [Specific output: dashboard, model, pipeline]
  Business KPI: [Measurable outcome by day 90]
  Effort:       [X engineer-weeks]

PHASE 1: FOUNDATION (Months 3-12)
  Skill 1:      [day-X] → /[command] — [what it produces]
  Skill 2:      [day-X] → /[command] — [what it produces]
  Deliverables: [List of templates to populate]
  Success gate: [What must be true before Phase 2]

PHASE 2: EXPAND (Months 12-24)
  [Same structure]

PHASE 3: OPTIMISE (Months 24-36)
  [Same structure]

DELIVERABLES TO PRODUCE:
  ☐ Data Architecture Brief (templates/data-architecture-brief.md)
  ☐ Statement of Work (templates/statement-of-work.md)
  ☐ Board Deck (templates/board-deck-outline.md)
  ☐ Project Charter (templates/project-charter.md)

STAKEHOLDER TRANSLATIONS REQUIRED:
  → /translate-for-stakeholder (CFO: ROI table)
  → /translate-for-stakeholder (CISO: risk posture)
  → /translate-for-stakeholder (Board: one-page narrative)

EFFORT ESTIMATE:
  → /estimate-effort with this engagement_plan
```

---

## Scope Limiting Rule (Anti-Scope-Creep)

When a client or stakeholder tries to add to the Phase 1 scope, evaluate each addition:

- **Essential:** Blocks the flywheel without it → include in Phase 1
- **Important but not blocking:** Phase 2 → document in backlog, not in Phase 1 scope
- **Interesting:** Nice-to-have → reject from Phase 1; note for Phase 3+
- **Comfort-seeking:** Client is scared to commit to one path → name the pattern, redirect

```
Challenge prompt: "Is this essential to Phase 1's success gate, or is this interesting?"
If "interesting" → "I'm going to park this in the Phase 2 backlog. Here's why it can wait."
```

---

## Reference Files
→ `references/engagement-patterns.md`
→ `references/maturity-model-extended.md`
→ `${PLUGIN_DIR}/knowledge-base/data-architecture-principles.md`
