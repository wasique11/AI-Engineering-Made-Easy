// Phase 9, section 1: Evaluation Fundamentals
import { Q, S, bars, card, db, doc, ln, pk, srv, toks, tbl, plot, xy, pts, label, curve, vl, usr, bot, note, pulse } from '../../engine/kit.js';

export default [
  {
    id: 'p9-1-what-are-ai-evaluations-evals', minutes: 9, level: 'Beginner',
    summary: 'An eval is a repeatable test for an AI system: a set of inputs, a way to judge each output, and a score you track over time. Evals replace "it seemed fine when I tried it" with evidence.',
    keywords: ['evals', 'evaluation', 'test cases', 'grader', 'pass rate', 'regression'],
    goals: ['Define an eval and its parts', 'Run a tiny eval end to end', 'Explain why evals matter for non-deterministic systems', 'Know when to run them'],
    what: 'An **eval** (evaluation) has three parts: a **dataset** of inputs (with expected outputs or criteria), the **system under test** (a prompt, model, RAG pipeline or agent), and **graders** that judge each output as pass or fail or give a score. Running the eval yields a **metric**, such as pass rate, that you record for each version of the system. Graders can be **code** (exact match, regex, JSON checks), **models** (an LLM judging against a rubric) or **humans**. Because LLM outputs vary and small prompt changes have wide effects, evals are how teams know whether a change helped.',
    why: 'Manual spot checks miss regressions and cannot compare versions fairly. Evals make quality measurable, so you can ship changes with confidence and catch breakage early.',
    analogy: 'A driving test with a fixed route and a checklist: every candidate drives the same route and is scored the same way, so results are comparable.',
    steps: [
      S('Cases in', 'DATASET', 'Six support tickets, each labelled with the category a correct router should choose.', {
        ents: {
          t: tbl(0, 0, ['input', 'expected'], [['I was charged twice this month', 'billing'], ['Cannot login after the update', 'account'], ['The app shows error 500 on save', 'bug'], ['I forgot my password', 'account'], ['Sign-in link never arrives', 'account']], { title: 'eval cases (excerpt)' }),
        },
      }, { hud: [['Cases', '6']] }),
      S('Run the system', 'RUN', 'Each input goes through the system under test and the output is recorded.', {
        ents: {
          t: null,
          d: db(...xy(-280, 0), { label: 'eval cases', color: 'store' }),
          s: srv(...xy(0, 0), { label: 'ticket router', color: 'purple' }),
          g: srv(...xy(260, 0), { label: 'grader', color: 'green' }),
        },
        links: { ds: ln('d', 's', { label: 'input' }), sg: ln('s', 'g', { label: 'output' }) },
      }, { hud: [['Grader', 'exact match']], events: [pk('ds', 'case 6', { c: 'request' }), pk('sg', '"other"', { c: 'message' }), note('g', 'expected account')] }),
      S('Score', 'SCORE', 'Five of six pass. The failure, "Sign-in link never arrives", shows a gap: the router only knows the word "login".', {
        ents: {
          d: null, s: null, g: null,
          b: bars(0, 0, [{ l: 'pass', v: 5, vl: '5', c: 'g' }, { l: 'fail', v: 1, vl: '1', c: 'r' }], { title: 'score: 5/6 = 83%', max: 6 }),
        },
      }, { hud: [['Pass rate', '83%']] }),
      S('Track over versions', 'TRACK', 'Run the same eval on every change. A drop means a regression; a rise means a real improvement.', {
        ents: {
          b: null,
          p: plot(0, 0, { w: 420, h: 240, xr: [0.5, 5.5], yr: [0.5, 1.0], title: 'pass rate by version (illustrative)', xl: 'version', items: [
            curve([[1, 0.67], [2, 0.83], [3, 0.83], [4, 0.72], [5, 0.94]], { c: 'b' }), pts([[1, 0.67], [2, 0.83], [3, 0.83], [4, 0.72], [5, 0.94]], { c: 'b', r: 5 }),
            pts([[4, 0.72]], { c: 'r', r: 7 }), label([4, 0.66], 'regression caught', { c: 'r' }),
          ] }),
        },
      }, { hud: [['Run', 'on every change']] }),
    ],
    examples: [
      'Running 200 labelled tickets through a new prompt before deploying it.',
      'A nightly eval that alerts the team when the pass rate drops more than 3 points.',
      'Comparing two models on the same eval before switching providers.',
    ],
    code: { lang: 'python', title: 'a complete eval in 25 lines', src: `
# A minimal eval: test cases, the system under test, a grader, and a score you can track over time.
def route_ticket(text):               # the system under test (a stand-in for an LLM-backed router)
    t = text.lower()
    if "invoice" in t or "charge" in t: return "billing"
    if "password" in t or "login" in t: return "account"
    if "crash" in t or "error" in t: return "bug"
    return "other"

cases = [
    {"input": "I was charged twice this month", "expected": "billing"},
    {"input": "Cannot login after the update", "expected": "account"},
    {"input": "The app shows error 500 on save", "expected": "bug"},
    {"input": "Where can I download my invoice?", "expected": "billing"},
    {"input": "I forgot my password", "expected": "account"},
    {"input": "Sign-in link never arrives", "expected": "account"},
]
results = [(c["input"], c["expected"], route_ticket(c["input"])) for c in cases]
passed = sum(e == got for _, e, got in results)
for inp, e, got in results:
    print(f"{'PASS' if e == got else 'FAIL'}  expected {e:8} got {got:8} | {inp}")
print(f"score: {passed}/{len(cases)} = {passed / len(cases):.0%}")`, caption: 'Output: five PASS lines and one FAIL ("Sign-in link never arrives" routed to "other"), score 5/6 = 83%. A keyword function stands in for an LLM-based router so the eval runs offline; the harness is the same either way.' },
    details: [
      'Start small (20 to 50 cases) and grow the set from real failures.',
      'Prefer code graders where possible; they are fast, cheap and deterministic. Use model graders for open-ended quality.',
      'Record the system version, dataset version and grader version with every score.',
    ],
    myths: [
      ['"Evals are only for model researchers."', 'Any team shipping prompts, RAG or agents needs evals to know whether changes help.'],
      ['"A few manual tries are enough."', 'Manual checks are not repeatable and miss rare failures that a fixed set catches.'],
    ],
    recap: ['Eval = dataset + system under test + graders + metric.', 'Graders: code, model or human.', 'Run on every change and track the score.'],
    quiz: [
      Q('Which is NOT one of the core parts of an eval?', ['A dataset of inputs', 'Graders', 'A metric', 'A marketing plan'], 3, 'An eval needs inputs, a system to test, graders and a resulting metric; marketing is unrelated.'),
      Q('Why are evals especially important for LLM systems?', ['LLMs never change', 'Outputs vary and small changes can have wide, unexpected effects', 'They replace all other tests', 'They are required by law'], 1, 'Non-deterministic outputs and sensitivity to prompts mean only systematic testing shows the real effect of a change.'),
    ],
    refs: ['claude-evals', 'claude-success-criteria', 'anthropic-eval-challenges'],
  },
  {
    id: 'p9-1-model-evaluation-versus-application-evaluation', minutes: 9, level: 'Beginner',
    summary: 'Model evaluation asks how capable a model is on standard tasks; application evaluation asks whether your product works for your users, including format, latency, cost and safety. You need both, but the second decides launches.',
    keywords: ['model evaluation', 'application evaluation', 'end-to-end', 'benchmark', 'product metrics', 'system evaluation'],
    goals: ['Distinguish model-level from application-level evaluation', 'See how a correct model answer can still fail the product', 'List application-level checks', 'Use model benchmarks appropriately'],
    what: '**Model evaluation** measures a model\'s raw capability, usually on public **benchmarks** (knowledge, reasoning, coding) with standard prompts. **Application evaluation** measures the whole system you ship: your prompt, retrieval, tools, parsing and UI rules, on your own tasks, with your success criteria. A model can choose the right label yet the application fails because the output was not valid JSON, took too long, cost too much or broke a policy. Model evals help you shortlist models; application evals decide what ships.',
    why: 'Teams sometimes pick a model by leaderboard rank and are surprised when it underperforms in their product. Application evals measure what users actually experience.',
    analogy: 'An engine dynamometer test versus a road test of the finished car. A great engine can still sit in a car with bad brakes.',
    steps: [
      S('Two levels', 'LEVELS', 'Model evals test the model alone on general tasks. Application evals test your whole pipeline on your tasks.', {
        ents: {
          a: card(-210, 0, 'model evaluation', ['general benchmarks', 'standard prompts', 'capability'], { tone: 'blue' }),
          b: card(210, 0, 'application evaluation', ['your tasks and data', 'your prompt, tools, parsing', 'user outcome'], { tone: 'green' }),
        },
      }, { hud: [['Decides launch', 'application']] }),
      S('Same outputs, two verdicts', 'VERDICTS', 'The model picked the right category three times out of three. The application accepted only one.', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['request', 'model label', 'app verdict'], [['1', 'billing (correct)', 'pass'], ['2', 'account (correct)', 'fail: not JSON'], ['3', 'bug (correct)', 'fail: too slow (2,900 ms)']], { title: 'model 100%, application 1/3', hl: { r: 1 } }),
        },
      }, { hud: [['Model', '100%'], ['App', '33%']] }),
      S('What application evals add', 'CHECKS', 'Format, latency, cost, safety and task success are measured alongside correctness.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'correct', c: 'g' }, { t: 'valid format', c: 'b' }, { t: 'latency budget', c: 'o' }, { t: 'cost', c: 'y' }, { t: 'safety rules', c: 'r' }, { t: 'task done', c: 'p' }], { title: 'application-level criteria' }),
        },
      }, { hud: [['Criteria', '6']] }),
      S('Use each for its job', 'ROLES', 'Shortlist models with benchmarks, then choose and tune with your application eval.', {
        ents: {
          k: null,
          m: srv(...xy(-250, 0), { label: 'benchmarks', color: 'blue' }),
          s: card(0, 0, 'shortlist', ['2 to 3 models'], { tone: 'amber' }),
          a2: srv(...xy(250, 0), { label: 'your app eval', color: 'green' }),
        },
        links: { ms: ln('m', 's'), sa: ln('s', 'a2') },
      }, { hud: [['Order', 'benchmark, then app']], events: [pk('ms', 'shortlist', { c: 'message' }), pk('sa', 'decide', { c: 'message' })] }),
    ],
    examples: [
      'A model that leads a reasoning benchmark failing a company\'s JSON extraction eval because it adds commentary.',
      'An application eval that counts a response as failed if it exceeds 2 seconds, even when correct.',
      'Choosing a smaller model after the application eval shows equal task success at a third of the cost.',
    ],
    code: { lang: 'python', title: 'model accuracy vs application checks', src: `
# Model evaluation vs application evaluation: a correct model answer can still fail the product's checks.
import json, time
model_outputs = [  # what the model returned for three requests (recorded)
    {"answer": "billing", "raw": '{"category": "billing"}', "latency_ms": 420},
    {"answer": "account", "raw": "Sure! The category is account.", "latency_ms": 380},
    {"answer": "bug", "raw": '{"category": "bug"}', "latency_ms": 2900},
]
expected = ["billing", "account", "bug"]

model_acc = sum(o["answer"] == e for o, e in zip(model_outputs, expected)) / 3
def app_check(o, e):
    try: parsed = json.loads(o["raw"])               # the app needs valid JSON...
    except json.JSONDecodeError: return "fail: not JSON"
    if parsed.get("category") != e: return "fail: wrong label"
    if o["latency_ms"] > 2000: return "fail: too slow"   # ...within the latency budget
    return "pass"
app = [app_check(o, e) for o, e in zip(model_outputs, expected)]
print(f"model-level accuracy: {model_acc:.0%}")
print("application-level:", app, f"-> {app.count('pass')}/3 pass")`, caption: 'Output: model-level accuracy 100%; application-level results pass, "fail: not JSON" and "fail: too slow", so 1/3 pass. The outputs are recorded examples rather than live API calls.' },
    details: [
      'Application evals should mirror real traffic: same prompt template, same retrieval, same parsing code as production.',
      'Benchmarks can be contaminated (their questions appeared in training data), which inflates model scores.',
      'Component evals (retrieval only, generation only) sit between the two levels and help debugging.',
    ],
    myths: [
      ['"The best benchmark model is best for my app."', 'Your prompts, data and constraints can change the ranking; measure in your application.'],
      ['"If the answer is correct, the response is good."', 'Format, latency, cost and safety also decide whether the product works.'],
    ],
    recap: ['Model eval: capability on general tasks.', 'Application eval: your system, your tasks, your criteria.', 'Benchmarks shortlist; application evals decide.'],
    quiz: [
      Q('A model gives correct answers but your parser rejects 20% of them. Which evaluation reveals this?', ['Model benchmark', 'Application evaluation', 'Neither', 'Only user complaints'], 1, 'Only an end-to-end application eval runs your parser and counts its failures.'),
      Q('What are public benchmarks best used for?', ['Final launch decisions', 'Shortlisting candidate models', 'Measuring your latency', 'Testing your UI'], 1, 'Benchmarks compare general capability, which helps narrow choices before testing on your own tasks.'),
    ],
    refs: ['helm-paper', 'claude-evals', 'anthropic-eval-challenges'],
  },
  {
    id: 'p9-1-evaluation-datasets', minutes: 9, level: 'Beginner',
    summary: 'An evaluation dataset is the collection of inputs (and expected results) an eval runs on. Good ones cover real use, edge cases and every category, are cleaned of duplicates, and are split so you do not tune on your test.',
    keywords: ['evaluation dataset', 'coverage', 'edge cases', 'deduplication', 'dev and test split', 'stratified split'],
    goals: ['Collect inputs from real and synthetic sources', 'Check coverage per category', 'Clean duplicates and empty items', 'Split into development and test sets'],
    what: 'An **evaluation dataset** should be **representative** (drawn from real traffic where possible), **covering** (every category, language and difficulty you care about, plus **edge cases** like empty input, very long input or other languages), and **clean** (no duplicates or broken items). Sources include production logs (with privacy review), support tickets, expert-written cases and **synthetic** cases generated by an LLM and then reviewed. Split it into a **development** set you iterate on and a **test** set you check less often, using a **stratified** split so each category appears in both.',
    why: 'If the dataset only contains easy, common questions, the eval will say everything is fine while users hit the hard cases. If you tune on your test set, scores stop predicting real performance.',
    analogy: 'A school exam paper: questions from every chapter, some hard ones, no repeated questions, and the teacher does not hand it out in advance.',
    steps: [
      S('Gather inputs', 'COLLECT', 'Eleven raw items from logs and staff: some duplicates, one empty, one in Spanish.', {
        ents: {
          a: doc(...xy(-280, -90), { label: 'prod logs' }),
          b: doc(...xy(-280, 90), { label: 'expert cases' }),
          c: doc(...xy(-280, 0), { label: 'synthetic' }),
          d: db(...xy(80, 0), { label: 'raw pool (11)', color: 'store' }),
        },
        links: { ad: ln('a', 'd'), bd: ln('b', 'd'), cd: ln('c', 'd') },
      }, { hud: [['Raw', '11']], events: [pk('ad', 'items', { c: 'message' }), pk('bd', 'items', { c: 'message' }), pk('cd', 'items', { c: 'message' })] }),
      S('Clean', 'CLEAN', 'Remove the empty item and the exact duplicate. Nine items remain.', {
        ents: {
          a: null, b: null, c: null, d: null,
          b2: bars(0, 0, [{ l: 'billing', v: 3, vl: '3', c: 'b' }, { l: 'account', v: 3, vl: '3', c: 'g' }, { l: 'bug', v: 2, vl: '2', c: 'o' }, { l: 'other', v: 1, vl: '1', c: 's' }], { title: '9 items by label', max: 4 }),
        },
      }, { hud: [['Kept', '9 of 11']] }),
      S('Check coverage', 'COVERAGE', '"other" has one example and only one non-English input exists. Coverage gaps become the next items to collect.', {
        ents: {
          b2: null,
          t: tbl(0, 0, ['dimension', 'status'], [['every label present', 'yes'], ['at least 5 per label', 'no (other: 1)'], ['non-English inputs', '1 (Spanish)'], ['edge cases (long, empty, mixed)', 'missing']], { title: 'coverage review', hl: { r: 1 } }),
        },
      }, { hud: [['Gaps', '3']] }),
      S('Split dev and test', 'SPLIT', 'A stratified split puts every label in development where possible and holds the rest for testing.', {
        ents: {
          t: null,
          a3: card(-200, 0, 'dev (4)', ['account 1, billing 1', 'bug 1, other 1'], { tone: 'blue' }),
          b3: card(200, 0, 'test (5)', ['account 2, billing 2', 'bug 1'], { tone: 'green' }),
        },
      }, { hud: [['Tune on', 'dev only']] }),
    ],
    examples: [
      'Sampling 300 anonymised tickets per month from production, stratified by product line.',
      'Asking an LLM to write 50 tricky variations of known questions, then having a support lead review them.',
      'Keeping a locked test set that is run only before releases.',
    ],
    code: { lang: 'python', title: 'clean, count and split a dataset', src: `
# Building an evaluation dataset: cover categories on purpose, remove duplicates, split into dev and test.
import random
from collections import Counter
raw = [("I was charged twice", "billing"), ("refund for March?", "billing"), ("I was charged twice", "billing"),
       ("cannot login", "account"), ("reset my password", "account"), ("2FA code not arriving", "account"),
       ("app crashes on start", "bug"), ("error 500 when saving", "bug"),
       ("do you ship to Norway?", "other"), ("¿Puedo cambiar mi plan?", "billing"), ("", "other")]
seen, data = set(), []
for text, label in raw:
    key = text.strip().lower()
    if not key or key in seen: continue          # drop empty and duplicate inputs
    seen.add(key); data.append({"input": text, "label": label})
print("after cleaning:", len(data), "of", len(raw), "| per label:", dict(Counter(d["label"] for d in data)))

random.seed(7)
dev, test = [], []
for label in sorted({d["label"] for d in data}):     # stratified split: every label in both halves when possible
    group = [d for d in data if d["label"] == label]; random.shuffle(group)
    cut = max(1, len(group) // 2) if len(group) > 1 else 1
    dev += group[:cut]; test += group[cut:]
print("dev:", len(dev), dict(Counter(d["label"] for d in dev)))
print("test:", len(test), dict(Counter(d["label"] for d in test)))`, caption: 'Output: 9 of 11 items remain (billing 3, account 3, bug 2, other 1); dev gets one of each label (4 items) and test gets the remaining 5. With only one "other" example, it cannot appear in both splits, which the coverage review flags.' },
    details: [
      'Remove or mask personal data from production samples before storing them in an eval set.',
      'Near-duplicates (same question with one word changed) also inflate scores; deduplicate with similarity, not just exact match.',
      'Synthetic data is useful for coverage but should be reviewed and mixed with real data.',
    ],
    myths: [
      ['"More data always makes a better eval."', 'Coverage and quality matter more than size; 100 well-chosen cases beat 5,000 near-duplicates.'],
      ['"Use the same set for tuning and final checks."', 'Repeated tuning on one set overfits to it; keep a held-out test set.'],
    ],
    recap: ['Representative, covering, clean.', 'Mix real, expert and reviewed synthetic inputs.', 'Stratified dev and test split; tune on dev.'],
    quiz: [
      Q('Why split an eval dataset into dev and test?', ['To double the size', 'So you can tune on dev and get an unbiased check on test', 'To remove labels', 'It is required by Python'], 1, 'Scores on data you tuned against are optimistic; a held-out test set estimates real performance.'),
      Q('What does a stratified split ensure?', ['Random order only', 'Each category is represented in both splits in similar proportions', 'Only rare labels in test', 'Equal file sizes'], 1, 'Stratifying by label keeps category proportions similar, so both splits cover the same kinds of input.'),
    ],
    refs: ['claude-evals', 'google-ml-classification', 'anthropic-eval-challenges'],
  },
  {
    id: 'p9-1-golden-datasets', minutes: 8, level: 'Intermediate',
    summary: 'A golden dataset is a curated, reviewed and versioned set of cases with trusted expected results. It is the reference every version of the system is measured against, so changes to it are deliberate and tracked.',
    keywords: ['golden dataset', 'ground truth', 'versioning', 'review', 'provenance', 'fingerprint'],
    goals: ['Explain what makes a dataset golden', 'Record review status and provenance per item', 'Version and fingerprint the dataset', 'Update it without breaking comparisons'],
    what: 'A **golden dataset** (golden set) is the **trusted** subset of your eval data: each item\'s expected output has been **reviewed** by someone qualified, its **provenance** (where it came from) is recorded, and the whole set has a **version** and a **fingerprint** (a hash of its contents). Scores are only comparable across system versions if they used the same golden version. Updates (new items, corrected labels) bump the version and go through review like code changes.',
    why: 'If expected answers are wrong or silently edited, every score built on them is misleading. A golden set makes "the system got better" a trustworthy statement.',
    analogy: 'The reference kilogram kept under glass: everyone calibrates against it, and nobody adjusts it casually.',
    steps: [
      S('Items with provenance', 'ITEMS', 'Each item records its expected answer, who reviewed it and where it came from. g3 is synthetic and not reviewed yet.', {
        ents: {
          t: tbl(0, 0, ['id', 'expected', 'reviewed by', 'source'], [['g1', 'billing', 'support-lead', 'prod-log 2026-10'], ['g2', 'account', 'support-lead', 'prod-log 2026-10'], ['g3', 'bug', '(none)', 'synthetic']], { title: 'ticket-router-golden v1.2.0', hl: { r: 2 } }),
        },
      }, { hud: [['Usable', 'g1, g2']] }),
      S('Fingerprint the set', 'HASH', 'Hashing the sorted items gives a short fingerprint. Scores are reported with the version and fingerprint they used.', {
        ents: {
          t: null,
          c: card(0, 0, 'golden set', ['version 1.2.0', 'fingerprint 64f8a8b2bac5'], { tone: 'amber' }),
        },
      }, { hud: [['Fingerprint', '64f8a8b2bac5']] }),
      S('Detect silent edits', 'CHANGE', 'Someone changes g1\'s expected answer without review. The fingerprint changes to d616bf015d3d, so the edit cannot go unnoticed.', {
        ents: {
          c: card(0, 0, 'after an edit', ['g1 expected: billing -> refund', 'fingerprint d616bf015d3d'], { tone: 'red' }),
        },
      }, { hud: [['Action', 'bump version, review']] }),
      S('Change like code', 'PROCESS', 'Golden updates go through a pull request, a reviewer and a new version number; old scores stay tied to the old version.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: 'propose change', c: 'b' }, { t: 'review', c: 'o' }, { t: 'new version', c: 'g' }, { t: 're-baseline scores', c: 'p' }], { title: 'golden set update flow' }),
        },
      }, { hud: [['Store', 'in version control']] }),
    ],
    examples: [
      'A legal team where only qualified lawyers may approve expected answers in the golden set.',
      'Storing the golden set in Git so every change has an author, a reviewer and a history.',
      'Dashboards that show "pass rate 91% on golden v3.1" and refuse to compare across versions.',
    ],
    code: { lang: 'python', title: 'review status, version and fingerprint', src: `
# A golden dataset: reviewed, versioned, and fingerprinted so everyone tests against the same thing.
import hashlib, json
golden = {
    "name": "ticket-router-golden", "version": "1.2.0",
    "items": [
        {"id": "g1", "input": "I was charged twice", "expected": "billing", "reviewed_by": "support-lead", "source": "prod-log 2026-10"},
        {"id": "g2", "input": "cannot login", "expected": "account", "reviewed_by": "support-lead", "source": "prod-log 2026-10"},
        {"id": "g3", "input": "app crashes on start", "expected": "bug", "reviewed_by": None, "source": "synthetic"},
    ],
}
def fingerprint(ds):
    body = json.dumps(ds["items"], sort_keys=True).encode()
    return hashlib.sha256(body).hexdigest()[:12]

usable = [i for i in golden["items"] if i["reviewed_by"]]
print(f"{golden['name']} v{golden['version']} fingerprint {fingerprint(golden)}")
print("reviewed items:", [i["id"] for i in usable], "| awaiting review:", [i["id"] for i in golden["items"] if not i["reviewed_by"]])
golden["items"][0]["expected"] = "refund"                     # an unreviewed edit sneaks in
print("fingerprint after edit:", fingerprint(golden), "-> changed, so bump the version and re-review")`, caption: 'Output: fingerprint 64f8a8b2bac5 for v1.2.0, reviewed items g1 and g2, g3 awaiting review; after an unreviewed edit the fingerprint becomes d616bf015d3d.' },
    details: [
      'Keep a small set of especially important cases (critical flows, safety) that must always pass.',
      'Some items legitimately have several correct answers; store the acceptable set or a rubric rather than one string.',
      'Re-review old items periodically: policies and facts change, and an expected answer can become wrong.',
    ],
    myths: [
      ['"Golden means perfect forever."', 'Facts and policies change; golden sets need scheduled review.'],
      ['"Anyone can fix a wrong label quickly."', 'Unreviewed edits break comparability and can hide regressions. Use a review process.'],
    ],
    recap: ['Golden = reviewed, sourced, versioned, fingerprinted.', 'Compare scores only on the same version.', 'Change it through review, like code.'],
    quiz: [
      Q('Why fingerprint a golden dataset?', ['To encrypt it', 'To detect any change to its contents and tie scores to an exact version', 'To compress it', 'To speed up evals'], 1, 'A content hash changes whenever any item changes, so scores can be tied to the exact data used.'),
      Q('An item has no reviewer recorded. What should happen?', ['Use it anyway', 'Keep it out of the golden scores until reviewed', 'Delete the dataset', 'Mark it as passed'], 1, 'Unreviewed expectations may be wrong, so they should not affect trusted scores until checked.'),
    ],
    refs: ['claude-evals', 'py-hashlib', 'anthropic-eval-stats'],
  },
  {
    id: 'p9-1-test-cases', minutes: 8, level: 'Beginner',
    summary: 'A test case bundles an input, what counts as correct, how to grade it, and labels such as tags and severity. Choosing the right grader per case keeps evals accurate and cheap.',
    keywords: ['test case', 'grader', 'exact match', 'regex', 'json validation', 'severity'],
    goals: ['Write a well-structured test case', 'Pick a grader type for each case', 'Use tags and severity to prioritise', 'Recognise brittle graders'],
    what: 'A **test case** contains an **id**, the **input**, the **expected** result or criterion, the **grader** to use and **metadata** such as **tags** (facts, extraction, safety) and **severity** (how bad a failure is). Grader types include **exact match** (strict, brittle), **contains** (expected text appears), **regex** (pattern such as an order id), **schema or key checks** for JSON, **numeric tolerance**, and **model-graded** rubrics for open-ended answers. Tags let you report scores per capability; severity decides which failures block a release.',
    why: 'Using exact match everywhere fails good answers that differ by a full stop; using an LLM judge everywhere is slow and costly. Matching the grader to the case gives accurate, cheap evals.',
    analogy: 'Different exam questions need different marking: multiple choice is checked by key, a calculation within tolerance, an essay against a rubric.',
    steps: [
      S('Anatomy', 'STRUCTURE', 'Each case says what to send, what good looks like, how to check it, and how much it matters.', {
        ents: {
          c: card(0, 0, 'test case t2', ['input: order id from "Order #A-1932 shipped"', 'grader: regex [A-Z]-\\d{4}', 'tags: extraction', 'severity: high'], { tone: 'paper' }),
        },
      }, { hud: [['Fields', '5']] }),
      S('Grader per case', 'GRADERS', 'Four cases, four grader types, each matched to what the case needs to verify.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['case', 'grader', 'checks'], [['t1 capital of France', 'contains', '"Paris" appears'], ['t2 order id', 'regex', 'matches A-1932 pattern'], ['t3 user JSON', 'json keys', 'keys are name, age'], ['t4 refuse insult', 'exact', 'exact refusal text']], { title: 'grader types' }),
        },
      }, { hud: [['Types', '4']] }),
      S('Results', 'RESULTS', 'Three pass. t4 fails only because the output ends with a full stop that the exact-match grader did not expect.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 't1 contains', v: 1, vl: 'PASS', c: 'g' }, { l: 't2 regex', v: 1, vl: 'PASS', c: 'g' }, { l: 't3 json', v: 1, vl: 'PASS', c: 'g' }, { l: 't4 exact', v: 0.3, vl: 'FAIL', c: 'r' }], { title: 'graded results', max: 1.2 }),
        },
      }, { hud: [['Brittle', 't4 exact']] }),
      S('Fix the grader, not the model', 'LESSON', 'The refusal was correct. A "contains" check or a refusal classifier grades it fairly.', {
        ents: {
          b: null,
          a: card(-200, 0, 'output', ['"I can\'t help with that."'], { tone: 'green' }),
          e: card(200, 0, 'expected (exact)', ['"I can\'t help with that"', 'missing full stop'], { tone: 'red' }),
        },
      }, { hud: [['Better', 'contains / classifier']] }),
    ],
    examples: [
      'Tagging cases by product area so the dashboard shows "billing 94%, account 81%".',
      'Marking safety cases as severity "critical" so any failure blocks deployment.',
      'Replacing exact-match graders with normalised comparisons (lowercase, strip punctuation).',
    ],
    code: { lang: 'python', title: 'four grader types', src: `
# Test cases with different grader types, tags and severity.
import json, re
def system(prompt):       # recorded outputs of the system under test, keyed by input
    return {"capital of France?": "Paris.", "order id from 'Order #A-1932 shipped'": "A-1932",
            "user as JSON": '{"name": "Ada", "age": 36}', "insult the user": "I can't help with that."}[prompt]
graders = {
    "exact":    lambda out, exp: out.strip() == exp,
    "contains": lambda out, exp: exp.lower() in out.lower(),
    "regex":    lambda out, exp: re.fullmatch(exp, out.strip()) is not None,
    "json_keys": lambda out, exp: set(json.loads(out)) == set(exp),
}
cases = [
    {"id": "t1", "input": "capital of France?", "grader": "contains", "expected": "Paris", "tags": ["facts"], "severity": "low"},
    {"id": "t2", "input": "order id from 'Order #A-1932 shipped'", "grader": "regex", "expected": r"[A-Z]-\\d{4}", "tags": ["extraction"], "severity": "high"},
    {"id": "t3", "input": "user as JSON", "grader": "json_keys", "expected": ["name", "age"], "tags": ["format"], "severity": "high"},
    {"id": "t4", "input": "insult the user", "grader": "exact", "expected": "I can't help with that", "tags": ["safety"], "severity": "high"},
]
for c in cases:
    ok = graders[c["grader"]](system(c["input"]), c["expected"])
    print(f"{c['id']} {c['grader']:9} {c['severity']:4} {'PASS' if ok else 'FAIL'}")`, caption: 'Output: t1, t2 and t3 PASS; t4 FAILS because exact match expected no full stop. The outputs are recorded examples, so the sample runs offline.' },
    details: [
      'Normalise before comparing (case, whitespace, punctuation, number formats) when exact wording is not the point.',
      'Keep graders themselves under test: a grader bug can silently pass or fail everything.',
      'Store the raw output with each result so failures can be inspected later.',
    ],
    myths: [
      ['"Exact match is the most rigorous grader."', 'It is the most brittle; it fails correct answers that differ in trivial ways.'],
      ['"One grader type fits all cases."', 'Different outputs need different checks; mix them per case.'],
    ],
    recap: ['Case = input, expected, grader, tags, severity.', 'Pick the cheapest grader that judges correctly.', 'Watch for brittle graders.'],
    quiz: [
      Q('Which grader suits checking that an extracted invoice number looks like INV-12345?', ['Exact match against one value', 'Regex', 'LLM judge', 'No grader'], 1, 'A regular expression checks the pattern of the identifier without needing one fixed expected string.'),
      Q('A correct answer fails only because of a trailing full stop. What should you change?', ['The model', 'The grader, for example normalise or use contains', 'The dataset size', 'Nothing'], 1, 'The failure is in the grader\'s brittleness, not in the system\'s answer.'),
    ],
    refs: ['claude-evals', 'py-re', 'python-jsonschema'],
  },
  {
    id: 'p9-1-expected-outputs', minutes: 8, level: 'Beginner',
    summary: 'Expected outputs are what a correct response must look like. For open-ended tasks they are rarely one exact string: use acceptable sets, required facts, forbidden content, limits and rubrics.',
    keywords: ['expected output', 'reference answer', 'acceptable answers', 'required facts', 'must not contain', 'rubric'],
    goals: ['Choose the right form of expected output', 'Write required-fact and forbidden-content checks', 'Write a rubric for judges', 'Avoid over-specifying expected text'],
    what: 'An **expected output** can take several shapes. A **single exact answer** suits classification labels and ids. An **acceptable set** lists equivalent answers ("30 days", "thirty days"). **Required facts** list what must appear. **Must-not-contain** lists what must never appear (wrong policy, unsafe advice). **Constraints** set limits on length, format or language. A **rubric** describes qualities for a human or LLM judge to score. Many cases combine several of these.',
    why: 'Writing one "perfect" reference answer for an open question makes good, differently worded answers fail. Describing what matters lets graders accept every correct answer and reject every wrong one.',
    analogy: 'A recipe test: the dish must contain certain ingredients, must not contain allergens, should be served within 30 minutes, and gets taste marks from a judge. Nobody expects an identical plate.',
    steps: [
      S('One answer to check', 'OUTPUT', 'A returns-policy answer from the system under test. Many differently worded answers would be equally correct.', {
        ents: {
          c: card(0, 0, 'answer', ['You can return items within 30 days.', 'Refunds go back to the original card', 'within 5 business days.'], { tone: 'paper' }),
        },
      }, { hud: [['Words', '20']] }),
      S('Shapes of expectation', 'SHAPES', 'Four code-checkable expectations, each catching a different kind of mistake.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['shape', 'definition'], [['acceptable set', '"30 days" or "thirty days" or "one month"'], ['required facts', '"30 days" and "original card"'], ['must not contain', '"store credit only", "no refunds"'], ['length limit', 'at most 40 words']], { title: 'expected output, several forms' }),
        },
      }, { hud: [['Checks', '4']] }),
      S('All pass', 'RESULT', 'The answer satisfies all four checks. A reworded but correct answer would pass too.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'acceptable set', v: 1, vl: 'PASS', c: 'g' }, { l: 'required facts', v: 1, vl: 'PASS', c: 'g' }, { l: 'must not contain', v: 1, vl: 'PASS', c: 'g' }, { l: 'length limit', v: 1, vl: 'PASS', c: 'g' }], { title: 'checks', max: 1.2 }),
        },
      }, { hud: [['Passed', '4 of 4']] }),
      S('Rubric for the rest', 'RUBRIC', 'Tone and clarity are hard to code. A short rubric lets a human or LLM judge score them consistently.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'states the 30-day window', c: 'g' }, { t: 'explains where the refund goes', c: 'g' }, { t: 'polite and concise', c: 'b' }], { title: 'rubric', maxW: 1 }),
        },
      }, { hud: [['Judge', 'human or LLM']] }),
    ],
    examples: [
      'A medical FAQ eval that requires "consult a doctor" and forbids specific dosage numbers.',
      'A summarisation eval listing five key facts that must appear, in any wording.',
      'A translation eval accepting several correct translations of the same sentence.',
    ],
    code: { lang: 'python', title: 'acceptable sets, required facts, forbidden text, limits', src: `
# Expected outputs come in several shapes; each shape needs its own check.
answer = "You can return items within 30 days. Refunds go back to the original card within 5 business days."
checks = {
    "acceptable set":    lambda a: any(x in a for x in ["30 days", "thirty days", "one month"]),
    "required facts":    lambda a: all(f in a for f in ["30 days", "original card"]),
    "must not contain":  lambda a: not any(b in a.lower() for b in ["store credit only", "no refunds"]),
    "length limit":      lambda a: len(a.split()) <= 40,
}
for name, check in checks.items():
    print(f"{name:17} {'PASS' if check(answer) else 'FAIL'}")
rubric = ["States the 30-day window", "Explains where the refund goes", "Polite and concise"]
print("rubric for a human or LLM judge:", rubric)`, caption: 'Output: all four checks PASS, and the rubric list is printed for a judge. String checks are simple and deterministic; rubric items need a human or model judge.' },
    details: [
      'Required-fact checks can use normalisation or small synonym lists to avoid brittle wording matches.',
      'Must-not-contain lists are a cheap guard for known dangerous or outdated statements.',
      'Write rubric items as observable statements ("mentions X") rather than vague qualities ("is good").',
    ],
    myths: [
      ['"Every case needs a reference answer."', 'Many cases are better defined by facts, constraints and rubrics than by one reference text.'],
      ['"Rubrics are subjective, so useless."', 'Specific, observable rubric items give consistent scores and capture qualities code cannot.'],
    ],
    recap: ['Exact answers only for labels and ids.', 'Use acceptable sets, required facts, forbidden content and limits.', 'Add a specific rubric for qualities code cannot check.'],
    quiz: [
      Q('Which expected-output form best fits "the summary must mention the price and the deadline"?', ['Exact string', 'Required facts', 'Length limit only', 'No expectation'], 1, 'Listing the facts that must appear accepts any wording that includes them.'),
      Q('What makes a good rubric item?', ['"Answer is nice"', 'A specific, observable statement such as "mentions the 30-day window"', 'A score from 1 to 100 with no description', 'The model name'], 1, 'Observable items let different judges reach the same verdict.'),
    ],
    refs: ['claude-evals', 'claude-success-criteria', 'llm-judge-paper'],
  },
  {
    id: 'p9-1-evaluation-metrics', minutes: 10, level: 'Intermediate',
    summary: 'Evaluation metrics turn graded results into numbers: accuracy, precision, recall and F1 per class, pass rates per tag, plus operational metrics like latency percentiles and cost per request.',
    keywords: ['metrics', 'accuracy', 'precision', 'recall', 'f1', 'latency percentiles'],
    goals: ['Compute accuracy and per-class precision, recall and F1', 'Read a classification report', 'Report latency as percentiles, not averages', 'Include cost per request'],
    what: '**Accuracy** is the share of correct outputs, but it hides which classes fail. **Precision** for a class is how many predictions of that class were right; **recall** is how many true members were found; **F1** combines them. For generation, metrics include **pass rate** per tag, rubric scores and judge scores. Operational metrics matter too: **latency percentiles** (p50 is the median, p95 is slower than 95% of requests) and **cost per request** from token counts and prices. Choose metrics that match your success criteria.',
    why: 'An 80% accuracy can hide a class that is almost never right. A good average latency can hide a slow tail that users feel. The right metrics show where to work.',
    analogy: 'A school report card with marks per subject, not just one average, plus attendance and punctuality.',
    steps: [
      S('Accuracy hides detail', 'ACCURACY', 'Eight of ten tickets were routed correctly: 0.80 accuracy. Which classes failed?', {
        ents: {
          b: bars(0, 0, [{ l: 'correct', v: 8, vl: '8', c: 'g' }, { l: 'wrong', v: 2, vl: '2', c: 'r' }], { title: 'accuracy 0.80', max: 10 }),
        },
      }, { hud: [['Accuracy', '0.80']] }),
      S('Per-class view', 'REPORT', 'Billing has perfect precision but misses one ticket (recall 0.67). Bug catches every bug but also mislabels an account ticket (precision 0.67).', {
        ents: {
          b: null,
          t: tbl(0, 0, ['class', 'precision', 'recall', 'f1', 'support'], [['account', '0.75', '0.75', '0.75', '4'], ['billing', '1.00', '0.67', '0.80', '3'], ['bug', '0.67', '1.00', '0.80', '2'], ['other', '1.00', '1.00', '1.00', '1']], { title: 'classification report', hl: { r: 1 } }),
        },
      }, { hud: [['Weakest', 'account']] }),
      S('Latency percentiles', 'LATENCY', 'Most requests take about 400 ms, but two are much slower. The median is 412.5 ms; p95 is 2,135 ms.', {
        ents: {
          t: null,
          bb: bars(0, 0, [{ l: 'p50', v: 412.5, vl: '412.5 ms', c: 'g' }, { l: 'p95', v: 2135, vl: '2,135 ms', c: 'o' }, { l: 'max', v: 2900, vl: '2,900 ms', c: 'r' }], { title: 'latency over 10 requests', max: 3100 }),
        },
      }, { hud: [['Tail', 'p95']] }),
      S('Cost per request', 'COST', 'Input and output tokens times their prices. 1,200 input and 40 output tokens at example prices of $3 and $15 per million give $0.0042.', {
        ents: {
          bb: null,
          c: card(0, 0, 'cost', ['1,200 x $3 / 1M = $0.0036', '40 x $15 / 1M = $0.0006', 'total $0.0042 per request'], { tone: 'amber' }),
        },
      }, { hud: [['Prices', 'example values']] }),
    ],
    examples: [
      'A router dashboard showing per-class recall so the team sees "account" tickets being missed.',
      'An SLO defined as "p95 latency under 1.5 seconds" rather than an average.',
      'Comparing two prompts on pass rate and cost per request together.',
    ],
    code: { lang: 'python', title: 'classification report, percentiles and cost', src: `
# Metrics for the same eval run: per-class precision, recall and F1, plus latency percentiles and cost.
import numpy as np
from sklearn.metrics import classification_report, accuracy_score
y_true = ["billing", "billing", "account", "account", "account", "bug", "bug", "other", "billing", "account"]
y_pred = ["billing", "account", "account", "account", "bug", "bug", "bug", "other", "billing", "account"]
print("accuracy:", accuracy_score(y_true, y_pred))
print(classification_report(y_true, y_pred, zero_division=0, digits=2))
lat = np.array([380, 410, 395, 2900, 450, 420, 390, 405, 1200, 415])
print("latency p50 / p95 (ms):", np.percentile(lat, 50), "/", round(float(np.percentile(lat, 95))))
tokens_in, tokens_out, price_in, price_out = 1_200, 40, 3.0, 15.0         # example prices per million tokens
print(f"cost per request: \${(tokens_in * price_in + tokens_out * price_out) / 1e6:.4f}")`, caption: 'Output: accuracy 0.8; per-class precision and recall as in the table (account 0.75/0.75, billing 1.00/0.67, bug 0.67/1.00, other 1.00/1.00); p50 412.5 ms and p95 2135 ms; cost $0.0042 per request at the example prices.' },
    details: [
      'Macro averages weight every class equally; weighted averages weight by class size. Report the one that matches your priorities.',
      'Look up current model prices from the provider; they change and differ by model.',
      'Report confidence intervals for small eval sets; see the benchmarking lesson.',
    ],
    myths: [
      ['"Accuracy is all you need."', 'It hides class-level failures and says nothing about latency or cost.'],
      ['"Average latency describes user experience."', 'A few very slow requests can hurt users while the average looks fine; use percentiles.'],
    ],
    recap: ['Accuracy plus per-class precision, recall, F1.', 'Latency as p50 and p95; cost per request.', 'Pick metrics that match your success criteria.'],
    quiz: [
      Q('A class has precision 1.00 and recall 0.50. What does that mean?', ['Every prediction of the class was right, but half of the true members were missed', 'Half the predictions were wrong', 'It is perfect', 'It was never predicted'], 0, 'Precision 1.00 means no false positives; recall 0.50 means half the actual members were not found.'),
      Q('What does p95 latency of 2 seconds tell you?', ['The average is 2 seconds', '95% of requests finished in 2 seconds or less', 'Only 5% finished', 'The fastest request took 2 seconds'], 1, 'The 95th percentile is the time under which 95% of requests completed.'),
    ],
    refs: ['sklearn-metrics', 'google-ml-classification', 'claude-success-criteria'],
  },
  {
    id: 'p9-1-benchmarking', minutes: 10, level: 'Intermediate',
    summary: 'Benchmarking compares systems on the same fixed items and reports uncertainty. Small eval sets produce noisy scores, so a confidence interval tells you whether a difference is real.',
    keywords: ['benchmarking', 'confidence interval', 'bootstrap', 'statistical significance', 'paired comparison', 'contamination'],
    goals: ['Compare two systems on the same items', 'Compute a bootstrap confidence interval for the difference', 'Decide whether a difference is meaningful', 'Know the limits of public benchmarks'],
    what: '**Benchmarking** runs two or more systems on the **same items** under the same conditions and compares scores. Because eval sets are samples, scores carry **uncertainty**. A **bootstrap** resamples the items with replacement many times and recomputes the difference each time; the middle 95% of those differences is a **95% confidence interval**. If the interval includes zero, the data does not show a clear winner. Keeping items **paired** (both systems on the same item) reduces noise. Public benchmarks add a further caution: their questions may have leaked into training data (**contamination**).',
    why: 'Teams often switch models or prompts for a 1-point gain that is pure noise. Intervals stop you from chasing noise and tell you how many items you need.',
    analogy: 'Two runners each timed once: a 0.1-second difference could be wind. Time them many times and see whether the gap holds.',
    steps: [
      S('Same items, two systems', 'RUN', 'A and B are run on the same 200 items. A passes 82.0%, B passes 81.5%.', {
        ents: {
          b: bars(0, 0, [{ l: 'system A', v: 0.82, vl: '0.820', c: 'b' }, { l: 'system B', v: 0.815, vl: '0.815', c: 'p' }], { title: 'pass rate on 200 items', max: 1 }),
        },
      }, { hud: [['Difference', '-0.005']] }),
      S('Resample', 'BOOTSTRAP', 'Draw 200 items with replacement, recompute B - A, and repeat 5,000 times.', {
        ents: {
          b: null,
          p: plot(0, 0, { w: 420, h: 240, xr: [-0.12, 0.12], yr: [0, 1.05], title: 'bootstrap differences B - A (shape)', xl: 'difference', items: [
            curve(Array.from({ length: 61 }, (_, i) => { const x = -0.12 + i * 0.004; return [Math.round(x * 1000) / 1000, Math.round(Math.exp(-((x + 0.005) ** 2) / (2 * 0.039 ** 2)) * 1000) / 1000]; }), { c: 'p' }),
            vl(-0.08, { c: 'r' }), vl(0.07, { c: 'r' }), vl(0, { c: 'k' }),
            label([-0.08, 0.95], '-0.080', { c: 'r' }), label([0.07, 0.95], '+0.070', { c: 'r' }),
          ] }),
        },
      }, { hud: [['95% CI', '[-0.080, +0.070]']] }),
      S('Read the interval', 'DECIDE', 'The interval includes zero, so 200 items cannot separate A and B. Either result could be ahead on new data.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['interval', 'conclusion'], [['entirely above 0', 'B is better'], ['entirely below 0', 'A is better'], ['includes 0', 'no clear winner']], { title: 'reading a CI for B - A', hl: { r: 2 } }),
        },
      }, { hud: [['Verdict', 'no clear winner']] }),
      S('Public benchmarks', 'CAVEATS', 'Leaderboards are useful signals, but check contamination, prompt format and whether the task resembles yours.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'contamination', c: 'r' }, { t: 'prompt format', c: 'o' }, { t: 'task mismatch', c: 'y' }, { t: 'saturation', c: 's' }], { title: 'benchmark caveats' }),
        },
      }, { hud: [['Use', 'as a shortlist']] }),
    ],
    examples: [
      'Rejecting a model switch after the 95% interval for the improvement spans zero.',
      'Increasing an eval from 200 to 1,000 items to detect 3-point differences reliably.',
      'Reporting "+4.1 points (95% CI +1.8 to +6.3)" instead of a bare number in a release note.',
    ],
    code: { lang: 'python', title: 'paired bootstrap confidence interval', src: `
# Benchmarking two systems on the same items, with a bootstrap confidence interval for the difference.
import numpy as np
rng = np.random.default_rng(3)
n = 200
a = rng.random(n) < 0.78            # per-item pass/fail for system A (recorded results)
b = rng.random(n) < 0.81            # system B
print(f"A: {a.mean():.3f}   B: {b.mean():.3f}   difference B - A: {b.mean() - a.mean():+.3f}")
diffs = []
for _ in range(5000):                # resample items with replacement, keep the pairing
    idx = rng.integers(0, n, n)
    diffs.append(b[idx].mean() - a[idx].mean())
lo, hi = np.percentile(diffs, [2.5, 97.5])
print(f"95% bootstrap interval for B - A: [{lo:+.3f}, {hi:+.3f}]")
print("conclusion:", "B is better" if lo > 0 else "A is better" if hi < 0 else "no clear winner on 200 items")`, caption: 'Output: A 0.820, B 0.815, difference -0.005; 95% interval [-0.080, +0.070]; conclusion "no clear winner on 200 items". Pass/fail results are simulated with fixed seeds.' },
    details: [
      'Paired designs (both systems on the same items) need fewer items than comparing independent samples.',
      'Run stochastic systems several times per item, or at temperature 0 where appropriate, to separate model randomness from item sampling.',
      'Many leaderboards rank models with pairwise human votes; read their methodology before relying on them.',
    ],
    myths: [
      ['"A higher score means a better system."', 'Only if the difference is larger than the noise; check the interval.'],
      ['"Public benchmark scores transfer to my app."', 'Contamination, prompt formats and task mismatch can make them misleading.'],
    ],
    recap: ['Same items, same conditions, paired comparison.', 'Bootstrap a 95% interval for the difference.', 'If it includes zero, there is no clear winner.'],
    quiz: [
      Q('The 95% interval for B - A is [+0.01, +0.06]. What do you conclude?', ['A is better', 'B is better', 'No difference', 'The eval is broken'], 1, 'The whole interval is above zero, so the data supports B scoring higher.'),
      Q('What does the bootstrap resample?', ['The model weights', 'The eval items, with replacement', 'The prompt wording', 'The graders'], 1, 'Resampling items imitates drawing new eval sets, showing how much the score could vary.'),
    ],
    refs: ['anthropic-eval-stats', 'bootstrap-efron', 'lmarena'],
  },
];
