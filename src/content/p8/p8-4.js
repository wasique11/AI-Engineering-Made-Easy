// Phase 8, section 4: Vector Databases
import { Q, S, bars, card, db, doc, ln, pk, pulse, srv, toks, tbl, plot, xy, note, pts, label, usr, curve } from '../../engine/kit.js';

export default [
  {
    id: 'p8-4-vector-database-fundamentals', minutes: 9, level: 'Beginner',
    summary: 'A vector database stores embeddings with ids and metadata and answers "which stored vectors are nearest to this one?" quickly, while supporting inserts, updates, deletes and filters.',
    keywords: ['vector database', 'collection', 'point', 'payload', 'upsert', 'nearest neighbour'],
    goals: ['Describe what a vector database stores', 'Name the core operations', 'Build a minimal in-memory version', 'Know when you need a dedicated one'],
    what: 'A **vector database** organises data into **collections** (like tables). Each record, often called a **point**, has an **id**, a **vector** and a **payload** (metadata such as text, source, permissions). Core operations are **upsert** (insert or replace by id), **delete**, and **query**: return the k nearest vectors to a query vector, optionally with **filters** on the payload. Under the hood it builds an **index** for fast approximate search, persists data, and handles concurrency and scaling. PostgreSQL with pgvector, search engines with vector fields, and dedicated vector databases all offer this.',
    why: 'Brute-force search over a NumPy array works for thousands of vectors. Millions of vectors with constant updates, filters and many users need an index, persistence and a server.',
    analogy: 'A warehouse organised by smell instead of shelf number: you hold up a sample and staff bring the most similar items, along with their labels.',
    steps: [
      S('Points in a collection', 'STORE', 'Each point is id + vector + payload. Here three points with 3-dimension vectors (real ones have hundreds).', {
        ents: {
          t: tbl(0, 0, ['id', 'vector', 'payload'], [['a', '[1.0, 0.1, 0.0]', 'refund policy'], ['b', '[0.9, 0.3, 0.0]', 'returns and exchanges'], ['c', '[0.0, 0.2, 1.0]', 'office hours']], { title: 'collection: docs (dim 3)' }),
        },
      }, { hud: [['Points', '3']] }),
      S('Query', 'QUERY', 'A query vector close to "refunds" returns a (0.995) and b (0.992), each with its payload.', {
        ents: {
          t: null,
          u: usr(...xy(-300, 0), { label: 'app' }),
          v: db(...xy(0, 0), { label: 'vector DB', color: 'purple' }),
          r: card(280, 0, 'top 2', ['a  0.995  refund policy', 'b  0.992  returns and exchanges'], { tone: 'green' }),
        },
        links: { uv: ln('u', 'v', { label: 'query(vector, k=2)' }), vr: ln('v', 'r') },
      }, { hud: [['k', '2']], events: [pk('uv', '[1, 0.2, 0]', { c: 'request' }), pk('vr', '2 hits', { c: 'message' })] }),
      S('Update and delete', 'MUTATE', 'Upserting a with a new vector replaces it; deleting b removes it. The same query now finds nothing close.', {
        ents: {
          r: card(280, 0, 'top 2 after changes', ['c  0.038  office hours', 'a  0.020  refund policy (moved)'], { tone: 'red' }),
        },
        links: { uv: ln('u', 'v', { label: 'upsert a, delete b' }) },
      }, { hud: [['Size', '2']], events: [pk('uv', 'delete b', { c: 'request' }), pulse('v')] }),
      S('What a real one adds', 'FEATURES', 'Beyond store and query, production systems add indexes, persistence, filtering, replication and access control.', {
        ents: {
          u: null, v: null, r: null,
          k: toks(0, 0, [{ t: 'ANN index', c: 'p' }, { t: 'persistence', c: 'b' }, { t: 'payload filters', c: 'g' }, { t: 'replication', c: 'o' }, { t: 'auth', c: 'r' }], { title: 'production features' }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'A support app storing 2 million ticket chunks with team and product fields as payload.',
      'A prototype keeping 5,000 vectors in memory with NumPy before moving to a database.',
      'Adding a vector column to an existing PostgreSQL table instead of running a new service.',
    ],
    code: { lang: 'python', title: 'a minimal vector collection', src: `
# The core of a vector database in 30 lines: collections of (id, vector, payload) with upsert, delete and query.
import numpy as np

class Collection:
    def __init__(self, dim):
        self.dim, self.ids, self.vecs, self.payloads = dim, [], np.empty((0, dim), np.float32), []

    def upsert(self, id, vector, payload):
        v = np.asarray(vector, np.float32); v /= np.linalg.norm(v)
        if id in self.ids:
            i = self.ids.index(id); self.vecs[i] = v; self.payloads[i] = payload
        else:
            self.ids.append(id); self.vecs = np.vstack([self.vecs, v]); self.payloads.append(payload)

    def delete(self, id):
        i = self.ids.index(id); self.ids.pop(i); self.payloads.pop(i); self.vecs = np.delete(self.vecs, i, 0)

    def query(self, vector, k=2):
        q = np.asarray(vector, np.float32); q /= np.linalg.norm(q)
        s = self.vecs @ q
        return [(self.ids[i], round(float(s[i]), 3), self.payloads[i]) for i in np.argsort(-s)[:k]]

col = Collection(dim=3)
col.upsert("a", [1, 0.1, 0], {"text": "refund policy"})
col.upsert("b", [0.9, 0.3, 0], {"text": "returns and exchanges"})
col.upsert("c", [0, 0.2, 1], {"text": "office hours"})
print(col.query([1, 0.2, 0]))
col.upsert("a", [0, 0.1, 1], {"text": "refund policy (moved topic)"}); col.delete("b")
print(col.query([1, 0.2, 0]), "| size:", len(col.ids))`, caption: 'Output: the first query returns a (0.995) and b (0.992); after moving a and deleting b, the best scores drop to 0.038 and 0.02 and the collection holds 2 points. Real databases add an index so queries do not scan every vector.' },
    details: [
      'Terminology differs: collection, index, table or namespace; point, record or item. The concepts are the same.',
      'Choose the distance metric (cosine, dot product, Euclidean) when creating the collection, matching the embedding model.',
      'Managed services, self-hosted servers, embedded libraries and database extensions all exist; compare them on scale, filters, operations and cost.',
    ],
    myths: [
      ['"You always need a dedicated vector database."', 'For small or moderate collections, an extension to your existing database or an in-memory array is often enough.'],
      ['"A vector database understands your documents."', 'It only stores and compares vectors; meaning comes from the embedding model.'],
    ],
    recap: ['Collections of points: id, vector, payload.', 'Upsert, delete, query with k and filters.', 'Indexes, persistence and scaling separate it from a plain array.'],
    quiz: [
      Q('What does "upsert" do?', ['Deletes a point', 'Inserts a point, or replaces it if the id already exists', 'Sorts the collection', 'Changes the dimension'], 1, 'Upsert combines update and insert: an existing id gets replaced, a new id gets added.'),
      Q('What is the payload of a point?', ['The vector itself', 'Metadata stored with the vector, such as text and source', 'The index type', 'The query'], 1, 'The payload holds metadata used for filtering, citations and showing the original text.'),
    ],
    refs: ['qdrant-docs', 'pgvector', 'chroma-docs'],
    status: 'evolving',
  },
  {
    id: 'p8-4-vector-indexing', minutes: 11, level: 'Intermediate',
    summary: 'Vector indexes such as IVF and HNSW avoid comparing the query with every vector. They trade a little recall for large speed gains, controlled by settings like nprobe or ef.',
    keywords: ['ann', 'approximate nearest neighbour', 'ivf', 'hnsw', 'nprobe', 'recall vs speed'],
    goals: ['Explain approximate nearest neighbour (ANN) search', 'Describe how IVF and HNSW work', 'Measure the recall versus work trade-off', 'Tune search-time parameters'],
    what: 'Exact search compares the query with every vector. **Approximate nearest neighbour (ANN)** indexes skip most of them. **IVF** (inverted file) clusters vectors with k-means; at query time it searches only the **nprobe** clusters whose centres are closest. **HNSW** (hierarchical navigable small world) links each vector to its neighbours in a layered graph and walks the graph greedily towards the query; **ef** controls how many candidates the walk keeps. **Quantisation** (such as product quantisation) compresses vectors to fit more in memory. Each index has a **recall versus speed** dial.',
    why: 'At tens of millions of vectors, exact search is too slow for interactive use. ANN indexes make sub-second search possible, but their settings decide how many true neighbours you miss.',
    analogy: 'Finding a book: instead of checking every shelf (exact), go to the two most likely sections (IVF), or ask a chain of librarians each pointing you closer (HNSW).',
    steps: [
      S('Cluster the vectors', 'BUILD IVF', 'k-means splits 20,000 vectors into 64 groups. Each group keeps a list of its members.', {
        ents: {
          p: plot(0, 0, { w: 380, h: 280, xr: [-1, 1], yr: [-1, 1], title: 'vectors grouped by cluster (2-D sketch)', items: [
            pts([[-0.6, 0.5], [-0.55, 0.6], [-0.7, 0.55], [-0.5, 0.45]], { c: 'b', r: 4 }),
            pts([[0.5, 0.5], [0.6, 0.6], [0.45, 0.62], [0.55, 0.4]], { c: 'g', r: 4 }),
            pts([[0.0, -0.6], [0.1, -0.5], [-0.1, -0.55], [0.05, -0.7]], { c: 'o', r: 4 }),
            pts([[-0.6, 0.54], [0.53, 0.5], [0.01, -0.59]], { c: 'k', r: 7 }),
            label([0.0, 0.9], 'black dots = cluster centres', { c: 'k' }),
          ] }),
        },
      }, { hud: [['Lists', '64']] }),
      S('Probe the nearest clusters', 'SEARCH IVF', 'With nprobe = 1 the query is compared with about 367 vectors instead of 20,000 and finds 84 percent of the true top 10.', {
        ents: {
          p: plot(0, 0, { w: 380, h: 280, xr: [-1, 1], yr: [-1, 1], title: 'search only the closest cluster', items: [
            pts([[-0.6, 0.5], [-0.55, 0.6], [-0.7, 0.55], [-0.5, 0.45]], { c: 's', r: 4 }),
            pts([[0.5, 0.5], [0.6, 0.6], [0.45, 0.62], [0.55, 0.4]], { c: 'g', r: 5 }),
            pts([[0.0, -0.6], [0.1, -0.5], [-0.1, -0.55], [0.05, -0.7]], { c: 's', r: 4 }),
            pts([[0.4, 0.3]], { c: 'r', r: 7 }), label([0.4, 0.15], 'query', { c: 'r' }),
          ] }),
        },
      }, { hud: [['nprobe', '1']] }),
      S('Recall vs work', 'TRADE-OFF', 'More probes, more work, higher recall. nprobe 4 already reaches 1.00 here while comparing only 1,310 vectors.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['nprobe', 'recall@10', 'vectors compared'], [['1', '0.84', '367'], ['4', '1.00', '1,310'], ['16', '1.00', '4,986'], ['exact', '1.00', '20,000']], { title: 'IVF on 20,000 clustered vectors', hl: { r: 1 } }),
        },
      }, { hud: [['Sweet spot', 'nprobe 4']] }),
      S('HNSW: walk a graph', 'HNSW', 'Each vector links to close neighbours. Search starts at an entry point and hops to whichever neighbour is closer to the query, refining on lower layers.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 380, h: 280, xr: [0, 10], yr: [0, 8], title: 'greedy walk towards the query', items: [
            pts([[1, 1], [3, 2], [4, 5], [6, 3], [7, 6], [8, 4], [2, 6], [5, 7]], { c: 'b', r: 4 }),
            curve([[1, 1], [3, 2], [6, 3], [8, 4]], { c: 'p' }),
            pts([[8.5, 4.6]], { c: 'r', r: 7 }), label([8.5, 5.4], 'query', { c: 'r' }), label([1, 0.3], 'entry', { c: 'p' }),
          ] }),
        },
      }, { hud: [['Dial', 'ef (search width)']] }),
    ],
    examples: [
      'Raising nprobe after a recall test shows 8 percent of correct chunks missing from the top 10.',
      'Using HNSW for a 10-million-vector collection that must answer in under 50 ms.',
      'Combining IVF with product quantisation so 1 billion vectors fit on a few machines.',
    ],
    code: { lang: 'python', title: 'IVF by hand: recall vs vectors compared', src: `
# Approximate search with an IVF index: cluster the vectors, then search only the nearest clusters.
import numpy as np
from sklearn.cluster import KMeans
rng = np.random.default_rng(0)
centers = rng.normal(size=(40, 32))
X = (centers[rng.integers(0, 40, 20_000)] + 0.35 * rng.normal(size=(20_000, 32))).astype(np.float32)
X /= np.linalg.norm(X, axis=1, keepdims=True)
Q = X[rng.integers(0, len(X), 200)] + 0.05 * rng.normal(size=(200, 32)).astype(np.float32)

km = KMeans(n_clusters=64, n_init=1, random_state=0).fit(X)          # build: 64 inverted lists
lists = [np.where(km.labels_ == c)[0] for c in range(64)]

def exact(q, k=10): return set(np.argsort(-(X @ q))[:k])
def ivf(q, nprobe, k=10):
    probe = np.argsort(-(km.cluster_centers_ @ q))[:nprobe]
    cand = np.concatenate([lists[c] for c in probe])
    return set(cand[np.argsort(-(X[cand] @ q))[:k]]), len(cand)

for nprobe in (1, 4, 16):
    rec, work = zip(*[(len(ivf(q, nprobe)[0] & exact(q)) / 10, ivf(q, nprobe)[1]) for q in Q])
    print(f"nprobe {nprobe:2}: recall@10 {np.mean(rec):.2f}, vectors compared {np.mean(work):7.0f} of {len(X)}")`, caption: 'Output: nprobe 1 gives recall@10 of 0.84 after comparing about 367 of 20,000 vectors; nprobe 4 gives 1.00 with about 1,310; nprobe 16 gives 1.00 with about 4,986. The data is synthetic and clustered, so real numbers will differ.' },
    details: [
      'HNSW parameters: M (links per node) and ef_construction at build time, ef at search time. Higher values mean better recall, more memory and time.',
      'IVF needs training (k-means) on representative data; HNSW can insert incrementally.',
      'Always measure recall of the ANN index against exact search on a sample of real queries.',
    ],
    myths: [
      ['"Approximate means unreliable."', 'Well-tuned ANN indexes often reach 95 to 99 percent recall at a fraction of the cost; you choose the trade-off.'],
      ['"Indexes have no downsides."', 'They cost memory, build time and tuning, and can degrade with heavy deletes until rebuilt.'],
    ],
    recap: ['ANN skips most vectors to search fast.', 'IVF: probe nearest clusters. HNSW: walk a neighbour graph.', 'Tune nprobe or ef by measuring recall.'],
    quiz: [
      Q('In IVF, what does increasing nprobe do?', ['Searches more clusters: higher recall, more work', 'Shrinks vectors', 'Deletes clusters', 'Changes the embedding model'], 0, 'Probing more clusters compares the query with more candidates, finding more true neighbours at higher cost.'),
      Q('How does HNSW find neighbours?', ['Sorting all vectors', 'Greedily walking a graph of neighbour links towards the query', 'Hashing words', 'Random sampling only'], 1, 'HNSW navigates a layered graph, moving to neighbours closer to the query until it cannot improve.'),
    ],
    refs: ['hnsw-paper', 'faiss-paper', 'pq-paper'],
  },
  {
    id: 'p8-4-similarity-search', minutes: 8, level: 'Beginner',
    summary: 'Similarity search returns the k stored vectors most similar to a query, with scores. Choosing k, a minimum score and exact or approximate search shapes what reaches the prompt.',
    keywords: ['similarity search', 'top-k', 'k nearest neighbours', 'score threshold', 'exact search', 'brute force'],
    goals: ['Run exact top-k search with NumPy', 'Use argpartition for speed', 'Apply a minimum-score cut-off', 'Choose k for RAG'],
    what: '**Similarity search** (k-nearest-neighbour search) scores the query against stored vectors and returns the **top k** with their scores. **Exact (brute-force)** search computes every score: one matrix-vector product, fast enough for up to roughly hundreds of thousands of vectors on one machine. **argpartition** finds the k best without sorting everything. A **minimum score** drops weak matches so the model is not handed irrelevant text. In RAG, k is a balance: too small misses evidence, too large adds noise and cost.',
    why: 'Returning k results no matter how poor they are is a common cause of off-topic context. A score floor and a sensible k keep prompts focused.',
    analogy: 'Asking a shop assistant for the five most similar shirts, but also saying "only show me ones that are actually close".',
    steps: [
      S('Score everything', 'SCORE', 'With unit vectors, one matrix-vector product gives 100,000 cosine scores in a few milliseconds.', {
        ents: {
          a: card(-230, 0, 'stored', ['100,000 x 384', 'unit vectors'], { tone: 'blue' }),
          b: card(0, 0, 'query', ['384 numbers'], { tone: 'amber' }),
          c: card(230, 0, 'scores', ['100,000 numbers', 'X @ q'], { tone: 'green' }),
        },
      }, { hud: [['Cost', 'n x d multiplies']] }),
      S('Take the top k', 'TOP-K', 'argpartition picks the 5 best without a full sort; then only those 5 are sorted. The true match (id 42) scores 0.862; the rest are near 0.2.', {
        ents: {
          a: null, b: null, c: null,
          bb: bars(0, 0, [{ l: 'id 42', v: 0.862, vl: '0.862', c: 'g' }, { l: 'id 43798', v: 0.221, vl: '0.221', c: 's' }, { l: 'id 59827', v: 0.21, vl: '0.210', c: 's' }, { l: 'id 75384', v: 0.205, vl: '0.205', c: 's' }, { l: 'id 89354', v: 0.196, vl: '0.196', c: 's' }], { title: 'top 5 scores', max: 1 }),
        },
      }, { hud: [['k', '5']] }),
      S('Apply a score floor', 'THRESHOLD', 'With a minimum score of 0.3, only id 42 survives. The four weak matches never reach the prompt.', {
        ents: {
          bb: bars(0, 0, [{ l: 'id 42', v: 0.862, vl: 'kept', c: 'g' }, { l: 'id 43798', v: 0.221, vl: 'dropped', c: 'r' }, { l: 'id 59827', v: 0.21, vl: 'dropped', c: 'r' }, { l: 'id 75384', v: 0.205, vl: 'dropped', c: 'r' }, { l: 'id 89354', v: 0.196, vl: 'dropped', c: 'r' }], { title: 'min_score = 0.3', max: 1 }),
        },
      }, { hud: [['Kept', '1 of 5']] }),
      S('Choosing k', 'K FOR RAG', 'Retrieve generously, then narrow: fetch 20 to 50 candidates, rerank, and pass the best few to the model.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['stage', 'typical k'], [['vector search candidates', '20 to 50'], ['after reranking', '3 to 8'], ['into the prompt', 'what fits the budget']], { title: 'common pattern (tune on your data)' }),
        },
      }, { hud: [['Pattern', 'wide, then narrow']] }),
    ],
    examples: [
      'Returning "I could not find this in the documents" when no chunk passes the score floor.',
      'Retrieving 40 candidates for a reranker, then sending the best 5 to the model.',
      'Using exact NumPy search for a 50,000-chunk internal handbook with no index at all.',
    ],
    code: { lang: 'python', title: 'exact top-k with argpartition and a score floor', src: `
# Exact top-k search over 100,000 vectors with NumPy, plus a minimum-score cut-off.
import time, numpy as np
rng = np.random.default_rng(0)
X = rng.normal(size=(100_000, 384)).astype(np.float32); X /= np.linalg.norm(X, axis=1, keepdims=True)
q = X[42] + 0.03 * rng.normal(size=384).astype(np.float32); q /= np.linalg.norm(q)

t = time.perf_counter()
scores = X @ q                                   # one dot product per stored vector
top = np.argpartition(-scores, 5)[:5]            # the 5 best, unordered (faster than a full sort)
top = top[np.argsort(-scores[top])]
ms = (time.perf_counter() - t) * 1000
print("top-5 ids:", top.tolist())
print("scores:   ", [round(float(s), 3) for s in scores[top]])
print(f"brute force over {len(X):,} vectors took about {ms:.0f} ms on this machine")
min_score = 0.3
print("kept with min_score 0.3:", [int(i) for i in top if scores[i] >= min_score])`, caption: 'Output: id 42 ranks first with 0.862, the next four score about 0.2, and only id 42 passes min_score 0.3. Brute force over 100,000 x 384 vectors took a few milliseconds on the test machine; timing varies by hardware.' },
    details: [
      'Score floors are model-specific; calibrate them on labelled queries like any similarity threshold.',
      'Exact search is the reference for measuring ANN recall.',
      'GPUs make brute-force search fast even for millions of vectors, which is sometimes simpler than an ANN index.',
    ],
    myths: [
      ['"Always send the top 10 to the model."', 'If several are weak matches, they add noise. Use a floor or a reranker.'],
      ['"Exact search never scales."', 'For many apps with under a few hundred thousand vectors, exact search is fast and simple.'],
    ],
    recap: ['Score the query against stored vectors, keep the top k.', 'argpartition finds top k without a full sort.', 'Use a score floor and a wide-then-narrow k.'],
    quiz: [
      Q('Why use a minimum score in similarity search?', ['To speed up embeddings', 'To stop weak, irrelevant matches from reaching the prompt', 'To change dimensions', 'To compress vectors'], 1, 'A floor removes results that are only the best of a bad set, keeping the context focused.'),
      Q('What is exact search often used for even when you deploy ANN?', ['Training the embedding model', 'Measuring the ANN index\'s recall', 'Storing payloads', 'Tokenisation'], 1, 'Exact results are the ground truth that ANN results are compared against.'),
    ],
    refs: ['sklearn-nn', 'faiss-paper', 'numpy-linalg'],
  },
  {
    id: 'p8-4-metadata-filtering', minutes: 9, level: 'Intermediate',
    summary: 'Metadata filters restrict search to points whose payload matches conditions such as language, team or date. Filtering before or during the search keeps k results; filtering after can leave you with almost none.',
    keywords: ['metadata filtering', 'pre-filtering', 'post-filtering', 'payload index', 'permissions', 'selectivity'],
    goals: ['Write filters on payload fields', 'Explain pre-filtering versus post-filtering', 'See why post-filtering loses results for rare values', 'Use filters for permissions and freshness'],
    what: 'A **filter** is a condition on payload fields, such as language = "de", team in ["all", "hr"] or updated >= 2026-01-01. **Post-filtering** runs the vector search first and then drops non-matching results: simple, but when the filter is **selective** (few points match) most of the top k get dropped. **Pre-filtering** (or filtering during the index walk) restricts the candidates first and returns k matching results. Good vector databases build **payload indexes** on filtered fields and apply filters inside the search.',
    why: 'Permissions, language, product and date filters are essential in real assistants. Done naively, a German user might get one result instead of ten, or a restricted document might slip through.',
    analogy: 'Finding the ten nearest Italian restaurants: you can list the ten nearest restaurants and cross out the non-Italian ones (often leaving one), or search only among Italian restaurants from the start.',
    steps: [
      S('A rare value', 'DATA', 'Of 10,000 documents, only 695 are German. A German user asks a question.', {
        ents: {
          b: bars(0, 0, [{ l: 'en', v: 9000, vl: '~90%', c: 'b' }, { l: 'de', v: 695, vl: '695', c: 'o' }, { l: 'fr', v: 300, vl: '~3%', c: 'p' }], { title: 'documents by language', max: 9500 }),
        },
      }, { hud: [['Filter', 'lang = de']] }),
      S('Post-filter', 'SEARCH THEN FILTER', 'Take the top 10 by similarity, then keep the German ones. Only 1 survives.', {
        ents: {
          b: null,
          s: srv(...xy(-250, 0), { label: 'vector search', color: 'blue' }),
          f: srv(...xy(0, 0), { label: 'filter de', color: 'orange' }),
          r: card(250, 0, 'results', ['1 of 10 requested'], { tone: 'red' }),
        },
        links: { sf: ln('s', 'f', { label: 'top 10' }), fr: ln('f', 'r') },
      }, { hud: [['Results', '1']], events: [pk('sf', '10 hits', { c: 'message' }), pk('fr', '1 left', { c: 'message' })] }),
      S('Pre-filter', 'FILTER THEN SEARCH', 'Restrict to the 695 German documents first, then take the top 10. All 10 slots are filled.', {
        ents: {
          s: srv(...xy(0, 0), { label: 'vector search', color: 'blue' }),
          f: srv(...xy(-250, 0), { label: 'filter de', color: 'orange' }),
          r: card(250, 0, 'results', ['10 of 10 requested', 'best 0.456, 0.385, 0.384'], { tone: 'green' }),
        },
        links: { sf: null, fs: ln('f', 's', { label: '695 candidates' }), fr: null, sr: ln('s', 'r') },
      }, { hud: [['Results', '10']], events: [pk('fs', 'de only', { c: 'message' }), pk('sr', '10 hits', { c: 'message' })] }),
      S('Typical filters', 'USES', 'Filters enforce permissions and scope. Index the fields you filter on.', {
        ents: {
          s: null, f: null, r: null,
          t: tbl(0, 0, ['filter', 'purpose'], [['team in user.groups', 'permissions'], ['lang = user.lang', 'language'], ['product = "X200"', 'scope'], ['updated >= cutoff', 'freshness'], ['status != "draft"', 'publishing']], { title: 'common payload filters' }),
        },
      }, { hud: [['Index', 'filtered fields']] }),
    ],
    examples: [
      'Restricting every query to documents whose ACL contains one of the user\'s groups.',
      'Scoping a support bot to the product the customer owns.',
      'Excluding documents older than the current policy year.',
    ],
    code: { lang: 'python', title: 'post-filter vs pre-filter on a rare value', src: `
# Metadata filtering: filter-then-search returns k matches; search-then-filter can return too few.
import numpy as np
rng = np.random.default_rng(1)
N = 10_000
X = rng.normal(size=(N, 64)).astype(np.float32); X /= np.linalg.norm(X, axis=1, keepdims=True)
lang = rng.choice(["en", "de", "fr"], N, p=[0.90, 0.07, 0.03])          # German is rare
q = rng.normal(size=64).astype(np.float32); q /= np.linalg.norm(q)
k = 10

scores = X @ q
post = [i for i in np.argsort(-scores)[:k] if lang[i] == "de"]            # search top 10, then filter
allowed = np.where(lang == "de")[0]
pre = allowed[np.argsort(-scores[allowed])[:k]]                           # filter, then search
print(f"German docs: {len(allowed)} of {N}")
print(f"post-filter: {len(post)} results  | pre-filter: {len(pre)} results")
print("pre-filter best scores:", [round(float(s), 3) for s in scores[pre][:3]])`, caption: 'Output: 695 German documents out of 10,000; post-filtering the top 10 leaves 1 result, pre-filtering returns 10 with best scores 0.456, 0.385 and 0.384. Random vectors, so only the counts matter here.' },
    details: [
      'Very selective filters can make some ANN indexes slow or inaccurate; databases handle this with payload indexes or by switching to exact search on the small subset.',
      'Permission filters belong in the database query, built from the authenticated user, never from text the user typed.',
      'Over-fetching (ask for 100, filter, keep 10) is a quick fix for post-filtering but still fails for very rare values.',
    ],
    myths: [
      ['"Filter the results afterwards, it is the same."', 'For selective filters, post-filtering returns far fewer than k results.'],
      ['"The model can ignore documents the user may not see."', 'Restricted text must never reach the prompt; filter in retrieval.'],
    ],
    recap: ['Filters restrict search by payload fields.', 'Pre-filtering keeps k results; post-filtering can lose most.', 'Use filters for permissions, language, scope and freshness.'],
    quiz: [
      Q('Why can post-filtering return too few results?', ['Filters are slow', 'Most of the top k may not match a selective filter and get dropped', 'It deletes vectors', 'It changes k to 1'], 1, 'If only a few percent of points match, the unfiltered top k contains few of them.'),
      Q('Where should permission filters be applied?', ['In the prompt as an instruction', 'Inside the retrieval query, based on the authenticated user', 'After the model answers', 'Nowhere'], 1, 'Filtering at retrieval time keeps restricted text out of the prompt entirely.'),
    ],
    refs: ['qdrant-docs', 'pgvector', 'owasp-access-control'],
  },
  {
    id: 'p8-4-collection-management', minutes: 8, level: 'Intermediate',
    summary: 'Collections have a fixed schema (dimension, metric). Managing them means versioning collections per embedding model, backfilling new ones, switching traffic with an alias and cleaning up old versions.',
    keywords: ['collection', 'schema', 'dimension', 'metric', 'alias', 'reindexing'],
    goals: ['Define a collection schema', 'Reject vectors with the wrong dimension', 'Re-index into a new collection without downtime', 'Plan backups and clean-up'],
    what: 'A **collection** is created with a **dimension** and a **distance metric** that match one embedding model; vectors of another size are rejected. Changing the embedding model, chunking or metric means building a **new collection** (for example docs_v2), **backfilling** it while the old one keeps serving, testing it, then switching an **alias** ("docs" points to docs_v2) in one step. Keep the old version until the new one is proven, then delete it. Add **backups or snapshots**, and monitor size and growth.',
    why: 'Re-embedding in place mixes vectors from two models in one collection, which silently breaks similarity. Aliases make upgrades and rollbacks instant.',
    analogy: 'Building a new bridge next to the old one, then redirecting traffic overnight. If the new bridge has a problem, traffic goes back.',
    steps: [
      S('Schema per collection', 'SCHEMA', 'docs_v1 accepts 3-dimension cosine vectors only. The alias "docs" points to it.', {
        ents: {
          a: card(-200, 0, 'alias: docs', ['-> docs_v1'], { tone: 'amber' }),
          v1: db(...xy(150, 0), { label: 'docs_v1 (dim 3)', color: 'blue' }),
        },
        links: { av: ln('a', 'v1') },
      }, { hud: [['Serving', 'docs_v1']] }),
      S('New model, new collection', 'BACKFILL', 'A new embedding model outputs 4 dimensions. docs_v2 is created and backfilled; a 3-dimension vector is rejected.', {
        ents: {
          v2: db(...xy(150, 170), { label: 'docs_v2 (dim 4)', color: 'green' }),
          w: srv(...xy(-200, 170), { label: 'backfill job', color: 'orange' }),
        },
        links: { wv: ln('w', 'v2', { label: 're-embed all' }) },
      }, { hud: [['Rejected', 'dim 3 into dim 4']], events: [pk('wv', 'dim 4', { c: 'request' }), note('v2', 'dim 3 rejected')] }),
      S('Switch the alias', 'SWITCH', 'After tests pass, the alias moves to docs_v2 in one step. Queries never see a half-built index.', {
        ents: { w: null, a: card(-200, 0, 'alias: docs', ['-> docs_v2'], { tone: 'amber' }) },
        links: { wv: null, av: null, av2: ln('a', 'v2', { label: 'switched' }) },
      }, { hud: [['Serving', 'docs_v2']], events: [pk('av2', 'query', { c: 'request' })] }),
      S('Keep, then clean up', 'LIFECYCLE', 'Keep docs_v1 for quick rollback, then delete it once the new version is proven. Snapshot before big changes.', {
        ents: {
          a: null, v1: null, v2: null,
          t: tbl(0, 0, ['step', 'why'], [['snapshot', 'restore after mistakes'], ['keep old version', 'instant rollback'], ['compare recall', 'prove the new one'], ['delete old version', 'reclaim memory']], { title: 'collection lifecycle' }),
        },
      }, { hud: [['Rollback', 'move alias back']] }),
    ],
    examples: [
      'Upgrading the embedding model by building docs_v2 overnight and switching the alias in the morning.',
      'Rolling back within seconds after users report worse answers, by pointing the alias at v1 again.',
      'Splitting collections by tenant so one customer\'s data can be deleted cleanly.',
    ],
    code: { lang: 'python', title: 'schemas, versions and an alias', src: `
# Collection management: a schema per collection, versioned collections and an alias for zero-downtime swaps.
class Store:
    def __init__(self): self.collections, self.aliases = {}, {}
    def create(self, name, dim, metric): self.collections[name] = {"dim": dim, "metric": metric, "points": {}}
    def upsert(self, name, id, vec):
        c = self.collections[name]
        if len(vec) != c["dim"]: raise ValueError(f"{name} expects dim {c['dim']}, got {len(vec)}")
        c["points"][id] = vec
    def set_alias(self, alias, name): self.aliases[alias] = name
    def resolve(self, alias): return self.aliases[alias]

s = Store()
s.create("docs_v1", dim=3, metric="cosine"); s.upsert("docs_v1", "p1", [0.1, 0.2, 0.3]); s.set_alias("docs", "docs_v1")
print("serving:", s.resolve("docs"))
s.create("docs_v2", dim=4, metric="cosine")                                 # new embedding model, new dimension
try: s.upsert("docs_v2", "p1", [0.1, 0.2, 0.3])
except ValueError as e: print("rejected:", e)
s.upsert("docs_v2", "p1", [0.1, 0.2, 0.3, 0.4])                            # backfill v2 while v1 keeps serving
s.set_alias("docs", "docs_v2")                                             # atomic switch
print("serving:", s.resolve("docs"), "| collections:", list(s.collections))`, caption: 'Output: serving docs_v1; a 3-dimension vector is rejected by docs_v2 ("expects dim 4, got 3"); after backfilling, the alias switches and docs_v2 is served while docs_v1 still exists for rollback.' },
    details: [
      'Name collections with the model and chunking version so it is clear what built them.',
      'Multi-tenant apps choose between one collection with a tenant filter and one collection per tenant; the second isolates data but adds management work.',
      'Deleting many points can leave index fragmentation; some databases need periodic optimisation.',
    ],
    myths: [
      ['"Just re-embed the existing collection in place."', 'During the job, old and new vectors mix and similarity is meaningless between them.'],
      ['"Collections are set-and-forget."', 'Model upgrades, growth and deletions require ongoing management.'],
    ],
    recap: ['Each collection fixes dimension and metric.', 'New model means new collection, backfill, alias switch.', 'Keep the old version for rollback, then delete.'],
    quiz: [
      Q('Why build a new collection when changing embedding models?', ['It is faster to type', 'Vectors from different models cannot be mixed in one similarity space', 'Old collections expire automatically', 'Aliases require it'], 1, 'A collection must contain vectors from one model only, so a new model needs its own collection.'),
      Q('What does an alias allow?', ['Larger vectors', 'Switching which collection serves queries in one step, with easy rollback', 'Encrypting payloads', 'Skipping indexing'], 1, 'Clients query the alias, so pointing it at another collection changes traffic instantly.'),
    ],
    refs: ['qdrant-docs', 'chroma-docs', 'pgvector'],
  },
  {
    id: 'p8-4-vector-database-integration', minutes: 9, level: 'Intermediate',
    summary: 'Integrating vector search into an application means wrapping it in a retriever function: embed the question, query with the user\'s filters, and return text with sources, so the rest of the app never touches vectors directly.',
    keywords: ['integration', 'retriever interface', 'pgvector', 'sqlite', 'blob', 'service boundary'],
    goals: ['Design a retriever function with a clean interface', 'Store vectors next to relational metadata', 'Pass user permissions into retrieval', 'Choose where vector search should live'],
    what: 'A **retriever** is a function such as retrieve(question, user, k) that hides the details: it **embeds** the question with the same model as the index, **queries** the store with the user\'s **filters**, and returns a list of (score, source, text). The store might be a **relational database** with vectors stored as BLOBs or a vector column (PostgreSQL with pgvector), or a separate **vector database** service. The rest of the app (prompt building, citations, logging) only sees the retriever\'s output, so the backend can change without rewriting the app.',
    why: 'A clean boundary keeps permissions enforced in one place, makes retrieval testable on its own, and lets you swap storage as you grow.',
    analogy: 'A library\'s request desk: you ask for books on a topic and get them with labels, without needing to know how the stacks are organised.',
    steps: [
      S('One function boundary', 'INTERFACE', 'The app calls retrieve(question, teams, k) and gets back scored, sourced text. Everything else is hidden.', {
        ents: {
          a: srv(...xy(-280, 0), { label: 'app', color: 'blue' }),
          r: srv(...xy(0, 0), { label: 'retrieve()', color: 'purple' }),
          d: db(...xy(260, 0), { label: 'SQLite: text, team, vec', color: 'store' }),
        },
        links: { ar: ln('a', 'r', { label: 'question, teams' }), rd: ln('r', 'd', { label: 'SQL + vectors' }) },
      }, { hud: [['Returns', 'score, source, text']], events: [pk('ar', '"reset password"', { c: 'request' }), pk('rd', 'team IN (all)', { c: 'request' })] }),
      S('Filter in SQL, score in NumPy', 'QUERY', 'SQL selects rows the user may see; their vector BLOBs are decoded and scored against the question vector.', {
        ents: {
          t: tbl(0, -150, ['id', 'text', 'team', 'vec'], [['1', 'Reset your password ...', 'all', '256 floats'], ['2', 'VPN access needs ...', 'all', '256 floats'], ['3', 'Payroll closes on ...', 'hr', '256 floats']], { title: 'chunks table', hl: { r: 2 } }),
        },
      }, { hud: [['Hidden from employee', 'row 3']] }),
      S('Permissions change results', 'RESULTS', 'An employee asking about passwords gets the IT FAQ. An HR user asking about payroll gets the HR guide, which employees never see.', {
        ents: {
          t: null, a: null, r: null, d: null,
          c1: card(-200, 0, 'employee: reset password', ['0.18 it-faq Reset your password ...', '0.10 it-faq VPN access ...'], { tone: 'blue' }),
          c2: card(200, 0, 'HR user: payroll', ['0.20 hr-guide Payroll closes ...', '0.00 it-faq VPN access ...'], { tone: 'green' }),
        },
      }, { hud: [['Scores', 'toy model']] }),
      S('Where it should live', 'OPTIONS', 'Start with what you already run; move to a dedicated service when scale or features demand it.', {
        ents: {
          c1: null, c2: null,
          tt: tbl(0, 0, ['setup', 'fits when'], [['vectors in your SQL database', 'thousands to millions, simple ops'], ['embedded library (in-process)', 'single app, local or edge'], ['dedicated vector service', 'large scale, heavy filtering, many apps']], { title: 'integration options' }),
        },
      }, { hud: [['Keep', 'the same interface']] }),
    ],
    examples: [
      'A Django app storing chunk vectors in PostgreSQL with pgvector, queried through one retriever module.',
      'Swapping the in-memory store used in tests for a vector service in production behind the same function.',
      'A retriever that logs the question, filters, ids and scores for every call to help debugging.',
    ],
    code: { lang: 'python', title: 'vectors as BLOBs in SQLite behind a retriever function', src: `
# Integrating vector search into an app: vectors as BLOBs in SQLite, metadata in columns, search in NumPy.
import sqlite3, numpy as np
from sklearn.feature_extraction.text import HashingVectorizer
enc = HashingVectorizer(n_features=256, alternate_sign=False, ngram_range=(1, 2))   # offline stand-in for an embedding model
def embed(t):
    v = enc.transform([t]).toarray()[0].astype(np.float32); return v / np.linalg.norm(v)

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE chunks (id INTEGER PRIMARY KEY, text TEXT, source TEXT, team TEXT, vec BLOB)")
rows = [("Reset your password from the login page.", "it-faq", "all"),
        ("VPN access needs a manager approval.", "it-faq", "all"),
        ("Payroll closes on the 25th of each month.", "hr-guide", "hr")]
db.executemany("INSERT INTO chunks (text, source, team, vec) VALUES (?, ?, ?, ?)",
               [(t, s, g, embed(t).tobytes()) for t, s, g in rows])

def retrieve(question, teams, k=2):
    marks = ",".join("?" * len(teams))
    got = db.execute(f"SELECT id, text, source, vec FROM chunks WHERE team IN ({marks})", teams).fetchall()
    q = embed(question)
    scored = sorted(((float(np.frombuffer(v, np.float32) @ q), i, t, s) for i, t, s, v in got), reverse=True)
    return [(round(sc, 2), s, t) for sc, i, t, s in scored[:k]]

print(retrieve("how do I reset my password", ["all"]))
print(retrieve("when does payroll close", ["all", "hr"]))`, caption: 'Output: the employee\'s password question returns the IT FAQ chunk first (0.18); the HR user\'s payroll question returns the HR guide (0.2), which an employee filter would exclude. A HashingVectorizer stands in for an embedding model; scores are low because it only matches words.' },
    details: [
      'Make the retriever return plain data (dicts or dataclasses), not database rows, so callers do not depend on storage.',
      'Unit-test the retriever with a tiny fixed corpus and expected ids, independent of the LLM.',
      'Use connection pooling and timeouts; retrieval is on the critical path of every answer.',
    ],
    myths: [
      ['"Vector search requires a new database."', 'Many relational databases support vectors through extensions; start with what you have if it fits.'],
      ['"The prompt code should query the database directly."', 'A retriever boundary centralises permissions, logging and testing.'],
    ],
    recap: ['Wrap retrieval in one function: embed, filter, search, return sources.', 'Store vectors next to metadata in SQL or in a vector service.', 'Pass the user\'s permissions into every query.'],
    quiz: [
      Q('What should a retriever function return to the rest of the app?', ['Raw vectors', 'Scored text with sources (and ids)', 'The embedding model', 'Database connection objects'], 1, 'Callers need the text and its origin for prompts and citations, not storage details.'),
      Q('Why pass the user\'s groups into retrieve()?', ['To speed up hashing', 'So the query only returns chunks that user may see', 'To pick the model', 'To set k'], 1, 'Filtering by the authenticated user\'s groups keeps restricted chunks out of their results.'),
    ],
    refs: ['pgvector', 'py-sqlite3', 'sqlite-fts5'],
  },
];
