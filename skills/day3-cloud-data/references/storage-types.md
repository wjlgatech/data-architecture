# Reference: Storage Types for Healthcare Data

## Storage Type Matrix

### Relational (SQL)

**Use Cases:**
- Patient demographics (OLTP)
- Encounter master (OLTP)
- Lab results (OLAP on historical)
- Billing transactions (OLAP)

**Azure Services:**
- Azure SQL Database (managed, single database)
- Azure Synapse SQL Pools (DW for analytics)

**Schema:**
- Normalized (3NF for OLTP, Snowflake/Star for OLAP)

**Performance:**
- OLTP: <100ms (indexed lookups)
- OLAP: Seconds (scans millions of rows)

**Example:**
```sql
CREATE TABLE patient (
  patient_id INT PRIMARY KEY,
  mrn VARCHAR(20),
  first_name VARCHAR(50),
  dob DATE,
  gender CHAR(1)
);
```

---

### Document (NoSQL)

**Use Cases:**
- Patient preferences (semi-structured)
- Consent records (variable schema)
- Clinical notes (unstructured)
- Configuration settings

**Azure Service:**
- Azure Cosmos DB (MongoDB compatibility)

**Schema:** None enforced; JSON documents

**Performance:**
- <10ms lookups (partition key direct)
- Horizontal scaling (unlimited throughput)

**Example:**
```json
{
  "patient_id": "PT123",
  "preferences": {
    "preferred_language": "Spanish",
    "contact_method": "SMS",
    "do_not_call": false
  },
  "consent": {
    "research": true,
    "marketing": false,
    "updated_at": "2026-03-18"
  }
}
```

---

### Key-Value (Cache)

**Use Cases:**
- Session storage (logged-in physician)
- Real-time patient context (last viewed patient)
- Lookup caches (drug reference, facility list)

**Azure Service:**
- Azure Cache for Redis

**Performance:**
- <1ms get/set
- In-memory (very fast)

**Example:**
```python
redis.set("physician:DR123:current_patient", "PT456", ex=3600)  # 1 hour TTL
redis.get("physician:DR123:current_patient")  # → "PT456"
```

---

### Graph (Relationships)

**Use Cases:**
- Care pathways (patient → provider → facility)
- Clinical relationships (diagnosis → treatments)
- Insurance networks (provider → payer)

**Azure Service:**
- Azure Cosmos DB Gremlin API

**Schema:** Vertices (nodes) + Edges (relationships)

**Example:**
```groovy
g.addV('patient').property('id', 'PT123').as('p')
  .addV('provider').property('id', 'DR456').as('d')
  .addE('treated_by').from('p').to('d')

// Query: Find all providers treating patient
g.V('PT123').out('treated_by')
```

---

### Time-Series

**Use Cases:**
- Vital signs (streaming)
- Lab trends over time
- Hospital metrics (occupancy, wait times)

**Azure Service:**
- Azure Data Explorer (Kusto)
- Azure Time Series Insights

**Performance:**
- Ingest 1M+ events/sec
- Query histograms in seconds

**Example:**
```kusto
vitals
| where patient_id == 'PT123'
| where timestamp > ago(24h)
| project timestamp, heart_rate, sys_bp, dias_bp
| order by timestamp
```

---

### Object Storage (BLOB)

**Use Cases:**
- DICOM images (CT, MRI, X-Ray)
- Unstructured documents (PDFs, clinical notes)
- Backup archives
- Data lake (Bronze, Silver, Gold zones)

**Azure Service:**
- Azure Blob Storage (with ADLS Gen2 for Parquet/Delta)

**Performance:**
- Cheap storage ($0.01–0.05 per GB/month)
- Archive tier <$1/TB/year
- Latency: 100–500ms (object retrieval)

**Example:**
```
DICOM image (medical imaging):
  URL: https://hospital-dicom.blob.core.windows.net/imaging/patient-123/ct-chest-2026-03-18.dcm
  Size: 50MB
  Tier: Cool (accessed <monthly)
  Cost: ~$0.25/month
```

---

## Healthcare Storage Pattern Map

| Clinical Entity | Best Storage | Why | Azure Service |
|-----------------|--------------|-----|---------------|
| **Patient Demographics** | Relational | Structured, indexed, OLTP | Azure SQL |
| **Encounter Records** | Relational + Delta Lake | Structured + audit trail | Synapse + Delta |
| **Lab Results** | Relational (OLAP) | Aggregations, trends | Synapse SQL |
| **Vital Signs** | Time-Series | High-velocity streams | Data Explorer |
| **DICOM Images** | Object Storage | Binary, large files | Blob Storage |
| **Clinical Notes** | Document + Object | Unstructured, searchable | Cosmos DB + Blob |
| **Patient Preferences** | Document | Semi-structured, evolving | Cosmos DB |
| **Insurance Networks** | Graph | Relationship-heavy | Cosmos DB Gremlin |
| **Medication Orders** | Relational | Structured, audit trail | Delta Lake |
| **Allergies** | Relational + Document | Both structured + context | SQL + Cosmos |
| **Consent Records** | Document | Variable schema, legal | Cosmos DB |
| **Care Pathways** | Graph | Relationships matter | Cosmos DB Gremlin |

---

## Storage Decision Tree

```
Is data structured & queryable?
  → YES: Relational (SQL)
    └─ Need ACID + time-travel? → Delta Lake
    └─ Real-time events? → Synapse Dedicated SQL
    └─ Fast analytics? → Synapse Serverless SQL

Is data semi-structured (JSON, variable)?
  → YES: Document (NoSQL)
    └─ Need relationships? → Graph (Gremlin)
    └─ Time-ordered? → Time-Series
    └─ Cache frequently? → Redis

Is data binary/large (images, PDFs)?
  → YES: Object Storage (Blob)
    └─ Archive tier if <1/year access
    └─ Cool tier if <monthly access
    └─ Hot tier if daily access

Is data high-velocity streaming?
  → YES: Time-Series (Data Explorer, Kafka)
    └─ Need relational after? → Persist to Delta

Is data graph/network?
  → YES: Graph (Gremlin)
    └─ Otherwise fallback to Relational with foreign keys
```

---

## Multi-Storage Architecture for Healthcare

```
Patient Core (Relational: Azure SQL)
  ├─ Demographics
  ├─ MRN (primary key)
  ├─ Contact info

Patient Preferences (Document: Cosmos DB)
  ├─ Language
  ├─ Contact method
  └─ Consent settings

Encounters (Delta Lake: ADLS)
  ├─ Visit records (structured)
  ├─ Time-travel audit
  └─ FHIR normalized

Lab Results (Time-Series: Data Explorer + Delta)
  ├─ Historical trends
  ├─ Alert on abnormal
  └─ Analytics queries

DICOM Images (Object Storage: Blob)
  ├─ CT, MRI, X-Ray files
  ├─ Archive after 1 year
  └─ Reference metadata in FHIR

Care Pathways (Graph: Cosmos Gremlin)
  ├─ Provider relationships
  ├─ Facility networks
  └─ Referral chains

Session Data (Cache: Redis)
  ├─ Physician context
  ├─ Patient last-viewed
  └─ TTL: 1 hour
```

---

## Cost Comparison (1TB Annual Storage)

| Storage Type | Cost/TB/Year | Best For |
|--------------|--------------|----------|
| **Relational (Synapse Dedicated)** | $10,000–20,000 | Curated analytics |
| **Delta Lake (ADLS Hot)** | $270 (compute extra) | Processing + ACID |
| **Blob Storage (Hot)** | $276 | Frequent access |
| **Blob Storage (Cool)** | $120 | Monthly access |
| **Blob Storage (Archive)** | $12 | Rare access (restore fee) |
| **Document (Cosmos DB)** | $1,000–10,000 | Semi-structured |
| **Time-Series (Data Explorer)** | $500–2,000 | Real-time metrics |
| **Graph (Cosmos Gremlin)** | $1,000–10,000 | Relationships |
| **Redis Cache** | $2,000–5,000 | Hot cache |

**For NewLife Hospital (100TB Bronze, 50TB Silver, 25TB Gold):**
- Bronze (ADLS Hot): $30K/year
- Silver (ADLS + Delta compute): $40K/year
- Gold (ADLS + Synapse queries): $50K/year
- Total: ~$120K/year (storage + compute)

---

## Storage Best Practices

1. **Tiering:** Hot (0–30d) → Cool (30–90d) → Archive (1–7y)
2. **Partitioning:** By country_code (residency), date (query pruning)
3. **Compression:** Parquet + Snappy codec (10:1 compression)
4. **Indexing:** Z-order Delta Lake on patient_id, facility_id, date
5. **Backup:** Immutable snapshots (blob versioning enabled)
6. **Encryption:** AES-256 at rest, TLS 1.3 in transit, CMK rotation 90d
7. **Audit:** Access logs (Log Analytics), schema changes (Purview)
8. **Retention:** Per jurisdiction (GDPR 7y, HIPAA 6y, India 1y)
