# Command: `/lifecycle-plan`

> Design a complete data lifecycle policy for an entity across one or more jurisdictions. Produces lifecycle stage definitions, storage tier assignments, metadata schema, and automation triggers.

## Usage

```
/lifecycle-plan <entity> [in <jurisdiction(s)>]
```

**Examples:**
- `/lifecycle-plan Patient health records in EU, US, China, India`
- `/lifecycle-plan Drug transaction records in Singapore`
- `/lifecycle-plan Employee HR data in Germany and Brazil`

---

## Step-by-Step Process

### Step 1 — Classify Entity and Sensitivity

| Question | Drives |
|---|---|
| Is this PHI / PII? | Encryption, residency, consent, erasure workflow |
| What jurisdictions? | Retention minimums (they vary enormously) |
| Is there a legal hold risk? | Must freeze lifecycle automation when hold is set |
| Is this research-eligible (with consent)? | Pseudonymization + research pool pathway |
| What's the expected access pattern over time? | Storage tier transitions and SLA definition |

---

### Step 2 — Map Jurisdiction-Specific Retention Requirements

**Always look up the exact retention requirement.** Do NOT assume uniform retention.

Key reference matrix → `../references/regulatory-matrix.md`

**Healthcare retention examples:**
| Jurisdiction | Adult Medical Records | Paediatric | Special Categories |
|---|---|---|---|
| USA (HIPAA) | 6 years from creation | Age 19 + 6yr | Medicare: 10yr |
| UK | 8 years | Until age 25 | Maternity: 25yr |
| Germany | 10 years | Until age 18 + 10yr | Pathology: 30yr |
| China | 30 years (inpatient) | Until age 18 + 30yr | — |
| India | 5–10 years | Until age 18 | Litigation: indefinite |
| Australia | 7 years | Until age 25 | Mental health: varies |
| Singapore | 6 years | Until age 21 | — |
| Brazil | 20 years | Until age 25 + 20yr | — |

**Rule:** Use the LONGEST applicable retention period as the minimum floor. When jurisdictions conflict, choose conservative (longer retention).

---

### Step 3 — Define the 7 Lifecycle Stages

For each stage, define: trigger, storage tier, access SLA, operations permitted.

| Stage | Trigger | Storage | Access SLA | Write | Delete | Notes |
|---|---|---|---|---|---|---|
| **1. Create** | Record first ingested | Hot | <200ms | ✅ | ✅ | MPI matching, DQ enrichment |
| **2. Enrich** | Within 24hr of create | Hot | <200ms | ✅ | ✅ | Golden record survivorship applied |
| **3. Active Use** | Record actively accessed | Hot (NVMe + cache) | <200ms | ✅ | ❌ | 99.99% availability SLA |
| **4. Inactive** | No access for 90+ days | Warm (SSD) | <2 sec | ❌ (read only) | ❌ | Physician on-demand access |
| **5. Archive** | Past 2 years inactive | Cold (object store) | <24 hr | ❌ | ❌ | Immutable after archive |
| **6. Deep Archive** | Past retention threshold | Archive/WORM | <72 hr | ❌ | ❌ | Regulatory compliance only |
| **7. Purge / Pseudonymize** | Retention expiry + no legal hold | Purge | N/A | ❌ | Destroy | Audit certificate generated |

**Special paths:**
- **Legal Hold** (any stage → frozen): All deletions/modifications blocked; WORM enforced; hold must be manually released by DGC
- **Research De-ID** (stage 3+ → parallel): Pseudonymize PHI; copy to analytics pool; original unaffected
- **GDPR Erasure** (any stage): Check legal hold → check retention floor → pseudonymize_phi() → cascade → notify patient

---

### Step 4 — Define the Metadata Schema

Every record that enters lifecycle management must carry these metadata attributes:

```yaml
# Identity
entity_type: "patient_master"
entity_id: "EID-9f3a2b..."           # pseudonymized enterprise ID
jurisdiction_code: "DE"              # ISO-3166 alpha-2

# Lifecycle Classification
data_classification: "PHI"           # Public/Internal/Confidential/Restricted
sensitivity_level: "HIGH"
storage_tier: "HOT"                  # HOT/WARM/COLD/ARCHIVE/PURGED
lifecycle_stage: "ACTIVE_USE"

# Retention Policy
retention_policy_id: "DE-HEALTH-10Y"
retention_expiry_date: "2034-11-15"  # auto-calculated on create
legal_hold: false
legal_hold_reason: null
legal_hold_initiated_by: null
legal_hold_initiated_date: null

# Erasure
erasure_requested: false
erasure_request_date: null
erasure_status: null                 # null/PENDING/COMPLETED/DEFERRED
erasure_defer_reason: null

# Research
research_eligible: true             # consent given for research processing
pseudonymized: false
pseudonymization_date: null

# Timestamps
created_at: "2024-03-15T14:32:00Z"
last_accessed: "2024-11-01T09:14:00Z"
archival_scheduled_date: "2026-03-15"
purge_eligible_date: "2034-11-15"

# Audit
record_version: 14
dq_score: 98.7
last_dq_assessed: "2024-11-01"
```

---

### Step 5 — Define Automation Triggers (Policy Engine Rules)

```sql
-- TRIGGER 1: Warm transition (>90 days since last access)
IF last_accessed < NOW() - INTERVAL '90 days'
   AND storage_tier = 'HOT'
   AND lifecycle_stage = 'ACTIVE_USE'
THEN
   SET lifecycle_stage = 'INACTIVE'
   SET storage_tier = 'WARM'
   CALL migrate_to_warm(entity_id)
   NOTIFY data_steward

-- TRIGGER 2: Cold archive (>2 years inactive)
IF last_accessed < NOW() - INTERVAL '2 years'
   AND storage_tier = 'WARM'
   AND legal_hold = FALSE
THEN
   SET lifecycle_stage = 'ARCHIVE'
   SET storage_tier = 'COLD'
   CALL migrate_to_cold(entity_id)
   INSERT INTO audit_log(entity_id, action='ARCHIVED', timestamp=NOW())
   NOTIFY data_steward

-- TRIGGER 3: GDPR erasure (consented + eligible)
IF erasure_requested = TRUE
   AND legal_hold = FALSE
   AND retention_expiry_date < TODAY
THEN
   CALL pseudonymize_phi(entity_id)
   SET erasure_status = 'COMPLETED'
   SET pseudonymized = TRUE
   CASCADE TO downstream_systems
   INSERT INTO audit_log(entity_id, action='GDPR_ERASED', timestamp=NOW())
   NOTIFY patient_portal(entity_id, message='erasure_complete')

-- TRIGGER 4: Legal hold freeze
IF legal_hold = TRUE
THEN
   BLOCK all DELETE and UPDATE operations
   SET storage_tier = storage_tier + '_LOCKED'
   FLAG in metadata_catalog
   NOTIFY DGC

-- TRIGGER 5: Research de-identification
IF research_eligible = TRUE
   AND consent_status INCLUDES 'RESEARCH'
   AND pseudonymized = FALSE
THEN
   CALL pseudonymize_phi(entity_id)
   COPY to research_analytics_pool
   SET pseudonymized = TRUE
   SET research_copy_created_date = TODAY
```

---

### Output Format

```markdown
## Lifecycle Plan: [Entity] in [Jurisdictions]

### Retention Summary
| Jurisdiction | Min Retention | Policy ID | Expiry Formula |
|---|---|---|---|

### Lifecycle Stage Definitions
[table: stage → trigger → storage → SLA → operations]

### Metadata Schema
[YAML block with all required fields]

### Automation Triggers
[SQL/pseudo-code for all 5+ triggers]

### Edge Cases Handled
- Legal hold pathway
- GDPR/erasure pathway
- Research de-ID pathway

### Highest-Risk Assumption
[What could break this lifecycle design]

### Cost Estimate (optional)
[Hot/Warm/Cold storage cost differential at estimated data volume]
```
