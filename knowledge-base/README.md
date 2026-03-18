# Plugin Knowledge Base

> Cross-skill reference knowledge. Shared across all Day 1–5 skills.

Unlike skill-level `references/` folders (which contain patterns specific to one skill), this knowledge base contains **foundational domain knowledge that all skills need**.

---

## Contents

| File | Topic | Used By |
|---|---|---|
| `healthcare-standards.md` | HL7 FHIR R4, ICD-10/11, LOINC, SNOMED CT, NDC/ATC/RxNorm, CPT/HCPCS | day1, day2, day3+, day4+, day5+ |
| `regulatory-compliance.md` | Global privacy law landscape (GDPR, HIPAA, PIPL, DPDP, PDPA, LGPD) — cross-skill | day2, day3+, day4+, day5+ |
| `data-architecture-principles.md` | The 7 core data architecture principles (from DAS curriculum) | ALL skills |
| `cloud-platform-patterns.md` | Azure service stack, Lakehouse/DW/Lake patterns, Medallion architecture, multi-region topology, Delta Lake, serverless vs provisioned | day3, day4, day5 |
| `analytics-patterns.md` | 6Vs big data framework, Lambda/Kappa/Delta architectures, Apache Spark patterns, MLOps maturity, real-time streaming patterns, clinical NLP patterns, RLS governance, Responsible AI framework, FDA SaMD classification | day4, day5 |
| `genai-data-patterns.md` | *(Day 5 contribution — coming)* | day5 |

---

## How to Reference from a Skill

In any skill's SKILL.md or reference files, cite shared KB content as:

```
→ See: ${PLUGIN_DIR}/knowledge-base/healthcare-standards.md
→ See: ${PLUGIN_DIR}/knowledge-base/regulatory-compliance.md
```

---

## Contribution Guidelines

When a new day's skill introduces knowledge that other skills will need:
1. Extract it into a new file in this folder
2. Add a row to the table above
3. Update all existing skills that should cite the new file
4. PR description must include: "Promotes day-N domain knowledge to shared KB"

**Design principle:** If the same concept would appear in 2+ skill reference files, it belongs here instead.
