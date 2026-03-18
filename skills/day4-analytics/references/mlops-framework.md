# Reference: MLOps Framework for Healthcare

## MLOps Maturity Model

```
LEVEL 0: MANUAL (No MLOps)
├─ Workflow: Jupyter notebook → train model → manually copy to server
├─ Monitoring: none (no idea if model still works)
├─ Retraining: when someone remembers or performance degrades noticeably
├─ Reproducibility: none (results differ each run)
├─ Healthcare risk: HIGH (model degrades undetected, patient harm possible)
└─ Timeline: common in academic/startup settings

LEVEL 1: ML PIPELINE AUTOMATION
├─ Workflow: automated training pipeline (scheduled job)
│  ├─ Daily: ingest new data
│  ├─ Feature engineering: run transformation logic
│  ├─ Train: XGBoost model with fixed hyperparameters
│  ├─ Evaluate: compute metrics on held-out test set
│  └─ Archive: save model + metrics
├─ Monitoring: basic (monthly check of metrics)
├─ Retraining: automatic when drift detected
├─ Reproducibility: same input → same output (git-tracked code)
└─ Healthcare risk: MEDIUM (automated but minimal validation)

LEVEL 2: CI/CD FOR ML (RECOMMENDED)
├─ Workflow: full pipeline + validation gates
│  ├─ Trigger: data drift detected OR scheduled weekly
│  ├─ Feature engineering: run with version control
│  ├─ Training: hyperparameter tuning + cross-validation
│  ├─ Validation: fairness audit, clinical review, test metrics
│  ├─ Approval gate: requires sign-off from physician before deployment
│  ├─ Deployment: blue-green, staged rollout
│  └─ Monitoring: continuous (real-time dashboards)
├─ Monitoring: comprehensive (data drift, prediction drift, performance, business metrics)
├─ Retraining: auto-trigger on drift, manual override capability
├─ Reproducibility: full (code versioning, data versioning, experiment tracking)
├─ Validation: clinical approval required before production
└─ Healthcare risk: LOW (comprehensive safeguards)

NEWLIFE HOSPITAL TARGET: Level 2 (mature, safe for healthcare)
```

## Feature Store Concepts

```
WHY FEATURE STORE?

Problem 1: Training-serving skew
├─ Training: compute features from historical data (features computed at prediction time T)
├─ Serving: compute features for new patient (features computed at real-time T')
├─ If logic differs: train and serving features are different
├─ Result: model accuracy drops 20-30% when deployed
└─ Solution: Feature Store enforces same logic for both

Problem 2: Feature engineering duplicated
├─ Team A: computes "patient age from birthdate" for model A
├─ Team B: computes "patient age from birthdate" for model B
├─ Different interpretations: age at encounter_date? age at prediction_date?
├─ Result: inconsistent features across models, models don't reuse
└─ Solution: Feature Store is single source of truth

FEATURE STORE ARCHITECTURE

```
Offline Store (Training):
├─ Historical features for all patients
├─ Partition: date, patient_id
├─ Latency: hundreds of milliseconds acceptable
├─ Use case: training, batch prediction
└─ Example: Databricks Feature Store Delta tables

Online Store (Serving):
├─ Latest features for current patient
├─ Latency: <10 milliseconds (must serve prediction <100ms)
├─ Consistency: immediately up-to-date
├─ Use case: real-time prediction
└─ Example: Redis cache for latest features

Point-in-time Correctness:
├─ Training: features computed as of T-24h (use only data available at T-24h)
├─ Serving: features computed as of T (use only data available at T)
├─ Key: same business logic, same feature schema, same validation rules
└─ Example: sepsis model always uses labs from (T-24h, T], never future data
```

## Model Validation for Healthcare

```
TEMPORAL SPLIT (Never random!):

❌ WRONG:
train_data, test_data = train_test_split(df, test_size=0.2)
# Problems:
# - Random split mixes past & future data
# - Future lab values leak into training
# - Model sees patient outcome when predicting
# Result: test accuracy 95%, production accuracy 60%

✓ CORRECT:
train = df[df.date < '2023-01-01']  # Jan 2022 - Dec 2023
val = df[(df.date >= '2023-01-01') & (df.date < '2024-01-01')]
test = df[df.date >= '2024-01-01']  # Jan 2024 - Jun 2024
# All future data withheld
# No leakage
# Production-realistic evaluation

STRATIFIED SPLITS (Ensure demographics represented):

For each age group, gender, race:
├─ Compute % in training set
├─ Ensure validation set has same %
├─ Ensure test set has same %
├─ Tolerance: ±5% per group
└─ Goal: fairness audit valid (same evaluation for all groups)

EXAMPLE SEPSIS MODEL VALIDATION:

┌─────────────────────┬─────────────┬──────────────┬──────────┐
│ Split               │ Date range  │ Cohort size  │ Outcome  │
├─────────────────────┼─────────────┼──────────────┼──────────┤
│ Training            │ 2022-2023   │ 4000 cases   │ 8% sepsis│
│ Validation          │ Jan-Mar 2024│ 1000 cases   │ 8% sepsis│
│ Test (held-out)     │ Apr-Jun 2024│ 1000 cases   │ 8% sepsis│
└─────────────────────┴─────────────┴──────────────┴──────────┘

Purpose of each:
├─ Training: learn model weights
├─ Validation: tune hyperparameters (never touch test set)
├─ Test: final evaluation (only opened once at the end)
└─ Production: real-time predictions on new patients
```

## Drift Types & Detection

```
DATA DRIFT: Input distribution changed
├─ Example: WBC distribution shifted (mean 10 → mean 14)
├─ Cause:
│  ├─ Lab analyzer software update
│  ├─ Seasonal (more infections in winter)
│  ├─ Population shift (new patient cohort sicker)
│  └─ Measurement artifact (equipment malfunction)
├─ Detection: Kolmogorov-Smirnov test (KS-stat)
│  └─ Threshold: KS > 0.15 = significant drift
├─ Action: if confirmed causal (not artifact), retrain
└─ Alert: monthly "Data Drift Report"

PREDICTION DRIFT: Output distribution changed
├─ Example: Model predicting higher sepsis risk for all patients (mean 0.15 → 0.25)
├─ Cause:
│  ├─ Data drift (inputs changed, model responds)
│  ├─ Concept drift (relationship changed: what was sepsis is now not?)
│  ├─ Training-serving skew (features computed differently)
│  └─ Population shift (patient acuity increased)
├─ Detection: compare prediction distribution
│  └─ Threshold: mean shift >20% from baseline = investigate
├─ Action: investigate root cause, may retrain
└─ Alert: flag on monitoring dashboard

CONCEPT DRIFT: Relationship between features & outcome changed
├─ Example: Hospital adopts new sepsis protocol, sepsis criteria shift
├─ Before: SIRS + culture positive = sepsis
├─ After: SIRS + clinical concern = sepsis (broader definition)
├─ Model outcome: same features now predict different outcomes
├─ Detection: model accuracy drops without data drift signal
├─ Action: must retrain on new-definition labels
└─ Can't be prevented (external factor, not data quality issue)

LABEL DRIFT: Definition of target changed
├─ Example: Hospital changes which patients count as "readmitted"
├─ Before: return within 30 days
├─ After: return within 45 days
├─ Impact: historical labels (30-day) don't match new definition (45-day)
├─ Detection: sudden performance drop, investigate label source
└─ Action: align on definition, retrain if changing definition
```

## Model Versioning

```
SEMANTIC VERSIONING: MAJOR.MINOR.PATCH

v1.0.0: Initial release
├─ Major=1: first production version
├─ Minor=0: no additional features
├─ Patch=0: no bug fixes
└─ Metadata: release date, training AUROC, approval date

v1.1.0: Minor improvement (hyperparameter tune)
├─ Reason: retraining on new data, same architecture
├─ AUROC: 0.87 (better than v1.0.0: 0.84)
├─ Change: learning_rate 0.05 → 0.03
├─ Backward compatible: same input/output schema
└─ Action: promote to production after validation

v1.1.1: Bug fix patch
├─ Issue: feature computation logic was wrong
├─ Fix: corrected feature scaling (should be 0-1, was 0-100)
├─ AUROC: 0.88 (better after fix)
├─ Backward compatible: same schema, just more accurate
└─ Action: immediately deploy to production (critical fix)

v2.0.0: Major update (new architecture)
├─ Reason: switch from XGBoost to Deep Neural Network
├─ AUROC: 0.90 (significant improvement)
├─ Change: input schema slightly different (different feature subset)
├─ Breaking change: need to retrain downstream systems expecting v1 schema
├─ Action: extended validation, gradual rollout (blue-green)

KEEPING VERSIONS:
├─ Active (production): current version + 1 prior (rollback capability)
├─ Archived: all older versions (7-year legal hold)
└─ Example: deploy v2.1.0, keep v2.0.0 warm for instant rollback, archive v1.x.x
```

## A/B Testing for Clinical AI

```
SCENARIO: Deploy new sepsis model, want to validate in production

SETUP:
├─ Control group (A): current model (NEWS2 rule-based)
├─ Treatment group (B): new model (ML v2.0)
├─ Randomization: alternate patients by MRN (odd → A, even → B)
├─ Sample size: target 1000 patients per group (statistical power)
├─ Duration: 4 weeks minimum

METRICS COMPARED:

Safety (primary):
├─ Septic shock detection rate: must not drop below control
├─ If new model detects <90% of control model, stop test immediately
└─ Alert false positive rate: acceptable if similar to control

Efficacy (secondary):
├─ New model sepsis detection rate vs. control
├─ Did new model catch more sepsis cases? (sensitivity improvement)
└─ Clinical validation: physicians reviewed 50 cases from each group

Clinical outcomes:
├─ Antibiotic ordering: did clinicians act on alerts?
├─ Adverse events: any patient harm in either group?
├─ Length of stay: reduced in group B? (proxy for earlier intervention)
└─ Mortality: no difference expected (not powered for this)

DECISION RULE:
├─ If group B safety metrics ≥ group A: continue deployment
├─ If group B sensitivity > group A: recommend full deployment
├─ If group B false positive rate > control + 10%: investigate
└─ Stop test immediately if adverse events detected in group B
```
