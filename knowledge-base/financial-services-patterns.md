# Financial Services Data Architecture Patterns
*Industry Knowledge Base — Data Architecture School Plugin*

---

## Industry Context

Financial services data architecture is shaped by three forces that don't exist at this intensity in other industries:

1. **Regulatory density:** BCBS 239, GDPR, CCPA, MiFID II, Basel III/IV, Dodd-Frank, SOX, PCI-DSS — every architecture decision is a compliance decision.
2. **Latency as a competitive moat:** In trading, milliseconds matter. In fraud detection, seconds matter. In risk reporting, hours matter. The same institution has requirements across all three.
3. **Data lineage as a first-class citizen:** Regulators require firms to demonstrate exactly where every number came from, who touched it, and when. Lineage is not an audit feature — it's a core architectural requirement.

---

## Regulatory Framework Reference

### BCBS 239 — Risk Data Aggregation and Reporting

The Bank for International Settlements (BIS) Principle 239 establishes 11 principles for effective risk data aggregation and reporting. The architectural implications:

| Principle | Architectural Requirement |
|---|---|
| **Accuracy and integrity** | Single source of truth; no reconciliation between systems; automated data quality gates |
| **Completeness** | All risk data captured; no gaps in coverage; completeness monitoring |
| **Timeliness** | Risk positions reportable within [T+1 to intraday] depending on stress period |
| **Adaptability** | Architecture must produce ad hoc reports under stress without manual intervention |
| **Comprehensiveness** | All entities, all asset classes, all risk types — no carve-outs |

**BCBS 239 architecture pattern:**
```
Trading Systems / Risk Engines → Central Data Hub (immutable, timestamped)
                                → Risk Data Aggregation Layer (RDAL)
                                → Automated lineage tagging (source → report)
                                → Regulatory reporting output (validated, signed-off)
```

### Basel III / IV Capital Requirements

- **Minimum data retention:** 7 years for credit risk data; 10 years for operational risk
- **Stress testing data:** Historical scenarios must be reproducible from raw data — never from aggregates
- **Architecture implication:** Raw Bronze zone must be immutable and queryable for 10 years. Time travel in Delta Lake is not sufficient for 10-year lookback — archive to cold storage with restore capability.

### MiFID II / MiFIR (EU) and Equivalents

- **Transaction reporting:** All trades reported to Approved Reporting Mechanism (ARM) within T+1
- **Clock synchronisation:** Timestamps on all trades must be synchronised to UTC within 100ms (trading venues) or 1 second (other)
- **Architecture implication:** Event time in streaming pipelines must use wall-clock from trading system, not processing time. Out-of-order event handling required.

### PCI-DSS (Payment Card Industry)

- **Cardholder data:** Never stored unless encrypted; access logged; quarterly penetration testing
- **Architecture implication:** Card numbers must be tokenised at ingestion — never land in Bronze as plaintext. Tokenisation service sits between source and ingestion layer.
- **Zones:** PCI data exists in a separate, isolated zone with stricter RBAC than other data.

---

## Data Architecture Patterns (Financial Services)

### Pattern 1: Trade Data Platform (Capital Markets)

**Use case:** Central repository for all trade data; risk reporting; regulatory reporting; P&L attribution

```
ORDER MANAGEMENT SYSTEM (OMS)
  │ FIX protocol messages
  ▼
STREAMING INGESTION
  │ Apache Kafka / Azure Event Hubs
  │ Event time preserved; exactly-once semantics
  ▼
BRONZE (Immutable Raw)
  │ Delta Lake on ADLS Gen2
  │ Partitioned: asset_class / trading_date / book_id
  │ Immutable: no updates; all corrections via new records
  ▼
SILVER (Normalised)
  │ Trade canonical model (asset-class agnostic)
  │ Counterparty enrichment (LEI → entity master)
  │ Position calculation (intraday)
  ▼
GOLD (Domain Models)
  ├── Risk positions (VaR, CVA, sensitivities)
  ├── P&L (realised + unrealised, by book / desk / trader)
  ├── Regulatory positions (MiFID II, EMIR, CFTC)
  └── Analytics (trader performance, market data correlation)
```

**Critical design rules:**
1. Trade records are immutable. Corrections create a new version — old version is never deleted.
2. Every record carries: source_system, source_timestamp, ingestion_timestamp, record_hash
3. Lineage from every report cell → Bronze record must be reconstructable on demand.

### Pattern 2: Risk Data Aggregation Layer (RDAL)

**Use case:** BCBS 239 compliance; stress testing; real-time risk monitoring

```
RISK ENGINES (internal)  +  MARKET DATA FEEDS (Bloomberg, Refinitiv)
                │
                ▼
RISK DATA HUB (centralised, timestamped, signed)
  │ Every risk metric: point-in-time snapshot
  │ Granularity: trade-level, book-level, entity-level
  │ Latency: intraday for trading book; T+1 for banking book
  ▼
RISK AGGREGATION ENGINE
  │ Bottom-up aggregation (trade → book → desk → legal entity → group)
  │ Aggregation rules: deterministic, auditable, version-controlled
  │ Stress scenarios: parallel execution; scenario library versioned
  ▼
REGULATORY REPORTING LAYER
  │ COREP / FINREP (EBA)
  │ FR Y-9C (Fed)
  │ Capital calculations (RWA, CET1, Tier 1)
  ▼
REGULATOR SUBMISSION (automated, with human review gate)
```

### Pattern 3: Fraud Detection Platform (Retail / Payments)

**Use case:** Real-time transaction fraud scoring; case management; model governance

```
PAYMENT PROCESSING
  │ Card transactions, ACH, wire, digital
  │ Sub-second latency requirement
  ▼
STREAMING FEATURE COMPUTATION
  │ Azure Stream Analytics / Spark Structured Streaming
  │ Features: velocity (N transactions in T minutes), geo-velocity,
  │           device fingerprint, merchant category, amount anomaly
  │ Feature freshness: <1 second
  ▼
ML INFERENCE ENGINE
  │ Online endpoint (Azure ML)
  │ Model: gradient boosting + neural network ensemble
  │ Response: fraud_score (0-1), feature_importances, model_version
  │ Latency: <100ms p99
  ▼
DECISION ENGINE
  │ Rules engine: hard blocks (score > 0.95)
  │ Soft declines: step-up authentication (score 0.7-0.95)
  │ Pass: score < 0.7
  ▼
CASE MANAGEMENT (human review for edge cases)
  │ Investigator tool: full transaction context + model explanation
  │ Disposition feeds back to model training pipeline
```

**Model governance requirements:**
- Every prediction stored with: transaction_id, model_version, score, top_5_features, decision
- False positive rate monitored daily — threshold alert if FPR > X%
- Model drift: retrain triggered if PSI (Population Stability Index) > 0.2
- Explainability: regulators (EU AI Act, US SR 11-7) require human-interpretable explanations

### Pattern 4: Customer 360 (Retail Banking)

**Use case:** Unified customer profile across products; personalisation; AML/KYC; CLV scoring

```
SOURCE SYSTEMS
  │ Core banking (deposits, loans, mortgages)
  │ Cards, brokerage, insurance
  │ CRM, call centre, digital channels
  ▼
ENTITY RESOLUTION (MDM)
  │ Customer deduplication: probabilistic matching
  │ Key: same person may have accounts under variations of name/address
  │ Output: customer_golden_id with confidence score
  ▼
CUSTOMER 360 PROFILE (Gold zone)
  │ Demographics (resolved)
  │ Product holdings + balances (point-in-time)
  │ Behaviour: channels, frequency, preferences
  │ Risk scores: credit, AML risk, churn, CLV
  │ Regulatory: KYC status, PEP flag, sanctions check date
  ▼
CONSUMERS
  ├── Personalisation engine (next best offer)
  ├── AML/FIU monitoring (transaction monitoring rules + ML)
  ├── Risk (credit limit decisions, underwriting)
  └── Customer service (unified view in agent desktop)
```

**AML/KYC data architecture specifics:**
- Transaction monitoring rules: run against real-time stream AND batch (T+1 for full lookback)
- Suspicious Activity Report (SAR) workflow: automated flag → compliance review → SAR filing
- Retention: SAR records minimum 5 years (US FinCEN); all underlying data: 7 years
- Cross-border: FATF requirements mean customer risk must be recalculated when country of operation changes

---

## Financial Services Maturity Model Calibration

Industry-specific benchmarks for the 6-dimension maturity model:

| Dimension | FS Level 1 | FS Level 3 (Median) | FS Level 5 (Top Tier) |
|---|---|---|---|
| Infrastructure | Siloed departmental DBs; no platform | Azure / AWS cloud data platform; some streaming | Real-time data mesh; sub-second latency; multi-region |
| Data Quality | No DQ monitoring; reconciliation by hand | Automated DQ rules on critical data; DQ score tracked | BCBS 239 compliant; lineage from report → source; DQ SLAs |
| Governance | No data catalog; no data owner accountability | Business glossary; data owners named; GDPR mapped | Data marketplace; self-service access; automated lineage |
| Analytics | Static reports; Excel-heavy | Self-service BI; some real-time dashboards | Embedded analytics; real-time P&L; predictive decisioning |
| AI / ML | No production models | Fraud / credit scoring in production | Ensemble models in real-time payments; model risk management |
| GenAI | None | Internal document Q&A pilots | Regulatory research assistant; trade desk copilot |

---

## Sequencing Rule for Financial Services

**Start with BCBS 239 / data lineage before analytics.**

In healthcare, the sequencing rule is: infrastructure → governance → analytics → AI.
In financial services, the sequencing rule is: **infrastructure → lineage/governance → regulatory reporting → analytics → AI.**

Governance comes first because regulators will ask "show me the lineage of this number" before you get to ask "show me the insight from this number."

**Year 1 focus for most FS firms at Level 2-3:**
1. Centralise trade / transaction data into an immutable Bronze layer
2. Instrument lineage end-to-end (source → report)
3. Automate regulatory reporting (replace manual Excel submissions)
4. Build Customer 360 with entity resolution
5. Then: analytics, then AI

---

## Technology Stack (Financial Services Context)

| Layer | Recommended | Alternative | Notes |
|---|---|---|---|
| Streaming | Azure Event Hubs + Kafka | Confluent Cloud | Kafka for high-throughput trading; Event Hubs for most use cases |
| Storage | ADLS Gen2 + Delta Lake | Snowflake | Delta for complex streaming + batch; Snowflake for pure analytics |
| Processing | Databricks | Azure Synapse | Databricks preferred for ML + streaming; Synapse for SQL-heavy shops |
| Lineage | Azure Purview | Collibra | Purview for Azure-native; Collibra for enterprise multi-cloud |
| MDM / Entity Resolution | Databricks (custom) + Zingg | Reltio, Semarchy | Open-source Zingg for probabilistic matching on Databricks |
| Regulatory Reporting | Custom Gold layer + submission API | AxiomSL, Regnology | Custom for flexibility; vendor for speed of regulatory updates |
| Fraud / Risk ML | Azure ML + custom | DataRobot | Custom for explainability control; vendor for rapid deployment |
| Tokenisation (PCI) | Azure Key Vault + custom tokenisation | Protegrity, Voltage | Never store PANs in raw form |

---

## Common Anti-Patterns (Financial Services)

### "The Regulatory Report Factory"
**Pattern:** Build a separate silo for each regulatory report. COREP team has their pipeline, FINREP team has theirs, stress testing team has theirs.
**Problem:** Same underlying data; multiple reconciliation nightmares; BCBS 239 violation (no single source of truth).
**Fix:** One canonical risk data hub; all reports derive from it.

### "The T+1 Assumption"
**Pattern:** Design everything for T+1 reporting because that's what regulators require today.
**Problem:** Regulators are moving to T+0 and intraday. COVID proved firms with intraday capability navigated the crisis; T+1 firms were blind.
**Fix:** Build streaming first, batch second. Batch is just a special case of slow streaming.

### "Model in Production Without Model Risk Management"
**Pattern:** Data science team deploys a fraud or credit model directly. No inventory. No challenge process. No monitoring.
**Problem:** SR 11-7 (Fed), SS 1/23 (PRA) require model risk management for material models. A model found in production without MRM documentation = regulatory finding.
**Fix:** Model registry (Azure ML MLflow) + model risk inventory + validation before deployment + ongoing monitoring.

### "GDPR-as-Compliance-Checkbox"
**Pattern:** Legal maps data to GDPR; IT marks it "done." No data minimisation; no right-to-erasure automation.
**Problem:** GDPR right to erasure requires actual deletion from all copies (including backups). "We noted it in the catalog" is not compliance.
**Fix:** Tombstone architecture (soft-delete flag + automated cascade to all derived datasets) + backup inclusion in erasure workflow.

---

*File version 1.0 — Data Architecture School Plugin*
*Reference: knowledge-base/financial-services-patterns.md*
*Used by: skill-orchestrator (industry routing), day3-cloud-data, day4-analytics, day5-strategy*
