# Effort Benchmarks — Orchestrator Reference

## Calibration Notes
All estimates are P50 (median) for a competent team with the right tools. Add 30% for P80 (likely realistic commitment to client). Add 60% for P90 (worst case for contracts).

**Key variables that move estimates significantly:**
- Data quality of source systems (poor DQ = 2-3x integration effort)
- Client IT team availability (no client IT = 1.5x effort; dedicated client IT = 0.8x)
- EHR vendor cooperation (resistant vendor = 2x FHIR integration effort)
- Regulatory complexity (PIPL + DPDP = +30% governance effort)
- Cloud experience of team (first Azure engagement = 1.5x infra effort)

---

## Phase Benchmarks

### Phase 0: Platform Foundation

| Activity | Small Org | Mid Org | Large Org | Notes |
|---|---|---|---|---|
| Azure landing zone (policy, networking) | 3 wks | 5 wks | 8 wks | Hub-spoke adds 2-3 wks |
| ADLS Gen2 + Delta Lake + ACL | 1 wk | 2 wks | 3 wks | |
| Databricks + AEP + cluster policy | 1 wk | 2 wks | 3 wks | |
| GitHub Actions CI/CD + Terraform IaC | 2 wks | 3 wks | 4 wks | |
| Azure Purview initial setup | 1 wk | 2 wks | 3 wks | |
| Security controls + CMK encryption | 2 wks | 3 wks | 4 wks | |
| Pen test + HIPAA audit | 4 wks | 6 wks | 8 wks | External vendor |
| DR test (RTO/RPO validation) | 1 wk | 2 wks | 3 wks | |
| **TOTAL** | **~3 mo** | **~5 mo** | **~7 mo** | |

### Integration Benchmarks (per site)

| EHR Type | Happy Path | Realistic (P80) | Worst Case |
|---|---|---|---|
| Epic (FHIR R4, SMART on FHIR) | 2 wks | 3-4 wks | 6 wks (SMART scope issues) |
| Cerner (FHIR R4 mode) | 3 wks | 4-6 wks | 8 wks |
| Cerner Millennium (HL7 v2) | 4 wks | 6-8 wks | 12 wks |
| Meditech (proprietary + HL7 v2) | 5 wks | 8-10 wks | 14 wks |
| PACS / DICOM | 3 wks | 5-6 wks | 8 wks |
| On-prem SQL (billing, labs) | 2 wks | 3-4 wks | 6 wks |
| Mainframe flat files | 6 wks | 10-12 wks | 18 wks |

### Capability Workstream Benchmarks

| Capability | Team Required | P50 | P80 |
|---|---|---|---|
| MDM (per 50M entities) | 2 DEs + 1 Governance | 6 wks | 10 wks |
| DQ framework (7 dims, automated) | 1 DE + 1 Governance | 4 wks | 6 wks |
| FHIR R4 API (first 15 endpoints) | 2 DEs + 1 Architect | 6 wks | 10 wks |
| Power BI enterprise (RLS, certified datasets) | 1 BI Dev + 1 DE | 4 wks | 6 wks |
| Sepsis EWS model v1 (XGBoost) | 1 DS + 1 MLOps | 6 wks | 10 wks |
| MLOps pipeline full (Feature Store → endpoint) | 2 MLOps | 8 wks | 12 wks |
| Clinical NLP pipeline (de-ID → NER → FHIR) | 1 NLP + 1 DE | 8 wks | 12 wks |
| Medical Imaging AI (one modality) | 1 DS + 1 MLOps | 10 wks | 16 wks |
| Real-time streaming (Event Hubs → Databricks → alert) | 2 DEs | 4 wks | 6 wks |
| RAG pipeline (vector store + Azure OpenAI) | 1 GenAI Eng + 1 DE | 6 wks | 10 wks |
| Data product (first end-to-end) | 1 PO + 1 DE | 4 wks | 6 wks |
| Operating model (CDO + ADR registry) | 1 Architect + CDO | 2 wks | 4 wks |

---

## Cost Rate Cards

### By Role (USD, 2026 market rates)

| Role | Hourly | Daily | Monthly (FTE) |
|---|---|---|---|
| Principal Data Architect | $250-300 | $2,000-2,400 | $40-50K |
| Senior Data Architect | $200-250 | $1,600-2,000 | $32-42K |
| Senior Data Engineer | $150-175 | $1,200-1,400 | $24-30K |
| MLOps / AI Engineer | $175-200 | $1,400-1,600 | $28-34K |
| NLP / GenAI Engineer | $175-225 | $1,400-1,800 | $30-38K |
| Platform Engineer (Azure) | $150-175 | $1,200-1,400 | $24-30K |
| Data Scientist (Clinical) | $150-200 | $1,200-1,600 | $26-34K |
| Data Governance Analyst | $100-125 | $800-1,000 | $18-22K |
| BI Developer (Power BI) | $100-125 | $800-1,000 | $18-22K |
| Delivery Manager / SI Lead | $175-225 | $1,400-1,800 | $30-38K |

### By Geography Multipliers
- US (major markets: NYC, Boston, Seattle, SF): 1.0x
- US (mid-market: Atlanta, Denver, Chicago): 0.85x
- UK: 0.90x
- Western Europe: 0.80x
- India (offshore): 0.35-0.45x
- Hybrid model (40% offshore): 0.65-0.75x blended

### Azure Infrastructure Cost Benchmarks

| Component | Small (<10 sites) | Mid (10-100) | Large (100-300) |
|---|---|---|---|
| ADLS Gen2 storage (hot + cool) | $3-8K/mo | $15-40K/mo | $40-120K/mo |
| Databricks (DBU consumption) | $5-15K/mo | $30-80K/mo | $80-200K/mo |
| Azure OpenAI (GPT-4o at scale) | $2-5K/mo | $10-25K/mo | $25-80K/mo |
| Azure AI Search (vector store) | $1-3K/mo | $5-12K/mo | $12-30K/mo |
| Azure Health Data Services (FHIR) | $2-5K/mo | $8-20K/mo | $20-50K/mo |
| Event Hubs (streaming) | $1-3K/mo | $5-15K/mo | $15-40K/mo |
| Azure ML (compute) | $3-8K/mo | $10-30K/mo | $30-80K/mo |
| Networking + security overhead | $1-3K/mo | $5-12K/mo | $12-30K/mo |
| **Total infrastructure** | **$18-50K/mo** | **$88-234K/mo** | **$234-630K/mo** |
| **Annual** | **$216K-600K** | **$1.1M-2.8M** | **$2.8M-7.6M** |

---

## Effort Anti-Patterns

**"We'll do it in 6 weeks"** — Only if it's Phase 0 foundation for a small org. Any actual data migration or model deployment takes longer.

**"Our data team will absorb this"** — Absorbing a new platform build on top of BAU is how burnout happens and quality suffers. Protect capacity.

**"Offshore team handles it"** — Offshore is excellent for execution. Architecture decisions, clinical context, stakeholder management → onshore. Mixing this up is expensive.

**"One engineer can do it all"** — A full-stack data unicorn doesn't exist at this quality level. Separate: infra, data engineering, governance, ML, GenAI.
