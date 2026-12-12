// Phase 8, section 5: Information Retrieval
import { Q, S, bars, card, db, doc, ln, pk, pulse, srv, toks, tbl, plot, xy, note, pts, label, usr, bot, curve, fn, vl } from '../../engine/kit.js';

export default [
  {
    id: 'p8-5-semantic-search', minutes: 9, level: 'Beginner',
    summary: 'Semantic search ranks documents by meaning using embeddings, so a query can find relevant text even when it shares no words with it. It is strong on paraphrases and weak on exact codes and rare names.',
    keywords: ['semantic search', 'dense retrieval', 'embeddings', 'paraphrase', 'vocabulary mismatch', 'query embedding'],
    goals: ['Explain how semantic search works end to end', 'See it solve vocabulary mismatch', 'Know where it is weak', 'Decide when to pair it with keyword search'],
    what: '**Semantic search** (dense retrieval) embeds every document chunk once, embeds each query at search time, and returns the chunks whose vectors are most similar. Because embeddings capture meaning, "I can\'t sign in" can match an article titled "Reset your password". It solves the **vocabulary mismatch** problem of keyword search. Its weak spots are **exact identifiers** (error codes, part numbers), **rare names** the model never learned, and **negation**, which is why it is often combined with keyword search.',
    why: 'Users rarely phrase questions with the same words as your documentation. Semantic search finds the right page anyway, which directly raises answer quality in RAG.',
    analogy: 'A shop assistant who understands "something to keep my coffee hot" means a thermos, even though you never said thermos.',
    steps: [
      S('Embed once, query often', 'FLOW', 'Articles are embedded at indexing time. Each query is embedded with the same model and compared with all article vectors.', {
        ents: {
          u: usr(...xy(-300, 0), { label: 'user' }),
          e: srv(...xy(-60, 0), { label: 'embed query', color: 'purple' }),
          v: db(...xy(200, 0), { label: 'article vectors', color: 'store' }),
        },
        links: { ue: ln('u', 'e', { label: '"I can\'t sign in"' }), ev: ln('e', 'v', { label: 'nearest' }) },
      }, { hud: [['Matches by', 'meaning']], events: [pk('ue', 'query', { c: 'request' }), pk('ev', 'vector', { c: 'request' })] }),
      S('No shared words', 'MISMATCH', 'Keyword scores for "I can\'t sign in" are 0.0 against both articles. The semantic scores are 1.0 for "Reset your password" and 0.0 for billing.', {
        ents: {
          u: null, e: null, v: null,
          b: bars(0, 0, [{ l: 'password: keyword', v: 0.01, vl: '0.00', c: 'o' }, { l: 'password: semantic', v: 1.0, vl: '1.00', c: 'p' }, { l: 'billing: keyword', v: 0.01, vl: '0.00', c: 'o' }, { l: 'billing: semantic', v: 0.01, vl: '0.00', c: 'p' }], { title: '"I can\'t sign in" (toy model)', max: 1.1, w: 500 }),
        },
      }, { hud: [['Winner', 'Reset your password']] }),
      S('Where it struggles', 'LIMITS', 'An error code like ERR-4021 has no learned meaning; the model may rank a generic errors page above the exact match.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['query type', 'semantic search'], [['paraphrase, synonyms', 'strong'], ['exact code "ERR-4021"', 'weak'], ['rare product or person names', 'weak'], ['"not covered" vs "covered"', 'weak']], { title: 'strengths and weak spots' }),
        },
      }, { hud: [['Fix', 'add keyword search']] }),
      S('Pair it up', 'HYBRID', 'Most production systems run semantic and keyword search together and merge the rankings.', {
        ents: {
          t: null,
          a: card(-200, 0, 'semantic', ['meaning, paraphrase'], { tone: 'violet' }),
          k: card(200, 0, 'keyword', ['exact words, codes'], { tone: 'blue' }),
        },
      }, { hud: [['Next', 'BM25, hybrid']] }),
    ],
    examples: [
      'A help centre where "my parcel never came" finds the "lost delivery" article.',
      'Searching meeting notes for "budget concerns" and finding "we may overspend on cloud costs".',
      'Cross-language search where a Spanish question finds English documentation with a multilingual model.',
    ],
    code: { lang: 'python', title: 'keyword vs semantic scores', src: `
# Semantic search: match by meaning, so "can't sign in" finds the password article without sharing its key words.
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

# Training text where "sign in", "log in" and "password" appear in shared contexts (an embedding model learns this from far more text).
train = ["cannot sign in account locked password", "cannot log in password reset link",
         "sign in fails after password change", "log in page password expired",
         "invoice payment card declined billing", "billing invoice refund payment",
         "card payment failed invoice", "refund billing card charge"]
articles = {"Reset your password": "password reset link expired locked account",
            "Update billing details": "billing card payment invoice"}

tfidf = TfidfVectorizer().fit(train)
lsa = TruncatedSVD(n_components=2, random_state=0).fit(tfidf.transform(train))
emb = lambda texts: lsa.transform(tfidf.transform(texts))
A = emb(list(articles.values()))

for q in ["I can't sign in", "my card was declined"]:
    kw = cosine_similarity(tfidf.transform([q]), tfidf.transform(list(articles.values())))[0]
    sem = cosine_similarity(emb([q]), A)[0]
    best = list(articles)[int(np.argmax(sem))]
    print(f"{q!r:24} keyword {[round(float(x), 2) + 0.0 for x in kw]}  semantic {[round(float(x), 2) + 0.0 for x in sem]} -> {best}")`, caption: 'Output: "I can\'t sign in" has keyword scores 0.0 and 0.0 but semantic scores 1.0 and 0.0, so it finds the password article; "my card was declined" finds billing both ways. LSA on 8 training sentences stands in for a neural embedding model.' },
    details: [
      'Use the same embedding model, and any required query prefix, at query time as at indexing time.',
      'Short queries carry little meaning; query rewriting can add context before embedding.',
      'Dense retrieval quality varies by domain; evaluate on your own questions, for example with recall@k.',
    ],
    myths: [
      ['"Semantic search makes keyword search obsolete."', 'Exact identifiers and rare names still need keywords; hybrid usually wins.'],
      ['"Semantic search understands the question."', 'It measures similarity between vectors. It does not reason about whether the text answers the question.'],
    ],
    recap: ['Embed chunks once, embed queries at search time, return nearest.', 'Solves vocabulary mismatch.', 'Weak on codes, rare names and negation.'],
    quiz: [
      Q('Which query benefits most from semantic search over keyword search?', ['"ERR-4021"', '"my parcel never arrived" when the article says "lost delivery"', '"invoice 99812"', 'A product SKU'], 1, 'The query and article share meaning but not words, which is exactly what embeddings capture.'),
      Q('Why is semantic search often weak on error codes?', ['Codes are too long', 'Codes carry little learned meaning, so similarity does not favour exact matches', 'Codes cannot be embedded', 'Vectors exclude numbers'], 1, 'Embeddings focus on meaning; arbitrary identifiers rarely get distinctive vectors, so exact matching works better.'),
    ],
    refs: ['dpr-paper', 'sbert-docs', 'beir-paper'],
  },
  {
    id: 'p8-5-keyword-search', minutes: 9, level: 'Beginner',
    summary: 'Keyword search finds documents containing the query\'s words, using an inverted index and a scoring formula such as TF-IDF or BM25. It is fast, transparent and excellent for exact terms.',
    keywords: ['keyword search', 'lexical search', 'inverted index', 'tokenisation', 'tf-idf', 'exact match'],
    goals: ['Tokenise text and build an inverted index', 'Score documents with TF-IDF', 'See why keyword search excels at exact identifiers', 'Know its weaknesses'],
    what: '**Keyword (lexical) search** splits text into **tokens** (lowercased words, sometimes **stemmed** so "refunds" matches "refund"), stores an **inverted index** mapping each token to the documents containing it, and scores matches. **TF-IDF** multiplies **term frequency** (how often the word appears in the document) by **inverse document frequency** (how rare the word is across all documents), so rare, specific words count more. Keyword search is fast, explainable and precise for exact strings like "ERR-4021", but misses synonyms and paraphrases.',
    why: 'Error codes, product names, ticket numbers and legal terms must match exactly. Keyword search does that reliably and cheaply, and explains why a result matched.',
    analogy: 'The index at the back of a textbook: look up the exact word, get the pages. Fast and precise, but useless if the book uses a different word than you.',
    steps: [
      S('Tokenise', 'TOKENS', 'Lowercase and split into tokens. A pattern that keeps hyphens holds "err-4021" together as one token.', {
        ents: {
          k: toks(0, 0, [{ t: 'error', c: 'b' }, { t: 'err-4021', c: 'o' }, { t: 'means', c: 'b' }, { t: 'the', c: 's' }, { t: 'api', c: 'b' }, { t: 'key', c: 'b' }, { t: 'has', c: 's' }, { t: 'expired', c: 'b' }], { title: 'kb1 tokens' }),
        },
      }, { hud: [['Tokens', 'lowercased']] }),
      S('Inverted index', 'POSTINGS', 'Each token points to the documents that contain it and how often. "key" appears twice in kb1.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['token', 'postings'], [['err-4021', 'kb1: 1'], ['key', 'kb1: 2'], ['keys', 'kb2: 1'], ['api', 'kb1: 1, kb2: 1']], { title: 'inverted index (excerpt)' }),
        },
      }, { hud: [['Lookup', 'O(postings)']] }),
      S('Score with TF-IDF', 'SCORE', 'Rare terms get high IDF. "err-4021" appears in one of three documents, so kb1 scores 1.1 and is the only match.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: '"ERR-4021": kb1', v: 1.1, vl: '1.10', c: 'g' }, { l: '"api key": kb1', v: 2.6, vl: '2.60', c: 'b' }, { l: '"api key": kb2', v: 0.41, vl: '0.41', c: 'b' }], { title: 'TF-IDF scores', max: 3 }),
        },
      }, { hud: [['Exact match', 'found']] }),
      S('The weak spot', 'MISMATCH', 'kb2 says "keys" and gets credit only for "api": without stemming, "key" and "keys" are different tokens. Synonyms fail completely.', {
        ents: {
          b: null,
          a: card(-200, 0, 'query', ['"api key"'], { tone: 'amber' }),
          c: card(200, 0, 'kb2 text', ['"Rotate API keys every 90 days"', 'matched: api', 'missed: key / keys'], { tone: 'red' }),
        },
      }, { hud: [['Fix', 'stemming, synonyms, hybrid']] }),
    ],
    examples: [
      'Finding every ticket that mentions error code ERR-4021.',
      'Searching contracts for an exact clause name such as "force majeure".',
      'Looking up a customer by order number in support notes.',
    ],
    code: { lang: 'python', title: 'inverted index and TF-IDF from scratch', src: `
# Keyword search from scratch: tokenise, build an inverted index, score with TF-IDF.
import math, re
from collections import Counter, defaultdict
docs = {
    "kb1": "Error ERR-4021 means the API key has expired. Create a new key.",
    "kb2": "Rotate API keys every 90 days from the console.",
    "kb3": "Error ERR-5000 is an internal server error. Retry later.",
}
tok = lambda s: re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", s.lower())
index = defaultdict(dict)                                     # term -> {doc: count}
for d, text in docs.items():
    for term, n in Counter(tok(text)).items(): index[term][d] = n
print("postings for 'err-4021':", index["err-4021"], "| for 'key':", index["key"])

def search(q):
    scores = Counter()
    for term in tok(q):
        posting = index.get(term, {})
        if not posting: continue
        idf = math.log(len(docs) / len(posting))
        for d, tf in posting.items(): scores[d] += tf * idf
    return [(d, round(s, 2)) for d, s in scores.most_common()]
print(search("ERR-4021"))
print(search("api key"))`, caption: 'Output: "err-4021" posts only to kb1 and "key" to kb1 twice; the query "ERR-4021" returns kb1 (1.1); "api key" returns kb1 (2.6) and kb2 (0.41), which matched only "api" because "keys" is a different token without stemming.' },
    details: [
      'Real engines add stemming or lemmatisation, stop-word handling, phrase queries and field boosts (title matches count more).',
      'Tokenisation choices matter: splitting "ERR-4021" into "err" and "4021" would make exact code search noisier.',
      'BM25 is the standard improvement over plain TF-IDF; see the next lesson.',
    ],
    myths: [
      ['"Keyword search is outdated."', 'It remains a strong baseline and is part of most top retrieval systems.'],
      ['"Keyword search finds anything mentioned."', 'Only if the same token is used; different words, spelling or forms are missed.'],
    ],
    recap: ['Tokenise, index tokens to documents, score matches.', 'TF-IDF rewards frequent-in-doc, rare-in-corpus terms.', 'Great for exact terms, weak on synonyms.'],
    quiz: [
      Q('Why does a rare word get a high IDF?', ['It is longer', 'It appears in few documents, so it is a strong signal of relevance', 'It is misspelled', 'It is a stop word'], 1, 'Words that appear in few documents distinguish those documents, so they deserve more weight.'),
      Q('Without stemming, why might "key" miss a document that says "keys"?', ['Keys are encrypted', 'They are different tokens in the index', 'The document is too long', 'IDF is zero'], 1, 'The index stores exact tokens, so "key" and "keys" are separate entries unless stemming merges them.'),
    ],
    refs: ['ir-book', 'sklearn-tfidf', 'sqlite-fts5'],
  },
  {
    id: 'p8-5-bm25', minutes: 10, level: 'Intermediate',
    summary: 'BM25 is the standard keyword ranking formula. It improves on TF-IDF by saturating repeated terms and normalising for document length, controlled by two parameters, k1 and b.',
    keywords: ['bm25', 'okapi bm25', 'term saturation', 'length normalisation', 'k1', 'b'],
    goals: ['Read the BM25 formula piece by piece', 'Explain term saturation and length normalisation', 'Compute BM25 by hand', 'Check results against a real engine'],
    what: '**BM25** scores a document for a query by summing, over query terms, **IDF x (tf x (k1 + 1)) / (tf + k1 x (1 - b + b x len / avglen))**. **Term saturation**: repeating a word helps, but with diminishing returns, controlled by **k1** (typically 1.2 to 2.0). **Length normalisation**: long documents mention many words by chance, so their scores are scaled down, controlled by **b** (typically 0.75; 0 means no normalisation). It is the default ranking in engines such as Lucene, Elasticsearch, OpenSearch and SQLite FTS5.',
    why: 'Plain TF-IDF lets a long page that repeats a word many times beat a short, precise one. BM25 fixes both problems and is a strong, cheap baseline that neural methods are compared against.',
    analogy: 'Judging restaurants by mentions of "pizza": the tenth mention adds little (saturation), and a 50-page menu mentioning it once is less convincing than a one-page menu that does (length normalisation).',
    steps: [
      S('Saturation', 'K1', 'With k1 = 1.2, the term-frequency part grows quickly at first and then flattens towards k1 + 1 = 2.2.', {
        ents: {
          p: plot(0, 0, { w: 400, h: 260, xr: [0, 10], yr: [0, 2.4], title: 'tf contribution (average length)', xl: 'term frequency', items: [
            curve(fn(x => (x * 2.2) / (x + 1.2), 0, 10), { c: 'b' }),
            curve(fn(x => x * 0.22, 0, 10), { c: 'o', dash: '4 3' }),
            label([7, 2.15], 'BM25 (k1 = 1.2)', { c: 'b' }), label([6.5, 1.0], 'linear tf', { c: 'o' }),
          ] }),
        },
      }, { hud: [['Cap', 'k1 + 1']] }),
      S('Length normalisation', 'B', 'The single word "refund" (length 1) beats "refund policy refund within 30 days" (length 6) for the query "refund", despite having one occurrence instead of two.', {
        ents: {
          p: null,
          b: bars(0, 0, [{ l: 'doc 0 (6 words, tf 2)', v: 0.196, vl: '0.196', c: 'b' }, { l: 'doc 1 (1 word, tf 1)', v: 0.207, vl: '0.207', c: 'g' }, { l: 'doc 2 (17 words, tf 1)', v: 0.092, vl: '0.092', c: 'o' }], { title: 'BM25 for "refund"', max: 0.25 }),
        },
      }, { hud: [['b', '0.75']] }),
      S('Multi-term queries', 'SUM', 'Scores add up over query terms. For "refund policy", doc 0 contains both terms and wins clearly.', {
        ents: {
          b: bars(0, 0, [{ l: 'doc 0', v: 0.711, vl: '0.711', c: 'g' }, { l: 'doc 1', v: 0.207, vl: '0.207', c: 'b' }, { l: 'doc 2', v: 0.418, vl: '0.418', c: 'b' }], { title: 'BM25 for "refund policy"', max: 0.8 }),
        },
      }, { hud: [['Top', 'doc 0']] }),
      S('Check against an engine', 'VERIFY', 'SQLite FTS5 ranks with BM25 too. Its order for "refund policy" is doc 0, then doc 2 (doc 1 lacks "policy", and FTS5 requires all terms by default).', {
        ents: {
          b: null,
          t: tbl(0, 0, ['', 'hand-written BM25', 'SQLite FTS5'], [['first', 'doc 0 (0.711)', 'doc 0'], ['second', 'doc 2 (0.418)', 'doc 2'], ['doc 1', '0.207', 'not matched (AND)']], { title: '"refund policy"' }),
        },
      }, { hud: [['Order', 'agrees']] }),
    ],
    examples: [
      'Using SQLite FTS5 or PostgreSQL full-text search as the keyword half of a hybrid retriever.',
      'Lowering b for a collection of uniformly short FAQ answers where length says little.',
      'Reporting BM25 recall@10 as the baseline any new embedding model must beat.',
    ],
    code: { lang: 'python', title: 'BM25 by hand, checked with SQLite FTS5', src: `
# BM25 by hand, checked against SQLite FTS5's built-in bm25() ranking.
import math, re, sqlite3
docs = ["refund policy refund within 30 days",
        "refund",
        "our long travel policy covers flights hotels meals taxis and one short note about refund rules"]
tok = lambda s: re.findall(r"\\w+", s.lower())
N = len(docs); avgdl = sum(len(tok(d)) for d in docs) / N
def bm25(query, doc, k1=1.2, b=0.75):
    words = tok(doc); score = 0.0
    for t in tok(query):
        n = sum(t in tok(d) for d in docs); tf = words.count(t)
        idf = math.log((N - n + 0.5) / (n + 0.5) + 1)            # the "+1" keeps idf positive (Lucene-style)
        score += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * len(words) / avgdl))
    return score
for q in ["refund", "refund policy"]:
    print(q, "->", [round(bm25(q, d), 3) for d in docs])

db = sqlite3.connect(":memory:"); db.execute("CREATE VIRTUAL TABLE t USING fts5(x)")
db.executemany("INSERT INTO t VALUES (?)", [(d,) for d in docs])
order = [r[0] for r in db.execute("SELECT rowid - 1 FROM t WHERE t MATCH 'refund policy' ORDER BY bm25(t)")]
print("FTS5 order for 'refund policy':", order)`, caption: 'Output: for "refund" the scores are 0.196, 0.207 and 0.092; for "refund policy" 0.711, 0.207 and 0.418; FTS5 returns [0, 2], the same order for the documents it matches. This version adds 1 inside the IDF log (as Lucene does) so IDF stays positive.' },
    details: [
      'IDF variants differ between engines; absolute scores differ but rankings are usually similar.',
      'BM25 scores are not comparable across queries; do not use a fixed BM25 threshold for "relevant".',
      'BM25F extends the formula to weight fields such as title and body differently.',
    ],
    myths: [
      ['"BM25 is just TF-IDF."', 'It adds term saturation and length normalisation, which matter a lot in practice.'],
      ['"Neural retrieval always beats BM25."', 'On many benchmarks and domains, BM25 remains competitive, especially out of domain.'],
    ],
    recap: ['BM25 = IDF x saturated tf, normalised by length.', 'k1 controls saturation, b controls length normalisation.', 'Strong, cheap baseline built into common engines.'],
    quiz: [
      Q('What does the k1 parameter control?', ['Document length normalisation', 'How quickly repeated terms stop adding score', 'The number of results', 'Embedding dimension'], 1, 'k1 sets term-frequency saturation: higher values let repeated terms keep adding score for longer.'),
      Q('With b = 0, what happens?', ['Length normalisation is turned off', 'All scores become zero', 'IDF is ignored', 'Only titles are searched'], 0, 'b scales the length adjustment; at 0 document length no longer affects the score.'),
    ],
    refs: ['bm25-paper', 'ir-book', 'sqlite-fts5'],
  },
  {
    id: 'p8-5-hybrid-search', minutes: 9, level: 'Intermediate',
    summary: 'Hybrid search runs keyword and semantic search together and merges their rankings, commonly with Reciprocal Rank Fusion. It catches both exact terms and paraphrases.',
    keywords: ['hybrid search', 'reciprocal rank fusion', 'rrf', 'score fusion', 'bm25 plus embeddings', 'rank merging'],
    goals: ['Explain why hybrid search helps', 'Merge two rankings with Reciprocal Rank Fusion', 'Know the alternative of weighted score fusion', 'Evaluate whether hybrid helps on your data'],
    what: '**Hybrid search** sends the query to a **keyword** retriever (usually BM25) and a **semantic** retriever (embeddings), then **fuses** the two ranked lists. **Reciprocal Rank Fusion (RRF)** gives each document 1 / (k + rank) from each list it appears in, with k often 60, and sorts by the sum. RRF uses only ranks, so it needs no score calibration between the two systems. **Weighted score fusion** normalises and mixes raw scores instead, which can be tuned but is more fragile.',
    why: 'Each retriever misses what the other finds: BM25 nails "ERR-4021", embeddings nail "can\'t log in". Fusing them usually raises recall with little extra cost.',
    analogy: 'Two judges ranking dancers: one judges technique, one judges expression. Adding up how highly each placed each dancer picks a winner both rate well.',
    steps: [
      S('Two rankings', 'INPUTS', 'BM25 puts the exact error-code page first; embeddings put the key-management page first and also find a login page BM25 missed.', {
        ents: {
          a: tbl(-200, 0, ['#', 'keyword (BM25)'], [['1', 'doc_err4021'], ['2', 'doc_keys'], ['3', 'doc_billing'], ['4', 'doc_vpn']], { title: 'keyword' }),
          b: tbl(200, 0, ['#', 'vector'], [['1', 'doc_keys'], ['2', 'doc_login'], ['3', 'doc_err4021'], ['4', 'doc_vpn']], { title: 'semantic' }),
        },
      }, { hud: [['Lists', '2']] }),
      S('Reciprocal Rank Fusion', 'RRF', 'Each list contributes 1 / (60 + rank). doc_keys gets 1/62 + 1/61 = 0.0325.', {
        ents: {
          a: null, b: null,
          c: card(0, 0, 'RRF score', ['score(d) = sum over lists of 1 / (k + rank)', 'k = 60', 'doc_keys: 1/62 + 1/61 = 0.0325'], { tone: 'green' }),
        },
      }, { hud: [['k', '60']] }),
      S('Fused ranking', 'RESULT', 'Documents found by both lists rise to the top. doc_login, found only by embeddings, still makes the list.', {
        ents: {
          c: null,
          bb: bars(0, 0, [{ l: 'doc_keys', v: 0.0325, vl: '0.0325', c: 'g' }, { l: 'doc_err4021', v: 0.0323, vl: '0.0323', c: 'g' }, { l: 'doc_vpn', v: 0.0312, vl: '0.0312', c: 'b' }, { l: 'doc_login', v: 0.0161, vl: '0.0161', c: 'p' }, { l: 'doc_billing', v: 0.0159, vl: '0.0159', c: 'o' }], { title: 'RRF fused scores', max: 0.035 }),
        },
      }, { hud: [['Both lists', 'rise']] }),
      S('Pipeline', 'FLOW', 'Run both retrievers in parallel, fuse, then optionally rerank the fused top candidates.', {
        ents: {
          bb: null,
          q: usr(...xy(-320, 0), { label: 'query' }),
          k: srv(...xy(-80, -100), { label: 'BM25', color: 'blue' }),
          v: srv(...xy(-80, 100), { label: 'vectors', color: 'purple' }),
          f: srv(...xy(180, 0), { label: 'fuse (RRF)', color: 'green' }),
        },
        links: { qk: ln('q', 'k'), qv: ln('q', 'v'), kf: ln('k', 'f'), vf: ln('v', 'f') },
      }, { hud: [['Then', 'rerank']], events: [pk('qk', 'q', { c: 'request' }), pk('qv', 'q', { c: 'request' }), pk('kf', 'ranks', { c: 'message' }), pk('vf', 'ranks', { c: 'message' })] }),
    ],
    examples: [
      'A developer docs search where error codes and "how do I" questions both work.',
      'An e-commerce search combining exact SKU matches with descriptive queries.',
      'A legal search that keeps exact clause names while still finding paraphrased obligations.',
    ],
    code: { lang: 'python', title: 'Reciprocal Rank Fusion', src: `
# Hybrid search: fuse a keyword ranking and a vector ranking with Reciprocal Rank Fusion (RRF).
keyword = ["doc_err4021", "doc_keys", "doc_billing", "doc_vpn"]           # BM25 order (exact code matches win)
vector  = ["doc_keys", "doc_login", "doc_err4021", "doc_vpn"]            # embedding order (meaning matches win)

def rrf(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return sorted(scores.items(), key=lambda x: -x[1])

for doc, s in rrf([keyword, vector]):
    print(f"{doc:12} {s:.4f}  keyword #{keyword.index(doc) + 1 if doc in keyword else '-'}  vector #{vector.index(doc) + 1 if doc in vector else '-'}")`, caption: 'Output: doc_keys 0.0325 and doc_err4021 0.0323 lead because both retrievers rank them highly; doc_login (0.0161, vector only) and doc_billing (0.0159, keyword only) follow. The rankings are given by hand to show the fusion step.' },
    details: [
      'Retrieve more candidates from each list (for example 50) than you finally need, so fusion has material to work with.',
      'Some databases offer hybrid search natively; others need two queries and fusion in your code.',
      'Measure recall@k for BM25 only, vectors only and hybrid on the same questions before deciding.',
    ],
    myths: [
      ['"Just add the raw scores."', 'BM25 and cosine scores live on different scales; adding them unnormalised lets one system dominate. RRF avoids this.'],
      ['"Hybrid always helps."', 'It usually does, but measure: in some domains one retriever alone is as good.'],
    ],
    recap: ['Run keyword and semantic search together.', 'RRF: sum 1 / (k + rank) across lists.', 'Catches exact terms and paraphrases; verify with recall.'],
    quiz: [
      Q('Why does RRF use ranks rather than raw scores?', ['Ranks are faster to sort', 'Scores from BM25 and embeddings are on different scales; ranks are comparable', 'Scores are secret', 'It ignores the top results'], 1, 'Ranks avoid calibrating two unrelated score scales, which makes fusion robust.'),
      Q('With k = 60, what does a document ranked 1st in one list and absent from the other score?', ['1/60', '1/61', '2/61', '0'], 1, 'Rank 1 contributes 1 / (60 + 1) = 1/61, and the missing list contributes nothing.'),
    ],
    refs: ['rrf-paper', 'bm25-paper', 'anthropic-contextual-retrieval'],
  },
  {
    id: 'p8-5-query-rewriting', minutes: 9, level: 'Intermediate',
    summary: 'Query rewriting turns the user\'s message into better search queries: expanding synonyms, resolving follow-up questions, splitting multi-part questions, or generating a hypothetical answer to search with.',
    keywords: ['query rewriting', 'query expansion', 'multi-query', 'hyde', 'conversational query', 'decomposition'],
    goals: ['Explain why raw user messages are poor search queries', 'Expand queries with variants and merge results', 'Rewrite follow-up questions into standalone queries', 'Know HyDE and query decomposition'],
    what: 'Users write "and for part-timers?" or "can I get my money back", which retrieve poorly. **Query rewriting** fixes this before search. **Expansion** adds synonyms or related terms. **Multi-query** generates several phrasings, searches each and merges results. **Conversational rewriting** turns a follow-up into a standalone question using the chat history ("How much leave do part-time staff get?"). **Decomposition** splits "compare plan A and plan B" into two searches. **HyDE** (hypothetical document embeddings) asks an LLM to draft a plausible answer and embeds that, since an answer looks more like the documents than a question does.',
    why: 'Retrieval can only match what the query says. A cheap rewriting step often fixes misses that no index tuning would.',
    analogy: 'A good reference librarian who rephrases your vague request into the catalogue\'s terms before searching.',
    steps: [
      S('The miss', 'BEFORE', '"can I get my money back" shares no meaningful word with the refund article, so keyword search returns nothing.', {
        ents: {
          a: card(-200, 0, 'query', ['"can I get my money back"'], { tone: 'amber' }),
          b: card(200, 0, 'results', ['(none)'], { tone: 'red' }),
        },
      }, { hud: [['Hits', '0']] }),
      S('Generate variants', 'REWRITE', 'A rewriter (usually a small LLM call) produces alternative phrasings. Here a rule swaps "money back" for "refund".', {
        ents: {
          a: null, b: null,
          k: toks(0, 0, [{ t: 'can I get my money back', c: 's' }, { t: 'can I get my refund', c: 'g' }], { title: 'query variants', maxW: 1 }),
        },
      }, { hud: [['Variants', '2']] }),
      S('Search each, merge', 'MERGE', 'Each variant is searched and the results are merged without duplicates. The refund article is now found.', {
        ents: {
          k: null,
          r: srv(...xy(-260, 0), { label: 'rewriter', color: 'purple' }),
          s: srv(...xy(0, 0), { label: 'search x 2', color: 'blue' }),
          o: card(260, 0, 'merged', ['refund'], { tone: 'green' }),
        },
        links: { rs: ln('r', 's', { label: 'variants' }), so: ln('s', 'o') },
      }, { hud: [['Hits', '1']], events: [pk('rs', '2 queries', { c: 'request' }), pk('so', 'refund', { c: 'message' })] }),
      S('Other rewrites', 'PATTERNS', 'Different problems call for different rewrites: follow-ups need context, comparisons need splitting.', {
        ents: {
          r: null, s: null, o: null,
          t: tbl(0, 0, ['pattern', 'example'], [['standalone follow-up', '"and part-timers?" -> "leave for part-time staff"'], ['decomposition', '"A vs B" -> search A, search B'], ['HyDE', 'draft an answer, embed the draft'], ['expansion', 'add synonyms and acronyms']], { title: 'rewriting patterns' }),
        },
      }, { hud: [['Cost', '1 small LLM call']] }),
    ],
    examples: [
      'A chat assistant rewriting "what about in Germany?" into "parental leave policy Germany" using the conversation.',
      'Expanding "PTO" to "paid time off" before searching an HR handbook.',
      'Splitting "compare the Basic and Pro plans" into two retrievals whose results are combined.',
    ],
    code: { lang: 'python', title: 'multi-query rewriting with merged results', src: `
# Query rewriting: expand the question into variants and merge the results.
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
docs = {"refund": "A refund is possible within 30 days of purchase with a receipt.",
        "returns": "Return the item in its original packaging.",
        "shipping": "Standard shipping takes 3 to 5 business days.",
        "warranty": "The warranty covers hardware faults for 2 years."}
ids, texts = list(docs), list(docs.values())
vec = TfidfVectorizer(stop_words="english").fit(texts)

def search(q, k=1):
    s = cosine_similarity(vec.transform([q]), vec.transform(texts))[0]
    return [ids[i] for i in s.argsort()[::-1][:k] if s[i] > 0]

def rewrite(q):
    # In production an LLM writes these variants; fixed rules keep this sample offline and repeatable.
    synonyms = {"money back": "refund", "broken": "hardware fault warranty", "delivery": "shipping"}
    variants = [q] + [q.replace(a, b) for a, b in synonyms.items() if a in q]
    return variants

q = "can I get my money back"
print("original only:", search(q))
variants = rewrite(q); print("variants:", variants)
merged = []
for v in variants:
    for d in search(v):
        if d not in merged: merged.append(d)
print("with rewriting:", merged)`, caption: 'Output: the original query finds nothing; the variant "can I get my refund" finds the refund article, so the merged result is [\'refund\']. A fixed synonym rule stands in for the LLM rewriter so the sample is repeatable offline.' },
    details: [
      'Keep the original query among the variants so rewriting never makes things worse than no rewriting.',
      'Rewriting adds latency and cost; use a fast model and cache frequent rewrites.',
      'Log original and rewritten queries; they reveal vocabulary gaps worth fixing in documents too.',
    ],
    myths: [
      ['"The user\'s exact words are the best query."', 'Conversational messages often omit context or use different vocabulary than the documents.'],
      ['"Rewriting can only help."', 'A poor rewrite can drift from the user\'s intent; keep the original and evaluate.'],
    ],
    recap: ['Raw messages often retrieve poorly.', 'Expand, generate variants, make follow-ups standalone, decompose, or use HyDE.', 'Keep the original query and measure the gain.'],
    quiz: [
      Q('The user asks "and for contractors?" after a question about leave. What should the rewriter produce?', ['"contractors"', 'A standalone query like "leave policy for contractors"', 'The previous answer', 'Nothing'], 1, 'Using the conversation, the rewriter restores the missing topic so the search query stands on its own.'),
      Q('What does HyDE embed?', ['The question only', 'A hypothetical answer drafted by an LLM', 'The document titles', 'Random text'], 1, 'HyDE embeds a draft answer because answers resemble the stored documents more than questions do.'),
    ],
    refs: ['hyde-paper', 'rag-survey', 'claude-prompting'],
  },
  {
    id: 'p8-5-retrieval-filtering', minutes: 8, level: 'Intermediate',
    summary: 'After retrieval, filtering removes candidates that should not reach the prompt: weak matches, stale versions, near-duplicates and anything the user may not see.',
    keywords: ['retrieval filtering', 'score floor', 'freshness', 'deduplication', 'jaccard', 'post-processing'],
    goals: ['Apply a minimum relevance score', 'Drop outdated document versions', 'Remove near-duplicate chunks', 'Log why each candidate was dropped'],
    what: 'Retrieved candidates are rarely all usable. Common filters: a **score floor** (drop weak matches), **freshness** (drop versions older than a cutoff or superseded by newer ones), **deduplication** (drop chunks nearly identical to one already kept, for example by **Jaccard similarity** of word sets), and **permission checks** as a final safety net. Each filter should record **why** a candidate was dropped, so you can debug missing answers.',
    why: 'Two copies of the same paragraph waste context; an outdated policy can make the model give last year\'s answer; a weak match invites the model to improvise.',
    analogy: 'Sorting search results before handing them to a colleague: remove duplicates, old drafts and anything off-topic so they read only what matters.',
    steps: [
      S('Raw candidates', 'INPUT', 'Four candidates: the current policy, a copy of it, the 2023 version, and an unrelated canteen note.', {
        ents: {
          t: tbl(0, 0, ['score', 'id', 'updated', 'text'], [['0.82', 'p-2026', '2026-03-01', '27 days of paid leave'], ['0.80', 'p-2026-copy', '2026-03-01', '27 days of paid leave!'], ['0.79', 'p-2023', '2023-01-09', '25 days of paid leave'], ['0.41', 'canteen', '2026-05-02', 'canteen open from 11:30']], { title: 'retrieved' }),
        },
      }, { hud: [['Candidates', '4']] }),
      S('Apply filters', 'FILTER', 'Score floor 0.5, freshness cutoff 2025-01-01, and near-duplicate removal (Jaccard above 0.9).', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'score >= 0.5', c: 'b' }, { t: 'updated >= 2025-01-01', c: 'o' }, { t: 'jaccard <= 0.9 vs kept', c: 'p' }], { title: 'filters in order', maxW: 1 }),
        },
      }, { hud: [['Filters', '3']] }),
      S('Result with reasons', 'OUTPUT', 'Only the current policy survives. Each drop is logged with its reason.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['id', 'decision'], [['p-2026', 'kept'], ['p-2026-copy', 'near-duplicate'], ['p-2023', 'stale'], ['canteen', 'below score floor']], { title: 'filter log', hl: { r: 0 } }),
        },
      }, { hud: [['Kept', '1 of 4']] }),
      S('Why it matters', 'EFFECT', 'Without filtering, the prompt would contain both 27 and 25 days, and the model might pick the wrong one.', {
        ents: {
          t: null,
          a: card(-200, 0, 'unfiltered prompt', ['27 days ... 27 days! ...', '25 days ... canteen ...'], { tone: 'red' }),
          b: card(200, 0, 'filtered prompt', ['27 days of paid leave'], { tone: 'green' }),
        },
      }, { hud: [['Risk avoided', 'stale answer']] }),
    ],
    examples: [
      'Keeping only the newest version of each policy document by document id and date.',
      'Dropping chunks below a calibrated score and answering "not found" when nothing remains.',
      'Removing repeated legal boilerplate chunks that appear in hundreds of contracts.',
    ],
    code: { lang: 'python', title: 'score floor, freshness and near-duplicate removal', src: `
# Filtering retrieved chunks before they reach the prompt: score floor, freshness, near-duplicates.
from datetime import date
hits = [  # (score, id, updated, text)
    (0.82, "p-2026", date(2026, 3, 1), "Staff get 27 days of paid leave per year."),
    (0.80, "p-2026-copy", date(2026, 3, 1), "Staff get 27 days of paid leave per year!"),
    (0.79, "p-2023", date(2023, 1, 9), "Staff get 25 days of paid leave per year."),
    (0.41, "canteen", date(2026, 5, 2), "The canteen is open from 11:30."),
]
def words(t): return set(t.lower().strip(".!").split())
def jaccard(a, b): return len(words(a) & words(b)) / len(words(a) | words(b))

kept, log = [], []
for score, id_, updated, text in hits:
    if score < 0.5: log.append((id_, "below score floor")); continue
    if updated < date(2025, 1, 1): log.append((id_, "stale")); continue
    if any(jaccard(text, k[3]) > 0.9 for k in kept): log.append((id_, "near-duplicate")); continue
    kept.append((score, id_, updated, text))
print("kept:", [k[1] for k in kept])
for id_, why in log: print("dropped", id_, "->", why)`, caption: 'Output: kept [\'p-2026\']; the copy is dropped as a near-duplicate, the 2023 version as stale and the canteen note as below the score floor.' },
    details: [
      'Prefer version metadata (a "superseded" flag or version number) over date cutoffs when available.',
      'Embedding similarity between chunks is a more robust duplicate test than word overlap for paraphrased copies.',
      'Filters that remove everything should trigger a graceful "I could not find this" response, not an empty prompt.',
    ],
    myths: [
      ['"The model will ignore outdated text."', 'Models often cannot tell which version is current unless dates and rules make it explicit. Filter first.'],
      ['"Duplicates are harmless."', 'They waste context budget and push other useful evidence out.'],
    ],
    recap: ['Filter by score, freshness, duplicates and permissions.', 'Log the reason for every drop.', 'Handle the empty case gracefully.'],
    quiz: [
      Q('Two retrieved chunks are nearly identical. What should happen?', ['Keep both for emphasis', 'Keep one and drop the near-duplicate', 'Drop both', 'Merge them into a new policy'], 1, 'One copy carries the information; the second only uses context budget.'),
      Q('Why log the reason a candidate was filtered out?', ['To slow down retrieval', 'To debug missing answers by seeing what was dropped and why', 'Models require logs', 'To increase k'], 1, 'Logs show whether a correct chunk was removed by a filter, which is otherwise invisible.'),
    ],
    refs: ['rag-survey', 'ir-book', 'owasp-access-control'],
  },
  {
    id: 'p8-5-reranking', minutes: 10, level: 'Intermediate',
    summary: 'Reranking takes the top candidates from a fast first-stage retriever and reorders them with a slower, more accurate model, usually a cross-encoder that reads the query and each passage together.',
    keywords: ['reranking', 'cross-encoder', 'two-stage retrieval', 'mrr', 'learning to rank', 'precision'],
    goals: ['Explain two-stage retrieval', 'Compare bi-encoders and cross-encoders', 'Measure ranking quality with MRR', 'Decide how many candidates to rerank'],
    what: '**Two-stage retrieval**: a fast **first stage** (BM25, vectors or hybrid) fetches, say, 50 candidates; a **reranker** scores each (query, passage) pair more carefully and reorders them. A **cross-encoder** reranker feeds query and passage into one model together, so it can compare them word by word, which is more accurate than comparing two separately computed vectors (a **bi-encoder**) but too slow to run on the whole collection. Rankings are measured with metrics such as **MRR** (mean reciprocal rank: 1 / position of the first relevant result).',
    why: 'The model sees only the top few passages. Moving the right passage from position 3 to position 1 often changes the answer, and lets you send fewer, better passages.',
    analogy: 'A recruiter skims 500 CVs quickly to shortlist 30, then a hiring manager reads those 30 carefully. The careful read is too slow for all 500 but decisive for the shortlist.',
    steps: [
      S('First stage', 'RECALL', 'The first stage ranks the returns page and shipping FAQ above the two relevant refund documents. MRR is 0.33.', {
        ents: {
          t: tbl(0, 0, ['#', 'candidate', 'first-stage score', 'relevant'], [['1', 'returns-page', '0.88', 'no'], ['2', 'shipping-faq', '0.80', 'no'], ['3', 'refund-policy', '0.74', 'yes'], ['4', 'refund-form', '0.70', 'yes']], { title: 'query: refund policy', hl: { r: 2 } }),
        },
      }, { hud: [['MRR', '0.33']] }),
      S('Bi-encoder vs cross-encoder', 'MODELS', 'A bi-encoder embeds query and passage separately. A cross-encoder reads them together and outputs one relevance score.', {
        ents: {
          t: null,
          a: card(-210, 0, 'bi-encoder (first stage)', ['vec(query) . vec(passage)', 'fast, precomputed', 'less precise'], { tone: 'blue' }),
          b: card(210, 0, 'cross-encoder (reranker)', ['model(query + passage)', 'slow, per pair', 'more precise'], { tone: 'violet' }),
        },
      }, { hud: [['Trade', 'speed vs precision']] }),
      S('Rerank', 'PRECISION', 'A learned reranker uses richer features (phrase match, title match). Both refund documents move to the top; MRR becomes 1.0.', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['#', 'candidate', 'relevant'], [['1', 'refund-policy', 'yes'], ['2', 'refund-form', 'yes'], ['3', 'returns-page', 'no'], ['4', 'shipping-faq', 'no']], { title: 'after reranking', hl: { r: 0 } }),
        },
      }, { hud: [['MRR', '1.0']] }),
      S('Where it sits', 'PIPELINE', 'Retrieve wide and cheap, rerank narrow and precise, then pass the best few to the LLM.', {
        ents: {
          t: null,
          r: srv(...xy(-280, 0), { label: 'retrieve 50', color: 'blue' }),
          k: srv(...xy(0, 0), { label: 'rerank 50', color: 'purple' }),
          m: bot(...xy(260, 0), { label: 'LLM gets top 5', color: 'green' }),
        },
        links: { rk: ln('r', 'k'), km: ln('k', 'm') },
      }, { hud: [['Added latency', 'per candidate']], events: [pk('rk', '50', { c: 'message' }), pk('km', '5', { c: 'message' })] }),
    ],
    examples: [
      'Reranking 40 hybrid-search candidates with a cross-encoder and passing the top 5 to the model.',
      'Using an LLM as a reranker for a small, high-value candidate set where cost is acceptable.',
      'Measuring MRR before and after adding a reranker on 200 labelled questions.',
    ],
    code: { lang: 'python', title: 'a learned reranker and MRR', src: `
# Reranking: a small learned model reorders first-stage candidates using richer features.
# (Production rerankers are usually cross-encoders; this logistic-regression reranker keeps the idea visible and offline.)
import numpy as np
from sklearn.linear_model import LogisticRegression
# features per (query, candidate): [first-stage score, fraction of query words present, exact phrase match, title match]
X_train = np.array([[0.9, 0.3, 0, 0], [0.7, 1.0, 1, 1], [0.8, 0.5, 0, 0], [0.6, 1.0, 1, 0],
                    [0.85, 0.2, 0, 0], [0.5, 0.9, 1, 1], [0.75, 0.4, 0, 1], [0.55, 0.8, 0, 1]])
y_train = np.array([0, 1, 0, 1, 0, 1, 0, 1])                         # 1 = judged relevant
model = LogisticRegression().fit(X_train, y_train)

candidates = {"returns-page": [0.88, 0.4, 0, 0], "refund-policy": [0.74, 1.0, 1, 1],
              "shipping-faq": [0.80, 0.2, 0, 0], "refund-form": [0.70, 0.8, 0, 1]}
relevant = {"refund-policy", "refund-form"}
first = sorted(candidates, key=lambda c: -candidates[c][0])
probs = model.predict_proba(np.array(list(candidates.values())))[:, 1]
reranked = [c for _, c in sorted(zip(-probs, candidates))]
mrr = lambda order: 1 / (1 + next(i for i, c in enumerate(order) if c in relevant))
print("first stage:", first, "MRR", round(mrr(first), 2))
print("reranked:   ", reranked, "MRR", round(mrr(reranked), 2))`, caption: 'Output: the first stage gives MRR 0.33 (first relevant result at position 3); the logistic-regression reranker trained on 8 labelled pairs moves both refund documents to the top, MRR 1.0. Production rerankers are usually cross-encoder models; this small model keeps the idea runnable offline.' },
    details: [
      'Reranker latency grows with the number of candidates; 20 to 100 is a common range.',
      'Rerankers have input length limits; very long chunks get truncated.',
      'Fine-tuning a reranker on your own relevance labels can give large gains in specialised domains.',
    ],
    myths: [
      ['"A reranker can find documents the first stage missed."', 'It only reorders candidates it is given. First-stage recall still matters.'],
      ['"Reranking is too slow for production."', 'On tens of candidates it typically adds tens to hundreds of milliseconds, often worth it.'],
    ],
    recap: ['Fast first stage for recall, reranker for precision.', 'Cross-encoders read query and passage together.', 'Measure with MRR or nDCG before and after.'],
    quiz: [
      Q('Why not use a cross-encoder for the whole collection?', ['It is inaccurate', 'It must run once per (query, passage) pair, which is too slow for millions of passages', 'It cannot read text', 'It needs no model'], 1, 'Cross-encoders cannot precompute document vectors, so scoring every document per query is too expensive.'),
      Q('The first relevant result is at position 2 for every query. What is the MRR?', ['0.25', '0.5', '1.0', '2.0'], 1, 'Reciprocal rank is 1/2 for each query, so the mean is 0.5.'),
    ],
    refs: ['monobert-paper', 'sbert-cross-encoder', 'colbert-paper'],
  },
  {
    id: 'p8-5-context-construction', minutes: 9, level: 'Intermediate',
    summary: 'Context construction turns retrieved chunks into the part of the prompt the model reads: merging neighbouring chunks, fitting a token budget, ordering by importance and tagging each source for citation.',
    keywords: ['context construction', 'token budget', 'chunk merging', 'ordering', 'lost in the middle', 'source tags'],
    goals: ['Merge adjacent chunks from the same document', 'Fit chunks into a token budget', 'Order evidence to reduce lost-in-the-middle effects', 'Wrap each source in tags with ids'],
    what: 'After retrieval, reranking and filtering, the chunks must become prompt text. Steps: **merge** chunks that were adjacent in the same document (so a split paragraph reads whole); drop chunks below a **minimum score**; add chunks by score until the **token budget** is reached; **order** them so the strongest evidence is at the start and end, since research found models use information in the middle of long contexts less reliably ("lost in the middle"); and wrap each in **tags** with an id, document name and other metadata so the model can cite it.',
    why: 'The same retrieved chunks can produce good or bad answers depending on how they are packed. Clear tags also make citations and debugging possible.',
    analogy: 'Preparing a briefing folder: staple pages of the same memo together, keep within the page limit, put the key memo on top and the second most important at the back, and label each tab.',
    steps: [
      S('Merge neighbours', 'MERGE', 'Chunks 1 and 2 of leave.md were split by the chunker. Merged, they read as one paragraph and keep the higher score.', {
        ents: {
          a: card(-220, 0, 'leave.md #1 + #2', ['Staff get 27 days of paid leave per year.', 'Unused leave expires on 31 March.'], { tone: 'green' }),
          b: card(220, 0, 'others', ['faq.md #7 (0.74)', 'leave.md #9 (0.66)', 'travel.md #3 (0.52)'], { tone: 'paper' }),
        },
      }, { hud: [['Merged', '2 into 1']] }),
      S('Budget and floor', 'BUDGET', 'Drop anything below 0.6, then add blocks by score until 30 tokens are used. travel.md (0.52) is dropped; three blocks fit in 28 tokens.', {
        ents: {
          a: null, b: null,
          bb: bars(0, 0, [{ l: 'leave.md #1-2 (0.91)', v: 15, vl: '15 tok', c: 'g' }, { l: 'faq.md #7 (0.74)', v: 7, vl: '7 tok', c: 'g' }, { l: 'leave.md #9 (0.66)', v: 6, vl: '6 tok', c: 'g' }, { l: 'travel.md #3 (0.52)', v: 5, vl: 'dropped', c: 'r' }], { title: 'budget: 30 tokens', max: 16 }),
        },
      }, { hud: [['Used', '28 of 30']] }),
      S('Order for attention', 'ORDER', 'Best block first, second best last, weaker ones in the middle, to reduce the lost-in-the-middle effect.', {
        ents: {
          bb: null,
          k: toks(0, 0, [{ t: '1: leave.md (0.91)', c: 'g' }, { t: '2: leave.md #9 (0.66)', c: 's' }, { t: '3: faq.md (0.74)', c: 'b' }], { title: 'final order', maxW: 1 }),
        },
      }, { hud: [['Edges', 'strongest']] }),
      S('Tag every source', 'TAGS', 'Each block is wrapped with an id, document and score. The instructions ask the model to cite ids.', {
        ents: {
          k: null,
          c: card(0, 0, 'context block', ['<source id="1" doc="leave.md" score="0.91">Staff get 27 ...</source>', '<source id="2" doc="leave.md" score="0.66">Part-time staff ...</source>', '<source id="3" doc="faq.md" score="0.74">Leave requests ...</source>'], { tone: 'paper' }),
        },
      }, { hud: [['Cite as', '[1], [2], [3]']] }),
    ],
    examples: [
      'An assistant that merges a policy\'s split table rows back together before prompting.',
      'A token budget computed as context window minus instructions, history and room for the answer.',
      'XML-style source tags that let the app map citations back to document links.',
    ],
    code: { lang: 'python', title: 'merge, budget, order and tag', src: `
# Context construction: merge neighbours, drop weak chunks, fit a token budget, put the strongest evidence at the edges, tag sources.
chunks = [  # (score, doc, position, text)
    (0.91, "leave.md", 2, "Unused leave expires on 31 March."),
    (0.88, "leave.md", 1, "Staff get 27 days of paid leave per year."),
    (0.74, "faq.md", 7, "Leave requests go through the HR portal."),
    (0.52, "travel.md", 3, "Book flights 14 days ahead."),
    (0.66, "leave.md", 9, "Part-time staff get leave pro rata."),
]
MIN_SCORE, BUDGET = 0.6, 30                                                  # tokens (counted as words here for simplicity)
count = lambda t: len(t.split())

by_doc = {}
for s, d, pos, t in sorted(chunks, key=lambda c: (c[1], c[2])):    # merge adjacent chunks of the same document
    if d in by_doc and pos - by_doc[d][-1][1] == 1: by_doc[d][-1] = (max(by_doc[d][-1][0], s), pos, by_doc[d][-1][2] + " " + t)
    else: by_doc.setdefault(d, []).append((s, pos, t))
blocks = sorted(((s, d, t) for d, lst in by_doc.items() for s, _, t in lst), reverse=True)

picked, used = [], 0
for s, d, t in blocks:
    if s < MIN_SCORE: continue
    if used + count(t) <= BUDGET: picked.append((s, d, t)); used += count(t)
order = picked[::2] + picked[1::2][::-1]                    # best first, second-best last, weaker in the middle
for n, (s, d, t) in enumerate(order, 1): print(f'<source id="{n}" doc="{d}" score="{s}">{t}</source>')
print("tokens used:", used, "of", BUDGET)`, caption: 'Output: three tagged sources (leave.md 0.91, leave.md 0.66, faq.md 0.74) using 28 of 30 tokens; travel.md is excluded by the 0.6 floor. Words stand in for tokens to keep the sample short; use the model\'s tokenizer in practice.' },
    details: [
      'Leave enough room in the context window for the instructions, conversation history and the full answer.',
      'Long-context models reduce the need to cut, but focused context is still cheaper and usually more accurate.',
      'Putting retrieved documents before the question and instructions at the end is a common recommendation for long inputs.',
    ],
    myths: [
      ['"Order does not matter."', 'Studies found models use information at the start and end of long contexts more reliably than the middle.'],
      ['"Fill the whole context window."', 'More text means higher cost, latency and more distraction; include what is relevant.'],
    ],
    recap: ['Merge neighbours, apply a score floor, fit a token budget.', 'Put the strongest evidence at the edges.', 'Tag each source with an id for citations.'],
    quiz: [
      Q('Why merge adjacent chunks from the same document?', ['To use more tokens', 'So text split by chunking reads as one coherent passage', 'To change scores', 'To hide sources'], 1, 'Merging restores sentences or paragraphs that chunking split, which helps the model read them correctly.'),
      Q('What does "lost in the middle" refer to?', ['Missing documents', 'Models using information in the middle of long contexts less reliably', 'Tokenizer bugs', 'Network latency'], 1, 'Research found accuracy drops when key information sits in the middle of a long input rather than at its edges.'),
    ],
    refs: ['lost-in-middle', 'claude-prompt-best', 'claude-context-windows'],
  },
  {
    id: 'p8-5-source-citations', minutes: 9, level: 'Beginner',
    summary: 'Citations link each claim in an answer to the source it came from. Ask for them in a fixed format, then verify them in code: every cited id must exist and the cited text should support the claim.',
    keywords: ['citations', 'source attribution', 'grounding', 'verification', 'citation markers', 'trust'],
    goals: ['Number sources and request citation markers', 'Parse citations from an answer', 'Verify that cited sources exist and support the claim', 'Show citations usefully in the interface'],
    what: '**Source citations** attach each claim to the passage it came from, for example "You get 27 days [1]". The app numbers the sources in the prompt, instructs the model to cite them in a fixed format, then **verifies** the answer: every cited id must exist, sentences with facts should carry a citation, and facts such as numbers should appear in the cited source. Some APIs offer built-in citation features that return exact cited spans. The interface then shows citations as links to the document and passage.',
    why: 'Citations let users check answers and build trust, let reviewers spot hallucinations quickly, and expose retrieval problems when answers cite the wrong document.',
    analogy: 'Footnotes in a report: each claim points to its source, and an editor checks that the footnote actually says what the sentence claims.',
    steps: [
      S('Numbered sources', 'PROMPT', 'Sources are numbered and the instructions require a citation marker after each claim.', {
        ents: {
          c: card(0, 0, 'prompt excerpt', ['<source id="1">Staff get 27 days of paid leave per year.</source>', '<source id="2">Unused leave expires on 31 March.</source>', 'Cite every claim as [n]. Use only these sources.'], { tone: 'paper' }),
        },
      }, { hud: [['Sources', '2']] }),
      S('An answer to check', 'ANSWER', 'The model answers with three cited sentences. The third cites a source that was never provided.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: 'You get 27 days of paid leave [1].', c: 'g' }, { t: 'Unused days expire on 31 March [2].', c: 'g' }, { t: 'Leave can be carried over to the next year [3].', c: 'r' }], { title: 'model answer', maxW: 1 }),
        },
      }, { hud: [['Citations', '3']] }),
      S('Verify in code', 'CHECK', 'Each citation is checked: the id must exist and numbers in the sentence must appear in the source.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['sentence', 'check'], [['27 days of paid leave [1]', 'ok'], ['expire on 31 March [2]', 'ok'], ['carried over [3]', '[3] does not exist']], { title: 'citation report', hl: { r: 2 } }),
        },
      }, { hud: [['Failed', '1 claim']] }),
      S('Act on the result', 'RESPOND', 'Remove or flag unsupported claims, or regenerate. Show valid citations as links to the passage.', {
        ents: {
          t: null,
          a: card(-200, 0, 'shown to user', ['27 days of paid leave [1]', 'expire on 31 March [2]'], { tone: 'green' }),
          b: card(200, 0, 'flagged', ['"carried over" has no source', 'removed or regenerated'], { tone: 'red' }),
        },
      }, { hud: [['Trust', 'checkable answers']] }),
    ],
    examples: [
      'A policy assistant where every citation opens the handbook at the cited paragraph.',
      'An automated check that blocks answers with citations to missing sources before they reach users.',
      'Using an API\'s built-in citation feature to get exact quoted spans instead of free-form markers.',
    ],
    code: { lang: 'python', title: 'parse and verify citation markers', src: `
# Source citations: number the sources, ask for [n] markers, then verify every citation.
import re
sources = {1: "Staff get 27 days of paid leave per year.", 2: "Unused leave expires on 31 March."}
answer = ('You get 27 days of paid leave [1]. Unused days expire on 31 March [2]. '
          'Leave can be carried over to the next year [3].')          # a model answer to check (one bad claim)

def check(answer, sources):
    report = []
    for sentence in re.split(r"(?<=\\.)\\s+", answer.strip()):
        cites = [int(n) for n in re.findall(r"\\[(\\d+)\\]", sentence)]
        if not cites: report.append(("no citation", sentence)); continue
        for n in cites:
            if n not in sources: report.append((f"[{n}] does not exist", sentence)); continue
            nums = re.findall(r"\\d+", re.sub(r"\\[\\d+\\]", "", sentence))
            missing = [x for x in nums if x not in sources[n]]
            report.append(("ok" if not missing else f"[{n}] lacks {missing}", sentence))
    return report
for status, s in check(answer, sources): print(f"{status:22} | {s}")`, caption: 'Output: the first two sentences pass ("ok"); the third is flagged because [3] does not exist. The numeric check is deliberately simple; production checks often use an LLM judge or exact quoted spans.' },
    details: [
      'Verification by string matching catches missing ids and wrong numbers; checking that the meaning is supported needs an evaluator model or human review.',
      'Ask the model to quote the exact supporting sentence when precision matters; quotes are easy to verify.',
      'Citations to the wrong source are a useful signal of retrieval or ordering problems.',
    ],
    myths: [
      ['"If the model cites a source, the claim is supported."', 'Models can cite plausible-looking but wrong or non-existent sources. Verify.'],
      ['"Citations are only for academic use."', 'Any assistant giving factual answers benefits from checkable sources.'],
    ],
    recap: ['Number sources, require [n] markers.', 'Verify ids exist and cited text supports the claim.', 'Show citations as links; flag or remove unsupported claims.'],
    quiz: [
      Q('An answer cites [4] but only sources 1 to 3 were provided. What should the app do?', ['Show it anyway', 'Flag or remove the claim, or regenerate the answer', 'Add a fake source 4', 'Ignore citations'], 1, 'A citation to a non-existent source means the claim is unsupported and should not be shown as grounded.'),
      Q('Why ask the model to quote the supporting sentence?', ['Quotes are shorter', 'Exact quotes can be checked against the source text automatically', 'It is required by HTML', 'It hides sources'], 1, 'A quoted span can be matched against the source, which makes verification simple and reliable.'),
    ],
    refs: ['claude-citations', 'hallucination-survey', 'rag-paper'],
  },
];
