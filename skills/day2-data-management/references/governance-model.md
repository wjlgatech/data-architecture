# Data Governance Framework Reference

Core governance patterns for the `/governance-check` command.

---

## Governance Hierarchy (Accenture Reference Model)

```
EGC — Executive Governance Council
  └── DGC — Data Governance Council
        └── Data Owners (by domain)
              └── Data Stewards (by entity/region)
                    └── IT / Architecture / Engineering
                          └── Data Producers + Consumers
```

### EGC — Executive Governance Council
**Who:** CEO, CMIO/CDO, CIO, Chief Legal Officer, CFO, CISO
**Mandate:** Set enterprise data strategy; approve major governance policies; escalation backstop
**Cadence:** Quarterly reviews; ad hoc for material incidents
**Owns:** Data classification standards; breach notification thresholds; legal hold authorization

### DGC — Data Governance Council
**Who:** Chief Data Officer (lead), 4 Regional Governance Leads (EU/US/APAC/MEA), DQ Lead, Compliance Lead
**Mandate:** Operational governance; enforce policies; monthly DQ scorecard review; incident triage
**Cadence:** Monthly (standard); weekly (incident mode)
**Owns:** MDM entity governance; DQ SLAs; steward appointment; data access policy

### Data Owners (Business Domain)
**Who:** Business domain executives — CMIO (clinical), Chief Pharmacist (drug), CFO (financial), CHRO (HR)
**Mandate:** Accountable for quality and fitness-for-purpose of their domain's data
**Cadence:** Monthly DQ review with their Data Stewards
**Key authority:** Define DQ thresholds for their domain; approve major schema changes

**Rule:** Every MDM entity must have exactly one named Business Data Owner. "The data team" is not an acceptable owner.

### Data Stewards (Operational)
**Who:** Named individuals (clinical data analysts, MDM specialists, compliance analysts)
**Types:**
- **MDM Stewards**: Handle record merges/unmerges, entity matching, MPI decisions
- **DQ Stewards**: Monitor DQ scorecard, manage DQ incidents, drive remediation
- **Clinical Stewards**: Domain experts (pharmacists, clinicians) who validate clinical data rules
- **Compliance/Security Stewards**: Manage consent, erasure requests, audit trails

**Cadence:** Daily DQ monitoring; resolve incidents within 5 business days

---

## Data Classification Framework

| Level | Definition | Examples | Access Default | Encryption |
|---|---|---|---|---|
| **Public** | Intentionally public | Reference codes, anonymized statistics | Open | None required |
| **Internal** | For authenticated employees only | Operational dashboards, KPIs, facility capacity | Authenticated employee | In transit |
| **Confidential** | PHI / PII — regulated | Patient records, physician credentials, financial | RBAC + ABAC + audit | At rest + in transit |
| **Restricted** | Highest sensitivity — elevated risk | Biometric data, mental health, genomic, HIV status | Need-to-know + enhanced audit | Field-level + at rest + in transit |

**Classification rules:**
- Classification must be assigned at data asset creation time (before go-live)
- Classification metadata stored on every table/dataset/field
- Restricted data requires separate approval workflow for access
- Classification review annually or on material change to data scope

---

## Access Control Matrix — RBAC + ABAC

### RBAC (Role-Based Access Control)

Standard roles for healthcare data platform:

| Role | Demographics | Clinical Records | Billing/Finance | Analytics (de-ID) | MDM Admin |
|---|---|---|---|---|---|
| Attending Physician | ✅ Assigned patients | ✅ Assigned patients | ❌ | ✅ Read | ❌ |
| Nurse / Allied Health | ✅ Assigned ward | ✅ Treatment plan only | ❌ | ❌ | ❌ |
| Hospital Admin | ✅ Basic only | ❌ | ✅ Full | ✅ Operational KPIs | ❌ |
| Data Steward | ✅ Full (governance tasks) | 🔍 Metadata only | ❌ | ✅ Full | ✅ Merge/DQ |
| Research Analyst | ❌ | ✅ De-identified only | ❌ | ✅ Full (de-ID) | ❌ |
| Patient (self-service) | ✅ Own data only | ✅ Own records (read) | ✅ Own billing | ❌ | ❌ |
| Break-Glass Emergency | ✅ Any patient | ✅ Any patient | ❌ | ❌ | ❌ |
| MDM Platform Admin | ✅ Full (platform) | 🔍 Metadata only | ❌ | ✅ Full | ✅ Full |

### ABAC (Attribute-Based Access Control)

Access decisions additionally conditioned on data attributes:

```
PERMIT access IF:
  user.role = 'PHYSICIAN'
  AND user.facility_id IN record.treating_facility_ids
  AND record.jurisdiction = user.licensed_jurisdiction
  AND record.data_classification IN ('Internal', 'Confidential')
  AND patient.consent_status INCLUDES 'TREATMENT'
  AND NOT record.legal_hold = TRUE (for write operations)

DENY ALWAYS:
  user.role = 'RESEARCH_ANALYST' AND record.pseudonymized = FALSE
  user.jurisdiction = 'US' AND record.jurisdiction = 'EU' (cross-boundary PHI)
  record.data_classification = 'Restricted' AND NOT user.has_restricted_approval
```

### Break-Glass Emergency Access

**Policy:** Any physician can access any patient in an emergency. Clinical safety overrides normal access controls.

**Technical implementation:**
1. Physician clicks "Emergency Access" (break-glass button)
2. Access granted immediately — no approval gate
3. Access event: logged to immutable WORM audit trail with break_glass=TRUE flag
4. Event escalated to DGC queue for next-business-day review
5. Patient notified within 24 hours that emergency access occurred
6. Physician must submit justification within 48 hours (integrated into clinical note)

---

## RACI Matrix — Key Governance Activities

| Activity | EGC | DGC | Data Owner | Data Steward | IT/Architecture |
|---|---|---|---|---|---|
| Define enterprise data governance policies | **A** | **R** | C | C | I |
| Approve MDM patient record merge | I | **A** | C | **R** | I |
| Define DQ rules for clinical data | I | **A** | **R** | **R** | C |
| Respond to GDPR erasure request | I | **A** | C | **R** | **R** |
| Data breach notification (external) | **A** | **R** | I | I | **R** |
| Onboard new hospital to MDM | I | **A** | C | **R** | **R** |
| Monthly DQ scorecard review | I | **A** | **R** | **R** | I |
| Approve bulk MDM operations (>100 records) | **A** | **R** | C | C | I |
| Define data access roles and permissions | I | **A** | C | **R** | **R** |
| Privacy Impact Assessment for new data use | **A** | **R** | C | C | I |
| Annual governance policy review | **A** | **R** | C | C | I |

**Legend:** R = Responsible · A = Accountable · C = Consulted · I = Informed

**RACI rules:**
- Exactly ONE A per row (accountability cannot be shared)
- R can have multiple people/teams
- Never have a row with no R (someone must do the work)

---

## Core Governance Policies

### Data Ownership Policy
- Every MDM entity has a named Business Data Owner before go-live
- Data Owners are business roles (CMIO, CFO) — never IT
- Data Owner appointment documented in metadata catalog
- Annual review: confirm owner is still appropriate

### DQ SLA Policy
| Entity Type | Completeness SLA | Incident SLA | Escalation |
|---|---|---|---|
| Clinical (patient, drug) | ≥99% | 5 business days | DGC if >10 days |
| Operational (facility, provider) | ≥96% | 10 business days | DGC if >20 days |
| Reference codes | 100% | 2 business days | Immediate DGC |
| Financial/Admin | ≥95% | 10 business days | DGC if >20 days |

### Data Retention Policy
- Minimum retention: jurisdiction-specific (see `regulatory-matrix.md`)
- Legal hold capability: must freeze all deletion/modification for any entity
- `legal_hold` metadata flag must be checked before ANY deletion operation
- Legal hold release: requires DGC approval + legal counsel sign-off

### Third-Party Data Sharing Policy
- US: Business Associate Agreement (BAA) required before any PHI sharing
- EU: Data Processing Agreement (DPA) under GDPR required
- All vendors: contractual DQ and security standards (minimum as stringent as internal)
- Third-party access reviewed annually; access terminated within 5 business days of contract end

### Breach Notification Policy
| Notification Target | Timeframe | Owner |
|---|---|---|
| Internal CISO | 4 hours from discovery | CISO / Security Ops |
| GDPR Data Protection Authority | 72 hours from awareness | DPO |
| HIPAA HHS Office for Civil Rights | 60 days from discovery | Compliance Lead |
| Affected individuals (GDPR) | Without undue delay (≤30 days) | DPO |
| Affected individuals (HIPAA) | 60 days | Compliance Lead |
| Media (HIPAA breach >500 in a state) | 60 days | Legal + Comms |

---

## Metadata Catalog Requirements

A mature data governance program requires a metadata catalog as the system of record for all data assets.

### Must-Have Catalog Capabilities

| Capability | Purpose |
|---|---|
| Business glossary | Canonical definitions of terms (what does "active patient" mean?) |
| Data lineage | Where did this data come from? What systems does it feed? |
| Impact analysis | If Drug Master schema changes, what downstream systems break? |
| Automated metadata harvesting | Scan source systems and auto-populate technical metadata |
| Policy attachment | Link retention policy + data classification to every dataset |
| Search and discovery | Data stewards find datasets by business term, not table name |
| FHIR R4 integration | Healthcare resources auto-cataloged via FHIR metadata |

### Recommended Tools

| Tool | Healthcare Fit | Strengths | Weaknesses |
|---|---|---|---|
| **Microsoft Purview** | 🟢 Strong | HIPAA/Azure native; FHIR integration; DLP + lineage | Best when Azure-committed |
| **Collibra** | 🟢 Strong | Healthcare vertical module; DQ + catalog integrated | Higher licensing cost |
| **Informatica Axon** | 🟢 Strong | MDM + catalog combo; proven at large scale | Complex to implement |
| **Alation** | 🟡 Good | Strong DQ; growing healthcare presence | Less MDM-native |
| **Apache Atlas** | 🟡 Good | Open source; solid lineage | Needs security hardening for PHI |
