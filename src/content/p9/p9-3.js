// Phase 9, section 3: RAG Evaluation
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, db, bot, plot, pts, label, vl, hl, rect } from '../../engine/kit.js';

export default [
  {
    id: 'p9-3-context-precision', minutes: 9, level: 'Intermediate',
    summary: 'Context precision measures how much of the retrieved context is relevant, and rank-aware versions reward putting relevant chunks first. Two retrievers with the same plain precision can differ sharply here.',
    keywords: ['context precision', 'average precision', 'rank-aware', 'ragas', 'relevance labels', 'noise'],
    goals: ['Compute plain and rank-aware context precision', 'Explain why order matters', 'Get relevance labels from humans or a judge', 'Use context precision to tune retrieval'],
    what: '**Context precision** asks what share of the retrieved chunks are relevant to the question. The plain version is precision@k. **Rank-aware** versions, used by RAG evaluation tools such as RAGAS, average the precision at each position where a relevant chunk appears, so relevant chunks near the top score higher than the same chunks near the bottom. Relevance labels come from human annotators or an **LLM judge** that sees the question (and often the reference answer) and each chunk.',
    why: 'Models read the top of the context most reliably and you pay for every token. A retriever that puts the right chunk first is better than one that buries it, even if both return it.',
    analogy: 'Two search results pages with the same useful links: one shows them first, the other on the second screen. Same content, very different experience.',
    steps: [
      S('Same chunks, different order', 'ORDER', 'Three rankings of five chunks, each with two relevant chunks. Plain precision is 0.40 for all three.', {
        ents: {
          a: toks(-260, 0, [{ t: 'R', c: 'g' }, { t: 'R', c: 'g' }, { t: '-', c: 's' }, { t: '-', c: 's' }, { t: '-', c: 's' }], { title: 'relevant first', maxW: 1 }),
          b: toks(0, 0, [{ t: 'R', c: 'g' }, { t: '-', c: 's' }, { t: 'R', c: 'g' }, { t: '-', c: 's' }, { t: '-', c: 's' }], { title: 'mixed', maxW: 1 }),
          c: toks(260, 0, [{ t: '-', c: 's' }, { t: '-', c: 's' }, { t: '-', c: 's' }, { t: 'R', c: 'g' }, { t: 'R', c: 'g' }], { title: 'relevant last', maxW: 1 }),
        },
      }, { hud: [['Plain precision', '0.40 each']] }),
      S('Precision at each hit', 'AVERAGE', 'For "mixed", the hits are at ranks 1 and 3: precision 1/1 and 2/3. Their average is 0.83.', {
        ents: {
          a: null, b: null, c: null,
          k: card(0, 0, 'mixed: [R, -, R, -, -]', ['rank 1: 1/1 = 1.00', 'rank 3: 2/3 = 0.67', 'average = 0.83'], { tone: 'green' }),
        },
      }, { hud: [['Mixed', '0.83']] }),
      S('Rank-aware scores', 'RESULT', 'Relevant-first scores 1.00, mixed 0.83, relevant-last 0.33, although all three contain the same relevant chunks.', {
        ents: {
          k: null,
          bb: bars(0, 0, [{ l: 'relevant first', v: 1.0, vl: '1.00', c: 'g' }, { l: 'mixed', v: 0.83, vl: '0.83', c: 'b' }, { l: 'relevant last', v: 0.33, vl: '0.33', c: 'r' }], { title: 'context precision (rank-aware)', max: 1.1 }),
        },
      }, { hud: [['Spread', '0.33 to 1.00']] }),
      S('Where labels come from', 'LABELS', 'Each chunk is judged relevant or not for the question. A judge model scales this; spot-check it against people.', {
        ents: {
          bb: null,
          q: card(-250, 0, 'question + chunk', ['"refund window?"', 'chunk 3 text ...'], { tone: 'paper' }),
          j: bot(...xy(0, 0), { label: 'judge', color: 'purple' }),
          o: card(250, 0, 'label', ['relevant: yes'], { tone: 'green' }),
        },
      }, { hud: [['Check', 'judge vs humans']] }),
    ],
    examples: [
      'Comparing two rerankers by rank-aware context precision on 300 questions.',
      'Dropping k from 10 to 6 after seeing context precision rise with no loss in context recall.',
      'Running a judge model nightly to label chunk relevance for a sample of production queries.',
    ],
    code: { lang: 'python', title: 'plain vs rank-aware context precision', src: `
# Context precision that cares about order: relevant chunks ranked higher score better (average precision over the top k).
def context_precision(ranked_relevance):
    hits, total = 0, 0.0
    for k, rel in enumerate(ranked_relevance, start=1):
        if rel:
            hits += 1
            total += hits / k              # precision@k at each relevant position
    return total / hits if hits else 0.0

runs = {
    "relevant first":  [1, 1, 0, 0, 0],
    "relevant last":   [0, 0, 0, 1, 1],
    "mixed":           [1, 0, 1, 0, 0],
}
for name, rel in runs.items():
    print(f"{name:15} {rel}  plain precision {sum(rel) / len(rel):.2f}  context precision {context_precision(rel):.2f}")`, caption: 'Output: all three rankings have plain precision 0.40; rank-aware context precision is 1.00 (relevant first), 0.33 (relevant last) and 0.83 (mixed).' },
    details: [
      'Exact formulas differ between tools; read the definition before comparing numbers across tools.',
      'Context precision needs relevance labels per chunk; it does not use the generated answer.',
      'Pair it with context recall: high precision with low recall means you return little noise but miss evidence.',
    ],
    myths: [
      ['"If the right chunk is anywhere in the context, order does not matter."', 'Position affects how reliably models use information and how many tokens you can trim.'],
      ['"Precision alone describes retrieval."', 'It ignores missed evidence; always look at recall too.'],
    ],
    recap: ['Context precision: share of retrieved chunks that are relevant.', 'Rank-aware versions reward relevant chunks at the top.', 'Labels from people or a checked judge.'],
    quiz: [
      Q('Ranking [R, -, -, -, R]. What is the rank-aware context precision (average of precision at each hit)?', ['0.40', '0.70', '1.00', '0.20'], 1, 'Precision is 1/1 at rank 1 and 2/5 = 0.4 at rank 5; the average is (1.0 + 0.4) / 2 = 0.70.'),
      Q('What does context precision NOT look at?', ['Chunk relevance', 'Chunk order', 'The generated answer', 'The question'], 2, 'It evaluates the retrieved context only; the answer is assessed by other metrics.'),
    ],
    refs: ['ragas-paper', 'ir-book', 'lost-in-middle'],
  },
  {
    id: 'p9-3-context-recall', minutes: 9, level: 'Intermediate',
    summary: 'Context recall checks whether the retrieved context contains everything needed for the correct answer. It splits a reference answer into claims and looks for each one in the context.',
    keywords: ['context recall', 'reference answer', 'claims', 'attribution', 'missing evidence', 'ragas'],
    goals: ['Compute context recall from a reference answer', 'Split a reference into claims', 'Find which facts retrieval missed', 'Use recall to decide on k and retrieval fixes'],
    what: '**Context recall** asks: could a perfect reader answer correctly from this context? Take the **reference answer**, split it into **claims**, and check whether each claim can be **attributed** to the retrieved chunks. Recall is attributable claims divided by total claims. A low score means retrieval missed evidence, so no generator could produce the full correct answer. Attribution can be checked with an LLM judge or, for simple cases, with key-term overlap.',
    why: 'When answers are incomplete, context recall tells you whether the missing part was ever retrieved. That separates retrieval fixes from prompt fixes.',
    analogy: 'Checking a student\'s open-book exam: before marking the answer, check whether the pages they were given actually contained every fact the model answer needs.',
    steps: [
      S('Reference answer as claims', 'CLAIMS', 'The reference answer contains three facts about leave; each must be findable in the retrieved context.', {
        ents: {
          k: toks(0, 0, [{ t: 'full-time: 27 days', c: 'b' }, { t: 'unused days expire 31 March', c: 'b' }, { t: 'part-time: pro rata', c: 'b' }], { title: 'reference claims', maxW: 1 }),
        },
      }, { hud: [['Claims', '3']] }),
      S('Retrieved context', 'CONTEXT', 'Three chunks were retrieved: the 27-day rule, a note about the HR portal and the expiry rule. Nothing about part-time staff.', {
        ents: {
          k: null,
          c: card(0, 0, 'retrieved chunks', ['Full-time contracts receive 27 days ...', 'Leave requests are made through the HR portal.', 'Any unused leave expires on 31 March.'], { tone: 'paper' }),
        },
      }, { hud: [['Chunks', '3']] }),
      S('Attribute each claim', 'CHECK', 'Two claims are found in the context (1.00 and 0.80 term overlap). The part-time claim is missing (0.60, below the 0.75 threshold).', {
        ents: {
          c: null,
          bb: bars(0, 0, [{ l: 'full-time 27 days', v: 1.0, vl: '1.00', c: 'g' }, { l: 'expire 31 March', v: 0.8, vl: '0.80', c: 'g' }, { l: 'part-time pro rata', v: 0.6, vl: '0.60 missing', c: 'r' }], { title: 'claim attribution (threshold 0.75)', max: 1.1, w: 500 }),
        },
      }, { hud: [['Context recall', '0.67']] }),
      S('Act on it', 'FIX', 'The part-time rule was never retrieved, so the answer cannot be complete. Fix retrieval: more candidates, query rewriting, or check that the rule is indexed.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['finding', 'action'], [['claim missing from context', 'retrieval fix'], ['claim present, answer omits it', 'generation fix'], ['claim not in any document', 'content gap']], { title: 'reading context recall' }),
        },
      }, { hud: [['Here', 'retrieval fix']] }),
    ],
    examples: [
      'Discovering that multi-part questions have low context recall and adding query decomposition.',
      'Raising k from 4 to 8 after context recall improved from 0.71 to 0.86 on the eval set.',
      'Finding claims that exist in no document at all and passing them to the documentation team.',
    ],
    code: { lang: 'python', title: 'claim-level context recall', src: `
# Context recall: split the reference answer into claims and check whether the retrieved context contains each one.
import re
reference = "Full-time staff get 27 days of paid leave. Unused days expire on 31 March. Part-time staff get leave pro rata."
retrieved = ["Staff on full-time contracts receive 27 days of paid leave per year.",
             "Leave requests are made through the HR portal.",
             "Any unused leave expires on 31 March."]

def key_terms(s): return {w for w in re.findall(r"[a-z0-9]+", s.lower()) if len(w) > 3 or w.isdigit()}
ctx = key_terms(" ".join(retrieved))
found = 0
for claim in re.split(r"(?<=\\.)\\s+", reference):
    terms = key_terms(claim); share = len(terms & ctx) / len(terms)
    ok = share >= 0.75; found += ok
    print(f"{'in context ' if ok else 'MISSING    '} {share:.2f} | {claim}")
print(f"context recall = {found}/3 = {found / 3:.2f}")`, caption: 'Output: the 27-day and 31-March claims are found (1.00 and 0.80); the part-time claim is missing (0.60); context recall 2/3 = 0.67. Term overlap is brittle (at a 0.6 threshold the missing claim would wrongly pass), which is why judges are usually used.' },
    details: [
      'Context recall needs a reference answer or a list of required facts per question.',
      'Attribution by a judge should quote the supporting chunk so humans can audit decisions.',
      'High context recall with low faithfulness points to the generator; low context recall points to retrieval.',
    ],
    myths: [
      ['"If the answer is incomplete, the prompt is wrong."', 'Often the missing fact was never retrieved; context recall shows which.'],
      ['"Retrieving more always raises recall without cost."', 'It also lowers precision and adds tokens; tune both together.'],
    ],
    recap: ['Split the reference into claims.', 'Check each claim against retrieved context.', 'Recall = attributable claims / total claims.'],
    quiz: [
      Q('Context recall is 0.5. What does it mean?', ['Half the retrieved chunks are relevant', 'Half the reference claims are supported by the retrieved context', 'The answer is half correct', 'Retrieval took half a second'], 1, 'Context recall counts how many required claims the context contains.'),
      Q('What do you need to compute context recall?', ['Only the answer', 'A reference answer (or required facts) and the retrieved context', 'Only latency logs', 'The embedding model weights'], 1, 'Claims come from the reference, and each is checked against the retrieved context.'),
    ],
    refs: ['ragas-paper', 'rag-survey', 'claude-evals'],
  },
  {
    id: 'p9-3-retrieval-accuracy', minutes: 10, level: 'Intermediate',
    summary: 'Retrieval accuracy summarises how well a retriever ranks the right documents across many queries, using hit rate@k, MRR and nDCG. nDCG handles graded relevance where some results are better than others.',
    keywords: ['retrieval accuracy', 'hit rate', 'mrr', 'ndcg', 'graded relevance', 'query set'],
    goals: ['Compute hit rate@k and MRR across queries', 'Explain nDCG and graded relevance', 'Read per-query results to find failures', 'Pick the metric that matches your use'],
    what: 'Across a set of queries: **hit rate@k** is the share of queries with at least one fully relevant result in the top k. **MRR** averages 1 / rank of the first fully relevant result (0 if none). **nDCG@k** (normalised discounted cumulative gain) uses **graded relevance** (for example 2 = answers the question, 1 = related) and discounts gains logarithmically by rank, then divides by the best possible ordering so scores range from 0 to 1. Per-query rows show which queries fail outright.',
    why: 'One number per query set lets you compare retrievers and catch regressions; the per-query view tells you what to fix.',
    analogy: 'Grading search results like a sommelier: a perfect wine at the top earns most, a decent one still earns something, and anything buried deep counts for little.',
    steps: [
      S('Graded results', 'LABELS', 'Four queries, top 5 results each, graded 2 (answers it), 1 (related) or 0. "data retention" finds nothing useful.', {
        ents: {
          t: tbl(0, 0, ['query', 'grades by rank'], [['refund window', '2, 0, 1, 0, 0'], ['reset password', '0, 0, 2, 1, 0'], ['invoice download', '1, 2, 0, 0, 0'], ['data retention', '0, 0, 0, 0, 0']], { title: 'relevance grades', hl: { r: 3 } }),
        },
      }, { hud: [['Queries', '4']] }),
      S('Hit rate and MRR', 'FIRST HIT', 'Three of four queries have a grade-2 result in the top 3. First grade-2 ranks are 1, 3, 2 and none, giving MRR (1 + 1/3 + 1/2 + 0) / 4 = 0.46.', {
        ents: {
          t: null,
          bb: bars(0, 0, [{ l: 'hit rate@3', v: 0.75, vl: '0.75', c: 'b' }, { l: 'MRR', v: 0.46, vl: '0.46', c: 'p' }], { title: 'binary metrics', max: 1 }),
        },
      }, { hud: [['MRR', '0.46']] }),
      S('nDCG for graded relevance', 'NDCG', 'Gains are discounted by log of the rank and divided by the ideal ordering. Partial credit for "related" results is included.', {
        ents: {
          bb: null,
          c: card(0, 0, 'nDCG@5', ['DCG = sum of grade / log2(rank + 1)', 'nDCG = DCG / DCG of the ideal order', 'this set: 0.59'], { tone: 'green' }),
        },
      }, { hud: [['nDCG@5', '0.59']] }),
      S('Pick the metric', 'CHOOSE', 'Use hit rate when one good chunk is enough, MRR when the first good result matters most, nDCG when there are degrees of relevance.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['metric', 'good when'], [['hit rate@k', 'any one good chunk suffices'], ['MRR', 'users or models read the top first'], ['nDCG@k', 'graded relevance, several good results']], { title: 'which metric' }),
        },
      }, { hud: [['Always', 'look per query']] }),
    ],
    examples: [
      'A support search reporting nDCG@10 because several articles can be partly useful.',
      'A RAG retriever tracked with hit rate@5, since one correct chunk is enough for the answer.',
      'Listing every query with MRR 0 each week to find content gaps.',
    ],
    code: { lang: 'python', title: 'hit rate, MRR and nDCG', src: `
# Retrieval accuracy over a query set: hit rate@k, MRR and nDCG with graded relevance (2 = answers it, 1 = related).
import numpy as np
from sklearn.metrics import ndcg_score
queries = {  # relevance grade of each retrieved result, in ranked order (top 5)
    "refund window":     [2, 0, 1, 0, 0],
    "reset password":    [0, 0, 2, 1, 0],
    "invoice download":  [1, 2, 0, 0, 0],
    "data retention":    [0, 0, 0, 0, 0],
}
hit3 = np.mean([any(g == 2 for g in r[:3]) for r in queries.values()])
mrr = np.mean([1 / (r.index(2) + 1) if 2 in r else 0 for r in queries.values()])
ideal_scores = np.array([[5, 4, 3, 2, 1]] * len(queries))          # the system's ranking order
ndcg = ndcg_score(np.array(list(queries.values())), ideal_scores, k=5)
print(f"hit rate@3 {hit3:.2f}  MRR {mrr:.2f}  nDCG@5 {ndcg:.2f}")
for q, r in queries.items(): print(f"  {q:17} {r}")`, caption: 'Output: hit rate@3 0.75, MRR 0.46, nDCG@5 0.59, plus the per-query grades. sklearn\'s ndcg_score receives the system\'s ranking as descending scores.' },
    details: [
      'Metrics averaged over queries hide segments; report them by query type or product area too.',
      'nDCG depends on how deep you judge; unjudged results are usually treated as grade 0.',
      'For RAG, hit rate@k on the final context is often the most directly meaningful number.',
    ],
    myths: [
      ['"One metric is enough."', 'Each captures a different aspect; look at two or three plus per-query rows.'],
      ['"nDCG is only for web search."', 'It suits any ranking with graded relevance, including RAG chunks.'],
    ],
    recap: ['Hit rate@k: any good result in top k.', 'MRR: how high the first good result is.', 'nDCG: graded, rank-discounted, normalised.'],
    quiz: [
      Q('First relevant results are at ranks 1, 2 and 4 for three queries. What is the MRR?', ['0.58', '0.33', '1.00', '0.25'], 0, '(1 + 1/2 + 1/4) / 3 = 1.75 / 3, about 0.58.'),
      Q('When is nDCG preferable to hit rate?', ['When relevance is graded and several results matter', 'When there is only one query', 'When latency matters', 'Never'], 0, 'nDCG rewards highly relevant results near the top and gives partial credit for related ones.'),
    ],
    refs: ['ir-book', 'sklearn-metrics', 'beir-paper'],
  },
  {
    id: 'p9-3-answer-relevance', minutes: 8, level: 'Intermediate',
    summary: 'In RAG evaluation, answer relevance can be measured by asking a model to generate the questions an answer would answer, then comparing them with the real question. Off-topic and "not found" answers score low.',
    keywords: ['rag answer relevance', 'generated questions', 'ragas', 'embedding similarity', 'not found answers', 'reverse questions'],
    goals: ['Describe the reverse-question method', 'Score answers by similarity of generated questions', 'Interpret low scores for abstentions', 'Combine with faithfulness'],
    what: 'A popular RAG metric scores **answer relevance** without a reference: a judge model reads the answer and **generates questions** that the answer would be a good reply to. Those questions are embedded and compared with the **original question**; the mean similarity is the score. A direct answer produces questions close to the original. An off-topic answer produces unrelated questions. A **"not found"** answer also scores low, which is correct for relevance but must be interpreted alongside whether the information existed.',
    why: 'RAG answers often drift towards whatever the retrieved chunk talks about. This metric catches answers that follow the context instead of the question.',
    analogy: 'Showing someone only your answer and asking "what was the question?". If they guess your question, the answer was on target.',
    steps: [
      S('Generate reverse questions', 'GENERATE', 'For each answer, a judge model writes two questions it would answer.', {
        ents: {
          a: card(-240, 0, 'answer', ['"You have 30 days from delivery', 'to return a product."'], { tone: 'paper' }),
          j: bot(...xy(0, 0), { label: 'judge', color: 'purple' }),
          q: card(250, 0, 'generated questions', ['How long do I have to return a product?', 'What is the return window after delivery?'], { tone: 'green' }),
        },
        links: { aj: ln('a', 'j'), jq: ln('j', 'q') },
      }, { hud: [['Per answer', '2 questions']], events: [pk('aj', 'answer', { c: 'request' }), pk('jq', 'questions', { c: 'message' })] }),
      S('Compare with the real question', 'SIMILARITY', 'The mean similarity between generated questions and "How long do I have to return a product?" is the score.', {
        ents: {
          a: null, j: null, q: null,
          bb: bars(0, 0, [{ l: '30 days from delivery', v: 0.57, vl: '0.57', c: 'g' }, { l: 'handled by partner in Leipzig', v: 0.01, vl: '0.00', c: 'r' }, { l: 'could not find the policy', v: 0.16, vl: '0.16', c: 'o' }], { title: 'answer relevance', max: 0.8, w: 520 }),
        },
      }, { hud: [['Best', 'direct answer']] }),
      S('Reading low scores', 'INTERPRET', 'The Leipzig answer followed a retrieved chunk about logistics instead of the question. The "not found" answer is honest but unhelpful if the policy exists.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['answer', 'relevance', 'likely cause'], [['30 days from delivery', 'high', 'healthy'], ['handled in Leipzig', 'low', 'followed the context, not the question'], ['could not find policy', 'low', 'retrieval missed it, or it is absent']], { title: 'diagnosis' }),
        },
      }, { hud: [['Check next', 'context recall']] }),
      S('Pair with faithfulness', 'PAIR', 'Relevance says "on target"; faithfulness says "backed by the context". A good RAG answer needs both.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 360, h: 260, xr: [0, 1], yr: [0, 1], title: 'two axes of answer quality', xl: 'faithfulness', items: [
            rect([0.6, 0.6], [1, 1], { c: 'g' }), label([0.8, 0.92], 'good', { c: 'g' }),
            pts([[0.9, 0.85]], { c: 'g', r: 6 }), pts([[0.95, 0.1]], { c: 'o', r: 6 }), pts([[0.2, 0.8]], { c: 'r', r: 6 }),
            label([0.8, 0.18], 'faithful, off target', { c: 'o' }), label([0.25, 0.7], 'on target, unsupported', { c: 'r' }),
          ] }),
        },
      }, { hud: [['y axis', 'relevance']] }),
    ],
    examples: [
      'A nightly RAG eval reporting answer relevance and faithfulness side by side per product area.',
      'Spotting a drop in relevance after a prompt change that told the model to "summarise the context".',
      'Separating "not found" answers into their own report so they do not drag down relevance averages unnoticed.',
    ],
    code: { lang: 'python', title: 'reverse-question answer relevance', src: `
# RAG answer relevance, RAGAS-style: generate questions the answer would answer, compare them with the real question.
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
question = "How long do I have to return a product?"
cases = {  # answer -> questions a judge model generated from that answer (recorded)
    "You have 30 days from delivery to return a product.":
        ["How long do I have to return a product?", "What is the return window after delivery?"],
    "Returns are handled by our logistics partner in Leipzig.":
        ["Who handles returns?", "Where is the logistics partner located?"],
    "I could not find the return policy in the documents.":
        ["Is the return policy in the documents?", "Can the assistant find the return policy?"],
}
all_text = [question] + [q for qs in cases.values() for q in qs]
vec = TfidfVectorizer(stop_words="english").fit(all_text)
for answer, gen in cases.items():
    score = cosine_similarity(vec.transform([question]), vec.transform(gen))[0].mean()
    print(f"{score:.2f}  {answer}")`, caption: 'Output: 0.57 for the direct answer, 0.00 for the Leipzig answer and 0.16 for "could not find". The generated questions are recorded judge outputs and TF-IDF stands in for embeddings, so the scale differs from real tools.' },
    details: [
      'Generating several questions per answer and averaging makes the score more stable.',
      'Judge prompts sometimes also flag non-committal answers explicitly, since they produce vague questions.',
      'This method needs no reference answer, so it works on production samples.',
    ],
    myths: [
      ['"A grounded answer is relevant."', 'An answer can faithfully summarise a retrieved chunk that is about something else.'],
      ['"Low relevance always means a bad model."', 'It can also mean retrieval returned the wrong topic or the information is missing.'],
    ],
    recap: ['Generate questions from the answer, compare with the real question.', 'Catches answers that follow the context instead of the question.', 'Read together with faithfulness and context recall.'],
    quiz: [
      Q('Why generate questions from the answer?', ['To make the answer longer', 'If the generated questions resemble the original, the answer addressed it', 'To translate the answer', 'To create training data'], 1, 'Similarity between reverse questions and the real question indicates the answer is on target.'),
      Q('Does this answer relevance method need a reference answer?', ['Yes, always', 'No, it uses only the question and the answer', 'Only for long answers', 'Only for images'], 1, 'It compares generated questions with the original question, so no reference is needed.'),
    ],
    refs: ['ragas-paper', 'llm-judge-paper', 'claude-evals'],
  },
  {
    id: 'p9-3-faithfulness', minutes: 9, level: 'Intermediate',
    summary: 'For RAG systems, faithfulness is read together with context recall to locate failures: high recall with low faithfulness is a generation problem; low recall with high faithfulness is a retrieval problem.',
    keywords: ['rag faithfulness', 'diagnosis', 'context recall', 'retrieval vs generation', 'per-question scores', 'error triage'],
    goals: ['Compute faithfulness per question in a RAG eval', 'Combine it with context recall', 'Classify each question into a failure quadrant', 'Prioritise fixes from the counts'],
    what: 'Faithfulness (claims supported by the retrieved context) was introduced in the LLM evaluation lessons. In a RAG eval it becomes a **diagnostic** when paired with **context recall** (did retrieval fetch the needed facts?). Each question falls into a quadrant: **healthy** (both high), **generation problem** (recall high, faithfulness low: the facts were there but the model strayed), **retrieval problem** (recall low, faithfulness high: the model stayed faithful to incomplete context), or **both**. Counting quadrants tells you where to invest.',
    why: 'Averages like "faithfulness 0.76" do not say what to fix. The quadrant view turns scores into a work plan.',
    analogy: 'A kitchen audit: if the ingredients were right but the dish is wrong, train the cook; if the cook followed the recipe but ingredients were missing, fix the supplier.',
    steps: [
      S('Per-question scores', 'SCORES', 'Six questions, each with context recall and faithfulness from the eval run.', {
        ents: {
          t: tbl(0, 0, ['question', 'context recall', 'faithfulness'], [['q1 refund window', '1.00', '1.00'], ['q2 leave expiry', '1.00', '0.50'], ['q3 VPN setup', '0.33', '1.00'], ['q4 parental leave', '0.00', '0.67'], ['q5 laptop refresh', '1.00', '1.00'], ['q6 expense limit', '0.50', '0.40']], { title: 'eval run' }),
        },
      }, { hud: [['Questions', '6']] }),
      S('Plot the quadrants', 'QUADRANTS', 'Threshold 0.8 on both axes splits questions into four groups.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 400, h: 300, xr: [0, 1.05], yr: [0, 1.05], title: 'context recall (x) vs faithfulness (y)', xl: 'context recall', items: [
            vl(0.8, { c: 'k' }), hl(0.8, { c: 'k' }),
            pts([[1.0, 1.0], [0.98, 0.98]], { c: 'g', r: 6 }), pts([[1.0, 0.5]], { c: 'o', r: 6 }), pts([[0.33, 1.0]], { c: 'b', r: 6 }), pts([[0.0, 0.67], [0.5, 0.4]], { c: 'r', r: 6 }),
            label([0.9, 0.92], 'healthy', { c: 'g' }), label([0.9, 0.42], 'generation', { c: 'o' }), label([0.4, 0.92], 'retrieval', { c: 'b' }), label([0.3, 0.3], 'both', { c: 'r' }),
          ] }),
        },
      }, { hud: [['Threshold', '0.8']] }),
      S('Count and prioritise', 'COUNT', 'Two healthy, one generation problem, one retrieval problem, two with both. Retrieval appears in three of the four failures.', {
        ents: {
          p: null,
          bb: bars(0, 0, [{ l: 'healthy', v: 2, vl: '2', c: 'g' }, { l: 'generation', v: 1, vl: '1', c: 'o' }, { l: 'retrieval', v: 1, vl: '1', c: 'b' }, { l: 'both', v: 2, vl: '2', c: 'r' }], { title: 'quadrant counts', max: 2.5 }),
        },
      }, { hud: [['Start with', 'retrieval']] }),
      S('Averages hide this', 'AVERAGES', 'Mean context recall 0.64 and mean faithfulness 0.76 say "somewhat fine". The quadrants say which questions fail and why.', {
        ents: {
          bb: null,
          c: card(0, 0, 'averages only', ['context recall 0.64', 'faithfulness 0.76', 'no clue what to fix'], { tone: 'amber' }),
        },
      }, { hud: [['Prefer', 'per-question view']] }),
    ],
    examples: [
      'A weekly RAG report listing questions per quadrant with links to their traces.',
      'Fixing a prompt after many questions land in the generation-problem quadrant following a model upgrade.',
      'Adding query decomposition after multi-part questions cluster in the retrieval-problem quadrant.',
    ],
    code: { lang: 'python', title: 'quadrant diagnosis from two scores', src: `
# Diagnose RAG answers by combining context recall (retrieval) with faithfulness (generation).
rows = [  # per-question scores from an eval run
    ("q1 refund window",   1.00, 1.00), ("q2 leave expiry",   1.00, 0.50),
    ("q3 VPN setup",       0.33, 1.00), ("q4 parental leave", 0.00, 0.67),
    ("q5 laptop refresh",  1.00, 1.00), ("q6 expense limit",  0.50, 0.40),
]
def diagnose(recall, faith):
    if recall >= 0.8 and faith >= 0.8: return "healthy"
    if recall >= 0.8: return "generation problem"
    if faith >= 0.8: return "retrieval problem"
    return "both"
from collections import Counter
labels = [(q, diagnose(r, f)) for q, r, f in rows]
for q, d in labels: print(f"{d:19} {q}")
print(dict(Counter(d for _, d in labels)))
print(f"mean context recall {sum(r for _, r, _ in rows) / 6:.2f}, mean faithfulness {sum(f for *_, f in rows) / 6:.2f}")`, caption: 'Output: q1 and q5 healthy, q2 generation problem, q3 retrieval problem, q4 and q6 both; means 0.64 context recall and 0.76 faithfulness. Scores are example values from an eval run.' },
    details: [
      'Choose thresholds from what "good enough" means for your product, then keep them fixed for comparisons.',
      'The "both" quadrant often hides retrieval misses that pushed the model to improvise; fix retrieval first.',
      'Link each eval row to its full trace (query, chunks, prompt, answer) so reviewers can confirm the diagnosis.',
    ],
    myths: [
      ['"Faithfulness alone tells you the RAG system is good."', 'A model can be faithful to incomplete context; the answer is still incomplete.'],
      ['"Average scores are enough for decisions."', 'Per-question diagnosis shows where effort pays off.'],
    ],
    recap: ['Pair faithfulness with context recall per question.', 'Quadrants: healthy, generation, retrieval, both.', 'Fix the most common failure type first.'],
    quiz: [
      Q('Context recall 1.0, faithfulness 0.3. Where is the problem?', ['Retrieval', 'Generation', 'Neither', 'Ingestion'], 1, 'The needed facts were retrieved but the answer did not stick to them, so generation is at fault.'),
      Q('Context recall 0.2, faithfulness 1.0. What does it suggest?', ['The model invented facts', 'The model faithfully used incomplete context: a retrieval problem', 'Everything is fine', 'Latency is high'], 1, 'The answer matches the context, but the context lacked most required facts.'),
    ],
    refs: ['ragas-paper', 'rag-survey', 'claude-reduce-hallucinations'],
  },
  {
    id: 'p9-3-citation-accuracy', minutes: 8, level: 'Intermediate',
    summary: 'Citation accuracy has two parts: citation precision (do the cited sources support the sentence?) and citation recall (do factual sentences carry a supporting citation?). Both need labelled or judged support.',
    keywords: ['citation accuracy', 'citation precision', 'citation recall', 'attribution', 'support labels', 'source quality'],
    goals: ['Define citation precision and recall', 'Label citations as supporting or not', 'Compute both metrics', 'Use them to improve prompts and retrieval'],
    what: '**Citation precision** = citations that actually support their sentence / all citations. A citation to a source that does not back the sentence lowers it. **Citation recall** = factual sentences with at least one supporting citation / factual sentences that need one. Uncited claims lower it. Sentences that need no citation (greetings, transitions) are excluded. Support labels come from reviewers or a judge that reads the sentence and the cited passage. This goes beyond checking that cited ids exist.',
    why: 'Users click citations to verify answers. A citation that does not support the claim is worse than none, because it creates false confidence.',
    analogy: 'Checking footnotes in an essay: are the footnotes real support for their sentences (precision), and does every claim that needs a footnote have one (recall)?',
    steps: [
      S('Annotated sentences', 'LABELS', 'Five sentences from an answer, with what they cite and which citations a reviewer judged supportive.', {
        ents: {
          t: tbl(0, 0, ['sentence', 'needs cite', 'cited', 'supporting'], [['1', 'yes', '[1]', '[1]'], ['2', 'yes', '[2]', 'none'], ['3', 'yes', 'none', 'none'], ['4', 'yes', '[1], [3]', '[3]'], ['5 (greeting)', 'no', 'none', 'none']], { title: 'citation annotations', hl: { r: 1 } }),
        },
      }, { hud: [['Sentences', '5']] }),
      S('Citation precision', 'PRECISION', 'Four citations were made; two support their sentence. Precision 2/4 = 0.50.', {
        ents: {
          t: null,
          bb: bars(0, 0, [{ l: 'supporting', v: 2, vl: '2', c: 'g' }, { l: 'not supporting', v: 2, vl: '2', c: 'r' }], { title: 'citations made: 4', max: 3 }),
        },
      }, { hud: [['Precision', '0.50']] }),
      S('Citation recall', 'RECALL', 'Four sentences needed a citation; two have a supporting one. Recall 2/4 = 0.50.', {
        ents: {
          bb: bars(0, 0, [{ l: 'covered', v: 2, vl: '2', c: 'g' }, { l: 'wrong or missing', v: 2, vl: '2', c: 'r' }], { title: 'sentences needing a citation: 4', max: 3 }),
        },
      }, { hud: [['Recall', '0.50']] }),
      S('What to fix', 'FIXES', 'Wrong citations often come from chunks that look similar; missing ones from weak instructions.', {
        ents: {
          bb: null,
          k: tbl(0, 0, ['symptom', 'fix'], [['cites wrong source', 'clearer source tags; ask for quotes'], ['factual claim uncited', 'require a citation per fact'], ['extra unrelated citations', 'ask for the single best source']], { title: 'improvements' }),
        },
      }, { hud: [['Re-run', 'after changes']] }),
    ],
    examples: [
      'A legal research tool requiring citation precision above 0.95 before release.',
      'Asking the model to quote the supporting sentence, which raised citation precision in evals.',
      'Using an API\'s citation feature that returns cited spans, then measuring recall of factual sentences.',
    ],
    code: { lang: 'python', title: 'citation precision and recall', src: `
# Citation accuracy: citation precision (citations that really support their sentence) and citation recall (claims that carry a citation).
annotated = [  # (sentence needs a citation?, cited source ids, which of those support it) - labelled by a reviewer or judge
    (True,  [1], [1]),
    (True,  [2], []),        # cites the wrong source
    (True,  [],  []),        # factual claim with no citation
    (True,  [1, 3], [3]),    # one of two citations supports it
    (False, [],  []),        # greeting, no citation needed
]
cited = sum(len(c) for _, c, _ in annotated)
supporting = sum(len(s) for _, _, s in annotated)
needs = [a for a in annotated if a[0]]
covered = sum(1 for _, c, s in needs if s)          # has at least one supporting citation
print(f"citation precision = {supporting}/{cited} = {supporting / cited:.2f}")
print(f"citation recall    = {covered}/{len(needs)} = {covered / len(needs):.2f}")`, caption: 'Output: citation precision 2/4 = 0.50 and citation recall 2/4 = 0.50. The support labels are given; in practice they come from reviewers or a judge reading each sentence with its cited passage.' },
    details: [
      'Decide which sentences need citations (factual claims) and exclude the rest consistently.',
      'A sentence with several citations counts as covered if at least one supports it, but the unsupported ones still lower precision.',
      'Judges should see the cited passage text, not just the id, to judge support.',
    ],
    myths: [
      ['"If citation ids exist, citations are accurate."', 'Existence is a format check; support needs reading the passage.'],
      ['"More citations look more trustworthy."', 'Unsupportive citations reduce precision and mislead readers.'],
    ],
    recap: ['Citation precision: cited sources really support the sentence.', 'Citation recall: factual sentences carry a supporting citation.', 'Label support with reviewers or a judge.'],
    quiz: [
      Q('An answer makes 10 citations; 7 support their sentences. What is citation precision?', ['0.3', '0.7', '1.0', '0.07'], 1, 'Citation precision is supporting citations divided by all citations: 7/10.'),
      Q('A factual sentence has no citation. Which metric drops?', ['Citation precision', 'Citation recall', 'Latency', 'Context precision'], 1, 'Citation recall counts factual sentences lacking a supporting citation.'),
    ],
    refs: ['claude-citations', 'ragas-paper', 'factscore-paper'],
  },
  {
    id: 'p9-3-retrieval-quality-evaluation', minutes: 9, level: 'Advanced',
    summary: 'Evaluating retrieval at scale needs relevance labels without judging every document. Pooling the top results of several systems, judging only the pool, and then scoring each system is a standard approach.',
    keywords: ['pooling', 'relevance judgements', 'judge model', 'unjudged documents', 'test collection', 'retrieval evaluation'],
    goals: ['Explain why full relevance labelling is impossible', 'Build a judging pool from several systems', 'Score systems on pooled labels', 'Know the bias from unjudged documents'],
    what: 'A collection may hold millions of chunks, so nobody can label every chunk for every query. **Pooling** takes the top k results from several retrieval systems for each query, merges them into a **pool**, and judges only those (by people or an LLM judge). Each system is then scored (recall@k, nDCG) against the pooled labels. Documents outside the pool are **unjudged** and usually counted as not relevant, which can unfairly penalise a new system that finds different relevant documents; add its results to the pool before comparing.',
    why: 'Pooling makes careful retrieval evaluation affordable, and understanding its bias stops you from wrongly rejecting a better new retriever.',
    analogy: 'A cooking competition judges only the dishes the finalists submit, not every recipe in the world. A newcomer\'s dish must be tasted before declaring the winner.',
    steps: [
      S('Pool the top results', 'POOL', 'System A and system B each return 5 documents per query. Their union is 7 documents per query.', {
        ents: {
          a: srv(...xy(-260, -90), { label: 'system A', color: 'blue' }),
          b: srv(...xy(-260, 90), { label: 'system B', color: 'purple' }),
          p: db(...xy(60, 0), { label: 'pool (7 per query)', color: 'store' }),
        },
        links: { ap: ln('a', 'p', { label: 'top 5' }), bp: ln('b', 'p', { label: 'top 5' }) },
      }, { hud: [['Pool size', '7']], events: [pk('ap', 'd3 d7 d1 ...', { c: 'message' }), pk('bp', 'd7 d3 d4 ...', { c: 'message' })] }),
      S('Judge only the pool', 'JUDGE', 'A reviewer or judge model labels the 7 pooled documents per query. q1 has d7 and d4 relevant; q2 has d5 and d9.', {
        ents: {
          j: bot(...xy(300, 0), { label: 'judge', color: 'green' }),
        },
        links: { pj: ln('p', 'j', { label: '14 judgements' }) },
      }, { hud: [['Judgements', '14']], events: [pk('pj', 'q1, d4', { c: 'request' })] }),
      S('Score each system', 'SCORE', 'With pooled labels, recall@3 is 0.50 for A and 0.75 for B, because B ranks both relevant documents higher.', {
        ents: {
          a: null, b: null, p: null, j: null,
          bb: bars(0, 0, [{ l: 'system A', v: 0.5, vl: '0.50', c: 'b' }, { l: 'system B', v: 0.75, vl: '0.75', c: 'p' }], { title: 'recall@3 on pooled labels', max: 1 }),
        },
      }, { hud: [['Leader', 'B']] }),
      S('Unjudged bias', 'CAVEAT', 'A new system C that finds a relevant document outside the pool gets no credit for it. Add C\'s results to the pool and judge them before comparing.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['situation', 'effect'], [['document in pool, relevant', 'credited'], ['document in pool, not relevant', 'no credit'], ['document never judged', 'treated as not relevant'], ['new system with new finds', 'underestimated until pooled']], { title: 'pooling bias' }),
        },
      }, { hud: [['Fix', 'extend the pool']] }),
    ],
    examples: [
      'Building a 200-query retrieval test collection by pooling BM25, vector and hybrid results.',
      'Using an LLM judge for first-pass labels and people to review disagreements.',
      'Re-pooling when a new embedding model is introduced so its finds are judged fairly.',
    ],
    code: { lang: 'python', title: 'pooling and scoring two systems', src: `
# Building retrieval labels by pooling: judge only the union of top results from several systems, then score each system.
system_a = {"q1": ["d3", "d7", "d1", "d9", "d4"], "q2": ["d2", "d8", "d5", "d6", "d1"]}
system_b = {"q1": ["d7", "d3", "d4", "d2", "d8"], "q2": ["d8", "d5", "d2", "d9", "d3"]}
pool = {q: sorted(set(system_a[q]) | set(system_b[q])) for q in system_a}
print("judging pool sizes:", {q: len(p) for q, p in pool.items()})
judged_relevant = {"q1": {"d7", "d4"}, "q2": {"d5", "d9"}}          # labels from a reviewer or judge model on the pool only
def recall_at(system, k=3):
    return sum(len(set(system[q][:k]) & judged_relevant[q]) / len(judged_relevant[q]) for q in system) / len(system)
print(f"recall@3  A {recall_at(system_a):.2f}   B {recall_at(system_b):.2f}")
print("note: documents outside the pool are unjudged and counted as not relevant")`, caption: 'Output: judging pool sizes 7 and 7; recall@3 A 0.50 and B 0.75; documents outside the pool count as not relevant. The labels are example judgements.' },
    details: [
      'Pool depth (how many results per system) trades labelling cost against completeness.',
      'Judge models should be validated against a sample of human labels before you rely on them.',
      'Store judgements with query, document id, label, judge and date so the collection can grow over time.',
    ],
    myths: [
      ['"Unjudged means irrelevant."', 'It means unknown; treating it as irrelevant is a convenience that can bias comparisons.'],
      ['"Label once, reuse forever."', 'Documents and systems change; extend and refresh the pool.'],
    ],
    recap: ['Pool top results from several systems.', 'Judge only the pool, then score each system.', 'Watch the unjudged-document bias for new systems.'],
    quiz: [
      Q('Why pool results instead of labelling the whole collection?', ['Pooling is more accurate', 'Labelling every document for every query is far too expensive', 'Collections are always small', 'Judges refuse large tasks'], 1, 'Pooling concentrates labelling effort on documents some system actually retrieves.'),
      Q('A new retriever finds relevant documents no pooled system found. What happens if you do not re-pool?', ['It is overestimated', 'It is underestimated, because those documents count as not relevant', 'Nothing changes', 'The eval crashes'], 1, 'Unjudged documents are treated as not relevant, so the new system gets no credit for them.'),
    ],
    refs: ['ir-book', 'beir-paper', 'llm-judge-paper'],
  },
];
