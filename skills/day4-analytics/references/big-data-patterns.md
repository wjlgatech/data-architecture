# Reference: Big Data Patterns in Healthcare

## 6Vs Framework (3Vs + 3 More)

The original Big Data 3Vs (Volume, Velocity, Variety) plus three additional dimensions critical to healthcare:

```
VOLUME: How much data?
├─ Traditional: MB/GB per day
├─ Big Data: TB/PB per day
├─ Healthcare scale: 300 hospitals × 100M patients = petabytes of imaging annually
└─ Implication: can't fit on single server, need distributed storage

VELOCITY: How fast does data arrive?
├─ Batch: once daily/hourly (traditional EHR exports)
├─ Micro-batch: every 5-60 minutes (HL7 message streams)
├─ Real-time: every second (vital signs, continuous monitoring)
├─ Healthcare: mixed patterns (structured EHR batch + streaming devices)
└─ Implication: need streaming infrastructure for real-time alerts

VARIETY: How many different formats?
├─ Structured: tabular EHR data (same schema across sources)
├─ Semi-structured: HL7 v2, FHIR JSON (hierarchical but variable)
├─ Unstructured: text, images, audio (no fixed schema)
├─ Healthcare: 8+ EHR vendors + DICOM + HL7 variants + NLP = extreme variety
└─ Implication: need flexible schema handling (schema-on-read)

VERACITY: How trustworthy is the data?
├─ Data quality issues: missing values, outliers, duplicates
├─ Source credibility: some EHR systems more reliable than others
├─ Healthcare example: lab values entered manually vs automated
├─ Implication: need data quality gates (validation rules, anomaly detection)

VALUE: Can we extract actionable insights?
├─ Not all data valuable (some noise, some redundant)
├─ Example: imaging data valuable only if we can detect clinically meaningful patterns
├─ Healthcare ROI: model that improves sepsis detection by 5% = millions in cost savings
└─ Implication: analytics architecture must support rapid experimentation (ROI measurement)

VARIABILITY: How consistent are the patterns?
├─ Example: sepsis presentation varies by age, race, comorbidities
├─ Variability = model must account for different phenotypes
├─ Healthcare: seasonal flu impacts sepsis prevalence (variability over time)
├─ Implication: need adaptive models (retraining when patterns shift)
```

## Apache Spark Architecture

Spark is the dominant processing engine for healthcare big data (Databricks platform is Spark-based):

```
SPARK EXECUTION MODEL

┌─────────────────────────────────────────────────────────────┐
│                    Driver Program                            │
│                   (User's code)                              │
│                                                              │
│  from pyspark import SparkContext                            │
│  sc = SparkContext("spark://master:7077", "MyApp")          │
│  rdd = sc.textFile("hdfs:///data/notes.txt")                │
│  notes = rdd.map(parse_note).filter(is_clinical_text)      │
│  result = notes.collect()                                   │
└─────────────────────────────────────────────────────────────┘
                          ↓
                   (Driver broadcasts
                    job to cluster)
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                  Spark Cluster Manager                       │
│              (Allocates resources)                           │
│  ├─ YARN (Hadoop resource manager)                          │
│  ├─ Mesos (distributed scheduler)                           │
│  └─ Kubernetes (container orchestration)                    │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────────┐
│                   Worker Nodes (4)                          │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐         │
│ │ Executor 1   │ │ Executor 2   │ │ Executor 3   │         │
│ │ (JVM proc)   │ │ (JVM proc)   │ │ (JVM proc)   │         │
│ │ Task 1a      │ │ Task 2a      │ │ Task 3a      │         │
│ │ Task 1b      │ │ Task 2b      │ │ Task 3b      │         │
│ │ (each core)  │ │ (each core)  │ │ (each core)  │         │
│ │              │ │              │ │              │         │
│ │ Shuffle      │ │ Shuffle      │ │ Shuffle      │         │
│ │ exchange     │ │ exchange     │ │ exchange     │         │
│ └──────────────┘ └──────────────┘ └──────────────┘         │
└────────────────────────────────────────────────────────────┘

DAG (Directed Acyclic Graph) Execution:
├─ Spark builds DAG of transformations (map, filter, reduce)
├─ DAG scheduler optimizes execution:
│  ├─ Logical stages: group operations before shuffle
│  ├─ Physical tasks: distribute tasks to executors
│  └─ Pipelining: fuse operations where possible
├─ Lazily evaluates: nothing happens until .action() called
│  └─ rdd.collect() triggers DAG execution
└─ Fault tolerance: RDD immutability allows recomputation
   └─ If executor crashes, Spark recomputes lost partitions
```

## RDD vs DataFrame vs Dataset

```
RDD (Resilient Distributed Dataset):
├─ Lowest-level abstraction
├─ Generic: stores any type of object (serialized)
├─ Example: rdd = sc.parallelize([1, 2, 3, 4, 5])
├─ Operations: map, filter, reduce (functional programming)
├─ Pro: very flexible, works with unstructured data
├─ Con: no optimization (Spark can't introspect the data)
├─ Use case: unstructured text processing, custom serialization
└─ Performance: slower (no columnar optimization)

DATAFRAME:
├─ Built on RDD, adds structure (schema)
├─ Tabular: rows × columns (like SQL table or pandas)
├─ Example: df = spark.read.csv("patients.csv", header=True)
├─ Schema: patient_id STRING, age INT, hospital_id STRING
├─ Operations: select, filter, join, groupBy (SQL-like)
├─ Pro: Catalyst optimizer produces efficient execution plans
├─ Con: less flexible than RDD (must fit tabular structure)
├─ Use case: structured data (EHR tables, labs, vitals aggregates)
└─ Performance: 10-100x faster than RDD (columnar storage, predicate pushdown)

DATASET:
├─ Type-safe DataFrame (Scala/Java only, not Python)
├─ Compile-time type checking
├─ Example (Scala): val df: Dataset[Patient] = spark.read.json("patients.json")
├─ Operations: map, filter, map -> to case class (strongly typed)
├─ Pro: type safety, some optimizations
├─ Con: complex, less intuitive than DataFrame
└─ Use case: production code in Scala where type safety matters

Healthcare choice: DATAFRAME is sweet spot
├─ Structured EHR data → DataFrame
├─ Complex aggregations → SQL on DataFrame
├─ ML features → DataFrame
└─ Performance adequate for petabyte-scale analytics
```

## Delta Lake (ACID Transactions on Data Lake)

```
DELTA LAKE FEATURES:

1. ACID Transactions:
   ├─ Before Delta: Parquet files are immutable, no transactions
   │  └─ If write fails mid-way, data inconsistent
   ├─ After Delta: write all-or-nothing guarantee
   │  └─ If job fails, rollback automatically
   └─ Example:
      ├─ Write 1M patient records to /gold/patients/
      ├─ Job crashes after 500K written
      └─ Delta: rollback to state before write (not half-written)

2. Schema Enforcement:
   ├─ Prevents accidental schema changes
   ├─ Example: if DataFrame has column 'age INT' but write 'age STRING'
   │  └─ Delta rejects the write, error: "schema mismatch"
   └─ Protects against data corruption

3. Schema Evolution:
   ├─ Controlled schema changes
   ├─ Example: add column 'comorbidity_index INT' to existing table
   │  └─ Delta: fill old rows with NULL, new rows with value
   └─ Option: readOptions(mergeSchema=True)

4. Time Travel:
   ├─ Access historical versions of data
   ├─ Example: SELECT * FROM patient_history VERSION AS OF 'version_id'
   │  └─ Returns data from 1 month ago (audit trail)
   └─ Retention: configurable (typically 30 days)

5. Z-order Clustering:
   ├─ Reorder data blocks for query efficiency
   ├─ Example: OPTIMIZE patient_table ZORDER BY (patient_id, encounter_date)
   │  └─ Queries filtering by (patient_id, encounter_date) scan fewer blocks
   └─ Result: 10-100x faster queries

HEALTHCARE USE CASE: Silver Zone De-ID Audit

Problem: "Prove we removed all 18 HIPAA identifiers"
Solution: Delta Lake time travel
├─ Have original (Bronze) table: notes_raw (patient_name still present)
├─ Write de-ID transformation → Delta table: notes_deidentified
├─ Query by version:
│  ├─ Version 0: original raw notes (before de-ID)
│  ├─ Version 1: de-ID notes (patient_name → null)
│  └─ Auditor compares: no names in version 1 ✓
└─ Retention: keep 7 years of versions for HIPAA audit
```

## Healthcare-Specific Big Data Challenges

```
CHALLENGE 1: DICOM at Petabyte Scale

DICOM (Digital Imaging and Communications in Medicine):
├─ Binary format (not text), ~1-5 MB per image
├─ 300 hospitals × 500 exams/day × 300 MB = 45 TB/day = 16.4 PB/year
├─ 5-year historical: 82 PB of imaging data
├─ Archival cost: at $0.05/GB/month, 82 PB = $4M/month !!!

Storage strategies:
├─ Hot tier (last 90 days): blob storage, fast access
├─ Warm tier (90 days - 2 years): cold storage (cheap, slow)
├─ Archive tier (>2 years): tape backup (cheapest, retrievals take days)
└─ Selective deletion: delete post-processing artifacts (keeps raw DICOM)

Indexing:
├─ Can't index raw binary DICOM (too large)
├─ Extract metadata: patient_id, accession_number, modality, timestamp
├─ Store in Delta Lake (tiny, indexable)
├─ Metadata → pointer to DICOM in blob storage
└─ Query: "all chest X-rays for patient ABC in 2024" fast (metadata query)

ML with DICOM:
├─ Don't load full DICOM into memory (5 MB image × 1000 = 5 GB)
├─ Streaming approach: load image, process, discard, repeat
├─ Example: iterate images, resize to 512×512, run CNN inference
└─ Output: structured predictions (detected findings) stored in Delta

CHALLENGE 2: HL7 v2 Message Parsing

HL7 v2 is a nightmare format (legacy standard from 1980s-90s):
├─ Segment-based: each line starts with segment ID (MSH, PID, OBX, etc.)
├─ Delimiters: | field separator, ^ component separator, ~ repeat separator, \ escape
├─ Variable schema: not every message has same fields
├─ Example HL7 message:
│  MSH|^~\&|EPIC|HOSP|LAB|HOSP|20240315100000||ORU^R01|MSG12345|P|2.5
│  PID|||MRN123^^^HOSP||DOE^JOHN||19500315|M|||...
│  OBX|1|NM|6690-2^WBC||14.2|10^9/L|4.5-11.0|H|||F
│  (^ = component sep, | = field sep, ~ = repeat)
├─ Parsing challenges:
│  ├─ Some fields can repeat (multiple diagnoses)
│  ├─ Fields can be nested (component sub-fields)
│  ├─ Encoding variants (HL7 v2.3, v2.4, v2.5 different)
│  └─ Malformed messages from some hospitals
└─ Solution:
   ├─ Use Spark HL7 parser library (handles variants)
   ├─ Validate segments: fail loudly on malformed
   ├─ Normalize: convert to FHIR JSON (standard format)
   └─ Result: structured, queryable, normalized messages

CHALLENGE 3: Clinical NLP at Scale

Problem: parse 1000 clinical notes/day for 300 hospitals = 900K/year
├─ Tool: Azure Text Analytics for Health (cloud API)
├─ Cost: $1-2 per 1000 characters → $450K/year expensive
├─ Latency: API call takes 100-500 ms, network variability
├─ Privacy: sending clinical text to external API (GDPR concern)
└─ Solution:
   ├─ Option A: use local open-source model (ClinicalBERT)
   │  ├─ Lower cost (just compute, no per-character fees)
   │  ├─ Private (stays on-premises)
   │  └─ Tradeoff: slightly lower accuracy
   ├─ Option B: batch API calls (cheaper than real-time)
   │  └─ Process 1000 notes at once, amortize overhead
   └─ Hybrid: local model + API for validation samples

CHALLENGE 4: Multi-Language Clinical Data

Scenario: 90-country deployment, clinical notes in 30+ languages
├─ Translation cost: 300-500 languages × 900K notes = expensive
├─ ML complication: NER model trained on English, doesn't work on raw Spanish
├─ Solution:
│  ├─ Step 1: Language detection (Azure Translator fast)
│  ├─ Step 2: Batch translate to English (cheaper than real-time)
│  ├─ Step 3: NLP on English translation
│  ├─ Step 4: Store original language + translation confidence
│  └─ Cost: $0.15 per word, 900K notes × 500 avg words = $67.5K/year
├─ Downside: lost nuance in translation (medical terms not always precise)
└─ Mitigations:
   ├─ Train local NLP models per language (Spanish, Mandarin, Arabic variants)
   ├─ Use healthcare-specific translation (not Google Translate)
   └─ Manual review for low-confidence translations
```

## Cost Optimization Strategies

```
STORAGE:

Current: all data in hot tier (fast, expensive)
├─ Cost: 16.4 PB/year × $0.0184/GB/month = $3.2M/year

Optimized: tiered storage
├─ Hot (last 2 months): 2.7 PB @ $0.0184/GB/month = $595K/year
├─ Warm (2-12 months): 8.2 PB @ $0.004/GB/month = $131K/year
├─ Cold (>1 year): 5.5 PB @ $0.001/GB/month = $55K/year
└─ Total: $781K/year (75% savings)

COMPUTE:

Strategy 1: Reserved instances
├─ Commit to 1-year Databricks subscription
├─ Discount: 20-30% off on-demand pricing
└─ Example: $150K/month → $105K-120K/month with reserved

Strategy 2: Spot instances
├─ Use spare cloud capacity at discount
├─ Tradeoff: can be interrupted (not for real-time pipelines)
├─ Suitable for: batch jobs, model training (can resume)
└─ Discount: 50-70% cheaper than on-demand
└─ Example: $100K/month on-demand → $30-50K/month spot

Strategy 3: Scheduled scaling
├─ Turn off compute when not needed
├─ Example: data warehouse cluster runs only 8 AM-10 PM (no midnight queries)
├─ Cost: full time $50K/month → 70% utilization $35K/month
└─ Tool: Databricks autoscaling (stops idle clusters)

Strategy 4: Query optimization
├─ Partition pruning: queries on recent data don't scan historical
├─ Clustering: Z-order minimizes full table scans
├─ Caching: reused intermediate results cached in memory
└─ Example: unoptimized query scans 45 TB, optimized scans 2 TB (22x faster, cheaper)

NETWORKING:

Problem: transfer 45 TB DICOM/day from imaging systems to data lake = egress charges
├─ Azure egress: $0.02-0.087/GB out of region
├─ 45 TB/day = 1.35 PB/month × $0.087 = $117K/month !!!

Solution: direct peering
├─ Colocation: imaging systems in same data center as data lake
├─ OR: private link (dedicated network, no public internet)
├─ OR: cache: store DICOM locally, sync only thumbnails/metadata to cloud
└─ Savings: eliminate or reduce egress charges (>$100K/month)
```

## When to Use What

```
SQL WAREHOUSE (Azure Synapse Dedicated Pool)
├─ Typical scale: <1 TB
├─ Workload: structured, tabular, OLAP queries (reporting)
├─ Example: "daily bed utilization by ward" queries
├─ Pros: simple, familiar SQL, good for dashboards
└─ Cons: doesn't scale to petabyte-scale unstructured

SPARK (Databricks)
├─ Typical scale: 1-100 TB (with good optimization)
├─ Workload: mixed (structured + some semi-/unstructured), batch + micro-batch
├─ Example: EHR data + HL7 streams + NLP features + ML training
├─ Pros: distributed, flexible, supports Python/Scala/SQL
└─ Cons: slower than SQL warehouse for pure OLAP

HADOOP (MapReduce)
├─ Typical scale: any scale (but inefficient for small)
├─ Workload: write-once, read-many archival data
├─ Example: 10-year historical archive, rare queries
├─ Pros: very cheap storage, bulk processing
└─ Cons: slow (not real-time capable), complex

STREAMING (Spark Structured Streaming, Flink)
├─ Typical use: real-time alerting (<5 minute latency required)
├─ Example: vital signs stream → NEWS2 score → alert if >5
├─ Pros: low latency, continuous processing
└─ Cons: higher cost (must keep compute always on)

RECOMMENDED PATTERN FOR NEWLIFE HOSPITAL:

Ingest (Bronze):
├─ EHR batch exports → Azure Data Lake (cheap storage)
├─ DICOM images → Azure Blob Storage (DICOM-optimized)
├─ HL7 streams → Event Hubs (durable queue)

Processing (Silver):
├─ Spark batch jobs: EHR → normalized tables
├─ Spark Structured Streaming: HL7 → event log
├─ NLP: clinical notes → entities

Analytics (Gold):
├─ Spark/SQL: aggregations, features
├─ Power BI: dashboards on Gold tables
├─ Azure ML: model training

Real-time:
├─ Vital sign streams → Spark Structured Streaming
├─ NEWS2 score computation → ML inference
├─ Alert → EHR + clinician app

Result: unified architecture, cost-optimized, scalable
```
