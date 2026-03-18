# Command: /design-model

**Usage:** `/design-model <requirements description>`

## What it does
Analyzes business requirements and produces a complete data model recommendation — choosing the right approach (3NF / Star Schema / Data Vault) and defining the entity structure.

## Input
Describe your domain in plain English:
- What business process are you modeling?
- How many source systems?
- What questions must the data answer?
- Is data historical? Real-time? Both?

## Output structure
1. **Approach recommendation** — which modeling pattern and why
2. **Risk flag** — the single highest-risk assumption
3. **Entity model** — Hubs/Links/Sats OR Fact/Dims
4. **External enrichment** — what external data would improve this model
5. **Next actions** — what to clarify before building

## Example

**Input:**
```
/design-model
Pharmaceutical D2P supply chain. 5 vendor systems (all different),
internal OMS + WMS + TMS. Need to track OTIF, backorders, inventory
health, and CO2 emissions across 30+ KPIs. Invoice discrepancies
between vendor invoices and our shipping records are a constant problem.
```

**Output:**
```
Approach: Data Vault 2.0 + Star Schema Information Marts

Why Data Vault: You have 5 vendor systems with conflicting invoice
data. A star schema forces you to pick one truth at load time —
the wrong choice here. Data Vault stores all source versions and
resolves conflicts in the Business Vault layer.

Risk: Business key resolution. When OMS says Order #12345 and
a vendor says "PO-2024-12345", are they the same? Resolve this
mapping before anything else.

Hubs: Order, Product, Location, Shipment, Vendor, Customer,
       Carrier, Warehouse, Route

Links: L_Order_Fulfillment, L_Shipment_Transport,
       L_Procurement, L_Inventory_Snapshot, L_Return

Key Satellites: S_Order_Details, S_Shipment_Details,
                S_Inventory_Position, S_Return_Details

External enrichment: FDA Drug Shortages DB (for backorder context),
                     Weather API (for OTIF anomalies),
                     Carrier benchmark data (for transport KPIs)
```
