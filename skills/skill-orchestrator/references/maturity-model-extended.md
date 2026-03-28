# Data Maturity Model — Extended Reference

## The 5-Level × 6-Dimension Matrix

### Infrastructure Dimension

| Level | Characteristics | Evidence |
|---|---|---|
| 1 | Siloed on-prem DBs; manual data movement; no ETL | "We export to Excel and email it" |
| 2 | Cloud started; basic ETL; simple DW; no lakehouse | SQL Server DW on Azure IaaS; batch ETL |
| 3 | Medallion Lakehouse; automated batch; Bronze/Silver; FHIR/API emerging | Databricks + ADLS; ADF pipelines; API for some systems |
| 4 | Full Medallion + streaming; FHIR R4 API; multi-region DR | Event Hubs streaming; 99.99% FHIR SLA; multi-region hub-spoke |
| 5 | Self-healing pipelines; event-driven; observability platform | DLT auto-healing; OpenTelemetry; cost optimization automated |

### Data Quality Dimension

| Level | Characteristics | Evidence |
|---|---|---|
| 1 | No DQ metrics; errors found when something breaks | "We discovered the patient DOB was wrong when they came for their procedure" |
| 2 | Ad-hoc spot checks; manual corrections; known bad datasets tolerated | Spreadsheet with known data issues; no automated monitoring |
| 3 | DQ framework; automated rules; dashboard; DQ gating between zones | Great Expectations or Databricks DLT expectations; DQ scorecard |
| 4 | DQ at every pipeline stage; MDM golden records; <5% failure rate; SLA-backed | MDM AUROC >0.95; DQ SLA contractual; 99% completeness on clinical entities |
| 5 | AI-assisted DQ (LLM writes rules from guidelines); self-correcting | GPT-4 generating DQ rules from NICE guidelines; auto-quarantine + auto-fix |

### Governance Dimension

| Level | Characteristics | Evidence |
|---|---|---|
| 1 | No governance; no ownership; compliance reactive | "Nobody knows who owns the patient data" |
| 2 | Some policies; audit-driven compliance; no catalog; RBAC partial | Policies exist but not enforced; ad-hoc access grants |
| 3 | Data governance council; data catalog; RBAC enforced; stewards assigned | Azure Purview or Collibra active; DGC meets regularly; data dictionary exists |
| 4 | Full MDM domains; attribute-level consent; GDPR workflows automated; DQ SLAs contractual | Right-to-erasure workflow automated; break-glass access with full audit |
| 5 | Self-governing with guardrails; AI metadata; automated compliance monitoring | Purview auto-classifies PHI; Sentinel alerts on policy violations |

### Analytics Dimension

| Level | Characteristics | Evidence |
|---|---|---|
| 1 | No consistent reporting; data extracted manually per request | "I send a SQL query to the DBA and get a CSV in 3 days" |
| 2 | Departmental BI tools; inconsistent KPIs; shadow BI teams | 14 different definitions of "readmission rate"; 3 competing BI tools |
| 3 | Enterprise BI (Power BI/Tableau); certified datasets; RLS; some self-serve | Power BI Premium deployed; certified datasets with KPI governance |
| 4 | Real-time dashboards; embedded analytics; text-to-SQL for analysts | Streaming dashboards refreshing every 5 min; analysts self-serve without SQL |
| 5 | AI-augmented analytics; NL Q&A; proactive anomaly detection | "Ask me anything about patient outcomes" via GenAI-powered BI |

### AI / ML Dimension

| Level | Characteristics | Evidence |
|---|---|---|
| 1 | No ML; analytics is purely descriptive | No ML team; no production models |
| 2 | PoC models; no production; no MLOps; data scientists in silos | Jupyter notebooks that work locally but never deployed |
| 3 | 1-3 models in production; basic MLOps; manual monitoring | Sepsis model in pilot; MLflow tracking; weekly manual AUROC check |
| 4 | MLOps pipeline; Feature Store; drift monitoring; HITL; 5+ production models | Azure ML with automated drift alerts; Feature Store active; HITL enforced |
| 5 | Auto-retraining; fairness at scale; model marketplace; GenAI-augmented | Automated retraining on drift; bias monitoring across demographics |

### GenAI Dimension

| Level | Characteristics | Evidence |
|---|---|---|
| 1 | No GenAI; possibly informal ChatGPT use (shadow risk) | "Some staff use ChatGPT but we haven't addressed it" |
| 2 | Shadow GenAI without governance; PHI leakage risk | Staff using public LLMs without de-ID; no policy; no audit |
| 3 | Formal pilot; de-ID pipeline; Azure OpenAI with HIPAA BAA; audit log | RAG prototype; Presidio de-ID deployed; GPT-4o on de-ID text |
| 4 | RAG in production; vector store; HITL enforced; hallucination monitoring | Clinical Q&A live; knowledge index active; weekly hallucination spot-check |
| 5 | Agentic AI; synthetic data; GenAI accelerates platform ops | Multi-tool agents; Synthea synthetic data; Copilot writes ADF pipelines |

---

## Industry Maturity Benchmarks

| Industry | Typical Baseline | Top Quartile | Note |
|---|---|---|---|
| US Health System (hospital) | Level 2 | Level 3-4 | Epic/Cerner on FHIR = infrastructure headstart |
| EU Health System | Level 2 | Level 3 | GDPR compliance creates governance discipline |
| Pharma / Biotech | Level 3 | Level 4-5 | GxP compliance = mature governance culture |
| Global Insurance | Level 2-3 | Level 4 | Actuarial data culture; analytics mature; AI emerging |
| Retail Banking | Level 3 | Level 4 | RegTech compliance drives data maturity |
| Manufacturing (discrete) | Level 1-2 | Level 3 | OT/IT convergence is the current challenge |
| Retail / CPG | Level 2-3 | Level 4 | Customer data is the asset; analytics-first culture |

---

## Maturity Advancement Rates

**Reality check for roadmap promises:**

| Level Jump | Realistic Timeline | What Enables It |
|---|---|---|
| Level 1 → 2 | 6-12 months | First cloud migration; basic ETL; initial DQ audit |
| Level 2 → 3 | 12-18 months | Lakehouse build; MDM implementation; governance council |
| Level 3 → 4 | 18-24 months | First production AI; MLOps; real-time streaming; self-serve analytics |
| Level 4 → 5 | 24-36 months | GenAI integration; data marketplace; self-healing platform |

**Warning:** Organisations that claim to jump 2 levels in 12 months are usually counting demo environments, not production systems.

---

## Bottleneck Analysis

When dimensions are imbalanced (e.g., Infrastructure = 4, Governance = 1):

**Infrastructure ahead of Governance:**
- Risk: Platform without guardrails; PHI scattered; no ownership; compliance gap widens
- Fix: Invest in governance before expanding infrastructure further

**Analytics ahead of Data Quality:**
- Risk: Confident wrong numbers; multiple conflicting KPI definitions; leadership loses trust in data
- Fix: Certify one KPI suite before adding new dashboards; DQ gating

**AI/ML ahead of Infrastructure:**
- Risk: Models running on untrusted data; no auditability; can't reproduce results
- Fix: Build MLOps pipeline before deploying next model

**GenAI ahead of Everything:**
- Risk: PHI in public LLMs (HIPAA violation in progress); hallucinations from ungrounded LLMs
- Fix: STOP. De-ID pipeline first. Azure OpenAI with HIPAA BAA. Audit log. Then RAG.
