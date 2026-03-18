# Reference: Data Platform Patterns

## Pattern Definitions

### Data Warehouse (Traditional)

**Characteristics:**
- Schema-on-write (fixed schema enforced at load)
- OLAP (Online Analytical Processing): optimized for read-heavy aggregations
- Structured data only (relational tables)
- High data quality (cleaned, deduplicated)
- Kimball dimensional modeling (Fact & Dimension tables)
- Example: Teradata, Snowflake (table-based), Azure Synapse Dedicated SQL

**Best For:**
- BI dashboards with fixed schema (accounting, billing)
- Structured EHR data only (demographics, encounters, diagnoses)
- <100GB datasets (no big data complexity)

**Not Good For:**
- ML (need raw data for feature engineering)
- Semi-structured data (HL7, FHIR, DICOM)
- Real-time streaming (latency too high)
- Audit trails (schema immutability hard)

---

### Data Lake (Raw Storage)

**Characteristics:**
- Schema-on-read (flexibility, discover schema later)
- OLTP + OLAP mixed (both transaction and analytics)
- Multi-format support (Parquet, JSON, CSV, Avro, DICOM)
- Raw data preserved (cheap storage)
- Data Vault or Kimball applied post-ingestion
- Example: Azure Data Lake Gen2, AWS S3, GCP Cloud Storage

**Best For:**
- Raw data preservation (audit compliance)
- ML (features extracted from raw data)
- Semi-structured data (HL7, FHIR, logs)
- Data exploration (sandbox for analysts)

**Not Good For:**
- BI dashboards on raw data (too slow, too raw)
- ACID compliance (Parquet alone lacks transactions)
- Time-travel queries (no versioning)

---

### Data Lakehouse (Recommended for Healthcare)

**Characteristics:**
- Hybrid: Data Lake + Data Warehouse
- ACID transactions (Delta Lake, Apache Iceberg)
- Schema-on-read (Bronze) + Schema-on-write (Silver/Gold)
- Time-travel (query any prior version, essential for HIPAA audit)
- Z-ordering for performance (optimize hot columns)
- Medallion architecture (Bronze → Silver → Gold)
- Example: Azure Databricks, Databricks on AWS/GCP

**Best For:**
- Healthcare (ACID + audit trail + FHIR + analytics + ML)
- 200M+ patient scale
- Real-time + batch hybrid
- Compliance-heavy environments

**Not Good For:**
- Simple BI-only (DW is simpler/cheaper)
- <100GB datasets (overhead not justified)
- Zero team Spark expertise (learning curve)

---

### Data Mesh (Emerging Pattern)

**Characteristics:**
- Domain-oriented ownership (Patient team owns patient data, Lab team owns lab data)
- Data as a product (each domain owns quality, SLA, contracts)
- Federated governance (decentralized but standards-based)
- Self-serve data platform (onboarding standardized)
- Example: Spotify, Intuit (internal); not yet off-the-shelf platforms

**Best For:**
- Large orgs (100+ data teams)
- Autonomous business domains
- Cross-functional ownership

**Not Good For:**
- <10 data teams (overhead)
- Centralized governance required (healthcare compliance)
- Greenfield projects (use Lakehouse first, Data Mesh later)

---

## Medallion Architecture Full Spec

### Bronze Zone

**Purpose:** Immutable raw landing zone

**Design:**
```
adls://bronze/
├── {source}/{country_code}/{year}/{month}/{day}/{hour}/
│   └── *.parquet (schema-on-read)
├── ehr/US/2026/03/18/ → EHR snapshot
├── lab/EU/2026/03/18/ → Lab results HL7
├── streaming/APAC/2026/03/18/10/ → Vitals from Event Hubs
└── quarantine/{failure_reason}/{timestamp}/ → Failed records
```

**Characteristics:**
- Append-only (never delete/overwrite)
- As-received format (HL7, JSON, Parquet)
- No schema enforced (schema-on-read)
- Retention: 90d hot, then archive per jurisdiction
- Access: Data Engineers only

**Governance:**
- Auto-catalog via Purview
- Data lineage tracked (source → Bronze path)
- No PII masking (raw data)

---

### Silver Zone

**Purpose:** Conformed, deduplicated, MDM golden records

**Design:**
```
adls://silver/
├── patient/golden_records/{country_code}/{year}/{month}/*.delta
├── encounter/normalized/{country_code}/{year}/{month}/*.delta
├── drug/golden_records/*.delta (global, no PHI)
├── facility/golden_records/*.delta (global, no PHI)
├── mpi/crosswalk/*.delta (global IDs, pseudonymized)
└── dq_logs/{domain}/{year}/{month}/*.delta
```

**Schema Pattern: Data Vault 2.0**
- Hub (stable keys): Patient, Encounter, Drug, Facility
- Link (relationships): Patient-Encounter, Patient-Drug
- Satellite (attributes, SCD Type 2): Patient_Profile, Encounter_Details

**Characteristics:**
- Delta Lake (ACID, time-travel, schema evolution)
- FHIR R4 normalized (LOINC codes, SNOMED CT)
- DQ gates enforced (Great Expectations)
- MDM golden records (dedup by MPI fingerprint)
- Partitioned by country_code (data residency)
- Access: Data Engineers + Scientists

**Governance:**
- Data contracts enforced (Purview)
- DQ SLAs per domain (patient completeness 99%)
- Audit trail (schema change history, DQ rule failures)

---

### Gold Zone

**Purpose:** Analytics-ready, de-identified, domain-specific

**Design:**
```
adls://gold/
├── clinical/ (Star Schema)
│   ├── fact_encounter/{country_code}/{year}/{month}/*.delta
│   ├── fact_lab_result/{country_code}/{year}/{month}/*.delta
│   ├── dim_patient/*.delta (SCD Type 2, effective-dated)
│   └── dim_date/ (temporal dimension)
├── financial/{country_code}/ (billing facts)
├── operational/{facility}/ (ops metrics)
└── population_health/ (global aggregates, no PHI)
```

**Schema Pattern: Star Schema (Kimball)**
- Fact tables (transactional events): Encounter, Lab, Medication
- Dimension tables (reference): Patient, Drug, Facility, Date

**Characteristics:**
- De-ID enforced (Safe Harbor or Expert Determination)
- No patient identifiers (only age group, region)
- Optimized for BI (Power BI, Tableau direct query)
- Partitioned by domain + date (parallelism)
- Access: Analysts, Clinicians (FHIR API), Executives, Researchers (IRB)

**Governance:**
- De-ID certification (regular audits)
- Access control (RBAC by facility/region)
- SLA: Refresh hourly (streaming) or daily (batch)

---

## Healthcare-Specific Medallion Rules

**Bronze → Silver:**
1. HL7 v2 parse (field validation)
2. FHIR R4 normalization (map to standard resources)
3. Patient dedup (MPI fingerprint matching)
4. DQ gates (7-dimension checks)
5. Jurisdiction tag (country_code partition)

**Silver → Gold:**
1. De-identification (Safe Harbor anonymization)
2. Aggregation (patient-level → facility-level)
3. Star Schema transformation
4. Slow Changing Dimension Type 2 (effective-dated)
5. Z-order optimization (patient_id, facility_id, date)

**PHI Rules:**
- Bronze: Raw (PHI present), country-code partition
- Silver: PHI present, country-code strict isolation, MPI golden records
- Gold: No PHI (de-ID only), can replicate globally

---

## Decision Tree: Which Pattern?

```
Do you need ACID transactions + audit trail?
  → YES: Lakehouse (Delta Lake)
    → Healthcare (compliance): Use Medallion pattern
    → ML + Analytics: Use Bronze (raw) + Gold (features)

  → NO: Is your data only structured relational?
    → YES: Data Warehouse (Snowflake, Synapse Dedicated)
    → NO: Data Lake (S3, ADLS)
       → Planning to add ACID later? → Pre-plan for Lakehouse migration

Do you have 100+ data teams?
  → YES: Consider Data Mesh (federated governance)
  → NO: Lakehouse + centralized governance is sufficient
```

---

## Summary Table

| Pattern | ACID | Time-Travel | Multi-Format | BI-Ready | ML-Ready | Cost |
|---------|------|------------|-------------|----------|----------|------|
| **Data Warehouse** | ✅ | ❌ | ❌ | ✅✅ | ❌ | $$ |
| **Data Lake** | ❌ | ❌ | ✅✅ | ❌ | ✅✅ | $ |
| **Lakehouse** | ✅ | ✅ | ✅ | ✅ | ✅ | $$ |
| **Data Mesh** | ✅ | ✅ | ✅ | ✅ | ✅ | $$$ |

**For NewLife Hospital:** Lakehouse (Medallion) is the clear choice.
