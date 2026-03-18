# Command: /analyze-big-data

## Purpose

Assess an organization's data architecture across the 3Vs (Volume, Velocity, Variety), classify data types, and recommend an appropriate processing stack (SQL warehouse vs distributed analytics vs streaming lakehouse).

## 5-Step Process

### Step 1: CLASSIFY Data Types Across the Organization

Survey all data sources and categorize by modality and origin:

```
DATA INVENTORY FRAMEWORK

STRUCTURED DATA (Relational tables)
├─ EHR core: Patients, Encounters, Diagnoses, Procedures, Medications, Labs, Orders
├─ Financial: Billing, Insurance, Claims, Accounts Receivable
├─ Operational: Staff, Schedules, Facilities, Equipment, Inventory
├─ Quality: Readmission rates, Mortality, Safety events, Incident reports
└─ Example volume: 300 hospitals × 100M patients × 500 tables = 1-10 TB structured

SEMI-STRUCTURED DATA (Hierarchical, variable schema)
├─ HL7 v2 messages: ADT (admission/discharge/transfer), ORU (orders/results), MDM (clinical documents)
├─ HL7 FHIR JSON: Patient, Encounter, Condition, Observation, MedicationStatement resources
├─ X12 EDI: Healthcare claims format (insurance transactions)
├─ CDA XML: Clinical Document Architecture (structured notes)
└─ Example volume: 1000 messages/sec × 2-5 KB/msg × 86400 sec/day = 172-430 GB/day streams

UNSTRUCTURED DATA - TEXT (Natural language)
├─ Clinical notes: Radiology reports, Progress notes, Discharge summaries, Operative notes
├─ Ancillary documentation: Nursing notes, Lab reports, Pathology reports, Pharmacy notes
├─ Communications: Doctor-patient messages, Internal consultations, Care coordination notes
├─ Characteristics: 10-500 KB per note, free text with variable structure, highly sensitive (PHI-dense)
└─ Example volume: 1000 notes/day × 200 KB/note = 200 GB/day; 90% unstructured clinical data at 300-hospital scale

UNSTRUCTURED DATA - IMAGING (Medical images)
├─ DICOM (Digital Imaging and Communications in Medicine)
│  ├─ Radiology: Chest X-ray (1-5 MB), CT (200-500 MB), MRI (500MB-2GB per exam)
│  ├─ Pathology: Whole slide images (1-10 GB per slide, gigapixel)
│  ├─ Cardiology: Ultrasound videos (100-500 MB)
│  └─ Characteristics: Binary format, pixel-dense, metadata embedded (patient ID, accession #, timestamps)
├─ Secondary formats: JPEG, PNG (compressed), archived as .zip
└─ Example volume: 300 hospitals × 500 imaging exams/day × 300 MB avg = 45 TB/day; cumulative petabytes over years

UNSTRUCTURED DATA - TIME-SERIES & SIGNALS (Continuous measurements)
├─ Vital signs: Heart rate, respiratory rate, SpO2, temperature, blood pressure (1-5 samples/min per patient)
├─ Waveforms: ECG (500-1000 samples/sec), EEG (500 samples/sec), arterial pressure waveform
├─ Continuous monitoring: 500-1000 ICU patients × 6 vital metrics × 5 samples/min = 15,000 data points/min
├─ Device data: Glucose monitors (5 readings/day), continuous pulse oximetry (1 reading/sec), ventilator waveforms
└─ Example volume: 1 large hospital ICU = 50-100 GB/day of streaming waveform data; 300 hospitals = 15-30 TB/day

UNSTRUCTURED DATA - AUDIO & VIDEO
├─ Audio: Cardiac auscultation, lung sounds, speech therapy sessions (100 MB-2 GB per hour)
├─ Video: Ultrasound cine loops, endoscopy, surgical recordings (500 MB-5 GB per procedure)
├─ Characteristics: Rare in routine clinical care, large file sizes, specialized processing (speech recognition, video codecs)
└─ Example volume: 100 audio-recorded exams/month × 500 MB = 50 GB/month (low relative to other modalities)

METADATA & REFERENCE DATA
├─ Clinical reference: ICD-10 codes (70K entries), RxNorm (300K drugs), CPT codes (10K procedures), SNOMED CT (300K concepts)
├─ Facility master data: 300 hospitals, 50K departments, 100K clinicians, 100M patients
├─ Data dictionary: EHR field definitions, derivation logic, quality rules
└─ Volume: relatively small (<100 GB total), but critical for data quality and governance
```

### Step 2: QUANTIFY the 3Vs

Create a 3Vs quantification table for your organization:

```
NEWLIFE HOSPITAL: 3Vs ANALYSIS (Example)

VOLUME (How much data per day/year?)
├─ Structured EHR data:
│  ├─ Encounters: 300 hospitals × 3000 encounters/day × 10 KB = 9 GB/day
│  ├─ Labs: 300 hospitals × 20K results/day × 1 KB = 6 GB/day
│  ├─ Medications: 300 hospitals × 50K admin records/day × 0.5 KB = 7.5 GB/day
│  ├─ Vitals: 300 hospitals × 1M vital readings/day × 0.1 KB = 30 GB/day
│  └─ Structured subtotal: ~52 GB/day (~19 TB/year)
├─ Semi-structured HL7 streams:
│  ├─ ADT messages: 100K messages/day × 2 KB = 200 MB/day
│  ├─ ORU (lab results): 200K messages/day × 3 KB = 600 MB/day
│  └─ Semi-structured subtotal: ~1 GB/day (~365 GB/year)
├─ Unstructured text (clinical notes):
│  ├─ 300 hospitals × 3000 encounters × 3 notes/encounter × 200 KB/note = 540 GB/day (~200 TB/year)
├─ Imaging (DICOM):
│  ├─ 300 hospitals × 500 exams/day × 300 MB/exam = 45 TB/day (~16 PB/year)
├─ Time-series streams (vitals, waveforms):
│  ├─ 500 ICU beds × 6 metrics × 5 samples/min × 1440 min/day × 8 bytes = 17 GB/day
│  ├─ (But: if storing waveforms, 500 beds × 1000 samples/sec × 8 bytes = 4 TB/day)
└─ TOTAL VOLUME:
   ├─ Without imaging: ~600 GB/day structured + semi + text (~220 TB/year)
   ├─ With imaging: ~45 TB/day (~16.4 PB/year)
   └─ Classification: PETABYTE-SCALE (requires specialized architecture)

VELOCITY (How fast does data arrive?)
├─ Batch ingestion (once daily): structured EHR extracts from source systems (daily batch pull, 2-hour window)
├─ Micro-batch streaming (every 5-60 min): HL7 messages as they arrive from connected medical devices
├─ Real-time streaming (continuous, <1 sec): vital sign devices sending every 1-5 seconds per patient
│  ├─ 500 ICU patients × 6 vitals × 1 sample/5 sec = 600 samples/sec to Event Hubs
│  └─ Concurrently: 50K bed facility × infrequent vitals (1/min) = 800 samples/sec
├─ Bursty patterns: lab analyzers dump 1000 results every 5 min (not continuous)
├─ Peak velocity: Emergency department activations cause spike in orders + results
└─ Classification: MIXED (batch + micro-batch + real-time)

VARIETY (How many different data formats/schemas?)
├─ Structured: EHR from 8 different vendors (Epic, Cerner, AllScripts, Medidata, etc.) = 8 distinct schemas per table
├─ Semi-structured: HL7 v2.3, v2.4, v2.5, v2.5.1 variants + FHIR R4 + custom CDA extensions = 12+ variants
├─ Unstructured text: free text with embedded codes (ICD, RxNorm, CPT) in natural language context
├─ Imaging: DICOM with variable modalities (Radiology, Pathology, Cardiology, Endoscopy) + proprietary formats from some vendors
├─ Time-series: multiple device formats (Philips monitor format, GE format, Medtronic format, CSV exports)
├─ Encodings: UTF-8, ASCII, Latin-1, multiple languages (English, Spanish, Mandarin, Arabic in different countries)
└─ Classification: EXTREMELY HIGH VARIETY (>20 distinct schemas/formats)
```

### Step 3: SELECT Processing Engine Based on Decision Matrix

Use this decision matrix to recommend the appropriate technology stack:

```
PROCESSING ENGINE DECISION MATRIX

Dimension          Volume/Day    +    Variety           +    Velocity       =    Recommended Stack
─────────────────────────────────────────────────────────────────────────────────────────────────────────
SQL-only analytics <100 GB       +    Structured only   +    Batch daily    =    Azure SQL / PostgreSQL
                                                             (No streaming)       (Single database)
                                 Cost: ~$2K-5K/month

Data warehouse     100 GB-1 TB   +    Mixed tabular     +    Batch hourly   =    Azure Synapse Dedicated Pool
                                      (EHR + some text)       (Scheduled jobs)    or AWS Redshift
                                 Cost: ~$5K-20K/month

Distributed        1-100 TB      +    Mixed (EHR + NLP  +    Micro-batch   =    Databricks on Azure/AWS
Analytics          processing         + signals)             (5-60 min)          (Spark SQL + Delta Lake)
                                 Cost: ~$20K-100K/month

Lakehouse          1-100 TB      +    Highly varied      +    Mixed         =    Databricks + Delta Lake
(analytics + ML)                      (including images,     (batch + streaming)  + Structured Streaming
                                      time-series, audio)                    Cost: ~$50K-200K/month

Streaming-first    >100 TB       +    Mixed + streaming  +    Real-time      =    Databricks + Event Hubs
(Lambda)           (real-time         requirements           (<1 sec)            + Spark Structured Streaming
+ batch)           component)         paramount                                  + Azure ML real-time endpoints
                                                              Cost: ~$100K-500K/month

Data lake          Petabyte      +    Any format         +    Any velocity   =    Azure Data Lake (ADLS)
(raw storage)      (cheap storage)     (store as-is)                            or S3 + Databricks
                                 Cost: ~$0.02-0.05/GB/month (storage only;
                                       compute separate)

NEWLIFE HOSPITAL CLASSIFICATION:
  Volume:     45 TB/day (imaging heavy) → "Petabyte-scale"
  Velocity:   Mixed (batch EHR, streaming vitals) → "Streaming components"
  Variety:    8+ EHR systems, DICOM, HL7, text, waveforms → "Extremely high"

  RECOMMENDATION: Lakehouse + Streaming (Databricks + Event Hubs)
  ├─ Storage: Azure Data Lake for raw DICOM, HL7, EHR extracts
  ├─ Processing: Databricks Spark clusters for batch + Structured Streaming for real-time
  ├─ Feature Store: Databricks Feature Store for ML features
  ├─ Real-time: Event Hubs for vital sign streams + clinical alert pipelines
  └─ Estimated cost: $150K-300K/month (highly variable with utilization)
```

### Step 4: DESIGN Data Zones (Medallion Architecture)

Define the three-zone data lakehouse structure:

```
NEWLIFE HOSPITAL: MEDALLION ARCHITECTURE DESIGN

┌──────────────────────────────────────────────────────────────────────────────────┐
│  GOLD ZONE — Analytics-Ready, De-Identified, FHIR-Aligned (Security: HIGH)        │
│                                                                                    │
│  Fact tables:                   Dimension tables:           Features:             │
│  ├─ encounter_facts             ├─ dim_patient             ├─ patient_demographics│
│  ├─ clinical_events             ├─ dim_provider            ├─ patient_risk_score  │
│  ├─ lab_results                 ├─ dim_facility            ├─ encounter_features  │
│  └─ medication_orders           ├─ dim_date                ├─ clinical_features   │
│                                 └─ dim_diagnosis           └─ ml_model_features   │
│                                                                                    │
│  Properties:                                                                      │
│  ├─ Encryption: Field-level AES-256 (PII in separate encrypted column)          │
│  ├─ Row-level security: RBAC by geography (GDPR data residency enforcement)      │
│  ├─ Aggregation level: Encounter/patient cohort (no row-level individual data)   │
│  ├─ De-ID: 18 HIPAA identifiers removed (patient names, MRN→patient_id only)     │
│  ├─ ACID compliance: Delta Lake transactions guarantee consistency               │
│  ├─ Retention: 7 years (legal hold), auto-purge after retention expires          │
│  └─ SLA: Query latency <5 sec for Power BI, <100ms for ML inference             │
│                                                                                    │
│  Consumers: Analytics teams, BI dashboards, ML model training, research          │
└──────────────────────────────────────────────────────────────────────────────────┘
             ↑
    [CURATE/ENRICH LAYER]
      (Spark SQL, Azure Synapse)
             ↑
┌──────────────────────────────────────────────────────────────────────────────────┐
│  SILVER ZONE — Conformed, Normalized, De-ID Prepped (Security: MEDIUM-HIGH)      │
│                                                                                    │
│  Data types:                                                                      │
│  ├─ Structured (EHR):                                                            │
│  │  ├─ patients (normalized from 8 source systems via Master Data Service)        │
│  │  ├─ encounters (deduplicated, merged HL7 ADT streams)                         │
│  │  ├─ diagnoses (ICD-10 normalized across all 8 EHR vendors)                    │
│  │  ├─ medications (RxNorm-mapped across all pharmacy systems)                    │
│  │  ├─ labs (LOINC-normalized, unit-standardized)                                │
│  │  └─ vitals (time-series aggregated from multiple devices)                      │
│  ├─ Semi-structured (FHIR-aligned):                                              │
│  │  ├─ condition_resources (parsed HL7 → FHIR Condition)                         │
│  │  ├─ medication_statements (parsed HL7 → FHIR MedicationStatement)             │
│  │  └─ observation_resources (parsed HL7 → FHIR Observation)                     │
│  ├─ NLP-extracted (from clinical notes):                                         │
│  │  ├─ extracted_conditions (with assertion: confirmed/negated/uncertain)         │
│  │  ├─ extracted_medications (with dose, frequency)                              │
│  │  ├─ extracted_procedures                                                      │
│  │  └─ extracted_entities (for ML feature engineering)                           │
│  ├─ Feature store tables:                                                        │
│  │  ├─ patient_demographic_features (age, gender, comorbidities, Charlson CCI)   │
│  │  ├─ vital_sign_features (rolling 24h aggregates: max, min, mean per vital)    │
│  │  ├─ lab_features (most recent values + trends)                                │
│  │  └─ encounter_context_features (facility, admission source, insurance type)   │
│  └─ Reference data (for joining):                                                │
│     ├─ icd10_codes (70K codes)                                                   │
│     ├─ rxnorm_drugs (300K medications)                                           │
│     ├─ loinc_labs (60K lab tests)                                                │
│     └─ snomed_anatomy (300K anatomical sites)                                    │
│                                                                                    │
│  Characteristics:                                                                │
│  ├─ Schema: FHIR R4-compliant where possible                                     │
│  ├─ Deduplication: encounter merging (same patient, same date → one record)      │
│  ├─ Standardization: all units normalized (Creatinine → mg/dL, not µmol/L)       │
│  ├─ De-ID prep: patient names nulled, dates shifted (±30d random offset)         │
│  ├─ Encryption: field-level AES-256 for sensitive fields                        │
│  ├─ Quality gates:                                                               │
│  │  ├─ Completeness: >95% required fields populated                              │
│  │  ├─ Accuracy: validation rules (date of birth < admission date)               │
│  │  ├─ Consistency: referential integrity (encounter_id exists in encounters)    │
│  │  └─ Timeliness: lag <24hr from source system extraction                       │
│  ├─ Retention: 2 years (operational queries), older data archived to cold tier    │
│  └─ SLA: Data available <24hr after ingest; query latency <10 sec                │
│                                                                                    │
│  Partitioning strategy:                                                          │
│  ├─ By country_code + year + month (GDPR enforcement: easy to purge by region)   │
│  ├─ Z-order clustering: (patient_id, encounter_date) for common joins            │
│  └─ Benefits: partition pruning for regional queries, fast patient lookups       │
│                                                                                    │
│  Consumers: Gold zone transformation, ML feature engineering, intermediate       │
│  analytics, compliance audits                                                     │
└──────────────────────────────────────────────────────────────────────────────────┘
             ↑
    [TRANSFORM/NORMALIZE LAYER]
       (Spark ETL, DLT pipelines)
             ↑
┌──────────────────────────────────────────────────────────────────────────────────┐
│  BRONZE ZONE — Raw, Immutable, Audit Trail (Security: TDE + Access Control)      │
│                                                                                    │
│  Data types:                                                                      │
│  ├─ Raw structured (as-received from EHR):                                       │
│  │  ├─ ehr_extract_epic_daily_2024_03_15 (CSV, unchanged)                        │
│  │  ├─ ehr_extract_cerner_daily_2024_03_15 (Parquet, unchanged)                  │
│  │  ├─ claims_feed_humana_daily (fixed-width format)                             │
│  │  └─ ... (one file per source system per day, no modifications)                │
│  ├─ Raw streaming (HL7 messages):                                                │
│  │  ├─ hl7_adt_stream (immutable append-only log in Event Hubs Archive)          │
│  │  ├─ hl7_oru_stream (lab orders/results)                                       │
│  │  └─ hl7_mdm_stream (clinical documents)                                       │
│  ├─ Raw imaging (DICOM files):                                                   │
│  │  ├─ dicom_radiology_2024_03_15/ (directory per day with .dcm files)           │
│  │  ├─ DICOM metadata extracted: patient_id, accession, modality, timestamp      │
│  │  └─ Images stored as-is, pointers + metadata in catalog                       │
│  ├─ Raw clinical text (encrypted):                                               │
│  │  ├─ clinical_notes_radiology (raw notes, encrypted at rest)                   │
│  │  ├─ clinical_notes_discharge (raw notes, encrypted at rest)                   │
│  │  └─ clinical_notes_progress (raw notes, encrypted at rest)                    │
│  └─ Raw time-series (device streams):                                            │
│     ├─ vitals_devices_stream (continuous append, JSON format)                    │
│     ├─ ecg_waveforms_stream (HDF5 format, compressed)                            │
│     └─ ventilator_signals_stream (proprietary format)                            │
│                                                                                    │
│  Characteristics:                                                                │
│  ├─ Storage format: Original format preserved (CSV, JSON, Parquet, binary)       │
│  ├─ Encryption: TDE (Transparent Data Encryption) at rest, SSL/TLS in transit   │
│  ├─ Immutability: append-only (no updates/deletes post-landing)                  │
│  ├─ Audit trail: every record tagged with:                                      │
│  │  ├─ ingestion_timestamp (when file arrived)                                   │
│  │  ├─ source_system (Epic, Cerner, etc.)                                        │
│  │  ├─ ingestion_user (service principal that ran ETL)                           │
│  │  └─ row_hash (SHA-256 for tamper detection)                                   │
│  ├─ Retention: 7 years (legal hold, regulatory requirement)                      │
│  ├─ Access control:                                                              │
│  │  ├─ Read-only: restricted to ETL pipelines + compliance auditors              │
│  │  ├─ No direct analytics tool access (must go through Silver/Gold)             │
│  │  └─ RBAC: separate access per country (GDPR enforcement)                      │
│  └─ SLA: Data immutably captured <1hr after source system generation             │
│                                                                                    │
│  Example file structure:                                                         │
│  └─ /bronze/ehr/epic/                                                            │
│     └─ 2024/03/                                                                   │
│        └─ 15/                                                                     │
│           ├─ patients_20240315_v1.parquet                                        │
│           ├─ encounters_20240315_v1.parquet                                      │
│           ├─ diagnoses_20240315_v1.parquet                                       │
│           └─ _metadata.json (ingestion details, record count, hash)              │
│                                                                                    │
│  Consumers: Silver zone transformation only (no direct consumption)               │
│  Purpose: Immutable source of truth, disaster recovery, compliance audit          │
└──────────────────────────────────────────────────────────────────────────────────┘
```

### Step 5: OPTIMIZE for Performance and Cost

Define partitioning and clustering strategies:

```
OPTIMIZATION STRATEGIES FOR NEWLIFE HOSPITAL

PARTITIONING STRATEGY (Organize data for scan efficiency)

Primary partition: country_code (GDPR enforcement)
├─ US data → separate partition (US servers)
├─ EU data → separate partition (EU servers)
├─ APAC data → separate partition (Asia servers)
└─ Benefit: can run regional queries without scanning non-regional data

Secondary partition: year/month (archival and retention)
├─ 2022/ (historical, cold storage, rarely queried)
├─ 2023/ (warm storage, occasional queries)
├─ 2024/ (hot storage, current analytics)
└─ Benefit: can easily expire 2017 data (7-year retention limit), purge cost

Tertiary partition: encounter_date (time-based queries)
├─ Many queries: "encounters in last 30 days" or "labs from 2024-03"
└─ Benefit: partition pruning eliminates scans of unrelated dates

Partition path example:
  /gold/encounters/country_code=US/year=2024/month=03/encounter_date=2024-03-15/
    encounters_part_001.parquet

CLUSTERING STRATEGY (Organization within partition for query speed)

Z-order clustering on: (patient_id, encounter_date)
├─ Rationale: 80% of queries join on patient_id + filter by encounter_date
├─ Example query: "Get all labs for patient_id=ABC123 from 2024-01 to 2024-03"
├─ Without Z-order: scan entire partition = 100GB, find matching rows
├─ With Z-order: data sorted (patient_id, encounter_date) = few row groups, scan ~5GB
└─ Query speedup: 10-20x faster

Secondary clustering on: diagnosis_code (for disease-specific cohort queries)
├─ Benefit: queries like "all patients with diabetes diagnosed in past 2 years"
├─ can scan just the subset of row groups with that diagnosis code

Optimize command (Databricks Delta Lake):
```sql
OPTIMIZE /gold/encounters/country_code=US/year=2024/month=03
ZORDER BY (patient_id, encounter_date)
```

COST OPTIMIZATION

Storage cost reduction:
├─ Parquet format: ~5-10x compression vs CSV (DICOM stored as-is, no compression)
├─ Partitioning: cold-tier archival (2-year-old data → Azure Archive tier = $0.001/GB/month vs $0.0184/GB/month hot)
├─ De-duplication: merge duplicate encounters, reduce storage by 5-10%
└─ Example: 16 PB/year imaging * 0.001$/GB for cold tier = $16K/year (vs $320K for hot)

Compute cost reduction:
├─ Partition pruning: don't scan EU data if query is US-only = 90% cost savings
├─ Clustering: 10-20x fewer bytes scanned for hot queries
├─ Scheduled downtime: pause Spark clusters during off-peak hours (2 AM - 6 AM)
├─ Reserved instances: commit to 1-year Databricks usage → 20-30% discount
└─ Example: $200K/month compute → $50K savings with reserved instances

Network cost reduction:
├─ Colocation: analytics within same cloud region as data (no egress charges)
├─ Edge caching: frequently queried tables replicated to regional Spark clusters
└─ Example: instead of scanning 45 TB DICOM in US region, cache thumbnails (1 TB)

NEWLIFE HOSPITAL COST ESTIMATE

Storage costs (annual):
├─ Structured + semi-structured (220 TB): 220 TB * $0.0184/GB/month * 12 = $48,576
├─ Imaging (16.4 PB): partially in hot tier (last 90 days) + mostly cold archive
│  ├─ Hot (2 months = 2.7 PB): 2,700 TB * $0.0184/GB * 12 = $595,200/year
│  ├─ Cold (older): 13.7 PB * $0.001/GB * 12 = $164,400/year
│  └─ Imaging subtotal: $759,600/year
└─ Total storage: ~$808K/year

Compute costs (annual):
├─ Databricks infrastructure (8 clusters, mix of On-Demand + Spot): $1.5M - $2.0M/year
├─ Azure Event Hubs (for streaming vitals): $10K-20K/month = $120K-240K/year
├─ Azure ML endpoints (real-time model serving): $5K-10K/month = $60K-120K/year
└─ Total compute: ~$1.8M/year

Data movement/ingestion:
├─ EHR integration (8 source systems, daily extracts): $50K/year (API costs)
├─ DICOM import (45 TB/day = 16.4 PB/year): network transfer $0.02/GB
│  └─ 16.4 PB * 0.02/GB = $328K/year
├─ HL7 feeds: $20K/year
└─ Total ingestion: ~$398K/year

GRAND TOTAL: ~$3.0M - $3.2M/year for 300-hospital, petabyte-scale analytics platform

Savings opportunities:
├─ Reserved compute instances: -20-30% = -$360K-600K/year
├─ Optimize storage tiers (more archival): -10% = -$81K/year
└─ Potential total: $2.3M - $2.9M/year with optimization
```

## Output Artifacts

Provide the following deliverables:

1. **Data Inventory & 3Vs Analysis** (Table)
   - All data sources, format, volume/day, velocity, variety classification

2. **Processing Engine Decision Matrix** (Comparison table)
   - Recommended stack with cost estimate

3. **Data Zone Architecture** (Diagram + specification)
   - Bronze/Silver/Gold with retention, encryption, partitioning rules

4. **Partitioning & Clustering Strategy** (Specification)
   - Partition keys, Z-order clustering, cost optimization

5. **Cost Estimate** (Annual breakdown)
   - Storage, compute, ingestion, total TCO + savings opportunities

## Example: NewLife Hospital Analysis

**Key findings:**
- Petabyte-scale architecture (45 TB/day imaging is the limiting factor)
- Recommended: Databricks Lakehouse + Event Hubs for real-time vital streams
- Estimated cost: $2.3M-$2.9M/year with optimizations
- Critical partitioning: country_code (GDPR) → year/month → encounter_date
- Z-order clustering: (patient_id, encounter_date) for typical analytics queries

**Next steps:**
1. Implement Medallion architecture (Bronze → Silver → Gold)
2. Establish data governance: who owns each domain? (Master data stewardship)
3. Set up Feature Store (Databricks Feature Store) for ML model features
4. Build real-time alert pipeline (Event Hubs → Spark Streaming → ML inference)
5. Establish SLAs: query latency, data freshness, alert delivery time
