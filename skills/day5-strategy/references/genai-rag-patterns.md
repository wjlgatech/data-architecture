# GenAI & RAG Patterns — Day 5 Reference

## RAG Pipeline Variants

### Standard RAG (for Q&A and knowledge retrieval)
```
Query → Embed query → Vector search → Top-k chunks → Augment prompt → LLM → Response
```
Use when: physician Q&A, clinical protocol lookup, drug interaction check

### Agentic RAG (for multi-step reasoning)
```
Query → Orchestrator → [Tool: FHIR lookup] + [Tool: Vector search] + [Tool: DB query]
      → Synthesise multi-source response → Audit log → Human review → (optional) Write
```
Use when: complex clinical summaries requiring patient context + guideline retrieval

### Batch RAG (for document generation)
```
Structured data → Prompt template → LLM → Draft document → Human review → File
```
Use when: discharge summary generation, research report drafting

## Chunking Quick Reference

| Content Type | Chunk Size | Overlap |
|---|---|---|
| Clinical guidelines (long-form) | 512 tokens | 64 tokens |
| Drug database entries | 256 tokens | 32 tokens |
| Case study narratives | 768 tokens | 128 tokens |
| Code definitions (ICD-10, SNOMED) | 128 tokens | 0 tokens |
| Research abstracts | 512 tokens | 64 tokens |

## LLM Selection for Healthcare

| Task | Recommended Model | PHI Handling |
|---|---|---|
| Clinical Q&A, summarisation | Azure OpenAI GPT-4o (with HIPAA BAA) | De-ID only |
| Clinical NER | Azure Language Service — Text Analytics for Health | PHI allowed (Azure service) |
| Embeddings | Azure OpenAI text-embedding-3-large | De-ID only |
| Speech-to-text | Azure Speech Service (medical vocabulary) | On-prem for ICU; cloud with BAA |
| Code generation (pipelines) | Azure OpenAI GPT-4o | No PHI in code generation |

## PHI De-ID Stack

```
Input text (may contain PHI)
    │
    ▼
Microsoft Presidio (open source)
    + Azure Cognitive Services Text Analytics for Health
    │ Removes: Name, DOB, MRN, address, dates (except year),
    │          phone, email, geographic <3-digit ZIP, 12 other HIPAA identifiers
    │
    ▼
Re-validation: Run NER on de-ID output
    If any person/location/date entity detected → QUARANTINE → do not send to LLM
    │
    ▼ (Clean)
Azure OpenAI (HIPAA BAA signed)
```

## Vector Store Configuration (Azure AI Search)

```json
{
  "index_name": "clinical-knowledge",
  "fields": [
    {"name": "chunk_id", "type": "string", "key": true},
    {"name": "source", "type": "string", "filterable": true},
    {"name": "content", "type": "string", "searchable": true},
    {"name": "embedding", "type": "vector", "dimensions": 1536, "algorithm": "HNSW"},
    {"name": "source_date", "type": "datetime", "filterable": true, "sortable": true},
    {"name": "authority_tier", "type": "int", "filterable": true, "sortable": true},
    {"name": "content_type", "type": "string", "filterable": true},
    {"name": "phi_flag", "type": "boolean", "filterable": true}
  ],
  "scoring_profiles": [
    {
      "name": "recency_authority",
      "text": {"weights": {"content": 1.5}},
      "functions": [
        {"type": "freshness", "fieldName": "source_date", "boost": 2, "interpolation": "linear"},
        {"type": "magnitude", "fieldName": "authority_tier", "boost": 3, "interpolation": "linear", "magnitude": {"boostingRangeStart": 1, "boostingRangeEnd": 4, "constantBoostBeyondRange": false}}
      ]
    }
  ]
}
```

## Hallucination Prevention Checklist

- [ ] Every clinical claim must cite a specific source chunk (retrieved, not hallucinated)
- [ ] Prompt includes explicit instruction: "If information is not in the provided guidelines, say 'I don't have information on this'"
- [ ] Uncertainty language enforced: "Based on available evidence..." not "The answer is..."
- [ ] Clinical accuracy spot-check: 50 responses/month reviewed by clinical committee
- [ ] Hallucination rate tracked as a KPI: target <2% on spot-check sample

## Audit Log Schema

```sql
CREATE TABLE genai_audit_log (
    audit_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp        TIMESTAMP NOT NULL,
    user_id          VARCHAR NOT NULL,           -- physician or analyst ID (no PHI)
    user_role        VARCHAR NOT NULL,
    query_text       TEXT NOT NULL,              -- de-ID query (verify before logging)
    retrieved_chunks JSONB,                      -- chunk IDs + source references
    model_name       VARCHAR NOT NULL,           -- e.g., gpt-4o-2024-11-20
    model_version    VARCHAR NOT NULL,
    response_text    TEXT NOT NULL,              -- de-ID response (scan before logging)
    phi_scan_passed  BOOLEAN NOT NULL,           -- was PHI scan clean?
    latency_ms       INTEGER,
    feedback         VARCHAR,                    -- 'accepted' | 'dismissed' | NULL
    dismiss_reason   TEXT                        -- if physician dismissed the response
);
-- Retention: 7 years (HIPAA)
-- Access: restricted to Clinical AI Committee + Privacy Officer
```
