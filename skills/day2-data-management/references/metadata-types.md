# Metadata Types & Catalog Reference

Core metadata patterns for the `/lifecycle-plan` and `/governance-check` commands.

---

## The 4 Metadata Types

Think of metadata as the "manifest" on every container ship. Without it, you know the ship arrived — but you don't know what's inside, how old it is, who owns it, or whether it's legally permitted to be here.

### Type 1: Business Metadata — What it Means

Answers the "who cares about this data and why" questions.

| Attribute | Example Value | Purpose |
|---|---|---|
| data_owner | "CMIO / Clinical Data Domain" | Accountability — who is responsible |
| data_steward | "Clinical Data Team — EU" | Operational governance contact |
| data_classification | "PHI — Confidential" | Access control tier |
| sensitivity_level | "HIGH — clinical + biometric" | Handling requirements |
| consent_status | "Consented: Treatment, Billing / Denied: Research" | Downstream processing permissions |
| business_definition | "Enterprise master patient identity record" | What does this entity represent |
| data_domain | "Party / Patient Master" | MDM domain classification |
| allowed_uses | ["treatment", "billing", "audit"] | Explicit permitted processing purposes |
| restricted_uses | ["marketing", "third_party_research"] | Explicit prohibited uses |
| business_glossary_link | "https://catalog.newlife/glossary/patient-master" | Canonical definition reference |

---

### Type 2: Technical Metadata — How It's Stored

Answers the "where is this and how do I read it" questions.

| Attribute | Example Value | Purpose |
|---|---|---|
| source_system | "EHR-EPIC-HOSPITAL-247-SG" | Data lineage — where did it come from |
| source_schema | "epic_adt.patient_demographics" | Exact source table/endpoint |
| schema_version | "FHIR R4 Patient Resource" | Format version for parsing |
| encryption_algo | "AES-256-GCM (field-level PHI)" | How PHI fields are protected |
| storage_tier | "HOT" | Current storage tier |
| data_format | "HL7 FHIR JSON" | Serialization format |
| lineage_id | "LIN-20240315-EHR-MPI-00421" | Lineage graph node ID |
| checksum | "SHA-256: a3f2bc..." | Tamper detection |
| table_name | "patient_master" | Physical storage location |
| partition_key | "jurisdiction_code / created_year" | Query performance |
| row_count | 200421337 | Scale reference |
| avg_record_size_kb | 4.8 | Storage estimation |
| primary_key | "enterprise_patient_id" | Identity field |
| fhir_resource_type | "Patient" | Healthcare interoperability standard |

---

### Type 3: Operational Metadata — Its History

Answers the "what has happened to this data over time" questions.

| Attribute | Example Value | Purpose |
|---|---|---|
| created_at | "2018-03-15T14:32:00Z" | Record birth timestamp |
| created_by_system | "EHR-EPIC-HOSPITAL-247-SG" | Source of original creation |
| last_modified | "2024-01-10T09:14:00Z" | Most recent change |
| last_modified_by | "DR-CHEN-00821" | Who made last change (person/system) |
| last_accessed | "2024-03-01T22:05:00Z" | Last read event (drives lifecycle) |
| access_count_lifetime | 247 | Total access events |
| access_count_30d | 12 | Recent activity indicator |
| version | "v14 (of 14 versions)" | Current version in history |
| dq_score | 98.7% | Latest DQ assessment result |
| last_dq_assessed | "2024-03-01" | DQ assessment currency |
| merge_history | ["MRG-20220114", "MRG-20231015"] | MPI merge events |
| source_record_count | 3 | How many source records merged into this golden record |

---

### Type 4: Lifecycle Metadata — Drives Automation

This is the most important type for automated lifecycle management. The policy engine reads these fields to fire archive, erasure, pseudonymization, and legal hold actions.

| Attribute | Example Value | Drives |
|---|---|---|
| jurisdiction_code | "SG" | Which retention policy applies |
| retention_policy_id | "SG-HEALTH-6Y" | Lookup into retention_policies table |
| retention_expiry_date | "2030-03-15" | Auto-calculated: created_at + retention_years |
| lifecycle_stage | "ACTIVE_USE" | Current stage in 7-stage model |
| storage_tier | "HOT" | Current storage tier |
| archival_scheduled_date | "2026-03-15" | When to move to COLD tier |
| purge_eligible_date | "2030-03-15" | Same as retention_expiry_date |
| legal_hold | FALSE | Freeze all lifecycle actions if TRUE |
| legal_hold_reason | null | Legal matter reference |
| legal_hold_initiated_by | null | Who set the hold |
| legal_hold_release_date | null | When hold lifted |
| erasure_requested | FALSE | GDPR/LGPD/DPDP erasure in motion |
| erasure_request_date | null | When request received |
| erasure_status | null | null/PENDING/COMPLETED/DEFERRED |
| erasure_defer_reason | null | Why erasure deferred (retention law, legal hold) |
| research_eligible | TRUE | Consent given for research processing |
| pseudonymized | FALSE | Has PHI been irreversibly pseudonymized |
| pseudonymization_date | null | When pseudonymization applied |
| destruction_certificate_id | null | Populated on physical purge |

---

## Metadata Lifecycle Action Mapping

| Trigger Condition | Action Fired |
|---|---|
| `last_accessed > 90d AND storage_tier = 'HOT'` | Migrate to WARM; notify steward |
| `last_accessed > 2yr AND storage_tier = 'WARM' AND legal_hold = FALSE` | Migrate to COLD; generate audit event |
| `archival_scheduled_date <= TODAY AND legal_hold = FALSE` | Migrate to ARCHIVE; set WORM |
| `erasure_requested = TRUE AND legal_hold = FALSE AND retention_expiry <= TODAY` | Run pseudonymize_phi(); cascade; notify patient |
| `legal_hold = TRUE` | BLOCK all DELETE and UPDATE operations; alert DGC |
| `research_eligible = TRUE AND consent INCLUDES RESEARCH AND pseudonymized = FALSE` | Copy to research pool with pseudonymization |
| `retention_expiry < TODAY AND legal_hold = FALSE AND erasure_status != PENDING` | Physical purge; generate destruction certificate |

---

## Metadata Catalog Capabilities

### Essential Capabilities

| Capability | Description | Why Critical |
|---|---|---|
| **Business Glossary** | Canonical definitions of terms | "Active patient" means different things in EHR vs. billing — one definition needed |
| **Data Lineage** | Visual graph: where data came from, where it goes | Compliance audits; impact analysis; trust |
| **Impact Analysis** | "What breaks if this schema changes?" | Prevent unplanned downstream failures |
| **Automated Harvesting** | Auto-scan source systems for technical metadata | Scale — 300 hospitals cannot be cataloged manually |
| **Policy Attachment** | Link retention policy + classification to dataset | Lifecycle automation reads from catalog |
| **Search & Discovery** | Business-term search, not SQL table search | Data stewards find data without knowing table names |
| **Data Profiling Integration** | DQ score visible in catalog per entity | One place to check data trust level |
| **FHIR Resource Integration** | Auto-catalog HL7 FHIR R4 resources | Healthcare standard metadata auto-populated |

### Catalog Tool Comparison

| Tool | Healthcare Fit | FHIR Support | MDM Integration | DQ Integration | Cloud Native |
|---|---|---|---|---|---|
| **Microsoft Purview** | 🟢 Strong | ✅ Azure Health Data Services | Via Informatica | Built-in scanning | Azure |
| **Collibra** | 🟢 Strong | ✅ Healthcare module | Native | Collibra DQ | Cloud-agnostic |
| **Informatica Axon** | 🟢 Strong | Partial | Native (Informatica MDM) | Informatica DQ | Cloud-agnostic |
| **Alation** | 🟡 Good | Growing | Partial | Via connectors | Cloud-agnostic |
| **Apache Atlas** | 🟡 Good | Custom connectors | Via plugin | Via Ranger | Self-managed |
| **Atlan** | 🟡 Growing | Growing | Partial | Via integrations | Cloud-agnostic |

---

## Active vs. Passive Metadata

| Type | How Collected | Examples | Use |
|---|---|---|---|
| **Passive** | Manually documented by humans | Business definitions, data owner assignments, policy attachments | Governance, trust, discovery |
| **Active** | Automatically harvested by catalog tools | Table schemas, row counts, access logs, DQ scores, query patterns | Operational management, lifecycle automation |

**Best practice:** Passive metadata defines intent; active metadata reflects reality. When they conflict — the active metadata is usually right.

---

## The Metadata Completeness Scorecard

A metadata catalog is only useful if metadata is actually populated. Track this:

| Metadata Type | Target Coverage | Minimum Acceptable |
|---|---|---|
| Business (owner, classification, definition) | ≥95% of all production entities | ≥80% |
| Technical (lineage, schema, encryption) | ≥99% of all production entities | ≥95% |
| Operational (access timestamps, DQ score) | Automated — 100% | 100% |
| Lifecycle (retention policy, expiry date, legal hold) | **100% of all PHI entities** | 100% |

**Lifecycle metadata must be 100% for PHI** — any PHI record without `retention_expiry_date` or `legal_hold` cannot be correctly managed by the policy engine. This is a compliance gap, not a data quality gap.
