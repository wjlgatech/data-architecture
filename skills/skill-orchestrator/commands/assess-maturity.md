# Command: /assess-maturity

## Purpose
Score the client on 6 data capability dimensions, locate them on the maturity model (Level 1-5), identify the critical path gap, and recommend where to start. Prevents recommending Level 5 architecture to a Level 2 organisation.

## Input Required
- `client_context` object from `/discover-client`
- Any additional evidence: data quality reports, architecture diagrams, org charts, previous assessments

---

## The 6-Dimension Scoring Rubric

Score each dimension 1-5 using the indicators below. Use the evidence from `client_context.maturity_signals` and pain points.

---

### Dimension 1: Data Infrastructure

| Score | Indicators |
|---|---|
| **1 — Minimal** | On-prem only, siloed databases per system, no integration layer, data movement is manual (Excel, SFTP) |
| **2 — Basic** | Some cloud adoption; simple ETL pipelines; basic data warehouse (SQL Server, Redshift); no Lakehouse |
| **3 — Emerging** | Medallion Lakehouse or data warehouse on cloud; Bronze/Silver zones; batch ingestion automated |
| **4 — Managed** | Full Medallion (Bronze/Silver/Gold); streaming + batch; FHIR or equivalent API; multi-region DR |
| **5 — Optimising** | Self-healing pipelines; event-driven architecture; multi-cloud or multi-region; real-time + batch unified |

### Dimension 2: Data Quality

| Score | Indicators |
|---|---|
| **1 — Unknown** | No DQ metrics; no rules; quality is discovered when something breaks |
| **2 — Ad-hoc** | Spot checks; manual DQ reviews; some data known to be bad; no automated monitoring |
| **3 — Defined** | DQ framework with rules; automated monitoring on key datasets; DQ dashboard exists |
| **4 — Managed** | DQ rules at every pipeline stage; SLA-backed; MDM golden records for key entities; <5% DQ failure rate |
| **5 — Optimising** | AI-assisted DQ (GPT-4 writes rules from guidelines); self-correcting pipelines; 99%+ completeness |

### Dimension 3: Governance

| Score | Indicators |
|---|---|
| **1 — Absent** | No data governance function; no data dictionary; no ownership model; compliance is manual and reactive |
| **2 — Reactive** | Some policies exist; compliance driven by audits; no data catalog; ownership unclear |
| **3 — Defined** | Data governance council exists; data catalog in place (Azure Purview or equivalent); RBAC enforced |
| **4 — Managed** | Full MDM domains; attribute-level consent; automated GDPR/HIPAA workflows; DQ SLAs contractual |
| **5 — Optimising** | Self-governing with guardrails; AI-assisted metadata generation; automated compliance monitoring |

### Dimension 4: Analytics

| Score | Indicators |
|---|---|
| **1 — None** | No consistent reporting; data pulled manually per request; Excel-based reporting |
| **2 — Basic** | Departmental BI tools; inconsistent KPI definitions; no self-service; shadow BI teams |
| **3 — Managed** | Enterprise BI platform (Power BI / Tableau); certified datasets; RLS; KPI governance; some self-serve |
| **4 — Advanced** | Embedded analytics in clinical/operational workflows; real-time dashboards; text-to-SQL for analysts |
| **5 — Optimising** | AI-augmented analytics; natural language Q&A; proactive anomaly detection; self-serve for non-technical users |

### Dimension 5: AI / ML

| Score | Indicators |
|---|---|
| **1 — None** | No ML models; analytics is purely descriptive |
| **2 — Experimental** | Proof-of-concept models; no production deployment; no MLOps; data scientists working in silos |
| **3 — Emerging** | 1-3 models in production; basic MLOps (model versioning, manual monitoring); Feature Store not yet implemented |
| **4 — Managed** | MLOps pipeline (Feature Store → MLflow → deployment → drift monitoring); 5+ production models; HITL for high-risk models |
| **5 — Optimising** | Automated retraining pipelines; fairness monitoring at scale; model marketplace; GenAI augmenting ML workflows |

### Dimension 6: GenAI

| Score | Indicators |
|---|---|
| **1 — None** | No GenAI in use; possibly ChatGPT used informally by staff (shadow risk) |
| **2 — Shadow** | Informal ChatGPT/Copilot use; no governance; PHI leakage risk not managed |
| **3 — Governed Pilot** | Formal GenAI pilot with governance; de-ID pipeline in place; audit log; Azure OpenAI with HIPAA BAA |
| **4 — Managed** | RAG pipeline in production; vector store with governed knowledge index; HITL enforced; hallucination monitoring |
| **5 — Optimising** | Agentic AI (multi-tool orchestration); synthetic data pipeline; GenAI accelerating platform operations |

---

## Maturity Level Calculation

**Overall maturity level** = Mode of the 6 dimension scores (the most common score; ties go to the lower value)

| Overall Level | Meaning | Recommended Starting Point |
|---|---|---|
| **Level 1 (Aware)** | Minimal to no data capability | Start with infrastructure (Day 3) + governance basics (Day 2) |
| **Level 2 (Reactive)** | Basic capability; ad-hoc; high technical debt | Data Quality + MDM (Day 2) → Cloud Platform (Day 3) |
| **Level 3 (Proactive)** | Governed platform; DQ improving; analytics maturing | Analytics + AI/ML (Day 4) |
| **Level 4 (Managed)** | Production AI; real-time; self-serve analytics | GenAI + Data Products + Operating Model (Day 5) |
| **Level 5 (Optimising)** | Self-healing; GenAI integrated; data products | Continuous improvement; expand to new domains |

---

## Output: Maturity Assessment Report

```
═══════════════════════════════════════
CLIENT MATURITY ASSESSMENT — [Client Name]
═══════════════════════════════════════

DIMENSION SCORES:
  Infrastructure:   [1-5] — [1-sentence evidence statement]
  Data Quality:     [1-5] — [1-sentence evidence statement]
  Governance:       [1-5] — [1-sentence evidence statement]
  Analytics:        [1-5] — [1-sentence evidence statement]
  AI / ML:          [1-5] — [1-sentence evidence statement]
  GenAI:            [1-5] — [1-sentence evidence statement]

OVERALL MATURITY LEVEL: [1-5] — [Level Name]

CRITICAL PATH GAP:
  [The single dimension that is blocking all others from advancing]
  Why it's blocking: [explanation]
  The fix: [reference to Day 1-5 skill that addresses it]

PRIORITY GAPS (ranked by impact × feasibility):
  1. [Gap] — [impact] — [Day skill] — [estimated effort]
  2. [Gap] — [impact] — [Day skill] — [estimated effort]
  3. [Gap] — [impact] — [Day skill] — [estimated effort]

WHAT NOT TO DO IN YEAR 1:
  [Specific capabilities that are premature given current maturity]
  [This protects the client from common scope-creep mistakes]

REALISTIC TARGET (12 months):
  Level [X] → Level [X+1] on [dimension(s)]
  [Be conservative. Maturity advances 1 level per 12-18 months with sustained effort.]
```

---

## Maturity Assessment Red Flags

| Signal | Implication |
|---|---|
| Client says Level 4 but has no data catalog | Re-score: governance is likely Level 2 |
| Client has production AI but no DQ monitoring | Models are running on unknown-quality data — risk is high |
| Client has GenAI in prod but no de-ID pipeline | HIPAA/GDPR violation in progress — address immediately |
| All 6 dimensions scored differently (e.g., 1,1,4,2,1,3) | Unbalanced maturity — bottleneck analysis needed before roadmap |
| Client self-assessed at Level 4+ but can't name a data product owner | Actual maturity is likely 2-3 |

---

## Next Command After This
→ Run `/orchestrate-engagement` with client_context + maturity_score

## Reference Files
→ `references/maturity-model-extended.md`
