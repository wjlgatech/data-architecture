# Operating Model Framework — Day 5 Reference

## Platform Team vs Domain Team Model

### The Core Distinction

| Dimension | Platform Team | Domain Team |
|---|---|---|
| **Owns** | Infrastructure, standards, tooling, governance | Data products for their domain |
| **Accountability** | Platform uptime, DQ framework, compliance controls | Data product quality, consumer SLA |
| **Hires for** | Cloud engineers, DataOps, MLOps, governance | Domain data engineers, data stewards, product owners |
| **Success metric** | Platform stability, cost efficiency, time-to-onboard new team | Data product consumer satisfaction, SLA attainment |
| **Reports to** | CDO (via Platform Lead) | Domain CDO or VP (with dotted line to CDO for governance) |

### Platform Team Composition by Scale

| Organisation Scale | Platform Team Size | Structure |
|---|---|---|
| Small (<10 hospitals, <2M patients) | 8-12 FTE | Generalist: 4 data engineers, 2 platform, 2 governance, 1 ML, 1 architect |
| Medium (10-100 hospitals) | 15-20 FTE | Specialised sub-teams: Platform Eng, Data Eng, MLOps, Governance, Architecture |
| Large (100-300 hospitals, NewLife scale) | 25-35 FTE | Full sub-teams with dedicated leads; SI partner augmentation in Year 1 |
| Enterprise (300+ hospitals, global) | 40-60 FTE | Platform team per region with central architecture guild |

### Domain Team Composition (per domain)

```
Data Product Owner (1 FTE)
  - Business-aligned; accountable for product value and consumer satisfaction
  - Often a hybrid: clinical informatics or operational analyst with data savvy

Domain Data Engineer (1-2 FTE)
  - Builds and maintains data product pipelines
  - Works within Platform Team standards; uses Platform Team tooling

Data Steward (0.5-1 FTE)
  - Governs data definitions, handles access requests, monitors quality
  - Can be part-time for smaller domains

Clinical/Operational SME (advisory)
  - Clinician or operational expert who validates data definitions and use cases
  - Not a permanent FTE; engaged per initiative
```

---

## CDO Role Design

### When You Need a CDO vs VP of Data

| Indicator | CDO (C-Suite) | VP of Data (Senior Director) |
|---|---|---|
| Data strategy drives competitive advantage | ✅ Yes → CDO | Not yet → VP |
| Regulatory exposure requires board-level ownership | ✅ HIPAA/GDPR at scale → CDO | Small org → VP |
| Data team > 15 FTE | ✅ → CDO | < 15 FTE → VP |
| Clinical AI in production (FDA SaMD) | ✅ → CDO | Pilot only → VP |
| Data licensing revenue > $1M/year | ✅ → CDO | Pre-revenue → VP |

### CDO Reporting Line Options

- **Reports to CEO:** Strongest signal that data is strategic. Best for data-led transformation.
- **Reports to CIO:** Common; risk that data is seen as IT function. Appropriate if platform is the priority.
- **Reports to CMO:** Best for purely clinical AI organisations. Risk: operational and financial data deprioritised.
- **Reports to Board:** Unusual but appropriate for regulated entities where data risk = existential risk.

**Recommendation for NewLife:** CDO reports to CEO. Data is not an IT function — it is the primary source of clinical and commercial competitive advantage.

---

## Architecture Decision Records (ADRs)

### ADR Template

```markdown
# ADR-[number]: [Short decision title]

**Status:** Proposed | Under Review | Accepted | Deprecated | Superseded by ADR-[X]

**Date:** YYYY-MM-DD
**Author:** [Name, Role]
**Reviewers:** [Architecture Review Board members]

## Context
[What situation or problem requires a decision? What constraints apply?]

## Decision
[What was decided? Be specific — name the technology, pattern, or policy chosen.]

## Alternatives Considered

| Alternative | Why Rejected |
|---|---|
| [Option A] | [Reason] |
| [Option B] | [Reason] |

## Consequences
- **Positive:** [What this enables]
- **Negative:** [Trade-offs accepted]
- **Risks:** [What could go wrong; mitigations]

## Review Date
[When should this decision be revisited? Trigger conditions?]
```

### ADR Register Management

- Stored in: GitHub `/adrs/` directory + Azure Purview knowledge base
- Numbering: Sequential (ADR-001, ADR-002, ...)
- Search: Tagged by domain (infrastructure, modeling, governance, security, AI)
- Review: Architecture Review Board reviews open ADRs quarterly
- New engineer onboarding: required reading — top 20 ADRs before touching the platform

### What Requires an ADR (Mandatory)

- Choice of cloud provider or major Azure service (e.g., Databricks vs Synapse)
- Data modeling pattern decision (Data Vault vs Star Schema vs hybrid)
- PHI handling approach for a new use case
- AI/ML model deployment to production (new model type)
- Data sharing agreement with external party (pharma, government)
- Security control changes (encryption key management, network topology)
- Any decision that, if wrong, would cost >$1M or >3 months to reverse

---

## Governance Cadence Detail

### Daily (Data Engineering On-Call)
- Pipeline health check: all Bronze/Silver/Gold DLT jobs green?
- DQ alert triage: any DQ rule failures in the last 24 hours?
- Model drift dashboard: any AUROC drop >5% from baseline?
- Incident log: any events requiring escalation?
- **Output:** Shift handover note to next on-call

### Weekly (Platform Lead)
- Sprint review: what was delivered? What's blocked?
- SLA report: uptime and freshness SLA attainment per data product
- Incident review: root cause of any incidents in the week
- Backlog grooming: priorities for next sprint
- **Output:** Sprint report to CDO (3-bullet summary)

### Monthly (Data Governance Team)
- DQ scorecard by domain: overall score + trend + top issues
- Model performance report: AUROC, precision, recall per production model
- Data product usage analytics: consumer counts, access request volume, feedback scores
- Cost review: Azure spend vs budget; forecast vs actual
- Access review: any stale access grants (users who no longer need access)
- **Output:** Monthly governance report to CDO

### Quarterly (CDO + Architects)
- Architecture Review Board: review proposed ADRs; approve or reject
- Clinical AI Committee: model governance; review any model with dismiss rate >40% or AUROC degradation
- Roadmap update: what's in / out for next quarter based on capacity and priorities
- CDO board report: platform value delivered, risks, strategic direction
- **Output:** Updated ADR register; board deck; roadmap update

### Annually (CDO + CISO + Legal)
- HIPAA audit: annual compliance assessment
- Penetration test: external security firm red-team exercise
- Disaster recovery test: simulate region failure; validate RTO/RPO
- Data strategy refresh: are the 6 pillars still the right priorities?
- Standards review: ICD-10 → ICD-11 transition planning; FHIR R5 readiness
- **Output:** Audit report; updated strategy document; DR test results

---

## Decision Rights Matrix (RACI)

| Decision | CDO | Platform Lead | Domain Lead | Data Steward | Architect | Clinical Lead |
|---|---|---|---|---|---|---|
| New platform technology adoption | A | R | C | I | C | I |
| New data product launch | A | C | R | C | I | C |
| AI model deployment to production | A | C | C | I | C | R |
| PHI sharing agreement (pharma) | A | I | C | C | C | C |
| DQ SLA breach response | I | A | R | R | I | I |
| New ADR acceptance | I | C | I | I | R | I |
| Budget allocation for new capability | A | C | C | I | C | I |
| Legacy system sunset approval | A | C | R | I | I | R |

*A = Accountable, R = Responsible, C = Consulted, I = Informed*
