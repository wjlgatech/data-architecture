# Board Deck Outline — Data Architecture Engagement
*Executive Presentation Template*

---

**Document:** Board / Executive Presentation
**Client:** [Client Organisation Name]
**Engagement:** [Engagement Name]
**Version:** 1.0
**Date:** [Date]
**Presented by:** [Consultant Name / Firm]
**Audience:** Board of Directors | Executive Committee | C-Suite

---

## Presentation Philosophy

Board decks for data architecture engagements should follow one rule above all others:
**Every slide answers "So what?" for a non-technical executive.**

- No architecture diagrams without a business outcome translation
- No technical jargon without a plain-language definition
- Every number should answer "what does this mean for us?"
- Total slides: 12-18. Never more. Boards don't read decks — they scan them.

---

## Slide Structure

---

### SLIDE 1: Cover

**Title:** [Organisation Name] Data Architecture
**Subtitle:** [Quarterly Update | Investment Decision | Phase [X] Review]
**Date:** [Date]
**Presenter:** [Name, Title]

*Design note: One page, clean. No bullet points. Logo + title + date.*

---

### SLIDE 2: The Problem We're Solving (1 slide)

**Headline:** [One sentence that lands with a CFO.]
*Example: "Our hospitals operate on 47 disconnected systems — it takes 3 days to answer a question that should take 3 seconds."*

**The burning platform** (3 bullets max):
- [Operational pain — quantified if possible]
- [Clinical risk — patient safety or quality of care angle]
- [Regulatory or competitive exposure]

**Why now** (1 sentence):
[What makes this urgent — regulatory deadline, competitive pressure, patient safety incident, growth inflection]

---

### SLIDE 3: Where We Are Today (Current State)

**Headline:** [Honest assessment in plain language]
*Example: "We are in the bottom 25% of our peer group on data maturity."*

**Maturity Scorecard:**

| Capability | Our Score | Industry Benchmark | Gap |
|---|---|---|---|
| Data Infrastructure | [1-5] | [benchmark] | [gap] |
| Data Quality | [1-5] | [benchmark] | [gap] |
| Governance | [1-5] | [benchmark] | [gap] |
| Analytics | [1-5] | [benchmark] | [gap] |
| AI / ML | [1-5] | [benchmark] | [gap] |
| GenAI Readiness | [1-5] | [benchmark] | [gap] |

**One honest sentence about the most critical gap:**
[E.g., "Our data quality score of 2/5 means our AI models are trained on dirty data — making them unreliable for clinical decisions."]

---

### SLIDE 4: What Good Looks Like (Target State)

**Headline:** [What we're building toward, in one concrete sentence]
*Example: "In 18 months, any clinician or executive can ask any question about any patient or hospital — and get a reliable answer in under 60 seconds."*

**Target State Visual (3-column layout):**

| Today | 12 Months | 36 Months |
|---|---|---|
| [Pain point 1] | [Improvement] | [Full capability] |
| [Pain point 2] | [Improvement] | [Full capability] |
| [Pain point 3] | [Improvement] | [Full capability] |

---

### SLIDE 5: Our Approach (The Architecture in Plain Language)

**Headline:** "We are building [X] in [Y] phases over [Z] months."

**Phase Overview (visual timeline):**

```
Phase 0          Phase 1           Phase 2           Phase 3
[date]-[date]    [date]-[date]     [date]-[date]     [date]-[date]
Foundation       First Value       Scale             Full Platform
─────────────    ─────────────     ─────────────     ─────────────
Secure platform  [Use case 1]      [Scale to X       [AI + GenAI
built and        producing         sites]            live]
tested           real value
```

**One sentence per phase on what it delivers for the business:**
- Phase 0: "[Business outcome — e.g., 'No more HIPAA risk from uncontrolled data access']"
- Phase 1: "[Business outcome — e.g., 'Sepsis AI goes live, targeting 15% reduction in ICU mortality']"
- Phase 2: "[Business outcome — e.g., '50 hospitals on platform, $12M in operational savings realised']"
- Phase 3: "[Business outcome — e.g., 'Full clinical AI and GenAI copilot operational across all sites']"

---

### SLIDE 6: The Business Case (Make the numbers do the work)

**Headline:** "This is a [X]× return on invested capital over [Y] years."

**Investment vs. Return:**

| | Year 1 | Year 2 | Year 3 | 5-Year Total |
|---|---|---|---|---|
| **Investment** | $[X]M | $[X]M | $[X]M | $[X]M |
| **Benefits** | $[X]M | $[X]M | $[X]M | $[X]M |
| **Net** | ($[X]M) | $[X]M | $[X]M | $[X]M |

**Key financial metrics:**
- **NPV (5-year, [X]% discount rate):** $[X]M
- **IRR:** [X]%
- **Payback period:** [X] months

**Top 3 value drivers:**
1. [Clinical / operational outcome — quantified]: $[X]M
2. [Efficiency / cost reduction]: $[X]M
3. [Risk avoidance — breach, regulatory, liability]: $[X]M

*Note: Figures are estimates based on [industry benchmarks / pilot data / analogous implementations]. Full sensitivity analysis available on request.*

---

### SLIDE 7: What We've Accomplished (Progress Update)

*[Use for quarterly updates / milestone reviews — skip for initial board approval decks]*

**Headline:** "[X] of [Y] milestones complete. On track / [X] weeks ahead / [X] weeks behind]."

**Milestone Tracker:**

| Milestone | Target | Actual | Status |
|---|---|---|---|
| M0: Kick-off | [Date] | [Date] | ✅ Complete |
| M1: Platform foundation | [Date] | [Date] | ✅ Complete |
| M2: First data flowing | [Date] | [Date] | 🔄 In Progress |
| M3: First data product | [Date] | [Date] | ⏳ Pending |
| M4: Phase 1 close | [Date] | — | ⏳ Pending |

**One honest sentence about any delays and why:**
[E.g., "M2 is 3 weeks behind target due to Epic API scope negotiation — we have a mitigation plan and expect to recover to the original Phase 1 close date."]

---

### SLIDE 8: Risks and How We're Managing Them

**Headline:** "Three risks require Board awareness. None are blocking — each has an active mitigation."

**Top 3 Risks (for board-level only — no more):**

| Risk | Impact if Unmitigated | Mitigation | Status |
|---|---|---|---|
| [Risk 1 — e.g., EHR vendor restricts data export] | [Impact — e.g., Phase 1 delay of 3-6 months] | [Mitigation — e.g., FHIR mandate in new contracts; legal review in progress] | [H/M/L] |
| [Risk 2] | [Impact] | [Mitigation] | [H/M/L] |
| [Risk 3] | [Impact] | [Mitigation] | [H/M/L] |

*Full risk register with [X] items available for the Audit Committee.*

---

### SLIDE 9: The Team (Accountability is visible)

**Headline:** "We have the right team in place."

**Leadership:**
- **Executive Sponsor:** [Name, Title] — accountable for budget and strategic alignment
- **CDO / Data Lead:** [Name, Title] — accountable for platform delivery and governance
- **Principal Architect:** [Name, Firm] — technical architecture and decisions
- **Delivery Manager:** [Name, Firm] — project delivery, risk management, stakeholder reporting

**Team by function:**
- Platform Engineering: [X] FTE
- Data Engineering: [X] FTE
- Governance & Quality: [X] FTE
- Analytics & AI: [X] FTE
- **Total Engaged:** [X] FTE ([X] internal + [X] external)

---

### SLIDE 10: What We're Asking For (Decision Slide)

**Headline:** "We are asking the Board to: [specific decision]"

**Option A — Recommended:**
[What is being recommended + why]
- Investment: $[X]M over [X] months
- Expected outcome: [X]
- Decision required by: [Date]

**Option B — Conservative Alternative:**
[Reduced scope or extended timeline]
- Investment: $[X]M over [X] months
- Trade-off: [What we lose by going conservative]

**Option C — Do Nothing:**
- Cost of inaction: [Regulatory exposure / competitive lag / clinical risk]
- *This is not a recommendation.*

**Recommended decision:** Option [A/B]
**Rationale:** [One sentence]

---

### SLIDE 11: Next 90 Days

**Headline:** "If approved today, here is what happens in the next 90 days."

| Week | Milestone | Owner |
|---|---|---|
| Week 1-2 | [Immediate action] | [Owner] |
| Week 3-6 | [Next action] | [Owner] |
| Week 7-10 | [Milestone] | [Owner] |
| Week 11-13 | [Gate / review] | [Owner] |

**What we need from the Board:**
- [ ] Approval of [Phase X] budget: $[X]M
- [ ] Named executive sponsor with decision authority
- [ ] [Any regulatory or procurement approval]

---

### SLIDE 12: Appendix (Available on Request)

*Do not present in the board meeting — have ready for questions.*

- A1: Full 5-year financial model with sensitivity analysis
- A2: Technical architecture overview (for CTO / CIO questions)
- A3: Full risk register ([X] items)
- A4: Vendor landscape and technology selections
- A5: Team bios and engagement history
- A6: Peer benchmarking data (industry maturity comparisons)
- A7: Regulatory compliance summary (HIPAA / GDPR / [jurisdiction])

---

## Presentation Delivery Notes

**Tone:** Confident, not defensive. Board members are pattern-matching for: do these people know what they're doing? Is this a good bet?

**Timing:** Allocate 20-25 minutes for deck walk-through; 20-30 minutes for Q&A. Never go over 60 minutes total.

**Most common board questions (prepare answers in advance):**
1. "What happens if [key person] leaves?" → Succession answer + process documentation
2. "How does this compare to what [competitor] is doing?" → Peer benchmarking from Appendix A6
3. "What's the single biggest risk?" → Know your top risk cold; don't hedge
4. "Can we do this for less?" → Option B (conservative); be honest about trade-offs
5. "Why can't we just use [vendor X]?" → Your ADR reasoning + build vs. buy analysis

---

*Template version 1.0 — Data Architecture School Plugin*
*Reference: skill-orchestrator/templates/board-deck-outline.md*
