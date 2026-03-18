# Reference: Cloud Security Controls for Healthcare

## Zero Trust Architecture (5 Pillars)

### Pillar 1: Identity (Verify Who)

**Azure Services:**
- Azure AD / Microsoft Entra ID
- Multi-Factor Authentication (Authenticator app)
- Conditional Access (risk-based, device-based)

**Controls:**
```
Every access request → Identity verification
  ├─ MFA required (non-negotiable for clinical staff)
  ├─ Device compliance check (Intune)
  ├─ Risk score (<Medium allowed)
  └─ Session timeout (8 hours max)
```

**HIPAA Requirement:** §164.312(a)(2)(i) — Unique user ID + emergency access

### Pillar 2: Device (Verify What)

**Azure Services:**
- Microsoft Intune (device management)
- Microsoft Defender for Endpoint
- Conditional Access device filters

**Controls:**
```
Physician access → Device compliance check
  ├─ Device enrolled in Intune? (MDM)
  ├─ OS patched (Windows 11 latest build)?
  ├─ Antivirus active (Defender)?
  ├─ Full-disk encryption enabled (BitLocker)?
  └─ If non-compliant → block access
```

**HIPAA Requirement:** §164.308(a)(3)(i) — Physical safeguards on endpoints

### Pillar 3: Network (Verify Where)

**Azure Services:**
- Azure Private Link (private connectivity)
- Azure Firewall + NSG (network policies)
- ExpressRoute (hospital connectivity)
- Azure DDoS Protection

**Controls:**
```
PHI services → Network isolation
  ├─ Private Endpoints (no public IP)
  ├─ Network Security Groups (inbound: APIM only)
  ├─ Azure Firewall (stateful, DDoS, WAF)
  ├─ VPN / ExpressRoute (hospital ↔ cloud)
  └─ No PHI on public internet (ever)
```

**GDPR Requirement:** Art. 32 — Encryption in transit (TLS 1.3)

### Pillar 4: Application (Verify How)

**Azure Services:**
- Azure API Management (JWT validation)
- Web Application Firewall (SQL injection, XSS)
- Rate limiting (DDoS mitigation)

**Controls:**
```
API call → Application validation
  ├─ JWT signature verified (Azure AD key)
  ├─ Token not expired (exp claim)
  ├─ Scope validated (patient/*.read required)
  ├─ Rate limit enforced (500 req/min/user)
  ├─ SQL injection blocked (WAF rules)
  └─ Request logged (audit trail)
```

**HIPAA Requirement:** §164.312(a)(2)(ii) — Encryption & decryption mechanisms

### Pillar 5: Data (Verify Value)

**Azure Services:**
- Azure Key Vault (CMK management)
- Always Encrypted (column-level encryption)
- Azure Information Protection (data classification)
- Azure Purview (DLP policies)

**Controls:**
```
Data access → Encryption verification
  ├─ CMK required (not Microsoft-managed)
  ├─ Column-level encryption for PII (Always Encrypted)
  ├─ Classification enforcement (PHI tagged)
  ├─ Data residency validation (country_code match)
  └─ Audit log of all PHI access
```

**GDPR Requirement:** Art. 32(1)(a) — Encryption of personal data

---

## Encryption Strategy

### At Rest (Data stored in cloud)

**Technology:** AES-256 encryption

**Key Management:**
- Customer-Managed Keys (CMK) in Azure Key Vault
- Rotation: Every 90 days
- Separate Key Vault subscription (least privilege)
- HSM-backed (FIPS 140-2 Level 3)

**Services:**
```
ADLS Gen2: CMK (customer-managed)
FHIR DB: CMK + HSM
Backups: Separate CMK, geo-redundant
Secrets: Key Vault only
```

### In Transit (Data moving between services)

**Technology:** TLS 1.3 (minimum)

**Protocol:**
```
Client ─TLS 1.3─► API Management ─TLS 1.3─► FHIR Service ─TLS 1.3─► ADLS
  (Physician App)      (JWT validation)        (Consent)          (Data)
```

**Certificate Management:**
- Auto-renewal via Azure Certificate Manager
- CN validation required
- No self-signed certs (ever)

### In Use (Data being processed)

**Technology:** In-memory encryption (Databricks)

**Guarantee:**
```
Databricks cluster
  ├─ Dedicated compute (no shared nodes with other tenants)
  ├─ Memory encryption at-rest & in-transit
  ├─ Execution-only memory (ephemeral)
  └─ No spillage to disk unencrypted
```

---

## HIPAA Technical Safeguards Mapping

| HIPAA Requirement | Azure Implementation |
|-------------------|----------------------|
| **§164.312(a) — Access Control** | Azure AD RBAC + ABAC + Conditional Access |
| **§164.312(b) — Audit Controls** | Azure Monitor + Log Analytics + Sentinel |
| **§164.312(c) — Integrity** | Delta Lake ACID + checksums + Azure Policy |
| **§164.312(e) — Transmission Security** | TLS 1.3 + Private Link + no public internet |
| **§164.312(e)(2)(i) — Encryption** | AES-256 + CMK + HSM |
| **§164.312(e)(2)(ii) — Decryption** | Azure Key Vault (only authorized users) |
| **§164.308(a)(3)(i) — Physical Safeguards** | Data center security, physical access logs |
| **§164.308(a)(3)(ii) — Environmental** | Climate control, fire suppression (Azure data centers) |

---

## GDPR Article Mapping to Azure Controls

| Article | Requirement | Azure Control |
|---------|-------------|---------------|
| **Art. 5** | Lawfulness, fairness, transparency | Azure AD Conditional Access logging; Purview tagging |
| **Art. 32** | Encryption, pseudonymization | AES-256 + CMK; Safe Harbor de-ID |
| **Art. 33** | Breach notification (72h) | Microsoft Sentinel (incident detection); Azure Defender alerts |
| **Art. 44–49** | Data transfers | Adequacy assessment; SCCs (Standard Contractual Clauses); No transfer to US without SCCs |
| **Art. 6** | Data retention | Lifecycle policies (delete after 7y) |

---

## Security Controls Checklist

### Build Phase (DevSecOps)

- [ ] Code scanning (SAST): Azure DevOps + Defender for DevOps
- [ ] Dependency scanning: Software Composition Analysis (SCA)
- [ ] Container scanning: Microsoft Defender for Containers
- [ ] Infrastructure-as-Code: Bicep / Terraform + Checkov

### Deploy Phase

- [ ] Secrets in Key Vault (no hardcoded credentials)
- [ ] Private Endpoints only (no public IP for PHI services)
- [ ] Network Security Groups: Deny by default, allow explicitly
- [ ] RBAC: Least privilege custom roles (no Owner for humans)
- [ ] Compliance baseline: Azure Policy (HIPAA / NIST 800-53 initiative)

### Operate Phase

- [ ] SIEM: Microsoft Sentinel (threat detection, automation)
- [ ] Log retention: 1 year minimum (HIPAA 6y, GDPR 7y)
- [ ] Threat alerts: Anomalies (bulk PHI export, after-hours access)
- [ ] Vulnerability scanning: Patch management within 7 days
- [ ] Incident response: Playbooks for breach, ransomware, DDoS

---

## Red Lines (Never Accept)

| Red Line | Risk | Consequence |
|----------|------|-------------|
| ❌ Public endpoints for PHI services | DDoS, data breach | HIPAA violation, patient exposure |
| ❌ No MFA for clinical staff | Account compromise | Unauthorized access to patient records |
| ❌ SAS tokens without expiry | Long-lived credentials | Lateral movement if compromised |
| ❌ Logging disabled on FHIR API | Audit trail lost | Cannot prove who accessed patient X |
| ❌ CMK in same subscription as data | Key compromise = data breach | Full decryption possible |
| ❌ Backup not tested (restore untried) | Unrecoverable data loss | RTO = infinity (unacceptable) |
| ❌ No encryption in transit | Wiretapping | PHI exposed on network |
| ❌ Service accounts with Owner role | Privilege escalation | Attacker can delete resources |
| ❌ Multi-cloud without vault sync | Data inconsistency | Patient sees different records in different regions |

---

## Monitoring & Alerting

**Azure Monitor + Log Analytics Queries:**

```kusto
// Alert: Bulk PHI export (>1000 records in 5 min)
AzureHealthDataServices_PhirAudit
| where operation == "GET Patient"
| summarize count() by user_id, bin(timestamp, 5m)
| where count_ > 1000
| alert_on_match

// Alert: After-hours access (<6am or >10pm)
AzureHealthDataServices_PhirAudit
| where hour(timestamp) < 6 or hour(timestamp) > 22
| where operation in ("GET Patient", "GET Observation")
| alert_on_match

// Alert: Access from unusual location (VPN exit differs from baseline)
SigninLogs
| where ResourceDisplayName == "FHIR Service"
| where IPAddress != expected_hospital_vpn_range
| alert_on_match

// Alert: Failed login attempts (brute force)
SigninLogs
| where ResultType == "50058"  // Invalid username/password
| summarize count() by UserPrincipalName, bin(timestamp, 5m)
| where count_ > 5
| alert_on_match
```

**Alert Thresholds:**
- Critical (page on-call): Public endpoint accessed, encryption failure, breach detected
- High (next business day): Unusual login, DLP rule triggered, quota exceeded
- Medium (daily digest): Failed compliance check, outdated patches

---

## Compliance Audit Checklist

**Quarterly:**
- [ ] Review HIPAA technical safeguards (§164.312)
- [ ] Verify CMK rotation (90d cycle)
- [ ] Audit RBAC (remove stale users)
- [ ] Test disaster recovery (restore drill)
- [ ] Check encryption in transit (TLS 1.3 enforced)

**Annually:**
- [ ] Penetration testing (3rd-party)
- [ ] HIPAA compliance assessment
- [ ] GDPR data processing agreement (DPA) review
- [ ] SOC 2 Type II audit
- [ ] Breach risk assessment (BIA)

---

## Summary

**Zero Trust Foundation:**
1. **Identity:** MFA always; Conditional Access (device + risk)
2. **Device:** Intune enrollment + patch compliance
3. **Network:** Private Endpoints, ExpressRoute, no public IP
4. **Application:** JWT validation, rate limiting, WAF
5. **Data:** CMK encryption, audit logging, de-ID enforcement

**Encryption Mandates:**
- At Rest: AES-256 + CMK (never server-managed keys)
- In Transit: TLS 1.3 (never HTTP)
- In Use: Dedicated compute, no shared resources

**Audit Trail:**
- Every PHI access logged (who, what, when, where)
- 90-day review (anomalies, bulk access)
- Retention: HIPAA 6y, GDPR 7y

**Never Compromise:** Public endpoints, no MFA, unencrypted data, untested backups = audit failures + patient harm
