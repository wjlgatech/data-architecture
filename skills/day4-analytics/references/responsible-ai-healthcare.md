# Reference: Responsible AI in Healthcare

## FDA AI/ML Action Plan 2021

The FDA released guidance for AI/ML in medical devices:

```
KEY PRINCIPLES:

1. GOOD MACHINE LEARNING PRACTICE (GMLP)
   ├─ Data quality: sufficient, representative, well-documented
   ├─ Algorithm validation: transparent, explainable, clinically relevant
   ├─ Performance monitoring: drift detection, retraining triggers
   ├─ Risk management: failure mode analysis, mitigation
   └─ Documentation: model card, training data provenance, limitations

2. REAL-WORLD PERFORMANCE
   ├─ Pre-market: validate in realistic conditions (not sterile lab)
   ├─ Post-market: monitor performance in actual clinical use
   ├─ Update mechanism: plan for model improvements
   └─ Safety considerations: what if model fails?

3. REGULATORY PATHWAYS
   ├─ Class I (informational): no FDA approval
   ├─ Class II (advisory): 510(k) submission required
   ├─ Class III (autonomous): Pre-Market Approval (PMA, avoid)
   └─ De Novo: new category (high bar, rarely granted)

IMPLICATIONS FOR NEWLIFE HOSPITAL:
├─ Sepsis model = Class II (advisory, needs validation)
├─ Must submit 510(k) with:
│  ├─ Clinical validation data
│  ├─ Fairness audit
│  ├─ Adverse event reporting plan
│  └─ Post-market surveillance plan
├─ Timeline: 4-6 months for FDA review
└─ Cost: ~$50-100K (validation study + filing)
```

## GDPR Article 22 (Automated Decision-Making)

```
GDPR ARTICLE 22: Right Not to Be Subject to Automated Decisions

Article 22 states:
├─ Data subject has right NOT to be subject to decision based solely
│  on automated processing (including profiling)
├─ If decision has legal or similarly significant effect
├─ UNLESS: data subject consents OR contract performance requires
└─ Exception: public authority can require (e.g., tax authority)

HEALTHCARE IMPLICATIONS:

❌ PROHIBITED:
├─ Model alone decides: "patient denied surgery based on AI score"
├─ Model sole basis: "treatment plan determined by algorithm"
└─ No override: "clinicians must follow model recommendation"

✓ ALLOWED:
├─ Model as support: "AI-recommended antibiotics, clinician reviews & approves"
├─ Human-in-loop: "physician must confirm model decision"
├─ Explainability: "model explains why (SHAP values provided)"
└─ Appeal: "clinician can override, documented"

COMPLIANCE CHECKLIST:

1. Consent
   ├─ Patient informed: "AI model may assist clinical decisions"
   ├─ Right to refuse: "patient can opt out of AI-assisted care"
   └─ Documented: "consent form signed, retained 7 years"

2. Transparency
   ├─ Explain to patient: "model helps but clinician decides"
   ├─ Explain to clinician: "why did model recommend this?"
   ├─ Model card available: "performance data, limitations, biases"
   └─ Recourse: "how to challenge/appeal decision"

3. Human Override
   ├─ Clinician can always override: no forced compliance
   ├─ Override logged: "why did you override?"
   ├─ Frequent override tracked: if >50%, model may be miscalibrated
   └─ Never punish override: "physician judgment valid"

4. Data Subject Rights
   ├─ Right to explanation: "why was I recommended this treatment?"
   ├─ Right to object: "I don't want AI involved in my care"
   ├─ Right to access: "show me the data used to make decision"
   └─ Right to rectification: "my data is wrong, fix it"

GDPR COMPLIANCE: REQUIRED (if any patients from EU)
└─ NewLife Hospital (90 countries): full GDPR compliance mandatory
```

## EU AI Act Healthcare Implications

```
EU AI ACT (effective 2026):

Classifies AI systems by risk:

HIGH-RISK (Healthcare AI):
├─ AI that could cause serious harm to fundamental rights
├─ Requires:
│  ├─ Impact assessment
│  ├─ Quality assurance systems
│  ├─ Human oversight
│  ├─ Transparency
│  ├─ Documentation
│  └─ Conformity assessment
├─ Healthcare examples:
│  ├─ Diagnosis assistance (Model-assisted cancer detection)
│  ├─ Treatment decisions (Model recommends medication)
│  ├─ Risk assessment (Readmission risk prediction)
│  └─ Patient monitoring (Deterioration alerts)

PROHIBITED (Outright Ban):
├─ Biometric categorization by protected characteristics (race, ethnicity)
├─ Manipulation of behavior causing harm
├─ Social credit scoring

REQUIREMENTS FOR NEWLIFE HOSPITAL:
├─ High-risk register: document all high-risk AI systems
├─ Audit trail: immutable log of all decisions
├─ Human oversight: clinicians can override
├─ Transparency: explainable model, SHAP values
├─ Testing: fairness audit, performance monitoring
└─ Conformity: EU conformity assessment required before deployment

TIMELINE: Must comply by 2026
└─ Recommend: start compliance early, audit existing systems now
```

## Fairness Metrics Deep Dive

```
1. DEMOGRAPHIC PARITY

Definition: P(favorable outcome | Group A) = P(favorable outcome | Group B)
Healthcare: "Alert rate should be same for all races"

Example:
├─ White patients: 10% flagged as high-risk
├─ Black patients: 15% flagged
├─ Disparity: 5 percentage points
├─ Acceptable if ≤5 points (within tolerance)
└─ Action if >5 points: investigate, rebalance training data

Limitation:
├─ Ignores accuracy (both groups may have wrong predictions)
├─ Example: model predicts all patients low-risk (0% alerts)
│  └─ Demographic parity satisfied (same rate for all) but useless model
└─ Should use WITH other metrics

2. EQUALIZED ODDS

Definition: TP rate and FP rate equal across groups
Healthcare: "Sensitivity ≥90% for all races"

Formula:
├─ TPR (sensitivity) = TP / (TP + FN) = "catch disease cases"
├─ FPR = FP / (FP + TN) = "false alarm rate"
└─ Requirement: both should be equal across groups (within ±5%)

Example:
├─ White patients: 92% sensitivity, 18% FPR
├─ Black patients: 88% sensitivity, 22% FPR ← outside tolerance (±5%)
├─ Problem: Black patients miss 4% more cases (less sensitivity)
└─ Action: rebalance training, ensure Black patient cases well-represented

Why it matters:
├─ Ensures equal clinical benefit: all groups catch same % of disease
├─ Ensures equal burden: all groups have similar false alarm rates
└─ Fairness interpretation: model treats cases equally

3. CALIBRATION

Definition: Among patients with predicted score = X%, ~X% actually have outcome
Healthcare: "If model predicts 80% risk, 75-85% actually develop outcome"

Example:
├─ Model predicts: "White patient 0.8 sepsis risk"
├─ Actual outcome: 79% of such White patients develop sepsis ✓
├─ Model predicts: "Black patient 0.8 sepsis risk"
├─ Actual outcome: 72% of such Black patients develop sepsis ← miscalibrated!
├─ Problem: Black patients model overestimating risk
└─ Action: retrain, group-specific calibration

Why it matters:
├─ Clinicians trust predicted probabilities ("80% risk = very concerning")
├─ Miscalibration leads to wrong decisions ("75% risk but really 50%")
└─ Calibration check: are predicted probabilities actually meaningful?

4. COUNTERFACTUAL FAIRNESS

Definition: P(outcome | X, do(A)) = P(outcome | X, do(B))
In English: "If we change only the demographic group, does outcome change?"

Healthcare:
├─ Patient A (White, sepsis risk 0.8): recommends antibiotics
├─ Patient B (Black, identical clinical features except race): sepsis risk 0.7
├─ Problem: race influenced the decision
├─ Fairness demand: demographics should not be causal of outcome
└─ Very hard to achieve (most models violate this)

RECOMMENDATION: Use Equalized Odds + Calibration
├─ Equalized Odds: ensures equal sensitivity/specificity
├─ Calibration: ensures predicted probabilities are trustworthy
└─ Demographic Parity: supplementary (shows alert rates)
```

## SHAP Explainability

```
SHAPLEY VALUES: Game theory-based explanation

Concept:
├─ Patient's prediction is a "coalition game"
├─ Features (players) contribute to outcome (payoff)
├─ Shapley value: fair allocation of payoff to each player
└─ How much did each feature contribute to this specific prediction?

Computation (simplified):
├─ Remove feature 1, recompute prediction
├─ Difference in output = contribution of feature 1
├─ Average across all possible orders of removing features
└─ Result: SHAP value for each feature

Example:
```
Patient: predicted sepsis risk = 0.78

Feature contributions (SHAP values):
├─ Lactate = 4.5 mmol/L: +0.35 (high lactate → high risk)
├─ WBC = 18.2: +0.25
├─ Age = 72: +0.18
├─ Temperature = 38.5°C: +0.12
├─ Creatinine = 1.8: -0.05 (protective, kidney OK)
├─ Antibiotic_given = 0: +0.03
└─ Total: 0.88 ≈ 0.78 predicted (close match)

Interpretation: "This patient's high risk is driven by:
1. Elevated lactate (strong sepsis indicator)
2. Elevated WBC (infection suspected)
3. Advanced age (higher baseline risk)"
```

ADVANTAGES:
├─ Theoretically sound (based on game theory)
├─ Works with any model (black box or transparent)
├─ Provides per-patient explanations
└─ Proven to improve clinician trust

LIMITATIONS:
├─ Computationally expensive (requires many forward passes)
├─ Doesn't explain WHY features are important (just that they are)
├─ Assumes feature independence (may not hold in correlated healthcare data)
└─ Complex for non-technical clinicians to understand

CLINICAL VALIDATION: "Are SHAP explanations clinically plausible?"
├─ Sample 20 predictions monthly
├─ Clinician review: "Do top-3 features make clinical sense?"
├─ Examples:
│  ├─ Top features: [Lactate, WBC, Age] for sepsis = ✓ plausible
│  ├─ Top features: [Patient_ID, Hospital_Name, Bed_Number] = ✗ data leakage!
│  └─ Top features: [Insurance_Type, Race] = ✓ plausible but ethically concerning
├─ Decision: if not plausible, investigate feature engineering
└─ Sign-off: physician certifies explanations clinically reasonable
```

## Federated Learning (Privacy-Preserving)

```
MOTIVATION: How to train model across hospitals without centralizing PHI?

SCENARIO:
├─ Hospital A: 5000 sepsis patients (local data, won't share)
├─ Hospital B: 3000 sepsis patients (local data, won't share)
├─ Goal: train model using all 8000 patients without centralized data hub
└─ Privacy: each hospital keeps data on-premises

FEDERATED LEARNING FLOW:

Step 1: Initialize
├─ Hospitals agree on model architecture (XGBoost parameters)
└─ Central server (NewLife IT) hosts coordinator (no patient data)

Step 2: Training Rounds
├─ Round 1:
│  ├─ Server sends model to Hospital A
│  ├─ Hospital A trains on local data (5000 patients)
│  ├─ Hospital A sends model weights back (NOT patient data)
│  ├─ Server sends model to Hospital B
│  ├─ Hospital B trains on local data (3000 patients)
│  ├─ Hospital B sends weights back
│  ├─ Server aggregates weights (average or federated averaging)
│  └─ Combined model better than either alone
├─ Round 2: repeat
└─ Continue until convergence

Step N: Final Model
├─ Server has final model trained on all 8000 patients
├─ Hospital A never saw Hospital B's data
├─ Hospital B never saw Hospital A's data
├─ PHI stayed local, model is global
└─ Result: more data, no privacy breach

ADVANTAGES:
├─ Privacy: patient data never leaves hospital
├─ Regulatory: GDPR/HIPAA compliant (no centralized PHI)
├─ Scale: leverage 100+ hospitals without central data hub
├─ Bias reduction: model trained on diverse populations
└─ Governance: each hospital controls their data

DISADVANTAGES:
├─ Complexity: requires distributed training infrastructure
├─ Communication: many rounds of model exchange (network overhead)
├─ Data heterogeneity: patient populations differ by site
│  └─ May need site-specific calibration
├─ Slower: multiple rounds of communication vs. single centralized
└─ Debugging: harder to investigate errors across sites

HEALTHCARE USE: RECOMMENDED for multi-site models
└─ Example: NewLife Hospital 300-site sepsis model
   ├─ Each site trains locally
   ├─ Model aggregated centrally
   ├─ No PHI centralized
   └─ Privacy-preserving at scale
```

## Model Cards: Full Template

```
# MODEL CARD: Sepsis Risk Classifier v1.0.0

## Model Details

**Developed by:** NewLife Hospital Data Science Team
**Date:** April 15, 2024
**Type:** XGBoost Gradient Boosted Decision Trees
**Version:** 1.0.0
**Task:** Binary classification (septic shock risk prediction)
**License:** Internal use only

## Intended Use

**Primary use case:** Clinical decision support for sepsis risk assessment in hospitalized adult patients.
**Intended users:** Physicians, nurses, clinical staff.
**Clinical decision:** Recommend blood cultures and empiric antibiotics when model flags high risk.
**Not recommended:** Autonomous decision-making, sole basis for treatment decisions.

## Model Architecture

**Input features:** 25 structured features (demographics, vitals, labs, NLP-extracted).
**Feature selection:** correlation analysis + medical domain knowledge.
**Hyperparameters:** max_depth=6, learning_rate=0.05, n_estimators=500, scale_pos_weight=11.5.
**Training data:** 4000 sepsis encounters (2022-2023), 92% no septic shock, 8% septic shock.
**Training split:** temporal (2022-2023 training, Jan-Mar 2024 validation, Apr-Jun 2024 held-out test).

## Performance Evaluation

**Test set:** 1000 encounters, Apr-Jun 2024, never seen during training.

**Overall metrics:**
- AUROC: 0.87 (95% CI: 0.85-0.89)
- Precision: 0.73 (true positive rate among alerts)
- Recall: 0.91 (sensitivity, catching sepsis cases)
- Specificity: 0.80 (false alarm rate)
- F1 Score: 0.81

**Comparison to baseline (NEWS2 rule-based):**
- NEWS2 AUROC: 0.80 (predicate device)
- Model improvement: +0.07 AUROC (8.75% relative improvement)
- Clinical significance: model catches 7% more sepsis cases than NEWS2

**Threshold:** Model predictions at threshold 0.4 achieve 91% recall (acceptable for alert sensitivity).

## Fairness Analysis

**Demographics evaluated:** Age group, gender, race/ethnicity.

**AUROC by demographic:**
- Age <65: 0.88
- Age 65-75: 0.87
- Age >75: 0.86
- Gender (Male): 0.87
- Gender (Female): 0.86
- Race (White): 0.87
- Race (Black): 0.83 ← disparity detected
- Race (Hispanic): 0.84 ← disparity detected
- Race (Asian): 0.88

**Findings:** Modest AUROC variance by race (±5%, at tolerance). Black and Hispanic patients show 3-4 point lower AUROC than White patients.

**Root cause:** Training data imbalanced (70% White, 15% Black, 10% Hispanic). Model underfitted for minority populations. Likely reflects true sepsis phenotype differences (unmeasured confounders).

**Remediation:** Rebalanced training data to 50% White, 25% Black, 25% Hispanic. Retrained model. New fairness evaluation:
- All races: 0.86 ± 0.01 AUROC ✓ within tolerance

**Residual disparities:** None identified after rebalancing. Fairness audit passed.

## Limitations & Known Issues

1. **Age restriction:** Model trained on adults ≥18 years. Not validated in pediatric populations.
2. **Missing features:** Model uses only structured data. Unstructured clinical notes summarized via NLP (may lose nuance).
3. **Training period:** Model trained 2022-2023. Long-term performance unknown.
4. **Sepsis definition:** Uses institutional criteria (Surviving Sepsis 2016). May not apply to different definitions.
5. **Data quality:** Depends on timely vital sign and lab data entry. Incomplete data can degrade performance.
6. **Seasonal effects:** Not explicitly modeled. Winter sepsis rates may differ from training (concept drift risk).

## Monitoring & Maintenance

**Post-deployment monitoring:**
- Monthly: AUROC on new cohort (must stay >0.82)
- Monthly: Fairness re-audit (AUROC by demographics)
- Monthly: Clinical validation (20 case spot-check by physician)
- Monthly: Adverse event tracking (alert-related harm)

**Retraining triggers:**
- Data drift detected (KS-stat >0.15 on key features)
- Prediction drift (mean score shift >20% from baseline)
- Performance degradation (AUROC <0.82)
- Quarterly: mandatory retraining (even if metrics stable)

**Model retirement criteria:**
- 3 serious adverse events potentially caused by model
- AUROC drops below 0.75
- Clinical team loss of confidence (physician MO requests retirement)
- FDA safety communication

## Clinical Governance

**Physician Model Owner:** Dr. Jane Smith (attending physician, infectious disease)
**Chief Medical Officer sign-off:** Dr. Robert Johnson
**Date approved:** April 15, 2024
**Approval expires:** April 15, 2025 (annual recertification required)

**Contact:** jane.smith@newlife-hospital.org

## References

- [510(k) Submission Package](link to FDA filing)
- [Fairness Audit Report](link to full fairness analysis)
- [Clinical Validation Report](link to clinical review)
- [Adverse Event Reporting Procedure](link to safety protocol)
```

## 7 Red Lines (What Disqualifies a Model)

```
Models should be RETIRED (never deployed) if:

1. ACCURACY BELOW THRESHOLD
   ├─ AUROC <0.75 (barely better than coin flip)
   ├─ Sensitivity <80% (missing >20% of cases)
   └─ Specificity <60% (>40% false alarms, alert fatigue)

2. SERIOUS FAIRNESS DISPARITIES (Unfixable)
   ├─ AUROC variance >10% across demographics
   ├─ Disparate impact on protected groups (race, gender)
   ├─ Remediation attempts failed (even after rebalancing)
   └─ Would require restricting model to privileged populations

3. UNSAFE FAILURE MODE
   ├─ Model fails silently (produces wrong prediction without alerting)
   ├─ Input validation weak (accepts nonsensical values)
   ├─ No model versioning or rollback mechanism
   └─ Can't explain why model made specific prediction (no SHAP)

4. UNEXPLAINABLE PREDICTIONS
   ├─ Top features don't align with clinical knowledge
   ├─ Evidence of feature leakage (Patient_ID, Hospital_Name predictive)
   ├─ Can't pass SHAP clinical validation (features aren't clinically plausible)
   └─ Black-box model with no interpretability method

5. BIAS AMPLIFICATION
   ├─ Model perpetuates historical healthcare bias
   ├─ Example: model learned to give lower sepsis risk to Black patients (historical racism in data)
   ├─ Amplifies disparities beyond training data imbalance
   └─ Causes direct patient harm (wrong treatment decisions)

6. PRIVACY VIOLATION RISK
   ├─ Training data contains PHI (patient names, MRN still present)
   ├─ Can't delete training data on-demand (GDPR right-to-erasure)
   ├─ Model memorizes patients (can extract training data via adversarial examples)
   └─ No audit trail of model decisions (can't prove what happened)

7. REGULATORY NON-COMPLIANCE
   ├─ Missing FDA 510(k) approval (CLASS II model without clearance)
   ├─ No adverse event reporting procedure
   ├─ Can't retain prediction logs for 7 years (legal hold)
   ├─ No fairness audit or model card documentation
   └─ GDPR/HIPAA violations (no consent, no override capability)

DECISION: If ANY of these 7 red lines triggered, DO NOT DEPLOY.
Better to delay 6 months for remediation than deploy unsafe model.
```
