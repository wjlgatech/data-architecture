# Command: `/security-review`

> Review a system, data flow, or architecture against the Zero Trust + DevSecOps security framework. Produces gap analysis by SDLC phase with risk severity and remediation priority.

## Usage

```
/security-review <system, service, or data flow description>
```

**Examples:**
- `/security-review Patient MDM API — physician access from mobile devices`
- `/security-review Analytics pipeline pulling de-identified data from EU regional node`
- `/security-review New hospital onboarding — connecting EHR to global MDM hub`
- `/security-review Data lake for clinical research — HIPAA de-identified data`

---

## Security Architecture Principles (Always Apply)

**Zero Trust:** Never trust, always verify. Every access request must be:
1. **Authenticated** — who are you? (MFA + SSO)
2. **Authorized** — are you allowed to do this? (RBAC + ABAC policy check)
3. **Continuously validated** — is this request still legitimate? (risk score, anomaly detection)
4. **Least-privilege** — grant only the minimum access needed for the task

**DevSecOps:** Security baked in at every phase — Build → Test → Deploy → Operate

---

## Assessment Framework: 4 SDLC Phases

### Phase 1 — BUILD Security Review

Check that security is designed in, not bolted on:

| Control | Check | Status |
|---|---|---|
| Threat modeling (STRIDE) | Have data flows been threat-modeled? PHI assets in scope? | |
| PHI field tagging | Are PHI fields tagged at schema design time? | |
| Encryption spec in DDL | Is AES-256 column-level encryption specified in data model? | |
| No PHI in dev/test | Are production data access patterns blocked in non-prod? | |
| Synthetic data for dev | Is synthetic data (Synthea/Faker) used for development? | |
| SAST in CI pipeline | Is static analysis (Checkmarx/SonarQube) in the build pipeline? | |
| Secret management | Are all credentials in a vault (Azure Key Vault/HashiCorp)? Zero secrets in code? | |
| Privacy by Design | Data minimization: is only necessary data collected? Default pseudonymization? | |
| Consent field in schema | Does every PHI table have a consent_status field? | |

**Build security score:** X/9 controls passing

---

### Phase 2 — TEST Security Review

Check that security vulnerabilities are caught before deployment:

| Control | Check | Status |
|---|---|---|
| DAST on all APIs | Is OWASP ZAP / Burp Suite run against every API endpoint? | |
| OWASP Top 10 gate | Does any OWASP Top 10 finding block release? | |
| Penetration testing | Is there a quarterly internal pentest + annual third-party pentest? | |
| PHI de-identification validation | Is automated re-identification risk testing run on every de-identified export? | |
| Encryption validation | Is TLS 1.3 verified on all external endpoints? AES-256 at-rest confirmed? | |
| RBAC/ABAC matrix testing | Is every role × data combination tested for correct access/deny? | |
| Privilege escalation testing | Are escalation attempts explicitly tested and validated as blocked? | |

**Test security score:** X/7 controls passing

---

### Phase 3 — DEPLOY Security Review

Check that secure deployments are enforced structurally:

| Control | Check | Status |
|---|---|---|
| Infrastructure as Code | Is all infra defined in Terraform/Bicep? No manual console changes to prod? | |
| IaC security scanning | Are OPA / Checkov / tfsec gates in the IaC pipeline? | |
| Container image scanning | Is Trivy or Snyk scanning container images before deployment? | |
| Only signed images | Are only cryptographically signed images deployed from trusted registries? | |
| Network segmentation | Are Clinical / Admin / Analytics / DMZ VLANs separated with firewall rules? | |
| Microsegmentation | Is service mesh (Istio/Linkerd) enforcing mTLS between microservices? | |
| No SSH to production | Are all production changes made via pipeline (not manual SSH)? | |
| Two-person approval | Is there a 4-eyes approval gate for PHI-bearing system changes? | |
| Default encryption at rest | Is all storage encrypted by default? Customer-managed keys (CMK)? | |

**Deploy security score:** X/9 controls passing

---

### Phase 4 — OPERATE Security Review

Check that runtime security is monitoring and responding:

| Control | Check | Status |
|---|---|---|
| SIEM deployed | Is Microsoft Sentinel / Splunk / equivalent monitoring all PHI access? | |
| SOAR playbooks | Are automated response playbooks defined for PHI anomalies? | |
| DLP on all egress | Is Data Loss Prevention configured on all PHI egress paths (API, email, USB)? | |
| PAM for privileged users | Is CyberArk / Azure PIM enforcing just-in-time for DBA / MDM admin access? | |
| Session recording | Are all DBA sessions to PHI stores recorded? | |
| Immutable audit log | Is PHI access logged immutably (WORM)? Retained ≥7 years? | |
| Vulnerability scanning | Is automated scanning (Qualys/Defender for Cloud) running continuously? | |
| Patch SLA enforced | Critical patches: 24-hr SLA? High patches: 72-hr SLA? | |
| Active-active DR | Active-active across 2 regional DCs per node? RPO <15min, RTO <1hr? | |
| Quarterly DR drills | Are disaster recovery procedures tested quarterly? | |
| Breach notification runbook | Are internal (4hr), GDPR (72hr), HIPAA (60-day), patient (30-day) runbooks documented? | |

**Operate security score:** X/11 controls passing

---

## Encryption Assessment

Verify end-to-end PHI protection:

| Data State | Required Standard | Key Management | Status |
|---|---|---|---|
| PHI at rest (DB) | AES-256-GCM, column-level | CMK in Key Vault; separate key per regional node | |
| In transit (external) | TLS 1.3 minimum | cert-manager; 90-day rotation; pinned for mobile | |
| In transit (internal) | mTLS between all microservices | Service mesh manages automatically | |
| Archive storage | AES-256; jurisdiction-specific keys | HSM-backed; co-located with data per residency | |
| Backups | AES-256; encrypted before leaving DC | Separate backup key; tested quarterly | |
| Analytics export | HMAC-SHA256 one-way pseudonymization | Keys in separate vault; never co-located with data | |

---

## Zero Trust Maturity Assessment

| ZT Pillar | Maturity Level | Gaps |
|---|---|---|
| **Identity** | Verified (SSO + MFA) / Partial / None | |
| **Device** | Verified (MDM + compliance check) / Partial / None | |
| **Network** | Microsegmented + encrypted / VLAN only / Flat | |
| **Application** | Policy enforcement at every API / Some / None | |
| **Data** | Field-level encryption + DLP / Volume-level / None | |

---

### Output Format

```markdown
## Security Review: [System/Data Flow]

### Overall Security Posture: 🟢 STRONG / 🟡 IMPROVING / 🔴 VULNERABLE

### Scores by Phase
| Phase | Score | Critical Gaps |
|---|---|---|
| Build | X/9 (XX%) | [list] |
| Test | X/7 (XX%) | [list] |
| Deploy | X/9 (XX%) | [list] |
| Operate | X/11 (XX%) | [list] |

### Encryption Coverage: [X/6 layers covered]

### Zero Trust Maturity: [X/5 pillars verified]

### Critical Gaps (must fix before go-live)
P1: [Gap] — [Risk] — [Remediation] — [Owner]

### High Priority (fix within 30 days)
P2: [Gap] — [Risk] — [Remediation]

### Highest-Risk Single Gap
[The one control whose absence creates the most catastrophic failure mode]

### Breach Notification Readiness
- Internal (4hr): [Ready/Gap]
- GDPR (72hr): [Ready/Gap]
- HIPAA (60-day): [Ready/Gap]
- Patient (30-day): [Ready/Gap]
```

---

## Security Red Lines (Never Accept These)

| Red Line | Why It's Non-Negotiable |
|---|---|
| PHI in non-production environments | One dev environment breach = full PHI exposure |
| Secrets in source code | Rotatable credentials permanently exposed in git history |
| No MFA for PHI access | 80% of breaches involve credential theft; MFA eliminates most |
| Symmetric encryption keys co-located with data | Encrypted backup + key in same breach = plaintext |
| No immutable audit log | HIPAA/GDPR audit fails; forensics impossible |
| SSH access to production PHI stores | Unlogged, unmonitored privileged access |
| Single point of failure for authentication | Auth service outage = clinical system outage |
