# Data Vault 2.0 Patterns Reference

Core patterns for the `/audit-vault` and `/design-model` commands.

---

## Core Building Blocks

### Hub Pattern
```
H_<EntityName>
├── <entity>_hk         CHAR(32)    -- MD5 or SHA-1 of business key
├── load_date           DATETIME    -- When this record first appeared
├── record_source       VARCHAR     -- Which system loaded this record
└── <entity>_bk         VARCHAR     -- The actual business key value
```

**Rules:**
- Only ONE business key per Hub
- Never change load_date or record_source
- HK is deterministic: same BK always produces same HK
- No descriptive attributes (those go in Satellites)

---

### Satellite Pattern
```
S_<HubOrLink>_<Context>
├── parent_hk           CHAR(32)    -- FK to parent Hub or Link
├── load_date           DATETIME    -- When this version was loaded
├── load_end_date       DATETIME    -- NULL = current record
├── hash_diff           CHAR(32)    -- Hash of all tracked attributes
├── record_source       VARCHAR     -- Source system
└── [descriptive attributes...]
```

**Rules:**
- hash_diff enables change detection (only load if hash_diff changed)
- Split Satellites by rate-of-change (e.g., slow: name/address vs fast: status/score)
- Split Satellites by source system if attributes conflict

---

### Link Pattern
```
L_<Context>
├── link_hk             CHAR(32)    -- Hash of all parent HKs combined
├── load_date           DATETIME
├── record_source       VARCHAR
├── hub1_hk             CHAR(32)    -- FK to Hub 1
├── hub2_hk             CHAR(32)    -- FK to Hub 2
└── [hub3_hk ...]       CHAR(32)    -- FK to Hub 3+ (if needed)
```

**Rules:**
- Minimum 2 Hub foreign keys
- No attributes in Links (create a Link Satellite)
- Link hash = MD5(concat(ordered hub HKs))

---

## Business Vault Patterns

### Computed Satellite (KPI Engine)
```
CS_<Domain>_Metrics
├── parent_hk           CHAR(32)
├── load_date           DATETIME
├── kpi_name            VARCHAR
├── kpi_value           DECIMAL
├── kpi_threshold_yellow DECIMAL
├── kpi_threshold_red   DECIMAL
├── kpi_trend_7d        DECIMAL
├── kpi_trend_direction ENUM('IMPROVING','STABLE','DEGRADING')
└── alert_status        ENUM('GREEN','YELLOW','RED')
```

### Point-in-Time (PIT) Table
Enables efficient cross-satellite queries without full-table joins:
```
PIT_<Hub>_Daily
├── hub_hk              CHAR(32)
├── pit_date            DATE
├── sat1_load_date      DATETIME    -- Latest SAT1 load_date as of pit_date
├── sat2_load_date      DATETIME    -- Latest SAT2 load_date as of pit_date
└── [sat3_load_date ...]
```

---

## Common Anti-Patterns to Avoid

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Business logic in Raw Vault | Raw Vault is brittle to rule changes | Move logic to Business Vault |
| Source timestamps as load_date | Creates gaps when source is down | Use process load timestamp |
| Descriptive attrs in Hubs | Hub becomes a satellite hybrid | Move to a Satellite |
| Single massive Satellite | Hard to version, slow to load | Split by rate-of-change |
| No hash_diff | Can't detect changes efficiently | Always compute hash_diff |
| Ordered Link loading | Breaks parallelization | Links must be order-independent |

---

## 3-Layer Architecture

```
┌─────────────────────────────────────────────────┐
│  SOURCE SYSTEMS                                   │
│  ERP | OMS | WMS | TMS | Vendor Portals          │
└──────────────────┬──────────────────────────────┘
                   │ Extract (as-is, no transforms)
┌──────────────────▼──────────────────────────────┐
│  LAYER 1: RAW VAULT                               │
│  Hubs + Links + Satellites                        │
│  • No business logic                              │
│  • Full history preserved                         │
│  • Parallelizable loads                           │
└──────────────────┬──────────────────────────────┘
                   │ Business rules applied
┌──────────────────▼──────────────────────────────┐
│  LAYER 2: BUSINESS VAULT                          │
│  Computed Satellites + PIT Tables + Bridges       │
│  • KPI calculations                               │
│  • Alert thresholds                               │
│  • Trend analysis                                 │
└──────────────────┬──────────────────────────────┘
                   │ Materialized views / CTAS
┌──────────────────▼──────────────────────────────┐
│  LAYER 3: INFORMATION MARTS                       │
│  Star Schema views (Fact + Dims)                  │
│  • Fast query performance                         │
│  • BI-tool friendly                               │
│  • Dashboard-ready                                │
└─────────────────────────────────────────────────┘
```
