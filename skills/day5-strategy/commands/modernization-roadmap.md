# Command: /modernization-roadmap

## Purpose
Design a complete data modernization roadmap — from scoping & planning through estimation, staffing, and a phased wave migration plan. Includes risk register, success gates, and legacy sunset criteria.

**Prerequisite:** Run `/assess-3i` first. The 3I Assessment outputs are required inputs to this command. Never produce a modernization roadmap without 3I Assessment data.

## Inputs Required
- **3I Assessment outputs** — Source System Catalog, DQ Assessment Report, Effort Estimates (from `/assess-3i`)
- **Legacy landscape:** What systems are being migrated? (EHR vendors, on-prem databases, file systems, PACS, paper records)
- **Target architecture:** What is the destination? (Azure Medallion Lakehouse, FHIR R4, etc.)
- **Scale:** Number of sites/hospitals, patient volume, data volume (TB/PB)
- **Regulatory context:** Jurisdictions involved (affects data residency and migration sequencing)
- **Business continuity constraint:** What cannot be interrupted? (clinical operations, billing, emergency care)
- **Timeline pressure:** Is there a regulatory deadline, contract expiry, or board commitment driving urgency?
- **Budget envelope:** What is the total investment available? (affects Lean SI vs. full SI staffing decision)

## Output Structure

### 0. Scoping & Planning Summary

**Future State Definition:**
- Target architecture (validated): _________________
- Non-negotiables: HIPAA, FHIR R4, uptime SLA, data residency
- Existing investments to keep vs. replace: _________________

**Migration Approach Selected (per system type):**

| System Type | Approach | Rationale |
|---|---|---|
| FHIR-native EHRs (Epic) | Phased | Lowest risk; native API available |
| HL7 v2 EHRs (Cerner) | Phased | Medium complexity; needs HL7 mapping |
| Legacy flat-file EHRs | Phased (after DQ sprint) | High DQ risk; remediation before migration |
| Operational databases | Phased (CDC) | Zero downtime via change data capture |
| PACS/DICOM | Phased | Storage-heavy; Phase 2 |
| Infrastructure only (Phase 0) | Foundation/Setup | Build platform before any patient data |

**Staffing Plan:**
Apply Lean SI model (see `references/migration-estimation.md`):
- Core team composition (roles + FTE allocation)
- Type 1/2/3 task allocation per role
- Timeline: role start dates per phase

### 1. Current State Assessment
- Legacy system inventory with migration complexity rating (Low/Medium/High)
- Data volume and quality risk per system
- Integration dependencies (what breaks if this system migrates first?)
- Vendor lock-in risks (HL7 v2 vs FHIR R4 readiness)

### 2. Migration Strategy per System Type

| System Type | Recommended Strategy |
|---|---|
| FHIR R4-capable EHR (Epic) | SMART on FHIR direct integration |
| HL7 v2 EHR (Cerner Millennium) | HL7 → ADF connector → Bronze → FHIR normalization |
| Legacy flat-file EHR | SFTP batch → ADF → Bronze → DQ pipeline → Silver |
| On-prem PACS (DICOM) | DICOMweb → DICOM Service → ADLS blob |
| Operational SQL databases | CDC (Debezium) → Event Hubs → Bronze (streaming) |
| Paper records | OCR (Form Recognizer) → NLP → Silver (low-confidence flagged) |

### 3. Phased Wave Plan

**Phase 0 (Platform Foundation — 0 patient data)**
- Build and harden the target platform: Azure landing zone, ADLS, Databricks, FHIR API
- Pen test + HIPAA audit + disaster recovery test must pass before Phase 1
- Success gate: Platform approved by CISO and external auditor

**Phase 1 (Pilot Wave — 5-10% of sites)**
- Select pilot sites: choose easiest EHR vendors, lowest regulatory complexity jurisdictions
- Dual-run: legacy + modern in parallel for minimum 3 months
- Clinical sign-off required before legacy sunset at pilot sites
- Success gate: Pilot sites show defined KPI improvement; zero data incidents

**Phase 2 (Scale Wave — 40-50% of sites)**
- Apply learnings from pilot; automate migration playbook
- Include first HL7 v2 migrations; first DICOM migrations
- Regulatory-complex jurisdictions (PIPL, DPDP) — legal approval required first
- Success gate: Scale sites onboarded; legacy sunset per hospital on clinical sign-off

**Phase 3 (Transform — remaining sites + advanced capabilities)**
- Final migrations: remaining hospitals, paper records, complex integrations
- Activate GenAI copilots, data marketplace, advanced imaging AI
- Success gate: All sites live; research data licensing revenue active

### 4. Risk Register

For each identified risk, document:
- Risk description
- Likelihood (High/Medium/Low)
- Impact (Critical/High/Medium/Low)
- Mitigation strategy
- Owner

Required risks to assess: clinical workflow interruption, EHR vendor resistance, data quality lower than expected, regulatory approval delays, talent gaps, cost overruns.

### 5. Legacy Sunset Criteria

A legacy system may only be decommissioned when ALL of the following are true:
- [ ] Modern system has been parallel-running for minimum 3 months
- [ ] Data reconciliation confirms zero data loss (record counts + spot-check validation)
- [ ] Clinical staff trained on modern system workflows
- [ ] Clinical lead (CMO or department head) has signed off in writing
- [ ] HIPAA-compliant data archival completed for records below retention threshold
- [ ] Rollback plan tested and documented (in case legacy needs emergency reactivation)

## Reference Files
→ `references/modernization-patterns.md` — 4 pillars, cloud continuum, 3I, 7 disciplines, golden rules
→ `references/cloud-migration-tools.md` — AWS/Azure/GCP tool selection
→ `references/migration-estimation.md` — Lean SI, effort benchmarks, ADM estimator
→ `${PLUGIN_DIR}/knowledge-base/cloud-platform-patterns.md`
→ `${PLUGIN_DIR}/knowledge-base/regulatory-compliance.md`
→ `${PLUGIN_DIR}/knowledge-base/healthcare-standards.md`
