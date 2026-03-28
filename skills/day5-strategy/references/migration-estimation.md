# Migration Estimation & Staffing — Day 5 Reference
> Scoping & Planning · ADM Estimator · Lean SI / Adaptive SI Guidelines

---

## Scoping & Planning Framework

The 4-step sequence — always in this order:

### 1. Define Future State
Before scoping anything, answer:
- What does "done" look like in Year 1? Year 3? Year 5?
- Which cloud platform and architecture pattern (Medallion Lakehouse, Data Mesh, Hybrid)?
- What are the non-negotiables (HIPAA, FHIR R4 compliance, 99.9% uptime SLA)?
- What existing investments are we keeping vs. replacing?

**Output:** Future State Architecture Blueprint (validated with CIO + CMO)

### 2. Identify Inventory
- Complete inventory of all source systems (the 3I Assessment Investigation phase delivers this)
- Classify each system: migration complexity (Low/Medium/High), data volume, DQ risk, integration dependencies
- Identify which systems are in-scope vs. out-of-scope for this engagement

**Output:** Source System Inventory (input to scope estimation)

### 3. Scope for Estimation
- Apply migration complexity × volume to produce effort estimates
- Define what is included (in-scope) and explicitly excluded (out-of-scope) — this prevents scope creep
- Scope document signed off by CIO before estimation begins
- Agreed change request process for anything outside scope

**Output:** Signed Scope Document

### 4. Migration Plan
- Select migration approach per system: Foundation / Big Bang / Phased / Long Bang / On Demand
- Design wave sequencing (which facilities go first, second, third)
- Define parallel run duration per facility (minimum 3 months clinical; 12 months for financial systems)
- Define success gates: what must be true before each wave proceeds?

**Output:** Phased Migration Plan with wave schedule and success gates

---

## Estimation Process — 3 Phases

### Phase 1: Preparation
**Activities before any numbers are produced:**
1. Complete 3I Assessment (don't estimate without profiling)
2. Review DQ assessment report — DQ issues add 30–50% to effort
3. Classify all source systems by migration type and complexity
4. Identify external dependencies (vendor contracts, data sharing agreements, legal approvals)

**Key rule:** Never estimate from requirements alone. Always profile first.

### Phase 2: Adjust & Fine-Tune
**The ADM (Adaptive Migration) Estimator approach:**
1. Start with benchmark effort per system type (see table below)
2. Apply complexity multipliers based on profiling findings
3. Add DQ remediation buffer (typically 25–40% of base estimate)
4. Add integration complexity (each downstream system adds risk)
5. Review with clinical stakeholders for workflow impact

**Complexity Multipliers:**
| Factor | Low (×1.0) | Medium (×1.5) | High (×2.5) |
|---|---|---|---|
| Source DQ score | >85% | 60–85% | <60% |
| Schema documentation | Full data dictionary | Partial | None |
| Source system stability | No changes planned | Minor upgrades | Major changes |
| Integration dependencies | 0–2 dependencies | 3–5 | 6+ |
| Regulatory complexity | US only | +1 jurisdiction | 3+ jurisdictions |

### Phase 3: Review & Finalization
1. Independent review by senior architect (not the estimator — remove bias)
2. Add 15% contingency reserve (non-negotiable for clinical migrations)
3. Present to CIO with confidence level: High (±10%), Medium (±25%), Low (±40%)
4. Baseline the estimate — all future scope changes require formal change request

---

## Effort Benchmarks — Per System Type (Updated for Healthcare)

| Activity | Base Effort | DQ-Good Multiplier | DQ-Poor Multiplier | Notes |
|---|---|---|---|---|
| FHIR-native EHR integration | 2–4 eng-weeks/hospital | ×1.0 | ×1.8 | Epic SMART on FHIR setup |
| HL7 v2 EHR integration | 4–8 eng-weeks/hospital | ×1.0 | ×2.0 | HL7 v2 dialect variations add risk |
| Legacy flat-file EHR | 6–12 eng-weeks/hospital | ×1.2 | ×2.5 | High variability; DQ remediation common |
| PACS/DICOM integration | 4–6 eng-weeks/hospital | ×1.0 | ×1.5 | Plus storage cost planning |
| SQL Server → Azure SQL MI | 1–2 eng-weeks/database | ×1.0 | ×2.0 | DMA assessment adds 0.5 weeks |
| Oracle → Azure SQL (with SSMA) | 3–6 eng-weeks/database | ×1.0 | ×2.5 | SSMA conversion + manual PL/SQL work |
| Legacy DWH → Synapse (Synapse Pathway) | 4–8 eng-weeks/DWH | ×1.0 | ×2.0 | Complex stored procedures add risk |
| 3I Assessment (per hospital cluster) | 1–2 eng-weeks | ×1.0 | ×1.0 | Non-negotiable; always same effort |
| MDM/MPI linkage (per hospital) | 2–3 eng-weeks | ×1.0 | ×1.5 | Probabilistic matching training |
| DQ profiling (per hospital) | 1–2 eng-weeks | ×1.0 | ×1.0 | Always run before migration |
| Clinical staff training (per hospital) | 2–4 training-weeks | ×1.0 | ×1.0 | Includes champions + floor support |
| BCDR setup + testing | 4–6 eng-weeks (one-time) | ×1.0 | ×1.0 | One-time for platform; tested per wave |

---

## Lean SI / Adaptive SI Guidelines

### Core Principle
A Lean SI team of 6–8 people delivers what a traditional SI team of 25–30 delivers, because AI automation handles 80–90% of standard execution tasks. The human team focuses on the 10–20% that requires judgment, relationships, and clinical context.

### Lean SI Team Composition (NewLife Reference)

| Role | FTE | Primary Accountability |
|---|---|---|
| Principal Data Architect | 1.0 | Architecture decisions, CIO relationship, ADR sign-off |
| Healthcare Data Specialist | 1.0 | EHR integration, FHIR mapping, clinical workflow |
| Azure Cloud Engineer | 1.0 | Infrastructure, security controls, ADF pipelines |
| Data Governance Lead | 0.6 | Purview catalog, HIPAA controls, DQ rules engine |
| ML/AI Engineer | 0.8 | Azure ML, clinical NLP, RAG, MLOps (joins Month 12) |
| Migration Specialist | 1.0 | 3I Assessment, ETL build, audit & reconciliation (Months 3–15) |
| Clinical Change Manager | 0.4 | Training, workflow redesign, super-user program |
| **Total** | **~6.8 FTE** | vs. traditional 25–30 FTE |

### Adaptive SI Delivery Types

**Type 1 — AI-Native (Virtual Delivery)**
- Tasks that the plugin automates end-to-end
- Human reviews output; does not generate it
- Examples: Bronze layer pipeline code, DQ rule generation, assessment reports, data dictionary drafting, standard dashboard templates
- Volume: ~80% of all tasks
- Cost savings: ~60% vs. traditional delivery

**Type 2 — Hybrid (Partial Virtual)**
- AI generates; human architect reviews, refines, and presents
- Requires domain knowledge to validate AI output
- Examples: Architecture decisions, data product design, migration wave sequencing, AI use case prioritization
- Weekly video check-ins with client team
- Volume: ~15% of all tasks

**Type 3 — Traditional (On-Site Required)**
- Cannot be replaced by AI or remote delivery
- Critical for trust, adoption, and organizational change
- Examples: Phase 0 clinical workflow observation, executive steering committee presentations, go-live command center support
- Volume: ~5% of all tasks; 100% of adoption impact
- Do not reduce Type 3 to save cost — it will destroy adoption

### Lean SI Guidelines — Key Rules

1. **If it's Type 1, automate it.** Never assign a human to a task the plugin can do.
2. **The architect owns Type 2.** AI draft, human judgment, client relationship = the value.
3. **Type 3 is non-negotiable.** Physical presence at go-live is not optional in healthcare.
4. **Protect the architect's Type 3 capacity.** By automating Type 1, the architect has bandwidth for the relationship work that actually drives adoption.
5. **Governance is a Type 2/3 task.** Data governance requires organizational relationships and political navigation — AI assists, humans lead.
6. **Change management is 100% Type 3.** Clinical staff adoption is a human problem, not a technology problem.

---

## Staffing Plan Template

### Preparation Phase
1. Identify required roles from Lean SI composition model
2. Assess current team skills gap vs. required skills
3. Decision: hire, train, or partner for each gap

### Resource Plan — Build vs Buy vs Borrow
| Resource Type | When to Use | NewLife Application |
|---|---|---|
| **Hire (FTE)** | Core platform roles with 3+ year need | Principal Architect, Cloud Engineer, Governance Lead |
| **Contract** | Specialized skills needed for 12–18 months | Migration Specialist, ML Engineer |
| **SI Partner** | Capabilities that don't exist internally | SSMA schema conversion, Synapse Pathway migration |
| **Train** | Roles where domain knowledge is more valuable than technical skill | Clinical Change Manager (train existing clinical informaticist) |

### Lean SI Total Cost vs. Traditional SI

| Model | Team Size | Year 1 Cost | Year 2 Cost | Capability |
|---|---|---|---|---|
| **Lean SI (with plugin)** | 6–8 FTE | $7.2M | $5.8M | Full modernization |
| **Traditional SI** | 25–30 FTE | $18–22M | $12–15M | Full modernization |
| **Lean advantage** | — | ~60% cost reduction | ~55% cost reduction | Same outcomes |

*Lean advantage is realized when AI automation is fully operationalized. First 3 months require investment to set up automation.*

---

## Scoping Risks — What Blows Up Estimates

| Risk | Typical Overrun | Prevention |
|---|---|---|
| DQ worse than expected | +30–50% effort | Profile before estimating (3I Assessment is the fix) |
| Scope creep (undocumented systems found post-start) | +20–40% effort | Signed scope document with explicit exclusions |
| EHR vendor restrictions (Epic limits FHIR export) | +4–8 weeks per EHR | Engage Epic professional services in Investigation phase |
| Regulatory approval delays (PIPL, DPDP) | +3–6 months | Identify regulatory requirements in Inspection; start approvals in Phase 0 |
| Parallel run extended beyond plan | +$2–4M | Hard contract limit: 12 months maximum parallel run; CIO enforces |
| Key SME unavailable (only 1 person knows the system) | +4–6 weeks | Document tribal knowledge in Investigation; don't start migration without it |
