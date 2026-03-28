# Modernization Patterns — Day 5 Reference
> Updated: Reflects actual Day 5 curriculum (Data Modernization)

---

## The 4 Pillars of Data Modernization

| Pillar | Definition | Healthcare Test |
|---|---|---|
| **Accessible Information** | Unified data access for every consumer regardless of source | Clinician answers any patient question in <30 sec without switching EHR logins |
| **Mature Platforms** | Cloud-native, scalable infrastructure — not lift-and-shift | Platform scales 10× with no re-architecture |
| **Governance** | MDM, lineage, policies, catalog enforced as code | Any data point traced to source in 5 minutes |
| **Security** | Zero-trust, PHI encryption, RBAC, full audit trail | HIPAA compliance demonstrated to auditor in 1 hour |

---

## Cloud Continuum — Modernization Stages

```
ON-PREMISES → REHOST → RE-PLATFORM → REARCHITECT → CONTINUOUS MODERNIZATION
```

| Stage | Also Known As | When to Use | NewLife Application |
|---|---|---|---|
| On-Premises | Current state | N/A — starting point | All 47 EHRs today |
| Rehost | Lift & Shift | Short-term deadline; no time to redesign | Not recommended for primary platform |
| Re-Platform | Lift-Refactor-Shift | Reduce ops burden; partial cloud-native | Phase 1 for less critical workloads |
| Rearchitect | Rebuild/Redesign | Strategic platforms, 5+ year horizon | Target state for NewLife data platform |
| Continuous Modernization | Self-healing | After rearchitect; ongoing improvement | Month 21+ |

---

## AI-Ready Data Foundation — 6-Step Cycle

| Step | Activity | NewLife Implementation |
|---|---|---|
| **1. Extricate** | Extract raw data from all source systems | FHIR Bulk Export from Epic; HL7 from Cerner; SFTP batch from legacy |
| **2. Extend** | Enrich with external data | Claims, pharmacy, social determinants of health, lab vendors |
| **3. Automate** | ADF/Spark pipelines — no manual steps | ADF for batch; Event Hubs for streaming; DQ rules as code |
| **4. Productize** | Package as reusable data products with owner + SLA | Patient 360, Bed Utilization, Clinical Outcomes, Claims Intelligence |
| **5. Democratize** | Self-service access for every persona | Power BI with row-level security; FHIR portal for clinicians |
| **6. Publish** | API marketplace for external partners | FHIR API marketplace for research, payers, partner health systems |

This cycle is **continuous** — not a one-time project.

---

## 3I Assessment — Before Any Migration Code Is Written

### Investigation Phase (3–4 weeks per site cluster)
**Activities:**
- Interview EHR system owners (find the people who actually built it)
- Document: table schemas, data volumes, update frequencies, known data issues
- Identify integration dependencies (which downstream systems depend on this source?)
- Catalog all HL7 interfaces, custom APIs, flat file feeds, and their consumers
- Document current HIPAA data flows and consent mechanisms

**Output:** Source System Catalog (one entry per source system)

### Inspection Phase (3–4 weeks per site cluster)
**Activities:**
- Deep profiling of highest-priority tables: patient, encounter, lab, medication
- DQ scoring per table: completeness %, uniqueness %, validity %, consistency %
- Identify duplicate patient records across facilities (input to MPI design)
- Gap analysis: source data fields vs. FHIR R4 target resources (what's missing?)
- Code mapping inventory: local codes → SNOMED CT / LOINC / RxNorm coverage %

**Output:** DQ Assessment Report (with DQ score per source system)

### Insights Generation (1–2 weeks)
**Activities:**
- Prioritize migration waves by: DQ score + clinical criticality + facility size
- Validate future-state architecture design with clinical and IT stakeholders
- Select migration approach per system: Foundation / Big Bang / Phased
- Estimate effort using ADM estimator (with DQ remediation buffer)
- Define go/no-go gates for each migration wave

**Output:** Migration Roadmap + Implementation Plan + Effort Estimate

---

## 7 Disciplines of the Migration Cycle

**Always execute all 7 in sequence — no skipping:**

1. **Migration Approach** — Define scope, phasing, success criteria, and clinical continuity requirements per facility
2. **Data Analysis** — Profile all source tables; generate DQ score; identify gaps and transformation complexity
3. **Conversion Design** — Map source schema → FHIR R4 target; document code mappings; write transformation specs for ADF pipelines
4. **Audit & Reconciliation** — Row count reconciliation at each layer (source → Bronze → Silver → Gold); automated business rule validation; clinical spot-checks
5. **Migration Execution** — Run ADF/DMS pipelines; maintain parallel run (legacy + Azure simultaneous); no care delivery disruption
6. **Migration Testing** — Functional testing (FHIR resource accuracy); performance testing (query latency benchmarks); regression testing (zero data loss)
7. **Productionise** — Clinical sign-off → CIO decommission approval → legacy archived → staff trained → Azure is system of record

---

## Migration Types

| Type | Description | Healthcare Example |
|---|---|---|
| **Storage Migration** | Move data files/objects from one storage system to another | Migrate imaging (PACS) from on-prem to Azure Blob |
| **Database Migration** | Migrate relational DB schema + data to cloud database | Oracle → Azure SQL MI for legacy billing system |
| **Application Migration** | Move entire application + its data | Epic EHR vendor-managed migration to Azure-hosted Epic |
| **Business Process Migration** | Migrate workflows and the data that supports them | Manual paper-based referral → digital FHIR referral workflow |

---

## Migration Scenarios

| Scenario | Pattern | When to Use | NewLife Use Case |
|---|---|---|---|
| **Consolidation** | Many-to-one | Multiple source systems → single target | 47 EHRs → 1 Azure FHIR platform (primary pattern) |
| **Migration** | One-to-one (heterogeneous) | Different source/target technology | Oracle DWH → Azure Synapse |
| **Upgrade** | One-to-one (homogeneous) | Same technology, newer version | SQL Server 2012 → Azure SQL Managed Instance |
| **Integration** | Many-to-any | Multiple sources feed multiple targets | Claims + pharmacy + lab → Gold layer data products |

---

## Migration Cycle Approaches

| Approach | Description | Risk | Duration | Best For |
|---|---|---|---|---|
| **Big Bang** | All data in one cutover | HIGH | 1–3 months | Small sites only (<3 systems, non-clinical) |
| **Long Bang** | Gradual migration, no clean cutover | MEDIUM | 18–24 months | Very complex landscapes (20+ sources) |
| **Phased** | Wave-based, 3–4 facilities/month | MEDIUM | 12–18 months | Enterprise healthcare — NewLife primary approach |
| **On Demand** | Triggered by business events | LOW | Ongoing | Historical archive data, low-priority reference |

---

## Data Migration Stages (Detailed Execution)

1. **Analysis & Discovery** — Inventory all source systems, data assets, volumes, formats, and dependencies
2. **Sampling & Profiling** — Statistical sampling to characterize data quality before committing to full load
3. **Data Cleansing** — Apply cleansing rules at Silver layer; flag uncleansable records for manual review
4. **Business Rules & Process Validation** — Validate that transformed data meets clinical business rules (not just technical schema rules)
5. **Data Load** — Execute the migration pipeline with reconciliation counters active at every step
6. **Reconciliation & Business Sign-Off** — Record count match ±0.01%; clinical super-user spot-checks; named sign-off before legacy decommission

---

## Core Principle: Never Big-Bang Clinical Data

Healthcare data migration has zero tolerance for data loss. A missed medication record, a lost allergy, a corrupted lab result — these are patient safety events. Every migration decision must start from: "What is the clinical harm if this goes wrong?"

**Clinical continuity rules:**
1. Legacy system stays running until modern system is clinically certified by clinical staff
2. All cutover decisions require named clinical sign-off (CMO or department head signature)
3. Rollback plan must be tested and ready before any hospital cuts over
4. Parallel-run period minimum: 3 months for primary clinical data; 6 months for complex scenarios

---

## Migration Strategy by EHR Type

### FHIR R4-Capable EHRs (Epic, most modern systems)
```
Epic EHR → SMART on FHIR OAuth2 → Azure Health Data Services FHIR API
         → Azure Event Hubs (real-time) + ADF (batch historical)
         → Bronze zone (immutable copy)
```
- **Complexity:** Low — native FHIR reduces transformation burden
- **Risk:** SMART on FHIR scope negotiation with Epic (licensing constraints)
- **Timeline:** Phase 1 (fastest to onboard)

### HL7 v2 EHRs (Cerner Millennium, legacy Meditech)
```
Cerner → HL7 v2 messages (ADT, ORM, ORU, MDM)
       → ADF HL7 Connector (Azure Health Data Services)
       → FHIR R4 normalization
       → Bronze zone
```
- **Complexity:** Medium — HL7 v2 is verbose and inconsistently implemented
- **Risk:** Local HL7 v2 extensions that don't map to FHIR
- **Timeline:** Phase 1-2

### Legacy EHRs (flat files, proprietary formats)
```
Legacy EHR → SFTP batch export (daily/weekly)
           → ADF Copy Activity → Bronze (raw)
           → DQ pipeline → normalise to FHIR → Silver
```
- **Complexity:** High — format varies per vendor; data quality often poor
- **Risk:** Missing fields, inconsistent coding (local codes vs ICD-10/SNOMED)
- **Timeline:** Phase 2

### PACS / Imaging (DICOM)
```
On-prem PACS → DICOMweb API
             → DICOM Service (Azure Health Data Services)
             → ADLS blob (DICOM files)
             → Databricks (metadata extraction for AI pipeline)
```
- **Complexity:** High — DICOM files are large; metadata extraction non-trivial
- **Risk:** Storage cost (DICOM = large files); de-ID of DICOM metadata (not just pixels — DICOM headers contain PHI)
- **Timeline:** Phase 2

### Operational Databases (SQL Server, Oracle — billing, labs, pharmacy)
```
Source DB → Debezium CDC (Change Data Capture)
          → Azure Event Hubs
          → Databricks Structured Streaming
          → Bronze zone (real-time, low latency)
```
- **Complexity:** Medium — CDC well-understood; schema mapping needed
- **Risk:** Schema changes in source DB break CDC pipeline
- **Timeline:** Phase 2

### Paper Records (scanned legacy)
```
Scanned image → Azure Form Recognizer (OCR)
             → Azure Language Service (clinical NLP)
             → Silver zone (low-confidence fields flagged for human review)
```
- **Complexity:** High — OCR quality varies; clinical NLP may miss context
- **Risk:** Low-confidence extractions must be human-reviewed before clinical use
- **Timeline:** Phase 3 (lowest priority — historical only, not real-time)

---

## Wave Design Principles

### Phase 0: Platform First (no patient data)
- Build and harden the entire target platform before ANY patient data enters
- All security controls, RBAC, encryption, network isolation must be complete
- Pen test + HIPAA audit + DR test → all must pass before Phase 1 begins
- Duration: 3-6 months
- **Why this matters:** A platform with patient data and a security gap = breach. Build securely first.

### Pilot Site Selection Criteria (Phase 1)
- Simplest EHR vendor (FHIR-native preferred)
- Lowest regulatory complexity (avoid PIPL, DPDP, LGPD jurisdictions in pilot)
- Clinical champion (a physician who wants this to succeed and will drive adoption)
- Moderate data volume (not the largest hospital — too complex for pilot)
- Geographic diversity (test multi-region architecture, but pick easy jurisdictions)

### Scale Wave Criteria (Phase 2)
- Pilot lessons learned documented and applied to migration playbook
- Migration playbook is automated (not manual steps)
- Regulatory approvals obtained for complex jurisdictions (China PIPL, India DPDP)
- Legacy sunset has been successfully executed at ≥3 pilot sites

---

## Risk Register Template

| Risk ID | Risk Description | Likelihood | Impact | Risk Score | Mitigation | Owner | Status |
|---|---|---|---|---|---|---|---|
| R-001 | Clinical workflow interruption during cutover | Medium | Critical | High | 3-month parallel run; clinical sign-off gate | CMO | Active |
| R-002 | EHR vendor (Epic/Cerner) restricts data export | Medium | High | High | FHIR R4 mandate in new contracts; legal review | CDO + Legal | Monitoring |
| R-003 | Legacy data quality worse than expected | High | High | Very High | DQ assessment before each wave; quarantine, not fail-fast | Data Governance | Active |
| R-004 | PIPL/DPDP regulatory approval delayed | Medium | High | High | Phase 2 excludes these jurisdictions until approval obtained | Legal + Privacy Officer | Monitoring |
| R-005 | Talent gap: Azure, Databricks, FHIR, MLOps | High | Medium | High | Training programme + strategic hiring + SI partner Year 1 | CHRO + CDO | Active |

---

## Legacy Sunset Checklist

A hospital's legacy system may only be decommissioned when ALL boxes are checked:

- [ ] Modern system has been parallel-running ≥3 months (≥6 months for complex scenarios)
- [ ] Data reconciliation: record counts match ±0.01%; spot-check 1,000 records for completeness
- [ ] All clinical staff trained on modern system (training completion >95%)
- [ ] Named clinical sign-off obtained (CMO or department head signature on file)
- [ ] HIPAA-compliant archival: all records below 7-year retention age archived to cold storage
- [ ] Rollback plan tested: can legacy be reactivated within 4 hours if emergency arises?
- [ ] Rollback plan documented and accessible to on-call team
- [ ] Integration dependencies mapped: no other system still sends/receives from legacy endpoint

---

## Migration Cost Benchmarks

| Activity | Effort Estimate | Notes |
|---|---|---|
| FHIR-native EHR integration (per hospital) | 2-4 engineer-weeks | Assumes SMART on FHIR setup; varies by EHR version |
| HL7 v2 integration (per hospital) | 4-8 engineer-weeks | Depends on HL7 v2 dialect variations |
| Legacy flat-file EHR (per hospital) | 6-12 engineer-weeks | High variability; DQ remediation often needed |
| PACS DICOM integration (per hospital) | 4-6 engineer-weeks | Plus storage cost planning |
| DQ assessment (per hospital) | 1-2 engineer-weeks | Before migration; identifies remediation scope |
| MDM golden record linking (per hospital) | 2-3 engineer-weeks | Probabilistic MPI training on local data |
| Clinical staff training (per hospital) | 2-4 training-weeks | Includes champions training, floor support |
