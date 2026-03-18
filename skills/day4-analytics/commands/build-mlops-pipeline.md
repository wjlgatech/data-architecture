# Command: /build-mlops-pipeline

## Purpose

Design end-to-end MLOps for healthcare AI: feature engineering → training → validation → deployment → monitoring. Ensures models remain accurate, fair, safe, and compliant in production.

## 5-Step MLOps Pipeline

### Step 1: FEATURE ENGINEERING & DATASET PREPARATION

**Define cohorts, extract features from Feature Store, temporal data splits:**

```
SEPSIS MODEL FEATURE ENGINEERING EXAMPLE

1. DEFINE COHORT (Clinical inclusion/exclusion)

Inclusion:
├─ Age ≥18 years
├─ Admitted to hospital (not outpatient)
├─ ≥2 SIRS criteria at baseline:
│  ├─ Heart rate >90 bpm
│  ├─ Respiratory rate >20/min
│  ├─ Temperature <36°C or >38°C
│  ├─ WBC <4 or >12 × 10^9/L
│  └─ OR abnormal glucose (if not diabetic) >110 mg/dL
└─ Suspected infection (per Surviving Sepsis definition)

Exclusion:
├─ On immunosuppressants (confounds infection signal)
├─ Pregnant women (physiologic differences)
├─ Prisoners
└─ Missing key labs in first 24 hours

Outcome definition (Label):
├─ Septic shock within 24 hours of enrollment per Surviving Sepsis
├─ Definition: ≥2 hours vasopressor requirement (MAP >65) despite fluid resuscitation
├─ OR lactate >2 mmol/L
├─ Clinical validation: 2 physician reviewers agree (Cohen's kappa >0.8)

Cohort statistics (example NewLife Hospital):
├─ Total encounters eligible: 50,000/year
├─ Sepsis cohort after exclusion: 4,000/year
├─ Septic shock rate (outcome): 8% (320/4000)
├─ Demographics: 45% male, median age 68, 40% >75 years
└─ Highly imbalanced: 92% no septic shock, 8% septic shock

2. EXTRACT FEATURES FROM FEATURE STORE AT POINT-IN-TIME

Feature store (Databricks Feature Store) provides:
├─ Demographics features (point-in-time baseline at enrollment):
│  ├─ age_years
│  ├─ gender
│  ├─ BMI
│  ├─ charlson_comorbidity_index
│  └─ race/ethnicity (for fairness audit later)
├─ Vital sign features (aggregated from past 24 hours):
│  ├─ heart_rate_max, heart_rate_mean, heart_rate_min
│  ├─ respiratory_rate_max, respiratory_rate_mean
│  ├─ temperature_max, temperature_min
│  ├─ systolic_bp_min, diastolic_bp_mean
│  └─ oxygen_saturation_min
├─ Lab features (most recent + trends):
│  ├─ wbc_count_latest
│  ├─ creatinine_latest
│  ├─ glucose_latest
│  ├─ lactate_max_24h
│  ├─ platelets_latest
│  ├─ bands_percent (immature neutrophils, sepsis marker)
│  ├─ bilirubin_latest
│  └─ trend_creatinine_past_48h (increasing = worsening kidney function)
├─ Clinical context features:
│  ├─ antibiotic_given (0/1, indicator of infection suspicion)
│  ├─ vasopressor_given (0/1, already on pressors)
│  ├─ mechanical_ventilation (0/1, respiratory support)
│  ├─ icv_admission (0/1, already high acuity)
│  ├─ days_in_hospital
│  └─ admission_source (ED, direct admit, ICU, etc.)
└─ NLP features (extracted from last 24 hours of clinical notes):
   ├─ fever_mentioned (0/1)
   ├─ infection_mentioned (0/1)
   ├─ respiratory_symptoms (0/1)
   ├─ altered_mental_status (0/1)
   └─ treatment_escalation_noted (0/1)

Point-in-time correctness (CRITICAL for temporal data):
├─ At prediction time T (e.g., 2024-03-15 08:00):
│  ├─ Use vitals data ONLY from (T-24h, T]
│  ├─ Use labs ONLY if recorded before T
│  ├─ Use demographics from last update ≤T (never use future data)
│  └─ Compute feature values using same business logic as production inference
├─ Why critical: prevents data leakage
│  ├─ Training without point-in-time joins → model sees future data in training
│  ├─ Production inference doesn't have future data → train-serve skew
│  ├─ Result: model accuracy drops 20-30% when deployed
│  └─ Example: if training uses "lactate value from next day", model overestimates sepsis risk
└─ Implementation: Feature Store handles point-in-time joins automatically

Feature table structure:

```sql
CREATE TABLE feature_store.sepsis_features (
  -- Entity keys
  patient_id STRING,
  encounter_id STRING,
  feature_timestamp TIMESTAMP,  -- point-in-time

  -- Demographics (static)
  age_years INT,
  gender STRING,
  bmi DOUBLE,
  charlson_index INT,
  race_ethnicity STRING,

  -- Vitals (aggregated past 24h)
  heart_rate_max INT,
  heart_rate_mean DOUBLE,
  respiratory_rate_max INT,
  temperature_max DOUBLE,
  systolic_bp_min INT,
  oxygen_saturation_min INT,

  -- Labs (most recent)
  wbc_count DOUBLE,
  creatinine DOUBLE,
  glucose INT,
  lactate_max_24h DOUBLE,
  platelets INT,

  -- Clinical context
  antibiotic_given INT,
  vasopressor_given INT,
  mechanical_ventilation INT,
  icu_admission INT,

  -- NLP features
  fever_mentioned INT,
  infection_suspected INT,

  -- Model targets (for training)
  septic_shock_24h INT,  -- 0 or 1, outcome

  -- Metadata
  feature_source STRING,  -- 'databricks_feature_store'
  created_at TIMESTAMP
) USING DELTA
```

3. CREATE DATASET WITH TEMPORAL SPLIT (Never random split!)

WRONG approach (CAUSES LEAKAGE):
```python
# ❌ WRONG: Random split lets future data leak into training
train, test = train_test_split(df, test_size=0.2, random_state=42)
# Result: model learns future patterns, test accuracy 95%, production accuracy 60%
```

CORRECT approach (Temporal integrity):
```python
# ✓ CORRECT: Temporal split prevents leakage
train_start, train_end = '2022-01-01', '2023-12-31'
val_start, val_end = '2024-01-01', '2024-03-31'
test_start, test_end = '2024-04-01', '2024-06-30'

train = df[(df.encounter_date >= train_start) & (df.encounter_date <= train_end)]
val = df[(df.encounter_date >= val_start) & (df.encounter_date <= val_end)]
test = df[(df.encounter_date >= test_start) & (df.encounter_date <= test_end)]

# Stratification for fairness (same demographics in all splits)
for age_group, race, gender in demographic_strata:
    assert (train[{age, race, gender}].sum() / len(train)) \
        ≈ (val[{age, race, gender}].sum() / len(val)) \
        ≈ (test[{age, race, gender}].sum() / len(test))
        # Within ±5% distribution
```

Data split proportions:
├─ Training: 2022-2023 (2 years, 4000 sepsis cases)
├─ Validation: Jan-Mar 2024 (3 months, 1000 sepsis cases, held-out for hyperparameter tuning)
└─ Test: Apr-Jun 2024 (3 months, 1000 sepsis cases, never touched until final eval)

Class balance handling (Sepsis is ~8% prevalence, imbalanced):
├─ SMOTE oversampling: synthetic minority oversampling technique
│  ├─ Generate synthetic sepsis cases in training data
│  ├─ Use only on training set (not val/test)
│  └─ Target: 50-50 class balance in training
├─ Stratified sampling: preserve original imbalance in val/test
│  └─ Ensures realistic evaluation of model performance on imbalanced data
└─ Weighted loss: alternative approach, assign higher weight to sepsis cases during training

4. HANDLE MISSING DATA

Missing data strategy:
├─ Complete cases analysis: drop rows with any missing value
│  ├─ Pro: simple, avoids assumption errors
│  ├─ Con: lose 30-50% of data if multiple features have missingness
│  └─ Use only if <5% rows missing overall
├─ Mean/median imputation: replace missing with population mean
│  ├─ Pro: simple
│  ├─ Con: reduces variance, biases associations
│  └─ Acceptable if <10% missing per feature
├─ K-NN imputation: use k nearest neighbors' values
│  ├─ Pro: preserves relationships
│  ├─ Con: computationally intensive
│  └─ Use for critical features with 10-20% missingness
├─ Separate missing category: create "missing" indicator
│  ├─ Pro: preserves missingness signal
│  ├─ Con: assumes missingness is informative
│  └─ Example: missing lab test might indicate low acuity

For sepsis model:
├─ Labs with frequent missingness (15-30%): K-NN imputation per facility
│  ├─ Different hospitals order different labs
│  └─ Hospital-stratified imputation preserves clinical patterns
├─ Vitals typically <5% missing: median imputation
├─ NLP features 0% missing (if feature not extracted, value=0)
└─ Missing indicator: create feature "has_lactate_measured" (0/1)

Output: Clean dataset ready for training, with documented feature definitions
```

### Step 2: TRAINING & HYPERPARAMETER TUNING

**MLflow experiment tracking, hyperparameter optimization, early stopping:**

```
MODEL TRAINING WITH MLFLOW

MLflow Components:
├─ Experiment: named container for model development (e.g., "sepsis-v2")
├─ Run: single model training execution (parameters, metrics, artifacts logged)
├─ Parameters: hyperparameters (learning_rate, batch_size, max_depth)
├─ Metrics: results (train_loss, val_auc, val_f1)
├─ Artifacts: model file, feature importance plot, confusion matrix
└─ Tag: metadata (disease=sepsis, model_type=xgboost, approval_status=pending)

MLflow Experiment Setup:

```python
import mlflow
import mlflow.xgboost
from optuna import create_study

# Set experiment context
mlflow.set_experiment("sepsis-model-v2")

# Hyperparameter tuning with Optuna
def objective(trial):
    # Suggest hyperparameters
    params = {
        'max_depth': trial.suggest_int('max_depth', 3, 10),
        'learning_rate': trial.suggest_float('learning_rate', 0.01, 0.3, log=True),
        'n_estimators': trial.suggest_int('n_estimators', 100, 1000),
        'subsample': trial.suggest_float('subsample', 0.5, 1.0),
        'colsample_bytree': trial.suggest_float('colsample_bytree', 0.5, 1.0),
        'scale_pos_weight': 12  # class imbalance ratio: 92% negative, 8% positive
    }

    with mlflow.start_run():
        # Log parameters
        mlflow.log_params(params)

        # Train model
        model = xgboost.XGBClassifier(**params, random_state=42)
        model.fit(
            X_train, y_train,
            eval_set=[(X_val, y_val)],
            early_stopping_rounds=20,  # Stop if val metric doesn't improve for 20 rounds
            eval_metric='auc',
            verbose=False
        )

        # Evaluate on validation set
        val_auc = model.score(X_val, y_val)
        val_pred_proba = model.predict_proba(X_val)[:, 1]
        val_f1 = f1_score(y_val, (val_pred_proba > 0.5).astype(int))

        # Log metrics
        mlflow.log_metrics({
            'val_auc': val_auc,
            'val_f1': val_f1,
            'train_auc': model.score(X_train, y_train)
        })

        # Log artifacts
        mlflow.sklearn.log_model(model, "model")

        # Log feature importance
        importance = pd.DataFrame({
            'feature': X_train.columns,
            'importance': model.feature_importances_
        }).sort_values('importance', ascending=False)
        importance.to_csv("feature_importance.csv", index=False)
        mlflow.log_artifact("feature_importance.csv")

        return val_auc

# Run Optuna study
study = create_study(direction='maximize', sampler=TPESampler(seed=42))
study.optimize(objective, n_trials=100)  # Try 100 parameter combinations

# Best parameters
print(f"Best parameters: {study.best_params}")
print(f"Best validation AUC: {study.best_value}")
```

MLflow UI Benefits:
├─ Compare all 100 trial runs side-by-side
├─ Plot: val_auc vs learning_rate (find optimal learning rate)
├─ Plot: val_auc vs max_depth (find optimal tree depth)
├─ Download best model for deployment
└─ View feature importance for best model

Key Training Decisions:

1. Algorithm choice:
   ├─ XGBoost: gradient boosting, tabular healthcare data
   ├─ Logistic Regression: baseline (fully interpretable)
   ├─ Random Forest: ensemble, less prone to overfitting
   └─ Neural Network: deep learning, need >100K samples (often overkill for structured data)

2. Class imbalance handling:
   ├─ scale_pos_weight = (# negative samples) / (# positive samples) = 92% / 8% ≈ 11.5
   ├─ SMOTE in training set to balance (50-50), preserve imbalance in validation/test
   └─ Threshold tuning: don't predict at 0.5, find optimal threshold to meet sensitivity requirement

3. Early stopping:
   ├─ Monitor validation AUC every 10 trees
   ├─ Stop if AUC doesn't improve for 20 rounds
   ├─ Prevents overfitting (model memorizes training data)
   └─ Result: model trains faster, generalizes better

Output: Best model saved to MLflow Registry, hyperparameter tuning complete
```

### Step 3: VALIDATION (Clinical Approval Gate)

**Hold-out test set evaluation, fairness audit, clinical validation:**

```
RIGOROUS VALIDATION FOR CLINICAL DEPLOYMENT

1. PERFORMANCE METRICS ON HOLD-OUT TEST SET

Test set: Apr-Jun 2024 sepsis cases (never seen during training/validation)

Primary metrics:
├─ AUROC (Area Under ROC Curve)
│  ├─ Threshold-independent, ranges 0-1
│  ├─ 0.5 = random guessing, 1.0 = perfect discrimination
│  ├─ Sepsis baseline (NEWS2 rule-based): 0.78-0.82
│  ├─ Target improvement: >0.85 AUROC
│  └─ Example result: model AUROC = 0.87 ✓ (improvement over baseline)
├─ Precision (positive predictive value):
│  ├─ Of sepsis predictions, how many actually develop septic shock?
│  ├─ Formula: TP / (TP + FP)
│  ├─ Example: model predicts 100 at high risk, 82 develop sepsis → Precision = 0.82
│  └─ Clinical use: clinicians can trust 82% of alerts
├─ Recall (sensitivity):
│  ├─ Of actual septic shock cases, how many does model catch?
│  ├─ Formula: TP / (TP + FN)
│  ├─ Critical for safety: target ≥90% (miss <10% of actual sepsis)
│  └─ Example: 100 actual septic shock cases, model catches 92 → Recall = 0.92 ✓
├─ Specificity:
│  ├─ Of non-sepsis cases, how many correctly identified?
│  ├─ Formula: TN / (TN + FP)
│  ├─ Target: ≥80% (false alarm rate acceptable)
│  └─ Example: 900 non-sepsis cases, model correctly identifies 810 → Specificity = 0.90 ✓
└─ F1 Score (harmonic mean of precision + recall):
   ├─ Balanced metric when classes imbalanced
   ├─ Formula: 2 * (Precision * Recall) / (Precision + Recall)
   └─ Example result: F1 = 0.86

Threshold selection (not default 0.5):
├─ Vary decision threshold, compute precision/recall at each threshold
│  └─ Threshold 0.3: Recall 0.98, Precision 0.65 (catch all but many false alarms)
│  └─ Threshold 0.5: Recall 0.92, Precision 0.82 (balanced)
│  └─ Threshold 0.7: Recall 0.75, Precision 0.95 (conservative, few false alarms)
├─ Clinical choice: if goal is "early detection, acceptable alert fatigue" → 0.3-0.4
├─ Clinical choice: if goal is "high confidence alerts only" → 0.6-0.7
├─ Decision: choose 0.4 threshold for sepsis (prioritize sensitivity ≥90%)
└─ Document: "Model at threshold 0.4 achieves 92% recall, 78% precision"

Visualization:
├─ ROC curve: plot TPR vs FPR at all thresholds
├─ Precision-Recall curve: plot precision vs recall at all thresholds
├─ Confusion matrix: visualize TP, FP, TN, FN counts
└─ All generated and logged in MLflow artifacts

Example test set results:
┌────────────────────────────────────┐
│  SEPSIS MODEL — TEST SET RESULTS    │
├────────────────────────────────────┤
│  Test cohort: 1000 cases            │
│  Septic shock: 80 (8%)              │
│  Non-sepsis: 920 (92%)              │
│                                    │
│  Model threshold: 0.4               │
│  True Positives: 73 (sepsis caught)│
│  False Positives: 95 (false alarms)│
│  True Negatives: 825               │
│  False Negatives: 7 (sepsis missed) │
│                                    │
│  AUROC: 0.87 (vs baseline 0.80) ✓ │
│  Precision: 73/168 = 0.43           │
│  Recall: 73/80 = 0.91 ✓            │
│  Specificity: 825/920 = 0.90 ✓     │
│  F1: 0.57                           │
│                                    │
│  Status: APPROVED for deployment   │
└────────────────────────────────────┘

2. FAIRNESS AUDIT (Demographic Parity)

Compute AUROC separately for each demographic group:

Age groups:
├─ <65 years: AUROC = 0.86
├─ 65-75 years: AUROC = 0.87
├─ >75 years: AUROC = 0.88
├─ Variance: max - min = 0.02 (within ±5% tolerance) ✓

Gender:
├─ Male: AUROC = 0.87
├─ Female: AUROC = 0.86
├─ Variance: 0.01 (within ±5% tolerance) ✓

Race/Ethnicity (important for health equity):
├─ White: AUROC = 0.87
├─ Black: AUROC = 0.83 ⚠
├─ Hispanic: AUROC = 0.84 ⚠
├─ Asian: AUROC = 0.88
├─ Variance: max - min = 0.05 (at tolerance boundary)
└─ Action: Flag for investigation

Investigation findings:
├─ Black patients in cohort have different presentation (more comorbidities, later presentation)
├─ Model trained on population-average sepsis = less accurate for Black patients with different phenotype
├─ Root cause: training data imbalance (70% White, 15% Black, 10% Hispanic, 5% Asian)
└─ Remediation options:
   ├─ Option A: Rebalance training data (oversample Black patients)
   ├─ Option B: Train separate model for each demographic (clinically questionable)
   └─ Option C: Restrict deployment to populations where AUROC ≥0.85

Decision: Rebalance training data (Option A)
├─ Oversample Black patient training cases to 25% of training set
├─ Retrain model
├─ Revalidate: Black patient AUROC now 0.86 ✓
└─ Fairness audit passes: all groups within ±5% of 0.87 average

Clinical validation:
├─ Physician review: sample 20 test cases with model predictions
│  ├─ Questions: "Are top-3 risk factors clinically plausible?"
│  │  └─ Example: lactate, WBC, age for sepsis = YES, plausible
│  ├─ False positive review: cases where model predicts high risk but no sepsis
│  │  └─ Clinician assessment: "Why did model rank these as high risk? Makes sense?"
│  └─ False negative review: cases where model predicts low risk but sepsis developed
│     └─ Clinician assessment: "Any early warning signs model missed?"
├─ Sign-off: physician domain expert certifies "model ready for clinical use"
└─ Documentation: clinical validation report signed by attending physician

Baseline comparison:
├─ Compare to incumbent rule-based model (NEWS2 sepsis criteria)
│  ├─ News2 AUROC on same test set: 0.80
│  ├─ ML model AUROC: 0.87
│  ├─ Improvement: 0.07 (8.75% relative improvement)
│  └─ Clinically meaningful? Yes, early detection prevents ~5-10% more septic shocks
├─ Requirement: ML model must improve on incumbent by ≥5% AND not degrade sensitivity
└─ Decision: APPROVED ✓

Output: comprehensive validation report with all metrics, fairness analysis, clinical sign-off
```

### Step 4: DEPLOYMENT

**Model registration, containerization, blue-green deployment, integration testing:**

```
PRODUCTION DEPLOYMENT STRATEGY

1. MODEL REGISTRATION & VERSIONING

Register in MLflow Model Registry:
├─ Model name: "sepsis-risk-classifier"
├─ Version: 1.0.0 (semantic versioning: major.minor.patch)
├─ Stage: "Production" (vs. "Staging" for testing, "Archived" for old)
├─ Metadata stored:
│  ├─ Training date: 2024-04-01
│  ├─ Test AUROC: 0.87
│  ├─ Threshold: 0.4
│  ├─ Approval date: 2024-04-15
│  ├─ Approved by: Dr. Jane Smith (attending physician)
│  └─ Contact: jane.smith@newlifehospital.org
└─ Previous versions retained: keep v0.9, v0.95 for rollback

2. CONTAINERIZATION

Create Docker container with model + inference code:

```dockerfile
FROM python:3.10-slim

# Install dependencies
RUN pip install xgboost mlflow pandas scikit-learn gunicorn flask

# Copy model artifact
COPY models/sepsis_v1.0.pkl /app/model.pkl

# Copy inference script
COPY inference.py /app/inference.py

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python /app/health_check.py

EXPOSE 5000

ENTRYPOINT ["python", "/app/inference.py"]
```

Inference script (inference.py):
```python
from flask import Flask, request, jsonify
import pickle
import numpy as np
import time

app = Flask(__name__)

# Load model at startup
with open('/app/model.pkl', 'rb') as f:
    model = pickle.load(f)

@app.route('/predict', methods=['POST'])
def predict():
    start_time = time.time()

    try:
        # Parse input
        data = request.json
        features = np.array([data['features']])  # shape (1, n_features)

        # Inference
        prediction = model.predict_proba(features)[0, 1]  # probability of sepsis

        # Response
        latency_ms = (time.time() - start_time) * 1000

        return jsonify({
            'sepsis_risk_score': float(prediction),
            'threshold': 0.4,
            'high_risk': prediction > 0.4,
            'latency_ms': latency_ms,
            'model_version': '1.0.0'
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'model_version': '1.0.0'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

3. INFERENCE SERVING INFRASTRUCTURE

Option A: Azure ML Managed Online Endpoint (Recommended)
├─ Autoscaling: 10-100 instances based on load
├─ Latency SLA: p99 <100ms (99th percentile response time)
├─ Availability: 99.9% uptime
├─ Deployment: Azure ML handles Docker orchestration, load balancing, monitoring
├─ Cost: ~$1/hour per instance × average 20 instances = ~$480/month
└─ Integration: real-time API endpoint for EHR to call at order entry

Option B: Batch serving (Databricks)
├─ For high-throughput, asynchronous scoring
├─ Process 10K patients daily in overnight batch
├─ Return scores ready for morning rounds
├─ Cost: ~$100-200/month (off-peak compute)
└─ Use case: population health risk stratification

Azure ML deployment:

```python
from azureml.core import Workspace, Model
from azureml.core.webservice import AciWebservice, Webservice
from azureml.core.model import InferenceConfig

# Load workspace
ws = Workspace.from_config()

# Register model in Azure ML
model = Model.register(
    workspace=ws,
    model_path='model.pkl',
    model_name='sepsis-risk-classifier',
    tags={'version': '1.0.0', 'status': 'approved'}
)

# Create inference config
inference_config = InferenceConfig(
    entry_script='inference.py',
    environment=env  # conda environment with deps
)

# Deploy to managed online endpoint
from azureml.core.compute import ComputeTarget, AmlCompute

compute_config = AmlCompute.provisioning_configuration(
    vm_size='Standard_D2s_v3',
    min_nodes=10,
    max_nodes=100,
    idle_seconds_before_scaledown=300
)

deployment_config = AciWebservice.deploy_configuration(
    cpu_cores=1,
    memory_gb=1
)

service = Model.deploy(
    ws,
    'sepsis-endpoint',
    [model],
    inference_config,
    deployment_config,
    overwrite=True
)

service.wait_for_deployment(show_output=True)
print(f"Scoring URI: {service.scoring_uri}")
# Output: https://westus2.api.cognitive.microsoft.com/ml/predict/sepsis-classifier-001
```

4. INTEGRATION TESTING

Before production, validate end-to-end:

```python
# Test 1: Model loads correctly
assert model is not None
assert model.n_features_in_ == 25

# Test 2: Input validation
test_features = np.random.randn(1, 25)
prediction = model.predict_proba(test_features)
assert 0 <= prediction[0, 1] <= 1  # probability range

# Test 3: Latency check
import time
start = time.time()
for _ in range(100):
    model.predict_proba(test_features)
avg_latency = (time.time() - start) / 100
assert avg_latency < 0.05  # <50ms per prediction

# Test 4: API endpoint response format
response = requests.post(
    'https://westus2.api.cognitive.microsoft.com/ml/predict/sepsis-classifier-001',
    json={'features': test_features.tolist()}
)
assert response.status_code == 200
assert 'sepsis_risk_score' in response.json()

# Test 5: FHIR integration
# Score patient in staging EHR
score = get_sepsis_score(patient_id='TEST_001')
# Write to FHIR RiskAssessment resource
write_fhir_risk_assessment(
    subject=f'Patient/TEST_001',
    probability=score,
    code='http://loinc.org|70191-5',  # SepsisRisk
    status='final'
)
# Verify EHR received it
fhir_response = read_patient_risks(patient_id='TEST_001')
assert fhir_response.probability ≈ score
```

5. BLUE-GREEN DEPLOYMENT

Minimize risk by running old + new models in parallel:

```
DEPLOYMENT TIMELINE:

DAY 1: Blue-Green Setup
├─ Blue (current): NEWS2 rule-based sepsis scoring (in production)
├─ Green (new): ML model v1.0.0 (warm, ready but not scoring real patients)
└─ Traffic: 100% Blue

DAY 2-5: Parallel Run
├─ Both models score same patients
├─ Compare predictions: "Does ML model agree with NEWS2?"
├─ Metrics: correlation = 0.82 (high but not perfect, expected)
├─ Alert both clinicians: "NEWS2 says risk 0.65, ML says 0.72"
├─ Monitor: any discrepancies? Clinical outcomes match?
└─ Decision: if metrics OK, proceed to canary

DAY 6-7: Canary Deployment
├─ Traffic: 10% Green, 90% Blue
├─ Monitor: Green model alerts, clinician response, outcomes
├─ Any problems? → rollback to Blue (instant switch)
└─ Decision: if 10% looks good, increase

DAY 8-9: Progressive Rollout
├─ Traffic: 50% Green, 50% Blue (half hospital uses new model)
├─ Hospitals in North building use Green (pilot facility)
├─ Hospitals in South building use Blue (control)
├─ Compare outcomes: readmission rate, ICU admission, mortality
└─ Decision: if South similar to North, proceed

DAY 10: Full Deployment
├─ Traffic: 100% Green
└─ Blue kept active for instant rollback if needed

ROLLBACK PLAN:
├─ If clinician override rate >30% → investigate why, may rollback
├─ If septic shock missed at higher rate → rollback immediately
├─ If false alarm rate >40% → retune threshold or rollback
└─ Rollback procedure: traffic switch takes <1 second, fully automated
```

Output: Model deployed, all integration tests passing, blue-green ready
```

### Step 5: MONITORING & RETRAINING

**Data drift detection, performance monitoring, auto-retraining triggers:**

```
PRODUCTION MONITORING DASHBOARD

Real-time metrics tracked:

1. DATA DRIFT DETECTION (Is input distribution changing?)

Monitor distribution of each feature:
├─ Method: Kolmogorov-Smirnov (KS) test
│  ├─ Compare training data distribution → production input distribution
│  ├─ KS statistic ranges 0-1: 0 = identical, 1 = completely different
│  ├─ Threshold: alert if KS > 0.15 (significant drift)
│  └─ Example: if training WBC distribution (mean 8, std 3) vs production (mean 12, std 4) → drift likely
├─ Features monitored:
│  ├─ heart_rate_max: KS = 0.08 ✓ (stable)
│  ├─ wbc_count: KS = 0.22 ⚠ (alert: drifted)
│  ├─ age: KS = 0.03 ✓ (very stable)
│  └─ ...all 25 features tracked
└─ Interpretation:
   ├─ WBC drift detected → investigate "why are WBC counts higher in production?"
   ├─ Possible causes:
   │  ├─ Lab analyzer software update (new calibration)
   │  ├─ New patient population (sicker patients admitted)
   │  ├─ Seasonal trend (winter → more infections → higher WBC average)
   │  └─ Data quality issue (WBC outliers in new data)
   └─ Action: if causal drift confirmed (not measurement artifact), retrain model

2. PREDICTION DRIFT DETECTION (Is model output distribution changing?)

Compare training prediction distribution → production scores:
├─ Training: model predicted sepsis risk 0-100% across training cohort
│  └─ Distribution: mean predicted risk = 15%, std = 12%
├─ Production (last month): model predictions on real patients
│  └─ Distribution: mean predicted risk = 22%, std = 18%
├─ Drift signal: mean shifted +7%, std increased +6%
├─ Interpretation: "Model is predicting higher sepsis risk in production"
└─ Possible causes:
   ├─ Actual population change (sicker patients admitted)
   ├─ Feature drift (inputs systematically different)
   ├─ Concept drift (relationship between features and sepsis changed)
   └─ Labeling change (new sepsis criteria adopted hospital-wide)

Alert threshold: if mean predicted risk shifts >20% from training, investigate

3. MODEL PERFORMANCE MONITORING (Is accuracy degrading?)

With 30-day outcome lag, compute monthly retrospective accuracy:

Monthly cohort accuracy (computed 30 days after each patient's prediction):
├─ May 2024 model AUROC: 0.87 (baseline, same as test set) ✓
├─ June 2024 model AUROC: 0.84 (0.03 drop, monitor)
├─ July 2024 model AUROC: 0.81 ⚠ (0.06 drop, approaching alert)
├─ August 2024 model AUROC: 0.76 🔴 (0.11 drop, ALERT - retrain!)
└─ Trend: AUROC declining 0.03/month → will reach 0.70 in 2 months without intervention

Alert threshold: if AUROC drops >0.05 from baseline (0.87 → <0.82), retrain

Fairness re-audit (quarterly):
├─ Recompute AUROC by demographic groups
├─ Ensure disparities haven't widened
└─ If any group <0.80, investigate

Explainability validation:
├─ Sample 10 predictions monthly
├─ Compute SHAP values, check if top features still clinically plausible
├─ Example: if suddenly "patient_id" becomes top feature, investigate feature leakage

4. BUSINESS METRICS TRACKING

Clinical outcomes (most important):
├─ Alert volume: 50 high-risk patients flagged per day
├─ Alert override rate: 15% (clinicians dismiss alert and don't treat) — acceptable
├─ Outcome: did flagged patients actually develop septic shock?
│  └─ Positive predictive value: 73% (of 50 alerted, 36 develop sepsis)
├─ Septic shock detection rate: 90% (of all septic shocks in hospital, model catches 90%)
└─ Impact: estimate 5-10% reduction in ICU admissions, $500K/year savings

Operational metrics:
├─ API availability: 99.8% (3 outages per month, each <5 min)
├─ Alert latency: p95 <2 min from vital sign to clinician notification
├─ False alert fatigue: track daily alert volume per nurse (target <5/shift)
└─ Clinician trust: monthly survey, "Do you trust model recommendations?" → Target >80% agreement

5. AUTO-RETRAINING TRIGGER

Retraining occurs automatically if:
├─ Data drift detected (KS > 0.15) for ≥3 features → retrain in 1 week
├─ Prediction drift confirmed (concept drift, not measurement) → retrain
├─ Performance degrades (AUROC <0.82 on monthly cohort) → retrain
├─ Time-based: mandatory retrain every 12 months even if metrics stable
└─ Manual trigger: physician model owner can request retrain anytime

Retraining process:
```python
# Automated retraining job (runs weekly)
def auto_retrain():
    # Pull latest labeled data (30-day lag for outcome labels)
    recent_data = query_fhir(
        start_date='last_30_days',
        filter='sepsis_outcome_documented=true'
    )

    # Rerun feature engineering (same business logic as training)
    features = extract_features(recent_data, feature_store)

    # Train new model with same hyperparameters as v1.0
    model_new = xgboost.XGBClassifier(**v1_hyperparams)
    model_new.fit(features.X, features.y)

    # Validate on held-out test set
    test_auc = model_new.score(X_test_holdout, y_test_holdout)

    if test_auc >= 0.85:  # New model at least as good as current
        # Register new version
        new_version = '1.1.0'
        register_model(model_new, version=new_version)

        # Staging: test in shadow mode (parallel)
        deploy_shadow(model_new, version=new_version)

        # Wait 1 week: compare shadow model performance to production
        # Then promote to production via blue-green
    else:
        # Model not better, don't promote
        log_alert(f"Auto-retrain: AUC {test_auc} below threshold, not promoted")
        # Investigate: why did performance degrade?

# Schedule: runs every Sunday 2 AM (off-peak)
schedule.every().sunday.at("02:00").do(auto_retrain)
```

Output: comprehensive monitoring dashboard, automated retraining pipeline active
```

## Output Artifacts

Provide the following deliverables:

1. **Feature Store Schema** (All 25 features for sepsis model)
2. **Temporal Data Split Visualization** (Train/Val/Test timeline, no leakage)
3. **MLflow Experiment Dashboard** (Hyperparameter tuning results, top models)
4. **Model Card** (Performance, bias, limitations, contact)
5. **Test Set Evaluation Report** (AUROC, Precision, Recall, Fairness audit, Clinical validation sign-off)
6. **Blue-Green Deployment Plan** (Timeline, rollback procedure)
7. **Integration Test Checklist** (API validation, FHIR integration, latency tests)
8. **Monitoring Dashboard** (Data drift, prediction drift, performance trends)
9. **Auto-Retraining Job** (Code + schedule)
10. **Compliance Documentation** (FDA SaMD classification, clinical governance sign-off)
