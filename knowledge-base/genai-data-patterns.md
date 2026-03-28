# GenAI Data Patterns — Shared Knowledge Base

**Scope:** Cross-skill reference for Day 5. Foundational GenAI architecture patterns for healthcare data platforms.
**Maintained by:** day5-strategy skill (primary). Referenced by future skills that extend GenAI capabilities.

---

## 1. RAG Architecture Patterns

### 1.1 RAG Pipeline — Standard Healthcare Pattern

```
KNOWLEDGE INGESTION
Clinical Guidelines + De-ID Case Studies + Medical Literature
         │
         ▼ Chunking + Embedding (text-embedding-3-large)
         │
Azure AI Search Vector Store (Clinical Knowledge Index)
         │ + BM25 hybrid search
         │
QUERY-TIME
User Question → PHI Check → Retrieval (top-k) → Augment → Generate → Audit Log
```

**Key design rules:**
- De-identify ALL data before any embedding or LLM call
- Never store raw patient records in vector store — only de-ID knowledge artifacts
- Audit log every query: question, retrieved chunks, model version, response, user_id, timestamp
- Retain audit logs 7 years (HIPAA requirement)

### 1.2 Chunking Strategy for Clinical Content

| Content Type | Chunk Size | Overlap | Rationale |
|---|---|---|---|
| Clinical guidelines (long-form) | 512 tokens | 64 tokens | Preserve context across paragraphs |
| Drug interaction entries | 256 tokens | 32 tokens | Self-contained facts; small context |
| Case study summaries | 768 tokens | 128 tokens | Narrative context matters |
| ICD-10/SNOMED definitions | 128 tokens | 0 tokens | Atomic — no overlap needed |
| Research paper abstracts | 512 tokens | 64 tokens | Single-topic, moderate length |

### 1.3 Hybrid Search Configuration

- **Vector search:** Semantic similarity via cosine distance on embeddings
- **BM25 (keyword):** Exact term matching — critical for medical codes (ICD-10, LOINC, RxNorm)
- **Hybrid weight:** 60% vector / 40% BM25 for clinical Q&A; 30%/70% for code lookup
- **Re-ranking:** By recency (newer guidelines override older) + authority score (NICE > local protocol > unreviewed)

---

## 2. Vector Store Design

### 2.1 Knowledge Source Classification

| Category | PHI Risk | Embedding Required | Update Cadence |
|---|---|---|---|
| Public clinical guidelines (NICE, WHO, CDC) | None | Yes — direct | On publication |
| Medical literature (PubMed abstracts) | None | Yes — direct | Weekly |
| Drug databases (RxNorm, DrugBank) | None | Yes — direct | Weekly |
| Terminology (ICD-10, SNOMED, LOINC) | None | Yes — direct | Annual (code set release) |
| De-ID internal case studies (Safe Harbor) | De-ID verified | Yes — post de-ID | Monthly |
| Internal SOPs and protocols | Requires de-ID | Yes — after de-ID review | On revision |
| **Patient records (ANY form)** | **🚫 NEVER embed** | **NEVER** | **N/A** |

### 2.2 Index Architecture

```
Azure AI Search Index: clinical-knowledge
├── Fields: chunk_id, source, content, embedding (1536-dim),
│           source_date, authority_tier, content_type, phi_flag
├── RBAC: internal-sop-index → newlife-staff-only
│         public-knowledge-index → open to all authenticated users
└── Purge policy: Remove chunks when source guideline superseded
```

**Authority tiers:**
- Tier 1: National/international clinical guidelines (NICE, WHO, CDC, AHA)
- Tier 2: Peer-reviewed literature (PubMed, Cochrane)
- Tier 3: NewLife internal protocols (reviewed + approved)
- Tier 4: Unreviewed internal documents (flagged in response)

---

## 3. LLM Safety for Healthcare

### 3.1 PHI De-Identification Gate

**Non-negotiable rule:** PHI must be removed before ANY external LLM API call.

```
Clinical Text (with PHI)
         │
         ▼
Microsoft Presidio (open source NER-based de-ID)
+ Azure Cognitive Services (Text Analytics for Health)
         │
         ▼
De-ID Validation: Re-run NER on output
Any person/location/date entity remaining → QUARANTINE (don't send to LLM)
         │
         ▼ (Clean — no PHI detected)
Azure OpenAI GPT-4o (with HIPAA BAA)
```

**18 HIPAA identifiers to remove:** Name, geographic data (<3-digit ZIP), dates (except year), phone, fax, email, SSN, MRN, health plan number, account numbers, certificate/license numbers, VINs, device identifiers, URLs, IPs, biometric identifiers, full-face photos, any unique ID.

### 3.2 Approved LLM Services for Healthcare PHI Context

| Service | PHI Allowed | Notes |
|---|---|---|
| Azure OpenAI (with HIPAA BAA signed) | De-ID only | Primary — BAA covers Azure OpenAI endpoints |
| Azure Language Service (Text Analytics for Health) | ✅ Full PHI | HIPAA-compliant Azure service; designed for clinical NER |
| Azure Speech Service (with BAA) | De-ID preferred | On-prem model recommended for ICU dictation |
| OpenAI API (direct) | ❌ No | No HIPAA BAA; PHI prohibited |
| Google Gemini API | ❌ No | BAA situation varies; verify before use |
| Anthropic Claude API (direct) | ❌ No | No HIPAA BAA by default |

### 3.3 Prompt Construction Safety

```python
# Safe prompt construction pattern
def build_clinical_prompt(user_question: str, retrieved_chunks: list,
                           patient_context_deidentified: dict) -> str:
    return f"""
You are a clinical decision support assistant for NewLife Hospital.
Answer ONLY based on the provided clinical guidelines and evidence.
If uncertain, say so explicitly. Never fabricate clinical facts.

CLINICAL GUIDELINES (retrieved):
{chr(10).join(retrieved_chunks)}

PATIENT CONTEXT (de-identified):
Age group: {patient_context_deidentified.get('age_group')}
Relevant labs: {patient_context_deidentified.get('labs_deidentified')}
Current medications: {patient_context_deidentified.get('meds_generic')}

QUESTION: {user_question}

Respond with:
1. Recommended action (based on guidelines cited)
2. Evidence level (strong/moderate/weak)
3. Caveats and when to seek specialist review
"""
```

---

## 4. GenAI Use Case Classification

### 4.1 Approved / Caution / Forbidden Framework

| Use Case | Classification | Governance Gate |
|---|---|---|
| Discharge summary draft (physician reviews) | ✅ Approved | Physician sign-off required before filing |
| ICD-10 coding suggestions (top-3, human confirms) | ✅ Approved | Human coder confirmation |
| Clinical protocol Q&A (RAG-grounded) | ✅ Approved | Citation required in every response |
| Radiology report structuring (de-ID text) | ✅ Approved | Radiologist reviews before filing |
| Medication reconciliation flag | ✅ Approved | Pharmacist confirms before action |
| Differential diagnosis support | ⚠️ Caution | Must show uncertainty; cite evidence; advisory only |
| Prognostic scoring | ⚠️ Caution | Must validate on local cohort; not just training data |
| Autonomous prescribing / dosing | 🚫 Forbidden | Always human pharmacist/physician |
| PHI to external LLM without BAA | 🚫 Forbidden | HIPAA violation — no exceptions |
| Autonomous diagnostic imaging read | 🚫 Forbidden | Class III SaMD — PMA required |
| Auto-write to FHIR without human review | 🚫 Forbidden | Human review gate before any FHIR write |

### 4.2 FDA SaMD Classification for GenAI

- **Class I (Low risk):** GenAI for admin tasks (scheduling, coding suggestions) — general controls only
- **Class II (Moderate risk):** Clinical advisory AI (sepsis risk, discharge summaries) — 510(k) path, special controls
- **Class III (High risk):** Autonomous diagnostic decisions — PMA required; AVOID this classification

**Key design principle:** Keep GenAI advisory (Class II) by always requiring human acknowledgment before clinical action.

---

## 5. Synthetic Data Patterns

### 5.1 Synthetic Data Generation for AI Training

**Why synthetic data:** Train and test AI models without using real patient records. Removes re-identification risk.

**Tools:**
- **Synthea:** Open-source synthetic patient population generator. Produces FHIR R4 output. Free.
- **Azure OpenAI + fine-tuned GPT-4o:** Generate synthetic clinical notes matching real distribution
- **SDV (Synthetic Data Vault):** Statistical models for tabular EHR data (labs, vitals, demographics)

**Validation protocol:**
1. Statistical fidelity: synthetic distribution matches real distribution (KS test, chi-squared)
2. Privacy: membership inference attack test — can attacker identify real patients from synthetic? Must fail.
3. Clinical validity: clinical review of 50 random synthetic records for clinical plausibility

### 5.2 Synthetic Data vs De-ID Data

| Use Case | Synthetic Data | De-ID Data |
|---|---|---|
| AI model training | ✅ Preferred — zero re-ID risk | ⚠️ Acceptable with Expert Determination |
| Algorithm testing | ✅ Yes | ✅ Yes |
| Pharma research sharing | ✅ Safe to share freely | ⚠️ IRB + DUA required |
| Regulatory submission (FDA) | ⚠️ Supplemental only | ✅ Primary evidence |
| Model fairness testing | ⚠️ Risk: synthetic may not preserve demographic bias | ✅ Preferred |

---

## 6. Agentic AI Patterns for Healthcare

### 6.1 Agentic RAG Architecture

```
User Request
     │
     ▼
Orchestrator Agent (Azure AI Foundry / LangChain)
     │
     ├── Tool: FHIR API Query (de-ID patient context)
     ├── Tool: Vector Store Search (clinical guidelines)
     ├── Tool: Drug Database Lookup (RxNorm)
     └── Tool: Lab Reference Range Check
     │
     ▼
Synthesis: Multi-source grounded response
     │
     ▼ (All tool calls logged)
Audit Log → Human physician review → (if accepted) FHIR write
```

**Non-negotiable constraint:** Agentic systems NEVER write autonomously to FHIR or any clinical system. Every write requires explicit human confirmation. Tool calls are logged in full.

### 6.2 Agent Safety Guardrails

- **Scope limiting:** Each agent has a defined tool list; cannot call tools outside its scope
- **Output filtering:** All agent outputs pass through a safety classifier before display
- **Loop detection:** Max 5 tool calls per query; infinite loops terminated and flagged
- **PHI detection on output:** Scan agent output for PHI before returning to user
- **Human escalation trigger:** If agent confidence < threshold, escalate to human specialist

---

## 7. GenAI Governance Framework

### 7.1 GenAI Governance Cadence

| Activity | Frequency | Owner |
|---|---|---|
| Model version audit (which GPT version deployed) | Monthly | MLOps team |
| Hallucination rate monitoring (spot-check responses) | Weekly | Clinical AI Committee |
| Prompt injection testing | Quarterly | Security team |
| PHI leakage audit (scan logs for PHI in responses) | Monthly | Privacy Officer |
| Clinical accuracy review (sample 50 responses/month) | Monthly | Clinical AI Committee |
| Azure OpenAI quota and cost review | Monthly | Platform team |

### 7.2 GenAI Incident Classification

| Severity | Trigger | Response Time | Action |
|---|---|---|---|
| **Critical** | PHI in LLM response or logs | Immediate | Disable GenAI feature; notify Privacy Officer; HIPAA breach assessment |
| **High** | Clinically incorrect advice followed by physician | 1 hour | Root cause analysis; model version rollback if needed |
| **Medium** | Hallucination detected (incorrect guideline cited) | 24 hours | Prompt update; re-validation; notify users |
| **Low** | Response quality degradation (user feedback) | 1 week | Prompt tuning; knowledge index refresh |

### 7.3 Knowledge Index Governance

- **Stale content policy:** Guidelines older than 3 years flagged in responses ("Note: This guideline dates from [year]. Verify current version.")
- **Source authority ranking:** NICE > Cochrane > PubMed > Local protocol
- **Conflict resolution:** When two guidelines conflict, present both with authority scores; do not synthesise a "winner"
- **Retirement workflow:** When a guideline is superseded, old chunks marked `retired=true` and excluded from retrieval within 48 hours of detection

---

*This file is contributed by: day5-strategy skill (primary author). See knowledge-base/README.md for contribution guidelines.*
