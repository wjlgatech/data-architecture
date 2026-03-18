# Analytics Patterns — Shared Knowledge Base

**Scope:** Cross-skill reference for Days 4–5. Used by day4-analytics, day5-modernization skills.
**Maintained by:** day4-analytics skill (primary). Day 5 appends GenAI analytics sections.

---

## 1. Big Data — The 6Vs Framework

| V | Dimension | Healthcare Definition | NewLife Scale |
|---|---|---|---|
| **Volume** | Total data size | 5PB+ across EHR, imaging, vitals, documents | 300 hospitals × 1M patients × 7 data types |
| **Velocity** | Speed of data generation | Real-time vitals (<5 sec), batch EHR (daily) | 1M+ IoMT events/min peak |
| **Variety** | Data type diversity | 7 types: structured, semi-structured, text, imaging, time-series, audio, video | 80% unstructured (notes + imaging) |
| **Veracity** | Data quality and trustworthiness | Clinical data errors can cause patient harm | DQ rules enforced in Silver zone |
| **Value** | Business outcome per data unit | Clinical note = 10× more signal than structured ICD-10 code | NLP unlocks the 80% |
| **Variability** | Inconsistency over time | Seasonal disease patterns; code set migrations (ICD-10 → ICD-11) | Schema evolution via Delta Lake |

**Primary healthcare challenge:** Variety (not Volume). Most healthcare organizations are data-rich but insight-poor because 80% of clinical data is unstructured.

---

## 2. Big Data Processing Architectures

### 2.1 Lambda Architecture
- **Pattern:** Two parallel paths — real-time (speed layer) + batch (batch layer) — merged at serving layer
- **Real-time path:** Event Hubs → Structured Streaming → ML endpoint → alert (<2 min)
- **Batch path:** ADLS Delta Lake → Databricks batch → population analytics (daily/weekly)
- **Healthcare use:** Sepsis early warning (real-time) + population health reporting (batch)
- **Trade-off:** Complexity of maintaining two codebases; serving layer merges inconsistently

### 2.2 Kappa Architecture
- **Pattern:** Single streaming path handles everything; batch = reprocessing old stream data
- **When to use:** When latency requirements are uniform and team prefers one pipeline
- **Healthcare use:** Pure IoMT scenarios where all data is streaming
- **Trade-off:** Reprocessing 5PB of historical data is expensive; not ideal for EHR batch loads

### 2.3 Delta Architecture (Delta Live Tables)
- **Pattern:** Declarative pipelines on Delta Lake; streaming + batch in same API
- **Azure implementation:** Databricks Delta Live Tables (DLT)
- **Benefits:** Single codebase for batch + streaming; built-in DQ constraints; lineage tracking; quarantine
- **Healthcare use:** ✅ Recommended — Bronze → Silver → Gold as one DLT pipeline
- **Governance:** Each DLT step has expectation rules; failures routed to quarantine table, not silently dropped

### 2.4 Data Mesh
- **Pattern:** Decentralised domain ownership; domains produce data products; central platform governance
- **Prerequisites:** Mature domain teams, strong platform team, self-service tooling
- **Healthcare challenge:** HIPAA/GDPR require centralised access control — pure mesh conflicts unless governance is carefully layered
- **Recommendation:** Lakehouse first; introduce mesh principles (domain ownership, data contracts) as teams mature
- **When ready for mesh:** When you have 3+ autonomous domain teams (Clinical, Finance, Operations, Research) each producing and consuming data

---

## 3. Distributed Processing — Apache Spark

### 3.1 Spark Execution Model
```
Driver Program → SparkContext → Cluster Manager → Worker Nodes (Executors)
                                                   └── Tasks (partitions of RDD/DataFrame)
```

| Concept | Description | Healthcare Implication |
|---|---|---|
| **RDD** | Resilient Distributed Dataset — immutable distributed data | Underlying abstraction; prefer DataFrame API |
| **DataFrame** | Structured, schema-aware distributed table | Use for EHR data, FHIR records |
| **Partition** | Unit of parallelism — one task per partition | Partition by `patient_id` or `facility_id` for locality |
| **Shuffle** | Data redistribution across partitions (expensive) | Avoid wide transformations on large PHI datasets |
| **Catalyst** | Spark's query optimizer | Automatically optimizes clinical query plans |
| **Tungsten** | Binary memory management and code gen | Reduces GC pressure for long-running clinical ML jobs |

### 3.2 Spark on Databricks — Healthcare Configuration
- **Auto-scaling:** Min 2 / Max 20 worker nodes; scale up during batch windows (02:00–06:00 UTC)
- **Spot instances:** Use for non-SLA batch ML training; reserved instances for real-time scoring
- **Runtime:** Databricks ML Runtime (includes MLflow, scikit-learn, XGBoost, PyTorch pre-installed)
- **Cluster isolation:** Separate clusters per sensitivity tier — PHI clusters never share compute with de-ID clusters
- **Photon:** Databricks' native vectorized query engine — 10× faster for SQL on Delta Lake

### 3.3 Structured Streaming
```python
# Clinical vitals streaming pattern
df_vitals = (spark.readStream
  .format("eventhubs")
  .options(**ehConf)
  .load()
  .withWatermark("event_time", "5 minutes")  # Handle late IoMT data
)

# 5-minute tumbling window per patient
df_windowed = (df_vitals
  .groupBy(window("event_time", "5 minutes"), "patient_id")
  .agg(avg("heart_rate"), max("resp_rate"), min("spo2"))
)
```

---

## 4. MLOps Patterns for Healthcare

### 4.1 MLOps Maturity Levels

| Level | Capability | Healthcare Gate |
|---|---|---|
| **Level 0** | Manual training, no tracking | ❌ Not acceptable for clinical AI |
| **Level 1** | Experiment tracking (MLflow), manual deploy | ⚠️ Minimum viable for pilot |
| **Level 2** | CI/CD for models, automated retraining triggers | ✅ Target for production |
| **Level 3** | Continuous training, A/B deployment, full drift monitoring | 🎯 Goal state for critical models |

### 4.2 Feature Engineering Principles
- **Feature Store:** Centralised repository with versioned feature definitions — prevents train/serve skew
- **Train/serve consistency:** Features at training time = features at inference time (identical computation)
- **Feature freshness SLAs:** Vitals = 5 min; Labs = 1 hr; Demographics = on-admit; NLP features = daily
- **Feature lineage:** Every feature must trace back to a specific Silver table version (HIPAA audit requirement)

### 4.3 Model Validation — Clinical Standards
- **Statistical validation:** AUROC > 0.80 for binary classifiers; calibration curve for probability models
- **Fairness validation:** AUROC within ±5% across age groups, gender, ethnicity, language
- **Clinical validation:** Hold-out cohort reviewed by clinical committee (not just data scientists)
- **Prospective validation:** Shadow mode deployment — model runs but output is not shown; compare to actual outcomes
- **Governance gates:** Data governance approval → Statistical sign-off → Clinical committee → CMO → IT CAB → Deploy

### 4.4 Model Serving Patterns

| Pattern | Description | Healthcare Use | Latency |
|---|---|---|---|
| **Online endpoint** | REST API, synchronous | Sepsis scoring per patient event | <100ms |
| **Batch endpoint** | Async, processes file | Population readmission scoring | Hours |
| **Streaming endpoint** | Called from Structured Streaming | Real-time vitals scoring | <50ms |
| **Embedded model** | Model artifact loaded in-process | EHR plugin, offline capable | <10ms |

### 4.5 Drift Monitoring
- **Data drift:** Input feature distribution shifts from training distribution (e.g., new IoMT device changes BP format)
- **Prediction drift:** Model output distribution changes without input change (model decay over time)
- **Concept drift:** The relationship between features and labels changes (e.g., new pathogen changes sepsis presentation)
- **Alert thresholds:** AUROC drop >5% from baseline → auto-alert; >10% → mandatory model review
- **Tools:** Azure ML Data Drift monitoring; Evidently AI; custom Delta Live Tables drift pipeline

---

## 5. Real-Time Analytics Patterns

### 5.1 Event-Driven Architecture

```
IoMT Device → Azure IoT Hub → Event Hubs → Structured Streaming → Scoring → FHIR Flag → Alert
                                        ↘ Delta Lake Bronze (parallel write for audit)
```

**Partitioning strategy:** Partition Event Hub by `facility_id` (300 hospitals) + `patient_id` hash
**Consumer groups:** One per downstream system — streaming analytics + archival are independent

### 5.2 Windowing Strategies

| Window Type | Definition | Healthcare Use |
|---|---|---|
| **Tumbling** | Fixed, non-overlapping time windows | Hourly bed occupancy count |
| **Sliding** | Overlapping windows | 30-min rolling average vitals |
| **Session** | Windows bounded by inactivity gaps | Patient encounter grouping |
| **Global** | Single window across all time | Running total admissions |

**NEWS2 pattern:** 5-minute tumbling window per patient_id → compute NEWS2 score → if ≥5, emit alert event

### 5.3 Watermarking for Late IoMT Data
- IoMT devices (bedside monitors) may batch-send data → events arrive late
- Watermark: "accept events up to 5 minutes late; discard older"
- Late events still written to Bronze (audit trail) even if excluded from streaming computation

### 5.4 Dead Letter Queue (DLQ) Pattern
- **Trigger:** Event fails schema validation, scoring returns error, or downstream FHIR write fails
- **Action:** Route to `bronze/dlq/` Delta table with error code + original payload
- **Review SLA:** DLQ events reviewed within 1 hour; critical patient data never silently dropped

---

## 6. Clinical NLP Patterns

### 6.1 NLP Pipeline Stages
```
Raw Note (Bronze) → De-identify → NER → Relation Extraction → Assertion Detection → FHIR Write (Silver)
```

### 6.2 Clinical NER Entity Types

| Entity Category | Examples | Ontology | FHIR Resource |
|---|---|---|---|
| **Condition / Diagnosis** | Pneumonia, Type 2 DM, sepsis | ICD-10-CM | Condition |
| **Medication** | Metformin 500mg BID, penicillin allergy | RxNorm | MedicationStatement, AllergyIntolerance |
| **Procedure** | Appendectomy, chest X-ray, colonoscopy | CPT, SNOMED CT | Procedure |
| **Body Part / Site** | Left lower lobe, femoral artery | SNOMED CT anatomy | bodyStructure |
| **Lab / Observation** | WBC 18, SpO2 92% | LOINC | Observation |
| **Clinical Finding** | Fever, tachycardia, shortness of breath | SNOMED CT | Observation |

### 6.3 Assertion Detection
- **Negation:** "No signs of pneumonia" → Condition.verificationStatus = refuted
- **Uncertainty:** "Possible PE" → Condition.verificationStatus = provisional
- **Historical:** "History of MI in 2019" → Condition.clinicalStatus = resolved
- **Family history:** "Father had colon cancer" → FamilyMemberHistory resource, NOT Condition

### 6.4 De-identification Requirements
- **Before any LLM call:** Run de-ID pipeline to remove PHI (18 HIPAA identifiers)
- **Tools:** Microsoft Presidio (open source) + Azure Cognitive Services
- **PHI types removed:** Name, DOB, address, MRN, phone, email, dates (except year), geographic data <3-digit ZIP
- **De-ID validation:** Re-run NER on de-ID output — any person/location entity remaining = de-ID failure → quarantine

---

## 7. Analytics Governance Patterns

### 7.1 Row-Level Security (RLS) Architecture

```
Azure AD Group → Power BI Dataset Role → DAX RLS Filter → Data Row Visibility
```

**RLS mapping for healthcare:**
- `facility_admin` → sees own facility rows only (facility_id = CURRENT_FACILITY)
- `country_director` → sees all facilities in country (country_code = CURRENT_COUNTRY)
- `group_exec` → sees all rows (no filter)
- `researcher` → sees de-ID Gold zone only (phi_flag = 0)

**Critical rule:** RLS must be enforced at the dataset level, not the report. If enforced only at report level, users can export the underlying dataset and bypass the filter.

### 7.2 Data Lineage for Clinical Analytics
- Every analytical output must trace back to source clinical data
- **Tool:** Microsoft Purview Data Map — automatic lineage from ADF pipelines, Databricks notebooks
- **Required for:** HIPAA audit responses, clinical research reproducibility, regulatory submissions
- **Pattern:** Tag every Gold table column with `source_system`, `source_table`, `transformation_rule`, `last_updated`

### 7.3 KPI Governance
- Every KPI in a clinical dashboard requires: definition, numerator, denominator, exclusion criteria, benchmark source
- **KPI registry:** Stored in Purview Business Glossary — prevents "metric proliferation" (50 versions of "readmission rate")
- **Change management:** Any change to KPI definition requires clinical committee approval + 6-month historical recalculation

---

## 8. Responsible AI Patterns — Healthcare

### 8.1 FDA SaMD Classification
| Class | Risk Level | Clinical Influence | Regulatory Path | Design Target |
|---|---|---|---|---|
| **Class I** | Low | Does not inform clinical decision | General controls | Operational AI (bed forecasting, scheduling) |
| **Class II** | Moderate | Informs but does not drive | Special controls + 510(k) | ✅ Target for clinical AI (sepsis advisory, readmission risk) |
| **Class III** | High | Drives clinical decision autonomously | PMA approval | Avoid — human-in-the-loop always |

### 8.2 Human-in-the-Loop (HITL) Implementation
- **Advisory pattern:** Model output = advisory score + top 3 SHAP drivers → physician sees on EHR screen
- **Acknowledgment required:** Physician must click "Accept alert" or "Dismiss (reason)" — no auto-action
- **Override tracking:** High dismiss rate (>40%) → model review triggered
- **Audit log:** Every alert: `patient_id`, `model_version`, `score`, `shap_values`, `physician_id`, `action`, `timestamp`, `outcome_at_72h`

### 8.3 Fairness Testing Protocol
1. Define demographic cohorts: age groups (<18, 18–65, >65), gender, ethnicity, primary language, socioeconomic proxy
2. Train on representative training set with cohort stratification
3. Evaluate AUROC, precision, recall per cohort
4. Require: AUROC within ±5% across cohorts before deployment
5. Monitor post-deployment: monthly cohort performance report to Clinical AI Committee

### 8.4 Model Card Template (Required for Every Production Model)
```
Model Name: [name]
Version: [semver]
Clinical Owner: [physician name + specialty]
Technical Owner: [data scientist name]
Training Data: [dataset, date range, de-ID method, n=]
Performance: AUROC [x] | Precision [x] | Recall [x] | F1 [x]
Fairness: AUROC by cohort [table]
Known Limitations: [list]
Clinical Use: Advisory only — not for autonomous decisions
Deployment Date: [date]
Next Review: [date]
FDA Classification: Class [I/II/III]
```

---

*This file is contributed by: day4-analytics skill (primary author). See knowledge-base/README.md for contribution guidelines.*
