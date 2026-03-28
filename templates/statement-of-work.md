# Statement of Work (SoW) Template
*Data Architecture Engagement*

---

**Document:** Statement of Work
**Client:** [Client Organisation Name]
**Engagement:** [Engagement Name / Project Code]
**Version:** 1.0
**Date:** [Date]
**Prepared by:** [Consultant Name / Firm]

---

## 1. Executive Summary

[2-3 sentences: what problem this engagement solves, what it delivers, and the expected business outcome.]

**Engagement Type:** [Architecture Assessment | Platform Build | AI Accelerator | GenAI Integration | Compliance Remediation | Migration Wave | Data Product Launch | Operating Model]

**Engagement Duration:** [X weeks / months]
**Start Date:** [Date]
**Completion Date:** [Date]

---

## 2. Background and Business Context

### 2.1 Organisation Overview
[Client org: size, industry, geography, key data challenges that led to this engagement]

### 2.2 Problem Statement
[The specific, quantified problem being solved — reference burning platform from client intake]

### 2.3 Current State Assessment
[Summary of maturity assessment: overall level, dimension scores, critical path gap]

| Dimension | Current Score | Target (End of Engagement) |
|---|---|---|
| Infrastructure | [1-5] | [1-5] |
| Data Quality | [1-5] | [1-5] |
| Governance | [1-5] | [1-5] |
| Analytics | [1-5] | [1-5] |
| AI / ML | [1-5] | [1-5] |
| GenAI | [1-5] | [1-5] |

---

## 3. Scope of Work

### 3.1 In Scope

**Phase [X]: [Phase Name] ([date range])**
- [ ] Deliverable 1: [specific, measurable artifact]
- [ ] Deliverable 2: [specific, measurable artifact]
- [ ] Deliverable 3: [specific, measurable artifact]

**Phase [Y]: [Phase Name] ([date range])**
- [ ] Deliverable 1: ...

### 3.2 Out of Scope (Explicitly)
The following items are explicitly excluded from this engagement:
- [Item 1 and why it's excluded]
- [Item 2 and why it's excluded]
*(Out-of-scope items may be addressed in a future engagement or Change Request.)*

### 3.3 Client Responsibilities
The following must be provided by [Client] for the engagement to proceed on schedule:
- [ ] Named project sponsor with budget authority
- [ ] Access to source systems (read credentials for [list EHRs/databases])
- [ ] [X] FTE internal data engineers assigned to the project (minimum [X] hours/week)
- [ ] Architecture review approvals within [X] business days
- [ ] HIPAA BAA and vendor agreements signed by [date]
- [ ] Regulatory approval for data in [jurisdiction] by [date]

---

## 4. Deliverables

| # | Deliverable | Description | Format | Due Date | Acceptance Criteria |
|---|---|---|---|---|---|
| D1 | [Name] | [Description] | [Format] | [Date] | [What makes it "done"] |
| D2 | ... | ... | ... | ... | ... |

---

## 5. Team Composition

| Role | FTE / Allocation | Name (if known) | Responsibilities |
|---|---|---|---|
| Principal Architect | [1.0 FTE] | [Name] | Architecture decisions, ADRs, stakeholder alignment |
| Senior Data Engineer | [2.0 FTE] | [Names] | Pipelines, zone management, integrations |
| Platform Engineer | [1.0 FTE] | [Name] | Azure infrastructure, IaC, DevSecOps |
| MLOps Engineer | [1.0 FTE] | [Name] | Feature Store, MLflow, model deployment |
| Data Governance Analyst | [0.5 FTE] | [Name] | Purview, DQ rules, access control |
| Delivery Manager | [0.5 FTE] | [Name] | Project delivery, risk management |
| **Client: Project Sponsor** | [Named exec] | [Name] | Budget authority, escalation |
| **Client: Data Engineering** | [X FTE] | [Names] | Domain knowledge, source system access |

---

## 6. Timeline and Milestones

| Milestone | Description | Date | Owner |
|---|---|---|---|
| M0 | Engagement kick-off | [Date] | Delivery Manager |
| M1 | Platform foundation complete (pen test passed) | [Date] | Platform Engineer |
| M2 | First data flowing to Bronze | [Date] | Data Engineer |
| M3 | MDM golden records producing | [Date] | Data Engineer |
| M4 | First data product in production | [Date] | Architect |
| M5 | Phase 1 close / Phase 2 decision | [Date] | Delivery Manager |

---

## 7. Assumptions

The following assumptions underlie scope, timeline, and cost estimates:
1. [Client EHR: e.g., Epic version ≥ X supports FHIR R4 — if not, HL7 v2 adapter adds X weeks]
2. [Client IT will provision Azure subscription with appropriate permissions within X days of contract signing]
3. [Data volume is [X] TB — if significantly higher, storage and compute estimates adjust proportionally]
4. [No major schema changes to source EHR systems during migration wave]
5. [Regulatory approval for [jurisdiction] obtained before Phase 2 start]

---

## 8. Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| [Risk 1] | [H/M/L] | [H/M/L] | [Mitigation] |
| [Risk 2] | ... | ... | ... |

---

## 9. Commercial Terms

**Fee Structure:**
- Phase [X]: $[X] ([fixed price | time & materials | milestone-based])
- Phase [Y]: $[X] ([structure])

**Payment Schedule:**
- [X]% at contract signing
- [X]% at [Milestone M2]
- [X]% at project completion and client sign-off

**Expenses:** [Included in fee | Billed at cost with receipts | Not applicable]

**Change Request Process:** Any scope change requires a written Change Request (CR) approved by the Project Sponsor. CRs will include impact on timeline and cost.

---

## 10. Acceptance and Sign-Off

| Role | Name | Signature | Date |
|---|---|---|---|
| Client Project Sponsor | | | |
| Client Legal / Procurement | | | |
| Consultant Principal | | | |
| Consultant Delivery Manager | | | |

---

*Template version 1.0 — Data Architecture School Plugin*
*Reference: skill-orchestrator/templates/statement-of-work.md*
