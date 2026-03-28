# Data Product Patterns — Day 5 Reference

## Data Product Definition

A **data product** is a governed, discoverable, self-describing dataset or API with:
- A named owner who is accountable for quality and availability
- A contractual SLA for uptime and data freshness
- A versioned schema with backward-compatibility guarantees
- A consumer feedback loop that drives product improvement

**It is NOT:** a raw database table, a one-off ETL job, a BI report, or a CSV export.

---

## 8 Dimensions of a Data Product

| Dimension | Raw Table (anti-pattern) | Data Product (target) |
|---|---|---|
| **Owner** | No one / "the data team" | Named product owner with pager duty |
| **SLA** | Best effort | Contractual uptime % + freshness SLA |
| **Schema** | Unstable; breaks consumers without notice | Semantic versioned; breaking changes announced 4 weeks prior |
| **Discovery** | Word of mouth; buried in wiki | Registered in data catalog with description, owner, quality score |
| **Access** | Manual DBA grant | Self-service access request → approval → auto-provisioned |
| **Documentation** | None or stale comments | Auto-generated + human-reviewed data dictionary; sample queries |
| **Quality** | Unknown; no monitoring | DQ rules enforced; quality score visible to consumers in catalog |
| **Feedback Loop** | None | Consumer can rate quality; issues route to product owner; SLA breach = auto-alert |

---

## Data Product Taxonomy

### By Delivery Mechanism

| Type | Description | Healthcare Example | Tooling |
|---|---|---|---|
| **FHIR API** | RESTful API serving FHIR R4 resources | Golden Patient Record, Sepsis Risk Score | Azure Health Data Services |
| **Event Stream** | Real-time event feed | Bed Occupancy Stream, IoMT vitals | Azure Event Hubs + Kafka |
| **SQL View** | Governed SQL view over Gold zone | Population Health Dataset | Databricks / Synapse |
| **File Export** | Structured file package | Research Data Package (de-ID Parquet) | ADLS Gen2 + ADF |
| **REST Inference API** | Synchronous ML scoring endpoint | ICD-10 Coding Suggestions API | Azure ML online endpoint |
| **Power BI Dataset** | Certified BI dataset with RLS | Executive KPI Dashboard | Power BI Premium |

### By PHI Level

| PHI Level | Definition | Access Control | Example |
|---|---|---|---|
| **Full PHI** | Identified patient data | RBAC by facility + role; HIPAA BAA required for consumers | Golden Patient Record |
| **De-ID Safe Harbor** | 18 HIPAA identifiers removed | Broader access; IRB not required | Population Health Dataset |
| **De-ID Expert Determination** | Statistically de-identified by expert | Broadest access; pharma sharing approved | Research Data Package |
| **Aggregate Only** | No individual-level records | Open to operational staff | Bed Occupancy (count, not patient list) |
| **Synthetic** | AI-generated; no real patients | Freely shareable | Training datasets for AI vendors |

---

## Data Product Catalog Design

### Catalog Fields (Azure Purview)

```
data_product_id:       UUID
name:                  "Sepsis Risk Score"
description:           "Real-time sepsis risk score per inpatient, updated every 5 minutes"
owner_name:            "Dr. Sarah Chen"
owner_team:            "Clinical AI Team"
owner_contact:         "sarah.chen@newlife.health"
delivery_mechanism:    "FHIR Flag API"
endpoint:              "https://fhir-api.newlife.health/Flag?code=sepsis-risk"
schema_version:        "2.1.0"
phi_level:             "PHI - role-scoped"
uptime_sla:            99.9
freshness_sla_minutes: 5
dq_score:              94.2
consumer_count:        847
consumer_rating:       4.3 / 5
last_updated:          "2026-03-15T14:22:00Z"
tags:                  ["clinical-ai", "sepsis", "real-time", "icu", "ed"]
```

### Catalog Governance
- New products must be registered BEFORE go-live (not after)
- Quality score updated daily by automated DQ pipeline
- Products with quality score <80% generate automatic alert to owner
- Products with no consumer in 12 months flagged for deprecation review

---

## Data Marketplace Architecture

```
PRODUCER (Domain Team)
    │ Registers product in catalog → sets SLA → deploys DQ rules → publishes endpoint
    ▼
AZURE PURVIEW CATALOG (Discovery)
    │ Consumer searches catalog: "sepsis" → finds product → sees quality score + owner
    ▼
ACCESS REQUEST FLOW
    │ Consumer clicks "Request Access" → notification to data steward
    │ Steward reviews (business justification, PHI level, role appropriateness)
    │ Approves → Azure AD group auto-assigned → access granted
    ▼
CONSUMPTION
    │ Consumer accesses via FHIR API / SQL / Power BI / Event Hub
    │ Access token scoped to approved product only
    ▼
FEEDBACK
    │ Consumer can rate quality (1-5), report issues
    │ Issues routed to product owner → SLA breach triggers escalation
```

---

## Product Versioning Policy

**Semantic versioning:** MAJOR.MINOR.PATCH
- **PATCH (1.0.0 → 1.0.1):** Bug fix, no schema change. Consumers not notified.
- **MINOR (1.0.0 → 1.1.0):** New optional field added. Backward-compatible. Notify consumers.
- **MAJOR (1.0.0 → 2.0.0):** Breaking schema change (field removed, type changed, endpoint moved). 4-week notice required. Legacy version supported for 6 months.

---

## Healthcare Data Product SLA Benchmarks

| Product Type | Uptime SLA | Freshness SLA | Response Latency |
|---|---|---|---|
| Clinical real-time (sepsis, vitals alert) | 99.99% | 5 minutes | <100ms |
| FHIR Patient API (golden record) | 99.99% | Real-time (event-driven) | <300ms |
| Operational BI (bed occupancy) | 99.9% | 5-15 minutes | <2 sec (dashboard load) |
| Population analytics (CMO reporting) | 99.5% | Daily | <30 sec (query) |
| Research data package | 99.5% | Weekly | Minutes (file download) |
| ML inference endpoint (coding AI) | 99.9% | Model updated monthly | <3 sec |
