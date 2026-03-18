# Data Lifecycle & Tiered Storage Reference

Core patterns for the `/lifecycle-plan` command.

---

## The 7 Data Lifecycle Stages

| Stage | Trigger | Description |
|---|---|---|
| **1. Create** | First ingest from source | Record ingested; DQ profiling runs; MPI matching; metadata assigned |
| **2. Enrich** | Within 24hr of create | Golden record survivorship; DQ rules applied; consent registered; enterprise ID assigned |
| **3. Active Use** | Record is actively accessed | Clinical care access; FHIR API served; real-time DQ monitoring |
| **4. Inactive** | No access for 90+ days | Post-discharge; available on-demand; storage tier transitions from Hot to Warm |
| **5. Archive** | Inactive for 2+ years | Long-term compliance retention; read-only; storage tier transitions to Cold |
| **6. Deep Archive** | Past 7+ year mark | Regulatory archive only; WORM immutable; no routine access |
| **7. Purge / Pseudonymize** | Retention expiry + legal_hold=FALSE | PHI pseudonymized or physically deleted; audit certificate generated |

**Special parallel paths:**
- **Legal Hold** (any stage): All modifications/deletions frozen; WORM enforced; hold overrides ALL lifecycle automation
- **Research De-ID** (stage 3+): PHI pseudonymized; copy to research/analytics pool; original record unaffected
- **GDPR Erasure** (any stage): Patient-initiated; check legal hold → check retention floor → pseudonymize → cascade → notify

---

## Tiered Storage Architecture

### Hot Tier — Active Clinical Data

**Duration:** 0–90 days (adjust by access pattern)

| Property | Specification |
|---|---|
| Storage Type | NVMe SSD + in-memory cache (Redis/Memcached) |
| Access SLA | <200ms (P99) |
| Availability | 99.99% (4.3 min downtime/month) |
| Replication | Active-active across 2 availability zones |
| Encryption | AES-256 at rest; TLS 1.3 in transit |
| Access Pattern | Real-time FHIR R4 API reads and writes |
| Cost | High ($$$) |
| Cloud Examples | Azure Premium SSD + Azure Cache for Redis; AWS io2 + ElastiCache |

**Trigger to warm:** last_accessed > 90 days AND lifecycle_stage = 'ACTIVE_USE'

### Warm Tier — Recent History

**Duration:** 90 days – 2 years

| Property | Specification |
|---|---|
| Storage Type | Standard SSD |
| Access SLA | <2 seconds |
| Availability | 99.9% |
| Replication | Single region with backup |
| Access Pattern | On-demand physician lookup, referral checks, continuity of care |
| Cost | Medium ($$) |
| Cloud Examples | Azure Standard SSD; AWS gp3 |

**Trigger to cold:** last_accessed > 2 years AND legal_hold = FALSE

### Cold Tier — Long-Term Retention

**Duration:** 2–7 years

| Property | Specification |
|---|---|
| Storage Type | Object storage (Cool/Infrequent Access) |
| Access SLA | <24 hours |
| Availability | 99.9% |
| Access Pattern | Legal access, audit, reactivation if patient returns |
| Operations | Read-only |
| Cost | Low ($) |
| Cloud Examples | Azure Blob Cool; AWS S3 IA; GCP Nearline |

**Trigger to archive:** archival_scheduled_date <= TODAY AND legal_hold = FALSE

### Archive / Deep Archive Tier — Regulatory Compliance

**Duration:** 7–30+ years (jurisdiction-dependent)

| Property | Specification |
|---|---|
| Storage Type | WORM object storage / tape archive |
| Access SLA | <72 hours (retrieval on request) |
| Immutability | WORM (Write Once Read Many) — no modification or deletion |
| Access Pattern | Regulatory audit only; court-ordered retrieval |
| Audit Certificate | Generated on archive entry |
| Cost | Very Low (¢/GB/month) |
| Cloud Examples | Azure Archive; AWS S3 Glacier Deep Archive; GCP Archive |

### Research / Analytics Pool — Parallel Tier

**Duration:** Indefinite

| Property | Specification |
|---|---|
| Data State | De-identified / pseudonymized (no PHI) |
| Storage Type | Columnar analytics store |
| Access Pattern | Batch analytics, ML model training, population health research |
| PHI | None — irreversible pseudonymization applied |
| Access | Research analysts with research consent verification |
| Cloud Examples | Azure Synapse; Databricks Delta Lake; Snowflake; BigQuery |

---

## Metadata-Driven Policy Engine

**The core principle:** At 100M+ records, you cannot manually decide what happens to each record. The policy engine reads metadata attributes and fires automated actions.

### Required Metadata Attributes (on every PHI record)

```yaml
# Residency and retention
jurisdiction_code: "DE"                    # ISO-3166 alpha-2
retention_policy_id: "DE-HEALTH-10Y"       # lookup key into retention policy table
retention_expiry_date: "2034-09-12"        # auto-calculated: created_at + retention_period

# Lifecycle state
lifecycle_stage: "ACTIVE_USE"              # CREATE / ENRICH / ACTIVE_USE / INACTIVE / ARCHIVE / DEEP_ARCHIVE / PURGED
storage_tier: "HOT"                        # HOT / WARM / COLD / ARCHIVE / RESEARCH / PURGED

# Legal status
legal_hold: false
legal_hold_reason: null
legal_hold_initiated_by: null
legal_hold_initiated_date: null
legal_hold_release_date: null

# Erasure
erasure_requested: false
erasure_request_date: null
erasure_status: null                       # null / PENDING / COMPLETED / DEFERRED
erasure_defer_reason: null

# Research eligibility
research_eligible: true
pseudonymized: false
pseudonymization_date: null

# Access tracking
last_accessed: "2024-11-01T09:14:00Z"
access_count_30d: 12
archival_scheduled_date: "2026-09-12"     # calculated: created_at + 2yr
```

### Retention Policy Lookup Table

```sql
CREATE TABLE retention_policies (
  policy_id          VARCHAR PRIMARY KEY,    -- e.g., "DE-HEALTH-10Y"
  jurisdiction_code  CHAR(2),                -- ISO-3166 alpha-2
  entity_type        VARCHAR,                -- patient_master / drug / lab_result
  record_type        VARCHAR,                -- adult / paediatric / mental_health / maternity
  retention_years    INT,                    -- minimum retention in years
  retention_basis    VARCHAR,                -- law or regulation driving this
  paediatric_rule    VARCHAR,                -- e.g., "until_age_18_plus_10yr"
  special_category   VARCHAR,                -- pathology / oncology / maternity
  effective_date     DATE,
  notes              TEXT
);

-- Example rows
INSERT INTO retention_policies VALUES
  ('US-HIPAA-6Y',    'US', 'patient_master', 'adult',       6,  'HIPAA 45 CFR 164.530', 'until_19_plus_6', null, '1996-04-14', 'State laws may extend'),
  ('DE-HEALTH-10Y',  'DE', 'patient_master', 'adult',       10, 'MBO-Ä §10',            'until_18_plus_10', 'pathology:30yr', '2004-01-01', null),
  ('CN-HEALTH-30Y',  'CN', 'patient_master', 'inpatient',   30, 'China Health Records Mgmt Reg', 'until_18_plus_30', null, '2013-01-01', null),
  ('AU-HEALTH-7Y',   'AU', 'patient_master', 'adult',       7,  'State legislation varies', 'until_25', 'mental_health:varies', '1988-01-01', null);
```

### Automation Trigger Pseudocode

```sql
-- Run daily at 02:00 UTC for each jurisdiction node

-- 1. Warm transition
UPDATE patient_records
SET lifecycle_stage = 'INACTIVE', storage_tier = 'WARM',
    storage_migration_date = TODAY
WHERE last_accessed < NOW() - INTERVAL '90 days'
  AND storage_tier = 'HOT'
  AND legal_hold = FALSE;

-- 2. Cold archive
UPDATE patient_records
SET lifecycle_stage = 'ARCHIVE', storage_tier = 'COLD',
    archival_date = TODAY
WHERE last_accessed < NOW() - INTERVAL '2 years'
  AND storage_tier = 'WARM'
  AND legal_hold = FALSE;
-- Then: CALL migrate_to_cold_storage(record_ids); INSERT INTO audit_log;

-- 3. GDPR erasure (check daily)
FOR EACH record WHERE erasure_requested = TRUE
  AND legal_hold = FALSE
  AND retention_expiry_date <= TODAY:
    CALL pseudonymize_phi(record_id)    -- irreversible
    SET erasure_status = 'COMPLETED'
    SET pseudonymized = TRUE
    CALL cascade_to_downstream(record_id)
    CALL notify_patient_portal(record_id)
    INSERT INTO immutable_audit_log(action='GDPR_ERASED', ...)

-- 4. Research de-identification
FOR EACH record WHERE research_eligible = TRUE
  AND consent_status INCLUDES 'RESEARCH'
  AND pseudonymized = FALSE
  AND storage_tier IN ('WARM', 'COLD'):
    CALL pseudonymize_copy_to_research_pool(record_id)
    SET research_pool_date = TODAY
```

---

## Legal Hold Architecture

Legal hold overrides ALL lifecycle automation. When activated:

1. `legal_hold = TRUE` set by DGC or Legal team
2. Policy engine reads `legal_hold` flag before EVERY lifecycle action → blocks if TRUE
3. WORM storage enforced for affected records — technical deletion impossible
4. Metadata catalog flags asset as "LEGAL HOLD — NO MODIFICATION"
5. Separate legal hold index maintained for discovery

**Legal hold release:**
- Only DGC + Legal Counsel can release
- Release triggers review of all pending lifecycle actions (archival, erasure) that were deferred
- Audit log records who released, when, for what reason

---

## Storage Cost Model (Indicative)

| Tier | Cost (indicative) | 200M records at 5KB each | Annual cost |
|---|---|---|---|
| Hot (NVMe SSD) | ~$0.20/GB/month | 1TB | ~$2,400/yr |
| Warm (Standard SSD) | ~$0.05/GB/month | 1TB | ~$600/yr |
| Cold (Object storage) | ~$0.01/GB/month | 1TB | ~$120/yr |
| Archive (Glacier/Archive) | ~$0.001/GB/month | 1TB | ~$12/yr |
| Research (Columnar) | ~$0.023/GB/month | De-ID, 0.5KB/record → 100GB | ~$28/yr |

**Key insight:** Moving 80% of records to Cold/Archive (typical for healthcare — most patients are not currently active) reduces storage cost by ~20× while maintaining full compliance. This is the business case for lifecycle automation.
