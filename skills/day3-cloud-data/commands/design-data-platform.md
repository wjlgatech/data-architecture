# Command: /design-data-platform

Design a Medallion lakehouse architecture with Bronze/Silver/Gold zones, schema patterns, MDM approach, and storage tiering.

## 5-Step Data Platform Design

### 1. CLASSIFY Data by Type

**Clinical Data Classification:**

| Data Type | Format | Source | Volume Estimate | Latency | Azure Service |
|-----------|--------|--------|-----------------|---------|---------------|
| **EHR Transactions** | Structured (CSV, JSON) | Epic, Cerner | 2M records/day | 4–24h batch | ADF + ADLS |
| **HL7 Messages** | Semi-structured text | Lab, Pharmacy, ADT | 500K–2M msgs/day | 30 sec streaming | Event Hubs + Spark |
| **FHIR Bundles** | JSON (R4 standard) | Modern EHRs | 100K–500K/day | On-event | FHIR Connector |
| **DICOM Images** | Binary + XML metadata | PACS (radiology) | 1–10M objects/year | Hourly batch | Blob Storage + FHIR DICOM |
| **Unstructured Notes** | Text (clinical documentation) | EMR discharge summaries | 10K–100K/day | Daily batch | ADLS + NLP |
| **IoMT / Vitals** | Time-series streams | Bedside monitors, wearables | 1M+ events/min | <5 sec streaming | IoT Hub + Event Hubs |
| **Reference Data** | Lookup tables | ICD-10, LOINC, RxNorm, SNOMED | 1M+ codes | Quarterly | ADF + ADLS |

**Data Residency Classification:**
- **PHI (Protected Health Information):** Patient name, DOB, MRN, address, diagnoses, medications. Must stay in jurisdiction (country-code partitioned)
- **Sensitive Non-PHI:** Facility IDs, provider names (can be global)
- **De-Identified:** Safe Harbor anonymized patient records (can replicate globally)
- **Public:** Population health aggregates, anonymized research data (can replicate globally)

---

### 2. CHOOSE Pattern: DW vs Lake vs Lakehouse

**Decision Matrix:**

| Criterion | Data Warehouse | Data Lake | Lakehouse (Recommended) |
|-----------|-----------------|-----------|------------------------|
| **Schema Enforcement** | Strict (schema-on-write) | Flexible (schema-on-read) | **Hybrid: Delta Lake + schema evolution** |
| **Data Quality** | High (enforced) | Variable (discovered) | **High (DQ gates at ingest)** |
| **Speed to Insight** | Days (ETL pipeline) | Hours (explore raw) | **Minutes (conformed + analytics tables)** |
| **ML Readiness** | No (BI-only) | Yes (raw data for features) | **Yes (Silver features + Gold analytics)** |
| **Audit Trail** | Limited | Limited | **Yes (Delta time-travel, schema versioning)** |
| **Cost** | Higher (curated storage) | Lower (cheap storage) | **Medium (tiered + optimized)** |
| **Use Case** | Billing dashboards | Data exploration | **FHIR normalization + BI + ML + real-time** |

**When NOT to use Lakehouse:**
- Simple BI-only workload (<5 analysts, fixed reports) → Use standard DW (simpler, cheaper)
- No ML use case required → Pure DW sufficient
- Scale <100GB → Overhead of Delta Lake not justified
- No compliance auditing → Plain Parquet + Spark sufficient

**For NewLife Hospital:** Lakehouse is **mandatory** because:
- 200M patients (big data)
- 90+ jurisdictions (complexity)
- Real-time care (streaming) + analytics (batch)
- FHIR normalization required (semi-structured)
- HIPAA audit trail (Delta time-travel)
- Clinical AI/ML (features in Silver)

---

### 3. DESIGN Medallion Layers

### Bronze Zone — Raw Landing

**Purpose:** Immutable raw data as-received from source systems

**Folder Structure:**
```
adls://newlife-datalake/bronze/
├── ehr/{country_code}/{source_system}/{year}/{month}/{day}/{hour}/
│   └── *.parquet (raw EHR extracts, as-received schema)
├── lab/{country_code}/{year}/{month}/{day}/
│   └── *.parquet (LIS results, HL7 ORU parsed to columnar)
├── imaging/{country_code}/{modality}/{year}/{month}/{day}/
│   └── metadata.json (DICOM refs only; images in blob storage)
├── streaming/{country_code}/{source}/{year}/{month}/{day}/{hour}/
│   └── *.parquet (checkpointed from Event Hubs; Databricks Streaming)
├── quarantine/{reason}/{timestamp}/
│   └── *.json (failed records; Data Steward review queue)
└── metadata/
    └── ingestion_logs/ (ADF/Databricks run logs, errors)
```

**Schema Strategy:** None enforced (schema-on-read)
- Data arrives as-is from source
- Auto-schema discovery via Purview
- Late data can be appended without schema changes

**Retention Policy:**
- Hot (ADLS Hot tier): 0–30 days
- Cool (ADLS Cool tier): 30–90 days
- Archive: 1–7 years per jurisdiction (GDPR 7-year right to be forgotten, HIPAA 6-year retention)
- Delete: >7 years (unless legal hold)

**Access Controls:**
- Read: Data Engineers only (via RBAC + Private Link)
- Write: ADF/Databricks pipelines only (via Managed Identity)
- Analysts: NO direct access to Bronze (no PHI at ingest scope level)

**Key Principle:** NEVER modify raw records — append-only data lake

---

### Silver Zone — Conformed & MDM

**Purpose:** Cleaned, validated, FHIR-normalized data with master data records

**Folder Structure:**
```
adls://newlife-datalake/silver/
├── patient/
│   ├── golden_records/{country_code}/{year}/{month}/
│   │   └── *.delta (MPI golden records; deduped by fingerprint)
│   └── encounters/{country_code}/{year}/{month}/
│       └── *.delta (one record per visit; linked to patient MPI)
├── drug/
│   ├── golden_records/
│   │   └── *.delta (global drug master; RxNorm normalized)
│   └── orders/{country_code}/{year}/{month}/
│       └── *.delta (medication orders linked to drug master)
├── facility/
│   ├── golden_records/
│   │   └── *.delta (global facility master)
│   └── operations/{facility_id}/{year}/{month}/
│       └── *.delta (bed occupancy, staffing)
├── mpi/
│   ├── crosswalk/ (global)
│   │   └── *.delta (maps hospital_patient_id → global_patient_id)
│   └── dedup_logs/ (audit trail)
│       └── *.delta (which records were merged, why, timestamp)
├── observation/
│   ├── labs/{country_code}/{year}/{month}/
│   │   └── *.delta (lab results; LOINC-coded)
│   ├── vitals/{country_code}/{year}/{month}/
│   │   └── *.delta (streaming vitals; time-series)
│   └── imaging/{country_code}/{modality}/{year}/{month}/
│       └── *.delta (DICOM report refs; metadata + images in blob)
├── dq_logs/
│   ├── {domain}/{year}/{month}/
│   │   └── *.delta (Great Expectations DQ rule results, failures)
│   └── quarantine_review/ (Data Steward handoff)
└── metadata/
    └── lineage_events/ (Spark Delta events, schema changes)
```

**Schema Strategy:** Data Vault 2.0 Hubs & Links
- **Hubs:** Patient, Encounter, Drug, Facility, Provider, Lab (dimensions stable, no versioning)
- **Links:** Encounter-Drug, Patient-Allergy (relationships)
- **Satellites:** Patient_Profile (slowly changing dimensions, effective-dated)

**Example Silver Schema (Data Vault 2.0):**

```sql
-- Hub: Patient (stable key, global)
CREATE TABLE silver.hub_patient (
  patient_key BIGINT PRIMARY KEY,  -- surrogate key (global)
  patient_id STRING,              -- logical key (EHR-specific MRN)
  load_date DATE,
  record_source STRING,
  source_system STRING
) USING DELTA
PARTITIONED BY (source_system);

-- Hub: Encounter
CREATE TABLE silver.hub_encounter (
  encounter_key BIGINT PRIMARY KEY,
  encounter_id STRING,
  load_date DATE,
  record_source STRING,
  source_system STRING
) USING DELTA;

-- Link: Patient-Encounter
CREATE TABLE silver.link_patient_encounter (
  patient_key BIGINT,
  encounter_key BIGINT,
  link_key BIGINT PRIMARY KEY,
  load_date DATE,
  record_source STRING
) USING DELTA;

-- Satellite: Patient_Profile (SCD Type 2 with effective dates)
CREATE TABLE silver.sat_patient_profile (
  patient_key BIGINT,
  dob DATE,
  gender STRING,
  address STRING,
  country_code STRING,
  effective_from DATE,
  effective_to DATE,
  load_date DATE,
  record_source STRING
) USING DELTA
PARTITIONED BY (country_code, effective_from);
```

**MDM & Golden Records:**
- **MPI (Master Patient Index):** Probabilistic matching (Levenshtein distance on name, DOB, address). If confidence > 95%, merge into one golden record.
- **Drug Master:** RxNorm normalization. Map hospital-specific drug codes → NDC → RxNorm.
- **Facility Master:** Dedup hospitals (consolidate Epic 8000 and Cerner 3500 if same facility).

**DQ Framework (7 Dimensions):**
1. **Completeness:** Required fields present (MRN, DOB, Gender must be non-null)
2. **Accuracy:** Values match known domains (Gender in {M, F, O, U})
3. **Conformance:** Format correct (DOB as DATE, MRN as STRING)
4. **Consistency:** No conflicts (patient can't have two different DOBs)
5. **Timeliness:** Data arrived within SLA (EHR records within 24h)
6. **Uniqueness:** No duplicates within a jurisdiction
7. **Validity:** Values pass business logic (Encounter end_date > start_date)

**Great Expectations Rules (Example):**
```python
# Completeness
expect_column_values_to_not_be_null(column="patient_id")
expect_column_values_to_not_be_null(column="date_of_birth")

# Conformance
expect_column_values_to_match_strftime_format(column="date_of_birth", strftime_format="%Y-%m-%d")

# Uniqueness per jurisdiction
expect_column_values_to_be_unique(column="patient_id", query_filter="WHERE country_code = 'US'")

# Validity
expect_column_values_to_be_greater_than(column="encounter_end", value="encounter_start")
```

**Access Controls:**
- Read: Data Engineers, Data Scientists, Domain Stewards (by country_code RBAC)
- Write: Ingestion pipelines only (ADF, Databricks Streaming)
- Analysts: NO direct Silver read (must go via Gold tables)

**Key Principle:** Only golden records leave Silver; no PHI to Gold without governance approval

---

### Gold Zone — Analytics-Ready & De-Identified

**Purpose:** Aggregated, de-identified, domain-specific analytical tables

**Folder Structure:**
```
adls://newlife-datalake/gold/
├── clinical/
│   ├── fact_encounter/ (star schema center)
│   │   └── {country_code}/{year}/{month}/*.delta
│   ├── fact_lab_result/
│   │   └── {country_code}/{year}/{month}/*.delta
│   ├── fact_medication_administration/
│   │   └── {country_code}/{year}/{month}/*.delta
│   ├── dim_patient/ (SCD Type 2: slowly changing)
│   ├── dim_drug/ (RxNorm reference)
│   ├── dim_facility/ (hospital reference)
│   └── dim_date/ (temporal dimension)
├── financial/{country_code}/
│   ├── fact_claim/ (billing fact table)
│   ├── fact_revenue/ (recognition by diagnosis)
│   └── dim_cost_center/
├── operational/{facility_id}/
│   ├── fact_bed_occupancy/
│   ├── fact_ed_wait_time/
│   └── fact_staff_ratio/
└── population_health/ (GLOBAL, aggregated)
    ├── fact_disease_prevalence/ (no patient identifiers)
    ├── fact_vaccination_coverage/
    └── fact_chronic_disease_outcomes/
```

**Schema Strategy:** Star Schema (Kimball/Inmon)
- **Fact Tables:** Transactional events (encounter, lab result, medication order)
- **Dimension Tables:** Reference data (patient demographics, drug catalog, facility list)

**Example Gold Star Schema:**

```sql
-- Fact Table: Encounter (de-ID)
CREATE TABLE gold.fact_encounter (
  encounter_sk BIGINT,            -- surrogate key (unique within dataset)
  patient_sk BIGINT,              -- surrogate key (de-ID patient ref)
  facility_sk BIGINT,
  admission_date DATE,
  discharge_date DATE,
  encounter_type STRING,          -- inpatient, outpatient, ED
  admission_icd10 STRING,         -- principal diagnosis (ICD-10)
  length_of_stay INT,
  is_readmitted BOOLEAN,
  load_date DATE
) USING DELTA
PARTITIONED BY (facility_sk, admission_date);

-- Dimension: Patient (de-ID)
CREATE TABLE gold.dim_patient (
  patient_sk BIGINT PRIMARY KEY,
  age_group STRING,               -- 0-18, 19-45, 46-65, 65+
  gender STRING,                  -- M, F, O, U
  region STRING,                  -- state, province (geographic only)
  has_diabetes BOOLEAN,           -- inferred from diagnosis history
  has_heart_disease BOOLEAN,
  effective_date DATE,
  end_date DATE
) USING DELTA;

-- Dimension: Facility
CREATE TABLE gold.dim_facility (
  facility_sk BIGINT PRIMARY KEY,
  facility_name STRING,
  country_code STRING,            -- allows filtering
  hospital_size STRING,           -- small, medium, large
  academic BOOLEAN
) USING DELTA;

-- Fact Table: Lab Result (de-ID)
CREATE TABLE gold.fact_lab_result (
  lab_result_sk BIGINT,
  encounter_sk BIGINT,
  patient_sk BIGINT,
  lab_test_loinc STRING,          -- e.g., "2951-2" (Sodium)
  result_value DECIMAL(10,2),
  result_unit STRING,             -- mg/dL, mmol/L
  reference_low DECIMAL(10,2),
  reference_high DECIMAL(10,2),
  is_critical BOOLEAN,
  lab_date DATE
) USING DELTA
PARTITIONED BY (lab_date);
```

**De-Identification Strategy:**
- **Safe Harbor (HIPAA):** Remove 18 identifiers (name, DOB, MRN, address, phone, email, etc.). Replace with age-group, region only.
- **Expert Determination (GDPR):** Cryptographic de-ID with low re-identification risk (k-anonymity ≥ 5).
- Implementation: Pseudonymization via hashing (patient_id → hash → patient_sk). One-way function, no reversal.

**Access Controls:**
- Read: Analysts, Clinicians (via FHIR API), Executives, Researchers (IRB-approved)
- Write: ELT pipelines only (ADF, Databricks ELT jobs)
- Revocation: Time-limited SAS tokens for research datasets (<30 days)

**Key Principle:** De-ID enforced before Gold write; cannot reverse to PHI

---

### 4. DEFINE Schemas (Specific Examples)

**Data Vault 2.0 in Silver:**
- Hub (surrogate keys for stability)
- Link (relationships between entities)
- Satellite (attributes with SCD Type 2)

**Star Schema in Gold:**
- Fact tables (transactional events)
- Dimension tables (reference data, SCD Type 2 for slowly changing)

---

### 5. SELECT Engines

**Delta Lake:** ACID, time-travel, Z-ordering, schema evolution. All Silver + Gold.

**Databricks:** Spark processing, MLflow, Feature Store, notebooks for BI transformation.

**Azure Synapse Analytics:** SQL on Gold tables for BI tools (Power BI, Tableau).

---

## Key Decision Tables

### Storage Tiering by Zone

| Zone | Data Age | Tier | Access SLA | Cost/TB/mo | Auto-Transition |
|------|----------|------|-----------|-----------|-----------------|
| Bronze | 0–30d | Hot | <200ms | ~$23 | → Cool at 30d |
| Bronze | 30–90d | Cool | <2s | ~$10 | → Archive at 90d |
| Silver | All | Hot | <200ms | ~$23 | Manual (keep hot) |
| Gold | All | Hot | <200ms | ~$23 | Manual (keep hot) |
| Archive | 1–10y | Archive | <15h rehydrate | ~$1 | Manual restore |

**Lifecycle Policy Example:**
```json
{
  "rules": [
    {
      "name": "bronze_to_cool_30d",
      "type": "blob",
      "blob_index_match": ["container=bronze", "tier=initial"],
      "actions": {
        "tier_to_cool": { "days_after_creation": 30 },
        "delete": { "days_after_creation": 365 }
      }
    }
  ]
}
```

---

## Deliverables

1. **Data Classification Matrix** (type, source, latency, residency)
2. **Medallion Zone Design** (Bronze, Silver, Gold folder structures)
3. **Schema Designs** (Data Vault 2.0 for Silver; Star Schema for Gold)
4. **MDM Strategy** (MPI matching rules, golden record definitions)
5. **DQ Framework** (7-dimension rules, Great Expectations code)
6. **Storage Tiering Policy** (Hot/Cool/Archive transition schedule)
7. **Access Control Matrix** (RBAC by zone, by country_code)
