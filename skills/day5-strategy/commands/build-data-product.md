# Command: /build-data-product

## Purpose
Scope, design, and document a new data product — converting a raw dataset or ad-hoc analytical output into a governed, SLA-backed, consumer-facing data product.

## Inputs Required
- **Product idea:** What data needs to be packaged as a product? (e.g., "sepsis risk score per patient", "bed occupancy stream", "population health dataset")
- **Consumer(s):** Who will use this? (specific roles/teams, not "everyone")
- **Consumption pattern:** How will they access it? (REST API, FHIR, Power BI, SQL, event stream, file export)
- **Freshness requirement:** How current must the data be? (real-time, 5-min, hourly, daily, weekly)
- **PHI level:** Does the product contain PHI? (full PHI, de-ID, aggregate-only)
- **Source systems:** Where does the underlying data come from?

## Output Structure

### 1. Product Classification
- PHI level and handling requirements
- FHIR resource type (if applicable)
- Delivery mechanism (API endpoint / event stream / SQL view / file)
- Estimated consumer count and growth projection

### 2. Product Anatomy Design
For each of the 8 data product dimensions:
- Owner: Named product owner (role + team, not just "data team")
- SLA: Uptime % + freshness SLA (e.g., 99.9% uptime, refresh every 5 min)
- Schema: Data model + key fields + field-level PHI classification
- Discovery: How it's registered in Azure Purview catalog
- Access: Self-serve access request flow + approval chain
- Documentation: Data dictionary + sample query + changelog policy
- Quality: DQ rules enforced + quality score visible to consumers
- Feedback loop: How consumer issues reach the product owner

### 3. Data Lineage Map
- Source system(s) → Bronze zone → Silver zone → Gold zone → Product endpoint
- Every transformation step documented
- DQ gates and failure handling per step

### 4. Product Readiness Checklist
- [ ] Product owner named and accepted accountability
- [ ] Consumer SLA defined and signed off by consumer lead
- [ ] Schema versioning policy defined (semantic versioning for breaking changes)
- [ ] Registered in Azure Purview with complete data dictionary
- [ ] DQ rules deployed and passing
- [ ] Self-serve access request flow tested end-to-end
- [ ] Runbook for on-call incidents created

### 5. Launch Plan
- Soft launch (1 consumer team) → feedback cycle → general availability
- SLA monitoring dashboard configured
- Incident response process for SLA breaches

## Reference Files
→ `references/data-product-patterns.md`
→ `${PLUGIN_DIR}/knowledge-base/healthcare-standards.md`
→ `${PLUGIN_DIR}/knowledge-base/regulatory-compliance.md`
