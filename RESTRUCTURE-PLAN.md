# Repository Restructure Plan
*Public ↔ Private Split — Data Architecture Consulting OS*

---

## The Strategic Logic

Two repos. Two different jobs. Never merge them.

```
PUBLIC REPO (wjlgatech/data-architecture-school)
  Job: Marketing engine + authority signal + lead generation
  Audience: CDOs, data leaders, engineers, students
  Content: Free curriculum, case studies, examples
  Goal: Drive inbound — CDOs find this → follow Wu → book a call

PRIVATE REPO (wjlgatech/consulting-os) ← NEW, PRIVATE
  Job: Competitive moat + operating system of the consulting practice
  Audience: Wu + approved collaborators only
  Content: skill-orchestrator, industry KBs, templates, test scenarios
  Goal: Enable 90-95% autonomous engagement delivery
```

**Why not make everything private?**
Because the public repo is your $0 marketing budget. Every CDO who searches "FHIR data architecture" or "healthcare data lakehouse" and finds your GitHub is a warm lead. Take that away and you need to spend $50K/month on LinkedIn ads to replace it.

**Why make the plugin private?**
Because the skill-orchestrator + templates is what gives you the 80% margin advantage. If a competitor forks it, they close that gap in 3 months. Your moat is not just the technology — it's the synthesis of domain knowledge + AI automation. That's proprietary.

---

## Step-by-Step Restructure

### Step 1: Create the Private Repo (do this first, today)

```bash
# On GitHub.com:
# Create new repo: wjlgatech/consulting-os
# Visibility: PRIVATE
# Initialize with README

# Clone locally, then copy the private content:
git clone git@github.com:wjlgatech/consulting-os.git
cd consulting-os

# Copy private content from data-architecture-school:
cp -r ../data-architecture-school/skills/ ./
cp -r ../data-architecture-school/knowledge-base/ ./
cp -r ../data-architecture-school/templates/ ./
cp -r ../data-architecture-school/test-scenarios/ ./
cp -r ../data-architecture-school/schemas/ ./

git add -A
git commit -m "chore: initial consulting OS — skill-orchestrator + KB + templates"
git push origin main
```

### Step 2: Clean the Public Repo

Remove the private IP from the public repo. Keep everything that serves as marketing.

**REMOVE from public repo (data-architecture-school):**
```
skills/skill-orchestrator/          ← Core IP — move to private
knowledge-base/financial-services-patterns.md  ← Industry IP
knowledge-base/manufacturing-patterns.md       ← Industry IP
knowledge-base/genai-data-patterns.md          ← move (healthcare-standards stays)
templates/statement-of-work.md      ← move (engagement templates are IP)
templates/board-deck-outline.md     ← move
templates/project-charter.md        ← move
templates/data-architecture-brief.md ← move
templates/engagement-brief.md       ← move
test-scenarios/                     ← move (reveals methodology)
skills/index.json                   ← move (reveals plugin architecture)
```

**KEEP in public repo (data-architecture-school) — these are your marketing:**
```
README.md                           ← rewrite as marketing-facing (below)
examples/newlife-hospital/          ← case study proof (anonymise if needed)
examples/newlife-pharmacy/          ← case study proof
skills/day1-modeling/               ← curriculum content (draws inbound)
skills/day2-data-management/        ← curriculum content
skills/day3-cloud-data/             ← curriculum content
skills/day4-analytics/              ← curriculum content
skills/day5-strategy/               ← curriculum content
knowledge-base/healthcare-standards.md    ← authority content (public)
knowledge-base/regulatory-compliance.md  ← authority content (public)
docs/                               ← architecture documentation
```

### Step 3: Rewrite the Public README as a Marketing Document

The current README says "Data Architecture School." Rewrite it to:

```markdown
# Data Architecture School
**Free 5-day curriculum for data architects and CDOs**

Built by [Wu] — Principal Architect, love12xfuture

---

## What's here

5 days of open-source data architecture curriculum covering:
- Data modeling (Data Vault 2.0, Star Schema, 3NF)
- Data management (MDM, DQ, Governance, HIPAA)
- Cloud data platforms (Azure Medallion Lakehouse, FHIR R4)
- Analytics & AI (MLOps, Clinical NLP, Responsible AI)
- Data Strategy & GenAI (RAG pipelines, Data Products, Operating Model)

Each day includes: frameworks, patterns, decision tools, and a real-world case study
(NewLife Hospital — 300 hospitals, 90 countries, $127M NPV business case).

---

## Working with your own data architecture challenges?

If you're a CDO or health system CIO dealing with:
- Fragmented EHR data across multiple systems
- Regulatory pressure (HIPAA, state mandates) with no data governance
- Board pressure to "do something with AI" but no clean data foundation
- A failed data platform project that needs rescuing

→ [Book a 30-minute discovery call](https://calendly.com/[YOUR_LINK])

---

## Follow the work

YouTube: love12xfuture
LinkedIn: [Wu's profile]
```

### Step 4: Add .gitignore to Private Repo

```gitignore
# consulting-os private repo .gitignore
.env
client-engagements/        # Never commit client data
*.client.md                # Client-specific files
engagements/               # Active engagement working files
```

### Step 5: Access Control on Private Repo

GitHub settings for `consulting-os`:
- Default branch: `main`
- Branch protection: require PR review before merging (even as solo founder — discipline matters)
- Collaborator access: invite only via Settings → Collaborators
- Secret scanning: enabled
- Dependency review: enabled

---

## Future Structure (Private Repo)

As the practice grows, the private repo evolves:

```
consulting-os/
├── skills/                    ← plugin skills (orchestrator + Day 1-5)
├── knowledge-base/            ← industry KBs
├── templates/                 ← engagement deliverable templates
├── test-scenarios/            ← validation suite
├── schemas/                   ← skill schema validation
├── engagements/               ← NEVER COMMIT (gitignored)
│   ├── client-a/              ← working files per client
│   └── client-b/
├── playbooks/                 ← (future) per-industry playbooks
│   ├── healthcare/
│   ├── financial-services/
│   └── manufacturing/
└── CLAUDE.md                  ← Wu memory file (ops context)
```

---

## Intellectual Property Protection (Beyond GitHub)

1. **Copyright notice:** Add to all private repo files:
   `© 2026 [Wu / Firm Name]. All rights reserved. Confidential and proprietary.`

2. **Terms of engagement:** SoW template already includes IP ownership clause.
   Add: "All methodology, frameworks, templates, and tools used in delivery remain
   the intellectual property of [Firm]. Client receives license to use deliverables only."

3. **Collaborator agreements:** Before giving any collaborator access to private repo,
   sign an NDA + IP assignment agreement. Template available on request.

4. **Consider a trademark:** "skill-orchestrator" as a brand name for the consulting OS.
   Low cost ($350 USPTO filing); protects the brand as you grow.

---

*Restructure plan — Data Architecture Consulting OS*
*Version 1.0 — 2026-03-18*
