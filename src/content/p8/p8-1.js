// Phase 8, section 1: RAG Fundamentals
import { Q, S, bars, card, db, doc, ln, pk, pulse, srv, toks, tbl, usr, bot, stk, note, mx, xy } from '../../engine/kit.js';

export default [
  {
    id: 'p8-1-what-is-rag', minutes: 9, level: 'Beginner',
    summary: 'Retrieval-augmented generation (RAG) means looking up relevant text first and putting it into the prompt, so the model answers from your documents instead of only from what it memorised during training.',
    keywords: ['rag', 'retrieval-augmented generation', 'grounding', 'retriever', 'context', 'knowledge base'],
    goals: ['Define retrieval-augmented generation', 'Explain why a model needs retrieved context', 'Trace one question through retrieve, augment and generate', 'Know what RAG does not fix'],
    what: '**Retrieval-augmented generation (RAG)** has three moves. **Retrieve**: search a knowledge base for passages related to the question. **Augment**: paste the best passages into the prompt, usually with an instruction to answer only from them. **Generate**: the language model writes an answer grounded in that text and ideally cites it. The idea was named in a 2020 research paper that paired a neural retriever with a generator; today the same pattern is used with general-purpose LLMs and many kinds of search.',
    why: 'A model only knows what was in its training data, which stops at a cutoff date and never included your private documents. RAG gives it fresh, private, checkable facts at question time without retraining the model.',
    analogy: 'An open-book exam. The student (the model) is still the one writing the answer, but first they flip to the right pages of the textbook (retrieval) and keep them open while writing.',
    steps: [
      S('A question arrives', 'ASK', 'A user asks something the model cannot know from training alone, such as a detail from your own refund policy.', {
        ents: {
          u: usr(...xy(-300, 0), { label: 'user' }),
          m: bot(...xy(250, 0), { label: 'LLM', color: 'purple' }),
        },
        links: { um: ln('u', 'm', { label: 'question only' }) },
      }, { hud: [['Risk', 'a guessed answer']], events: [pk('um', '"refund window?"', { c: 'request' }), note('m', 'not in training data')] }),
      S('Retrieve', 'RETRIEVE', 'Before calling the model, the app searches its own knowledge base for passages that match the question.', {
        ents: {
          k: db(...xy(-20, -150), { label: 'knowledge base', color: 'store' }),
        },
        links: { um: null, uk: ln('u', 'k', { label: 'search' }) },
      }, { hud: [['Found', '2 passages']], events: [pk('uk', 'query', { c: 'request' }), pulse('k')] }),
      S('Augment the prompt', 'AUGMENT', 'The best passages are pasted into the prompt, inside clear tags, with an instruction to answer only from them and cite them.', {
        ents: {
          p: card(-20, 120, 'prompt', ['<sources> [0] Refunds within 30 days ...', 'Question: refund window?'], { tone: 'paper' }),
        },
        links: { kp: ln('k', 'p', { label: 'top passages' }) },
      }, { hud: [['Prompt', 'sources + question']], events: [pk('kp', '[0] refunds', { c: 'message' })] }),
      S('Generate a grounded answer', 'GENERATE', 'The model now reads the passage and answers from it, citing the source. If the passages are wrong or missing, the answer can still be wrong.', {
        links: { uk: null, pm: ln('p', 'm', { label: 'grounded prompt' }) },
      }, { hud: [['Answer', '30 days [0]']], events: [pk('pm', 'prompt', { c: 'request' }), note('m', '"30 days, see [0]"')] }),
    ],
    examples: [
      'An employee assistant that answers HR questions from the current handbook.',
      'A support bot that quotes the exact paragraph of the warranty terms it relied on.',
      'A coding assistant that retrieves your team\'s internal API docs before answering.',
    ],
    code: { lang: 'python', title: 'retrieve, then build the prompt', src: `
# Retrieval-augmented generation in miniature: find relevant text, then put it in the prompt.
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

docs = [
    "Refunds: customers can request a refund within 30 days of purchase.",
    "Shipping: standard delivery takes 3 to 5 business days.",
    "Warranty: hardware is covered for 2 years from the delivery date.",
    "Support hours: Monday to Friday, 9:00 to 17:00 CET.",
]
question = "How long do I have to request a refund?"

vec = TfidfVectorizer().fit(docs + [question])
scores = cosine_similarity(vec.transform([question]), vec.transform(docs))[0]
top = scores.argsort()[::-1][:2]
for i in top:
    print(f"score {scores[i]:.2f}  doc {i}: {docs[i][:40]}...")

context = "\\n".join(f"[{i}] {docs[i]}" for i in top)
prompt = (f"Answer using only the sources below. Cite the source number.\\n\\n"
          f"<sources>\\n{context}\\n</sources>\\n\\nQuestion: {question}")
print("\\n" + prompt)`, caption: 'Output: the refund passage scores 0.18 and ranks first; the second hit (0.11) only matched common words like "to", a reminder that retrieval returns the best available text, not necessarily relevant text. The model call itself is left out; the printed prompt is what you would send.' },
    details: [
      'Retrieval can be keyword search, vector search over embeddings, a SQL query or a call to another system. RAG describes the pattern, not one technology.',
      'Answer quality is capped by retrieval quality: the model cannot use a passage that was never retrieved.',
      'Asking the model to cite sources makes answers checkable and makes missing context easier to spot.',
    ],
    myths: [
      ['"RAG stops hallucinations."', 'It reduces them when the right text is retrieved. Models can still misread, ignore or go beyond the context, so you still evaluate and verify.'],
      ['"RAG means a vector database."', 'Vector search is common, but keyword search, hybrid search or even a database query also count as retrieval.'],
    ],
    recap: ['Retrieve relevant text, add it to the prompt, then generate.', 'Gives the model fresh and private facts without retraining.', 'Retrieval quality limits answer quality.'],
    quiz: [
      Q('What does the "augment" step in RAG do?', ['Trains the model on new data', 'Adds retrieved passages to the prompt', 'Increases the context window', 'Removes stop words'], 1, 'Augmenting means inserting the retrieved passages into the prompt so the model can read them while answering.'),
      Q('Why can a RAG system still give a wrong answer?', ['Prompts cannot contain text', 'The retriever may return the wrong passages, or the model may misread them', 'RAG disables the model', 'Citations are always fake'], 1, 'If retrieval misses the right passage or the model misinterprets it, the grounded answer can still be wrong.'),
      Q('Which problem does RAG mainly address?', ['Slow GPUs', 'The model lacking current or private knowledge', 'Tokenizer bugs', 'Image generation'], 1, 'RAG supplies facts that were not in the training data, such as recent or company-specific information.'),
    ],
    refs: ['rag-paper', 'rag-survey', 'claude-citations'],
  },
  {
    id: 'p8-1-rag-architecture', minutes: 10, level: 'Beginner',
    summary: 'A RAG system has an offline indexing side that prepares documents and an online query side that retrieves and generates. Keeping the two separate makes each easier to scale, test and update.',
    keywords: ['rag architecture', 'indexing pipeline', 'query pipeline', 'retriever', 'generator', 'vector store'],
    goals: ['Name the components of a RAG system', 'Separate offline indexing from online querying', 'Know which parts run per document and which per question', 'Spot where each component can fail'],
    what: 'The **indexing pipeline** runs when documents change: **load** documents from sources, **clean** and **chunk** them, compute **embeddings** (or keyword indexes), and **store** them with metadata. The **query pipeline** runs on every question: optionally **rewrite** the query, **retrieve** candidate chunks, optionally **rerank** them, **assemble** a prompt, call the **LLM**, and return the answer with **citations**. Around both sit access control, caching, logging and evaluation.',
    why: 'Indexing is slow and batchy; querying must be fast. Separating them lets you re-index overnight without touching the live service, and lets you debug a bad answer by checking each stage on its own.',
    analogy: 'A library. Librarians catalogue new books in the back office (indexing). At the front desk, a visitor\'s request is matched against the catalogue and the right shelves are fetched (querying).',
    steps: [
      S('Offline: indexing', 'INDEX', 'Documents are loaded, split into chunks, embedded and written to an index. This runs on a schedule or when a document changes.', {
        ents: {
          d: doc(...xy(-330, -110), { label: 'documents' }),
          c: srv(...xy(-110, -110), { label: 'chunk + embed', color: 'orange' }),
          v: db(...xy(110, -110), { label: 'index', color: 'store' }),
        },
        links: { dc: ln('d', 'c'), cv: ln('c', 'v', { label: 'vectors + metadata' }) },
      }, { hud: [['Runs', 'per document change']], events: [pk('dc', 'policy.pdf', { c: 'message' }), pk('cv', '42 chunks', { c: 'message' })] }),
      S('Online: retrieval', 'QUERY', 'A question is embedded with the same model and the index returns the closest chunks.', {
        ents: {
          u: usr(...xy(-330, 110), { label: 'user' }),
          r: srv(...xy(-110, 110), { label: 'retriever', color: 'blue' }),
        },
        links: { ur: ln('u', 'r', { label: 'question' }), rv: ln('r', 'v', { label: 'top-k search', curve: 0.2 }) },
      }, { hud: [['Runs', 'per question']], events: [pk('ur', 'question', { c: 'request' }), pk('rv', 'k = 5', { c: 'request' })] }),
      S('Online: generation', 'GENERATE', 'The retrieved chunks and the question form the prompt. The LLM answers and the app attaches citations to the chunks it used.', {
        ents: {
          g: bot(...xy(330, 110), { label: 'LLM', color: 'purple' }),
        },
        links: { rg: ln('r', 'g', { label: 'prompt with chunks' }) },
      }, { hud: [['Output', 'answer + citations']], events: [pk('rg', '5 chunks', { c: 'message' }), pulse('g')] }),
      S('Where each part fails', 'FAILURE POINTS', 'Every box has its own failure mode, so log what each stage produced and test stages separately.', {
        ents: {
          d: null, c: null, v: null, u: null, r: null, g: null,
          t: tbl(0, 0, ['stage', 'typical failure'], [['loading', 'text missing from scanned PDF'], ['chunking', 'answer split across two chunks'], ['embedding', 'synonyms not matched'], ['retrieval', 'right chunk ranked 12th'], ['generation', 'model ignores the context']], { title: 'debug stage by stage', hl: { r: 3 } }),
        },
      }, { hud: [['Tip', 'log every stage']] }),
    ],
    examples: [
      'A nightly job re-indexes the wiki, while the chat service keeps answering from yesterday\'s index.',
      'A support RAG service that logs the retrieved chunk ids next to each answer for later review.',
      'Swapping the embedding model by building a new index in the background, then switching traffic.',
    ],
    code: { lang: 'python', title: 'indexer and query path in one small class', src: `
# The two halves of a RAG system: an offline indexer and an online query path.
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class TinyRAG:
    def index(self, docs):                      # offline: runs when documents change
        self.chunks = [s.strip() for d in docs for s in re.split(r"(?<=\\.)\\s+", d) if s.strip()]
        self.vec = TfidfVectorizer().fit(self.chunks)
        self.matrix = self.vec.transform(self.chunks)
        return len(self.chunks)

    def retrieve(self, query, k=2):             # online: runs on every question
        s = cosine_similarity(self.vec.transform([query]), self.matrix)[0]
        return [(round(float(s[i]), 2), self.chunks[i]) for i in s.argsort()[::-1][:k]]

    def build_prompt(self, query, hits):
        ctx = "\\n".join(f"- {c}" for _, c in hits)
        return f"Use only this context:\\n{ctx}\\nQuestion: {query}"

rag = TinyRAG()
n = rag.index(["The API rate limit is 50 requests per minute. Limits reset every minute.",
               "Keys are created in the console. Rotate keys every 90 days."])
print("indexed chunks:", n)
hits = rag.retrieve("how often should I rotate keys")
print("retrieved:", hits)
print(rag.build_prompt("how often should I rotate keys", hits))`, caption: 'Output: 4 chunks indexed; the question about rotating keys retrieves "Rotate keys every 90 days." with score 0.62. TF-IDF stands in for an embedding model so the sample runs offline.' },
    details: [
      'The query must be embedded with the same embedding model as the documents, or the vectors are not comparable.',
      'Store chunk text, source, position and permissions next to each vector so you can cite and filter.',
      'Version your index: record which embedding model, chunk size and document set built it.',
    ],
    myths: [
      ['"The LLM searches the documents itself."', 'In classic RAG the application runs the search and pastes the results in. The model only sees what you put in the prompt (agentic setups can let the model call search as a tool).'],
      ['"Indexing is a one-time job."', 'Documents change, get deleted and gain new permissions. Indexing has to keep up, or answers go stale.'],
    ],
    recap: ['Offline: load, clean, chunk, embed, store.', 'Online: (rewrite), retrieve, (rerank), assemble, generate, cite.', 'Debug and test stage by stage.'],
    quiz: [
      Q('Which step belongs to the offline indexing pipeline?', ['Calling the LLM with the question', 'Chunking and embedding documents', 'Showing citations to the user', 'Reranking results for one query'], 1, 'Chunking and embedding happen when documents are added or changed, before any user question arrives.'),
      Q('Why must queries and documents use the same embedding model?', ['To save disk space', 'Vectors from different models live in different spaces and cannot be compared', 'It is a legal requirement', 'Queries are longer'], 1, 'Each embedding model has its own vector space, so similarity is only meaningful between vectors from the same model.'),
    ],
    refs: ['rag-survey', 'claude-embeddings', 'anthropic-contextual-retrieval'],
  },
  {
    id: 'p8-1-retrieval-versus-generation', minutes: 8, level: 'Beginner',
    summary: 'Retrieval finds evidence; generation turns evidence into an answer. They fail in different ways, so you measure them separately: retrieval with recall@k, generation with faithfulness to the retrieved text.',
    keywords: ['retrieval', 'generation', 'recall@k', 'faithfulness', 'parametric knowledge', 'non-parametric knowledge'],
    goals: ['Separate the job of the retriever from the job of the generator', 'Explain parametric versus retrieved knowledge', 'Measure retrieval with recall@k', 'Decide which half to fix first'],
    what: 'The **retriever** decides which text the model will see; the **generator** (the LLM) decides what to say about it. Knowledge stored in model weights is called **parametric**; knowledge in your index is **non-parametric** and can be updated without training. When an answer is wrong, ask two questions in order: was the right passage retrieved (**retrieval** problem, measured with **recall@k**: how often the correct passage is in the top k)? If yes, did the model use it correctly (**generation** problem, measured with **faithfulness**)?',
    why: 'Teams often tweak prompts for weeks when the real problem is that the correct passage was never retrieved. Splitting the diagnosis saves that time.',
    analogy: 'A research assistant and a writer. If the report is wrong, first check whether the assistant handed over the right papers, then whether the writer read them properly.',
    steps: [
      S('Two jobs', 'SPLIT', 'The retriever narrows thousands of chunks to a handful. The generator reads that handful and writes the answer.', {
        ents: {
          r: srv(...xy(-200, 0), { label: 'retriever', color: 'blue' }),
          g: bot(...xy(200, 0), { label: 'generator', color: 'purple' }),
        },
        links: { rg: ln('r', 'g', { label: 'top-k passages' }) },
      }, { hud: [['10,000 chunks', 'to 5']], events: [pk('rg', '5 passages', { c: 'message' })] }),
      S('Measure retrieval alone', 'RECALL@K', 'With a few labelled questions you can check whether the right document lands in the top k, before any LLM is involved.', {
        ents: {
          r: null, g: null,
          b: bars(0, 0, [{ l: 'recall@1', v: 3, vl: '3/4', c: 'b' }, { l: 'recall@3', v: 3, vl: '3/4', c: 'b' }], { title: 'keyword retriever on 4 questions', max: 4 }),
        },
      }, { hud: [['Miss', '"money back"']] }),
      S('Read the miss', 'DIAGNOSE', 'The question "can I get my money back" never mentions "refund", so keyword matching picked the returns page. That is a retrieval problem, not a prompt problem.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['question', 'top hit', 'gold'], [['how long is the warranty', 'warranty', 'warranty'], ['when can I call support', 'hours', 'hours'], ['can I get my money back', 'returns', 'refund'], ['delivery time to Germany', 'shipping', 'shipping']], { title: 'per-question results', hl: { r: 2 } }),
        },
      }, { hud: [['Fix', 'better retrieval']] }),
      S('Then measure generation', 'FAITHFULNESS', 'Once the right passage is retrieved, check whether answers stay faithful to it: no invented details, correct citation.', {
        ents: {
          t: null,
          a: card(-170, 0, 'passage', ['Refunds within 30 days', 'with a receipt.'], { tone: 'green' }),
          b2: card(190, -60, 'faithful', ['"30 days, receipt needed [0]"'], { tone: 'green' }),
          c: card(190, 70, 'unfaithful', ['"60 days, no receipt"'], { tone: 'red' }),
        },
      }, { hud: [['Order', 'retrieval, then generation']] }),
    ],
    examples: [
      'A team builds 50 labelled question and passage pairs and tracks recall@5 on every index change.',
      'An answer quotes the wrong policy year: logs show the old document ranked first, so the fix is in the index.',
      'Answers invent prices not in the passage: a generation problem, fixed with stricter instructions and evaluation.',
    ],
    code: { lang: 'python', title: 'recall@k for a keyword retriever', src: `
# Evaluate retrieval on its own before blaming the generator.
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

docs = {
    "refund":   "Refunds are possible within 30 days of purchase with a receipt.",
    "shipping": "Standard shipping takes 3 to 5 business days inside the EU.",
    "warranty": "The warranty covers hardware faults for 2 years.",
    "returns":  "Return the item in its original packaging to get your money back.",
    "hours":    "Our support team is available on weekdays from 9 to 17.",
}
labelled = [  # question -> id of the document that answers it
    ("how long is the warranty", "warranty"),
    ("when can I call support", "hours"),
    ("can I get my money back", "refund"),
    ("delivery time to Germany", "shipping"),
]
ids, texts = list(docs), list(docs.values())
vec = TfidfVectorizer().fit(texts)
M = vec.transform(texts)

for k in (1, 3):
    hits = 0
    for q, gold in labelled:
        s = cosine_similarity(vec.transform([q]), M)[0]
        topk = [ids[i] for i in s.argsort()[::-1][:k]]
        hits += gold in topk
        if k == 1: print(f"{q!r:30} -> {topk[0]:9} {'ok' if topk[0] == gold else 'MISS'}")
    print(f"recall@{k} = {hits}/{len(labelled)}")`, caption: 'Output: 3 of 4 questions hit at k = 1, and k = 3 does not rescue the "money back" question, because none of its words appear in the refund document. Embeddings or query rewriting would target this kind of miss.' },
    details: [
      'Recall@k asks "is the right passage somewhere in the top k". Precision@k asks "how many of the top k are relevant". Both are covered in the RAG evaluation lessons.',
      'Faithfulness (also called groundedness) checks that every claim in the answer is supported by the retrieved text.',
      'A model may answer correctly from parametric memory even when retrieval failed. That hides retrieval bugs, so test both halves.',
    ],
    myths: [
      ['"A better LLM will fix bad retrieval."', 'A stronger model cannot read a passage it was never given. It may guess better, but guessing is not grounding.'],
      ['"If the answer is right, retrieval worked."', 'The model may have known the answer already. Check the retrieved passages too.'],
    ],
    recap: ['Retriever picks evidence, generator writes the answer.', 'Measure retrieval with recall@k, generation with faithfulness.', 'Fix retrieval first when the right passage is missing.'],
    quiz: [
      Q('The correct passage is not in the top 10 results. Which part should you fix first?', ['The generation prompt', 'Retrieval', 'The temperature setting', 'The output format'], 1, 'If the right passage never reaches the model, the generator cannot use it, so retrieval needs fixing first.'),
      Q('What does recall@3 measure?', ['How fast retrieval is', 'How often the correct passage appears in the top 3 results', 'Answer length', 'Number of tokens in the prompt'], 1, 'Recall@3 counts the share of questions whose relevant passage is among the top three retrieved results.'),
    ],
    refs: ['rag-paper', 'ir-book', 'rag-survey'],
  },
  {
    id: 'p8-1-rag-pipeline', minutes: 10, level: 'Beginner',
    summary: 'A RAG pipeline is a chain of stages: load, clean, chunk, embed, store, then query, retrieve, assemble and generate. Seeing what each stage outputs makes the whole system understandable and debuggable.',
    keywords: ['rag pipeline', 'load', 'chunk', 'embed', 'vector store', 'retrieve', 'prompt assembly'],
    goals: ['List the stages of a RAG pipeline in order', 'Describe the data each stage produces', 'Run a toy pipeline end to end', 'Know which settings matter most'],
    what: 'Stage by stage: **load** files into text; **clean** away boilerplate and markup; **chunk** text into passages a few hundred tokens long; **embed** each chunk into a vector; **store** vectors with text and metadata; at query time **embed the query**, **retrieve** the nearest chunks, **assemble** a prompt with sources, and **generate**. The shape of the data changes at each step: files become strings, strings become chunks, chunks become a matrix of vectors.',
    why: 'Most RAG quality problems come from the early stages (bad extraction, poor chunk boundaries), not the model. Knowing the stages tells you where to look.',
    analogy: 'A kitchen line: wash, chop, cook, plate. A bad dish can come from any station, and each station can be tasted on its own.',
    steps: [
      S('Load and clean', 'PREPARE', 'Files are read into plain text and headings, extra spaces and markup are removed. Two markdown files become two clean strings.', {
        ents: {
          k: toks(0, 0, [{ t: 'policy.md', c: 'o' }, { t: 'it.md', c: 'o' }, { t: 'clean text', c: 'g' }], { title: 'files to text' }),
        },
      }, { hud: [['Files', '2']] }),
      S('Chunk', 'CHUNK', 'Each text is split into passages. Here one sentence per chunk gives 5 chunks, each remembering which file it came from.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['source', 'chunk'], [['policy.md', 'Staff get 25 days of paid leave per year.'], ['policy.md', 'Unused days expire in March.'], ['policy.md', 'Report sick leave before 10:00 ...'], ['it.md', 'Laptops are replaced every 4 years.'], ['it.md', 'Report lost laptops within 24 hours.']], { title: '5 chunks' }),
        },
      }, { hud: [['Chunks', '5']] }),
      S('Embed and store', 'EMBED', 'Each chunk becomes a vector. The store holds a 5 x 4 matrix (real embedding models use hundreds or thousands of dimensions).', {
        ents: {
          t: null,
          m: mx(-120, 0, [[0.62, 0.41, -0.55, 0.39], [0.71, -0.48, 0.12, 0.49], [0.33, 0.12, 0.78, -0.52], [0.18, 0.81, 0.31, 0.46], [0.25, 0.66, 0.44, -0.55]], { title: 'vectors (illustrative values)', dp: 2 }),
          v: db(...xy(260, 0), { label: 'vector store', color: 'store' }),
        },
      }, { hud: [['Shape', '(5, 4)']] }),
      S('Query, retrieve, assemble', 'QUERY', 'The question is embedded the same way and compared with every stored vector. The two best chunks go into the prompt.', {
        ents: {
          m: null,
          q: usr(...xy(-300, 0), { label: 'question' }),
          r: card(-20, 120, 'top 2', ['0.95 Unused days expire in March.', '0.43 Staff get 25 days ...'], { tone: 'green' }),
        },
        links: { qv: ln('q', 'v', { label: 'embed + search' }), vr: ln('v', 'r') },
      }, { hud: [['Query', 'leave expiry']], events: [pk('qv', '"unused leave?"', { c: 'request' }), pk('vr', 'top 2', { c: 'message' })] }),
    ],
    examples: [
      'A handbook assistant that indexes Markdown files from a docs repository on every merge.',
      'A legal search tool that keeps the page number of every chunk so answers can cite pages.',
      'A pipeline that stores the embedding model name with the index so mismatched queries are rejected.',
    ],
    code: { lang: 'python', title: 'every stage of a toy pipeline', src: `
# A full (toy) RAG pipeline, stage by stage, with counts so you can see the data change shape.
import re, numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD

raw = {
    "policy.md": "# Leave\\nStaff get 25 days of paid leave per year. Unused days expire in March.\\n"
                 "# Sick leave\\nReport sick leave before 10:00 on the first day.",
    "it.md": "# Laptops\\nLaptops are replaced every 4 years. Report lost laptops within 24 hours.",
}
# 1 load + 2 clean
docs = {k: re.sub(r"\\s+", " ", re.sub(r"^#.*$", "", v, flags=re.M)).strip() for k, v in raw.items()}
# 3 chunk (one sentence per chunk, keep the source)
chunks = [(src, s) for src, t in docs.items() for s in re.split(r"(?<=\\.)\\s+", t)]
# 4 embed (TF-IDF + SVD as a stand-in for a neural embedding model)
tfidf = TfidfVectorizer().fit([c for _, c in chunks])
svd = TruncatedSVD(n_components=4, random_state=0).fit(tfidf.transform([c for _, c in chunks]))
def embed(texts):
    v = svd.transform(tfidf.transform(texts)); return v / np.linalg.norm(v, axis=1, keepdims=True)
store = embed([c for _, c in chunks])           # 5 store
# 6 query -> 7 retrieve -> 8 assemble
q = "when do unused leave days expire"
scores = store @ embed([q])[0]
top = scores.argsort()[::-1][:2]
print(f"files {len(raw)} -> chunks {len(chunks)} -> vectors {store.shape}")
for i in top: print(f"  {scores[i]:.2f} [{chunks[i][0]}] {chunks[i][1]}")`, caption: 'Output: 2 files become 5 chunks and a (5, 4) vector matrix; the leave-expiry question retrieves "Unused days expire in March." at 0.95. TF-IDF plus SVD imitates an embedding model so it runs offline; real systems use a trained embedding model.' },
    details: [
      'Chunk size, overlap and the embedding model are the settings that most often change retrieval quality.',
      'Keep each stage\'s output inspectable (write chunks to a file or table) so you can read what the retriever sees.',
      'The same pipeline works with keyword search: replace the embed and vector search steps with a text index such as BM25.',
    ],
    myths: [
      ['"Chunking is a minor detail."', 'If the answer is split across two chunks or buried in a huge one, retrieval quality drops sharply. Chunking gets its own lessons for that reason.'],
      ['"More retrieved chunks always help."', 'Extra chunks add noise and cost, and models can overlook facts buried in long context.'],
    ],
    recap: ['Load, clean, chunk, embed, store; then query, retrieve, assemble, generate.', 'Track how data changes shape at each stage.', 'Early stages cause most quality problems.'],
    quiz: [
      Q('What does the chunking stage produce?', ['Vectors', 'Passages of text small enough to retrieve and fit in a prompt', 'Model weights', 'User sessions'], 1, 'Chunking splits long documents into retrievable passages, which are later embedded and stored.'),
      Q('Why store the source file name with each chunk?', ['To compress vectors', 'So answers can cite where the text came from', 'It speeds up the GPU', 'It is required by Python'], 1, 'Keeping the source lets the app show citations and lets you trace a bad answer back to its document.'),
    ],
    refs: ['rag-survey', 'sklearn-tfidf', 'claude-embeddings'],
  },
  {
    id: 'p8-1-rag-versus-fine-tuning', minutes: 9, level: 'Intermediate',
    summary: 'RAG adds knowledge at question time; fine-tuning changes the model\'s behaviour by training it on examples. Use RAG for changing or private facts with citations, fine-tuning for consistent style, format or narrow skills, and often both.',
    keywords: ['rag vs fine-tuning', 'fine-tuning', 'knowledge injection', 'style', 'citations', 'cost'],
    goals: ['Contrast RAG and fine-tuning', 'Match use cases to each approach', 'Know why fine-tuning is a poor way to store changing facts', 'Recognise when to combine them'],
    what: '**RAG** leaves the model unchanged and supplies facts in the prompt; updating knowledge means updating the index. **Fine-tuning** trains the model further on example inputs and outputs, changing its weights; it is good at teaching a **style**, **format** or **narrow task**, less good at reliably storing facts, and each update means another training run. A practical order is: **prompting first**, then **RAG** for knowledge, then **fine-tuning** for behaviour that prompts cannot get reliably.',
    why: 'Picking the wrong tool is expensive: fine-tuning on a policy manual that changes monthly means retraining monthly, while trying to force a strict output style through retrieval adds complexity without fixing behaviour.',
    analogy: 'RAG is giving an employee the current manual to consult. Fine-tuning is sending them on a training course. The course changes how they work; the manual tells them today\'s facts.',
    steps: [
      S('Two different levers', 'LEVERS', 'RAG changes what the model reads. Fine-tuning changes the model itself.', {
        ents: {
          a: card(-200, 0, 'RAG', ['model unchanged', 'facts in the prompt', 'update = re-index'], { tone: 'blue' }),
          b: card(200, 0, 'fine-tuning', ['weights updated', 'behaviour learned', 'update = retrain'], { tone: 'amber' }),
        },
      }, { hud: [['Changes', 'input vs model']] }),
      S('Compare on what matters', 'COMPARE', 'Most decisions come down to freshness, citations, permissions, style and cost.', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['need', 'RAG', 'fine-tuning'], [['facts change weekly', 'strong', 'weak'], ['cite sources', 'strong', 'weak'], ['per-user permissions', 'strong', 'weak'], ['fixed tone or format', 'weak', 'strong'], ['no retrieval latency', 'weak', 'strong']], { title: 'typical fit' }),
        },
      }, { hud: [['Rule of thumb', 'knowledge vs behaviour']] }),
      S('Score real use cases', 'DECIDE', 'A simple checklist points the HR assistant to RAG and a ticket labeller to fine-tuning.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'HR: RAG', v: 6, vl: '6', c: 'b' }, { l: 'HR: FT', v: 0.1, vl: '0', c: 'o' }, { l: 'triage: RAG', v: 0.1, vl: '0', c: 'b' }, { l: 'triage: FT', v: 4, vl: '4', c: 'o' }], { title: 'checklist scores', max: 6 }),
        },
      }, { hud: [['Prompting', 'try first']] }),
      S('Often both', 'COMBINE', 'A fine-tuned model can still receive retrieved context: the tuning teaches format and tone, retrieval supplies the facts.', {
        ents: {
          b: null,
          k: db(...xy(-260, 0), { label: 'index', color: 'store' }),
          m: bot(...xy(220, 0), { label: 'fine-tuned model', color: 'orange' }),
        },
        links: { km: ln('k', 'm', { label: 'retrieved facts' }) },
      }, { hud: [['Pattern', 'RAG + fine-tune']], events: [pk('km', 'context', { c: 'message' })] }),
    ],
    examples: [
      'A policy assistant uses RAG because policies change and answers must cite the source paragraph.',
      'A classifier for ticket categories is fine-tuned on 20,000 labelled tickets for consistent labels.',
      'A medical-coding tool fine-tunes for output format and uses RAG for the current code tables.',
    ],
    code: { lang: 'python', title: 'a decision checklist', src: `
# RAG or fine-tuning? Score a use case against the questions that usually decide it.
def recommend(case):
    rag = ft = 0
    if case["facts_change_often"]: rag += 2
    if case["needs_citations"]: rag += 2
    if case["per_user_permissions"]: rag += 2
    if case["needs_fixed_style_or_format"]: ft += 2
    if case["many_labelled_examples"]: ft += 1
    if case["latency_budget_ms"] < 300: ft += 1     # no retrieval step at query time
    choice = "RAG" if rag > ft else "fine-tuning" if ft > rag else "try prompting first"
    return rag, ft, choice

cases = {
    "HR policy assistant": dict(facts_change_often=True, needs_citations=True, per_user_permissions=True,
                                needs_fixed_style_or_format=False, many_labelled_examples=False, latency_budget_ms=2000),
    "ticket triage labels": dict(facts_change_often=False, needs_citations=False, per_user_permissions=False,
                                 needs_fixed_style_or_format=True, many_labelled_examples=True, latency_budget_ms=200),
}
for name, c in cases.items():
    rag, ft, choice = recommend(c)
    print(f"{name:22} RAG {rag}  fine-tune {ft}  -> {choice}")`, caption: 'Output: the HR assistant scores RAG 6, fine-tune 0; ticket triage scores RAG 0, fine-tune 4. The weights are a teaching heuristic, not a standard; adjust them to your constraints.' },
    details: [
      'Fine-tuning needs good training data, evaluation and hosting for the tuned model; RAG needs an index, a retriever and document pipelines.',
      'Model providers differ in which models can be fine-tuned and how. Check current documentation before planning.',
      'Fine-tuning is covered in detail in Phase 10.',
    ],
    myths: [
      ['"Fine-tune the model on your documents and it will know them."', 'Fine-tuning can shift what a model says, but it is an unreliable way to store exact facts and gives no citations. RAG is usually the better fit for knowledge.'],
      ['"RAG and fine-tuning are competitors."', 'They solve different problems and are often used together.'],
    ],
    recap: ['RAG adds knowledge at query time.', 'Fine-tuning changes behaviour and style.', 'Prompt first, RAG for facts, fine-tune for behaviour, combine when needed.'],
    quiz: [
      Q('Your product catalogue changes daily and answers must link to product pages. Which approach fits?', ['Fine-tuning weekly', 'RAG', 'A larger context window only', 'Lowering temperature'], 1, 'RAG reads the current catalogue at question time and can cite the page each fact came from.'),
      Q('You need every reply in a strict house style that prompting cannot get reliably. What should you try?', ['RAG', 'Fine-tuning', 'More retrieved chunks', 'A vector database'], 1, 'Fine-tuning on examples of the style teaches the behaviour directly, which retrieval does not do.'),
    ],
    refs: ['rag-paper', 'instructgpt-paper', 'rag-survey'],
    status: 'evolving',
  },
  {
    id: 'p8-1-knowledge-sources', minutes: 8, level: 'Beginner',
    summary: 'RAG can draw on wikis, PDFs, tickets, databases, spreadsheets and APIs. Each source needs a connector that turns it into a common document format with text, source, date and access rules.',
    keywords: ['knowledge sources', 'connectors', 'structured data', 'unstructured data', 'metadata', 'access control'],
    goals: ['List common knowledge sources for RAG', 'Tell structured from unstructured sources', 'Normalise sources into one document schema', 'Carry permissions and freshness with every document'],
    what: 'Knowledge sources come in two broad kinds. **Unstructured**: wiki pages, PDFs, emails, chat logs, transcripts. **Structured**: database rows, spreadsheets, product catalogues, API responses. A **connector** reads each source and produces records in one **common schema**: an id, the text, the **source**, an **updated** timestamp and an **ACL** (access control list: who may see it). Live, highly structured data (stock levels, account balances) is often better fetched with a direct query or tool call than embedded into an index.',
    why: 'Answers are only as current and as safe as the sources behind them. A common schema lets one retriever search everything while still respecting freshness and permissions.',
    analogy: 'Different suppliers deliver in boxes, crates and bags. The warehouse repacks everything into standard labelled bins so the pickers can find anything with one system.',
    steps: [
      S('Many sources', 'SOURCES', 'Real systems mix wikis, FAQs, ticket histories and databases, each with its own format.', {
        ents: {
          w: doc(...xy(-300, -100), { label: 'wiki' }),
          f: doc(...xy(-300, 0), { label: 'FAQ csv' }),
          t: doc(...xy(-300, 100), { label: 'tickets json' }),
          c: srv(...xy(-20, 0), { label: 'connectors', color: 'orange' }),
        },
        links: { wc: ln('w', 'c'), fc: ln('f', 'c'), tc: ln('t', 'c') },
      }, { hud: [['Sources', '3']], events: [pk('wc', 'md', { c: 'message' }), pk('fc', 'csv', { c: 'message' }), pk('tc', 'json', { c: 'message' })] }),
      S('One schema', 'NORMALISE', 'Every connector outputs the same fields, so the indexer does not care where text came from.', {
        ents: {
          s: card(300, 0, 'Document', ['id, text', 'source, updated', 'acl'], { tone: 'green' }),
        },
        links: { cs: ln('c', 's', { label: 'normalised' }) },
      }, { hud: [['Fields', '5']], events: [pk('cs', '3 docs', { c: 'message' })] }),
      S('Records you can trust', 'RESULT', 'The ticket keeps the team that may see it; the FAQ keeps its last update date for freshness checks.', {
        ents: {
          w: null, f: null, t: null, c: null, s: null,
          tb: tbl(0, 0, ['id', 'source', 'updated', 'acl'], [['wiki:vpn', 'wiki', '2026-09-15', 'all'], ['faq:How do I res', 'faq', '2026-10-02', 'all'], ['ticket:812', 'tickets', '2026-11-20', 'it']], { title: 'normalised documents', hl: { r: 2 } }),
        },
      }, { hud: [['Restricted', '1 doc']] }),
      S('Index or query live?', 'LIVE DATA', 'Text that changes slowly goes into the index. Fast-changing numbers are better fetched live at question time through a database query or tool call.', {
        ents: {
          tb: null,
          a: card(-200, 0, 'index it', ['policies, manuals', 'past tickets, FAQs'], { tone: 'blue' }),
          b: card(200, 0, 'query it live', ['stock levels', 'order status, balances'], { tone: 'amber' }),
        },
      }, { hud: [['Rule', 'freshness need']] }),
    ],
    examples: [
      'A support assistant indexing help-centre articles and resolved tickets, but calling the order API for order status.',
      'A sales assistant indexing product PDFs and querying the CRM live for account data.',
      'An internal search that drops documents whose source was deleted at the next sync.',
    ],
    code: { lang: 'python', title: 'three sources, one document schema', src: `
# Different knowledge sources, one normalised document format with metadata.
import csv, io, json
from dataclasses import dataclass, asdict

@dataclass
class Document:
    id: str
    text: str
    source: str
    updated: str
    acl: str          # who may see it

wiki_md = "# VPN setup\\nInstall the client and sign in with SSO."
faq_csv = "question,answer,updated\\nHow do I reset MFA?,Ask IT via the portal.,2026-10-02\\n"
tickets_json = '[{"id": 812, "body": "Printer on floor 3 jams with A3 paper.", "closed": "2026-11-20", "team": "it"}]'

docs = [Document("wiki:vpn", wiki_md.split("\\n", 1)[1], "wiki", "2026-09-15", "all")]
for row in csv.DictReader(io.StringIO(faq_csv)):
    docs.append(Document(f"faq:{row['question'][:12]}", f"Q: {row['question']} A: {row['answer']}", "faq", row["updated"], "all"))
for t in json.loads(tickets_json):
    docs.append(Document(f"ticket:{t['id']}", t["body"], "tickets", t["closed"], t["team"]))

for d in docs:
    print(asdict(d))`, caption: 'Output: three normalised records; the ticket carries acl "it" so the retriever can hide it from other teams. The ids and dates come from the sample data.' },
    details: [
      'Record the source system and source id so deletions and edits can be synced into the index.',
      'Copy permissions at index time and filter on them at query time; never rely on the model to hide restricted text.',
      'Chat logs and emails can contain personal data. Check what you are allowed to index before connecting them.',
    ],
    myths: [
      ['"Just dump everything into the index."', 'Stale, duplicated or restricted content leads to wrong or leaked answers. Choose sources and keep them in sync.'],
      ['"Structured data must be embedded too."', 'Exact numbers and live records are often better served by a direct query than by similarity search.'],
    ],
    recap: ['Sources: unstructured (docs) and structured (tables, APIs).', 'Connectors normalise into id, text, source, updated, ACL.', 'Index slow-changing text; query live data directly.'],
    quiz: [
      Q('Why store an ACL with each indexed document?', ['To speed up embedding', 'So retrieval can filter out documents the user may not see', 'To reduce chunk size', 'It replaces citations'], 1, 'Filtering on access rules at query time keeps restricted documents out of the prompt for users who lack permission.'),
      Q('Where should a live account balance usually come from in a RAG app?', ['The vector index', 'A direct query or tool call at question time', 'The model\'s training data', 'A cached PDF'], 1, 'Balances change constantly, so fetching them live avoids stale numbers that an index would contain.'),
    ],
    refs: ['rag-survey', 'claude-tool-use', 'owasp-access-control'],
  },
];
