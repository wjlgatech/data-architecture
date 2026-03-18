# Command: /multi-region-plan

Design a hub-and-spoke multi-region architecture to comply with data residency laws (GDPR, PIPL, DPDP, PDPA, LGPD) while enabling global analytics.

## 5-Step Multi-Region Design

### 1. MAP Jurisdictions

**Global Healthcare Regulatory Map:**

| Region | Key Regulations | Countries | Data Residency | PHI Storage |
|--------|-----------------|-----------|----------------|------------|
| **EU** | GDPR (Art. 44–49) | UK, DE, FR, IT, NL, ES, SE, PL, AT, BE, etc. | EU-only (strict) | Must stay in EU Azure regions |
| **China** | PIPL (Personal Information Protection Law) + CSL (Cybersecurity Law) | China mainland | China-only (air-gapped) | Azure China (21Vianet), no export |
| **India** | DPDP Act 2023 (similar to GDPR) | India | India-only (emerging) | Azure India Central |
| **Thailand** | PDPA (Personal Data Protection Act) | Thailand, Laos | SE Asia region | Azure SE Asia (Singapore) |
| **Brazil** | LGPD (Lei Geral de Proteção de Dados) | Brazil, other LATAM | Brazil-only (similar to GDPR) | Azure Brazil South |
| **US** | HIPAA (Health Insurance Portability & Accountability Act) | USA, Puerto Rico | US-only (but intercom w/ Canada) | Azure US regions |
| **Australia** | Privacy Act 1988 | Australia, NZ | Australia-only | Azure Australia East |
| **Japan** | APPI (Act on Protection of Personal Information) | Japan | Japan-only | Azure Japan East |
| **Canada** | PIPEDA (Personal Information Protection & Electronic Documents Act) | Canada | Canada-only | Azure Canada Central |

**Assessment Checklist:**

- [ ] Identify all countries where hospitals/clinics operate
- [ ] List data residency mandates per country (PHI must stay in jurisdiction)
- [ ] Identify cross-border restrictions (e.g., EU GDPR Art. 44 — no export except ch. 5 adequacy)
- [ ] Map to Azure regions (60+ available, match jurisdictions)
- [ ] Check compliance certifications (HIPAA BAA, GDPR, ISO 27001, HITRUST, CSA)

---

### 2. CHOOSE Topology: Hub-and-Spoke

**Architecture Diagram:**

```
┌──────────────────────────────────────────────────────────────────┐
│                       GLOBAL HUB (Azure US East)                │
│                    ✅ De-Identified Data Only                   │
│                     ❌ No PHI Stored Here                       │
│                                                                  │
│  ├─ MPI Crosswalk (anonymized patient IDs globally)            │
│  ├─ Population Health Aggregates (disease prevalence, etc)     │
│  ├─ Cross-region Analytics (KPIs, trends by region)           │
│  ├─ Global MDM (de-ID drug, facility masters)                 │
│  └─ Research Datasets (IRB-approved, anonymized)              │
└──────────┬───────────┬───────────┬──────────────┬────────────┬─┘
           │           │           │              │            │
         VNet        VNet        VNet           VNet          VNet
       Peering     Peering     Peering        Peering       Peering
           │           │           │              │            │
           ▼           ▼           ▼              ▼            ▼
    ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
    │EU NODE   │ │APAC NODE │ │LATAM NODE│ │ME NODE   │ │CHINA     │
    │(EU West) │ │(SE Asia) │ │(Brazil S)│ │(UAE N)   │ │(21V)     │
    │GDPR      │ │PDPA/APPI │ │LGPD      │ │          │ │PIPL      │
    │          │ │          │ │          │ │          │ │(Isolated)│
    │Full PHI  │ │Full PHI  │ │Full PHI  │ │Full PHI  │ │Full PHI  │
    │Resident  │ │Resident  │ │Resident  │ │Resident  │ │Local Copy│
    │          │ │          │ │          │ │          │ │Only      │
    └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
         │           │           │              │            │
      Hospital    Hospital    Hospital       Hospital     Hospital
      Network     Network     Network        Network      Network
      (EU)       (APAC)       (LATAM)        (MENA)      (China)

Key Principle:
  ✅ PHI NEVER leaves its jurisdiction region
  ✅ De-ID data flows to hub (global analytics)
  ✅ Hub never stores anything that could re-identify patients
  ✅ Each region is operational-independent (can function alone)
```

**Why Hub-and-Spoke (not pure centralized or pure decentralized)?**

| Model | Pros | Cons | Use Case |
|-------|------|------|----------|
| **Pure Centralized** (all to US) | Simple, cheap, unified | ❌ GDPR violation (EU data can't export to US) | NOT for healthcare |
| **Pure Decentralized** (each region isolated) | GDPR/PIPL compliant | ❌ No global analytics, no unified patient view | NOT for NewLife (global scale) |
| **Hub-and-Spoke** (ours) | ✅ GDPR + global insights | Complexity (manage 5 regions) | ✅ Healthcare multi-national |

---

### 3. DESIGN Connectivity

**Network Topology:**

```
┌────────────────────────────────────────────────────────────┐
│               HOSPITAL NETWORKS (Private)                 │
│              300 hospitals across 90+ countries            │
└──────┬─────────┬──────────────┬───────────────┬───────────┘
       │         │              │               │
     EU H1     EU H2         APAC H1        LATAM H1
       │         │              │               │
       └─────────┼──────────────┼───────────────┘
                 │              │
          [ExpressRoute]   [ExpressRoute]
          [VPN fallback]   [VPN fallback]
                 │              │
       ┌─────────▼────┐  ┌──────▼──────────┐
       │  EU VNet     │  │  APAC VNet      │
       │  (EU West)   │  │  (SE Asia)      │
       │              │  │                 │
       │ ADLS Gen2    │  │ ADLS Gen2       │
       │ (PHI)        │  │ (PHI)           │
       │ FHIR Service │  │ FHIR Service    │
       │              │  │                 │
       └─────┬────────┘  └────────┬────────┘
             │                    │
             │  Private Link      │
             │  (De-ID only)      │
             └──────────┬─────────┘
                        │
        ┌───────────────▼───────────────┐
        │   GLOBAL HUB VNet (US East)   │
        │                               │
        │   De-ID ADLS Gen2             │
        │   Population Health Analytics │
        │   MPI Crosswalk               │
        └───────────────────────────────┘
```

**Connectivity Details:**

| Link | Purpose | Technology | SLA | Encryption |
|------|---------|-----------|-----|-----------|
| **Hospital → Regional Node** | PHI transport | Azure ExpressRoute (primary) or VPN (fallback) | 99.95% (ER) / 99.9% (VPN) | TLS 1.3 + IPSec |
| **Regional Node → Global Hub** | De-ID data sync | Azure VNet Peering (private backbone) | 99.99% | CMK encryption in transit |
| **Physician Access** | Global API | Azure Front Door + regional FHIR endpoints | 99.99% | TLS 1.3 + OAuth 2.0 |

---

### 4. ENFORCE Data Residency Rules

**Data Classification & Residency Enforcement:**

```
Data Classification:
  ├─ PHI (Protected Health Information)
  │   ├─ Patient name, DOB, MRN, address, phone
  │   ├─ Clinical diagnoses, medications, procedures
  │   ├─ Lab results with patient reference
  │   └─ RULE: MUST stay in jurisdiction region
  │
  ├─ Pseudonymized Data (De-Identified)
  │   ├─ Patient → Hash (patient_sk), not reversible
  │   ├─ Safe Harbor anonymization (remove 18 identifiers)
  │   ├─ Age group (0-18, 19-45, etc), region only
  │   └─ RULE: Can replicate to hub (low re-ID risk)
  │
  ├─ Aggregated/Public Data
  │   ├─ Population health counts (100 patients with diabetes)
  │   ├─ No individual patient records
  │   └─ RULE: Can share globally
  │
  └─ Metadata
      ├─ Schema definitions, data dictionaries
      ├─ Lineage (not containing PHI)
      └─ RULE: Global (non-sensitive)
```

**Azure Policy Enforcement:**

```json
[Deny Policy] Prevent PHI cross-region transfer:
{
  "effect": "Deny",
  "condition": {
    "allOf": [
      {
        "field": "tags['classification']",
        "equals": "PHI"
      },
      {
        "field": "location",
        "notEquals": "[resourceGroup().location]"
      }
    ]
  }
}

Blocks any attempt to write PHI data to a different region.
Escalates to Security Team for manual review.
```

**Data Residency Rules Table:**

| Jurisdiction | PHI Allowed In | Can Share to Hub? | Rule Enforcement |
|--------------|----------------|------------------|-----------------|
| **EU** | EU regions only (West Europe, North Europe) | De-ID only | GDPR Art. 44 adequacy assessment required |
| **China** | Azure China (21Vianet) ONLY | ❌ Never | PIPL air-gap; CSL restrictions; no US/global access |
| **India** | Azure India Central ONLY | De-ID only | DPDP Act compliance; minimal cross-border data |
| **Thailand** | Azure SE Asia (SG) ONLY | De-ID only | PDPA localization; EU-Thailand adequacy (check) |
| **Brazil** | Azure Brazil South ONLY | De-ID only | LGPD compliance; requires local DPA if transfers |
| **US** | Azure US regions (East, West) | YES (hub is US) | HIPAA BAA signed; state-level privacy laws vary |
| **Australia** | Azure Australia East ONLY | De-ID only | Privacy Act 1988; overseas disclosure rules |

---

### 5. TEST Disaster Recovery

**RTO/RPO Targets:**

| Failure Scenario | RTO | RPO | Recovery Strategy |
|-----------------|-----|-----|-------------------|
| **Regional cloud outage (entire region down)** | <1 hour | <5 min | Active-active replication to standby region |
| **Hospital ExpressRoute cut** | <30 min | 0 min (switch to VPN) | Site-to-Site VPN as fallback; alert ops |
| **FHIR service failure** | <15 min | <30 sec | Health probes; instant failover to standby |
| **ADLS storage corruption** | <4 hours | 1 hour | Point-in-time restore from backup (blob snapshots) |
| **Ransomware attack** | <24 hours | 24 hours | Immutable backups (blob versioning enabled) |

**Failover Testing:**

```
Monthly DR Drill Checklist:
  [ ] Simulate EU region outage → verify APAC node functions autonomously
  [ ] Simulate FHIR service crash → verify failover to standby in <60 sec
  [ ] Simulate ADLS data loss → restore from backup, measure RTO
  [ ] Simulate network partition → test VPN failover
  [ ] Verify data consistency post-failover (no duplicates, no loss)
  [ ] Document actual RTO/RPO achieved
  [ ] Escalate if RTO > target (30% deviation is acceptable)

Annual Comprehensive Disaster Test:
  - Full region failover (all services)
  - Notify hospital stakeholders (test communication)
  - Validate patient data continuity
  - Document lessons learned
```

---

## Data Flow Rules

### What CAN Cross to Global Hub

✅ **De-Identified Patient Aggregates:**
- Count: "5,000 patients with diabetes in EU" (no individual identifiers)
- Prevalence: "15% of patients over 65 have heart disease"
- No way to re-identify individuals

✅ **MPI Crosswalk (Pseudonymized IDs):**
- Maps: hospital_patient_id → global_patient_sk (hash-based)
- No PHI, only surrogate keys
- Used to join analytics across regions

✅ **Population Health Analytics:**
- Global disease dashboards (aggregated by age, gender, region only)
- Vaccination coverage trends
- Chronic disease outcomes (no patient names)

✅ **Anonymized Research Datasets:**
- IRB-approved studies with expert de-ID
- Safe Harbor verification (18 identifiers removed)
- Time-limited SAS tokens (<30 days)

✅ **Operational Metrics:**
- Hospital utilization rates
- Staffing ratios
- Wait times (facility aggregate, not patient-level)

### What CANNOT Cross to Global Hub

❌ **Raw PHI (Any Patient Identifier):**
- Patient names, DOBs, MRNs
- Addresses, phone numbers, email addresses
- Medical record numbers
- Genetic information

❌ **Identified Clinical Records:**
- Lab results with patient name attached
- Diagnoses linked to identifiable patient
- Medications for named patient
- DICOM images with patient metadata (remove metadata first)

❌ **Data That Can Re-Identify:**
- Rare diagnoses (e.g., "67-year-old with diagnosis X" in small town)
- Unique combinations (e.g., "Female, DOB 1970, hypertension + diabetes")
- Quasi-identifiers without sufficient k-anonymity (k < 5 is risky)

---

## China Exception: Air-Gapped Isolation

**Azure China (21Vianet) — Completely Isolated:**

```
┌─────────────────────────────────────────────────┐
│        Azure China (21Vianet) — Air-Gapped    │
│        Physically & Legally Isolated from Global│
│                                                 │
│  ✅ China hospitals stay 100% in China        │
│  ❌ No data export to global hub              │
│  ❌ No access from outside China              │
│  ✅ Operated by 21Vianet (Chinese company)    │
│  ✅ Complies with PIPL + CSL                  │
│                                                │
│  Services:
│    ├─ ADLS Gen2 (Bronze/Silver/Gold within CN)│
│    ├─ Databricks (processing within CN)       │
│    ├─ FHIR Service (China hospitals only API) │
│    ├─ Power BI (China staff dashboards)       │
│    └─ NO Private Link to global hub           │
└─────────────────────────────────────────────────┘

Single Point of Truth: China node is self-contained.
No information exchange with EU, APAC, US, Brazil nodes.
If China node fails, hospital operations continue locally.
```

---

## Deliverables

1. **Global Regulatory Map** (jurisdictions, residency rules, certifications)
2. **Multi-Region Topology Diagram** (hub-and-spoke, connectivity)
3. **Data Residency Classification Matrix** (which data where)
4. **Azure Policy Rules** (enforce region-locked storage)
5. **Connectivity Architecture** (ExpressRoute, VPN, VNet Peering)
6. **Failover Procedures** (RTO/RPO, testing schedule)
7. **Compliance Audit Checklist** (GDPR Art. 44 + PIPL + DPDP + PDPA validation)
