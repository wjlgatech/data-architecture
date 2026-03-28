# Client Intake Guide — Orchestrator Reference

## Purpose
This file provides supporting guidance for running the `/discover-client` command effectively. It covers interview technique, common client patterns, and how to handle incomplete information.

---

## Interview Technique

### The Funnel Approach
Start broad (what does your org do, what's the pain?) → narrow (what systems, what data?) → specific (what's the deadline, what's the budget?). Never start with the budget question — it makes the client defensive before trust is established.

### When to Push Back on Answers
- "Our data is clean" → ask: "What was the last time you ran a DQ audit? What was the failure rate?"
- "We need AI" → ask: "What specific decision or workflow will the AI improve? Who's the business owner?"
- "We've already decided on [technology]" → ask: "What was the evaluation process? What alternatives were considered?" (Don't just accept the technology choice — verify it fits)

### Reading Between the Lines
| What they say | What it often means |
|---|---|
| "We just need a data lake" | They have silos and no integration strategy — deeper problem |
| "Our engineers can build this" | Talent gap; they can start but can't sustain |
| "We need this in 6 weeks" | Political pressure; someone promised something unrealistic |
| "The CIO/CDO is leading this" | Ask: is the CDO new? New CDOs often over-promise in first 90 days |
| "We've tried this twice before" | Something structural is broken — org, politics, or talent |

---

## Common Client Archetypes

### Archetype 1: The Burning Platform
**Signal:** "We have a compliance audit in 60 days" or "We had a breach last year"
**Maturity:** Usually Level 1-2
**What they need:** Governance + security fast; compliance minimum viable
**Pitfall:** Don't use this urgency to skip architecture — urgency is why you need it right

### Archetype 2: The Aspiring Innovator
**Signal:** "We want to be the AI-first hospital/bank/manufacturer"
**Maturity:** Usually Level 2-3 claiming Level 4
**What they need:** Reality check on data quality; sequenced roadmap (DQ before AI)
**Pitfall:** Over-promising GenAI timelines to close the deal; destroys trust when AI fails on dirty data

### Archetype 3: The Scaling Success
**Signal:** "Our pilot worked great, now we need to scale to 300 sites"
**Maturity:** Level 3-4 in pilot; Level 2 elsewhere
**What they need:** Migration playbook; wave design; operating model to sustain at scale
**Pitfall:** Assuming pilot architecture works at 30x scale without revisiting design decisions

### Archetype 4: The Platform Graveyard
**Signal:** "We built a data lake 3 years ago and no one uses it"
**Maturity:** Has infrastructure (Level 3) but governance and adoption failed (Level 1-2 on those dimensions)
**What they need:** Adoption analysis (why doesn't anyone use it?) + governance retro + product-isation
**Pitfall:** Rebuilding the platform instead of fixing governance and adoption

### Archetype 5: The Federated Chaos
**Signal:** "Every department has their own BI tool and no one agrees on the numbers"
**Maturity:** Level 2 — classic shadow BI problem
**What they need:** Enterprise BI governance + single source of truth + KPI standardisation
**Pitfall:** Trying to force centralisation on a federated org — federated + governed is the answer

---

## Information Gap Handling

When you can't get an answer during intake:

| Missing Info | How to Proceed |
|---|---|
| Budget range unknown | Proceed but note in missing_information; ask before SoW |
| Data volume unknown | Estimate based on scale: small org ≈ 1-50TB; mid ≈ 50-500TB; large ≈ 500TB-5PB |
| Current stack unknown | Assume most common for industry: healthcare → Epic or Cerner; banking → on-prem Oracle + Azure |
| Regulatory jurisdictions unclear | Assume strictest applicable: EU → GDPR; US healthcare → HIPAA; both → plan for both |
| Team headcount unknown | Estimate from org size: <500 employees → 2-5 data FTE; 500-5K → 5-20; 5K+ → 20+ |

---

## Client Context Confidence Scoring

**High confidence (18-20 questions answered with specifics):**
Proceed to `/assess-maturity` with confidence

**Medium confidence (12-17 answered):**
Note gaps in `missing_information`; proceed but flag assumptions clearly

**Low confidence (<12 answered):**
Stop. Send back a structured questionnaire. Do NOT produce architecture on this basis.
"I need more information before I can recommend an architecture with integrity. Here are the 8 most critical questions I need answered first."

---

## Context Object Quality Checklist
- [ ] Industry and sub-type confirmed (not inferred)
- [ ] Scale numbers have at least order-of-magnitude accuracy
- [ ] At least 1 burning platform signal identified
- [ ] At least 1 regulatory jurisdiction confirmed
- [ ] Budget range known (even "unknown" is acceptable if noted)
- [ ] maturity_signals populated from available evidence
- [ ] missing_information list populated with what's unknown
