# Data Quality Framework Reference

Core DQ patterns for the `/check-data-quality` command.

---

## The 7 DQ Dimensions

| # | Dimension | Definition | Formula | Healthcare Example |
|---|---|---|---|---|
| 1 | **Completeness** | Required fields populated | `non-null required / total expected × 100` | Patient DOB, blood type, allergy status present |
| 2 | **Accuracy** | Value correctly reflects reality | External reference validation | Drug NDC matches FDA NDC Directory |
| 3 | **Consistency** | Same value across all systems | `matching cross-system / total comparisons × 100` | DOB identical in EHR, billing, lab |
| 4 | **Timeliness** | Data is current within SLA | Lag = `NOW() - last_updated` | Allergy update propagated in <4 hours |
| 5 | **Uniqueness** | No duplicate records | `(1 - dupes/total) × 100` | One MPI record per patient globally |
| 6 | **Validity** | Values conform to allowed set | `valid_values / non-null × 100` | ICD-10 code exists in current WHO code set |
| 7 | **Conformity** | Values match expected format | `format_conforming / non-null × 100` | Phone in E.164; dates in ISO 8601 |

---

## Threshold Calibration by Domain

### Healthcare Clinical Data (highest stakes)

| Entity | Completeness | Accuracy | Consistency | Timeliness | Uniqueness | Validity | Conformity |
|---|---|---|---|---|---|---|---|
| Patient Master (MPI) | **≥99%** | ≥99% | ≥99.5% | **<4hr clinical** | **<0.1% dupe** | 100% codes | ≥98% |
| Drug Master | ≥99.8% | **100%** | ≥99.5% | <24hr | 100% | **100%** | 100% |
| Physician Master | ≥96% | ≥98% | ≥98% | <4hr | <0.1% | 100% license | ≥97% |
| Facility Master | ≥95% | ≥97% | ≥97% | <48hr | 100% | ≥98% | ≥97% |
| Insurance Provider | ≥90% | ≥93% | ≥95% | <48hr | <0.5% | ≥95% | ≥95% |

**Why healthcare thresholds are different:** A duplicate patient record, wrong drug code, or missing allergy field is not a business inconvenience — it is a patient safety event. The industry standard 95% DQ threshold used in commercial data is dangerously low for clinical data.

### Commercial / CRM Data (standard)

| Metric | Threshold |
|---|---|
| Completeness (key fields) | ≥95% |
| Accuracy | ≥95% |
| Uniqueness | <2% duplicate rate |
| Overall DQ Score | ≥90% |

---

## DQ Rules by MDM Domain

### Patient Master Rules

```yaml
# Identity validation
- field: date_of_birth
  rule: "DOB must be in past AND patient age < 130 years"
  dimension: Validity
  action: reject + notify_source

- field: gender
  rule: "Must be from controlled vocabulary: M/F/U/Other (per HL7 AdministrativeGender)"
  dimension: Validity
  action: reject

- field: family_name
  rule: "Cannot be NULL; cannot be 'UNKNOWN' or 'TEST'"
  dimension: Completeness
  action: quarantine + steward_review

# Safety-critical rules
- field: allergy_status
  rule: "Cannot be NULL for any active patient; allergy entries cannot be deleted, only inactivated"
  dimension: Completeness
  action: BLOCK_DELETION + immediate_alert
  severity: CRITICAL

- field: blood_type
  rule: "If populated, must be from ABO/Rh vocabulary (A+/A-/B+/B-/O+/O-/AB+/AB-)"
  dimension: Validity
  action: quarantine
```

### Drug Master Rules

```yaml
- field: ndc_code
  rule: "Must exist in active FDA NDC Directory (validate against quarterly refresh)"
  dimension: Accuracy + Validity
  action: reject_if_not_found
  validation_source: "FDA NDC Directory API"

- field: atc_code
  rule: "Must exist in WHO ATC Classification System"
  dimension: Validity
  action: flag_for_review

- field: drug_status
  rule: "Deprecated drugs must have replacement_ndc populated"
  dimension: Completeness
  action: flag + notify_formulary_manager
```

### Facility Master Rules

```yaml
- field: country_code
  rule: "Must be valid ISO-3166 alpha-2 code"
  dimension: Validity

- field: regulatory_accreditation_number
  rule: "Required for all hospital-type facilities"
  dimension: Completeness
  severity: HIGH

- field: timezone
  rule: "Required; must be valid IANA timezone identifier"
  dimension: Completeness

- field: capacity_beds
  rule: "Must be positive integer > 0 for inpatient facilities"
  dimension: Validity
```

---

## DQ Lifecycle: Profile → Rule → Cleanse → Monitor → Score → Remediate

### Phase 1: Profile

**Purpose:** Establish baseline quality before implementing rules.

Profile output per field:
- Null rate
- Distinct value count
- Min/Max/Avg (for numeric)
- Most frequent values (for categorical — spot dummy values like "UNKNOWN", "N/A", "0001")
- Format pattern distribution (for dates, phone, IDs)
- Cross-system consistency rate (for shared fields)

Tools: Great Expectations, Deequ (Spark), dbt tests, Informatica DQ, Talend DQ

### Phase 2: Define Rules

Translate business requirements into machine-executable rules:
```
Business requirement: "Drug codes must always be valid"
  ↓
DQ Rule: ndc_code IN (SELECT ndc FROM fda_ndc_directory WHERE status = 'ACTIVE')
  ↓
Threshold: 100% (zero tolerance — no invalid drug codes)
  ↓
Action: Reject record + alert pharmacist steward
```

### Phase 3: Cleanse

**Auto-fixable issues** (apply without human review):
- Phone number format normalization → E.164
- Date format standardization → ISO 8601
- Country code standardization → ISO-3166 alpha-2
- Leading/trailing whitespace removal
- Case standardization (UPPER for codes)

**Steward review required** (cannot auto-fix):
- Suspected duplicate patient records (MPI match 0.75–0.92)
- Conflicting DOB across systems
- Invalid clinical codes (could be legacy or deprecated)
- Missing required safety fields (allergy, blood type)

### Phase 4: Monitor

Implement continuous DQ monitoring:
- **Real-time gate:** DQ rules checked on every ingest event — reject or quarantine if failed
- **Daily batch scan:** Full DQ sweep of all golden records — update scorecard
- **Weekly steward dashboard:** Open DQ issues by entity, dimension, severity
- **Monthly DGC review:** DQ trend report — improving or degrading per entity

### Phase 5: Score

**DQ Scorecard format:**

```
DQ Scorecard — [Entity Name]  |  As of: [date]  |  Jurisdiction: [code]
────────────────────────────────────────────────────────────────────────
Dimension        Score    Threshold   Delta    Status    Issues
─────────────────────────────────────────────────────────────────────
Completeness     98.7%    ≥99%        -0.3%    🟡 WATCH  3,421 fields
Accuracy         99.2%    ≥99%        +0.2%    🟢 PASS   842 codes
Consistency      99.8%    ≥99.5%      +0.3%    🟢 PASS   201 mismatches
Timeliness       <1hr     <4hr        —        🟢 PASS   —
Uniqueness       99.94%   <0.1% dupe  —        🟢 PASS   12 dupes
Validity         97.1%    ≥99%        -1.9%    🔴 FAIL   2,900 invalids
Conformity       99.3%    ≥98%        +1.3%    🟢 PASS   701 violations

OVERALL DQ SCORE:  98.9%    |    Status: 🟡 WATCH
DQ TREND vs last month:  ▲ +0.3%  (improving)
DQ INCIDENT REQUIRED:  No  (threshold: below 95%)
```

**RAG Status:**
- 🟢 PASS: At or above threshold
- 🟡 WATCH: Within 2% below threshold — steward notified, 10-day improvement plan
- 🔴 FAIL: >2% below threshold → **DQ Incident raised, 5-business-day SLA for root cause + remediation plan; escalate to DGC if unresolved in 10 days**

### Phase 6: Remediate

**DQ Incident process:**
1. Incident raised automatically when entity falls below threshold
2. Assigned to named Data Steward for that entity
3. 5-business-day SLA for root cause analysis
4. Root cause categories: source system issue / ETL/pipeline bug / business rule change / data entry error
5. Remediation: source system fix / one-time cleanse job / rule refinement
6. DGC escalation if unresolved in 10 days
7. Incident closed when DQ score returns above threshold for 30 consecutive days

---

## MPI Matching — Detailed Scoring

### Composite Score Calculation

```
score = (family_name_score × 0.25)
      + (given_name_score × 0.20)
      + (dob_score × 0.20)
      + (national_id_score × 0.15)
      + (gender_score × 0.10)
      + (address_score × 0.10)

Where each attribute score is 0.0 to 1.0:
  1.0 = exact match
  0.7-0.9 = phonetic / fuzzy match
  0.0 = no match or not present
```

### Handling Transliteration

Phonetic matching must handle cross-script transliteration:
- Arabic: "Mohammed" / "Muhammad" / "Muhammed" / "Mohamed" → same person
- Chinese: "Wei Chen" / "Chen Wei" → check both name order conventions
- Korean: romanization varies (Park / Pak / Bak)
- Russian: patronymics present in some records but not others

**Rule:** Never reject a potential match solely on name mismatch without phonetic analysis.
