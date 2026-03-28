# Command: /assess-3i

## Purpose
Run a structured 3I Assessment (Investigation → Inspection → Insights Generation) on a legacy data system landscape before any migration begins. This is the mandatory prerequisite to `/modernization-roadmap`. Never skip it.

**Golden rule:** Profile before you map. No migration architecture decisions until the 3I Assessment is complete.

---

## When to Use This Command
- A client has legacy systems to migrate and no clear inventory
- The scope of a migration is unknown or disputed
- DQ issues are suspected but not quantified
- The team is tempted to start ETL development before understanding the sources
- Estimating migration effort — 3I outputs are required inputs to any credible estimate

---

## Inputs Required

- **Organization name and sector** (healthcare, financial services, retail)
- **Number of source systems** — how many databases, EHRs, flat file feeds, PACS, etc.
- **Target architecture** — where is the data going? (Azure Medallion Lakehouse, FHIR R4, etc.)
- **Known issues** — what data quality problems are already suspected?
- **Regulatory context** — which compliance frameworks apply? (HIPAA, GDPR, PIPL)
- **Team access** — do we have access to source system owners? (If NO: flag as critical risk)

---

## Output Structure

### Phase 1: Investigation Report (3–4 weeks)

**For each source system, document:**

| Field | Details to Capture |
|---|---|
| System Name | Human-readable name + technical ID |
| Vendor | EHR vendor, database product, custom-built |
| Version | Software version; date of last upgrade |
| Data Volume | Tables, row counts, total GB/TB |
| Update Frequency | Real-time / hourly / daily / weekly / batch-only |
| Schema Documentation | Exists (full/partial) / None (tribal knowledge only) |
| System Owner | Named individual — NOT "the IT team" |
| Known Issues | Data quality problems, missing fields, encoding issues |
| Downstream Dependencies | Which systems consume data FROM this source? |
| Integration Type | HL7 v2 / FHIR R4 / REST API / SFTP / flat file / CDC |
| HIPAA Data Classification | Contains PHI: YES/NO; PHI categories present |
| Migration Complexity | LOW / MEDIUM / HIGH (preliminary) |

**Output:** Source System Catalog (one row per source system)

---

### Phase 2: Inspection Report (3–4 weeks)

**For each high-priority source system (patient, encounter, lab, medication tables):**

**DQ Scorecard:**
| Dimension | Score (0–100%) | Threshold | Pass/Fail |
|---|---|---|---|
| Completeness | % of required fields populated | >90% | |
| Uniqueness | % of records with no duplicates | >95% | |
| Validity | % of values matching expected format/range | >85% | |
| Consistency | % of values consistent across related tables | >90% | |
| **Overall DQ Score** | Weighted average | >88% to proceed | |

**Gap Analysis (source → FHIR R4 target):**
- List all required FHIR R4 resource fields
- Mark each: MAPPED (direct), TRANSFORMED (needs conversion), MISSING (not in source), DERIVED (computed from other fields)
- Calculate: % of FHIR R4 fields coverable from source data

**Code Mapping Inventory:**
| Code System | Required | Source Coverage | Gap |
|---|---|---|---|
| SNOMED CT (diagnoses) | 100% | X% | Y% require manual coding |
| LOINC (labs) | 100% | X% | Y% require mapping |
| RxNorm (medications) | 100% | X% | Y% require mapping |
| ICD-10 (diagnoses) | 100% | X% | Y% require mapping |

**Output:** DQ Assessment Report (one per system) + aggregate DQ Scorecard

---

### Phase 3: Insights Generation (1–2 weeks)

**Wave Prioritization Matrix:**

| System | DQ Score | Clinical Criticality | Volume (TB) | Complexity | Recommended Wave |
|---|---|---|---|---|---|
| Epic - Facility A | 91% | HIGH | 0.8 TB | LOW | Wave 1 (Pilot) |
| Cerner - Facility B | 74% | HIGH | 2.1 TB | MEDIUM | Wave 2 |
| Legacy EHR - Facility C | 48% | MEDIUM | 0.3 TB | HIGH | Wave 3 (after DQ remediation) |

**Migration Approach per System:**
- Systems with DQ Score >88% and LOW complexity → eligible for Phased migration
- Systems with DQ Score <60% → must complete DQ remediation sprint BEFORE migration wave
- Systems with HIGH complexity + no schema documentation → require manual Investigation sprint

**Effort Estimate Summary:**
Apply effort benchmarks from `references/migration-estimation.md` using DQ scores as complexity multipliers. Output:
- Base estimate (optimistic)
- Adjusted estimate (with DQ remediation buffer)
- Total with 15% contingency reserve
- Confidence level: HIGH (±10%) / MEDIUM (±25%) / LOW (±40%)

**Future-State Architecture Validation:**
- Present architecture design to CIO + CMO + clinical advisory board
- Confirm: target FHIR R4 coverage %, parallel run duration, wave sequencing
- Identify any architecture decisions that must change based on Investigation findings

**Output:**
1. Migration Roadmap (wave schedule, approach per system, success gates)
2. Implementation Plan (team, timeline, tools, RACI)
3. Effort Estimate (with confidence level)
4. Go/No-Go recommendation for Phase 0 platform build

---

## Decision Gates

After the 3I Assessment is complete, present these go/no-go decisions to CIO:

| Gate | Question | Pass Condition |
|---|---|---|
| **G1** | Is the source system landscape fully understood? | All systems in Source System Catalog; no unknown dependencies |
| **G2** | Is DQ remediable within timeline? | No system with DQ <40% in Wave 1 scope (too risky) |
| **G3** | Is the migration approach validated with stakeholders? | Architecture Blueprint signed off by CIO + CMO |
| **G4** | Is the estimate credible? | Estimate at MEDIUM or HIGH confidence; contingency included |
| **G5** | Are regulatory approvals identified? | All compliance requirements listed; approval timelines known |

If any gate FAILS → do not proceed to platform build. Resolve the gate failure first.

---

## Reference Files
→ `references/modernization-patterns.md` — 3I Assessment details, 7 disciplines
→ `references/migration-estimation.md` — Effort benchmarks, complexity multipliers
→ `references/cloud-migration-tools.md` — AWS/Azure/GCP tool selection for each source type
→ `${PLUGIN_DIR}/knowledge-base/healthcare-standards.md` — FHIR R4 resource requirements
→ `${PLUGIN_DIR}/knowledge-base/regulatory-compliance.md` — HIPAA, GDPR, PIPL requirements
