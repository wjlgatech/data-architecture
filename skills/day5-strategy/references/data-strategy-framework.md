# Data Strategy Framework — Day 5 Reference

## The 6-Pillar Framework

### Pillar 1: Data as an Asset
- Every dataset has a named business owner accountable for quality and value
- Data valuation: track what each dataset enables in terms of clinical or financial outcomes
- ROI tracking: every major data initiative has a before/after measurement plan
- Asset register: catalog in Azure Purview with business context, not just technical metadata

### Pillar 2: Trust Before Intelligence
**The non-negotiable sequence:**
```
Data Quality (DQ) → Golden Records (MDM) → Analytics → ML/AI → GenAI
```
- You cannot build reliable AI on uncleaned data
- MDM must produce golden records before any patient-level AI model is trained
- GenAI requires the highest data quality — a hallucinating model on bad data = compounded errors

### Pillar 3: Business-Led Priorities
- Every data initiative maps to a specific business KPI before it starts
- If no KPI is attached → don't start (even if technically interesting)
- Clinical KPIs: readmission rate, sepsis detection time, clinical error rate
- Operational KPIs: bed occupancy, staff scheduling efficiency, cost per discharge
- Financial KPIs: coding accuracy, research licensing revenue, compliance fine avoidance

### Pillar 4: Data Products Not Projects
- Projects end → no accountability → data decays
- Products have: owner, SLA, schema version, consumer feedback loop
- Every data deliverable must pass the product test before build starts
- Data product roadmap owned by CDO — not by individual project managers

### Pillar 5: Responsible by Design
- Privacy and fairness are design requirements, not QA steps
- HIPAA / GDPR / PIPL baked in from Day 0 of any new initiative
- AI fairness: AUROC within ±5% across demographic cohorts before any model deploys
- Human-in-the-loop: no clinical AI takes autonomous action without physician acknowledgment

### Pillar 6: Industrialise Everything
- Automate: DQ rules, pipeline monitoring, model drift alerts, compliance checks
- Self-monitoring: platform detects and alerts its own failures
- GenAI accelerates industrialisation: Copilot writes pipelines, ADF templates, Terraform IaC
- Goal: data engineers spend <20% of time on firefighting; >80% on new capabilities

---

## Data Maturity Model (5 Levels)

| Level | Name | Capability Profile | Typical Org State |
|---|---|---|---|
| **1** | Aware | Data exists but is siloed; no governance; no standards | Greenfield or newly acquired hospital |
| **2** | Reactive | Ad-hoc reporting; shadow BI teams; no MDM; fire-drill compliance | Most health systems today |
| **3** | Proactive | Governed Lakehouse; DQ framework; MDM golden records; standard dashboards | Days 1-3 target state |
| **4** | Managed | Predictive AI; real-time streaming; self-serve analytics; federated data products | Days 3-4 target state |
| **5** | Optimising | GenAI integration; autonomous platform monitoring; data products marketplace; research data licensing | Day 5 target (3-5 year horizon) |

**Maturity assessment dimensions (score each 1-5):**
1. Data Infrastructure (Lakehouse, pipelines, cloud)
2. Data Quality (DQ rules, MDM, monitoring)
3. Governance (ownership, policies, catalog)
4. Analytics (BI maturity, self-serve, KPI coverage)
5. AI/ML (MLOps, production models, drift monitoring)
6. GenAI (RAG, LLM integration, safety framework)

---

## Business-Data Alignment Grid Template

| Business Priority | Data Capability Required | Current Gap | Day Layer | Year 1 KPI | Year 3 KPI |
|---|---|---|---|---|---|
| [Business goal 1] | [What data capability enables it] | [What's missing today] | [Day 1-5] | [Measurable in 12mo] | [Outcome at 36mo] |

---

## Strategy vs Platform Mistake

**Strategy mistake:** "We'll build a data lake and then figure out what to do with it."
- Result: $5M spend, 18 months, a beautiful empty lake, and a CDO searching for use cases

**Platform mistake:** "We need better dashboards."
- Result: 14 different BI tools, 14 definitions of "readmission rate," and no one agrees on the number

**The right approach:** Start with 1-3 burning platform problems (clinical or compliance), build the minimal platform to solve them, show ROI, then expand.

---

## Strategy Quick References

**Where to start (prioritisation heuristic):**
1. What's causing the most clinical harm today that data could prevent? (Sepsis, readmissions, medication errors)
2. What's creating the most regulatory risk? (HIPAA/GDPR gaps)
3. What's generating the most revenue leakage? (Coding undercapture, research partnerships forgone)
→ The answers define Year 1 priorities. Everything else is Year 2+.

**Strategy failure modes:**
- Prioritising technology over outcomes ("We need a data mesh")
- Letting the loudest stakeholder set priorities (usually the CFO's pet project)
- Underfunding governance (governance is infrastructure, not overhead)
- Promising GenAI in Year 1 (build trust and quality first)
