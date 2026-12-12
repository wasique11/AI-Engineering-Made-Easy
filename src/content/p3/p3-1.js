// Phase 3, section 1: Data Fundamentals
import { Q, S, bars, blk, bot, card, curve, area, db, doc, fn, gauss, heat, label, line, ln, meter, mx, par, pk, plot, pts, pulse, que, rng, set, shield, srv, stk, tbl, toks, usr, vl, hl, wait, xy } from '../../engine/kit.js';

const r2 = v => Math.round(v * 100) / 100;

export default [
  {
    id: 'p3-1-structured-semi-structured-and-unstructured-data', minutes: 11, level: 'Beginner',
    summary: 'Data comes in three broad shapes: tables with a fixed schema, self-describing records such as JSON, and free-form content such as text, PDFs and images. Each needs different storage and processing.',
    keywords: ['structured data', 'semi-structured data', 'unstructured data', 'schema', 'json', 'documents', 'images', 'multimodal'],
    goals: ['Classify a data source as structured, semi-structured or unstructured', 'Explain how each shape is stored and queried', 'Describe how AI systems turn unstructured content into usable inputs'],
    what: '**Structured data** fits a fixed schema of rows and columns, like a SQL table. **Semi-structured data** carries its own labels but allows variation between records, like JSON or XML. **Unstructured data** has no predefined fields: free text, PDFs, emails, images, audio and video.',
    why: 'Most of the information an AI application needs is unstructured: support tickets, contracts, product manuals, call recordings. Traditional systems handle tables well, and much of AI engineering is about extracting meaning from the other two shapes and combining it with structured records. Knowing which shape you hold tells you which tools, storage and checks apply.',
    analogy: 'A structured dataset is a spreadsheet where every row has the same boxes. Semi-structured data is a stack of labelled forms where some forms have extra boxes. Unstructured data is a pile of letters: all the information is there, but you have to read each one to find it.',
    steps: [
      S('Three shapes of data', 'OVERVIEW', 'The same customer can appear in all three shapes: a row in the accounts table, a JSON event in the app logs, and a free-text complaint email. The difference is how much structure is declared up front.', {
        ents: {
          t: tbl(-290, 0, ['id', 'plan', 'seats'], [['c-17', 'pro', '12'], ['c-18', 'free', '1'], ['c-19', 'team', '5']], { title: 'structured: table' }),
          j: card(0, 0, 'semi-structured: JSON', ['{"user": "c-17",', ' "event": "export",', ' "meta": {"rows": 1200}}'], { tone: 'blue' }),
          e: card(285, 0, 'unstructured: email', ['Hi, the export keeps', 'timing out since Monday', 'and my team is stuck...'], { tone: 'sand' }),
        },
      }, { hud: [['Shapes', 3]] }),
      S('Structured: fixed columns, easy queries', 'STRUCTURED', 'Every row has the same columns with declared types, so a database can index, join and aggregate quickly. Asking "how many pro customers have more than 10 seats" is a one-line SQL query with an exact answer.', {
        ents: {
          j: null, e: null,
          t: tbl(-170, 0, ['id', 'plan', 'seats'], [['c-17', 'pro', '12'], ['c-18', 'free', '1'], ['c-19', 'team', '5'], ['c-20', 'pro', '30']], { title: 'accounts', hl: { 0: 'g', 3: 'g' } }),
          q: card(200, -40, 'SQL', ["SELECT count(*) FROM accounts", "WHERE plan = 'pro' AND seats > 10;", { t: '-> 2', c: 'g', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['Answer', 'exact', 'good']] }),
      S('Semi-structured: labels travel with the data', 'SEMI-STRUCTURED', 'JSON, XML and log events name their fields inside each record, so records can differ: one event has `meta.rows`, another has `meta.error`. That flexibility suits evolving apps and APIs, but every reader must handle missing or extra fields.', {
        ents: {
          t: null, q: null,
          a: card(-230, -50, 'event 1', ['{"event": "export",', ' "meta": {"rows": 1200}}'], { tone: 'blue' }),
          b: card(-230, 70, 'event 2', ['{"event": "export",', ' "meta": {"error": "timeout",', '          "after_s": 30}}'], { tone: 'red' }),
          p: tbl(220, 0, ['event', 'meta.rows', 'meta.error'], [['export', '1200', '(missing)'], ['export', '(missing)', 'timeout']], { title: 'flattened view', cellC: { '0,2': 's', '1,1': 's' } }),
        },
        links: { la: ln('a', 'p', { style: 'dashed' }), lb: ln('b', 'p', { style: 'dashed' }) },
      }, { hud: [['Fields per record', 'varies', 'warn']] }),
      S('Unstructured: meaning has to be extracted', 'UNSTRUCTURED', 'PDFs, chat transcripts, images and audio carry information without named fields. To use them you parse and extract: OCR for scans, speech-to-text for calls, and an LLM or classifier to pull out fields such as product, sentiment or order number.', {
        ents: {
          a: null, b: null, p: null,
          d1: doc(...xy(-300, -70), { label: 'invoice.pdf', color: 'yellow' }),
          d2: doc(...xy(-300, 70), { label: 'call.mp3', color: 'purple' }),
          x: bot(...xy(-40, 0), { label: 'extract' }),
          o: tbl(250, 0, ['field', 'value'], [['vendor', 'Acme Ltd'], ['total', '1,240.00'], ['topic', 'refund'], ['sentiment', 'negative']], { title: 'extracted fields' }),
        },
        links: { l1: ln('d1', 'x'), l2: ln('d2', 'x'), lo: ln('x', 'o') },
      }, { hud: [['Needs', 'parsing + extraction']], events: [par(pk('l1', 'pages', { c: 'data', sq: true }), pk('l2', 'audio', { c: 'data', sq: true })), pk('lo', 'fields', { c: 'ok' })] }),
      S('AI systems combine all three', 'COMBINE', 'A support assistant answering "why is my export failing?" pulls the customer\'s plan from a table, recent error events from JSON logs, and relevant passages from manuals. Each shape enters through its own path and meets in the prompt.', {
        ents: {
          d1: null, d2: null, o: null,
          s1: db(...xy(-300, -110), { label: 'accounts table' }),
          s2: que(...xy(-300, 0), { n: 4, label: 'JSON event logs' }),
          s3: doc(...xy(-300, 110), { label: 'manuals (PDF)', color: 'yellow', n: 3 }),
          x: bot(...xy(40, 0), { label: 'assistant' }),
          ans: card(290, 0, 'prompt context', [{ t: 'plan: pro, 12 seats', c: 'b' }, { t: '3 export timeouts today', c: 'o' }, { t: 'manual: exports over 1M rows', c: 'g' }, { t: '       run as a background job', c: 'g' }], { tone: 'paper' }),
        },
        links: { a: ln('s1', 'x', { label: 'SQL' }), b: ln('s2', 'x', { label: 'filter' }), c: ln('s3', 'x', { label: 'search' }), d: ln('x', 'ans') },
      }, { hud: [['Sources', 3, 'good']], events: [par(pk('a', 'row', { c: 'data' }), pk('b', 'events', { c: 'data' }), pk('c', 'passage', { c: 'data' })), pk('d', 'context', { c: 'ok' })] }),
    ],
    examples: [
      'A sales copilot reads opportunity amounts from the CRM tables, activity events from JSON logs, and call notes as free text.',
      'A document AI pipeline turns scanned invoices (unstructured) into JSON (semi-structured) and then into rows in an accounting table (structured).',
      'Product search combines structured filters (price, size) with semantic search over unstructured descriptions and reviews.',
    ],
    code: { lang: 'python', title: 'one customer, three shapes', src: `
import json, sqlite3

# structured: a SQL table with declared columns
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE accounts (id TEXT, plan TEXT, seats INTEGER)")
con.execute("INSERT INTO accounts VALUES ('c-17', 'pro', 12)")
print(con.execute("SELECT plan, seats FROM accounts WHERE id='c-17'").fetchone())

# semi-structured: JSON lines whose fields can vary
logs = ['{"user": "c-17", "event": "export", "meta": {"error": "timeout"}}',
        '{"user": "c-17", "event": "login"}']
errors = [e for e in map(json.loads, logs) if e.get("meta", {}).get("error")]
print(len(errors))                       # 1

# unstructured: free text needs reading or extraction
email = "Hi, the export keeps timing out since Monday."
print("timing out" in email)             # crude; real systems use an LLM or classifier`, caption: 'Each shape has its own access pattern: SQL, field lookups with defaults, and text understanding.' },
    details: [
      'The boundary is fuzzy. A CSV file is structured if every row follows the header, and a JSON column inside a SQL table (Postgres `jsonb`) mixes structured and semi-structured data.',
      'Unstructured data often has useful metadata that is structured: file name, author, created date, language. Keep it, because it powers filtering and access control later.',
      'Images, audio and video are unstructured too. Multimodal models can read them directly, but you still need to store, version and track them like any other data.',
    ],
    myths: [
      ['"Unstructured data has no structure."', 'It has plenty of internal structure (sentences, headings, tables inside a PDF). It just lacks a declared schema that software can rely on without parsing.'],
      ['"Semi-structured data is just messy structured data."', 'Flexibility is a deliberate design choice: records can evolve without migrating every old record. The cost is that readers must handle variation.'],
    ],
    recap: ['Structured: fixed schema, rows and columns, exact queries.', 'Semi-structured: self-describing records such as JSON that may vary.', 'Unstructured: text, documents and media that need extraction before use.'],
    quiz: [
      Q('A folder of scanned contracts is best described as:', ['Structured', 'Semi-structured', 'Unstructured', 'Relational'], 2, 'Scanned pages have no declared fields; you need OCR and extraction to get values such as parties and dates.'),
      Q('What is the main cost of semi-structured data?', ['It cannot be stored in files', 'Readers must cope with fields that are missing or extra', 'It cannot be nested', 'It is always larger than video'], 1, 'Because each record carries its own fields, code that reads it must handle variation and defaults.'),
      Q('Why combine structured and unstructured sources in an AI assistant?', ['It is required by SQL', 'Facts like plan or balance are exact in tables, while explanations live in documents', 'Unstructured data is always wrong', 'To make prompts longer'], 1, 'Tables give precise facts and documents give context and explanations; good answers usually need both.'),
    ],
    refs: ['pg-json', 'rfc8259', 'pandas-io'],
  },
  {
    id: 'p3-1-csv-json-xml-and-parquet', minutes: 13, level: 'Beginner',
    summary: 'CSV, JSON, XML and Parquet are the file formats you meet most often in data work. They differ in readability, typing, nesting, size and how fast analytical queries can read them.',
    keywords: ['csv', 'json', 'jsonl', 'xml', 'parquet', 'columnar storage', 'compression', 'file formats', 'quoting'],
    goals: ['Read and write each format correctly', 'Avoid CSV quoting and typing pitfalls', 'Explain why JSON Lines suits datasets', 'Explain why columnar Parquet is faster for analytics'],
    what: '**CSV** stores rows as comma-separated text with an optional header. **JSON** stores nested objects and arrays as text; **JSON Lines** (JSONL) puts one JSON object per line. **XML** uses nested tags with attributes. **Parquet** is a binary, column-oriented format with a stored schema and per-column compression.',
    why: 'Training sets, evaluation sets and fine-tuning files are usually JSONL. Exports from business tools are usually CSV. Enterprise integrations and document formats (such as DOCX internals) often use XML. Analytics tables and large datasets are usually Parquet. Picking the right one, and parsing it correctly, avoids silent data corruption and slow pipelines.',
    analogy: 'CSV is a typed letter: anyone can read it, but there is no stamp saying which words are numbers. JSON is a labelled form. XML is a labelled form inside labelled envelopes. Parquet is a filing cabinet with one drawer per column, so you only open the drawers you need.',
    steps: [
      S('The same records, four ways', 'FORMATS', 'Two support tickets stored as CSV, JSON and XML. Parquet is binary, so you inspect it with a tool rather than a text editor; it stores the same columns plus their types.', {
        ents: {
          c: card(-330, -70, 'tickets.csv', ['id,priority,text', '1,high,"Login fails"', '2,low,"Typo on page"'], { tone: 'paper' }),
          j: card(-30, -70, 'tickets.jsonl', ['{"id": 1, "priority": "high", ...}', '{"id": 2, "priority": "low", ...}'], { tone: 'blue' }),
          x: card(300, -70, 'tickets.xml', ['<tickets>', '  <ticket id="1" priority="high">', '    Login fails</ticket> ...'], { tone: 'amber' }),
          p: tbl(-30, 100, ['column', 'type'], [['id', 'int64'], ['priority', 'string'], ['text', 'string']], { title: 'tickets.parquet (schema)' }),
        },
      }, { hud: [['Human-readable', '3 of 4']] }),
      S('CSV: simple but untyped', 'CSV', 'CSV has no types and few firm rules. A comma inside a field must be quoted, quotes inside quoted fields are doubled, and every value is read back as text until a parser guesses its type. Leading zeros, dates and large IDs are classic casualties.', {
        ents: {
          j: null, x: null, p: null,
          c: card(-230, -40, 'raw line', ['7,"Paris, FR","He said ""hi""",00123'], { tone: 'paper' }),
          t: toks(170, -40, [{ t: '7', sub: 'id' }, { t: 'Paris, FR', sub: 'city', c: 'g' }, { t: 'He said "hi"', sub: 'note', c: 'g' }, { t: '00123', sub: 'zip', c: 'o' }], { title: 'correctly parsed fields' }),
          w: card(170, 110, 'naive guess', [{ t: 'zip read as number -> 123', c: 'r' }, { t: 'leading zeros lost', c: 'r' }], { tone: 'red' }),
        },
        links: { l: ln('c', 't', { label: 'csv parser' }) },
      }, { hud: [['Fields', 4], ['Types stored', 'none', 'warn']] }),
      S('JSON Lines for datasets', 'JSONL', 'JSON keeps types (numbers, strings, booleans, null) and nesting, which suits chat transcripts with lists of messages. JSON Lines puts one record per line, so files can be streamed, appended to and split without loading everything into memory.', {
        ents: {
          c: null, t: null, w: null,
          f: card(-170, 0, 'train.jsonl (one example per line)', ['{"messages": [{"role": "user", "content": "Reset my password"}, ...]}', '{"messages": [{"role": "user", "content": "Cancel my plan"}, ...]}', '{"messages": [{"role": "user", "content": "Where is my invoice?"}, ...]}'], { tone: 'blue' }),
          rd: que(...xy(250, 0), { n: 3, label: 'stream line by line' }),
        },
        links: { s: ln('f', 'rd') },
      }, { hud: [['Memory needed', 'one line', 'good']], events: [pk('s', 'line 1', { c: 'data' }), pk('s', 'line 2', { c: 'data' }), pk('s', 'line 3', { c: 'data' })] }),
      S('Row storage versus column storage', 'COLUMNAR', 'CSV and JSON store data row by row. To average one column, a reader still scans every byte of every row. Parquet stores each column together, so a query that needs 1 of 20 columns reads roughly 1/20 of the data, and similar values next to each other compress well.', {
        ents: {
          f: null, rd: null,
          rw: heat(-210, 0, Array.from({ length: 6 }, () => Array.from({ length: 10 }, () => 0.85)), { title: 'row format: read everything', c: 'r', cell: 26 }),
          cl: heat(210, 0, Array.from({ length: 6 }, () => Array.from({ length: 10 }, (_, c) => (c === 3 ? 0.9 : 0.06))), { title: 'columnar: read one column', c: 'g', cell: 26 }),
        },
      }, { hud: [['Columns needed', '1 of 10'], ['Bytes read', '~10%', 'good']] }),
      S('Choosing a format', 'CHOOSE', 'Use CSV for small exchanges with spreadsheets, JSONL for training and evaluation examples and logs, XML when a standard or partner requires it, and Parquet for large analytical tables. Converting a big CSV to Parquet once often speeds up every later query.', {
        ents: {
          rw: null, cl: null,
          tb: tbl(0, 0, ['format', 'typed', 'nested', 'streamable', 'best for'], [['CSV', 'no', 'no', 'yes', 'spreadsheets, simple exports'], ['JSONL', 'basic', 'yes', 'yes', 'training data, logs'], ['XML', 'with schema', 'yes', 'with care', 'standards, documents'], ['Parquet', 'yes', 'yes', 'by row group', 'analytics at scale']], { title: 'format cheat sheet', hl: { 3: 'g' } }),
        },
      }, { hud: [['Default for big tables', 'Parquet', 'good']] }),
    ],
    examples: [
      'Fine-tuning APIs and many evaluation tools expect JSONL with one example per line.',
      'A nightly job converts raw CSV exports from a CRM into Parquet so analysts can query months of data quickly.',
      'An insurance integration receives claims as XML defined by an industry schema and maps them into JSON for an LLM extraction step.',
    ],
    code: { lang: 'python', title: 'read and write each format with pandas', src: `
import pandas as pd

df = pd.read_csv("tickets.csv", dtype={"zip": "string"})   # keep leading zeros
df.to_json("tickets.jsonl", orient="records", lines=True)     # JSON Lines
df.to_parquet("tickets.parquet", index=False)                 # needs pyarrow

back = pd.read_parquet("tickets.parquet", columns=["priority"])  # reads one column
print(back.dtypes)

xml = pd.read_xml("tickets.xml", xpath="//ticket")            # needs lxml`, caption: 'Declare types when reading CSV; ask Parquet for only the columns you need.' },
    details: [
      'RFC 4180 documents common CSV conventions, but many files ignore it. Check the delimiter, quoting, encoding (UTF-8 versus others) and line endings before trusting a parse.',
      'Excel may silently convert values such as gene names or long IDs into dates or scientific notation when opening a CSV. Keep raw files untouched and load them with code.',
      'Parquet files are split into row groups with per-column statistics (min and max), so engines can skip whole chunks when filtering. Writing sensible row group sizes matters for large files.',
      'XML parsers can be attacked with malicious entity definitions (XXE). Use parsers with external entities disabled, such as `defusedxml` in Python, for untrusted input.',
    ],
    myths: [
      ['"CSV is a strict standard."', 'In practice dialects vary by delimiter, quoting and encoding. Always specify them when reading and writing.'],
      ['"Parquet is only for big data clusters."', 'It works just as well on a laptop with pandas, Polars or DuckDB, and often makes local analysis faster and files smaller.'],
    ],
    recap: ['CSV: simple text rows with no types; quote carefully.', 'JSON and JSONL: typed, nested, and JSONL streams one record per line.', 'Parquet: columnar, typed and compressed, ideal for analytics.'],
    quiz: [
      Q('Why does a CSV zip code like 00123 often become 123?', ['CSV forbids zeros', 'Values are text and a parser guessed the column was numeric', 'Parquet removed it', 'UTF-8 encoding'], 1, 'CSV stores no types, so readers infer them. Declare the column as a string to keep leading zeros.'),
      Q('Why is JSONL preferred over one big JSON array for training data?', ['It is smaller on disk by design', 'Each line is a full record, so files can be streamed, appended and split', 'It supports more types', 'It is binary'], 1, 'A JSON array must usually be parsed whole, while JSONL can be processed one line at a time.'),
      Q('A query averages one column out of 50 in a huge table. Which format helps most?', ['CSV', 'XML', 'Parquet', 'JSON'], 2, 'Columnar storage lets the reader load just that column instead of scanning every row in full.'),
    ],
    refs: ['rfc4180', 'rfc8259', 'jsonl', 'w3c-xml', 'parquet-docs', 'pandas-io'],
  },
  {
    id: 'p3-1-data-types-and-schemas', minutes: 12, level: 'Beginner',
    summary: 'Data types say what kind of value each field holds, and a schema is the full contract of fields, types and rules. Explicit types and schemas catch errors at the boundary instead of deep inside a model or report.',
    keywords: ['data types', 'schema', 'dtype', 'integer', 'float', 'timestamp', 'categorical', 'schema evolution', 'pydantic', 'json schema'],
    goals: ['Name the common data types and their pitfalls', 'Write a schema that validates incoming records', 'Evolve a schema without breaking consumers', 'Handle money, time and precision correctly'],
    what: 'A **data type** defines the set of valid values and operations for a field: integer, float, string, boolean, date and timestamp, categorical, and nested types such as lists and objects. A **schema** lists every field with its type, whether it may be null, and constraints such as ranges or allowed values.',
    why: 'Type errors in data rarely crash. They produce quiet nonsense: IDs summed as numbers, dates sorted as text, a category model trained on "High", "high" and "HIGH" as three labels. LLM outputs are also data; asking a model for JSON and validating it against a schema is how you make generated output safe for downstream code.',
    analogy: 'A schema is the shape of the slots on a sorting machine. Coins that fit the slot go through; a button that looks like a coin gets rejected at the entrance instead of jamming the machine later.',
    steps: [
      S('Common types', 'TYPES', 'Each column has one type. Numbers support arithmetic, strings support text operations, timestamps support time arithmetic, and categoricals hold a small fixed set of labels.', {
        ents: {
          t: tbl(0, 0, ['field', 'example', 'type'], [['ticket_id', 'T-10442', 'string (not a number!)'], ['tokens_used', '1834', 'integer'], ['latency_s', '0.82', 'float'], ['resolved', 'true', 'boolean'], ['created_at', '2026-03-04T09:15:00Z', 'timestamp (UTC)'], ['priority', 'high', 'categorical: low / medium / high']], { title: 'tickets schema' }),
        },
      }, { hud: [['Columns', 6]] }),
      S('Wrong types fail quietly', 'PITFALLS', 'When numbers are stored as text, "10" + "5" gives "105" and sorting puts "9" after "10". When IDs are stored as numbers, leading zeros vanish and someone eventually averages them. Neither raises an error.', {
        ents: {
          t: null,
          a: toks(-200, -70, [{ t: '"10"' }, { t: '+' }, { t: '"5"' }, { t: '=' }, { t: '"105"', c: 'r' }], { title: 'text concatenates' }),
          b: toks(-200, 70, [{ t: '"10"' }, { t: '"2"' }, { t: '"9"' }], { title: 'text sort order', fs: 15 }),
          c: card(220, 0, 'fix', ['parse at the boundary:', 'int("10") + int("5") -> 15', 'sorted([10, 2, 9]) -> [2, 9, 10]'], { tone: 'green' }),
        },
      }, { hud: [['Errors raised', 0, 'warn']] }),
      S('A schema guards the boundary', 'VALIDATE', 'Define the schema once, for example as a Pydantic model or JSON Schema, and validate every record as it enters: from an API, a file or an LLM response. Valid records pass with clean types; invalid ones are rejected with a clear reason.', {
        ents: {
          a: null, b: null, c: null,
          in: que(...xy(-320, 0), { n: 3, label: 'incoming records' }),
          g: shield(...xy(-40, 0), { label: 'schema check' }),
          ok: db(...xy(230, -80), { label: 'clean table' }),
          bad: doc(...xy(230, 90), { label: 'rejected + reason', color: 'red', mark: 'bad' }),
        },
        links: { i: ln('in', 'g'), o: ln('g', 'ok'), b: ln('g', 'bad') },
      }, { hud: [['Rejected', '1 of 3']], events: [pk('i', 'tokens=1834', { c: 'data' }), pk('o', 'ok', { c: 'ok' }), pk('i', 'tokens="lots"', { c: 'data' }), pk('b', 'not an int', { c: 'fail' }), pulse('g', 'fail'), pk('i', 'tokens=96', { c: 'data' }), pk('o', 'ok', { c: 'ok' })] }),
      S('Schemas evolve', 'EVOLUTION', 'Requirements change. Adding an optional field with a default is backward compatible: old records still validate. Renaming or removing a field, or changing its type, breaks every consumer that relied on it, so it needs a new version and a migration.', {
        ents: {
          in: null, g: null, ok: null, bad: null,
          v1: card(-300, 0, 'v1', ['ticket_id: str', 'priority: str', 'text: str'], { tone: 'paper' }),
          v2: card(0, -80, 'v2: safe change', ['ticket_id: str', 'priority: str', 'text: str', { t: 'language: str = "en"', c: 'g', b: 1 }], { tone: 'green' }),
          v3: card(0, 100, 'v2: breaking change', ['ticket_id: str', { t: 'prio: int   (renamed, retyped)', c: 'r', b: 1 }, 'text: str'], { tone: 'red' }),
        },
        links: { a: ln('v1', 'v2', { label: 'add optional' }), b: ln('v1', 'v3', { label: 'rename' }) },
      }, { hud: [['Old readers', 'safe with optional field', 'good']] }),
      S('Money, time and precision', 'PRECISION', 'Binary floats cannot represent most decimals exactly: 0.1 + 0.2 prints 0.30000000000000004. Store money as integer cents or a decimal type. Store timestamps in UTC with an explicit timezone, and convert to local time only for display.', {
        ents: {
          v1: null, v2: null, v3: null,
          f: card(-230, -60, 'float', ['0.1 + 0.2', { t: '-> 0.30000000000000004', c: 'r' }], { tone: 'red' }),
          d: card(-230, 80, 'Decimal or cents', ['Decimal("0.1") + Decimal("0.2")', { t: '-> Decimal("0.3")', c: 'g' }, '10 + 20 cents -> 30 cents'], { tone: 'green' }),
          tz: card(230, 0, 'timestamps', ['store: 2026-03-04T09:15:00Z', 'show:  10:15 in Paris (UTC+1)', { t: 'never store naive local times', c: 'o' }], { tone: 'paper' }),
        },
      }, { hud: [['Money type', 'Decimal / cents', 'good']] }),
    ],
    examples: [
      'Validating LLM structured output against a Pydantic model and retrying when validation fails.',
      'Declaring `dtype` for every column when loading a CSV of support tickets so IDs stay strings and dates become timestamps.',
      'Adding an optional `language` field to an evaluation dataset schema with a default of "en" so older files remain valid.',
    ],
    code: { lang: 'python', title: 'schema validation with Pydantic', src: `
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field, ValidationError

class Ticket(BaseModel):
    ticket_id: str
    tokens_used: int = Field(ge=0)
    priority: Literal["low", "medium", "high"]
    created_at: datetime
    language: str = "en"                   # optional, backward compatible

ok = Ticket.model_validate({"ticket_id": "T-10442", "tokens_used": "1834",
                            "priority": "high", "created_at": "2026-03-04T09:15:00Z"})
print(ok.tokens_used + 1)                  # 1835: the string was converted to int

try:
    Ticket.model_validate({"ticket_id": "T-1", "tokens_used": "lots",
                           "priority": "urgent", "created_at": "yesterday"})
except ValidationError as e:
    print(e.error_count())                 # 3`, caption: 'Pydantic converts compatible values and reports every field that breaks the contract.' },
    details: [
      'pandas infers types when loading files. Check `df.dtypes` after every load; a column you expected to be numeric showing `object` or `str` means at least one value was not a clean number.',
      'Nullability is part of the schema. Decide explicitly whether each field may be missing, and what the default is.',
      'Categoricals with a fixed vocabulary (an enum or `Literal`) prevent label drift such as "High" versus "high".',
      'Schema registries and data contracts formalise schemas between teams so a producer cannot silently break consumers.',
    ],
    myths: [
      ['"Schemas slow you down."', 'They move failures to the boundary, where they are cheap to diagnose, instead of to a dashboard or model weeks later.'],
      ['"JSON from an LLM is safe if it parses."', 'Parsing only checks syntax. Validate the fields, types and allowed values too, and handle failures.'],
    ],
    recap: ['Every field has a type; wrong types fail silently.', 'Validate records against a schema at the boundary.', 'Evolve schemas with optional fields; store money as decimals and time in UTC.'],
    quiz: [
      Q('Which schema change is backward compatible?', ['Renaming a field', 'Changing a field from string to integer', 'Adding an optional field with a default', 'Removing a field'], 2, 'Old records still validate because the new field is optional and gets its default value.'),
      Q('How should prices be stored?', ['As binary floats', 'As integer cents or a decimal type', 'As text with a currency sign', 'Rounded to whole units'], 1, 'Binary floats cannot represent most decimal fractions exactly, so sums drift; cents or Decimal are exact.'),
      Q('An LLM returns JSON that parses. What should you still do?', ['Nothing', 'Validate it against a schema', 'Convert it to CSV', 'Ask the model if it is valid'], 1, 'Parsing checks syntax only. Schema validation checks types, required fields and allowed values.'),
    ],
    refs: ['pydantic-models', 'json-schema', 'pandas-dtypes', 'py-decimal', 'py-floating'],
  },
  {
    id: 'p3-1-data-quality-and-validation', minutes: 13, level: 'Intermediate',
    summary: 'Data quality is how well data fits its purpose: complete, valid, unique, consistent, timely and accurate. Validation rules check these properties automatically so bad data is caught before it reaches models, prompts or reports.',
    keywords: ['data quality', 'validation', 'completeness', 'validity', 'uniqueness', 'consistency', 'timeliness', 'quarantine', 'data contracts', 'expectations'],
    goals: ['Describe the main dimensions of data quality', 'Write validation rules with thresholds', 'Place a validation gate in a pipeline', 'Monitor quality over time'],
    what: '**Data quality** is measured along dimensions: **completeness** (required values present), **validity** (values follow the rules), **uniqueness** (no unintended duplicates), **consistency** (values agree across fields and systems), **timeliness** (data is fresh enough) and **accuracy** (values match reality). **Validation** turns these into automated checks.',
    why: 'Models learn whatever the data says, including its mistakes. A RAG index built from stale or duplicated documents gives stale or repetitive answers. An evaluation set with wrong labels makes a good model look bad. Automated checks are cheap, and they catch problems at the moment they enter rather than after users notice.',
    analogy: 'A restaurant kitchen checks deliveries at the back door: temperature, expiry dates, the right quantities. Rejecting a bad crate there is far cheaper than discovering it after the dish is served.',
    steps: [
      S('Quality has several dimensions', 'DIMENSIONS', 'An example check of a 10,000-row ticket export. Each bar is the share of rows that pass one dimension. A dataset can score well on one and badly on another, so measure them separately.', {
        ents: {
          m: meter(0, 0, [{ l: 'completeness (has text)', v: 0.97, vl: '97%', c: 'g' }, { l: 'validity (known priority)', v: 0.92, vl: '92%', c: 'y' }, { l: 'uniqueness (no repeat ids)', v: 0.995, vl: '99.5%', c: 'g' }, { l: 'consistency (closed after opened)', v: 0.88, vl: '88%', c: 'o' }, { l: 'timeliness (loaded within 1 h)', v: 1, vl: '100%', c: 'g' }], { title: 'example: 10,000 tickets' }),
        },
      }, { hud: [['Worst dimension', 'consistency', 'warn']] }),
      S('Turn expectations into rules', 'RULES', 'Each rule is a precise, testable statement with a threshold. Some rules stop the whole load, some send failing rows to quarantine, and others only warn. Writing them down also documents what "good data" means for this table.', {
        ents: {
          m: null,
          r: tbl(0, 0, ['rule', 'failing rows', 'action'], [['text is not null', '300', 'warn'], ['priority in {low, medium, high}', '800', 'quarantine rows'], ['ticket_id is unique', '50', 'quarantine rows'], ['closed_at >= opened_at', '1,200', 'warn'], ['newest row < 1 hour old', '0', 'stop the load']], { title: 'validation suite', cellC: { '1,1': 'r', '2,1': 'r' } }),
        },
      }, { hud: [['Rules', 5], ['Rows to quarantine', 850, 'warn']] }),
      S('A validation gate with quarantine', 'GATE', 'Place checks between the raw source and the trusted table. Rows that fail go to a quarantine table with the reason, rather than being silently dropped, so someone can fix the source. A batch that breaks a stop rule, such as stale data, halts the pipeline.', {
        ents: {
          r: null,
          s: db(...xy(-320, 0), { label: 'raw export' }),
          g: shield(...xy(-110, 0), { label: 'validate' }),
          t: db(...xy(110, -90), { label: 'trusted table' }),
          q: db(...xy(110, 90), { label: 'quarantine' }),
          c: blk(...xy(320, -90), { w: 2, d: 2, h: 14, color: 'purple', label: 'RAG index', icon: 'search' }),
        },
        links: { a: ln('s', 'g'), b: ln('g', 't'), c: ln('g', 'q', { style: 'dashed' }), d: ln('t', 'c') },
      }, { hud: [['Passed', '9,150'], ['Quarantined', '850', 'warn']], events: [pk('a', 'batch', { c: 'data', sq: true }), par(pk('b', 'valid rows', { c: 'ok' }), pk('c', 'bad rows', { c: 'fail' })), pk('d', 'index', { c: 'ok' })] }),
      S('Watch quality over time', 'MONITOR', 'Quality changes when upstream systems change. Tracking a metric per load, such as the share of tickets with empty text, exposes breaks quickly. Here a form change on day 18 started sending blank descriptions.', {
        ents: {
          s: null, g: null, t: null, q: null, c: null,
          p: plot(0, 0, { w: 520, h: 250, xr: [1, 30], yr: [0, 30], title: 'tickets with empty text (%) per daily load', xl: 'day', items: { c: curve([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30].map((d, i) => [d, d < 18 ? [3, 2.6, 3.2, 2.9, 3.1, 2.7, 3.4, 3, 2.8, 3.3, 2.9, 3.1, 2.6, 3.2, 3, 2.8, 3.1][i] : [22, 24, 23, 25, 24, 4, 3.1, 2.9, 3.2, 3, 2.8, 3.1, 3][i - 17]]), { c: 'b' }), th: hl(5, { c: 'r' }), a: label([18.5, 27], 'form change', { c: 'r', anchor: 'start' }), b: label([23.5, 7], 'fixed', { c: 'g', anchor: 'start' }), t: label([1.5, 6.5], 'alert threshold 5%', { c: 'r', anchor: 'start' }) } }),
        },
      }, { hud: [['Alert fired', 'day 18', 'bad']] }),
      S('Agree on contracts with producers', 'CONTRACT', 'The cheapest fix is upstream. A **data contract** is an agreement between the team producing data and the teams consuming it: schema, quality rules, freshness and who to call. Checks run on the producer side, so breaking changes fail their tests before they reach you.', {
        ents: {
          p: null,
          pr: srv(...xy(-300, 0), { n: 2, label: 'ticketing team', color: 'blue' }),
          k: card(0, 0, 'data contract: tickets v3', ['schema: 9 fields, types fixed', 'text not null, priority in enum', 'fresh within 1 hour', 'owner: #support-data'], { tone: 'violet' }),
          co: bot(...xy(300, 0), { label: 'AI support team' }),
        },
        links: { a: ln('pr', 'k'), b: ln('k', 'co') },
      }, { hud: [['Breaks caught', 'at the producer', 'good']], events: [pk('a', 'publish', { c: 'data' }), pulse('k', 'ok'), pk('b', 'trusted data', { c: 'ok' })] }),
    ],
    examples: [
      'Blocking a nightly RAG re-index when more than 2% of documents arrive with empty bodies.',
      'Checking that every evaluation example has exactly one gold label from an allowed list before running an eval.',
      'Alerting when the newest record in a feature table is more than 6 hours old, because predictions would use stale data.',
    ],
    code: { lang: 'python', title: 'simple validation suite with pandas', src: `
import pandas as pd

df = pd.read_parquet("tickets.parquet")

checks = {
    "text not null":        df["text"].notna().mean(),
    "valid priority":       df["priority"].isin(["low", "medium", "high"]).mean(),
    "unique id":            1 - df["ticket_id"].duplicated().mean(),
    "closed after opened":  (df["closed_at"].isna() | (df["closed_at"] >= df["opened_at"])).mean(),
}
thresholds = {"text not null": 0.95, "valid priority": 0.95, "unique id": 1.0, "closed after opened": 0.85}

failed = {k: round(v, 3) for k, v in checks.items() if v < thresholds[k]}
if failed:
    raise ValueError(f"data quality gate failed: {failed}")`, caption: 'Libraries such as Great Expectations or pandera give the same idea richer reporting and reuse.' },
    details: [
      'Accuracy is the hardest dimension to automate because it needs ground truth. Spot-check samples by hand, and compare against a trusted source where one exists.',
      'Record the result of every check run. A history of pass rates is what lets you see slow drift and prove when a problem began.',
      'Distribution checks (mean, percentiles, category shares) catch problems that row-level rules miss, such as a unit change from seconds to milliseconds.',
      'For LLM training and RAG data, add content checks: language detection, length limits, near-duplicate rates and personal data scanning.',
    ],
    myths: [
      ['"More data beats clean data."', 'Systematic errors scale with the data. A smaller clean set often trains or evaluates better than a larger noisy one.'],
      ['"Dropping bad rows is enough."', 'Silent drops hide upstream problems and can bias the data. Quarantine with reasons and fix the source.'],
    ],
    recap: ['Measure completeness, validity, uniqueness, consistency, timeliness and accuracy separately.', 'Write rules with thresholds; block or warn.', 'Gate pipelines, quarantine failures, monitor trends and agree contracts upstream.'],
    quiz: [
      Q('A table has every field filled in, but 12% of priority values are "urgnt". Which dimension fails?', ['Completeness', 'Validity', 'Timeliness', 'Uniqueness'], 1, 'The values are present but do not follow the allowed set, which is a validity problem.'),
      Q('Why quarantine failing rows instead of deleting them?', ['It is faster', 'It keeps evidence so the source can be fixed and no data is silently lost', 'Deleting is illegal', 'Quarantine improves model accuracy directly'], 1, 'Keeping failures with reasons makes problems visible and fixable rather than hiding them.'),
    ],
    refs: ['gx-docs', 'pandas-guide', 'pydantic-validators'],
  },
  {
    id: 'p3-1-missing-values-and-duplicate-records', minutes: 13, level: 'Beginner',
    summary: 'Missing values and duplicate records are the two most common data problems. How you detect and handle them changes statistics, model behaviour and evaluation results.',
    keywords: ['missing values', 'nan', 'null', 'imputation', 'missingness indicator', 'duplicates', 'near-duplicates', 'deduplication', 'data leakage'],
    goals: ['Detect the many disguises of missing data', 'Choose between dropping, imputing and flagging', 'Remove exact and near duplicates', 'Prevent duplicates from leaking between train and test sets'],
    what: 'A **missing value** is a field with no recorded value. It may appear as `NaN`, `None`, `NULL`, an empty string or a sentinel such as `-999`. A **duplicate** is a record that represents the same entity or event as another: an **exact duplicate** matches every field; a **near duplicate** differs only in formatting or trivial details.',
    why: 'Most libraries either crash on missing values or silently skip them, both of which can change results. Duplicates over-weight some examples during training, inflate counts in analytics, and, when the same item sits in both training and test sets, make evaluation scores look better than real performance.',
    analogy: 'Missing values are blank answers on a survey; you have to decide whether to skip that survey, guess, or record that the person left it blank. Duplicates are the same survey photocopied and counted twice.',
    steps: [
      S('Missing data wears disguises', 'DETECT', 'Real exports mark missing values inconsistently. Only some of these are recognised automatically, so map the others to a true null when loading, and count missing values per column.', {
        ents: {
          t: tbl(0, 0, ['user', 'age', 'country', 'rating'], [['u1', '34', 'DE', '5'], ['u2', 'NaN', '', '4'], ['u3', '29', 'N/A', '-999'], ['u4', '41', 'FR', 'null'], ['u5', '', 'IT', '3']], { title: 'raw survey export', cellC: { '1,1': 'r', '1,2': 'r', '2,2': 'r', '2,3': 'r', '3,3': 'r', '4,1': 'r' } }),
        },
      }, { hud: [['Disguises', 'NaN, "", N/A, -999, null']] }),
      S('Why is it missing?', 'MECHANISM', 'The reason matters. If values are missing at random, dropping rows mainly loses data. If missingness depends on the value itself, such as unhappy users skipping the rating, then dropping or averaging biases the result.', {
        ents: {
          t: null,
          a: card(-300, 0, 'completely at random', ['a sensor glitch drops', 'random readings', { t: 'dropping: less data, little bias', c: 'g' }], { tone: 'green' }),
          b: card(0, 0, 'depends on other fields', ['mobile users skip the', 'optional age field', { t: 'use the other fields to fill', c: 'y' }], { tone: 'amber' }),
          c: card(300, 0, 'depends on the value', ['unhappy users skip', 'the rating question', { t: 'any simple fix is biased', c: 'r' }], { tone: 'red' }),
        },
      }, { hud: [['Ask first', 'why is it missing?']] }),
      S('Drop, impute or flag', 'HANDLE', 'Three standard options. Dropping rows is simple but loses data. Imputing fills a value, for example the median of known ages (29, 34, 38, 41 gives 36). Adding a "was missing" indicator lets a model learn whether missingness itself carries signal.', {
        ents: {
          a: null, b: null, c: null,
          o: tbl(-250, 0, ['user', 'age'], [['u1', '34'], ['u2', '(missing)'], ['u3', '29'], ['u4', '41'], ['u5', '(missing)'], ['u6', '38']], { title: 'original', cellC: { '1,1': 'r', '4,1': 'r' } }),
          n: tbl(160, 0, ['user', 'age', 'age_missing'], [['u1', '34', '0'], ['u2', '36', '1'], ['u3', '29', '0'], ['u4', '41', '0'], ['u5', '36', '1'], ['u6', '38', '0']], { title: 'median-imputed + indicator', cellC: { '1,1': 'g', '4,1': 'g', '1,2': 'o', '4,2': 'o' } }),
        },
        links: { l: ln('o', 'n', { label: 'impute' }) },
      }, { hud: [['Median of known', 36], ['Rows kept', '6 of 6', 'good']] }),
      S('Exact and near duplicates', 'DUPLICATES', 'Exact duplicates are easy: compare every field. Near duplicates need a normalised key, such as lowercased, trimmed email, or for text, a similarity measure. Here rows 1, 2 and 4 are the same customer.', {
        ents: {
          o: null, n: null,
          t: tbl(-150, 0, ['#', 'email', 'name'], [['1', 'Ana.Silva@mail.com', 'Ana Silva'], ['2', 'ana.silva@mail.com ', 'Ana Silva'], ['3', 'li.wei@mail.com', 'Li Wei'], ['4', 'ANA.SILVA@MAIL.COM', 'A. Silva']], { title: 'customers', hl: { 0: 'o', 1: 'o', 3: 'o' } }),
          k: card(250, 0, 'normalised key', ['strip() + lower()', { t: 'ana.silva@mail.com  x3', c: 'o', b: 1 }, 'li.wei@mail.com     x1', { t: 'keep 2 unique customers', c: 'g' }], { tone: 'paper' }),
        },
      }, { hud: [['Rows', 4], ['Unique customers', 2, 'good']] }),
      S('Duplicates across train and test', 'LEAKAGE', 'When the same or nearly the same example appears in both training and test data, the model is graded on questions it has already seen. Deduplicate before splitting, and split by group (customer, document, conversation) so related items stay on one side.', {
        ents: {
          t: null, k: null,
          tr: stk(...xy(-230, 0), ['ticket 801', 'ticket 802', 'ticket 803', 'ticket 804'], { label: 'train set', colors: ['blue', 'blue', 'red', 'blue'] }),
          te: stk(...xy(230, 0), ['ticket 901', 'ticket 803 (copy)', 'ticket 902'], { label: 'test set', colors: ['green', 'red', 'green'] }),
          w: card(0, -150, 'leak', [{ t: 'ticket 803 is in both sets', c: 'r' }, 'test score is too optimistic'], { tone: 'red' }),
        },
        links: { l: ln('tr', 'te', { style: 'dashed', label: 'same item' }) },
      }, { hud: [['Overlap', '1 item', 'bad']], events: [pk('l', 'copy', { c: 'poison' })] }),
    ],
    examples: [
      'Removing near-duplicate FAQ pages before building a RAG index so search results are not five copies of the same answer.',
      'Adding a `rating_missing` column to a churn model after discovering unhappy users skip the rating question.',
      'Hashing normalised prompts to find evaluation questions that also appear in a fine-tuning dataset.',
    ],
    code: { lang: 'python', title: 'missing values and duplicates in pandas', src: `
import numpy as np
import pandas as pd

df = pd.read_csv("survey.csv", na_values=["", "N/A", "null", -999])
print(df.isna().sum())                         # missing count per column

df["age_missing"] = df["age"].isna().astype(int)
df["age"] = df["age"].fillna(df["age"].median())

df["email_key"] = df["email"].str.strip().str.lower()
df = df.drop_duplicates(subset="email_key", keep="first")

# group-aware split so one customer never appears in both sets
from sklearn.model_selection import GroupShuffleSplit
split = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=0)
train_idx, test_idx = next(split.split(df, groups=df["email_key"]))`, caption: 'Normalise sentinels on load, flag before filling, and dedupe on a normalised key.' },
    details: [
      'Compute imputation values (median, mean, most frequent) on the training data only, then apply them to validation and test data. Computing them on everything leaks information.',
      'Mean imputation shrinks variance and can weaken correlations. Model-based imputation (k-nearest neighbours, iterative imputers) can do better when other columns predict the missing one.',
      'For large text corpora, near-duplicate detection uses techniques such as MinHash with locality-sensitive hashing, or embedding similarity, because comparing every pair is too slow.',
      'Decide which record wins when duplicates conflict: the newest, the most complete, or a merge of fields. Write the rule down.',
    ],
    myths: [
      ['"Filling missing values with zero is neutral."', 'Zero is a real value. It can distort averages and teach a model that missing means zero. Use an indicator and a sensible fill instead.'],
      ['"Duplicates only matter for storage."', 'They bias training, inflate counts, and leak between train and test sets, which overstates model quality.'],
    ],
    recap: ['Detect all disguises of missing data and ask why it is missing.', 'Drop, impute or flag; fit imputation on training data only.', 'Dedupe exact and near duplicates, and split by group to avoid leakage.'],
    quiz: [
      Q('Known ages are 29, 34, 38 and 41. What does median imputation fill in?', ['34', '35.5', '36', '38'], 2, 'The median of four sorted values is the mean of the middle two: (34 + 38) / 2 = 36.'),
      Q('Unhappy users tend to skip a rating question. Dropping rows with no rating will:', ['Have no effect', 'Make average satisfaction look higher than it is', 'Make it look lower', 'Remove duplicates'], 1, 'The skipped ratings would have been low, so removing those users biases the average upward.'),
      Q('Why split train and test by customer rather than by row?', ['It is faster', 'So related records from one customer cannot appear on both sides and leak', 'To balance classes', 'To remove missing values'], 1, 'Group-aware splitting keeps near-duplicate or related items together, so the test set stays genuinely unseen.'),
    ],
    refs: ['pandas-missing', 'pandas-dedup', 'sklearn-impute'],
  },
  {
    id: 'p3-1-data-normalization-and-transformation', minutes: 14, level: 'Beginner',
    summary: 'Transformations put data on a scale and in a form that models and comparisons can use: scaling numbers, taming skew, encoding categories and normalising text.',
    keywords: ['normalization', 'min-max scaling', 'standardization', 'z-score', 'log transform', 'one-hot encoding', 'text normalization', 'unicode', 'fit transform'],
    goals: ['Apply min-max scaling and standardisation by hand', 'Use log transforms for skewed values', 'Fit transformations on training data only', 'Normalise text consistently before matching or embedding'],
    what: '**Normalisation** and **transformation** change how values are represented without changing what they mean. Common steps are **min-max scaling** to a 0 to 1 range, **standardisation** to mean 0 and standard deviation 1, **log transforms** for skewed positive values, **encoding** categories as numbers, and **text normalisation** such as Unicode normalisation, case folding and whitespace cleanup.',
    why: 'Many algorithms compare distances or follow gradients, so a feature measured in thousands drowns one measured in single digits. Skewed values let a few extremes dominate. For text, "Café", "café" and "CAFE " look the same to people but differ as strings, which breaks exact matching, deduplication and caching of LLM prompts.',
    analogy: 'Comparing runners by time in seconds and jumpers by height in metres is meaningless until you convert both to "how far above average". Scaling does that conversion for features.',
    steps: [
      S('Scales that do not match', 'SCALE', 'Income is in tens of thousands while age is in tens. In a distance calculation, a 1,000 difference in income outweighs a 30-year difference in age, even though the age gap is far more meaningful here.', {
        ents: {
          b: bars(-200, 0, [{ l: 'income gap', v: 1000, vl: '1,000' }, { l: 'age gap', v: 30, vl: '30', c: 'o' }], { title: 'raw differences', max: 1000 }),
          c: card(200, 0, 'distance between two users', ['sqrt(1000² + 30²) = 1000.4', { t: 'age barely matters', c: 'r' }], { tone: 'red' }),
        },
      }, { hud: [['Dominant feature', 'income', 'bad']] }),
      S('Min-max scaling', 'MIN-MAX', 'Min-max scaling maps the smallest value to 0 and the largest to 1: x\' = (x - min) / (max - min). For ages 20, 35, 50 and 65 the range is 45, so the scaled values are 0, 0.333, 0.667 and 1.', {
        ents: {
          b: null, c: null,
          m: mx(-170, 0, [['20', '0'], ['35', '0.333'], ['50', '0.667'], ['65', '1']], { title: 'age -> scaled', colLabels: ['x', '(x - 20) / 45'], cell: 110, cellH: 34, hl: 'c1' }),
          n: card(230, 0, 'note', ['bounded output: 0 to 1', { t: 'one outlier squeezes the rest', c: 'o' }], { tone: 'paper' }),
        },
      }, { hud: [['Range', '[0, 1]']] }),
      S('Standardisation', 'Z-SCORE', 'Standardisation subtracts the mean and divides by the standard deviation: z = (x - mean) / sd. For the same ages, the mean is 42.5 and the population standard deviation is 16.77, giving -1.34, -0.45, 0.45 and 1.34. This is what scikit-learn\'s StandardScaler computes.', {
        ents: {
          n: null,
          m: mx(-170, 0, [['20', '-1.34'], ['35', '-0.45'], ['50', '0.45'], ['65', '1.34']], { title: 'age -> z-score', colLabels: ['x', '(x - 42.5) / 16.77'], cell: 120, cellH: 34, hl: 'c1' }),
          p: plot(240, 0, { w: 260, h: 150, xr: [-2, 2], yr: [-0.5, 0.5], title: 'centred at 0', ticks: true, gy: 1, items: { d: pts([[-1.34, 0, 'b'], [-0.45, 0, 'b'], [0.45, 0, 'b'], [1.34, 0, 'b']], { r: 6 }), z: vl(0, { c: 'g' }) } }),
        },
      }, { hud: [['Mean', 0], ['Std dev', 1]] }),
      S('Log transform for skew', 'LOG', 'Counts, prices, token lengths and latencies are often right-skewed: most values small, a few huge. Taking log(1 + x) pulls in the long tail so the bulk of the data is spread out and extremes no longer dominate.', {
        ents: {
          m: null, p: null,
          a: plot(-190, 0, { w: 330, h: 220, xr: [0, 4000], yr: [0, 0.2], title: 'document length (tokens)', items: { a: area(fn(x => (x <= 1 ? 0 : 100 * Math.exp(-((Math.log(x) - 6) ** 2) / (2 * 0.8 * 0.8)) / (x * 0.8 * Math.sqrt(2 * Math.PI))), 1, 4000, 160), { c: 'o' }) } }),
          b: plot(200, 0, { w: 330, h: 220, xr: [3, 9], yr: [0, 0.55], title: 'log(document length)', items: { a: area(fn(x => Math.exp(-((x - 6) ** 2) / (2 * 0.8 * 0.8)) / (0.8 * Math.sqrt(2 * Math.PI)), 3, 9, 120), { c: 'g' }) } }),
        },
        links: { l: ln('a', 'b', { label: 'log' }) },
      }, { hud: [['Shape after log', 'symmetric', 'good']] }),
      S('Fit on training data only', 'FIT', 'Scalers and encoders learn parameters (min, max, mean, sd, vocabulary). Learn them from the training set only, then apply the same fitted transform to validation, test and live traffic. Fitting on all data leaks test information into training.', {
        ents: {
          a: null, b: null,
          tr: db(...xy(-320, -60), { label: 'train' }),
          te: db(...xy(-320, 90), { label: 'test / live' }),
          f: blk(...xy(-40, -60), { w: 2.4, d: 2.4, h: 16, color: 'yellow', label: 'fit: mean 42.5, sd 16.77', icon: 'gear' }),
          o: blk(...xy(250, 20), { w: 2.4, d: 2.4, h: 16, color: 'green', label: 'transform', icon: 'check' }),
        },
        links: { a: ln('tr', 'f', { label: 'fit' }), b: ln('f', 'o', { label: 'parameters' }), c: ln('te', 'o', { label: 'transform only' }) },
      }, { hud: [['Leakage', 'none', 'good']], events: [pk('a', 'train rows', { c: 'data' }), pk('b', 'params', { c: 'token' }), pk('c', 'new rows', { c: 'data' })] }),
      S('Normalise text before matching', 'TEXT', 'Text needs its own normalisation. Unicode normal form NFKC unifies equivalent characters, case folding removes case differences, and whitespace cleanup removes stray spaces. Apply the same function everywhere you compare strings: dedup keys, cache keys and lookups.', {
        ents: {
          tr: null, te: null, f: null, o: null,
          a: toks(-230, -60, [{ t: '"Café"' }, { t: '"café"' }, { t: '" CAFÉ "' }], { title: 'look the same, compare unequal', fs: 15 }),
          b: toks(230, -60, [{ t: '"café"', c: 'g' }, { t: '"café"', c: 'g' }, { t: '"café"', c: 'g' }], { title: 'after normalise()', fs: 15 }),
          c: card(0, 100, 'normalise(s)', ['unicodedata.normalize("NFKC", s)', '  .casefold().strip()', '  + collapse inner whitespace'], { tone: 'paper' }),
        },
        links: { l: ln('a', 'b', { label: 'normalise' }) },
      }, { hud: [['Distinct strings', '3 -> 1', 'good']] }),
    ],
    examples: [
      'Standardising numeric features before training a logistic regression or k-nearest neighbours model.',
      'Log-transforming request counts before plotting or modelling usage so heavy users do not flatten everyone else.',
      'Normalising user questions (NFKC, case folding, whitespace) before computing a cache key for an LLM response cache.',
    ],
    code: { lang: 'python', title: 'scaling, log transform and text normalisation', src: `
import unicodedata, re
import numpy as np
from sklearn.preprocessing import MinMaxScaler, StandardScaler

ages_train = np.array([[20], [35], [50], [65]])
print(MinMaxScaler().fit_transform(ages_train).ravel())     # about [0, 0.333, 0.667, 1]
scaler = StandardScaler().fit(ages_train)                    # learns mean 42.5, sd 16.77
print(scaler.transform([[42.5], [80]]).ravel())              # about [0, 2.236]: reuse on new data

lengths = np.array([120, 380, 900, 15000])
print(np.log1p(lengths).round(2))                            # [4.8 5.94 6.8 9.62]

def normalise(s: str) -> str:
    s = unicodedata.normalize("NFKC", s).casefold()
    return re.sub(r"\\s+", " ", s).strip()

print(normalise(" CAFE\\u0301 ") == normalise("café"))       # True`, caption: 'Fit scalers on training data, then reuse the fitted object for every later transform.' },
    details: [
      'Tree-based models (random forests, gradient boosting) split on thresholds and are largely insensitive to feature scale. Distance-based and gradient-trained models are not.',
      'Robust scaling with the median and interquartile range resists outliers better than min-max or z-scores.',
      'One-hot encoding turns a category into one binary column per value. For many distinct values (high cardinality), consider target encoding, hashing or learned embeddings.',
      'For embeddings and LLM prompts, keep the original text for display and store the normalised form separately for matching. Aggressive normalisation (removing accents, punctuation) can change meaning.',
    ],
    myths: [
      ['"Normalisation and standardisation are the same thing."', 'People use the words loosely. Min-max scaling maps to a fixed range; standardisation centres on 0 with unit variance. Say which one you mean.'],
      ['"Scaling changes the information in the data."', 'Linear scaling preserves order and relative distances within a feature. It changes how features compare to each other, which is the point.'],
    ],
    recap: ['Put features on comparable scales: min-max or z-scores.', 'Use log transforms for heavy right skew.', 'Fit on training data only, and normalise text the same way everywhere.'],
    quiz: [
      Q('Ages 20 to 65 are min-max scaled. What does age 50 become?', ['0.5', '0.667', '0.769', '1.11'], 1, '(50 - 20) / (65 - 20) = 30 / 45 = 0.667, so age 50 sits two thirds of the way up the range.'),
      Q('When should a StandardScaler be fitted?', ['On all data before splitting', 'On the training set only, then reused for test and live data', 'Separately on each batch of live data', 'On the test set'], 1, 'Fitting only on training data prevents test information leaking into the model and keeps transforms consistent.'),
      Q('Why normalise text before computing a cache key?', ['To make it shorter', 'So strings that look the same map to the same key', 'To translate it', 'To remove all punctuation'], 1, 'Unicode forms, case and whitespace differences would otherwise create separate keys for the same question.'),
    ],
    refs: ['sklearn-preprocessing', 'google-ml-data', 'py-unicodedata'],
  },
];
