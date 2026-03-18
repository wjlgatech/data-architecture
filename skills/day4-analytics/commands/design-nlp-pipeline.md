# Command: /design-nlp-pipeline

## Purpose

Design a complete clinical NLP pipeline for converting unstructured clinical narratives into structured, HIPAA-compliant, clinically-validated insights. Pipeline: ingest → de-identify → NER → assertion detection → ontology mapping → FHIR write → validation.

## 5-Step NLP Pipeline Design

### Step 1: INGEST Clinical Notes from EHR

**Source identification & ingestion design:**

```
CLINICAL NOTE SOURCES

Radiology Reports:
├─ Content: structured template + free text (clinical findings)
├─ Frequency: 200-500 per day per hospital
├─ Average length: 2-5 KB (short, structured-ish)
├─ HIPAA sensitivity: HIGH (patient name, age, clinical findings)
└─ Typical entities: Findings (imaging anatomy), impressions (pathology), recommendations

Progress Notes (Ward):
├─ Content: free narrative (assessments, plans)
├─ Frequency: 1000+ per day per hospital (1 per patient per shift × 3 shifts)
├─ Average length: 5-20 KB (longer, variable structure)
├─ HIPAA sensitivity: HIGHEST (subjective clinical content, social history, mental health)
└─ Typical entities: Conditions, medications, vital signs mentioned in text

Discharge Summaries:
├─ Content: retrospective summary of hospitalization
├─ Frequency: 200-500 per day per hospital
├─ Average length: 10-50 KB (long, semi-structured)
├─ HIPAA sensitivity: HIGH (complete clinical history + outcomes)
└─ Typical entities: Diagnoses (primary, secondary, ruled-out), procedures, disposition

Operative Notes:
├─ Content: detailed surgical description
├─ Frequency: 50-200 per day per hospital
├─ Average length: 10-30 KB (structured opening + narrative operative description)
├─ HIPAA sensitivity: MEDIUM (surgical team, procedure details)
└─ Typical entities: Procedures (CPT codes), findings, complications

Lab Reports & Imaging Reports:
├─ Content: results + interpretive comments
├─ Frequency: 1000+ per day per hospital
├─ Average length: 1-5 KB (mostly structured results, brief interpretation)
├─ HIPAA sensitivity: MEDIUM (results are typically de-ID-able via lab codes)
└─ Typical entities: Lab values, abnormalities, comparison to prior

Nursing Notes:
├─ Content: observations, interventions, patient responses
├─ Frequency: 1000+ per day per hospital
├─ Average length: 2-10 KB (narrative)
├─ HIPAA sensitivity: HIGHEST (behavioral observations, social content)
└─ Typical entities: Patient responses, medications administered, vital sign measurements

INGESTION ARCHITECTURE

┌─────────────────────────────────────────────────────┐
│       EHR System (8 vendors: Epic, Cerner, etc.)     │
│                                                      │
│  ├─ Radiology reports                               │
│  ├─ Progress notes                                  │
│  ├─ Discharge summaries                             │
│  ├─ Operative notes                                 │
│  └─ Lab/imaging interpretation                      │
└─────────────────────────────────────────────────────┘
              ↓ (Daily extract)
┌─────────────────────────────────────────────────────┐
│       EHR API / File Drop / HL7 Feed                │
│  (Trigger: new clinical note published in EHR)     │
└─────────────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────────────┐
│       Bronze Zone — Raw Note Landing                │
│  ├─ Immutable landing table                         │
│  ├─ Encryption: AES-256 at rest                     │
│  ├─ Metadata captured:                              │
│  │  ├─ note_id (unique per note)                    │
│  │  ├─ patient_mrn (encrypted)                      │
│  │  ├─ encounter_id                                 │
│  │  ├─ note_type (radiology, progress, discharge)   │
│  │  ├─ authored_date (when clinician wrote)         │
│  │  ├─ ingested_date (when landed in data lake)     │
│  │  ├─ note_text (raw, no modifications)            │
│  │  └─ source_system (Epic, Cerner, etc.)           │
│  └─ Audit: ingestion_user, ingestion_timestamp      │
└─────────────────────────────────────────────────────┘
              ↓
         [PROCEED TO STEP 2]

QUALITY CHECKS AT INGESTION

├─ Completeness: note_text is not null/empty
├─ Duplicates: check if note_id already ingested (idempotence)
├─ Encoding: validate UTF-8 (strip invalid bytes)
├─ Size limits: flag notes >1 MB (potential corruption)
├─ Metadata validation: note_type is from allowed list
└─ Quarantine: any failures → manual review queue

SCHEMA FOR BRONZE NOTES TABLE

CREATE TABLE bronze_clinical_notes (
  note_id STRING,                          -- unique per note
  patient_id STRING,                       -- de-ID patient identifier (no MRN)
  encounter_id STRING,                     -- encounter reference
  note_type STRING,                        -- 'Radiology', 'Progress', 'Discharge', etc.
  source_system STRING,                    -- 'Epic', 'Cerner', 'Medidata'
  authored_date TIMESTAMP,                 -- when clinician wrote
  ingested_date TIMESTAMP,                 -- when data lake received
  note_text STRING,                        -- raw clinical text (encrypted)
  ingestion_user STRING,                   -- service principal that ran ETL
  row_hash STRING,                         -- SHA-256 for tamper detection
  CONSTRAINT pk_note_id PRIMARY KEY (note_id)
)
USING DELTA
PARTITIONED BY (authored_date, source_system)
CLUSTERED BY (patient_id) INTO 10 BUCKETS
```

### Step 2: DE-IDENTIFY (Remove 18 HIPAA Identifiers)

**De-identification process & validation:**

```
18 HIPAA IDENTIFIERS TO STRIP

1. Patient name
2. Medical record number (MRN)
3. Health plan beneficiary numbers
4. Account numbers
5. Certificate/license numbers
6. Vehicle identifiers and serial numbers
7. Device identifiers and serial numbers
8. Web URLs
9. Internet Protocol (IP) addresses
10. Biometric identifiers (including full face images)
11. Dates (full dates of birth; hospital admission/discharge; dates of treatment)
    └─ Exception: year of birth only (age is clinically important)
12. Telephone numbers
13. Fax numbers
14. Email addresses
15. Social Security numbers
16. Emergency contact information
17. Employer names
18. Next of kin information

DE-IDENTIFICATION TOOLS & APPROACH

Tool 1: Microsoft Presidio (Python, open-source)
├─ Pattern matching: regex for SSN, phone, email, IP addresses
├─ NLP-based: spacy NLP model identifies PII entities (names, locations)
├─ Limitation: works on English only, misses some context (spouse names embedded in text)
└─ Example: "John Smith was admitted on 03/15/2024" → identified as (Name, Date)

Tool 2: Azure Text Analytics for Health (API, cloud-based)
├─ Purpose-built for clinical text PII detection
├─ Entity types: Patient, PROVIDER, ORGANIZATION, PHONE, EMAIL, FQDN, IPV4, AGE, DATE, LOCATION
├─ Assertion detection: useful for understanding context ("John Smith [no longer my provider]")
└─ Accuracy: ~95% F1 for English clinical text

Recommended approach: HYBRID
├─ Tool 1 (Presidio): first pass for obvious PII (SSN regex, phone regex)
├─ Tool 2 (Azure Text Analytics for Health): second pass for clinical entities (patient, provider names)
├─ Manual review: 1% sample by clinical informaticist (ensure aggressive de-ID doesn't lose clinical meaning)

DE-IDENTIFICATION ALGORITHM

┌──────────────────────────────────────┐
│  Raw note text (Bronze zone)          │
│  "John Smith, DOB 03/15/1950,        │
│   admitted on 03/15/2024 to          │
│   Mount Sinai, treated by Dr. Jones" │
└──────────────────────────────────────┘
        ↓
┌──────────────────────────────────────┐
│  PASS 1: Presidio PII detection       │
│  Identified: name, date, location     │
└──────────────────────────────────────┘
        ↓
┌──────────────────────────────────────┐
│  PASS 2: Azure Text Analytics         │
│  Identified: PATIENT, PROVIDER,       │
│            ORGANIZATION, DATE         │
└──────────────────────────────────────┘
        ↓
┌──────────────────────────────────────┐
│  De-ID transformation:                │
│  John Smith     → [PATIENT]           │
│  03/15/1950     → [SHIFT: -28 days]   │
│  03/15/2024     → [SHIFT: +15 days]   │
│  Mount Sinai    → [ORGANIZATION]      │
│  Dr. Jones      → [PROVIDER]          │
│                                        │
│  Output (de-ID):                      │
│  "[PATIENT], DOB [DATE-SHIFTED],     │
│   admitted on [DATE-SHIFTED] to      │
│   [ORGANIZATION], treated by         │
│   [PROVIDER]"                        │
└──────────────────────────────────────┘
        ↓
┌──────────────────────────────────────┐
│  Silver zone: De-ID note + mapping    │
│  ├─ de_id_note_id                     │
│  ├─ de_id_text (safe for NLP)         │
│  ├─ pii_mapping (encrypted, audit)    │
│  │  └─ mapping = {                    │
│  │      "John Smith": patient_id_123, │
│  │      "03/15/1950": shifted_date,   │
│  │      ...                           │
│  │    }                               │
│  └─ de_id_confidence (%)              │
│     └─ Example: 98.5% (1.5% uncertainty)
└──────────────────────────────────────┘

DE-IDENTIFICATION VALIDATION

Automated checks:
├─ Regex sweep: search de-ID text for SSN pattern (\d{3}-\d{2}-\d{4})
├─ Date sweep: flag any 8-digit numbers that look like dates
├─ Domain sweep: flag any @ symbol (residual email)
├─ Name list: flag if de-ID text contains words from common name databases
└─ Whitelist: explicitly allow clinical abbreviations (e.g., "Dr." acceptable if provider name removed)

Manual verification (1% sample):
├─ Select 50 random de-ID notes daily
├─ Clinical informaticist review: "Is this safe to use for NLP without revealing patient identity?"
├─ Check for:
│  ├─ Residual dates that might identify (e.g., "admitted 3 days after John Smith's birthday")
│  ├─ Rare diagnoses + dates that might identify (e.g., "heart transplant in March 2024" in small hospital)
│  └─ Family references (e.g., "mother is also diabetic" → family identifiable)
├─ De-ID failure rate target: <0.5% (no more than 1 in 200 notes has residual PII)
└─ Audit log: who reviewed, when, findings

PRIVACY SAFEGUARDS

Encrypted mapping table:
├─ Contains original → de-ID mapping (e.g., John Smith → patient_id_ABC123)
├─ Stored encrypted (AES-256) in separate, restricted-access database
├─ Access: only for de-identification/re-identification workflows, not for analytics
├─ Audit: every access logged (SIEM)
├─ Retention: 7 years (legal hold), then purged

Separation of duties:
├─ NLP teams: access only de-ID text (no mapping)
├─ Clinical validation teams: access both (de-ID + raw for validation only)
├─ Analytics teams: access only aggregate results (no individual notes)
└─ Legal/audit: access to mapping for breach investigations only

Multi-jurisdiction rules:
├─ EU (GDPR): de-ID by shifting dates >30 days + removing all identifiers (right-to-erasure ready)
├─ US (HIPAA): can shift dates if age preserved (Safe Harbor method)
├─ Brazil (LGPD), China (PIPL): apply strongest rule (most aggressive de-ID)
└─ Country code + date tracked in metadata for compliance audit
```

### Step 3: EXTRACT Entities (NER + Assertion Detection)

**Named Entity Recognition for clinical text:**

```
ENTITY TYPES TO EXTRACT

1. CONDITIONS (ICD-10 diagnosis codes)
   Example: "Patient has confirmed pneumonia"
   ├─ Entity: pneumonia
   ├─ Codes: ICD-10 [J18.9] (pneumonia, unspecified)
   ├─ Confidence: 0.94
   ├─ Assertion: CONFIRMED (vs. suspected, ruled-out, historical)
   └─ Context: "confirmed" modifier present in text

2. MEDICATIONS (RxNorm codes)
   Example: "Started on Augmentin 500mg PO TID"
   ├─ Entity: Augmentin
   ├─ Code: RxNorm [198358] (amoxicillin-clavulanate)
   ├─ Dose: 500 mg
   ├─ Route: PO (by mouth)
   ├─ Frequency: TID (three times daily)
   ├─ Status: STARTED (active medication)
   └─ Confidence: 0.97

3. PROCEDURES (CPT codes)
   Example: "Chest X-ray performed today"
   ├─ Entity: Chest X-ray
   ├─ Code: CPT [71046] (chest radiography, 2 views)
   ├─ Date: encounter_date
   ├─ Status: COMPLETED
   └─ Confidence: 0.95

4. ANATOMICAL SITES (SNOMED CT)
   Example: "Findings in left lower lobe"
   ├─ Entity: left lower lobe
   ├─ Code: SNOMED [24028007] (left lower lobe of lung)
   └─ Confidence: 0.92

5. MEASUREMENTS/LAB VALUES (LOINC codes)
   Example: "WBC count 14.2 × 10^9/L"
   ├─ Entity: WBC count
   ├─ Code: LOINC [6690-2] (WBC in blood by automated count)
   ├─ Value: 14.2
   ├─ Unit: 10^9/L
   ├─ Normal range: 4.5-11.0
   ├─ Status: HIGH (abnormal)
   └─ Confidence: 0.99 (structured value)

6. TIME EXPRESSIONS (clinical dates/durations)
   Example: "Two weeks ago, patient experienced fever"
   ├─ Entity: Two weeks ago
   ├─ Relative date: encounter_date - 14 days
   ├─ Certainty: APPROXIMATE
   └─ Confidence: 0.85

ASSERTION DETECTION

Critical for understanding clinical meaning. Example:

"Patient denies fever, but reports shortness of breath and chest pain.
Rule out myocardial infarction. No signs of pneumonia. History of diabetes."

Entities with assertions:
├─ fever → DENIED/NEGATED (patient explicitly denies)
├─ shortness of breath → PRESENT/CONFIRMED (patient reports)
├─ chest pain → PRESENT/CONFIRMED
├─ myocardial infarction → RULED_OUT (rule-out language)
├─ pneumonia → NEGATED (no signs of = not present)
└─ diabetes → HISTORICAL (mentioned as past medical history, not current)

Assertion types:
├─ CONFIRMED: clinically documented, actively treated
├─ SUSPECTED: clinician suspects but not confirmed
├─ DENIED/NEGATED: patient or clinician explicitly denies
├─ RULED_OUT: ruled out in differential
├─ CONDITIONAL: "if worsens, consider..."
├─ HYPOTHETICAL: "would recommend..."
├─ HISTORICAL: past medical history
└─ FAMILY_HISTORY: affects risk, not patient directly

NLP TOOL: Azure Text Analytics for Health

API endpoint: POST https://westus2.api.cognitive.microsoft.com/text/analytics/v3.1/entities/health

Request body:
```json
{
  "documents": [
    {
      "language": "en",
      "id": "note_12345",
      "text": "Patient has confirmed pneumonia. Admitted to ICU.
               Started on Augmentin 500mg. Chest X-ray shows left lower lobe
               infiltrate. WBC 14.2 (elevated). Rule out sepsis."
    }
  ]
}
```

Response (simplified):
```json
{
  "documents": [
    {
      "id": "note_12345",
      "entities": [
        {
          "text": "pneumonia",
          "category": "Diagnosis",
          "confidenceScore": 0.94,
          "assertion": {
            "certainty": "positive",
            "conditionality": "hypothesis",
            "association": "current"
          },
          "ICDM10Codes": ["J18.9"]
        },
        {
          "text": "Augmentin 500mg",
          "category": "MedicationName",
          "confidenceScore": 0.97,
          "dosage": "500",
          "dosageUnit": "mg",
          "frequency": "TID",
          "route": "PO",
          "RxNormCodes": ["198358"]
        },
        {
          "text": "left lower lobe",
          "category": "AnatomicalSite",
          "confidenceScore": 0.92,
          "SNOMEDCTCodes": ["24028007"]
        },
        {
          "text": "WBC 14.2",
          "category": "ExaminationName",
          "confidenceScore": 0.99,
          "value": "14.2",
          "unit": "10^9/L",
          "normalRange": {"minimum": "4.5", "maximum": "11.0"},
          "LOINCCodes": ["6690-2"]
        }
      ]
    }
  ]
}
```

HANDLING MULTILINGUAL NOTES

NewLife Hospital operates in 90+ countries with multilingual EHR notes.

Approach:
├─ Step 1: Language detection (Azure Translator API detects language)
├─ Step 2: If not English, translate to English (Azure Translator)
│  └─ Important: translate at NLP input stage, NOT before storage
│     (preserve original language in metadata for audits)
├─ Step 3: Apply Azure Text Analytics for Health (English-trained model)
├─ Step 4: Store extracted entities + language code + translation confidence

Example workflow:
```
Original note (Spanish):
"Paciente con neumonía confirmada. Iniciado en Augmentín 500mg."

Language detection: ES (Spanish) with confidence 0.99

Translation (English):
"Patient with confirmed pneumonia. Started on Augmentin 500mg."

NLP extraction:
├─ Entity: pneumonia
├─ Code: J18.9
├─ Assertion: CONFIRMED
├─ Source language: ES
└─ Translation confidence: 0.97

Storage (Silver zone):
├─ original_note_text (Spanish)
├─ translated_note_text (English)
├─ source_language_code (ES)
├─ translation_confidence (0.97)
└─ extracted_entities (from English translation)
```

Limitations:
├─ Medical terminology lost in translation (e.g., Spanish clinical abbreviations)
├─ Assertion detection works better in English (model trained on English)
├─ Fallback for low-confidence translation: flag for manual review
└─ Language + translation metadata tracked for compliance (privacy impact analysis)

ANTI-PATTERNS (What NOT to do)

❌ Sending raw PHI (with patient names, dates) to external LLM APIs for NLP
   ├─ Risk: privacy breach, API logs the PHI, potential unauthorized access
   └─ Solution: always de-ID first, use internal/private endpoints

❌ Using generic NLP models (BERT, GPT) trained on general text
   ├─ Risk: poor accuracy on clinical terms (model doesn't know clinical concepts)
   └─ Solution: use clinical-specific models (ClinicalBERT, Biomed-RoBERTa)

❌ Extracting only entities, ignoring assertions
   ├─ Risk: "no pneumonia" extracted as pneumonia (entity without assertion)
   └─ Solution: always extract entity + assertion status together

❌ Mapping entities to wrong ontology
   ├─ Risk: "heart rate 80" mapped as diagnosis instead of lab value
   └─ Solution: validate entity category first (diagnosis vs. measurement)
```

### Step 4: STRUCTURE Entities to FHIR Resources

**Map NLP extractions to FHIR R4 resources:**

```
ENTITY-TO-FHIR MAPPING TABLE

NLP Extraction: pneumonia (ICD-10 J18.9, assertion: CONFIRMED)
                ↓
FHIR Resource: Condition
```json
{
  "resourceType": "Condition",
  "id": "cond-pneumonia-12345",
  "status": "active",
  "category": [
    {
      "coding": [
        {
          "system": "http://terminology.hl7.org/CodeSystem/condition-category",
          "code": "problem-list-item",
          "display": "Problem List Item"
        }
      ]
    }
  ],
  "code": {
    "coding": [
      {
        "system": "http://hl7.org/fhir/sid/icd-10-cm",
        "code": "J18.9",
        "display": "pneumonia, unspecified"
      }
    ]
  },
  "subject": {
    "reference": "Patient/patient-ABC123"
  },
  "encounter": {
    "reference": "Encounter/encounter-XYZ789"
  },
  "recordedDate": "2024-03-15T10:30:00Z",
  "clinicalStatus": {
    "coding": [
      {
        "system": "http://terminology.hl7.org/CodeSystem/clinicalstatus",
        "code": "active",
        "display": "Active"
      }
    ]
  },
  "verificationStatus": {
    "coding": [
      {
        "system": "http://terminology.hl7.org/CodeSystem/condition-ver-status",
        "code": "confirmed",
        "display": "Confirmed"
      }
    ]
  },
  "extension": [
    {
      "url": "http://example.org/fhir/StructureDefinition/nlp-extraction-confidence",
      "valueDecimal": 0.94
    },
    {
      "url": "http://example.org/fhir/StructureDefinition/source-note-type",
      "valueString": "Progress Note"
    }
  ]
}
```

NLP Extraction: Augmentin 500mg TID, assertion: STARTED
                ↓
FHIR Resource: MedicationStatement
```json
{
  "resourceType": "MedicationStatement",
  "id": "medstmt-augmentin-12345",
  "status": "active",
  "medicationCodeableConcept": {
    "coding": [
      {
        "system": "http://www.nlm.nih.gov/research/umls/rxnorm",
        "code": "198358",
        "display": "amoxicillin-clavulanate"
      }
    ]
  },
  "subject": {
    "reference": "Patient/patient-ABC123"
  },
  "context": {
    "reference": "Encounter/encounter-XYZ789"
  },
  "effectiveDateTime": "2024-03-15T10:30:00Z",
  "dateAsserted": "2024-03-15T10:30:00Z",
  "informationSource": {
    "reference": "Practitioner/practitioner-DR-JONES"
  },
  "dosage": [
    {
      "text": "500mg PO TID",
      "timing": {
        "repeat": {
          "frequency": 3,
          "period": 1,
          "periodUnit": "d"
        }
      },
      "route": {
        "coding": [
          {
            "system": "http://snomed.info/sct",
            "code": "26643006",
            "display": "Oral route"
          }
        ]
      },
      "doseAndRate": [
        {
          "doseQuantity": {
            "value": 500,
            "unit": "mg",
            "system": "http://unitsofmeasure.org",
            "code": "mg"
          }
        }
      ]
    }
  ],
  "extension": [
    {
      "url": "http://example.org/fhir/StructureDefinition/nlp-extraction-confidence",
      "valueDecimal": 0.97
    }
  ]
}
```

NLP Extraction: Chest X-ray, location: left lower lobe, finding: infiltrate
                ↓
FHIR Resource: Observation (diagnostic report finding)
```json
{
  "resourceType": "Observation",
  "id": "obs-chest-xray-12345",
  "status": "final",
  "code": {
    "coding": [
      {
        "system": "http://loinc.org",
        "code": "71046-1",
        "display": "Chest radiography"
      }
    ]
  },
  "subject": {
    "reference": "Patient/patient-ABC123"
  },
  "encounter": {
    "reference": "Encounter/encounter-XYZ789"
  },
  "effectiveDateTime": "2024-03-15T09:00:00Z",
  "issued": "2024-03-15T10:30:00Z",
  "bodySite": [
    {
      "coding": [
        {
          "system": "http://snomed.info/sct",
          "code": "24028007",
          "display": "left lower lobe of lung"
        }
      ]
    }
  ],
  "valueString": "Infiltrate in left lower lobe consistent with pneumonia",
  "interpretation": [
    {
      "coding": [
        {
          "system": "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation",
          "code": "A",
          "display": "Abnormal"
        }
      ]
    }
  ]
}
```

NLP Extraction: WBC 14.2 × 10^9/L
                ↓
FHIR Resource: Observation (lab result)
```json
{
  "resourceType": "Observation",
  "id": "obs-wbc-12345",
  "status": "final",
  "category": [
    {
      "coding": [
        {
          "system": "http://terminology.hl7.org/CodeSystem/observation-category",
          "code": "laboratory"
        }
      ]
    }
  ],
  "code": {
    "coding": [
      {
        "system": "http://loinc.org",
        "code": "6690-2",
        "display": "WBC in blood by automated count"
      }
    ]
  },
  "subject": {
    "reference": "Patient/patient-ABC123"
  },
  "encounter": {
    "reference": "Encounter/encounter-XYZ789"
  },
  "effectiveDateTime": "2024-03-15T08:00:00Z",
  "issued": "2024-03-15T10:30:00Z",
  "valueQuantity": {
    "value": 14.2,
    "unit": "10^9/L",
    "system": "http://unitsofmeasure.org",
    "code": "10*9/L"
  },
  "referenceRange": [
    {
      "low": {
        "value": 4.5,
        "unit": "10^9/L"
      },
      "high": {
        "value": 11.0,
        "unit": "10^9/L"
      }
    }
  ],
  "interpretation": [
    {
      "coding": [
        {
          "system": "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation",
          "code": "H",
          "display": "High"
        }
      ]
    }
  ]
}
```

NLP EXTRACTION → FHIR WRITE PIPELINE

```
┌──────────────────────────────────┐
│  De-ID clinical note (Silver)     │
│  (safe for NLP processing)        │
└──────────────────────────────────┘
          ↓
┌──────────────────────────────────┐
│  Azure Text Analytics for Health  │
│  Extracts:                        │
│  ├─ Conditions                    │
│  ├─ Medications                   │
│  ├─ Procedures                    │
│  └─ Anatomy + assertions          │
└──────────────────────────────────┘
          ↓
┌──────────────────────────────────┐
│  Entity post-processing:          │
│  ├─ Filter low-confidence (<0.6)  │
│  ├─ Normalize codes (ICD, RxNorm) │
│  ├─ Map to FHIR profiles          │
│  └─ Enrich with encounter context │
└──────────────────────────────────┘
          ↓
┌──────────────────────────────────┐
│  FHIR resource generation:        │
│  ├─ Condition resources           │
│  ├─ MedicationStatement resources │
│  ├─ Observation resources         │
│  └─ Procedure resources           │
└──────────────────────────────────┘
          ↓
┌──────────────────────────────────┐
│  FHIR validation:                 │
│  ├─ Schema validation (JSON Schema)
│  ├─ Reference integrity checks    │
│  └─ Code system validation        │
└──────────────────────────────────┘
          ↓
┌──────────────────────────────────┐
│  Write to Silver zone FHIR store: │
│  ├─ Immutable append              │
│  ├─ De-ID preservation            │
│  ├─ Audit trail (extraction time, │
│  │  confidence, source note_id)   │
│  └─ Encrypted at rest             │
└──────────────────────────────────┘
          ↓
        Available for:
   ├─ Clinical analytics
   ├─ Cohort identification
   ├─ ML model features
   └─ EHR re-feed (reviewed first)
```
```

### Step 5: VALIDATE with QC Metrics

**Establish data quality gates and monitoring:**

```
NLP VALIDATION FRAMEWORK

METRIC 1: ENTITY ACCURACY (Per-Entity-Type F1 Score)

Monthly evaluation on random 200-note sample, physician-reviewed ground truth:

Entity Type       Training Baseline    Monthly Target    Threshold for Alert
─────────────────────────────────────────────────────────────────────────────
Condition (ICD)   0.87 (Precision),   >0.85 F1          <0.78 = RETRAIN
                  0.89 (Recall),
                  0.88 (F1)

Medication        0.92 (Precision),   >0.90 F1          <0.80 = RETRAIN
(RxNorm)          0.90 (Recall),
                  0.91 (F1)

Procedure (CPT)   0.89 (Precision),   >0.85 F1          <0.75 = RETRAIN
                  0.84 (Recall),
                  0.86 (F1)

Lab Values        0.96 (Precision),   >0.94 F1          <0.90 = RETRAIN
(LOINC)           0.94 (Recall),
                  0.95 (F1)

Anatomy (SNOMED)  0.85 (Precision),   >0.80 F1          <0.70 = RETRAIN
                  0.81 (Recall),
                  0.83 (F1)

Evaluation method:
├─ Sample 200 notes randomly from past month
├─ Physician (gold standard): manually annotate entities + assertions
├─ NLP model: extract entities
├─ Compare predictions to gold standard
├─ Compute per-entity-type:
│  ├─ Precision = TP / (TP + FP) — of extracted entities, how many correct?
│  ├─ Recall = TP / (TP + FN) — of entities in note, how many found?
│  └─ F1 = 2 * (Precision * Recall) / (Precision + Recall) — harmonic mean
├─ Acceptable variance: ±2% month-to-month
└─ Red flag action: if F1 drops >5%, investigate data quality, retrain model

METRIC 2: ASSERTION ACCURACY (Negation, Uncertainty Detection)

Critical because "no pneumonia" vs "pneumonia" are opposite meanings.

Assertion Type    Precision   Recall    F1     Baseline Threshold
──────────────────────────────────────────────────────────────────
Confirmed         0.92        0.90      0.91   >0.85
Negated/Denied    0.89        0.87      0.88   >0.80 (harder: less frequent)
Suspected         0.82        0.79      0.80   >0.70 (rarest, least data)
Ruled-out         0.88        0.85      0.86   >0.80
Historical        0.91        0.88      0.89   >0.85

Evaluation:
├─ Same 200-note sample as entity accuracy
├─ Gold standard: physician marks "no pneumonia" vs "has pneumonia" vs "suspected pneumonia"
├─ Model: extract assertion status
├─ Compute assertion-specific F1 scores
└─ Red flag: if negation F1 drops <0.75 (high clinical risk of reversing meaning)

Example error analysis:
"Patient denies fever but has chills and malaise.
No infiltrates on chest X-ray."

Entity extraction: fever, chills, malaise, infiltrates
Assertions:        denied, present, present, negated

Potential errors:
├─ False positive: extract "fever" as present (missing negation) → false alert for fever
├─ False negative: miss "malaise" → lose important symptom
├─ Assertion error: mark infiltrates as "present" instead of "negated" → suggest pneumonia when absent
└─ Impact: incorrect risk score, wrong treatment

METRIC 3: COMPLETENESS (Coverage)

Percentage of clinically important entities captured:

Disease-specific example (pneumonia diagnosis):

Expected entities in pneumonia note:
├─ Condition: pneumonia (must extract)
├─ Symptoms: fever, cough, dyspnea (should capture ≥2 of 3)
├─ Findings: infiltrate, consolidation, rales (should capture ≥1)
├─ Labs: WBC count (if mentioned, must capture)
├─ Medications: antibiotics (must capture)
└─ Assessment: confirmed/suspected/ruled-out (must capture assertion)

Completeness target: >95% of expected entities captured

Evaluation:
├─ Monthly random sample
├─ Physician reviews NLP output
├─ Questions: "Are the key findings captured in the extracted entities?"
├─ Metric: % of notes where >90% of clinically important entities extracted
└─ Action if <90%: investigate model limitations, add domain-specific tuning

METRIC 4: SPECIFICITY (Avoiding False Positives)

Important because false positives (extracting entities not in the note) can lead to wrong clinical decisions.

Example false positive: "Rule out myocardial infarction" → NLP extracts "myocardial infarction" as present (ignoring "rule out")

Specificity measurement:
├─ Among non-entities (negative examples), what % correctly identified as negative?
├─ Example: "no signs of infection" → model should NOT extract "infection" as present
├─ Target: >98% specificity (≤2% false positive rate)
├─ Evaluation: count false positives in monthly validation sample
└─ Action if <96%: review frequent false positive entity types, retrain

METRIC 5: CODE MAPPING ACCURACY (ICD-10, RxNorm, CPT)

Ensuring extracted text → correct clinical code is critical for analytics.

Example error:
├─ Extracted text: "pneumonia"
├─ Incorrect code: J12.9 (viral pneumonia, unspecified) ← WRONG
├─ Correct code: J18.9 (pneumonia, unspecified, because bacterial pneumonia started with antibiotics) ← RIGHT
├─ Clinical impact: wrong cohort in "pneumonia" study (viral vs. bacterial), wrong outcomes

Mapping validation:
├─ Monthly 100-code sample from extracted entities
├─ Medical coder (reference standard): validates ICD-10 / RxNorm / CPT codes
├─ Compare NLP code → reference standard code
├─ Metric: % of codes correctly mapped
├─ Target: >99% accuracy (only 1 wrong code per 100)
├─ Most common errors:
│  ├─ Right diagnosis, wrong ICD-10 subcode (e.g., J18.9 vs J18.1)
│  ├─ Right medication, missing dosage impact on RxNorm selection
│  └─ Right procedure, wrong CPT code variant (e.g., bilateral vs. unilateral)
└─ Action if <97%: review code mapping logic, update ontology mappings

METRIC 6: CLINICAL VALIDATION (Spot Checks)

Quarterly reviews by clinicians to ensure extracted entities remain clinically valid:

Process:
├─ Quarterly, select 20 random de-ID notes processed last quarter
├─ Physician reviews:
│  ├─ Extracted entities + assertions
│  ├─ Generated FHIR resources
│  ├─ Question: "Are these entities clinically meaningful and accurate?"
│  ├─ Questions specific to disease type:
│  │  └─ For sepsis note: are all infection risk factors captured?
│  │  └─ For cardiology: are all cardiac events extracted?
│  └─ Document any clinical concerns
├─ Flag clinical issues for investigation
│  ├─ Example: "Pneumonia missed in 2/20 notes because of non-standard terminology"
│  └─ Action: add training data with non-standard terms, retrain
└─ Sign-off: physician certifies "pipeline safe for clinical use" or requests retraining

ALERT & ESCALATION THRESHOLDS

Automatic retraining triggered if:
├─ Entity accuracy (F1) drops >5% month-to-month
├─ Negation accuracy (F1) drops below 0.75
├─ False positive rate increases above 2%
├─ Code mapping accuracy drops below 97%
└─ Clinical reviewer flags safety concerns in spot-check

Manual review required if:
├─ Unusual entity extraction pattern detected (e.g., sudden spike in specific disease extractions)
├─ New note type added to pipeline (radiology → nursing notes) without prior validation
├─ Model version change or retrain completed
└─ Breach investigation (potential false diagnosis affecting clinical decisions)

MONTHLY QC DASHBOARD

Track metrics:
├─ Entity F1 scores (Condition, Medication, Procedure, Labs, Anatomy) — line chart
├─ Assertion accuracy (Confirmed, Negated, Suspected, Ruled-out) — bar chart
├─ Completeness percentage (target >95%) — gauge
├─ Specificity rate (target >98%) — gauge
├─ Code mapping accuracy (target >99%) — line chart
├─ Clinical validation sign-offs (quarterly checkbox)
├─ Retraining events (timeline of model improvements)
└─ Monthly trend summary (improving? regressing? stable?)

Example dashboard output:
┌────────────────────────────────────────────────────────┐
│  NLP PIPELINE — March 2024 QUALITY REPORT              │
├────────────────────────────────────────────────────────┤
│  Entity Accuracy (Target: >0.85 F1)                    │
│  Condition:      0.88 F1  ✓                            │
│  Medication:     0.91 F1  ✓                            │
│  Procedure:      0.84 F1  ⚠ (target 0.85)            │
│  Labs:           0.95 F1  ✓                            │
│  Anatomy:        0.81 F1  ⚠ (target 0.80)            │
├────────────────────────────────────────────────────────┤
│  Assertion Accuracy:                                   │
│  Confirmed:      0.91 F1  ✓                            │
│  Negated:        0.86 F1  ✓                            │
│  Suspected:      0.77 F1  ⚠ (low frequency)          │
│  Ruled-out:      0.85 F1  ✓                            │
├────────────────────────────────────────────────────────┤
│  Overall Metrics:                                      │
│  Completeness:   96.2%    ✓                            │
│  Specificity:    98.8%    ✓                            │
│  Code Accuracy:  99.2%    ✓                            │
├────────────────────────────────────────────────────────┤
│  Actions:                                              │
│  → Procedure F1 slight decline; monitor closely        │
│  → Suspected assertion class: add training examples    │
│  → Quarterly clinical validation: approved for use ✓   │
└────────────────────────────────────────────────────────┘
```

## Output Artifacts

Provide the following deliverables:

1. **NLP Pipeline Architecture Diagram** (Ingest → De-ID → NER → FHIR → Validate)
2. **Entity Types & Ontology Mapping Table** (ICD-10, RxNorm, CPT, SNOMED CT, LOINC)
3. **Negation Examples** (Clinical examples with correct/incorrect interpretations)
4. **De-Identification Validation Checklist** (18 HIPAA identifiers, privacy safeguards)
5. **FHIR Resource Templates** (Condition, MedicationStatement, Observation, Procedure)
6. **Monthly QC Dashboard Template** (Entity F1, assertion accuracy, completeness, clinical sign-off)
7. **Escalation & Retraining Triggers** (When to retrain, red flags, alert thresholds)
8. **Multilingual Strategy** (Language detection, translation confidence, multi-country deployment)
9. **Anti-patterns & Safety Guidelines** (What NOT to do in clinical NLP)
10. **Compliance Documentation** (Privacy impact analysis, regulatory alignment HIPAA/GDPR/PIPL)
