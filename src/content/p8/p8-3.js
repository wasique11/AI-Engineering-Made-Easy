// Phase 8, section 3: Embeddings
import { Q, S, bars, card, db, doc, ln, pk, pulse, srv, toks, tbl, plot, mx, xy, note, pts, label, vec, curve, vl } from '../../engine/kit.js';

export default [
  {
    id: 'p8-3-embedding-models', minutes: 10, level: 'Beginner',
    summary: 'An embedding model turns text (or images) into a vector so that texts with similar meaning get nearby vectors. It is trained on large amounts of paired data and is chosen separately from the chat model.',
    keywords: ['embedding model', 'text embeddings', 'bi-encoder', 'sentence embeddings', 'mteb', 'dense retrieval'],
    goals: ['Explain what an embedding model does', 'See why learned embeddings match synonyms that word overlap misses', 'Know how embedding models are trained', 'Know where to compare models'],
    what: 'An **embedding model** is a neural network that reads a piece of text and outputs a fixed-length **vector**. It is trained, often with **contrastive learning**, so that related pairs (a question and its answer, two paraphrases) end up close together and unrelated pairs far apart. Because it learns from context, it can place "car" near "automobile" even though they share no letters. Embedding models are **separate** from generative LLMs: smaller, cheaper, and used only to encode. Public leaderboards such as **MTEB** compare models across many retrieval and similarity tasks.',
    why: 'Keyword search fails when users and documents use different words. Embeddings let retrieval match meaning, which is the core of dense retrieval in RAG.',
    analogy: 'A well-travelled librarian who has read so much that they know "automobile repair" and "car mechanic" belong on the same shelf, even though the titles share no words.',
    steps: [
      S('Text in, vector out', 'ENCODE', 'The same model encodes documents and queries into vectors of the same length.', {
        ents: {
          t: card(-280, 0, 'text', ['"automobile repair"'], { tone: 'paper' }),
          m: srv(...xy(0, 0), { label: 'embedding model', color: 'purple' }),
          v: toks(290, 0, [{ t: '0.12', c: 'p' }, { t: '-0.40', c: 'p' }, { t: '0.33', c: 'p' }, { t: '...', c: 's' }], { title: 'vector' }),
        },
        links: { tm: ln('t', 'm'), mv: ln('m', 'v') },
      }, { hud: [['Output', 'fixed length']], events: [pk('tm', 'text', { c: 'request' }), pk('mv', 'vector', { c: 'message' })] }),
      S('Word match vs learned meaning', 'COMPARE', 'Word overlap gives "doctor" and "physician" a similarity of 0. A model trained on text where both appear with hospital, patient and clinic scores them 1.00.', {
        ents: {
          t: null, m: null, v: null,
          b: bars(0, 0, [{ l: 'car / automobile: words', v: 0.5, vl: '0.50', c: 'o' }, { l: 'car / automobile: learned', v: 1.0, vl: '1.00', c: 'p' }, { l: 'doctor / physician: words', v: 0.01, vl: '0.00', c: 'o' }, { l: 'doctor / physician: learned', v: 1.0, vl: '1.00', c: 'p' }], { title: 'cosine similarity (toy model)', max: 1.1, w: 520 }),
        },
      }, { hud: [['Learned', 'from context']] }),
      S('How they are trained', 'CONTRASTIVE', 'Training pulls matching pairs together and pushes non-matching pairs apart, over millions of examples.', {
        ents: {
          b: null,
          p: plot(0, 0, { w: 360, h: 260, xr: [-1.2, 1.2], yr: [-1.2, 1.2], title: 'pairs in vector space', items: [
            pts([[0.7, 0.6], [0.8, 0.5]], { c: 'g', r: 6 }), label([0.75, 0.8], 'question + answer', { c: 'g' }),
            pts([[-0.7, -0.5]], { c: 'r', r: 6 }), label([-0.7, -0.75], 'unrelated', { c: 'r' }),
          ] }),
        },
      }, { hud: [['Goal', 'close if related']] }),
      S('Choose a model', 'CHOOSE', 'Compare candidates on your own data; leaderboards are a starting point, not a verdict.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['question', 'why it matters'], [['languages covered?', 'multilingual users'], ['max input length?', 'long chunks get cut'], ['dimension and price?', 'storage and cost'], ['hosted or self-run?', 'privacy, latency']], { title: 'selection checklist' }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'A help centre switches from keyword search to embeddings so "cannot log in" finds the "password reset" article.',
      'A multilingual model lets German questions retrieve English documentation.',
      'A team runs an open-source embedding model on its own servers because documents may not leave the network.',
    ],
    code: { lang: 'python', title: 'word overlap vs a model that learned from context', src: `
# Why trained embeddings beat word matching: a model that learned "car" and "automobile" appear in the same contexts.
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD
from sklearn.metrics.pairwise import cosine_similarity

corpus = [  # tiny training corpus: car and automobile share contexts, as do doctor and physician
    "car engine repair garage", "automobile engine repair garage", "car tyres garage service",
    "automobile tyres service", "doctor hospital patient clinic", "physician hospital patient clinic",
    "doctor prescription clinic", "physician prescription patient",
]
tfidf = TfidfVectorizer().fit(corpus)
lsa = TruncatedSVD(n_components=2, random_state=0).fit(tfidf.transform(corpus))

pairs = [("car repair", "automobile repair"), ("car repair", "physician visit"), ("doctor", "physician")]
print(f"{'pair':38} {'word match':>10} {'learned':>8}")
for a, b in pairs:
    va, vb = tfidf.transform([a]), tfidf.transform([b])
    word = cosine_similarity(va, vb)[0, 0]
    learned = cosine_similarity(lsa.transform(va), lsa.transform(vb))[0, 0]
    print(f"{a + ' | ' + b:38} {word:10.2f} {round(learned, 2) + 0.0:8.2f}")`, caption: 'Output: word overlap scores "doctor | physician" 0.00, while the toy learned model (LSA on 8 sentences) scores it 1.00; unrelated pairs stay at 0.00. Real embedding models are neural networks trained on far more data, but the principle is the same.' },
    details: [
      'Bi-encoders embed query and document separately, so document vectors can be precomputed. Cross-encoders read both together and are used for reranking.',
      'Some models expect a prefix or an input type (query versus document). Follow each model\'s documentation.',
      'Anthropic does not offer its own embedding model; its docs point to third-party embedding providers.',
    ],
    myths: [
      ['"The chat model makes the embeddings."', 'Embeddings usually come from a separate, smaller model trained specifically for encoding.'],
      ['"The top leaderboard model is best for me."', 'Benchmarks cover general data; your domain, language and chunk length can change the ranking.'],
    ],
    recap: ['Embedding models map text to vectors that encode meaning.', 'Trained so related texts land close together.', 'Choose by language, length, dimension, cost and your own tests.'],
    quiz: [
      Q('Why can embeddings match "doctor" with "physician"?', ['They share letters', 'The model learned they appear in similar contexts', 'Embeddings use a dictionary of synonyms only', 'They are the same token'], 1, 'Training on large text corpora teaches the model that words used in similar contexts should get similar vectors.'),
      Q('What is a sensible way to pick an embedding model?', ['Always the largest dimension', 'Shortlist from benchmarks, then test on your own questions and documents', 'Use the chat model', 'Pick randomly'], 1, 'Benchmarks narrow the choice, but your own data decides which model retrieves best for your use case.'),
    ],
    refs: ['sbert-paper', 'mteb', 'claude-embeddings', 'dpr-paper'],
    status: 'evolving',
  },
  {
    id: 'p8-3-vector-embeddings', minutes: 8, level: 'Beginner',
    summary: 'A vector embedding is a list of numbers that places a piece of content as a point in space. Similar items sit close together, so "find similar" becomes "find nearest points".',
    keywords: ['vector', 'embedding', 'vector space', 'nearest neighbour', 'unit vector', 'dimensions'],
    goals: ['Picture an embedding as a point in space', 'Read a small embedding vector', 'Find nearest neighbours by comparing vectors', 'Know that real dimensions are not human-labelled'],
    what: 'A **vector** is an ordered list of numbers, for example [0.58, 0, 0.58, 0.58]. An **embedding** is a vector produced so that its position captures meaning: items with similar meaning get vectors pointing in similar directions. **Nearest-neighbour search** finds the stored vectors closest to a query vector. In this lesson the four dimensions have human labels (animal, vehicle, small, domestic) to make the idea visible; real models learn hundreds of dimensions that do not map to single human concepts.',
    why: 'Once content is a vector, similarity search, clustering, deduplication and recommendation all reduce to simple maths on arrays.',
    analogy: 'GPS coordinates for meaning. Two cafés on the same street have nearby coordinates; two ideas with the same meaning have nearby vectors.',
    steps: [
      S('Items as vectors', 'VECTORS', 'Each word gets four numbers. Kitten and puppy score high on animal, small and domestic; truck scores high on vehicle.', {
        ents: {
          m: mx(0, 0, [[0.9, 0, 0.9, 0.9], [0.9, 0, 0.8, 0.9], [0.9, 0, 0.2, 0], [0, 0.9, 0.8, 0.3], [0, 1, 0, 0.1]], { title: 'hand-labelled vectors', rowLabels: ['kitten', 'puppy', 'wolf', 'scooter', 'truck'], colLabels: ['animal', 'vehicle', 'small', 'domestic'], dp: 1 }),
        },
      }, { hud: [['Dimensions', '4 (labelled)']] }),
      S('Points in space', 'SPACE', 'Plotting two of the dimensions shows the animals cluster apart from the vehicles.', {
        ents: {
          m: null,
          p: plot(0, 0, { w: 380, h: 280, xr: [-0.1, 1.1], yr: [-0.1, 1.1], title: 'animal (x) vs vehicle (y)', xl: 'animal', items: [
            pts([[0.9, 0], [0.88, 0.02], [0.92, 0.01]], { c: 'g', r: 6 }), label([0.85, 0.15], 'kitten, puppy, wolf', { c: 'g' }),
            pts([[0, 0.9], [0.02, 1.0]], { c: 'o', r: 6 }), label([0.25, 0.95], 'scooter, truck', { c: 'o' }),
          ] }),
        },
      }, { hud: [['Clusters', '2']] }),
      S('Nearest to "kitten"', 'SEARCH', 'Normalise each vector to length 1 and take dot products with the kitten vector. Puppy is nearest, truck is furthest.', {
        ents: {
          p: null,
          b: bars(0, 0, [{ l: 'puppy', v: 1.0, vl: '1.00', c: 'g' }, { l: 'wolf', v: 0.69, vl: '0.69', c: 'g' }, { l: 'scooter', v: 0.51, vl: '0.51', c: 'o' }, { l: 'truck', v: 0.06, vl: '0.06', c: 'o' }], { title: 'similarity to kitten', max: 1.1 }),
        },
      }, { hud: [['Nearest', 'puppy']] }),
      S('Real embeddings', 'REALITY', 'Real models output hundreds or thousands of numbers. No single number means "animal"; meaning is spread across all of them.', {
        ents: {
          b: null,
          v: toks(0, 0, [{ t: '0.013', c: 's' }, { t: '-0.072', c: 's' }, { t: '0.041', c: 's' }, { t: '... 1,021 more', c: 'p' }], { title: 'a 1,024-dimension vector (illustrative values)' }),
        },
      }, { hud: [['Dimensions', 'unlabelled']] }),
    ],
    examples: [
      'Finding support tickets similar to a new one, to suggest past solutions.',
      'Grouping thousands of survey answers into themes by clustering their vectors.',
      'Recommending articles whose vectors are near the ones a reader liked.',
    ],
    code: { lang: 'python', title: 'nearest neighbours of a toy vector', src: `
# An embedding is a list of numbers; nearby vectors mean similar things.
# These 4 dimensions are hand-labelled for teaching; real models learn hundreds of unlabelled ones.
import numpy as np
dims = ["animal", "vehicle", "small", "domestic"]
vectors = {
    "kitten":    [0.9, 0.0, 0.9, 0.9],
    "puppy":     [0.9, 0.0, 0.8, 0.9],
    "wolf":      [0.9, 0.0, 0.2, 0.0],
    "scooter":   [0.0, 0.9, 0.8, 0.3],
    "truck":     [0.0, 1.0, 0.0, 0.1],
}
names = list(vectors); M = np.array([vectors[n] for n in names])
M = M / np.linalg.norm(M, axis=1, keepdims=True)          # unit length
query = "kitten"; q = M[names.index(query)]
scores = M @ q
for i in scores.argsort()[::-1]:
    print(f"{names[i]:8} {scores[i]:.2f}  {np.round(M[i], 2)}")`, caption: 'Output: after normalising, puppy scores 1.00 against kitten (rounded from 0.996), wolf 0.69, scooter 0.51 and truck 0.06. The dimension labels are invented for teaching.' },
    details: [
      'Normalising vectors to length 1 makes the dot product equal to cosine similarity, which simplifies search.',
      'Vectors from different models are not comparable, even if they have the same length.',
      'Embeddings can encode images, audio and code too; the same nearest-neighbour idea applies.',
    ],
    myths: [
      ['"Each dimension means one human concept."', 'Learned dimensions are entangled; meaning is spread across many of them.'],
      ['"Closest vector means correct answer."', 'It means most similar under the model. Similar text can still be irrelevant or outdated.'],
    ],
    recap: ['An embedding is a list of numbers that places content in space.', 'Similar meaning means nearby vectors.', 'Search becomes finding nearest neighbours.'],
    quiz: [
      Q('What does it mean when two embeddings are close together?', ['The texts have the same length', 'The model considers their meanings similar', 'They were created on the same day', 'They share every word'], 1, 'Closeness in embedding space reflects the similarity the model learned between the contents.'),
      Q('Can you compare a vector from model A with one from model B?', ['Yes, if both have 768 numbers', 'No, each model has its own space', 'Only on Mondays', 'Only after rounding'], 1, 'Different models arrange their spaces differently, so distances between their vectors are meaningless.'),
    ],
    refs: ['word2vec-paper', 'numpy-linalg', 'sbert-docs'],
  },
  {
    id: 'p8-3-embedding-dimensions', minutes: 9, level: 'Intermediate',
    summary: 'The dimension is the length of each embedding vector. More dimensions can hold more detail but cost more memory and compute; some models are trained so vectors can be shortened with little loss.',
    keywords: ['embedding dimension', 'memory', 'float32', 'truncation', 'matryoshka', 'dimensionality reduction'],
    goals: ['Compute memory for a vector index', 'Explain the quality and cost trade-off of dimensions', 'Understand shortened (Matryoshka-style) embeddings', 'Pick a dimension for a project'],
    what: 'An embedding\'s **dimension** is how many numbers it contains (for example 384, 768, 1024 or 3072). Memory is **vectors x dimension x bytes per number**: one million 1024-dimension float32 vectors take about 4.1 GB. More dimensions can capture finer distinctions but cost storage, RAM and search time. **Matryoshka Representation Learning** trains models so the first dimensions carry the most information; such vectors can be **truncated** (keep the first 256 of 1024) and still rank neighbours well. Only truncate models that were trained for it, and re-normalise after truncating.',
    why: 'Dimension choice can multiply your infrastructure bill. Knowing the trade-off lets you choose a smaller setting when quality allows.',
    analogy: 'Photo resolution. A 50-megapixel image shows more detail than a 2-megapixel one, but for a thumbnail gallery the smaller one is enough and much cheaper to store.',
    steps: [
      S('Memory grows linearly', 'MEMORY', 'One million float32 vectors at different dimensions. Doubling the dimension doubles the memory.', {
        ents: {
          b: bars(0, 0, [{ l: '384', v: 1.54, vl: '1.54 GB', c: 'g' }, { l: '768', v: 3.07, vl: '3.07 GB', c: 'g' }, { l: '1024', v: 4.10, vl: '4.10 GB', c: 'o' }, { l: '1536', v: 6.14, vl: '6.14 GB', c: 'o' }, { l: '3072', v: 12.29, vl: '12.29 GB', c: 'r' }], { title: '1M vectors x dim x 4 bytes', max: 13, w: 520 }),
        },
      }, { hud: [['Formula', 'n x d x 4 B']] }),
      S('Front-loaded information', 'MATRYOSHKA', 'Some models are trained so early dimensions matter most, like nested dolls: each prefix is a usable smaller embedding.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'dims 1-64', c: 'p' }, { t: '65-256', c: 'b' }, { t: '257-1024', c: 's' }], { title: 'information per block (schematic)' }),
        },
      }, { hud: [['Truncate', 'only if trained for it']] }),
      S('How much survives', 'TRUNCATE', 'On synthetic front-loaded data, keeping 128 of 256 dimensions leaves 98 percent of each item\'s top-10 neighbours unchanged; 16 dimensions keeps 71 percent.', {
        ents: {
          k: null,
          p: plot(0, 0, { w: 400, h: 260, xr: [0, 270], yr: [0.6, 1.02], title: 'top-10 neighbours unchanged', xl: 'dimensions kept', items: [
            curve([[16, 0.71], [64, 0.91], [128, 0.98], [256, 1.0]], { c: 'p' }),
            pts([[16, 0.71], [64, 0.91], [128, 0.98], [256, 1.0]], { c: 'p', r: 5 }),
            label([40, 0.68], '71%', { c: 'p' }), label([128, 0.95], '98%', { c: 'p' }),
          ] }),
        },
      }, { hud: [['128 of 256', '98% same']] }),
      S('Choosing', 'DECIDE', 'Start with the model\'s default, measure recall on your questions, then try smaller settings if cost matters.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['situation', 'lean towards'], [['millions of vectors, tight budget', 'smaller or truncated'], ['subtle distinctions matter', 'larger'], ['edge or mobile search', 'small (e.g. 384)'], ['unsure', 'default, then measure']], { title: 'dimension choice' }),
        },
      }, { hud: [['Decide with', 'recall@k']] }),
    ],
    examples: [
      'Truncating 1024-dimension vectors to 256 to fit a 50-million-chunk index in memory.',
      'Choosing a 384-dimension model for on-device search in a mobile app.',
      'Keeping full dimensions for legal search, where small distinctions in wording matter.',
    ],
    code: { lang: 'python', title: 'memory per dimension, and a truncation test', src: `
# Dimensions cost memory, and (for models trained to allow it) vectors can be shortened.
import numpy as np
for dim in (384, 768, 1024, 1536, 3072):
    gb = 1_000_000 * dim * 4 / 1e9            # one million float32 vectors
    print(f"dim {dim:5}: {gb:5.2f} GB for 1M vectors")

# Truncation test on synthetic data whose information is concentrated in the first dimensions,
# imitating models trained for shortening (Matryoshka-style). Untrained vectors lose more.
rng = np.random.default_rng(0)
scale = 1 / np.arange(1, 257) ** 0.8          # early dimensions carry more variance
X = rng.normal(size=(2000, 256)) * scale
def top10(Z, i):
    Z = Z / np.linalg.norm(Z, axis=1, keepdims=True); s = Z @ Z[i]; s[i] = -9
    return set(np.argsort(s)[-10:])
full = [top10(X, i) for i in range(50)]
for d in (16, 64, 128, 256):
    overlap = np.mean([len(top10(X[:, :d], i) & full[i]) / 10 for i in range(50)])
    print(f"keep first {d:3} dims: {overlap:.0%} of top-10 neighbours unchanged")`, caption: 'Output: 1.54 GB at 384 dimensions up to 12.29 GB at 3072 for one million vectors; on synthetic data with front-loaded variance, 16, 64, 128 and 256 kept dimensions preserve 71, 91, 98 and 100 percent of top-10 neighbours. Real models differ; measure on yours.' },
    details: [
      'Quantisation (float16, int8, binary) is another way to cut memory and can be combined with smaller dimensions.',
      'PCA can reduce dimensions after the fact, but must be fitted on your data and applied to queries too.',
      'Some embedding APIs let you request a smaller output dimension directly.',
    ],
    myths: [
      ['"More dimensions always means better retrieval."', 'Gains often flatten; a smaller model can match or beat a larger one on your data.'],
      ['"Any vector can be truncated."', 'Cutting dimensions from a model not trained for it can damage quality badly. Check the model documentation.'],
    ],
    recap: ['Memory = vectors x dimension x bytes.', 'More dimensions: more detail, more cost.', 'Truncate only Matryoshka-style models, then re-normalise.'],
    quiz: [
      Q('How much memory do 2 million float32 vectors of dimension 768 need, roughly?', ['0.6 GB', '6.1 GB', '61 GB', '1.5 GB'], 1, '2,000,000 x 768 x 4 bytes is about 6.1 billion bytes, so roughly 6.1 GB before index overhead.'),
      Q('When is truncating embeddings safe?', ['Always', 'When the model was trained for it, as with Matryoshka-style models', 'Never', 'Only for images'], 1, 'Matryoshka-style training puts the most information in the first dimensions, so a prefix remains useful.'),
    ],
    refs: ['mrl-paper', 'mteb', 'numpy-linalg'],
  },
  {
    id: 'p8-3-semantic-similarity', minutes: 8, level: 'Beginner',
    summary: 'Semantic similarity measures how close two texts are in meaning. It is useful for search and deduplication, but high similarity does not guarantee relevance or the same intent.',
    keywords: ['semantic similarity', 'paraphrase', 'relevance', 'intent', 'threshold', 'deduplication'],
    goals: ['Define semantic similarity', 'Separate similarity from relevance', 'Spot cases where similar text has a different intent', 'Set and test similarity thresholds'],
    what: '**Semantic similarity** is a score for how alike two texts are in meaning, usually the cosine similarity of their embeddings. It powers search, **deduplication** (two tickets about the same problem), clustering and caching (has this question been answered already?). Similarity is not **relevance**: "how do I place my order" looks very similar to "how do I cancel my order" but answers a different need. Scores are model-specific, so a **threshold** like 0.8 must be calibrated on labelled examples for each model.',
    why: 'Systems that treat the most similar text as the right answer return confident but wrong results. Knowing the limits leads to reranking, filters and calibrated thresholds.',
    analogy: 'Two keys can look nearly identical yet open different doors. Similar shape is a good first filter, not proof of a match.',
    steps: [
      S('Score the candidates', 'SCORE', 'For the query "how do I cancel my order", the most similar candidate is about placing an order.', {
        ents: {
          b: bars(0, 0, [{ l: 'how do I place my order', v: 0.75, vl: '0.75', c: 'r' }, { l: 'steps to cancel a purchase', v: 0.19, vl: '0.19', c: 'g' }, { l: 'order cancellation is free ...', v: 0.10, vl: '0.10', c: 'g' }, { l: 'office closed on holidays', v: 0.01, vl: '0.00', c: 's' }], { title: 'word-based similarity to the query', max: 0.9, w: 520 }),
        },
      }, { hud: [['Top hit', 'wrong intent']] }),
      S('Similar is not relevant', 'INTENT', 'Shared words ("how do I ... my order") dominate. The relevant texts use "cancel a purchase" and "cancellation" instead.', {
        ents: {
          b: null,
          a: card(-200, 0, 'similar', ['how do I place my order', 'shares 5 of 6 words'], { tone: 'red' }),
          c: card(200, 0, 'relevant', ['steps to cancel a purchase', 'same intent, other words'], { tone: 'green' }),
        },
      }, { hud: [['Lesson', 'check intent']] }),
      S('Embeddings help, not fully', 'MODELS', 'Trained embedding models handle synonyms better than word overlap, but can still rank near-identical sentences with one changed key word too high.', {
        ents: {
          a: null, c: null,
          t: tbl(0, 0, ['case', 'word overlap', 'embeddings'], [['synonyms (cancel / revoke)', 'misses', 'usually matches'], ['one key word differs (place / cancel)', 'too high', 'can be too high'], ['negation (is / is not)', 'too high', 'often too high']], { title: 'typical behaviour' }),
        },
      }, { hud: [['Fix', 'rerank + evaluate']] }),
      S('Thresholds need calibration', 'THRESHOLD', 'Pick a cut-off from labelled pairs for your model. A score of 0.8 means different things in different models.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 400, h: 240, xr: [0, 1], yr: [0, 1], title: 'scores of labelled pairs (illustrative)', xl: 'similarity', items: [
            pts([[0.82, 0.7], [0.88, 0.6], [0.91, 0.75], [0.79, 0.5]], { c: 'g', r: 5 }),
            pts([[0.35, 0.3], [0.52, 0.4], [0.61, 0.25], [0.81, 0.35]], { c: 'r', r: 5 }),
            vl(0.75, { c: 'k' }), label([0.75, 0.92], 'threshold', { c: 'k' }),
          ] }),
        },
      }, { hud: [['Calibrate', 'per model']] }),
    ],
    examples: [
      'Merging duplicate bug reports when similarity is above a threshold tuned on 200 labelled pairs.',
      'A semantic cache that reuses an answer only when a new question is near-identical and passes a check.',
      'Adding a reranker after noticing that "refund policy" queries returned "refund status" pages.',
    ],
    code: { lang: 'python', title: 'similar words, different intent', src: `
# Similar is not the same as relevant: high similarity can hide a different intent.
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

query = "how do I cancel my order"
candidates = [
    "how do I place my order",                 # very similar words, different intent
    "steps to cancel a purchase",              # same intent, different words
    "order cancellation is free within 24 hours",
    "our office is closed on public holidays",
]
vec = TfidfVectorizer().fit(candidates + [query])
s = cosine_similarity(vec.transform([query]), vec.transform(candidates))[0]
for i in s.argsort()[::-1]:
    print(f"{s[i]:.2f}  {candidates[i]}")`, caption: 'Output: "how do I place my order" scores 0.75 against "how do I cancel my order", far above the genuinely relevant "steps to cancel a purchase" at 0.19. TF-IDF exaggerates the effect; trained embeddings reduce but do not remove it.' },
    details: [
      'Rerankers (cross-encoders) read query and candidate together and judge relevance more precisely than vector similarity.',
      'Negation and numbers ("over 18" versus "under 18") are known weak spots for similarity.',
      'Store similarity scores in logs so thresholds can be revisited with real data.',
    ],
    myths: [
      ['"Similarity 0.9 means 90 percent the same meaning."', 'Scores are not calibrated probabilities and their scale differs between models.'],
      ['"Embeddings understand intent perfectly."', 'They capture topic and wording well but can miss small, decisive differences.'],
    ],
    recap: ['Similarity measures closeness in meaning.', 'Similar is not the same as relevant.', 'Calibrate thresholds per model on labelled pairs.'],
    quiz: [
      Q('Why is "how do I place my order" a bad top result for "how do I cancel my order"?', ['It is too short', 'It is similar in wording but answers a different intent', 'It has no vector', 'It is in another language'], 1, 'Shared words make it look similar, but the user wants to cancel, not place, an order.'),
      Q('How should you choose a similarity threshold?', ['Always use 0.5', 'Calibrate it on labelled pairs for the specific model', 'Use the dimension size', 'Copy it from another model'], 1, 'Score scales vary by model, so a threshold must be tuned on examples with known answers.'),
    ],
    refs: ['sbert-docs', 'sbert-cross-encoder', 'beir-paper'],
  },
  {
    id: 'p8-3-cosine-similarity', minutes: 8, level: 'Beginner',
    summary: 'Cosine similarity compares the direction of two vectors, ignoring their length. It ranges from -1 to 1; for unit-length vectors it equals the dot product and gives the same ranking as Euclidean distance.',
    keywords: ['cosine similarity', 'dot product', 'euclidean distance', 'normalisation', 'unit vector', 'angle'],
    goals: ['Compute cosine similarity by hand', 'Explain why length is ignored', 'Relate cosine, dot product and Euclidean distance', 'Know why vectors are normalised before search'],
    what: '**Cosine similarity** is the dot product of two vectors divided by the product of their lengths: cos(a, b) = a . b / (|a| |b|). It measures the **angle** between them: 1 for the same direction, 0 for perpendicular, -1 for opposite. Length is ignored, so a vector and its doubled copy score 1. If vectors are **normalised** to length 1, cosine equals the plain **dot product**, and squared **Euclidean distance** equals 2 - 2 cos, so all three give the same ranking.',
    why: 'Vector databases let you choose a metric. Knowing how they relate prevents mismatches, such as using dot product on vectors that were not normalised.',
    analogy: 'Two people pointing: cosine asks whether they point the same way, not how long their arms are.',
    steps: [
      S('Same direction', 'COS = 1', 'b = (6, 8) is twice a = (3, 4). The dot product is 50, the lengths are 5 and 10, so cos = 50 / 50 = 1.', {
        ents: {
          p: plot(0, 0, { w: 340, h: 300, xr: [-1, 9], yr: [-4, 9], title: 'vectors a, b, c', items: [
            vec([6, 8], { c: 'b', l: 'b' }), vec([3, 4], { c: 'o', l: 'a' }),
          ] }),
        },
      }, { hud: [['cos(a, b)', '1.0']] }),
      S('Perpendicular', 'COS = 0', 'c = (4, -3) is at 90 degrees to a. The dot product 3x4 + 4x(-3) = 0, so cos = 0.', {
        ents: {
          p: plot(0, 0, { w: 340, h: 300, xr: [-1, 9], yr: [-4, 9], title: 'vectors a, b, c', items: [
            vec([6, 8], { c: 'b', l: 'b' }), vec([3, 4], { c: 'o', l: 'a' }), vec([4, -3], { c: 'p', l: 'c' }),
          ] }),
        },
      }, { hud: [['cos(a, c)', '0.0']] }),
      S('Normalise first', 'UNIT', 'Divide each vector by its length. Now a and b are the same point, dot product is 1 and Euclidean distance is 0.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['metric', 'raw a, b', 'normalised a, b'], [['dot product', '50.0', '1.0'], ['cosine', '1.0', '1.0'], ['euclidean distance', '5.0', '0.0']], { title: 'same pair, two views' }),
        },
      }, { hud: [['After', 'dot = cosine']] }),
      S('One identity', 'RELATION', 'For unit vectors, squared distance = 2 - 2 x cosine. A random pair checks out: 2.350517 on both sides.', {
        ents: {
          t: null,
          c: card(0, 0, 'for |x| = |y| = 1', ['||x - y||^2 = 2 - 2 cos(x, y)', 'check: 2.350517 = 2.350517', 'so all three rank results the same'], { tone: 'green' }),
        },
      }, { hud: [['Rankings', 'identical']] }),
    ],
    examples: [
      'Normalising all embeddings at insert time so the database can use fast dot-product search.',
      'Choosing "cosine" as the collection metric because the model docs say vectors are not normalised.',
      'Debugging odd results caused by mixing normalised document vectors with an unnormalised query.',
    ],
    code: { lang: 'python', title: 'cosine, dot product and distance', src: `
# Cosine similarity by hand, and why normalised vectors make dot product and distance agree.
import numpy as np
a = np.array([3.0, 4.0, 0.0]); b = np.array([6.0, 8.0, 0.0]); c = np.array([4.0, -3.0, 0.0])

def cosine(x, y):
    return float(x @ y / (np.linalg.norm(x) * np.linalg.norm(y)))
print("cos(a, b) =", round(cosine(a, b), 3), "(same direction, b is twice as long)")
print("cos(a, c) =", round(cosine(a, c), 3), "(perpendicular)")
print("dot(a, b) =", a @ b, " dot(a, c) =", a @ c)

an, bn = a / np.linalg.norm(a), b / np.linalg.norm(b)
print("after normalising: dot =", round(float(an @ bn), 3), " euclidean =", round(float(np.linalg.norm(an - bn)), 3))
x, y = np.random.default_rng(1).normal(size=(2, 8)); x /= np.linalg.norm(x); y /= np.linalg.norm(y)
print("check ||x - y||^2 == 2 - 2 cos:", round(float(np.sum((x - y) ** 2)), 6), round(float(2 - 2 * x @ y), 6))`, caption: 'Output: cos(a, b) = 1.0, cos(a, c) = 0.0; raw dot products 50.0 and 0.0; after normalising, a and b have dot 1.0 and distance 0.0; the identity check prints 2.350517 twice.' },
    details: [
      'Many embedding APIs return vectors already normalised to length 1; check the documentation and verify with a norm calculation.',
      'Some models are trained for dot-product similarity on unnormalised vectors; use the metric the model card recommends.',
      'Negative cosine values are possible but most text embedding pairs score between 0 and 1 in practice.',
    ],
    myths: [
      ['"Cosine and Euclidean give different rankings."', 'For unit vectors they produce identical rankings, because distance is a function of cosine.'],
      ['"Longer vectors are more similar."', 'Cosine ignores length; dot product on unnormalised vectors does not, which can bias results.'],
    ],
    recap: ['cos = a . b / (|a| |b|), from -1 to 1.', 'Ignores length, measures direction.', 'Normalised: cosine = dot, distance^2 = 2 - 2 cos.'],
    quiz: [
      Q('What is the cosine similarity of (1, 0) and (0, 5)?', ['1', '0', '-1', '5'], 1, 'The dot product is 1x0 + 0x5 = 0, so the vectors are perpendicular and cosine is 0.'),
      Q('Vectors are normalised to length 1. Which metric gives the same ranking as cosine?', ['Only Manhattan distance', 'Dot product (and Euclidean distance, reversed)', 'None', 'String length'], 1, 'For unit vectors, dot product equals cosine, and Euclidean distance shrinks exactly as cosine grows.'),
    ],
    refs: ['sklearn-cosine', 'numpy-linalg', 'ir-book'],
  },
  {
    id: 'p8-3-embedding-generation', minutes: 9, level: 'Intermediate',
    summary: 'Generating embeddings for a real corpus means batching requests, respecting input limits, normalising outputs, caching by content and tracking which model produced each vector.',
    keywords: ['embedding generation', 'batching', 'caching', 'rate limits', 'truncation', 'input type'],
    goals: ['Batch texts to reduce API calls', 'Cache embeddings by content hash', 'Handle inputs longer than the model limit', 'Record model and settings with vectors'],
    what: 'Embedding a corpus is a data job: **batch** many texts per request (providers allow many inputs per call), stay within **rate limits** with retries, **truncate or split** texts longer than the model\'s input limit, **normalise** vectors if the model does not, and **cache** results keyed by a hash of the exact input so unchanged chunks are never re-embedded. Some models take an **input type** (query or document) because the two are encoded slightly differently. Store the **model name and version** with every vector.',
    why: 'Re-embedding millions of unchanged chunks wastes money and hours. Silent truncation drops the end of long chunks from search.',
    analogy: 'A print shop: group jobs into batches, never reprint an identical page that is already in the archive, and note which printer and paper were used.',
    steps: [
      S('Batch', 'BATCH', 'Seven chunks with a batch size of 3 need three calls instead of seven.', {
        ents: {
          q: toks(-220, 0, [{ t: 'c1 c2 c3', c: 'b' }, { t: 'c4 c5 c6', c: 'b' }, { t: 'c7', c: 'b' }], { title: '3 batches', maxW: 1 }),
          m: srv(...xy(180, 0), { label: 'embedding API', color: 'purple' }),
        },
      }, { hud: [['Calls', '3']] }),
      S('Cache by content', 'CACHE', 'Each input is hashed. On the next run, seven cached chunks are reused and only the new chunk is sent: one extra call.', {
        ents: {
          q: null,
          c: db(...xy(-200, 0), { label: 'cache (hash -> vector)', color: 'store' }),
        },
        links: { cm: ln('c', 'm', { label: 'only misses' }) },
      }, { hud: [['Second run', '1 call']], events: [pk('cm', '1 new chunk', { c: 'request' }), pulse('c')] }),
      S('Mind the input limit', 'LIMIT', 'Text beyond the model\'s maximum input is cut off (or rejected). Split long text into chunks that fit instead of losing the end.', {
        ents: {
          c: null, m: null,
          k: toks(0, 0, [{ t: 'first part: embedded', c: 'g' }, { t: 'beyond the limit: lost', c: 'r' }], { title: 'a chunk longer than the limit' }),
        },
      }, { hud: [['Fix', 'chunk to fit']] }),
      S('Record provenance', 'METADATA', 'Store which model and settings made each vector so you never mix spaces by accident.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['field', 'example'], [['model', 'example-embed-v1'], ['dimension', '1024'], ['normalised', 'yes'], ['input type', 'document'], ['created', '2026-12-09']], { title: 'stored with the index' }),
        },
      }, { hud: [['Prevents', 'mixed spaces']] }),
    ],
    examples: [
      'An ingestion job that embeds only the 300 changed chunks out of 2 million by checking a hash cache.',
      'Retrying a batch with exponential backoff after a rate-limit response.',
      'Building a second index for a new embedding model in the background before switching traffic.',
    ],
    code: { lang: 'python', title: 'batching, caching and normalising', src: `
# Generating embeddings at scale: batch requests, normalise, cache by content hash, truncate long input.
import hashlib, numpy as np
from sklearn.feature_extraction.text import HashingVectorizer

model = HashingVectorizer(n_features=64, alternate_sign=False)   # offline stand-in for an embedding API
MAX_CHARS, BATCH = 200, 3
cache, calls = {}, 0

def embed_batch(texts):
    global calls; calls += 1
    v = model.transform(texts).toarray()
    return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)

def embed(texts):
    keys = [hashlib.sha256(t[:MAX_CHARS].encode()).hexdigest() for t in texts]
    todo = [(k, t[:MAX_CHARS]) for k, t in zip(keys, texts) if k not in cache]
    for i in range(0, len(todo), BATCH):
        chunk = todo[i:i + BATCH]
        for (k, _), v in zip(chunk, embed_batch([t for _, t in chunk])): cache[k] = v
    return np.stack([cache[k] for k in keys])

docs = [f"policy section {i} about leave and expenses" for i in range(7)]
E = embed(docs);      print("first run :", E.shape, "API calls:", calls)
E = embed(docs + ["a brand new section"]); print("second run:", E.shape, "API calls:", calls)
print("unit length:", np.allclose(np.linalg.norm(E, axis=1), 1.0))`, caption: 'Output: the first run embeds 7 texts in 3 calls; the second run with one extra text makes only 1 more call; every vector has unit length. A HashingVectorizer stands in for a real embedding API so the sample runs offline.' },
    details: [
      'Check each provider\'s limits for batch size, tokens per input and requests per minute; they change over time.',
      'Query embeddings are computed at request time, so their latency adds to every search. Caching common queries helps.',
      'Changing the model means re-embedding everything; plan for it with versioned indexes.',
    ],
    myths: [
      ['"Embedding is a one-off cost."', 'Every document change and every model upgrade means more embedding, so caching and incremental updates matter.'],
      ['"Long inputs are fully represented."', 'Text past the input limit is dropped or rejected; chunk to fit.'],
    ],
    recap: ['Batch requests and respect rate limits.', 'Cache by content hash; chunk to fit the input limit.', 'Store model and settings with every vector.'],
    quiz: [
      Q('Why key the embedding cache by a hash of the input text?', ['Hashes are shorter vectors', 'Identical text always gets the same key, so unchanged chunks are reused', 'It encrypts the vector', 'APIs require it'], 1, 'The hash identifies exact content, so any unchanged chunk finds its stored vector and skips the API call.'),
      Q('What happens to text beyond a model\'s input limit?', ['It is embedded in a second vector automatically', 'It is cut off or rejected, so it must be chunked', 'It doubles the dimension', 'Nothing, limits do not exist'], 1, 'Models only read up to their limit; split long text so every part is represented.'),
    ],
    refs: ['claude-embeddings', 'py-hashlib', 'sklearn-hashing'],
  },
  {
    id: 'p8-3-embedding-storage', minutes: 9, level: 'Intermediate',
    summary: 'Embeddings are stored as arrays of numbers next to ids and metadata. Lower precision (float16, int8) halves or quarters memory, often with little loss in ranking, and a small file of metadata ties vectors back to chunks.',
    keywords: ['embedding storage', 'float16', 'int8', 'quantisation', 'npy', 'ids'],
    goals: ['Estimate storage for an embedding collection', 'Compare float32, float16 and int8', 'Keep vectors aligned with ids and metadata', 'Choose a storage option by scale'],
    what: 'Each vector is an array of numbers, usually **float32** (4 bytes each). **float16** halves the size; **int8 scalar quantisation** maps each number to one of 256 levels, quartering it; **binary** quantisation keeps only signs for a 32x saving with more loss. Vectors are stored with their **ids** in the same order, plus metadata (text, source, model). Options range from a **NumPy file** for small experiments, to a database extension such as **pgvector**, to a dedicated **vector database** for large, frequently updated collections.',
    why: 'Memory is usually the biggest cost of vector search at scale. Precision and storage choices can cut it several times over.',
    analogy: 'Saving photos as high-quality JPEG instead of raw files: much smaller, and for most uses you cannot see the difference.',
    steps: [
      S('Bytes per vector', 'PRECISION', '10,000 vectors of 768 dimensions: 30.7 MB in float32, 15.4 MB in float16, 7.7 MB in int8.', {
        ents: {
          b: bars(0, 0, [{ l: 'float32', v: 30.7, vl: '30.7 MB', c: 'o' }, { l: 'float16', v: 15.4, vl: '15.4 MB', c: 'b' }, { l: 'int8', v: 7.7, vl: '7.7 MB', c: 'g' }], { title: '10,000 x 768', max: 34 }),
        },
      }, { hud: [['Saving', 'up to 4x']] }),
      S('Does ranking survive?', 'RECALL', 'On this test set, the top 10 neighbours of a query are identical at all three precisions. Check on your own data; aggressive quantisation can lose more.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['format', 'size', 'recall@10 vs float32'], [['float32', '30.7 MB', '100%'], ['float16', '15.4 MB', '100%'], ['int8', '7.7 MB', '100%']], { title: 'synthetic test, 10,000 vectors' }),
        },
      }, { hud: [['Measure', 'recall@k']] }),
      S('Keep ids aligned', 'IDS', 'Row i of the vector file must match id i in the metadata. Save both together and never reorder one without the other.', {
        ents: {
          t: null,
          v: doc(...xy(-200, 0), { label: 'vectors.npy' }),
          m: doc(...xy(200, 0), { label: 'meta.json' }),
        },
        links: { vm: ln('v', 'm', { label: 'row i = id i' }) },
      }, { hud: [['Files', '2']], events: [pk('vm', 'chunk-0', { c: 'message' })] }),
      S('Pick by scale', 'OPTIONS', 'Files suit experiments; a database extension suits apps already on that database; a vector database suits large, changing collections.', {
        ents: {
          v: null, m: null,
          c: tbl(0, 0, ['option', 'good for'], [['NumPy / Parquet file', 'notebooks, small static sets'], ['pgvector in PostgreSQL', 'apps already on Postgres'], ['dedicated vector database', 'millions of vectors, filters, updates']], { title: 'storage options' }),
        },
      }, { hud: [['Next', 'vector databases']] }),
    ],
    examples: [
      'Storing int8 vectors in memory and keeping float32 copies on disk to rescore the final top results.',
      'Adding a vector column to an existing PostgreSQL table with pgvector.',
      'Shipping a small float16 .npy file with a desktop app for offline search.',
    ],
    code: { lang: 'python', title: 'precision, memory and saving with ids', src: `
# Storing embeddings: float32 vs float16 vs int8, and saving vectors with their ids.
import json, os, tempfile, numpy as np
rng = np.random.default_rng(0)
E = rng.normal(size=(10_000, 768)).astype(np.float32)
E /= np.linalg.norm(E, axis=1, keepdims=True)
q = E[0] + 0.5 * rng.normal(size=768).astype(np.float32); q /= np.linalg.norm(q)
truth = set(np.argsort(E @ q)[-10:])

scale = np.abs(E).max()
variants = {
    "float32": E,
    "float16": E.astype(np.float16),
    "int8":    np.round(E / scale * 127).astype(np.int8),     # simple symmetric scalar quantisation
}
for name, V in variants.items():
    scores = V.astype(np.float32) @ q
    recall = len(set(np.argsort(scores)[-10:]) & truth) / 10
    print(f"{name:8} {V.nbytes / 1e6:6.1f} MB  recall@10 vs float32: {recall:.0%}")

d = tempfile.mkdtemp()
np.save(os.path.join(d, "vectors.npy"), variants["float16"])
json.dump({"model": "example-embed-v1", "dim": 768, "dtype": "float16",
           "ids": [f"chunk-{i}" for i in range(3)] + ["..."]}, open(os.path.join(d, "meta.json"), "w"))
print(sorted(os.listdir(d)), os.path.getsize(os.path.join(d, "vectors.npy")), "bytes")`, caption: 'Output: 30.7, 15.4 and 7.7 MB with recall@10 of 100 percent for all three on random unit vectors; the float16 file is 15,360,128 bytes. Real embeddings may lose a little more under int8, so always measure.' },
    details: [
      'Index structures (graphs, inverted lists) add memory on top of the raw vectors.',
      'A common pattern searches compressed vectors first, then rescores the top candidates with full precision.',
      'Keep the raw chunk text available so you can rebuild vectors with a new model.',
    ],
    myths: [
      ['"Quantisation ruins search quality."', 'float16 and int8 often lose very little; binary loses more. Test with recall@k.'],
      ['"Vectors are enough on their own."', 'Without ids, text and metadata you cannot cite, filter or rebuild.'],
    ],
    recap: ['float32 = 4 bytes per number; float16 halves, int8 quarters.', 'Measure recall after compressing.', 'Keep vectors aligned with ids and metadata.'],
    quiz: [
      Q('How much smaller is int8 than float32 storage for the same vectors?', ['2x', '4x', '8x', 'Same size'], 1, 'int8 uses 1 byte per number versus 4 bytes for float32, a 4x reduction.'),
      Q('Why store ids in the same order as vectors?', ['To compress them', 'So each vector maps back to its chunk text and metadata', 'For colour coding', 'It speeds up the GPU'], 1, 'The id links a found vector back to the chunk it represents, which you need for prompts and citations.'),
    ],
    refs: ['numpy-save', 'pgvector', 'pq-paper'],
  },
];
