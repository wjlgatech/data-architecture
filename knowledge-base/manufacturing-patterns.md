# Manufacturing Data Architecture Patterns
*Industry Knowledge Base — Data Architecture School Plugin*

---

## Industry Context

Manufacturing data architecture is shaped by forces that are structurally different from healthcare or financial services:

1. **OT/IT convergence:** Operational Technology (PLCs, SCADA, MES) and Information Technology (ERP, CRM, analytics) have historically been air-gapped. Modern manufacturing requires bridging them — safely.
2. **Real-time physical process:** A conveyor belt, a CNC machine, or a batch reactor cannot wait for T+1 analytics. Decisions happen in milliseconds to minutes, not days.
3. **Massive time-series volume, low event diversity:** A single factory can generate millions of sensor readings per day, but the data types are repetitive. The challenge is compression, retention, and anomaly detection at scale.
4. **Supply chain as a data product:** The factory is one node in a supply chain. Data architecture must span suppliers, logistics, and customers — each with different standards and systems.

---

## Core Architecture Paradigm: The Industrial Data Platform

The industrial data platform has a unique topology compared to healthcare or financial services:

```
OT LAYER (Shop Floor)                IT LAYER (Enterprise)
─────────────────────                ─────────────────────
PLCs / Sensors / Actuators           ERP (SAP, Oracle)
       │                             MES (Manufacturing Execution)
       ▼                             QMS (Quality Management)
SCADA / DCS                          WMS (Warehouse Management)
       │                             CRM / Demand Planning
       ▼                             │
IoT GATEWAY / OPC-UA                 │
       │                             │
       └─────────────┬───────────────┘
                     │
              EDGE PROCESSING
              (real-time; on-prem or near-prem)
                     │
                     ▼
           INDUSTRIAL DATA PLATFORM (Cloud)
           ┌────────────────────────────────┐
           │  Ingest → Bronze → Silver → Gold │
           │  Time-series + Event + Transact  │
           └────────────────────────────────┘
                     │
           ┌─────────┼─────────┐
           ▼         ▼         ▼
       OEE Dash   Predictive  Digital
       (Ops)      Maintenance Twin
                  (AI)        (R&D)
```

---

## Regulatory and Standards Framework

### ISO 9001 / AS9100 (Quality Management)

- Quality data (inspection results, non-conformances, corrective actions) must be traceable to production orders, lot numbers, and machine operators.
- **Architecture implication:** Production records must carry: part_number, lot_number, machine_id, operator_id, timestamp, inspection_result — as a composite key. Cannot lose records. Minimum 10-year retention for aerospace (AS9100).

### FDA 21 CFR Part 11 (Pharmaceutical / Medical Device Manufacturing)

- Electronic records must be as trustworthy as paper. Requires: audit trails, access controls, electronic signatures, data integrity validation.
- **Architecture implication:** Delta Lake + append-only Bronze zone satisfies audit trail. Electronic signatures implemented via Azure AD authentication tokens stored with the record. Human-readable audit trail required (not just cryptographic).

### IATF 16949 (Automotive Quality)

- Full production traceability: every component back to its raw material source.
- Defect data: 8D problem-solving documentation; production holds; recall readiness.
- **Architecture implication:** Bill of Materials (BoM) lineage graph from finished vehicle → sub-assemblies → components → raw materials. Graph DB (or adjacency list in Delta) required.

### ISO 27001 / IEC 62443 (OT Security)

- OT networks (SCADA, PLCs) must be segmented from IT networks. Bidirectional connections are a security risk.
- **Architecture implication:** Data flows IT → OT are almost never permitted. Data flows OT → IT go through a unidirectional gateway (data diode pattern). No cloud vendor has direct access to OT systems.

### EU CSRD / Scope 3 Emissions Reporting

- Carbon emissions data: Scope 1 (direct), Scope 2 (purchased electricity), Scope 3 (supply chain).
- Scope 3 requires suppliers to report their emissions — and for the manufacturer to aggregate and verify.
- **Architecture implication:** Emissions data platform with supplier data ingestion (EDI, API, or portal), calculation engine, and third-party verified reporting output.

---

## Key Manufacturing Data Patterns

### Pattern 1: OEE (Overall Equipment Effectiveness) Platform

**Formula:** OEE = Availability × Performance × Quality

**Use case:** Real-time visibility into production line efficiency; identifying and eliminating the six big losses.

```
MACHINE / LINE (PLC / SCADA)
  │ OPC-UA tags: run_state, cycle_time, good_count, reject_count, downtime_reason
  │ Frequency: 1-second polling to 100ms for high-speed lines
  ▼
EDGE LAYER (Azure IoT Edge or on-prem)
  │ Local buffering (survive network outage)
  │ Pre-aggregation: 1-second → 1-minute aggregates
  │ Timestamp alignment (machine time → UTC)
  ▼
AZURE IOT HUB (Device management + ingestion)
  │
  ▼
AZURE DATA EXPLORER (ADX) — optimised for time-series
  │ Bronze: raw telemetry (1-minute grain)
  │ Silver: OEE components (Availability, Performance, Quality) by shift/line/machine
  │ Gold: OEE by product / plant / region — compared to benchmark
  ▼
POWER BI (real-time dashboard)
  │ Current OEE vs target (live)
  │ Downtime Pareto (top 5 reasons today)
  │ Shift comparison (day vs day)
```

**Why Azure Data Explorer (ADX) not Databricks for OEE:**
- ADX is purpose-built for time-series: sub-second query on billions of rows
- KQL (Kusto Query Language) makes time-series aggregations concise
- ADX supports native downsampling, gap-filling, and anomaly detection
- For mixed workloads (time-series + transactional), use ADX for telemetry + Databricks Gold for business metrics

### Pattern 2: Predictive Maintenance (PdM)

**Use case:** Predict equipment failure before it occurs; reduce unplanned downtime; extend asset life.

```
SENSOR DATA (vibration, temperature, pressure, current)
  │ Frequency: 100Hz to 10kHz for vibration; 1Hz for temperature
  ▼
EDGE FEATURE EXTRACTION
  │ FFT (Fast Fourier Transform) for vibration → frequency spectrum
  │ Statistical features: RMS, kurtosis, crest factor
  │ Reduces data volume: 10kHz raw → 10 features per second
  ▼
AZURE IOT HUB → ADX (raw features) + Databricks (model training)
  ▼
FEATURE STORE (Databricks Feature Store)
  │ Rolling window features: mean/std/max over 1hr, 8hr, 24hr, 7-day
  │ Operational context: production order, material, operator, tool change history
  │ Health history: past failures, maintenance records, component age
  ▼
MODEL TRAINING (Databricks AutoML + custom)
  │ Regression: RUL (Remaining Useful Life) estimation
  │ Classification: failure_imminent_48hr (binary)
  │ Time-series: LSTM or temporal convolutional network for sequence patterns
  ▼
INFERENCE PIPELINE
  │ Batch scoring: daily RUL update for all monitored assets
  │ Streaming alert: real-time anomaly → immediate maintenance notification
  ▼
MAINTENANCE MANAGEMENT SYSTEM (CMMS) INTEGRATION
  │ Auto-create work order when RUL < threshold or failure_imminent = True
  │ Work order includes: asset_id, predicted_failure_mode, confidence, supporting_data
```

**Data labelling challenge:** Failures are rare — a machine may run 18 months before failure. Solutions:
1. Weakly supervised labelling: label 2 weeks before known failure as "pre-failure"
2. Anomaly detection as a label generator: unsupervised anomaly = candidate for human review
3. Transfer learning: pre-train on benchmark dataset (PHM Challenge, NASA CMAPSS); fine-tune on plant data

### Pattern 3: Supply Chain Visibility Platform

**Use case:** End-to-end visibility from raw material supplier to customer delivery; demand forecasting; supply disruption detection.

```
EXTERNAL DATA SOURCES
  │ Supplier EDI (ASN, PO acknowledgement, ship notice)
  │ Logistics APIs (FedEx, UPS, DHL, carrier APIs)
  │ Port and customs data (ocean freight status)
  │ ERP purchase orders and inventory
  │ Demand signals (customer orders, point-of-sale if available)
  ▼
SUPPLY CHAIN DATA HUB
  │ Entity resolution: supplier master (resolve same supplier across ERP instances)
  │ Part master: BoM hierarchy (finished good → sub-assembly → component → raw material)
  │ Order lifecycle tracking: order → confirmed → shipped → in-transit → cleared → received
  ▼
DEMAND-SUPPLY MATCHING (Gold layer)
  │ Inventory: on-hand + in-transit + on-order (by location, part, lot)
  │ Demand: firm orders + forecast (statistical + ML-adjusted)
  │ Supply gaps: where demand exceeds supply in next 13 weeks
  │ OTIF: On-Time In-Full metric by supplier / carrier / lane
  ▼
RISK MONITORING (AI layer)
  │ Supplier risk score: financial health, geopolitical exposure, single-source risk
  │ Disruption detection: news + logistics anomaly → alert supply planning team
  │ Alternative sourcing: when supplier risk > threshold, suggest approved alternates
```

**Scope 3 emissions integration:**
```
SUPPLIER EMISSIONS DATA (via CDP/EcoVadis/portal API)
  │ Scope 1+2 per supplier location
  │ Material-level carbon intensity (kg CO2e per kg material)
  ▼
SCOPE 3 CALCULATION ENGINE
  │ Purchased goods (Cat 1): volume × carbon intensity per part/supplier
  │ Upstream transport (Cat 4): lane × weight × transport mode emission factor
  ▼
SCOPE 3 DASHBOARD + SBTI REPORTING
```

### Pattern 4: Digital Twin Architecture

**Use case:** Virtual representation of physical asset or process; simulation; root cause analysis; process optimisation.

```
PHYSICAL ASSET (machine, line, or factory)
  │ Sensor telemetry (all parameters)
  │ Control commands (what was sent to actuators)
  │ Production context (order, material, operator)
  ▼
DIGITAL TWIN STATE MODEL
  │ Current state: all sensor readings + derived KPIs
  │ Historical state: time-series of all parameters
  │ Setpoint configuration: PID tuning, recipe parameters
  ▼
SIMULATION LAYER
  │ Physics-based model OR ML surrogate model (trained on historical data)
  │ "What if" scenarios: change temperature by +5°C → predicted quality impact?
  │ Process optimisation: grid search / Bayesian optimisation over setpoints
  ▼
FEEDBACK LOOP
  │ Optimal setpoints → recommend to operators OR auto-adjust (closed loop)
  │ Closed-loop requires: safety constraints + operator override + audit trail
```

**Azure Digital Twins service (ADT) vs. custom:**
- ADT: Good for asset hierarchy and graph relationships (factory → line → machine → sensor)
- Custom Delta Lake: Better for time-series history and ML integration
- Hybrid: ADT for ontology + topology; ADX + Databricks for time-series + ML

---

## Manufacturing Maturity Model Calibration

| Dimension | Mfg Level 1 | Mfg Level 3 (Median) | Mfg Level 5 (Top Tier) |
|---|---|---|---|
| Infrastructure | SCADA on-prem islands; no cloud | Azure IoT Hub ingesting key lines; ADX for time-series | Full IDP; edge + cloud; all plants connected; real-time |
| Data Quality | Paper-based QC; no sensor DQ | DQ rules on critical production data; reject tracking | Closed-loop DQ: OEE, OTIF, defect rate — all governed |
| Governance | No data catalog; tribal knowledge | Production data catalog; part master governed | Full supply chain + OT data catalog; BoM lineage traced |
| Analytics | Excel / SCADA screens | OEE dashboards; OTIF reporting; some self-service | Real-time operational intelligence; predictive; prescriptive |
| AI / ML | None | PdM pilot on 1-2 assets; demand forecast ML | PdM at scale; digital twins; closed-loop process optimisation |
| GenAI | None | Internal maintenance manual Q&A | Operator copilot; root cause analysis assistant |

---

## Manufacturing Sequencing Rule

**Start with OEE and PdM before supply chain and digital twin.**

The sequencing logic for manufacturing:
1. **Instrument the factory** (IoT connectivity, OEE foundation) — before any analytics are possible
2. **OEE platform** — highest immediate ROI; management visible impact; builds data literacy
3. **Predictive Maintenance** — next highest ROI; uses the same telemetry pipeline; demonstrates AI value concretely
4. **Quality analytics** — defect traceability, SPC (Statistical Process Control), CAPA automation
5. **Supply chain visibility** — extends platform beyond the factory walls
6. **Digital twin + optimisation** — requires all preceding layers as input

**Common mistake:** Starting with supply chain or digital twin before the factory floor is instrumented. The factory is the source of truth — without it, supply chain analytics is built on ERP data alone (lagged, aggregated, and untrustworthy for operational decisions).

---

## Technology Stack (Manufacturing Context)

| Layer | Recommended | Alternative | Notes |
|---|---|---|---|
| OT connectivity | OPC-UA (standard) | MQTT, Modbus, proprietary | OPC-UA is the IEC standard; prefer vendors that support it |
| Edge processing | Azure IoT Edge | AWS Greengrass, on-prem historian | IoT Edge for Azure-native; on-prem historian for legacy integration |
| Time-series DB | Azure Data Explorer (ADX) | InfluxDB, OSIsoft PI | ADX for cloud-native scale; PI for legacy installed base |
| IoT hub | Azure IoT Hub | AWS IoT Core | IoT Hub for device management + ingestion |
| Batch processing | Databricks | Azure Synapse | Databricks for ML workloads; Synapse for SQL teams |
| ML / AI | Databricks ML + Azure ML | DataRobot | Databricks for custom models; DataRobot for faster deployment |
| Digital twin platform | Azure Digital Twins | Custom (ADX + graph) | ADT for ontology; custom for deep time-series |
| Supply chain | Custom (Databricks) + ERP | Blue Yonder, Kinaxis | Custom for flexibility; vendor for pre-built supply chain models |
| Emissions | Custom calculation engine | Sphera, Watershed | Custom for control; vendor for regulatory reporting out-of-box |

---

## Common Anti-Patterns (Manufacturing)

### "The SCADA Dashboard Delusion"
**Pattern:** Client points to SCADA screens showing real-time OEE and says "we already have this."
**Problem:** SCADA data lives in the OT layer; it's not integrated with ERP (production orders, material, operator), not historised at sufficient granularity, and not accessible to analytics tools.
**Fix:** SCADA is the signal source. The industrial data platform is the destination. They are not the same thing.

### "The Point-to-Point Integration Spaghetti"
**Pattern:** Over years, teams built direct connections: SCADA → Excel → SAP; MES → custom DB → Power BI; QMS → email.
**Problem:** 15-30 point-to-point integrations per factory × 50 factories = 1,500 fragile, unmaintained connections.
**Fix:** Hub-and-spoke via Industrial Data Platform. All sources publish to the hub; all consumers read from the hub.

### "Closed-Loop Without a Safety Net"
**Pattern:** Team deploys ML-recommended setpoints in closed loop (model directly controls the machine) without safety constraints or operator override.
**Problem:** A model that has drifted or encountered an out-of-distribution scenario will optimise the machine into an unsafe state.
**Fix:** Closed-loop must include: hard safety constraints (never exceed physical limits), operator notification and override capability, automatic fallback to safe setpoints if model confidence < threshold, full audit trail of every automated control action.

### "Digital Twin as a Science Project"
**Pattern:** R&D team builds an elaborate physics-based digital twin that takes 3 years and produces a beautiful simulation that nobody uses.
**Problem:** Physics-based models require specialist skills to build and maintain. If no operator or process engineer uses the output, it delivers no value.
**Fix:** Start with a ML surrogate model (trained on historical data). Less accurate than physics-based, but deployable in weeks. Add physics constraints iteratively. Involve process engineers from Day 1 — they define what questions the twin needs to answer.

---

*File version 1.0 — Data Architecture School Plugin*
*Reference: knowledge-base/manufacturing-patterns.md*
*Used by: skill-orchestrator (industry routing), day3-cloud-data, day4-analytics, day5-strategy*
