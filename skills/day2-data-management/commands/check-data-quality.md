# Command: `/check-data-quality`

> Evaluate a dataset or MDM entity against the 7-dimension DQ framework. Produces a scored DQ assessment with RAG status and prioritized remediation plan.

## Usage

```
/check-data-quality <entity name or dataset description>
```

**Examples:**
- `/check-data-quality Patient Master — EU Regional Node`
- `/check-data-quality Drug formulary dataset from pharmacy system`
- `/check-data-quality Customer table from CRM before MDM onboarding`

---

## Step-by-Step Process

### Step 1 — Establish Stakes (Healthcare vs. Commercial)

Before scoring, calibrate thresholds:

| Context | Completeness | Accuracy | Uniqueness | Why |
|---|---|---|---|---|
| **Clinical / PHI** | ≥99% | 100% codes | <0.1% dupe | Wrong allergy field = patient harm |
| **Healthcare Reference** | 100% | 100% | 100% | ICD-10 wrong code = wrong diagnosis coded |
| **Financial / Billing** | ≥98% | ≥99% | <0.5% dupe | Billing error = revenue/fraud risk |
| **Commercial / CRM** | ≥95% | ≥95% | <2% dupe | Standard commercial threshold |
| **Research / Analytics** | ≥90% | ≥95% | <5% dupe | De-identified; less critical |

**Always state the threshold basis** — never silently apply a default.

---

### Step 2 — Score the 7 DQ Dimensions

For each dimension, produce a score and RAG status:

#### 2a. Completeness
- What % of required fields are populated?
- Required vs. optional fields must be explicitly defined
- Check for "dummy" values disguising nulls (DOB = 01/01/1900, name = "UNKNOWN")
- **Formula:** `(non-null required field values / total expected values) × 100`

#### 2b. Accuracy
- Does the value correctly represent the real-world entity?
- Validate codes against authoritative sources: NDC → FDA NDC Directory; ICD-10 → WHO code set; LOINC → Regenstrief LOINC DB
- For person data: validate postal codes against country postal DB; phone → E.164 reachability
- **Note:** accuracy often requires external reference — flag when reference unavailable

#### 2c. Consistency
- Is the same value in all systems that should have it?
- Cross-system comparison: EHR DOB vs. billing DOB vs. lab DOB
- **Formula:** `(matching values across systems / total cross-system comparisons) × 100`
- Identify authoritative source system when inconsistency found

#### 2d. Timeliness
- How stale is the data relative to the expected update frequency?
- Healthcare clinical: allergy/medication updates must propagate in <4 hours
- Drug formulary: <24 hours from formulary change
- Reference codes (ICD updates): quarterly refresh from WHO/official source
- **Output:** lag analysis — actual update lag vs. SLA

#### 2e. Uniqueness
- Are there duplicate records for the same real-world entity?
- Run deduplication analysis: exact match on business keys + fuzzy match on name/DOB
- **Formula:** `(1 - duplicate_records / total_records) × 100`
- For MPI: flag any duplicate rate above 0.1% for clinical data

#### 2f. Validity
- Do values conform to allowed value sets?
- Drug: NDC must be in active FDA NDC Directory
- Diagnosis: ICD-10 code must be in current WHO active code set
- Date fields: must be parseable ISO 8601; DOB must be in past; expiry must be in future
- **Validity rules must be documented** — invalid = rules violation, not just wrong value

#### 2g. Conformity
- Do values follow the expected format standard?
- Phone: E.164 international format
- Date: ISO 8601 (YYYY-MM-DD)
- Country code: ISO-3166 alpha-2
- Name fields: no special characters that break downstream systems
- **Formula:** `(values matching format pattern / total non-null values) × 100`

---

### Step 3 — Compute DQ Scorecard

```
DQ Scorecard — [Entity Name]
As of: [date]

Dimension        Score    Threshold   Status    Issue Count
─────────────────────────────────────────────────────────
Completeness     98.7%    ≥99%        🟡 WATCH  3,421 missing fields
Accuracy         99.2%    100%        🟡 WATCH  842 invalid codes
Consistency      99.8%    ≥99.5%      🟢 PASS   201 mismatches
Timeliness       ✅ <1hr  <4hr        🟢 PASS   —
Uniqueness       99.94%   <0.1% dupe  🟢 PASS   12 suspected dupes
Validity         97.1%    ≥99%        🔴 FAIL   2,900 invalid values
Conformity       99.3%    ≥98%        🟢 PASS   701 format violations

OVERALL DQ SCORE: 98.9%   Status: 🟡 WATCH
DQ Incident Required: No (threshold 95%)
```

**RAG Thresholds:**
- 🟢 PASS: meets or exceeds threshold
- 🟡 WATCH: within 2% below threshold; steward notified
- 🔴 FAIL: >2% below threshold → DQ Incident raised, 5-day SLA

---

### Step 4 — Prioritize Remediation

Rank issues by **patient safety / business impact**, not just volume:

| Priority | Issue | Impact | Recommended Action |
|---|---|---|---|
| P1 — CRITICAL | Allergy field missing (completeness) | Patient safety — medication error risk | Immediate steward outreach to source EHR |
| P2 — HIGH | Invalid ICD-10 codes (validity) | Wrong diagnosis coded; billing failure | Re-validate against WHO code set; auto-flag deprecated codes |
| P3 — MEDIUM | DOB inconsistency across systems (consistency) | MPI match failure; wrong patient risk | Identify authoritative source; run reconciliation |
| P4 — LOW | Phone number format violations (conformity) | Patient contact failure | Batch E.164 normalization job |

---

### Step 5 — Define DQ Rules and Monitoring

For each failed dimension, define the rule to prevent recurrence:

```yaml
rule_id: DQ-PAT-001
entity: Patient Master
dimension: Completeness
field: allergy_status
rule: "allergy_status must not be NULL for any active patient"
threshold: 100%
check_frequency: real-time (on ingest)
failure_action: reject_record + notify_source_system
steward_queue: true
```

**Monitoring cadence:** Set per entity type:
- Active clinical entities: real-time DQ gate on ingest
- MDM golden records: daily DQ batch scan
- Reference codes: triggered on WHO quarterly release

---

### Output Format

Produce:
1. DQ Scorecard table with RAG status
2. Top 5 prioritized issues by patient/business impact
3. DQ rules to prevent recurrence (YAML format)
4. Monitoring cadence recommendation
5. Source system accountability mapping (who owns the fix)
