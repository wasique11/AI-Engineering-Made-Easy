// Phase 8, section 6: RAG Optimization
import { Q, S, bars, card, db, ln, pk, srv, toks, tbl, plot, xy, pts, label, curve, vl } from '../../engine/kit.js';

export default [
  {
    id: 'p8-6-retrieval-quality-optimization', minutes: 10, level: 'Intermediate',
    summary: 'Optimising retrieval starts with a labelled test set and metrics such as recall@k and MRR. Every change (tokeniser, retriever, k, rewriting) is compared on the same questions before it ships.',
    keywords: ['retrieval optimisation', 'evaluation set', 'recall@k', 'mrr', 'ablation', 'baseline'],
    goals: ['Build a small labelled retrieval test set', 'Compare configurations on recall@k and MRR', 'Change one thing at a time', 'Avoid overfitting to a tiny set'],
    what: 'Retrieval optimisation is an experiment loop. Build a **test set** of real questions, each labelled with the chunk or document that answers it. Pick **metrics**: **recall@k** (is the right chunk in the top k?) and **MRR** (how high is the first right chunk?). Run a **baseline**, then change **one thing at a time** (tokenisation, retriever type, hybrid fusion, chunking, rewriting, reranking) and keep changes that improve the metrics. Grow the test set over time with failures from production so it reflects real usage.',
    why: 'Without measurement, changes are guesses: a tweak that fixes one complaint can quietly break ten other questions. A fixed test set makes progress visible and safe.',
    analogy: 'Tuning a recipe with a tasting panel: same dishes, same tasters, change one ingredient at a time and record the scores.',
    steps: [
      S('Labelled questions', 'TEST SET', 'Each question is paired with the document that answers it. Six here; aim for dozens to hundreds in practice.', {
        ents: {
          t: tbl(0, 0, ['question', 'gold document'], [['refunds after purchase', 'refund'], ['how long does delivery take', 'shipping'], ['broken laptop covered?', 'warranty'], ['forgot my password', 'password'], ['send back an item', 'returns']], { title: 'retrieval test set (excerpt)' }),
        },
      }, { hud: [['Questions', '6']] }),
      S('Compare configurations', 'EXPERIMENT', 'Three tokenisation choices on the same questions. Character n-grams match "refunds" to "refund" and "password" variants; word TF-IDF does not.', {
        ents: {
          t: tbl(0, 0, ['config', 'recall@1', 'recall@3', 'MRR'], [['word tf-idf', '0.50', '0.83', '0.68'], ['word, stop words removed', '0.50', '0.83', '0.68'], ['char 3-5 grams', '1.00', '1.00', '1.00']], { title: 'same 6 questions, three configs', hl: { r: 2 } }),
        },
      }, { hud: [['Best', 'char n-grams']] }),
      S('One change at a time', 'ABLATION', 'Changing several settings together hides which one helped. Record each run with its settings.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'baseline', c: 's' }, { t: '+ tokeniser', c: 'b' }, { t: '+ hybrid', c: 'p' }, { t: '+ rerank', c: 'g' }], { title: 'experiment ladder' }),
        },
      }, { hud: [['Log', 'settings + metrics']] }),
      S('Beware tiny sets', 'CAUTION', 'Six questions make a demo, not a decision. A perfect score on a tiny set often drops on real traffic; keep adding real failures.', {
        ents: {
          k: null,
          p: plot(0, 0, { w: 400, h: 240, xr: [0, 210], yr: [0.5, 1.02], title: 'measured recall vs test set size (illustrative)', xl: 'questions', items: [
            curve([[6, 1.0], [25, 0.9], [50, 0.86], [100, 0.84], [200, 0.83]], { c: 'p' }),
            pts([[6, 1.0], [25, 0.9], [50, 0.86], [100, 0.84], [200, 0.83]], { c: 'p', r: 4 }),
            label([40, 0.98], 'small sets look better', { c: 'p' }),
          ] }),
        },
      }, { hud: [['Grow', 'from production']] }),
    ],
    examples: [
      'A team keeps 300 labelled questions and requires recall@5 not to drop before merging retrieval changes.',
      'Adding every "the bot could not find it" complaint to the test set with its correct document.',
      'Comparing BM25, vectors and hybrid on the same set before choosing the default.',
    ],
    code: { lang: 'python', title: 'one harness, three configurations', src: `
# Optimise retrieval with an evaluation harness: same labelled questions, several configurations, one table.
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

docs = {"refund": "A refund is possible within 30 days of purchase with a receipt.",
        "returns": "Return items in their original packaging to the warehouse.",
        "shipping": "Standard shipping takes 3 to 5 business days inside the EU.",
        "warranty": "The warranty covers hardware faults for 2 years.",
        "hours": "Support is available on weekdays from 9 to 17.",
        "password": "Reset your password from the sign-in page."}
labelled = [("refunds after purchase", "refund"), ("how long does delivery take", "shipping"),
            ("broken laptop covered?", "warranty"), ("when is support open", "hours"),
            ("forgot my password", "password"), ("send back an item", "returns")]
ids, texts = list(docs), list(docs.values())

def ranker(**kw):
    v = TfidfVectorizer(**kw).fit(texts); M = v.transform(texts)
    return lambda q: [ids[i] for i in np.argsort(-cosine_similarity(v.transform([q]), M)[0])]
configs = {"word tf-idf": ranker(),
           "word tf-idf, stop words removed": ranker(stop_words="english"),
           "char 3-5 grams": ranker(analyzer="char_wb", ngram_range=(3, 5))}

print(f"{'config':34} recall@1  recall@3  MRR")
for name, rank in configs.items():
    ranks = [rank(q).index(gold) + 1 for q, gold in labelled]
    r1 = np.mean([r <= 1 for r in ranks]); r3 = np.mean([r <= 3 for r in ranks]); mrr = np.mean([1 / r for r in ranks])
    print(f"{name:34} {r1:8.2f}  {r3:8.2f}  {mrr:.2f}")`, caption: 'Output: word TF-IDF with or without stop words scores recall@1 0.50, recall@3 0.83, MRR 0.68; character 3-5 grams score 1.00 on all three. With only 6 questions this shows the method, not a general result.' },
    details: [
      'Labels can come from users clicking sources, from support staff, or from an LLM proposing candidates that a person confirms.',
      'Report metrics per question category (billing, HR, IT) to see where changes help or hurt.',
      'Keep a held-out part of the test set you do not tune on, to detect overfitting.',
    ],
    myths: [
      ['"Users will tell us if retrieval gets worse."', 'Most users silently get worse answers. Automated metrics catch regressions first.'],
      ['"One great score settles it."', 'Small sets are noisy; confirm on larger and fresh question sets.'],
    ],
    recap: ['Label real questions with their answer chunks.', 'Compare configs on recall@k and MRR, one change at a time.', 'Grow the set from production failures.'],
    quiz: [
      Q('Why change only one setting per experiment?', ['It is faster', 'So you know which change caused the improvement or regression', 'Metrics require it', 'To use less memory'], 1, 'Isolating each change attributes the metric movement to that change.'),
      Q('What does MRR reward?', ['Long answers', 'Placing the first relevant result near the top', 'More documents', 'Faster search'], 1, 'Mean reciprocal rank is higher when the first relevant result appears at rank 1 rather than lower.'),
    ],
    refs: ['beir-paper', 'ir-book', 'anthropic-contextual-retrieval'],
  },
  {
    id: 'p8-6-chunking-optimization', minutes: 9, level: 'Intermediate',
    summary: 'Chunking optimisation tests several chunk sizes and overlaps against questions whose answers are known spans, and picks the setting where the top chunk most often contains the whole answer.',
    keywords: ['chunking optimisation', 'grid search', 'chunk size', 'overlap', 'hit rate', 'answer span'],
    goals: ['Design a chunking experiment', 'Measure whether retrieved chunks contain the full answer', 'Read the size versus hit-rate trade-off', 'Choose a setting with evidence'],
    what: 'Chunking settings are tuned like any other parameter. Write questions whose **answer span** (the exact words needed) is known. For each **chunk size** and **overlap**, re-chunk, re-index, retrieve the top chunk for each question and check whether it **contains the whole span** (hit rate). Too-small chunks split answers and lose context; too-large chunks dilute matches and cost prompt space. Pick the smallest setting with a high hit rate, then confirm with end-to-end answer quality.',
    why: 'Chunking is one of the highest-impact and least-measured settings in RAG. A short grid search often beats intuition.',
    analogy: 'Testing which box size ships your products best: too small and items do not fit, too large and you pay for air. Try a few sizes on real orders.',
    steps: [
      S('Questions with answer spans', 'SETUP', 'Six questions about a handbook, each with the exact words a correct chunk must contain.', {
        ents: {
          t: tbl(0, 0, ['question', 'answer span'], [['how many days of paid leave', '27 days per year'], ['when does unused leave expire', 'expires on 31 March'], ['expense approval limit', 'above 500 EUR need director approval'], ['office opening time', 'opens at 8:00']], { title: 'labelled spans (excerpt)' }),
        },
      }, { hud: [['Questions', '6']] }),
      S('Grid of settings', 'GRID', 'Six combinations of size and overlap. Each is re-chunked and re-indexed, then the top chunk is checked for the span.', {
        ents: {
          t: null,
          bb: bars(0, 0, [{ l: '6 / 0', v: 0.17, vl: '0.17', c: 'r' }, { l: '6 / 3', v: 0.17, vl: '0.17', c: 'r' }, { l: '12 / 0', v: 0.67, vl: '0.67', c: 'o' }, { l: '12 / 4', v: 0.67, vl: '0.67', c: 'o' }, { l: '24 / 0', v: 0.67, vl: '0.67', c: 'o' }, { l: '24 / 8', v: 0.83, vl: '0.83', c: 'g' }], { title: 'hit@1 by size / overlap (words)', max: 1, w: 520 }),
        },
      }, { hud: [['Best', '24 / 8']] }),
      S('Read the pattern', 'PATTERN', 'Tiny chunks cannot hold multi-word answers. Larger chunks with overlap keep answers whole. Beyond some size, gains stop and prompts get longer.', {
        ents: {
          bb: null,
          p: plot(0, 0, { w: 400, h: 240, xr: [0, 30], yr: [0, 1], title: 'hit@1 vs chunk size (overlap 0)', xl: 'words per chunk', items: [
            curve([[6, 0.17], [12, 0.67], [24, 0.67]], { c: 'b' }), pts([[6, 0.17], [12, 0.67], [24, 0.67]], { c: 'b', r: 5 }),
            pts([[24, 0.83]], { c: 'g', r: 6 }), label([21, 0.92], 'with overlap 8', { c: 'g' }),
          ] }),
        },
      }, { hud: [['Plateau', 'past ~12 words here']] }),
      S('Confirm end to end', 'CONFIRM', 'Pick the candidate, then check final answer quality and cost, because a bigger chunk uses more of the prompt.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['check', 'why'], [['hit rate on held-out questions', 'avoid overfitting'], ['answer accuracy', 'the real goal'], ['tokens per prompt', 'cost and latency']], { title: 'before switching' }),
        },
      }, { hud: [['Decide', 'with evidence']] }),
    ],
    examples: [
      'Running a nightly grid over three chunk sizes on 150 labelled questions after the handbook doubles in size.',
      'Discovering that heading-based chunks beat fixed windows for a policy manual by 12 points of hit rate.',
      'Choosing a smaller chunk size than the best-scoring one because it halves prompt cost with a 1-point loss.',
    ],
    code: { lang: 'python', title: 'grid search over chunk size and overlap', src: `
# Chunking optimisation: try several chunk sizes and overlaps, measure how often the top chunk contains the answer.
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
text = ("New staff complete onboarding in their first week. Laptops are issued by IT on day one. "
        "Paid leave is 27 days per year for full-time staff. Unused leave expires on 31 March. "
        "Expense claims above 500 EUR need director approval. Claims are paid with the next salary. "
        "Remote work is allowed two days per week. The office opens at 8:00 and closes at 19:00. "
        "Parking permits are requested through the facilities portal. Visitors must be signed in at reception.").split()
qa = [("how many days of paid leave", "27 days per year"), ("when does unused leave expire", "expires on 31 March"),
      ("expense approval limit", "above 500 EUR need director approval"), ("how many remote days", "two days per week"),
      ("office opening time", "opens at 8:00"), ("where to get a parking permit", "through the facilities portal")]

def chunks(words, size, overlap):
    step = size - overlap
    return [" ".join(words[i:i + size]) for i in range(0, max(len(words) - overlap, 1), step)]

print("size overlap chunks  hit@1")
for size, overlap in [(6, 0), (6, 3), (12, 0), (12, 4), (24, 0), (24, 8)]:
    C = chunks(text, size, overlap)
    v = TfidfVectorizer().fit(C); M = v.transform(C)
    hits = [ans in C[int(np.argmax(cosine_similarity(v.transform([q]), M)))] for q, ans in qa]
    print(f"{size:4} {overlap:7} {len(C):6}  {np.mean(hits):.2f}")`, caption: 'Output: 6-word chunks hit 0.17, 12-word chunks 0.67, 24-word chunks 0.67, and 24 with overlap 8 reaches 0.83. Sizes are in words on a tiny handbook; real tuning uses tokens and many more questions.' },
    details: [
      'Re-embedding for every setting costs time and money; run grids on a representative sample of documents.',
      'Include structure-aware strategies (by heading, by list item) in the comparison, not only window sizes.',
      'Different document types may deserve different chunking settings.',
    ],
    myths: [
      ['"Use the default chunk size from a tutorial."', 'Defaults are starting points; your documents and questions decide.'],
      ['"Bigger chunks are always safer."', 'They dilute matches and inflate prompts; hit rate plateaus while cost keeps rising.'],
    ],
    recap: ['Label answer spans, grid over size and overlap.', 'Measure whether the top chunk contains the whole answer.', 'Confirm with answer quality and cost before switching.'],
    quiz: [
      Q('Why do 6-word chunks score poorly in this experiment?', ['They are too fast', 'Many answers are longer than the chunk or cross a boundary, so no chunk holds them whole', 'TF-IDF cannot read them', 'They have no overlap'], 1, 'An answer span cannot be contained in a chunk shorter than itself or split across two chunks.'),
      Q('Two settings have equal hit rate. Which should you usually choose?', ['The larger chunks', 'The smaller chunks, which use less prompt space', 'Either, cost is irrelevant', 'Neither'], 1, 'With equal quality, smaller chunks reduce token cost and leave room for more evidence.'),
    ],
    refs: ['anthropic-contextual-retrieval', 'rag-survey', 'beir-paper'],
  },
  {
    id: 'p8-6-embedding-model-selection', minutes: 9, level: 'Intermediate',
    summary: 'Select an embedding model by testing shortlisted candidates on your own labelled questions and weighing recall against dimensions, latency, price, languages and hosting constraints.',
    keywords: ['embedding model selection', 'benchmark', 'mteb', 'recall', 'latency', 'cost'],
    goals: ['Shortlist candidates from public benchmarks', 'Evaluate them on your own data', 'Weigh quality against dimension, speed and cost', 'Plan the switch'],
    what: 'Public leaderboards such as **MTEB** give a **shortlist**, but rank models on general datasets. Your decision should use **your data**: run each candidate over the same labelled questions and compare **recall@k** and **MRR**, plus practical factors: **dimension** (storage), **latency** and **price** per million tokens, maximum **input length**, **languages**, licence and whether it can run **self-hosted**. Switching models means re-embedding everything into a new collection, so choose with care and keep the evaluation harness for the next upgrade.',
    why: 'A model that tops a leaderboard can lose on your domain jargon, and a slightly better model can double storage costs. Measuring on your data avoids both mistakes.',
    analogy: 'Choosing running shoes: reviews narrow the options, but you still try them on your own feet, on your own route.',
    steps: [
      S('Shortlist', 'SHORTLIST', 'Start from benchmarks and constraints: languages, hosting, budget. Keep two to four candidates.', {
        ents: {
          k: toks(0, 0, [{ t: 'benchmark scores', c: 'b' }, { t: 'languages', c: 'g' }, { t: 'hosting rules', c: 'o' }, { t: 'price', c: 'p' }], { title: 'filters for the shortlist' }),
        },
      }, { hud: [['Candidates', '3']] }),
      S('Test on your questions', 'EVALUATE', 'Three stand-in models on eight support questions. The smallest scores worst; the two larger ones tie at recall@1.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['candidate', 'dims', 'recall@1', 'recall@3'], [['A (word tf-idf)', '45', '0.75', '1.00'], ['B (char n-grams)', '607', '0.75', '0.88'], ['C (hashing)', '32', '0.50', '0.75']], { title: 'your data, same questions', hl: { r: 0 } }),
        },
      }, { hud: [['Pick', 'A']] }),
      S('Weigh the costs', 'COST', 'B needs 13 times the storage of A for no gain here. Quality per byte matters at scale.', {
        ents: {
          t: null,
          bb: bars(0, 0, [{ l: 'A', v: 45, vl: '45 dims', c: 'g' }, { l: 'B', v: 607, vl: '607 dims', c: 'o' }, { l: 'C', v: 32, vl: '32 dims', c: 'b' }], { title: 'vector size per chunk', max: 650 }),
        },
      }, { hud: [['Storage', 'scales with dims']] }),
      S('Plan the switch', 'MIGRATE', 'Embed into a new collection, compare on the test set and live samples, then move the alias.', {
        ents: {
          bb: null,
          o: db(...xy(-220, 0), { label: 'docs_modelA_v1', color: 'blue' }),
          n: db(...xy(220, 0), { label: 'docs_modelB_v1', color: 'green' }),
          h: srv(...xy(0, -150), { label: 'eval harness', color: 'purple' }),
        },
        links: { ho: ln('h', 'o', { label: 'score' }), hn: ln('h', 'n', { label: 'score' }) },
      }, { hud: [['Then', 'alias switch']], events: [pk('ho', 'test set', { c: 'request' }), pk('hn', 'test set', { c: 'request' })] }),
    ],
    examples: [
      'A legal team choosing a smaller domain-tuned model over a top general model after it won on their contract questions.',
      'Picking a multilingual model because a third of questions arrive in Spanish.',
      'Rejecting an API-only model because documents may not leave the company network.',
    ],
    code: { lang: 'python', title: 'compare candidates on your own questions', src: `
# Choosing an embedding model: compare candidates on your own labelled questions and on cost, not on reputation.
import time, numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer, HashingVectorizer
from sklearn.decomposition import TruncatedSVD
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import Normalizer

docs = ["A refund is possible within 30 days of purchase.", "Return items in their original packaging.",
        "Shipping takes 3 to 5 business days.", "The warranty covers hardware faults for 2 years.",
        "Support is open on weekdays from 9 to 17.", "Reset your password from the sign-in page.",
        "Invoices are emailed on the first of the month.", "Change your plan in account settings."]
qs = [("money back within a month", 0), ("delivery time", 2), ("hardware broken", 3), ("support opening hours", 4),
      ("forgot password", 5), ("when do invoices arrive", 6), ("upgrade my plan", 7), ("returning an item", 1)]

candidates = {  # stand-ins for real embedding models, with different sizes
    "model A (word tf-idf)": TfidfVectorizer(),
    "model B (char n-grams)": TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4)),
    "model C (hashing)": HashingVectorizer(n_features=32, alternate_sign=False),
}
print(f"{'candidate':24} dims  recall@1  recall@3  ms/query")
for name, m in candidates.items():
    pipe = make_pipeline(m, Normalizer()).fit(docs); D = pipe.transform(docs)
    t = time.perf_counter(); ranks = []
    for q, gold in qs:
        s = (D @ pipe.transform([q]).T).toarray().ravel() if hasattr(D, "toarray") else D @ pipe.transform([q])[0]
        ranks.append(list(np.argsort(-s)).index(gold) + 1)
    ms = (time.perf_counter() - t) * 1000 / len(qs)
    print(f"{name:24} {D.shape[1]:4}  {np.mean([r <= 1 for r in ranks]):8.2f}  {np.mean([r <= 3 for r in ranks]):8.2f}  {ms:8.2f}")`, caption: 'Output: A (45 dims) recall@1 0.75 and recall@3 1.00; B (607 dims) 0.75 and 0.88; C (32 dims) 0.50 and 0.75; query times under 1 ms on the test machine. scikit-learn vectorisers stand in for real embedding models so the comparison runs offline; the method is what transfers.' },
    details: [
      'Test with real query lengths and real chunk lengths; some models degrade on long inputs.',
      'Include a BM25 baseline; if a model barely beats it, hybrid search may matter more than the model choice.',
      'Re-run the comparison periodically: new models appear often and prices change.',
    ],
    myths: [
      ['"The leaderboard winner is the right choice."', 'It is a candidate. Your data, constraints and costs decide.'],
      ['"Bigger dimension means better."', 'Here the largest model did not win; quality and size are only loosely linked.'],
    ],
    recap: ['Shortlist from benchmarks and constraints.', 'Evaluate on your own labelled questions.', 'Weigh recall against size, speed, price and hosting.'],
    quiz: [
      Q('Two models have the same recall on your data. One uses 4x the dimensions. Which do you prefer?', ['The larger one', 'The smaller one, for lower storage and faster search', 'Neither', 'Whichever is newer'], 1, 'Equal quality at a quarter of the storage and compute is the better trade.'),
      Q('What does switching embedding models require?', ['Nothing', 'Re-embedding all documents into a new collection', 'Changing the LLM', 'Deleting the test set'], 1, 'Vectors from different models are incompatible, so the whole corpus must be embedded again.'),
    ],
    refs: ['mteb', 'claude-embeddings', 'beir-paper'],
    status: 'evolving',
  },
  {
    id: 'p8-6-reranking-optimization', minutes: 9, level: 'Intermediate',
    summary: 'Reranking optimisation chooses how many first-stage candidates to rerank and which reranker to use, trading recall in the final top results against added latency and cost.',
    keywords: ['rerank depth', 'latency budget', 'recall@5', 'candidate pool', 'cost trade-off', 'reranker choice'],
    goals: ['Explain rerank depth', 'Measure recall gains as depth grows', 'Fit depth to a latency budget', 'Compare reranker options'],
    what: '**Rerank depth** is how many first-stage candidates are sent to the reranker. A reranker can only promote passages it sees, so deeper pools raise the chance the right passage reaches the final top 5, while **latency** and **cost** grow roughly linearly with depth. Gains flatten once the pool covers where relevant passages usually rank. Optimisation means measuring **recall@5 after reranking** at several depths, then choosing the smallest depth that meets your quality target within the **latency budget**. Compare reranker models too: larger cross-encoders or LLM rerankers are more accurate and slower.',
    why: 'Reranking too few candidates wastes the reranker; reranking too many adds hundreds of milliseconds for no gain.',
    analogy: 'Deciding how many applicants to interview: interviewing more finds better people, up to the point where extra interviews rarely change the hire.',
    steps: [
      S('Where relevant passages rank', 'DISTRIBUTION', 'In the first stage, the relevant passage is often near the top but sometimes deep in the list.', {
        ents: {
          p: plot(0, 0, { w: 400, h: 240, xr: [0, 60], yr: [0, 0.14], title: 'first-stage rank of the relevant passage (simulated)', xl: 'rank', items: [
            curve(Array.from({ length: 60 }, (_, i) => [i + 1, Math.round(0.12 * Math.pow(0.88, i) * 1000) / 1000]), { c: 'b' }),
            vl(5, { c: 'r' }), label([9, 0.13], 'top 5', { c: 'r' }),
          ] }),
        },
      }, { hud: [['In top 5', '47%']] }),
      S('Depth vs recall', 'DEPTH', 'Assuming the reranker lifts any relevant passage it sees into the top 5, recall@5 rises with depth and flattens around 50.', {
        ents: {
          p: null,
          bb: bars(0, 0, [{ l: 'no rerank', v: 0.47, vl: '0.47', c: 's' }, { l: 'depth 10', v: 0.72, vl: '0.72', c: 'b' }, { l: 'depth 20', v: 0.92, vl: '0.92', c: 'b' }, { l: 'depth 50', v: 1.0, vl: '1.00', c: 'g' }, { l: 'depth 100', v: 1.0, vl: '1.00', c: 'g' }], { title: 'recall@5 after reranking (simulated)', max: 1.05, w: 520 }),
        },
      }, { hud: [['Plateau', 'depth 50']] }),
      S('Depth vs latency', 'COST', 'At an assumed 2 ms per candidate, depth 20 adds 40 ms and depth 100 adds 200 ms with no extra recall.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['depth', 'recall@5', 'added ms'], [['5', '0.47', '10'], ['10', '0.72', '20'], ['20', '0.92', '40'], ['50', '1.00', '100'], ['100', '1.00', '200']], { title: 'trade-off table', hl: { r: 2 } }),
        },
      }, { hud: [['Budget 50 ms', 'depth 20']] }),
      S('Choose the reranker too', 'MODEL', 'Smaller rerankers allow deeper pools in the same budget; larger ones are more precise per candidate.', {
        ents: {
          t: null,
          c: tbl(0, 0, ['reranker', 'precision', 'speed'], [['small cross-encoder', 'good', 'fast'], ['large cross-encoder', 'better', 'slower'], ['LLM as reranker', 'often best', 'slowest, costly']], { title: 'reranker options (typical)' }),
        },
      }, { hud: [['Measure', 'on your data']] }),
    ],
    examples: [
      'Setting depth to 30 after measurements show no recall gain beyond it on 400 test questions.',
      'Switching to a smaller reranker so depth can rise from 20 to 50 within a 60 ms budget.',
      'Skipping reranking for exact-ID queries detected by a regex, saving latency where BM25 is already precise.',
    ],
    code: { lang: 'python', title: 'simulate depth vs recall and latency', src: `
# How many candidates to rerank? More depth finds more relevant passages but costs latency.
# Simulation: the first stage places the relevant passage at a random depth (skewed towards the top),
# and the reranker is assumed to lift it into the top 5 whenever it is among the reranked candidates.
import numpy as np
rng = np.random.default_rng(0)
first_rank = np.minimum(rng.geometric(p=0.12, size=5000), 500)          # rank of the relevant passage
MS_PER_CANDIDATE = 2.0                                                   # assumed reranker cost
print("rerank depth  recall@5 before  recall@5 after  added ms")
for depth in (5, 10, 20, 50, 100):
    before = np.mean(first_rank <= 5); after = np.mean(first_rank <= depth)
    print(f"{depth:12}  {before:15.2f}  {after:14.2f}  {depth * MS_PER_CANDIDATE:8.0f}")`, caption: 'Output: recall@5 is 0.47 without reranking, then 0.72, 0.92 and 1.00 at depths 10, 20 and 50 (100 adds nothing), with added latency of 20, 40, 100 and 200 ms. The rank distribution and the perfect reranker are simulation assumptions; measure real rerankers on your data.' },
    details: [
      'Rerank latency also depends on passage length, batch size and hardware; benchmark in your serving setup.',
      'Real rerankers are not perfect; measured recall@5 after reranking will sit below the "in pool" ceiling shown here.',
      'Caching reranker scores for repeated queries can cut cost for popular questions.',
    ],
    myths: [
      ['"Rerank as many candidates as possible."', 'Beyond the depth where relevant passages appear, extra candidates only add latency.'],
      ['"The reranker fixes first-stage misses."', 'It cannot promote a passage outside the pool. Depth and first-stage recall set the ceiling.'],
    ],
    recap: ['Depth = candidates sent to the reranker.', 'Recall rises then plateaus; latency grows linearly.', 'Pick the smallest depth that meets quality within budget.'],
    quiz: [
      Q('What sets the upper limit on recall@5 after reranking?', ['The LLM', 'Whether the relevant passage is within the reranked pool', 'Chunk overlap only', 'The UI'], 1, 'A reranker can only reorder what it is given, so the pool must contain the relevant passage.'),
      Q('Recall stops improving after depth 50. Why not use depth 100?', ['It is illegal', 'It doubles reranking latency and cost with no quality gain', 'It lowers recall', 'Rerankers cannot handle 100'], 1, 'Extra candidates add proportional latency and cost without finding more relevant passages.'),
    ],
    refs: ['monobert-paper', 'sbert-cross-encoder', 'colbert-paper'],
  },
  {
    id: 'p8-6-context-relevance', minutes: 8, level: 'Intermediate',
    summary: 'Context relevance measures how much of the retrieved context actually helps answer the question. Precision@k falls as k grows while recall rises; the right k balances the two.',
    keywords: ['context relevance', 'context precision', 'precision@k', 'recall@k', 'noise', 'choosing k'],
    goals: ['Define context precision and context recall', 'Compute precision@k and recall@k', 'Choose k from the trade-off', 'Reduce irrelevant context'],
    what: '**Context relevance** asks: of the chunks we put in the prompt, how many are relevant? **Precision@k** is relevant chunks in the top k divided by k. **Recall@k** is relevant chunks in the top k divided by all relevant chunks. Increasing k raises recall (less missing evidence) but lowers precision (more noise), and noise can distract the model and costs tokens. RAG evaluation tools often call these **context precision** and **context recall**, and can estimate them with an LLM judge when human labels are missing.',
    why: 'Irrelevant chunks are not harmless: they cost money, slow responses and can pull the model towards wrong answers. Measuring relevance tells you when to cut.',
    analogy: 'Packing for a trip: bring too little and you miss something you need; bring everything and you cannot find anything in the suitcase.',
    steps: [
      S('Ranked results with labels', 'LABELS', 'Ten retrieved chunks; three are relevant (c7, c9, c1), at ranks 1, 3 and 5.', {
        ents: {
          k: toks(0, 0, [{ t: 'c7', c: 'g' }, { t: 'c2', c: 's' }, { t: 'c9', c: 'g' }, { t: 'c4', c: 's' }, { t: 'c1', c: 'g' }, { t: 'c8', c: 's' }, { t: 'c3', c: 's' }, { t: 'c6', c: 's' }, { t: 'c5', c: 's' }, { t: 'c0', c: 's' }], { title: 'ranked chunks (green = relevant)' }),
        },
      }, { hud: [['Relevant', '3 of 10']] }),
      S('Precision and recall by k', 'TRADE-OFF', 'At k = 1 precision is 1.00 but recall only 0.33. At k = 5 recall reaches 1.00 with precision 0.60. At k = 10 precision halves again.', {
        ents: {
          k: null,
          p: plot(0, 0, { w: 400, h: 260, xr: [0, 11], yr: [0, 1.05], title: 'precision@k and recall@k', xl: 'k', items: [
            curve([[1, 1.0], [3, 0.67], [5, 0.6], [10, 0.3]], { c: 'o' }), pts([[1, 1.0], [3, 0.67], [5, 0.6], [10, 0.3]], { c: 'o', r: 4 }),
            curve([[1, 0.33], [3, 0.67], [5, 1.0], [10, 1.0]], { c: 'b' }), pts([[1, 0.33], [3, 0.67], [5, 1.0], [10, 1.0]], { c: 'b', r: 4 }),
            label([8.5, 0.38], 'precision', { c: 'o' }), label([8.5, 0.92], 'recall', { c: 'b' }),
          ] }),
        },
      }, { hud: [['Balance', 'k = 5']] }),
      S('Choose k', 'DECIDE', 'k = 5 captures all relevant chunks with 40 percent noise. k = 10 adds only noise.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['k', 'precision@k', 'recall@k'], [['1', '1.00', '0.33'], ['3', '0.67', '0.67'], ['5', '0.60', '1.00'], ['10', '0.30', '1.00']], { title: 'one question', hl: { r: 2 } }),
        },
      }, { hud: [['Chosen', 'k = 5']] }),
      S('Raise precision', 'IMPROVE', 'Reranking, score floors and filters remove noise so a larger k can be used safely.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'rerank', c: 'p' }, { t: 'score floor', c: 'b' }, { t: 'metadata filters', c: 'g' }, { t: 'dedupe', c: 'o' }], { title: 'ways to cut noise' }),
        },
      }, { hud: [['Goal', 'high recall, low noise']] }),
    ],
    examples: [
      'Lowering k from 10 to 5 after measuring that recall@5 already equals recall@10 on the test set.',
      'Using an LLM judge to label chunk relevance for 500 logged questions, then reviewing a sample by hand.',
      'Adding a reranker so k = 8 keeps high recall with precision comparable to k = 4 before.',
    ],
    code: { lang: 'python', title: 'precision@k and recall@k', src: `
# Context relevance: how much of what we put in the prompt is actually relevant, as k grows.
import numpy as np
retrieved = ["c7", "c2", "c9", "c4", "c1", "c8", "c3", "c6", "c5", "c0"]     # ranked results for one question
relevant = {"c7", "c9", "c1"}                                               # judged relevant chunks
print(" k  precision@k  recall@k")
for k in (1, 3, 5, 10):
    top = retrieved[:k]; hit = len(set(top) & relevant)
    print(f"{k:2}  {hit / k:11.2f}  {hit / len(relevant):8.2f}")`, caption: 'Output: k = 1 gives precision 1.00 and recall 0.33; k = 3 gives 0.67 and 0.67; k = 5 gives 0.60 and 1.00; k = 10 gives 0.30 and 1.00. Average these over many questions before choosing k.' },
    details: [
      'Average precision@k and recall@k over the whole test set; a single question is only an illustration.',
      'LLM-judged relevance scales labelling but should be spot-checked against human judgements.',
      'Different question types may need different k; adaptive k based on score gaps is a common refinement.',
    ],
    myths: [
      ['"More context can only help the model."', 'Irrelevant context costs tokens and can distract the model into wrong answers.'],
      ['"Precision does not matter if recall is perfect."', 'Noise still affects answer quality, cost and latency.'],
    ],
    recap: ['Precision@k: share of retrieved chunks that are relevant.', 'Recall@k: share of relevant chunks retrieved.', 'Choose k at the balance; cut noise with reranking and filters.'],
    quiz: [
      Q('Top 4 results contain 2 relevant chunks out of 2 relevant in total. What are precision@4 and recall@4?', ['0.5 and 1.0', '1.0 and 0.5', '0.25 and 0.5', '2 and 4'], 0, 'Precision is 2 relevant / 4 retrieved = 0.5; recall is 2 found / 2 relevant = 1.0.'),
      Q('As k increases, what usually happens?', ['Precision rises, recall falls', 'Recall rises or stays, precision tends to fall', 'Both always rise', 'Nothing'], 1, 'More results can only add relevant chunks (recall up) but usually add irrelevant ones too (precision down).'),
    ],
    refs: ['ir-book', 'rag-survey', 'lost-in-middle'],
  },
  {
    id: 'p8-6-retrieval-failure-analysis', minutes: 9, level: 'Intermediate',
    summary: 'Retrieval failure analysis sorts failed questions by where the right chunk was lost: never indexed, filtered out, vocabulary mismatch, ranked too low, or retrieved but misused. Each cause has a different fix.',
    keywords: ['failure analysis', 'error analysis', 'root cause', 'vocabulary mismatch', 'ranking', 'debugging rag'],
    goals: ['Collect failed questions with diagnostic fields', 'Classify each failure by pipeline stage', 'Map each failure type to a fix', 'Prioritise fixes by frequency'],
    what: 'For each failed question, trace the gold chunk through the pipeline. **Not indexed**: ingestion or extraction lost it. **Filtered out**: a permission, date or metadata filter removed it. **Vocabulary mismatch**: it was never retrieved and shares no words with the query. **Ranked too low**: it was retrieved but below the cut-off k. **Retrieved but answer wrong**: retrieval worked; generation failed. Counting causes tells you whether to fix ingestion, filters, query rewriting, ranking or prompts first.',
    why: 'RAG teams often tune the wrong stage. A simple tally of failure causes points effort at the bottleneck.',
    analogy: 'A parcel company tracing lost parcels: never picked up, stuck at customs, sent to the wrong city, or delivered but signed for by the wrong person. Each needs a different fix.',
    steps: [
      S('Trace each failure', 'TRACE', 'For each failed question, check: is the gold chunk indexed? Was it filtered? Where did it rank? Did the answer use it?', {
        ents: {
          a: srv(...xy(-330, 0), { label: 'indexed?', color: 'blue' }),
          b: srv(...xy(-110, 0), { label: 'filtered?', color: 'orange' }),
          c: srv(...xy(110, 0), { label: 'rank?', color: 'purple' }),
          d: srv(...xy(330, 0), { label: 'used?', color: 'green' }),
        },
        links: { ab: ln('a', 'b'), bc: ln('b', 'c'), cd: ln('c', 'd') },
      }, { hud: [['Checks', '4 stages']], events: [pk('ab', 'gold chunk', { c: 'message' }), pk('bc', 'gold chunk', { c: 'message' }), pk('cd', 'gold chunk', { c: 'message' })] }),
      S('Tally the causes', 'COUNT', 'Seven failed questions: two vocabulary mismatches, two ranked too low, and one each of not indexed, filtered, and wrong answer.', {
        ents: {
          a: null, b: null, c: null, d: null,
          bb: bars(0, 0, [{ l: 'vocabulary mismatch', v: 2, vl: '2', c: 'p' }, { l: 'ranked too low', v: 2, vl: '2', c: 'b' }, { l: 'not indexed', v: 1, vl: '1', c: 'o' }, { l: 'filtered (acl)', v: 1, vl: '1', c: 'r' }, { l: 'answer wrong', v: 1, vl: '1', c: 'g' }], { title: 'failure causes', max: 2.5, w: 520 }),
        },
      }, { hud: [['Failures', '7']] }),
      S('Map causes to fixes', 'FIXES', 'Each cause points at a different stage and a different remedy.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['cause', 'fix'], [['not indexed', 'repair ingestion or extraction'], ['filtered', 'check filter logic or permissions'], ['vocabulary mismatch', 'query rewriting, hybrid search'], ['ranked too low', 'reranking, chunking, k'], ['answer wrong', 'prompt, model, citations']], { title: 'cause to fix' }),
        },
      }, { hud: [['Prioritise', 'most frequent']] }),
      S('Close the loop', 'LOOP', 'Fix the biggest cause, add the failed questions to the test set, re-run the metrics, repeat.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'collect failures', c: 'r' }, { t: 'classify', c: 'o' }, { t: 'fix top cause', c: 'b' }, { t: 're-measure', c: 'g' }], { title: 'improvement loop' }),
        },
      }, { hud: [['Repeat', 'weekly']] }),
    ],
    examples: [
      'Discovering a third of failures come from scanned PDFs with no text, fixed by adding OCR.',
      'Finding acronym queries (PTO, WFH) never match spelled-out documents, fixed with query expansion.',
      'Seeing correct chunks at ranks 6 to 15 for many failures, fixed by adding a reranker.',
    ],
    code: { lang: 'python', title: 'classify failures by pipeline stage', src: `
# Retrieval failure analysis: classify each failed question by where the right chunk was lost.
from collections import Counter
log = [  # one record per failed question from an evaluation run
    {"q": "parental leave Germany", "gold_indexed": False},
    {"q": "PTO carry over", "gold_indexed": True, "rank_first_stage": None, "query_terms_in_gold": 0},
    {"q": "expense limit for directors", "gold_indexed": True, "rank_first_stage": 14, "query_terms_in_gold": 3},
    {"q": "laptop refresh cycle", "gold_indexed": True, "rank_first_stage": 3, "filtered_by": "acl"},
    {"q": "bike lease scheme", "gold_indexed": True, "rank_first_stage": 2, "answer_wrong": True},
    {"q": "car allowance", "gold_indexed": True, "rank_first_stage": 22, "query_terms_in_gold": 1},
    {"q": "WFH stipend", "gold_indexed": True, "rank_first_stage": None, "query_terms_in_gold": 0},
]
def classify(r, k=5):
    if not r["gold_indexed"]: return "not indexed (ingestion)"
    if r.get("filtered_by"): return f"removed by filter ({r['filtered_by']})"
    if r.get("rank_first_stage") is None:
        return "vocabulary mismatch (rewrite / hybrid)" if r.get("query_terms_in_gold") == 0 else "not retrieved"
    if r["rank_first_stage"] > k: return "ranked too low (rerank / tune)"
    if r.get("answer_wrong"): return "retrieved but answer wrong (generation)"
    return "other"
for cause, n in Counter(classify(r) for r in log).most_common(): print(f"{n}  {cause}")`, caption: 'Output: 2 vocabulary mismatch, 2 ranked too low, 1 not indexed, 1 removed by filter (acl), 1 retrieved but answer wrong. The log fields would come from your evaluation runs and retrieval logs.' },
    details: [
      'Log retrieved ids, scores, filters applied and the final prompt for every request so failures can be traced later.',
      'Sample both reported failures and random traffic; complaints over-represent some failure types.',
      'Some failures are unanswerable questions; route them to "not found" behaviour instead of tuning retrieval.',
    ],
    myths: [
      ['"Bad answers mean we need a better LLM."', 'Failure analysis often shows the right text never reached the model.'],
      ['"One fix will solve retrieval."', 'Failures have several causes; tackle them in order of frequency and re-measure.'],
    ],
    recap: ['Trace each failure: indexed, filtered, ranked, used.', 'Count causes and fix the most frequent first.', 'Add failures to the test set and re-measure.'],
    quiz: [
      Q('The gold chunk is in the index but ranks 18th with k = 5. What kind of failure is this?', ['Not indexed', 'Ranked too low', 'Filtered out', 'Generation failure'], 1, 'It was retrieved but below the cut-off, so ranking improvements or a larger k are the fixes.'),
      Q('The right chunk reached the prompt but the answer was wrong. Which stage should you look at?', ['Ingestion', 'Generation: prompt, model or citation checks', 'Chunking only', 'Vector index'], 1, 'Retrieval succeeded, so the problem lies in how the model used the context.'),
    ],
    refs: ['rag-survey', 'anthropic-contextual-retrieval', 'beir-paper'],
  },
];
