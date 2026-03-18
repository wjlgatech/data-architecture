<div align="center">

<img src="https://raw.githubusercontent.com/wjlgatech/data-architecture/main/docs/assets/banner.svg" alt="data-architecture banner" width="100%">

# 🏗️ data-architecture

**The open-source Claude plugin for data architects.**

Community-built skills that turn Claude into a senior data architect — for modeling, platforms, cloud, AI, and modernization.

[![CI](https://github.com/wjlgatech/data-architecture/actions/workflows/ci.yml/badge.svg)](https://github.com/wjlgatech/data-architecture/actions/workflows/ci.yml)
[![Skills](https://img.shields.io/badge/skills-5%2F25-7b2fff?logo=anthropic)](https://github.com/wjlgatech/data-architecture/tree/main/skills)
[![Contributors](https://img.shields.io/github/contributors/wjlgatech/data-architecture?color=orange)](https://github.com/wjlgatech/data-architecture/graphs/contributors)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?logo=github)](CONTRIBUTING.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Stars](https://img.shields.io/github/stars/wjlgatech/data-architecture?style=social)](https://github.com/wjlgatech/data-architecture/stargazers)

[**🚀 Quick Start**](#-quick-start) · [**📚 Browse Skills**](skills/) · [**✏️ Contribute a Skill**](CONTRIBUTING.md) · [**🗺️ Roadmap**](#-roadmap)

</div>

---

## What is this?

`data-architecture` is a living, community-built **Claude plugin** that gives Claude the skills of a senior data architect.

Think of it like **brain modules for your AI** — each skill you install teaches Claude how to:

- Design data models using **Data Vault 2.0**, **Star Schema**, **3NF**, and **AUDM**
- Architect modern platforms: **Data Mesh**, **Data Fabric**, **Lakehouse**, **Lambda**
- Evaluate and choose cloud technologies: **Snowflake**, **Databricks**, **Azure Synapse**
- Build supply chain analytics from real KPI catalogs
- Design AI/ML feature stores and RAG architectures
- Execute data modernization and migration playbooks

> Built at **[Data Architect School](https://accenture.com)** (Accenture, 2024) · 5-day curriculum · community-driven · MIT licensed

---

## ⚡ Quick Start

### Install a skill into Claude (30 seconds)

```bash
# 1. Clone
git clone https://github.com/wjlgatech/data-architecture.git

# 2. Pick a skill and read its instructions
cat skills/day1-modeling/SKILL.md

# 3. Paste into Claude's system prompt or use as a Project instruction
```

### Use a slash command

Once installed, Claude responds to built-in commands:

```
/design-model I need to model a pharmaceutical supply chain with 30 KPIs

/choose-architecture We have 5 source systems, daily batch + real-time events

/kpi-catalog Order Fulfillment domain, OTIF and Perfect Order needed

/audit-vault Review my Hub-Link-Satellite design for DV 2.0 compliance
```

---

## 🗺️ Roadmap

| Day | Module | Skills | Status |
|-----|--------|--------|--------|
| 1️⃣ | **Intro to Data Architecture & Modeling** | `design-model`, `choose-architecture`, `kpi-catalog`, `audit-vault`, `dimension-map` | ✅ **Active** |
| 2️⃣ | **New Data Management** | `data-quality`, `master-data`, `governance`, `metadata-catalog` | 🔨 Building |
| 3️⃣ | **Cloud Data & Technology** | `platform-selector`, `snowflake-patterns`, `databricks-patterns`, `lakehouse-design` | 📋 Planned |
| 4️⃣ | **Data Intelligence & AI** | `ml-feature-store`, `rag-architecture`, `ai-governance`, `model-ops` | 📋 Planned |
| 5️⃣ | **Data Modernization** | `migration-planner`, `legacy-assessment`, `modernization-roadmap` | 📋 Planned |

**We build one module per day. PRs are merged daily. Join and ship something.**

---

## 📁 Repository Structure

```
data-architecture/
├── skills/                     # 🧠 Claude skills (one folder = one skill module)
│   ├── day1-modeling/          # Data modeling: Vault, Star, 3NF, AUDM
│   │   ├── SKILL.md            # Main Claude instructions (paste into system prompt)
│   │   ├── metadata.json       # Skill metadata, version, tags
│   │   ├── commands/           # Slash command definitions
│   │   └── references/         # Deep reference material
│   ├── day2-data-management/   # Placeholder — contribute here!
│   ├── day3-cloud/             # Placeholder — contribute here!
│   ├── day4-ai-analytics/      # Placeholder — contribute here!
│   └── day5-modernization/     # Placeholder — contribute here!
│
├── schemas/                    # 🔒 JSON schemas for CI validation
├── templates/                  # 🧩 Copy-paste starters for new skills
├── examples/                   # 📖 Real case studies
│   └── newlife-pharmacy/       # Pharma supply chain (Day 1 case study)
├── docs/                       # 📚 Architecture decisions, specs
├── tests/                      # ✅ Validation scripts (run by CI)
├── scripts/                    # 🛠️ CLI tooling
└── .github/                    # ⚙️ Workflows, issue/PR templates
```

---

## 🤝 Contributing

**We merge PRs every day.** If your skill passes CI, it gets merged.

```bash
# 1. Fork + clone
git clone https://github.com/YOUR_USERNAME/data-architecture.git

# 2. Create a branch
git checkout -b skill/your-skill-name

# 3. Copy the template
cp -r templates/skill-template skills/your-skill-name

# 4. Fill in SKILL.md and metadata.json

# 5. Validate locally
npm run validate

# 6. Open a PR — we'll review and merge same day
```

→ Full guide: [**CONTRIBUTING.md**](CONTRIBUTING.md)

→ Easy wins: [**good first issue**](https://github.com/wjlgatech/data-architecture/issues?q=label%3A%22good+first+issue%22)

---

## 🏆 Contributors

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tr>
    <td align="center"><a href="https://github.com/wjlgatech"><img src="https://github.com/wjlgatech.png" width="80px;" alt=""/><br /><sub><b>Paul Wu</b></sub></a><br />🏗️ Founder</td>
  </tr>
</table>
<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->
<!-- ALL-CONTRIBUTORS-LIST:END -->

---

## 🎓 Live Portfolio — Data Architect School Solutions

> **Proof of expertise, not slides.** Each solution below is a fully-interactive artifact built end-to-end from a real case study. Click to explore.

---

### Day 1 · Pharmaceutical Supply Chain Data Model

> *NewLife Pharmacy — D2P supply chain, 30 KPIs, Data Vault 2.0 vs. Star Schema decision*

**One-line verdict:** Chose Data Vault 2.0 over Star Schema because multi-vendor invoice discrepancies require storing multiple source "truths" simultaneously — something a Star Schema can't do without picking a winner at ETL time.

| Dimension | Decision |
|---|---|
| Architecture | **Data Vault 2.0** — 9 Hubs, 6 Links, 6+ Satellites |
| Analytics Layer | Star Schema Information Marts on top of Business Vault |
| KPIs catalogued | **30 KPIs** across Inventory, Order Fulfillment, Transportation, Returns, Warehousing |
| External enrichment | FDA Drug Shortages · Weather API · FreightWaves · IQVIA · EPA Emissions |
| Key insight | DV stores supplier A and supplier B versions in separate Satellites; golden record resolved in Business Vault — never at load time |

**[▶ Open Interactive Solution →](https://htmlpreview.github.io/?https://github.com/wjlgatech/data-architecture/blob/main/examples/newlife-pharmacy/newlife-pharmacy-data-model.html)**

---

### Day 2 · Unified Health Information System — MDM, Governance & Security

> *NewLife Hospital — 300 hospitals, 90+ countries, 200M+ patients, HIPAA + GDPR*

**One-line verdict:** Federated Hub-and-Spoke MDM — the only pattern that gives a global patient identity *and* data residency compliance simultaneously. Pure centralised violates GDPR. Pure decentralised makes "unified" impossible.

| Dimension | Decision |
|---|---|
| MDM Architecture | **Federated Hub-and-Spoke** — Global Hub (de-ID MPI + reference) + Regional Nodes (full PHI per jurisdiction) |
| MDM Domains | Party (Patient MPI, Physician) · Places (Facilities) · Things (Drugs) · Reference (ICD-10, LOINC, SNOMED) |
| Regulatory | GDPR · HIPAA · PIPL · DPDP · PDPA — attribute-level consent, data residency routing, right-to-erasure workflow |
| Data Quality | Profile → Rules → Cleanse → Monitor; ≥99% patient completeness; 100% drug code accuracy |
| Governance | EGC → DGC → Domain Owners → Stewards · RBAC + ABAC · Break-glass emergency access with full audit |
| Lifecycle | Hot/Warm/Cold/Archive metadata-driven policy engine — 7 lifecycle stages automated |
| Security | Zero Trust + field-level AES-256 + DevSecOps (Build → Test → Deploy → Operate) |

**[▶ Open Interactive Solution →](https://htmlpreview.github.io/?https://github.com/wjlgatech/data-architecture/blob/main/examples/newlife-hospital/newlife-hospital-day2-solution.html)**

---

### Coming Soon

| Day | Module | Status |
|---|---|---|
| Day 3 | Cloud Data & Technology (Snowflake · Databricks · Azure Synapse · Lakehouse) | 🔜 Building |
| Day 4 | Data Intelligence, Analytics & AI (ML Feature Store · RAG · AI Governance) | 📋 Planned |
| Day 5 | Data Modernization (Legacy Assessment · Migration Playbooks · Modernization Roadmap) | 📋 Planned |

---

## 📖 Case Studies

| Case Study | Domain | Skills Used | Link |
|---|---|---|---|
| NewLife Pharmacy Supply Chain | Pharmaceutical D2P | Data Vault 2.0, KPI Catalog, 30+ KPIs | [View →](examples/newlife-pharmacy/) |
| NewLife Hospital Unified HIS | Healthcare MDM + Governance | Federated MDM, GDPR/HIPAA, Zero Trust | [View →](examples/newlife-hospital/) |

---

## 📜 License

MIT © 2024 [wjlgatech](https://github.com/wjlgatech) and contributors.

---

<div align="center">
Built with ❤️ at Data Architect School · <a href="https://github.com/wjlgatech/data-architecture/stargazers">⭐ Star if useful</a>
</div>
