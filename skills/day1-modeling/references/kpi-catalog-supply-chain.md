# KPI Catalog — Pharmaceutical Supply Chain (D2P)

Reference material for the `/kpi-catalog` command. Covers 30 KPIs across 5 domains, derived from Accenture Data Architect School Day 1 case study.

---

## Domain 1: Order Fulfillment (6 KPIs)

| KPI | Formula | Grain | Alert: Yellow | Alert: Red | Cadence |
|-----|---------|-------|---------------|------------|---------|
| % On-Time In-Full (OTIF) | OTIF Orders / Total Orders × 100 | Order | < 97% | < 95% | Hourly |
| % Perfect Order | Perfect Orders / Total Orders × 100 | Order | < 93% | < 90% | Hourly |
| Backorder $ as % Revenue | Backorder Value / Revenue × 100 | Order + Date | > 2% | > 3% | Hourly |
| Order Cycle Time (hrs) | Receipt Timestamp − Order Timestamp | Order | > 36h | > 48h | Hourly |
| Days per Backorder | Sum(Backorder Days) / Count(Backorders) | Backorder | > 3 days | > 5 days | Daily |
| Fulfillment Cost per Order ($) | Total Fulfillment Cost / Order Count | Order | > $20 | > $25 | Daily |

**Dimensions:** Product, Customer, Sales Org, Order Time, Delivery Time, Sold-to Location, Vendor, Promotion

---

## Domain 2: Transportation & Shipping (11 KPIs)

| KPI | Formula | Grain | Alert: Yellow | Alert: Red | Cadence |
|-----|---------|-------|---------------|------------|---------|
| Shipments per Order | # Shipments / # Orders | Order | > 1.3 | > 1.5 | Daily |
| % Capacity Utilization | Actual Tonnage / Max Tonnage × 100 | Shipment | < 70% | < 65% | Daily |
| % Damage in Transit | Damage Value / Shipment Value × 100 | Shipment | > 0.5% | > 1% | Daily |
| % Rush / Express Orders | Rush Shipments / Total Shipments × 100 | Shipment | > 10% | > 15% | Daily |
| % On-time Arrivals | On-time Arrivals / Total Shipments × 100 | Shipment | < 94% | < 92% | Daily |
| % On-time Pickups | On-time Pickups / Total Shipments × 100 | Shipment | < 94% | < 92% | Daily |
| CO2 per km (Forward) | Total CO2 (kg) / Forward Distance (km) | Shipment | Above prev month | +10% vs baseline | Weekly |
| CO2 per km (Reverse) | Total CO2 (kg) / Return Distance (km) | Shipment + Return | Above prev month | +10% vs baseline | Weekly |
| Avg Orders per Trip-Lane | Orders / (Lane × Trip Count) | Lane + Month | < 3 | < 2 | Weekly |
| Avg Stops per Route | Total Stops / Total Trips | Route | > 7 | > 8 | Daily |
| Avg Loading/Unloading Time (min) | Total Load+Unload Time / # Vehicles | Shipment | > 75 min | > 90 min | Daily |

**Dimensions:** Carrier, Mode of Transport, Route, Shipped-from Location, Ship-to Location, Transportation Temp, Date

---

## Domain 3: Inventory (4 KPIs)

| KPI | Formula | Grain | Alert: Yellow | Alert: Red | Cadence |
|-----|---------|-------|---------------|------------|---------|
| Inventory Days of Supply | Inventory Value / Avg Daily Demand Value | Product + Location + Date | > 40 days | > 45 days | Daily |
| Inventory Value per $1K Revenue | (Inventory Value / Revenue) × 1000 | Product + Month | > $130 | > $150 | Monthly |
| Inventory Write-off % | Write-off Value / (COGS + Write-offs) × 100 | Product + Month | > 1% | > 2% | Monthly |
| Peak to Average Volume Ratio | Peak Month Volume / Avg Monthly Volume | Product + Year | > 2.0 | > 2.5 | Monthly |

**Dimensions:** Product / Product Hierarchy, Storage Temperature, Warehouse, Sold-from Location, Date

---

## Domain 4: Returns & Quality (4 KPIs)

| KPI | Formula | Grain | Alert: Yellow | Alert: Red | Cadence |
|-----|---------|-------|---------------|------------|---------|
| % Return Transport Cost | Return Transport Cost / Total Transport Cost × 100 | Month | > 6% | > 8% | Weekly |
| % Returns by Reason | Returns (by reason code) / Total Volume × 100 | Product + Return Reason | > 3% | > 5% | Daily |
| Order Complaints (# by category) | Count of complaints by category | Complaint Category + Month | > trend baseline | > 2σ above baseline | Weekly |
| Avg Delivery Weight (kg) | Total Weight / # Deliveries | Carrier + Route | Anomaly flag | > 3σ deviation | Daily |

**Dimensions:** Return Reason, Customer, Product, Carrier, Date

---

## Domain 5: Warehousing & Distribution (5 KPIs)

| KPI | Formula | Grain | Alert: Yellow | Alert: Red | Cadence |
|-----|---------|-------|---------------|------------|---------|
| Distribution Cost per Unit ($) | Total Distribution Cost / # Shipments | Warehouse + Month | > $13 | > $15 | Monthly |
| Warehouse Capacity Utilization % | Pallets In Use / Total Pallet Capacity × 100 | Warehouse + Date | > 88% or < 50% | > 92% or < 40% | Daily |
| Origin Free Time (hrs) | Dwell time at origin port (non-value) | Shipment + Port | > 36 hrs | > 48 hrs | Daily |
| Destination Free Time (hrs) | Dwell time at destination port | Shipment + Port | > 36 hrs | > 48 hrs | Daily |
| Terminal Handling Charges ($) | Avg charges per terminal per TEU | Terminal + Month | > benchmark | > 1.2× benchmark | Monthly |

**Dimensions:** Warehouse, Shipped-from Location, Ship-to Location, Carrier, Date

---

## Dimension Catalog (17 total)

| # | Dimension | SCD Type | Cardinality | Source |
|---|-----------|----------|-------------|--------|
| 1 | Product | Type 2 | Medium (10K-100K) | ERP |
| 2 | Product Hierarchy (L1-L4) | Type 1 | Low | ERP |
| 3 | Sales Organization | Type 1 | Low | ERP |
| 4 | Order Date | Type 0 | Date spine | Generated |
| 5 | Committed Ship Date | Type 0 | Date spine | Generated |
| 6 | Actual Delivery Date | Type 0 | Date spine | Generated |
| 7 | Sold-from Location | Type 2 | Low-Medium | ERP |
| 8 | Sold-to Location | Type 2 | High | CRM |
| 9 | Shipped-from Location | Type 2 | Low-Medium | WMS |
| 10 | Ship-to Location | Type 2 | High | OMS |
| 11 | Mode of Transportation | Type 1 | Very Low | TMS |
| 12 | Promotion / Campaign | Type 1 | Medium | Marketing |
| 13 | Customer Segment | Type 2 | Low | CRM |
| 14 | Vendor / Supplier | Type 2 | Medium | Procurement |
| 15 | Carrier / 3PL | Type 2 | Low-Medium | TMS |
| 16 | Storage Temperature | Type 1 | Very Low | WMS |
| 17 | Return Reason | Type 1 | Low | OMS |
