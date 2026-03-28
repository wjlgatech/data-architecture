# Stakeholder Translation Patterns — Orchestrator Reference

## The Core Insight
Architecture never gets implemented by the person who understands it best. It gets implemented by the person who approved the budget — and that person speaks a completely different language. Translation is not dumbing down; it's precision re-targeting.

---

## Translation Matrix by Topic

### Topic: "We need a Medallion Lakehouse"

| Stakeholder | What to Say |
|---|---|
| CTO | "Medallion (Bronze/Silver/Gold) gives us immutable raw data, governed clean data, and analytics-ready data in three layers. Delta Lake ACID transactions ensure PHI integrity. We chose this over a traditional DW because it handles unstructured clinical data (DICOM, notes) that SQL can't." |
| CFO | "This is the infrastructure that prevents a $4M HIPAA breach and enables $10M in research revenue. The alternative is continuing to manage patient data in disconnected spreadsheets, which is both a liability and a missed opportunity." |
| CMO | "Your physicians will see a single, complete patient view across all our systems — no more hunting across 5 different screens. It's the foundation for the sepsis alerts and discharge summaries that save their time." |
| CISO | "Immutable Bronze layer means we have an unalterable audit trail of every data ingestion — forensic evidence if there's a breach. PHI never touches the Gold layer without passing de-ID verification." |
| Board | "We're building the data foundation that enables AI-driven clinical outcomes and research partnerships. Think of it as the operating system — everything the organisation wants to do with data runs on top of it." |

### Topic: "We need de-identification before GenAI"

| Stakeholder | What to Say |
|---|---|
| CTO | "Presidio (Microsoft open-source NER) + Azure Text Analytics for Health removes 18 HIPAA identifiers before any LLM call. We re-run NER on the output to catch leakage. Azure OpenAI is the only external LLM we'll use — it has the HIPAA BAA signed." |
| CFO | "If one physician uses ChatGPT with a real patient note, that's a potential $100K-$1.9M OCR fine per incident, plus mandatory breach notification. The de-ID pipeline costs $50K to build and prevents that exposure permanently." |
| CMO | "Your patients' names, dates, and identifiers are never sent to any AI. The AI only sees clinical patterns — not who the patient is. This is how we use AI safely in healthcare." |
| CISO | "This closes HIPAA §164.312(b) (audit controls), §164.312(e) (transmission security), and §164.306 (administrative safeguards). Every AI call is logged. PHI scan runs on output before it reaches the physician." |
| Board | "We've designed every AI system to be HIPAA-compliant from the ground up. Patient data privacy is protected at the architectural level, not as an afterthought." |

### Topic: "We need an MDM / golden record for patients"

| Stakeholder | What to Say |
|---|---|
| CTO | "Probabilistic MPI matching at 200M patient scale — Jaro-Winkler similarity on name variants, DOB fuzzy match, address normalisation. Output: golden patient record in FHIR Patient R4. Match AUROC target: >0.95." |
| CFO | "Right now, the same patient appears under 6 different IDs across 300 hospitals. We're billing incorrectly, missing readmissions in our quality metrics, and our research datasets have duplicates that invalidate results. MDM fixes all of this." |
| CMO | "A physician treating a patient at Hospital A can see that patient's complete record — including the surgery done at Hospital B last year. No more clinical decisions made on incomplete information." |
| CISO | "The golden record is access-controlled by facility and role. A physician in Germany can only see their patients. The Group CDO can see de-ID aggregate. This is our GDPR data minimisation principle in practice." |
| Board | "We eliminate the risk of treating a patient based on incomplete history. And we enable research: 200M unique patient profiles instead of 1.2B fragmented records." |

---

## Financial Translation Formulas

### Converting Architecture to ROI (CFO Language)

**Formula 1: Clinical Quality ROI**
```
Sepsis alert 6 hours earlier:
  → Mortality reduction X% × (annual sepsis cases × mortality rate × wrongful death liability)
  → Conservative estimate: $500K-$5M per preventable death
  → At 10 preventable deaths/yr across 300 hospitals: $5M-$50M risk avoided
```

**Formula 2: Operational Efficiency ROI**
```
Physician time saved: 30 min/day × 5,000 physicians × 250 working days
  = 625,000 hours/yr saved
  = $125M in physician time (at $200/hr blended)
  → Capture rate: 20% realistic = $25M productivity value
```

**Formula 3: Revenue Generation**
```
ICD-10 coding accuracy: 3% improvement × average code value × annual encounters
  = At $200/code × 3M encounters × 3% = $18M additional captured revenue

Research data licensing: 5 pharma partners × $2-4M/yr per partner
  = $10-20M/yr (requires de-ID platform — no platform, no deals)
```

**Formula 4: Risk Avoidance**
```
HIPAA breach: 12% probability/hospital/yr × $4-11M per breach × 300 hospitals
  = $144M-$396M expected loss across portfolio (undiscounted)
  → Platform reduces breach probability by 80% → $115M-$317M risk mitigation
```

---

## Resistance Pattern Responses

### "We can't afford this right now"
**Translation:** "I understand. Let's look at what you can't afford NOT to do. The HIPAA breach your current architecture makes likely costs more than Year 1 of this platform. And the research revenue you're not capturing funds itself. What would make a $3M Year 1 investment feel like the right risk?"

### "Our team can build this internally"
**Translation:** "Your team can absolutely contribute significantly — and their domain knowledge is irreplaceable. Where we add value is in the architecture patterns that took us 10 healthcare engagements to learn: the FHIR edge cases, the HL7 v2 dialect variations, the HIPAA audit trail schema. We're not replacing your team — we're giving them a proven blueprint and training them on it."

### "We need results in 90 days"
**Translation:** "In 90 days, we can have [one specific deliverable: sepsis dashboard / first golden record / first FHIR endpoint] in production. That's enough to demonstrate value and unlock the next phase of budget. What we cannot do in 90 days is build the entire platform — and we shouldn't try. What specific outcome at 90 days would feel like success to your board?"

### "Our CIO says we should use [different technology]"
**Translation:** "Let's look at that objectively. [Technology X] has strengths in [area]. Our recommendation of [Technology Y] is driven by [specific clinical compliance requirement / scale requirement / vendor support for HIPAA BAA]. If [Technology X] can address [specific concern], it may be the right choice. Can we schedule a technical review with your CIO to work through the decision criteria together?"

---

## Quick Reference: Stakeholder Hot Buttons

| Stakeholder | Hot Button (triggers engagement) | Cold Button (triggers resistance) |
|---|---|---|
| CFO | Payback period < 18 months; risk quantified in dollars | "Investment" without ROI; vague "strategic value" |
| CMO | Patients helped; physician time saved; safety improved | Technology for its own sake; "data platform" with no clinical outcome |
| CISO | Compliance gap closed; audit trail; vendor certifications | New attack surface; new vendor without HIPAA BAA; rushed timelines |
| CTO | Clean architecture; ADRs; no vendor lock-in; scalable | "Trust us" without documentation; black boxes; unmaintainable code |
| Board | Strategic moat; clear accountability; quarterly milestones | Multi-year programmes with no early proof points; no named executive owner |
| Clinician | Saves time; supports (not replaces) my judgment; patient safety | More clicks; another system to log into; "AI will replace doctors" framing |
