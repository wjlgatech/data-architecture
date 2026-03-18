# MDM Architecture Patterns Reference

Core patterns for the `/design-mdm` command.

---

## The 5 MDM Architecture Styles

### 1. Registry Style

```
Source A ──┐
Source B ──┼──▶  MDM Registry Hub  ──▶  [crosswalk / index only]
Source C ──┘         (no PHI, no golden record)
```

**How it works:** Hub stores only the crosswalk — mapping of source system IDs to a common enterprise ID. PHI / full records stay in each source system.

**When to use:**
- Phase 1 / interim while building full MDM
- Very large ecosystem (300+ sources) where ETL is impractical immediately
- Patient identity matching (MPI as first step)

**Limitations:**
- No golden record — no single version of truth
- No DQ enforcement at hub level
- No survivorship logic — conflicting values not resolved
- Each source system still has its own copy of the data

**Typical healthcare use:** Phase 1 Master Patient Index — establish enterprise patient ID without touching 300 EHR systems

---

### 2. Consolidation Style

```
Source A ──┐
Source B ──┼──▶  Consolidation Hub  ──▶  [golden record — read-only]
Source C ──┘   (reads from sources, creates golden record)
                         │
                         ▼
                    Data Warehouse / Analytics
                    (sources NOT enriched back)
```

**How it works:** Hub reads from source systems, applies survivorship rules, creates a golden record. Source systems are NOT updated with the golden record.

**When to use:**
- Analytics and reporting use cases
- When changing source systems is not feasible (political or technical)
- Reference data consolidation (ICD-10, drug codes)

**Limitations:**
- Sources remain inconsistent (golden record in hub only)
- Data freshness latency (golden record lags behind source events)
- Downstream operational systems don't benefit from golden record

---

### 3. Coexistence Style

```
Source A ──┐                    ┌──▶  enriched back ──▶ Source A
Source B ──┼──▶  MDM Hub   ──▶  ├──▶  enriched back ──▶ Source B
Source C ──┘   (golden record)  └──▶  enriched back ──▶ Source C
```

**How it works:** Hub creates golden record AND pushes enriched data back to source systems. Sources and hub coexist with a synchronized golden record.

**When to use:**
- Drug / medication master (formulary updates need to reach pharmacy dispensing systems)
- Facility master (updated capacity / accreditation needs to reach HR and billing)
- Where operational source systems need the golden record to function

**Limitations:**
- Bi-directional sync is complex (conflict resolution on write-back)
- Source system must accept external updates (not all EHR systems do)
- Requires robust sync protocol and error handling

---

### 4. Centralised Style

```
Source A ──┐
Source B ──┼──▶  Central MDM Hub  ──▶  [all master data, all sources write here]
Source C ──┘   (system of record for everything)
```

**How it works:** Hub is the authoritative system of record. All source systems write to the hub. Hub is the single truth for all master data.

**When to use:**
- Single-jurisdiction organizations
- Small number of source systems (<5)
- No cross-border PHI requirements
- Strong IT governance to force source systems to write to hub

**Critical limitations for multi-jurisdiction:**
- ❌ GDPR Art. 44: EU patient data cannot leave EU → centralised hub in US violates residency
- ❌ China PIPL: data cannot leave China without government security assessment
- ❌ Single point of failure: hub outage = all clinical systems lose master data
- ❌ Single breach target: all PHI in one location = catastrophic exposure
- ❌ Latency: 300ms+ to central hub from regional facility → below 24/7 clinical SLA

**Verdict for global multi-jurisdiction healthcare:** Do not use.

---

### 5. Federated Hub-and-Spoke Style ✅ (Recommended for global, multi-jurisdiction)

```
                    ┌────────────────────────────┐
                    │    GLOBAL MDM HUB          │
                    │    (no PHI)                │
                    │    • Pseudonymized MPI      │
                    │    • Reference codes        │
                    │    • Facility master        │
                    │    • Drug master            │
                    └───────────┬────────────────┘
                                │ non-PHI sync only
              ┌─────────────────┼──────────────┐
              ▼                 ▼              ▼
     ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
     │  EU NODE     │  │  US NODE     │  │ APAC NODE    │
     │  GDPR zone   │  │  HIPAA zone  │  │ PIPL/PDPA    │
     │  Full PHI    │  │  Full PHI    │  │ Full PHI     │
     │  Consent DB  │  │  BAA mgmt    │  │ Local consent│
     └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
            │                 │                  │
      ┌─────┴────┐      ┌─────┴────┐      ┌─────┴────┐
      │Hospital  │      │Hospital  │      │Hospital  │
      │EHR / MIS │ ...  │EHR / MIS │ ...  │EHR / MIS │
      └──────────┘      └──────────┘      └──────────┘
```

**How it works:**
- **Global Hub** stores de-identified / pseudonymized data only — enterprise patient ID crosswalk, reference codes, facility/drug master
- **Regional Nodes** store full PHI, jurisdiction-compliant, with local consent management
- **Sync protocol:** Regional nodes push non-PHI attributes (pseudonymized ID, hashed demographics, code mappings) to Global Hub. Hub distributes reference updates to all regional nodes. PHI never crosses regional boundary.

**Why this wins for 90+ country healthcare:**
- ✅ Global patient identity without PHI leaving jurisdiction
- ✅ GDPR, HIPAA, PIPL, DPDP all satisfied by design
- ✅ No single point of failure
- ✅ Low latency — regional nodes serve nearby hospitals
- ✅ Global analytics on de-identified data (Global Hub)
- ✅ New hospitals plug in as new spokes without hub redesign

**Sync protocol design:**
- Regional → Global Hub: pseudonymized_id, facility_id, code_mappings, non-PHI demographics
- Global Hub → Regional: ICD/LOINC/SNOMED updates, drug master additions, physician credential changes
- PHI: never leaves regional boundary — enforced at network layer, not just policy

---

## MDM Implementation Styles Comparison

| Style | Golden Record | Sources Updated | PHI Centralised | Multi-Jurisdiction | Complexity |
|---|---|---|---|---|---|
| Registry | ❌ No | ❌ No | ❌ No | ✅ Yes | Low |
| Consolidation | ✅ Read-only | ❌ No | Partial | ✅ Yes | Medium |
| Coexistence | ✅ Active | ✅ Yes | Partial | ✅ Yes | High |
| Centralised | ✅ Active | ✅ Yes | ❌ ALL centralized | ❌ Risk | Low |
| Federated | ✅ Per region | ✅ Regional | ❌ Regional only | ✅ Best fit | Very High |

---

## Patient MPI Identity Resolution

### Probabilistic Matching Weights (Healthcare Standard)

| Attribute | Weight | Matching Method |
|---|---|---|
| Family name | 25% | Exact + Soundex/Metaphone phonetic |
| Given name | 20% | Exact + phonetic |
| Date of birth | 20% | Exact match (handle OCR errors: ±1 day) |
| National ID / Passport | 15% | Exact (if present; not universally available) |
| Gender | 10% | Exact |
| Address (city/postal code) | 10% | Standardized postal match |

**Decision thresholds:**
- **> 0.92** → Auto-merge (same patient, high confidence)
- **0.75 – 0.92** → Steward review queue (likely same, needs human decision)
- **< 0.75** → New patient record created

**Edge cases to handle:**
- Transliteration variation: Arabic, Chinese, Korean names in Latin script vary widely → phonetic matching critical
- Name changes: marriage, legal name change → historical name satellite in MDM
- Multiple IDs per patient per country: passport + national ID + insurance ID → store all, weight highest confidence
- Twins: DOB + name may match → address + biometric signal needed as tiebreaker

### Deterministic Matching (for non-Person entities)

For Drug, Facility, Equipment: match on authoritative external code
- Drug → NDC (US FDA), ATC (WHO), RxNorm
- Facility → NPI (US), ODS code (UK), equivalent national codes
- Equipment → UDI (FDA Universal Device Identifier)

If two records have the same authoritative code → same entity (no probability needed).
