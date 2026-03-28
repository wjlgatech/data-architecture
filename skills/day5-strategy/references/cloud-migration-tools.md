# Cloud Migration Tools — Day 5 Reference
> AWS · Azure · GCP comparison for healthcare data migration

---

## Platform Selection for Healthcare

| Decision | Recommendation | Rationale |
|---|---|---|
| **Primary clinical platform** | Microsoft Azure | HIPAA BAA included; Azure Health Data Services (FHIR R4 native); strong Epic/Cerner integration; EU data residency controls for GDPR |
| **Population analytics at scale** | GCP BigQuery | Serverless SQL at petabyte scale; columnar performance; cost per query vs. always-on Synapse |
| **Pre-existing AWS facilities** | AWS DMS/SCT | 8 facilities already on AWS — migrate their data to Azure landing zone via DMS rather than forcing platform switch |

**Rule:** PHI stays in Azure (HIPAA BAA). BigQuery receives de-identified, aggregated data only.

---

## AWS Migration Tools

### AWS DMS (Database Migration Service)
**What it does:** Continuous data replication from source to target with minimal downtime. Supports homogeneous and heterogeneous migrations.

**Healthcare use cases:**
- MySQL/PostgreSQL operational databases → Aurora or RDS (for AWS-hosted facilities)
- SQL Server → Azure SQL (cross-cloud migration via DMS + Direct Connect)
- Oracle billing systems → PostgreSQL (schema conversion required)

**Key features:**
- Online migration: source stays live during migration (zero downtime for clinical systems)
- Change Data Capture (CDC): captures changes during migration so no data is lost
- Supports 20+ source/target engines

**Configuration for healthcare:**
```
Source: On-prem Oracle (billing)
Target: Azure SQL MI (via AWS Direct Connect → Azure ExpressRoute)
CDC enabled: YES (captures all writes during migration window)
Replication instance: r5.2xlarge (for 500GB+ databases)
Encryption: TLS in transit; KMS at rest
```

### AWS SCT (Schema Conversion Tool)
**What it does:** Automatically converts schema from one database engine to another. Assesses conversion complexity before you start.

**Healthcare use cases:**
- Oracle stored procedures → PostgreSQL (billing systems with complex PL/SQL logic)
- SQL Server T-SQL → Azure SQL (for MS SQL Server migrations)
- Provides assessment report: "X% of code can be auto-converted; Y% requires manual effort"

**When to use:** Always run SCT BEFORE DMS when source and target are different engines (heterogeneous migration). SCT output is the input to DMS configuration.

### AWS Managed Data Transfer Tools

| Tool | Volume | Use Case | Healthcare Application |
|---|---|---|---|
| **Snowball Edge** | 80TB per device | Offline bulk transfer; <100 Mbps connectivity | 8 facilities with poor internet (rural hospitals); tape library decommission |
| **Snowmobile** | Up to 100PB | Extreme data center migration | Not applicable for NewLife scale |
| **Direct Connect** | Dedicated 1–100 Gbps | Private network: on-prem ↔ AWS | Facilities already on AWS need secure migration path to Azure |
| **Kinesis Firehose** | Streaming, real-time | IoT + event streaming → S3/Redshift | Streaming IoT medical device data from AWS-native deployments |
| **AWS Migration Hub** | N/A | Centralized migration tracking dashboard | Track migration progress across AWS-hosted facilities |
| **DataSync** | PB scale | NFS/SMB/S3 file transfer | Archive migration from on-prem NAS to S3 or Azure Blob |
| **Transfer Family** | N/A | SFTP/FTPS/FTP managed service | Secure file exchange with labs, payers, external partners |

---

## Azure Migration Tools (Primary Platform)

### Azure DMA (Data Migration Assistant)
**What it does:** Assesses on-premises SQL Server + Oracle databases for Azure compatibility. Identifies breaking changes, deprecated features, and unsupported objects before migration begins.

**Healthcare use cases:**
- Assess all legacy SQL Server databases before migration to Azure SQL MI
- Identify stored procedures that need rewriting for Azure compatibility
- Generate assessment report: blocking issues, warnings, informational items

**Run before:** Any Azure SQL migration. DMA output determines migration approach.

**Configuration:**
```
Assessment type: Migration readiness
Source: SQL Server 2012, 2016, 2019
Target: Azure SQL Managed Instance
Output: Compatibility report + remediation scripts
```

### Azure Data Migration Services
**What it does:** Online and offline migration of databases to Azure with minimal downtime. Equivalent to AWS DMS.

**Healthcare use cases:**
- SQL Server → Azure SQL MI (online migration during parallel run)
- MySQL → Azure Database for MySQL (operational clinical databases)
- PostgreSQL → Azure Database for PostgreSQL
- Oracle → Azure SQL (requires SCT-equivalent schema conversion first)

**Key advantage over DMS:** Native integration with Azure — no cross-cloud transfer fees.

### SSMA (SQL Server Migration Assistant)
**What it does:** Schema + data conversion for Oracle, MySQL, Access, and Sybase → SQL Server / Azure SQL.

**Healthcare use cases:**
- Oracle billing system → Azure SQL MI (schema conversion)
- MySQL-based pharmacy system → Azure SQL (application migration)
- Generates T-SQL equivalent of PL/SQL stored procedures

### Synapse Pathway
**What it does:** Automatically translates legacy data warehouse SQL (Teradata, Netezza, IBM Db2, Snowflake) to Azure Synapse Analytics T-SQL.

**Healthcare use cases:**
- Legacy Teradata clinical DWH → Azure Synapse Analytics
- IBM Db2 insurance/claims warehouse → Synapse
- Automates 60–80% of SQL translation; humans review remainder

### Azure Migrate
**What it does:** Centralized hub for assessing and migrating on-premises servers, databases, web apps, and VMs to Azure.

**Healthcare use cases:**
- Discover all on-premises data servers across 300 hospital sites (agentless discovery)
- Assess readiness and right-size Azure targets before committing
- Track migration progress across all 300 facilities in one dashboard

### Azure Backup & Site Recovery (BCDR)
| Tool | Purpose | Healthcare Config |
|---|---|---|
| **Azure Backup** | HIPAA-compliant backup | GRS (Geo-Redundant Storage) — data replicated to paired region ≥300 miles away |
| **Azure Site Recovery** | Disaster recovery | RPO <15 min, RTO <4 hours for clinical systems; ZRS for active production |
| **GRS** | Geographic redundancy | Required for all PHI — automatic failover to secondary region |
| **ZRS (Zone-Redundant Storage)** | Within-region redundancy | Active production data; survives datacenter outage within region |
| **Geo-replication** | Active-active global | EU patient data geo-fenced to EU-West + EU-North only (GDPR) |

### Azure Data Migration Best Practices for Healthcare
1. **Never PHI in Dev/Test** — Use synthetic data (generated via Azure ML or Faker) in all non-production environments
2. **Private Endpoints only** — No PHI traverses public internet; Azure Private Endpoint required for all migration traffic
3. **Customer-Managed Keys (CMK)** — PHI encrypted with keys in Azure Key Vault that client controls (not Microsoft)
4. **BCDR tested before Phase 1** — DR runbook must be executed and pass before any patient data enters the platform
5. **Microsoft Purview tracks everything** — Every migration pipeline is instrumented; lineage visible in Purview catalog

---

## GCP Migration Tools

### Overview: GCP Google Transfer Appliance (GTA)
**What it does:** Physical hardware appliance for offline data capture and bulk upload to Google Cloud Storage.

**Capabilities:**
- Fast and secure data transfers for any dataset or network speed
- Across-cloud transfers (Azure → GCP)
- Offline transfer for facilities with poor connectivity
- Backup and archival
- Multi-regional setups (designed for video streaming, content delivery)
- Migrate data to: Google Cloud Storage, BigQuery, or Dataproc
- Zero carbon emissions
- 11 nines (99.999999999%) durability
- Single API for all storage classes

### GCP Data Migration Types Decision Tree

```
Data Type?
├── UNSTRUCTURED
│   ├── Need Mobile SDKs → Firebase Storage
│   └── No Mobile → Cloud Storage
└── STRUCTURED
    ├── TRANSACTIONAL WORKLOAD
    │   ├── SQL
    │   │   ├── One database enough → Cloud SQL
    │   │   └── Horizontal scalability → Cloud Spanner
    │   └── No SQL
    │       ├── Need Mobile SDKs → Firebase Realtime DB
    │       └── No Mobile → Cloud Datastore
    └── DATA ANALYTICS WORKLOAD
        ├── Millisecond latency → Cloud Bigtable
        └── Latency in seconds → BigQuery  ← PRIMARY for NewLife analytics
```

### GCP Cloud Data Migration Tools

| Tool | Description | NewLife Use Case |
|---|---|---|
| **Online Transfer** | Move data via any network using drag-and-drop, GSUTIL, or JSON API | Ad-hoc data transfers during analytics setup |
| **Cloud Storage Transfer Service** | Transfer data from one cloud to another (Azure → GCS) | Regular analytics sync: Azure (PHI masked) → GCS → BigQuery |
| **BigQuery Data Transfer Service** | Schedule and automate data transfers from SaaS applications to BigQuery | Population health analytics; connects to Google Ads, Campaign Manager, YouTube Content |
| **Transfer Appliance** | Securely capture, ship, and upload data to Google Cloud Storage using physical hardware | Offline bulk transfer for legacy tape libraries and archival data (>1 PB scenarios) |

### Benefits of GCP Data Migration Services (Key Details)
- `gsutil` command line, drag-and-drop, JSON API enable flexible online transfer
- BigQuery DTS connects directly to: Google Ads, Campaign Manager, Google Ad Manager, YouTube Content (for marketing analytics use cases)
- Cloud Storage Transfer Service backs up data to GCS bucket; supports one-time or recurring transfers; can delete existing objects in destination bucket
- Transfer Appliance captures up to 1 petabyte of data per appliance; data encrypted at moment of capture; decrypted once ingested to final storage bucket; mountable as NAS in datacenter

### GCP Best Practices for Healthcare Analytics

| Practice | Detail |
|---|---|
| **Define "close"** | Identify GCP regions nearest to hospital clusters to minimize query latency and comply with data residency |
| **Getting data closer** | Choose GCP regions strategically for compliance (EU-West for EU patients), performance, and cost-effectiveness |
| **Right transfer method** | Evaluate Storage Transfer Service vs. Transfer Appliance based on volume and network bandwidth |
| **Estimating costs** | Use GCP pricing calculator to account for data ingress, egress, and network usage fees before committing |
| **Increase network bandwidth** | Work with ISP to ensure sufficient bandwidth; use GCP Dedicated Interconnect for faster transfers |
| **Transferring data from afar** | Mitigate latency via parallel transfers, optimized network settings, GCP edge network |

### GCP Use Cases Applicable to NewLife

| Use Case | GCP Service | NewLife Application |
|---|---|---|
| Data center migration | Cloud Storage + BigQuery | Population analytics data center migration |
| Decommission tape libraries | Transfer Appliance | Legacy archive data from pre-2010 paper/tape records |
| Backup and archival | Cloud Storage (Coldline/Archive) | Long-term PHI-free archival at lowest cost |
| Content storage and delivery | Cloud Storage (multi-regional) | Patient education content, research publications |
| ML training data migration | BigQuery + Dataproc | De-identified ML training datasets for AI model development |

---

## Tool Selection Decision Matrix

| Scenario | Primary Tool | Why |
|---|---|---|
| SQL Server → Azure SQL MI (online) | Azure Data Migration Services | Native Azure, minimal downtime, HIPAA-compliant |
| Oracle → Azure SQL (schema conversion) | SSMA + Azure DMA | Schema conversion first, then migration |
| Legacy Teradata DWH → Synapse | Synapse Pathway | Automates SQL translation |
| Offline bulk transfer (rural facility <100Mbps) | AWS Snowball or GTA | Physical transfer faster than network at this scale |
| Streaming IoT → cloud | Azure Event Hubs | Real-time ingestion with HIPAA controls |
| Azure → GCP (analytics sync, de-identified) | Cloud Storage Transfer Service | Cloud-to-cloud, scheduled, cost-effective |
| Cross-facility server discovery | Azure Migrate | Agentless; single dashboard for 300 hospitals |
| EHR API (FHIR-native) | Azure Health Data Services | FHIR R4 native; direct Epic/Cerner integration |
