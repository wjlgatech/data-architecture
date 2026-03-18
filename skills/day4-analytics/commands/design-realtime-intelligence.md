# Command: /design-realtime-intelligence

## Purpose

Design streaming analytics architecture for real-time clinical intelligence: ingest vital streams → compute clinical scores → ML inference → alerts → clinician notification. Example: NEWS2 early warning + sepsis risk prediction <5 minutes latency.

## 5-Step Real-Time Intelligence Design

### Step 1: IDENTIFY Triggers Requiring Real-Time Response

**Which clinical events mandate <5-minute detection?**

```
REAL-TIME ALERT CRITERIA MATRIX

Use case              Event                    Latency SLA    Impact if Missed
──────────────────────────────────────────────────────────────────────────────
Vitals deterioration  Heart rate >120 + low BP 2 minutes      Cardiogenic shock develops
Respiratory distress  SpO2 <90% + RR >30      2 minutes      Respiratory failure, intubation
Sepsis alert         NEWS2 ≥5 + infection sign 5 minutes      Septic shock mortality ↑ 5-10% per hour
Critical labs        Potassium <2.5 or >6.5   5 minutes      Cardiac arrhythmia, arrest
Medication error     Wrong drug at bedside    Immediate      Preventable harm
Drug interaction     New order conflicts      Immediate      Adverse event

Target clinical outcomes:
├─ Sepsis: early detection saves 1 life per 6 hours of earlier treatment
├─ Respiratory: 1 hour earlier intubation prevents ICU complications
├─ Cardiac: 10 minutes shorter arrest resuscitation = survival improvement
└─ Overall: each alert detected 2 hours earlier prevents ~2-4 adverse events per 100 patients

Real-time vs. Batch trade-off:
├─ Real-time infrastructure: 10x cost (streaming, low-latency compute)
├─ Batch (hourly): 1x cost (scheduled jobs)
├─ Clinical rule: if <2-hour latency acceptable, batch can work
├─ If <5-minute required: must stream (real-time infrastructure)
└─ Decision for NewLife Hospital: Stream vital signs + critical labs, batch for population health
```

### Step 2: DESIGN Ingest Path

**Ingest clinical event streams with reliability & ordering guarantees:**

```
STREAMING INGEST ARCHITECTURE

Source 1: IoMT Vital Sign Devices
├─ Devices: pulse oximetry monitors, BP cuffs, thermometers, heart rate monitors
├─ Volume: 500 ICU patients × 6 vitals × 1 sample/5 sec = 600 samples/sec
├─ Format: JSON
│  └─ Example: {"device_id":"monitor_123", "patient_id":"pat_ABC", "vital":"HR", "value":102, "timestamp":"2024-03-15T10:00:00Z"}
├─ Frequency: every 5-30 seconds per vital depending on device
└─ Ingestion: Device → IoT Hub → Event Hubs → Spark Structured Streaming

Source 2: EHR Critical Lab Alerts
├─ EHR analyzer systems flag critical results (WBC <2, Creatinine >5, K <2.5)
├─ Volume: 100-200 alerts/day per large hospital = 1-2 per minute peak
├─ Format: HL7 message (ORM - order result message)
└─ Ingestion: EHR → message broker → Event Hubs

Source 3: Medication Order Events
├─ Pharmacist enters medication orders in EHR
├─ Volume: 1000 orders/day = 1/minute average, peaks 10/minute
├─ Format: HL7 ORC (order) message
└─ Ingestion: EHR → Event Hubs webhook

AZURE EVENT HUBS CONFIGURATION

Namespace: newlife-clinical-streams
├─ Topic 1: vitals-raw
│  ├─ Partitions: 20 (one per care unit, ensures patient events ordered)
│  │  └─ Partition key: patient_id (all vitals for one patient go to same partition)
│  ├─ Retention: 24 hours (if consumer lags, can replay)
│  ├─ Throughput: 50 message units = 50,000 events/sec capacity
│  └─ Cost: ~$200/month
├─ Topic 2: labs-critical
│  ├─ Partitions: 5
│  ├─ Retention: 7 days (longer for audit)
│  └─ Cost: ~$50/month
└─ Topic 3: orders-medication
   ├─ Partitions: 10
   └─ Cost: ~$100/month

RELIABLE DELIVERY GUARANTEES

Exactly-once semantics (critical for clinical data):
├─ Device sends vital: {patient_id, vital_type, value, sequence_num=1001}
├─ Event Hubs checkpoint: stored in DLT (delta live table)
├─ Spark Structured Streaming: if crash before processing, replays from checkpoint
├─ Result: vital is processed exactly once, never lost or duplicated
└─ Implementation: idempotent writes (use patient_id + sequence_num as unique key)

Example architecture:
```
┌──────────────────┐
│  IoT Hub         │ (Device connection)
│  Device 123      │ → Vital: HR=102 (sequence=1001)
│  Device 124      │ → Vital: SpO2=94 (sequence=1002)
└──────────────────┘
        ↓ (Every 1-5 sec)
┌──────────────────┐
│  Event Hubs      │ (Distributed message queue)
│  vitals-raw      │
│  Partition 1     │ [HR=102, seq=1001], [SpO2=94, seq=1002], ...
│  Partition 2     │ (other patient's vitals)
│  ...             │
└──────────────────┘
        ↓ (Structured Streaming reads)
┌──────────────────────────────┐
│  Spark Cluster               │
│  Reading from Event Hubs     │
│  Micro-batch every 5 sec     │
│  Watermark: allow 30-sec lag │
└──────────────────────────────┘
        ↓
┌──────────────────┐
│  DLT Checkpoint  │ (Exactly-once guarantee)
│  Offset: 102050  │ (resumable if crash)
└──────────────────┘
        ↓
┌──────────────────────────────┐
│  Processing (scoring)        │
│  Compute rolling aggregates  │
│  Join with labs/meds         │
│  Call ML model               │
└──────────────────────────────┘
        ↓
┌──────────────────┐
│  Alert Output    │
│  Write to FHIR   │
│  Flag → EHR      │
└──────────────────┘
```
```

### Step 3: COMPUTE Score with Databricks Structured Streaming

**Real-time NEWS2 + sepsis risk calculation:**

```python
from pyspark.sql.functions import *
from pyspark.sql.types import *
import mlflow.pyfunc

# 1. READ FROM EVENT HUBS
df_vitals = spark.readStream \
    .format("eventhubs") \
    .options(**eventhub_config) \
    .load()

# Parse JSON
df_vitals = df_vitals.select(
    from_json(col("body"), schema=StructType([
        StructField("patient_id", StringType()),
        StructField("vital_type", StringType()),  # HR, RR, SpO2, Temp, SBP
        StructField("value", DoubleType()),
        StructField("timestamp", TimestampType()),
        StructField("device_id", StringType())
    ])).alias("data")
).select("data.*")

# 2. COMPUTE 5-MINUTE ROLLING AGGREGATES PER PATIENT
df_vital_agg = df_vitals \
    .withWatermark("timestamp", "30 seconds") \
    .groupBy(
        window("timestamp", "5 minutes"),
        "patient_id"
    ).agg(
        # Heart rate stats
        max(when(col("vital_type") == "HR", col("value"))).alias("hr_max"),
        avg(when(col("vital_type") == "HR", col("value"))).alias("hr_mean"),
        # Respiratory rate
        max(when(col("vital_type") == "RR", col("value"))).alias("rr_max"),
        # Temperature
        max(when(col("vital_type") == "Temp", col("value"))).alias("temp_max"),
        min(when(col("vital_type") == "Temp", col("value"))).alias("temp_min"),
        # SpO2
        min(when(col("vital_type") == "SpO2", col("value"))).alias("spo2_min"),
        # Systolic BP
        min(when(col("vital_type") == "SBP", col("value"))).alias("sbp_min")
    )

# 3. COMPUTE NEWS2 SCORE
from pyspark.sql.functions import when, col

def compute_news2_component(vital_value, vital_type):
    """Compute NEWS2 points (0-3) for each vital"""
    if vital_type == "SpO2":
        # SpO2 score
        return when(vital_value >= 96, 0) \
            .when(vital_value.between(94, 95), 1) \
            .when(vital_value.between(92, 93), 2) \
            .otherwise(3)
    elif vital_type == "HR":
        # Heart rate score
        return when(vital_value < 40, 3) \
            .when(vital_value.between(40, 50), 1) \
            .when(vital_value.between(51, 90), 0) \
            .when(vital_value.between(91, 110), 1) \
            .when(vital_value.between(111, 130), 2) \
            .otherwise(3)
    # ... (implement RR, Temp, SBP similarly)

df_news2 = df_vital_agg.select(
    col("window.start").alias("window_start"),
    col("patient_id"),
    col("hr_max"),
    col("rr_max"),
    col("temp_max"),
    col("spo2_min"),
    col("sbp_min"),
    # NEWS2 components (0-3 points each)
    compute_news2_component(col("spo2_min"), "SpO2").alias("spo2_score"),
    compute_news2_component(col("hr_max"), "HR").alias("hr_score"),
    # ... (RR, Temp, SBP scores)
    # Sum all components
    (compute_news2_component(col("spo2_min"), "SpO2") +
     compute_news2_component(col("hr_max"), "HR")).alias("news2_score")  # simplified
)

# 4. ENRICH WITH LATEST LABS & MEDICATIONS (from Delta Live Table)
df_labs = spark.read.table("silver_zone.patient_latest_labs")  # materialized view, refreshed hourly
df_meds = spark.read.table("silver_zone.patient_active_meds")

df_enriched = df_news2 \
    .join(df_labs, on="patient_id", how="left") \
    .join(df_meds, on="patient_id", how="left")

# 5. CALL ML MODEL FOR SEPSIS RISK PREDICTION
model = mlflow.pyfunc.load_model("models:/sepsis-risk-classifier/1")

def predict_sepsis_risk(patient_features):
    """Call ML model endpoint"""
    # patient_features shape: (n_rows, 25 features)
    predictions = model.predict(patient_features)
    return predictions

# Vectorized UDF for batch prediction
from pyspark.sql.functions import pandas_udf

@pandas_udf("double")
def sepsis_risk_udf(features):
    return model.predict(features)

df_scored = df_enriched.select(
    col("window_start"),
    col("patient_id"),
    col("news2_score"),
    sepsis_risk_udf(
        struct(col("hr_max"), col("wbc_latest"), col("lactate_max"), ...)
    ).alias("sepsis_risk_score"),
    col("antibiotic_given"),
    col("vasopressor_given")
)

# 6. OUTPUT: WRITE TO DELTA TABLE + ALERT PROCESSING
df_scored.writeStream \
    .format("delta") \
    .mode("append") \
    .option("path", "/gold/realtime_scores") \
    .option("checkpointLocation", "/checkpoints/realtime_scores") \
    .start()

# Also trigger alerting (next step)
```

### Step 4: ALERT Routing

**Decision logic, suppression, delivery to EHR + clinician notification:**

```
ALERT DECISION LOGIC

Alert triggers (thresholds):
├─ YELLOW alert (monitor closely):
│  ├─ NEWS2 ≥5 OR
│  ├─ Sepsis risk ≥0.6 OR
│  ├─ SpO2 <92% + RR >24
│  └─ Action: Notify care team, suggest evaluation
├─ RED alert (urgent intervention):
│  ├─ NEWS2 ≥7 OR
│  ├─ Sepsis risk ≥0.85 OR
│  ├─ SpO2 <88% OR HR >130 OR
│  └─ Action: Stat notification, consider ICU escalation
└─ Clinical override:
   ├─ Patient in ICU: suppress alerts (already max monitoring)
   ├─ Palliative care: suppress alerts (goal is comfort)
   ├─ Post-operative <2hrs: suppress HR/RR alerts (expected elevation)
   └─ On pressors: suppress BP alerts (treatment ongoing)

ALARM FATIGUE MITIGATION (Critical!)

Problem: too many alerts → clinicians ignore
├─ Typical alert fatigue: 300+ alerts per bed per day
├─ Clinician response: tune out, miss critical alerts
├─ Goal: <5 actionable alerts per nurse per shift

Suppression rules (prevent alert storm):
├─ Rule 1: Don't re-alert same patient within 15 minutes
│  └─ Unless score worsens by ≥2 points
├─ Rule 2: If clinician acknowledges alert, suppress 30 minutes
│  └─ Assumption: clinician is evaluating, don't spam
├─ Rule 3: If clinician orders vasopressors/antibiotics, suppress 60 minutes
│  └─ Assumption: treating the underlying condition
├─ Rule 4: Daily cap per nursing unit: max 10 RED alerts
│  └─ If exceeded, escalate to unit manager (system miscalibrated?)
└─ Rule 5: Track alert override rate per patient
   └─ If >50% overridden, alert thresholds may be too sensitive

Implementation:
```python
# Alert suppression state machine
alert_state = {
    'patient_id': 'pat_ABC',
    'last_alert_timestamp': '2024-03-15T10:00:00Z',
    'last_alert_score': 0.72,
    'last_clinician_action': 'acknowledged',
    'last_action_time': '2024-03-15T10:05:00Z',
    'daily_alert_count': 3,
    'override_count': 0,
    'total_alerts_lifetime': 47
}

def should_suppress_alert(current_score, current_time, alert_state):
    """Decide whether to suppress an alert"""

    # Rule 1: Time-based suppression
    time_since_last = (current_time - alert_state['last_alert_timestamp']).seconds
    if time_since_last < 900:  # 15 minutes
        score_improvement = current_score - alert_state['last_alert_score']
        if score_improvement < 0.2:  # score didn't worsen by 2 points
            return True, "suppressed: recent alert"

    # Rule 2: Post-acknowledgment suppression
    if alert_state['last_clinician_action'] == 'acknowledged':
        time_since_ack = (current_time - alert_state['last_action_time']).seconds
        if time_since_ack < 1800:  # 30 minutes
            return True, "suppressed: clinician evaluating"

    # Rule 3: Active treatment suppression
    if alert_state['last_clinician_action'] == 'started_vasopressors':
        time_since_treatment = (current_time - alert_state['last_action_time']).seconds
        if time_since_treatment < 3600:  # 60 minutes
            return True, "suppressed: treatment ongoing"

    return False, "alert allowed"
```

ALERT DELIVERY CHANNELS

Route 1: EHR Worklist (Real-time clinical interface)
├─ New entry appears in physician dashboard
├─ Example: "SEPSIS RISK ALERT — Patient John Doe (ICU-123) — Risk 0.87 — Order antibiotics?"
├─ Hyperlink to patient chart
├─ Workflow: read alert → review vitals/labs → order treatment
└─ SLA: alert appears <2 minutes after score

Route 2: Bedside Alarm System
├─ Audible + visual alarm at bedside monitor (if integrated)
├─ Example: loud beep + red message "SEPSIS ALERT"
├─ Direct clinician attention without opening chart
└─ SLA: <30 seconds after alert decision

Route 3: Physician Mobile App
├─ Push notification to iOS/Android app (on-call physician)
├─ Example: "Sepsis Risk Alert — Patient Bed 5 — Risk 87% — Tap to see details"
├─ Works when physician outside hospital
├─ SLA: <5 minutes delivery (depends on phone connectivity)

Route 4: Escalation Chain
├─ If no response within 5 minutes:
│  ├─ Page unit manager
│  ├─ Call charge nurse's phone
│  └─ Page on-call attending
├─ Escalation timer: 5 min → 10 min → 15 min calls
└─ SLA: alert reaches someone clinically responsible within 15 minutes

AUDIT & LOGGING

Every alert logged:
```python
alert_log = {
    'alert_id': '550e8400-e29b-41d4-a716-446655440000',
    'alert_type': 'SEPSIS_RISK',
    'patient_id': 'pat_ABC123',
    'encounter_id': 'enc_XYZ789',
    'timestamp_computed': '2024-03-15T10:00:15Z',
    'timestamp_delivered': '2024-03-15T10:02:00Z',
    'news2_score': 5.5,
    'sepsis_risk_score': 0.72,
    'alert_severity': 'YELLOW',
    'features_at_time': {
        'hr_max': 102,
        'spo2_min': 93,
        'wbc_count': 14.2,
        'lactate': 3.5
    },
    'notification_channels': ['ehr_worklist', 'physician_app'],
    'clinician_response': {
        'acknowledged_at': '2024-03-15T10:05:00Z',
        'action_taken': 'ordered_antibiotics',
        'action_timestamp': '2024-03-15T10:10:00Z',
        'reason': 'fever + elevated WBC'
    },
    'clinical_outcome_24h': {
        'septic_shock_developed': True,
        'mortality_30d': False
    },
    'validation': {
        'alert_correct': True,
        'clinician_approved': True,
        'impact': 'likely_prevented_icu_transfer'
    }
}
```

### Step 5: MITIGATE Alarm Fatigue

**Monitor alert effectiveness, tune thresholds, prevent clinician burnout:**

```
ALARM FATIGUE METRICS & TUNING

Metric 1: Daily alert volume per unit
├─ Metric: alerts per 100 beds per day
├─ Benchmark: <500 alerts per 100 beds (≤5 per bed per day)
├─ Red alert rate: <10% of all alerts should be RED severity
├─ Monthly trending:
│  ├─ Jan: 620 alerts/100 beds ⚠ (too many)
│  ├─ Feb: 580 alerts/100 beds (down 6%)
│  ├─ Mar: 420 alerts/100 beds ✓ (tuned thresholds)
│  └─ Apr: 450 alerts/100 beds ✓ (stable)
└─ Action if trending up: investigate, adjust thresholds

Metric 2: Positive Predictive Value (PPV)
├─ Of all alerts, what % led to actionable clinical changes?
├─ Calculation: (alerts with clinical action taken) / (total alerts)
├─ Benchmark: ≥65% PPV (at least 2 out of 3 alerts lead to action)
├─ Example:
│  ├─ Total alerts in March: 1000
│  ├─ Clinicians acted on: 680 (ordered antibiotics, escalated to ICU, etc.)
│  ├─ Dismissed without action: 320
│  └─ PPV = 68% ✓
└─ Low PPV (<50%) indicates alerts are frequently non-actionable

Metric 3: Alert Accuracy (How many alerts were clinically correct?)
├─ Prospective evaluation: during alert month, track actual outcomes 30 days later
├─ Sepsis alerts: did patient develop septic shock?
│  ├─ True positive: alerted + developed septic shock (correct alert)
│  ├─ False positive: alerted + no septic shock (unnecessary alert)
│  └─ Evaluation: "were we right to alert?"
├─ Clinical validation:
│  ├─ True positive rate (sensitivity): 90% (catch 90% of actual sepsis)
│  ├─ False positive rate: 25% (too many false alarms)
│  └─ Positive predictive value: 73% (of 100 alerts, 73 were correct)
└─ Actionable finding: threshold too sensitive, increase from 0.6 → 0.65

Metric 4: Clinician Trust & Satisfaction
├─ Monthly survey: "Do you trust model recommendations?" (1-5 scale)
├─ Target: ≥4/5 (agree)
├─ Low trust (<3) indicates:
│  ├─ Too many false alarms (reduce PPV)
│  ├─ Alerts don't align with clinical judgment
│  ├─ Need retraining ("why does model recommend antibiotics here?")
│  └─ Consider model retirement if trust <2/5
└─ Benchmark: <10% of clinicians rate model <3

Metric 5: Actionability of Alerts
├─ Question: "Can clinician act on this alert?"
├─ Example actionable alerts:
│  ├─ "SpO2 <92%, patient not on oxygen, recommend O2 therapy" ✓
│  ├─ "HR >130 + low BP, IV fluids hanging slow, recommend bolus" ✓
│  └─ "Sepsis risk 87%, not on antibiotics yet, cultures pending" ✓
├─ Example non-actionable alerts:
│  ├─ "Heart rate elevated" (what should clinician do? too vague)
│  ├─ "Patient on pressors, model recommends increasing" (already max dose)
│  └─ "Labs abnormal" (which labs? too broad)
└─ Improvement: make alerts specific (action-oriented)

THRESHOLD TUNING PROCESS

Monthly review:
1. Pull metrics: PPV, sensitivity, specificity, clinician feedback
2. Analyze: why are false positives occurring?
   ├─ Example: 20% of sepsis alerts have normal lactate + WBC
   └─ Question: should we require BOTH lactate AND WBC elevation?
3. Propose: adjust threshold to improve PPV
   ├─ Current: sepsis_risk ≥0.60
   ├─ Proposed: sepsis_risk ≥0.65 (more conservative, fewer alerts)
   └─ Expected impact: PPV improves 73% → 78%, some sepsis cases missed
4. A/B test: run new threshold in shadow mode 1 week
   ├─ Compare old vs new: alert volume, PPV, sensitivity
   └─ Decision: promote if PPV improves without losing sensitivity
5. Deploy: new threshold goes live, monitor
6. Document: decision log ("Why did we increase threshold?")

Example threshold evolution:
┌────────┬──────────┬──────────┬─────────────┬────────────┐
│ Month  │Threshold │ Alerts/day│ PPV         │ Sensitivity│
├────────┼──────────┼──────────┼─────────────┼────────────┤
│ Jan    │ 0.55     │ 42       │ 62%         │ 98%        │
│ Feb    │ 0.60     │ 28       │ 71%         │ 94%        │
│ Mar    │ 0.65     │ 18       │ 79% ✓       │ 91% ✓      │
│ Apr    │ 0.65     │ 19       │ 78%         │ 91%        │
└────────┴──────────┴──────────┴─────────────┴────────────┘

Target: PPV ≥70% + Sensitivity ≥90% → balanced, achieved in March

BATCH LAYER: OVERNIGHT REPLAY FOR VALIDATION

Daily scheduled job (12:00 AM):
├─ Reprocess all vitals from past 24h using same streaming logic
├─ Resolve ambiguous cases (stream vs batch edge cases)
├─ Compute actual positive predictive value
│  └─ "Of yesterday's 20 alerts, 14 patients had worsening 24h → 70% correct"
├─ Generate report:
│  ├─ Total alerts
│  ├─ Alerts by severity (RED, YELLOW)
│  ├─ PPV estimate
│  ├─ Thresholds used
│  └─ Recommendation for tomorrow (tune threshold or keep?)
└─ Store in Data Lake for monthly trend analysis

Output: Comprehensive alarm fatigue mitigation dashboard, threshold tuning recommendations
```

## Output Artifacts

Provide the following deliverables:

1. **Real-Time Architecture Diagram** (IoT Hub → Event Hubs → Spark Streaming → FHIR Write)
2. **EVENT HUBS Configuration** (Partitioning, retention, throughput)
3. **NEWS2 Score Calculation** (Specification + Spark SQL code)
4. **Alert Decision Logic** (Thresholds, suppression rules, delivery channels)
5. **Alarm Fatigue Metrics Dashboard** (PPV, sensitivity, clinician trust tracking)
6. **Alert Audit Log Schema** (What data captured per alert for compliance)
7. **Escalation Path & SLAs** (Response times, who gets notified, fallback procedures)
8. **Threshold Tuning Process** (Monthly review, A/B testing, decision log)
9. **Batch Replay Job** (Overnight validation, PPV computation)
10. **Clinical Governance Documentation** (Oversight, physician model owner responsibilities)
