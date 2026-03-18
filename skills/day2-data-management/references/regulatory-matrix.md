# Global Regulatory Compliance Matrix

Reference for the `/lifecycle-plan`, `/design-mdm`, and `/security-review` commands.

---

## Major Privacy Regulations — Quick Reference

| Regulation | Jurisdiction | Effective | Fine (max) | Data Residency | Breach Notification |
|---|---|---|---|---|---|
| **GDPR** | EU / EEA | 2018 | €20M or 4% global revenue | ✅ Yes — EU only | 72hr to DPA; patient: 30d |
| **HIPAA / HITECH** | USA | 1996/2009 | $100K–$1.9M per violation | ✅ BAA required | 60 days; media >500: 60d |
| **PIPL + CSL** | China | 2021 | ¥50M or 5% revenue | ✅ Strict — cannot leave China | 24hr to MIIT |
| **DPDP Act 2023** | India | 2023 | ₹250 crore (~$30M) | Partial | 72hr to CERT-In |
| **PDPA** | Singapore | 2012 | S$1M | No mandatory residency | 3 business days to PDPC |
| **LGPD** | Brazil | 2020 | R$50M or 2% Brazil revenue | No mandatory residency | "Reasonable timeframe" to ANPD |
| **POPIA** | South Africa | 2021 | R10M | No mandatory residency | ASAP to Information Regulator |
| **APPI** | Japan | 2003 (rev 2022) | ¥100M | No mandatory residency | Within "promptly" |
| **Privacy Act** | Australia | 1988 (rev 2023) | A$50M | No mandatory residency | 30 days to OAIC |

---

## GDPR — Key Requirements for Data Architecture

### Data Residency
- Personal data of EU residents must not be transferred outside the EEA without:
  - An **adequacy decision** (UK, Japan, South Korea, Canada have adequacy)
  - **Standard Contractual Clauses (SCC)** for all other countries
  - **Binding Corporate Rules (BCR)** for intra-group transfers

### Lawful Basis for Processing (must be established before data processing begins)
- Consent (Art. 6(1)(a)) — must be freely given, specific, informed, unambiguous
- Contract (Art. 6(1)(b)) — processing necessary for contract with data subject
- Legal obligation (Art. 6(1)(c)) — e.g., mandatory medical record retention
- Vital interests (Art. 6(1)(d)) — emergency medical care without consent
- Legitimate interests (Art. 6(1)(f)) — must not override individual rights

### Individual Rights (must be technically implemented, not just policy)
- **Right of access (Art. 15)**: Respond within 30 days — implement patient self-service portal
- **Right to erasure (Art. 17)**: Pseudonymize PHI when deletion conflicts with retention law
- **Right to portability (Art. 20)**: Export patient data in machine-readable format (HL7 FHIR)
- **Right to restrict processing**: Implement processing_restricted flag in consent DB

### Consent Architecture Requirements
- Granularity: separate consent per purpose (treatment / billing / research / marketing)
- Temporal: consent_start_date + consent_expiry; auto re-consent on expiry
- Withdrawal: one-click withdrawal cascades to all downstream systems within 24 hours
- Audit: immutable log of every consent action (who, when, which version, which channel)
- Multi-language: consent forms in user's language (90+ for global healthcare)

---

## HIPAA — Key Requirements for Data Architecture

### Protected Health Information (PHI) — 18 identifying fields
1. Names, 2. Geographic subdivisions smaller than state, 3. Dates (except year), 4. Phone numbers, 5. Fax numbers, 6. Email addresses, 7. SSN, 8. Medical record numbers, 9. Health plan beneficiary numbers, 10. Account numbers, 11. Certificate/license numbers, 12. VINs, 13. Device identifiers and serial numbers, 14. URLs, 15. IP addresses, 16. Biometric identifiers, 17. Full face photos, 18. Any unique identifying number/code

### Safe Harbor De-identification
Remove all 18 fields + any other information that could identify the individual.
After Safe Harbor: data is no longer PHI and HIPAA restrictions lift.
Use for: analytics datasets, research pools, model training data.

### Business Associate Agreements (BAA)
- Required for every vendor / cloud provider that processes PHI
- BAA registry must be maintained (vendor, BAA date, PHI scope, expiry)
- Common BAA holders: cloud providers (AWS BAA, Azure BAA, GCP BAA), analytics tools, EHR vendors

### Technical Safeguards (Required)
- Access controls: unique user identification, emergency access, automatic logoff
- Audit controls: hardware, software, procedural mechanisms for activity in PHI systems
- Integrity: protect PHI from improper alteration or destruction (WORM)
- Transmission security: encryption of PHI in transit (TLS 1.3)

---

## China PIPL + CSL — Special Considerations

### Why China Requires Special Architecture

China's Personal Information Protection Law (PIPL) + Cybersecurity Law (CSL) + Data Security Law (DSL) together create requirements that effectively prohibit cross-border transfer of most sensitive personal data:

- **Critical Information Infrastructure (CII)**: Healthcare is classified as CII in China → data must stay in China
- **Government security assessment required** for any cross-border transfer of "important data" (includes health data)
- **Local storage mandate**: CII operators must store personal information and important data generated in China within China
- **Effective prohibition in practice**: Security assessment takes 6–12 months; rarely approved for PHI

### Architecture response:
- China gets its **own sub-node** — effectively air-gapped from the global hub for PHI
- The Global MDM Hub can receive pseudonymized Chinese patient IDs (de-identified crosswalk only)
- Chinese node operates under China-specific system with local consent management
- Chinese node uses localized cloud: Alibaba Cloud / Tencent Cloud / Huawei Cloud (domestic only)

---

## Healthcare Record Retention by Jurisdiction

| Country | Adult Records | Paediatric | Special Categories | Notes |
|---|---|---|---|---|
| 🇺🇸 USA | 6 years (HIPAA) | Until age 19 + 6yr | Medicare: 10yr | State laws may require longer |
| 🇬🇧 UK | 8 years | Until age 25 | Maternity: 25yr | NHS guidelines |
| 🇩🇪 Germany | 10 years | Until age 18 + 10yr | Pathology: 30yr | §10 MBO-Ä |
| 🇫🇷 France | 20 years | Until age 28 | — | Code de santé publique |
| 🇨🇳 China | 30 years (inpatient) | Until age 18 + 30yr | — | Health Records Management Regulations |
| 🇮🇳 India | 5–10 years | Until age 18 | Litigation: indefinite | Clinical Establishment Act |
| 🇸🇬 Singapore | 6 years | Until age 21 | — | Private Hospitals Regulation |
| 🇦🇺 Australia | 7 years | Until age 25 | Mental health: varies | State legislation varies |
| 🇧🇷 Brazil | 20 years | Until age 25 + 20yr | — | CFM Resolution |
| 🇿🇦 South Africa | 6 years | Until age 21 | — | National Health Act |
| 🇯🇵 Japan | 5 years | — | — | Medical Practitioners Act |

**Design rule**: Store `jurisdiction_code` + `retention_policy_id` + auto-calculated `retention_expiry_date` as metadata on every record. Never hardcode retention logic per country — use a metadata-driven policy engine that reads these fields.

---

## Consent Cascade on Withdrawal

When a patient withdraws consent, the cascade must complete in 24 hours:

```
Patient withdraws consent (portal / written)
  ↓
Consent DB: update consent_status for affected purposes
  ↓
Event published to consent-change-event-bus
  ↓
Downstream systems subscribe and process:
  ├── MDM Hub: update consent_flags on golden record
  ├── Analytics pool: flag records for de-inclusion from research queries
  ├── Billing system: restrict billing data processing to contractual scope only
  ├── Research registry: remove patient from research cohorts (if research consent withdrawn)
  └── Audit log: immutable record of withdrawal (who, when, scope)
  ↓
Confirmation sent to patient (within 30 days per GDPR Art. 12)
```

---

## Breach Notification Obligations

| Regulation | Internal Escalation | Regulatory Notification | Patient Notification |
|---|---|---|---|
| GDPR | 4 hours to DPO | 72 hours to DPA (if risk to individuals) | Without undue delay (30 days) |
| HIPAA | 4 hours to CISO | 60 days to HHS OCR | 60 days (immediate for >500) |
| PIPL (China) | Immediate to CISO | 24 hours to MIIT | Immediately |
| DPDP (India) | 4 hours to CISO | 72 hours to CERT-In | Board for Data Protection to determine |
| PDPA (Singapore) | 4 hours to CISO | 3 business days to PDPC | "Reasonable time" |
| LGPD (Brazil) | 4 hours to DPO | "Reasonable timeframe" to ANPD | "Reasonable timeframe" |

**Architecture requirement**: Breach notification runbooks must be documented and tested. The 72-hour GDPR window is non-negotiable and starts from the moment the organization becomes aware — not when the investigation is complete.
