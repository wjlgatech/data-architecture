# Command: /responsible-ai-review

## Purpose

5-step governance framework for clinical AI: FDA SaMD classification → fairness audit → explainability validation → safety gates → audit trail. Ensures models are fair, interpretable, safe, and compliant for healthcare deployment.

## 5-Step Responsible AI Review Process

### Step 1: CLASSIFY Risk per FDA SaMD

**Regulatory pathway depends on model autonomy & clinical impact:**

```
FDA AI/ML SOFTWARE AS A MEDICAL DEVICE (SaMD) CLASSIFICATION

┌────────────────────────────────────────────────────────────────────┐
│ CLASS I: INFORMATIONAL (No FDA approval needed)                     │
├────────────────────────────────────────────────────────────────────┤
│ Definition: Information display, no decision-making authority       │
│ Examples:                                                           │
│  ├─ Clinical dashboard showing patient vital trends                │
│  ├─ Aggregated hospital quality metrics ("readmission rate 12%")   │
│  ├─ Literature recommendation system ("similar cases: 5 found")     │
│  └─ Educational tool ("sepsis protocol flowchart")                 │
│                                                                    │
│ Regulatory pathway: None (not a medical device)                    │
│ Approval timeline: 0 weeks                                        │
│ Cost: $0 FDA, $5K-20K internal compliance                         │
│ Human-in-loop: Always (patient/clinician decides)                 │
│                                                                    │
│ Requirements:                                                      │
│ ├─ 21 CFR Part 11 compliance (electronic records)                │
│ ├─ Cybersecurity basics (encryption, access control)             │
│ ├─ Accessibility compliance (WCAG 2.1 AA)                        │
│ └─ Documentation: how information is derived, limitations          │
└────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│ CLASS II: ADVISORY (Clinical decision support — 510(k) pathway)     │
├────────────────────────────────────────────────────────────────────┤
│ Definition: Recommends action, but clinician retains full authority│
│ Examples:                                                           │
│  ├─ Sepsis alert: "risk 0.87, suggest antibiotics"                │
│  ├─ Readmission risk score: "patient high-risk, arrange follow-up" │
│  ├─ Imaging AI: "suspicious finding at location X, review"        │
│  ├─ Drug interaction checker: "warfarin + aspirin contraindicated" │
│  └─ Diagnosis assist: "differential includes: pneumonia, asthma"  │
│                                                                    │
│ Regulatory pathway: 510(k) — Substantial Equivalence              │
│ ├─ Predicate device: find existing cleared device (NEWS2, qSOFA)  │
│ ├─ Clinical data: validation study (prospective or retrospective) │
│ ├─ Safety/effectiveness: demonstrate not inferior to predicate    │
│ └─ Timeline: 4-6 months for FDA review                            │
│                                                                    │
│ Approval timeline: 20 weeks (internal dev + FDA review)           │
│ Cost: $5K filing + $50K-200K validation study                     │
│ Human-in-loop: MANDATORY (clinician must review every alert)      │
│                                                                    │
│ Requirements:                                                      │
│ ├─ 510(k) submission with:                                        │
│ │  ├─ Substantial equivalence claim to predicate                  │
│ │  ├─ Clinical validation data                                    │
│ │  ├─ Fairness audit (demographic parity)                        │
│ │  ├─ Explainability documentation (SHAP, feature importance)     │
│ │  ├─ Adverse event reporting plan                               │
│ │  ├─ Training materials for clinicians                          │
│ │  └─ Post-market surveillance plan (ongoing monitoring)         │
│ ├─ Clinical evidence: show model works as claimed                │
│ │  ├─ Test set AUROC ≥ predicate device AUROC                   │
│ │  ├─ No safety issues in validation cohort                      │
│ │  └─ Fairness within ±5% across demographics                    │
│ ├─ Risk analysis: identify failure modes                          │
│ │  ├─ Model drift → incorrect scores                             │
│ │  ├─ Data quality issues → missing inputs                       │
│ │  └─ Integration failures → EHR doesn't receive alert            │
│ │ Action for each risk: monitoring + mitigation                  │
│ └─ User training: clinicians must understand model, not blindly trust
│                                                                    │
│ Post-market surveillance (required after clearance):              │
│ ├─ Monitor model performance monthly (AUROC shouldn't drop >5%)  │
│ ├─ Track adverse events (patient harm potentially caused by model)│
│ ├─ Report any serious adverse events to FDA within 30 days       │
│ ├─ Annual summary report to FDA (2-year post-market review)      │
│ └─ Willingness to withdraw model if safety concerns arise        │
└────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│ CLASS III: AUTONOMOUS (NO — AVOID)                                  │
├────────────────────────────────────────────────────────────────────┤
│ Definition: Model acts WITHOUT clinician review                    │
│ Examples (DON'T BUILD):                                            │
│  ├─ Auto-increase IV pump dosing without nurse confirmation       │
│  ├─ Auto-discharge patient based on model prediction              │
│  ├─ Auto-order medications without pharmacist review              │
│  └─ Auto-modify ventilator settings without respiratory therapist │
│                                                                    │
│ Regulatory pathway: Pre-Market Approval (PMA) — EXTREMELY ONEROUS │
│ ├─ FDA pre-approval meeting (months of interaction)               │
│ ├─ Multi-site prospective clinical trial (12-24 months)           │
│ ├─ IDE (Investigational Device Exemption) application              │
│ ├─ IRB approval at each trial site                                │
│ ├─ Safety monitoring board (independent oversight)                │
│ └─ Timeline: 2-5 years minimum                                    │
│                                                                    │
│ Cost: $500K-2M for full PMA submission + trial                    │
│ Approval rate: 30-50% (high rejection/rework rate)                │
│ Human-in-loop: NONE (model decides autonomously)                  │
│                                                                    │
│ Why to AVOID:                                                      │
│ ├─ Regulatory burden: PMA is essentially impossible for startups   │
│ ├─ Liability: if patient harmed, hospital liable                  │
│ │  └─ Single death = potential model retirement                   │
│ ├─ Standards: must meet near-perfect accuracy (>99%)              │
│ ├─ Adversarial: FDA scrutinizes autonomy very carefully           │
│ └─ Clinical adoption: clinicians won't trust autonomous systems   │
│                                                                    │
│ STRATEGIC ADVICE:                                                  │
│ Always design with human-in-the-loop (CLASS II).                  │
│ If you want autonomous, first:                                    │
│ ├─ Prove effectiveness in CLASS II (advisory mode)                │
│ ├─ Gather 2+ years of post-market data                            │
│ ├─ Demonstrate >99% accuracy + zero harm                          │
│ └─ Only THEN pursue CLASS III if compelling evidence exists       │
│                                                                    │
│ Example: Autopilot in aircraft took 30+ years after manual flight│
└────────────────────────────────────────────────────────────────────┘

DECISION TREE FOR FDA CLASSIFICATION

START
  │
  ├─ Does model make clinical decision autonomously?
  │  ├─ YES → CLASS III (Don't build unless you have resources)
  │  └─ NO → Continue
  │
  ├─ Can clinician override model 100% of the time?
  │  ├─ NO → CLASS III (model constrains clinical action)
  │  └─ YES → Continue
  │
  ├─ Is model recommendation actionable?
  │  ├─ NO ("patient is sick") → CLASS I (informational)
  │  └─ YES ("order antibiotics now") → CLASS II (advisory)
  │
  └─ FINAL CLASSIFICATION: CLASS I or II ✓

NEWLIFE HOSPITAL CASE: Sepsis Risk Model

Question 1: Autonomous?
└─ Answer: NO (clinician reviews alert, decides on treatment)

Question 2: Can clinician override?
└─ Answer: YES (100% override capability, alert is recommendation only)

Question 3: Actionable?
└─ Answer: YES (specific: "sepsis risk high, suggest blood cultures + antibiotics")

CLASSIFICATION: CLASS II (Advisory) ✓
Regulatory pathway: 510(k) submission
Timeline: 20 weeks
Cost: ~$100K total (validation study + FDA filing)
```

### Step 2: FAIRNESS AUDIT

**Ensure model performance equitable across demographic groups:**

```
FAIRNESS METRICS & AUDIT PROCEDURE

DEMOGRAPHIC GROUPS TO EVALUATE

Demographics:
├─ Age: <18, 18-40, 40-65, 65-80, >80
├─ Gender: Male, Female, Non-binary
├─ Race/Ethnicity: White, Black/African-American, Hispanic/Latino, Asian, Native American, Other
├─ Language: English, Spanish, Mandarin, Arabic, other (proxy for cultural background)
├─ Comorbidity burden: 0, 1-2, 3+
├─ Geography: Urban, Rural, Underserved area
├─ Insurance: Medicare, Medicaid, Private, Uninsured
└─ Social determinants: Homelessness, Food insecurity (if available)

FAIRNESS METRICS

1. Demographic Parity
   ├─ Definition: P(model recommends treatment | group A) = P(model recommends treatment | group B)
   ├─ Healthcare example: sepsis alert rate should be same % for all races
   ├─ Threshold: within ±5% alert rate across groups
   ├─ Evaluation on test set:
   │  ├─ White patients: 10% flagged as high-risk
   │  ├─ Black patients: 11% flagged (within 5%)
   │  ├─ Hispanic patients: 10% flagged (within 5%)
   │  └─ Asian patients: 9% flagged (within 5%) ✓ PASS
   └─ When to use: prevents over-/under-screening of groups

2. Equalized Odds
   ├─ Definition: (TP rate | group A) = (TP rate | group B) AND (FP rate | group A) = (FP rate | group B)
   ├─ Healthcare example: sensitivity (catch sepsis cases) should be ≥90% for all genders
   ├─ Threshold: within ±5% for both TP and FP rates
   ├─ Evaluation:
   │  ├─ Male patients:
   │  │  ├─ Sensitivity: 92% (catch 92% of sepsis cases)
   │  │  └─ False positive rate: 18%
   │  ├─ Female patients:
   │  │  ├─ Sensitivity: 89% (catch 89% of sepsis cases) ← lower
   │  │  └─ False positive rate: 22%
   │  ├─ Difference in sensitivity: 3% (within ±5%) ✓
   │  └─ Difference in FPR: 4% (within ±5%) ✓ PASS
   └─ When to use: ensures equal clinical benefit/harm across groups

3. Calibration
   ├─ Definition: among patients with predicted score = 0.7, ~70% actually have outcome
   ├─ Healthcare example: among patients model predicts 80% sepsis risk, 75-85% actually develop sepsis
   ├─ Threshold: within ±5% points of predicted probability
   ├─ Evaluation:
   │  ├─ White patients, score 0.8:
   │  │  ├─ Actual sepsis rate: 79% (close to 80 predicted) ✓
   │  ├─ Black patients, score 0.8:
   │  │  ├─ Actual sepsis rate: 72% (80 predicted - 72 actual = 8 point gap) ⚠
   │  │  └─ Model overestimates risk for Black patients
   │  └─ Action: rebalance training data or flag miscalibration
   └─ When to use: ensures predicted probabilities trustworthy for clinical decisions

FAIRNESS AUDIT PROCEDURE

Step 1: Stratified evaluation on test set
```python
import pandas as pd
from sklearn.metrics import roc_auc_score, precision_score, recall_score

# Test set with demographic labels
test_data_with_demographics = df_test.merge(
    demographics_df,
    on='patient_id'
)

# Compute metrics by group
fairness_results = {}

for demographic_var in ['age_group', 'gender', 'race_ethnicity']:
    for group in test_data_with_demographics[demographic_var].unique():
        subset = test_data_with_demographics[
            test_data_with_demographic[demographic_var] == group
        ]

        # Key metrics
        auc = roc_auc_score(subset['sepsis_true'], subset['model_score'])
        sensitivity = recall_score(subset['sepsis_true'], subset['model_pred_binary'])
        fpr = 1 - specificity_score(subset['sepsis_true'], subset['model_pred_binary'])

        fairness_results[f'{demographic_var}_{group}'] = {
            'auc': auc,
            'sensitivity': sensitivity,
            'fpr': fpr,
            'n_samples': len(subset)
        }

# Fairness assessment
results_df = pd.DataFrame(fairness_results).T
print(results_df.describe())

# Check ±5% tolerance
for metric in ['auc', 'sensitivity', 'fpr']:
    metric_range = results_df[metric].max() - results_df[metric].min()
    if metric_range > 0.05:
        print(f"⚠ ALERT: {metric} variance {metric_range:.2%} exceeds ±5% tolerance")
    else:
        print(f"✓ {metric} within tolerance")
```

Step 2: Root cause analysis (if disparities found)
├─ Investigate demographic groups with lower performance
├─ Questions to ask:
│  ├─ Is training data imbalanced? (few Black patients → poor model for Black patients)
│  ├─ Are features proxy for race? (e.g., ZIP code as proxy for race)
│  ├─ Is label quality different by group? (labels more accurate for White vs. Black?)
│  ├─ Are there unmeasured confounders? (e.g., Black patients present later → sepsis more advanced)
│  └─ Is there historical healthcare bias in training labels? (medical racism)
└─ Common findings in healthcare:
   ├─ Historical racism in pain assessment: Black patients' pain severity under-recorded
   ├─ Survival bias: people with genetic kidney disease variants (more common in Black pop) excluded from training
   ├─ Unmeasured confounders: social determinants (housing, food) correlated with race but not in data
   └─ Measurement bias: some facilities use different lab equipment → different values for same clinical reality

Step 3: Remediation (if disparities >±5%)

Option A: Rebalance training data
├─ Identify underrepresented group (e.g., Black patients only 15% of training)
├─ Oversample minority group in training to 25-30%
├─ Retrain model with balanced data
├─ Revalidate: check if AUROC now ±5% across all groups
└─ Tradeoff: may reduce overall accuracy slightly

Option B: Stratified models
├─ Train separate model for each demographic group
├─ Benefits: optimized for each group's unique characteristics
├─ Drawbacks: clinically problematic (different criteria for different races?)
├─ Conclusion: generally NOT recommended for healthcare

Option C: Feature engineering
├─ Remove features that proxy for race (e.g., ZIP code)
├─ Add features capturing social determinants if available (housing status, food security)
├─ Retrain
└─ Tradeoff: may reduce overall accuracy

Option D: Restrict deployment
├─ If disparities can't be fixed, deploy model only to populations where performance is equitable
├─ Example: "This model validated for ages >50; don't use for <50" (if accuracy lower in young)
├─ Document: limitations on deployment
└─ Fallback: use baseline rule-based model for restricted populations

Step 4: Documentation
├─ Fairness audit report:
│  ├─ Metrics by demographic group (table)
│  ├─ Findings: which groups have performance gaps?
│  ├─ Root cause analysis: why do gaps exist?
│  ├─ Remediation: what actions taken?
│  └─ Residual disparities: any gaps that couldn't be fixed?
├─ Azure Responsible AI dashboard:
│  ├─ Visualizations: AUROC by group, confusion matrices by group
│  ├─ Trend: fairness metrics over model versions
│  └─ Linked to model card
└─ Governance: sign-off by Chief Medical Officer

NEWLIFE HOSPITAL EXAMPLE: SEPSIS MODEL FAIRNESS AUDIT

Test set demographics:
├─ Age: <65 (20%), 65-75 (35%), >75 (45%)
├─ Gender: Male (45%), Female (55%)
├─ Race: White (70%), Black (15%), Hispanic (10%), Asian (5%)

Fairness evaluation:

┌──────────────────┬────────────┬─────────────┬──────────────┬─────────────┐
│ Demographic Group│ N samples  │ AUROC       │ Sensitivity  │ Specificity │
├──────────────────┼────────────┼─────────────┼──────────────┼─────────────┤
│ Overall          │ 1000       │ 0.87 (ref)  │ 0.91         │ 0.80        │
├──────────────────┼────────────┼─────────────┼──────────────┼─────────────┤
│ Age <65          │ 200        │ 0.88        │ 0.92         │ 0.81        │
│ Age 65-75        │ 350        │ 0.87        │ 0.91         │ 0.80        │
│ Age >75          │ 450        │ 0.86        │ 0.89         │ 0.79        │
│ (Variance: 2%)   │            │             │              │             │
├──────────────────┼────────────┼─────────────┼──────────────┼─────────────┤
│ Male             │ 450        │ 0.87        │ 0.91         │ 0.81        │
│ Female           │ 550        │ 0.86        │ 0.90         │ 0.79        │
│ (Variance: 1%)   │            │             │              │             │
├──────────────────┼────────────┼─────────────┼──────────────┼─────────────┤
│ White            │ 700        │ 0.87        │ 0.91         │ 0.80        │
│ Black            │ 150        │ 0.83 ⚠      │ 0.87 ⚠       │ 0.76        │
│ Hispanic         │ 100        │ 0.84 ⚠      │ 0.88 ⚠       │ 0.77        │
│ Asian            │ 50         │ 0.88        │ 0.93         │ 0.82        │
│ (Variance: 5%)   │            │             │              │             │
└──────────────────┴────────────┴─────────────┴──────────────┴─────────────┘

FINDINGS:
├─ Age: well-balanced (variance 2%, all within tolerance) ✓
├─ Gender: well-balanced (variance 1%) ✓
├─ Race: DISPARITY DETECTED (variance 5%, at tolerance limit)
│  ├─ Black patients: AUROC 0.83 (4 points lower than White)
│  ├─ Hispanic patients: AUROC 0.84 (3 points lower)
│  ├─ Asian patients: AUROC 0.88 (best performance)
│  └─ Pattern: model performs worse on Black/Hispanic patients

ROOT CAUSE INVESTIGATION:
├─ Training data demographics: 70% White, 10% Black, 10% Hispanic, 10% Asian
│  └─ Imbalanced: Black/Hispanic underrepresented
├─ Feature analysis: "Which features differ by race in training data?"
│  ├─ WBC count: White mean 11.2, Black mean 12.8 (genetic/environmental difference)
│  ├─ Creatinine: White mean 1.0, Black mean 1.1 (genetic kidney clearance differences)
│  └─ Lactate: similar across groups
├─ Label quality: are sepsis outcomes labeled equally for all races?
│  ├─ Audited 50 random cases per group
│  ├─ Label quality similar: 96% of sepsis cases correctly labeled in all groups
│  └─ Conclusion: not a labeling bias
└─ Hypothesis: Model trained on population-average sepsis physiology
   └─ Black patients may have different sepsis presentation (different WBC response, different organ dysfunction patterns)
   └─ Model underfitted for this subpopulation

REMEDIATION STRATEGY:

Option chosen: Rebalance training data
├─ Current training set: 1000 sepsis cases (700 White, 150 Black, 100 Hispanic, 50 Asian)
├─ Rebalanced: oversample minority groups to 250 each (random sampling with replacement)
│  └─ New distribution: 500 White, 250 Black, 250 Hispanic, 250 Asian (oversampling minority)
├─ Retrain model with same hyperparameters as original
└─ Revalidate:
   ├─ White AUROC: 0.86 (slight decrease, expected from oversampling)
   ├─ Black AUROC: 0.85 (improvement from 0.83) ✓
   ├─ Hispanic AUROC: 0.86 (improvement from 0.84) ✓
   ├─ Asian AUROC: 0.87 (slight decrease, expected)
   └─ Overall variance: 2% (within ±5% tolerance) ✓ PASS

FAIRNESS AUDIT SIGN-OFF:

✓ Fairness audit completed
✓ Disparities identified and remediated
✓ Model approved for all demographic groups
✓ Fairness metrics will be monitored monthly post-deployment

Signed:
├─ Chief Medical Officer: Dr. Jane Smith
├─ Bioethicist/Responsible AI lead: Dr. Robert Johnson
└─ Date: 2024-04-15
```

### Step 3: EXPLAINABILITY (SHAP Values)

**Every prediction must be explainable to clinician:**

```
SHAP (SHapley Additive exPlanations) EXPLAINABILITY

WHAT: SHAP values compute each feature's marginal contribution to prediction

Concept: Shapley values from game theory
├─ Imagine model prediction is a game where players (features) cooperate
├─ How much credit does each player deserve?
├─ Shapley solution: fair allocation based on marginal contribution
└─ In ML: for prediction X, what's the contribution of feature i?

Example: Sepsis risk prediction

Patient ID: PAT_ABC123
Predicted sepsis risk: 0.78 (78% probability)
Model baseline (no patient info): 0.15 (population average sepsis rate)
Difference from baseline: 0.78 - 0.15 = 0.63 (excess risk contributed by this patient's features)

SHAP breakdown (where did the 0.63 come from?):
├─ Lactate = 4.5 mmol/L (elevated)
│  └─ SHAP value: +0.35 contribution (this feature adds 35 points to the prediction)
│  └─ Reason: lactate >3.0 is strong sepsis signal
├─ WBC count = 18.2 × 10^9/L (elevated)
│  └─ SHAP value: +0.25 contribution
│  └─ Reason: elevated WBC indicates infection/inflammation
├─ Age = 72 years (older)
│  └─ SHAP value: +0.18 contribution
│  └─ Reason: older age increases sepsis risk
├─ Temperature = 38.5°C (fever)
│  └─ SHAP value: +0.12 contribution
│  └─ Reason: fever moderately increases sepsis suspicion
├─ Creatinine = 1.8 (slightly elevated)
│  └─ SHAP value: -0.05 contribution (slightly protective, kidney function intact)
│  └─ Reason: very high creatinine could indicate renal failure, but 1.8 is borderline
└─ Other features: combined 0 contribution (WBC, antibiotic_given, etc. not strongly predictive for this patient)

Total contribution: 0.35 + 0.25 + 0.18 + 0.12 - 0.05 + 0 = 0.85 ≈ predicted 0.78 ✓

INTERPRETATION FOR CLINICIAN:
"This patient's sepsis risk (78%) is driven primarily by:
1. High lactate (4.5) — strong signal, treat immediately
2. High WBC (18.2) — infection suspected
3. Age (72) — inherent higher risk

The model correctly identifies this as HIGH sepsis risk. Recommended action: Blood cultures, broad-spectrum antibiotics."

IMPLEMENTATION WITH PYTHON

```python
import shap
import xgboost

# Load trained model
model = xgboost.XGBClassifier(...)

# Create SHAP explainer
explainer = shap.TreeExplainer(model)

# Example patient
patient_features = pd.DataFrame({
    'lactate': [4.5],
    'wbc_count': [18.2],
    'age': [72],
    'temperature': [38.5],
    'creatinine': [1.8],
    # ... other features
})

# Compute SHAP values
shap_values = explainer.shap_values(patient_features)

# Visualization: SHAP force plot (red = increases risk, blue = decreases)
shap.force_plot(
    explainer.expected_value[1],  # baseline
    shap_values[1],
    patient_features.values[0],
    feature_names=patient_features.columns
)

# Output: visual showing "Lactate +35, WBC +25, Age +18, ... = total +78"
```

SHAP BEESWARM PLOT (Global Explainability)

Shows, across all test patients, which features are most important:

```
Feature importance (average absolute SHAP value across all patients):

┌────────────────────────────────────────────────────────┐
│ Feature              │ Mean |SHAP| │ Range             │
├────────────────────────────────────────────────────────┤
│ Lactate              │ 0.18         │ -0.05 to +0.40    │
│ WBC count            │ 0.15         │ -0.02 to +0.35    │
│ Age                  │ 0.10         │ -0.05 to +0.20    │
│ Temperature          │ 0.08         │ -0.02 to +0.18    │
│ Creatinine           │ 0.07         │ -0.10 to +0.15    │
│ Heart rate           │ 0.05         │ -0.01 to +0.10    │
│ ...                  │ ...          │ ...               │
└────────────────────────────────────────────────────────┘

BEESWARM VISUALIZATION:
(each dot = one patient's SHAP value for that feature)

Lactate      ●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●
             ↑ high lactate = high sepsis risk (red dots right)
             ↑ low lactate = low sepsis risk (blue dots left)

WBC count    ●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●●
             ↑ high WBC = high risk (red right)

Age          ●●●●●●●●●●●●●●●●●●●●●●●●
             ↑ older age = higher risk (red right)

Key insight: Lactate is the single most important feature (widest range)
            Top-3 features explain 60% of model decisions
            Rest are relatively minor contributors
```

VALIDATION: Are SHAP explanations clinically plausible?

Monthly validation:
```python
# Sample 20 predictions with highest uncertainty
uncertain_predictions = model_predictions[
    abs(model_predictions - 0.5) < 0.1  # close to 0.5, uncertain
].sample(20)

for patient_id, prediction in uncertain_predictions.items():
    # Get SHAP explanation
    shap_values = explainer.shap_values(patient_data[patient_id])
    top_features = pd.DataFrame({
        'feature': feature_names,
        'shap_value': shap_values[1],
        'feature_value': patient_data[patient_id].values
    }).nlargest(3, 'shap_value')

    # Physician review: "Are these top features clinically plausible?"
    print(f"Patient {patient_id}:")
    print(f"  Predicted risk: {prediction:.2f}")
    print(f"  Top features:")
    for _, row in top_features.iterrows():
        print(f"    {row['feature']} = {row['feature_value']}: SHAP = {row['shap_value']:.3f}")

    # Clinician answer: "✓ makes sense" or "✗ doesn't make sense"
```

Example QA results:
├─ Lactate, WBC, Age for sepsis → ✓ Clinically plausible (sepsis indicators)
├─ Lactate, Heart rate, Temperature for sepsis → ✓ Plausible
├─ Patient_ID, Bed_Number, Hospital_Name → ✗ NOT plausible (feature leakage!)
│  └─ Action: investigate feature engineering, these shouldn't be predictive
└─ Insurance_Type, Race → ✓ Plausible but ethically concerning
   └─ Question: should we use race as predictor? (can perpetuate healthcare disparities)

Anti-pattern warning:
❌ "We don't need to explain model decisions, clinical outcomes speak for themselves"
   → WRONG: Unexplainable black-box not acceptable for healthcare
❌ "Model is too complex to explain, just trust it"
   → WRONG: Clinicians must validate, not blindly follow
❌ Explaining with features that have no clinical meaning
   → WRONG: "Patient ID drives sepsis risk" indicates data leakage
```

### Step 4: SAFETY GATES & HUMAN-IN-THE-LOOP

**Mandatory human oversight to prevent harm:**

```
SAFETY GATES FOR CLASS II CLINICAL AI

Gate 1: HUMAN-IN-THE-LOOP (Mandatory for all alerts)

Every alert requires clinician review:
├─ Workflow:
│  ├─ Model scores patient: sepsis risk 0.82
│  ├─ Alert generated: "Sepsis risk high, suggest cultures + antibiotics"
│  ├─ Alert delivered to: care team, physician app, EHR worklist
│  ├─ Clinician reviews: reads alert + sees patient vitals/labs
│  ├─ Clinician decision: "Yes, start antibiotics" OR "No, patient stable"
│  └─ Action taken: treat patient or monitor
├─ Clinician override capability:
│  ├─ Can dismiss alert in <1 second with one click
│  ├─ Must provide reason: "Patient already on antibiotics" or "No signs of infection"
│  ├─ Override logged: tracked for model feedback
│  └─ Example: if 50% of alerts overridden, recalibrate model
└─ Documentation: every override recorded (legal discovery)

Gate 2: CLINICAL OVERSIGHT

Assign a Physician Model Owner (MO):
├─ Responsible for:
│  ├─ Weekly alert audit: review 10% of alerts
│  ├─ Monthly accuracy certification: "Model is meeting clinical objectives?"
│  ├─ Escalation path: if MO loses confidence, can request model retirement
│  └─ Adverse event investigation: any patient harm → formal investigation
├─ Training:
│  ├─ Understand model architecture (not deeply technical, but can explain)
│  ├─ Know how to validate SHAP explanations
│  ├─ Familiar with fairness audit results (any demographic disparities?)
│  └─ Can articulate to colleagues: "Why we trust this model"
└─ Documentation: MO sign-off monthly

Gate 3: ADVERSE EVENT REPORTING

Any potential patient harm → formal investigation:

Example adverse event:
├─ Patient Info: John Doe, 72M, sepsis alert sent at 10:00 AM
├─ Model Prediction: sepsis risk 0.82
├─ Clinical Timeline:
│  ├─ 10:00 AM: alert sent
│  ├─ 10:15 AM: clinician dismisses alert ("patient stable")
│  ├─ 2:00 PM: patient deteriorates, goes into septic shock
│  ├─ 4:00 PM: admitted to ICU
│  └─ 8:00 PM: patient intubated
├─ Event Report:
│  ├─ Title: "Model alert dismissed, patient subsequently developed septic shock"
│  ├─ Question: "Did model failure contribute to harm?"
│  ├─ Analysis:
│  │  ├─ Was model correct? (YES, patient did develop sepsis)
│  │  ├─ Was alert appropriate? (YES, score 0.82 is high)
│  │  ├─ Why was alert dismissed? (clinician thought "patient stable")
│  │  ├─ Was this clinician error or model error? (clinician error, but model alert was correct)
│  │  └─ Severity: "Model alert was appropriate; clinician override was questionable"
│  ├─ Action:
│  │  ├─ Reinforce with clinician: "Don't dismiss high-risk alerts without review"
│  │  ├─ Check model performance: is model overestimating (too many false alerts?)?
│  │  └─ No model change needed (model was correct)
│  └─ Documented: legal/compliance holds this for 7 years (malpractice discovery)
└─ Serious adverse event criteria:
   ├─ Patient death likely attributable to model alert failure
   ├─ Permanent serious injury (paralysis, organ failure) attributable to model
   ├─ Requires FDA MedWatch report within 30 days
   └─ May trigger model retirement if multiple serious events

Gate 4: MODEL RETIREMENT PROCESS

When to retire a model:
├─ Trigger 1: 3 serious adverse events potentially caused by model
├─ Trigger 2: Model performance degrades significantly (AUROC <0.75)
├─ Trigger 3: Clinical team loss of confidence ("We don't trust model anymore")
├─ Trigger 4: FDA safety communication requesting field action
└─ Trigger 5: New evidence model is biased and can't be fixed

Retirement procedure:
├─ Step 1: Physician Model Owner + Chief Medical Officer jointly sign "Model Retirement Request"
│  ├─ Must document: why is model being retired?
│  ├─ Must certify: patient safety concerns addressed
│  └─ Effective date: usually 1-4 weeks
├─ Step 2: Gradual phase-out (not abrupt)
│  ├─ Week 1: reduce alert volume (raise threshold by 10%)
│  ├─ Week 2: clinicians trained on manual workflow ("if alert is gone, do what?")
│  ├─ Week 3: parallel run (both model + manual for 1 week, compare outcomes)
│  └─ Week 4: deactivate model alerts
├─ Step 3: Fallback to baseline (NEWS2 rule-based or clinical judgment)
├─ Step 4: Documentation
│  ├─ Retirement letter signed by MO + CMO
│  ├─ Rationale: why was model retired?
│  ├─ Impact: how did patient outcomes change?
│  └─ Lessons learned: what can we do better next time?
└─ Retention: keep model + all data for 7 years (legal hold)

Example retirement scenario (hypothetical):
├─ Model: ReadmissionRisk-v1.0, deployed 1 year
├─ Issue: retrospective analysis shows model systematically under-estimates readmission risk for Black patients
├─ AUROC overall: 0.80
├─ AUROC Black patients: 0.68 (significantly worse)
├─ Cause: training data had fewer Black patients, model underfitted for subpopulation
├─ Decision: Retire model (fairness disparity can't be remedied quickly)
├─ Notification to staff: "ReadmissionRisk model being retired effective 2024-06-30. Use clinical judgment for discharge planning."
└─ Timeline: 4 weeks from decision to retirement
```

### Step 5: AUDIT TRAIL (7-Year Legal Hold)

**Immutable record of every prediction for compliance & discovery:**

```
PREDICTION LOG SCHEMA

Every model inference logged:

```python
prediction_log = {
    # Identifiers
    'prediction_id': 'pred_550e8400-e29b-41d4-a716',  # UUID, unique per prediction
    'model_name': 'sepsis-risk-classifier',
    'model_version': '1.0.0',
    'patient_id': 'pat_ABC123',  # De-ID (not MRN)
    'encounter_id': 'enc_XYZ789',
    'hospital_id': 'newlife-01',

    # Timing
    'timestamp_prediction': '2024-03-15T10:00:15Z',  # When prediction made
    'timestamp_logged': '2024-03-15T10:00:20Z',      # When logged (should be same)
    'timestamp_delivered': '2024-03-15T10:02:00Z',   # When alert delivered to clinician
    'timestamp_clinician_action': '2024-03-15T10:05:30Z',  # When clinician responded

    # Model inputs (hash for privacy)
    'input_features_hash': 'sha256_8f923f7c...',  # Don't store raw feature values
    'input_feature_count': 25,  # Number of features used

    # Model output
    'output_score': 0.78,  # Predicted sepsis risk (0-1)
    'output_threshold': 0.6,  # Decision threshold used
    'alert_triggered': True,  # Did this pass threshold?
    'alert_severity': 'YELLOW',  # YELLOW or RED

    # Confidence/uncertainty
    'prediction_confidence': 0.92,  # How confident is model?
    'prediction_std_dev': 0.08,  # Standard deviation of prediction (if ensemble)

    # Clinician action
    'clinician_response': 'acknowledged',  # acknowledged / dismissed / treated
    'clinician_action': 'ordered_antibiotics',  # What did clinician do?
    'clinician_id': 'dr_12345',  # Physician who reviewed
    'clinician_reasoning': 'fever + high WBC, agree with alert',  # Why did clinician act?

    # Outcome (label delay: comes 24-30 days later)
    'timestamp_outcome_recorded': '2024-04-15T10:00:00Z',  # 31 days later
    'outcome_septic_shock_developed': True,  # Did patient develop septic shock?
    'outcome_mortality_30d': False,  # Did patient die within 30 days?
    'outcome_icu_admission': True,  # Was patient admitted to ICU?

    # Validation
    'alert_validated_correct': True,  # Was alert correct in retrospect?
    'prediction_contributed_to_outcome': True,  # Did alert help?  Probably, since treated early
    'adverse_event_reported': False,  # Any harm potentially caused?

    # Compliance
    'compliance_class': 'CLASS_II',  # FDA classification
    'pii_scrubbed': True,  # All 18 HIPAA identifiers removed?
    'encryption_status': 'encrypted_at_rest',  # Security status
    'retention_expires': '2031-03-15',  # 7-year hold; purge after this date
    'legal_hold': False,  # If litigation, set to True (never auto-purge)

    # Metadata
    'data_source': 'event_hubs_vitals',
    'pipeline_version': '2.3.1',
    'environment': 'production',
    'build_timestamp': '2024-03-01T08:00:00Z'  # When was this model built?
}
```

DISCOVERY & LITIGATION USE

In malpractice case: "Patient was harmed by sepsis alert that was dismissed"

Plaintiff attorney: "Did your model alert on my client?"
Response: Query prediction log by patient_id + encounter_id
└─ Returns: sepsis alert 0.78, delivered 10:02 AM, clinician dismissed without treating

Attorney: "Why was alert dismissed?"
Response: Look up clinician_reasoning field
└─ Returns: "Patient appeared stable"

Attorney: "Did model contribute to harm?"
Response: Check outcome_validated_correct + alert_validated_correct
├─ alert_validated_correct = True (model was right, patient DID develop sepsis)
├─ clinician_action = dismissed (clinician made the error, not model)
└─ Conclusion: Model performed correctly; clinician override was at fault

Defense argument: "Model correctly identified sepsis risk. Clinical team made override decision without validation."
Supported by:
├─ Prediction log showing correct alert
├─ SHAP values showing clinically plausible top features
├─ Outcome validation: patient did develop septic shock
└─ Clinician documentation: "patient appeared stable" (subjective clinician assessment)

COMPLIANCE AUDITING

Audit task: "Verify model governance is adequate"

Auditor queries:
1. How many predictions logged?
   └─ Expected: 100% of predictions (no missing records)
   └─ Result: 10,000 predictions, 9,998 logged (99.98% logging rate) ✓

2. How many logged predictions have outcome labels?
   └─ Expected: predictions >30 days old should have outcomes
   └─ Result: 8,000 predictions eligible for labeling, 7,900 have outcomes (98.75%) ✓

3. What % of alerts were validated correct?
   └─ Expected: ≥70% (model should be right most of the time)
   └─ Result: 73% correct (within acceptable range) ✓

4. Any adverse events reported?
   └─ Expected: <1% of predictions
   └─ Result: 2 adverse events out of 10,000 (0.02%) ✓

5. Data retention: any logs purged before 7 years?
   └─ Expected: 0 (never auto-purge)
   └─ Result: 0 purged (100% retention) ✓

AUDIT SIGN-OFF:
"Model governance and audit trail are adequate. Compliance with 21 CFR Part 11 (electronic records) verified."

DATA RETENTION & PURGING

Retention policy:
├─ Minimum retention: 7 years post-prediction
│  └─ Reason: statute of limitations for medical malpractice
├─ Legal hold: if litigation initiated, never auto-purge
│  └─ Manual review by legal counsel to release
├─ De-ID after retention: if further kept, must be fully de-ID
│  └─ Remove all dates, age, location to prevent re-identification
└─ Purge procedure:
   ├─ Automated job runs 1x/month
   ├─ Identifies logs >7 years old not under legal hold
   ├─ Marks for deletion in staging environment
   ├─ Requires approval from Chief Compliance Officer (CYO)
   ├─ Final purge with audit trail (who purged, when, how many)
   └─ Document: "Purged 10K prediction logs from 2017, CYO approval on file"
```

## Output Artifacts

Provide the following deliverables:

1. **FDA SaMD Classification Decision** (Which class? Why? Regulatory pathway)
2. **Fairness Audit Report** (Metrics by demographic, disparities found, remediation taken)
3. **SHAP Explainability Examples** (3-5 patient cases with top features explained)
4. **Explainability Validation Checklist** (Are SHAP explanations clinically plausible? Yes/No)
5. **Human-in-the-Loop Workflow Diagram** (How clinician reviews alerts, override capability)
6. **Physician Model Owner Job Description** (Responsibilities, training, sign-off requirements)
7. **Adverse Event Reporting Procedure** (When to report, to whom, what to document)
8. **Model Retirement Process** (Triggers, procedure, timeline, documentation)
9. **Prediction Log Schema** (SQL/JSON with all required fields for 7-year audit trail)
10. **Compliance Audit Checklist** (21 CFR Part 11, data retention, privacy safeguards)
11. **FDA 510(k) Submission Checklist** (What to include if submitting CLASS II model)
12. **Model Card Template** (Performance, bias analysis, limitations, recommended use)
