# Command: /audit-vault

**Usage:** `/audit-vault <paste your vault design>`

## What it does
Reviews a Data Vault 2.0 design against the official DV 2.0 spec and returns a compliance score, issues list, and prioritized fixes.

## DV 2.0 Compliance Checklist

### Hub Rules
- [ ] Exactly one business key per Hub
- [ ] No descriptive attributes in Hubs (those belong in Satellites)
- [ ] Hash key is deterministic (same BK → same HK, always)
- [ ] Load_date and Record_source on every Hub

### Link Rules
- [ ] Links connect at minimum 2 Hubs
- [ ] No business logic or filters in Links
- [ ] No attributes in Links (those belong in Link Satellites)
- [ ] Each Link has its own hash key from combined BKs

### Satellite Rules
- [ ] Every Satellite has: parent HK, load_date, hash_diff, record_source
- [ ] hash_diff captures changes to tracked attributes (enables change detection)
- [ ] Load_date set by the load process, NOT copied from source system timestamps
- [ ] Satellites split by rate-of-change (fast-changing vs slow-changing attributes)

### Business Vault Rules
- [ ] No business logic in Raw Vault (Raw Vault = "as-is" from source)
- [ ] Business rules live in Computed Satellites or Bridge Tables
- [ ] Point-in-Time (PIT) tables defined for any cross-satellite query
- [ ] Bridge tables defined for many-to-many with effective dates

### Loading Rules
- [ ] Raw Vault loads are parallelizable (no ordering dependencies)
- [ ] Idempotent loads (running twice = same result)
- [ ] Error vault for rejected records

## Output format

```
DV 2.0 Compliance Score: XX/100

🔴 Critical Issues (fix before going live):
  1. [Hub: H_Order] Contains 'order_status' — descriptive attributes
     must move to a Satellite (S_Order_Status)
  2. ...

🟡 Warnings (fix before production):
  1. [Link: L_Order_Fulfillment] Missing hash_diff — change detection
     won't work without it
  2. ...

🟢 Good patterns detected:
  - Record_source on all entities ✓
  - ...

Recommended next: [prioritized action list]
```
