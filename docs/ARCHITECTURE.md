# Plugin Architecture

How the `data-architecture` Claude plugin is structured and how skills compose together.

---

## Skill Model

Each skill is a self-contained folder that teaches Claude a specific domain of data architecture expertise.

```
skills/
└── day1-modeling/
    ├── SKILL.md          ← Main Claude instructions (paste into system prompt)
    ├── metadata.json     ← Machine-readable metadata (validated by CI)
    ├── commands/
    │   ├── design-model.md      ← /design-model command spec
    │   └── audit-vault.md       ← /audit-vault command spec
    └── references/
        ├── data-vault-2-patterns.md    ← Deep reference material
        └── kpi-catalog-supply-chain.md ← Domain reference
```

### SKILL.md

The main file Claude reads. It contains:
- YAML frontmatter with metadata
- Role definition (what expert Claude becomes)
- Core knowledge (frameworks, patterns, rules)
- Command definitions (what `/commands` do)
- Guiding principles (always-active heuristics)

Keep SKILL.md **under 200 lines**. Detailed content goes in `references/`.

### commands/

Each command gets its own `.md` file describing:
- What it does
- Input format
- Step-by-step process
- Output format
- Example

### references/

Deep domain knowledge that commands pull from. These are the "textbook chapters" — detailed, referenceable, updated independently of the main skill.

---

## Composing Skills

Skills can be composed in Claude's system prompt:

```markdown
<!-- Use one skill -->
[paste contents of skills/day1-modeling/SKILL.md]

<!-- Use multiple skills (when they're all built) -->
[paste day1-modeling/SKILL.md]
[paste day2-data-management/SKILL.md]
```

When using multiple skills, Claude understands which domain each command belongs to.

---

## The `${CLAUDE_SKILL_DIR}` Variable

In SKILL.md, reference other files in the skill's folder using:

```
${CLAUDE_SKILL_DIR}/references/your-reference.md
```

In Claude Cowork / desktop environments, this resolves to the skill's full path. In Claude.ai, paste the file contents directly.

---

## Curriculum Structure

The 6 skill modules map to the 5-day Data Architect School curriculum plus a meta-orchestrator:

| Day | Module Folder | Commands | Focus |
|-----|--------------|----------|-------|
| 0 | `skill-orchestrator` | 5 | Client intake, maturity assessment, engagement orchestration, stakeholder translation, effort estimation |
| 1 | `day1-modeling` | 5 | Foundations: 3NF, Star, Data Vault, AUDM — supply chain case study |
| 2 | `day2-data-management` | 5 | MDM, Data Quality, Governance, Lifecycle, Security — HIPAA/GDPR |
| 3 | `day3-cloud-data` | 5 | Azure Medallion Lakehouse, FHIR R4 API, multi-region hub-and-spoke |
| 4 | `day4-analytics` | 5 | Big data, clinical NLP, MLOps, real-time sepsis alerting, responsible AI |
| 5 | `day5-strategy` | 5 | GenAI/RAG, data products, modernization roadmap, operating model, business case |

Each module builds on the previous. Day 1 foundations inform every other day. The skill-orchestrator (Day 0) is the entry point for all new engagements — it routes to the correct day skill based on client context.

---

## CI/CD Pipeline

```
PR opened
    ↓
ci.yml triggers
    ↓
npm run validate          ← Checks metadata.json against schema
npm test                  ← Checks skill structure and completeness
markdown link check       ← No broken links
    ↓
All green → auto-merge eligible
    ↓
Merge to main
    ↓
generate-index.js runs   ← Updates skills/index.json
release.yml triggers     ← Bumps patch version + creates GitHub Release
```

---

## Version Strategy

- **Patch** (1.0.X): Command fixes, reference updates, typos
- **Minor** (1.X.0): New commands, new references
- **Major** (X.0.0): Breaking changes to skill structure or metadata schema
