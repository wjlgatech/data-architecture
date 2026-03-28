# Command: /data-strategy-alignment

## Purpose
Build or audit a data strategy that directly maps data investments to business outcomes. Produces a strategy document with prioritised initiatives, maturity assessment, and KPI alignment grid.

## Inputs Required
- **Organisation context:** Type (hospital, health system, pharma, payer), scale (beds/patients/locations), geography
- **Current state:** What data capabilities exist today? (EHR systems, BI tools, any AI/ML?)
- **Business priorities (top 3):** What must the organisation achieve in the next 12-24 months?
- **Constraints:** Budget range, team size, regulatory jurisdictions, timeline to first value
- **Pain points:** What's breaking or creating risk today? (compliance gaps, reporting failures, clinical errors)

## Output Structure

### 1. Maturity Assessment
- Score on 6 dimensions (1-5): Infrastructure, Data Quality, Governance, Analytics, AI/ML, GenAI
- Current level (1-5) with evidence from inputs
- Gap to target level (what "good" looks like for this org type and scale)
- Critical path: which dimension blocks all others (usually: DQ before AI)

### 2. 6-Pillar Strategy Evaluation
For each pillar, assess current state and recommended next action:
- Data as an Asset (ownership, valuation, ROI tracking)
- Trust Before Intelligence (DQ, MDM, governance maturity)
- Business-Led Priorities (are data initiatives tied to KPIs?)
- Data Products Not Projects (project vs product mode)
- Responsible by Design (privacy, fairness, HITL)
- Industrialise Everything (automation, self-monitoring)

### 3. Business-Data Alignment Grid
For each stated business priority:
- Data capability required
- Current gap (what's missing)
- Day 1-5 layer that addresses it
- Leading KPI (measurable within 12 months)
- Lagging KPI (outcome at 24-36 months)

### 4. Sequenced Initiative Roadmap
- Year 1 must-do: 3 initiatives with highest impact / lowest risk
- Year 2-3 build: Capability expansion once Year 1 is stable
- What NOT to do in Year 1 (scope control — single flywheel priority)

### 5. Strategy Risks
- Top 3 assumptions that could invalidate the strategy
- Fastest / cheapest way to validate each assumption

## Reference Files
→ `references/data-strategy-framework.md`
→ `${PLUGIN_DIR}/knowledge-base/analytics-patterns.md`
→ `${PLUGIN_DIR}/knowledge-base/regulatory-compliance.md`
