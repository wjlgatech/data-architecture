# Command: /design-api-layer

Design FHIR R4 APIs for 24/7 physician access with SMART on FHIR OAuth, SLAs, and regional endpoints.

## 5-Step FHIR API Design

### 1. CHOOSE Standard

**FHIR R4 vs HL7 v2 Decision:**

| Aspect | FHIR R4 | HL7 v2 |
|--------|---------|--------|
| **Standard** | Modern (2019+), JSON/XML | Legacy (1990s), pipe-delimited text |
| **Use by Modern EHRs** | Epic 2021+, newer Cerner | Legacy EHRs, some Cerner versions |
| **RESTful API** | ✅ Native HTTP/REST | ❌ Non-standard (MLLP, SFTP) |
| **Security** | OAuth 2.0, JWT, TLS 1.3 | Legacy auth (often none) |
| **Extensibility** | ✅ Custom extensions | ⚠️ Difficult (Z-segments hacky) |
| **Healthcare AI/ML** | ✅ Normalized (LOINC codes, etc.) | ⚠️ Variable mapping |

**NewLife Hospital Recommendation:**

→ **FHIR R4 as primary** (physician-facing API)
→ **HL7 v2 adapter for legacy EHRs** (transform to FHIR in Databricks)
→ **Hybrid approach:** Modern EHRs → FHIR push directly; Legacy EHRs → ADF transform → FHIR

---

### 2. DESIGN Auth (SMART on FHIR)

**SMART on FHIR OAuth 2.0 Flow:**

```
┌──────────────────────────────────────────────────────────────┐
│ SMART on FHIR Authorization Code Flow                       │
└──────────────────────────────────────────────────────────────┘

Step 1: Physician launches patient app
        ┌─────────────────────────┐
        │  Physician App (Mobile) │
        │  (iOS, Android, Web)    │
        │  Requests patient data  │
        └────────┬────────────────┘
                 │
Step 2: App redirects to FHIR Authorization Endpoint
                 │
        ┌────────▼──────────────────────────────────┐
        │ Azure Health Data Services FHIR           │
        │ Authorization Endpoint                    │
        │ /oauth2/authorize?                        │
        │   client_id=app_id&                       │
        │   scope=patient/*.read&                   │
        │   redirect_uri=app_callback&              │
        │   state=<random>&                         │
        │   launch=<ehr_context>                    │
        └────────┬──────────────────────────────────┘
                 │
Step 3: Redirect to Azure AD for Authentication
                 │
        ┌────────▼──────────────────────────────────┐
        │ Azure AD                                  │
        │ MFA Verification (Authenticator app)      │
        │ Conditional Access (device, location)     │
        └────────┬──────────────────────────────────┘
                 │
Step 4: Azure AD issues authorization code
                 │
        ┌────────▼──────────────────────────────────┐
        │ Physician App                             │
        │ Receives auth_code & state check          │
        └────────┬──────────────────────────────────┘
                 │
Step 5: App exchanges code for token (backend)
                 │
        ┌────────▼──────────────────────────────────┐
        │ POST /oauth2/token                        │
        │ client_id, client_secret, code            │
        └────────┬──────────────────────────────────┘
                 │
Step 6: Azure AD issues JWT access token
                 │
        ┌────────▼──────────────────────────────────┐
        │ JWT Payload (signed by Azure):            │
        │ {                                         │
        │   "sub": "physician_id",                  │
        │   "patient": "patient_id",                │
        │   "scope": "patient/*.read",              │
        │   "exp": <token_expiry>,                  │
        │   "aud": "fhir_service"                   │
        │ }                                         │
        └────────┬──────────────────────────────────┘
                 │
Step 7: App calls FHIR API with Bearer token
                 │
        ┌────────▼──────────────────────────────────┐
        │ GET /fhir/r4/Patient/{id}                 │
        │ Authorization: Bearer <JWT>               │
        └────────┬──────────────────────────────────┘
                 │
Step 8: FHIR Service validates token & enforces scopes
                 │
        ┌────────▼──────────────────────────────────┐
        │ FHIR Service (Azure Health Data Services) │
        │ 1. Verify JWT signature (Azure AD public) │
        │ 2. Check scope: "patient/*.read"? ✅      │
        │ 3. Check patient_id matches sub? ✅       │
        │ 4. Check patient consent (DB lookup)? ✅  │
        │ 5. Return patient record (filtered)       │
        └────────┬──────────────────────────────────┘
                 │
Step 9: Patient record returned to app
        ┌────────▼──────────────────────────────────┐
        │ Physician sees patient data in app        │
        └────────────────────────────────────────────┘
```

**SMART on FHIR Scopes (Permissions):**

```
patient/*.read       → Read all patient resources
patient/Patient.read → Read only Patient resource
patient/Observation.read → Read vitals/labs
patient/MedicationRequest.read → Read medications
user/*.*  → All resources on behalf of user (clinician)
launch    → Context about current patient/encounter
```

**Token Expiry & Refresh:**

- Access token: 1 hour (auto-expire)
- Refresh token: 30 days (rotate on use)
- Session timeout: 8 hours (Conditional Access policy)
- MFA re-auth required every 90 days (Azure AD policy)

---

### 3. MAP Resources

**Core FHIR R4 Clinical Resources for NewLife Hospital:**

| Resource | Maps To | Key Attributes | Update Freq |
|----------|---------|----------------|-------------|
| **Patient** | EHR patient record | identifier (MRN), name, birthDate, address, contact, maritalStatus | On admission |
| **Encounter** | Hospital visit / episode | status (finished, in-progress), class (inpatient, outpatient, ED), period (start, end), reasonCode (ICD-10), subject (Patient ref) | On discharge |
| **Observation** | Lab results, vital signs | code (LOINC), value, unit (UCUM), effectiveDateTime, subject (Patient ref), encounter (ref) | Real-time (streaming) |
| **MedicationRequest** | Drug order | medication (RxNorm code), dosage (dose, frequency), status (active, completed), requester (Practitioner ref), subject (Patient ref) | On order |
| **DiagnosticReport** | Lab/radiology report | code (LOINC), subject (Patient ref), result (array of Observation refs), presentedForm (PDF ref), effectiveDateTime | On sign-off |
| **AllergyIntolerance** | Patient allergy | code (SNOMED CT), criticality (low, medium, high), verificationStatus (confirmed, unconfirmed), subject (Patient ref) | On update |
| **Condition** | Diagnosis / problem | code (ICD-10), clinicalStatus (active, resolved), verificationStatus (confirmed, provisional), subject (Patient ref) | On encounter close |
| **Procedure** | Surgery, clinical procedure | code (SNOMED CT / CPT), status (completed, in-progress), performedDateTime, performer (Practitioner ref), subject (Patient ref) | On completion |

**FHIR Resource Relationships (Graph):**

```
Patient (root)
  │
  ├─ Encounter (patient visits)
  │   │
  │   ├─ Observation (vitals during visit)
  │   ├─ DiagnosticReport (labs during visit)
  │   ├─ MedicationRequest (meds ordered during visit)
  │   └─ Condition (diagnoses associated with visit)
  │
  ├─ AllergyIntolerance (lifelong record)
  │
  └─ Procedure (historical procedures)
```

**Example FHIR R4 Bundle (Physician Query):**

```json
GET /fhir/r4/$everything?patient=12345

Response (200 OK):
{
  "resourceType": "Bundle",
  "type": "searchset",
  "total": 47,
  "entry": [
    {
      "fullUrl": "https://api-us.newlife.health/fhir/r4/Patient/12345",
      "resource": {
        "resourceType": "Patient",
        "id": "12345",
        "identifier": [{
          "system": "urn:oid:1.2.840.113619.6.3",
          "value": "MRN123456"
        }],
        "name": [{"given": ["John"], "family": "Doe"}],
        "birthDate": "1980-01-15",
        "gender": "male",
        "address": [{"city": "Boston", "state": "MA"}],
        "telecom": [{"system": "phone", "value": "617-555-1234"}]
      }
    },
    {
      "fullUrl": "https://api-us.newlife.health/fhir/r4/Encounter/54321",
      "resource": {
        "resourceType": "Encounter",
        "id": "54321",
        "status": "finished",
        "class": {"code": "IMP", "display": "inpatient"},
        "period": {
          "start": "2026-03-01T08:00:00Z",
          "end": "2026-03-03T14:00:00Z"
        },
        "reason": [{
          "coding": [{
            "system": "http://hl7.org/fhir/sid/icd-10-cm",
            "code": "I10",
            "display": "Essential hypertension"
          }]
        }],
        "subject": {"reference": "Patient/12345"}
      }
    },
    ...47 total resources
  ]
}
```

---

### 4. SET SLAs

**FHIR API SLAs (24/7 Physician Access):**

| Metric | Target | Enforcement |
|--------|--------|-------------|
| **Availability** | 99.99% (52 min downtime/year) | Azure SLA + auto-failover |
| **Patient Record P95 Latency** | <300ms | Geo-load-balanced, cached queries |
| **Full Bundle P95 Latency** | <2s | Optimized queries on Gold zone |
| **Token Issue Time** | <100ms | Azure AD cache, HS256 signing |
| **Rate Limit Per Physician** | 500 req/min | Azure API Management throttle |
| **Concurrent Users** | 100K+ physicians | Horizontal scaling via APIM |
| **Data Freshness** | <5 min for streaming data, <1h for batch | Real-time streaming + hourly batch ELT |

**Monitoring & Alerting:**

```
Azure Application Insights + Log Analytics:

Metrics:
  ├─ API response time (P50, P95, P99)
  ├─ Request count (by operation, by region)
  ├─ Error rate (4xx, 5xx)
  ├─ Token generation latency
  ├─ JWT validation time
  └─ Data freshness (last Silver update timestamp)

Alerts:
  ├─ Response time P95 > 500ms → scale FHIR instances
  ├─ Error rate > 0.1% → page on-call
  ├─ Data stale > 2h → check Silver ELT job
  ├─ Throttling active (429s) → scale APIM capacity
  └─ DDoS attack detected → Azure DDoS protection triggered
```

---

### 5. SECURE (Encryption, Rate Limiting, Audit)

**Azure APIM (API Management) Security:**

```
API Gateway Layer:
  │
  ├─ DDoS Protection: Azure DDoS Standard
  │   Detects & mitigates volumetric attacks
  │
  ├─ Web Application Firewall (WAF)
  │   Rules: SQL injection, XSS, command injection, file upload
  │   Mode: Prevention (block, not just log)
  │
  ├─ Rate Limiting: Token bucket algorithm
  │   500 requests/min per physician (rolling window)
  │   Burst: 1000 req/min for 10 seconds (grace period)
  │
  ├─ JWT Validation Policy
  │   1. Verify signature with Azure AD public key
  │   2. Check `exp` claim (expired token → 401)
  │   3. Check `aud` claim (token for FHIR service? → yes)
  │   4. Check `scope` claim (patient/*.read required)
  │
  ├─ Request Logging
  │   Log: method, path, query, headers (sanitized), status, latency
  │   Destination: Log Analytics → Sentinel (anomaly detection)
  │
  └─ Response Transformation
      Remove: Server header (no version leakage)
      Add: X-RateLimit-Remaining (client knows quota)
      Encrypt: Always TLS 1.3 (end-to-end)
```

**FHIR Service Security:**

```
Azure Health Data Services FHIR Service:
  │
  ├─ Private Endpoint (Private Link)
  │   Physician apps connect via private IP, not public internet
  │   No DDoS exposure, no egress charges
  │
  ├─ Network Security Group (NSG)
  │   Inbound: APIM IP only (no direct access)
  │   Outbound: ADLS Gen2 private endpoint only
  │
  ├─ Managed Identity Authentication
  │   FHIR service uses MI to access ADLS (no connection strings)
  │   Role: "Storage Blob Data Reader" (least privilege)
  │
  ├─ Consent Enforcement
  │   Before returning patient record:
  │   1. Check Silver consent table
  │   2. Patient opted-out? → Return empty Observations
  │   3. Log access (who, what, when, why)
  │
  ├─ Column-Level Masking (Sensitive Fields)
  │   Non-treating physician? Mask SSN, address, phone
  │   Log: [AUDIT] Masked fields for user X on patient Y
  │
  └─ Audit Logging → Log Analytics
      Every API call logged:
      {
        "timestamp": "2026-03-18T10:23:45Z",
        "physician_id": "DR123",
        "patient_id": "PT456",
        "operation": "GET Patient",
        "status": 200,
        "latency_ms": 145,
        "ip_address": "203.0.113.45",
        "mfa_verified": true,
        "device_compliant": true,
        "consent_status": "opt-in"
      }
```

---

## Regional Endpoints (Geo-Load Balancing)

**Azure Front Door Topology:**

```
Physician App (global)
  │
  └─ Azure Front Door (global load balancer)
      │ Geo-routes to nearest healthy region
      │ Failover in <60 sec if region down
      │
      ├─ api-us.newlife.health → US FHIR Service (East US + West US, active-active)
      ├─ api-eu.newlife.health → EU FHIR Service (West Europe, primary)
      ├─ api-apac.newlife.health → APAC FHIR Service (Southeast Asia, primary)
      └─ api-me.newlife.health → ME FHIR Service (UAE North)

SLA: 99.99% availability
Failover RTO: <60 seconds
Failover RPO: <5 minutes (data replication lag)
```

---

## Deliverables

1. **FHIR Resource Mapping** (EHR entity → FHIR resource)
2. **SMART on FHIR Authentication Flow** (sequence diagram)
3. **API Endpoint Design** (URLs, HTTP methods, query parameters)
4. **SLA Documentation** (latency, availability, throughput targets)
5. **Azure APIM Configuration** (rate limiting, JWT validation, logging)
6. **Security Architecture** (encryption, audit trail, compliance controls)
7. **Monitoring Dashboard** (Application Insights charts)
