# NewLife Pharmacy — Supply Chain Data Model Reference

Case study from Data Architect School Day 1. Use this as a reference pattern for pharmaceutical D2P supply chain modeling.

---

## Business Context

**Company:** NewLife Pharmacy
**Model:** D2P (Direct to Patient) distribution
**Challenge:** Multiple vendor systems with invoice discrepancies, need to track 30+ KPIs across supply chain, provide early alerts for interventions

---

## Source System Map

| System | Type | Key Data | Integration Challenge |
|--------|------|----------|----------------------|
| OMS (Order Management) | Internal | Orders, status, backorders | Primary system of record |
| WMS (Warehouse Management) | Internal | Inventory, picks, putaway | Different order ID format |
| TMS (Transport Management) | Internal | Shipments, routes, carriers | Carrier data partial |
| ERP | Internal | Products, financials, costs | Multiple modules |
| Vendor Portal 1-5 | External | POs, invoices, confirmations | Each vendor has different format |
| FDA Drug Shortages DB | External | Drug shortage alerts | API, daily batch |
| Weather API | External | Weather events by location | API, hourly |

---

## Hub Definitions

| Hub | Business Key | Source | Notes |
|-----|-------------|--------|-------|
| H_Order | Order_ID | OMS | Cross-system key resolution needed |
| H_Product | NDC_Code (National Drug Code) | ERP | FDA-standard identifier |
| H_Location | Location_ID | ERP/CRM | Covers sold-from/sold-to/ship-from/ship-to |
| H_Shipment | Shipment_ID | TMS | |
| H_Vendor | Vendor_ID | ERP | Links to H_Location for vendor site |
| H_Customer | Customer_ID | CRM | |
| H_Carrier | SCAC_Code | TMS | Standard Carrier Alpha Code |
| H_Warehouse | Warehouse_ID | WMS | |
| H_Route | Route_ID | TMS | |

---

## Critical Key Resolution Rule

OMS uses `ORD-YYYYMMDD-#####`
Vendor systems use their own PO formats
WMS uses `WO-#######`

**Resolution:** Create a Link_CrossReference that maps all system-specific IDs to the H_Order hub hash key. This is the #1 implementation task before anything else.

---

## Information Mart: Star Schema Views

### FACT_Order_Fulfillment
**Grain:** One row per order line per delivery attempt

| Column | Type | Notes |
|--------|------|-------|
| order_key | INT | FK to DIM_Order |
| product_key | INT | FK to DIM_Product |
| customer_key | INT | FK to DIM_Customer |
| vendor_key | INT | FK to DIM_Vendor |
| order_date_key | INT | FK to DIM_Date |
| delivery_date_key | INT | FK to DIM_Date |
| sales_org_key | INT | FK to DIM_Sales_Org |
| order_value | DECIMAL | |
| fulfillment_cost | DECIMAL | |
| is_otif | BOOLEAN | OTIF flag |
| is_perfect_order | BOOLEAN | |
| is_backorder | BOOLEAN | |
| backorder_value | DECIMAL | |
| backorder_days | INT | |
| cycle_time_hours | DECIMAL | |
| is_rush | BOOLEAN | |

### FACT_Shipment
**Grain:** One row per shipment leg

| Column | Type | Notes |
|--------|------|-------|
| shipment_key | INT | |
| order_key | INT | |
| carrier_key | INT | FK to DIM_Carrier |
| route_key | INT | FK to DIM_Route |
| ship_date_key | INT | |
| delivery_date_key | INT | |
| transport_mode_key | INT | FK to DIM_Transport_Mode |
| weight_kg | DECIMAL | |
| volume_cbm | DECIMAL | |
| distance_km | DECIMAL | |
| co2_emissions_kg | DECIMAL | |
| damage_value | DECIMAL | |
| loading_minutes | INT | |
| unloading_minutes | INT | |
| num_stops | INT | |
| capacity_utilization_pct | DECIMAL | |
| is_on_time_arrival | BOOLEAN | |
| is_on_time_pickup | BOOLEAN | |

---

## Alert Engine Design

Add these columns to each Computed Satellite to enable trend-based alerting:

```sql
kpi_value              DECIMAL,
threshold_yellow       DECIMAL,
threshold_red          DECIMAL,
rolling_avg_7d         DECIMAL,
trend_direction        VARCHAR(20),  -- IMPROVING / STABLE / DEGRADING
consecutive_degrading  INT,          -- Days of consecutive degradation
alert_status           VARCHAR(10)   -- GREEN / YELLOW / RED
```

**Key insight:** Alert on `trend_direction = 'DEGRADING'` for 3+ consecutive periods, even if still above threshold. This is how you get "early intervention" — you catch it while it's still fixable.
