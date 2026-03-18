# Command: `/design-mdm`

> Design a complete Master Data Management architecture for a given entity or business domain.

## Usage

```
/design-mdm <entity or domain description>
```

**Examples:**
- `/design-mdm Patient identity across 300 hospitals in 90 countries`
- `/design-mdm Drug/Medication master for a global pharmacy chain`
- `/design-mdm Provider and physician credentialing for a health network`
- `/design-mdm Customer master for a multinational bank`

---

## Step-by-Step Process

### Step 1 — Classify the Entity

Ask these questions before proposing anything:

| Question | Answer tells you |
|---|---|
| Is this stable and shared across systems? | Master (→ MDM) or Transactional (→ source system) |
| Which MDM domain? | Party / Places / Things / Reference |
| How many source systems produce this entity? | 1 → Registry; 2-5 → Consolidation; 5+ → Federated |
| What jurisdictions does this data touch? | Determines residency, consent, and architecture style |
| Is there PHI / PII involved? | Determines encryption, residency, and pseudonymization needs |
| What's the update frequency? | Drives survivorship and DQ rules complexity |

**Output of Step 1:** Entity classification card
```
Entity:          [name]
MDM Domain:      Party / Places / Things / Reference
PHI/PII:         Yes / No / Partial (which fields?)
Source Systems:  [count and names]
Jurisdictions:   [list]
Primary Use:     Golden record for [downstream systems]
```

---

### Step 2 — Choose the MDM Architecture Style

Apply the decision tree:

```
Single jurisdiction, <5 source systems, no cross-border PHI?
  → Centralised Hub (simple, low overhead)

Multi-jurisdiction, PHI involved, data residency requirements?
  → Federated Hub-and-Spoke (non-negotiable for compliance)

Need to enrich source systems with golden record?
  → Add Coexistence style to the hub

Phase 1 / interim solution while building full MDM?
  → Registry first (crosswalk only), migrate to Federated
```

**Architecture style comparison** → see `../references/mdm-patterns.md`

---

### Step 3 — Design the Hub-and-Spoke Layout (for Federated)

Define what lives where:

**Global Hub** (if Federated — no PHI):
- Pseudonymized enterprise IDs (MPI crosswalk)
- Reference code sets (ICD-10, LOINC, SNOMED, NDC, CPT)
- Facility master (location, accreditation, capacity)
- Drug master (NDC/ATC codes, formulary)
- Physician credential index (license numbers, not clinical notes)

**Regional Nodes** (full PHI, jurisdiction-compliant):
- Full golden records with all PII/PHI
- Consent management database (per jurisdiction)
- Local drug regulatory codes (EU EMA, US FDA, NMPA)
- Country-specific address and ID formats
- Local retention policy enforcement

**Local Source Systems** (transactional, stay in source):
- EHR clinical events, lab results, imaging
- Appointment/scheduling transactions
- Billing/claims events
- HR workforce transactions

---

### Step 4 — Define Identity Resolution

For Person entities (Patient, Customer, Employee):

**Matching approach:** Probabilistic scoring with weighted attributes

| Attribute | Weight (example) | Matching Method |
|---|---|---|
| Family name | 25% | Exact + phonetic (Soundex/Metaphone) |
| Given name | 20% | Exact + phonetic |
| Date of birth | 20% | Exact match |
| National ID / Passport | 15% | Exact (if present) |
| Gender | 10% | Exact |
| Address | 10% | Fuzzy (postal standardization first) |

**Decision thresholds:**
- Score > 0.92 → **Auto-merge** (same person, high confidence)
- Score 0.75–0.92 → **Steward review queue** (likely same, needs human decision)
- Score < 0.75 → **New record** (different person, create independently)

**For non-Person entities** (Drug, Facility, Equipment): deterministic matching on authoritative code (NDC, NPI, UDI) is sufficient.

---

### Step 5 — Define Governance for This Entity

Assign for each MDM entity:

| Role | Responsibility | Named Person/Team |
|---|---|---|
| Data Owner | Accountable for quality and fitness for purpose | [Business domain lead] |
| Data Steward | Operational governance, DQ monitoring, merge/unmerge | [Named individual] |
| Source System Owner | Accountable for data entering from source | [IT system owner] |
| MDM Platform Team | Technical implementation, sync protocols | [Architecture/Engineering] |

**Merge/Unmerge policy:** Only approved Data Stewards may merge/unmerge records. Bulk operations (>100 records) require DGC approval.

---

### Output Format

Produce the following sections:

```markdown
## MDM Design: [Entity Name]

### Classification
- Domain: [Party/Places/Things/Reference]
- PHI/PII: [Yes/No/Partial]
- Architecture Style: [chosen style + one-sentence rationale]

### Hub Structure
#### Global Hub stores: [list]
#### Regional Nodes store: [list per jurisdiction]
#### Source Systems retain: [list]

### Identity Resolution
- Matching: [Deterministic / Probabilistic]
- Key attributes: [list with weights if probabilistic]
- Thresholds: [auto-merge / review / new record]

### Governance
- Data Owner: [role]
- Data Steward: [role]
- Merge authority: [who/process]

### DQ Standards for this entity
- Completeness threshold: [%]
- Accuracy threshold: [%]
- Uniqueness target: [%]
- Timeliness SLA: [hrs]

### Highest-Risk Assumption
[The one thing that could break this design if wrong]

### Open Questions
[What must be confirmed before finalizing]
```

---

## Anti-Patterns to Avoid

| Anti-Pattern | Why It Fails | Fix |
|---|---|---|
| Centralised hub for multi-country PHI | GDPR/PIPL residency violation | Federated Hub-and-Spoke |
| No identity resolution for Person entities | Duplicate patients = patient safety risk | Probabilistic MPI |
| Transactional data in MDM | Hub bloat, wrong SLAs, wrong ownership | Keep in source system |
| MDM without named human Data Owner | Nobody accountable → quality degrades | Assign owner before go-live |
| Single survivorship rule for all attributes | Name best-source ≠ phone best-source | Attribute-level survivorship |
| No consent-by-attribute for PHI | GDPR Art. 7 violation | Granular consent DB per purpose |
