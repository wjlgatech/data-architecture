# Command: /design-genai-architecture

## Purpose
Design a safe, compliant GenAI integration architecture for a healthcare data platform. Outputs a RAG pipeline design, vector store configuration, LLM selection, PHI safety protocol, and governance framework.

## Inputs Required
- **Use case:** What does the GenAI system need to do? (e.g., physician Q&A, discharge summary generation, coding suggestions)
- **Data sources:** What knowledge will the system draw on? (clinical guidelines, internal SOPs, de-ID case studies)
- **PHI exposure level:** Does the use case involve patient-specific context? (yes/no — determines de-ID requirements)
- **Compliance scope:** Which regulations apply? (HIPAA, GDPR, PIPL...)
- **Latency requirement:** Real-time (physician copilot, <2 sec) or batch (report generation, minutes)?

## Output Structure

### 1. Use Case Classification
- FDA SaMD class (I/II/III) — determines regulatory pathway
- Advisory vs autonomous — if autonomous, redesign with HITL gate
- Approved / Caution / Forbidden ruling with rationale

### 2. RAG Pipeline Architecture
- Knowledge ingestion: sources, chunking strategy, embedding model
- Vector store: index design, fields, RBAC configuration
- Query-time flow: PHI check → retrieval → augment → generate → audit
- LLM selection: Azure OpenAI model + HIPAA BAA status

### 3. PHI Safety Protocol
- De-ID method (Presidio + Azure Cognitive Services)
- De-ID validation step (re-NER check)
- What happens on de-ID failure (quarantine, not proceed)
- PHI scan on output before returning to user

### 4. Audit & Governance
- Audit log schema (question, chunks, model_version, response, user_id, timestamp)
- Retention policy (7 years for HIPAA)
- Hallucination monitoring cadence
- Model version governance (who approves LLM upgrades)

### 5. Anti-Patterns Flagged
- Any PHI-in-LLM-without-BAA paths → block and redesign
- Any autonomous clinical write paths → require HITL gate
- Any unvalidated external knowledge sources → flag as Tier 4

## Reference Files
→ `references/genai-rag-patterns.md`
→ `${PLUGIN_DIR}/knowledge-base/genai-data-patterns.md`
→ `${PLUGIN_DIR}/knowledge-base/regulatory-compliance.md`
