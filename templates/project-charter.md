# Project Charter Template
*Data Architecture Engagement*

---

**Document:** Project Charter
**Client:** [Client Organisation Name]
**Project Name:** [Project Name / Code]
**Version:** 1.0
**Date:** [Date]
**Prepared by:** [Consultant Name / Firm]
**Status:** Draft | Under Review | Approved

---

> **What this is:** The Project Charter is the founding document for a data architecture engagement. It is shorter and higher-level than the Statement of Work — its purpose is to align all stakeholders on the "why" and "what" before detailed planning begins. The SoW operationalises the Charter.

---

## 1. Project Purpose and Justification

### Why We Are Doing This

[2-4 sentences: the business problem, the strategic opportunity, and why now. This is the elevator pitch that every team member should be able to recite from memory.]

**Burning Platform:**
[The single most urgent reason this project cannot wait. Be specific — quantify if possible.]
*Example: "Our current platform processes claims 72 hours after submission, costing $2.1M annually in denied claims that could be caught in real-time."*

**Strategic Alignment:**
This project supports [Organisation]'s [Strategic Plan / OKR / Digital Transformation Initiative] by:
- [Strategic objective 1]
- [Strategic objective 2]

---

## 2. Project Objectives

*SMART objectives — Specific, Measurable, Achievable, Relevant, Time-bound.*

| # | Objective | Metric | Target | By When |
|---|---|---|---|---|
| O1 | [Objective] | [How measured] | [Target value] | [Date] |
| O2 | [Objective] | [How measured] | [Target value] | [Date] |
| O3 | [Objective] | [How measured] | [Target value] | [Date] |

**Primary success metric:** [The single most important outcome — what "done and successful" looks like]

---

## 3. Project Scope (High Level)

### In Scope

**Phase [X]: [Phase Name]**
[2-4 bullets on what will be built/delivered in this phase]
- [Deliverable/capability 1]
- [Deliverable/capability 2]
- [Deliverable/capability 3]

**Phase [Y]: [Phase Name]** *(if applicable)*
- [Deliverable/capability 1]
- [Deliverable/capability 2]

### Out of Scope (Explicitly)

The following are explicitly excluded. These may be addressed in a future phase or Change Request:
- [Item 1]: [Why excluded / when it might be addressed]
- [Item 2]: [Why excluded]
- [Item 3]: [Why excluded]

### Scope Decision Rule

When a new request arises during the engagement, ask:
1. Is it necessary to achieve the primary success metric? → **In scope**
2. Is it important but can be deferred without blocking the primary objective? → **Backlog**
3. Is it interesting but not essential? → **Declined (this engagement)**

---

## 4. Deliverables Summary

| # | Deliverable | Phase | Format | Due Date |
|---|---|---|---|---|
| D1 | [Deliverable name] | [Phase] | [Format — doc/API/dashboard/etc.] | [Date] |
| D2 | [Deliverable name] | [Phase] | [Format] | [Date] |
| D3 | [Deliverable name] | [Phase] | [Format] | [Date] |
| D4 | [Deliverable name] | [Phase] | [Format] | [Date] |

---

## 5. Stakeholders and Governance

### Key Stakeholders

| Name | Title | Organisation | Role on Project | Engagement Level |
|---|---|---|---|---|
| [Name] | [Title] | [Client] | Executive Sponsor | Decision-maker |
| [Name] | [Title] | [Client] | Project Owner | Weekly check-in |
| [Name] | [Title] | [Client] | Technical Lead | Daily collaboration |
| [Name] | [Title] | [Consultant] | Principal Architect | Leads delivery |
| [Name] | [Title] | [Consultant] | Delivery Manager | Manages engagement |

### Governance Structure

**Decision authority:**
- Strategic decisions (scope, budget, timeline): [Executive Sponsor Name]
- Technical architecture decisions: [Principal Architect Name] + Client Technical Lead
- Operational decisions (resourcing, scheduling): Delivery Manager

**Escalation path:**
Delivery Manager → Client Project Owner → Executive Sponsor → [Board/Steering Committee if applicable]

**Meeting cadence:**
- Daily stand-up (delivery team): [Time/days]
- Weekly project review (leads + PM): [Time/day]
- Monthly steering committee: [Time/day]
- Quarterly executive update: [Time/day]

---

## 6. High-Level Timeline

| Phase | Start | End | Key Milestone | Go/No-Go Gate |
|---|---|---|---|---|
| Phase 0: Foundation | [Date] | [Date] | Platform security certified | Pen test + HIPAA audit pass |
| Phase 1: [Name] | [Date] | [Date] | [Milestone] | [Gate criterion] |
| Phase 2: [Name] | [Date] | [Date] | [Milestone] | [Gate criterion] |
| Phase 3: [Name] | [Date] | [Date] | [Milestone] | [Gate criterion] |

**Total engagement duration:** [X] months

---

## 7. Budget and Resources

### Budget Summary

| Phase | Budget | Fee Structure | Notes |
|---|---|---|---|
| Phase 0 | $[X] | Fixed price | Foundation build |
| Phase 1 | $[X] | [Fixed / T&M / Milestone] | [Notes] |
| Phase 2 | $[X] | [Structure] | [Notes] |
| **Total Approved** | **$[X]** | | |

**Contingency reserve:** [X]% of total (requires Sponsor approval to access)

### Internal Resource Commitment (Client)

| Resource | FTE Commitment | Start Date | Notes |
|---|---|---|---|
| Executive Sponsor | 0.1 FTE | [Date] | Monthly steering + escalation |
| Project Owner | 0.5 FTE | [Date] | Weekly engagement |
| Technical Lead | 1.0 FTE | [Date] | Full-time project assignment |
| Domain Data Engineer (×[X]) | [X.X] FTE | [Date] | Source system knowledge |
| IT Infrastructure | 0.25 FTE | [Date] | Azure provisioning + access |

*Client resource shortfalls will impact timeline proportionally. Shortfalls >25% trigger a formal timeline re-baseline.*

---

## 8. Dependencies and Constraints

### External Dependencies

| Dependency | Owner | Required By | Risk if Not Met |
|---|---|---|---|
| Azure subscription provisioned with appropriate IAM | Client IT | [Date] | Phase 0 cannot start |
| [EHR vendor] FHIR API access negotiated | Client + Vendor | [Date] | Phase 1 delayed |
| HIPAA BAA signed with [Consultant Firm] | Client Legal | [Date] | PHI handling blocked |
| [Regulatory approval — e.g., PIPL for China sites] | Client Legal | [Date] | Phase 2 sites excluded |

### Constraints

- **Budget:** Fixed at $[X]M. Changes require Executive Sponsor approval and formal CR.
- **Timeline:** [Any hard deadline — regulatory, board commitment, seasonal constraint]
- **Technology:** [Any mandated technology choices — e.g., "Azure only per IT policy"]
- **Geography:** [Any jurisdictional constraints — data residency requirements]
- **Clinical continuity:** No system cutover during [high-risk periods — e.g., flu season, quarter-end]

### Assumptions

1. [Assumption 1 — state explicitly what you're assuming to be true]
2. [Assumption 2]
3. [Assumption 3]
*If any assumption proves false, a Change Request will be raised.*

---

## 9. Risks (Summary)

*Full risk register maintained in [location]. These are the top 3 risks for sponsor awareness.*

| Risk | Likelihood | Impact | Owner | Mitigation |
|---|---|---|---|---|
| [Risk 1] | [H/M/L] | [H/M/L] | [Owner] | [Mitigation] |
| [Risk 2] | [H/M/L] | [H/M/L] | [Owner] | [Mitigation] |
| [Risk 3] | [H/M/L] | [H/M/L] | [Owner] | [Mitigation] |

---

## 10. Change Control

**Anything that changes scope, timeline, or budget >5% requires a formal Change Request (CR).**

CR process:
1. Requestor identifies change and submits CR form (see Appendix)
2. Delivery Manager assesses impact on scope/timeline/budget (within 5 business days)
3. CR reviewed by Project Owner and Architect
4. Executive Sponsor approves or rejects
5. If approved: SoW amendment issued; baseline re-set

**What does NOT require a CR:**
- Minor task re-sequencing within a phase (no impact on milestone dates)
- Clarifications on deliverable format (no additional effort)
- Sub-deliverable adjustments approved by the technical lead within existing scope

---

## 11. Communication Plan

| Audience | What They Receive | Frequency | Format | Owner |
|---|---|---|---|---|
| Executive Sponsor | Status summary + risks + decisions needed | Monthly | 1-page + deck | Delivery Manager |
| Steering Committee | Full status + financials + roadmap | Quarterly | Board deck | Principal Architect |
| Project Owner | Sprint report + backlog + blockers | Weekly | Async write-up | Delivery Manager |
| Technical team | Stand-up + sprint planning | Daily/weekly | Slack/Teams + Jira | Tech Lead |
| Broader organisation | Progress milestones (wins) | As needed | Internal comms | Client PM |

---

## 12. Charter Approval

By signing below, stakeholders confirm they have read and understood this charter and are committed to the project as described.

| Role | Name | Signature | Date |
|---|---|---|---|
| Executive Sponsor | | | |
| Project Owner | | | |
| Principal Architect (Consultant) | | | |
| Delivery Manager (Consultant) | | | |

---

*Template version 1.0 — Data Architecture School Plugin*
*Reference: skill-orchestrator/templates/project-charter.md*
