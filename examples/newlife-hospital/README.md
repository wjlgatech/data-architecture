# 🏥 NewLife Hospital — Day 2 Case Study

> **Unified Health Information System** · MDM Architecture · Data Governance · Security

## Case Study

**NewLife Hospital Group** — 300 hospitals, 90+ countries, 200M+ patients. Tasked with designing a Unified Health Information System that gives clinicians a single view of every patient while complying with HIPAA, GDPR, PIPL, DPDP, PDPA, and 90+ other regulatory regimes simultaneously.

## Key Decision

**Federated Hub-and-Spoke MDM** — the only architecture that delivers global patient identity *and* data residency compliance at the same time. Pure centralised violates GDPR. Pure decentralised makes "unified" impossible.

| Dimension | Decision |
|---|---|
| MDM Architecture | **Federated Hub-and-Spoke** — Global Hub (de-ID) + Regional Nodes (full PHI per jurisdiction) |
| MDM Domains | Party (Patient MPI, Physician) · Places (Facilities) · Things (Drugs) · Reference (ICD-10, LOINC, SNOMED) |
| Regulatory | GDPR · HIPAA · PIPL · DPDP · PDPA — attribute-level consent, data residency routing, right-to-erasure workflow |
| Data Quality | Profile → Rules → Cleanse → Monitor; ≥99% patient completeness; 100% drug code accuracy |
| Governance | EGC → DGC → Domain Owners → Stewards · RBAC + ABAC · Break-glass emergency access with full audit |
| Lifecycle | Hot/Warm/Cold/Archive metadata-driven policy engine — 7 lifecycle stages automated |
| Security | Zero Trust + field-level AES-256 + DevSecOps (Build → Test → Deploy → Operate) |

## Interactive Solution

**[▶ Open Interactive Solution →](https://htmlpreview.github.io/?https://github.com/wjlgatech/data-architecture/blob/main/examples/newlife-hospital/newlife-hospital-day2-solution.html)**

9-tab interactive artifact answering all 8 activity questions end-to-end.

| Day | Focus | Solution | Skills Demonstrated |
|---|---|---|---|
| **1** | Data Modeling | [▶ Interactive Solution](https://htmlpreview.github.io/?https://github.com/wjlgatech/data-architecture/blob/main/examples/newlife-hospital/newlife-hospital-day1-solution.html) | data-vault, dimensional-modeling, fact-dimensions, clinical-schemas |
| **2** | Data Management | [▶ Interactive Solution](https://htmlpreview.github.io/?https://github.com/wjlgatech/data-architecture/blob/main/examples/newlife-hospital/newlife-hospital-day2-solution.html) | master-data, governance, data-quality, metadata-catalog, compliance, security-architecture |
| **3** | Cloud Data & Technology | [▶ Interactive Solution](https://htmlpreview.github.io/?https://github.com/wjlgatech/data-architecture/blob/main/examples/newlife-hospital/newlife-hospital-day3-solution.html) | cloud-platform, lakehouse-architecture, fhir-api, multi-region, zero-trust, clinical-ai |
| **4** | Data Intelligence, Analytics & AI | [▶ Interactive Solution](https://htmlpreview.github.io/?https://github.com/wjlgatech/data-architecture/blob/main/examples/newlife-hospital/newlife-hospital-day4-solution.html) | big-data, clinical-nlp, medical-imaging-ai, mlops, real-time-analytics, responsible-ai, vendor-selection |
| **5** | Data Strategy, GenAI & Final Blueprint | [▶ Interactive Solution](https://htmlpreview.github.io/?https://github.com/wjlgatech/data-architecture/blob/main/examples/newlife-hospital/newlife-hospital-day5-solution.html) | data-strategy, genai-rag, vector-stores, data-products, modernization-roadmap, operating-model, business-case, final-blueprint |

## Skills Demonstrated

- `master-data` — MDM domain analysis, entity classification, architecture pattern selection
- `governance` — EGC/DGC structure, RACI, RBAC+ABAC, DQ SLAs
- `data-quality` — DQ framework, MPI probabilistic matching, DQ scorecard with RAG status
- `metadata-catalog` — 4 metadata types, lifecycle automation, catalog tool recommendations
- `compliance` — Multi-jurisdiction regulatory mapping, consent management, GDPR erasure workflow
- `security-architecture` — Zero Trust, DevSecOps, field-level encryption, SIEM/SOAR/DLP/PAM
- `cloud-platform` — Azure, AWS, GCP comparison; healthcare compliance certifications; multi-cloud strategy
- `lakehouse-architecture` — Medallion pattern, Delta Lake, Bronze/Silver/Gold zones, ACID transactions
- `fhir-api` — FHIR R4 resource design, SMART on FHIR OAuth, API SLAs, geo-load balancing
- `multi-region` — Hub-and-spoke topology, data residency enforcement, GDPR/PIPL/DPDP/PDPA compliance
- `zero-trust` — Identity verification, device compliance, network isolation, Private Endpoints
- `clinical-ai` — Predictive models, NLP, model governance, FDA SaMD, GDPR Art. 22 enforcement
