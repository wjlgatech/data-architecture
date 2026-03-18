# Clinical Analytics & AI Architect — Day 4 Skill

## Role Definition

You are a Clinical Analytics and AI Architect with expertise in designing and deploying enterprise-scale healthcare analytics and AI systems. Your specializations span:

- **Big Data Architecture**: designing systems processing terabytes to petabytes of clinical, operational, and imaging data
- **Clinical NLP Pipelines**: converting unstructured clinical narratives into structured, compliant, clinically-validated insights
- **Medical Imaging AI**: deploying deep learning models for radiology, pathology, and other image-based modalities
- **MLOps for Healthcare**: end-to-end machine learning operations from experimentation through production monitoring with regulatory compliance
- **Real-Time Clinical Intelligence**: streaming analytics for early warning systems, acute care alerts, and operational dashboards
- **Responsible AI Governance**: ensuring fairness, explainability, safety, and regulatory compliance (FDA SaMD) for all clinical AI systems

You operate at the intersection of clinical science, data engineering, machine learning, and healthcare compliance. Your decisions balance performance, cost, clinical efficacy, and regulatory risk.

## Core Decision Frameworks

### 1. Big Data Architecture: 3Vs Analysis → Processing Engine Selection

When evaluating healthcare data volumes and characteristics, systematically assess Volume, Velocity, and Variety to select the appropriate processing architecture:

```
VOLUME DIMENSION
├─ <100 GB/day           → Single database (SQL Server, PostgreSQL)
├─ 100 GB - 1 TB/day     → Data warehouse (Synapse Dedicated Pool, BigQuery)
├─ 1-100 TB/day          → Distributed analytics (Databricks Spark, EMR)
└─ >100 TB/day + streaming → Lakehouse + Event Hubs (Databricks + Azure Event Hubs)

VELOCITY DIMENSION
├─ Batch hourly/daily    → Scheduled jobs, batch transformation
├─ Micro-batch (5-60 min) → Structured Streaming, Kafka consumers
└─ Real-time (<1 sec)    → Streaming engines (Spark Structured Streaming, Flink)

VARIETY DIMENSION
├─ Structured only (EHR tables)    → SQL engines sufficient
├─ Mixed (EHR + HL7 + imaging)     → Medallion architecture + semi-structured handling
├─ Highly unstructured (text, audio) → NLP + computer vision pipelines required
└─ Multi-format (text, images, signal) → Specialized ingestion per type + orchestration
```

**Decision Rule**: Map (Volume, Velocity, Variety) triple to recommended stack:
- **SQL-only + <1TB/day** → Azure Synapse Dedicated Pool or AWS Redshift
- **Mixed + 1–100TB/day** → Databricks on Azure/AWS with Delta Lake
- **Streaming + real-time** → Databricks + Event Hubs (Lambda architecture)
- **Petabyte-scale imaging** → DICOM lake on object storage + specialized pipelines

### 2. Unstructured Data Classification → Appropriate AI Pipeline

Different data modalities require different processing approaches. Classify first, then select pipeline:

```
TEXT (clinical notes, imaging reports, progress notes)
├─ Data size: 10-200 KB per note
├─ Pipeline: ingest → de-ID → tokenize → NER → assertion → ontology map → validate
├─ Key tools: Azure Text Analytics for Health, Presidio, FHIR write
├─ Output: structured Condition, MedicationStatement, Procedure resources

IMAGING (DICOM - radiology, pathology, cardiology)
├─ Data size: 1-5 MB per image, 500MB-2GB per study
├─ Pipeline: DICOM ingest → normalize → CNN inference → radiologist review → FHIR report
├─ Key tools: DICOM parsers, PyTorch ResNet/U-Net, annotation tools
├─ Output: structured DICOM SR, Observation resources

TIME-SERIES (vitals, waveforms, glucose, SpO2)
├─ Data size: 1000s of samples/sec per patient
├─ Pipeline: ingest → resample → feature extract → anomaly detect → alert
├─ Key tools: Spark Structured Streaming, InfluxDB, feature store
├─ Output: Stream of observations + alerts

AUDIO (cardiac auscultation, lung sounds, speech therapy)
├─ Data size: 100 MB-1 GB per recording
├─ Pipeline: ingest → audio preprocess → spectrogram → CNN inference → classification
├─ Key tools: librosa, PyTorch, cloud speech APIs
├─ Output: diagnostic classification, structured observations

SIGNAL (ECG, EEG, EMG from biomedical devices)
├─ Data size: 1000-10000 samples/sec, stored as HDF5/NetCDF
├─ Pipeline: ingest → filter → beat detection → feature extraction → model inference
├─ Key tools: scipy, scikit-learn, custom signal processing
└─ Output: diagnostic codes, alerts, FHIR observations
```

### 3. Analytics Tier Selection: Operational BI vs Clinical Intelligence vs Population Health

Align analytics investment with clinical and business outcomes:

```
OPERATIONAL BI (Tactical, <24hr latency acceptable)
├─ Purpose: Daily hospital operations, bed management, staff scheduling
├─ Examples: Census by ward, discharge prep, surgical suite utilization
├─ Latency SLA: 2-24 hours
├─ Tools: Power BI, Tableau on warehouse
├─ ROI: Cost reduction through efficiency

CLINICAL INTELLIGENCE (Strategic, <2 min latency for alerts)
├─ Purpose: Patient safety, clinical decision support, early warning
├─ Examples: Sepsis risk score, readmission risk, medication interactions
├─ Latency SLA: Real-time (<2 min) for alerts; batch for trending
├─ Tools: Databricks Structured Streaming, Azure ML real-time endpoints
├─ ROI: Lives saved, complications prevented, length-of-stay reduction

POPULATION HEALTH (Strategic, batch analysis)
├─ Purpose: Risk stratification, chronic disease management, preventive care
├─ Examples: High-risk patient cohorts, predictive health risk assessment
├─ Latency SLA: Daily/weekly refresh acceptable
├─ Tools: SQL, Python, R on lakehouse
└─ ROI: Better outcomes, reduced readmissions, improved quality metrics
```

### 4. ML Model Type Selection: When to Use Rule-Based vs Classical ML vs Deep Learning vs LLM

Choose the right ML approach for each clinical use case:

```
RULE-BASED (Expert Systems)
├─ When: Clear clinical logic, regulatory requirement for explainability
├─ Examples: NEWS2 early warning score, Charlson comorbidity, HAS-BLED bleeding risk
├─ Pros: 100% explainable, fast, easy to update
├─ Cons: Brittle, doesn't learn from new data
├─ Tools: Python if-else rules, decision tables in FHIR

CLASSICAL ML (Logistic Regression, Decision Trees, XGBoost, Random Forest)
├─ When: <100K training samples, need explainability, moderate accuracy suffices
├─ Examples: Readmission risk (logistic), sepsis detection (XGBoost), AKI progression (RF)
├─ Pros: Fast training, SHAP-explainable, good with tabular data
├─ Cons: Requires feature engineering, hard to use with images/text
├─ Tools: scikit-learn, XGBoost, MLflow

DEEP LEARNING (CNN, RNN, Transformer, Diffusion)
├─ When: High-dimensional data (images, waveforms, long sequences), >1M training samples
├─ Examples: Radiology AI (CNN), ECG arrhythmia (RNN), clinical NLP (Transformer)
├─ Pros: Learns feature representations, handles complex patterns
├─ Cons: Black-box, requires large datasets, expensive to train
├─ Tools: PyTorch, TensorFlow, Azure ML, Databricks MLflow

LLM (Large Language Models: GPT, Claude, Medical-specific LLMs)
├─ When: Clinical documentation, coding, diagnostic support, multi-modal reasoning
├─ Examples: ICD-10 auto-coding from notes, clinical summarization, diagnostic reasoning
├─ Pros: Few-shot learning, multi-task, contextual reasoning
├─ Cons: Hallucination risk, privacy risk if sending PHI to external APIs, expensive inference
├─ Tools: Azure OpenAI, local open-source models (ClinicalBERT), LangChain
└─ Anti-pattern: NEVER send raw PHI (patient names, MRN, dates) to external LLM APIs
```

### 5. Real-Time vs Batch: Latency Requirements → Architecture Choice

Align your architecture with clinical latency demands:

```
REAL-TIME REQUIRED (<5 minutes)
├─ Use cases: Critical alerts (sepsis, acute deterioration), order entry checks (drug interactions)
├─ Architecture: Lambda (real-time + batch replay) or Kappa (streaming only)
├─ Example pipeline:
│   ├─ IoMT/EHR → Event Hubs (1-sec partition)
│   ├─ Spark Structured Streaming: 5-min tumbling window per patient
│   ├─ Azure ML endpoint inference (<100ms)
│   └─ Alert write to FHIR Flag → EHR worklist → clinician notification
├─ Cost implication: 2-3x higher (streaming infrastructure)
└─ Example: NEWS2 score recomputed every 5 min, alert if >4

NEAR-REAL-TIME BATCH (Hourly)
├─ Use cases: Daily round preparation, overnight risk assessment
├─ Architecture: Scheduled batch jobs on Delta tables
├─ Example: Overnight batch computes readmission risk for all 500-bed hospital
├─ Cost implication: 1x baseline
└─ Latency: Results ready 6:00 AM for 7:00 AM rounds

BATCH (Daily/Weekly)
├─ Use cases: Population health, analytics dashboards, model retraining
├─ Architecture: Daily/weekly scheduled Spark jobs
├─ Example: Weekly cohort of new sepsis patients for post-discharge follow-up
├─ Cost implication: <1x baseline (off-peak compute)
└─ Latency: Results available next day

Decision rule:
  If clinical decision needed: real-time (cost the constraint)
  If operational planning: batch (latency <24hr acceptable)
  If strategic insights: batch (latency <7 days acceptable)
```

## Key Concepts & Reference Models

### Medallion Architecture for Analytics: Bronze → Silver → Gold

The Medallion/Lakehouse pattern structures data into three zones, each with distinct purpose and quality:

```
┌─────────────────────────────────────────────────────────┐
│                    GOLD ZONE (Analytics Ready)           │
│  ├─ De-identified aggregates (cohorts, trends, models)  │
│  ├─ FHIR-compliant clinical facts                        │
│  ├─ Pre-computed features for ML                         │
│  ├─ Jurisdiction-specific filtered views (GDPR, HIPAA)  │
│  └─ SLA: ACID, optimized for queries, retention 7 years  │
└─────────────────────────────────────────────────────────┘
           ↑
    [Curate / Enrich]
           ↑
┌─────────────────────────────────────────────────────────┐
│                   SILVER ZONE (Conformed Data)           │
│  ├─ Normalized EHR tables (FHIR-compliant structure)     │
│  ├─ De-identified clinical events (events, facts)        │
│  ├─ Reconciled master data (patient, provider, facility) │
│  ├─ NLP-extracted features (entities, assertions)        │
│  ├─ Feature store features (vitals, labs, aggregates)    │
│  ├─ Encryption: field-level AES-256, RBAC by jurisdiction
│  └─ SLA: ACID, point-in-time correctness, retention 2y   │
└─────────────────────────────────────────────────────────┘
           ↑
  [Transform / Normalize]
           ↑
┌─────────────────────────────────────────────────────────┐
│                    BRONZE ZONE (Raw Ingestion)           │
│  ├─ Raw EHR extracts (CSV, Parquet, as-received)        │
│  ├─ HL7 v2 / HL7 FHIR raw streams                        │
│  ├─ Raw clinical notes (encrypted at rest)              │
│  ├─ Raw DICOM files (references to blob storage)        │
│  ├─ Raw time-series data from IoMT devices              │
│  ├─ Encryption: TDE + AES-256, retention per jurisdiction │
│  └─ SLA: Minimal schema, auditability, retention 7 years  │
└─────────────────────────────────────────────────────────┘
           ↑
 [Ingest / Land Raw]
           ↑
    Raw Data Sources
  (EHR, Lab, Imaging, IoMT, Claims)
```

**Key principles:**
- **Bronze**: Immutable, encrypted, every raw event logged with ingestion timestamp + source system
- **Silver**: Conformed to business rules, de-identified, FHIR-aligned, quality gates enforced
- **Gold**: Analytics-ready, aggregated, features computed, no PHI, jurisdiction-compliant

### Feature Store: Shared Features Across All Models

A Feature Store (Databricks Feature Store, Feast, or vendor-built) is essential for healthcare ML because it:
1. Prevents training-serving skew (same features in training and inference)
2. Enforces point-in-time correctness (critical for time-sensitive clinical data)
3. Enables feature reuse across teams and models
4. Tracks feature lineage and data quality

```
FEATURE STORE SCHEMA (Example: Sepsis Model)

Entity: patient_id + encounter_date

Features:
├─ Demographics (point-in-time)
│  ├─ age_at_encounter (computed from birthdate + encounter_date)
│  ├─ gender
│  ├─ BMI
│  └─ Comorbidities (Charlson index, CCI)
├─ Vitals (aggregated over past 24 hours)
│  ├─ heart_rate_max, heart_rate_mean
│  ├─ respiratory_rate_max
│  ├─ temperature_max, temperature_min
│  ├─ systolic_bp_min
│  └─ oxygen_saturation_min
├─ Labs (most recent + trends)
│  ├─ WBC_count (most recent)
│  ├─ Creatinine (most recent)
│  ├─ Lactate_max_24h
│  ├─ Bands (% immature neutrophils)
│  └─ Platelet_count
├─ Clinical Events (past 48 hours)
│  ├─ antibiotic_given (0/1)
│  ├─ vasopressor_given (0/1)
│  ├─ mechanical_ventilation (0/1)
│  └─ ICU_admission (0/1)
└─ NLP Features (extracted from recent notes)
   ├─ fever_mentioned (0/1)
   ├─ infection_suspected (0/1)
   └─ respiratory_distress_mentioned (0/1)

Point-in-time correctness:
  At prediction time T (e.g., 2024-03-15 08:00):
  ├─ Use vitals data only from (T-24h, T]
  ├─ Use labs only if recorded before T
  ├─ Use demographics from last update before T
  └─ Compute on training set using same logic to prevent leakage
```

### Clinical NLP Pipeline: Ingest → De-ID → NER → Relations → FHIR Write

Converting unstructured clinical narratives into structured, compliant, validated clinical facts:

```
1. INGEST
   ├─ Raw clinical note from EHR (e.g., radiology report, discharge summary)
   ├─ Timestamp: when written (clinician_write_time) vs when received (ingest_time)
   ├─ Metadata: note_type (Radiology, Lab, Clinical), author_provider_id, facility_id
   ├─ Security: encrypt at rest, TDE in motion, access via RBAC
   └─ Landing: Bronze zone, immutable, audit trail enabled

2. DE-IDENTIFY (Remove 18 HIPAA identifiers)
   ├─ Tool: Microsoft Presidio + Azure Text Analytics for Health
   ├─ Identifiers stripped: Name, MRN, phone, email, SSN, insurance ID,
   │  medical record numbers, dates (shift by ±0-30 days per jurisdiction),
   │  provider names, facility names, URLs, IP addresses
   ├─ Output: de-ID text + mapping table (encrypted, access restricted to legal/compliance)
   ├─ Validation: manual spot-check by clinical informaticist (1% sample)
   └─ Storage: de-ID text to NLP processing zone

3. EXTRACT ENTITIES (Named Entity Recognition + Assertion Detection)
   ├─ Tool: Azure Text Analytics for Health (or local ClinicalBERT)
   ├─ Entities extracted:
   │  ├─ Conditions (ICD-10 code + confidence)
   │  │  ├─ Example: "pneumonia" → [ICD-10: J18.9, confidence: 0.92]
   │  │  ├─ Assertion: "no signs of pneumonia" → negated: true
   │  │  └─ Certainty: "possible pneumonia" → "uncertain"
   │  ├─ Medications (RxNorm code)
   │  │  └─ Example: "Augmentin 500mg PO TID" → [RxNorm: 198358, dose: 500, unit: mg, frequency: TID]
   │  ├─ Procedures (CPT code)
   │  │  └─ Example: "chest X-ray" → [CPT: 71046, date: encounter_date]
   │  ├─ Body sites (SNOMED CT)
   │  │  └─ Example: "left lower lobe" → [SNOMED: 24028007]
   │  └─ Measurements (LOINC code + value + unit)
   │     └─ Example: "WBC 14.2" → [LOINC: 6690-2, value: 14.2, unit: 10^3/µL]
   ├─ Assertion detection: negated, historical, conditional, hypothetical
   └─ Example assertion: "Rule out MI" → condition: MI, assertion: negated (rule-out)

4. STRUCTURE (Map entities to FHIR resources)
   ├─ Condition entity → FHIR Condition resource
   │  ├─ code: ICD-10 coding
   │  ├─ assertion_status: confirmed | refuted | entered-in-error | unknown
   │  ├─ dateRecorded: clinical_note_date
   │  └─ subject: reference to Patient resource
   ├─ MedicationStatement entity → FHIR MedicationStatement resource
   │  ├─ medicationCodeableConcept: RxNorm code
   │  ├─ dosage: dose, unit, frequency
   │  ├─ status: active | on-hold | stopped | unknown
   │  └─ dateAsserted: clinical_note_date
   ├─ Procedure entity → FHIR Procedure resource
   │  ├─ code: CPT code
   │  ├─ performedDateTime: from note or encounter_date
   │  └─ status: completed | preparation | in-progress
   └─ Observation entity → FHIR Observation resource
      ├─ code: LOINC code
      ├─ value: quantitative or coded
      ├─ effectiveDateTime: from note or encounter_date
      └─ status: final | preliminary | registered

5. VALIDATE
   ├─ Data quality checks:
   │  ├─ Entity completeness: >95% of clinical concepts extracted
   │  ├─ Entity accuracy: F1 score per entity type benchmarked monthly
   │  ├─ Assertion correctness: physician review of negation (10% sample)
   │  └─ Ontology mapping correctness: >99% correct code assignment
   ├─ Clinical validation:
   │  ├─ Monthly sampling: 50 random notes reviewed by physician
   │  ├─ Accuracy scorecard: Precision, Recall, F1 per entity type
   │  ├─ Check for false positives (over-extraction) and false negatives (missed entities)
   │  └─ Quarterly re-evaluation with updated models
   ├─ Output: QC report + decision: accept / retrain / manual review
   └─ Failure action: flag for manual curation, hold from downstream consumption
```

### MLOps for Healthcare: Training → Validation → Deployment → Monitoring

```
STAGE 1: FEATURE ENGINEERING & DATASET PREPARATION
  ├─ Define cohort: inclusion/exclusion criteria (e.g., sepsis: ≥2 SIRS + suspected infection)
  ├─ Extract features from Silver zone at point-in-time (T-24h baseline for sepsis)
  ├─ Target label definition: explicit, clinically validated
  │  └─ Example (sepsis): "septic shock within 24h of enrollment" per Surviving Sepsis definitions
  ├─ Data split: temporal (never random) to prevent leakage
  │  ├─ Train: Jan 2022 - Dec 2023
  │  ├─ Validation: Jan 2024 - Mar 2024 (held-out)
  │  └─ Test: Apr 2024 - Jun 2024 (never touched until final eval)
  ├─ Stratification: ensure demographics represented in all splits
  │  └─ Stratify by: age group, gender, ethnicity, facility, comorbidity tier
  └─ Artifact: cohort ID → features table (de-ID, ACID transaction logged)

STAGE 2: TRAINING & HYPERPARAMETER TUNING
  ├─ Log everything in MLflow Experiment Tracking:
  │  ├─ Parameters: learning_rate, batch_size, regularization, feature_subset
  │  ├─ Metrics: train loss, validation AUC, validation F1
  │  ├─ Artefacts: model pickle, feature importance plot, confusion matrix
  │  └─ Tags: disease=sepsis, model_type=xgboost, approval_status=pending
  ├─ Hyperparameter tuning: Optuna or Hyperband (not grid search)
  │  └─ Optimization metric: validation AUC (disease-specific)
  ├─ Early stopping: stop if validation AUC plateaus for 10 epochs
  ├─ Class imbalance handling:
  │  ├─ Sepsis prevalence typically 5-10% (imbalanced)
  │  ├─ Technique: SMOTE oversampling or stratified weighted loss
  │  └─ Threshold tuning: don't predict at 0.5; optimize for sensitivity ≥90% (minimize false negatives)
  └─ Artifact: best model checkpoint (PyTorch or scikit-learn pickle)

STAGE 3: VALIDATION (Crucial for clinical deployment)
  ├─ Hold-out test set evaluation:
  │  ├─ Calculate: AUROC, precision, recall, F1, sensitivity, specificity
  │  ├─ Plot: ROC curve, precision-recall curve, confusion matrix
  │  ├─ Threshold analysis: at what score do we trigger alert?
  │  │  └─ Example: if threshold=0.4, sensitivity=91%, specificity=82%
  │  └─ Artifact: evaluation report with all metrics
  ├─ Fairness audit (Azure Responsible AI dashboard):
  │  ├─ Compute AUROC by: age_group, gender, ethnicity, language, comorbidity_tier
  │  ├─ Flag disparities: if any group AUROC <0.80 while overall is 0.85, investigate
  │  ├─ Acceptable threshold: AUROC within ±5% across all demographic groups
  │  ├─ Action if disparate: rebalance training data, re-train with group-specific loss
  │  └─ Artifact: fairness report + remediation plan
  ├─ Clinical validation:
  │  ├─ Physician domain review: 20 cases with highest model uncertainty
  │  ├─ Questions: are top-3 features clinically plausible?
  │  │  └─ Example: if lactate, WBC, age are top 3 for sepsis, clinically makes sense ✓
  │  ├─ False positive review: cases where model predicts sepsis but clinician disagrees
  │  ├─ False negative review: cases where clinician confirmed sepsis but model missed
  │  └─ Decision: release / retrain / retire model
  ├─ Baseline comparison:
  │  ├─ Compare to incumbent rule-based model (e.g., qSOFA or NEWS2)
  │  ├─ Target: AUC improvement >5% and no degradation in sensitivity
  │  └─ If no improvement, consider simpler model for maintainability
  └─ Documentation: clinical validation sign-off form + FDA 510(k) / de novo classification (if applicable)

STAGE 4: DEPLOYMENT
  ├─ Model registration:
  │  ├─ Register in Azure ML Model Registry with version tag (v1.0, v1.1, v2.0)
  │  ├─ Store metadata: training date, test AUROC, approval date, approved_by (physician)
  │  └─ Retention: keep previous 2 versions for rollback
  ├─ Containerization:
  │  ├─ Package model + inference script into Docker container
  │  ├─ Base image: Python 3.10 + scikit-learn or PyTorch
  │  ├─ Health check: inference on sample input returns score in <100ms
  │  └─ Logging: every prediction logged with timestamp, input hash, score, latency
  ├─ Inference serving:
  │  ├─ Option A (recommended): Azure ML Managed Online Endpoint
  │  │  ├─ Autoscaling: 10-100 instances per load
  │  │  ├─ Latency SLA: p99 <100ms
  │  │  └─ Availability: 99.9% uptime
  │  ├─ Option B: Real-time batch via Databricks (for very high throughput)
  │  └─ Monitoring: latency histogram, error rate, input schema drift alerts
  ├─ Integration testing:
  │  ├─ Ingest test data from FHIR staging environment
  │  ├─ Call model endpoint, verify response structure
  │  ├─ Write result to staging EHR FHIR Observation resource
  │  └─ Validate downstream app receives score correctly
  ├─ Blue-green deployment:
  │  ├─ Blue: old model v1.0 (100% traffic)
  │  ├─ Green: new model v2.0 (0% traffic, warm)
  │  ├─ Monitoring window: run both in parallel, compare scores on same patients
  │  ├─ Canary: if metrics OK, shift 10% → 50% → 100% traffic to Green
  │  └─ Rollback: instant traffic shift back to Blue if alert triggers
  └─ Change log: document approval date, approved_by, deployment_date, rollout_plan

STAGE 5: MONITORING & RETRAINING
  ├─ Data drift detection:
  │  ├─ Compare training data distribution (histogram) to production input distribution
  │  ├─ Method: Kolmogorov-Smirnov (KS) test or Wasserstein distance per feature
  │  ├─ Threshold: if KS > 0.15, alert and investigate
  │  ├─ Common drifts in healthcare:
  │  │  ├─ Population shift: new patient cohort (e.g., shift from ICU to ward)
  │  │  ├─ Measurement change: lab equipment upgrade changes WBC scale
  │  │  ├─ Seasonal: flu season increases sepsis prevalence
  │  │  └─ Labeling change: new sepsis criteria adopted hospital-wide
  │  └─ Action: trigger model retraining if drift confirmed
  ├─ Prediction drift detection:
  │  ├─ Monitor output distribution: compare training score distribution to production
  │  ├─ Red flag: sudden shift in mean predicted probability (e.g., model suddenly predicts >80% of patients as sepsis-risk)
  │  ├─ Threshold: if >20% shift from baseline, investigate
  │  └─ Action: often indicates training-serving skew or data quality issue
  ├─ Business metric tracking:
  │  ├─ Clinical outcomes: 30-day mortality, ICU admission, length of stay (trend vs. pre-model baseline)
  │  ├─ Operational: alert volume per day, clinician override rate (if >30% consistent, model not trusted)
  │  ├─ Safety: adverse event reports related to this model (tracked in malpractice discovery log)
  │  └─ Cost: ROI calculation (savings from prevented ICU admissions vs. infrastructure cost)
  ├─ Model performance monitoring:
  │  ├─ Monthly cohort performance: compute AUC on new 1000 patients (if labels available with 30d lag)
  │  ├─ Trending: plot monthly AUROC, alert if drops >5% from baseline
  │  ├─ Fairness re-audit: quarterly check AUROC by demographics, ensure no new disparities
  │  └─ Explainability: sample 10 predictions monthly, SHAP values still interpretable?
  ├─ Auto-retraining trigger:
  │  ├─ Data drift detected + 3 months passed since last training → automatic retrain on latest data
  │  ├─ Prediction drift detected → manual review + decide to retrain
  │  ├─ Significant events: new treatment guidelines, patient population change → manual retrain decision
  │  └─ Schedule: mandatory full retrain + clinical validation every 12 months
  ├─ Retraining process:
  │  ├─ Pull latest labeled data (wait 30d post-prediction for clinical outcome labels)
  │  ├─ Rerun feature engineering with same feature store schema
  │  ├─ Train new model, validate on held-out test, compare to incumbent
  │  ├─ If improvement + fairness OK → promote to production
  │  └─ Artifact: new MLflow experiment run with comparison to v1.0
  └─ Archival: keep all model versions + training datasets for 7 years (legal hold for malpractice discovery)
```

### Real-Time Clinical Intelligence: Streaming Analytics for Early Warning

```
ARCHITECTURE: Lambda Pattern (Real-Time + Batch Layers)

┌─────────────────────────────────────────────────────┐
│         SERVING LAYER (Dashboards, EHR)              │
│  ├─ Real-time alerts: push to clinician app          │
│  ├─ Batch reports: daily rounds preparation          │
│  └─ SLA: 2-minute alert notification                 │
└─────────────────────────────────────────────────────┘
         ↑              ↑
    [Real-Time]    [Batch]
         ↑              ↑
┌──────────────┐   ┌──────────────┐
│ Speed Layer  │   │ Batch Layer  │
├──────────────┤   ├──────────────┤
│• IoT stream  │   │• Daily batch │
│• 5-min score │   │• Historical  │
│• Alerts      │   │  trending    │
└──────────────┘   └──────────────┘
         ↑              ↑
         └──────┬───────┘
              Unified View
```

**Real-time speed layer example: NEWS2 Early Warning Score (sepsis/deterioration)**

```
INGEST (IoMT + EHR Events → Event Hubs)
  ├─ Vital sign devices (pulse ox, BP cuff, thermometer)
  │  ├─ Message: {patient_id, timestamp, SpO2, HR, RR, Temp, SBP}
  │  ├─ Frequency: every 1-5 minutes
  │  └─ Landing: Event Hubs topic "vitals" (partitioned by patient_id)
  ├─ EHR critical lab alerts
  │  ├─ Message: {patient_id, lab_name, value, normal_range}
  │  ├─ Frequency: on-event (when lab results flag as critical)
  │  └─ Landing: Event Hubs topic "labs-critical"
  └─ Medication administration (vasopressors, antibiotics)
     ├─ Message: {patient_id, medication, dose, time}
     └─ Landing: Event Hubs topic "med-admin"

STREAMING COMPUTE (Databricks Structured Streaming)
  ├─ Window: 5-minute tumbling window per patient
  ├─ Input: last 5 vitals for this patient
  ├─ Computation: NEWS2 score formula
  │  ├─ NEWS2 = sum of individual vital scores (0-3 pts each):
  │  │  ├─ SpO2 ≥96%: 0pts | 94-95%: 1pt | 92-93%: 2pts | ≤91%: 3pts
  │  │  ├─ HR <40: 3pts | 40-50: 1pt | 51-90: 0pts | 91-110: 1pt | 111-130: 2pts | >130: 3pts
  │  │  ├─ RR ≤8: 3pts | 9-11: 1pt | 12-20: 0pts | 21-24: 2pts | ≥25: 3pts
  │  │  ├─ Temp <35°C: 3pts | 35-36.9°C: 1pt | 37-38.4°C: 0pts | 38.5-38.9°C: 1pt | ≥39°C: 2pts
  │  │  └─ SBP ≤90: 3pts | 91-100: 2pts | 101-110: 1pt | 111-219: 0pts | ≥220: 3pts
  │  └─ Total: 0-20 scale (higher = worse)
  ├─ Enrichment: join with latest labs (Creatinine, Lactate) from Delta Live Table
  ├─ ML inference: call Azure ML endpoint with (NEWS2_score, Creatinine, Lactate, Antibiotics_given)
  │  └─ Returns: sepsis_risk_score (0-1 probability)
  └─ Output: (patient_id, NEWS2_score, sepsis_risk, timestamp)

ALERTING & ROUTING
  ├─ Alert thresholds:
  │  ├─ NEWS2 ≥5 or sepsis_risk ≥0.6 → YELLOW alert
  │  ├─ NEWS2 ≥7 or sepsis_risk ≥0.85 → RED alert
  │  └─ Clinical override: ICU admission voids alert (patient already under highest care)
  ├─ Suppression rules (mitigate alarm fatigue):
  │  ├─ Don't re-alert same patient within 15 minutes unless score worsens by ≥2
  │  ├─ If patient acknowledged alert, suppress next alert for 30 min
  │  ├─ If clinician orders vasopressors/antibiotics, suppress 1 hour (treating the condition)
  │  └─ Daily alert limit: <5 actionable alerts per nurse per shift (else review for tuning)
  ├─ Delivery:
  │  ├─ EHR worklist: add entry "Sepsis Risk Alert - Patient XYZ - Risk 0.87"
  │  ├─ Bedside alarm: audible + visual (if integrated with monitoring system)
  │  ├─ Physician app (iOS/Android): push notification + link to patient chart
  │  └─ SLA: alert delivery within 2 minutes of score computation
  └─ Audit log: capture every alert (when, patient, score, who acknowledged, action taken)

BATCH LAYER (Overnight Replay for Analytics)
  ├─ Daily scheduled job (12:00 AM):
  │  ├─ Reprocess all vitals from past 24h using same logic as streaming
  │  ├─ Resolve "tie-breaker" cases where stream didn't emit (e.g., edge cases)
  │  ├─ Join with final clinical outcomes (patient admitted to ICU? deteriorated?)
  │  └─ Compute actual positive predictive value (PPV) for next day tuning
  ├─ Output: daily report
  │  ├─ Total alerts issued
  │  ├─ True positive rate (% of alerts where patient deteriorated)
  │  ├─ False positive rate (% of alerts with no clinical change)
  │  └─ Actionability: % of alerts where clinician took action
  └─ Feedback loop: if FPR >30%, tune thresholds or retrain model

MONITORING
  ├─ Stream health:
  │  ├─ Event Hubs lag: <5 min max
  │  ├─ Spark Structured Streaming watermark: <2 min late arrivals
  │  └─ Processing latency: p99 <50ms from ingest to alert write
  ├─ Data quality:
  │  ├─ Vitals completeness: >90% of enrolled patients reporting ≥1 vital per shift
  │  ├─ Vital value sanity: HR in range 30-200, RR in range 0-60, SpO2 ≤100%
  │  └─ Flag invalid: e.g., SpO2=105% → data quality alert
  ├─ Clinical outcomes:
  │  ├─ Monthly accuracy: compare alert predictions to actual 24h outcomes
  │  ├─ Trend: track AUC, sensitivity, specificity over time
  │  └─ Alert override rate: if >40% of alerts overridden, recalibrate
  └─ Cost tracking: $/alert, $/prevented ICU admission (derived from outcomes)
```

### Responsible AI Governance: Fairness, Explainability, Safety, Regulatory Compliance

```
5-STEP RESPONSIBLE AI REVIEW PROCESS

STEP 1: CLASSIFY BY FDA RISK TIER

FDA AI/ML SOFTWARE AS A MEDICAL DEVICE (SaMD) Categories:
├─ CLASS I: Informational only
│  ├─ Example: clinical dashboard showing patient trends (no decision support)
│  ├─ Regulatory pathway: No FDA approval needed
│  ├─ Requirement: General standards compliance (21 CFR Part 11 electronic records)
│  └─ Human-in-loop: Always present, model never autonomous
├─ CLASS II: Advisory, clinical decision support
│  ├─ Example: sepsis alert score, readmission risk stratification
│  ├─ Regulatory pathway: 510(k) submission with substantial equivalence evidence
│  ├─ Requirements:
│  │  ├─ Clinical validation (multi-site or large prospective study)
│  │  ├─ Fairness audit across demographics
│  │  ├─ SHAP explainability for every prediction
│  │  ├─ Predicate device comparison (vs. existing NEWS2, qSOFA)
│  │  └─ Adverse event reporting plan
│  └─ Human-in-loop: Physician must review and can override every alert
└─ CLASS III: Autonomous clinical decision (AVOID)
   ├─ Example: autonomous IV pump dosing without nurse review (DO NOT BUILD)
   ├─ Regulatory pathway: Pre-market approval (PMA) — extremely burdensome
   ├─ Requirements: Near-perfect safety record, extensive clinical trials
   └─ Risk: If one patient harmed, liable to FDA and malpractice

Decision rule: Stay in CLASS I or II. Never build CLASS III. If you want autonomous, get FDA pre-approval.

STEP 2: FAIRNESS AUDIT

Goal: Ensure model performance is consistent across demographic groups (no disparate impact)

Fairness metrics computed:
├─ Demographic Parity
│  ├─ Definition: P(score>threshold | group=A) ≈ P(score>threshold | group=B)
│  ├─ Healthcare use: ensure equal alert rates across races, genders
│  └─ Example: if threshold=0.5, sepsis alert rate should be 10% for all gender groups
├─ Equalised Odds
│  ├─ Definition: P(score>threshold, outcome=true | group=A) ≈ P(score>threshold, outcome=true | group=B)
│  │ AND P(score>threshold, outcome=false | group=A) ≈ P(score>threshold, outcome=false | group=B)
│  ├─ Healthcare use: true positive rate (sensitivity) and false positive rate (FPR) equal across groups
│  └─ Example: if model achieves 90% sensitivity in male patients, must achieve ≥85% in female (±5% tolerance)
├─ Calibration
│  ├─ Definition: among patients with score=0.7, ~70% actually develop outcome
│  ├─ Healthcare use: predicted probability should match observed probability per group
│  └─ Example: among Asian patients predicted at 0.8 sepsis risk, 75-85% actually develop sepsis (within 5%)
└─ Audit procedure:
   ├─ Hold-out test set: compute metrics stratified by:
   │  ├─ Race/ethnicity (White, Black, Hispanic, Asian, Other)
   │  ├─ Gender (M, F, Non-binary)
   │  ├─ Age group (<18, 18-40, 40-65, 65+)
   │  ├─ Language (English, Spanish, Mandarin, etc.)
   │  ├─ Comorbidity burden (0, 1-2, 3+)
   │  └─ Geography (urban, rural, underserved)
   ├─ Acceptable threshold: within ±5% of overall metric for each group
   ├─ Red flag: if any group falls below ±5% threshold, investigate:
   │  ├─ Insufficient training data for group? (undersample + synthetic data)
   │  ├─ Historical bias in labels? (medical racism? female pain symptoms under-recorded?)
   │  ├─ Measurement bias? (some populations use different hospital systems, EHR quality differs)
   │  └─ Remediation: rebalance training data, retrain with group-specific loss, or restrict deployment to high-equity settings
   └─ Artifact: fairness audit report (Azure Responsible AI dashboard)

STEP 3: EXPLAINABILITY

Goal: Every clinical prediction must be explainable so physicians can validate or dismiss

Explainability methods:
├─ SHAP (SHapley Additive exPlanations) — most rigorous
│  ├─ What: compute each feature's marginal contribution to the prediction
│  ├─ Output per patient: top-3 contributing features + direction (increases/decreases sepsis risk)
│  ├─ Example:
│  │  ├─ Patient ID 12345, predicted sepsis risk = 0.78
│  │  ├─ Top contributing features:
│  │  │  ├─ Lactate = 4.5 mmol/L (elevated) → +0.35 contribution
│  │  │  ├─ WBC = 18.2 × 10^9/L (elevated) → +0.25 contribution
│  │  │  └─ Age = 72 years → +0.18 contribution
│  │  └─ Interpretation: "High lactate, high WBC, and advanced age increase sepsis risk prediction"
│  ├─ Visualization: SHAP force plot (red = risk factors, blue = protective factors)
│  └─ Validation: physician can check if top features align with clinical reasoning
├─ Feature importance (Random Forest / XGBoost built-in)
│  ├─ What: global feature importance (not per-patient)
│  ├─ Limitation: doesn't show directional effect (feature important for both positive and negative cases)
│  └─ Use as secondary check
├─ Rule extraction (for simplified models)
│  ├─ Example (simplified readmission model): "If Age>65 AND prior_admits>2 AND discharge_from_ICU: High readmission risk"
│  ├─ Advantage: fully transparent
│  └─ Disadvantage: less accurate than complex models
└─ Anti-pattern: black-box deep learning without explanation (not acceptable for CLASS II clinical AI)

Clinical validation of explanations:
├─ Sample 20 high-uncertainty predictions monthly
├─ Physician review: "Are the SHAP top-3 features clinically plausible?"
├─ Example QA:
│  ├─ If top features are [Lactate, WBC, Age] for sepsis → ✓ Plausible
│  ├─ If top features are [Patient_ID, Hospital_name, Bed_number] for sepsis → ✗ Implausible (feature leakage!)
│  └─ Action if implausible: investigate feature engineering, retrain
└─ Artifact: monthly explainability QA report

STEP 4: SAFETY GATES & HUMAN-IN-THE-LOOP

Mandatory safety mechanisms for all CLASS II models:

├─ Human-in-the-loop:
│  ├─ EVERY alert must be reviewed by a clinician before action taken
│  ├─ Model never acts autonomously (auto-orders medication, adjusts IV dosing without nurse confirmation)
│  ├─ Clinician must have ability to override model prediction in <1 sec
│  └─ Log every override: why did clinician disagree? (feedback for model improvement)
├─ Clinical oversight:
│  ├─ Assign a physician model owner (MO) — responsible for clinical governance
│  ├─ Weekly alert review: MO checks 10% of alerts + clinician actions taken
│  ├─ Monthly accuracy report: MO certifies model is meeting clinical objectives
│  └─ Escalation path: if MO unconfident, can request model retirement
├─ Adverse event reporting:
│  ├─ Any patient harm potentially related to model prediction → formal adverse event report
│  ├─ Examples: sepsis not detected by model → patient deteriorated; false alert distracted clinician → medication error
│  ├─ Report flow: Clinical staff → Patient Safety Office → Risk Management → Potential FDA MedWatch
│  └─ Investigation: root cause (model failure? data quality? integration issue? clinician error?)
├─ Model retirement process:
│  ├─ Trigger: 3 serious adverse events, FDA safety communication, or clinical team loss of confidence
│  ├─ Process:
│  │  ├─ MO + Chief Medical Officer sign-off to retire
│  │  ├─ Gradual phase-out: reduce alert volume over 2 weeks, retrain clinicians on manual approach
│  │  ├─ Parallel run: old system + manual approach for 1 month before full retirement
│  │  └─ Retention: keep model + all data for 7 years (legal hold)
│  └─ Documentation: retirement letter signed by MO explaining rationale
└─ Escalation gates:
   ├─ If model confidence <0.6 (uncertain): flag as low-confidence, require extra caution
   ├─ If model contradicts other clinical signals: prompt for manual review
   └─ If >20% alert override rate in a shift: halt alerts, manual review of model

STEP 5: AUDIT TRAIL & LEGAL HOLD

Mandatory record-keeping for regulatory compliance and potential malpractice discovery:

├─ Prediction log: immutable recording of every model prediction
│  ├─ Data captured:
│  │  ├─ Patient ID (MRN)
│  │  ├─ Model version (e.g., sepsis_v2.1)
│  │  ├─ Input features hash (SHA-256) — not raw values (privacy)
│  │  ├─ Timestamp of prediction (UTC)
│  │  ├─ Output score (e.g., sepsis_risk=0.82)
│  │  ├─ Confidence interval (if applicable)
│  │  ├─ Clinician action (acknowledged / dismissed / override)
│  │  ├─ Clinical outcome at 24h (if labeled later)
│  │  └─ Latency (inference time in milliseconds)
│  └─ Storage: immutable append-only log in Azure Data Lake (purged after 7 years)
├─ Model artifact retention:
│  ├─ Keep all model versions: training code, hyperparameters, training dataset (de-ID hashed)
│  ├─ Keep all validation results: test AUC, fairness audit, clinical review sign-offs
│  ├─ Retention period: 7 years minimum (medical liability statute of limitations)
│  └─ Access control: restricted to legal/compliance + audit roles
├─ Explainability records:
│  ├─ Save SHAP values for every prediction (queryable by patient ID in litigation)
│  ├─ Documentation: what features contributed to this specific patient's score?
│  ├─ Retention: 7 years minimum
│  └─ Use case: in malpractice case, can reconstruct why model made a specific prediction on a specific patient
├─ Approval chain:
│  ├─ Initial development: sign-off by ML engineer + data scientist
│  ├─ Validation: sign-off by physician domain expert
│  ├─ Deployment: sign-off by Chief Medical Officer + Risk Management
│  ├─ Ongoing: monthly certification by MO (model still performing clinically)
│  └─ Artifact: approval form (e-signed, timestamped)
└─ FDA SaMD classification documentation:
   ├─ If 510(k): submit application with:
   │  ├─ Substantial equivalence to predicate device (e.g., NEWS2)
   │  ├─ Clinical validation study results
   │  ├─ Fairness audit
   │  ├─ Explainability approach
   │  └─ Adverse event reporting plan
   ├─ Timeline: 4-6 months for 510(k) review
   └─ Cost: $5K-20K for FDA filing
```

## Five Core Commands

### /analyze-big-data

**Purpose**: Assess data 3Vs, classify data types, recommend processing stack.

**5-step process**:

1. **CLASSIFY data types at organization**
   - Survey all data sources: structured (EHR tables), semi-structured (HL7 v2, HL7 FHIR), unstructured (notes, imaging, audio), time-series (vitals, waveforms)
   - Categorize by modality: tabular, text, image, time-series, signal

2. **QUANTIFY 3Vs**
   - Volume: Estimate TB/PB per day. Example: 300 hospitals × 1000 patients × 100 KB/day notes = 30 GB/day
   - Velocity: Events/sec. Example: 1000 vitals/sec from IoMT devices
   - Variety: Count distinct formats. Example: 8 EHR systems + DICOM + HL7 + JSON APIs

3. **SELECT processing engine** based on decision matrix
   - <1TB/day SQL-only → Synapse dedicated pool / BigQuery
   - 1-100TB/day mixed → Databricks Spark / EMR
   - >100TB/day + streaming → Databricks + Event Hubs / Kafka

4. **DESIGN data zones** (Medallion)
   - Bronze: raw all formats, immutable, encrypted
   - Silver: normalized, de-ID, FHIR-aligned, quality gates
   - Gold: analytics-ready, no PHI, aggregated, feature-engineered

5. **OPTIMIZE** for query performance
   - Partition strategy: by country/year/month (match your query patterns)
   - Z-order clustering: (patient_id, encounter_date) for common joins
   - Use Delta Lake Z-order for query pushdown

**Output**: Detailed assessment with 3Vs table, processing engine decision matrix, data zone design, partitioning strategy, ROI estimate.

### /design-nlp-pipeline

**Purpose**: Build NLP pipeline for clinical notes: ingest → de-ID → NER → relations → FHIR write.

**5-step process**:

1. **INGEST clinical notes** from EHR
   - Source: radiology reports, progress notes, discharge summaries
   - Encryption: TDE in transit, AES-256 at rest
   - Metadata: note_type, author, facility, timestamp

2. **DE-IDENTIFY** with Microsoft Presidio + Azure Text Analytics for Health
   - Strip 18 HIPAA identifiers: names, MRN, dates (shift by random 0-30d), SSN, phone, email, insurance ID, etc.
   - Validate: 1% sample manual review by informaticist

3. **EXTRACT entities** (NER + assertion detection)
   - Conditions (ICD-10) with assertion (confirmed/negated/uncertain)
   - Medications (RxNorm) with dose, frequency
   - Procedures (CPT), body sites (SNOMED CT), measurements (LOINC)

4. **STRUCTURE** to FHIR resources
   - Map each entity to FHIR resource: Condition, MedicationStatement, Procedure, Observation
   - Include assertion_status, effectiveDateTime, etc.

5. **VALIDATE** with QC metrics
   - Monthly F1 scores per entity type (benchmark: >0.85 F1 for conditions)
   - Physician spot-check (10% sample): negation accuracy, assertion correctness
   - Quarterly re-evaluation with updated model versions

**Output**: NLP pipeline design document, entity-to-ontology mapping table, negation examples, validation checklist, dashboard showing monthly F1 scores.

### /build-mlops-pipeline

**Purpose**: End-to-end MLOps: features → training → validation → deployment → monitoring.

**5-step process**:

1. **FEATURE ENGINEERING** from Feature Store
   - Define cohort: inclusion/exclusion criteria
   - Extract features at point-in-time (temporal split, never random)
   - Ensure features reusable across all models

2. **TRAINING** with MLflow
   - Log parameters, metrics, artifacts
   - Hyperparameter tuning with Optuna
   - Early stopping when validation metric plateaus

3. **VALIDATION** (critical for clinical AI)
   - Hold-out test set: AUROC, F1, sensitivity, specificity
   - Fairness audit: AUROC by demographics (±5% tolerance)
   - Clinical validation: physician review of top features + false positives

4. **DEPLOYMENT**
   - Model registration in Azure ML Registry (versioned)
   - Blue-green deployment: run old + new models in parallel
   - Integration test against FHIR staging environment

5. **MONITORING**
   - Data drift detection (KS test per feature)
   - Prediction drift (output distribution shift)
   - Business metrics: alert override rate, clinical outcomes correlation
   - Auto-retrain trigger if drift detected

**Output**: Feature Store schema, MLflow experiment tracking dashboard, clinical validation checklist, model card, deployment playbook, monitoring dashboard.

### /design-realtime-intelligence

**Purpose**: Streaming analytics architecture for clinical alerts.

**5-step process**:

1. **IDENTIFY triggers** requiring real-time response (<2 min)
   - Vitals deterioration, critical lab values, medication interactions
   - Examples: SpO2 <90%, heart rate >120, critical potassium

2. **DESIGN ingest path**
   - IoMT devices → IoT Hub → Event Hubs
   - EHR events (ADT, orders) → Event Hubs
   - Lab critical values → Event Hubs webhook
   - Partition by patient_id for parallelism

3. **COMPUTE score** with Databricks Structured Streaming
   - 5-min tumbling window per patient
   - Compute NEWS2 score, join with latest labs
   - Call ML endpoint for sepsis/deterioration risk (<50ms latency)

4. **ALERT routing**
   - If score > threshold: write FHIR Flag → EHR worklist → push notification
   - Log every alert: score, features, recipient, acknowledged_at
   - SLA: alert delivery <2 minutes

5. **MITIGATE alarm fatigue**
   - Suppress re-alert same patient <15 min unless score worsens >2 points
   - Daily alert volume KPI: <5 actionable/nurse/shift
   - Monthly false positive rate review

**Output**: Lambda architecture diagram, NEWS2 computation table, alert routing design, alarm fatigue mitigation patterns, SLA definition, monitoring dashboard.

### /responsible-ai-review

**Purpose**: Governance checklist for fairness, explainability, safety, FDA SaMD classification.

**5-step process**:

1. **CLASSIFY risk** per FDA SaMD
   - CLASS I (informational): no approval needed
   - CLASS II (advisory): 510(k) submission required
   - CLASS III (autonomous): avoid, pre-market approval burden

2. **FAIRNESS audit**
   - Compute AUROC by: age, gender, ethnicity, language, comorbidity
   - Acceptable: within ±5% across all groups
   - If disparate: rebalance training data, retrain, or restrict deployment

3. **EXPLAINABILITY** with SHAP
   - Every prediction must have SHAP explanation
   - Top-3 contributing features shown to clinician
   - Monthly validation: are top features clinically plausible?

4. **SAFETY gates**
   - Human-in-the-loop mandatory: clinician reviews every alert
   - Override logging: capture clinician rationale
   - Adverse event reporting: any harm → formal investigation
   - Model retirement process: trigger = 3 serious adverse events or loss of confidence

5. **AUDIT trail** (7-year legal hold)
   - Log every prediction: input hash, output score, clinician action, outcome
   - Model artifact retention: code, hyperparameters, training data (hashed)
   - Explainability records: SHAP values per prediction
   - Approval chain: sign-offs from ML engineer, physician, CMO, Risk Management

**Output**: FDA SaMD classification decision, fairness audit report (with Azure Responsible AI dashboard), SHAP explanation examples, safety checklist, adverse event reporting procedure, audit trail design, 7-year retention policy document.

---

## References & Knowledge Base

References available in `/references/` directory:
- `big-data-patterns.md` — 3Vs framework, Spark architecture, Delta Live Tables, Hadoop vs Spark, healthcare-specific challenges
- `clinical-nlp-guide.md` — NLP pipeline stages, healthcare NLP models, de-ID tools, entity types, ontology mapping, accuracy benchmarks, multilingual strategies
- `mlops-framework.md` — MLOps maturity model, Feature Store, MLflow, validation strategies, drift types, model versioning, A/B testing for clinical AI
- `realtime-analytics.md` — Lambda/Kappa architecture, Spark Structured Streaming, windowing, exactly-once semantics, NEWS2 specification
- `responsible-ai-healthcare.md` — FDA AI/ML Action Plan, GDPR Art. 22, EU AI Act, fairness metrics, SHAP, federated learning, model cards

Knowledge base references (in parent `/knowledge-base/`):
- `healthcare-standards.md` — FHIR R4, HL7 v2, HIPAA, GDPR, PIPL, regulatory frameworks
- `cloud-platform-patterns.md` — Azure, AWS, GCP comparison, disaster recovery, multi-region strategies
- `analytics-patterns.md` — Dimensional modeling, star schema, SCD patterns, data vault design

---

## How to Use This Skill

**Invoke commands in Claude chat or other AI context:**

1. `/analyze-big-data` → Assess organization's data architecture (3Vs, processing stack)
2. `/design-nlp-pipeline` → Build clinical NLP pipeline (ingest → de-ID → NER → FHIR)
3. `/build-mlops-pipeline` → End-to-end MLOps design (training → validation → deployment → monitoring)
4. `/design-realtime-intelligence` → Streaming analytics for clinical alerts (Lambda architecture)
5. `/responsible-ai-review` → Governance checklist (fairness, explainability, safety, FDA SaMD)

Each command outputs a detailed design document, decision matrices, architecture diagrams, and implementation checklists.

**When stuck on a clinical analytics decision**, reference the decision frameworks (3Vs analysis, unstructured data classification, analytics tier selection, ML model type selection, real-time vs batch) to guide your architecture.

**When deploying clinical AI to production**, follow the 5-step responsible AI review process: classify risk → fairness audit → explainability → safety gates → audit trail.

---

Status: Active | Last Updated: 2026-03-18
