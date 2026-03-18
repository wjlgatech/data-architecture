# Security Architecture Patterns Reference

Core security patterns for the `/security-review` command.

---

## Zero Trust Architecture

### Core Principle

"Never Trust, Always Verify" — every access request, regardless of origin (inside or outside the network), must be:
1. **Authenticated** — prove identity (SSO + MFA)
2. **Authorized** — check permissions (RBAC + ABAC policy)
3. **Validated** — assess risk in context (device health, location, behavior)
4. **Least-privilege** — grant minimum access needed for this specific action

**The shift:** Traditional security assumed trust inside the perimeter. Zero Trust treats every request as potentially hostile — even from a physician's hospital laptop on the hospital Wi-Fi.

### Zero Trust Architecture Diagram

```
[Physician Device]
   ├── Intune MDM enrolled (device health verified)
   └── OS patches current (compliance policy enforced)
         │
         ▼
[Identity Provider — Azure AD B2C / Okta]
   ├── MFA required (push notification / FIDO2 hardware key)
   ├── SSO token issued (15-minute expiry)
   └── Conditional Access evaluated:
         ├── User role: PHYSICIAN
         ├── Device: compliant (Intune)
         ├── Location: US (matches US license)
         ├── Risk score: LOW (no anomaly detected)
         └── → ACCESS TOKEN ISSUED
                   │
                   ▼
[Policy Enforcement Point — Zero Trust Gateway]
   ├── ✅ ALLOW: attending physician, US node, own assigned patient
   ├── ✅ ALLOW: break-glass emergency → any node, FULL audit log + alert
   ├── ✅ ALLOW: data steward → merge workflow access only
   └── ❌ DENY: unusual bulk export (>100 records) → Block + SIEM alert
                   │
                   ▼
[API Gateway — mTLS, rate limiting, DLP scan on response]
   ├── Patient MDM Service   (field-level AES-256 encrypted PHI)
   ├── Clinical FHIR R4 API  (SMART on FHIR OAuth 2.0)
   └── Drug Master Service   (read-only for clinical consumers)
```

### Zero Trust Pillars

| Pillar | Controls | Tools |
|---|---|---|
| **Identity** | SSO, MFA, conditional access, PAM for privileged accounts | Azure AD, Okta, CyberArk, Azure PIM |
| **Device** | MDM enrollment, device compliance policy, app protection | Intune, Jamf |
| **Network** | Network segmentation, microsegmentation, private endpoints | Istio service mesh, Azure Private Link, NSG |
| **Application** | API gateway, policy enforcement, SMART on FHIR OAuth | APIM, Kong, OPA |
| **Data** | Field-level encryption, DLP, pseudonymization, WORM audit | AIP, Azure Purview DLP, Informatica |

---

## Build → Test → Deploy → Operate (DevSecOps)

### PHASE 1: BUILD — Security-by-Design

**Threat Modeling (STRIDE):**
Apply STRIDE to every data flow diagram involving PHI:
- **S**poofing — Can an attacker impersonate a physician to access patient records?
- **T**ampering — Can lab results be modified in transit without detection?
- **R**epudiation — Can a user deny accessing a patient record?
- **I**nformation disclosure — Can PHI be exposed in error messages or logs?
- **D**enial of service — Can the MPI be overwhelmed and make clinical access unavailable?
- **E**levation of privilege — Can a nurse role escalate to admin?

**Secure data model design:**
- PHI fields tagged at schema design time (not retroactively)
- Encryption spec included in DDL: `email VARCHAR ENCRYPTED WITH 'AES-256-GCM' SENSITIVITY 'PHI'`
- No PHI in: log fields, URL parameters, error messages, analytics event names
- Consent_status field required on every table that holds PHI

**No PHI in non-production:**
- All dev, test, staging environments use synthetic data (Synthea for healthcare)
- Production data access blocked at network level for non-prod environments
- CI/CD pipelines cannot promote data from prod to lower environments

**SAST (Static Analysis) in CI Pipeline:**
- Checkmarx / SonarQube / Semgrep for security-focused static analysis
- Rules: SQL injection, hardcoded credentials, insecure deserialization, XXE
- Policy: Critical finding → block merge; High finding → require DGC review within 5 days

**Secret Management:**
- ALL credentials in vault (Azure Key Vault / HashiCorp Vault)
- Zero secrets in: code, config files, environment variables, CI/CD logs
- Secret scanning in git pre-commit hook (gitleaks, truffleHog)
- Automatic rotation policy: API keys every 90 days; encryption keys annually

---

### PHASE 2: TEST — Security Validation

**DAST (Dynamic Analysis):**
- OWASP ZAP or Burp Suite Enterprise run against all APIs
- Scope: every endpoint that processes PHI
- Gate: ANY OWASP Top 10 finding blocks release

**OWASP Top 10 for Healthcare APIs:**
1. Broken access control (A01) — most common: physician accessing other physician's patients
2. Cryptographic failures (A02) — PHI in HTTP vs. HTTPS; weak cipher
3. Injection (A03) — SQL injection via patient search field
4. Insecure design (A04) — no rate limiting on login attempts
5. Security misconfiguration (A05) — debug mode left on in production

**Penetration Testing:**
- Quarterly: internal red team
- Annual: third-party pentest (required by HIPAA §164.306 and GDPR Art. 32)
- Scope must include: authentication bypass, privilege escalation, data exfiltration paths
- Healthcare-specific: MPI manipulation, bulk patient export, break-glass abuse

**PHI De-identification Validation:**
- After every de-identification pipeline run: automated re-identification risk test
- Method: k-anonymity check (every record must be indistinguishable from at least k-1 others)
- Annual: third-party re-identification risk assessment
- HIPAA Safe Harbor: verify all 18 PHI identifiers removed (automated)

---

### PHASE 3: DEPLOY — Secure Infrastructure

**Infrastructure as Code (IaC) + Policy Gates:**
```
Terraform plan → OPA policy check → Checkov scan → Human review (2-person) → Apply
```
- OPA policies enforce: encryption at rest required, private endpoints required, audit logging required
- No manual changes to production: `git blame` must explain every infrastructure state

**Container Security:**
- Base image: hardened from Microsoft MCR or Red Hat UBI (no uncurated images)
- Image scanning: Trivy + Snyk (block on CRITICAL CVEs; review HIGH CVEs before deploy)
- Image signing: Cosign or Notary (only signed images deployable)
- Running as non-root: enforced by Kubernetes admission controller

**Network Architecture:**

```
Internet
  └── WAF + DDoS Protection (Azure Front Door / AWS Shield)
        └── DMZ (API Gateway, Load Balancer)
              ├── Clinical VLAN (EHR, MDM, FHIR APIs)
              ├── Admin VLAN (DGC tools, monitoring, governance)
              ├── Analytics VLAN (de-identified data, reporting)
              └── Management VLAN (infra ops, patching)
                    Each VLAN: East-West traffic firewalled
                    Microsegmentation: Istio service mesh (mTLS enforced)
```

**Immutable Infrastructure:**
- No SSH to production servers
- Golden image pipeline: build → scan → sign → promote (never patch in place)
- Configuration drift detection: AWS Config / Azure Policy

---

### PHASE 4: OPERATE — Runtime Security

**SIEM + SOAR:**

```
Data Sources → SIEM → Correlation Engine → Alert → SOAR Playbook
```

PHI-specific detection rules:
- Bulk export: any API call returning >50 records → alert + throttle
- Off-hours access: PHI access between 02:00–05:00 local time → alert + investigation
- Geographic anomaly: US physician accessing EU node PHI → alert + conditional block
- Credential stuffing: >5 failed logins in 60 seconds → lockout + alert
- Privilege escalation: break-glass invoked outside emergency → SOAR investigate

SOAR automated playbooks:
- PHI bulk export detected → throttle API → notify CISO → create incident ticket
- Break-glass activated → notify DGC → flag for next-day review → notify patient within 24hr
- Malware detected → isolate host → revoke all active sessions → notify CISO

**DLP (Data Loss Prevention):**

All PHI egress paths must be monitored:
- Email: block unencrypted PHI in email body or attachments
- USB/removable media: block PHI copy to removable storage
- API: alert on bulk responses; block unencrypted responses
- Printing: audit trail for PHI print jobs
- Screen capture: alert on PHI screen captures (mobile MAM policies)

**PAM (Privileged Access Management):**
- DBA access to PHI stores: just-in-time (JIT) elevation via CyberArk / Azure PIM
- Elevation window: 4 hours maximum, requires business justification
- Session recording: all DBA sessions to PHI stores recorded and retained 7 years
- Emergency DBA access: CISO approval required; fully audited

---

## End-to-End PHI Encryption Strategy

| Data State | Standard | Key Management |
|---|---|---|
| PHI at rest (database columns) | AES-256-GCM, field-level | Customer-managed keys (CMK) in Key Vault; separate key per regional node |
| In transit (external API calls) | TLS 1.3 (TLS 1.2 minimum floor) | cert-manager; 90-day rotation; certificate pinning for mobile clients |
| In transit (internal microservices) | mTLS | Istio service mesh manages certs automatically |
| Backup storage | AES-256; encrypted before leaving primary DC | Backup-specific key; tested quarterly via restore drill |
| Archive / WORM | AES-256; jurisdiction-specific keys | HSM-backed; keys geo-collocated with data per residency requirement |
| Analytics / de-ID | HMAC-SHA256 (irreversible one-way hash) | Pseudonymization keys stored in SEPARATE vault; never co-located with pseudonymized data |
| Logs | AES-256 | Log key separate from data keys; rotate annually |

**Key hierarchy:**
```
Root CA (Hardware Security Module — on-premises or cloud HSM)
  └── Regional Master Key (per jurisdiction node)
        └── Data Encryption Key (per entity type: patient / drug / financial)
              └── Field-level encryption (per PHI field in database)
```

---

## Healthcare Breach Cost Context

Understanding the stakes drives the architecture decisions:

| Metric | Value | Source |
|---|---|---|
| Average healthcare breach cost | $10.9M | IBM Security Cost of a Data Breach 2024 |
| Patient record value on dark web | $1,000+ per record | Multiple security reports |
| Credit card value on dark web | $5 per card | Comparison baseline |
| Healthcare breaches per year (US) | 700+ | HHS OCR breach portal |
| Most common attack vector | Phishing + credential theft | Verizon DBIR |
| Avg time to identify a breach | 194 days | IBM Security 2024 |
| Avg time to contain a breach | 292 days | IBM Security 2024 |

**Why Zero Trust + MFA eliminates most breaches:** 80% of breaches involve compromised credentials. MFA blocks 99.9% of credential-based attacks. This single control has the highest ROI in healthcare security.
