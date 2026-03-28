# Plugin Knowledge Base

> Cross-skill reference knowledge. Shared across all Day 1–5 skills.

Unlike skill-level `references/` folders (which contain patterns specific to one skill), this knowledge base contains **foundational domain knowledge that all skills need**.

---

## Contents

| File | Topic | Used By |
|---|---|---|
| `healthcare-standards.md` | HL7 FHIR R4, ICD-10/11, LOINC, SNOMED CT, NDC/ATC/RxNorm, CPT/HCPCS | day1–5, orchestrator |
| `cloud-platform-patterns.md` | Azure service stack, Medallion/Lakehouse/DW/Lake patterns, multi-region topology, Delta Lake, serverless vs provisioned | day3, day4, day5 |
| `analytics-patterns.md` | 6Vs big data framework, Lambda/Kappa/Delta architectures, Spark patterns, MLOps maturity, real-time streaming, clinical NLP, RLS governance, Responsible AI, FDA SaMD | day4, day5 |
| `genai-data-patterns.md` | RAG pipeline patterns, vector store design, LLM safety for healthcare, chunking strategies, PHI de-ID gate, synthetic data, agentic AI guardrails, GenAI governance cadence | day5 |
| `financial-services-patterns.md` | Banking/insurance data patterns, Basel III/IV, AML, BCBS 239, core banking modernization, payments architecture | orchestrator, cross-industry |
| `manufacturing-patterns.md` | Industry 4.0 data patterns, OT/IT convergence, IIoT, digital twin, predictive maintenance, supply chain traceability | orchestrator, cross-industry |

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
