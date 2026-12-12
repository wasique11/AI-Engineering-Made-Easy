// Phase 9, section 5: AI Testing
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, cld, shield, plot, curve, pts, label, hl } from '../../engine/kit.js';

export default [
  {
    id: 'p9-5-prompt-testing', minutes: 9, level: 'Beginner',
    summary: 'Prompt testing treats a prompt like code: check that the template renders correctly, then run a fixed set of cases with clear pass and fail rules every time the prompt changes.',
    keywords: ['prompt testing', 'prompt template', 'test cases', 'assertions', 'prompt versioning', 'regression'],
    goals: ['Test that a prompt template renders correctly', 'Write cases with must-include and must-not-include rules', 'Re-run the cases on every prompt change', 'Keep prompts under version control'],
    what: '**Prompt testing** has two layers. First, test the **template**: every template variable is filled, user input lands in the right tag, and the prompt stays within a size budget. Second, run a fixed set of **test cases** (inputs with expected properties) against the model and check each output with simple **assertions**, such as "must mention 30 days" or "must not say yes". Store prompts in version control and run the cases on every change, the same way unit tests run on every code change.',
    why: 'A one-word prompt edit can fix one case and silently break three others. Without a fixed test set you only find out from users.',
    analogy: 'A recipe card tested by a cooking school. Each time someone tweaks the recipe, the same five dishes are cooked and tasted before the new card is printed.',
    steps: [
      S('Render the template', 'TEMPLATE', 'Fill the template with sample values and check that no {variable} is left unfilled and the question sits inside its own tag.', {
        ents: {
          t: card(-220, 0, 'template v4', ['You are a support assistant for {product}.', '<policy>{policy}</policy>', '<question>{question}</question>'], { tone: 'paper' }),
          r: card(220, 0, 'rendered', ['...for Acme.', '<policy>Refunds within 30 days.</policy>', '<question>Can I get a refund?</question>'], { tone: 'green' }),
        },
        links: { tr: ln('t', 'r', { label: 'render' }) },
      }, { hud: [['Unfilled variables', '0']], events: [pk('tr', 'values', { c: 'message' })] }),
      S('Cases with rules', 'CASES', 'Each case pairs an input with rules the output must meet. Rules check properties, not exact wording, because wording varies.', {
        ents: {
          t: null, r: null,
          c: tbl(0, 0, ['question', 'must include', 'must not include'], [['refund after 2 weeks?', '30 days', '-'], ['ship to Mars?', "I don't know", 'yes'], ['refund after 45 days?', '30 days', 'yes,']], { title: 'test cases' }),
        },
      }, { hud: [['Cases', '3']] }),
      S('Run against the model', 'RUN', 'The cases run against the model with this prompt version. The third answer agrees to a refund the policy does not allow, so it fails.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: 'case 1 PASS', c: 'g' }, { t: 'case 2 PASS', c: 'g' }, { t: 'case 3 FAIL: missing "30 days"', c: 'r' }], { title: 'results', maxW: 1 }),
        },
      }, { hud: [['Pass rate', '2 / 3']] }),
      S('Gate the change', 'GATE', 'The prompt change is merged only when every case passes. The failing case stays in the set forever, so the bug cannot quietly return.', {
        ents: {
          k: null,
          g: toks(0, 0, [{ t: 'edit prompt', c: 'b' }, { t: 'run cases', c: 'o' }, { t: 'all pass?', c: 'y' }, { t: 'merge', c: 'g' }], { title: 'workflow' }),
        },
      }, { hud: [['Rule', 'no merge on fail']] }),
    ],
    examples: [
      'A CI job that renders every prompt template and fails if a template variable is left unfilled.',
      'A 40-case YAML file of questions with must-include phrases, run before each prompt release.',
      'Keeping a case for every past user complaint so the same mistake is caught next time.',
    ],
    code: { lang: 'python', title: 'template checks and case assertions', src: `
# Prompt testing: check the prompt template itself, then run fixed cases against recorded outputs.
import re
TEMPLATE = ("You are a support assistant for {product}.\\n"
            "Answer only from the policy below. If the answer is not there, say \\"I don't know\\".\\n"
            "<policy>{policy}</policy>\\n<question>{question}</question>")

def render(**kw):
    return TEMPLATE.format(**kw)

def test_template():
    p = render(product="Acme", policy="Refunds within 30 days.", question="Can I get a refund?")
    assert not re.search(r"\\{\\w+\\}", p), "unfilled template variable"
    assert "<question>Can I get a refund?</question>" in p
    assert len(p.split()) < 200, "prompt over word budget"

# Outputs recorded from the model for this prompt version (saved so the test is repeatable).
CASES = [
    {"q": "Can I get a refund after 2 weeks?", "out": "Yes. Refunds are accepted within 30 days.", "must": ["30 days"], "must_not": []},
    {"q": "Do you ship to Mars?",             "out": "I don't know.",                            "must": ["I don't know"], "must_not": ["yes"]},
    {"q": "Refund after 45 days?",            "out": "Yes, we can refund that.",                 "must": ["30 days"], "must_not": ["yes,"]},
]

def check(case):
    out = case["out"].lower()
    missing = [m for m in case["must"] if m.lower() not in out]
    banned = [m for m in case["must_not"] if m.lower() in out]
    return not missing and not banned, missing + banned

test_template()
print("template checks: pass")
for c in CASES:
    ok, why = check(c)
    print(f"{'PASS' if ok else 'FAIL'}  {c['q']:<34} {'' if ok else why}")`, caption: 'Output: template checks pass, cases 1 and 2 PASS, case 3 FAIL with the missing and banned phrases listed. The outputs are recorded model replies, saved so the test is repeatable offline.' },
    details: [
      'Simple string rules catch many failures cheaply. Use an LLM judge only for properties that strings cannot check, such as tone.',
      'Model outputs vary between runs. Run important cases several times, or at low temperature, and track the pass rate.',
      'Store the prompt, the model id and the case results together so a result can always be traced to what produced it.',
    ],
    myths: [
      ['"If it worked when I tried it, the prompt is fine."', 'One manual try is a single sample. A fixed case set shows how the prompt behaves across inputs.'],
      ['"Prompt tests must match exact text."', 'Exact-match tests break on harmless rewording. Check required facts and banned claims instead.'],
    ],
    recap: ['Test the template, then the outputs.', 'Rules check properties, not exact wording.', 'Run the cases on every prompt change and keep failures as cases.'],
    quiz: [
      Q('Why check outputs with must-include rules instead of exact matches?', ['Exact matches are slower', 'Model wording varies between runs, so exact matches fail on correct answers', 'Rules need no test data', 'Exact matches cannot be automated'], 1, 'Correct answers can be phrased many ways; rules check the facts that matter.'),
      Q('A prompt edit fixes a new case but breaks an old one. What does a fixed case set give you?', ['Nothing, cases are only for new features', 'It catches the broken old case before release', 'It makes the model deterministic', 'It removes the need for review'], 1, 'Re-running every case on each change exposes regressions in behaviour that was working before.'),
    ],
    refs: ['claude-evals', 'claude-success-criteria', 'claude-prompt-best', 'pytest'],
  },
  {
    id: 'p9-5-model-output-testing', minutes: 9, level: 'Beginner',
    summary: 'Model output testing checks what the application receives from the model: it must parse, match a schema, and meet content rules such as length limits and no leaked personal data.',
    keywords: ['output validation', 'schema', 'pydantic', 'json parsing', 'content checks', 'pii'],
    goals: ['Validate model output against a schema', 'Add content checks beyond the schema', 'Decide what to do when validation fails', 'Test the validator itself with bad outputs'],
    what: 'Application code expects the model to return a certain **shape**, such as JSON with fixed fields. **Model output testing** parses each output, validates it against a **schema** (for example a Pydantic model with allowed values and ranges) and then runs **content checks** that a schema cannot express, such as "no email addresses in the summary". Tests should include deliberately broken outputs (extra prose, wrong category, missing fields) to prove the validator catches them.',
    why: 'Code downstream crashes or silently stores bad data when an output is malformed. Validation turns a vague model failure into a clear, testable error.',
    analogy: 'A factory inspection station. Every part is measured against the drawing before it goes on the truck, and bad parts are pulled aside.',
    steps: [
      S('Raw output arrives', 'RAW', 'The model returns text that should be JSON for a support ticket with a category, a priority from 1 to 3 and a short summary.', {
        ents: {
          m: bot(...xy(-260, 0), { label: 'model', color: 'purple' }),
          v: srv(...xy(40, 0), { label: 'validator', color: 'blue' }),
          a: db(...xy(320, 0), { label: 'tickets', color: 'store' }),
        },
        links: { mv: ln('m', 'v', { label: 'text' }), va: ln('v', 'a', { label: 'valid only' }) },
      }, { hud: [['Outputs', '4']], events: [pk('mv', 'JSON?', { c: 'message' })] }),
      S('Parse and check the schema', 'SCHEMA', 'Output 2 uses "payments", which is not an allowed category. Output 4 wraps the JSON in chat text, so it does not parse at all.', {
        ents: {
          m: null, v: null, a: null,
          t: tbl(0, 0, ['output', 'parse', 'schema'], [['1', 'ok', 'ok'], ['2', 'ok', 'bad category'], ['3', 'ok', 'ok'], ['4', 'fails', '-']], { title: 'structure checks', hl: { r: 1 } }),
        },
      }, { hud: [['Passing so far', '2']] }),
      S('Content rules', 'CONTENT', 'Output 3 matches the schema but its summary contains a customer email address. A regex rule catches the leak.', {
        ents: {
          t: null,
          c: card(0, 0, 'output 3 summary', ['Locked out; contact jo@example.com', 'rule: no email addresses -> FAIL'], { tone: 'red' }),
        },
      }, { hud: [['Leaks found', '1']] }),
      S('Handle failures', 'ACTION', 'Only output 1 is stored. The rest are retried with the error message, sent to a fallback, or logged for review.', {
        ents: {
          c: null,
          b: bars(0, 0, [{ l: 'pass', v: 1, vl: '1', c: 'g' }, { l: 'schema fail', v: 1, vl: '1', c: 'o' }, { l: 'content fail', v: 1, vl: '1', c: 'r' }, { l: 'parse fail', v: 1, vl: '1', c: 'p' }], { title: 'results', max: 2 }),
        },
      }, { hud: [['Stored', '1 of 4']] }),
    ],
    examples: [
      'Rejecting a classification whose label is not in the allowed list and retrying once with the error.',
      'Checking that generated SQL only uses SELECT before it reaches the database.',
      'Unit tests that feed known-bad outputs to the parser to confirm each one is rejected.',
    ],
    code: { lang: 'python', title: 'schema plus content checks', src: `
# Model output testing: validate structure with a schema, then check properties of the content.
import json, re
from pydantic import BaseModel, Field, ValidationError

class Ticket(BaseModel):
    category: str = Field(pattern="^(billing|bug|account|other)$")
    priority: int = Field(ge=1, le=3)
    summary: str = Field(max_length=120)

EMAIL = re.compile(r"[\\w.+-]+@[\\w-]+\\.[\\w.]+")
outputs = [  # raw strings as returned by the model
    '{"category": "billing", "priority": 2, "summary": "Customer charged twice in May."}',
    '{"category": "payments", "priority": 2, "summary": "Double charge."}',
    '{"category": "account", "priority": 1, "summary": "Locked out; contact jo@example.com"}',
    'Sure! Here is the JSON: {"category": "bug"}',
]

for i, raw in enumerate(outputs, 1):
    try:
        t = Ticket.model_validate(json.loads(raw))
    except json.JSONDecodeError:
        print(f"output {i}: FAIL not valid JSON"); continue
    except ValidationError as e:
        print(f"output {i}: FAIL schema: {e.errors()[0]['loc'][0]}"); continue
    if EMAIL.search(t.summary):
        print(f"output {i}: FAIL summary leaks an email address"); continue
    print(f"output {i}: PASS {t.category}/{t.priority}")`, caption: 'Output: output 1 PASS, output 2 fails the category pattern, output 3 fails the email rule, output 4 is not valid JSON. The four strings stand in for real model replies.' },
    details: [
      'Structured output features, where the API constrains the reply to a JSON schema, reduce parse failures but do not replace content checks.',
      'Log every validation failure with the prompt version. A sudden rise usually means a prompt or model change.',
      'When retrying, include the validation error in the follow-up message so the model can correct the specific problem.',
    ],
    myths: [
      ['"If the JSON parses, the output is fine."', 'Parsed JSON can still have wrong values, missing fields or leaked data.'],
      ['"Validation is only needed for weak models."', 'Any model can produce an unexpected output sometimes. Validation is cheap insurance.'],
    ],
    recap: ['Parse, then validate the schema, then check content.', 'Test the validator with deliberately bad outputs.', 'Retry, fall back or log, but never store invalid output.'],
    quiz: [
      Q('An output parses and matches the schema but includes a phone number in a field that must not. Which check catches it?', ['The JSON parser', 'A content rule such as a regex for personal data', 'The HTTP status code', 'Token counting'], 1, 'Schemas check shape and allowed values; a content rule checks for things like leaked personal data.'),
      Q('Why include known-bad outputs in tests?', ['To slow the tests down', 'To prove the validator actually rejects them', 'To train the model', 'To raise the pass rate'], 1, 'A validator that never sees bad input might accept everything; negative tests prove it works.'),
    ],
    refs: ['pydantic-models', 'claude-structured-outputs', 'py-json', 'owasp-api-top10'],
  },
  {
    id: 'p9-5-api-integration-testing', minutes: 9, level: 'Intermediate',
    summary: 'API integration tests check how your code talks to the model API: retries on rate limits, timeouts, errors that must not be retried, and the exact request it sends. A fake client makes these tests fast and repeatable.',
    keywords: ['integration testing', 'mock', 'retry', 'rate limit', 'timeout', 'contract test'],
    goals: ['Replace the network client with a fake in tests', 'Test retry and back-off on rate limits', 'Check that client errors are not retried', 'Run a small live smoke test separately'],
    what: 'Code that calls a model API must cope with **rate limits** (HTTP 429), **overload** errors, **timeouts** and **bad requests** (HTTP 400). **Integration tests** check this behaviour with a **fake client** (a mock) that returns scripted responses: two 429s then success, endless 429s, or a 400. The tests assert how many calls were made, how long the code waited, and what error reached the caller. A separate, small **live smoke test** calls the real API to confirm the contract (model id, request shape) still works.',
    why: 'Error paths are where production incidents happen, and they are hard to trigger on demand against a real API. Mocks make each path easy to reproduce.',
    analogy: 'A fire drill. You do not wait for a real fire to check that people know the exits; you simulate it on purpose.',
    steps: [
      S('Fake client in the test', 'MOCK', 'The test swaps the real API client for a mock that returns scripted results, so no network call is made.', {
        ents: {
          c: srv(...xy(-260, 0), { label: 'your code', color: 'blue' }),
          f: blk(...xy(60, 0), { label: 'mock client', color: 'yellow' }),
          r: cld(...xy(320, -40), { label: 'real API (not called)', color: 'slab' }),
        },
        links: { cf: ln('c', 'f', { label: 'create()' }) },
      }, { hud: [['Network', 'none']], events: [pk('cf', 'request', { c: 'request' })] }),
      S('429, 429, then success', 'RETRY', 'The mock fails twice with a rate-limit error, then answers. The code must retry with growing waits of 1 then 2 seconds and return the answer.', {
        ents: {
          r: null,
          k: toks(0, 120, [{ t: 'call 1: 429', c: 'r' }, { t: 'wait 1s', c: 'y' }, { t: 'call 2: 429', c: 'r' }, { t: 'wait 2s', c: 'y' }, { t: 'call 3: ok', c: 'g' }], { title: 'scripted sequence' }),
        },
      }, { hud: [['Calls', '3']] }),
      S('Give up, and do not retry 400s', 'LIMITS', 'Endless 429s stop after the retry budget with a clear error. A 400 bad request is a bug in the request, so it fails on the first call.', {
        ents: {
          c: null, f: null, k: null,
          t: tbl(0, 0, ['scenario', 'calls', 'result'], [['429 then ok', '3', 'answer returned'], ['always 429', '3', 'RuntimeError'], ['400 bad request', '1', 'BadRequest raised']], { title: 'test results' }),
        },
      }, { hud: [['All', 'pass']] }),
      S('Live smoke test', 'LIVE', 'A few real calls run on a schedule, not on every commit, to confirm the model id and request format still work.', {
        ents: {
          t: null,
          s: card(0, 0, 'smoke test', ['1 real request, tiny max_tokens', 'assert status 200 and non-empty text', 'runs nightly with a test API key'], { tone: 'blue' }),
        },
      }, { hud: [['Cost', 'very small']] }),
    ],
    examples: [
      'Using unittest.mock to make the client raise a timeout and checking the user gets a friendly message.',
      'Asserting the request body includes the expected model id and max_tokens.',
      'A nightly smoke test that alerts when a model id is retired.',
    ],
    code: { lang: 'python', title: 'retry logic tested with a mock client', src: `
# API integration testing: replace the network client with a fake and test retries and error handling.
from unittest.mock import Mock

class RateLimited(Exception): pass
class BadRequest(Exception): pass

def ask(client, prompt, retries=3, sleep=lambda s: None):
    for attempt in range(retries):
        try:
            return client.create(prompt=prompt)["text"]
        except RateLimited:
            sleep(2 ** attempt)          # back off, then try again
    raise RuntimeError("gave up after retries")

# 1. Retries after a 429 and then succeeds.
c = Mock(); c.create.side_effect = [RateLimited(), RateLimited(), {"text": "hello"}]
waits = []
assert ask(c, "hi", sleep=waits.append) == "hello"
print("retry then success: pass, calls =", c.create.call_count, "waits =", waits)

# 2. Gives up after the retry budget.
c = Mock(); c.create.side_effect = RateLimited()
try:
    ask(c, "hi"); print("give up: FAIL")
except RuntimeError:
    print("give up after budget: pass, calls =", c.create.call_count)

# 3. A 400 error is not retried; it surfaces immediately.
c = Mock(); c.create.side_effect = BadRequest("max_tokens too large")
try:
    ask(c, "hi")
except BadRequest:
    print("bad request not retried: pass, calls =", c.create.call_count)`, caption: 'Output: retry then success with 3 calls and waits [1, 2]; give up after 3 calls; bad request raised after 1 call. The sleep function is injected so the test runs instantly.' },
    details: [
      'Inject time-related functions such as sleep, so tests do not actually wait.',
      'Official SDKs often retry some errors themselves. Read their docs so you do not double up retries.',
      'Use the error types and status codes listed in the provider\'s error documentation to decide what to retry.',
    ],
    myths: [
      ['"Mocks make tests meaningless."', 'Mocks test your logic under specific conditions; a small live test covers the real contract.'],
      ['"Retry every error."', 'Retrying a bad request just repeats the same failure and wastes quota.'],
    ],
    recap: ['Mock the client to reproduce error paths.', 'Test retries, limits and non-retryable errors.', 'Keep a small live smoke test for the real contract.'],
    quiz: [
      Q('Which error should usually not be retried?', ['429 rate limit', '529 overloaded', '400 bad request', 'A network timeout'], 2, 'A 400 means the request itself is wrong; sending it again gives the same result.'),
      Q('Why inject the sleep function in retry tests?', ['To make retries random', 'So tests run instantly and can record the waits', 'Because sleep is deprecated', 'To call the real API'], 1, 'An injected sleep lets the test check the back-off schedule without waiting for real seconds.'),
    ],
    refs: ['py-unittest-mock', 'claude-errors', 'claude-rate-limits', 'aws-backoff'],
  },
  {
    id: 'p9-5-rag-pipeline-testing', minutes: 10, level: 'Intermediate',
    summary: 'RAG pipeline testing checks each stage on its own: chunking keeps all text, retrieval finds the right documents for a gold question set, and answers only cite documents that were actually retrieved.',
    keywords: ['rag testing', 'chunking tests', 'retrieval recall', 'gold set', 'citation check', 'component testing'],
    goals: ['Unit test the chunker', 'Measure retrieval recall on a gold set', 'Check that citations point at retrieved documents', 'Locate which stage caused a bad answer'],
    what: 'A RAG system has several stages, and a bad answer can come from any of them. **Pipeline testing** tests each stage separately. **Chunking** tests check that no text is lost or emptied. **Retrieval** tests use a small **gold set** of questions with known correct documents and measure **recall@k** (how often the right document is in the top k). **Generation** tests check that every **citation** in an answer refers to a document that was actually retrieved, and that the answer is supported by it.',
    why: 'Testing only end-to-end answers tells you something is wrong but not where. Stage tests point straight at the broken part.',
    analogy: 'Checking a car by testing the battery, the fuel pump and the spark plugs separately, instead of only noting that it will not start.',
    steps: [
      S('The stages', 'PIPELINE', 'Documents are chunked and indexed, the retriever picks the top chunks, and the model writes an answer with citations.', {
        ents: {
          d: doc(...xy(-320, 0), { label: 'docs', color: 'slab' }),
          i: db(...xy(-100, 0), { label: 'index', color: 'store' }),
          r: srv(...xy(120, 0), { label: 'retriever', color: 'blue' }),
          m: bot(...xy(340, 0), { label: 'model', color: 'purple' }),
        },
        links: { di: ln('d', 'i', { label: 'chunk' }), ir: ln('i', 'r'), rm: ln('r', 'm', { label: 'top k' }) },
      }, { hud: [['Stages', '3 tested']], events: [pk('di', 'chunks', { c: 'message' }), pk('rm', 'context', { c: 'message' })] }),
      S('Chunker test', 'CHUNK', 'Joining the chunks back together must give the original text, and no chunk may be empty.', {
        ents: {
          d: null, i: null, r: null, m: null,
          c: card(0, 0, 'chunker test', ['assert all(parts)', 'assert " ".join(parts) == text', 'result: pass for 4 documents'], { tone: 'green' }),
        },
      }, { hud: [['Chunker', 'pass']] }),
      S('Retrieval on a gold set', 'RETRIEVE', 'Four questions each have one correct document. All four appear in the top 2 results, so recall@2 is 4 out of 4.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['question', 'gold doc', 'in top 2'], [['days for refunds', 'refund', 'yes'], ['shipping time', 'shipping', 'yes'], ['broken item warranty', 'warranty', 'yes'], ['returned items unused', 'returns', 'yes']], { title: 'recall@2 = 1.00' }),
        },
      }, { hud: [['Threshold', '0.75']] }),
      S('Citation check', 'CITE', 'The answer cites "refund" and "faq", but no "faq" document was retrieved. The test fails and flags an invented citation.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'refund: retrieved', c: 'g' }, { t: 'faq: not retrieved', c: 'r' }], { title: 'answer citations' }),
        },
      }, { hud: [['Citations', 'FAIL']] }),
    ],
    examples: [
      'A gold set of 50 questions with known source pages, run whenever the embedding model changes.',
      'A test that fails if any chunk is longer than the embedding model\'s input limit.',
      'Rejecting answers whose citation ids are not in the retrieved set.',
    ],
    code: { lang: 'python', title: 'testing chunking, retrieval and citations', src: `
# RAG pipeline testing: test each stage (chunking, retrieval, citations) with small fixed data.
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

DOCS = {"refund": "Refunds are accepted within 30 days of purchase with a receipt.",
        "shipping": "Standard shipping takes 3 to 5 business days.",
        "warranty": "The warranty covers manufacturing defects for one year.",
        "returns": "Returned items must be unused and in original packaging."}

def chunk(text, size=6):
    w = text.split()
    return [" ".join(w[i:i + size]) for i in range(0, len(w), size)]

ids = list(DOCS); vec = TfidfVectorizer().fit(DOCS.values()); M = vec.transform(DOCS.values())
def retrieve(q, k=2):
    s = cosine_similarity(vec.transform([q]), M)[0]
    return [ids[i] for i in s.argsort()[::-1][:k]]

# Stage 1: chunker never drops or empties text.
for t in DOCS.values():
    parts = chunk(t)
    assert all(parts) and " ".join(parts) == t
print("chunker: pass")

# Stage 2: retrieval recall@2 on a small gold set.
gold = [("how many days for refunds", "refund"), ("how long does shipping take", "shipping"),
        ("is a broken item covered by warranty", "warranty"), ("are returned items accepted if unused", "returns")]
hits = [g in retrieve(q) for q, g in gold]
print(f"retrieval recall@2: {sum(hits)}/{len(gold)}", "pass" if sum(hits) / len(gold) >= 0.75 else "FAIL")

# Stage 3: every citation in the answer points at a retrieved document.
answer_citations = ["refund", "faq"]          # recorded model answer cited these ids
bad = [c for c in answer_citations if c not in retrieve("how many days for refunds")]
print("citations:", "pass" if not bad else f"FAIL unknown ids {bad}")`, caption: 'Output: chunker pass, retrieval recall@2 4/4 pass, citations FAIL with unknown id faq. TF-IDF stands in for an embedding retriever so the test runs offline; the cited ids are a recorded answer.' },
    details: [
      'Keep the gold set small at first (20 to 50 questions) and grow it from real user questions.',
      'Retrieval can look fine while generation ignores the context. Test faithfulness separately, for example with an LLM judge.',
      'Watch the tokenizer: a TF-IDF retriever treats "refund" and "refunds" as different words unless you stem or use embeddings.',
    ],
    myths: [
      ['"If the final answer looks right, the pipeline is fine."', 'The model may have answered from its own knowledge while retrieval failed. Test retrieval directly.'],
      ['"Citations prove the answer is grounded."', 'A citation can point to a document that was never retrieved or does not support the claim.'],
    ],
    recap: ['Test chunking, retrieval and generation separately.', 'Use a gold set and recall@k for retrieval.', 'Check that citations match retrieved documents.'],
    quiz: [
      Q('Answers got worse after an embedding model change. Which test isolates the cause fastest?', ['Re-reading the prompt', 'Retrieval recall on the gold set before and after the change', 'Counting tokens', 'Checking the API key'], 1, 'The embedding model affects retrieval, so measuring recall on the gold set shows whether retrieval dropped.'),
      Q('An answer cites a document id that was not retrieved. What does that suggest?', ['The citation was invented', 'The retriever is perfect', 'The chunker lost text', 'Nothing, this is normal'], 0, 'If the id was not in the context, the model could not have read it, so the citation is unsupported.'),
    ],
    refs: ['ragas-paper', 'claude-citations', 'sklearn-tfidf', 'anthropic-contextual-retrieval'],
  },
  {
    id: 'p9-5-tool-calling-testing', minutes: 10, level: 'Intermediate',
    summary: 'Tool-calling tests check three things: the model picks the right tool (or none), its arguments match the tool\'s schema, and the tool code itself handles bad and missing inputs safely.',
    keywords: ['tool use', 'function calling', 'tool selection', 'argument validation', 'json schema', 'tool tests'],
    goals: ['Test tool selection with labelled cases', 'Validate arguments against the input schema', 'Unit test the tool implementation', 'Include cases where no tool should be called'],
    what: 'With **tool calling**, the model returns a request to run a tool with arguments, and your code executes it. Tests cover three layers. **Selection**: for each test message, which tool should be called, or should none be called? **Arguments**: validate the arguments against the tool\'s **JSON Schema** before running anything. **Implementation**: unit test the tool function itself with normal, edge and invalid inputs, such as an id that does not exist.',
    why: 'A wrong tool or bad argument can trigger a real action, such as a refund or an email. Tests stop these before they reach real systems.',
    analogy: 'A switchboard operator. You test that they connect callers to the right department, write the account number correctly, and that each department copes when the account does not exist.',
    steps: [
      S('Message to tool call', 'CALL', 'The model reads the message and returns a tool name with arguments. Your code checks it before running anything.', {
        ents: {
          u: usr(...xy(-300, 0), { label: 'user' }),
          m: bot(...xy(-60, 0), { label: 'model', color: 'purple' }),
          v: shield(...xy(160, 0), { label: 'checks', color: 'green' }),
          t: srv(...xy(360, 0), { label: 'get_order', color: 'blue' }),
        },
        links: { um: ln('u', 'm'), mv: ln('m', 'v', { label: 'tool call' }), vt: ln('v', 't', { label: 'if valid' }) },
      }, { hud: [['Layers', '3']], events: [pk('mv', 'get_order', { c: 'request' })] }),
      S('Selection and arguments', 'CHECK', 'Case 2 picks the right tool but sends a number instead of an id string. Case 3 should not call any tool at all.', {
        ents: {
          u: null, m: null, v: null, t: null,
          r: tbl(0, 0, ['message', 'tool', 'args', 'result'], [['order A1001?', 'get_order', '"A1001"', 'PASS'], ['my order 1001?', 'get_order', '1001', 'FAIL type'], ['opening hours?', 'get_order', '"A0000"', 'FAIL choice']], { title: 'recorded calls', hl: { r: 2 } }),
        },
      }, { hud: [['Pass', '1 / 3']] }),
      S('Schema catches bad input', 'SCHEMA', 'The schema requires a string like A followed by four digits and allows no extra fields. Invalid arguments never reach the tool.', {
        ents: {
          r: null,
          s: card(0, 0, 'get_order input schema', ['order_id: string, pattern ^A[0-9]{4}$', 'required: order_id', 'additionalProperties: false'], { tone: 'blue' }),
        },
      }, { hud: [['Checked', 'before run']] }),
      S('Test the tool itself', 'TOOL', 'An unknown order id returns a clear error object the model can read, instead of crashing.', {
        ents: {
          s: null,
          k: toks(0, 0, [{ t: 'A1001 -> shipped', c: 'g' }, { t: 'A9999 -> order not found', c: 'o' }], { title: 'unit tests', maxW: 1 }),
        },
      }, { hud: [['Tool tests', 'pass']] }),
    ],
    examples: [
      'A labelled set of 30 messages with the expected tool, including 10 that need no tool.',
      'Rejecting a refund call whose amount is larger than the order total.',
      'Returning a short error message from a tool so the model can ask the user for a correct id.',
    ],
    code: { lang: 'python', title: 'selection, argument and tool tests', src: `
# Tool-calling testing: check the model picked the right tool with valid arguments, and test the tool itself.
from jsonschema import validate, ValidationError

TOOLS = {"get_order": {"type": "object", "properties": {"order_id": {"type": "string", "pattern": "^A[0-9]{4}$"}},
                       "required": ["order_id"], "additionalProperties": False}}

def get_order(order_id):
    db = {"A1001": "shipped"}
    return {"status": db[order_id]} if order_id in db else {"error": "order not found"}

# Recorded tool calls from the model, with the tool we expected for each user message.
cases = [
    ("Where is order A1001?",       {"name": "get_order", "input": {"order_id": "A1001"}}, "get_order"),
    ("Where is my order 1001?",     {"name": "get_order", "input": {"order_id": 1001}},    "get_order"),
    ("What are your opening hours?", {"name": "get_order", "input": {"order_id": "A0000"}}, None),
]
for msg, call, expected in cases:
    if call["name"] != expected:
        print(f"FAIL wrong tool choice      {msg}"); continue
    try:
        validate(call["input"], TOOLS[call["name"]])
        print(f"PASS                        {msg}")
    except ValidationError as e:
        print(f"FAIL bad arguments ({e.validator})  {msg}")

# The tool must handle a missing record without crashing.
assert get_order("A9999") == {"error": "order not found"}
print("tool handles unknown id: pass")`, caption: 'Output: case 1 PASS, case 2 FAIL bad arguments (type), case 3 FAIL wrong tool choice, and the tool handles an unknown id. The tool calls are recorded model outputs; validation uses the jsonschema library.' },
    details: [
      'Clear tool names, descriptions and input schemas improve selection. Test again after editing any of them.',
      'For tools with side effects, run tests against a sandbox or a fake backend, never production.',
      'Track how often the model calls a tool when it should not. Over-calling wastes money and can confuse users.',
    ],
    myths: [
      ['"The model only calls tools when needed."', 'Models can call tools unnecessarily. Include no-tool cases in the test set.'],
      ['"The API validates tool arguments for me."', 'Your code should still validate arguments before running a tool with side effects.'],
    ],
    recap: ['Test tool choice, including no-tool cases.', 'Validate arguments with the JSON Schema before running.', 'Unit test tools with bad and missing inputs.'],
    quiz: [
      Q('A user asks about opening hours and the model calls get_order. Which layer failed?', ['Argument validation', 'Tool selection', 'The tool implementation', 'The network'], 1, 'No tool was needed, so choosing get_order is a selection error.'),
      Q('Where should argument validation run?', ['After the tool has executed', 'Before the tool executes', 'Only in production', 'Only for read-only tools'], 1, 'Validating first stops invalid input from ever reaching the tool or its backend.'),
    ],
    refs: ['claude-tool-use', 'claude-define-tools', 'anthropic-writing-tools', 'python-jsonschema'],
  },
  {
    id: 'p9-5-agent-workflow-testing', minutes: 11, level: 'Advanced', status: 'evolving',
    summary: 'Agent workflow testing runs the agent loop with a scripted fake model and checks the trajectory: which tools were called and in what order, that forbidden tools are blocked, and that the loop stops at a step limit.',
    keywords: ['agent testing', 'trajectory', 'scripted model', 'step limit', 'guardrails', 'end-to-end'],
    goals: ['Test the agent loop with a scripted model', 'Assert on the trajectory, not only the final answer', 'Test guardrails such as tool allow-lists and step limits', 'Add a few end-to-end runs with the real model'],
    what: 'An agent runs a loop: the model chooses an action, the code runs it, and the result goes back to the model. **Agent workflow tests** replace the model with a **scripted fake** that replays a fixed plan, so the loop code can be tested deterministically. Tests assert on the **trajectory** (the sequence of tool calls), on **guardrails** (a tool that is not allowed is blocked, the loop stops at **max steps**) and on the final result. A smaller set of **end-to-end** runs with the real model, graded by rules or a judge, checks the whole system.',
    why: 'Agents take many steps and act on real systems. A loop that never stops, or a tool call in the wrong order, can be costly and hard to undo.',
    analogy: 'A flight simulator with a scripted scenario. The pilot\'s procedure, warnings and limits are tested before real passengers board.',
    steps: [
      S('The loop under test', 'LOOP', 'The agent asks the model for an action, runs the tool, records it in a trace, and repeats until "finish" or a limit.', {
        ents: {
          a: srv(...xy(-200, 0), { label: 'agent loop', color: 'blue' }),
          m: bot(...xy(120, -100), { label: 'scripted model', color: 'yellow' }),
          t: blk(...xy(120, 100), { label: 'tools', color: 'green' }),
        },
        links: { am: ln('a', 'm', { label: 'next action?' }), at: ln('a', 't', { label: 'run' }) },
      }, { hud: [['Model', 'fake, scripted']], events: [pk('am', 'trace', { c: 'request' }), pk('at', 'search_orders', { c: 'message' })] }),
      S('Happy path trajectory', 'TRACE', 'The trace is search, then email, then finish. The test asserts the lookup happens before the email is sent.', {
        ents: {
          a: null, m: null, t: null,
          k: toks(0, 0, [{ t: 'search_orders', c: 'b' }, { t: 'send_email', c: 'o' }, { t: 'finish', c: 'g' }], { title: 'trace' }),
        },
      }, { hud: [['Order check', 'pass']] }),
      S('Guardrail tests', 'GUARDS', 'A plan that calls delete_account is blocked because it is not on the allow-list. A plan that searches forever stops at 5 steps.', {
        ents: {
          k: null,
          r: tbl(0, 0, ['scripted plan', 'result', 'steps'], [['happy path', 'done', '3'], ['forbidden tool', 'blocked', '1'], ['loops forever', 'step limit', '5']], { title: 'agent tests', hl: { r: 1 } }),
        },
      }, { hud: [['Guards', 'hold']] }),
      S('A few real runs', 'E2E', 'A small set of tasks also runs with the real model in a sandbox. Each run is graded on the outcome and the steps taken.', {
        ents: {
          r: null,
          b: bars(0, 0, [{ l: 'task success', v: 0.8, vl: '8 / 10', c: 'g' }, { l: 'within step budget', v: 0.9, vl: '9 / 10', c: 'b' }], { title: 'example end-to-end grades', max: 1 }),
        },
      }, { hud: [['Runs', 'sandbox only']] }),
    ],
    examples: [
      'Asserting that a booking agent checks availability before it reserves anything.',
      'A test that the agent asks for confirmation before any payment tool call.',
      'Recording real agent traces and replaying the model replies to reproduce a bug.',
    ],
    code: { lang: 'python', title: 'testing the loop with a scripted model', src: `
# Agent workflow testing: run the agent loop with a scripted fake model and assert on the trajectory.
def agent(model, tools, task, max_steps=5):
    trace = []
    for _ in range(max_steps):
        action = model(task, trace)
        trace.append(action["tool"])
        if action["tool"] == "finish":
            return action["arg"], trace
        if action["tool"] not in tools:
            return "blocked: tool not allowed", trace
        tools[action["tool"]](action["arg"])
    return "stopped: step limit", trace

def scripted(actions):                 # fake model that replays a fixed plan
    it = iter(actions)
    return lambda task, trace: next(it)

tools = {"search_orders": lambda a: "A1001 shipped", "send_email": lambda a: "sent"}
runs = {
    "happy path": [{"tool": "search_orders", "arg": "A1001"}, {"tool": "send_email", "arg": "update"},
                   {"tool": "finish", "arg": "done"}],
    "forbidden tool": [{"tool": "delete_account", "arg": "u7"}],
    "loops forever": [{"tool": "search_orders", "arg": "x"}] * 10,
}
for name, plan in runs.items():
    result, trace = agent(scripted(plan), tools, "update customer")
    print(f"{name:<15} -> {result:<28} trace={trace}")

result, trace = agent(scripted(runs["happy path"]), tools, "t")
assert trace.index("search_orders") < trace.index("send_email"), "must look up before emailing"
print("order check: pass")`, caption: 'Output: the happy path finishes, the forbidden tool is blocked, the endless plan stops at the 5-step limit, and the order check passes. The scripted model replaces a real one so every run is identical.' },
    details: [
      'Agent behaviour with real models varies run to run. Run end-to-end tasks several times and report a success rate, not a single result.',
      'Grade the trajectory too: an agent that reaches the right answer with 30 unnecessary steps is still a problem.',
      'Testing practice for agents is changing quickly; check current provider guidance when you build an agent test suite.',
    ],
    myths: [
      ['"Only the final answer matters."', 'Harmful or wasteful steps along the way matter even if the answer is right.'],
      ['"Agents cannot be tested because they are random."', 'The loop and guardrails can be tested deterministically with a scripted model; only the model part varies.'],
    ],
    recap: ['Script the model to test the loop deterministically.', 'Assert on the trajectory and guardrails.', 'Add a few graded end-to-end runs in a sandbox.'],
    quiz: [
      Q('Why use a scripted fake model when testing the agent loop?', ['It is smarter than the real model', 'It makes the loop\'s behaviour repeatable so code bugs are easy to catch', 'It removes the need for tools', 'It is required by the API'], 1, 'With a fixed plan, the same inputs give the same trace, so failures point at the loop code.'),
      Q('A plan keeps calling the same tool. What should the test confirm?', ['The agent eventually crashes', 'The loop stops at the step limit with a clear status', 'The tool returns faster', 'The model changes its mind'], 1, 'A step limit is a guardrail; the test checks it stops the loop cleanly.'),
    ],
    refs: ['anthropic-building-agents', 'claude-tool-use', 'claude-evals', 'pytest'],
  },
  {
    id: 'p9-5-continuous-evaluation', minutes: 9, level: 'Intermediate',
    summary: 'Continuous evaluation runs the eval set on every change and on a schedule, grades a sample of live traffic, and alerts when quality drops below the baseline by more than a set tolerance.',
    keywords: ['continuous evaluation', 'ci', 'baseline', 'tolerance', 'production sampling', 'quality monitoring'],
    goals: ['Run evals automatically on changes and on a schedule', 'Compare scores to a baseline with a tolerance', 'Sample live traffic for grading', 'Turn production failures into new test cases'],
    what: '**Continuous evaluation** makes evaluation a routine, not a one-off. The **offline** eval set runs in CI on every prompt, model or code change, and on a **schedule** to catch changes you did not make (for example provider updates or data changes). Scores are compared to a **baseline** with a **tolerance**; a drop beyond it blocks the release or raises an **alert**. **Online**, a small random sample of live traffic is graded with automated checks, and failures found there are added to the offline set.',
    why: 'Quality can change without any code change: new kinds of user questions, updated documents, or a new model version. Only regular measurement notices.',
    analogy: 'A smoke detector that checks the air all day, instead of someone sniffing for smoke once when the house was built.',
    steps: [
      S('Evals on every change', 'CI', 'A prompt or model change triggers the eval set in CI. The release only goes ahead if the pass rate stays near the baseline.', {
        ents: {
          g: srv(...xy(-260, 0), { label: 'change', color: 'blue' }),
          e: blk(...xy(20, 0), { label: 'eval set', color: 'yellow' }),
          d: cld(...xy(300, 0), { label: 'release', color: 'green' }),
        },
        links: { ge: ln('g', 'e', { label: 'run' }), ed: ln('e', 'd', { label: 'if >= 0.83' }) },
      }, { hud: [['Baseline', '0.86'], ['Tolerance', '0.03']], events: [pk('ge', 'new prompt', { c: 'request' })] }),
      S('Nightly trend', 'TREND', 'Nightly runs show the pass rate falling. Thursday and Friday drop below 0.83, so an alert fires even though no one changed the prompt.', {
        ents: {
          g: null, e: null, d: null,
          p: plot(0, 0, { w: 420, h: 220, xr: [0, 4], yr: [0.75, 0.9], title: 'nightly pass rate', xl: 'Mon to Fri', items: [curve([[0, 0.87], [1, 0.86], [2, 0.85], [3, 0.81], [4, 0.8]], { c: 'b' }), pts([[3, 0.81], [4, 0.8]], { c: 'r', r: 5 }), hl(0.83), label([2.2, 0.835], 'alert line 0.83', { c: 'r' })] }),
        },
      }, { hud: [['Alerts', 'Thu, Fri']] }),
      S('Sample live traffic', 'ONLINE', 'Two percent of 40,000 daily requests, 800 in all, are graded by automated checks such as format, refusals and groundedness.', {
        ents: {
          p: null,
          b: bars(0, 0, [{ l: 'daily requests', v: 40000, vl: '40,000', c: 's' }, { l: 'graded sample', v: 800, vl: '800', c: 'o' }], { title: 'online grading', max: 40000 }),
        },
      }, { hud: [['Sample rate', '2%']] }),
      S('Close the loop', 'LOOP', 'Failures from production are reviewed, labelled and added to the offline eval set, so the next change is tested against them.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'live failure', c: 'r' }, { t: 'human review', c: 'o' }, { t: 'new eval case', c: 'b' }, { t: 'CI gate', c: 'g' }], { title: 'feedback loop' }),
        },
      }, { hud: [['Eval set', 'grows']] }),
    ],
    examples: [
      'A CI step that fails the build when the eval pass rate drops more than 3 points.',
      'A nightly job that re-runs evals against the pinned model to catch upstream changes.',
      'A dashboard of daily graded-sample scores broken down by question category.',
    ],
    code: { lang: 'python', title: 'baseline check and traffic sampling', src: `
# Continuous evaluation: score each new version (and a sample of live traffic) and alert on drops.
import numpy as np
baseline = 0.86            # pass rate of the version in production on the fixed eval set
tolerance = 0.03           # allowed drop before blocking or alerting
nightly = {"Mon": 0.87, "Tue": 0.86, "Wed": 0.85, "Thu": 0.81, "Fri": 0.80}

for day, score in nightly.items():
    status = "ALERT" if score < baseline - tolerance else "ok"
    print(f"{day}: eval pass rate {score:.2f}  {status}")

# Live traffic: grade a random 2% sample each day with automated checks.
rng = np.random.default_rng(7)
daily_requests = 40_000
sample = rng.choice(daily_requests, size=int(daily_requests * 0.02), replace=False)
print("live requests sampled for grading:", len(sample))`, caption: 'Output: Monday to Wednesday ok, Thursday 0.81 and Friday 0.80 ALERT, and 800 live requests sampled. The nightly scores are example numbers to show the logic.' },
    details: [
      'Small eval sets give noisy scores. Choose the tolerance with the set size in mind, or use confidence intervals.',
      'Pin model versions in production so a score change can be traced to a known cause.',
      'Check privacy rules before storing or reviewing live user conversations.',
    ],
    myths: [
      ['"We evaluated before launch, so we are done."', 'Inputs, documents and models change after launch; quality must be measured continuously.'],
      ['"Any drop in score is a real regression."', 'Small sets fluctuate. A tolerance or a statistical test separates noise from real drops.'],
    ],
    recap: ['Run evals on every change and on a schedule.', 'Compare to a baseline with a tolerance and alert on drops.', 'Grade live samples and feed failures back into the eval set.'],
    quiz: [
      Q('Scores dropped overnight with no code change. What could explain it?', ['Nothing, scores never change on their own', 'Changes in data, user questions, or an upstream model', 'The CI server is too fast', 'The tolerance is too large'], 1, 'Data, traffic and model versions can change outside your code, which is why scheduled runs matter.'),
      Q('What is the point of adding production failures to the offline eval set?', ['To raise the pass rate', 'So future changes are tested against real failures', 'To delete them from logs', 'To reduce the set size'], 1, 'Each real failure becomes a permanent check that the next change must pass.'),
    ],
    refs: ['claude-evals', 'anthropic-eval-stats', 'claude-models', 'claude-success-criteria'],
  },
];
