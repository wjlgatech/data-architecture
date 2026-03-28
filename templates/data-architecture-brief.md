# Data Architecture Brief Template
*Technical Architecture Summary for Review and Alignment*

---

**Document:** Data Architecture Brief
**Client:** [Client Organisation Name]
**System / Component:** [Platform Name / Specific Component]
**Version:** 1.0
**Date:** [Date]
**Author:** [Principal Architect Name]
**Status:** Draft | Under Review | Accepted

---

> **What this is:** A Data Architecture Brief is a concise, decision-ready technical document that captures the key architectural choices for a system or component. It is more focused than a full architecture document and more technical than a board deck. Audience: CTO, CIO, Principal Engineers, Architecture Review Board.

---

## 1. Architecture Context

### What We're Building

[2-3 sentences: what system or component this brief covers, what it does, who uses it.]

**Scope of this brief:** [Platform-level | Single layer (e.g., Bronze zone) | Single component (e.g., MDM) | Integration pattern]

**Related documents:**
- [ADR-XXX: related architecture decision record]
- [SoW: engagement context]
- [Prior architecture brief, if iterating]

---

## 2. Business Drivers

*Why this architecture decision matters — in business terms.*

| Driver | Details |
|---|---|
| **Performance requirement** | [E.g., Sepsis alert must fire within 5 minutes of vitals change] |
| **Scale requirement** | [E.g., Support 300 hospitals, 200M patient records by 2027] |
| **Compliance requirement** | [E.g., PHI must not leave the Azure region where it was ingested] |
| **Cost target** | [E.g., Total Azure spend must stay under $X/month at Phase 2 scale] |
| **Operational requirement** | [E.g., 99.9% uptime SLA for patient-facing APIs] |

---

## 3. Architecture Overview

### System Context Diagram

```
[External Actor / Source System]
          │
          ▼
[Ingestion / Integration Layer]
          │
          ▼
[Core Platform — Bronze → Silver → Gold]
          │
    ┌─────┴─────┐
    ▼           ▼
[Analytics]  [API / Streaming]
    │           │
    ▼           ▼
[Consumers: BI | Clinical | Research | External]
```

*Replace with actual architecture diagram — ASCII or embedded image.*

### Layer-by-Layer Summary

| Layer | Technology | Purpose | Key Design Choice |
|---|---|---|---|
| Ingestion | [E.g., ADF + Event Hubs] | [Raw data capture] | [E.g., Event Hub for real-time; ADF for batch] |
| Bronze (Raw) | [E.g., ADLS Gen2 + Delta Lake] | [Immutable source copy] | [E.g., Partitioned by source + date; never overwritten] |
| Silver (Conformed) | [E.g., Databricks DLT] | [Normalised, validated] | [E.g., FHIR R4 canonical; DQ rules enforced] |
| Gold (Domain) | [E.g., Databricks + Synapse] | [Business-ready datasets] | [E.g., Star schema per domain; SLA-backed] |
| Serving | [E.g., FHIR API + Power BI] | [Consumer access] | [E.g., RBAC by role + facility] |
| Governance | [E.g., Azure Purview] | [Catalog + lineage + DQ] | [E.g., Auto-scan + manual classification] |
| Security | [E.g., Azure Private Endpoints + Key Vault] | [Encryption + access control] | [E.g., Customer-managed keys; no public endpoints] |

---

## 4. Key Architecture Decisions

*Each significant decision gets one row. Link to full ADR where relevant.*

| # | Decision | Option Chosen | Alternatives Rejected | Rationale | ADR |
|---|---|---|---|---|---|
| D1 | [E.g., Storage format] | [E.g., Delta Lake] | [E.g., Parquet raw / Iceberg] | [E.g., ACID transactions + time travel for audit; Databricks native] | ADR-001 |
| D2 | [E.g., Orchestration] | [E.g., Databricks DLT] | [E.g., ADF + Spark / dbt Cloud] | [E.g., Streaming + batch unified; lineage native] | ADR-002 |
| D3 | [E.g., MDM approach] | [E.g., Probabilistic MPI] | [E.g., Deterministic / vendor MDM] | [E.g., Health data is dirty — probabilistic handles typos, name changes] | ADR-003 |
| D4 | [E.g., PHI de-ID] | [E.g., Presidio + Azure Cognitive] | [E.g., Manual / rules-only] | [E.g., NER-based catches structured + unstructured PHI] | ADR-004 |
| D5 | [Decision] | [Chosen] | [Rejected] | [Rationale] | [ADR-00X] |

---

## 5. Data Model Summary

### Naming Convention

```
[Source]__[Entity]__[Grain]__[Version]

Examples:
  epic__patient__encounter__v1
  cerner__observation__daily_aggregate__v2
  lab_system__result__raw__v1
```

### Key Entities

| Entity | Zone | Owner | Grain | Update Pattern | PHI Level |
|---|---|---|---|---|---|
| [E.g., Patient] | Gold | [Domain Team] | 1 row per patient | Event-driven | Full PHI |
| [E.g., Encounter] | Silver | [Platform] | 1 row per encounter | Append | Full PHI |
| [E.g., Sepsis Score] | Gold | [Clinical AI] | 1 per patient per 5 min | Overwrite latest | Full PHI |
| [E.g., Bed Occupancy] | Gold | [Operations] | 1 per facility per hour | Aggregate | Aggregate only |

### Data Vault 2.0 (if applicable)

```
HUBs (business keys):
  hub_patient:        patient_hk, patient_bk, load_dts, rec_src
  hub_encounter:      encounter_hk, encounter_bk, load_dts, rec_src

LINKs (relationships):
  link_patient_encounter: patient_encounter_hk, patient_hk, encounter_hk, load_dts, rec_src

SATs (descriptive attributes — versioned):
  sat_patient_demographics:  patient_hk, load_dts, load_end_dts, name, dob, address, ...
  sat_encounter_details:     encounter_hk, load_dts, encounter_type, admit_date, discharge_date, ...
```

---

## 6. Integration Architecture

### Source System Inventory

| Source System | Type | Integration Pattern | Frequency | Volumes | Status |
|---|---|---|---|---|---|
| [E.g., Epic EHR] | [FHIR R4 API] | [SMART on FHIR pull] | [Real-time + daily batch] | [X records/day] | [Phase 1] |
| [E.g., Cerner] | [HL7 v2] | [ADF HL7 Connector] | [Message-driven] | [X messages/day] | [Phase 2] |
| [E.g., PACS] | [DICOM] | [DICOMweb → DICOM Service] | [Near-real-time] | [X images/day] | [Phase 2] |
| [E.g., Billing DB] | [SQL Server] | [Debezium CDC → Event Hubs] | [Real-time CDC] | [X rows/day] | [Phase 1] |

### Integration Sequence (Phase 1)

```
Step 1: SMART on FHIR OAuth2 handshake → access token (Epic)
Step 2: FHIR R4 bulk export → Patient, Encounter, Observation, Condition, MedicationRequest
Step 3: ADF pipeline writes to ADLS Bronze (partitioned: source/year/month/day)
Step 4: DLT pipeline triggers → validates → normalises to canonical FHIR R4 → Silver
Step 5: Gold DLT pipeline aggregates → domain models → serves FHIR API + BI
```

---

## 7. Security Architecture

### Threat Model Summary

| Threat | Control | Monitoring |
|---|---|---|
| Unauthorised PHI access | Azure AD RBAC + Private Endpoints (no public access) | Purview audit log + Sentinel alerts |
| Data exfiltration | DLP policies; no direct DB access (API only) | Unusual data transfer alerts in Defender |
| Injection / API abuse | APIM with rate limiting + WAF | APIM logs → Log Analytics |
| Credential compromise | Key Vault (managed identities; no static keys) | Key Vault access alerts |
| Insider threat | Just-in-time access; minimum privilege; access reviews quarterly | Purview access log |

### Encryption

| Data State | Encryption | Key Management |
|---|---|---|
| At rest (ADLS, SQL) | AES-256 | Customer-managed key (CMK) in Key Vault |
| In transit | TLS 1.3 minimum | Azure-managed certificates |
| In memory (Databricks) | Databricks encryption in motion | Azure-managed |
| Backups | Same as at-rest | CMK |

### Network Topology

```
Internet
  │
  ▼
Azure Front Door (WAF + CDN)
  │
  ▼
APIM (rate limiting, auth, logging)
  │
  ▼
Private Endpoint (VNet integration)
  │ (all traffic stays in private VNet)
  ▼
Databricks VNet-injected cluster
  │
  ▼
ADLS Gen2 (private endpoint; no public access)
```

---

## 8. Data Quality Architecture

### DQ Rule Taxonomy

| Level | Rule Type | Example | Action on Failure |
|---|---|---|---|
| L1 | Completeness | patient_id IS NOT NULL | Quarantine record; alert |
| L2 | Format validity | dob matches YYYY-MM-DD | Quarantine; log |
| L3 | Referential integrity | encounter.patient_id EXISTS in patient | Flag; manual review |
| L4 | Business rule | discharge_date >= admit_date | Flag; clinical review |
| L5 | Statistical anomaly | value outside 3σ of rolling mean | Alert; hold for confirmation |

### DQ Metrics

| Metric | Calculation | Green | Yellow | Red |
|---|---|---|---|---|
| Completeness | % non-null required fields | ≥99% | 95-99% | <95% |
| Timeliness | % records received within SLA | ≥99% | 95-99% | <95% |
| Accuracy | % records passing L4+ rules | ≥98% | 90-98% | <90% |
| Uniqueness | % patients with 1 golden record | ≥99.5% | 97-99.5% | <97% |

---

## 9. Scalability and Performance

### Scale Targets

| Dimension | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|
| Hospitals | [X] | [X] | [X] |
| Active patients | [X]M | [X]M | [X]M |
| Daily records ingested | [X]M | [X]M | [X]M |
| Concurrent API users | [X] | [X] | [X] |
| Storage volume (Bronze) | [X] TB | [X] TB | [X] TB |

### Performance Requirements

| Operation | Target Latency | Mechanism |
|---|---|---|
| FHIR API read (patient record) | <300ms p99 | Gold Delta table + caching |
| Real-time alert (sepsis) | <5 min end-to-end | Event Hub → Spark Streaming → FHIR Flag |
| Dashboard load (Ops) | <2 sec | Power BI Direct Query over Gold |
| Bulk export (research) | <30 min for 1M records | ADF batch → ADLS |

---

## 10. Open Questions and Decisions Pending

| # | Question | Decision Needed By | Decision Owner | Impact if Delayed |
|---|---|---|---|---|
| Q1 | [Open question] | [Date] | [Owner] | [Impact] |
| Q2 | [Open question] | [Date] | [Owner] | [Impact] |
| Q3 | [Open question] | [Date] | [Owner] | [Impact] |

---

## 11. Architecture Review Sign-Off

| Reviewer | Role | Feedback | Sign-Off Date |
|---|---|---|---|
| [Name] | Principal Architect | | |
| [Name] | CTO / Technical Lead (Client) | | |
| [Name] | Security (CISO / Security Engineer) | | |
| [Name] | Data Governance Lead | | |

---

*Template version 1.0 — Data Architecture School Plugin*
*Reference: skill-orchestrator/templates/data-architecture-brief.md*
