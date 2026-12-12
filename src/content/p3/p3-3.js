// Phase 3, section 3: Data Engineering
import { Q, S, bars, blk, bot, card, cld, db, doc, heat, hl, label, ln, lock, meter, mx, par, pk, plot, pts, pulse, que, set, shield, srv, stk, tbl, toks, usr, vl, wait, xy } from '../../engine/kit.js';

const EVT = [5, 18, 33, 51, 62, 70, 85, 97, 104, 118, 131, 150, 172];

export default [
  {
    id: 'p3-3-etl-and-elt-pipelines', minutes: 14, level: 'Intermediate',
    summary: 'ETL and ELT pipelines move data from source systems into places where it can be analysed or used by AI applications. ETL transforms before loading; ELT loads raw data first and transforms inside the warehouse.',
    keywords: ['etl', 'elt', 'extract', 'transform', 'load', 'orchestration', 'dag', 'idempotency', 'airflow', 'dbt', 'upsert'],
    goals: ['Explain extract, transform and load', 'Choose between ETL and ELT', 'Make pipeline runs idempotent', 'Describe orchestration with a DAG of tasks'],
    what: 'A **data pipeline** is an automated sequence that **extracts** data from sources (databases, APIs, files), **transforms** it (cleans, joins, aggregates, enriches) and **loads** it into a target (warehouse, lake, search or vector index). In **ETL** the transform happens before loading; in **ELT** raw data is loaded first and transformed with SQL inside the target system.',
    why: 'Every RAG index, evaluation dashboard and training set is the output of a pipeline. If the pipeline is manual, fragile or not repeatable, the AI system built on top inherits stale data, gaps and duplicates. Reliable pipelines are what make AI features keep working after the demo.',
    analogy: 'A water treatment plant pulls water from a river (extract), filters and treats it (transform) and pumps it into the city network (load). ELT is pumping raw water into a large on-site reservoir first and treating it there, as needed.',
    steps: [
      S('Extract, transform, load', 'ETL', 'Three stages. Extract reads from the source without disturbing it. Transform applies cleaning and business rules. Load writes the result to the target. Each stage can fail independently, so each needs logging and retries.', {
        ents: {
          s: db(...xy(-330, 0), { label: 'CRM database' }),
          e: blk(...xy(-110, 0), { w: 2.2, d: 2.2, h: 14, color: 'blue', label: 'extract', icon: 'download' }),
          t: blk(...xy(110, 0), { w: 2.2, d: 2.2, h: 14, color: 'yellow', label: 'transform', icon: 'gear' }),
          l: db(...xy(330, 0), { label: 'warehouse' }),
        },
        links: { a: ln('s', 'e'), b: ln('e', 't'), c: ln('t', 'l', { label: 'load' }) },
      }, { hud: [['Stages', 3]], events: [pk('a', 'rows', { c: 'data', sq: true }), pk('b', 'raw', { c: 'data', sq: true }), pk('c', 'clean', { c: 'ok', sq: true })] }),
      S('ETL versus ELT', 'ELT', 'Classic ETL transforms on a separate processing server, so only clean data lands in the target. Modern ELT loads raw data into a scalable warehouse and transforms it there with SQL (often managed with dbt). Raw data stays available, so you can fix a transform and rebuild without re-extracting.', {
        ents: {
          s: null, e: null, t: null, l: null,
          a: card(-230, 0, 'ETL', ['source -> transform server -> target', { t: '+ only clean data stored', c: 'g' }, { t: '+ sensitive fields dropped early', c: 'g' }, { t: '- rebuilds need re-extracting', c: 'r' }], { tone: 'blue' }),
          b: card(230, 0, 'ELT', ['source -> target (raw) -> SQL models', { t: '+ raw history kept', c: 'g' }, { t: '+ transforms are versioned SQL', c: 'g' }, { t: '- raw data must be governed too', c: 'r' }], { tone: 'green' }),
        },
      }, { hud: [['Common today', 'ELT for analytics']] }),
      S('Reruns must be idempotent', 'IDEMPOTENT', 'Pipelines fail and get rerun. An **idempotent** run produces the same result however many times it runs. Appending rows on every run creates duplicates; overwriting the day\'s partition or upserting on a key does not.', {
        ents: {
          a: null, b: null,
          x: tbl(-220, 0, ['run', 'date', 'rows in table'], [['1', '2026-03-04', '1,200'], ['1 (retry)', '2026-03-04', '2,400']], { title: 'INSERT (append)', cellC: { '1,2': 'r' } }),
          y: tbl(220, 0, ['run', 'date', 'rows in table'], [['1', '2026-03-04', '1,200'], ['1 (retry)', '2026-03-04', '1,200']], { title: 'overwrite partition / upsert', cellC: { '1,2': 'g' } }),
        },
      }, { hud: [['Duplicates on retry', 'none', 'good']] }),
      S('Orchestrate as a DAG', 'DAG', 'An orchestrator such as Airflow, Dagster or Prefect runs tasks as a **directed acyclic graph**: each task starts when its dependencies succeed. It schedules runs, retries failures with backoff, records history and alerts when something stays broken.', {
        ents: {
          x: null, y: null,
          a: blk(...xy(-330, -80), { w: 2, d: 2, h: 12, color: 'blue', label: 'extract CRM', icon: 'download' }),
          b: blk(...xy(-330, 80), { w: 2, d: 2, h: 12, color: 'blue', label: 'extract tickets', icon: 'download' }),
          c: blk(...xy(-60, 0), { w: 2, d: 2, h: 12, color: 'yellow', label: 'join + clean', icon: 'gear' }),
          d: blk(...xy(200, -80), { w: 2, d: 2, h: 12, color: 'green', label: 'load warehouse', icon: 'db' }),
          e: blk(...xy(200, 80), { w: 2, d: 2, h: 12, color: 'purple', label: 'refresh RAG index', icon: 'search' }),
        },
        links: { ac: ln('a', 'c'), bc: ln('b', 'c'), cd: ln('c', 'd'), ce: ln('c', 'e') },
      }, { hud: [['Schedule', 'daily 02:00'], ['Retries', 3]], events: [par(pk('ac', 'ok', { c: 'ok' }), pk('bc', 'fail', { c: 'fail', lost: true })), pulse('b', 'fail'), wait(300), pk('bc', 'retry ok', { c: 'ok' }), par(pk('cd', 'run', { c: 'ok' }), pk('ce', 'run', { c: 'ok' }))] }),
      S('A pipeline for RAG documents', 'RAG ETL', 'For retrieval-augmented generation, the same pattern applies to documents: extract pages from a wiki or drive, transform by cleaning, chunking and embedding, and load chunks with metadata into a vector store. Incremental runs only process documents that changed.', {
        ents: {
          a: null, b: null, c: null, d: null, e: null,
          w: doc(...xy(-330, 0), { label: 'wiki pages', color: 'yellow', n: 3 }),
          cl: blk(...xy(-120, 0), { w: 2, d: 2, h: 12, color: 'yellow', label: 'clean + chunk', icon: 'file' }),
          em: bot(...xy(90, 0), { label: 'embed' }),
          v: db(...xy(310, 0), { label: 'vector store' }),
        },
        links: { a: ln('w', 'cl', { label: 'changed only' }), b: ln('cl', 'em', { label: 'chunks' }), c: ln('em', 'v', { label: 'vectors + metadata' }) },
      }, { hud: [['Docs reprocessed', 'changed only', 'good']], events: [pk('a', '12 pages', { c: 'data', sq: true }), pk('b', '140 chunks', { c: 'data' }), pk('c', 'upsert', { c: 'token' })] }),
    ],
    examples: [
      'A nightly ELT job loads raw Zendesk tickets into a warehouse and dbt models build a clean `tickets` table for an evaluation dashboard.',
      'An hourly pipeline syncs changed Confluence pages, re-chunks and re-embeds them, and deletes vectors for removed pages.',
      'An ETL job strips personal data from chat logs before loading them into an analytics store used for prompt improvement.',
    ],
    code: { lang: 'python', title: 'an idempotent daily load', src: `
import datetime as dt
import pandas as pd
import sqlalchemy as sa

engine = sa.create_engine("postgresql+psycopg://etl@warehouse/analytics")

def run(day: dt.date) -> None:
    raw = pd.read_json(f"s3://raw/tickets/{day}.jsonl", lines=True)        # extract
    clean = (raw.drop_duplicates("ticket_id")                               # transform
                .assign(priority=lambda d: d.priority.str.lower(), day=day))
    with engine.begin() as con:                                             # one transaction
        con.execute(sa.text("DELETE FROM tickets WHERE day = :d"), {"d": day})
        clean.to_sql("tickets", con, if_exists="append", index=False)       # load

run(dt.date(2026, 3, 4))   # running this twice leaves the same rows`, caption: 'Delete-then-insert for one partition inside a transaction makes the run safe to retry.' },
    details: [
      'Separate layers are common: raw (exact copies of sources), staging (cleaned and typed) and marts (business-ready tables). Each layer can be rebuilt from the one before.',
      'Pass the logical run date into every task instead of using "now", so backfills and retries process the intended period.',
      'Test transforms like code: unit tests for functions, and data tests (not null, unique, accepted values) on outputs. dbt has data tests built in.',
      'Monitor freshness (when did data last arrive?) and volume (did today load a normal number of rows?) as well as task success.',
    ],
    myths: [
      ['"A green pipeline run means the data is correct."', 'It means the code did not crash. Data tests and volume checks are needed to know the output is sensible.'],
      ['"ELT replaces ETL everywhere."', 'ELT suits analytics warehouses; ETL still fits when data must be filtered or anonymised before it lands, or when the target cannot transform.'],
    ],
    recap: ['Extract, transform, load: each stage logged and retryable.', 'ETL transforms before loading; ELT loads raw then transforms in place.', 'Make runs idempotent and orchestrate them as a DAG.'],
    quiz: [
      Q('A retry of yesterday\'s load doubled the row count. What property is missing?', ['Scalability', 'Idempotency', 'Compression', 'Normalisation'], 1, 'An idempotent load gives the same result however many times it runs, for example by overwriting the partition.'),
      Q('What is a key advantage of ELT?', ['No storage needed', 'Raw data is kept, so transforms can be fixed and rebuilt without re-extracting', 'It never needs SQL', 'It works without a target system'], 1, 'Keeping raw data in the target lets you rerun improved transformations over full history.'),
      Q('In an orchestration DAG, when does a task start?', ['At random', 'When all of its upstream dependencies succeed', 'Only manually', 'Before its dependencies'], 1, 'Edges encode dependencies; the scheduler starts a task once every task it depends on has finished successfully.'),
    ],
    refs: ['airflow-docs', 'dbt-docs', 'sqlalchemy'],
  },
  {
    id: 'p3-3-batch-processing', minutes: 13, level: 'Intermediate',
    summary: 'Batch processing handles a bounded chunk of data at once, usually on a schedule. It is the simplest and cheapest way to process large volumes when results can wait minutes or hours, including batch LLM inference.',
    keywords: ['batch processing', 'schedule', 'partition', 'parallelism', 'map reduce', 'spark', 'backfill', 'batch inference', 'batch api'],
    goals: ['Decide when batch processing is the right choice', 'Process data by partition', 'Parallelise work across workers', 'Run backfills and batch LLM jobs safely'],
    what: '**Batch processing** runs a job over a fixed, bounded set of data, such as "all tickets from yesterday", and then stops. Jobs are triggered by a schedule or an event. Large batches are split into **partitions** processed in parallel by engines such as Spark, Dask, Ray or simply many worker processes.',
    why: 'Many AI workloads do not need instant results: nightly re-embedding of changed documents, scoring every customer for churn, labeling a backlog with an LLM, recomputing evaluation metrics. Batch is easier to build, test and rerun than streaming, and it uses compute efficiently. Some LLM providers price batch requests lower than interactive ones.',
    analogy: 'Batch processing is doing the laundry once a week with full loads, instead of washing each shirt the moment you take it off.',
    steps: [
      S('Bounded data on a schedule', 'BATCH', 'Data accumulates during the day; at 02:00 a job processes the whole day at once and writes the results. Downstream consumers see data that is up to a day old, which is fine for reports, training sets and nightly indexes.', {
        ents: {
          p: plot(0, 0, { w: 560, h: 220, xr: [0, 48], yr: [0, 1200], title: 'tickets waiting to be processed', xl: 'hour', items: { a: { k: 'area', d: Array.from({ length: 49 }, (_, h) => [h, 46 * ((h + 22) % 24)]), c: 'b' }, j1: vl(2, { c: 'g' }), j2: vl(26, { c: 'g' }), l1: label([3, 1150], 'job 02:00', { c: 'g', anchor: 'start' }), l2: label([27, 1150], 'job 02:00', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Latency', 'up to 24 h'], ['Cost', 'low', 'good']] }),
      S('Work by partition', 'PARTITION', 'Store data partitioned by date (for example `tickets/day=2026-03-04/`). Each run reads and rewrites only its own partition. That keeps runs fast, makes them idempotent and lets you reprocess any single day.', {
        ents: {
          p: null,
          h: heat(0, 0, Array.from({ length: 4 }, (_, r) => Array.from({ length: 14 }, (_, c) => (c === 10 ? 0.95 : 0.15))), { title: 'partitions by day (columns): today\'s job touches one', c: 'g', cell: 30 }),
        },
      }, { hud: [['Partitions read', '1 of 14', 'good']] }),
      S('Split, process in parallel, combine', 'PARALLEL', 'A large batch is divided into chunks processed independently by many workers (map), then partial results are combined (reduce). Spark and similar engines do this automatically; for simple jobs a process pool or a queue of tasks works too.', {
        ents: {
          h: null,
          in: db(...xy(-330, 0), { label: '40M rows' }),
          w1: srv(...xy(-60, -120), { n: 1, label: 'worker 1' }),
          w2: srv(...xy(-60, 0), { n: 1, label: 'worker 2' }),
          w3: srv(...xy(-60, 120), { n: 1, label: 'worker 3' }),
          r: blk(...xy(220, 0), { w: 2.2, d: 2.2, h: 14, color: 'green', label: 'combine', icon: 'layers' }),
        },
        links: { a: ln('in', 'w1'), b: ln('in', 'w2'), c: ln('in', 'w3'), d: ln('w1', 'r'), e: ln('w2', 'r'), f: ln('w3', 'r') },
      }, { hud: [['Workers', 3]], events: [par(pk('a', 'chunk', { c: 'data' }), pk('b', 'chunk', { c: 'data' }), pk('c', 'chunk', { c: 'data' })), par(pk('d', 'partial', { c: 'ok' }), pk('e', 'partial', { c: 'ok' }), pk('f', 'partial', { c: 'ok' }))] }),
      S('Backfills', 'BACKFILL', 'When you fix a bug or add a column, rerun the job for past dates: a **backfill**. Because each run is parameterised by date and overwrites its partition, a backfill is just the same job run for a list of dates, often several in parallel with a concurrency limit.', {
        ents: {
          in: null, w1: null, w2: null, w3: null, r: null,
          h: heat(0, -20, [Array.from({ length: 14 }, (_, c) => (c < 9 ? 0.9 : 0.15))], { title: 'days 1 to 9 reprocessed with the fixed code', c: 'o', cell: 30 }),
          c: card(0, 100, 'backfill', ['for day in days(Mar 1 .. Mar 9):', '    run(day)          # same job, old date', 'max 3 days in parallel'], { tone: 'paper' }),
        },
      }, { hud: [['Days rerun', 9]] }),
      S('Batch LLM inference', 'BATCH LLM', 'Large offline LLM workloads, such as labeling 50,000 tickets or summarising a document archive, can go through a provider\'s batch API: submit many requests in one file and collect results later. At review time Anthropic\'s Message Batches API charged 50% of standard prices, with most batches finishing within 24 hours.', {
        ents: {
          h: null, c: null,
          f: doc(...xy(-300, 0), { label: 'requests.jsonl (50k)', color: 'blue', n: 3 }),
          a: cld(...xy(0, 0), { label: 'batch API', icon: 'cloud' }),
          o: doc(...xy(300, 0), { label: 'results.jsonl', color: 'green', n: 3, mark: 'ok' }),
        },
        links: { s: ln('f', 'a', { label: 'submit' }), r: ln('a', 'o', { label: 'hours later' }) },
      }, { hud: [['Price', '50% of standard'], ['Latency', 'hours'], ['Status', 'evolving', 'warn']], events: [pk('s', 'batch', { c: 'heavy', sq: true }), wait(400), pk('r', 'results', { c: 'ok', sq: true })] }),
    ],
    examples: [
      'Re-embedding every document changed in the last day at 03:00, when interactive traffic is low.',
      'A weekly Spark job computing per-customer usage features for a churn model from billions of events.',
      'Classifying a backlog of 200,000 support emails with an LLM through a batch API instead of interactive calls.',
    ],
    code: { lang: 'python', title: 'a partitioned batch job with a process pool', src: `
import datetime as dt
from concurrent.futures import ProcessPoolExecutor
import pandas as pd

def process_shard(path: str) -> pd.DataFrame:
    df = pd.read_parquet(path)
    return df.groupby("customer_id").agg(tickets=("ticket_id", "count"))

def run(day: dt.date, shards: int = 8) -> None:
    paths = [f"lake/tickets/day={day}/part-{i}.parquet" for i in range(shards)]
    with ProcessPoolExecutor(max_workers=4) as pool:          # map
        parts = list(pool.map(process_shard, paths))
    out = pd.concat(parts).groupby(level=0).sum()              # reduce
    out.to_parquet(f"lake/customer_daily/day={day}/data.parquet")  # overwrite partition

if __name__ == "__main__":
    run(dt.date(2026, 3, 4))`, caption: 'The same map and reduce idea scales up to Spark or Ray when one machine is not enough.' },
    details: [
      'Choose batch when results can be minutes to hours old. Choose streaming only when freshness truly matters, because it costs more to build and operate.',
      'Make jobs restartable: write outputs to a temporary location and swap them in at the end, so a crash never leaves half-written results.',
      'For batch LLM jobs, include a stable custom ID per request, validate every output, and plan for a small share of failed or refused requests to retry.',
      'Batch API prices, limits and turnaround times change; check the provider\'s current documentation before planning costs.',
    ],
    myths: [
      ['"Batch is outdated; everything should be real time."', 'Most analytics, training and indexing workloads are batch, because it is simpler, cheaper and easier to rerun.'],
      ['"Parallel always means faster."', 'Splitting adds overhead and contention. Too many small partitions or workers fighting over one database can make jobs slower.'],
    ],
    recap: ['Batch jobs process bounded data on a schedule.', 'Partition by date, process in parallel, overwrite outputs.', 'Backfills rerun the same job; batch LLM APIs trade latency for price.'],
    quiz: [
      Q('Which task is the best fit for batch processing?', ['Blocking a fraudulent payment as it happens', 'Re-embedding documents changed yesterday', 'Streaming chat tokens to a user', 'Live autocomplete'], 1, 'Nightly re-embedding can tolerate hours of delay, so a scheduled batch job is simpler and cheaper.'),
      Q('Why parameterise a batch job by date rather than using "today"?', ['It is shorter', 'So reruns and backfills process exactly the intended period', 'Dates are faster', 'To avoid timezones'], 1, 'An explicit date makes each run reproducible and lets you rerun any past day.'),
    ],
    refs: ['spark-docs', 'airflow-docs', 'anthropic-batch'],
    status: 'evolving',
  },
  {
    id: 'p3-3-stream-processing-fundamentals', minutes: 15, level: 'Intermediate',
    summary: 'Stream processing handles unbounded data continuously as events arrive. Logs such as Kafka, consumer groups, windows, event time and delivery guarantees are the core ideas.',
    keywords: ['stream processing', 'event', 'kafka', 'topic', 'partition', 'offset', 'consumer group', 'window', 'event time', 'watermark', 'exactly once'],
    goals: ['Describe an event log with topics, partitions and offsets', 'Explain consumer groups and parallel consumption', 'Aggregate events with tumbling windows', 'Reason about late events and delivery guarantees'],
    what: '**Stream processing** treats data as an endless sequence of **events** (a click, a payment, a chat message) and processes each one, or small groups of them, within seconds. Events are usually stored in a durable, append-only **log** such as Apache Kafka, split into **partitions**, where each event has an **offset**. Processors keep state and compute results over **windows** of time.',
    why: 'Some AI features need fresh data: fraud scores at payment time, moderation of live chat, real-time features such as "messages in the last 5 minutes", or alerting on a sudden spike in hallucination reports. Streaming also decouples systems: producers write events once, and many consumers read them independently.',
    analogy: 'A stream is a conveyor belt that never stops. Workers along the belt inspect items as they pass, keep tallies on clipboards, and write down where they stopped so they can resume after a break.',
    steps: [
      S('An append-only log of events', 'LOG', 'Producers append events to a **topic**. Each partition is an ordered log; every event gets an increasing offset. Events are kept for a retention period, so consumers can read at their own pace or replay from an earlier offset.', {
        ents: {
          p: srv(...xy(-330, 0), { n: 1, label: 'chat service (producer)' }),
          t: toks(40, 0, [{ t: '0' }, { t: '1' }, { t: '2' }, { t: '3' }, { t: '4' }, { t: '5', c: 'g' }, { t: '6', c: 'g' }], { title: 'topic: chat-messages, partition 0 (offsets)', fs: 15 }),
        },
        links: { a: ln('p', 't', { label: 'append' }) },
      }, { hud: [['Order', 'per partition'], ['Retention', '7 days']], events: [pk('a', 'msg', { c: 'message' }), pk('a', 'msg', { c: 'message' })] }),
      S('Consumer groups share the work', 'CONSUMERS', 'Consumers in one **group** split the partitions between them, so adding consumers (up to the number of partitions) adds throughput. Each group tracks its own committed offsets, so a moderation service and an analytics service read the same topic independently.', {
        ents: {
          p: null, t: null,
          p0: que(...xy(-260, -110), { n: 4, label: 'partition 0' }),
          p1: que(...xy(-260, 0), { n: 4, label: 'partition 1' }),
          p2: que(...xy(-260, 110), { n: 4, label: 'partition 2' }),
          c1: bot(...xy(120, -80), { label: 'moderator A' }),
          c2: bot(...xy(120, 80), { label: 'moderator B' }),
          g: card(330, 0, 'group "moderation"', ['A: partitions 0, 1', 'B: partition 2', 'commits offsets'], { tone: 'paper' }),
        },
        links: { a: ln('p0', 'c1'), b: ln('p1', 'c1'), c: ln('p2', 'c2') },
      }, { hud: [['Consumers', 2], ['Partitions', 3]], events: [par(pk('a', 'e', { c: 'message' }), pk('b', 'e', { c: 'message' }), pk('c', 'e', { c: 'message' }))] }),
      S('Windows turn streams into numbers', 'WINDOWS', 'To count or average an endless stream, group events into windows. **Tumbling windows** are fixed and non-overlapping, such as one per minute. Here 13 events fall into three one-minute windows with counts 4, 6 and 3.', {
        ents: {
          p0: null, p1: null, p2: null, c1: null, c2: null, g: null,
          w: plot(0, 0, { w: 560, h: 210, xr: [0, 180], yr: [0, 2], title: 'events by time (seconds)', xl: 'event time (s)', gy: 2, items: { e: pts(EVT.map(t => [t, 1, t < 60 ? 'b' : t < 120 ? 'o' : 'g']), { r: 6 }), a: vl(60, { c: 'k' }), b: vl(120, { c: 'k' }), la: label([30, 1.6], 'count 4', { c: 'b' }), lb: label([90, 1.6], 'count 6', { c: 'o' }), lc: label([150, 1.6], 'count 3', { c: 'g' }) } }),
        },
      }, { hud: [['Window', '1 minute tumbling']] }),
      S('Event time and late events', 'LATE', 'An event has the time it happened (**event time**) and the time it arrived (**processing time**). Mobile clients go offline and send events late. Engines like Flink use **watermarks** to decide when a window is complete enough to emit, and a policy for events that arrive after that.', {
        ents: {
          w: plot(0, -10, { w: 560, h: 210, xr: [0, 180], yr: [0, 2], title: 'an event from second 50 arrives at second 140', xl: 'time (s)', gy: 2, items: { e: pts([...EVT.map(t => [t, 1, 's']), [50, 1, 'r']], { r: 6 }), lt: pts([[140, 1, 'r']], { r: 6 }), ar: { k: 'line', from: [50, 1.25], to: [140, 1.25], c: 'r', dash: '4 3' }, la: label([95, 1.5], 'late arrival: update window 0 or drop?', { c: 'r' }) } }),
        },
      }, { hud: [['Event time', '50 s'], ['Arrived', '140 s', 'warn']] }),
      S('Delivery guarantees', 'GUARANTEES', 'If a consumer crashes after processing an event but before committing its offset, the event is processed again. That is **at-least-once** delivery, the usual default. Make handlers idempotent, for example by keying writes on the event ID, to get effectively exactly-once results.', {
        ents: {
          w: null,
          t: tbl(0, 0, ['guarantee', 'can lose events', 'can duplicate', 'typical use'], [['at-most-once', 'yes', 'no', 'metrics where gaps are acceptable'], ['at-least-once', 'no', 'yes', 'default; pair with idempotent writes'], ['exactly-once', 'no', 'no', 'transactions within one system']], { title: 'delivery semantics', hl: { 1: 'g' } }),
        },
      }, { hud: [['Recommended', 'at-least-once + idempotency', 'good']] }),
    ],
    examples: [
      'A moderation service consumes a chat-messages topic and flags harmful content within a second of posting.',
      'A feature pipeline maintains "payments in the last 10 minutes" per card for a fraud model.',
      'An alert fires when the count of thumbs-down events per 5-minute window doubles compared with the previous hour.',
    ],
    code: { lang: 'python', title: 'tumbling-window counts with idempotent processing', src: `
from collections import defaultdict

events = [{"id": f"e{i}", "ts": t} for i, t in enumerate(
    [5, 18, 33, 51, 62, 70, 85, 97, 104, 118, 131, 150, 172])]
events.append({"id": "e3", "ts": 51})        # redelivered after a crash

seen: set[str] = set()
counts: dict[int, int] = defaultdict(int)
for e in events:
    if e["id"] in seen:                      # idempotency: skip duplicates
        continue
    seen.add(e["id"])
    window = e["ts"] // 60                   # tumbling 60-second window
    counts[window] += 1

print(dict(counts))                          # {0: 4, 1: 6, 2: 3}`, caption: 'Real engines keep the seen set and counts in fault-tolerant state, but the logic is the same.' },
    details: [
      'Ordering is guaranteed only within a partition. Choose the partition key (for example user ID) so events that must stay ordered share a partition.',
      'Sliding windows overlap (a 5-minute window every minute); session windows close after a gap of inactivity. Pick the window that matches the question.',
      'Stateful stream processors checkpoint their state so they can recover after failures without recounting from the beginning.',
      'Change data capture (CDC) turns database changes into a stream, which is a common way to feed search and vector indexes in near real time.',
    ],
    myths: [
      ['"Streaming is just fast batch."', 'Unbounded data brings new problems: late events, state management, ordering and reprocessing. The programming model differs.'],
      ['"Exactly-once means each event is processed exactly once in all cases."', 'In practice it means results are as if processed once, achieved with transactions or idempotent writes, usually within one system.'],
    ],
    recap: ['Events live in partitioned, append-only logs with offsets.', 'Consumer groups share partitions; windows turn streams into aggregates.', 'Handle late events with event time and watermarks; make handlers idempotent.'],
    quiz: [
      Q('Events at seconds 5, 18, 33, 51, 62 and 70 fall into one-minute tumbling windows. How many are in the first window?', ['2', '4', '6', '5'], 1, 'The first window covers seconds 0 to 59, which contains the events at 5, 18, 33 and 51.'),
      Q('A consumer crashes after writing a result but before committing the offset. What happens on restart?', ['The event is lost', 'The event is processed again', 'Kafka deletes the topic', 'Nothing'], 1, 'With at-least-once delivery the uncommitted event is redelivered, so handlers should be idempotent.'),
      Q('Why can adding more consumers than partitions not increase throughput?', ['Consumers are rate limited', 'Each partition is read by at most one consumer in a group', 'Kafka forbids it', 'Offsets overflow'], 1, 'Partitions are the unit of parallelism; extra consumers in the group sit idle.'),
    ],
    refs: ['kafka-docs', 'flink-concepts', 'debezium'],
  },
  {
    id: 'p3-3-data-ingestion', minutes: 13, level: 'Intermediate',
    summary: 'Data ingestion brings data from source systems into your platform: by full or incremental loads, change data capture, API polling, webhooks or file drops. Reliable ingestion is incremental, resumable and keeps a raw copy.',
    keywords: ['data ingestion', 'full load', 'incremental load', 'high-water mark', 'change data capture', 'webhook', 'api pagination', 'checkpoint', 'landing zone', 'connectors'],
    goals: ['Compare full and incremental loads', 'Use a high-water mark safely', 'Explain change data capture', 'Ingest from paginated, rate-limited APIs with checkpoints'],
    what: '**Ingestion** is the first step of any pipeline: getting data out of sources and into a **landing zone** you control, usually as raw, immutable files or tables. Common patterns are **full loads** (copy everything), **incremental loads** (copy what changed since last time), **change data capture** (stream changes from a database log), **API polling**, **webhooks** (the source pushes events) and **file drops**.',
    why: 'AI systems depend on many sources: CRMs, ticketing tools, wikis, drives, product databases. Each has its own limits and quirks. Ingestion that re-copies everything is slow and expensive; ingestion that misses updates or deletes leaves stale or forbidden content in a RAG index. Getting ingestion right saves trouble in every later stage.',
    analogy: 'Ingestion is a postal service for data. You can photocopy the whole archive every night, or only collect new letters since the last pickup, or have the sender notify you each time they post one.',
    steps: [
      S('Many sources, one landing zone', 'SOURCES', 'Ingestion jobs pull from databases, SaaS APIs and file shares, and receive pushes from webhooks. Everything lands first as raw, timestamped data so later stages can be rerun without touching the sources again.', {
        ents: {
          a: db(...xy(-330, -120), { label: 'product DB' }),
          b: cld(...xy(-330, 0), { label: 'SaaS API', icon: 'globe' }),
          c: doc(...xy(-330, 120), { label: 'SFTP files', color: 'yellow', n: 2 }),
          z: db(...xy(120, 0), { label: 'raw landing zone' }),
          w: srv(...xy(-60, -200), { n: 1, label: 'webhook endpoint', color: 'purple' }),
        },
        links: { la: ln('a', 'z', { label: 'CDC' }), lb: ln('b', 'z', { label: 'poll' }), lc: ln('c', 'z', { label: 'file drop' }), lw: ln('w', 'z', { label: 'push' }) },
      }, { hud: [['Sources', 4]], events: [par(pk('la', 'changes', { c: 'data' }), pk('lb', 'page', { c: 'data' }), pk('lc', 'file', { c: 'data' }), pk('lw', 'event', { c: 'message' }))] }),
      S('Full versus incremental loads', 'INCREMENTAL', 'A full load copies all 2 million rows every run: simple, but slow and heavy on the source. An incremental load asks only for rows changed since the last run, using a **high-water mark** such as the largest `updated_at` seen so far.', {
        ents: {
          a: null, b: null, c: null, z: null, w: null,
          f: bars(-200, 0, [{ l: 'full load', v: 2000000, vl: '2,000,000', c: 'r' }, { l: 'incremental', v: 14000, vl: '14,000', c: 'g' }], { title: 'rows read per run', max: 2000000 }),
          q: card(220, 0, 'incremental query', ['SELECT * FROM tickets', "WHERE updated_at > '2026-03-04T02:00:00Z'", 'ORDER BY updated_at;', { t: 'then save new high-water mark', c: 'g' }], { tone: 'paper' }),
        },
      }, { hud: [['Rows read', '0.7%', 'good']] }),
      S('High-water marks need care', 'PITFALLS', 'Incremental loads miss changes in three classic ways: rows committed late with an older timestamp, updates that do not touch `updated_at`, and **hard deletes**, which leave no row to find. Overlap each window slightly and dedupe on the key, and reconcile counts or use CDC for deletes.', {
        ents: {
          f: null, q: null,
          t: tbl(0, 0, ['problem', 'symptom', 'mitigation'], [['late commit', 'row with older updated_at missed', 'overlap window by a few minutes, dedupe'], ['silent update', 'changed row never re-read', 'trigger or CDC keeps updated_at honest'], ['hard delete', 'deleted ticket stays in index', 'CDC or periodic full reconcile']], { title: 'incremental load pitfalls', cellC: { '2,1': 'r' } }),
        },
      }, { hud: [['Deletes seen', 'only with CDC', 'warn']] }),
      S('Change data capture', 'CDC', 'CDC reads the database\'s own change log (for example the Postgres write-ahead log) and emits an event for every insert, update and delete, in order. Tools such as Debezium publish these to a stream, so downstream copies, search indexes and vector stores stay in sync, deletes included.', {
        ents: {
          t: null,
          d: db(...xy(-320, 0), { label: 'Postgres (WAL)' }),
          c: blk(...xy(-70, 0), { w: 2.2, d: 2.2, h: 14, color: 'purple', label: 'CDC connector', icon: 'bolt' }),
          s: que(...xy(170, 0), { n: 4, label: 'change stream' }),
          v: db(...xy(380, -80), { label: 'vector index' }),
          wh: db(...xy(380, 90), { label: 'warehouse' }),
        },
        links: { a: ln('d', 'c', { label: 'read log' }), b: ln('c', 's'), c: ln('s', 'v'), e: ln('s', 'wh') },
      }, { hud: [['Deletes captured', 'yes', 'good']], events: [pk('a', 'INSERT', { c: 'data' }), pk('b', 'insert', { c: 'ok' }), pk('a', 'DELETE', { c: 'fail' }), pk('b', 'delete', { c: 'fail' }), par(pk('c', 'remove vec', { c: 'fail' }), pk('e', 'delete row', { c: 'fail' }))] }),
      S('Ingesting from APIs', 'API', 'SaaS APIs return data in pages and enforce rate limits. A robust ingester follows the pagination cursor, backs off on HTTP 429 using the Retry-After header, and saves a **checkpoint** after each page so a crash resumes where it stopped instead of starting over.', {
        ents: {
          d: null, c: null, s: null, v: null, wh: null,
          i: srv(...xy(-280, 0), { n: 1, label: 'ingester' }),
          api: cld(...xy(60, 0), { label: 'ticketing API', icon: 'globe' }),
          ck: card(-280, -150, 'checkpoint', ['cursor = "c_8f2a"', 'pages done = 37'], { tone: 'amber' }),
          z: db(...xy(330, 100), { label: 'raw/tickets/' }),
        },
        links: { r: ln('i', 'api'), w: ln('i', 'z', { label: 'write page' }), k: ln('i', 'ck', { style: 'dashed' }) },
      }, { hud: [['Resume after crash', 'from page 38', 'good']], events: [pk('r', 'GET ?cursor=', { c: 'request' }), pk('r', '100 items', { c: 'response', back: true }), par(pk('w', 'page', { c: 'data' }), pk('k', 'save', { c: 'message' })), pk('r', 'GET', { c: 'request' }), pk('r', '429 Retry-After: 30', { c: 'fail', back: true })] }),
    ],
    examples: [
      'Syncing a help-centre API every 15 minutes with an `updated_since` parameter and storing each page as raw JSON.',
      'Using CDC on a product catalogue database so the semantic product search index updates within seconds and drops deleted items.',
      'Receiving webhook events for new support tickets and writing them to a queue before processing, so traffic spikes do not lose events.',
    ],
    code: { lang: 'python', title: 'resumable, rate-limit-aware API ingestion', src: `
import json, pathlib, time
import httpx

CKPT = pathlib.Path("state/tickets_cursor.json")

def ingest(client: httpx.Client, since: str) -> None:
    state = json.loads(CKPT.read_text()) if CKPT.exists() else {"cursor": None}
    while True:
        params = {"updated_since": since, "limit": 100}
        if state["cursor"]:
            params["cursor"] = state["cursor"]
        r = client.get("/api/v2/tickets", params=params, timeout=30)
        if r.status_code == 429:
            time.sleep(int(r.headers.get("Retry-After", "30")))
            continue
        r.raise_for_status()
        body = r.json()
        out = pathlib.Path(f"raw/tickets/{int(time.time() * 1000)}.json")
        out.write_text(json.dumps(body["items"]))           # land raw data first
        state["cursor"] = body.get("next_cursor")
        CKPT.write_text(json.dumps(state))                   # checkpoint per page
        if not state["cursor"]:
            break`, caption: 'Land raw pages, checkpoint after each one, and honour Retry-After.' },
    details: [
      'Record ingestion metadata with every batch: source, extraction time, high-water mark, row count and schema version. It makes debugging and lineage possible.',
      'Webhooks can arrive twice, out of order or not at all. Acknowledge quickly, queue the event, process idempotently, and run a periodic reconciliation poll.',
      'For RAG connectors, ingest access-control lists along with content, so retrieval can later filter by what each user is allowed to see.',
      'Respect source systems: schedule heavy loads off-peak, read from replicas where possible, and stay within API terms and rate limits.',
    ],
    myths: [
      ['"Incremental loads with updated_at are always complete."', 'They miss hard deletes and any change that does not bump the timestamp. Reconcile or use CDC.'],
      ['"Transform during ingestion to save space."', 'Keeping the raw copy lets you fix transforms later without re-pulling from sources that may have changed or expired.'],
    ],
    recap: ['Land raw data from every source in one place.', 'Prefer incremental loads, but watch for late commits and deletes.', 'Use CDC for databases; checkpoint and back off for APIs.'],
    quiz: [
      Q('An incremental load uses WHERE updated_at > last_run. What does it miss?', ['New rows', 'Hard-deleted rows', 'Updated rows', 'Nothing'], 1, 'A deleted row no longer exists to match the query, so the copy keeps it until a reconcile or CDC removes it.'),
      Q('Why save a checkpoint after each API page?', ['To speed up the API', 'So a crash resumes from the last page instead of restarting', 'It is required by HTTP', 'To compress data'], 1, 'Checkpoints make long ingestions resumable and avoid re-reading pages that already landed.'),
    ],
    refs: ['debezium', 'mdn-429', 'aws-backoff'],
  },
  {
    id: 'p3-3-data-storage', minutes: 14, level: 'Intermediate',
    summary: 'Different workloads need different storage: transactional databases, analytical warehouses, object-storage data lakes with table formats, and specialised stores such as vector indexes. Picking the right one per access pattern keeps systems fast and affordable.',
    keywords: ['data storage', 'oltp', 'olap', 'data warehouse', 'data lake', 'object storage', 'lakehouse', 'iceberg', 'delta lake', 'vector store', 'storage tiers'],
    goals: ['Match workloads to OLTP, OLAP and object storage', 'Explain what table formats add to a data lake', 'Plan storage tiers and lifecycle rules', 'Place each artifact of an AI system in a suitable store'],
    what: '**OLTP** databases (Postgres, MySQL) handle many small reads and writes with transactions. **OLAP** warehouses (BigQuery, Snowflake, Redshift, DuckDB locally) scan and aggregate large tables using columnar storage. **Object storage** (Amazon S3, Google Cloud Storage, Azure Blob) holds files cheaply and durably, forming a **data lake**; **table formats** such as Apache Iceberg and Delta Lake add database features on top. **Vector stores** index embeddings for similarity search.',
    why: 'An AI product touches all of these: user accounts and conversations in an OLTP database, raw documents and model artifacts in object storage, evaluation history in a warehouse, embeddings in a vector index. Running analytics on the production database or serving users from the lake causes slowdowns and outages.',
    analogy: 'A shop keeps today\'s cash in the till (OLTP), its accounts in ledgers designed for yearly reports (OLAP), and old boxes in a cheap warehouse across town (object storage). Each is right for its job and wrong for the others.',
    steps: [
      S('Match the store to the access pattern', 'OVERVIEW', 'Start from how data is read and written: many small transactions, big scans, cheap bulk files or similarity search. The access pattern, not the data itself, decides the store.', {
        ents: {
          t: tbl(0, 0, ['store', 'access pattern', 'AI example'], [['OLTP database', 'small reads/writes, transactions', 'users, conversations, feedback'], ['warehouse (OLAP)', 'large scans, aggregates', 'eval results, usage analytics'], ['object storage (lake)', 'cheap bulk files', 'raw docs, datasets, model weights'], ['vector store', 'nearest-neighbour search', 'chunk embeddings for RAG']], { title: 'where things live' }),
        },
      }, { hud: [['Stores', 4]] }),
      S('OLTP versus OLAP', 'OLTP / OLAP', 'An OLTP query touches a few rows by key in milliseconds, thousands of times per second. An OLAP query scans millions of rows but only a few columns, so warehouses store data by column, compress it and scan in parallel. Mixing the two on one system makes both slow.', {
        ents: {
          t: null,
          a: card(-230, -10, 'OLTP query', ['SELECT * FROM conversations', 'WHERE id = 81723;', { t: 'rows touched: 1', c: 'g' }, { t: '~1 ms with an index', c: 'g' }], { tone: 'blue' }),
          b: card(230, -10, 'OLAP query', ['SELECT model, avg(score)', 'FROM eval_runs', "WHERE day >= '2026-01-01'", 'GROUP BY model;', { t: 'rows scanned: 40M, 2 columns', c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['Rule', 'do not run analytics on prod DB', 'warn']] }),
      S('Object storage and the data lake', 'LAKE', 'Object storage keeps files under keys in buckets, with very high durability and low cost per gigabyte. Organising keys by dataset and partition (for example `lake/tickets/day=2026-03-04/part-0.parquet`) lets engines read only what they need.', {
        ents: {
          a: null, b: null,
          bk: cld(...xy(-250, 0), { label: 's3://company-lake', icon: 'cloud' }),
          f: card(150, 0, 'keys (prefixes act like folders)', ['raw/confluence/2026-03-04/page-1182.html', 'lake/tickets/day=2026-03-03/part-0.parquet', 'lake/tickets/day=2026-03-04/part-0.parquet', 'models/router/v12/model.safetensors'], { tone: 'paper' }),
        },
        links: { l: ln('bk', 'f', { style: 'dashed' }) },
      }, { hud: [['Cost', 'low per GB', 'good']] }),
      S('Table formats add database features', 'TABLE FORMATS', 'Plain files have no transactions: two writers can corrupt a dataset, and readers can see half-written data. Iceberg and Delta Lake keep a metadata log of **snapshots** on top of Parquet files, adding atomic commits, schema evolution and **time travel** to earlier versions.', {
        ents: {
          bk: null, f: null,
          s: stk(...xy(-200, 0), ['snapshot 1', 'snapshot 2', 'snapshot 3 (current)'], { label: 'table metadata log', colors: ['blue', 'blue', 'green'] }),
          p: card(200, 0, 'data files (Parquet)', ['part-001.parquet  (snap 1, 2, 3)', 'part-002.parquet  (snap 2, 3)', 'part-003.parquet  (snap 3)'], { tone: 'paper' }),
        },
        links: { l: ln('s', 'p', { label: 'points to' }) },
      }, { hud: [['Atomic commits', 'yes', 'good'], ['Time travel', 'yes', 'good']] }),
      S('Tiers and lifecycle', 'TIERS', 'Not all data is read equally. Keep recent, frequently read data in fast, more expensive storage, and move older data to cheaper, slower tiers with lifecycle rules. Delete what you no longer need or are not allowed to keep.', {
        ents: {
          s: null, p: null,
          t: tbl(0, 0, ['tier', 'example', 'read speed', 'cost'], [['hot', 'last 30 days of conversations', 'ms', 'highest'], ['warm', 'last year of logs (infrequent access)', 'ms, fee per read', 'lower'], ['cold / archive', 'raw data kept for audits', 'minutes to hours', 'lowest'], ['deleted', 'past the retention period', 'n/a', 'none']], { title: 'lifecycle by age', hl: { 0: 'o' } }),
        },
      }, { hud: [['Lifecycle rules', 'automatic', 'good']] }),
    ],
    examples: [
      'Storing chat conversations in Postgres for the app, exporting them nightly to Parquet in object storage for analysis.',
      'Keeping evaluation runs in a warehouse table so teams can compare model versions with SQL over months of history.',
      'Using an Iceberg table for a training dataset so a model can be traced to the exact snapshot it was trained on.',
    ],
    code: { lang: 'python', title: 'query Parquet in object storage with DuckDB', src: `
import duckdb

con = duckdb.connect()
con.execute("INSTALL httpfs; LOAD httpfs;")            # S3 support

df = con.execute("""
    SELECT model, avg(score) AS avg_score, count(*) AS n
    FROM read_parquet('s3://company-lake/eval_runs/day=2026-03-*/*.parquet',
                      hive_partitioning = true)
    GROUP BY model
    ORDER BY avg_score DESC
""").df()
print(df)`, caption: 'Columnar files plus a partitioned layout make a laptop a capable analytics engine.' },
    details: [
      'Many teams start with Postgres plus pgvector for everything small and add a warehouse, lake or dedicated vector database as volume grows.',
      'Object storage is not a filesystem: renames can be copies, and listing many keys is slow. Write new files rather than modifying old ones.',
      'Keep large binary artifacts (model weights, PDFs, images) in object storage and store only their keys and metadata in databases.',
      'Encryption at rest, access policies and retention rules apply to every store, including caches and vector indexes that hold copies of sensitive text.',
    ],
    myths: [
      ['"A data lake is just a dumping ground."', 'With partitioned columnar files, table formats and a catalogue, a lake supports reliable, governed analytics, often called a lakehouse.'],
      ['"One database can do it all."', 'It can for small systems. At scale, transactional, analytical and search workloads compete for the same resources and need separate stores.'],
    ],
    recap: ['OLTP for transactions, OLAP for scans, object storage for cheap files.', 'Table formats add snapshots, atomic commits and time travel to lakes.', 'Tier data by age and delete what you should not keep.'],
    quiz: [
      Q('Where should a dashboard of average evaluation scores across 40 million runs be computed?', ['The production OLTP database', 'An analytical warehouse or columnar files', 'The vector store', 'In the browser'], 1, 'Large scans and aggregates are what OLAP systems and columnar formats are designed for.'),
      Q('What does a table format such as Iceberg add to Parquet files in object storage?', ['Faster networks', 'Snapshots with atomic commits, schema evolution and time travel', 'Embeddings', 'Compression only'], 1, 'The metadata log turns a set of files into a table with transactional guarantees and history.'),
    ],
    refs: ['s3-docs', 'iceberg-docs', 'delta-docs', 'duckdb-docs'],
  },
  {
    id: 'p3-3-data-versioning', minutes: 12, level: 'Intermediate',
    summary: 'Data versioning records exactly which data a model, evaluation or report used, so results can be reproduced, compared and rolled back. Code alone is not enough: the same code on different data gives a different model.',
    keywords: ['data versioning', 'reproducibility', 'snapshot', 'content hash', 'dvc', 'time travel', 'dataset registry', 'lineage', 'immutable data'],
    goals: ['Explain why models need data versions', 'Create immutable, hashed dataset versions', 'Track large data with DVC alongside Git', 'Record data versions with every model and evaluation'],
    what: '**Data versioning** gives each state of a dataset a stable identifier, such as a content hash, a snapshot ID or a tag like `tickets-eval@v3`, and keeps old versions retrievable. Tools include DVC (Git-style versioning for files in remote storage), table formats with time travel (Iceberg, Delta), lakeFS, and dataset hubs such as Hugging Face Datasets.',
    why: 'A model or evaluation result is a function of code, data and configuration. When an eval score drops, you need to know whether the model changed or the eval set did. Regulations and audits may require showing what data trained a model. Without versions, "retrain the model from last quarter" is impossible.',
    analogy: 'Versioning data is like keeping dated editions of a textbook. If two students got different exam results, you first check whether they studied the same edition.',
    steps: [
      S('A result needs three versions', 'WHY', 'The same training code run on two versions of the data produces two different models. To reproduce or explain a result, record the code commit, the data version and the configuration together.', {
        ents: {
          c: blk(...xy(-300, -110), { w: 2, d: 2, h: 12, color: 'blue', label: 'code @ a41f9c2', icon: 'code' }),
          d: blk(...xy(-300, 0), { w: 2, d: 2, h: 12, color: 'yellow', label: 'data @ tickets-v3', icon: 'db' }),
          g: blk(...xy(-300, 110), { w: 2, d: 2, h: 12, color: 'purple', label: 'config @ lr=3e-4', icon: 'gear' }),
          m: blk(...xy(150, 0), { w: 2.6, d: 2.6, h: 18, color: 'green', label: 'model router-v12', icon: 'brain' }),
        },
        links: { a: ln('c', 'm'), b: ln('d', 'm'), e: ln('g', 'm') },
      }, { hud: [['Reproducible', 'only with all 3', 'warn']], events: [par(pk('a', '', { c: 'data' }), pk('b', '', { c: 'data' }), pk('e', '', { c: 'data' }))] }),
      S('Immutable, hashed versions', 'SNAPSHOTS', 'Never edit a published dataset in place. Write a new version and identify it by a hash of its content: if a single byte changes, the hash changes. Anyone can verify they have exactly the data a result was built on.', {
        ents: {
          c: null, d: null, g: null, m: null,
          s: tbl(0, 0, ['version', 'rows', 'content hash (sha256, short)', 'note'], [['v1', '4,800', '9c1e...a7', 'initial'], ['v2', '5,200', '41b0...3d', '+400 billing cases'], ['v3', '5,150', 'e7f2...10', '-50 duplicates removed']], { title: 'tickets-eval versions', hl: { 2: 'g' } }),
        },
      }, { hud: [['Editing in place', 'never', 'good']] }),
      S('DVC: Git for the pointers', 'DVC', 'Large files do not belong in Git. DVC stores the data in remote storage, keyed by hash, and commits a small pointer file with that hash to Git. Checking out an old commit and running `dvc pull` restores the matching data.', {
        ents: {
          s: null,
          git: card(-230, -40, 'Git repo', ['train.py', 'params.yaml', { t: 'data/tickets.parquet.dvc', b: 1 }, '  md5: e7f2...10', '  size: 48 MB'], { tone: 'paper' }),
          rm: cld(...xy(220, -40), { label: 'remote: s3://dvc-cache', icon: 'cloud' }),
          f: doc(...xy(220, 120), { label: 'e7f2...10 (48 MB)', color: 'yellow' }),
        },
        links: { a: ln('git', 'rm', { label: 'dvc push / pull', style: 'dashed' }), b: ln('rm', 'f') },
      }, { hud: [['In Git', 'pointer only', 'good']], events: [pk('a', 'hash', { c: 'token' }), pk('b', 'data', { c: 'heavy', sq: true })] }),
      S('Time travel in tables', 'TIME TRAVEL', 'For warehouse and lakehouse tables, snapshot IDs or timestamps serve as versions. You can query the table as it was when a model was trained, even after later updates, as long as the snapshot has not been expired.', {
        ents: {
          git: null, rm: null, f: null,
          q: card(0, -40, 'query an old snapshot', ['-- Delta Lake', 'SELECT * FROM tickets VERSION AS OF 42;', '', '-- Iceberg (Spark SQL)', "SELECT * FROM tickets TIMESTAMP AS OF '2026-03-01 00:00:00';"], { tone: 'paper' }),
          n: card(0, 110, 'note', ['old snapshots are expired by retention jobs', { t: 'tag snapshots you must keep', c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['Version id', 'snapshot']] }),
      S('Record versions with every result', 'REGISTRY', 'Store the data version in the model registry, the evaluation report and the experiment tracker. Then "why did the score change?" becomes a diff: same model, new eval set version, 50 duplicates removed.', {
        ents: {
          q: null, n: null,
          r: tbl(0, 0, ['run', 'model', 'eval data', 'accuracy'], [['Mar 01', 'router-v12', 'tickets-eval@v2', '0.871'], ['Mar 08', 'router-v12', 'tickets-eval@v3', '0.858'], ['Mar 08', 'router-v13', 'tickets-eval@v3', '0.884']], { title: 'evaluation history', cellC: { '1,2': 'o', '1,3': 'o' } }),
        },
      }, { hud: [['Score drop explained by', 'data version', 'good']] }),
    ],
    examples: [
      'Tagging an evaluation set as `support-eval@v7` and printing that tag in every eval report.',
      'Using DVC so a fine-tuning dataset of 2 GB is versioned with the training code without bloating the Git repository.',
      'Querying an Iceberg table by snapshot to rebuild the exact training set used for a model under audit.',
    ],
    code: { lang: 'bash', title: 'versioning a dataset with DVC', src: `
# one-time setup
dvc init
dvc remote add -d storage s3://dvc-cache/support-bot

# version the data: Git tracks the small .dvc pointer, DVC uploads the file
dvc add data/tickets-eval.parquet
git add data/tickets-eval.parquet.dvc data/.gitignore
git commit -m "tickets-eval v3: remove 50 duplicates"
git tag tickets-eval-v3
dvc push

# later: restore exactly that version
git checkout tickets-eval-v3
dvc pull`, caption: 'The Git tag names the version; the hash in the .dvc file guarantees the bytes.' },
    details: [
      'Version evaluation sets as carefully as training sets. Comparing models across different eval versions is a common source of false conclusions.',
      'Hash after normalising (sorted rows, fixed column order) if you want logically identical datasets to share a version.',
      'Prompts, retrieval indexes and chunking settings are also data for an LLM application. Version them so an answer can be traced to its context.',
      'Retention policies and privacy deletion requests can conflict with keeping every version. Decide which versions must be kept and how deletions propagate.',
    ],
    myths: [
      ['"Git history is enough."', 'Git versions code. The data a script reads from a database or bucket can change underneath without any commit.'],
      ['"Versioning means copying everything every time."', 'Content-addressed storage and table snapshots share unchanged files, so only differences take extra space.'],
    ],
    recap: ['Results depend on code, data and config: version all three.', 'Publish immutable, hashed dataset versions.', 'Use DVC or table snapshots, and record versions with every model and eval.'],
    quiz: [
      Q('An eval score dropped but the model did not change. What should you check first?', ['GPU temperature', 'Whether the evaluation data version changed', 'The font', 'Network speed'], 1, 'If the eval set changed, the score change may reflect the data, not the model.'),
      Q('What does DVC commit to Git for a large dataset?', ['The entire file', 'A small pointer file containing the hash', 'Nothing', 'A zip archive'], 1, 'Git stores the lightweight pointer; the data itself lives in remote storage under its hash.'),
    ],
    refs: ['dvc-docs', 'delta-docs', 'iceberg-docs', 'hf-datasets'],
  },
  {
    id: 'p3-3-data-lineage', minutes: 12, level: 'Intermediate',
    summary: 'Data lineage maps where data comes from, how it is transformed and where it goes. It answers "what breaks if this changes?" and "where did this bad number come from?", and for AI systems, "which sources fed this answer?".',
    keywords: ['data lineage', 'provenance', 'impact analysis', 'root cause', 'column-level lineage', 'openlineage', 'metadata', 'catalog', 'citations'],
    goals: ['Read a lineage graph of datasets and jobs', 'Use lineage for impact analysis and root-cause analysis', 'Explain column-level lineage', 'Capture lineage automatically and use provenance in RAG'],
    what: '**Data lineage** is a graph whose nodes are datasets (tables, files, indexes, models, dashboards) and jobs, and whose edges show which job read which inputs and wrote which outputs. **Column-level lineage** tracks individual fields. **Provenance** is the same idea applied to a single result, such as the documents behind one generated answer.',
    why: 'Pipelines grow into dozens of tables feeding models and dashboards. Without lineage, renaming a column breaks something nobody knew depended on it, and a wrong number takes days to trace. For AI, provenance supports citations, debugging bad answers, honouring deletion requests and showing regulators what a model was trained on.',
    analogy: 'Lineage is a family tree for data. When a trait shows up in a grandchild, you can trace which ancestor it came from, and when an ancestor changes, you know which descendants to warn.',
    steps: [
      S('A graph of datasets and jobs', 'GRAPH', 'Sources flow through jobs into tables, and tables feed a model, a RAG index and a dashboard. Each edge was recorded when a job ran and declared what it read and wrote.', {
        ents: {
          a: db(...xy(-360, -100), { label: 'crm.accounts' }),
          b: db(...xy(-360, 60), { label: 'zendesk.tickets' }),
          j: blk(...xy(-150, -20), { w: 2, d: 2, h: 12, color: 'yellow', label: 'job: build_tickets', icon: 'gear' }),
          t: db(...xy(60, -20), { label: 'mart.tickets' }),
          m: blk(...xy(280, -150), { w: 2, d: 2, h: 14, color: 'green', label: 'router model', icon: 'brain' }),
          r: blk(...xy(280, -10), { w: 2, d: 2, h: 14, color: 'purple', label: 'RAG index', icon: 'search' }),
          d: blk(...xy(280, 130), { w: 2, d: 2, h: 14, color: 'blue', label: 'support dashboard', icon: 'chart' }),
        },
        links: { aj: ln('a', 'j'), bj: ln('b', 'j'), jt: ln('j', 't'), tm: ln('t', 'm'), tr: ln('t', 'r'), td: ln('t', 'd') },
      }, { hud: [['Nodes', 7]] }),
      S('Impact analysis: what will break?', 'IMPACT', 'The CRM team plans to rename `accounts.plan` to `tier`. Following edges downstream shows every affected asset before the change ships, so owners can be warned and code updated.', {
        ents: {
          a: db(...xy(-360, -100), { label: 'crm.accounts (change)', color: 'red' }),
          j: blk(...xy(-150, -20), { w: 2, d: 2, h: 12, color: 'red', label: 'job: build_tickets', icon: 'gear' }),
          t: db(...xy(60, -20), { label: 'mart.tickets (affected)', color: 'red' }),
          m: blk(...xy(280, -150), { w: 2, d: 2, h: 14, color: 'red', label: 'router model', icon: 'brain' }),
          r: blk(...xy(280, -10), { w: 2, d: 2, h: 14, color: 'red', label: 'RAG index', icon: 'search' }),
          d: blk(...xy(280, 130), { w: 2, d: 2, h: 14, color: 'red', label: 'support dashboard', icon: 'chart' }),
        },
      }, { hud: [['Downstream assets', 5, 'warn']], events: [pk('aj', 'impact', { c: 'fail' }), pk('jt', 'impact', { c: 'fail' }), par(pk('tm', '', { c: 'fail' }), pk('tr', '', { c: 'fail' }), pk('td', '', { c: 'fail' }))] }),
      S('Root cause: where did it go wrong?', 'ROOT CAUSE', 'The dashboard shows a sudden drop in tickets. Walking upstream, the mart table is fine in shape but small in volume, and its last run read a zendesk extract that loaded only half the day. Lineage turns a hunt into a short walk.', {
        ents: {
          a: db(...xy(-360, -100), { label: 'crm.accounts' }),
          b: db(...xy(-360, 60), { label: 'zendesk.tickets (partial load)', color: 'red' }),
          t: db(...xy(60, -20), { label: 'mart.tickets (half volume)' }),
          j: blk(...xy(-150, -20), { w: 2, d: 2, h: 12, color: 'yellow', label: 'job: build_tickets', icon: 'gear' }),
          m: blk(...xy(280, -150), { w: 2, d: 2, h: 14, color: 'green', label: 'router model', icon: 'brain' }),
          r: blk(...xy(280, -10), { w: 2, d: 2, h: 14, color: 'purple', label: 'RAG index', icon: 'search' }),
          d: blk(...xy(280, 130), { w: 2, d: 2, h: 14, color: 'blue', label: 'dashboard: tickets -48%', icon: 'chart' }),
        },
      }, { hud: [['Root cause', 'partial source load', 'bad']], events: [pk('td', 'trace', { c: 'message', back: true }), pk('jt', 'trace', { c: 'message', back: true }), pk('bj', 'found', { c: 'fail', back: true }), pulse('b', 'fail')] }),
      S('Column-level lineage', 'COLUMNS', 'Table-level lineage says mart.tickets depends on crm.accounts. Column-level lineage says exactly that `mart.tickets.customer_tier` is computed from `crm.accounts.plan`, and that no other column uses it. It narrows impact and lets sensitivity labels such as "contains email" flow downstream.', {
        ents: {
          a: null, b: null, j: null, t: null, m: null, r: null, d: null,
          x: tbl(-230, 0, ['crm.accounts'], [['id'], ['plan'], ['email']], { title: 'source columns', cellC: { '1,0': 'o', '2,0': 'r' } }),
          y: tbl(230, 0, ['mart.tickets'], [['ticket_id'], ['customer_tier'], ['contact_email (PII)']], { title: 'derived columns', cellC: { '1,0': 'o', '2,0': 'r' } }),
        },
        links: { p: ln('x', 'y', { label: 'plan -> customer_tier' }) },
      }, { hud: [['PII label', 'propagated', 'good']] }),
      S('Capture lineage automatically', 'CAPTURE', 'Hand-drawn lineage goes stale. Standards such as OpenLineage let orchestrators and engines emit a run event listing inputs and outputs every time a job runs, collected by a metadata service. For RAG, store chunk IDs with every answer so its sources are traceable too.', {
        ents: {
          x: null, y: null,
          o: srv(...xy(-300, 0), { n: 2, label: 'Airflow / Spark / dbt' }),
          e: card(0, -110, 'run event', ['job: build_tickets', 'inputs: crm.accounts, zendesk.tickets', 'outputs: mart.tickets', 'run: 2026-03-04 02:00, success'], { tone: 'paper' }),
          ms: db(...xy(280, 0), { label: 'metadata service' }),
          ans: card(0, 130, 'answer provenance', ['answer #5512 cited:', 'chunk kb-1182#3, kb-0907#1', 'index version: kb@2026-03-04'], { tone: 'violet' }),
        },
        links: { a: ln('o', 'ms', { label: 'emit per run' }) },
      }, { hud: [['Lineage', 'always current', 'good']], events: [pk('a', 'lineage event', { c: 'message' })] }),
    ],
    examples: [
      'Before dropping a deprecated column, a data engineer checks lineage and finds an evaluation dashboard still reads it.',
      'A wrong revenue number on an executive dashboard is traced in minutes to a currency conversion job that ran on stale rates.',
      'A user asks to delete their data; lineage shows which derived tables, embeddings and training sets contain their records.',
    ],
    code: { lang: 'python', title: 'a minimal OpenLineage-style run event', src: `
import datetime as dt, json, uuid

event = {
    "eventType": "COMPLETE",
    "eventTime": dt.datetime.now(dt.timezone.utc).isoformat(),
    "run": {"runId": str(uuid.uuid4())},
    "job": {"namespace": "support-pipelines", "name": "build_tickets"},
    "inputs": [{"namespace": "warehouse", "name": "crm.accounts"},
               {"namespace": "warehouse", "name": "zendesk.tickets"}],
    "outputs": [{"namespace": "warehouse", "name": "mart.tickets"}],
    "producer": "https://example.com/support-pipelines",
}
print(json.dumps(event, indent=2))   # send to a lineage backend such as Marquez`, caption: 'Integrations for Airflow, Spark and dbt emit events like this automatically.' },
    details: [
      'Lineage is part of a broader data catalogue that also records owners, descriptions, schemas, quality results and sensitivity tags.',
      'SQL parsing can derive column-level lineage from transformation code, which is how many dbt and warehouse lineage tools work.',
      'For models, record training data versions and feature sources in the model registry; that is lineage across the ML boundary.',
      'In RAG systems, keep document IDs, chunk IDs and index versions with every logged answer to support citations, debugging and deletion.',
    ],
    myths: [
      ['"Lineage is documentation."', 'Useful lineage is collected automatically from real runs. Hand-maintained diagrams drift from reality within weeks.'],
      ['"Only big companies need lineage."', 'Any team with more than a handful of pipelines feeding models or dashboards benefits, and open standards make it cheap to start.'],
    ],
    recap: ['Lineage is a graph of datasets and jobs.', 'Walk downstream for impact, upstream for root cause.', 'Capture it automatically, at column level where possible, and keep provenance for AI answers.'],
    quiz: [
      Q('A source column will be renamed. Which lineage direction shows what breaks?', ['Upstream', 'Downstream', 'Neither', 'Both equally'], 1, 'Assets that consume the column sit downstream of it, so follow edges away from the source.'),
      Q('Why log chunk IDs with every RAG answer?', ['To make answers longer', 'So each answer can be traced to its source passages for citations, debugging and deletion', 'To speed up retrieval', 'It is required by HTTP'], 1, 'Provenance links an answer to the exact content that shaped it.'),
    ],
    refs: ['openlineage', 'dbt-docs', 'airflow-docs'],
  },
  {
    id: 'p3-3-data-privacy-and-access-control', minutes: 15, level: 'Intermediate',
    summary: 'Data privacy and access control decide who can see which data and how personal data is minimised, protected and deleted. In AI systems they also govern what reaches prompts, logs, training sets and retrieval results.',
    keywords: ['data privacy', 'pii', 'access control', 'rbac', 'least privilege', 'row-level security', 'masking', 'pseudonymisation', 'redaction', 'retention', 'gdpr', 'permission-aware retrieval'],
    goals: ['Classify data by sensitivity and identify personal data', 'Apply least privilege with roles, row-level security and masking', 'Minimise and redact personal data before it reaches an LLM', 'Enforce document permissions in retrieval and handle retention and deletion'],
    what: '**Personal data** (often called PII) is information about an identifiable person: names, emails, phone numbers, addresses, account IDs, and also free text that mentions them. **Access control** limits who can read or change data, typically with **roles** (RBAC), **row-level security** and **column masking**. **Privacy** practices include data minimisation, **pseudonymisation**, **redaction**, retention limits and honouring deletion requests.',
    why: 'AI systems copy data into many new places: prompts sent to model providers, logs, caches, embeddings, fine-tuning sets and evaluation files. Each copy is a new exposure. A RAG assistant that ignores document permissions can reveal salary spreadsheets to anyone who asks. Laws such as the EU GDPR set obligations for personal data, and customers expect them to be met.',
    analogy: 'A hospital record room: staff badges open only the drawers their role needs, some fields are blacked out on copies, files are shredded on schedule, and every access is written in a log.',
    steps: [
      S('Know what you hold', 'CLASSIFY', 'Start by classifying datasets and columns by sensitivity. Free-text fields such as ticket bodies and chat messages often contain personal data even when no column is named "email".', {
        ents: {
          t: tbl(0, 0, ['level', 'example', 'handling'], [['public', 'product docs', 'no restrictions'], ['internal', 'roadmaps, metrics', 'employees only'], ['confidential', 'customer tickets, chat logs', 'need-to-know, redact for AI'], ['restricted', 'payment data, health data, credentials', 'strictest controls, never in prompts']], { title: 'data classification', hl: { 2: 'o', 3: 'r' } }),
        },
      }, { hud: [['Hidden PII', 'in free text', 'warn']] }),
      S('Least privilege with roles', 'RBAC', 'Grant each role only what its job needs. Roles map to permissions on datasets, and people or services get roles. Service accounts for AI pipelines deserve the same scrutiny as humans: a summarisation job needs read access to tickets, not to payroll.', {
        ents: {
          t: null,
          m: mx(0, 0, [['read', 'read', '-', '-'], ['read', 'read', 'read', '-'], ['read', '-', '-', '-'], ['read', '-', '-', 'read']], { title: 'role x dataset permissions', rowLabels: ['support agent', 'support lead', 'RAG ingest job', 'HR admin'], colLabels: ['kb_articles', 'tickets', 'csat_scores', 'payroll'], cell: 96, cellH: 32, fs: 10, hl: { '2,0': 'g', '3,3': 'o' } }),
        },
      }, { hud: [['Default access', 'none', 'good']] }),
      S('Row-level security and masking', 'RLS', 'The same query can return different rows and values depending on who runs it. Row-level security filters rows by policy, for example a regional team sees only its region; column masking hides or partially shows sensitive values.', {
        ents: {
          m: null,
          a: tbl(-240, 0, ['ticket', 'region', 'email'], [['T1', 'EU', 'ana@mail.com'], ['T2', 'US', 'li@mail.com'], ['T3', 'EU', 'joe@mail.com']], { title: 'admin sees' }),
          b: tbl(240, 0, ['ticket', 'region', 'email'], [['T1', 'EU', 'a***@mail.com'], ['T3', 'EU', 'j***@mail.com']], { title: 'EU agent sees', cellC: { '0,2': 'o', '1,2': 'o' } }),
        },
        links: { l: ln('a', 'b', { label: 'policy' }) },
      }, { hud: [['Same SQL', 'different result', 'good']] }),
      S('Minimise before prompting', 'REDACT', 'Send a model only what the task needs. Detect and replace personal data with placeholders before the prompt leaves your system, and restore it afterwards if the answer must mention it. Apply the same redaction to logs.', {
        ents: {
          a: null, b: null,
          i: card(-260, 0, 'raw ticket', ['Hi, I am Ana Silva, card ending 4417.', 'Call me on +44 20 7946 0018.', 'My export keeps failing.'], { tone: 'red' }),
          rd: shield(...xy(0, 0), { label: 'PII redaction' }),
          o: card(270, 0, 'prompt text', ['Hi, I am [PERSON_1], card ending [CARD].', 'Call me on [PHONE_1].', 'My export keeps failing.'], { tone: 'green' }),
        },
        links: { a: ln('i', 'rd'), b: ln('rd', 'o') },
      }, { hud: [['PII sent to model', 0, 'good']], events: [pk('a', 'raw', { c: 'poison' }), pk('b', 'redacted', { c: 'ok' })] }),
      S('Permission-aware retrieval', 'RAG ACL', 'A RAG index must remember who may read each document. Store access-control metadata with every chunk at ingestion and filter retrieval by the requesting user\'s permissions. Otherwise the assistant becomes a way around your access controls.', {
        ents: {
          i: null, rd: null, o: null,
          u: usr(...xy(-330, 0), { label: 'support agent' }),
          s: blk(...xy(-90, 0), { w: 2.4, d: 2.4, h: 14, color: 'purple', label: 'search + ACL filter', icon: 'search' }),
          ok: doc(...xy(180, -100), { label: 'kb-1182 (all staff)', color: 'green', mark: 'ok' }),
          no: doc(...xy(180, 100), { label: 'salary-bands.xlsx (HR only)', color: 'red', mark: 'bad' }),
        },
        links: { q: ln('u', 's'), a: ln('s', 'ok'), b: ln('s', 'no', { style: 'dashed' }) },
      }, { hud: [['Leak through RAG', 'blocked', 'good']], events: [pk('q', 'query + groups', { c: 'user' }), par(pk('a', 'allowed', { c: 'ok' }), pk('b', 'filtered out', { c: 'fail', lost: true }))] }),
      S('Retention, deletion and audit', 'RETENTION', 'Keep personal data only as long as needed, delete it on schedule and on valid request, and make sure deletion reaches every copy: tables, logs, caches, embeddings and future training sets. Log who accessed what, so misuse can be detected and investigated.', {
        ents: {
          u: null, s: null, ok: null, no: null,
          r: card(-230, 0, 'deletion request: user 81723', [{ t: 'conversations table: deleted', c: 'g' }, { t: 'logs (30-day retention): expire', c: 'g' }, { t: 'vector index: chunks removed', c: 'g' }, { t: 'next fine-tune set: excluded', c: 'g' }, { t: 'model already trained: documented', c: 'o' }], { tone: 'paper' }),
          a: card(240, 0, 'audit log', ['09:14 svc-rag read kb_articles', '09:15 lead-07 read tickets (EU)', '09:20 dpo-01 export deletion report'], { tone: 'dark' }),
        },
      }, { hud: [['Copies covered', 'all known', 'good']] }),
    ],
    examples: [
      'Redacting names, phone numbers and card fragments from support tickets before they are summarised by an external LLM.',
      'Filtering retrieved chunks by the user\'s identity-provider groups so an HR policy assistant never shows managers\' private notes to other staff.',
      'Using Postgres row-level security so each customer tenant can only query its own conversation history.',
    ],
    code: { lang: 'sql', title: 'row-level security in PostgreSQL', src: `
-- each tenant sees only its own conversations
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON conversations
  USING (tenant_id = current_setting('app.tenant_id')::uuid);

-- the application sets the tenant per request (inside a transaction)
BEGIN;
SET LOCAL app.tenant_id = '6f1c2a7e-0b8d-4e57-9a43-2d1e5c7f9b10';
SELECT id, created_at FROM conversations ORDER BY created_at DESC LIMIT 20;
COMMIT;

-- least privilege: the app role reads and writes, it cannot alter the table
GRANT SELECT, INSERT ON conversations TO app_rw;`, caption: 'Policies apply to every query by non-owner roles, so a forgotten WHERE clause cannot leak other tenants\' rows.' },
    details: [
      'Table owners and superusers bypass row-level security by default in Postgres; the application must connect as a separate, non-owner role.',
      'Pseudonymised data (names replaced by stable tokens) is still personal data under the GDPR if it can be linked back; anonymisation must be irreversible.',
      'PII detectors such as Microsoft Presidio combine patterns and models; they miss some cases, so combine them with minimisation and access controls.',
      'Check model provider terms on data retention and training use, and prefer settings or agreements that do not retain or train on your data where required.',
      'This lesson describes engineering practices, not legal advice. Work with your privacy or legal team on obligations that apply to your data.',
    ],
    myths: [
      ['"Embeddings are anonymous."', 'Text can sometimes be partially reconstructed from embeddings, and the stored chunks usually sit next to them. Treat vector stores as holding the original data.'],
      ['"Internal tools do not need access control."', 'Most data leaks involve legitimate accounts. Least privilege and audit logs matter inside the company too.'],
    ],
    recap: ['Classify data and find PII in free text.', 'Least privilege with roles, row-level security and masking.', 'Redact before prompting, filter retrieval by permissions, and delete everywhere.'],
    quiz: [
      Q('A RAG assistant shows an employee a document they cannot open directly. What is missing?', ['A bigger model', 'Access-control filtering at retrieval time', 'More chunks', 'A faster index'], 1, 'Retrieval must respect each document\'s permissions, or the assistant bypasses existing access controls.'),
      Q('What does row-level security do?', ['Encrypts rows on disk', 'Filters which rows each user or role can see in queries', 'Speeds up queries', 'Deletes old rows'], 1, 'Policies attach a filter to every query, so users only see rows they are allowed to.'),
      Q('A user\'s deletion request is processed in the main database. What else must be handled?', ['Nothing', 'Logs, caches, embeddings and future training data that hold copies', 'Only backups', 'Only the dashboard'], 1, 'Deletion must reach every copy, including derived stores such as vector indexes and training sets.'),
    ],
    refs: ['pg-rls', 'gdpr', 'nist-privacy', 'presidio', 'owasp-access-control'],
  },
];
