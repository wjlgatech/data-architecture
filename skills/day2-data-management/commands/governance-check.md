# Command: `/governance-check`

> Evaluate a data asset or domain against the governance framework. Returns a governance maturity score (1–5) with gap list and prioritized remediation actions.

## Usage

```
/governance-check <domain or data asset description>
```

**Examples:**
- `/governance-check Patient Master — NewLife Hospital`
- `/governance-check Analytics data lake — financial services`
- `/governance-check Customer data domain before GDPR audit`

---

## Governance Maturity Model (1–5)

| Level | Label | What it means |
|---|---|---|
| 1 | **Ad Hoc** | No policies, no owners, no monitoring. Data governance is informal or nonexistent. |
| 2 | **Defined** | Policies exist on paper. Some data owners named. DQ measured inconsistently. |
| 3 | **Managed** | Owners and stewards named. DQ monitored. Policies enforced for most critical entities. |
| 4 | **Measured** | DQ SLAs formally tracked. RACI clear. Automated monitoring. Audit trail complete. |
| 5 | **Optimized** | Governance drives continuous improvement. DQ incidents reduce over time. Regulatory audit-ready. |

---

## Step-by-Step Assessment

### Check 1 — Data Ownership

| Question | Scoring |
|---|---|
| Is there a named Business Data Owner (not IT)? | +1 |
| Does the owner actively review DQ scorecard monthly? | +1 |
| Are Data Stewards named per entity? | +1 |
| Is there a RACI for key governance activities (merge, erasure, breach)? | +1 |
| Is ownership documented in the metadata catalog? | +1 |

**Anti-pattern:** "The data team owns the data" — no. A business domain lead (CMO, CFO, CMIO) must be accountable. IT implements; business owns.

---

### Check 2 — Data Classification

Every data asset must have one of four sensitivity levels assigned:

| Level | Definition | Examples | Access implications |
|---|---|---|---|
| **Public** | Intentionally shareable externally | Reference codes, public datasets | Open; no restrictions |
| **Internal** | Business use only | Operational reports, KPIs | Authenticated employees |
| **Confidential** | PHI, PII, financial data | Patient records, customer data | RBAC + ABAC + encryption |
| **Restricted** | Highest sensitivity | Biometric data, mental health, genomics | Need-to-know, enhanced audit |

**Check:** Is classification metadata stored on every dataset/entity? Is it enforced automatically (not just documented)?

---

### Check 3 — Access Control Model

Assess both layers:

**RBAC (Role-Based):**
- Are standard roles defined? (Physician, Nurse, Administrator, Steward, Analyst, Patient)
- Does each role have explicit: what data they can access + what operations they can perform?
- Are break-glass emergency access roles defined with automatic audit triggers?

**ABAC (Attribute-Based):**
- Are access decisions conditioned on data attributes? (jurisdiction, data_classification, patient_consent_status)
- Example: Physician role + EU jurisdiction → EU Regional Node access only
- Can access policies be updated without code changes?

**Evaluate:**
- [ ] Role matrix documented and reviewed in past 12 months
- [ ] ABAC policies implemented in policy engine (OPA, Azure AD Conditional Access, etc.)
- [ ] Break-glass access: automatic logging + next-day review + patient notification
- [ ] Privileged access (DBA, MDM admin): PAM solution in place (CyberArk, Azure PIM)
- [ ] Access reviews conducted quarterly (certify who has what access)

---

### Check 4 — DQ SLAs and Monitoring

| Item | Check |
|---|---|
| Are DQ thresholds defined per entity per dimension? | |
| Is DQ monitoring automated (not just manual spot-checks)? | |
| Are DQ incidents generated automatically when threshold breached? | |
| Is there a steward SLA for DQ incident resolution (5 business days)? | |
| Is DQ scorecard reviewed at the DGC monthly? | |
| Are DQ trends tracked over time (improving/degrading)? | |

---

### Check 5 — Regulatory Compliance Posture

| Regulation | Check |
|---|---|
| GDPR | Consent DB with attribute-level granularity? Right-to-erasure workflow implemented? DPO appointed? |
| HIPAA | BAA registry for all US data processors? PHI de-identified for analytics (18-field Safe Harbor)? |
| Data Residency | jurisdiction_code on every PHI record? Routing enforced at architecture level (not policy)? |
| Breach Response | Notification runbook documented? Internal 4-hr / GDPR 72-hr / HIPAA 60-day SLAs defined? |
| Audit Trail | PHI access logged immutably? Retention ≥7 years? Tamper-evident? |

---

### Check 6 — Metadata Catalog Coverage

| Item | Check |
|---|---|
| Is every data asset registered in a metadata catalog? | |
| Does each asset have: owner, steward, classification, source system? | |
| Is data lineage documented (where did this data come from)? | |
| Is the business glossary maintained (definitions of key terms)? | |
| Are retention policies attached to datasets as metadata? | |
| Is the catalog searchable by data stewards and analysts? | |

---

### Check 7 — Governance Process Maturity

| Process | Status |
|---|---|
| New data asset onboarding process (classification + owner assignment before go-live) | |
| MDM merge/unmerge approval workflow | |
| Data access request and provisioning process | |
| Privacy impact assessment (PIA) for new data uses | |
| Third-party data sharing agreements and DPA tracking | |
| Annual governance policy review | |

---

### Output Format

```markdown
## Governance Assessment: [Domain/Asset Name]

### Maturity Score: [X/5] — [Label]

### Scores by Domain
| Area | Score | Status |
|---|---|---|
| Data Ownership | X/5 | 🟢/🟡/🔴 |
| Data Classification | X/5 | |
| Access Control | X/5 | |
| DQ Monitoring | X/5 | |
| Regulatory Compliance | X/5 | |
| Metadata Coverage | X/5 | |
| Governance Processes | X/5 | |

### Critical Gaps (P1 — must fix before regulatory audit)
1. [Gap] → [Required action] → [Owner] → [Timeline]

### Important Gaps (P2 — fix within 90 days)
...

### Recommended Improvements (P3 — roadmap items)
...

### Highest-Risk Governance Gap
[The single gap most likely to cause a regulatory fine or patient safety event]
```
