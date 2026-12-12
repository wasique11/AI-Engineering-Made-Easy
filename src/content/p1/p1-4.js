// Phase 1, section 4: Databases
import { Q, S, area, ball, bars, blk, bot, card, cld, cluster, curve, db, doc, fn, frame, gauss, gpu, heat, hl, label, laptop, line, ln, lock, meter, mx, net, note, par, phone, pk, plot, pt, pts, pulse, que, rect, rng, set, shield, srv, stk, tbl, toks, txt, usr, vec, vl, wait, wall, xy } from '../../engine/kit.js';

const USERS = [['1', 'Ana', 'pro'], ['2', 'Ben', 'free'], ['3', 'Chen', 'pro'], ['4', 'Dara', 'free']];

export default [
  {
    id: 'p1-4-sql-fundamentals', minutes: 15, level: 'Beginner',
    summary: 'SQL is the language for asking questions of relational databases: select rows, filter them, join tables and summarise groups.',
    keywords: ['sql', 'select', 'where', 'join', 'group by', 'order by', 'table', 'row', 'column', 'aggregate'],
    goals: ['Read a SELECT statement clause by clause', 'Filter and sort rows', 'Join two tables on a key', 'Summarise with GROUP BY'],
    what: '**SQL** (Structured Query Language) is a declarative language for relational databases. Data lives in **tables** of rows and columns. You describe the result you want, for example "names of pro users who asked more than 10 questions", and the database works out how to fetch it.',
    why: 'Almost every AI product stores users, conversations, feedback, documents and evaluation results in a relational database. Answering questions like "which prompts got the most thumbs-down this week" or "how many tokens did each customer use" is a few lines of SQL. PostgreSQL with pgvector even stores embeddings next to ordinary data.',
    analogy: 'A database is a set of spreadsheets that reference each other. SQL is a precise way of asking a librarian: "from these sheets, bring me these columns, only for rows like this, matched up this way, sorted like that."',
    steps: [
      S('Tables hold rows and columns', 'TABLES', 'A table has a fixed set of typed columns. Each row is one record. A **primary key** column such as `id` identifies each row uniquely.', {
        ents: {
          u: tbl(0, 0, ['id', 'name', 'plan'], USERS, { title: 'users' }),
        },
      }, { hud: [['Rows', 4], ['Columns', 3]] }),
      S('SELECT and WHERE', 'FILTER', '`SELECT name FROM users WHERE plan = \'pro\'` picks the `name` column and keeps only rows where the condition is true. The database scans the rows and returns a new, smaller result table.', {
        ents: {
          u: tbl(-160, 0, ['id', 'name', 'plan'], USERS, { title: 'users', hl: { 0: 'g', 2: 'g' } }),
          q: card(150, -100, 'query', ["SELECT name FROM users", "WHERE plan = 'pro';"], { tone: 'amber' }),
          r: tbl(150, 60, ['name'], [['Ana'], ['Chen']], { title: 'result' }),
        },
        links: { a: ln('u', 'r') },
      }, { hud: [['Rows matched', 2]], events: [pk('a', '2 rows', { c: 'data' })] }),
      S('JOIN connects tables', 'JOIN', 'Questions live in a second table with a `user_id` column that refers to `users.id`. `JOIN questions q ON q.user_id = u.id` pairs every question with its user, so you can report names next to question text.', {
        ents: {
          q: null, r: null,
          u: tbl(-220, -40, ['id', 'name'], [['1', 'Ana'], ['2', 'Ben'], ['3', 'Chen']], { title: 'users', hl: { 0: 'b' } }),
          qs: tbl(0, 70, ['id', 'user_id', 'text'], [['10', '1', 'reset password?'], ['11', '1', 'export data'], ['12', '3', 'pricing tiers']], { title: 'questions', hl: { 0: 'b', 1: 'b' } }),
          j: tbl(260, -90, ['name', 'text'], [['Ana', 'reset password?'], ['Ana', 'export data'], ['Chen', 'pricing tiers']], { title: 'joined' }),
        },
        links: { a: ln('u', 'j', { label: 'u.id' }), b: ln('qs', 'j', { label: 'q.user_id' }) },
      }, { hud: [['Join key', 'user_id = id']], events: [par(pk('a', 'Ana', { c: 'data' }), pk('b', 'user_id 1', { c: 'data' }))] }),
      S('GROUP BY summarises', 'AGGREGATE', '`GROUP BY` collects rows that share a value and an **aggregate** function (`COUNT`, `SUM`, `AVG`, `MAX`) reduces each group to one row. `HAVING` filters groups after aggregation, while `WHERE` filters rows before it.', {
        ents: {
          u: null, qs: null, j: null,
          q: card(-170, 0, 'query', ['SELECT u.name, COUNT(*) AS n', 'FROM questions q', 'JOIN users u ON u.id = q.user_id', 'GROUP BY u.name', 'ORDER BY n DESC;'], { tone: 'amber' }),
          b: bars(180, 0, [{ l: 'Ana', v: 2, vl: '2' }, { l: 'Chen', v: 1, vl: '1' }], { title: 'questions per user', w: 240, h: 190 }),
        },
        links: { r: ln('q', 'b') },
      }, { hud: [['Groups', 2]], events: [pk('r', 'COUNT(*)', { c: 'data' })] }),
      S('Order of evaluation', 'ORDER', 'SQL is written SELECT first but evaluated roughly as FROM and JOIN, then WHERE, GROUP BY, HAVING, SELECT, ORDER BY and finally LIMIT. Knowing this explains why a column alias from SELECT cannot be used in WHERE.', {
        ents: {
          q: null, b: null,
          ord: toks(0, 0, [{ t: 'FROM / JOIN', c: 'b' }, { t: 'WHERE', c: 'y' }, { t: 'GROUP BY', c: 'o' }, { t: 'HAVING', c: 'o' }, { t: 'SELECT', c: 'g' }, { t: 'ORDER BY', c: 'p' }, { t: 'LIMIT', c: 'p' }], { title: 'logical evaluation order' }),
        },
      }, { hud: [['Stages', 7]] }),
    ],
    examples: [
      'Counting thumbs-down feedback per prompt version to see which version regressed.',
      'Summing input and output tokens per customer per day for billing.',
      'Finding conversations with no assistant reply, a sign of a crashed request.',
    ],
    code: { lang: 'sql', title: 'feedback report', src: `
SELECT p.version,
       COUNT(*)                                   AS responses,
       AVG(CASE WHEN f.rating = 'down' THEN 1 ELSE 0 END) AS down_rate
FROM feedback f
JOIN responses r ON r.id = f.response_id
JOIN prompts   p ON p.id = r.prompt_id
WHERE f.created_at >= now() - interval '7 days'
GROUP BY p.version
HAVING COUNT(*) >= 50          -- ignore versions with too little data
ORDER BY down_rate DESC
LIMIT 10;`, caption: 'Filter rows with WHERE, groups with HAVING, then sort and limit the summary.' },
    details: [
      '`NULL` means "unknown". `NULL = NULL` is not true, so test with `IS NULL`. Aggregates like `AVG` skip NULLs.',
      '`INNER JOIN` keeps only matched rows; `LEFT JOIN` keeps every row from the left table and fills unmatched columns with NULL.',
      'Never build SQL by pasting user input into a string. Use parameterized queries so input cannot change the query (SQL injection).',
      'Most databases follow the SQL standard closely for these basics, but functions such as date arithmetic differ between PostgreSQL, MySQL and SQLite.',
    ],
    myths: [
      ['"SQL runs the clauses in the order they are written."', 'The logical order starts with FROM and ends with ORDER BY and LIMIT. The written order is just syntax.'],
      ['"SQL is outdated now that we have NoSQL and vector databases."', 'Relational databases remain the default store for application data, and many now add vector search too.'],
    ],
    recap: ['SELECT columns FROM tables WHERE rows match.', 'JOIN pairs rows across tables on a key.', 'GROUP BY with aggregates summarises; HAVING filters groups.'],
    quiz: [
      Q('Which clause filters groups after counting?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'WHERE filters individual rows before grouping. HAVING filters groups after aggregates like COUNT are computed.'),
      Q('A LEFT JOIN from users to questions returns a user with no questions. What appears in the question columns?', ['The row is dropped', 'NULL', 'Zero', 'An error'], 1, 'LEFT JOIN keeps all left rows and fills the missing right side with NULL.'),
      Q('Why use parameterized queries?', ['They run faster on every database', 'User input cannot change the structure of the query', 'They avoid needing indexes', 'They return JSON'], 1, 'Parameters are sent separately from the SQL text, which prevents SQL injection.'),
    ],
    refs: ['pg-tutorial', 'pg-sql', 'owasp-sqli'],
  },
  {
    id: 'p1-4-postgresql', minutes: 14, level: 'Beginner',
    summary: 'PostgreSQL is an open source relational database known for correctness, rich types such as JSONB, extensions such as pgvector, and solid concurrency.',
    keywords: ['postgresql', 'postgres', 'psql', 'jsonb', 'extension', 'pgvector', 'connection pool', 'schema', 'mvcc'],
    goals: ['Describe what PostgreSQL provides', 'Use JSONB for flexible fields', 'Explain why connection pooling matters', 'Know where pgvector fits'],
    what: '**PostgreSQL** (often "Postgres") is a widely used open source relational database server. It speaks SQL, enforces constraints, supports transactions with MVCC concurrency, and can be extended: **JSONB** stores semi-structured data, full-text search is built in, and the **pgvector** extension adds a vector type with similarity search.',
    why: 'Postgres is a common default for AI applications because one database can hold users, conversations, documents, metadata and embeddings together, with transactions and joins across all of them. That avoids running a separate system until scale truly demands it.',
    analogy: 'Postgres is a well-run warehouse with strict inventory rules. Everything has a labelled shelf, nothing goes missing between rooms, and you can bolt on specialised rooms, such as a vector section, without building a second warehouse.',
    steps: [
      S('A server that many apps share', 'SERVER', 'Postgres runs as a server process. Applications connect over the network with a connection string, `postgresql://user:pass@host:5432/appdb`. Inside, a cluster holds databases, which hold schemas, which hold tables.', {
        ents: {
          a1: srv(...xy(-260, -80), { n: 2, label: 'API' }),
          a2: srv(...xy(-260, 80), { n: 2, label: 'worker' }),
          pg: db(...xy(0, 0), { label: 'postgres :5432', r: 1.5, h: 44, color: 'blue' }),
          sch: stk(...xy(240, 0), ['public.users', 'public.messages', 'public.documents'], { label: 'appdb schema' }),
        },
        links: { c1: ln('a1', 'pg'), c2: ln('a2', 'pg'), s: ln('pg', 'sch', { style: 'dashed' }) },
      }, { hud: [['Port', 5432]], events: [par(pk('c1', 'SELECT', { c: 'request' }), pk('c2', 'INSERT', { c: 'request' }))] }),
      S('Rich types and constraints', 'TYPES', 'Columns use precise types: `uuid`, `timestamptz`, `text`, `numeric`, arrays and `jsonb`. Constraints such as `NOT NULL`, `UNIQUE`, `CHECK (tokens >= 0)` and foreign keys reject bad data even if application code has a bug.', {
        ents: {
          a1: null, a2: null, sch: null,
          pg: null,
          ddl: card(0, 0, 'CREATE TABLE messages', ['id          uuid PRIMARY KEY,', 'conv_id     uuid NOT NULL REFERENCES conversations,', "role        text CHECK (role IN ('user','assistant')),", 'tokens      int  CHECK (tokens >= 0),', 'meta        jsonb DEFAULT \'{}\',', 'created_at  timestamptz DEFAULT now()'], { tone: 'paper' }),
        },
      }, { hud: [['Constraints', 4]] }),
      S('JSONB for flexible fields', 'JSONB', '`jsonb` stores JSON in a binary form that can be indexed and queried. `meta->>\'model\'` extracts a field as text, and `meta @> \'{"tool": "search"}\'` tests containment. It suits metadata that varies between rows, while core fields stay as real columns.', {
        ents: {
          ddl: null,
          row: card(-170, 0, 'messages.meta', ['{"model": "large-v2",', ' "tool": "search",', ' "latency_ms": 840}'], { tone: 'amber' }),
          qq: card(180, 0, 'query', ["SELECT count(*) FROM messages", "WHERE meta @> '{\"tool\": \"search\"}'"], { tone: 'blue' }),
        },
        links: { a: ln('qq', 'row', { style: 'dashed' }) },
      }, { hud: [['Index type', 'GIN']] }),
      S('Pool your connections', 'POOLING', 'Each Postgres connection is a separate server process using memory, and servers allow a limited number (the default `max_connections` is 100). Applications keep a **pool** of open connections and reuse them; PgBouncer can pool across many app instances.', {
        ents: {
          row: null, qq: null,
          apps: srv(...xy(-280, 0), { n: 3, label: '20 app instances' }),
          pool: que(...xy(-40, 0), { n: 4, label: 'pool: 10 connections', color: 'teal' }),
          pg: db(...xy(220, 0), { label: 'postgres', r: 1.5, h: 44, color: 'blue' }),
        },
        links: { a: ln('apps', 'pool'), b: ln('pool', 'pg') },
        flows: [{ route: ['a', 'b'], kind: 'request', rate: 2.2 }],
      }, { hud: [['Server connections', '10 / 100', 'good']] }),
      S('Vectors in the same database', 'PGVECTOR', 'With `CREATE EXTENSION vector`, a column can hold embeddings, for example `embedding vector(1024)`. `ORDER BY embedding <=> $1 LIMIT 5` returns the nearest chunks by cosine distance, and you can filter by tenant or date in the same query.', {
        ents: {
          apps: null, pool: null,
          pg: db(...xy(-200, 0), { label: 'postgres + pgvector', r: 1.5, h: 44, color: 'blue' }),
          sp: plot(150, 0, { w: 260, h: 200, xr: [-3, 3], yr: [-3, 3], title: 'nearest chunks', grid: false, items: [pts(cluster(1.2, 1, 9, 0.6, 'b', 4)), pts(cluster(-1.4, -1, 9, 0.6, 's', 8)), pt([1.0, 1.3], { c: 'o', r: 6, l: 'query' })] }),
        },
        links: { s: ln('pg', 'sp', { label: '<=> cosine' }) },
      }, { hud: [['Extra systems', 0, 'good']], events: [pk('s', 'top 5', { c: 'data' })] }),
    ],
    examples: [
      'One Postgres database holding users, conversations, messages, uploaded documents and their chunk embeddings.',
      'Storing per-message metadata (model name, latency, tool calls) in a `jsonb` column for later analysis.',
      'Using row-level security policies so each tenant can only read its own rows.',
    ],
    code: { lang: 'python', title: 'pooled access with psycopg', src: `
from psycopg_pool import ConnectionPool

pool = ConnectionPool("postgresql://app@db:5432/appdb", min_size=2, max_size=10)

def recent_messages(conv_id: str, limit: int = 20):
    with pool.connection() as conn:                 # borrowed, then returned
        return conn.execute(
            "SELECT role, content FROM messages "
            "WHERE conv_id = %s ORDER BY created_at DESC LIMIT %s",
            (conv_id, limit),                        # parameters, never f-strings
        ).fetchall()`, caption: 'A pool keeps connections open and reuses them; parameters keep queries safe.' },
    details: [
      'Postgres releases a new major version roughly once a year, and each major version is supported for about five years. Check the official versioning page for current dates.',
      '`EXPLAIN ANALYZE` shows the plan the database chose and how long each step took, which is the starting point for slow-query work.',
      'Schema changes should go through migrations (for example Alembic for SQLAlchemy) so every environment gets the same structure.',
      'Managed services (such as Amazon RDS, Cloud SQL, Azure Database, Neon and Supabase) run Postgres for you, including backups and failover.',
    ],
    myths: [
      ['"Use JSONB for everything to stay flexible."', 'You lose type checks, constraints and simple indexes. Keep stable, queried fields as columns.'],
      ['"Vector search needs a dedicated vector database."', 'For many workloads pgvector is enough. Dedicated systems help at very large scale or with special features.'],
    ],
    recap: ['Postgres is a reliable relational server with strong typing and constraints.', 'JSONB handles flexible metadata; pgvector handles embeddings.', 'Use a connection pool and migrations.'],
    quiz: [
      Q('Why do applications use a connection pool with Postgres?', ['To encrypt queries', 'Connections are expensive and limited, so they are reused', 'To store embeddings', 'It is required by SQL'], 1, 'Each connection is a server process. Pools keep a few open and share them across requests.'),
      Q('What does the pgvector extension add?', ['A JSON type', 'A vector column type and similarity operators', 'A new query language', 'Automatic backups'], 1, 'pgvector adds the vector type, distance operators such as <=> and index types for nearest-neighbour search.'),
      Q('Where should a field you filter on in most queries live?', ['Inside a JSONB blob', 'As a typed column, possibly indexed', 'In a text file', 'In application memory'], 1, 'Real columns get types, constraints and straightforward indexes, which makes frequent filters fast and safe.'),
    ],
    refs: ['pg-tutorial', 'pg-json', 'pgvector', 'pg-explain'],
  },
  {
    id: 'p1-4-database-relationships-and-indexing', minutes: 15, level: 'Intermediate',
    summary: 'Foreign keys model how records relate (one-to-many, many-to-many), and indexes let the database find rows without scanning the whole table.',
    keywords: ['foreign key', 'one-to-many', 'many-to-many', 'join table', 'normalization', 'index', 'b-tree', 'composite index', 'explain'],
    goals: ['Model one-to-many and many-to-many relationships', 'Explain why normalisation avoids inconsistent data', 'Describe how a B-tree index speeds lookups', 'Choose columns to index and know the cost'],
    what: 'A **relationship** links rows in different tables through a **foreign key**, a column holding the primary key of another row. An **index** is a separate data structure, most commonly a **B-tree**, that keeps column values sorted with pointers to their rows, so the database can jump to matching rows instead of reading every one.',
    why: 'Conversation apps have users with many conversations, conversations with many messages, and documents tagged with many tags. Getting these relationships right prevents orphaned and contradictory data. Indexes decide whether "load this conversation" takes 2 milliseconds or 2 seconds once a table has millions of rows.',
    analogy: 'Foreign keys are cross-references in a filing system: each invoice notes the customer number instead of copying the full address. An index is the alphabetical tab index on a filing cabinet, so you open the right drawer instead of reading every folder.',
    steps: [
      S('One-to-many', 'ONE TO MANY', 'One user has many conversations. The "many" side stores the key: `conversations.user_id REFERENCES users(id)`. The database refuses a conversation pointing at a user that does not exist.', {
        ents: {
          u: blk(...xy(-220, 0), { w: 2.2, d: 2.2, h: 16, color: 'blue', label: 'users', icon: 'user' }),
          c1: blk(...xy(40, -110), { w: 2, d: 2, h: 12, color: 'yellow', label: 'conv 31', icon: 'chat' }),
          c2: blk(...xy(40, 0), { w: 2, d: 2, h: 12, color: 'yellow', label: 'conv 32', icon: 'chat' }),
          c3: blk(...xy(40, 110), { w: 2, d: 2, h: 12, color: 'yellow', label: 'conv 33', icon: 'chat' }),
          m: stk(...xy(260, -110), ['msg 1', 'msg 2', 'msg 3'], { label: 'messages of conv 31' }),
        },
        links: { a: ln('c1', 'u', { label: 'user_id' }), b: ln('c2', 'u'), c: ln('c3', 'u'), d: ln('m', 'c1', { label: 'conv_id' }) },
      }, { hud: [['Relationship', '1 to N']] }),
      S('Many-to-many needs a join table', 'MANY TO MANY', 'A document can have many tags and a tag many documents. Neither table can hold a single key, so a **join table** `document_tags(document_id, tag_id)` stores one row per pair.', {
        ents: {
          u: null, c1: null, c2: null, c3: null, m: null,
          d: tbl(-230, 0, ['id', 'title'], [['7', 'refund policy'], ['8', 'shipping guide']], { title: 'documents' }),
          dt: tbl(0, 0, ['document_id', 'tag_id'], [['7', 'billing'], ['7', 'policy'], ['8', 'policy']], { title: 'document_tags' }),
          t: tbl(220, 0, ['id', 'name'], [['billing', 'Billing'], ['policy', 'Policy']], { title: 'tags' }),
        },
        links: { a: ln('dt', 'd'), b: ln('dt', 't') },
      }, { hud: [['Pairs', 3]] }),
      S('Without an index: full scan', 'SCAN', '`SELECT * FROM messages WHERE conv_id = 31` on a table of 5 million rows, with no index on `conv_id`, makes the database read every row and test it. Cost grows linearly with table size.', {
        ents: {
          d: null, dt: null, t: null,
          h: heat(0, 0, Array.from({ length: 6 }, (_, r) => Array.from({ length: 18 }, (_, c) => ((r * 18 + c) % 37 === 5 ? 1 : 0.25))), { title: 'rows read: all 5,000,000', c: 'r', w: 520, h: 170 }),
        },
      }, { hud: [['Rows read', '5,000,000', 'bad'], ['Time', '1.8 s', 'bad']] }),
      S('With a B-tree index', 'INDEX', '`CREATE INDEX ON messages (conv_id)` builds a sorted tree of `conv_id` values. A lookup walks from the root to a leaf in a few steps (about log of the row count) and reads only the matching rows.', {
        ents: {
          h: null,
          r: blk(...xy(0, -130), { w: 2.2, d: 1.4, h: 10, color: 'purple', label: 'root', icon: 'layers' }),
          i1: blk(...xy(-180, -10), { w: 2, d: 1.4, h: 10, color: 'purple', label: '1 to 25k' }),
          i2: blk(...xy(0, -10), { w: 2, d: 1.4, h: 10, color: 'purple', label: '25k to 50k' }),
          i3: blk(...xy(180, -10), { w: 2, d: 1.4, h: 10, color: 'purple', label: '50k+' }),
          lf: blk(...xy(-180, 120), { w: 2, d: 1.4, h: 10, color: 'green', label: 'conv_id 31: 14 rows', icon: 'check' }),
        },
        links: { a: ln('r', 'i1'), b: ln('r', 'i2'), c: ln('r', 'i3'), d: ln('i1', 'lf') },
      }, { hud: [['Rows read', 14, 'good'], ['Time', '0.4 ms', 'good']], events: [pk(['a', 'd'], 'conv_id = 31', { c: 'data' })] }),
      S('Indexes are not free', 'TRADE-OFF', 'Every index must be updated on each INSERT, UPDATE and DELETE, and it uses disk and memory. Index the columns you filter, join and sort on often. A **composite** index `(conv_id, created_at)` serves "messages of a conversation in time order" in one structure. Check with `EXPLAIN`.', {
        ents: {
          r: null, i1: null, i2: null, i3: null, lf: null,
          b: bars(-150, 0, [{ l: '0 indexes', v: 1, vl: '1.0x' }, { l: '2 indexes', v: 1.4, vl: '1.4x' }, { l: '6 indexes', v: 2.6, vl: '2.6x', c: 'r' }], { title: 'insert cost (illustrative)', w: 260, h: 190 }),
          ex: card(190, 0, 'EXPLAIN', ['Index Scan using', '  messages_conv_id_created_at_idx', '  Index Cond: (conv_id = 31)', 'rows=14'], { tone: 'green' }),
        },
      }, { hud: [['Rule', 'index what you query']] }),
    ],
    examples: [
      'An index on `messages(conv_id, created_at)` so loading a chat history is fast at any table size.',
      'A unique index on `documents(tenant_id, source_url)` to stop the ingestion job from storing duplicates.',
      'A vector index (HNSW or IVFFlat in pgvector) for approximate nearest-neighbour search on embeddings.',
    ],
    code: { lang: 'sql', title: 'keys and indexes', src: `
CREATE TABLE conversations (
  id       bigserial PRIMARY KEY,
  user_id  bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE messages (
  id         bigserial PRIMARY KEY,
  conv_id    bigint NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  content    text NOT NULL
);
CREATE INDEX messages_conv_time ON messages (conv_id, created_at);

EXPLAIN ANALYZE
SELECT content FROM messages WHERE conv_id = 31 ORDER BY created_at;`, caption: 'Foreign keys keep data consistent; a composite index matches the most common query.' },
    details: [
      'Postgres creates an index automatically for primary keys and unique constraints, but not for foreign key columns. Add those yourself when you join or delete through them.',
      'A composite index on `(a, b)` helps queries filtering on `a`, or on `a` and `b`, but usually not queries filtering only on `b`.',
      'Normalisation stores each fact once. Sometimes you deliberately duplicate data (denormalise) for read speed, accepting the cost of keeping copies in sync.',
      '`ON DELETE CASCADE` removes children when the parent is deleted, which is convenient and also dangerous; choose it consciously.',
    ],
    myths: [
      ['"More indexes always make the database faster."', 'Reads on indexed columns get faster, but writes get slower and storage grows. Unused indexes are pure cost.'],
      ['"Foreign keys slow everything down, so skip them."', 'The check is cheap compared with the cost of debugging orphaned and inconsistent data.'],
    ],
    recap: ['Foreign keys model relationships and protect consistency.', 'Many-to-many uses a join table.', 'B-tree indexes turn full scans into quick lookups, at a write cost.'],
    quiz: [
      Q('Where does the foreign key go in a one-to-many relationship?', ['On the "one" side', 'On the "many" side', 'In a join table always', 'Nowhere'], 1, 'Each child row stores its parent\'s key, for example each message stores its conversation id.'),
      Q('A query filters on `created_at` only. Will an index on `(conv_id, created_at)` help much?', ['Yes, always', 'Usually not, because the leading column is conv_id', 'Only on Sundays', 'It makes it fail'], 1, 'B-tree composite indexes are sorted by the first column first, so filtering only on the second column usually cannot use them efficiently.'),
      Q('What is a downside of adding many indexes?', ['Reads fail', 'Writes and storage cost more', 'Joins stop working', 'Primary keys are removed'], 1, 'Each index is updated on every write and takes space, so only keep indexes that serve real queries.'),
    ],
    refs: ['pg-indexes', 'pg-ddl-constraints', 'pg-explain'],
  },
  {
    id: 'p1-4-crud-operations', minutes: 12, level: 'Beginner',
    summary: 'CRUD means Create, Read, Update and Delete: the four basic operations on stored records, mapped to SQL statements and usually to API endpoints.',
    keywords: ['crud', 'insert', 'select', 'update', 'delete', 'upsert', 'orm', 'soft delete', 'returning'],
    goals: ['Write INSERT, SELECT, UPDATE and DELETE', 'Avoid the classic UPDATE without WHERE mistake', 'Use upserts for idempotent writes', 'Map CRUD to REST endpoints and an ORM'],
    what: '**CRUD** names the four operations almost every application performs on data: **Create** (SQL `INSERT`), **Read** (`SELECT`), **Update** (`UPDATE`) and **Delete** (`DELETE`). In a REST API they usually map to `POST`, `GET`, `PATCH` or `PUT`, and `DELETE`.',
    why: 'Saving a conversation, loading chat history, renaming a document and removing a user\'s data on request are all CRUD. These operations are simple, but mistakes such as an UPDATE that forgets its WHERE clause, or duplicate inserts during retries, cause real data loss and bugs.',
    analogy: 'CRUD is what you do with a contacts app: add a contact, look one up, fix a phone number, remove an old one. Every app with saved data repeats these four moves.',
    steps: [
      S('Create', 'CREATE', '`INSERT INTO documents (title, tenant_id) VALUES ($1, $2) RETURNING id` adds a row and returns the generated key in the same round trip.', {
        ents: {
          t: tbl(0, 0, ['id', 'title', 'status'], [['1', 'handbook.pdf', 'ready'], ['2', 'faq.md', 'ready']], { title: 'documents' }),
          api: srv(...xy(-280, 0), { n: 2, label: 'POST /documents' }),
        },
        links: { a: ln('api', 't') },
      }, { hud: [['Rows', 2]], events: [pk('a', 'INSERT', { c: 'request' }), set({ t: { rows: [['1', 'handbook.pdf', 'ready'], ['2', 'faq.md', 'ready'], ['3', 'pricing.pdf', 'queued']], hl: { 2: 'g' } } }), pk('a', 'RETURNING id = 3', { c: 'response', back: true })] }),
      S('Read', 'READ', '`SELECT id, title, status FROM documents WHERE tenant_id = $1 ORDER BY id LIMIT 50` fetches what the page needs. Select only the columns you use and always bound the number of rows.', {
        ents: {
          api: srv(...xy(-280, 0), { n: 2, label: 'GET /documents' }),
          t: tbl(0, 0, ['id', 'title', 'status'], [['1', 'handbook.pdf', 'ready'], ['2', 'faq.md', 'ready'], ['3', 'pricing.pdf', 'queued']], { title: 'documents', hl: { 0: 'b', 1: 'b', 2: 'b' } }),
        },
      }, { hud: [['Rows returned', 3]], events: [pk('a', 'SELECT', { c: 'request' }), pk('a', '3 rows', { c: 'response', back: true })] }),
      S('Update, always with WHERE', 'UPDATE', '`UPDATE documents SET status = \'ready\' WHERE id = 3` changes one row. Without the `WHERE` it changes every row in the table. Check the affected row count, and run risky updates inside a transaction first.', {
        ents: {
          api: srv(...xy(-280, 0), { n: 2, label: 'PATCH /documents/3' }),
          t: tbl(0, 0, ['id', 'title', 'status'], [['1', 'handbook.pdf', 'ready'], ['2', 'faq.md', 'ready'], ['3', 'pricing.pdf', 'ready']], { title: 'documents', hl: { 2: 'y' } }),
          warn: card(0, -150, 'forgot WHERE?', [{ t: 'UPDATE documents SET status = \'ready\';', c: 'r' }, { t: '-> UPDATE 48211 rows', c: 'r' }], { tone: 'red' }),
        },
      }, { hud: [['Rows updated', 1, 'good']], events: [pk('a', 'UPDATE ... WHERE id = 3', { c: 'request' })] }),
      S('Delete, hard or soft', 'DELETE', '`DELETE FROM documents WHERE id = 2` removes the row for good. Many apps use a **soft delete** instead: set `deleted_at = now()` and filter those rows out, so mistakes can be undone. Privacy laws may require a real delete of personal data.', {
        ents: {
          warn: null,
          api: srv(...xy(-280, 0), { n: 2, label: 'DELETE /documents/2' }),
          t: tbl(0, 0, ['id', 'title', 'deleted_at'], [['1', 'handbook.pdf', ''], ['2', 'faq.md', '2026-12-09'], ['3', 'pricing.pdf', '']], { title: 'documents (soft delete)', rowA: { 1: 0.4 } }),
        },
      }, { hud: [['Recoverable', 'yes (soft)']], events: [pk('a', 'soft delete', { c: 'request' })] }),
      S('Upsert for safe retries', 'UPSERT', 'Ingestion jobs may run twice. `INSERT ... ON CONFLICT (doc_id, chunk_no) DO UPDATE SET text = EXCLUDED.text` inserts new chunks and updates existing ones, so a retry produces the same final state instead of duplicates.', {
        ents: {
          api: null,
          w: srv(...xy(-280, 0), { n: 2, label: 'ingest worker (retry)', color: 'green' }),
          t: tbl(0, 0, ['doc_id', 'chunk_no', 'text'], [['3', '0', 'Pricing overview...'], ['3', '1', 'Enterprise plans...']], { title: 'chunks  UNIQUE(doc_id, chunk_no)', rowA: {}, hl: {} }),
        },
        links: { a: ln('w', 't') },
      }, { hud: [['Duplicates after retry', 0, 'good']], events: [pk('a', 'chunk 0 again', { c: 'request' }), pulse('t', 'ok'), pk('a', 'chunk 1 again', { c: 'request' }), pulse('t', 'ok')] }),
    ],
    examples: [
      'Saving every user and assistant message (create) and loading the last 20 for context (read).',
      'Updating a document status from `queued` to `ready` when ingestion finishes.',
      'Handling a user\'s data deletion request by hard-deleting their conversations and embeddings.',
    ],
    code: { lang: 'python', title: 'CRUD with SQLAlchemy 2.0', src: `
from sqlalchemy import select, update, delete
from sqlalchemy.orm import Session

with Session(engine) as s, s.begin():                     # one transaction
    doc = Document(title="pricing.pdf", tenant_id=t)      # Create
    s.add(doc)

with Session(engine) as s:
    docs = s.scalars(select(Document)                     # Read
                     .where(Document.tenant_id == t).limit(50)).all()

with Session(engine) as s, s.begin():
    res = s.execute(update(Document)                      # Update
                    .where(Document.id == 3).values(status="ready"))
    assert res.rowcount == 1
    s.execute(delete(Document).where(Document.id == 2))   # Delete`, caption: 'An ORM writes the SQL for you, but the same rules apply: filter precisely and check counts.' },
    details: [
      'An ORM (object-relational mapper) such as SQLAlchemy maps rows to Python objects. It speeds up CRUD code but can hide slow query patterns such as loading related rows one at a time (the N+1 problem).',
      'Use `RETURNING` in Postgres to get updated or inserted values back without a second query.',
      'Bulk operations (`INSERT` with many rows, `COPY`) are far faster than inserting rows one by one in a loop.',
      'Deleting a document in a RAG system also means deleting its chunks and embeddings, or answers will keep citing it.',
    ],
    myths: [
      ['"Soft delete is the same as deleting."', 'The data is still stored. That helps recovery, but it does not satisfy a legal requirement to erase personal data.'],
      ['"An ORM prevents all database mistakes."', 'It prevents some (such as injection when used properly), but bad filters, missing indexes and N+1 queries still happen.'],
    ],
    recap: ['Create, Read, Update, Delete map to INSERT, SELECT, UPDATE, DELETE.', 'Always filter UPDATE and DELETE and check row counts.', 'Upserts make retried writes idempotent.'],
    quiz: [
      Q('What happens with `UPDATE users SET plan = \'pro\';`?', ['Nothing, it needs WHERE', 'Every user becomes pro', 'Only the first user changes', 'An error is raised'], 1, 'Without a WHERE clause the update applies to all rows. That is why you always check the filter and the affected count.'),
      Q('Why use an upsert in an ingestion job?', ['It is faster to type', 'A retried job updates existing rows instead of duplicating them', 'It encrypts the data', 'It deletes old rows'], 1, 'ON CONFLICT turns a duplicate insert into an update, so running the job twice gives the same result.'),
      Q('Which REST method usually maps to Create?', ['GET', 'POST', 'DELETE', 'HEAD'], 1, 'POST to a collection creates a new resource; GET reads, PATCH or PUT update, DELETE removes.'),
    ],
    refs: ['pg-sql', 'sqlalchemy'],
  },
  {
    id: 'p1-4-transactions', minutes: 14, level: 'Intermediate',
    summary: 'A transaction groups several database changes so they all succeed or none do, and isolation rules control what concurrent transactions can see.',
    keywords: ['transaction', 'acid', 'commit', 'rollback', 'atomicity', 'isolation', 'consistency', 'durability', 'lost update', 'select for update'],
    goals: ['Explain the four ACID properties', 'Use BEGIN, COMMIT and ROLLBACK', 'Recognise a lost update race', 'Pick a fix: row locks, atomic updates or stricter isolation'],
    what: 'A **transaction** is a unit of work: a sequence of statements that the database treats as one. It ends with **COMMIT** (keep everything) or **ROLLBACK** (undo everything). Transactions provide **ACID** guarantees: Atomicity, Consistency, Isolation and Durability.',
    why: 'Charging credits and recording a model call must happen together; creating a document row and its first chunk must happen together. Without transactions, a crash between two statements leaves half-finished data. Under concurrent traffic, two requests can also overwrite each other\'s changes unless you design for it.',
    analogy: 'A bank transfer is the classic example: taking money from one account and adding it to another must both happen, or neither. Nobody accepts "the money left but never arrived".',
    steps: [
      S('All or nothing', 'ATOMICITY', 'Inside `BEGIN ... COMMIT`, the database applies every change or, on error or ROLLBACK, none of them. Here the credit deduction and the usage record commit together.', {
        ents: {
          tx: card(-170, 0, 'transaction', ['BEGIN;', 'UPDATE accounts SET credits = credits - 30', '  WHERE id = 9;', 'INSERT INTO usage (account_id, tokens)', '  VALUES (9, 3000);', 'COMMIT;'], { tone: 'paper' }),
          acc: tbl(190, -70, ['id', 'credits'], [['9', '500']], { title: 'accounts' }),
          us: tbl(190, 80, ['account_id', 'tokens'], [['9', '1200']], { title: 'usage' }),
        },
        links: { a: ln('tx', 'acc'), b: ln('tx', 'us') },
      }, { hud: [['State', 'committed', 'good']], events: [par(pk('a', '-30', { c: 'request' }), pk('b', '+row', { c: 'request' })), set({ acc: { rows: [['9', '470']], hl: { 0: 'g' } }, us: { rows: [['9', '1200'], ['9', '3000']], hl: { 1: 'g' } } })] }),
      S('Failure rolls everything back', 'ROLLBACK', 'If the INSERT fails, for example because of a constraint, the transaction aborts and the credit change is undone too. The data is exactly as it was before BEGIN.', {
        ents: {
          acc: tbl(190, -70, ['id', 'credits'], [['9', '470']], { title: 'accounts' }),
          us: tbl(190, 80, ['account_id', 'tokens'], [['9', '1200'], ['9', '3000']], { title: 'usage' }),
          err: card(-170, -170, 'error', [{ t: 'INSERT violates CHECK (tokens > 0)', c: 'r' }, { t: 'ROLLBACK', c: 'r', b: 1 }], { tone: 'red' }),
        },
      }, { hud: [['Half-applied changes', 0, 'good']], events: [pk('a', '-30', { c: 'request' }), set({ acc: { rows: [['9', '440']], hl: { 0: 'y' } } }), pk('b', 'bad row', { c: 'fail', lost: 0 }), set({ acc: { rows: [['9', '470']], hl: { 0: 'b' } } })] }),
      S('The lost update race', 'RACE', 'Two requests read credits = 470 at the same time, each subtracts its cost in application code, and each writes back. The second write overwrites the first: one charge disappears. This is a **lost update**.', {
        ents: {
          tx: null, us: null, err: null,
          r1: srv(...xy(-260, -90), { n: 2, label: 'request A: cost 30' }),
          r2: srv(...xy(-260, 90), { n: 2, label: 'request B: cost 50' }),
          acc: tbl(150, 0, ['id', 'credits'], [['9', '470']], { title: 'accounts' }),
        },
        links: { a: ln('r1', 'acc'), b: ln('r2', 'acc') },
      }, { hud: [['Expected', 390], ['Actual', 420, 'bad']], events: [par(pk('a', 'read 470', { c: 'data', back: true }), pk('b', 'read 470', { c: 'data', back: true })), pk('a', 'write 440', { c: 'request' }), set({ acc: { rows: [['9', '440']] } }), pk('b', 'write 420', { c: 'fail' }), set({ acc: { rows: [['9', '420']], hl: { 0: 'r' } } })] }),
      S('Fix it in the database', 'FIX', 'Let the database do the arithmetic atomically: `UPDATE accounts SET credits = credits - 30 WHERE id = 9 AND credits >= 30`. Or lock the row with `SELECT ... FOR UPDATE` so the second transaction waits for the first to commit.', {
        ents: {
          acc: tbl(150, 0, ['id', 'credits'], [['9', '470']], { title: 'accounts' }),
          lk: lock(...xy(150, -120), { label: 'row lock' }),
        },
      }, { hud: [['Final credits', 390, 'good']], events: [pk('a', 'credits - 30', { c: 'request' }), set({ acc: { rows: [['9', '440']], hl: { 0: 'g' } } }), note('r2', 'waits for the lock', { hold: 1200 }), pk('b', 'credits - 50', { c: 'request' }), set({ acc: { rows: [['9', '390']], hl: { 0: 'g' } } })] }),
      S('Isolation levels', 'ISOLATION', 'Isolation controls what a transaction sees of others in progress. Postgres defaults to **Read Committed**: each statement sees data committed before it started. **Repeatable Read** and **Serializable** give stronger guarantees but may abort a transaction with a serialization error that you must retry.', {
        ents: {
          r1: null, r2: null, acc: null, lk: null,
          iso: tbl(0, 0, ['level', 'sees', 'cost'], [['Read Committed (default)', 'committed data per statement', 'lowest'], ['Repeatable Read', 'one snapshot for the whole transaction', 'may need retries'], ['Serializable', 'as if run one at a time', 'most retries']], { title: 'PostgreSQL isolation levels', hl: { 0: 'b' } }),
        },
      }, { hud: [['Default', 'Read Committed']] }),
    ],
    examples: [
      'Deducting credits and recording usage in one transaction for every paid model call.',
      'Creating a document row and its chunk rows in one transaction so search never sees a document without chunks.',
      'Using `SELECT ... FOR UPDATE SKIP LOCKED` to let several workers claim queued jobs from a table without taking the same job.',
    ],
    code: { lang: 'python', title: 'transaction with psycopg', src: `
with pool.connection() as conn:
    with conn.transaction():                       # BEGIN ... COMMIT, or ROLLBACK on exception
        row = conn.execute(
            "UPDATE accounts SET credits = credits - %s "
            "WHERE id = %s AND credits >= %s RETURNING credits",
            (cost, account_id, cost),
        ).fetchone()
        if row is None:
            raise InsufficientCredits()            # rolls back, nothing changed
        conn.execute(
            "INSERT INTO usage (account_id, tokens) VALUES (%s, %s)",
            (account_id, tokens),
        )`, caption: 'One atomic UPDATE with a guard, plus the usage row, committed together or not at all.' },
    details: [
      'Keep transactions short. A transaction that waits on a model call holds locks and connections for seconds, blocking other work.',
      'Durability means a committed transaction survives a crash, because Postgres writes it to the write-ahead log before confirming.',
      'Postgres uses MVCC (multi-version concurrency control): readers do not block writers and writers do not block readers, because each sees a consistent snapshot.',
      'Distributed work across several services cannot share one database transaction; patterns such as the outbox table or sagas handle that.',
    ],
    myths: [
      ['"Each SQL statement is safe, so several statements are safe too."', 'Each statement is atomic alone. Several statements need an explicit transaction to be atomic together.'],
      ['"Serializable isolation removes all concurrency problems for free."', 'It prevents anomalies by aborting conflicting transactions, so your code must catch and retry them.'],
    ],
    recap: ['A transaction commits all changes or none.', 'Read-modify-write in app code can lose updates under concurrency.', 'Use atomic updates, row locks or stricter isolation with retries.'],
    quiz: [
      Q('A crash happens after the UPDATE but before COMMIT. What is stored?', ['Only the UPDATE', 'Nothing from the transaction', 'Half the UPDATE', 'It depends on luck'], 1, 'Uncommitted changes are discarded on recovery. Atomicity means nothing of the transaction survives.'),
      Q('Two requests read a value, change it in Python and write it back. What can go wrong?', ['Deadlock always', 'A lost update', 'Nothing', 'Syntax errors'], 1, 'The second write is based on a stale read and overwrites the first change.'),
      Q('Why avoid calling a model API inside a database transaction?', ['Models cannot read SQL', 'It holds locks and a connection for the whole slow call', 'Transactions forbid network calls', 'It breaks JSON'], 1, 'Long transactions block other writers and use scarce connections. Do slow work outside, then write quickly.'),
    ],
    refs: ['pg-mvcc', 'pg-tutorial'],
  },
  {
    id: 'p1-4-nosql-fundamentals', minutes: 13, level: 'Beginner',
    summary: 'NoSQL databases trade the fixed tables of SQL for other data models (documents, key-value, wide-column, graph) that fit certain access patterns and scaling needs.',
    keywords: ['nosql', 'document database', 'key-value', 'wide-column', 'graph database', 'mongodb', 'schema-less', 'denormalization', 'cap', 'eventual consistency'],
    goals: ['Name the main NoSQL data models', 'Model data around access patterns', 'Weigh flexibility against consistency', 'Decide when SQL is the better default'],
    what: '**NoSQL** ("not only SQL") is a family of databases that do not use the relational table model as their primary structure. The main types are **document stores** (JSON-like documents, for example MongoDB), **key-value stores** (for example Redis, DynamoDB), **wide-column stores** (for example Cassandra) and **graph databases** (for example Neo4j).',
    why: 'Some AI workloads fit these models well: chat sessions read as one document, feature lookups by key at very high speed, knowledge graphs for entity relationships, and huge append-only event logs. Knowing the options helps you pick the right store and avoid using one for a job it handles poorly.',
    analogy: 'A relational database is a set of tidy linked spreadsheets. A document store is a filing cabinet of folders, each holding everything about one thing. A key-value store is a coat check: hand over a ticket, get the coat back instantly.',
    steps: [
      S('Four data models', 'MODELS', 'Each type optimises for a different shape of data and access. None is "better" in general; each is good at particular queries.', {
        ents: {
          d: blk(...xy(-240, -80), { w: 2.2, d: 2.2, h: 14, color: 'green', label: 'document', icon: 'doc' }),
          k: blk(...xy(-80, 80), { w: 2.2, d: 2.2, h: 14, color: 'red', label: 'key-value', icon: 'key' }),
          w: blk(...xy(80, -80), { w: 2.2, d: 2.2, h: 14, color: 'yellow', label: 'wide-column', icon: 'table' }),
          g: blk(...xy(240, 80), { w: 2.2, d: 2.2, h: 14, color: 'purple', label: 'graph', icon: 'link' }),
        },
      }, { hud: [['Types', 4]] }),
      S('Documents keep related data together', 'DOCUMENT', 'A conversation stored as one document holds its messages inline. Reading the whole chat is one lookup by id, no joins. Documents in a collection can have different fields, which helps while a product changes quickly.', {
        ents: {
          k: null, w: null, g: null,
          d: blk(...xy(-260, 0), { w: 2.2, d: 2.2, h: 14, color: 'green', label: 'conversations', icon: 'doc' }),
          j: card(90, 0, '{ _id: "c31" }', ['user: "ana",', 'messages: [', '  {role: "user", text: "refund?"},', '  {role: "assistant", text: "Sure..."}', '],', 'tags: ["billing"]'], { tone: 'green' }),
        },
        links: { a: ln('d', 'j') },
      }, { hud: [['Reads for full chat', 1, 'good']], events: [pk('a', 'find c31', { c: 'data' })] }),
      S('Design for the questions you ask', 'ACCESS PATTERNS', 'NoSQL schemas are designed around queries, often by **denormalising**: copying data so each read is one lookup. The cost is that updates touch several copies. If you later need a query you did not plan for, it can be slow or impossible without a new structure.', {
        ents: {
          d: null, j: null,
          q1: card(-190, -70, 'planned: chat by id', ['one lookup', { t: 'fast', c: 'g', b: 1 }], { tone: 'green' }),
          q2: card(190, -70, 'unplanned: messages', ['mentioning "refund"', 'across all users', { t: 'full scan or new index', c: 'r', b: 1 }], { tone: 'red' }),
          up: card(0, 100, 'user renames', ['name copied into 2,000 docs', { t: '2,000 updates', c: 'o', b: 1 }], { tone: 'amber' }),
        },
      }, { hud: [['Design starts from', 'queries']] }),
      S('Scaling out and consistency', 'DISTRIBUTION', 'Many NoSQL systems spread data across nodes by a partition key and replicate it. When a network partition happens, a system must choose between staying available and staying consistent (the **CAP** trade-off). Some default to **eventual consistency**, where a read right after a write may briefly return old data.', {
        ents: {
          q1: null, q2: null, up: null,
          n1: db(...xy(-200, -60), { label: 'node A' }),
          n2: db(...xy(0, 90), { label: 'node B' }),
          n3: db(...xy(200, -60), { label: 'node C' }),
        },
        links: { r1: ln('n1', 'n2', { style: 'dashed' }), r2: ln('n2', 'n3', { style: 'dashed' }), r3: ln('n1', 'n3', { style: 'dashed' }) },
      }, { hud: [['Replicas', 3]], events: [note('n1', 'write v2', { hold: 1000 }), pk('r3', 'replicate v2', { c: 'data' }), note('n2', 'still v1 for a moment', { hold: 1400 }), pk('r1', 'replicate v2', { c: 'data' })] }),
      S('Pick by workload', 'CHOOSE', 'Start with a relational database unless the workload clearly fits another model. Many teams end up with both: Postgres for core records and transactions, Redis for caching and sessions, perhaps a graph store for a knowledge graph.', {
        ents: {
          n1: null, n2: null, n3: null,
          pick: tbl(0, 0, ['need', 'good fit'], [['transactions, joins, reporting', 'relational (Postgres)'], ['whole-object reads, flexible fields', 'document (MongoDB)'], ['very fast lookups by key, caching', 'key-value (Redis)'], ['huge write volume, time series', 'wide-column (Cassandra)'], ['multi-hop relationships', 'graph (Neo4j)']], { title: 'rules of thumb' }),
        },
      }, { hud: [['Default', 'relational']] }),
    ],
    examples: [
      'Storing chat sessions as documents keyed by session id for quick load and save.',
      'Keeping a knowledge graph of products, parts and suppliers in a graph database to answer multi-hop questions.',
      'Recording billions of telemetry events from model servers in a wide-column store partitioned by day.',
    ],
    code: { lang: 'python', title: 'a document store from Python (pymongo)', src: `
from pymongo import MongoClient

chats = MongoClient("mongodb://db:27017")["app"]["conversations"]

chats.insert_one({"_id": "c31", "user": "ana", "messages": []})
chats.update_one({"_id": "c31"},
                 {"$push": {"messages": {"role": "user", "text": "refund?"}}})
chat = chats.find_one({"_id": "c31"})        # one read returns the whole chat
chats.create_index("user")                   # plan indexes for known queries`, caption: 'Whole-object reads and in-place array updates are what document stores do best.' },
    details: [
      '"Schema-less" really means the schema lives in your application code. You still need validation, for example with Pydantic, or documents drift into inconsistent shapes.',
      'Modern NoSQL systems often support transactions and secondary indexes, and relational systems support JSON documents; the lines have blurred.',
      'Vector databases are sometimes grouped with NoSQL. They are specialised stores for nearest-neighbour search, covered in Phase 8.',
      'Document size limits apply (MongoDB documents are limited to 16 MB), so unbounded arrays such as very long chats need splitting.',
    ],
    myths: [
      ['"NoSQL scales and SQL does not."', 'Relational databases scale a long way with replicas, partitioning and good indexes. NoSQL makes some kinds of horizontal scaling simpler.'],
      ['"No schema means no design work."', 'You design around access patterns instead, and changing them later can be harder than altering a table.'],
    ],
    recap: ['NoSQL covers document, key-value, wide-column and graph models.', 'Design around queries; denormalise with care.', 'Relational is the default; add NoSQL where it clearly fits.'],
    quiz: [
      Q('Which store fits "get a cached value by key in under a millisecond"?', ['Graph database', 'Key-value store', 'Wide-column store', 'Spreadsheet'], 1, 'Key-value stores like Redis are built for very fast lookups by key, often in memory.'),
      Q('What does eventual consistency mean?', ['Data is never consistent', 'Replicas converge, but a read right after a write may return old data', 'Writes are rejected', 'Data is always encrypted'], 1, 'Updates propagate to replicas over time. Until then, some reads may see the previous value.'),
      Q('Why can an unplanned query be slow in a document store?', ['Documents cannot be read', 'Schemas are built for planned access patterns, so other queries may need full scans', 'Queries are not allowed', 'Indexes are forbidden'], 1, 'Data is laid out for the expected reads. Questions across documents without a supporting index require scanning.'),
    ],
    refs: ['mongodb-docs', 'redis-docs'],
  },
  {
    id: 'p1-4-redis-and-caching', minutes: 14, level: 'Intermediate',
    summary: 'Redis is an in-memory data store used for caching, rate limiting, sessions and queues; a cache keeps recent results close so repeated requests skip slow or costly work.',
    keywords: ['redis', 'cache', 'cache hit', 'cache miss', 'ttl', 'cache-aside', 'invalidation', 'eviction', 'rate limiting', 'semantic cache'],
    goals: ['Explain hits, misses and TTLs', 'Implement the cache-aside pattern', 'Handle invalidation and stale data', 'Use Redis for rate limits and sessions'],
    what: '**Redis** is an in-memory key-value store with data structures such as strings, hashes, lists, sets and sorted sets, plus key expiry. A **cache** stores the result of an expensive operation so the next identical request is served quickly. Each entry usually has a **TTL** (time to live) after which it expires.',
    why: 'Model calls are slow and cost money per token, and embedding the same text twice is waste. Caching embeddings, retrieval results and answers to repeated questions cuts latency and cost. Redis is also the usual tool for per-user rate limits, session data and lightweight job queues.',
    analogy: 'A cache is the sticky note on your monitor with the Wi-Fi password. Looking at the note is instant; walking to the router to read the label takes time. When the password changes, an old note is worse than none, so you replace it.',
    steps: [
      S('Miss: compute and store', 'MISS', 'With **cache-aside**, the app checks Redis first. On a **miss** it does the slow work, here a model call taking 2 seconds, then stores the result under a key with a TTL.', {
        ents: {
          app: srv(...xy(-220, 0), { n: 2, label: 'API' }),
          r: blk(...xy(40, -100), { w: 2.2, d: 2.2, h: 14, color: 'red', label: 'Redis', icon: 'bolt' }),
          m: bot(...xy(240, 60), { label: 'model (2 s, paid)' }),
        },
        links: { c: ln('app', 'r'), g: ln('app', 'm') },
      }, { hud: [['Result', 'miss', 'warn'], ['Latency', '2.1 s']], events: [pk('c', 'GET ans:9f2c', { c: 'request' }), pk('c', 'nil', { c: 'fail', back: true }), pk('g', 'generate', { c: 'request' }), pk('g', 'answer', { c: 'response', back: true }), pk('c', 'SET ans:9f2c EX 3600', { c: 'data' })] }),
      S('Hit: skip the work', 'HIT', 'The next identical request finds the key. Redis answers in about a millisecond and the model is not called at all, which saves both time and money.', {
        ents: { m: bot(...xy(240, 60), { label: 'model (idle)' }) },
      }, { hud: [['Result', 'hit', 'good'], ['Latency', '3 ms', 'good']], events: [pk('c', 'GET ans:9f2c', { c: 'request' }), pk('c', 'answer', { c: 'response', back: true })] }),
      S('Hit rate decides the value', 'HIT RATE', 'If 60% of requests hit, average latency and spend drop sharply. Build keys from everything that affects the result: normalised input, model name, prompt version and parameters. Missing one makes the cache return wrong answers.', {
        ents: {
          app: null, r: null, m: null,
          b: bars(-150, 0, [{ l: 'no cache', v: 2.1, vl: '2.1 s' }, { l: '30% hits', v: 1.47, vl: '1.5 s' }, { l: '60% hits', v: 0.84, vl: '0.8 s', c: 'g' }], { title: 'average latency', w: 260, h: 200 }),
          key: card(190, 0, 'cache key', ['ans:', '  sha256(normalised question)', '  + model + prompt_version', '  + temperature'], { tone: 'paper' }),
        },
      }, { hud: [['Hit rate', '60%', 'good']] }),
      S('Invalidation and stale data', 'INVALIDATE', 'When the source changes, cached results may be wrong. Options: a short TTL, deleting affected keys when data changes, or a version number in the key so new writes use new keys. Redis also **evicts** keys under memory pressure according to its eviction policy.', {
        ents: {
          b: null, key: null,
          src: doc(...xy(-230, 0), { label: 'pricing.pdf updated', color: 'yellow' }),
          r: blk(...xy(20, 0), { w: 2.2, d: 2.2, h: 14, color: 'red', label: 'Redis', icon: 'bolt' }),
          old: card(240, -60, 'stale entry', [{ t: 'ans:pricing:v3 -> "$20/month"', c: 'r' }], { tone: 'red' }),
          nw: card(240, 80, 'new entry', [{ t: 'ans:pricing:v4 -> "$25/month"', c: 'g' }], { tone: 'green', hidden: true }),
        },
        links: { u: ln('src', 'r', { label: 'DEL / bump version' }) },
      }, { hud: [['Stale answers served', 0, 'good']], events: [pk('u', 'invalidate', { c: 'fail' }), set({ old: null, nw: { hidden: false } })] }),
      S('More than a cache', 'OTHER USES', 'Redis primitives solve other common needs: `INCR` with `EXPIRE` gives a fixed-window **rate limiter**; hashes with TTLs store **sessions**; lists and streams act as simple **queues**. Atomic commands make these safe under concurrency.', {
        ents: {
          src: null, r: null, old: null, nw: null,
          rl: card(-170, -80, 'rate limit: 20 req/min', ['INCR rl:user42:202612091041', 'EXPIRE ... 60', '-> 21 > 20, return 429'], { tone: 'amber' }),
          ss: card(180, -80, 'session', ['HSET sess:ab12 user 42 plan pro', 'EXPIRE sess:ab12 1800'], { tone: 'blue' }),
          qq: card(0, 90, 'queue', ['LPUSH jobs {...}', 'BRPOP jobs 5'], { tone: 'green' }),
        },
      }, { hud: [['Data structures', 'string, hash, list, set, zset, stream']] }),
    ],
    examples: [
      'Caching embeddings keyed by a hash of the chunk text and model name, so re-ingesting unchanged documents costs nothing.',
      'Caching answers to frequent FAQ questions for an hour, keyed with the prompt version.',
      'A per-user rate limit of 20 requests per minute implemented with INCR and EXPIRE.',
    ],
    code: { lang: 'python', title: 'cache-aside for embeddings', src: `
import hashlib, json
import redis

r = redis.Redis(host="redis", port=6379)

def embed_cached(text: str, model: str = "embed-v3") -> list[float]:
    key = f"emb:{model}:{hashlib.sha256(text.encode()).hexdigest()}"
    hit = r.get(key)
    if hit is not None:
        return json.loads(hit)                    # cache hit
    vec = embed(text, model=model)                # slow, paid call
    r.set(key, json.dumps(vec), ex=7 * 24 * 3600) # store for a week
    return vec`, caption: 'Key on everything that changes the result: here the model name and the exact text.' },
    details: [
      'A **semantic cache** reuses answers for questions that are similar but not identical, using embeddings. It raises hit rate but risks returning an answer to a subtly different question; set a strict similarity threshold.',
      'Do not cache personalised or permission-dependent answers under a shared key, or one user may see another\'s data.',
      'Redis keeps data in memory and can persist to disk (RDB snapshots, AOF logs), but treat a cache as disposable: the app must work, just slower, if it is empty.',
      'Redis changed its licence in 2024 and again in 2025; the open source fork Valkey is a common drop-in alternative. Check current licensing for your use.',
    ],
    myths: [
      ['"Caching is free performance."', 'It adds memory cost, invalidation logic and the risk of serving stale or wrong data.'],
      ['"If it is in Redis, it is stored safely forever."', 'Keys expire, can be evicted under memory pressure, and may be lost on restart depending on persistence settings.'],
    ],
    recap: ['Cache-aside: check, on miss compute and store with a TTL.', 'Build keys from every input that changes the result; plan invalidation.', 'Redis also powers rate limits, sessions and simple queues.'],
    quiz: [
      Q('You change the prompt template but cached answers keep the old style. Best fix?', ['Turn off Redis', 'Include the prompt version in the cache key', 'Increase the TTL', 'Restart the model'], 1, 'With the version in the key, the new prompt produces new keys, and old entries simply expire.'),
      Q('What happens on a cache miss in the cache-aside pattern?', ['The request fails', 'The app computes the result and stores it in the cache', 'Redis calls the model', 'The key is deleted'], 1, 'The application owns the logic: it does the work, then writes the result for next time.'),
      Q('Why must the application handle an empty cache?', ['Redis never stores data', 'Keys expire or are evicted, and Redis may restart', 'Caches are read-only', 'It is a Python requirement'], 1, 'A cache is an optimisation. Data may disappear at any time, so the slow path must always work.'),
    ],
    refs: ['redis-docs', 'redis-expire', 'redis-caching'],
  },
];
