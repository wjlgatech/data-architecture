# Cloud Platform Patterns — Shared Knowledge Base

**Scope:** Cross-skill reference for Days 3–5. Used by day3-cloud-data, day4-analytics, day5-modernization skills.
**Maintained by:** day3-cloud-data skill (primary). Later days append sections.

---

## 1. Cloud Provider Comparison — Healthcare Context

| Dimension | Azure (Primary ✅) | AWS (Secondary) | GCP (Excluded) |
|---|---|---|---|
| **Healthcare-specific services** | Azure Health Data Services (FHIR R4, DICOM, MedTech) | AWS HealthLake, Amazon Comprehend Medical | Cloud Healthcare API (less mature) |
| **HIPAA BAA** | 100+ services covered | 100+ services covered | Fewer services covered |
| **FHIR R4 native** | ✅ Azure Health Data Services | ✅ AWS HealthLake | ⚠️ Via Cloud Healthcare API |
| **GDPR compliance certs** | ✅ Strong (EU sovereign cloud option) | ✅ Strong | ✅ Strong |
| **PIPL / China** | Azure China (21Vianet) — air-gapped | AWS China — air-gapped | GCP limited China presence |
| **Global regions** | 60+ regions | 30+ regions | 30+ regions |
| **Healthcare ISV ecosystem** | Largest (Epic, Cerner, Philips, GE) | Strong | Limited |
| **Analytics stack** | Synapse + Fabric + Power BI | Redshift + QuickSight | BigQuery + Looker |
| **Identity integration** | Azure AD / Entra ID (dominant in enterprise) | AWS IAM + Cognito | Google IAM |
| **Cost model** | Slightly higher list price; better EA discounts | Lower compute spot pricing | Most competitive compute |
| **Recommendation for NewLife** | ✅ Primary backbone | APAC supplemental only | Not recommended |

---

## 2. Azure Service Catalog — Healthcare Data Platform

### Core Data Services

| Service | Category | Purpose | Healthcare Use |
|---|---|---|---|
| **Azure Data Lake Storage Gen2** | Storage | Hierarchical namespace object store | Bronze/Silver/Gold zone storage |
| **Azure Databricks** | Processing | Apache Spark managed service | ETL, ML, FHIR normalization |
| **Azure Synapse Analytics** | Analytics | Unified SQL + Spark analytics | Clinical data warehouse, BI |
| **Azure Data Factory** | Ingestion | Managed ETL/ELT pipelines | EHR batch ingestion, ADF HL7 connector |
| **Azure Event Hubs** | Streaming | Kafka-compatible message bus | Vitals streaming, ADT feeds, IoMT |
| **Azure IoT Hub** | IoT | Device management + message routing | Bedside monitors, wearables |
| **Azure Stream Analytics** | Streaming processing | SQL-based real-time analytics | Real-time alerting on vitals |
| **Azure Cache for Redis** | In-memory | Low-latency cache | Patient session data, drug lookup |
| **Azure Cosmos DB** | NoSQL | Multi-model globally distributed | Patient preferences, care plans |
| **Azure SQL Database** | Relational | Managed SQL (PaaS) | Operational databases, reference data |
| **Azure Database for PostgreSQL** | Relational | Open-source managed SQL | Application databases |

### Healthcare-Specific Services

| Service | Purpose | FHIR Support |
|---|---|---|
| **Azure Health Data Services (FHIR)** | FHIR R4 API server, consent, de-ID | Native FHIR R4 / R5 |
| **Azure Health Data Services (DICOM)** | Medical imaging metadata store | DICOMweb standard |
| **Azure Health Data Services (MedTech)** | IoMT device data → FHIR Observations | IoMT → FHIR mapping |
| **Azure Healthcare APIs** | Predecessor to Health Data Services | FHIR R4 |

### Analytics & AI Services

| Service | Purpose | Healthcare Use |
|---|---|---|
| **Azure Machine Learning** | MLOps platform, AutoML, model registry | Sepsis prediction, readmission risk |
| **Azure OpenAI Service** | GPT-4, embeddings (de-ID data only) | Clinical note summarization, ICD coding |
| **Power BI Premium** | BI and dashboards | Clinical dashboards with RLS for PHI |
| **Azure AI Search** | Vector + semantic search | Clinical knowledge base search |
| **Azure Language Service** | NLP for clinical text | Named entity recognition in notes |

### Governance & Security Services

| Service | Purpose |
|---|---|
| **Microsoft Purview** | Data catalog, lineage, PHI classification, DQ monitoring |
| **Azure Key Vault** | CMK management, secrets, certificates |
| **Azure Policy** | Compliance enforcement (HIPAA, NIST 800-53 built-in initiatives) |
| **Microsoft Defender for Cloud** | Security posture, threat protection, compliance score |
| **Microsoft Sentinel** | SIEM/SOAR, threat detection, PHI access anomaly alerts |
| **Azure Monitor + Log Analytics** | Centralized logging, audit trails for HIPAA |
| **Azure API Management** | API gateway, rate limiting, auth, versioning |
| **Azure Front Door** | Global load balancing, WAF, geo-routing for FHIR APIs |
| **Azure Private Link** | Private endpoints (PHI services never on public internet) |
| **Azure ExpressRoute** | Dedicated private circuits (hospitals → cloud) |

---

## 3. Cloud Service Models — IaaS vs PaaS vs SaaS

| Model | Who manages | Examples in Healthcare | When to use |
|---|---|---|---|
| **IaaS** (Infrastructure as a Service) | Customer manages OS, runtime, app | Azure VMs running legacy PACS | Legacy lift-and-shift; avoid for new builds |
| **PaaS** (Platform as a Service) | Provider manages OS + runtime; customer manages app + data | Azure Databricks, Synapse, ADF, ADLS Gen2 | ✅ Default choice for data platform |
| **SaaS** (Software as a Service) | Provider manages everything | Microsoft 365, Epic on Azure, Power BI | End-user productivity, validated clinical software |

**Rule of thumb:** Prefer PaaS over IaaS for all new cloud data workloads. IaaS only when a workload cannot run on PaaS (e.g., specialized legacy software). SaaS for validated clinical applications to reduce compliance burden.

---

## 4. Cloud Data Platform Patterns

### 4.1 Data Warehouse
- **Schema:** Star Schema / Snowflake, predefined structure
- **Storage:** Row-based or columnar (Azure Synapse Dedicated Pool)
- **Ingestion:** ETL (transform before load)
- **Query pattern:** SQL, predefined BI reports
- **Best for:** Structured data, known questions, executive reporting
- **Limitations:** Poor at unstructured data; expensive to change schema; no ML workloads natively

### 4.2 Data Lake
- **Schema:** Schema-on-read, any format (Parquet, JSON, CSV, DICOM, HL7)
- **Storage:** Object store (ADLS Gen2)
- **Ingestion:** ELT (load raw, transform later)
- **Query pattern:** Spark, Python, SQL (via Synapse serverless)
- **Best for:** Raw storage, exploration, ML training data, unstructured clinical notes, DICOM
- **Limitations:** No ACID transactions; governance hard; BI tools struggle with schema-on-read

### 4.3 Data Lakehouse ✅ Recommended for Healthcare
- **Schema:** Schema-on-read (raw) + Schema-on-write (Delta Lake)
- **Storage:** ADLS Gen2 + Delta Lake (ACID, time-travel, schema evolution)
- **Ingestion:** ELT + streaming (Event Hubs + Databricks Streaming)
- **Query pattern:** SQL (Synapse) + Spark (Databricks) + BI (Power BI)
- **Best for:** All healthcare workloads — ACID for PHI integrity, time-travel for audit, ML-ready
- **Architecture:** Medallion (Bronze → Silver → Gold)

### 4.4 Medallion Architecture (Bronze / Silver / Gold)

```
BRONZE (Raw Landing)
├── Immutable, append-only
├── As-received format (HL7, JSON, CSV, DICOM refs, Parquet)
├── Schema: none enforced (schema-on-read)
├── Partitioned: country_code / year / month / day
└── Access: Data Engineers only

SILVER (Conformed + MDM)
├── FHIR R4 normalized
├── Data Vault 2.0 schema (Hubs, Links, Satellites)
├── Golden Patient Record (MPI merged)
├── DQ rules enforced (Great Expectations)
├── Delta Lake (ACID, time-travel)
├── Partitioned: country_code / year / month
└── Access: Engineers + Scientists (PHI — jurisdiction-scoped)

GOLD (Analytics-Ready)
├── Star Schema (Kimball dimensional model)
├── De-identified (Safe Harbor or Expert Determination)
├── Domain marts: Clinical, Financial, Operational, Population Health
├── Power BI DirectQuery with Row-Level Security
└── Access: Analysts, Clinicians (via FHIR API), Executives
```

### 4.5 Data Mesh (When to Consider)
- **Use when:** Organization is large enough to have autonomous domain teams (Clinical, Finance, Operations, Research) who own their data products
- **Prerequisites:** Strong data governance, platform team, self-service infrastructure
- **Healthcare challenge:** HIPAA and GDPR require centralized access control — pure data mesh conflicts with this unless governance is carefully layered
- **Recommendation:** Lakehouse first; introduce mesh principles (domain ownership, data contracts) as the organization matures

---

## 5. Connectivity Patterns — Hospital to Cloud

| Connection | Use Case | Latency | PHI Allowed | Monthly Cost Est. |
|---|---|---|---|---|
| **Azure ExpressRoute 1Gbps** | Large hospitals (>500 beds) | <10ms | ✅ Yes (private) | ~$2,000–$5,000 |
| **Site-to-Site VPN** | Small clinics, new markets | 20–50ms | ✅ Yes (IPSec) | ~$100–$300 |
| **Azure Private Link** | Service-to-service within Azure | <1ms | ✅ Yes | Minimal ($0.01/hr) |
| **Azure VNet Peering** | Region-to-region within Azure | <5ms | ✅ Yes | Data egress only |
| **Public Internet** | Never for PHI | Variable | ❌ Prohibited | N/A |

---

## 6. Multi-Region Topology — Hub-and-Spoke

```
GLOBAL HUB (Azure East US / West Europe)
├── De-identified data only
├── MPI crosswalk (patient IDs, no PHI)
├── Population health aggregates
├── Global analytics and AI models
└── No raw PHI stored

REGIONAL NODES (full PHI, jurisdiction-compliant)
├── EU Node: West Europe + North Europe
│   ├── GDPR compliant, EU residents only
│   └── Azure EU sovereign cloud option for sensitive cases
├── APAC Node: Southeast Asia (Singapore)
│   ├── PDPA, PIPL, APPI compliant
│   └── China: 21Vianet (physically air-gapped, no hub connection)
├── US Node: East US + West US 2
│   ├── HIPAA BAA, state privacy laws
│   └── US residents + US hospitals
└── ME/LATAM Node: UAE North + Brazil South
    ├── DPDP, LGPD compliant
    └── Regional residents only
```

**What flows to the Hub:**
- ✅ De-identified/aggregated clinical metrics
- ✅ Patient crosswalk IDs (no PHI, just system IDs for linking)
- ✅ Population health aggregates (counts, rates — no individual records)
- ✅ AI/ML model artifacts (not training data)
- ❌ Raw PHI (name, DOB, MRN, diagnosis, address)
- ❌ Identified health records of any kind
- ❌ China data (ever — air-gapped by law)

---

## 7. Delta Lake — Key Capabilities for Healthcare

| Capability | Description | Healthcare Use Case |
|---|---|---|
| **ACID Transactions** | Atomic commits, no partial writes | Concurrent reads during vitals updates don't see partial data |
| **Time Travel** | Query historical versions (`VERSION AS OF`, `TIMESTAMP AS OF`) | HIPAA audit: "what was in the patient record on Jan 1?" |
| **Schema Evolution** | Add/rename columns without breaking queries | ICD-10 → ICD-11 migration without pipeline rewrites |
| **Upsert (MERGE)** | Insert-or-update in one operation | Amended lab results update existing record correctly |
| **Z-Order Clustering** | Co-locate related data for fast queries | Cluster by `patient_id` + `encounter_date` for clinical queries |
| **Vacuum** | Remove old file versions for GDPR erasure | GDPR Right to Erasure: delete PHI from all Delta versions |
| **Data Skipping** | Min/max statistics skip irrelevant files | Fast patient lookups without full table scans |

---

## 8. Serverless vs Provisioned Compute — Decision Guide

| Dimension | Serverless (e.g., Synapse Serverless, ADF) | Provisioned (e.g., Synapse Dedicated, Databricks Cluster) |
|---|---|---|
| **Cost model** | Pay per query / run | Pay per hour (even when idle) |
| **Latency** | Cold start delay (30–120s) | Always warm (&lt;1s) |
| **Scale** | Auto-scale to zero | Manual or auto-scale with floor |
| **Best for** | Intermittent analytics, ad-hoc queries | Continuous streaming, real-time pipelines, BI reports requiring &lt;1s |
| **Healthcare example** | Population health research queries | Real-time vitals streaming, physician app backend |

**Rule:** Use serverless for exploration and infrequent analytics. Use provisioned for SLA-bound clinical workloads (real-time physician access, streaming pipelines).

---

*This file is contributed by: day3-cloud-data skill (primary author). See knowledge-base/README.md for contribution guidelines.*
