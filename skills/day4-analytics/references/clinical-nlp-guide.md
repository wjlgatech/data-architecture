# Reference: Clinical NLP Guide

## NLP Pipeline Stages

```
TOKENIZATION: Split text into words/tokens
├─ Input: "Patient has pneumonia. Fever onset 3 days ago."
├─ Output: ["Patient", "has", "pneumonia", ".", "Fever", ...]
├─ Challenge: medical abbreviations (e.g., "02" = oxygen, not number)
└─ Tool: spaCy tokenizer with clinical vocabulary

POS TAGGING: Part-of-speech (word type)
├─ Input: "Start Augmentin"
├─ Output: ["Start" (VERB), "Augmentin" (NOUN)]
├─ Purpose: helps identify medications vs. actions
└─ Tool: spaCy POS tagger

NAMED ENTITY RECOGNITION (NER): Find entities
├─ Input: "Pneumonia left lower lobe"
├─ Output: Condition (pneumonia), Anatomy (left lower lobe)
├─ Challenge: nested entities, long-range context
└─ Tool: Azure Text Analytics for Health, spaCy

RELATION EXTRACTION: Find relationships between entities
├─ Input: "Patient treated with Augmentin for pneumonia"
├─ Entities: Medication (Augmentin), Condition (pneumonia)
├─ Relation: TreatmentFor (Augmentin, pneumonia)
└─ Purpose: structured facts for knowledge graph

ASSERTION DETECTION: Determine clinical status
├─ Input: "No signs of pneumonia"
├─ Entity: pneumonia
├─ Assertion: NEGATED (not present)
├─ Challenge: various negation patterns
│  ├─ "No pneumonia" → negated
│  ├─ "Rule out pneumonia" → ruled out
│  ├─ "Possible pneumonia" → uncertain
│  └─ "History of pneumonia" → historical
└─ Tool: NegEx algorithm, Azure Text Analytics for Health

ENTITY LINKING: Map to ontologies
├─ Input: "pneumonia"
├─ Output: ICD-10: J18.9, SNOMED CT: 233604007
├─ Purpose: standardization for analytics
└─ Tool: UMLS lookup, SciBERT embeddings

COREFERENCE RESOLUTION: Find what pronouns refer to
├─ Input: "Patient presented with fever. She was treated..."
├─ Resolution: "She" → "Patient"
├─ Challenge: multi-document (different clinical notes)
└─ Tool: neuralcoref (spaCy extension)
```

## Healthcare NLP Models Comparison

```
┌────────────────────┬──────────────┬──────────────┬──────────────┬──────────────┐
│ Model              │ Accuracy F1  │ Language     │ License      │ Cost         │
├────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ Azure Text         │ 0.92-0.95    │ EN           │ Proprietary  │ $1-2 per 1K  │
│ Analytics Health   │ (multi-task) │              │              │ characters   │
├────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ AWS Comprehend     │ 0.90-0.93    │ EN, multi    │ Proprietary  │ $0.01 per    │
│ Medical           │              │              │              │ unit         │
├────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ Google Healthcare  │ 0.93-0.96    │ EN           │ Proprietary  │ $1-10 per    │
│ NLP API           │              │              │              │ request      │
├────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ ClinicalBERT      │ 0.88-0.91    │ EN           │ Open (MIT)   │ $0 (self-host)
│ (open-source)     │              │              │              │              │
├────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ BioBERT           │ 0.86-0.89    │ EN           │ Open (MIT)   │ $0 (self-host)
│ (biomedical BERT) │              │              │              │              │
├────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ SciBERT           │ 0.84-0.88    │ EN           │ Open (Apache)│ $0 (self-host)
│ (scientific text) │              │              │              │              │
└────────────────────┴──────────────┴──────────────┴──────────────┴──────────────┘

RECOMMENDATION:
├─ For new deployments: Azure Text Analytics for Health (best accuracy, managed service)
├─ For cost-sensitive: ClinicalBERT (good accuracy, free, self-hosted)
├─ For multi-language: check if model supports your languages
└─ Hybrid approach: local ClinicalBERT + Azure for validation
```

## HIPAA De-identification: 18 Identifiers

```
1. NAME: All names (patient, family, clinician, facility)
2. MRN/MEDICAL RECORD NUMBER: Unique patient identifier
3. INSURANCE ID: Policy, member, subscriber ID
4. ACCOUNT NUMBER: Hospital, billing account numbers
5. LICENSE/CERTIFICATE: Medical license, provider ID
6. VEHICLE IDENTIFIERS: Serial number, plate, VIN
7. DEVICE IDENTIFIERS: Pacemaker, implant serial numbers
8. WEB URLS: Website addresses (can link to hospital/EHR)
9. IP ADDRESSES: 192.168.1.1 (device tracking)
10. BIOMETRIC IDENTIFIERS: Fingerprints, face images, iris scan
11. DATES: All full dates
    └─ Exception: year of birth can be kept (age needed for analyses)
    └─ Exception: dates >89 years old can be kept (rare)
12. PHONE NUMBERS: Patient, clinician, facility phones
13. FAX NUMBERS
14. EMAIL ADDRESSES
15. SSN/SOCIAL SECURITY NUMBER
16. EMERGENCY CONTACT INFORMATION: Spouse, parent names/contacts
17. EMPLOYER NAMES
18. NEXT OF KIN INFORMATION

SAFE HARBOR METHOD:
├─ Remove all 18 identifiers
├─ Keep ages (must generalize >89 to "89 or older")
├─ Keep dates shifted by random offset (±30 days)
│  └─ Preserve temporal relationships (e.g., admission date - discharge date still same)
├─ Result: fully de-ID, safe for research
└─ Trade-off: can't link back to individuals without mapping table

EXPERT DETERMINATION METHOD:
├─ Alternative: keep some dates/ages if statistician determines minimal re-identification risk
├─ Requires: formal risk assessment, expert certification
└─ Typically used: when full de-ID loses important clinical information
```

## Entity Types & Target Ontologies

```
CONDITIONS (ICD-10):
├─ Input: "pneumonia left lobe"
├─ Target: ICD-10 J18.9 (pneumonia, unspecified)
├─ Challenge: laterality (left vs. right) not in ICD-10
│  └─ Solution: capture anatomy separately (left lobe → SNOMED)
└─ F1 score benchmark: 0.87-0.92

MEDICATIONS (RxNorm):
├─ Input: "Augmentin 500mg PO TID"
├─ Target: RxNorm 198358 (amoxicillin-clavulanate)
├─ Challenge: synonyms (Augmentin = Amoxil+clavulanic acid)
│  └─ Solution: UMLS mapping (RxNorm has >1M drug mappings)
└─ F1 score: 0.88-0.95 (medications well-standardized)

PROCEDURES (CPT):
├─ Input: "chest X-ray obtained"
├─ Target: CPT 71046 (chest radiography, 2 views)
├─ Challenge: modifiers (bilateral, unilateral) affect CPT code
│  └─ Bilateral procedure = different CPT code than unilateral
└─ F1 score: 0.84-0.90

ANATOMY (SNOMED CT):
├─ Input: "left lower lobe infiltrate"
├─ Target: SNOMED 24028007 (left lower lobe of lung)
├─ Challenge: spatial relationships (within, adjacent to)
└─ F1 score: 0.82-0.88

MEASUREMENTS (LOINC):
├─ Input: "WBC 14.2 × 10^9/L"
├─ Target: LOINC 6690-2 (WBC in blood by automated count)
├─ Challenge: value normalization (mg/dL vs. mmol/L)
└─ F1 score: 0.93-0.99 (mostly structured)
```

## Negation Examples

```
EXPLICIT NEGATION:
├─ "No pneumonia" → pneumonia is NEGATED
├─ "Denies fever" → fever is DENIED
├─ "Negative for infection" → infection is NEGATED
└─ NegEx algorithm detects these well (>95% accuracy)

RULE-OUT:
├─ "Rule out myocardial infarction" → MI is RULED_OUT
├─ "Differential includes pneumonia" → pneumonia is UNCERTAIN
├─ Pattern: rule out / r/o / differential / suspect
└─ Challenge: "rule out" negates the immediately following entity

HISTORICAL:
├─ "History of diabetes" → diabetes is HISTORICAL (past)
├─ "Previous pneumonia in 2020" → pneumonia is HISTORICAL
├─ Pattern: history, previous, past medical, prior
├─ Important: historical conditions still affect risk (comorbidity)
└─ Should NOT trigger current-state alerts

CONDITIONAL/HYPOTHETICAL:
├─ "If worsens, consider antibiotics" → treatment is HYPOTHETICAL
├─ "Would recommend escalation" → recommendation is HYPOTHETICAL
├─ Pattern: if, would, consider, may
└─ Not actionable right now

ENTITY NEGATION ERROR EXAMPLE:
├─ Wrong: "no pneumonia" → extract pneumonia entity (ignoring negation)
│  └─ Result: patient flagged as having pneumonia (backwards!)
├─ Right: extract (pneumonia, assertion=negated)
│  └─ Result: pneumonia is absent (correct interpretation)
└─ Clinical impact: wrong extraction could cause missed diagnosis
```

## Accuracy Benchmarks by Entity Type

```
Modern clinical NLP models (2023-2024):

Entity Type         Azure Healthcare    ClinicalBERT    Benchmark
────────────────────────────────────────────────────────────────
Conditions          F1: 0.93, P: 0.94   F1: 0.88        Good
Medications         F1: 0.92, P: 0.95   F1: 0.90        Excellent
Procedures          F1: 0.88, P: 0.90   F1: 0.85        Good
Lab values          F1: 0.97, P: 0.98   F1: 0.94        Excellent
Anatomy sites       F1: 0.86, P: 0.88   F1: 0.81        Fair
Assertion status    F1: 0.85, P: 0.87   F1: 0.78        Moderate
Measurements        F1: 0.96, P: 0.97   F1: 0.93        Excellent

Overall accuracy (all entities combined): 88-92%
Acceptable threshold for deployment: >85% F1 per entity type

COMMON ERRORS:
1. False negatives (missed entities):
   ├─ Non-standard terminology ("lungs are bad" not extracted as condition)
   ├─ Abbreviations ("COPD" missed if not in training)
   └─ Misspellings ("pneumonia" vs "pnuemonia")

2. False positives (wrongly extracted):
   ├─ Negation missed ("pneumonia" extracted even though "no pneumonia")
   ├─ Context ignored (disease name in "medication for X")
   └─ Entity boundaries wrong (extracting "severe pneumonia" when only "pneumonia" is entity)

3. Wrong codes (right entity, wrong ontology):
   ├─ "Acute pneumonia" → J18.9 (unspecified) instead of J15.9 (bacterial)
   └─ Subtype misclassification
```

## Multilingual NLP Strategy

```
SCENARIO: 90-country deployment, 30+ languages

APPROACH 1: Translate to English, then NLP
├─ Step 1: detect language (Azure Translator)
├─ Step 2: translate to English
├─ Step 3: run English NLP model (Azure Healthcare)
├─ Pros: single model, proven accuracy
├─ Cons: translation loss, multilingual domain terms
└─ Cost: $0.15-0.30 per 1000 words

APPROACH 2: Use multilingual BERT variants
├─ mBERT: multilingual BERT (100+ languages)
├─ XLM-RoBERTa: cross-lingual (multilingual)
├─ Pros: no translation needed, multilingual context
├─ Cons: lower accuracy than English models
└─ Cost: free (open-source)

APPROACH 3: Hybrid (recommended)
├─ Train local models per language
│  ├─ Spanish NLP model (trained on Spanish clinical notes)
│  ├─ Mandarin NLP model
│  └─ Arabic NLP model
├─ English notes → English model
├─ Other languages → local model
├─ Pros: high accuracy in each language
├─ Cons: training cost, maintenance
└─ Timeline: 6 months to build 5-10 language models

IMPLEMENTATION FOR NEWLIFE HOSPITAL:
├─ Primary languages (80% of notes):
│  ├─ English (70%) → Azure Healthcare NLP
│  ├─ Spanish (10%) → Azure Healthcare + Translator
│  └─ Mandarin (10%) → local ClinicalBERT variant (if available)
├─ Secondary languages (20%):
│  └─ Translate to English (acceptable quality loss acceptable for minority)
└─ Review low-confidence translations manually

VALIDATION:
├─ Compare NLP accuracy: English vs. Translated vs. Native models
├─ Flag low-confidence translations (<0.80)
├─ Manual review: sample 100 translated notes monthly
└─ Document: translation confidence in metadata
```
