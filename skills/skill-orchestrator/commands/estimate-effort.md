# Command: /estimate-effort

## Purpose
Produce a rough-order-of-magnitude (ROM) effort estimate for a data architecture engagement. Outputs team composition, phased timeline, skill requirements, and indicative cost range. Answers the client question every consultant dreads: "How long will this take and how many people do we need?"

## Inputs Required
- `client_context` from `/discover-client`
- `maturity_score` from `/assess-maturity`
- `engagement_plan` from `/orchestrate-engagement` (which skills, which phases)
- Scale: number of sites, data volume (TB), users, systems to integrate

---

## Effort Estimation Model

### Phase 0: Platform Foundation (no patient/customer data)

| Workstream | Small (<10 sites) | Medium (10-100) | Large (100-300) |
|---|---|---|---|
| Azure landing zone + networking + security | 4-6 wks | 6-8 wks | 8-12 wks |
| ADLS Gen2 + Delta Lake setup | 2-3 wks | 3-4 wks | 4-6 wks |
| Databricks workspace + cluster config | 2-3 wks | 3-4 wks | 4-5 wks |
| CI/CD + IaC (GitHub Actions + Terraform) | 2-3 wks | 3-4 wks | 4-6 wks |
| Security pen test + HIPAA audit prep | 4-6 wks | 6-8 wks | 8-10 wks |
| **Phase 0 total** | **3-4 months** | **4-6 months** | **6-8 months** |

### Per-System Integration Effort (per hospital/site)

| System Type | Effort per Site | Notes |
|---|---|---|
| FHIR R4-native EHR (Epic, Cerner FHIR) | 2-4 eng-wks | SMART on FHIR; varies by EHR version |
| HL7 v2 EHR (Cerner Millennium legacy) | 4-8 eng-wks | HL7 v2 dialect variations add time |
| Legacy flat-file EHR | 6-12 eng-wks | DQ remediation often needed |
| PACS / DICOM imaging | 4-6 eng-wks | Plus storage cost planning |
| Operational SQL databases (billing, labs) | 3-5 eng-wks | CDC setup + schema mapping |
| Paper records (OCR) | 6-10 eng-wks | Low confidence; human review needed |

### Capability Workstream Effort

| Capability | Effort (engineer-weeks) | Team |
|---|---|---|
| MDM golden records (per 50M entity population) | 6-10 | 2 Data Engineers |
| DQ framework (7 dimensions, automated) | 4-6 | 1 Data Engineer + 1 Governance |
| Data Catalog setup (Azure Purview) | 3-4 | 1 Governance + 1 Data Engineer |
| FHIR R4 API (first 10 endpoints) | 6-8 | 2 Data Engineers + 1 Architect |
| Power BI enterprise deployment (RLS + certified datasets) | 4-6 | 1 BI Developer + 1 Data Engineer |
| Sepsis EWS model (XGBoost, first version) | 6-8 | 1 Data Scientist + 1 MLOps |
| MLOps pipeline (Feature Store → MLflow → endpoint) | 8-12 | 2 MLOps Engineers |
| Real-time streaming (Event Hubs → Databricks → alerts) | 4-6 | 2 Data Engineers |
| Clinical NLP pipeline (de-ID → NER → FHIR) | 6-10 | 1 NLP Engineer + 1 Data Engineer |
| RAG pipeline (vector store + Azure OpenAI) | 6-8 | 1 GenAI Engineer + 1 Data Engineer |
| Data Product: first product end-to-end | 4-6 | 1 Product Owner + 1 Data Engineer |
| Operating Model: CDO setup + ADR registry | 2-3 | 1 Architect + CDO |

---

## Team Composition by Engagement Phase

### Phase 1 Core Team (Platform Build)

| Role | FTE | Responsibilities |
|---|---|---|
| Data Architect (Lead) | 1 | Architecture decisions, ADRs, stakeholder alignment |
| Platform Engineer (Azure) | 2 | Infrastructure, networking, IaC, DevSecOps |
| Data Engineer (Senior) | 2 | Pipelines, Bronze/Silver/Gold zones, FHIR integration |
| Data Governance Analyst | 1 | DQ rules, Purview catalog, RBAC |
| MLOps / AI Engineer | 1 | Feature Store, MLflow, first model deployment |
| SI Partner / Delivery Manager | 1 | Project delivery, client coordination, risk management |
| **Total Phase 1** | **8 FTE** | |

### Scale-Up Team (Phase 2, ~100 sites)

| Role | FTE Added | Cumulative |
|---|---|---|
| Data Engineers (wave delivery) | +4 | 6 total |
| Platform Engineers | +1 | 3 total |
| Data Scientists / MLOps | +2 | 3 total |
| NLP Engineer | +1 | 1 |
| Change Management / Training | +2 | 2 |
| **Total Phase 2** | **+10 FTE** | **~18 FTE** |

### Full Scale Team (Phase 3, 300 sites + GenAI)

| Role | FTE Added | Cumulative |
|---|---|---|
| GenAI Engineer | +2 | 2 |
| Domain Team Support Engineers | +4 | varies |
| Privacy Officer (part-time) | +0.5 | |
| **Total Phase 3** | **~7 FTE** | **~25 FTE** |

---

## Cost Estimation Framework

**Blended rate assumptions** (adjust for geography and seniority mix):
- Senior Data Architect: $200-250/hr
- Senior Data Engineer: $150-175/hr
- MLOps / AI Engineer: $175-200/hr
- Platform Engineer: $150-175/hr
- Governance Analyst: $100-125/hr
- SI Partner blended: $175-200/hr

| Engagement Phase | Timeline | ROM Cost Range (pure services) |
|---|---|---|
| Phase 0 (Platform Foundation) | 3-8 months | $800K - $3M |
| Phase 1 (Pilot, 10 sites) | 12-18 months | $2M - $6M |
| Phase 2 (Wave, 100-150 sites) | 18-24 months | $5M - $15M |
| Phase 3 (Full scale, GenAI) | 12-24 months | $3M - $8M |
| **Total 5-year engagement** | | **$10M - $32M (services only)** |

*Note: Azure infrastructure costs are additional. Typically 20-30% of services cost at scale.*

---

## Effort Estimation Output Format

```
EFFORT ESTIMATE — [Client Name] — [Date]
Confidence: High | Medium | Low — [reason]

TIMELINE:
  Phase 0 (Foundation): [X] months — [team: X FTE]
  Phase 1 (Pilot):      [Y] months — [team: Y FTE]
  Phase 2 (Scale):      [Z] months — [team: Z FTE]
  Total to full scale:  [N] months

TEAM:
  Year 1:  [X] FTE ([breakdown by role])
  Year 2:  [Y] FTE ([breakdown])
  Year 3:  [Z] FTE (steady-state)

COST (ROM):
  Services:        $[X]M - $[Y]M (5-year)
  Infrastructure:  $[X]M - $[Y]M (5-year, Azure)
  Total:           $[X]M - $[Y]M

TOP 3 ESTIMATE RISKS:
  1. [Risk] → if true, adds [X]% to effort
  2. [Risk] → if true, adds [Y]% to effort
  3. [Risk] → if true, adds [Z]% to effort

ASSUMPTIONS (validate before contract):
  - [Assumption 1: e.g., Epic version supports FHIR R4]
  - [Assumption 2: e.g., client provides 2 FTE data engineers for domain teams]
  - [Assumption 3: e.g., PIPL regulatory approval obtained before Phase 2]
```

---

## Reference Files
→ `references/effort-benchmarks.md`
→ `references/engagement-patterns.md`
