# Reference: Ingestion Patterns

## ETL vs ELT

### ETL (Extract-Transform-Load)

**Flow:** Source → Transform (outside) → Data Warehouse

**Characteristics:**
- Transform before loading (compute outside data lake)
- Cleaner DW schema
- Higher compute cost (external servers)
- Data loss (bad records dropped)
- Audit trail lost (transforms not preserved)

**When to Use:**
- Simple BI-only workloads
- Structured sources only
- No compliance audit trail needed

**Not for Healthcare:** ❌ Compliance requires audit trail

### ELT (Extract-Load-Transform)

**Flow:** Source → Raw Lake (Bronze) → Transform inside (Silver/Gold)

**Characteristics:**
- Load raw, transform after
- Preserves raw data (audit compliance)
- Compute inside data lake (cheaper, scalable)
- Data never lost (all preserved in Bronze)
- Full audit trail (raw → transformed versioning)

**When to Use:**
- Compliance-heavy (healthcare, finance)
- Semi-structured sources (HL7, FHIR, JSON)
- Need audit trail (HIPAA, GDPR)
- ML (raw data for feature engineering)

**For Healthcare:** ✅ Recommended

---

## Batch Ingestion Patterns

### Nightly Full Snapshots

**Pattern:**
```
Hospital EHR
  ├─ Run nightly extract (2am hospital time)
  ├─ Generate CSV/Parquet file
  ├─ Send to cloud via ExpressRoute
  ├─ Land in adls://bronze/ehr/{country}/{date}/
  └─ Deduplicate in Silver by patient_id
```

**Use Case:** EHR snapshots (Epic, Cerner), billing data, reference data

**SLA:** <24h latency acceptable

**Tools:** Azure Data Factory, AWS Glue, Informatica

### Incremental CDC (Change Data Capture)

**Pattern:**
```
Source Database (SQL Server, Oracle)
  ├─ Enable CDC on tables
  ├─ Log insert/update/delete operations
  ├─ Debezium captures changes
  ├─ Sends to Kafka / Event Hubs
  └─ Spark Streaming writes to Silver (Delta)
```

**Use Case:** Operational database changes (minimal bandwidth)

**SLA:** <5 min latency

**Tools:** Debezium, SQL Server CDC, Oracle LogMiner

**Advantage:** Only deltas sent (faster, cheaper than nightly snapshots)

### Scheduled REST API Polling

**Pattern:**
```
Salesforce / Healthcare CRM
  ├─ Expose REST API
  ├─ ADF polls every hour
  ├─ Query for records updated > last_checkpoint
  ├─ Land in Bronze as JSON
  └─ Parse to Silver
```

**Use Case:** Cloud SaaS APIs (Salesforce, HubSpot, Epic's API)

**SLA:** <1h latency

**Tools:** Azure Data Factory (REST connector), AWS Lambda + Boto3

---

## Streaming Ingestion Patterns

### Real-Time Vitals (Event Hubs)

**Pattern:**
```
Bedside Monitor (ECG, SpO2, BP)
  ├─ MQTT publish (every 5 sec)
  ├─ IoT Hub ingests
  ├─ Event Hubs partitioned by {facility_id}
  ├─ Databricks Structured Streaming consumes
  ├─ DQ validation (range checks: HR 40-160)
  ├─ Dedup by (monitor_id, timestamp)
  └─ Write to Silver (Delta) every 1 min
```

**SLA:** <30 sec end-to-end

**Tools:** Azure Event Hubs, IoT Hub, Databricks Structured Streaming

**Exactly-Once Semantics:** Checkpointing ensures no duplicates

### ADT (Admit/Discharge/Transfer) Stream

**Pattern:**
```
EHR Sends HL7 ADT^A01 (Admission)
  ├─ mirth Connect at hospital parses
  ├─ Sends to Event Hubs as JSON
  ├─ Databricks consumes partition
  ├─ Watermark allows 10 min late arrival
  ├─ MPI matches to patient
  └─ Write to Silver (updates patient.status)
```

**SLA:** <30 sec notification to physicians

**Tools:** HL7 adapter (Mirth), Event Hubs, Spark Streaming

### API-Driven (FHIR Push)

**Pattern:**
```
Modern EHR (Epic 2021+)
  ├─ SMART on FHIR OAuth 2.0 flow
  ├─ Pushes Patient resource on update
  ├─ Azure API Mgmt validates JWT
  ├─ FHIR Connector receives
  ├─ Consent enforcement
  └─ Write to Silver (immediate)
```

**SLA:** <1 sec notification

**Tools:** Azure Health Data Services, FHIR Connector

---

## Data Quality Gates

### Stage 1: Schema Validation

```
Parquet: Validate column count, types
HL7 v2: Validate field delimiters (|^~\&)
FHIR: JSON schema conformance (required fields)
Fail → Quarantine
```

### Stage 2: Completeness

```
NOT NULL checks on: patient_id, DOB, gender
Domain checks: gender IN (M,F,O,U)
Fail → Warning (don't quarantine if minor field)
```

### Stage 3: Deduplication

```
MPI fingerprint: SHA-256(patient_id + DOB + last_name)
Check Silver for prior record
Merge if found; create new if not
```

### Stage 4: Jurisdiction Tag

```
Extract country_code from hospital_id OR address
Validate jurisdiction (GDPR list, PIPL list)
Add country_code partition key
Fail → Escalate to Data Steward
```

### Stage 5: Route to Bronze

```
Write to adls://bronze/{source}/{country_code}/{date}/
Partition by country_code (enforcement)
Trigger Silver job (async)
```

---

## Healthcare-Specific Connectors

| Source | Connector | Format | Protocol |
|--------|-----------|--------|----------|
| **Epic EHR** | Epic FHIR Adapter / ADF REST | JSON (FHIR R4) | REST / SFTP |
| **Cerner EHR** | HL7 v2 Adapter (Mirth) | HL7 pipe-delimited | HL7 MLLP / SFTP |
| **LIS (Lab)** | HL7 ORU connector | HL7 v2 messages | HL7 MLLP |
| **PACS (Imaging)** | DICOM C-STORE | DICOM files + XML | DICOM protocol |
| **Pharmacy** | HL7 RAS connector | HL7 v2 messages | SFTP / API |
| **Billing** | EDI / HL7 837P | X12 or HL7 | SFTP / FTP |
| **Wearables** | Azure IoT Hub | JSON telemetry | MQTT / AMQP |
| **Vitals Monitors** | MQTT adapter | Binary protocol → JSON | MQTT / HL7 ADX |

---

## Failure Handling & DLQ

### Dead Letter Queue (DLQ) Pattern

```
Failed Record
  ├─ Reason: schema_invalid, dedup_failure, dq_failure
  ├─ Write to: adls://bronze/quarantine/{reason}/{timestamp}/
  ├─ Flag in Purview: tag:quality_issue
  ├─ Alert Data Steward
  └─ Steward reviews, corrects, re-ingests
```

### Retry Policies

```
Transient Failures (network, timeout):
  Retry exponential backoff: 1s, 2s, 4s, 8s, 16s, 32s
  Max retries: 10 (total ~60s)
  Then → DLQ

Permanent Failures (bad data):
  → DLQ immediately (no retry)
```

### Monitoring

```
Metrics:
  ├─ Ingestion latency (Bronze write latency)
  ├─ Record count (daily EHR records expected)
  ├─ DQ failure rate (target <0.5%)
  ├─ DLQ size (alert if >10K records)
  └─ Network latency (ping EHR API)

Alerts:
  ├─ Pipeline fails 3x → page engineer
  ├─ Latency >24h → page engineer
  ├─ DQ failure >5% → page steward
  └─ DLQ >10K → escalate
```

---

## Tool Comparison

| Tool | Batch | Streaming | HL7/FHIR | Serverless | Cost |
|------|-------|-----------|----------|-----------|------|
| **ADF** | ✅ | ❌ | ✅ | ✅ | $$ |
| **Databricks** | ✅ | ✅ | ⚠️ Custom | ⚠️ Clusters | $$$ |
| **Informatica** | ✅ | ✅ | ✅ | ❌ | $$$$ |
| **Fivetran** | ✅ | ❌ | ❌ | ✅ | $$$ |
| **AWS Glue** | ✅ | ❌ | ❌ | ✅ | $ |
| **Spark (DIY)** | ✅ | ✅ | ❌ | ❌ | $ |

**For Healthcare:** ADF (batch) + Databricks (streaming) is optimal

---

## Summary

- **Batch:** ADF → EHR snapshots, labs, billing (latency acceptable)
- **Streaming:** Event Hubs + Databricks → Vitals, ADT, IoMT (real-time)
- **FHIR Push:** FHIR Connector → Modern EHRs (immediate)
- **ELT Pattern:** Always for healthcare (audit compliance)
- **DQ Gates:** Every stage, quarantine failures
- **Monitoring:** Real-time alerts on latency, volume, quality
