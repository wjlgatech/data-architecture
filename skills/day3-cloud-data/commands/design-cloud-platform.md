# Command: /design-cloud-platform

Design a cloud platform strategy for a healthcare organization, including provider selection, service stack mapping, and regional deployment.

## 5-Step Design Process

### 1. ASSESS Requirements

Before selecting a cloud provider, understand:

- **Scale:** Number of patients, hospitals, countries, daily data volume
- **Compliance Jurisdictions:** HIPAA (US), GDPR (EU), PIPL (China), DPDP (India), PDPA (Thailand), LGPD (Brazil), Privacy Act (Australia), APPI (Japan)
- **Existing Ecosystem:** On-prem EHR (Epic, Cerner, SAP), EDW (Teradata, Snowflake), BI tools (Power BI, Tableau, MicroStrategy)
- **Latency SLAs:** Physician access (<300ms), analytics (hourly), batch reporting (daily)
- **Team Expertise:** Azure, AWS, GCP; Kubernetes, containerization, data engineering maturity
- **Budget Model:** CapEx (on-prem) vs OpEx (cloud); expected cloud spend growth

**Assessment Checklist:**
- [ ] Identify all countries where you operate (to match cloud regions & compliance)
- [ ] List current EHR systems and their HL7/FHIR capabilities
- [ ] Document all regulatory requirements (HIPAA, GDPR, PIPL, DPDP, PDPA, LGPD)
- [ ] Map existing cloud investments (if any) and vendor contracts
- [ ] Define latency, availability, and disaster recovery targets
- [ ] Estimate 5-year cloud cost envelope

---

### 2. SELECT Provider

**Cloud Provider Comparison for Healthcare:**

| Dimension | Azure | AWS | GCP |
|-----------|-------|-----|-----|
| **HIPAA BAA** | ✅ Signed across 100+ services | ✅ Signed but narrower scope | ❌ Limited, unsigned |
| **FHIR-Native** | ✅ Azure Health Data Services (R4) | ⚠️ HealthLake (strong but not R4-first) | ⚠️ Cloud Healthcare API (less mature) |
| **Compliance Certs** | ✅ GDPR, ISO 27001, HITRUST, SOC 2, HIPAA, CSA, FedRAMP | ✅ GDPR, ISO, SOC 2, HIPAA, FedRAMP | ✅ GDPR, ISO, SOC 2, but weaker HIPAA footprint |
| **Regional Coverage** | 60+ regions (broadest) | 30+ regions | 40+ regions |
| **Regulatory Isolation** | ✅ Azure China (21Vianet) air-gapped; Azure Government (FedRAMP) | ⚠️ AWS GovCloud (US only) | ⚠️ Limited sovereign options |
| **MDM / Data Governance** | ✅ Azure Purview (healthcare-first) | ❌ Glue Catalog (generic) | ⚠️ Data Catalog (basic) |
| **Analytics Stack** | ✅ Synapse (SQL + Spark unified) | ⚠️ Redshift + EMR (separate) | ✅ BigQuery (powerful but separate from ML) |
| **Microsoft 365 Integration** | ✅ Teams, M365, Exchange native | ❌ No integration | ❌ No integration |
| **Pricing** | Per-service, competitive | Per-service, cheapest in high-volume | Per-service, expensive for healthcare |

**Decision Framework:**

```
Is this a new greenfield project?
  → YES: Azure (purpose-built for healthcare, FHIR-native)
    → Primary: Azure in all regions
    → Secondary: AWS only for Indonesia, Thailand (Azure presence weaker)

Is this a lift-and-shift of existing AWS infrastructure?
  → YES: AWS (minimal refactoring)
    → But plan migration to Azure long-term for healthcare benefits

Does your organization already have Microsoft 365?
  → YES: Azure (single identity plane, Teams integration, seamless)

Do you have requirements for ultra-low-latency OLAP analytics (< 1 sec)?
  → YES: Consider AWS Redshift or GCP BigQuery
    → But Azure Synapse (serverless) is now competitive

Is data residency mandatory (no cross-border data at all)?
  → YES: Regional Azure or AWS in that country
    → China? Only Azure China (21Vianet), air-gapped
    → EU? Azure EU regions or AWS EU
    → India? Azure India Central or AWS Asia Pacific (Mumbai)

Multi-cloud requirement?
  → AVOID if possible (high cost, attack surface, data sync complexity)
  → If unavoidable: Azure backbone + AWS specific gaps (e.g., HealthLake for NLP)
  → Use Azure Arc to manage across clouds from one control plane
```

---

### 3. MAP Services

**Azure Service Stack for NewLife Hospital Healthcare Lakehouse:**

| Layer | Service | Purpose | Config Notes |
|-------|---------|---------|--------------|
| **INGESTION** | Azure Data Factory | Batch ETL from 300 hospital EHRs | HL7 v2 / FHIR R4 connectors; Self-Hosted IR at each hospital |
| | Azure Event Hubs | Real-time streaming (vitals, ADT, IoMT) | Partitioned by country_code; HIPAA-compliant |
| | Azure IoT Hub | Device telemetry from bedside monitors | Device registry, security, MQTT/AMQP |
| | Azure Health Data Services FHIR Connector | FHIR R4 push from modern EHRs | SMART on FHIR OAuth, consent enforcement |
| **STORAGE** | Azure Data Lake Storage Gen2 | Bronze/Silver/Gold zones | RBAC, CMK encryption, tiered (Hot/Cool/Archive) |
| | Azure Blob Storage | DICOM images, unstructured docs | Archive tier for cost |
| **PROCESSING** | Azure Databricks | Spark for transformation, ML, streaming | Delta Lake native; FHIR normalization; Feature Store |
| | Azure Synapse Analytics | SQL + Spark analytics engine | Serverless SQL (ad-hoc), Dedicated SQL (BI), Spark Pools (ETL) |
| **APIs** | Azure Health Data Services | FHIR R4 API for physician apps | SMART on FHIR, 99.99% SLA, geo-distributed |
| | Azure API Management | Rate limiting, JWT validation, versioning | Sits in front of FHIR service |
| | Azure Front Door | Global load balancing, DDoS protection | Geo-routes to nearest FHIR endpoint |
| **MDM / GOVERNANCE** | Azure Purview | Data catalog, lineage, DQ policies | PHI classification, data stewardship |
| | Azure Synapse | DQ framework (Great Expectations) | Automated data quality monitoring |
| **ANALYTICS** | Power BI Premium | Clinical dashboards with RLS | Row-level security by facility, region |
| | Azure Machine Learning | AutoML, model registry, responsible AI | Clinical risk models, fairness dashboards |
| | Azure OpenAI | LLM for clinical NLP (de-ID only) | ICD-10 coding, note summarization |
| **SECURITY** | Azure Key Vault | CMK management for encryption | Separate subscriptions for key vaults |
| | Azure AD / Entra ID | Identity, MFA, Conditional Access | RBAC + ABAC for data access |
| | Azure Defender for Cloud | Threat protection, compliance scoring | HIPAA / NIST 800-53 benchmark |
| | Azure Private Link | Network isolation for all services | PHI services not internet-accessible |
| | Azure Firewall Premium | Stateful firewall, DDoS, WAF | Blocks lateral movement, enforces NSGs |
| | Microsoft Sentinel | SIEM, threat detection, automated response | PHI access anomalies, bulk export alerts |
| **NETWORKING** | Azure ExpressRoute | Dedicated circuit (hospital ↔ cloud) | 99.95% SLA, private, encrypted |
| | Azure VNet | Network isolation per region | Private endpoints for all services |
| | Site-to-Site VPN | Small clinics (ExpressRoute alternative) | IPSec, acceptable for non-critical flows |

---

### 4. DESIGN Connectivity

**Network Topology:**

```
┌─────────────────────────────────────────────────────────────────┐
│                   GLOBAL INTERNET (Public)                      │
└──────────────────────────────────────────────────────────────────┘
                              ▲
                              │ (Physician mobile apps)
                              │
        ┌─────────────────────┼────────────────────┐
        │                     │                    │
   [Azure Front Door]      [Azure FD]         [Azure FD]
    (us.api.com)         (eu.api.com)       (apac.api.com)
        │                     │                    │
        ▼                     ▼                    ▼
   [US FHIR]              [EU FHIR]          [APAC FHIR]
   (East US)             (West Europe)       (SE Asia)
        │                     │                    │
        │ Private Link        │ Private Link       │ Private Link
        │                     │                    │
        ▼                     ▼                    ▼
   [US ADLS]              [EU ADLS]          [APAC ADLS]
   (Silver/Gold)          (Silver/Gold)      (Silver/Gold)
   Full PHI               Full PHI            Full PHI
        │                     │                    │
        └─────────────────────┼────────────────────┘
                              │ VNet Peering
                              │ (De-ID only)
                              ▼
                       [GLOBAL HUB]
                       (Azure US)
                    (De-ID data only)
                    Population Health
                   Cross-country Analytics

┌─────────────────────────────────────────────────────────────────┐
│                     HOSPITAL NETWORKS                           │
│                   (On-Premises / Private)                       │
└──────────────────────────────────────────────────────────────────┘
        │                     │                    │
    ExpressRoute          ExpressRoute        ExpressRoute
    (EU Hospital)        (APAC Hospital)     (US Hospital)
        │                     │                    │
        └──────────┬──────────┴────────────┬───────┘
                   │                      │
            [Site-to-Site VPN]  [ExpressRoute redundancy]
                   │                      │
          [Regional VNet Gateway]
```

**Connectivity Architecture:**

- **Hospital → Regional Node:** Azure ExpressRoute (dedicated circuit, 99.95% SLA) or Site-to-Site VPN (9.9% SLA)
  - PHI encrypted in transit (TLS 1.3)
  - Hospital-side: ADF Self-Hosted Integration Runtime (SHIR) within DMZ
  - Cloud-side: Private Endpoint for ADLS Gen2, Azure Health Data Services
  - NO public internet for PHI

- **Regional Node → Global Hub:** Azure VNet Peering or Private Endpoint
  - De-identified data only (no PHI crosses)
  - GDPR/PIPL/DPDP enforcement at data classification layer
  - Cross-region encryption (CMK managed separately per region)

- **Global Physician Access:** Azure Front Door (geo-load balanced)
  - Nearest regional FHIR endpoint automatically
  - Failover to next region in <60 sec if one region down
  - DDoS protection, WAF, rate limiting built-in

---

### 5. GOVERN Compliance & Operations

**Azure Policy for Healthcare Compliance:**

```
Enforce:
  ✅ All ADLS encryption must use CMK (not Microsoft-managed)
  ✅ No public blob endpoints (Private Link mandatory)
  ✅ All networking uses Private Link or VNet service endpoints
  ✅ HIPAA / NIST 800-53 compliance baseline (built-in initiatives)
  ✅ All FHIR API calls logged to Log Analytics
  ✅ Backup retention ≥ 30 days (HIPAA requirement)
  ✅ No storage account with shared access signatures (SAS) > 24h
  ✅ All VMs must be patched within 7 days
  ✅ MFA required for all human access to PHI services
```

**Azure Purview for Data Governance:**

- **Catalog:** Auto-discover all data sources (ADLS, FHIR, Synapse, Event Hubs)
- **Classification:** Tag data as PHI, PII, or De-ID (automated by data contracts)
- **Lineage:** Track data flow from hospital EHR → Bronze → Silver → Gold
- **Data Governance:** Define data stewards per domain (Patient, Encounter, Drug, Lab)
- **DQ Policies:** Enforce Great Expectations rules at ingestion
- **Compliance:** Map data assets to HIPAA controls and GDPR articles

**Microsoft Sentinel for Security Operations:**

- **SIEM:** Centralize logs from all Azure services
- **Detection:** Pre-built rules for HIPAA violations (e.g., bulk PHI exports, after-hours access)
- **Response:** Automated playbooks (disable account, revoke token, escalate alert)
- **Audit Trail:** Query logs for "who accessed patient X's record when and from where"

---

## Key Decision Tables

### Azure Service Comparisons

**Batch Ingestion: ADF vs Synapse Pipelines vs Azure Automation**

| Feature | ADF | Synapse Pipelines | Automation |
|---------|-----|-------------------|-----------|
| **HL7/FHIR Connectors** | ✅ Built-in | ❌ Generic only | ❌ No |
| **Scaling** | Auto-scale (unlimited) | Attached to Synapse pool | Manual |
| **Cost Model** | Pay per activity run | Included in Synapse | Per-runbook |
| **Healthcare Suitability** | ⭐⭐⭐ BEST | ⭐⭐ OK | ❌ Not recommended |

**Streaming: Event Hubs vs Service Bus vs IoT Hub**

| Feature | Event Hubs | Service Bus | IoT Hub |
|---------|-----------|-------------|---------|
| **Throughput** | 1M+ events/sec | 1K messages/sec | 1M+ events/sec |
| **Latency** | <5 sec | Variable | <5 sec |
| **Partition by** | Country_code, facility | Message properties | Device ID |
| **Cost** | Lower (throughput units) | Higher | Moderate (per device) |
| **Healthcare Use Case** | Vitals, ADT, HL7 streams | Service bus for workflows | IoMT/bedside sensors |

**Analytics: Synapse vs Databricks vs BigQuery**

| Feature | Synapse | Databricks | BigQuery |
|---------|---------|-----------|----------|
| **SQL** | ✅ T-SQL (SQL Server) | ✅ Spark SQL | ✅ Standard SQL |
| **Apache Spark** | ✅ Built-in Spark Pools | ✅ Native, first-class | ⚠️ Via Dataproc (separate) |
| **Delta Lake** | ✅ Native | ✅ Native (created Delta) | ❌ BigQuery native format |
| **ML Integration** | ⚠️ Via Azure ML | ✅ MLflow, Feature Store | ✅ BigQuery ML |
| **Cost** | Per DWU (provisioned) | Per compute hours | Per TB scanned |
| **Healthcare** | ⭐⭐⭐ Azure ecosystem | ⭐⭐⭐ Best Spark/ML | ⭐⭐ GCP ecosystem only |

---

## Cost Optimization Strategies

1. **Storage Tiering:** Hot (0–30d) → Cool (30–90d) → Archive (1+ yr). Could reduce 60% of ADLS costs.
2. **Compute On-Demand:** Synapse serverless SQL (pay per TB scanned, no pool provisioning).
3. **Databricks:** Use auto-scaling clusters; terminate when idle. Enable UC (Unity Catalog) for multi-workspace cost allocation.
4. **Avoid Cross-Region Data Transfer:** Each GB egress = $0.02. Regional hubs for each jurisdiction.
5. **Reserved Instances:** For stable batch jobs (ADF, Databricks), purchase 1-yr RIs for 30% discount.

---

## Deliverables

1. **Cloud Provider Recommendation** with justification
2. **Azure Service Stack Diagram** (ASCII/Mermaid)
3. **Regional Topology** (hub-and-spoke, connectivity, failover)
4. **Network Architecture** (ExpressRoute, Private Link, VNet isolation)
5. **Compliance Mapping** (Azure Policy, Purview, Sentinel)
6. **5-Year Cost Estimate** (by service, by region)
7. **Migration Roadmap** (if applicable)
