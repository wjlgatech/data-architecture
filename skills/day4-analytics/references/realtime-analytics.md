# Reference: Real-Time Analytics Architecture

## Lambda vs Kappa Architecture

```
LAMBDA ARCHITECTURE (Batch + Real-time Layers)

┌─────────────────────────────────────────────────────┐
│              Serving Layer (Query)                   │
│  Returns unified view from both speed & batch       │
└─────────────────────────────────────────────────────┘
         ↑              ↑
    [Speed]        [Batch]
         ↑              ↑
┌──────────────┐   ┌──────────────┐
│ Speed Layer  │   │ Batch Layer  │
├──────────────┤   ├──────────────┤
│ Real-time    │   │ Overnight    │
│ (5-min)      │   │ (daily)      │
│ Streaming    │   │ Processing   │
│ vitals →     │   │ Yesterday's  │
│ NEWS2        │   │ vitals →     │
│ Alert if >5  │   │ validate     │
│ Latency: 5min│   │ Latency:24hr │
└──────────────┘   └──────────────┘
         ↑              ↑
         └──────┬───────┘
         [Data Source]

Advantages:
├─ Speed layer handles real-time alerts (urgent)
├─ Batch layer validates/corrects (accurate)
├─ Batch can replay historical (recompute if bug found)
└─ Tolerance for batch failures (real-time still running)

Disadvantages:
├─ Complex (two code paths to maintain)
├─ Eventually consistent (real-time & batch may diverge)
└─ Higher cost (two separate pipelines)

KAPPA ARCHITECTURE (Streaming Only)

┌─────────────────────────────────────────────────────┐
│              Serving Layer (Query)                   │
│         (Results from streaming pipeline)           │
└─────────────────────────────────────────────────────┘
         ↑
    [Streaming Pipeline]
         ↑
    Vitals → EVENT HUBS → Spark Streaming
             (5-min windows) → ML inference
                              → Alerts
                              → Store in Delta

Advantages:
├─ Simpler (single code path)
├─ Consistent (single source of truth)
├─ Lower operational cost
└─ Replay by reading historical events (Kafka/Event Hubs archive)

Disadvantages:
├─ Harder to fix bugs (can't rerun batch correction)
├─ Event Hubs must archive long enough for replay
├─ No batch validation (real-time only)
└─ Less suitable for complex aggregations

NEWLIFE HOSPITAL CHOICE: Lambda (for safety)
├─ Real-time: vital streams → NEWS2 alerts (critical)
├─ Batch: overnight validation (clinical correctness)
└─ Cost tradeoff acceptable for healthcare
```

## Databricks Structured Streaming

```
SPARK STRUCTURED STREAMING:

Input: Event stream (vital signs, events)
├─ Format: JSON from Event Hubs
├─ Ordering: within partition guaranteed
├─ Latency: 5-second microbatches
└─ SLA: <50ms processing latency

Microbatching:
├─ Every 5 seconds, Spark collects events into batch
├─ Triggers job: compute features, aggregate, inference
├─ Output: results written to Delta table
└─ Checkpoint: automatic failure recovery

Output Modes:
├─ append: only new results written (most common)
├─ update: only changed rows written
├─ complete: entire result set rewritten (expensive)

Watermark (handling late arrivals):
├─ "I will wait 30 seconds for late events"
├─ Example: vital sent at 10:00, arrives at 10:00:05 (late)
│  └─ Watermark allows 30-sec window, event included
├─ After 30 seconds: any further events discarded
└─ Trade-off: longer watermark = more latency, fewer lost events

EXAMPLE: NEWS2 Streaming

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import *

spark = SparkSession.builder.appName("News2Streaming").getOrCreate()

# Read vital sign events from Event Hubs
df = spark.readStream \
    .format("eventhubs") \
    .options(**eventhubs_conf) \
    .load()

# Parse JSON
vitals = df.select(from_json(col("body"), schema).alias("data")).select("data.*")

# Watermark: wait 30 seconds for late vitals
vitals_with_watermark = vitals.withWatermark("timestamp", "30 seconds")

# 5-minute tumbling window per patient
windows = vitals_with_watermark \
    .groupBy(
        window("timestamp", "5 minutes", "5 minutes"),  # tumbling window
        "patient_id"
    ).agg(
        max(when(col("vital") == "HR", col("value"))).alias("hr_max"),
        min(when(col("vital") == "SpO2", col("value"))).alias("spo2_min"),
        # ... other vitals
    )

# Compute NEWS2 score
news2_scores = windows.select(
    col("window.start").alias("window_start"),
    col("patient_id"),
    (compute_hr_score(col("hr_max")) +
     compute_spo2_score(col("spo2_min")) +
     ...).alias("news2_score")
)

# Alerting logic
alerts = news2_scores \
    .select(
        col("window_start"),
        col("patient_id"),
        col("news2_score"),
        when(col("news2_score") >= 5, "YELLOW").otherwise("GREEN").alias("alert_severity")
    ) \
    .filter(col("alert_severity") == "YELLOW")

# Write results
query = alerts.writeStream \
    .format("delta") \
    .mode("append") \
    .option("path", "/realtime/news2_alerts") \
    .option("checkpointLocation", "/checkpoints/news2") \
    .start()

query.awaitTermination()
```

EVENT HUBS vs KAFKA

```
┌──────────────────┬──────────────────┬──────────────────┐
│ Aspect           │ Azure Event Hubs │ Apache Kafka     │
├──────────────────┼──────────────────┼──────────────────┤
│ Managed?         │ Yes (Azure)      │ Self-managed     │
│ Cost             │ $0.03-0.15/hour  │ EC2 instances    │
│ Partitioning     │ By partition key │ By partition key │
│ Retention        │ 24hr-90 day      │ Configurable     │
│ Ordering         │ Per partition    │ Per partition    │
│ Exactly-once?    │ Yes (with DLT)   │ Yes (with checks)│
│ Multitenancy?    │ Poor (no RBAC)   │ Can use ACLs     │
│ Healthcare?      │ Azure-native     │ Standard industry│
└──────────────────┴──────────────────┴──────────────────┘

Healthcare recommendation: Event Hubs
├─ Azure-native (works well with Databricks on Azure)
├─ Fully managed (ops burden lower)
└─ Good for 600 msg/sec (NewLife Hospital scale)

If >100K msg/sec or need multitenancy: Kafka
```

## Windowing Types

```
TUMBLING WINDOW (non-overlapping, fixed-size)

│←─ 5 min ─→│←─ 5 min ─→│←─ 5 min ─→│
10:00-10:05 10:05-10:10  10:10-10:15

Use: NEWS2 score (compute once per 5-min window)
├─ Each vital reading falls into exactly one window
├─ No overlap (each vital counted once)
└─ Clear semantics (one score per patient per window)

SLIDING WINDOW (overlapping, moves over time)

│←─ 5 min ─→│
10:00-10:05
    │←─ 5 min ─→│
    10:02:30-10:07:30
        │←─ 5 min ─→│
        10:05-10:10

Use: rolling aggregates (last 24 hours of vitals)
├─ Compute every 1 minute
├─ Each minute's window includes last 24 hours of data
└─ More current (updated every 1 min, not just every 5)

SESSION WINDOW (gap-based, variable size)

│←─ 10 min session ─→│ [gap] │←─ 15 min session ─→│
10:00-10:10        (5-min gap)  10:15-10:30

Use: clinical encounters (group events by patient session)
├─ Start new window when gap >5 minutes
├─ If patient silent, session ends
├─ Next vital starts new session
└─ Models "time when patient being monitored"

NEWLIFE HOSPITAL: TUMBLING (NEWS2 every 5 min per patient)
```

## NEWS2 Score Specification

```
NEWS2 (National Early Warning Score 2)

Formula: sum of component scores (0-20)

┌─────────────────────────┬──────────────────────────────────────┐
│ Vital Sign              │ Points Calculation                   │
├─────────────────────────┼──────────────────────────────────────┤
│ RESPIRATION RATE (RR)   │ ≤8: 3pts | 9-11: 1pt | 12-20: 0pt  │
│                         │ 21-24: 2pts | ≥25: 3pts             │
├─────────────────────────┼──────────────────────────────────────┤
│ OXYGEN SATURATION (SpO2)│ ≥96%: 0pts | 94-95%: 1pt            │
│                         │ 92-93%: 2pts | ≤91%: 3pts           │
├─────────────────────────┼──────────────────────────────────────┤
│ SYSTOLIC BP (SBP)       │ ≤90: 3pts | 91-100: 2pts            │
│                         │ 101-110: 1pt | 111-219: 0pts        │
│                         │ ≥220: 3pts                          │
├─────────────────────────┼──────────────────────────────────────┤
│ HEART RATE (HR)         │ ≤40: 3pts | 41-50: 1pt              │
│                         │ 51-90: 0pts | 91-110: 1pt           │
│                         │ 111-130: 2pts | ≥131: 3pts          │
├─────────────────────────┼──────────────────────────────────────┤
│ TEMPERATURE (Temp)      │ <35°C: 3pts | 35-36.9°C: 1pt        │
│                         │ 37-38.4°C: 0pts | 38.5-38.9°C: 1pt  │
│                         │ ≥39°C: 2pts                         │
└─────────────────────────┴──────────────────────────────────────┘

Clinical interpretation:
├─ 0-4: Low risk (routine observations)
├─ 5-6: Medium risk (enhanced monitoring)
└─ ≥7: High risk (urgent assessment, possible ICU)

ALERT THRESHOLDS (NewLife Hospital):
├─ NEWS2 ≥5: Yellow alert (monitor, clinician review)
├─ NEWS2 ≥7: Red alert (urgent escalation)
└─ Clinical validation: these thresholds reduce patient harm
```

## Exactly-Once Semantics

```
CHALLENGE: Network failures can cause duplicate events

Scenario:
├─ Device sends vital: {patient_id=ABC, vital=HR, value=100, seq=1001}
├─ Event Hubs acknowledges: "received"
├─ Network fails before app receives ack
├─ Device retransmits: same vital (duplicate)
├─ Result: vital counted twice (wrong score)

SOLUTION 1: Idempotent Writes
├─ Use (patient_id, sequence_number, timestamp) as unique key
├─ If exact duplicate arrives, overwrite (no new record)
├─ Database constraint: PRIMARY KEY (patient_id, seq)
└─ Result: duplicate dropped

SOLUTION 2: Deduplication in Spark
```python
# Dedup before processing
deduped = vitals.dropDuplicates(["patient_id", "sequence_num"])
```

SOLUTION 3: Checkpoint + Exactly-Once Output
├─ Spark tracks last offset processed from Event Hubs
├─ If crash, restart from checkpoint (never skip or reprocess)
├─ Delta table ensures idempotent writes (INSERT only appends new)
└─ Result: exactly-once guarantee end-to-end

HEALTHCARE REQUIREMENT: Exactly-once
├─ Double-counting vitals = wrong alert (patient safety issue)
├─ Missing vitals = missed deterioration (patient safety issue)
└─ Must guarantee each vital processed exactly once
```
