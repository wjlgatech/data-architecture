# Case Study: NewLife Pharmacy Supply Chain

**Domain:** Pharmaceutical D2P (Direct-to-Patient) distribution
**Skill used:** [`day1-modeling`](../../skills/day1-modeling/)
**Status:** Complete

---

## Business Problem

NewLife Pharmacy sources from multiple vendors and distributes directly to patients. The supply chain team needed:

1. A single source of truth across 5+ vendor systems with invoice discrepancies
2. Monitoring for 30+ KPIs across inventory, fulfillment, transport, returns, and warehousing
3. Early alerts for supply chain problems *before* they become patient impact events
4. A modern analytics foundation for AI/ML workloads (Days 4-5 preparation)

---

## Solution

**Architecture decision:** Data Vault 2.0 (integration layer) + Star Schema views (consumption layer)

**Why Data Vault over Star Schema:** The multi-vendor invoice discrepancy problem is exactly the use case Data Vault was designed for. Each vendor system gets its own Satellite recording its version of the truth. Conflicts are resolved in the Business Vault layer — not at ETL time.

---

## Model Summary

### Hubs (9)
`H_Order` · `H_Product` · `H_Location` · `H_Shipment` · `H_Vendor` · `H_Customer` · `H_Carrier` · `H_Warehouse` · `H_Route`

### Links (6)
`L_Order_Fulfillment` · `L_Shipment_Transport` · `L_Procurement` · `L_Inventory_Snapshot` · `L_Return` · `L_Warehouse_Ops`

### Information Marts (4 fact tables)
`FACT_Order_Fulfillment` · `FACT_Shipment` · `FACT_Inventory_Daily` · `FACT_Returns`

### KPI Coverage (30 KPIs across 5 domains)
- Inventory (4 KPIs)
- Order Fulfillment (6 KPIs)
- Transportation (11 KPIs)
- Returns & Quality (4 KPIs)
- Warehousing & Distribution (5 KPIs)

---

## External Data Enrichment

| Source | Data | Purpose |
|--------|------|---------|
| FDA Drug Shortages DB | Drug shortage alerts | Classify backorders as supply-constrained vs. process failure |
| NOAA/OpenWeatherMap | Weather by location + date | Separate weather-caused OTIF drops from process issues |
| FreightWaves SONAR | Carrier benchmark data | Contextualize on-time performance against industry |
| EPA Emission Factors | CO2 factors by vehicle/fuel type | Reliable CO2 per km calculation |
| IQVIA | Prescription demand trends | Predict seasonal inventory spikes |

---

## Files

- `data-model.html` — Interactive model explorer (all entities, KPIs, alert design)
- See `../../skills/day1-modeling/references/newlife-pharmacy-patterns.md` for the full design reference

---

## Want to extend this?

Good next steps:
- Add Day 2 data quality rules for the inventory Satellites
- Add a streaming layer for real-time shipment tracking events
- Connect to a real cloud platform (Day 3)
- Build an ML demand forecasting feature store (Day 4)
