# Command: /design-ingestion-pipeline

Design batch and streaming data ingestion pipelines from hospitals to Bronze/Silver zones, with DQ gates and failure handling.

## 5-Step Ingestion Pipeline Design

### 1. CLASSIFY Sources

**Hospital Data Sources Classification:**

| Source System | Data Type | Format | Protocol | Volume | Latency SLA | Frequency |
|---------------|-----------|--------|----------|--------|-------------|-----------|
| **Epic / Cerner EHR** | Structured transactional | CSV, JSON, HL7 v2 | REST, SFTP | 1–2M records/day | 4–24h | Every 4–6 hours |
| **Lab System (LIS)** | Lab results | HL7 ORU messages | HL7 MLLP | 500K–1M results/day | 30–60 min | Hourly |
| **Pharmacy System** | Drug orders, dispensing | HL7 RAS, NDC codes | SFTP, REST | 300K orders/day | 1–2 hours | Every 6 hours |
| **Radiology PACS** | DICOM images + reports | DICOM files, XML metadata | DICOM C-STORE | 1–10M objects/year | 2–4 hours | Batch daily |
| **Vital Signs Monitors** | Real-time vitals | Numeric streams | MQTT, HL7 ADX | 1M+ events/min | <5 sec | Real-time streaming |
| **ADT (Admit/Discharge/Transfer)** | Patient movements | HL7 ADT^A01, A03, A13 | HL7 MLLP | 1K–10K events/day | <30 sec | Real-time streaming |
| **Billing / Revenue Cycle** | Claims, charges | HL7 837P, X12 834 | SFTP, EDI | 10–100K claims/day | 1–3 days | Daily batch |
| **Reference Data** | ICD-10, LOINC, RxNorm | CSV, JSON | Git, REST | Millions of codes | Quarterly | Quarterly update |
| **Wearable IoMT** | Patient vitals (home) | JSON telemetry | Azure IoT Hub, MQTT | 1M+ events/day | <10 sec | Real-time streaming |

---

### 2. CHOOSE Mode (Batch vs Streaming vs CDC)

**Ingestion Mode Decision Matrix:**

| Source | Best Mode | Why | Azure Service | Latency |
|--------|-----------|-----|---------------|---------|
| EHR snapshots | Batch | Large payloads, low frequency | ADF schedule | 4–24h |
| Lab results | Hybrid: Batch + Streaming | Batch for backlog, streaming for real-time | ADF + Event Hubs | Hourly + <30s |
| Vitals monitors | Streaming | High velocity, time-critical (sepsis warning) | Event Hubs + Spark Streaming | <5 sec |
| ADT (Admit/Discharge) | Streaming | Event-driven, low volume | Event Hubs | <30 sec |
| DICOM images | Batch | Large files, async | ADF + Blob → FHIR DICOM Service | Hourly/daily |
| Billing claims | Batch | High volume, low frequency | ADF nightly | Daily |
| Reference data | Batch | Static, quarterly updates | ADF quarterly | Quarterly |
| Database changes | CDC | Capture deltas only (faster than full snapshots) | Debezium + Kafka/Event Hubs | <1 min |
| FHIR push | Event-driven | Modern EHR, on-event | Azure API Management + FHIR Connector | On-event |

**Example Decision Tree:**

```
Does source push data to us (real-time)?
  → YES: Streaming (Event Hubs)
    → Vitals, ADT, IoMT: Structured Streaming in Databricks
  → NO: Does source have millions of records?
    → YES: Batch (ADF with parallelism)
      → EHR, Labs (daily extracts): ADF schedule
    → NO: Can we incrementally capture changes?
      → YES: CDC (Debezium, SQL Server CDC)
        → Database changes: Low-latency CDC
      → NO: Is update frequency daily or more?
        → YES: Batch (ADF schedule)
        → NO: Manual or quarterly update (ADF manual trigger)
```

---

### 3. DESIGN Pipeline Architecture

**Batch Pipeline (Azure Data Factory):**

```
Hospital EHR
    │
    ├─ Self-Hosted Integration Runtime (SHIR)
    │  deployed within hospital DMZ
    │
    ├─ Connection: ExpressRoute (private)
    │  OR Site-to-Site VPN (encrypted)
    │
    ▼
ADF Copy Activity
    │
    ├─ Source: REST API (Epic Fhir Adapter / Cerner API)
    ├─ Or HL7 v2 Adapter (Mirth Connect at hospital)
    │
    ├─ Transformation:
    │  ├─ Schema validation (HL7 v2 field count)
    │  ├─ Type casting (DATE format)
    │  ├─ Encoding check (UTF-8)
    │
    ▼
Azure Data Lake Storage (Bronze)
    └─ /bronze/ehr/{country_code}/{year}/{month}/{day}/*.parquet
    └─ Append mode (never overwrite)

ADF Trigger: Schedule (Every 4–6 hours)
ADF Monitoring: Log Analytics (failures trigger alert)
```

**Streaming Pipeline (Azure Event Hubs + Databricks):**

```
Bedside Vitals Monitor ──┐
Admission (ADT)          │
Wearable Device          │
                         ├─ Azure IoT Hub (device registry, security)
                         │
                         ├─ Azure Event Hubs (partitioned by country_code)
                         │  Partition Key: {country_code}_{facility_id}
                         │
                         ├─ Checkpointing: Every 1M events or 5 min
                         │
                         ▼
                    Databricks Structured Streaming
                         │
                    ├─ readStream from Event Hubs
                    ├─ Filter by country_code (data residency)
                    ├─ DQ validation (schema, completeness)
                    ├─ Deduplication by (event_id, timestamp)
                    ├─ MPI fuzzy match (prepare for Silver)
                    ├─ Watermarking (allow-late-arriving 10 min)
                    │
                         ▼
                    Delta Lake (Silver)
                    /silver/streaming/{country_code}/{source}/{year}/{month}/{day}/{hour}/*.delta

                    Latency: <30 sec end-to-end
```

**FHIR Push Pipeline (SMART on FHIR):**

```
Modern EHR (Epic 2021+)
    │
    ├─ SMART on FHIR OAuth 2.0
    │  1. User clicks "Share to Analytics"
    │  2. App redirects to Azure AD
    │  3. MFA verification
    │  4. JWT token issued (patient/*.read scope)
    │
    ▼
Azure API Management
    │
    ├─ Rate limiting (100 req/min per EHR)
    ├─ JWT validation
    ├─ Audit logging (who pushed what when)
    │
    ▼
Azure Health Data Services (FHIR R4 Connector)
    │
    ├─ FHIR conformance validation
    ├─ Patient consent check (opt-in/out)
    ├─ De-identification (if requested)
    │
    ▼
ADLS Silver Zone
    /silver/{resource_type}/{country_code}/{year}/{month}/{day}/*.delta

    Latency: On-event (< 1 sec)
```

---

### 4. ADD Data Quality Gates at Ingestion

**5-Stage DQ Pipeline:**

```
Stage 1: SCHEMA VALIDATION
├─ HL7 v2: Validate field count, separator delimiters (|, ^, ~, \, &)
├─ FHIR: JSON schema conformance (required fields per resource)
├─ Parquet: Column count, type compatibility
└─ Reject → quarantine/{reason}/

Stage 2: COMPLETENESS CHECK
├─ Required fields non-null: patient_id, DOB, gender, encounter_id
├─ Minimum length checks: MRN not empty
├─ Domain value checks: gender in {M,F,O,U}
└─ Warnings vs Rejects (incomplete but parseable → warning log)

Stage 3: DEDUPLICATION GATE
├─ Fingerprint hash: SHA-256(patient_id + DOB + last_name)
├─ Check Silver MPI for prior record
├─ If match: link encounter to existing patient_key (no duplicate patient)
├─ If new: create new patient_key
└─ Log dedup decision (audit trail)

Stage 4: JURISDICTION TAG
├─ Extract country_code from hospital_id OR patient_address
├─ Validate jurisdiction (GDPR list, PIPL list, etc.)
├─ Tag record with country_code partition key
├─ Validate consent status (opt-in, opt-out, implied)
└─ Reject if jurisdiction unknown (escalate to Data Steward)

Stage 5: ROUTE TO BRONZE ZONE
├─ Write to /bronze/{source}/{country_code}/{year}/{month}/{day}/
├─ Partition by country_code (enables GDPR/PIPL enforcement)
├─ Append-only (never delete Bronze)
└─ Trigger Silver ingestion job (async)
```

**Example Great Expectations Rules:**

```python
# Stage 1: Schema Validation
expect_table_columns_to_match_ordered_list(
  column_list=["patient_id", "encounter_id", "admission_date", "discharge_date"]
)

# Stage 2: Completeness
expect_column_values_to_not_be_null(column="patient_id")
expect_column_values_to_not_be_null(column="date_of_birth")
expect_column_values_to_have_length_between(column="mrn", min_value=6, max_value=20)

# Stage 3: Deduplication
expect_column_pair_values_to_be_in_set(
  column_A="patient_id",
  column_B="date_of_birth",
  value_set=known_patient_ids,
  result_format="SUMMARY"
)

# Stage 4: Domain Value Checks
expect_column_values_to_be_in_set(column="gender", value_set=["M", "F", "O", "U"])
expect_column_values_to_match_regex(column="country_code", regex="^[A-Z]{2}$")

# Stage 5: Temporal Checks
expect_column_values_to_be_greater_than_or_equal(
  column="encounter_start_date",
  min_value="encounter_admission_date"
)
```

**Quarantine & Escalation:**

Records failing ANY DQ gate are:
1. Written to `bronze/quarantine/{reason}/{timestamp}/`
2. Flagged in Azure Purview with "quality issue" tag
3. Data Steward receives alert (email + Purview dashboard)
4. Steward reviews, corrects, re-ingests (or appends to audit trail)
5. **Never silently dropped** (compliance requirement)

---

### 5. HANDLE Failures & Monitoring

**Failure Modes & Recovery:**

| Failure | Detection | Recovery |
|---------|-----------|----------|
| **Network outage (ExpressRoute down)** | ADF activity fails, Log Analytics alert | Retry with exponential backoff (1, 2, 4, 8 min) up to 24h |
| **EHR API rate limit (429)** | HTTP 429 response | Backoff 2 min, resume |
| **Malformed HL7 (schema error)** | Parser error, quarantine log | Send to DQ team for manual fix or mapping update |
| **Duplicate patient record** | MPI fingerprint collision | Log as dedup (ok); merge in Silver MDM |
| **Late-arriving data (lab result 3 days late)** | Timestamp > load_date + 1 day | Watermark allows 10-day grace period; merge into Silver via Delta merge |
| **Databricks cluster failure** | Streaming job dies, lag increases | Auto-restart cluster (Databricks auto-recover); resume from checkpoint |
| **Quota exceeded (storage, compute)** | Azure quota alert | Escalate to ops; scale up storage/compute |

**Monitoring & Alerting:**

```
Metrics to Track:
├─ Ingestion latency (minutes from EHR generation → Bronze write)
├─ Record count (daily EHR extracts: expect ~2M/day)
├─ DQ failure rate (target < 0.5% records to quarantine)
├─ Network latency (ping EHR API; alert if > 5sec)
├─ Storage growth rate (alert if > 50% month-over-month)
└─ Pipeline success rate (target 99.9%)

Azure Monitor / Log Analytics Queries:
├─ ADF activity failures (by pipeline, activity, error code)
├─ Event Hubs lag (consumer lag in partitions)
├─ Databricks job failures (cluster logs, task errors)
├─ Purview DQ rule failures (tag:quality_issue)
└─ Storage access patterns (quota trending)

Alerting Rules:
├─ ADF pipeline fails 3x in a row → page on-call engineer
├─ Ingestion latency > 24h → page data engineer
├─ >5% records to quarantine → page data steward
├─ Network latency > 10s → investigate hospital connectivity
└─ Storage quota > 80% → scale ADLS
```

---

## Key Decision Tables

### ETL vs ELT

| Aspect | ETL (Extract-Transform-Load) | ELT (Extract-Load-Transform) |
|--------|------------------------------|---------------------------|
| **Processing** | Transform before loading | Load raw, transform after |
| **Complexity** | Pipelines more complex | Pipelines simpler |
| **Cost** | Higher (compute outside lake) | Lower (compute within lake) |
| **Data Loss** | Possible (bad records dropped) | No data loss (all in Bronze) |
| **Audit Trail** | Harder (lost in transform) | Better (raw data preserved) |
| **Healthcare Use** | NOT recommended for compliance | ✅ RECOMMENDED (audit trail) |

**NewLife Hospital:** ELT + DQ gates. Bronze stores raw HL7 as-is; Silver transforms to FHIR.

### Source System Connectors

| Source | Connector | Settings | Notes |
|--------|-----------|----------|-------|
| Epic | REST API | pageSize=10000, timeout=60s | Requires Epic integration engineer |
| Cerner | HL7 v2 via Mirth Connect | Charset=UTF-8, segment terminator=\r\n | Mirth runs hospital-side (SHIR) |
| SAP | SFTP export | Daily 2am UTC, compress=gzip | SAP runs nightly batch |
| Salesforce | REST API | OAuth 2.0, clientSecret from Key Vault | SFTP not recommended (API is cloud-native) |
| SQL Server | CDC | enable CDC on database, capture tables | SQL Server Agent required |
| Teradata | ODBC driver | connect via SHIR, pull nightly | On-prem ODBC driver |

---

## Deliverables

1. **Ingestion Architecture Diagram** (batch, streaming, FHIR push paths)
2. **DQ Gate Specifications** (5-stage rules, Great Expectations code)
3. **ADF Pipeline Design** (copy activities, scheduling, error handling)
4. **Event Hubs Topology** (partitions, consumer groups, checkpointing)
5. **Databricks Streaming Job** (readStream, DQ, writeStream)
6. **Monitoring & Alerting Setup** (Log Analytics queries, alert rules)
7. **Disaster Recovery Plan** (RTO/RPO, failover procedures)
