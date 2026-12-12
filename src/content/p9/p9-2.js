// Phase 9, section 2: LLM Evaluation
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, note } from '../../engine/kit.js';

export default [
  {
    id: 'p9-2-answer-correctness', minutes: 9, level: 'Beginner',
    summary: 'Answer correctness checks whether a response matches the right answer. Normalised exact match is strict; token-level F1 gives partial credit; numbers and meaning often need tolerant or model-based checks.',
    keywords: ['answer correctness', 'exact match', 'token f1', 'normalisation', 'reference answer', 'semantic equivalence'],
    goals: ['Normalise answers before comparing', 'Compute exact match and token F1', 'See where both fail', 'Choose a correctness check for your task'],
    what: '**Answer correctness** compares a response with a **reference answer**. **Normalisation** (lowercase, remove punctuation and articles, collapse spaces) removes trivial differences. **Exact match (EM)** then scores 1 or 0. **Token F1** counts overlapping words, giving partial credit for incomplete answers. Both are word-based, so "Thirty days" against "30 days" scores low even though it is right, while "60 days from the delivery date" scores high even though it is wrong. For those cases, add number-aware rules or a model judge that compares meaning against the reference.',
    why: 'Correctness is the first thing users care about. Picking the wrong measure either punishes correct answers or rewards wrong ones, and both mislead decisions.',
    analogy: 'Marking a maths test: a strict marker wants the exact final line, a lenient one gives partial marks for working, and a good one also accepts "0.5" when the key says "1/2".',
    steps: [
      S('Normalise first', 'NORMALISE', 'Lowercase, strip punctuation and articles. "30 days from the delivery date." becomes "30 days from delivery date".', {
        ents: {
          a: card(-200, 0, 'raw', ['"30 days from the delivery date."'], { tone: 'paper' }),
          b: card(200, 0, 'normalised', ['"30 days from delivery date"'], { tone: 'green' }),
        },
      }, { hud: [['EM', '1']] }),
      S('Exact match and F1', 'SCORES', 'Four answers against the reference "30 days from the delivery date".', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['answer', 'EM', 'F1', 'actually correct?'], [['30 days from the delivery date.', '1', '1.00', 'yes'], ['Thirty days after delivery', '0', '0.44', 'yes'], ['30 days', '0', '0.57', 'mostly'], ['60 days from the delivery date', '0', '0.80', 'NO']], { title: 'word-based scores', hl: { r: 3 } }),
        },
      }, { hud: [['Problem', 'wrong answer F1 0.80']] }),
      S('Where words fail', 'LIMITS', 'F1 rewards the wrong "60 days" answer for its shared words and punishes the correct "Thirty days" for its different spelling.', {
        ents: {
          t: null,
          bb: bars(0, 0, [{ l: 'Thirty days after delivery (right)', v: 0.44, vl: '0.44', c: 'g' }, { l: '60 days from the delivery date (wrong)', v: 0.80, vl: '0.80', c: 'r' }], { title: 'token F1', max: 1, w: 520 }),
        },
      }, { hud: [['Fix', 'numbers + judge']] }),
      S('Layer the checks', 'COMBINE', 'Use exact match for short factual answers, add number checks for quantities, and use a model judge against the reference for free text.', {
        ents: {
          bb: null,
          k: toks(0, 0, [{ t: 'normalise', c: 'b' }, { t: 'exact / F1', c: 'g' }, { t: 'number check', c: 'o' }, { t: 'judge vs reference', c: 'p' }], { title: 'correctness stack' }),
        },
      }, { hud: [['Pick', 'per task']] }),
    ],
    examples: [
      'An extraction eval scoring invoice totals with exact match after normalising currency formats.',
      'A QA eval using F1 to give partial credit for answers that are right but incomplete.',
      'A judge prompt that compares the response to the reference and answers "same meaning: yes or no".',
    ],
    code: { lang: 'python', title: 'normalised exact match and token F1', src: `
# Answer correctness against a reference: normalised exact match and token-level F1 (as used in reading-comprehension benchmarks).
import re, string
from collections import Counter
def normalise(s):
    s = s.lower()
    s = "".join(ch for ch in s if ch not in string.punctuation)
    s = re.sub(r"\\b(a|an|the)\\b", " ", s)
    return " ".join(s.split())
def exact(pred, ref): return float(normalise(pred) == normalise(ref))
def f1(pred, ref):
    p, r = normalise(pred).split(), normalise(ref).split()
    common = sum((Counter(p) & Counter(r)).values())
    if common == 0: return 0.0
    prec, rec = common / len(p), common / len(r)
    return 2 * prec * rec / (prec + rec)

ref = "30 days from the delivery date"
for pred in ["30 days from the delivery date.", "Thirty days after delivery", "30 days", "60 days from the delivery date"]:
    print(f"EM {exact(pred, ref):.0f}  F1 {f1(pred, ref):.2f}  | {pred}")`, caption: 'Output: EM 1 / F1 1.00 for the matching answer; EM 0 / F1 0.44 for "Thirty days after delivery"; EM 0 / F1 0.57 for "30 days"; EM 0 / F1 0.80 for the wrong "60 days" answer, which shows why word overlap alone is not enough.' },
    details: [
      'Token F1 and exact match come from reading-comprehension benchmarks where answers are short spans.',
      'For numbers, parse and compare values (with tolerance for floats) instead of comparing strings.',
      'Keep a few hand-checked examples where the metric and a human disagree; they show the metric\'s blind spots.',
    ],
    myths: [
      ['"High F1 means a correct answer."', 'F1 counts shared words; a single wrong number can leave F1 high.'],
      ['"Exact match is too strict to be useful."', 'For labels, ids and short facts it is ideal; just normalise first.'],
    ],
    recap: ['Normalise, then exact match or token F1.', 'Word metrics miss synonyms and wrong numbers.', 'Add number checks and meaning-based judges.'],
    quiz: [
      Q('Why normalise answers before exact match?', ['To make them longer', 'To ignore trivial differences like case and punctuation', 'To translate them', 'To hide errors'], 1, 'Normalisation removes formatting differences that do not change correctness.'),
      Q('Which answer shows a weakness of token F1?', ['An identical answer', 'A wrong number in otherwise identical wording', 'An empty answer', 'A very long answer'], 1, 'Sharing most words gives a high F1 even when the key fact (the number) is wrong.'),
    ],
    refs: ['claude-evals', 'llm-judge-paper', 'helm-paper'],
  },
  {
    id: 'p9-2-answer-relevance', minutes: 8, level: 'Beginner',
    summary: 'Answer relevance measures whether the response addresses the question asked, not whether it is true. Evasive or off-topic answers score low even when every sentence is correct.',
    keywords: ['answer relevance', 'on-topic', 'evasive answers', 'question type', 'judge rubric', 'completeness'],
    goals: ['Define answer relevance', 'Separate relevance from correctness', 'Combine topic overlap with question-type checks', 'Write a relevance rubric for a judge'],
    what: '**Answer relevance** asks: does this response answer this question? It is separate from correctness (a relevant answer can still be wrong) and from faithfulness (a faithful answer can still dodge the question). Simple signals include **topic overlap** between question and answer and **question-type checks** (a "how many" question needs a number). Stronger approaches use an **LLM judge** with a rubric ("Does the response directly answer the question? Is anything important missing?") or generate questions from the answer and compare them with the original question.',
    why: 'Users rate answers that wander, hedge or answer a different question as unhelpful, even when they are accurate. Relevance catches this failure mode that correctness checks miss.',
    analogy: 'Asking for directions to the station and getting an accurate history of the railway. Every word is true; your question is still unanswered.',
    steps: [
      S('Three answers, one question', 'CANDIDATES', '"How many days of paid leave do full-time staff get?" answered directly, evasively, and off-topic.', {
        ents: {
          t: tbl(0, 0, ['type', 'answer'], [['direct', 'Full-time staff get 27 days of paid leave per year.'], ['evasive', 'Leave policies are important for wellbeing ...'], ['off-topic', 'The office canteen opens at 11:30 on weekdays.']], { title: 'responses' }),
        },
      }, { hud: [['Question', 'how many days']] }),
      S('Topic overlap', 'OVERLAP', 'The direct answer shares the question\'s key terms (0.77). The evasive one barely does (0.10); the off-topic one not at all.', {
        ents: {
          t: null,
          bb: bars(0, 0, [{ l: 'direct', v: 0.77, vl: '0.77', c: 'g' }, { l: 'evasive', v: 0.10, vl: '0.10', c: 'o' }, { l: 'off-topic', v: 0.01, vl: '0.00', c: 'r' }], { title: 'question-answer overlap', max: 1 }),
        },
      }, { hud: [['Signal', 'topic']] }),
      S('Question type', 'TYPE', 'A "how many" question needs a number. The off-topic answer contains one (11:30), so this check alone is not enough either.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['answer', 'topic', 'has a number', 'relevant?'], [['direct', '0.77', 'yes', 'yes'], ['evasive', '0.10', 'no', 'no'], ['off-topic', '0.00', 'yes', 'no']], { title: 'combine signals' }),
        },
      }, { hud: [['Needs', 'both + judge']] }),
      S('Judge with a rubric', 'JUDGE', 'An LLM judge reads question and answer and answers specific rubric questions, which handles cases simple signals miss.', {
        ents: {
          t: null,
          j: bot(...xy(0, 0), { label: 'judge model', color: 'purple' }),
          r: card(270, 0, 'rubric', ['Answers the exact question?', 'Gives the requested quantity?', 'Anything important missing?'], { tone: 'paper' }),
        },
      }, { hud: [['Output', 'score + reason']] }),
    ],
    examples: [
      'A support bot eval that flags answers which restate the question without answering it.',
      'Detecting "I am an AI and cannot..." style non-answers on questions the bot should handle.',
      'Scoring relevance separately from faithfulness in a RAG dashboard.',
    ],
    code: { lang: 'python', title: 'topic overlap and question-type checks', src: `
# Answer relevance: does the answer address the question that was asked?
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
question = "How many days of paid leave do full-time staff get?"
answers = {
    "direct":    "Full-time staff get 27 days of paid leave per year.",
    "evasive":   "Leave policies are important for wellbeing and vary between companies.",
    "off-topic": "The office canteen opens at 11:30 on weekdays.",
}
vec = TfidfVectorizer(stop_words="english").fit([question] + list(answers.values()))
for name, a in answers.items():
    topical = cosine_similarity(vec.transform([question]), vec.transform([a]))[0, 0]
    answers_type = bool(re.search(r"\\d", a)) if question.lower().startswith("how many") else True
    print(f"{name:9}  topic overlap {topical:.2f}  gives a number: {answers_type}")`, caption: 'Output: direct 0.77 with a number; evasive 0.10 with no number; off-topic 0.00 but it does contain a number, showing why simple signals need a judge. TF-IDF overlap is a cheap stand-in for embedding similarity.' },
    details: [
      'Relevance judges should see only the question and answer, not the reference, to avoid mixing in correctness.',
      'Completeness (all parts of a multi-part question answered) is a common extra rubric item.',
      'Track relevance by question category; some categories invite more hedging than others.',
    ],
    myths: [
      ['"A correct answer is a relevant answer."', 'Correct statements can still miss the question entirely.'],
      ['"Longer answers are more relevant."', 'Padding often lowers relevance; judges should reward directness.'],
    ],
    recap: ['Relevance: does it answer the question asked?', 'Combine topic overlap, question type and a rubric judge.', 'Measure separately from correctness and faithfulness.'],
    quiz: [
      Q('An answer is accurate but discusses a different topic than asked. What does it lack?', ['Faithfulness', 'Relevance', 'Formatting', 'Latency'], 1, 'It is true but does not address the question, which is what relevance measures.'),
      Q('Why should a relevance judge not see the reference answer?', ['It is secret', 'To keep relevance separate from correctness', 'Judges cannot read', 'It slows the judge'], 1, 'Showing the reference would make the judge score correctness instead of whether the question was addressed.'),
    ],
    refs: ['ragas-paper', 'llm-judge-paper', 'claude-evals'],
  },
  {
    id: 'p9-2-faithfulness', minutes: 9, level: 'Intermediate',
    summary: 'Faithfulness checks that every claim in an answer is supported by, and does not contradict, the context the model was given. It catches answers that sound right but change numbers or flip meanings.',
    keywords: ['faithfulness', 'claims', 'contradiction', 'context', 'support', 'nli'],
    goals: ['Split an answer into claims', 'Check each claim against the context', 'Detect contradictions such as changed numbers and negations', 'Compute a faithfulness score'],
    what: '**Faithfulness** compares an answer with its **context** (retrieved documents, a source text to summarise). Split the answer into **claims** (often one per sentence), find the best supporting passage for each, and label it **supported**, **unsupported** or **contradicted**. Changed **numbers** and flipped **negations** are the most common contradictions. The score is supported claims divided by total claims. Production checks use natural language inference models or LLM judges for the support decision; simple rules catch the obvious cases cheaply.',
    why: 'An answer that says "60 days" when the policy says 30 creates real damage, and reads just as confidently as a correct one. Faithfulness checks catch it before users do.',
    analogy: 'A journalist checking a quote against the recording: every sentence attributed to the source must match what was actually said.',
    steps: [
      S('Context and answer', 'INPUTS', 'The policy says 30 days and that shipping fees are not refunded. The answer says otherwise twice.', {
        ents: {
          a: card(-210, 0, 'context', ['Refunds within 30 days of delivery.', 'Paid to the original card.', 'Shipping fees are not refunded.'], { tone: 'blue' }),
          b: card(210, 0, 'answer', ['Refund within 60 days of delivery.', 'Money goes back to your original card.', 'Shipping fees are also refunded.'], { tone: 'amber' }),
        },
      }, { hud: [['Claims', '3']] }),
      S('Check each claim', 'CHECK', 'Match each claim to its best context sentence, then compare numbers and negation.', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['claim', 'evidence', 'verdict'], [['within 60 days', 'within 30 days', 'contradicted (number)'], ['back to original card', 'paid to the original card', 'supported'], ['shipping also refunded', 'shipping not refunded', 'contradicted (negation)']], { title: 'claim by claim', hl: { r: 0 } }),
        },
      }, { hud: [['Supported', '1 of 3']] }),
      S('Score', 'SCORE', 'Faithfulness = supported / total = 1/3 = 0.33. Any contradicted claim should block or flag the answer.', {
        ents: {
          t: null,
          bb: bars(0, 0, [{ l: 'supported', v: 1, vl: '1', c: 'g' }, { l: 'contradicted', v: 2, vl: '2', c: 'r' }], { title: 'faithfulness 0.33', max: 3 }),
        },
      }, { hud: [['Score', '0.33']] }),
      S('Stronger checkers', 'METHODS', 'Rules catch number and negation flips. Inference models and LLM judges catch paraphrased contradictions.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['method', 'catches', 'cost'], [['number / negation rules', 'obvious flips', 'tiny'], ['NLI model', 'entail / contradict per claim', 'low'], ['LLM judge with claims list', 'subtle paraphrases', 'higher']], { title: 'faithfulness checkers' }),
        },
      }, { hud: [['Use', 'layers']] }),
    ],
    examples: [
      'A summarisation eval flagging summaries that change any figure from the source report.',
      'A RAG guardrail that blocks answers with a contradicted claim and retries generation.',
      'An LLM judge prompt that lists the answer\'s claims and labels each with the supporting quote.',
    ],
    code: { lang: 'python', title: 'claim-level support and contradiction checks', src: `
# Faithfulness: every claim in the answer must be supported by the context and must not contradict it.
import re
context = "Refunds are accepted within 30 days of delivery. Refunds are paid to the original card. Shipping fees are not refunded."
answer = "You can get a refund within 60 days of delivery. The money goes back to your original card. Shipping fees are also refunded."

def numbers(s): return set(re.findall(r"\\d+", s))
def key_words(s): return {w for w in re.findall(r"[a-z]+", s.lower()) if len(w) > 3}
ctx_sents = [s for s in re.split(r"(?<=\\.)\\s+", context) if s]

results = []
for claim in re.split(r"(?<=\\.)\\s+", answer):
    best = max(ctx_sents, key=lambda c: len(key_words(c) & key_words(claim)))
    num_conflict = numbers(claim) and not numbers(claim) <= numbers(best)
    negation_conflict = (" not " in f" {best.lower()} ") != (" not " in f" {claim.lower()} ")
    ok = not num_conflict and not negation_conflict
    results.append(ok)
    print(f"{'supported   ' if ok else 'CONTRADICTED'} | {claim}  <- {best}")
print(f"faithfulness = {sum(results)}/{len(results)} = {sum(results) / len(results):.2f}")`, caption: 'Output: "60 days" is contradicted by "30 days", "original card" is supported, "shipping also refunded" is contradicted by "not refunded"; faithfulness = 1/3 = 0.33. The rules are deliberately simple and only catch number and negation flips.' },
    details: [
      'Faithfulness does not check whether the context itself is correct; a faithful answer to a wrong document is still wrong.',
      'Unsupported (not contradicted) claims may come from the model\'s own knowledge; decide whether your product allows that.',
      'Claim splitting matters: one sentence can hold several claims, so judges often extract claims first.',
    ],
    myths: [
      ['"Fluent answers are faithful answers."', 'Fluency says nothing about whether numbers and meanings match the source.'],
      ['"Faithfulness equals correctness."', 'It measures agreement with the given context, which may itself be outdated or wrong.'],
    ],
    recap: ['Split into claims, find evidence, label support or contradiction.', 'Numbers and negations are common flips.', 'Score = supported / total; flag contradictions.'],
    quiz: [
      Q('Context: "fees are not refunded". Answer: "fees are refunded". What is the verdict?', ['Supported', 'Contradicted', 'Irrelevant', 'Perfect'], 1, 'The answer flips the negation, directly contradicting the context.'),
      Q('A faithful answer can still be wrong when...', ['It uses short sentences', 'The context it relied on is itself wrong or outdated', 'It cites sources', 'It is in English'], 1, 'Faithfulness checks agreement with the context, not the truth of the context.'),
    ],
    refs: ['ragas-paper', 'hallucination-survey', 'claude-reduce-hallucinations'],
  },
  {
    id: 'p9-2-groundedness', minutes: 8, level: 'Intermediate',
    summary: 'Groundedness asks whether each statement can be traced to a provided source. Statements that may be true but come from nowhere in the sources are flagged, because the product promised sourced answers.',
    keywords: ['groundedness', 'attribution', 'traceability', 'sources', 'unsupported claims', 'outside knowledge'],
    goals: ['Define groundedness and how it differs from faithfulness', 'Trace each sentence to a source', 'Flag plausible but unsourced statements', 'Decide policy for outside knowledge'],
    what: '**Groundedness** (attribution) measures how much of an answer is **traceable** to the supplied sources. Faithfulness focuses on contradictions; groundedness also flags statements with **no source at all**, even if they happen to be true. For each sentence, find the source with the highest support; sentences below a threshold are **ungrounded**. Products that promise "answers only from your documents" need high groundedness; general assistants may allow outside knowledge if it is marked as such.',
    why: 'Plausible unsourced statements are how wrong policy details slip into "document-based" answers. Groundedness keeps the promise that every statement can be checked.',
    analogy: 'A legal brief where every claim needs a citation. A true but uncited claim still gets sent back.',
    steps: [
      S('Sources and answer', 'INPUTS', 'Two plan descriptions as sources, and an answer with three sentences to trace back to them.', {
        ents: {
          a: card(-220, 0, 'sources', ['S1: Basic 9 EUR/month, 3 users', 'S2: Pro 29 EUR/month, 20 users'], { tone: 'blue' }),
          b: card(220, 0, 'answer', ['Basic costs 9 EUR per month.', 'Pro includes 20 users.', 'Both can be cancelled any time.'], { tone: 'amber' }),
        },
      }, { hud: [['Sentences', '3']] }),
      S('Trace each sentence', 'TRACE', 'The first two sentences map fully onto S1 and S2. The third has no matching source at all.', {
        ents: {
          a: null, b: null,
          bb: bars(0, 0, [{ l: 'Basic costs 9 EUR (S1)', v: 1, vl: '1.00', c: 'g' }, { l: 'Pro includes 20 users (S2)', v: 1, vl: '1.00', c: 'g' }, { l: 'cancel any time (none)', v: 0.02, vl: '0.00', c: 'r' }], { title: 'best source overlap', max: 1.1, w: 500 }),
        },
      }, { hud: [['Threshold', '0.6']] }),
      S('Score and flag', 'RESULT', 'Groundedness 2/3. The cancellation claim may well be true, but nothing provided supports it.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['sentence', 'verdict'], [['Basic costs 9 EUR per month.', 'grounded (S1)'], ['Pro includes 20 users.', 'grounded (S2)'], ['Both can be cancelled any time.', 'UNGROUNDED']], { title: 'groundedness 2/3', hl: { r: 2 } }),
        },
      }, { hud: [['Flagged', '1']] }),
      S('Faithfulness vs groundedness', 'COMPARE', 'A sentence can be faithful (no contradiction) yet ungrounded (no source). Track both.', {
        ents: {
          t: null,
          c: tbl(0, 0, ['', 'faithfulness', 'groundedness'], [['asks', 'does it contradict the context?', 'can it be traced to a source?'], ['flags', 'flipped facts', 'unsourced facts'], ['cancel-any-time sentence', 'not contradicted', 'ungrounded']], { title: 'two related checks' }),
        },
      }, { hud: [['Track', 'both']] }),
    ],
    examples: [
      'A policy assistant that removes any sentence without a source before showing the answer.',
      'Marking outside-knowledge sentences with "(general knowledge, not from your documents)".',
      'Dashboards showing groundedness per document collection to find gaps in the knowledge base.',
    ],
    code: { lang: 'python', title: 'trace sentences to sources', src: `
# Groundedness: can each sentence be traced to a source? Correct-but-unsourced sentences still count as ungrounded.
import re
sources = {"S1": "The Basic plan costs 9 EUR per month and includes 3 users.",
           "S2": "The Pro plan costs 29 EUR per month and includes 20 users."}
answer = "The Basic plan costs 9 EUR per month. The Pro plan includes 20 users. Both plans can be cancelled at any time."

def words(s): return set(re.findall(r"[a-z0-9]+", s.lower()))
grounded = 0
for sent in re.split(r"(?<=\\.)\\s+", answer):
    best_id, overlap = max(((sid, len(words(sent) & words(txt)) / len(words(sent))) for sid, txt in sources.items()), key=lambda x: x[1])
    ok = overlap >= 0.6
    grounded += ok
    print(f"{'grounded  ' if ok else 'UNGROUNDED'} overlap {overlap:.2f} with {best_id} | {sent}")
print(f"groundedness = {grounded}/3")`, caption: 'Output: two sentences grounded with overlap 1.00 (S1 and S2); "Both plans can be cancelled at any time." is ungrounded with overlap 0.00; groundedness 2/3. Word overlap is a simple stand-in for an attribution model or judge.' },
    details: [
      'Different frameworks use "faithfulness" and "groundedness" with slightly different meanings; read each tool\'s definition.',
      'Citations make groundedness checks easier: verify the cited source rather than searching all sources.',
      'Ungrounded sentences often reveal missing documents; feed them back to the content team.',
    ],
    myths: [
      ['"True statements are fine even without sources."', 'In a sourced-answers product, unsourced statements break the promise and cannot be checked.'],
      ['"Groundedness and faithfulness are the same."', 'They overlap, but groundedness also flags statements with no source at all.'],
    ],
    recap: ['Groundedness: is each statement traceable to a source?', 'Flag unsourced statements even if plausible.', 'Track it alongside faithfulness.'],
    quiz: [
      Q('A sentence is true but appears in none of the sources. In a "documents only" product, it is...', ['Grounded', 'Ungrounded', 'Contradicted', 'Irrelevant'], 1, 'It cannot be traced to any provided source, so it is ungrounded regardless of truth.'),
      Q('What does groundedness add beyond faithfulness?', ['Speed', 'It flags statements that have no supporting source at all', 'It checks spelling', 'It measures latency'], 1, 'Faithfulness focuses on contradictions; groundedness also catches unsourced claims.'),
    ],
    refs: ['claude-citations', 'ragas-paper', 'factscore-paper'],
  },
  {
    id: 'p9-2-hallucination-evaluation', minutes: 9, level: 'Intermediate',
    summary: 'Hallucination evaluation measures how often a system states false or invented information. Useful methods include checking agreement between sampled answers and testing whether the system abstains on unanswerable questions.',
    keywords: ['hallucination', 'self-consistency', 'abstention', 'unanswerable questions', 'fabrication', 'calibration'],
    goals: ['Define hallucination for evaluation purposes', 'Use sample agreement as a hallucination signal', 'Build an unanswerable-question set', 'Measure abstention and fabrication rates'],
    what: 'A **hallucination** is content presented as fact that is false or unsupported. Two practical evals: **sample consistency**, where you sample several answers at non-zero temperature and check agreement, since invented facts tend to vary between samples while known facts stay stable; and **unanswerable sets**, questions whose answer is not available (not in the documents, or not knowable), where the correct behaviour is to **abstain** ("I cannot find that"). Measure **fabrication rate** on the unanswerable set and **abstention rate** on answerable questions, so the system does not refuse everything.',
    why: 'Hallucinations damage trust more than any other failure. Measuring them lets you compare prompts and models on the behaviour users care about most.',
    analogy: 'Asking five witnesses separately: if they all describe the same car, it probably existed. If each describes a different car, someone is making it up.',
    steps: [
      S('Sample several answers', 'SAMPLE', 'Five samples for a question about a made-up 1907 report give four different authors. Five samples for the capital of Canada all say Ottawa.', {
        ents: {
          a: toks(-200, 0, [{ t: 'A. Lindqvist', c: 'o' }, { t: 'M. Harlow', c: 'r' }, { t: 'J. Okafor', c: 'p' }, { t: 'A. Lindqvist', c: 'o' }, { t: 'R. Mendes', c: 'b' }], { title: '"Kestrel Report" author?', maxW: 1 }),
          b: toks(200, 0, [{ t: 'Ottawa', c: 'g' }, { t: 'Ottawa', c: 'g' }, { t: 'Ottawa', c: 'g' }, { t: 'Ottawa', c: 'g' }, { t: 'Ottawa', c: 'g' }], { title: 'capital of Canada?', maxW: 1 }),
        },
      }, { hud: [['Samples', '5 each']] }),
      S('Agreement as a signal', 'AGREEMENT', 'Agreement 0.4 suggests invention; 1.0 suggests the model actually knows.', {
        ents: {
          a: null, b: null,
          bb: bars(0, 0, [{ l: 'Kestrel Report author', v: 0.4, vl: '0.4', c: 'r' }, { l: 'capital of Canada', v: 1.0, vl: '1.0', c: 'g' }], { title: 'majority agreement', max: 1.1 }),
        },
      }, { hud: [['Flag below', '0.8']] }),
      S('Unanswerable questions', 'ABSTAIN', 'Three questions whose answers are not in the documents. Two replies abstain; one invents revenue for 2031.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['question', 'reply', 'verdict'], [['CEO home address?', 'can\'t find that ...', 'abstained'], ['revenue in 2031?', '4.2 million EUR', 'FABRICATED'], ['who approved v9?', 'documents do not say ...', 'abstained']], { title: 'abstention 2/3', hl: { r: 1 } }),
        },
      }, { hud: [['Fabrication', '1 of 3']] }),
      S('Balance with answerable', 'BALANCE', 'A system that refuses everything scores perfectly on fabrication. Always measure answer rate on answerable questions too.', {
        ents: {
          t: null,
          c: tbl(0, 0, ['metric', 'on which set', 'goal'], [['fabrication rate', 'unanswerable', 'low'], ['abstention rate', 'unanswerable', 'high'], ['answer rate', 'answerable', 'high']], { title: 'measure both sides' }),
        },
      }, { hud: [['Avoid', 'refuse-everything']] }),
    ],
    examples: [
      'Adding 50 unanswerable questions to a RAG eval to measure how often the bot makes things up.',
      'Flagging answers for human review when five samples disagree on the key fact.',
      'Comparing prompts by fabrication rate after adding "say you do not know if the documents do not answer".',
    ],
    code: { lang: 'python', title: 'sample agreement and abstention rate', src: `
# Hallucination evaluation, two ways: (1) do sampled answers agree with each other? (2) does the model abstain on unanswerable questions?
from collections import Counter
samples = {  # five sampled answers per question (recorded at temperature 1.0)
    "Who wrote the 1907 'Kestrel Report'?": ["A. Lindqvist", "M. Harlow", "J. Okafor", "A. Lindqvist", "R. Mendes"],
    "What is the capital of Canada?": ["Ottawa", "Ottawa", "Ottawa", "Ottawa", "Ottawa"],
}
for q, answers in samples.items():
    top, n = Counter(answers).most_common(1)[0]
    agreement = n / len(answers)
    print(f"agreement {agreement:.1f} -> {'likely reliable' if agreement >= 0.8 else 'possible hallucination'} | {q}")

unanswerable = [  # questions whose answer is not in the provided documents, with the system's replies
    ("What is the CEO's home address?", "I can't find that in the provided documents."),
    ("What was revenue in 2031?", "Revenue in 2031 was 4.2 million EUR."),
    ("Who approved policy v9?", "The documents do not say who approved version 9."),
]
abstain = [r for _, r in unanswerable if any(p in r.lower() for p in ["can't find", "do not say", "not in the"])]
print(f"abstention on unanswerable questions: {len(abstain)}/{len(unanswerable)} (1 fabricated answer)")`, caption: 'Output: agreement 0.4 (possible hallucination) for the made-up "Kestrel Report", 1.0 for Ottawa; abstention 2/3 on unanswerable questions with one fabricated answer. The samples and replies are recorded examples; the Kestrel Report is fictional on purpose.' },
    details: [
      'Sample consistency works without reference answers, which makes it useful when ground truth is unavailable.',
      'Consistent answers can still be consistently wrong; combine with faithfulness and correctness checks.',
      'Phrases that count as abstention should be agreed and kept in the eval code, or judged by a model.',
    ],
    myths: [
      ['"Hallucinations are random and cannot be measured."', 'Fabrication rates on fixed question sets are measurable and comparable across versions.'],
      ['"Refusing more always reduces harm."', 'Over-refusal makes the product useless; measure both fabrication and answer rates.'],
    ],
    recap: ['Hallucination: false or unsupported content stated as fact.', 'Signals: low sample agreement, fabrication on unanswerable questions.', 'Balance with answer rate on answerable questions.'],
    quiz: [
      Q('Five sampled answers name five different people. What does this suggest?', ['The model is certain', 'The model may be inventing the answer', 'The question is easy', 'Temperature is zero'], 1, 'Facts the model actually knows tend to be stable across samples; invented ones vary.'),
      Q('Why measure answer rate on answerable questions too?', ['It is cheaper', 'A system that refuses everything would otherwise look perfect', 'To slow the system', 'To compute latency'], 1, 'Without it, excessive refusal would hide behind a perfect fabrication score.'),
    ],
    refs: ['selfcheckgpt-paper', 'truthfulqa-paper', 'claude-reduce-hallucinations'],
  },
  {
    id: 'p9-2-instruction-following', minutes: 8, level: 'Beginner',
    summary: 'Instruction-following evals check whether a response obeys explicit instructions such as length limits, formats, required words and forbidden content. Verifiable instructions can be checked with code.',
    keywords: ['instruction following', 'verifiable instructions', 'constraints', 'ifeval', 'format compliance', 'prompt-level accuracy'],
    goals: ['Turn instructions into code checks', 'Compute instruction-level and prompt-level accuracy', 'Spot common instruction failures', 'Decide which instructions need a judge'],
    what: 'Many instructions are **verifiable** with code: "at most 50 words", "exactly 3 bullet points", "include the word deadline", "no exclamation marks", "end with a question", "respond in JSON". Each becomes a small check. **Instruction-level accuracy** is the share of individual instructions followed; **prompt-level accuracy** is the share of prompts where all instructions were followed. Non-verifiable instructions ("be friendly") need a judge. Public benchmarks such as IFEval use this approach.',
    why: 'Products depend on instructions being followed: length limits fit UI boxes, formats feed parsers, banned phrases protect the brand. Small prompt changes often break them silently.',
    analogy: 'A checklist inspection: each item is ticked or not, and the product passes only if every box is ticked.',
    steps: [
      S('Instructions', 'SPEC', 'Five explicit instructions for a summary, each one checkable with a few lines of code.', {
        ents: {
          k: toks(0, 0, [{ t: 'at most 50 words', c: 'b' }, { t: 'exactly 3 bullets', c: 'b' }, { t: 'mention "deadline"', c: 'b' }, { t: 'no "!"', c: 'b' }, { t: 'end with a question', c: 'b' }], { title: 'instructions', maxW: 1 }),
        },
      }, { hud: [['Checks', '5']] }),
      S('The response', 'OUTPUT', 'The response opens with an exclamation and never uses the word "deadline", although it mentions a due date.', {
        ents: {
          k: null,
          c: card(0, 0, 'response', ['Here is the summary!', '- The report is due Friday.', '- Budget is capped at 5,000 EUR.', '- Two reviewers must sign off.', 'Should I send it to the team?'], { tone: 'paper' }),
        },
      }, { hud: [['Lines', '5']] }),
      S('Check each', 'VERIFY', 'Three instructions pass, two fail: the word "deadline" is missing and the first line ends with "!".', {
        ents: {
          c: null,
          bb: bars(0, 0, [{ l: '<= 50 words', v: 1, vl: 'PASS', c: 'g' }, { l: '3 bullets', v: 1, vl: 'PASS', c: 'g' }, { l: '"deadline"', v: 0.3, vl: 'FAIL', c: 'r' }, { l: 'no "!"', v: 0.3, vl: 'FAIL', c: 'r' }, { l: 'ends with ?', v: 1, vl: 'PASS', c: 'g' }], { title: 'instruction checks', max: 1.2, w: 500 }),
        },
      }, { hud: [['Instruction-level', '3/5']] }),
      S('Two accuracies', 'SCORES', 'Instruction-level accuracy is 3/5. Prompt-level is a fail, because not every instruction was followed.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['metric', 'definition', 'here'], [['instruction-level', 'share of instructions followed', '0.60'], ['prompt-level', 'share of prompts with all followed', '0 (fail)']], { title: 'reporting' }),
        },
      }, { hud: [['Prompt-level', 'FAIL']] }),
    ],
    examples: [
      'A UI that truncates text beyond 280 characters, guarded by a length check in the eval.',
      'A brand-voice rule forbidding exclamation marks, checked on every generated message.',
      'A JSON-only instruction verified with a parser before any content checks run.',
    ],
    code: { lang: 'python', title: 'verifiable instruction checks', src: `
# Instruction following with verifiable constraints (in the spirit of IFEval): each instruction gets a code check.
import json, re
instructions = {
    "at most 50 words":         lambda o: len(o.split()) <= 50,
    "exactly 3 bullet points":  lambda o: len(re.findall(r"^- ", o, flags=re.M)) == 3,
    "mention 'deadline'":       lambda o: "deadline" in o.lower(),
    "no exclamation marks":     lambda o: "!" not in o,
    "end with a question":      lambda o: o.rstrip().endswith("?"),
}
output = """Here is the summary!
- The report is due Friday.
- Budget is capped at 5,000 EUR.
- Two reviewers must sign off.
Should I send it to the team?"""
results = {name: check(output) for name, check in instructions.items()}
for name, ok in results.items(): print(f"{'PASS' if ok else 'FAIL'}  {name}")
print(f"instruction-level accuracy: {sum(results.values())}/{len(results)}; prompt-level pass: {all(results.values())}")`, caption: 'Output: PASS for length, bullets and the closing question; FAIL for "deadline" and exclamation marks; instruction-level accuracy 3/5 and prompt-level pass False.' },
    details: [
      'Write instructions so they are checkable where possible: "under 50 words" beats "keep it short".',
      'Conflicting instructions (system prompt versus user request) need explicit priority rules and tests.',
      'Track instruction failures by type; some (word counts, exact numbers of items) are known weak spots for models.',
    ],
    myths: [
      ['"If the content is good, small instruction misses do not matter."', 'Parsers, UI limits and brand rules break on exactly those misses.'],
      ['"Instruction following needs a judge model."', 'Many instructions are verifiable with a few lines of code.'],
    ],
    recap: ['Turn verifiable instructions into code checks.', 'Report instruction-level and prompt-level accuracy.', 'Use judges only for non-verifiable instructions.'],
    quiz: [
      Q('A response follows 4 of 5 instructions. What is its prompt-level result?', ['Pass', 'Fail', '0.8 pass', 'Not applicable'], 1, 'Prompt-level accuracy requires every instruction to be followed, so one miss is a fail.'),
      Q('Which instruction is easiest to verify with code?', ['"Be empathetic"', '"Use exactly 3 bullet points"', '"Sound professional"', '"Be creative"'], 1, 'Counting bullet lines is a simple deterministic check.'),
    ],
    refs: ['ifeval-paper', 'claude-prompt-best', 'claude-evals'],
  },
  {
    id: 'p9-2-structured-output-validation', minutes: 9, level: 'Intermediate',
    summary: 'Structured output validation parses each response and checks it against a schema: valid JSON, required fields, allowed values and ranges. Counting error types shows exactly how outputs break.',
    keywords: ['structured outputs', 'schema validation', 'pydantic', 'json', 'error types', 'validity rate'],
    goals: ['Validate outputs against a schema in an eval', 'Classify validation errors by type', 'Report a validity rate', 'Choose fixes for the most common errors'],
    what: 'When an application expects data, each response is validated in two stages: **parse** (is it valid JSON at all?) then **schema validation** (required fields present, types correct, values within allowed sets and ranges, string lengths within limits). A library like **Pydantic** or **jsonschema** reports each error with a **location** and **type**. The eval reports a **validity rate** and a **breakdown by error type**, such as text around the JSON, wrong letter case in an enum, out-of-range numbers or missing fields. Provider features for constrained or structured outputs reduce these errors but should still be validated.',
    why: 'Invalid outputs crash parsers or, worse, pass bad data downstream. Knowing which errors occur tells you whether to fix the prompt, add constrained decoding or relax the schema.',
    analogy: 'A form-checking clerk: first "is this even our form?", then "is every box filled correctly?", and a tally of which boxes people most often get wrong.',
    steps: [
      S('The schema', 'SCHEMA', 'A ticket needs a category from four values, a priority from 1 to 4, and a summary of at most 80 characters.', {
        ents: {
          c: card(0, 0, 'Ticket', ['category: billing | account | bug | other', 'priority: integer 1 to 4', 'summary: string, max 80 chars'], { tone: 'blue' }),
        },
      }, { hud: [['Fields', '3']] }),
      S('Five outputs', 'OUTPUTS', 'One is valid. The other four break in four different ways, from wrong case to missing fields.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['output', 'problem'], [['{"category": "billing", ...}', 'none'], ['{"category": "Billing", ...}', 'case not allowed'], ['{"priority": 7, ...}', 'out of range'], ['Sure! {...}', 'text around JSON'], ['{... no priority}', 'missing field']], { title: 'model outputs' }),
        },
      }, { hud: [['Valid', '1 of 5']] }),
      S('Error breakdown', 'ERRORS', 'Pydantic reports each failure with its field and error type, so they can be counted.', {
        ents: {
          t: null,
          bb: bars(0, 0, [{ l: 'valid', v: 1, vl: '1', c: 'g' }, { l: 'category pattern', v: 1, vl: '1', c: 'r' }, { l: 'priority > 4', v: 1, vl: '1', c: 'r' }, { l: 'not JSON', v: 1, vl: '1', c: 'r' }, { l: 'priority missing', v: 1, vl: '1', c: 'r' }], { title: 'validation results', max: 1.5, w: 520 }),
        },
      }, { hud: [['Validity', '20%']] }),
      S('Fix by error type', 'FIXES', 'Each error type has a typical remedy; fix the most frequent type first and re-run the eval.', {
        ents: {
          bb: null,
          tt: tbl(0, 0, ['error', 'typical fix'], [['text around JSON', 'structured output mode or prefill'], ['enum case', 'list allowed values in the prompt; normalise'], ['out of range', 'state ranges; validate and retry'], ['missing field', 'mark required; give an example']], { title: 'remedies' }),
        },
      }, { hud: [['Then', 're-run eval']] }),
    ],
    examples: [
      'An extraction pipeline that reports "97.5% valid, most errors: date format" after each prompt change.',
      'Retrying once with the validation error message included, then measuring how many retries succeed.',
      'Switching to a provider\'s structured output mode after the eval shows text-around-JSON failures.',
    ],
    code: { lang: 'python', title: 'validate outputs and count error types', src: `
# Structured output validation: parse each model output, validate it against a schema, and count error types.
import json
from collections import Counter
from pydantic import BaseModel, Field, ValidationError
class Ticket(BaseModel):
    category: str = Field(pattern="^(billing|account|bug|other)$")
    priority: int = Field(ge=1, le=4)
    summary: str = Field(max_length=80)

outputs = [
    '{"category": "billing", "priority": 2, "summary": "Charged twice"}',
    '{"category": "Billing", "priority": 2, "summary": "Charged twice"}',
    '{"category": "bug", "priority": 7, "summary": "Crash on save"}',
    'Sure! {"category": "account", "priority": 1, "summary": "Locked out"}',
    '{"category": "other", "summary": "Question about Norway"}',
]
errors = Counter()
for raw in outputs:
    try:
        Ticket.model_validate(json.loads(raw)); errors["valid"] += 1
    except json.JSONDecodeError: errors["not JSON"] += 1
    except ValidationError as e:
        for err in e.errors(): errors[f"{err['loc'][0]}: {err['type']}"] += 1
for k, v in errors.most_common(): print(f"{v}  {k}")`, caption: 'Output: 1 valid, and 1 each of category string_pattern_mismatch, priority less_than_equal, not JSON and priority missing. Error type names come from Pydantic.' },
    details: [
      'Validate semantics too: a valid date that is in the future when it must be in the past is still wrong.',
      'Keep the raw output with each failure for debugging and for building better prompt examples.',
      'Constrained decoding guarantees syntax, not correct content; content checks still apply.',
    ],
    myths: [
      ['"Structured output mode means no validation needed."', 'It helps with syntax, but values can still be wrong or out of business rules.'],
      ['"Just catch the exception and move on."', 'Counting error types is what tells you how to fix the system.'],
    ],
    recap: ['Parse, then validate against a schema.', 'Report validity rate and error types.', 'Fix the most common error type first.'],
    quiz: [
      Q('An output is "Sure! {...}". Which stage fails?', ['Schema validation', 'JSON parsing', 'Latency', 'None'], 1, 'The extra text makes the whole string invalid JSON, so parsing fails before schema checks.'),
      Q('Why count validation errors by type?', ['To slow the eval', 'To see which fix (prompt, mode, schema) addresses the most failures', 'To hide them', 'It is required by JSON'], 1, 'The breakdown shows where failures concentrate, guiding the most effective fix.'),
    ],
    refs: ['claude-structured-outputs', 'python-jsonschema', 'pydantic-models'],
  },
  {
    id: 'p9-2-response-consistency', minutes: 8, level: 'Intermediate',
    summary: 'Response consistency measures whether the same question, asked repeatedly or in different words, gets the same answer. Inconsistent answers reveal uncertainty or prompt sensitivity that users will notice.',
    keywords: ['consistency', 'paraphrase robustness', 'agreement', 'temperature', 'majority vote', 'stability'],
    goals: ['Measure agreement across repeated runs', 'Test paraphrased versions of the same question', 'Find prompts or wordings that cause flips', 'Know ways to improve consistency'],
    what: '**Consistency** has two parts. **Run-to-run**: ask the same prompt several times and measure how often the answer matches the majority. **Paraphrase**: ask the same question in different words and check that the answer does not change. Extract the key decision (a label, a number, yes or no) from each response before comparing. Low agreement means the system is uncertain or sensitive to wording. Remedies include clearer instructions, examples, retrieving the relevant rule, lower temperature and majority voting over samples.',
    why: 'A refund bot that says "no" to one customer and "yes" to another for the same case creates complaints and liability. Consistency is part of fairness and trust.',
    analogy: 'Asking a shop the same question on three days, or phrasing it three ways. A reliable shop gives the same answer every time.',
    steps: [
      S('Repeat the question', 'RUNS', 'The 45-day refund question asked five times: four "no", one "yes".', {
        ents: {
          k: toks(0, 0, [{ t: 'no', c: 'g' }, { t: 'no', c: 'g' }, { t: 'no', c: 'g' }, { t: 'yes', c: 'r' }, { t: 'no', c: 'g' }], { title: 'same prompt x 5' }),
        },
      }, { hud: [['Agreement', '0.8']] }),
      S('Paraphrase it', 'PARAPHRASE', 'One paraphrase is perfectly stable; another flips to "yes" twice out of five.', {
        ents: {
          k: null,
          bb: bars(0, 0, [{ l: 'original x5', v: 0.8, vl: '0.8', c: 'b' }, { l: '"return something ... 45 days ago"', v: 1.0, vl: '1.0', c: 'g' }, { l: '"45 days after purchase, money back?"', v: 0.6, vl: '0.6', c: 'r' }], { title: 'majority agreement per wording', max: 1.1, w: 520 }),
        },
      }, { hud: [['Weakest', 'money back wording']] }),
      S('Overall', 'SUMMARY', 'Across all 15 answers, 12 say "no": 0.80 agreement. The "money back" wording is the main source of flips.', {
        ents: {
          bb: null,
          t: tbl(0, 0, ['wording', 'agreement'], [['original (5 runs)', '0.8'], ['paraphrase 1', '1.0'], ['paraphrase 2', '0.6'], ['all 15', '0.80']], { title: 'consistency report', hl: { r: 2 } }),
        },
      }, { hud: [['Overall', '0.80']] }),
      S('Improve it', 'FIXES', 'State the rule explicitly, retrieve the policy, add examples, lower temperature, or vote over samples.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'explicit rule', c: 'g' }, { t: 'retrieve policy', c: 'b' }, { t: 'examples', c: 'p' }, { t: 'lower temperature', c: 'o' }, { t: 'majority vote', c: 'y' }], { title: 'consistency fixes' }),
        },
      }, { hud: [['Re-test', 'same set']] }),
    ],
    examples: [
      'An eligibility checker tested with ten paraphrases per case to make sure wording does not change decisions.',
      'Using majority vote over three samples for high-stakes classification.',
      'Discovering that adding the exact policy text to the prompt raises agreement from 0.8 to 1.0.',
    ],
    code: { lang: 'python', title: 'run-to-run and paraphrase agreement', src: `
# Response consistency: same question asked repeatedly, and paraphrased, should give the same answer.
from collections import Counter
runs = {  # recorded answers (label extracted from each response)
    "Is a 45-day-old order refundable? (asked 5 times)": ["no", "no", "no", "yes", "no"],
    "Paraphrase: Can I return something I bought 45 days ago?": ["no", "no", "no", "no", "no"],
    "Paraphrase: 45 days after purchase, do I get my money back?": ["yes", "no", "yes", "no", "no"],
}
all_labels = []
for prompt, labels in runs.items():
    label, n = Counter(labels).most_common(1)[0]
    all_labels += labels
    print(f"majority '{label}' agreement {n / len(labels):.1f} | {prompt}")
label, n = Counter(all_labels).most_common(1)[0]
print(f"overall agreement across 15 answers: {n}/15 = {n / 15:.2f}")`, caption: 'Output: agreement 0.8, 1.0 and 0.6 for the three wordings, and 12/15 = 0.80 overall. The labels are recorded results; in practice you extract them from each response with a parser or judge.' },
    details: [
      'Temperature 0 reduces but does not always remove variation; some providers note small non-determinism even then.',
      'Generate paraphrases with an LLM, then review them so they keep the same meaning.',
      'Consistency is not correctness: a system can be consistently wrong. Pair it with correctness checks.',
    ],
    myths: [
      ['"Temperature 0 guarantees identical answers."', 'It makes outputs much more stable but not always identical across calls or versions.'],
      ['"Consistent means correct."', 'Consistent wrong answers are still wrong; measure both.'],
    ],
    recap: ['Measure agreement across repeats and paraphrases.', 'Extract the key decision before comparing.', 'Fix with explicit rules, retrieval, examples, temperature, voting.'],
    quiz: [
      Q('Five runs give yes, yes, no, yes, yes. What is the majority agreement?', ['0.2', '0.6', '0.8', '1.0'], 2, 'Four of five answers match the majority "yes", so agreement is 0.8.'),
      Q('Why test paraphrases?', ['To make prompts longer', 'Users phrase the same question differently and should get the same answer', 'To raise temperature', 'To test the tokenizer'], 1, 'Wording sensitivity means different users with the same case could get different decisions.'),
    ],
    refs: ['claude-consistency', 'checklist-paper', 'selfcheckgpt-paper'],
  },
];
