# Command: /discover-client

## Purpose
Structured intake for a new data architecture client. Runs a 20-question interview that produces a `client_context` object — the foundation every downstream command depends on. Without this, all architecture output is a guess.

**Run this FIRST. Always. Before any architecture work begins.**

## How to Run This Command

Present these questions to the client (or infer from any briefing document they provide). You do not need to ask all 20 in sequence — extract answers from whatever context is available, then ask targeted follow-ups for anything missing.

---

## The 20 Intake Questions

### Organisation Profile (Questions 1-5)
1. **What does your organisation do?** (not the industry label — what specific value do you deliver and to whom?)
2. **How large are you?** (revenue, headcount, number of sites/locations, number of customers/patients)
3. **What is your primary data asset?** (the data that, if lost or wrong, would cause the most harm or opportunity cost)
4. **How long has your organisation existed?** (greenfield vs legacy — age drives technical debt expectations)
5. **Who is the executive sponsor of this data initiative?** (CDO, CIO, CEO — determines authority and budget access)

### Current Data State (Questions 6-10)
6. **What data systems do you currently run?** (list EHR vendors, cloud providers, BI tools, databases, data warehouses)
7. **Where is your data stored today?** (on-prem, cloud, hybrid — and which cloud provider if any)
8. **Do you have a data warehouse or data lake today?** (if yes: what tool, how mature, who uses it)
9. **How is data quality managed today?** (manual checks, ad-hoc, no formal process — be honest)
10. **Do you have any production ML or AI models today?** (if yes: what models, how deployed, how monitored)

### Burning Platform (Questions 11-14)
11. **What is the single biggest problem data is causing RIGHT NOW?** (the pain that created urgency for this engagement)
12. **Is there a hard deadline or external pressure?** (regulatory audit, board commitment, contract expiry, competitive threat)
13. **What happens if nothing changes in 12 months?** (quantify the cost: penalty risk, lost revenue, clinical harm, talent departure)
14. **What has been tried before?** (previous failed data initiatives — understand the scar tissue before recommending similar approaches)

### Strategic Priorities (Questions 15-17)
15. **What are your top 3 business priorities for the next 24 months?** (not data priorities — business priorities)
16. **What does success look like at 12 months?** (specific outcomes, not technology)
17. **What does "good data" mean to your leadership team?** (uncovers hidden requirements and political landmines)

### Constraints (Questions 18-20)
18. **What is the approximate budget envelope?** (rough range is fine: <$1M, $1-5M, $5-20M, $20M+)
19. **What are the regulatory jurisdictions you operate in?** (US, EU, China, India, Brazil — drives compliance architecture)
20. **What internal data team capacity do you have?** (data engineers, scientists, architects, stewards — headcount and skill level)

---

## Red Flags to Probe

When you hear these, dig deeper before proceeding:

| Red Flag Signal | What to Probe |
|---|---|
| "We need a data lake" | Do they know what they'll put in it? Ask for 3 specific use cases with named business owners. |
| "We want AI/GenAI ASAP" | What's the data quality today? AI on dirty data = worse than no AI. |
| "We've tried this before" | Why did it fail? Politics, budget, talent, technology? Same root cause will kill the next attempt. |
| "Our data is already clean" | Define "clean." Ask for the last DQ scorecard. |
| "We don't have a budget yet" | Who approves the budget and what do they need to see? Build the business case first. |
| "We need this in 3 months" | What can realistically be delivered in 3 months that shows value? Set expectations now. |
| "The CIO/CDO just left" | Political transition risk. Who has authority to approve architecture decisions right now? |

---

## Output: Client Context Object

After the intake, populate and return this structured object:

```json
{
  "client_context": {
    "organisation_name": "...",
    "industry": "healthcare | financial-services | manufacturing | retail | other",
    "industry_sub_type": "hospital | pharma | banking | insurance | discrete | process | cpg",
    "scale": {
      "sites": 0,
      "patients_or_customers": 0,
      "data_volume_tb": 0,
      "employees": 0,
      "data_team_fte": 0
    },
    "executive_sponsor": "role title",
    "current_stack": [],
    "cloud_provider": "azure | aws | gcp | on-prem | hybrid",
    "burning_platform": "...",
    "top_3_priorities": ["...", "...", "..."],
    "success_at_12mo": "...",
    "regulatory_jurisdictions": [],
    "budget_range": "...",
    "timeline_pressure": "...",
    "pain_points": [],
    "previous_failed_initiatives": "...",
    "maturity_signals": {
      "has_governed_lakehouse": false,
      "has_mdm": false,
      "has_data_catalog": false,
      "has_production_ai": false,
      "has_genai": false,
      "has_data_products": false,
      "dq_score_estimated": "unknown | low | medium | high"
    },
    "confidence_score": "high | medium | low",
    "missing_information": ["list anything not confirmed in intake"]
  }
}
```

**Confidence score:**
- High: 18-20 questions answered with specifics
- Medium: 12-17 answered; some guesswork
- Low: <12 answered; significant assumptions made — flag to client and re-interview before proceeding

---

## Next Command After This
→ Run `/assess-maturity` with the client_context object
→ DO NOT jump to architecture recommendations until maturity is assessed

## Reference Files
→ `references/client-intake-guide.md`
→ `references/engagement-patterns.md`
