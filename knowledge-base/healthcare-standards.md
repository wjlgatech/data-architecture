# Healthcare Data Standards Reference

**Scope:** Shared across all Data Architect School skills (Day 1–5).
**Purpose:** Canonical reference for healthcare interoperability standards, code systems, and integration protocols.
**Cited by:** day1-modeling, day2-data-management, day3-cloud-platform (upcoming), day4-analytics (upcoming), day5-genai (upcoming)

---

## HL7 FHIR R4 — The Integration Backbone

### What It Is

HL7 FHIR (Fast Healthcare Interoperability Resources) R4 is the current global standard for exchanging healthcare information electronically. It is the primary integration protocol for any modern healthcare data architecture.

**Key principle:** FHIR defines *resources* — discrete, standardized clinical/administrative objects that can be read, created, updated, and searched via RESTful APIs.

### Core FHIR Resources for MDM

| Resource | MDM Entity | Key Attributes |
|---|---|---|
| `Patient` | Patient Master (MPI) | identifier, name, birthDate, gender, address, telecom, link (for MPI merge) |
| `Practitioner` | Physician/Provider Master | identifier (NPI), name, qualification, communication |
| `Organization` | Facility/Hospital Master | identifier, name, type, address, partOf (hierarchy) |
| `Medication` | Drug Master | code (NDC/RxNorm), form, ingredient, manufacturer |
| `Substance` | Drug/Chemical reference | code (SNOMED), ingredient, instance |
| `Device` | Equipment Master | identifier (UDI), type, manufacturer, serialNumber |
| `Location` | Facility/Ward Master | identifier, name, type, partOf, managingOrganization |
| `Coverage` | Insurance Payer reference | identifier, subscriber, beneficiary, payor |

### FHIR for Identity Resolution (MPI)

The `Patient.link` element supports MPI merge tracking:
```json
{
  "resourceType": "Patient",
  "id": "enterprise-patient-001",
  "link": [
    {
      "other": { "reference": "Patient/ehr-epic-hospital-247-sg-abc123" },
      "type": "seealso"
    },
    {
      "other": { "reference": "Patient/ehr-cerner-hospital-089-us-xyz789" },
      "type": "seealso"
    }
  ]
}
```

### SMART on FHIR — OAuth 2.0 for Healthcare

SMART (Substitutable Medical Applications, Reusable Technologies) on FHIR provides the OAuth 2.0 + OpenID Connect security layer for FHIR APIs.

**Access scopes pattern:**
```
patient/Patient.read          -- Read this patient's Patient resource
patient/Observation.read      -- Read this patient's observations (lab, vital signs)
user/Medication.read          -- Read medication data (practitioner scope)
system/Patient.read           -- Server-to-server (no user in the flow)
```

**Clinical launch context:**
```
launch/patient  -- EHR has selected patient context
launch/encounter  -- EHR has selected encounter context
```

This enables EHR-embedded apps to receive the patient context without re-authentication.

---

## ICD-10 / ICD-11 — Diagnosis Classification

### ICD-10

**Full name:** International Classification of Diseases, 10th Revision
**Owner:** World Health Organization (WHO)
**Editions:**
- ICD-10 (global WHO version)
- ICD-10-CM (US Clinical Modification — used for billing)
- ICD-10-PCS (US Procedure Coding System)

**Code format:** Letter + 2 digits + optional decimals (A00.0 through Z99.89)

**Refresh cadence:** WHO updates annually (October 1 for US ICD-10-CM); data teams must validate against quarterly releases

**MDM rules:**
- Drug Master: no ICD-10 codes
- Diagnosis codes in clinical events: always ICD-10 (or ICD-11 where adopted)
- Reference data: ICD-10 code table must be refreshed on WHO release schedule
- Deprecated codes: must be flagged with valid replacement code

### ICD-11

**Released:** 2019 by WHO; countries are migrating from ICD-10
**Key improvements:**
- Digital-native (designed for electronic records)
- Extension codes (modifiers for severity, etiology, etc.)
- Better granularity for rare diseases
- Explicit cross-mapping to ICD-10 provided by WHO

**Architecture implication:** Systems must support BOTH ICD-10 and ICD-11 during transition. MDM Drug/Reference Master must store version and valid_from/valid_to dates.

---

## LOINC — Lab Observations & Clinical Measurements

**Full name:** Logical Observation Identifiers Names and Codes
**Owner:** Regenstrief Institute
**Purpose:** Uniquely identifies clinical observations: lab tests, measurements, survey results, clinical documents

**Code format:** Numeric code + optional suffix (e.g., 2160-0 = Creatinine in serum)

**Key attributes per LOINC code:**
- Component (what is being measured)
- Property (type of quantity — mass, count, etc.)
- Time (point vs. period)
- System (where the specimen comes from — serum, urine, etc.)
- Scale (quantitative, ordinal, nominal)
- Method (optional — specific analytical method)

**Use in MDM:** Reference data domain. LOINC code table maintained as a golden reference record in the Drug/Reference Master. All lab results in clinical systems must map to LOINC codes.

---

## SNOMED CT — Clinical Terminology

**Full name:** Systematized Nomenclature of Medicine Clinical Terms
**Owner:** SNOMED International
**Purpose:** Comprehensive clinical terminology covering: diseases, symptoms, procedures, body structures, organisms, substances

**Coverage:** 350,000+ active clinical concepts (as of 2024)

**Concept structure:**
```
Concept: 73211009
Definition: "Diabetes mellitus (disorder)"
  → IS A: 75934005 "Metabolic disease (disorder)"
  → IS A: 8801005 "Disorder of the endocrine system (disorder)"
```

**Use in MDM:**
- Allergy reactions: allergy entries must use SNOMED CT reaction codes (not free text)
- Procedure codes: clinical procedures cataloged in SNOMED before CPT assignment
- Drug ingredients: active pharmaceutical ingredient mapped to SNOMED substance concepts
- Body site: anatomy references in procedure and condition records

---

## Drug Code Standards

### NDC — National Drug Code (US)

**Owner:** US FDA
**Format:** 10 or 11 digits (Labeler Code + Product Code + Package Code)
**Coverage:** All drugs marketed in the US

**MDM Drug Master rules:**
- NDC must be validated against FDA NDC Directory (downloadable; refreshed monthly)
- Deprecated/discontinued NDCs must be flagged with status = 'INACTIVE'
- NDC is the primary key for US drug master records
- Format standardization: always use 11-digit format (pad with leading zero where needed)

### ATC — Anatomical Therapeutic Chemical (WHO)

**Owner:** WHO Collaborating Centre (Norway)
**Purpose:** Classifies drugs by: organ/system acted on + therapeutic/pharmacological + chemical properties
**Format:** 5-level hierarchical code (e.g., C10AA01 = Simvastatin)

**Use:** International drug classification; global formulary management; cross-country drug comparisons

### RxNorm

**Owner:** US National Library of Medicine (NLM)
**Purpose:** Normalized names for clinical drugs; provides links between NDC, SNOMED drug concepts, and generic/brand names
**Use:** Drug master interoperability between disparate EHR systems; links brand names to generic active ingredients

### ATC vs NDC vs RxNorm

| Standard | Scope | Use case |
|---|---|---|
| NDC | US market; package-level | Dispensing, US drug master, FDA validation |
| ATC | Global; drug class-level | International formulary, population health analytics |
| RxNorm | US; clinical drug level | EHR interoperability, CPOE, CDS alerts |

**MDM rule:** Global Drug Master stores all three codes where available. NDC is authoritative for US; ATC for international.

---

## Procedure Code Standards

### CPT — Current Procedural Terminology

**Owner:** American Medical Association (AMA) — licensed, copyrighted
**Purpose:** Codes for medical, surgical, diagnostic services (US billing standard)
**Format:** 5-character code (numeric or alphanumeric)

**Types:**
- Category I (00100–99499): Standard procedures
- Category II: Performance measurement
- Category III: Emerging technology

**Use in MDM:** Procedure/Service Master. Every clinical procedure in the US must have a CPT code for billing purposes.

### HCPCS — Healthcare Common Procedure Coding System

**Owner:** US CMS (Centers for Medicare & Medicaid Services)
**Purpose:** Extends CPT; adds codes for non-physician services, durable equipment, drugs administered in clinical settings
**Format:** Letter + 4 digits (A0000–V9999)

**Use in MDM:** Extends the Procedure Master for US healthcare; required for Medicare/Medicaid billing.

---

## Integration Protocol Reference

| Protocol | Purpose | Architecture Layer |
|---|---|---|
| HL7 FHIR R4 | Modern REST API for all clinical data exchange | API Gateway; MDM sync |
| HL7 v2 | Legacy messaging (ADT, ORU, ORM messages) | Legacy EHR integration (still 80% of healthcare transactions) |
| DICOM | Medical imaging (X-ray, MRI, CT) | PACS / Imaging systems only |
| IHE Profiles | Integration profiles (PIX for MPI, PDQ for patient query) | MPI federation protocol |
| SMART on FHIR | OAuth 2.0 security layer for FHIR APIs | Authentication / Authorization |
| CDA (HL7 v3) | Clinical Document Architecture (discharge summaries, referral letters) | Document exchange |

**Architecture note for MDM:** HL7 v2 ADT (Admission-Discharge-Transfer) messages are still the primary patient event stream from most hospital EHR systems. The MDM integration layer must consume v2 ADT messages AND publish/consume FHIR R4. A translation layer (integration engine: Mirth Connect, Azure API for FHIR, Rhapsody) bridges these.

---

## Healthcare-Specific MDM Entities — Standards Mapping

| MDM Entity | Primary Standard | Secondary Standards | Validation Source |
|---|---|---|---|
| Patient Master | FHIR Patient resource | ISO/IEC 27799, HIPAA | MPI matching |
| Physician / Provider | FHIR Practitioner + NPI | DEA (controlled substances) | NPPES NPI Registry |
| Hospital / Facility | FHIR Organization + NPI | Joint Commission accreditation | CMS Certification |
| Drug / Medication | NDC (US) / ATC (global) | RxNorm, SNOMED substance | FDA NDC Directory; WHO ATC |
| Lab Test / Observation | LOINC | SNOMED | Regenstrief LOINC DB |
| Diagnosis | ICD-10-CM / ICD-11 | SNOMED CT | WHO / CMS |
| Procedure | CPT / HCPCS | SNOMED procedure | AMA; CMS |
| Medical Device / Equipment | UDI (FDA) | ISO 15223 | FDA GUDID database |
