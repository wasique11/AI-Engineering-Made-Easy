// Phase 7, section 3: Context Engineering
import { Q, S, bars, card, db, doc, ln, pk, pulse, srv, stk, tbl, toks, xy, note } from '../../engine/kit.js';

export default [
  {
    id: 'p7-3-context-windows', minutes: 9, level: 'Beginner',
    summary: 'In context engineering, the context window is a budget shared by everything the model sees on a turn: instructions, tool definitions, documents, history, tool results and the reserved answer. Track how full it is.',
    keywords: ['context window', 'context engineering', 'token budget', 'context usage', 'agent context', 'compaction'],
    goals: ['List every consumer of the context window', 'Measure how full a request is', 'Set a threshold that triggers compaction', 'Explain why agents fill windows quickly'],
    what: '**Context engineering** is the practice of deciding what goes into the model\'s context on every turn. The **context window** is its budget. Besides the obvious system prompt and question, windows fill with **tool definitions**, **retrieved documents**, **conversation history**, **tool results** and the **reserved output**. Agents that run many steps accumulate history and tool output fast, so production systems **measure usage per turn** and **compact** (summarise or clear old content) before hitting the limit.',
    why: 'Running out of context breaks long conversations and agent runs abruptly. Measuring usage lets you act early and keep the most useful information in view.',
    analogy: 'A whiteboard in a meeting room. Everyone adds notes, diagrams and printouts. Before it is full, someone photographs the old parts and wipes them so the important current work still fits.',
    steps: [
      S('Everything shares one budget', 'CONSUMERS', 'One agent turn with a 200,000-token window: history is the largest consumer at 47.5%.', {
        ents: {
          b: bars(0, 0, [{ l: 'history', v: 95, vl: '95k', c: 'b' }, { l: 'documents', v: 48, vl: '48k', c: 't' }, { l: 'tool results', v: 21, vl: '21k', c: 'o' }, { l: 'output', v: 8, vl: '8k', c: 'g' }, { l: 'tool defs', v: 6, vl: '6k', c: 'p' }, { l: 'system', v: 2.5, vl: '2.5k', c: 's' }], { title: 'tokens by part (example agent turn)', w: 520 }),
        },
      }, { hud: [['Total', '180.5k / 200k'], ['Full', '90.2%', 'bad']] }),
      S('Why agents fill up', 'GROWTH', 'Each agent step adds the model\'s reasoning, a tool call and its result. Ten steps with 8,000-token tool outputs add 80,000 tokens.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'step 1 +9k' }, { t: 'step 2 +9k' }, { t: 'step 3 +9k' }, { t: '...' }, { t: 'step 10 +9k', c: 'r' }], { title: 'history growth per step' }),
        },
      }, { hud: [['After 10 steps', '+90k']] }),
      S('Compact before the limit', 'THRESHOLD', 'At 80% usage, summarise older history and drop stale tool outputs, keeping decisions, open tasks and key facts.', {
        ents: {
          k: null,
          a: card(-220, 0, 'before: 90.2%', ['history 95k', 'old tool results 21k'], { tone: 'red' }),
          c: card(220, 0, 'after compaction: ~45%', ['history summary 6k', 'recent turns 15k'], { tone: 'green' }),
        },
        links: { ac: ln('a', 'c', { label: 'compact' }) },
      }, { hud: [['Trigger', '80% full']], events: [pk('ac', 'summarise', { c: 'request' })] }),
      S('Log usage per turn', 'MEASURE', 'Record tokens per part for every request. Dashboards show which part grows, which tells you what to compress or retrieve differently.', {
        ents: {
          a: null, c: null,
          d: db(...xy(0, 0), { label: 'per-turn usage log', color: 'blue' }),
        },
      }, { hud: [['Watch', 'largest part']] }),
    ],
    examples: [
      'A coding agent that summarises its earlier exploration once its context passes 80%.',
      'A chatbot that logs tokens per message part and finds tool definitions take 15% of every request.',
      'Trimming verbose JSON tool outputs to the needed fields before adding them to context.',
    ],
    code: { lang: 'python', title: 'measure how full a request is', src: `
WINDOW = 200_000                     # example context window in tokens

turn = {                             # token counts for one agent request (example numbers)
    "system prompt": 2_500,
    "tool definitions": 6_000,
    "retrieved documents": 48_000,
    "conversation history": 95_000,
    "tool results": 21_000,
    "reserved for output": 8_000,
}
used = sum(turn.values())
for part, n in sorted(turn.items(), key=lambda kv: -kv[1]):
    print(f"{part:22s} {n:>7,}  {n / WINDOW:5.1%}")
print(f"{'total':22s} {used:>7,}  {used / WINDOW:5.1%}")
if used > 0.8 * WINDOW:
    print("warning: over 80% full; compact history before the next turn")`, caption: 'Output: each part with its tokens and share (history 47.5% largest), total 180,500 (90.2%), then the warning to compact.' },
    details: [
      'Tool definitions are sent on every request that offers tools; many large tools can use thousands of tokens.',
      'Some platforms offer server-side context management, such as automatically clearing old tool results.',
      'Phase 6 covered context windows as a model property; here the focus is managing them in applications.',
    ],
    myths: [
      ['"A huge window means I never have to manage context."', 'Costs, latency and attention quality still degrade as windows fill; management stays necessary.'],
      ['"Only conversation history fills the window."', 'Tool definitions, documents and tool outputs often take more.'],
    ],
    recap: ['The window is a budget shared by every part of the request.', 'Agents fill it quickly with steps and tool output.', 'Measure per turn; compact at a threshold.'],
    quiz: [
      Q('Which of these does NOT consume context window tokens?', ['Tool definitions', 'Retrieved documents', 'The model\'s weights', 'Reserved output tokens'], 2, 'Weights live in GPU memory, not in the prompt; everything the model reads or writes in the request counts against the window.'),
      Q('An agent\'s context is at 85% after 12 steps. Best next action?', ['Add more tools', 'Compact: summarise older steps and drop stale tool output', 'Raise temperature', 'Start sending images'], 1, 'Compacting preserves key information while freeing space before the window overflows.'),
    ],
    refs: ['anthropic-context-eng', 'claude-context-windows', 'claude-context-editing'],
  },
  {
    id: 'p7-3-context-construction', minutes: 10, level: 'Intermediate',
    summary: 'Context construction is assembling the information for each model call from many sources, such as instructions, user profile, retrieved documents and tool results, into one consistent, labelled layout.',
    keywords: ['context construction', 'context assembly', 'prompt assembly', 'sources', 'tagging', 'citations', 'metadata'],
    goals: ['List common context sources', 'Assemble them in a fixed, labelled layout', 'Attach ids and sources for citations', 'Keep construction code testable'],
    what: '**Context construction** is the code that builds what the model sees. Typical sources: **instructions** (system prompt), **user profile or session state**, **retrieved documents**, **tool results**, **conversation history** and the **current question**. A good builder uses a **fixed order**, wraps each source in **labelled tags**, attaches **ids and source names** so answers can cite them, and is a pure function you can unit-test with fixtures.',
    why: 'The same model gives very different answers depending on what context it gets and how clearly it is laid out. Treating construction as real code makes behaviour predictable and debuggable.',
    analogy: 'A chef\'s mise en place: every ingredient measured, labelled and placed in the same spot before cooking, so nothing is forgotten or confused.',
    steps: [
      S('Gather sources', 'SOURCES', 'Four sources feed one request about a refund for invoice INV-88.', {
        ents: {
          i: card(-300, -150, 'instructions', ['answer from sources, cite ids'], { tone: 'violet' }),
          u: card(-300, -50, 'user profile', ['plan: business; region: EU'], { tone: 'blue' }),
          d: doc(...xy(-300, 50), { label: 'refund-policy.md' }),
          t: card(-300, 150, 'tool: get_invoice', ['INV-88 paid, 49'], { tone: 'amber' }),
          b: srv(...xy(150, 0), { label: 'context builder', color: 'orange' }),
        },
        links: { ib: ln('i', 'b'), ub: ln('u', 'b'), db: ln('d', 'b'), tb: ln('t', 'b') },
      }, { hud: [['Sources', 4]], events: [pk('ib', 'rules', { c: 'request' }), pk('ub', 'profile', { c: 'request' }), pk('db', 'doc', { c: 'request' }), pk('tb', 'result', { c: 'request' })] }),
      S('Fixed, labelled layout', 'LAYOUT', 'Instructions first, then profile, documents with ids, tool results, and the question last. Same order every time.', {
        ents: {
          i: null, u: null, d: null, t: null, b: null,
          s: stk(...xy(0, 40), ['instructions', '<user_profile>', '<documents> id=1 source=...', '<tool_results>', '<question>'], { label: 'constructed context', colors: ['purple', 'blue', 'teal', 'orange', 'green'] }),
        },
        links: {},
      }, { hud: [['Order', 'fixed']] }),
      S('Ids make citations possible', 'CITE', 'Because each document has an id and source, the answer can say "[1] refund-policy.md", and your UI can link to it.', {
        ents: {
          s: null,
          a: card(0, 0, 'answer', ['Your refund for INV-88 will be issued', 'within 5 business days [1].', '[1] refund-policy.md'], { tone: 'green' }),
        },
      }, { hud: [['Traceable', 'yes', 'good']] }),
      S('Test the builder', 'TEST', 'The builder is a pure function: same inputs, same output. Unit tests check order, tags, escaping and size limits without calling a model.', {
        ents: {
          a: null,
          t: tbl(0, 0, ['test', 'checks'], [['order', 'question is last'], ['tags', 'every document wrapped with id'], ['escaping', 'user text cannot close a tag'], ['budget', 'total under N tokens']], { title: 'builder unit tests' }),
        },
      }, { hud: [['Model calls in tests', 0]] }),
    ],
    examples: [
      'A support bot combining CRM data, policy documents and order status for each reply.',
      'A coding assistant adding the open file, related files and test output to each request.',
      'An agent that inserts only the last 3 tool results in full and summaries of older ones.',
    ],
    code: { lang: 'python', title: 'assemble context from several sources', src: `
def build_context(instructions, user_profile, documents, tool_results, question):
    """Assemble every source into one predictable, tagged layout."""
    docs = "\\n".join(f'<document id="{i}" source="{d["source"]}">\\n{d["text"]}\\n</document>'
                     for i, d in enumerate(documents, 1))
    tools = "\\n".join(f'<tool_result name="{t["name"]}">{t["output"]}</tool_result>' for t in tool_results)
    return (f"{instructions}\\n\\n<user_profile>\\n{user_profile}\\n</user_profile>\\n\\n"
            f"<documents>\\n{docs}\\n</documents>\\n\\n<tool_results>\\n{tools}\\n</tool_results>\\n\\n"
            f"<question>\\n{question}\\n</question>")

print(build_context(
    instructions="Answer using only the documents and tool results. Cite document ids.",
    user_profile="plan: business; region: EU",
    documents=[{"source": "refund-policy.md", "text": "Refunds are issued within 5 business days."}],
    tool_results=[{"name": "get_invoice", "output": '{"invoice": "INV-88", "status": "paid", "amount": 49}'}],
    question="When will I get my refund for INV-88?",
))`, caption: 'Output: the full constructed context with instructions, <user_profile>, <documents> (id and source), <tool_results> and <question>. No model is called.' },
    details: [
      'Keep source metadata (dates, owners, access level) alongside content so you can filter before construction.',
      'Log the constructed context (or a hash and sizes) for debugging, following your privacy rules.',
      'Escaping user and document text prevents it from breaking your tag structure.',
    ],
    myths: [
      ['"Context construction is just string concatenation."', 'It involves selection, ordering, labelling, escaping and budgeting, and deserves tests.'],
      ['"More sources always give better answers."', 'Irrelevant or conflicting sources can lower quality; include what the task needs.'],
    ],
    recap: ['Gather instructions, profile, documents, tool results, history, question.', 'Use a fixed, tagged layout with ids.', 'Keep the builder pure and tested.'],
    quiz: [
      Q('Why attach ids and source names to each document in the context?', ['To increase tokens', 'So answers can cite sources and you can trace them', 'Because models require ids', 'To hide documents'], 1, 'Ids let the model reference specific documents and let your app show or verify those citations.'),
      Q('Why make the context builder a pure function?', ['It runs faster on GPUs', 'It can be unit-tested without calling a model', 'APIs require it', 'It saves memory'], 1, 'Same inputs give the same output, so order, tags and limits can be tested cheaply and reliably.'),
    ],
    refs: ['anthropic-context-eng', 'claude-prompt-best'],
  },
  {
    id: 'p7-3-context-selection', minutes: 10, level: 'Intermediate',
    summary: 'Context selection chooses which candidate snippets to include, usually by scoring relevance to the question and keeping the top results above a threshold. Good selection beats stuffing everything in.',
    keywords: ['context selection', 'relevance scoring', 'top-k', 'threshold', 'tf-idf', 'semantic search', 'retrieval'],
    goals: ['Score candidates for relevance', 'Combine top-k with a minimum score', 'Recognise limits of keyword matching', 'Tune selection with evaluation'],
    what: '**Context selection** decides what earns a place in the window. Score each candidate against the question, using keyword methods (TF-IDF, BM25), embeddings (semantic similarity) or both, then keep the **top k** results that also pass a **minimum score**. Phase 8 covers retrieval in depth; the core idea here is that relevance is measured, and both k and the threshold are tuned using evaluation data.',
    why: 'Including irrelevant text costs tokens and can distract the model into wrong answers. Excluding the key snippet guarantees a wrong or "I don\'t know" answer.',
    analogy: 'Packing for a trip by checking each item against the itinerary. Hiking boots for the mountain day stay; the ski jacket for a summer trip does not, even if there is space.',
    steps: [
      S('Score every candidate', 'SCORE', 'TF-IDF cosine similarity between the question and five snippets. The two refund snippets score 0.39 and 0.35; the rest score 0.', {
        ents: {
          b: bars(0, 0, [{ l: 'refunds issued...', v: 0.39, vl: '0.39', c: 'g' }, { l: 'request a refund...', v: 0.35, vl: '0.35', c: 'g' }, { l: 'office closed...', v: 0, vl: '0', c: 's' }, { l: 'invoices emailed...', v: 0, vl: '0', c: 's' }, { l: 'password resets...', v: 0, vl: '0', c: 's' }], { title: 'relevance to the question', w: 520, max: 0.5 }),
        },
      }, { hud: [['Candidates', 5]] }),
      S('Top-k plus a threshold', 'SELECT', 'Take the top 3, but only those scoring at least 0.10. Two pass; padding the context with zero-score snippets would only add noise.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'refunds issued (0.39)', c: 'g' }, { t: 'request a refund (0.35)', c: 'g' }, { t: 'office closed (0.00)', c: 'r' }], { title: 'top 3, min score 0.10' }),
        },
      }, { hud: [['Kept', '2 of 5']] }),
      S('Keywords miss synonyms', 'LIMITS', 'TF-IDF matches exact words. Asked "how long does it take", the "refunds issued within 5 days" snippet scored 0 because "refund" and "refunds" are different tokens to it. Embeddings or hybrid search fix much of this.', {
        ents: {
          k: null,
          a: card(-210, 0, 'keyword match', ['"refund" vs "refunds": no match', 'no synonyms'], { tone: 'red' }),
          b: card(210, 0, 'embeddings / hybrid', ['matches meaning:', '"money back" ~ "refund"'], { tone: 'green' }),
        },
      }, { hud: [['Phase 8', 'hybrid retrieval']] }),
      S('Tune k and the threshold', 'TUNE', 'Measure answer quality and token cost for different settings on a labelled set, then pick the cheapest setting that keeps quality.', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['k', 'min score', 'answer accuracy', 'avg tokens'], [['1', '0.10', '0.78', '400'], ['3', '0.10', '0.88', '1,100'], ['8', '0.00', '0.86', '2,900']], { title: 'tuning results (illustrative)', hl: { 1: 'g' } }),
        },
      }, { hud: [['Choose', 'k = 3']] }),
    ],
    examples: [
      'Selecting the 3 most relevant help-centre articles for each support question.',
      'Choosing which files to show a coding assistant based on symbols mentioned in the task.',
      'Dropping all retrieved snippets below a similarity threshold and answering "not found" instead.',
    ],
    code: { lang: 'python', title: 'select context by TF-IDF relevance', src: `
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

snippets = [
    "Refunds are issued within 5 business days after approval.",
    "To request a refund, open Billing and choose the invoice.",
    "Our office is closed on public holidays.",
    "Invoices are emailed on the first day of each month.",
    "Password resets expire after 30 minutes.",
]
question = "How do I request a refund, and when are refunds issued?"

vec = TfidfVectorizer(stop_words="english").fit(snippets + [question])
scores = cosine_similarity(vec.transform([question]), vec.transform(snippets))[0]

K, MIN_SCORE = 3, 0.10
ranked = sorted(zip(scores, snippets), reverse=True)
selected = [(round(s, 2), t) for s, t in ranked[:K] if s >= MIN_SCORE]
for s, t in selected:
    print(s, t)
print(f"kept {len(selected)} of {len(snippets)} snippets")`, caption: 'Output: 0.39 for the "Refunds are issued" snippet and 0.35 for "To request a refund", then "kept 2 of 5 snippets".' },
    details: [
      'Relevance scores from different methods are not on the same scale; tune thresholds per method.',
      'Selection can also use metadata: recency, document type, user permissions.',
      'Re-ranking with a stronger model (Phase 8) often improves the final order of selected snippets.',
    ],
    myths: [
      ['"Fill the window to be safe."', 'Extra irrelevant text can reduce accuracy and always costs more.'],
      ['"A fixed k works for every question."', 'Some questions need one snippet, others several; thresholds help adapt.'],
    ],
    recap: ['Score candidates for relevance.', 'Keep top k above a minimum score.', 'Tune both on evaluation data; use semantic or hybrid search for meaning.'],
    quiz: [
      Q('Why combine top-k with a minimum score?', ['To always include k items', 'To avoid adding low-relevance items when few good ones exist', 'To speed up the model', 'Because TF-IDF requires it'], 1, 'The threshold stops irrelevant snippets from filling slots just because k allows them.'),
      Q('TF-IDF gives "money back" zero similarity to "refund". What would help?', ['Higher k', 'Embedding-based or hybrid search', 'Shorter snippets', 'Removing stop words'], 1, 'Embeddings capture meaning, so different words with similar meaning score as related.'),
    ],
    refs: ['sklearn-feature-extraction', 'anthropic-context-eng', 'distracted-paper'],
  },
  {
    id: 'p7-3-context-compression', minutes: 10, level: 'Intermediate',
    summary: 'Context compression shrinks content while keeping what matters for the task, by extracting relevant sentences, summarising, or trimming structured data, trading a little risk of lost detail for big token savings.',
    keywords: ['context compression', 'extractive summarisation', 'abstractive summarisation', 'prompt compression', 'trimming', 'llmlingua'],
    goals: ['Compress text extractively by query relevance', 'Know when to summarise instead', 'Trim tool output and JSON', 'Measure what compression loses'],
    what: '**Context compression** reduces tokens while preserving task-relevant information. **Extractive** methods keep the most relevant original sentences, so facts stay verbatim. **Abstractive** methods ask a model to summarise, which compresses more but can drop or distort details. For structured data, **trimming** to the needed fields often saves the most. Research methods such as LLMLingua drop low-information tokens automatically. Always check compressed context still answers your evaluation questions.',
    why: 'Compression lets you fit more useful information, lower cost and latency, and keep agents running longer. Done carelessly, it removes the one detail the answer needed.',
    analogy: 'Highlighting a textbook before an exam. You keep the key sentences, not the whole chapter, but if you highlight badly you miss the question\'s answer.',
    steps: [
      S('Start long', 'INPUT', 'A 47-word page about the company, of which only two sentences relate to the question about annual plan refunds.', {
        ents: {
          k: toks(0, 0, [{ t: 'founded 2015, 40 countries', c: 's' }, { t: 'billing team Mon-Fri', c: 's' }, { t: 'annual refunds within 5 days', c: 'g' }, { t: 'monthly not refundable after 14 days', c: 'g' }, { t: 'gift cards', c: 's' }], { title: 'sentences on the page', maxW: 560 }),
        },
      }, { hud: [['Tokens (words)', 47]] }),
      S('Keep relevant sentences', 'EXTRACT', 'Sentences sharing the most words with the question are kept, in their original order. 47 words become 20.', {
        ents: {
          k: null,
          c: card(0, 0, 'compressed', ['Refunds for annual plans are issued within 5', 'business days of approval. Monthly plans are', 'not refundable after 14 days.'], { tone: 'green' }),
        },
      }, { hud: [['Tokens', '47 -> 20'], ['Saved', '57%', 'good']] }),
      S('Extract, summarise or trim', 'METHODS', 'Pick the method by what must survive compression: exact wording, the gist, or specific fields.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['method', 'keeps', 'risk'], [['extractive (sentences)', 'exact wording', 'may keep too much'], ['abstractive (LLM summary)', 'gist, more compression', 'lost or changed details'], ['trim structured data', 'only needed fields', 'missing a field later'], ['token-level (LLMLingua-style)', 'dense text', 'less readable, needs testing']], { title: 'compression methods' }),
        },
      }, { hud: [['Numbers, names, dates', 'keep verbatim']] }),
      S('Check what was lost', 'EVALUATE', 'Run your evaluation questions against compressed and uncompressed context. If accuracy drops, compress less or switch method.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'full context', v: 0.9, vl: '0.90', c: 'b' }, { l: 'extractive', v: 0.89, vl: '0.89', c: 'g' }, { l: 'aggressive summary', v: 0.78, vl: '0.78', c: 'r' }], { title: 'answer accuracy (illustrative)', w: 420, max: 1 }),
        },
      }, { hud: [['Keep', 'extractive']] }),
    ],
    examples: [
      'Keeping only error lines and the last 20 lines of a long build log for a debugging agent.',
      'Reducing a 300-field JSON customer record to the 6 fields relevant to billing questions.',
      'Summarising each old meeting transcript to decisions and action items.',
    ],
    code: { lang: 'python', title: 'extractive compression by query overlap', src: `
import re

def n_tok(text):
    return len(text.split())                         # word count as a stand-in for tokens

def compress(text, query, keep=2):
    """Extractive compression: keep the sentences that share the most words with the query."""
    q = set(re.findall(r"[a-z]+", query.lower()))
    sentences = re.split(r"(?<=[.!?])\\s+", text)
    scored = sorted(enumerate(sentences), key=lambda s: -len(q & set(re.findall(r"[a-z]+", s[1].lower()))))
    chosen = sorted(scored[:keep])                    # restore original order
    return " ".join(s for _, s in chosen)

page = ("Acme Cloud was founded in 2015 and serves customers in 40 countries. "
        "Our billing team works Monday to Friday. "
        "Refunds for annual plans are issued within 5 business days of approval. "
        "Monthly plans are not refundable after 14 days. "
        "We also offer gift cards in several designs.")
query = "Are annual plans refundable and how fast are refunds issued?"
short = compress(page, query)
print(short)
print(f"{n_tok(page)} -> {n_tok(short)} tokens")`, caption: 'Output: the two sentences about annual and monthly refunds, then "47 -> 20 tokens" (words stand in for tokens).' },
    details: [
      'Compression itself can cost tokens if it uses an LLM; it pays off when the compressed text is reused or much shorter.',
      'Keep a pointer to the original (document id, URL) so an agent can fetch the full text if needed.',
      'Some providers offer automatic clearing of old tool results, a simple form of compression for agents.',
    ],
    myths: [
      ['"Summaries preserve all the facts."', 'Abstractive summaries can drop or alter details; keep critical facts verbatim.'],
      ['"Compression is only for very long documents."', 'Trimming verbose tool outputs and JSON often gives the biggest everyday savings.'],
    ],
    recap: ['Extractive keeps wording; abstractive compresses more but risks detail.', 'Trim structured data to needed fields.', 'Evaluate accuracy after compressing.'],
    quiz: [
      Q('Which compression keeps exact numbers and names most safely?', ['Abstractive summary', 'Extractive selection of original sentences', 'Random truncation', 'Translation'], 1, 'Extractive methods copy original sentences, so facts are not rewritten and cannot be distorted.'),
      Q('A tool returns 300 JSON fields; the task needs 6. Best compression?', ['Summarise the JSON', 'Trim to the 6 needed fields', 'Drop the tool result', 'Send all 300'], 1, 'Selecting needed fields removes most tokens with no risk of losing what the task uses.'),
    ],
    refs: ['llmlingua-paper', 'anthropic-context-eng', 'claude-context-editing'],
  },
  {
    id: 'p7-3-context-prioritization', minutes: 9, level: 'Intermediate',
    summary: 'Context prioritisation decides what wins when everything does not fit: must-have items always go in, and optional items are added by value per token until the budget is spent.',
    keywords: ['context prioritisation', 'must-have context', 'token budget', 'value per token', 'greedy selection', 'knapsack'],
    goals: ['Separate must-have from optional context', 'Rank optional items by value per token', 'Fill a budget greedily', 'Revisit priorities with evaluation'],
    what: '**Prioritisation** is selection under a budget. Mark **must-haves** (system rules, the current question, required user data) that are always included. Give optional items a **value** (relevance score, recency, importance) and a **cost** in tokens. A simple, effective rule: sort optional items by **value per token** and add them while they fit, a greedy approach to the classic knapsack problem.',
    why: 'Without explicit priorities, whatever is added first wins, which is often old history rather than the key document. Explicit rules make trade-offs visible and tunable.',
    analogy: 'Filling a small suitcase. Passport and medicine go in no matter what; after that, small items that are very useful come before bulky items you might use.',
    steps: [
      S('Must-haves first', 'MUST', 'System rules (800) and the current question (60) always go in. 3,140 of 4,000 tokens remain.', {
        ents: {
          b: bars(0, 0, [{ l: 'budget', v: 4000, vl: '4,000', c: 's' }, { l: 'must-haves', v: 860, vl: '860', c: 'p' }, { l: 'remaining', v: 3140, vl: '3,140', c: 'b' }], { title: 'tokens', w: 400 }),
        },
      }, { hud: [['Left', '3,140']] }),
      S('Rank by value per token', 'RANK', 'The invoice (value 7, 300 tokens) is the best deal. Old chat turns (value 2, 4,000 tokens) are the worst.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['item', 'tokens', 'value', 'value / 1k tokens'], [['last invoice', '300', '7', '23.3'], ['refund policy', '1,200', '8', '6.7'], ['billing FAQ', '1,500', '4', '2.7'], ['marketing page', '900', '1', '1.1'], ['old chat 1-20', '4,000', '2', '0.5']], { title: 'optional items' }),
        },
      }, { hud: [['Rule', 'highest ratio first']] }),
      S('Fill greedily', 'FILL', 'Add in ratio order while items fit: invoice, policy, FAQ. The marketing page (900) no longer fits in the 140 left; old chat never fits.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'rules 800', c: 'p' }, { t: 'question 60', c: 'p' }, { t: 'invoice 300', c: 'g' }, { t: 'policy 1,200', c: 'g' }, { t: 'FAQ 1,500', c: 'g' }, { t: 'marketing 900', c: 'r' }, { t: 'old chat 4,000', c: 'r' }], { title: 'decisions', maxW: 560 }),
        },
      }, { hud: [['Used', '3,860 / 4,000']] }),
      S('Values come from somewhere', 'TUNE', 'Values combine relevance scores, recency and business rules. Check them against evaluation results; if answers often need old chat, raise its value or summarise it to lower its cost.', {
        ents: {
          k: null,
          a: card(-200, 0, 'value inputs', ['retrieval score', 'recency', 'business importance'], { tone: 'blue' }),
          c: card(200, 0, 'cost reducers', ['summarise', 'trim fields', 'shorter excerpts'], { tone: 'green' }),
        },
      }, { hud: [['Evaluate', 'answers with each policy']] }),
    ],
    examples: [
      'Always including the customer\'s account status, then filling the rest with policy excerpts.',
      'Preferring a 200-token summary of old chat over 4,000 tokens of raw turns.',
      'An agent always keeping the task plan and latest error, dropping older successful tool outputs first.',
    ],
    code: { lang: 'python', title: 'greedy fill by value per token', src: `
items = [  # (name, tokens, value, must_have)
    ("system rules", 800, 10, True),
    ("current question", 60, 10, True),
    ("refund policy (score 0.91)", 1_200, 8, False),
    ("customer's last invoice", 300, 7, False),
    ("billing FAQ (score 0.62)", 1_500, 4, False),
    ("old chat turns 1-20", 4_000, 2, False),
    ("marketing page (score 0.21)", 900, 1, False),
]
BUDGET = 4_000

chosen = [i for i in items if i[3]]                          # must-haves always go in
left = BUDGET - sum(i[1] for i in chosen)
optional = sorted((i for i in items if not i[3]), key=lambda i: i[2] / i[1], reverse=True)  # value per token
for name, tok, value, _ in optional:
    if tok <= left:
        chosen.append((name, tok, value, False)); left -= tok
for name, tok, *_ in chosen:
    print(f"{tok:>5}  {name}")
print(f"{BUDGET - left} of {BUDGET} tokens used")`, caption: 'Output: system rules, current question, last invoice, refund policy and billing FAQ selected, then "3860 of 4000 tokens used".' },
    details: [
      'Greedy by ratio is not always optimal, but it is simple, fast and usually close; exact knapsack solvers are rarely needed.',
      'After selecting, order items for the model (for example instructions first, question last); selection order and layout order differ.',
      'Large must-haves can crowd everything else out; check they really are must-haves.',
    ],
    myths: [
      ['"Newest content always matters most."', 'A stable policy document may be more valuable than the last few chat messages.'],
      ['"Prioritisation needs machine learning."', 'Simple value and cost rules work well and are easy to explain and tune.'],
    ],
    recap: ['Must-haves always included.', 'Optional items ranked by value per token, filled greedily.', 'Tune values and reduce costs with summaries and trimming.'],
    quiz: [
      Q('Item A: value 6, 300 tokens. Item B: value 9, 1,800 tokens. Which has higher value per token?', ['A', 'B', 'Equal', 'Cannot tell'], 0, 'A gives 6/300 = 0.02 per token and B gives 9/1,800 = 0.005, so A is four times better per token.'),
      Q('What is always included regardless of budget pressure?', ['Old chat history', 'Must-haves such as system rules and the current question', 'Marketing pages', 'All retrieved documents'], 1, 'Without instructions and the question, the model cannot do the task at all, so they are never dropped.'),
    ],
    refs: ['anthropic-context-eng', 'lost-in-middle'],
  },
  {
    id: 'p7-3-long-context-management', minutes: 10, level: 'Intermediate',
    summary: 'When content is longer than the window, or too long to use well, split it into chunks and process them in stages, such as map-reduce summarisation, or retrieve only the relevant parts.',
    keywords: ['long context', 'chunking', 'map-reduce', 'hierarchical summarisation', 'refine', 'long documents', 'retrieval'],
    goals: ['Chunk long text with overlap', 'Apply map-reduce summarisation', 'Choose between long-context, retrieval and staged processing', 'Know the quality risks of each'],
    what: 'Options for long inputs: **send it all** if it fits and the model handles long context well; **retrieve** only relevant chunks (RAG) for question answering; or **process in stages**. In **map-reduce**, the text is split into **chunks** with a little **overlap**, each chunk is processed separately (map, can run in parallel), and the partial results are combined (reduce). **Refine** processes chunks in order, updating a running result. Each staged method loses some cross-chunk context, so test on real documents.',
    why: 'Contracts, codebases, transcripts and reports often exceed what fits or what a model uses reliably. Staged processing makes them tractable and parallel.',
    analogy: 'Reviewing a 500-page report as a team: each person summarises one section, then an editor combines the section summaries into one executive summary.',
    steps: [
      S('Split with overlap', 'CHUNK', 'A 10,000-word document becomes 4 chunks of up to 3,000 words, each overlapping the previous by 200 words so sentences at boundaries are not cut off.', {
        ents: {
          k: toks(0, 0, [{ t: 'chunk 1: 0-3,000', c: 'b' }, { t: 'chunk 2: 2,800-5,800', c: 'b' }, { t: 'chunk 3: 5,600-8,600', c: 'b' }, { t: 'chunk 4: 8,400-10,000', c: 'b' }], { title: '10,000 words, size 3,000, overlap 200', maxW: 560 }),
        },
      }, { hud: [['Chunks', 4]] }),
      S('Map in parallel', 'MAP', 'Each chunk is summarised by its own call. Calls run in parallel, so total time is close to one call.', {
        ents: {
          k: null,
          c1: doc(...xy(-300, -120), { label: 'chunk 1' }), c2: doc(...xy(-300, -40), { label: 'chunk 2' }), c3: doc(...xy(-300, 40), { label: 'chunk 3' }), c4: doc(...xy(-300, 120), { label: 'chunk 4' }),
          m: srv(...xy(0, 0), { label: 'LLM (4 parallel calls)', color: 'purple' }),
          p: card(280, 0, 'partial summaries', ['4 short texts'], { tone: 'amber' }),
        },
        links: { a: ln('c1', 'm'), b: ln('c2', 'm'), c: ln('c3', 'm'), d: ln('c4', 'm'), mp: ln('m', 'p') },
      }, { hud: [['Calls', 4]], events: [pk('a', '1', { c: 'request' }), pk('b', '2', { c: 'request' }), pk('c', '3', { c: 'request' }), pk('d', '4', { c: 'request' }), pk('mp', 'summaries', { c: 'message' })] }),
      S('Reduce', 'REDUCE', 'One final call combines the partial summaries. For very long inputs the reduce step can itself be staged (hierarchical).', {
        ents: {
          c1: null, c2: null, c3: null, c4: null, m: null,
          p: card(-220, 0, 'partial summaries', ['4 short texts'], { tone: 'amber' }),
          f: card(220, 0, 'final summary', ['one combined result'], { tone: 'green' }),
        },
        links: { pf: ln('p', 'f', { label: 'reduce call' }) },
      }, { hud: [['Total calls', 5]], events: [pk('pf', 'combine', { c: 'request' })] }),
      S('Pick a strategy', 'CHOOSE', 'Match the strategy to the task: question answering, whole-document summaries, timelines or global analysis.', {
        ents: {
          p: null, f: null,
          t: tbl(0, 0, ['task', 'good strategy', 'watch out'], [['answer a question about a manual', 'retrieval (RAG)', 'missed chunks'], ['summarise a whole report', 'map-reduce', 'cross-chunk links lost'], ['track a story or timeline', 'refine (sequential)', 'slow, order-dependent'], ['fits and needs global view', 'send it all', 'cost, middle of context']], { title: 'long-context strategies' }),
        },
      }, { hud: [['Test on', 'real documents']] }),
    ],
    examples: [
      'Summarising a 3-hour meeting transcript by 15-minute segments, then combining.',
      'Reviewing a large codebase file by file, then asking for a cross-file overview from the per-file notes.',
      'Answering policy questions over 2,000 pages with retrieval instead of long-context stuffing.',
    ],
    code: { lang: 'python', title: 'chunk with overlap and map-reduce', src: `
def chunk(words, size, overlap):
    step = size - overlap
    return [words[i:i + size] for i in range(0, max(1, len(words) - overlap), step)]

def summarise(text):
    """Stand-in for an LLM call: keep the first 8 words. Replace with a real model call."""
    return " ".join(text.split()[:8]) + " ..."

document = " ".join(f"w{i}" for i in range(10_000))     # a 10,000-word document
pieces = chunk(document.split(), size=3_000, overlap=200)
print(len(pieces), "chunks of up to 3,000 words")

partials = [summarise(" ".join(p)) for p in pieces]      # map: one call per chunk (can run in parallel)
final = summarise(" ".join(partials))                    # reduce: one call over the partial summaries
print(len(partials), "partial summaries ->", final)`, caption: 'Output: "4 chunks of up to 3,000 words", then "4 partial summaries ->" and a stand-in summary. summarise() just keeps the first 8 words; replace it with a real model call.' },
    details: [
      'Chunk on natural boundaries (sections, paragraphs) when possible rather than fixed word counts.',
      'Include the chunk\'s position or heading in each map prompt so partial results keep their context.',
      'Map-reduce multiplies calls; budget the cost before running it on many documents.',
    ],
    myths: [
      ['"If a model supports 1M tokens, chunking is obsolete."', 'Cost, latency and uneven use of long context keep staged and retrieval methods useful.'],
      ['"Overlap wastes tokens for no reason."', 'Overlap keeps sentences and ideas at chunk boundaries intact, at a small cost.'],
    ],
    recap: ['Options: send all, retrieve, or process in stages.', 'Map-reduce: chunk with overlap, process in parallel, combine.', 'Choose by task; test on real documents.'],
    quiz: [
      Q('Why overlap chunks?', ['To double cost', 'To avoid cutting sentences and ideas at chunk boundaries', 'Models require it', 'To sort chunks'], 1, 'A small overlap keeps context that would otherwise be split between two chunks.'),
      Q('In map-reduce summarisation, which step can run in parallel?', ['The reduce step', 'The map step over chunks', 'Neither', 'Only tokenisation'], 1, 'Each chunk is processed independently in the map step, so those calls can run at the same time.'),
    ],
    refs: ['lost-in-middle', 'claude-context-windows', 'anthropic-context-eng'],
  },
  {
    id: 'p7-3-conversation-history', minutes: 9, level: 'Beginner',
    summary: 'Chat apps keep recent turns verbatim and fold older turns into a running summary, so long conversations stay within budget while key facts like order numbers survive.',
    keywords: ['conversation history', 'chat memory', 'rolling summary', 'sliding window', 'stateless api', 'session state'],
    goals: ['Explain why history must be resent', 'Implement a sliding window of recent turns', 'Fold older turns into a summary', 'Keep critical facts from being lost'],
    what: 'LLM APIs are **stateless**: every request must include whatever conversation the model should see. Common strategies: send the **full history** (simple, grows forever), a **sliding window** of the last N turns (bounded, forgets older facts), or a **rolling summary** of older turns plus recent turns verbatim (bounded, keeps key facts). Critical facts can also be stored as structured **session state** (for example order_id = A12) instead of relying on text.',
    why: 'Users expect assistants to remember what they said ten messages ago. Forgetting an order number or a stated preference is one of the most visible failures in chat products.',
    analogy: 'A doctor\'s notes. They do not re-read every past conversation word for word, but the chart keeps a summary of history plus the details of today\'s visit.',
    steps: [
      S('Stateless by default', 'STATELESS', 'The API keeps nothing between calls. Your app stores the conversation and sends it again each time.', {
        ents: {
          a: srv(...xy(-200, 0), { label: 'your app (stores history)', color: 'blue' }),
          m: srv(...xy(200, 0), { label: 'LLM API (no memory)', color: 'purple' }),
        },
        links: { am: ln('a', 'm', { label: 'all needed turns, every call' }) },
      }, { hud: [['Memory in API', 'none']], events: [pk('am', 'history + new turn', { c: 'request' })] }),
      S('Sliding window', 'WINDOW', 'Keep the last 4 turns. Cheap and bounded, but the order number from turn 1 is gone.', {
        ents: {
          a: null, m: null,
          k: toks(0, 0, [{ t: 'my order is A12', c: 'r' }, { t: 'checking A12', c: 'r' }, { t: 'arrived damaged', c: 'g' }, { t: 'sorry to hear', c: 'g' }, { t: 'I want a refund', c: 'g' }, { t: 'I can start a refund', c: 'g' }], { title: 'kept (green) vs dropped (red)', maxW: 560 }),
        },
      }, { hud: [['Order number', 'lost', 'bad']] }),
      S('Rolling summary + recent turns', 'SUMMARY', 'Older turns are folded into a short summary that keeps the facts. The model sees "my order is A12" plus the last 4 turns.', {
        ents: {
          k: null,
          s: card(0, -90, '[summary]', ['earlier the user said: my order is A12'], { tone: 'violet' }),
          r: toks(0, 60, [{ t: 'arrived damaged' }, { t: 'sorry to hear' }, { t: 'I want a refund' }, { t: 'I can start a refund' }], { title: 'last 4 turns verbatim' }),
        },
      }, { hud: [['Order number', 'kept', 'good']] }),
      S('Structured state for key facts', 'STATE', 'Facts the app needs to act on, like order ids, are better stored as fields than as text the model must find again.', {
        ents: {
          s: null, r: null,
          t: tbl(0, 0, ['field', 'value'], [['order_id', 'A12'], ['issue', 'damaged on arrival'], ['requested', 'refund']], { title: 'session state' }),
        },
      }, { hud: [['Used by', 'tools and prompts']] }),
    ],
    examples: [
      'A chat backend storing messages in a database keyed by conversation id.',
      'Summarising every 20 turns into a short note that is prepended to the prompt.',
      'Extracting order id and email into session fields as soon as the user mentions them.',
    ],
    code: { lang: 'python', title: 'rolling summary plus recent turns', src: `
def extract_facts(turns):
    """Stand-in for an LLM summary call; real code would ask a model to keep facts and decisions."""
    return [t.split(": ", 1)[1] for t in turns if t.startswith("user")]

class History:
    def __init__(self, keep_last=4):
        self.facts, self.turns, self.keep_last = [], [], keep_last

    def add(self, turn):
        self.turns.append(turn)
        if len(self.turns) > self.keep_last:               # fold the oldest turns into the summary
            old, self.turns = self.turns[:-self.keep_last], self.turns[-self.keep_last:]
            self.facts += extract_facts(old)

    def context(self):
        summary = [f"[summary] earlier the user said: {'; '.join(self.facts)}"] if self.facts else []
        return summary + self.turns

h = History(keep_last=4)
for t in ["user: my order is A12", "assistant: thanks, checking A12", "user: it arrived damaged",
          "assistant: sorry to hear that", "user: I want a refund", "assistant: I can start a refund"]:
    h.add(t)
print("\\n".join(h.context()))`, caption: 'Output: "[summary] earlier the user said: my order is A12" followed by the 4 most recent turns. extract_facts() is a simple stand-in for an LLM summary call.' },
    details: [
      'Summaries should keep facts, decisions and open questions; test that critical details survive.',
      'Store full transcripts separately for audit and debugging even if you only send summaries to the model.',
      'Long-term memory across sessions is covered in the next lesson.',
    ],
    myths: [
      ['"The model remembers what the user said earlier in the chat."', 'Only if your app resends it. The API itself keeps nothing.'],
      ['"Keeping the full history is always best."', 'It grows cost and latency every turn and eventually overflows the window.'],
    ],
    recap: ['APIs are stateless; your app resends history.', 'Sliding windows are cheap but forget; rolling summaries keep facts.', 'Store critical facts as structured state.'],
    quiz: [
      Q('Why does a chat app resend previous messages on each call?', ['To pay more', 'Because the API keeps no memory between calls', 'To test the model', 'For encryption'], 1, 'Each request is independent, so earlier turns must be included for the model to use them.'),
      Q('What is the main weakness of a pure sliding window?', ['It is expensive', 'It forgets facts from older turns', 'It needs a database', 'It breaks streaming'], 1, 'Turns outside the window are dropped completely, including important details like ids.'),
    ],
    refs: ['anthropic-context-eng', 'claude-context-windows', 'memgpt-paper'],
  },
  {
    id: 'p7-3-memory-management-fundamentals', minutes: 10, level: 'Intermediate',
    summary: 'Long-term memory stores useful facts across sessions, such as preferences and open tasks, and retrieves only relevant ones into context. It needs rules for what to save, how to update, when to expire and how to protect privacy.',
    keywords: ['long-term memory', 'agent memory', 'memory store', 'retrieval', 'memory update', 'expiry', 'privacy', 'user preferences'],
    goals: ['Distinguish short-term context from long-term memory', 'Save, update and expire memories', 'Retrieve relevant memories per request', 'Apply privacy controls to memory'],
    what: '**Short-term memory** is the current context window. **Long-term memory** is an external store (database, vector index, files) of facts that persist across sessions: preferences ("replies in Spanish"), profile facts ("enterprise plan"), open tasks ("ticket T-9 is open"). A memory system decides **what to save** (stable, useful facts), how to **update** (newer facts replace older ones), when to **expire** (temporary facts get a time limit) and how to **retrieve** (keyword, embedding or key lookup per request). Users should be able to see and delete what is remembered.',
    why: 'Memory makes assistants feel personal and saves users repeating themselves. Poor memory, stale, wrong or over-collected, causes confusing answers and privacy problems.',
    analogy: 'A good receptionist\'s notebook: they note that you prefer morning appointments and update it when you change your mind, cross out finished items, and do not write down things you would not want recorded.',
    steps: [
      S('Two kinds of memory', 'TYPES', 'Context is working memory for this request. The memory store persists between sessions and is consulted when relevant.', {
        ents: {
          c: card(-220, 0, 'short-term', ['current context window', 'gone after the request'], { tone: 'blue' }),
          s: db(...xy(220, 0), { label: 'long-term memory store', color: 'purple' }),
        },
        links: { sc: ln('s', 'c', { label: 'retrieve relevant' }) },
      }, { hud: [['Persists', 'store only']], events: [pk('sc', 'facts', { c: 'message' })] }),
      S('Save and update', 'WRITE', 'Facts are saved under keys. Saving "plan" again replaces "business" with "enterprise", so the newest fact wins.', {
        ents: {
          c: null, s: null,
          t: tbl(0, 0, ['key', 'value', 'expires'], [['preferred_language', 'replies in Spanish', 'never'], ['plan', 'enterprise (was business)', 'never'], ['open_ticket', 'T-9 about a refund', 'after 1 hour']], { title: 'memory store', cellC: { '1,1': 'o' } }),
        },
      }, { hud: [['Updates', 'overwrite by key']] }),
      S('Retrieve and expire', 'READ', 'Asking "which plan am I on" returns the enterprise fact. After the ticket memory\'s hour has passed, asking about open tickets returns nothing.', {
        ents: {
          t: null,
          a: card(-210, 0, 'now = 200 s', ['plan -> enterprise', 'ticket -> T-9 open'], { tone: 'green' }),
          b: card(210, 0, 'now = 7,200 s', ['ticket -> (expired)'], { tone: 'paper' }),
        },
      }, { hud: [['Stale facts', 'expired', 'good']] }),
      S('Privacy rules', 'PRIVACY', 'Save only what is useful and allowed, let users view and delete memories, never store secrets, and scope memories to the right user or tenant.', {
        ents: {
          a: null, b: null,
          k: toks(0, 0, [{ t: 'minimise what is saved', c: 'g' }, { t: 'user can view/delete', c: 'g' }, { t: 'no passwords or card numbers', c: 'r' }, { t: 'scoped per user', c: 'b' }], { title: 'memory policy' }),
        },
      }, { hud: [['Required', 'consent and controls']] }),
    ],
    examples: [
      'An assistant remembering a user\'s preferred units and timezone between sessions.',
      'A coding agent keeping a notes file about project conventions it discovered.',
      'A support bot remembering open tickets for 7 days, then forgetting them.',
    ],
    code: { lang: 'python', title: 'a small memory store with update and expiry', src: `
import time

class Memory:
    """Long-term memory: small facts saved between sessions, retrieved when relevant."""
    def __init__(self):
        self.items = {}                                    # key -> (text, saved_at, ttl_seconds)

    def save(self, key, text, ttl=None, now=None):
        self.items[key] = (text, time.time() if now is None else now, ttl)  # same key overwrites: newer fact wins

    def recall(self, query, now=None):
        now = time.time() if now is None else now
        words = set(query.lower().split())
        hits = []
        for key, (text, saved, ttl) in self.items.items():
            if ttl is not None and now - saved > ttl:
                continue                                   # expired
            if words & set(key.split("_")) or words & set(text.lower().split()):
                hits.append(text)
        return hits

m = Memory()
m.save("preferred_language", "User prefers replies in Spanish.", now=0)
m.save("plan", "User is on the business plan.", now=0)
m.save("plan", "User upgraded to the enterprise plan.", now=100)         # update replaces the old fact
m.save("open_ticket", "Ticket T-9 about a refund is open.", ttl=3600, now=0)
print(m.recall("which plan am I on", now=200))
print(m.recall("any open refund ticket", now=200))
print(m.recall("any open refund ticket", now=7200))                    # ticket memory has expired`, caption: 'Output: [\'User upgraded to the enterprise plan.\'], then [\'Ticket T-9 about a refund is open.\'], then [] once the ticket memory has expired. Times are passed in explicitly so the demo is repeatable.' },
    details: [
      'Embedding-based retrieval finds memories by meaning; key lookup is better for structured facts.',
      'Let the model propose memories but apply rules in code about what may be saved.',
      'Memory can be poisoned by malicious input; Phase 11 covers memory poisoning in agents.',
    ],
    myths: [
      ['"The model learns about each user over time."', 'Weights do not change; any memory is an external store your app manages.'],
      ['"Remember everything just in case."', 'Over-collection raises privacy risk and fills context with noise.'],
    ],
    recap: ['Short-term = context; long-term = external store.', 'Save, update by key, expire temporary facts, retrieve relevant ones.', 'Minimise, scope and let users control memories.'],
    quiz: [
      Q('A user changes plan from business to enterprise. What should the memory store do?', ['Keep both as equal facts', 'Replace the old plan fact with the new one', 'Delete all memories', 'Ignore it'], 1, 'Updating by key keeps one current fact, so the assistant does not mix up old and new information.'),
      Q('Which should never be stored in assistant memory?', ['Preferred language', 'A password or full card number', 'Timezone', 'An open ticket id'], 1, 'Secrets and sensitive payment data must not be kept in memory stores that feed into prompts.'),
    ],
    refs: ['claude-memory-tool', 'memgpt-paper', 'generative-agents-paper'],
    status: 'evolving',
  },
  {
    id: 'p7-3-preventing-irrelevant-context-from-affecting-responses', minutes: 10, level: 'Intermediate',
    summary: 'Irrelevant or duplicated context can pull answers off course. Filter by relevance, remove near-duplicates, order and label what remains, and instruct the model to rely only on pertinent sources.',
    keywords: ['irrelevant context', 'distraction', 'noise', 'deduplication', 'relevance threshold', 'grounding', 'context quality'],
    goals: ['Explain how irrelevant context hurts answers', 'Filter low-relevance snippets', 'Remove near-duplicates', 'Instruct the model to ignore off-topic material'],
    what: 'Research has shown models can be **distracted by irrelevant context**: adding off-topic sentences to a problem lowers accuracy. In applications, noise comes from loose retrieval, verbose tool output, old history and duplicates. Defences: a **relevance threshold**, **near-duplicate removal** (for example Jaccard or embedding similarity), **clear labelling** of each source, putting the most relevant material where the model uses it best, and **instructions** such as "use only sources that answer the question; ignore the rest".',
    why: 'A wrong answer caused by a stray document is hard to debug and erodes trust. Cleaning context is often cheaper and more effective than changing models.',
    analogy: 'Briefing a colleague before a meeting. Hand them the three relevant pages, not a stack of fifty with duplicates and unrelated memos mixed in.',
    steps: [
      S('Noise lowers accuracy', 'PROBLEM', 'Illustrative: as irrelevant snippets are added to the same relevant one, answer accuracy falls.', {
        ents: {
          b: bars(0, 0, [{ l: '0 irrelevant', v: 0.91, vl: '0.91', c: 'g' }, { l: '3 irrelevant', v: 0.86, vl: '0.86', c: 'o' }, { l: '10 irrelevant', v: 0.74, vl: '0.74', c: 'r' }], { title: 'answer accuracy (illustrative)', w: 420, max: 1 }),
        },
      }, { hud: [['Cause', 'distraction']] }),
      S('Filter low relevance', 'THRESHOLD', 'A snippet about the CEO speaking at a conference scores 0.12, under the 0.30 threshold, so it never reaches the prompt.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: '0.82 refunds in 5 days', c: 'g' }, { t: '0.80 refunds in 5 days of approval', c: 'g' }, { t: '0.55 annual refund in 30 days', c: 'g' }, { t: '0.12 CEO conference', c: 'r' }], { title: 'candidates (score, text)', maxW: 560 }),
        },
      }, { hud: [['Dropped', '1 (low score)']] }),
      S('Remove near-duplicates', 'DEDUPE', 'The two refund sentences share 7 of 9 words (Jaccard 0.78, above 0.75). Keep the higher-scoring one; duplicates waste tokens and overweight one source.', {
        ents: {
          k: null,
          a: card(-210, 0, 'kept (0.82)', ['Refunds are issued within', '5 business days.'], { tone: 'green' }),
          d: card(210, 0, 'dropped duplicate (0.80)', ['Refunds are issued within', '5 business days of approval.'], { tone: 'red' }),
        },
      }, { hud: [['Final', '2 snippets']] }),
      S('Instruct and label', 'INSTRUCT', 'Label each source and tell the model to rely only on sources that answer the question, and to say so if none do.', {
        ents: {
          a: null, d: null,
          c: card(0, 0, 'instruction', ['Use only the documents that answer the question.', 'Ignore documents that are off-topic.', 'If none answer it, say you don\'t know.'], { tone: 'violet' }),
        },
      }, { hud: [['Layers', 'filter + dedupe + instruct']] }),
    ],
    examples: [
      'Raising a retrieval threshold after finding that low-score chunks caused wrong policy answers.',
      'Deduplicating help-centre articles that were copied across product versions.',
      'Stripping navigation menus and footers from scraped web pages before using them as context.',
    ],
    code: { lang: 'python', title: 'drop low-relevance and duplicate snippets', src: `
def words(t):
    return set(t.lower().replace(".", "").split())

def jaccard(a, b):
    return len(words(a) & words(b)) / len(words(a) | words(b))

def clean_context(candidates, min_score=0.30, dup_threshold=0.75):
    """Drop low-relevance snippets and near-duplicates before they reach the prompt."""
    kept = []
    for score, text in sorted(candidates, reverse=True):
        if score < min_score:
            print(f"drop (low relevance {score}): {text[:40]}")
            continue
        if any(jaccard(text, k) >= dup_threshold for k in kept):
            print(f"drop (duplicate): {text[:40]}")
            continue
        kept.append(text)
    return kept

candidates = [
    (0.82, "Refunds are issued within 5 business days."),
    (0.80, "Refunds are issued within 5 business days of approval."),
    (0.55, "Annual plans can be refunded within 30 days."),
    (0.12, "Our CEO spoke at a conference last spring."),
]
print(clean_context(candidates))`, caption: 'Output: drops the near-duplicate refund sentence and the 0.12 CEO snippet, then keeps two snippets.' },
    details: [
      'Shi et al. (2023) showed accuracy drops on maths word problems when irrelevant sentences are added, and that instructions to ignore irrelevant information partly help.',
      'Thresholds that are too high cause missing context; evaluate both kinds of error.',
      'Conflicting sources (old vs new policy) are a special case: prefer the newest or most authoritative using metadata.',
    ],
    myths: [
      ['"Models simply ignore irrelevant text."', 'They often do not; off-topic content measurably lowers accuracy in studies and in practice.'],
      ['"Duplicates are harmless."', 'They waste tokens and can make one source seem more important than it is.'],
    ],
    recap: ['Irrelevant context distracts models.', 'Filter by relevance, remove near-duplicates.', 'Label sources and instruct the model to use only pertinent ones.'],
    quiz: [
      Q('Two retrieved chunks are almost identical. What should happen?', ['Keep both for emphasis', 'Keep the higher-scoring one and drop the duplicate', 'Drop both', 'Merge them word by word'], 1, 'One copy carries the information; the second wastes tokens and can bias the model toward that source.'),
      Q('Which instruction helps limit distraction?', ['"Use every document provided."', '"Use only documents that answer the question; ignore off-topic ones."', '"Be creative."', '"Answer as long as possible."'], 1, 'Telling the model to rely on pertinent sources and skip others reduces the influence of noise.'),
    ],
    refs: ['distracted-paper', 'lost-in-middle', 'anthropic-context-eng'],
  },
];
