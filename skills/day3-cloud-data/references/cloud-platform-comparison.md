# Reference: Cloud Platform Comparison for Healthcare

## Azure vs AWS vs GCP — Comprehensive Healthcare Comparison

### Cloud Provider Scorecard

| Dimension | Azure | AWS | GCP |
|-----------|-------|-----|-----|
| **HIPAA BAA Signed** | ✅ Yes, 100+ services | ✅ Yes, narrower scope | ❌ Limited/Unsigned |
| **FHIR-Native Service** | ✅ Azure Health Data Services (R4) | ⚠️ HealthLake (capable, not native) | ⚠️ Cloud Healthcare API (basic) |
| **Compliance Certifications** | ✅✅✅ GDPR, ISO 27001, HITRUST, SOC 2, FedRAMP, CSA | ✅✅ GDPR, ISO, SOC 2, FedRAMP | ✅ GDPR, ISO, SOC 2 (weaker HIPAA) |
| **Regional Coverage** | ✅ 60+ regions (broadest) | 30+ regions | 40+ regions |
| **Sovereign Cloud** | ✅ Azure Government (FedRAMP), Azure China (21V) | ⚠️ AWS GovCloud (US-only), no China | ❌ Limited |
| **Data Governance Tool** | ✅ Azure Purview (healthcare-first) | ❌ AWS Glue Catalog (generic) | ⚠️ Google Data Catalog (basic) |
| **Analytics Stack** | ✅✅ Synapse SQL + Spark unified | ✅ Redshift + EMR (separate) | ✅ BigQuery (powerful, separate ML) |
| **ML Ecosystem** | ✅ Azure ML (responsible AI, fairness) | ✅ SageMaker (strong) | ✅ Vertex AI (strong) |
| **Microsoft 365 Integration** | ✅✅ Teams, Exchange, OneDrive native | ❌ None | ❌ None |
| **Pricing** | Moderate ($0.05–0.10/GB analytics) | Lower (high-volume discount) | Higher ($6–7 per TB BigQuery scan) |

### Azure Service Stack for Healthcare Data Platforms

| Layer | Service | Purpose | Healthcare Unique Features |
|-------|---------|---------|---------------------------|
| **INGESTION** | Azure Data Factory | Batch ETL (EHR, labs, billing) | HL7 v2 / FHIR R4 connectors; Self-Hosted IR for hospital networks |
| | Azure Event Hubs | Real-time streaming | HIPAA-compliant message bus; partitionable by country_code for residency |
| | Azure IoT Hub | IoMT device telemetry | Device registry, MQTT/AMQP, firmware updates for bedside monitors |
| **STORAGE** | Azure Data Lake Gen2 | Bronze/Silver/Gold zones | Hierarchical namespace, RBAC, customer-managed encryption, tiering |
| | Azure Blob Storage | DICOM images, unstructured | Immutable storage for compliance, archive tier for cost |
| **PROCESSING** | Azure Databricks | Spark ETL, ML, streaming | Delta Lake (ACID, time-travel), FHIR normalization, Feature Store |
| | Azure Synapse Analytics | SQL analytics + Spark | Unified platform (unlike Redshift + EMR), serverless SQL option |
| **FHIR/APIs** | Azure Health Data Services | FHIR R4 API | SMART on FHIR, consent enforcement, DICOM service (images) |
| | Azure API Management | Rate limiting, auth, versioning | JWT validation, DDoS protection, analytics |
| **GOVERNANCE** | Azure Purview | Data catalog, DQ, lineage | PHI classification, healthcare-first tagging, compliance mappings |
| **IDENTITY** | Azure AD / Entra ID | Authentication, MFA, Conditional Access | RBAC + ABAC, device compliance checks, PIM for break-glass |
| **SECURITY** | Azure Defender for Cloud | Threat protection, compliance scoring | HIPAA / NIST 800-53 benchmarks built-in |
| | Azure Key Vault | CMK management | Separate subscription, HSM backing (FIPS 140-2 Level 3) |
| **BI/ANALYTICS** | Power BI Premium | Clinical dashboards | Row-level security (RLS) per facility/region |
| **AI/ML** | Azure Machine Learning | Model training, governance | Responsible AI (fairness, explainability), MLflow tracking |
| | Azure OpenAI | LLM for NLP | ICD-10 auto-coding, clinical note summarization (de-ID only) |

---

## AWS Healthcare Stack

| Layer | Service | Healthcare Features | Limitations |
|-------|---------|-------------------|------------|
| **INGESTION** | AWS Glue | Generic ETL (not FHIR-native) | No HL7 v2 parsers; requires custom transforms |
| | Amazon Kinesis | Real-time streaming | Standard, no healthcare compliance guarantees |
| **STORAGE** | Amazon S3 | Data lake (cheap) | Plain object storage (no Azure Purview equivalent) |
| **ANALYTICS** | Amazon Redshift | Data warehouse | Separate from EMR (unlike Azure Synapse unified) |
| | Amazon EMR | Spark processing | Works, but no Delta Lake native (requires Delta configs) |
| **FHIR** | AWS HealthLake | FHIR R4 store | Capable but not native; requires separate architecture |
| **AI/ML** | SageMaker | Strong ML platform | No healthcare-specific governance; separate from analytics |
| **SECURITY** | AWS Secrets Manager | CMK management | Works, but less integrated than Key Vault |

**AWS Strengths:** Cheaper in high-volume scenarios; strong ML via SageMaker; large APAC footprint (good for Indonesia, Thailand)

**AWS Weaknesses:** No unified analytics (Redshift + EMR is two systems); no FHIR-native service; weaker healthcare compliance certifications

---

## GCP Healthcare Stack

| Layer | Service | Healthcare Features | Limitations |
|-------|---------|-------------------|------------|
| **ANALYTICS** | Google BigQuery | Powerful OLAP (very fast on large data) | No Spark integration; separate from Cloud ML |
| **ML** | Vertex AI | Managed ML platform | Less healthcare-specific governance |
| **FHIR** | Cloud Healthcare API | FHIR store (basic) | Not as mature as Azure or AWS HealthLake |
| **DATA CATALOG** | Google Data Catalog | Basic tagging | No healthcare PHI classification rules |

**GCP Strengths:** BigQuery is exceptional for analytics speed; strong ML via Vertex AI

**GCP Weaknesses:** Limited HIPAA BAA coverage; fewer compliance certifications; no healthcare-specific services; FHIR support weaker

---

## Healthcare-Specific Cloud Services Comparison

### FHIR Service Comparison

| Feature | Azure Health Data Services | AWS HealthLake | GCP Cloud Healthcare API |
|---------|---------------------------|----------------|------------------------|
| **FHIR Standard** | R4 (conformant) | R4 (conformant) | R4 (conformant) |
| **Consent Management** | ✅ Built-in | ⚠️ Manual | ❌ No |
| **Compliance Certs** | ✅ HIPAA BAA, GDPR | ✅ HIPAA BAA | ⚠️ Limited HIPAA support |
| **Analytics Integration** | ✅ Native to Synapse/Purview | ⚠️ Export to S3/Redshift | ⚠️ Export to BigQuery |
| **Maturity** | ✅ Production-ready | ✅ Production-ready | ⚠️ Newer, less proven |

### Data Warehouse Comparison

| Feature | Azure Synapse | AWS Redshift | GCP BigQuery |
|---------|---------------|--------------|-------------|
| **Spark Integration** | ✅ Native Spark Pools | ⚠️ Separate EMR | ❌ Dataproc (separate) |
| **ACID Transactions** | ✅ Delta Lake | ⚠️ Redshift Spectrum (limited) | ✅ BigQuery (native) |
| **Time-Travel** | ✅ Delta (versioning) | ❌ No | ❌ No (table snapshots only) |
| **Pricing Model** | Pay per DWU or serverless | Per node, reserved capacity | Per TB scanned (cheapest if small queries) |
| **ML Integration** | ✅ Azure ML native | ⚠️ SageMaker separate | ✅ Vertex AI native |

---

## Cost Comparison (12-Month Estimate for 100TB Data Lake)

### Scenario: NewLife Hospital (200M patients, 90+ countries, 100TB Bronze, 50TB Silver, 25TB Gold)

**Azure Stack:**
- ADLS Gen2 (100TB Bronze + 50TB Silver + 25TB Gold): ~$5,500/mo (tiered)
- Databricks (Spark clusters, 200 compute hours/month): ~$3,000/mo
- Synapse (serverless SQL, 100 queries/day): ~$1,500/mo
- FHIR Service: ~$500/mo
- Power BI Premium: ~$500/mo
- Total: ~$11,000/mo (~$132,000/year)

**AWS Stack:**
- S3 (100TB Bronze + 50TB Silver + 25TB Gold): ~$3,500/mo (cheaper)
- EMR (Spark clusters): ~$3,500/mo
- Redshift (DC2 node cluster): ~$4,000/mo
- HealthLake: ~$1,000/mo
- QuickSight BI: ~$500/mo
- Total: ~$12,500/mo (~$150,000/year)

**GCP Stack:**
- Cloud Storage (175TB): ~$3,000/mo
- Dataproc (Spark): ~$2,500/mo
- BigQuery (100 queries/day, 50GB/query): ~$2,500/mo
- Cloud Healthcare API: ~$1,000/mo
- Looker BI: ~$3,000/mo
- Total: ~$12,000/mo (~$144,000/year)

**Conclusion:** Azure and GCP are cheaper long-term; AWS more expensive but strong in APAC. For healthcare, Azure's integrated ecosystem justifies slight cost premium.

---

## Compliance Certification Coverage

### HIPAA Technical Safeguards Mapping

| HIPAA Requirement | Azure | AWS | GCP |
|-------------------|-------|-----|-----|
| **Access Control** | ✅ Azure AD RBAC + ABAC | ✅ IAM + attribute-based | ⚠️ IAM (basic ABAC) |
| **Audit Controls** | ✅ Log Analytics + Sentinel | ✅ CloudTrail + GuardDuty | ⚠️ Cloud Audit Logs |
| **Transmission Security** | ✅ TLS 1.3 + Private Link | ✅ TLS 1.2/1.3 + VPC | ⚠️ TLS 1.2/1.3 |
| **Encryption at Rest** | ✅ AES-256 + CMK | ✅ AES-256 + KMS | ✅ AES-256 + Cloud KMS |

### GDPR Article Mapping

| GDPR Article | Azure | AWS | GCP |
|--------------|-------|-----|-----|
| **Art. 5 (Lawfulness)** | ✅ Built-in consent tracking | ⚠️ Manual | ⚠️ Manual |
| **Art. 32 (Security)** | ✅ Defender for Cloud, encryption | ✅ Similar coverage | ⚠️ Basic coverage |
| **Art. 33 (Breach Notification)** | ✅ Automated alerts | ✅ Similar | ⚠️ Manual |
| **Art. 44–49 (Data Transfer)** | ✅ Standard Contractual Clauses (SCCs) | ✅ SCCs available | ✅ SCCs available |

---

## Recommendation Matrix

**Choose Azure if:**
- ✅ You need FHIR-native service (Health Data Services)
- ✅ You use Microsoft 365 / Teams already
- ✅ You need unified Synapse (SQL + Spark)
- ✅ You require healthcare-specific governance (Purview)
- ✅ You operate in 60+ regions globally (broadest coverage)
- ✅ You need sovereign cloud (GovCloud, China)

**Choose AWS if:**
- ✅ You have strong AWS expertise already
- ✅ You need strong ML via SageMaker
- ✅ You operate primarily in APAC (Indonesia, Thailand)
- ✅ You want to use HealthLake for FHIR
- ✅ You want lowest baseline costs (but higher total cost of ownership for healthcare)

**Choose GCP if:**
- ✅ You need ultra-fast analytics (BigQuery)
- ✅ You have strong ML/data science focus (Vertex AI)
- ✅ You want cheapest per-query analytics (but can spike)

**Do NOT choose single cloud for healthcare if:**
- ❌ You need multi-cloud redundancy (adds complexity, cost, attack surface)
- ❌ You operate in China (use Azure China 21Vianet, not multi-cloud)

---

## Total Cost of Ownership (TCO) Over 5 Years

| Dimension | Azure | AWS | GCP |
|-----------|-------|-----|-----|
| **Cloud services** | $660K | $900K | $720K |
| **Healthcare compliance** | $100K (built-in) | $150K (custom) | $200K (custom) |
| **Team training** | $50K | $40K | $50K |
| **Migration services** | $200K | $250K | $200K |
| **Ongoing operations** | $150K (lower) | $200K (higher) | $180K (medium) |
| **TOTAL TCO** | **$1.16M** | **$1.54M** | **$1.35M** |

**Conclusion:** Azure wins for healthcare, mainly due to native FHIR service and integrated governance.
