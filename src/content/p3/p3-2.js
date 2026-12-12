// Phase 3, section 2: Data Processing
import { Q, S, area, bars, blk, bot, card, curve, db, doc, fn, gauss, heat, hl, label, ln, meter, mx, par, pk, plot, pts, pulse, que, rng, set, shield, srv, stk, tbl, toks, usr, vl, xy } from '../../engine/kit.js';

const R = rng(31);
const r1 = v => Math.round(v * 10) / 10;

export default [
  {
    id: 'p3-2-numpy', minutes: 14, level: 'Beginner',
    summary: 'NumPy gives Python fast n-dimensional arrays and vectorised maths. Embeddings, images, model weights and batches of features are all NumPy-style arrays.',
    keywords: ['numpy', 'ndarray', 'shape', 'dtype', 'vectorization', 'broadcasting', 'axis', 'indexing', 'cosine similarity'],
    goals: ['Create arrays and read their shape and dtype', 'Replace Python loops with vectorised operations', 'Predict results of broadcasting and axis reductions', 'Compute cosine similarity for a batch of embeddings'],
    what: '**NumPy** is the core numerical library for Python. Its `ndarray` holds values of one **dtype** in a contiguous block of memory with a **shape** such as `(3, 4)`. Operations on whole arrays run in compiled code, a style called **vectorisation**, and **broadcasting** lets arrays of different but compatible shapes combine without copying.',
    why: 'Every AI library speaks arrays. pandas columns, scikit-learn inputs, image pixels and embedding matrices are NumPy arrays or close relatives, and PyTorch tensors follow the same rules for shape, axis and broadcasting. Writing vectorised code is the difference between a similarity search that takes milliseconds and one that takes minutes.',
    analogy: 'A Python list is a row of mixed boxes you open one by one. A NumPy array is a tray of identical cells that a machine processes all at once.',
    steps: [
      S('An array has a shape and a dtype', 'NDARRAY', 'Three embeddings of length 4 form a 2-D array with shape (3, 4): 3 rows, 4 columns. Every value has the same dtype, here float32, which is what makes fast, compact storage possible.', {
        ents: {
          a: mx(-150, 0, [[0.1, 0.9, 0.2, 0.4], [0.8, 0.1, 0.7, 0.3], [0.2, 0.8, 0.1, 0.5]], { title: 'E = embeddings', rowLabels: ['doc 0', 'doc 1', 'doc 2'], colLabels: ['d0', 'd1', 'd2', 'd3'] }),
          i: card(230, 0, 'E', ['E.shape  -> (3, 4)', 'E.ndim   -> 2', 'E.dtype  -> float32', 'E.size   -> 12'], { tone: 'paper' }),
        },
      }, { hud: [['Shape', '(3, 4)']] }),
      S('Indexing and slicing', 'INDEX', '`E[1]` is row 1, `E[:, 2]` is column 2, and `E[E[:, 0] > 0.5]` uses a boolean mask to keep only rows whose first value is above 0.5. Slices are views into the same memory, so changing them changes the original.', {
        ents: {
          a: mx(-150, 0, [[0.1, 0.9, 0.2, 0.4], [0.8, 0.1, 0.7, 0.3], [0.2, 0.8, 0.1, 0.5]], { title: 'E[:, 2] and E[1]', rowLabels: ['doc 0', 'doc 1', 'doc 2'], colLabels: ['d0', 'd1', 'd2', 'd3'], hl: { r1: 'b', c2: 'o' } }),
          i: card(230, 0, 'results', [{ t: 'E[1]    -> [0.8 0.1 0.7 0.3]', c: 'b' }, { t: 'E[:, 2] -> [0.2 0.7 0.1]', c: 'o' }, 'E[E[:, 0] > 0.5] -> row 1 only'], { tone: 'paper' }),
        },
      }, { hud: [['Copies made', 0, 'good']] }),
      S('Vectorise instead of looping', 'VECTORISE', 'A Python loop handles one number per step, with interpreter overhead each time. `E * 2` or `E.sum(axis=1)` hands the whole array to compiled code. For large arrays this is often one or two orders of magnitude faster, and the code is shorter.', {
        ents: {
          a: null, i: null,
          l: card(-230, 0, 'Python loop', ['out = []', 'for row in E:', '    s = 0', '    for v in row:', '        s += v', '    out.append(s)'], { tone: 'red' }),
          v: card(230, 0, 'vectorised', [{ t: 'out = E.sum(axis=1)', b: 1 }, '-> [1.6 1.9 1.6]'], { tone: 'green' }),
        },
      }, { hud: [['Interpreter steps', 'one call', 'good']] }),
      S('Broadcasting and axes', 'BROADCAST', 'Arrays with compatible shapes combine automatically: subtracting a (3,) row of column means from a (2, 3) matrix stretches the row across both rows. `axis=0` reduces down the rows (one value per column); `axis=1` reduces across columns (one value per row).', {
        ents: {
          l: null, v: null,
          m: mx(-260, 0, [[2, 4, 6], [4, 6, 8]], { title: 'X (2, 3)', cell: 44 }),
          mu: mx(-30, 0, [[3, 5, 7]], { title: 'X.mean(axis=0) (3,)', cell: 44, hl: 'r0' }),
          r: mx(220, 0, [[-1, -1, -1], [1, 1, 1]], { title: 'X - mean (2, 3)', cell: 44 }),
        },
        links: { a: ln('m', 'mu', { label: 'axis=0' }), b: ln('mu', 'r', { label: 'broadcast' }) },
      }, { hud: [['Result shape', '(2, 3)']] }),
      S('Cosine similarity for a batch', 'SIMILARITY', 'Normalise each row to length 1, then one matrix-vector product scores every document against the query at once. Query [1, 0, 1, 0] against three documents gives similarities 0.82, 0 and 0.5, so document 0 is the best match.', {
        ents: {
          m: null, mu: null, r: null,
          d: mx(-230, 0, [[1, 0, 1, 1], [0, 1, 0, 1], [1, 1, 0, 0]], { title: 'D (3, 4)', rowLabels: ['doc 0', 'doc 1', 'doc 2'] }),
          q: mx(-230, 150, [[1, 0, 1, 0]], { title: 'q (4,)' }),
          s: bars(220, 0, [{ l: 'doc 0', v: 0.82, vl: '0.82', c: 'g', hl: true }, { l: 'doc 1', v: 0, vl: '0' }, { l: 'doc 2', v: 0.5, vl: '0.50' }], { title: 'Dn @ qn', max: 1 }),
        },
        links: { a: ln('d', 's', { label: 'normalise, @' }) },
      }, { hud: [['Best match', 'doc 0', 'good']], events: [pk('a', 'one matmul', { c: 'token', sq: true })] }),
    ],
    examples: [
      'Scoring 100,000 stored embeddings against a query with one normalised matrix product for a small in-memory semantic search.',
      'Converting an image to an array of shape (height, width, 3) before passing pixel values to a vision model.',
      'Computing per-feature mean and standard deviation with `axis=0` before standardising a feature matrix.',
    ],
    code: { lang: 'python', title: 'arrays, broadcasting and cosine similarity', src: `
import numpy as np

E = np.array([[0.1, 0.9, 0.2, 0.4],
              [0.8, 0.1, 0.7, 0.3],
              [0.2, 0.8, 0.1, 0.5]], dtype=np.float32)
print(E.shape, E.dtype)                  # (3, 4) float32
print(E.sum(axis=1))                     # about [1.6 1.9 1.6]: one total per row

X = np.array([[2., 4., 6.], [4., 6., 8.]])
print(X - X.mean(axis=0))                # [[-1 -1 -1] [ 1  1  1]] via broadcasting

D = np.array([[1, 0, 1, 1], [0, 1, 0, 1], [1, 1, 0, 0]], dtype=float)
q = np.array([1, 0, 1, 0], dtype=float)
Dn = D / np.linalg.norm(D, axis=1, keepdims=True)
qn = q / np.linalg.norm(q)
scores = Dn @ qn
print(scores.round(2), scores.argmax())  # [0.82 0.   0.5 ] 0`, caption: 'keepdims=True keeps the (3, 1) shape so each row divides by its own length.' },
    details: [
      'Use float32 for embeddings and model inputs to halve memory compared with float64; most models do not benefit from extra precision.',
      'Broadcasting rule: compare shapes from the right; dimensions must be equal or one of them must be 1. Otherwise NumPy raises a shape error.',
      'Fancy indexing with integer arrays or boolean masks returns a copy, while basic slicing returns a view. Use `.copy()` when you need independence.',
      'For very large similarity searches, use a vector index (FAISS, pgvector, a vector database) rather than a full matrix product on every query.',
    ],
    myths: [
      ['"NumPy is just a faster list."', 'It is a typed, fixed-size, multi-dimensional block of memory with its own maths. Lists can hold anything and grow; arrays trade that flexibility for speed.'],
      ['"Broadcasting copies the smaller array."', 'It behaves as if the array were stretched, but no copy is made. That is why it is both fast and memory efficient.'],
    ],
    recap: ['Arrays have a shape, a dtype and fast vectorised operations.', 'Broadcasting combines compatible shapes; axis picks the direction of reductions.', 'Normalise rows and use a matrix product for batch cosine similarity.'],
    quiz: [
      Q('What is the shape of `E.mean(axis=0)` when E has shape (1000, 384)?', ['(1000,)', '(384,)', '(1000, 384)', '()'], 1, 'axis=0 reduces over the rows, leaving one mean per column: 384 values, shape (384,).'),
      Q('Can a (5, 3) array be added to a (3,) array?', ['No, shapes differ', 'Yes, the (3,) row broadcasts across all 5 rows', 'Only with a loop', 'Only if both are float64'], 1, 'Shapes match from the right (3 and 3), so the row is applied to every one of the 5 rows.'),
      Q('Why normalise rows before a matrix product for cosine similarity?', ['To save memory', 'So the dot product equals the cosine of the angle', 'To sort the documents', 'It is required by NumPy'], 1, 'Cosine is the dot product divided by both lengths; with unit-length vectors, the dot product is the cosine itself.'),
    ],
    refs: ['numpy-quickstart', 'numpy-broadcasting', 'numpy-linalg'],
  },
  {
    id: 'p3-2-pandas', minutes: 15, level: 'Beginner',
    summary: 'pandas provides the DataFrame: a table of named, typed columns with fast filtering, grouping, joining and reshaping. It is the everyday tool for inspecting and preparing tabular data in Python.',
    keywords: ['pandas', 'dataframe', 'series', 'index', 'loc', 'groupby', 'merge', 'join', 'apply', 'method chaining'],
    goals: ['Load data and inspect a DataFrame', 'Filter rows and select columns with boolean masks and loc', 'Summarise with groupby and aggregate', 'Join tables with merge and check the result'],
    what: 'A **DataFrame** is a two-dimensional table whose columns are **Series**: one-dimensional arrays with a name and a dtype, sharing a row **index**. pandas adds reading and writing for many formats, vectorised column operations, **groupby** for split-apply-combine summaries, and **merge** for SQL-style joins.',
    why: 'Before data reaches a model, a prompt or a dashboard, someone has to look at it, filter it, join it with other tables and summarise it. pandas is the shared language for that work in Python notebooks and scripts, and many AI tools accept or return DataFrames directly.',
    analogy: 'A DataFrame is a spreadsheet you drive with code: every step is written down, repeatable and fast on millions of rows.',
    steps: [
      S('A DataFrame is labelled columns', 'DATAFRAME', 'Each column has a name and a dtype; rows share an index. `df.head()`, `df.info()` and `df.describe()` are the first three calls on any new dataset.', {
        ents: {
          t: tbl(-150, 0, ['ticket', 'team', 'hours', 'csat'], [['T1', 'billing', '4', '5'], ['T2', 'tech', '10', '2'], ['T3', 'tech', '6', '4'], ['T4', 'billing', '2', '5'], ['T5', 'tech', '8', '3'], ['T6', 'sales', '3', '4']], { title: 'df' }),
          i: card(240, 0, 'df.info()', ['6 rows, 4 columns', 'ticket  str', 'team    str', 'hours   int64', 'csat    int64'], { tone: 'paper' }),
        },
      }, { hud: [['Shape', '(6, 4)']] }),
      S('Filter rows, select columns', 'FILTER', 'A comparison on a column returns a boolean Series; using it inside `df[...]` keeps matching rows. `df.loc[mask, ["ticket", "hours"]]` filters rows and picks columns in one step.', {
        ents: {
          t: tbl(-150, 0, ['ticket', 'team', 'hours', 'csat'], [['T1', 'billing', '4', '5'], ['T2', 'tech', '10', '2'], ['T3', 'tech', '6', '4'], ['T4', 'billing', '2', '5'], ['T5', 'tech', '8', '3'], ['T6', 'sales', '3', '4']], { title: 'df[df.hours > 5]', hl: { 1: 'o', 2: 'o', 4: 'o' }, rowA: { 0: 0.35, 3: 0.35, 5: 0.35 } }),
          i: card(240, 0, 'code', ['slow = df[df["hours"] > 5]', 'len(slow)  -> 3', 'slow["team"].unique()', '  -> ["tech"]'], { tone: 'paper' }),
        },
      }, { hud: [['Rows kept', '3 of 6']] }),
      S('Group, then aggregate', 'GROUPBY', '`groupby` splits rows by a key, applies an aggregation to each group and combines the results. Average hours per team reveals that tech tickets take far longer than the others.', {
        ents: {
          t: null, i: null,
          g: tbl(-200, 0, ['team', 'count', 'mean hours'], [['billing', '2', '3.0'], ['sales', '1', '3.0'], ['tech', '3', '8.0']], { title: 'df.groupby("team")["hours"].agg(["count", "mean"])', hl: { 2: 'o' } }),
          b: bars(250, 0, [{ l: 'billing', v: 3, vl: '3.0' }, { l: 'sales', v: 3, vl: '3.0' }, { l: 'tech', v: 8, vl: '8.0', c: 'o', hl: true }], { title: 'mean hours', max: 8 }),
        },
      }, { hud: [['Slowest team', 'tech', 'warn']] }),
      S('Join tables with merge', 'MERGE', '`pd.merge(tickets, customers, on="customer_id", how="left")` adds customer columns to each ticket. Always check row counts after a merge: duplicate keys on the right side multiply rows, and missing keys produce NaN.', {
        ents: {
          g: null, b: null,
          a: tbl(-300, -40, ['ticket', 'customer_id'], [['T1', 'c1'], ['T2', 'c2'], ['T3', 'c9']], { title: 'tickets' }),
          c: tbl(-300, 110, ['customer_id', 'plan'], [['c1', 'pro'], ['c2', 'free']], { title: 'customers' }),
          m: tbl(180, 0, ['ticket', 'customer_id', 'plan'], [['T1', 'c1', 'pro'], ['T2', 'c2', 'free'], ['T3', 'c9', 'NaN']], { title: 'left merge', cellC: { '2,2': 'r' } }),
        },
        links: { l1: ln('a', 'm'), l2: ln('c', 'm') },
      }, { hud: [['Rows', '3 -> 3', 'good'], ['Unmatched', 1, 'warn']], events: [par(pk('l1', 'rows', { c: 'data' }), pk('l2', 'lookup', { c: 'data' }))] }),
      S('Chain steps into a readable recipe', 'CHAIN', 'Method chaining writes a transformation as a sequence of named steps. It reads top to bottom, avoids half-finished intermediate variables, and is easy to turn into a function that a pipeline runs every night.', {
        ents: {
          a: null, c: null, m: null,
          k: card(-150, 0, 'report = (', ['  df.query("csat <= 3")', '    .assign(slow=lambda d: d.hours > 5)', '    .groupby("team", as_index=False)', '    .agg(n=("ticket", "count"),', '         slow=("slow", "mean"))', ')'], { tone: 'paper' }),
          o: tbl(260, 0, ['team', 'n', 'slow'], [['tech', '2', '1.0']], { title: 'report' }),
        },
        links: { l: ln('k', 'o') },
      }, { hud: [['Steps', 4]], events: [pk('l', 'result', { c: 'ok' })] }),
    ],
    examples: [
      'Loading a CSV of evaluation results and computing accuracy per prompt version with `groupby`.',
      'Merging chatbot conversation logs with a customer table to see which plans generate the most escalations.',
      'Filtering a document inventory to files changed in the last 7 days before re-embedding them for RAG.',
    ],
    code: { lang: 'python', title: 'everyday pandas', src: `
import pandas as pd

df = pd.DataFrame({
    "ticket": ["T1", "T2", "T3", "T4", "T5", "T6"],
    "team":   ["billing", "tech", "tech", "billing", "tech", "sales"],
    "hours":  [4, 10, 6, 2, 8, 3],
    "csat":   [5, 2, 4, 5, 3, 4],
})
df.info()

slow = df[df["hours"] > 5]
print(df.groupby("team")["hours"].agg(["count", "mean"]))

customers = pd.DataFrame({"team": ["tech", "billing"], "lead": ["Ravi", "Mia"]})
out = df.merge(customers, on="team", how="left", validate="many_to_one")
assert len(out) == len(df)                # merge must not add rows`, caption: 'validate= makes pandas raise if the join keys are not as unique as you expect.' },
    details: [
      'Prefer vectorised column operations to `df.apply(..., axis=1)`, which calls a Python function per row and is slow on large frames.',
      'Since pandas 3, Copy-on-Write is the default: chained assignment such as `df[mask]["col"] = value` never changes `df`. Write `df.loc[mask, "col"] = value` on the original frame instead.',
      'pandas loads everything into memory. For data larger than RAM, read in chunks, select fewer columns, use Parquet, or switch to engines such as Polars or DuckDB.',
      'Use explicit dtypes like `category`, `string` and nullable `Int64` to save memory and keep missing values from turning integer columns into floats.',
      'pandas 3 stores text in a dedicated string dtype shown as `str`; earlier versions show text columns as `object`.',
    ],
    myths: [
      ['"pandas is a database."', 'It is an in-memory analysis library. It has no transactions, concurrency control or persistence; use it to process data, not to serve it.'],
      ['"A merge never changes the row count of the left table."', 'A left merge keeps every left row, but if the right key is duplicated, each match creates another row.'],
    ],
    recap: ['A DataFrame is named, typed columns sharing an index.', 'Filter with boolean masks and loc; summarise with groupby.', 'Merge carefully and check row counts; chain steps for readable pipelines.'],
    quiz: [
      Q('What does `df[df["hours"] > 5]` return?', ['A boolean', 'Rows where hours is greater than 5', 'The hours column only', 'The count of rows'], 1, 'The comparison builds a boolean mask, and indexing with it keeps only the rows where the mask is True.'),
      Q('After a left merge, the row count grew from 10,000 to 10,400. Most likely cause?', ['Missing keys', 'Duplicate keys in the right table', 'Wrong dtype', 'Index reset'], 1, 'Each left row is repeated once per matching right row, so duplicate right keys add rows.'),
    ],
    refs: ['pandas-10min', 'pandas-groupby', 'pandas-guide'],
  },
  {
    id: 'p3-2-data-cleaning', minutes: 13, level: 'Beginner',
    summary: 'Data cleaning fixes errors and inconsistencies in raw data: messy categories, mixed date formats, wrong units, impossible values and, for text, markup and boilerplate. Clean data is a precondition for trustworthy models and retrieval.',
    keywords: ['data cleaning', 'inconsistent categories', 'date parsing', 'units', 'outliers', 'boilerplate', 'html stripping', 'encoding', 'reproducible cleaning'],
    goals: ['Standardise inconsistent categorical values', 'Parse mixed dates and fix unit mismatches', 'Handle impossible values and outliers deliberately', 'Clean scraped text before indexing or training'],
    what: '**Data cleaning** is the set of corrections that make raw data consistent and correct enough to use. Typical fixes are trimming and standardising labels, parsing dates and numbers, converting units, handling impossible values, removing markup and boilerplate from text, and fixing character encoding problems.',
    why: 'Raw data comes from forms, exports, scrapers and other people\'s systems, and each adds its own mess. A RAG index full of cookie banners and navigation menus retrieves junk. A model that sees "High", "high " and "HIGH" learns three classes. Cleaning is unglamorous, and it is usually where the biggest quality gains are.',
    analogy: 'Cleaning data is washing vegetables before cooking. Skipping it does not change the recipe, but everyone notices the grit.',
    steps: [
      S('Standardise messy categories', 'CATEGORIES', 'Free-text labels drift in case, spacing and spelling. Trim, lowercase and map known variants to a canonical value. Eight raw spellings collapse to three real categories.', {
        ents: {
          a: toks(-220, -60, [{ t: 'High' }, { t: 'high ' }, { t: 'HIGH' }, { t: 'hi' }, { t: 'Low' }, { t: 'lo w' }, { t: 'Medium' }, { t: 'med' }], { title: 'raw priority values', fs: 13 }),
          b: toks(220, -60, [{ t: 'high', c: 'r' }, { t: 'medium', c: 'y' }, { t: 'low', c: 'g' }], { title: 'canonical', fs: 15 }),
          m: card(0, 90, 'mapping', ['s.strip().lower().replace(" ", "")', '{"hi": "high", "med": "medium"}', 'unknown values -> flag for review'], { tone: 'paper' }),
        },
        links: { l: ln('a', 'b', { label: 'clean' }) },
      }, { hud: [['Distinct values', '8 -> 3', 'good']] }),
      S('Parse dates and numbers explicitly', 'PARSE', 'The same column may hold "2026-03-04", "04/03/2026" and "March 4, 2026". Is 04/03 the 4th of March or the 3rd of April? Parse each known format explicitly and fail loudly on the rest, rather than letting a parser guess.', {
        ents: {
          a: null, b: null, m: null,
          t: tbl(0, 0, ['raw', 'format', 'parsed (UTC)'], [['2026-03-04', 'ISO 8601', '2026-03-04'], ['04/03/2026', 'day/month (EU source)', '2026-03-04'], ['March 4, 2026', 'long text', '2026-03-04'], ['1,234.50', 'US number', '1234.50'], ['1.234,50', 'EU number', '1234.50']], { title: 'one value, many spellings', hl: { 1: 'o', 4: 'o' } }),
        },
      }, { hud: [['Ambiguous rows', 'resolved by source', 'good']] }),
      S('Fix units and impossible values', 'UNITS', 'One service logs latency in seconds, another in milliseconds. Mixed together, a 0.8 s request and an 800 ms request look a thousand times apart. Convert to one unit, then check ranges: an age of 212 or a negative duration is an error, not an outlier.', {
        ents: {
          t: null,
          p: plot(-170, 0, { w: 340, h: 230, xr: [0, 22], yr: [0, 1000], title: 'latency as logged', xl: 'request', items: { a: pts(Array.from({ length: 20 }, (_, i) => [i + 1, i % 4 === 0 ? 700 + Math.round(R() * 250) : r1(0.6 + R() * 0.3), i % 4 === 0 ? 'r' : 'b']), { r: 4.5 }) } }),
          q: plot(220, 0, { w: 300, h: 230, xr: [0, 22], yr: [0, 1.2], title: 'all in seconds', xl: 'request', items: { a: pts(Array.from({ length: 20 }, (_, i) => [i + 1, r1(0.6 + R() * 0.35), 'g']), { r: 4.5 }) } }),
        },
        links: { l: ln('p', 'q', { label: 'ms / 1000' }) },
      }, { hud: [['Units', '2 -> 1', 'good']] }),
      S('Clean scraped text', 'TEXT', 'Web pages and PDFs carry navigation, cookie banners, footers and repeated headers. Extract the main content, decode HTML entities, fix broken encodings such as "cafÃ©", and collapse whitespace before chunking and embedding.', {
        ents: {
          p: null, q: null,
          a: card(-230, 0, 'raw page text', [{ t: 'Home | Products | Login', o: 0.5 }, { t: 'We use cookies. Accept?', o: 0.5 }, 'Resetting your password', 'Go to Settings &gt; Security...', { t: 'cafÃ© menu', c: 'r' }, { t: '(c) 2026 Example Inc | Terms', o: 0.5 }], { tone: 'paper' }),
          b: card(230, 0, 'cleaned content', [{ t: 'Resetting your password', b: 1 }, 'Go to Settings > Security...', { t: 'café menu', c: 'g' }], { tone: 'green' }),
        },
        links: { l: ln('a', 'b', { label: 'extract + fix' }) },
      }, { hud: [['Boilerplate lines', '3 removed', 'good']], events: [pk('l', 'clean text', { c: 'ok' })] }),
      S('Make cleaning reproducible', 'REPRODUCE', 'Never clean by hand in a spreadsheet. Write each fix as code, keep the raw data unchanged, and log how many rows each rule touched. When a new export arrives, the same script cleans it the same way.', {
        ents: {
          a: null, b: null,
          r: db(...xy(-320, 0), { label: 'raw (read-only)' }),
          s: blk(...xy(-40, 0), { w: 2.6, d: 2.6, h: 18, color: 'yellow', label: 'clean.py', icon: 'code' }),
          c: db(...xy(230, -80), { label: 'clean table' }),
          l: card(260, 90, 'cleaning log', ['priority mapped: 1,204 rows', 'dates parsed: 9,870 / 9,900', 'ms -> s: 2,450 rows', 'unparseable: 30 -> review'], { tone: 'paper' }),
        },
        links: { a: ln('r', 's'), b: ln('s', 'c'), c: ln('s', 'l', { style: 'dashed' }) },
      }, { hud: [['Manual edits', 0, 'good']], events: [pk('a', 'raw', { c: 'data', sq: true }), par(pk('b', 'clean', { c: 'ok' }), pk('c', 'counts', { c: 'message' }))] }),
    ],
    examples: [
      'Stripping navigation and footer text from crawled help-centre pages before chunking them for retrieval.',
      'Mapping 40 spellings of country names in a CRM export to ISO country codes.',
      'Converting all latency logs to seconds before computing p95 for an LLM gateway dashboard.',
    ],
    code: { lang: 'python', title: 'a small cleaning script', src: `
import html, re
import pandas as pd

df = pd.read_csv("tickets_raw.csv", dtype=str)

canon = {"hi": "high", "med": "medium"}
p = df["priority"].str.strip().str.lower().str.replace(" ", "", regex=False)
df["priority"] = p.replace(canon)
bad = ~df["priority"].isin(["low", "medium", "high"])
print("unknown priorities:", bad.sum())

df["created"] = pd.to_datetime(df["created"], format="%Y-%m-%d", errors="coerce")
df["latency_s"] = pd.to_numeric(df["latency"], errors="coerce")
df.loc[df["unit"] == "ms", "latency_s"] /= 1000

def clean_text(s: str) -> str:
    s = html.unescape(s)                       # &gt; -> >
    return re.sub(r"\\s+", " ", s).strip()

df["text"] = df["text"].fillna("").map(clean_text)`, caption: 'errors="coerce" turns unparseable values into NaT or NaN so you can count and review them.' },
    details: [
      'For mojibake such as "cafÃ©", the `ftfy` library can repair many common encoding mistakes automatically.',
      'For HTML, use a proper extractor (for example trafilatura or readability-style tools) rather than regular expressions to find the main content.',
      'Outliers are not automatically errors. A 40-second LLM response may be real and important; investigate before removing or capping.',
      'Keep raw data immutable and versioned so you can rerun cleaning with improved rules and compare results.',
    ],
    myths: [
      ['"Cleaning means deleting bad rows."', 'Most cleaning repairs values: mapping, parsing, converting. Deleting is the last resort, and should be logged.'],
      ['"Once cleaned, data stays clean."', 'Upstream systems change. Cleaning must be automated and rerun on every new batch, with checks that flag new problems.'],
    ],
    recap: ['Standardise categories and parse dates and numbers explicitly.', 'Unify units and treat impossible values as errors.', 'Strip boilerplate from text, and keep cleaning in versioned, logged code.'],
    quiz: [
      Q('A date column contains "04/03/2026" from a European source. What should a cleaning script do?', ['Guess month first', 'Parse with the known day/month format for that source', 'Drop it', 'Store it as text'], 1, 'Ambiguous formats must be resolved from knowledge of the source, not by a parser guessing.'),
      Q('Why remove navigation menus and cookie banners before building a RAG index?', ['To save disk only', 'They pollute chunks and get retrieved instead of real content', 'Embeddings cannot read them', 'They are copyrighted'], 1, 'Boilerplate repeats across pages, so it matches many queries and crowds out the useful passages.'),
    ],
    refs: ['pandas-text', 'pandas-guide', 'py-unicodedata'],
  },
  {
    id: 'p3-2-data-preprocessing', minutes: 14, level: 'Intermediate',
    summary: 'Preprocessing turns cleaned data into the numeric inputs a model expects: splitting, imputing, encoding categories and scaling, packaged as one pipeline that runs identically in training and production.',
    keywords: ['preprocessing', 'train test split', 'one-hot encoding', 'ordinal encoding', 'imputation', 'scaling', 'pipeline', 'columntransformer', 'training-serving skew'],
    goals: ['Order preprocessing steps correctly around the train/test split', 'Encode categorical features', 'Build a scikit-learn Pipeline with a ColumnTransformer', 'Avoid training-serving skew'],
    what: '**Preprocessing** is the deterministic transformation from a cleaned table to model-ready features. It typically includes splitting data into training, validation and test sets, imputing missing values, **encoding** categories as numbers, scaling numeric features and transforming text. A **pipeline** bundles these steps with the model so they are fitted together and applied the same way everywhere.',
    why: 'Most models only accept numbers with no gaps. More importantly, the exact same transformation must happen at training time and when serving live requests. If production computes a feature slightly differently, the model silently degrades, a problem called **training-serving skew**. Pipelines remove that class of bug.',
    analogy: 'Preprocessing is the prep station in a kitchen. The recipe only works if every cook chops the same way, so the prep steps are written down and the same tools are used for every order.',
    steps: [
      S('Split first', 'SPLIT', 'Split before fitting anything. Every statistic a preprocessing step learns, such as medians, means, vocabularies and category lists, must come from the training set only. Validation tunes choices; the test set is touched once at the end.', {
        ents: {
          all: stk(...xy(-300, 0), ['', '', '', '', ''], { label: 'cleaned data (10,000 rows)', colors: ['blue', 'blue', 'blue', 'blue', 'blue'] }),
          tr: stk(...xy(40, -100), ['', '', ''], { label: 'train 70%', colors: ['blue', 'blue', 'blue'] }),
          va: stk(...xy(40, 30), [''], { label: 'validation 15%', colors: ['yellow'] }),
          te: stk(...xy(40, 140), [''], { label: 'test 15%', colors: ['green'] }),
        },
        links: { a: ln('all', 'tr'), b: ln('all', 'va'), c: ln('all', 'te') },
      }, { hud: [['Fit on', 'train only', 'good']], events: [par(pk('a', '7,000', { c: 'data' }), pk('b', '1,500', { c: 'data' }), pk('c', '1,500', { c: 'data' }))] }),
      S('Encode categories', 'ENCODE', 'Models need numbers. **One-hot encoding** creates one 0/1 column per category, with no implied order. **Ordinal encoding** maps ordered categories to integers (low=0, medium=1, high=2). Using integers for unordered categories invents an order that does not exist.', {
        ents: {
          all: null, tr: null, va: null, te: null,
          a: tbl(-260, 0, ['plan'], [['free'], ['pro'], ['team'], ['pro']], { title: 'raw' }),
          b: mx(60, 0, [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 1, 0]], { title: 'one-hot', colLabels: ['free', 'pro', 'team'], cell: 50, hl: { '0,0': 'b', '1,1': 'b', '2,2': 'b', '3,1': 'b' } }),
          c: card(330, 0, 'ordinal (ordered only)', ['low    -> 0', 'medium -> 1', 'high   -> 2'], { tone: 'paper' }),
        },
        links: { l: ln('a', 'b', { label: 'OneHotEncoder' }) },
      }, { hud: [['Columns', '1 -> 3']] }),
      S('Different columns, different steps', 'COLUMNS', 'A ColumnTransformer routes each group of columns through its own steps: numeric columns are imputed with the median and scaled, categorical columns are imputed with the most frequent value and one-hot encoded, text goes through TF-IDF. The outputs are joined side by side.', {
        ents: {
          a: null, b: null, c: null,
          n: blk(...xy(-300, -110), { w: 2.2, d: 2.2, h: 12, color: 'blue', label: 'age, seats', icon: 'table' }),
          k: blk(...xy(-300, 0), { w: 2.2, d: 2.2, h: 12, color: 'orange', label: 'plan, country', icon: 'flag' }),
          t: blk(...xy(-300, 110), { w: 2.2, d: 2.2, h: 12, color: 'purple', label: 'ticket text', icon: 'file' }),
          n2: card(0, -110, 'numeric', ['median impute', 'StandardScaler'], { tone: 'blue' }),
          k2: card(0, 0, 'categorical', ['most-frequent impute', 'OneHotEncoder'], { tone: 'amber' }),
          t2: card(0, 110, 'text', ['TfidfVectorizer'], { tone: 'violet' }),
          x: blk(...xy(300, 0), { w: 3, d: 2.2, h: 14, color: 'green', label: 'feature matrix X', icon: 'layers' }),
        },
        links: { a: ln('n', 'n2'), b: ln('k', 'k2'), c: ln('t', 't2'), d: ln('n2', 'x'), e: ln('k2', 'x'), f: ln('t2', 'x') },
      }, { hud: [['Branches', 3]], events: [par(pk('a', 'nums', { c: 'data' }), pk('b', 'cats', { c: 'data' }), pk('c', 'text', { c: 'data' })), par(pk('d', '', { c: 'ok' }), pk('e', '', { c: 'ok' }), pk('f', '', { c: 'ok' }))] }),
      S('One pipeline, fitted once', 'PIPELINE', 'Wrap the ColumnTransformer and the model in a single Pipeline. `pipe.fit(X_train, y_train)` fits every step in order on training data; `pipe.predict(X_new)` applies the fitted steps and the model. Cross-validation refits the whole pipeline inside each fold, so nothing leaks.', {
        ents: {
          n: null, k: null, t: null, n2: null, k2: null, t2: null, x: null,
          p: stk(...xy(-150, 0), ['model', 'scale + encode', 'impute'], { label: 'Pipeline', colors: ['green', 'yellow', 'blue'] }),
          c: card(230, 0, 'usage', ['pipe.fit(X_train, y_train)', 'pipe.score(X_val, y_val)', 'joblib.dump(pipe, "model.joblib")', { t: 'serve: pipe.predict(raw_rows)', c: 'g', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['Artifacts to deploy', 1, 'good']] }),
      S('Avoid training-serving skew', 'SKEW', 'If the serving code reimplements preprocessing by hand, small differences creep in: a different default for missing values, a new category, a changed tokenizer. Ship the fitted pipeline as one artifact and configure encoders to handle unseen categories safely.', {
        ents: {
          p: null, c: null,
          tr: srv(...xy(-280, -80), { n: 2, label: 'training job', color: 'blue' }),
          ar: blk(...xy(0, -80), { w: 2.4, d: 2.4, h: 14, color: 'green', label: 'pipeline.joblib', icon: 'layers' }),
          sv: srv(...xy(280, -80), { n: 2, label: 'serving API', color: 'green' }),
          bad: card(0, 110, 'hand-written serving code', [{ t: 'fills missing age with 0 (train used median)', c: 'r' }, { t: 'crashes on new plan "enterprise"', c: 'r' }], { tone: 'red' }),
        },
        links: { a: ln('tr', 'ar', { label: 'save' }), b: ln('ar', 'sv', { label: 'load' }) },
      }, { hud: [['Skew', 'none with one artifact', 'good']], events: [pk('a', 'fitted', { c: 'heavy', sq: true }), pk('b', 'same steps', { c: 'heavy', sq: true })] }),
    ],
    examples: [
      'A churn model pipeline that imputes, one-hot encodes plan and country, scales usage counts and fits a logistic regression in one object.',
      'Serving a ticket router where the saved pipeline includes the TF-IDF vocabulary learned during training.',
      'Using `handle_unknown="ignore"` so a new product category in live traffic encodes as all zeros instead of crashing.',
    ],
    code: { lang: 'python', title: 'scikit-learn Pipeline with ColumnTransformer', src: `
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

num = ["age", "seats"]
cat = ["plan", "country"]
pre = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), num),
    ("cat", make_pipeline(SimpleImputer(strategy="most_frequent"),
                          OneHotEncoder(handle_unknown="ignore")), cat),
])
pipe = make_pipeline(pre, LogisticRegression(max_iter=1000))

X_train, X_test, y_train, y_test = train_test_split(
    df[num + cat], df["churned"], test_size=0.15, stratify=df["churned"], random_state=0)
pipe.fit(X_train, y_train)
print(pipe.score(X_test, y_test))`, caption: 'All statistics are learned inside fit, from training rows only.' },
    details: [
      'For time-ordered data, split by time (train on the past, test on the future) instead of randomly, to mimic production.',
      'Tree-based models do not need scaling, but they still need categories encoded; some libraries such as LightGBM and CatBoost handle categories natively.',
      'For LLM work, preprocessing often means formatting: applying a chat template, truncating to a token budget and building consistent prompt and completion fields.',
      'Version the fitted pipeline together with the model and the training data snapshot so any prediction can be reproduced.',
    ],
    myths: [
      ['"Preprocessing is a one-off notebook step."', 'It is part of the model. Whatever happens in training must happen identically on every live request.'],
      ['"Label encoding categories as 0, 1, 2 is fine for any model."', 'Linear and distance-based models will treat 2 as "more" than 1. Use one-hot encoding unless the categories are truly ordered.'],
    ],
    recap: ['Split first, then fit every step on training data only.', 'One-hot unordered categories; ordinal-encode ordered ones.', 'Bundle preprocessing and model into one pipeline to prevent skew.'],
    quiz: [
      Q('Why must imputation medians be computed after the split?', ['It is faster', 'Otherwise test data influences training and scores are optimistic', 'Medians cannot be computed on all data', 'For GPU memory'], 1, 'Computing statistics on all rows lets information from the test set leak into the training process.'),
      Q('Which encoding suits the feature "country"?', ['Ordinal encoding', 'One-hot encoding', 'Min-max scaling', 'Log transform'], 1, 'Countries have no natural order, so one-hot encoding avoids inventing one.'),
      Q('What is training-serving skew?', ['Data imbalance', 'Features computed differently in production than in training', 'A slow server', 'A skewed distribution'], 1, 'If live features differ from training features, the model receives inputs it never learned from.'),
    ],
    refs: ['sklearn-pipeline', 'sklearn-preprocessing', 'sklearn-impute'],
  },
  {
    id: 'p3-2-feature-extraction', minutes: 14, level: 'Intermediate',
    summary: 'Feature extraction turns raw inputs such as timestamps, text, histories and images into informative numeric features. In LLM-era systems, embeddings are the most common learned features.',
    keywords: ['feature extraction', 'feature engineering', 'datetime features', 'bag of words', 'tf-idf', 'aggregates', 'embeddings', 'point-in-time correctness'],
    goals: ['Derive useful features from dates and numbers', 'Build bag-of-words and TF-IDF features from text', 'Compute aggregate history features without leakage', 'Use embeddings as learned features'],
    what: '**Feature extraction** creates numeric representations that expose patterns a model can use. Hand-crafted examples include the hour of a timestamp, the length of a message, or a customer\'s ticket count over 30 days. **TF-IDF** weights words by how specific they are to a document. **Embeddings** are learned dense vectors produced by a neural model.',
    why: 'A raw timestamp or a paragraph of text is hard for a classic model to use directly. Good features often matter more than the choice of algorithm. Even with LLMs, features decide routing, ranking and risk scores, and embeddings power semantic search, clustering and classification.',
    analogy: 'A doctor does not diagnose from your whole life story; they extract features: temperature, heart rate, recent symptoms. Feature extraction is choosing and measuring the vital signs of your data.',
    steps: [
      S('Features from timestamps', 'DATETIME', 'One timestamp yields several features: hour of day, day of week, whether it is a weekend or business hours, and days since signup. A ticket created at 23:40 on a Friday tells a router much more than the raw string.', {
        ents: {
          a: card(-260, 0, 'raw', ['created_at:', '2026-03-06 23:40'], { tone: 'paper' }),
          b: tbl(160, 0, ['feature', 'value'], [['hour', '23'], ['day_of_week', 'Friday (4)'], ['is_weekend', '0'], ['business_hours', '0'], ['days_since_signup', '412']], { title: 'extracted' }),
        },
        links: { l: ln('a', 'b', { label: 'extract' }) },
      }, { hud: [['Features', '1 -> 5']] }),
      S('Bag of words', 'BOW', 'Text becomes a vector of word counts over a vocabulary. Three short tickets with a 6-word vocabulary give a 3 x 6 matrix. Word order is lost, but the counts already separate password issues from refund issues.', {
        ents: {
          a: null, b: null,
          d: card(-310, 0, 'documents', ['d0: "reset password"', 'd1: "password expired"', 'd2: "refund my order"'], { tone: 'paper' }),
          m: mx(120, 0, [[0, 0, 0, 1, 0, 1], [1, 0, 0, 1, 0, 0], [0, 1, 1, 0, 1, 0]], { title: 'counts', rowLabels: ['d0', 'd1', 'd2'], colLabels: ['expired', 'my', 'order', 'password', 'refund', 'reset'], cell: 58, hl: { c3: 'b' } }),
        },
        links: { l: ln('d', 'm', { label: 'CountVectorizer' }) },
      }, { hud: [['Vocabulary', 6]] }),
      S('TF-IDF weights specific words', 'TF-IDF', 'TF-IDF multiplies a word\'s count by its inverse document frequency. "password" appears in 2 of 3 documents, so its weight (1.29) is lower than "reset", which appears in only 1 (1.69). After normalising d0, reset scores 0.80 and password 0.61.', {
        ents: {
          d: null, m: null,
          i: bars(-200, 0, [{ l: 'password', v: 1.29, vl: '1.29' }, { l: 'reset', v: 1.69, vl: '1.69', c: 'g' }, { l: 'refund', v: 1.69, vl: '1.69', c: 'g' }], { title: 'idf = ln((1+n)/(1+df)) + 1', max: 1.8 }),
          v: mx(220, 0, [[0, 0, 0, 0.61, 0, 0.8]], { title: 'd0 as TF-IDF', colLabels: ['expired', 'my', 'order', 'password', 'refund', 'reset'], cell: 54, hl: { '0,5': 'g', '0,3': 'b' } }),
        },
      }, { hud: [['Common words', 'down-weighted', 'good']] }),
      S('Aggregates over history', 'AGGREGATES', 'Behavioural features summarise past events: tickets in the last 30 days, average CSAT, days since last login. They must be computed using only data available at prediction time; including later events is leakage that disappears in production.', {
        ents: {
          i: null, v: null,
          p: plot(0, -10, { w: 560, h: 200, xr: [0, 60], yr: [0, 2], title: 'customer events (prediction made on day 40)', xl: 'day', gy: 2, items: { e: pts([[3, 1, 'b'], [12, 1, 'b'], [18, 1, 'b'], [27, 1, 'b'], [33, 1, 'b'], [38, 1, 'b'], [44, 1, 'r'], [51, 1, 'r'], [57, 1, 'r']], { r: 6 }), now: vl(40, { c: 'k' }), w: vl(10, { c: 'g' }), a: label([25, 1.6], 'last 30 days: 5 tickets', { c: 'g' }), b: label([50, 1.6], 'future: not allowed', { c: 'r' }) } }),
        },
      }, { hud: [['tickets_30d', 5], ['Uses future data', 'no', 'good']] }),
      S('Embeddings as learned features', 'EMBEDDINGS', 'An embedding model maps text, images or products to dense vectors where similar meaning lands nearby. A 384- or 1,536-dimensional embedding can feed a classifier, a clustering step or a vector search directly, often outperforming hand-crafted text features.', {
        ents: {
          p: null,
          t: card(-310, 0, 'text', ['"I cannot log in"', '"login keeps failing"', '"refund please"'], { tone: 'paper' }),
          e: bot(...xy(-40, 0), { label: 'embedding model' }),
          s: plot(250, 0, { w: 260, h: 220, xr: [-1, 1], yr: [-1, 1], title: 'embedding space (2-D view)', ticks: false, items: { a: pts([[0.5, 0.55, 'b'], [0.6, 0.45, 'b'], [-0.55, -0.5, 'o']], { r: 6 }), la: label([0.55, 0.75], 'login', { c: 'b' }), lb: label([-0.55, -0.75], 'refund', { c: 'o' }) } }),
        },
        links: { a: ln('t', 'e'), b: ln('e', 's') },
      }, { hud: [['Similar texts', 'close together', 'good']], events: [pk('a', 'text', { c: 'data' }), pk('b', 'vectors', { c: 'token' })] }),
    ],
    examples: [
      'Routing tickets with features such as hour, customer plan, message length and an embedding of the first message.',
      'A fraud score using "transactions in the last hour" and "distance from usual location" aggregates.',
      'Clustering embedded user feedback to discover recurring themes without predefined labels.',
    ],
    code: { lang: 'python', title: 'date, TF-IDF and aggregate features', src: `
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

df = pd.DataFrame({"created_at": pd.to_datetime(["2026-03-06 23:40"])})
df["hour"] = df["created_at"].dt.hour                 # 23
df["dow"] = df["created_at"].dt.dayofweek             # 4 (Monday is 0)
df["is_weekend"] = (df["dow"] >= 5).astype(int)       # 0

docs = ["reset password", "password expired", "refund my order"]
tfidf = TfidfVectorizer()
X = tfidf.fit_transform(docs)
print(tfidf.get_feature_names_out())  # ['expired' 'my' 'order' 'password' 'refund' 'reset']
print(X[0].toarray().round(2))        # [[0.   0.   0.   0.61 0.   0.8 ]]

# point-in-time aggregate: only events strictly before the prediction time
def tickets_30d(events, customer, as_of):
    window = events[(events.customer == customer) &
                    (events.ts < as_of) & (events.ts >= as_of - pd.Timedelta(days=30))]
    return len(window)`, caption: 'TfidfVectorizer uses smooth idf and L2 normalisation by default, which gives the values in the lesson.' },
    details: [
      'Cyclical features such as hour of day can be encoded as sine and cosine so that 23:00 and 00:00 end up close together.',
      'Feature stores compute and serve features consistently for training and inference, and handle point-in-time joins for historical training sets.',
      'Embeddings from different models are not comparable. Store the model name and version alongside every vector.',
      'Ratios and differences (refund amount divided by order amount, days between two events) often carry more signal than raw values.',
    ],
    myths: [
      ['"Deep learning made feature engineering obsolete."', 'Neural models learn features from raw data, but tabular problems, routing and ranking still benefit from domain features, often combined with embeddings.'],
      ['"More features are always better."', 'Irrelevant or leaky features add noise, cost and risk. Every feature should be available at prediction time and justified by validation results.'],
    ],
    recap: ['Extract several features from timestamps and numbers.', 'Bag of words counts; TF-IDF down-weights common words.', 'Aggregates must be point-in-time correct; embeddings are learned features.'],
    quiz: [
      Q('Why does "password" get a lower IDF than "reset" in the example?', ['It is longer', 'It appears in more documents', 'It appears later', 'It is a noun'], 1, 'IDF falls as a word appears in more documents, because common words distinguish documents less well.'),
      Q('A churn feature counts support tickets in the 30 days after the prediction date. What is wrong?', ['Nothing', 'It uses future information that is unavailable at prediction time', 'The window is too short', 'Counts cannot be features'], 1, 'Features must use only data available when the prediction is made; future events are leakage.'),
    ],
    refs: ['sklearn-feature-extraction', 'pandas-guide', 'google-ml-data'],
  },
  {
    id: 'p3-2-data-labeling', minutes: 14, level: 'Intermediate',
    summary: 'Data labeling attaches the correct answer to examples so models can learn from them and be evaluated. Clear guidelines, agreement checks and careful use of LLM-assisted labeling decide label quality.',
    keywords: ['data labeling', 'annotation', 'guidelines', 'inter-annotator agreement', 'cohen kappa', 'gold set', 'llm-assisted labeling', 'active learning', 'label noise'],
    goals: ['Write labeling guidelines with edge cases', 'Measure agreement with Cohen\'s kappa', 'Use gold questions and adjudication for quality control', 'Combine LLM pre-labels, human review and active learning'],
    what: '**Labeling** (or annotation) is assigning target values to examples: a category for a ticket, spans for named entities, a preference between two answers, a relevance score for a retrieved passage. Labels come from human annotators, existing systems, heuristics or LLMs, and their quality is measured by agreement and accuracy against trusted **gold** examples.',
    why: 'Supervised models learn exactly what the labels say, and evaluation sets are only as trustworthy as their labels. Fine-tuning data, retrieval relevance judgments and LLM-as-judge calibration all depend on labeled examples. Label noise caps achievable accuracy and makes model comparisons unreliable.',
    analogy: 'Labels are the answer key for an exam. If the answer key is wrong or inconsistent, both teaching and grading go wrong, however good the student.',
    steps: [
      S('Guidelines come first', 'GUIDELINES', 'Before anyone labels, write definitions for each label, positive and negative examples, and rules for edge cases. Ambiguous cases ("a refund request that also reports a bug") are where annotators disagree, so decide them up front.', {
        ents: {
          g: card(0, 0, 'guidelines: ticket intent', [{ t: 'billing: charges, invoices, refunds', b: 1 }, { t: 'technical: errors, outages, login', b: 1 }, { t: 'account: plan, seats, profile', b: 1 }, 'edge case: refund + bug -> label the main ask', 'edge case: unclear -> "needs_review"', 'examples: 3 per label, 2 counter-examples'], { tone: 'paper' }),
        },
      }, { hud: [['Labels', 3], ['Edge cases', 'written down', 'good']] }),
      S('Measure agreement', 'AGREEMENT', 'Have two annotators label the same 100 items. Raw agreement can look high by chance alone. **Cohen\'s kappa** corrects for chance: here they agree on 85 items, chance agreement is 51%, so kappa = (0.85 - 0.51) / (1 - 0.51) = 0.69.', {
        ents: {
          g: null,
          m: mx(-170, 0, [[50, 10], [5, 35]], { title: 'annotator A vs B (100 items)', rowLabels: ['A: yes', 'A: no'], colLabels: ['B: yes', 'B: no'], cell: 80, cellH: 40, hl: { '0,0': 'g', '1,1': 'g', '0,1': 'r', '1,0': 'r' } }),
          k: card(230, 0, 'kappa', ['observed agreement = 0.85', 'chance = 0.6 x 0.55 + 0.4 x 0.45', '       = 0.51', { t: 'kappa = 0.34 / 0.49 = 0.69', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Raw agreement', '85%'], ['Kappa', 0.69]] }),
      S('Gold questions and adjudication', 'QUALITY', 'Mix known-answer gold items into each batch to track every annotator\'s accuracy. Items where annotators disagree go to an expert adjudicator, whose decision becomes the final label and often a new example in the guidelines.', {
        ents: {
          m: null, k: null,
          q: que(...xy(-320, 0), { n: 5, label: 'batch (10% gold)' }),
          a1: usr(...xy(-80, -90), { label: 'annotator A' }),
          a2: usr(...xy(-80, 90), { label: 'annotator B' }),
          j: usr(...xy(180, 0), { label: 'adjudicator', color: 'purple' }),
          f: db(...xy(400, 0), { label: 'final labels' }),
        },
        links: { a: ln('q', 'a1'), b: ln('q', 'a2'), c: ln('a1', 'j', { style: 'dashed' }), d: ln('a2', 'j', { style: 'dashed' }), e: ln('j', 'f') },
      }, { hud: [['Disagreements', 'to expert']], events: [par(pk('a', 'items', { c: 'data' }), pk('b', 'items', { c: 'data' })), par(pk('c', 'billing', { c: 'message' }), pk('d', 'technical', { c: 'fail' })), pk('e', 'final', { c: 'ok' })] }),
      S('LLM pre-labeling with human review', 'LLM-ASSIST', 'An LLM can propose labels quickly and cheaply. Humans then review, focusing on low-confidence items and a random sample of high-confidence ones. Measure the LLM against the gold set before trusting it, and never use the same model to label and then judge itself.', {
        ents: {
          q: null, a1: null, a2: null, j: null, f: null,
          l: bot(...xy(-260, 0), { label: 'LLM pre-labeler' }),
          hi: stk(...xy(20, -90), ['', '', '', ''], { label: 'confident: spot-check 5%', colors: ['green', 'green', 'green', 'green'] }),
          lo: stk(...xy(20, 90), ['', ''], { label: 'uncertain: review all', colors: ['yellow', 'yellow'] }),
          h: usr(...xy(280, 40), { label: 'human reviewers' }),
        },
        links: { a: ln('l', 'hi'), b: ln('l', 'lo'), c: ln('lo', 'h'), d: ln('hi', 'h', { style: 'dashed' }) },
      }, { hud: [['Human effort', 'focused', 'good']], events: [par(pk('a', 'labels', { c: 'token' }), pk('b', 'labels', { c: 'token' })), par(pk('c', 'all', { c: 'user' }), pk('d', 'sample', { c: 'user' }))] }),
      S('Label the most useful examples', 'ACTIVE', '**Active learning** spends the labeling budget where the current model is least sure. Train on a small labeled set, score the unlabeled pool, send the most uncertain items for labeling, retrain and repeat. It often reaches a target accuracy with fewer labels than random selection.', {
        ents: {
          l: null, hi: null, lo: null, h: null,
          m: blk(...xy(-250, -60), { w: 2.4, d: 2.4, h: 14, color: 'blue', label: 'model', icon: 'brain' }),
          p: que(...xy(80, -60), { n: 5, label: 'unlabeled pool' }),
          u: usr(...xy(80, 100), { label: 'annotator' }),
          d: db(...xy(-250, 100), { label: 'labeled set' }),
        },
        links: { a: ln('m', 'p', { label: 'score' }), b: ln('p', 'u', { label: 'most uncertain' }), c: ln('u', 'd'), e: ln('d', 'm', { label: 'retrain' }) },
      }, { hud: [['Loop', 'score, label, retrain']], events: [pk('a', 'p(y)', { c: 'token' }), pk('b', '50 items', { c: 'data' }), pk('c', 'labels', { c: 'ok' }), pk('e', 'retrain', { c: 'heavy' })] }),
    ],
    examples: [
      'Labeling 500 retrieved passages as relevant or not to build a retrieval evaluation set for a RAG system.',
      'Collecting pairwise preferences between two chatbot answers to calibrate an LLM-as-judge.',
      'Using an LLM to pre-label 20,000 tickets by intent, with humans reviewing the 15% the model marked as uncertain.',
    ],
    code: { lang: 'python', title: 'agreement and gold accuracy', src: `
from sklearn.metrics import cohen_kappa_score

a = ["yes"] * 60 + ["no"] * 40
b = ["yes"] * 50 + ["no"] * 10 + ["yes"] * 5 + ["no"] * 35
print(round(cohen_kappa_score(a, b), 2))        # 0.69

gold = {"t-17": "billing", "t-42": "technical", "t-88": "account"}
answers = {"t-17": "billing", "t-42": "billing", "t-88": "account"}
acc = sum(answers[k] == v for k, v in gold.items()) / len(gold)
print(f"annotator gold accuracy: {acc:.0%}")       # 67%`, caption: 'Track kappa per label and gold accuracy per annotator over time.' },
    details: [
      'Rough guides often call kappa above 0.8 strong and 0.6 to 0.8 substantial agreement, but the acceptable level depends on how subjective the task is.',
      'For more than two annotators, use Fleiss\' kappa or Krippendorff\'s alpha.',
      'Document how a dataset was labeled (who, guidelines version, agreement, known issues). Datasheets for datasets is a widely used template.',
      'Pay and treat annotators fairly, and protect them from harmful content with rotation, opt-outs and support. Content moderation labeling is psychologically demanding.',
    ],
    myths: [
      ['"85% agreement means labels are 85% correct."', 'Agreement measures consistency, not correctness. Two annotators can agree on the same wrong answer if the guidelines are wrong.'],
      ['"LLM labels are free ground truth."', 'They are cheap and often good, but carry model biases and errors. Validate them against human gold labels before relying on them.'],
    ],
    recap: ['Guidelines with edge cases come before labeling.', 'Measure agreement with kappa; control quality with gold items and adjudication.', 'Use LLM pre-labels and active learning to focus human effort.'],
    quiz: [
      Q('Two annotators agree 85% of the time, and chance agreement is 51%. What is Cohen\'s kappa?', ['0.85', '0.34', '0.69', '0.51'], 2, 'kappa = (observed - chance) / (1 - chance) = (0.85 - 0.51) / 0.49, which is about 0.69.'),
      Q('What is the purpose of gold questions inside a labeling batch?', ['To speed up labeling', 'To measure each annotator\'s accuracy on known answers', 'To train the model', 'To replace guidelines'], 1, 'Known-answer items reveal which annotators are accurate and when quality drops.'),
      Q('Active learning selects which items to label by:', ['Random choice', 'Picking items the current model is least certain about', 'Picking the shortest items', 'Picking items with existing labels'], 1, 'Uncertain items carry the most information for improving the model, so labeling them is most efficient.'),
    ],
    refs: ['sklearn-kappa', 'label-studio', 'datasheets'],
  },
  {
    id: 'p3-2-data-sampling', minutes: 13, level: 'Intermediate',
    summary: 'Data sampling for machine learning decides which examples go into training, validation and test sets, and how rare classes are represented. Stratified, grouped and time-based splits, plus resampling and class weights, keep evaluation honest.',
    keywords: ['data sampling', 'class imbalance', 'stratified split', 'group split', 'time-based split', 'oversampling', 'undersampling', 'class weights', 'smote'],
    goals: ['Recognise when accuracy is misleading on imbalanced data', 'Choose stratified, grouped or time-based splits', 'Apply oversampling, undersampling or class weights to training data only', 'Downsample large datasets for fast iteration'],
    what: 'In machine learning, **sampling** decides which rows train and evaluate the model. **Stratified sampling** keeps class proportions equal across splits. **Grouped** and **time-based** splits keep related or future records out of training. For **imbalanced** data, where one class is rare, **oversampling**, **undersampling** and **class weights** change how much each class influences training.',
    why: 'Fraud, abuse, outages and harmful content are rare, and they are exactly what we want to catch. A careless split can put almost no rare cases in the test set, and a model can score 98% accuracy by never predicting the rare class. Good sampling makes the metrics reflect what will happen in production.',
    analogy: 'Testing a smoke detector only on days without fires will always show perfect accuracy. You need test days with fires in them, in realistic proportion.',
    steps: [
      S('Accuracy hides rare classes', 'IMBALANCE', 'Out of 1,000 transactions, 20 are fraud (2%). A model that always answers "not fraud" is 98% accurate and catches nothing. With imbalanced data, look at precision, recall and the count of rare cases in each split.', {
        ents: {
          b: bars(-200, 0, [{ l: 'legit', v: 980, vl: '980' }, { l: 'fraud', v: 20, vl: '20', c: 'r' }], { title: '1,000 transactions', max: 1000 }),
          c: card(220, 0, 'always "legit" model', [{ t: 'accuracy: 98%', c: 'g' }, { t: 'fraud caught: 0 of 20', c: 'r', b: 1 }], { tone: 'red' }),
        },
      }, { hud: [['Fraud rate', '2%'], ['Recall', '0%', 'bad']] }),
      S('Stratify the split', 'STRATIFY', 'A random 20% test split could hold anywhere from about 0 to 9 fraud cases. Stratifying on the label guarantees the same 2% in each split: exactly 4 fraud cases in a 200-row test set, which keeps metrics stable between runs.', {
        ents: {
          b: null, c: null,
          r: bars(-220, 0, [{ l: 'run 1', v: 1, vl: '1' }, { l: 'run 2', v: 7, vl: '7' }, { l: 'run 3', v: 3, vl: '3' }, { l: 'run 4', v: 5, vl: '5' }], { title: 'random split: fraud in test', max: 8 }),
          s: bars(220, 0, [{ l: 'run 1', v: 4, vl: '4', c: 'g' }, { l: 'run 2', v: 4, vl: '4', c: 'g' }, { l: 'run 3', v: 4, vl: '4', c: 'g' }, { l: 'run 4', v: 4, vl: '4', c: 'g' }], { title: 'stratified: fraud in test', max: 8 }),
        },
      }, { hud: [['Test fraud cases', 'always 4', 'good']] }),
      S('Group and time splits', 'GROUPS', 'If one customer has 50 tickets, random splitting puts some in train and some in test, and the model is rewarded for recognising the customer. Split by group instead. For forecasting or drift-prone data, train on the past and test on the most recent period.', {
        ents: {
          r: null, s: null,
          p: plot(0, 0, { w: 560, h: 200, xr: [0, 12], yr: [0, 2], title: 'time-based split', xl: 'month', gy: 2, items: { tr: { k: 'rect', from: [0, 0.4], to: [8, 1.6], c: 'b', fo: 0.3 }, va: { k: 'rect', from: [8, 0.4], to: [10, 1.6], c: 'y', fo: 0.35 }, te: { k: 'rect', from: [10, 0.4], to: [12, 1.6], c: 'g', fo: 0.35 }, a: label([4, 1.05], 'train: months 1 to 8', { c: 'b' }), b: label([9, 1.05], 'val', { c: 'y' }), c: label([11, 1.05], 'test', { c: 'g' }) } }),
        },
      }, { hud: [['Future in training', 'never', 'good']] }),
      S('Rebalance training data only', 'REBALANCE', 'To help the model notice rare cases, you can **undersample** the majority, **oversample** the minority (copies or synthetic points such as SMOTE), or keep the data and use **class weights**. With balanced weights, each fraud row counts 25 times and each legit row about 0.51 times. Never rebalance the test set.', {
        ents: {
          p: null,
          o: bars(-300, 0, [{ l: 'legit', v: 784, vl: '784' }, { l: 'fraud', v: 16, vl: '16', c: 'r' }], { title: 'train (original)', max: 800 }),
          u: bars(-30, 0, [{ l: 'legit', v: 160, vl: '160' }, { l: 'fraud', v: 16, vl: '16', c: 'r' }], { title: 'undersampled', max: 800 }),
          w: card(280, 0, 'class_weight="balanced"', ['w = n / (classes x count)', 'fraud: 1000 / (2 x 20) = 25', 'legit: 1000 / (2 x 980) = 0.51', { t: 'test set unchanged', c: 'g', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['Test set', 'untouched', 'good']] }),
      S('Downsample for fast iteration', 'ITERATE', 'With millions of rows, prototype on a stratified sample of, say, 50,000 to iterate in minutes, then confirm on the full data. Keep the random seed fixed so experiments are comparable, and check that rare classes survive the sample.', {
        ents: {
          o: null, u: null, w: null,
          f: db(...xy(-280, 0), { label: '8M rows' }),
          s: db(...xy(0, 0), { label: '50k stratified sample' }),
          e: blk(...xy(260, 0), { w: 2.4, d: 2.4, h: 14, color: 'green', label: 'fast experiments', icon: 'bolt' }),
        },
        links: { a: ln('f', 's', { label: 'seed=42' }), b: ln('s', 'e') },
      }, { hud: [['Iteration time', 'minutes', 'good']], events: [pk('a', 'sample', { c: 'data' }), pk('b', 'train', { c: 'ok' })] }),
    ],
    examples: [
      'Stratifying a content-moderation evaluation set so every rare harm category has enough examples to measure recall.',
      'Splitting chat transcripts by conversation ID so turns from one conversation never appear in both training and test data.',
      'Using class weights in a logistic regression for a churn model where only 4% of customers churn each month.',
    ],
    code: { lang: 'python', title: 'stratified split and class weights', src: `
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.utils.class_weight import compute_class_weight

y = np.array([0] * 980 + [1] * 20)
X = np.random.default_rng(0).normal(size=(1000, 5))

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
print(y_te.sum())                                   # 4 fraud cases in the test set

w = compute_class_weight("balanced", classes=np.array([0, 1]), y=y)
print(w.round(2))                                   # [ 0.51 25.  ]

clf = LogisticRegression(class_weight="balanced").fit(X_tr, y_tr)`, caption: 'Rebalancing changes training only; the test set keeps the real-world class mix.' },
    details: [
      'Rebalancing changes predicted probabilities. If you need calibrated probabilities, recalibrate on untouched validation data afterwards.',
      'Oversampling before splitting copies minority rows into both train and test sets, a classic leak. Always split first.',
      'scikit-learn provides `StratifiedKFold`, `GroupKFold` and `TimeSeriesSplit` for cross-validation that respects these structures.',
      'For LLM evaluation sets, sample deliberately: include rare but important intents, adversarial inputs and long-tail languages, and report results per slice.',
    ],
    myths: [
      ['"Balance the test set so metrics are fair."', 'The test set must reflect real-world proportions, or precision and alert volumes will be wrong in production.'],
      ['"Imbalance always needs resampling."', 'Many models handle it with class weights or a tuned decision threshold. Resample only if validation shows it helps.'],
    ],
    recap: ['Accuracy misleads on imbalanced data; track recall and rare-case counts.', 'Stratify, group or split by time to match production.', 'Rebalance training only, never the test set.'],
    quiz: [
      Q('With 2% fraud, a model predicts "legit" for everything. Its accuracy is:', ['2%', '50%', '98%', '100%'], 2, 'It is right on all 98% legit transactions and wrong on every fraud case, so accuracy is 98% with zero recall.'),
      Q('Why split tickets by customer rather than by ticket?', ['To speed training', 'So the model cannot score well by recognising customers it saw in training', 'To balance classes', 'Customers require it'], 1, 'Related records on both sides leak identity information and make test scores optimistic.'),
      Q('When should oversampling be applied?', ['Before the split', 'To the training set only, after splitting', 'To the test set', 'To all sets equally'], 1, 'Applying it before splitting copies minority rows into the test set and inflates scores.'),
    ],
    refs: ['sklearn-cv', 'imblearn', 'google-ml-imbalanced'],
  },
  {
    id: 'p3-2-exploratory-data-analysis-eda', minutes: 14, level: 'Beginner',
    summary: 'Exploratory data analysis is the first look at a dataset: its shape, types, distributions, relationships and oddities. EDA finds problems and patterns before you build pipelines, prompts or models on top.',
    keywords: ['eda', 'exploratory data analysis', 'describe', 'histogram', 'distribution', 'correlation', 'segments', 'anomalies', 'data profiling'],
    goals: ['Run a repeatable first-look checklist on a new dataset', 'Read distributions and spot anomalies', 'Compare a target across segments', 'Record findings that change the plan'],
    what: '**Exploratory data analysis (EDA)** is open-ended investigation of a dataset with summaries and charts. It answers: what is here, how is it distributed, what is missing or wrong, and what relates to the outcome we care about. It is about forming questions, not confirming conclusions.',
    why: 'Problems found in EDA are cheap: a unit mix-up, a column that leaks the target, a segment with no data. Found after training or launch they are expensive. For LLM applications, EDA on real user queries (length, language, topics, repeated questions) shapes prompts, retrieval and evaluation sets.',
    analogy: 'EDA is walking around a house before you buy it: checking the foundations, the plumbing and the odd stain on the ceiling before you plan the renovation.',
    steps: [
      S('Shape, types and missing values', 'FIRST LOOK', 'Start with `df.shape`, `df.dtypes`, `df.isna().mean()` and `df.describe()`. In this example customer table, `describe` already shows a problem: the maximum age is 212.', {
        ents: {
          t: tbl(0, 0, ['column', 'dtype', 'missing', 'min', 'median', 'max'], [['age', 'int64', '1%', '16', '38', '212'], ['monthly_sessions', 'int64', '0%', '0', '9', '640'], ['plan', 'category', '0%', '', '', ''], ['churned', 'bool', '0%', '', '', '']], { title: 'example: 5,000 customers', cellC: { '0,5': 'r', '1,5': 'o' } }),
        },
      }, { hud: [['Rows', '5,000'], ['Red flags', 2, 'warn']] }),
      S('Look at distributions', 'DISTRIBUTIONS', 'Histograms show shape that summary numbers hide. Monthly sessions are heavily right-skewed: most customers have under 20, a few have hundreds. That suggests a log scale for charts and features, and a closer look at the extreme accounts (bots? integrations?).', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 540, h: 240, xr: [0, 80], yr: [0, 0.8], title: 'monthly sessions (share of customers per 10 sessions)', xl: 'sessions', items: { a: area(fn(x => (x <= 0.5 ? 0 : 10 * Math.exp(-((Math.log(x) - 2.2) ** 2) / (2 * 0.75 * 0.75)) / (x * 0.75 * Math.sqrt(2 * Math.PI))), 0.5, 80, 160), { c: 'b' }), t: label([60, 0.2], 'long tail up to 640', { c: 'o' }) } }),
        },
      }, { hud: [['Shape', 'right-skewed', 'warn']] }),
      S('Compare the target across segments', 'SEGMENTS', 'Group by a feature and compare the outcome. In this example, churn on the free plan is far higher than on paid plans. Segment comparisons often explain more than any single overall number.', {
        ents: {
          p: null,
          b: bars(-160, 0, [{ l: 'free', v: 18, vl: '18%', c: 'r' }, { l: 'pro', v: 6, vl: '6%' }, { l: 'team', v: 4, vl: '4%', c: 'g' }], { title: 'churn rate by plan', max: 20 }),
          c: card(240, 0, 'next questions', ['is free churn about onboarding?', 'how many free users are there?', 'does tenure explain it?'], { tone: 'paper' }),
        },
      }, { hud: [['Biggest gap', 'free vs team']] }),
      S('Check relationships and leaks', 'RELATIONSHIPS', 'A correlation matrix of numeric columns gives a quick map. A feature that correlates almost perfectly with the target deserves suspicion: here `cancellation_reason` is only filled in after a customer churns, so it leaks the answer.', {
        ents: {
          b: null, c: null,
          h: heat(-150, 0, [[1, 0.1, -0.3, 0.97], [0.1, 1, -0.2, 0.1], [-0.3, -0.2, 1, -0.35], [0.97, 0.1, -0.35, 1]].map(r => r.map(v => Math.abs(v))), { title: '|correlation|', c: 'p', cell: 46, showV: true }),
          k: card(230, 0, 'rows / columns', ['0 cancellation_reason_filled', '1 age', '2 monthly_sessions', '3 churned', { t: '0 vs 3 = 0.97: leak!', c: 'r', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['Leaky column', 'found', 'bad']] }),
      S('Write down what changes the plan', 'FINDINGS', 'EDA ends with decisions, not just charts. Record what you found and what you will do: fix the bad ages, log-transform sessions, drop the leaky column, and make sure every plan is represented in the test set.', {
        ents: {
          h: null, k: null,
          f: card(0, 0, 'EDA findings', [{ t: '1. 37 ages > 110: data entry errors -> set to missing', c: 'r' }, { t: '2. sessions right-skewed -> log1p feature', c: 'o' }, { t: '3. cancellation_reason leaks target -> drop', c: 'r' }, { t: '4. churn differs by plan -> stratify and report per plan', c: 'b' }], { tone: 'paper' }),
        },
      }, { hud: [['Decisions', 4, 'good']] }),
    ],
    examples: [
      'Profiling 10,000 real user questions before building a RAG assistant: lengths, languages, top topics and duplicate rates.',
      'Plotting evaluation scores per document type to discover that the model fails mostly on scanned PDFs.',
      'Finding that a "resolution_code" column is only set after a ticket is closed, and removing it from a triage model.',
    ],
    code: { lang: 'python', title: 'a repeatable EDA checklist', src: `
import numpy as np
import pandas as pd

df = pd.read_parquet("customers.parquet")

print(df.shape)
print(df.dtypes)
print(df.isna().mean().sort_values(ascending=False).head())
print(df.describe(percentiles=[0.01, 0.5, 0.99]).T)

print((df["age"] > 110).sum(), "impossible ages")
np.log1p(df["monthly_sessions"]).plot.hist(bins=40, title="log1p(sessions)")

print(df.groupby("plan", observed=True)["churned"].mean().sort_values())
print(df.select_dtypes("number").corr()["churned"].abs().sort_values(ascending=False))`, caption: 'Same steps for every new dataset; save the output alongside the findings.' },
    details: [
      'Profiling tools (for example ydata-profiling) generate a full report automatically. Use them as a starting point, then ask targeted questions.',
      'Look at actual rows, not just aggregates. Reading 20 random records often reveals encoding issues, templated text or test data.',
      'Correlation only captures linear relationships between numeric columns. Use grouped comparisons and scatter plots for the rest.',
      'Keep EDA on the training split once a test set exists, so choices are not tuned to the test data.',
    ],
    myths: [
      ['"EDA is just making charts."', 'Its output is decisions: fixes, features to build or drop, and risks to test. Charts are the means.'],
      ['"Summary statistics are enough."', 'Very different datasets can share the same mean, variance and correlation. Always plot the data.'],
    ],
    recap: ['Start with shape, types, missing values and describe.', 'Plot distributions and compare the target across segments.', 'Hunt for leaks and record findings as decisions.'],
    quiz: [
      Q('A feature correlates 0.97 with the target. What should you check first?', ['Nothing, it is great', 'Whether it is only known after the outcome (leakage)', 'Its font', 'Whether it is a string'], 1, 'Near-perfect correlation often means the feature is recorded after or because of the outcome, which is unavailable at prediction time.'),
      Q('describe() shows max age 212. Best response?', ['Delete the column', 'Treat impossible values as errors: investigate and set to missing', 'Log-transform age', 'Ignore it'], 1, 'Impossible values are data errors; mark them missing and fix the source if possible, rather than modelling them.'),
    ],
    refs: ['nist-eda', 'pandas-viz', 'seaborn-tutorial'],
  },
];
