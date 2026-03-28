# Command: /operating-model-design

## Purpose
Design the organisational operating model that sustains a data platform over 5+ years. Outputs CDO office structure, platform vs domain team model, ADR process, governance cadence, and decision rights framework.

## Inputs Required
- **Organisation size:** Total employees, data team headcount (current vs target)
- **Data maturity:** Current level (1-5) — determines how prescriptive the model needs to be
- **Decentralisation appetite:** Does the org want federated domain ownership or central control?
- **Regulatory obligations:** Compliance requirements shape governance cadence (HIPAA audit = annual pen test, etc.)
- **Budget envelope:** Determines Platform Team FTE ceiling
- **Pain points in current model:** What's breaking? (no accountability, too slow, shadow data teams, duplicate work?)

## Output Structure

### 1. Team Structure Design

**Platform Team (Central):**
- Size recommendation based on scale and maturity
- Sub-teams: Platform Engineering, Data Engineering, MLOps/AI, Data Governance, Architecture
- FTE breakdown per sub-team
- Skills profile per sub-team

**Domain Teams (Federated):**
- Which domains own which data products
- Domain team composition (data product owner + engineer + steward)
- Accountability model: domain teams own quality; platform team owns infrastructure
- Escalation path when domain teams disagree

**CDO Office:**
- CDO role (Strategic / Governance / Operational)
- Reporting line (CEO, CIO, or Board)
- Direct reports
- When CDO is needed vs when a VP of Data is sufficient

### 2. Decision Rights Framework (RACI)

For each key decision category, define who is Responsible / Accountable / Consulted / Informed:
- Platform technology stack changes
- New data product launches
- AI model deployment to production
- PHI sharing agreements (pharma research)
- Data quality SLA breaches
- Architecture decisions (captured in ADRs)
- Budget allocation for new data capabilities

### 3. Architecture Decision Records (ADR) Process

- **Trigger:** Any decision that affects platform design, data product schema, or compliance posture
- **Author:** Architect or senior engineer who owns the decision
- **Review:** Architecture Review Board (quarterly for standard ADRs; async for urgent)
- **Template:** Title | Status | Context | Decision | Alternatives Considered | Consequences | Review Date
- **Storage:** GitHub ADR registry (searchable, versioned) + Purview knowledge base
- **Lifecycle:** Proposed → Under Review → Accepted | Deprecated | Superseded

### 4. Governance Cadence

| Cadence | Activity | Owner | Output |
|---|---|---|---|
| Daily | Pipeline health, DQ alert triage, model drift dashboard | Data Engineering on-call | Incident log |
| Weekly | Sprint review, SLA report, incident review | Platform Lead | Sprint report |
| Monthly | DQ scorecard, model performance, product usage analytics, cost review | Data Governance | Monthly report to CDO |
| Quarterly | Architecture Review Board, Clinical AI Committee, roadmap update, CDO board report | CDO + Architects | ADR register update, board deck |
| Annually | HIPAA audit, pen test, DR test, strategy refresh, standards review | CDO + CISO + Legal | Audit report, updated strategy |

### 5. Maturity Evolution Path

**Year 1 (Level 2 → 3):** Establish Platform Team, first governance cadences, first ADRs, DQ framework live. Central control is appropriate — trust not yet established with domain teams.

**Year 2-3 (Level 3 → 4):** Domain teams take ownership of first data products. Governance cadences running. Platform team shifts from building to enabling.

**Year 4+ (Level 4 → 5):** Self-service fully operational. Domain teams autonomous within guardrails. Platform team focused on next-generation capabilities (GenAI, advanced imaging AI). CDO role shifts from operational to strategic.

### 6. Anti-Patterns to Prevent

- **"The data team owns everything"** → Creates bottleneck; domain knowledge lost; quality suffers
- **"Full autonomy for domain teams"** → Governance breaks down; duplicate work; compliance gaps
- **"Committees decide everything"** → Decision velocity drops to zero; architects leave
- **"ADRs are bureaucracy"** → Same decisions re-debated every 6 months; tribal knowledge lost when engineers leave
- **"No on-call for data pipelines"** → Clinical dashboards go dark at 2am; trust destroyed with clinical staff

## Reference Files
→ `references/operating-model-framework.md`
→ `${PLUGIN_DIR}/knowledge-base/regulatory-compliance.md`
