// Phase 12, section 2: Agent Workflows
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, shield, que } from '../../engine/kit.js';

export default [
  {
    id: 'p12-2-sequential-workflows', minutes: 8, level: 'Intermediate',
    summary: 'A sequential workflow, also called prompt chaining, runs a fixed series of steps where each step uses the output of the one before. Plain-code checks between steps catch problems early.',
    keywords: ['sequential workflow', 'prompt chaining', 'pipeline', 'gate', 'steps'],
    goals: ['Describe a sequential workflow', 'Split a task into a chain of focused steps', 'Add gates between steps', 'Know when chaining beats one big prompt'],
    what: 'A **sequential workflow** breaks a task into fixed steps that always run in the same order: for example outline, then draft, then add a title. Each step is a small, focused model or tool call, and its output becomes the next step\'s input. Between steps you can add a **gate**: a plain-code check (length, format, required fields) that stops the chain if something looks wrong. Because the path is fixed, sequential workflows are easy to test, log and reason about.',
    why: 'Chaining focused steps is often more accurate than one long prompt, and the gates make failures visible at the step where they happen instead of at the end.',
    analogy: 'An assembly line: each station does one job and passes the part on. An inspector between stations rejects bad parts before more work is wasted on them.',
    steps: [
      S('Fixed chain', 'CHAIN', 'The workflow has three steps that always run in order: outline, draft and add_title. No model decides the path.', {
        ents: {
          a: doc(...xy(-300, 0), { label: 'outline', color: 'blue' }),
          b: doc(...xy(0, 0), { label: 'draft', color: 'blue' }),
          c: doc(...xy(300, 0), { label: 'add_title', color: 'blue' }),
        },
        links: { ab: ln('a', 'b'), bc: ln('b', 'c') },
      }, { hud: [['Steps', '3']], events: [pk('ab', '3 points', { c: 'message' }), pk('bc', 'draft text', { c: 'message' })] }),
      S('Gate between steps', 'GATE', 'After the outline, plain code checks that there are 2 to 5 points and each is short. If the check fails, the chain stops before the draft step.', {
        ents: {
          g: shield(...xy(-150, -40), { label: 'gate: 2-5 points', color: 'green' }),
        },
        links: { ab: null, ag: ln('a', 'g'), gb: ln('g', 'b') },
      }, { hud: [['Gate', 'pass']], events: [pk('ag', 'outline', { c: 'request' }), pk('gb', 'ok', { c: 'message' })] }),
      S('Step log', 'LOG', 'Each step records the size of its output, so a sudden change (an empty draft, a huge outline) is easy to spot in the logs.', {
        ents: {
          a: null, b: null, c: null, g: null,
          t: tbl(0, 0, ['step', 'output size'], [['outline', '3 points'], ['draft', '88 chars'], ['add_title', '108 chars']], { title: 'run log' }),
        },
      }, { hud: [['Status', 'done']] }),
      S('When to chain', 'FIT', 'Chaining fits tasks that split cleanly into known steps. It adds latency, because steps wait for each other, in exchange for accuracy and easier debugging.', {
        ents: {
          t: null,
          k: card(0, 0, 'Use a chain when', ['the steps are known in advance', 'each step is easier than the whole', 'you want checks between steps', 'extra latency is acceptable'], { tone: 'green' }),
        },
      }, { hud: [['Trade', 'latency for accuracy']] }),
    ],
    examples: [
      'Write marketing copy, check it against brand rules in code, then translate it.',
      'Extract fields from an invoice, validate them, then generate an accounting entry.',
      'Summarise a long report, check the summary length, then write an email from it.',
    ],
    code: { lang: 'python', title: 'a three-step chain with a gate', src: `
# Sequential workflow (prompt chaining): each step's output is the next step's input, with a check (gate) in between.
def outline(topic):            # stands in for model call 1
    return [f"What {topic} is", f"Why {topic} matters", f"How to start with {topic}"]

def gate(points):              # plain-code check between steps
    return 2 <= len(points) <= 5 and all(len(p) < 60 for p in points)

def draft(points):             # stands in for model call 2
    return " ".join(f"{i+1}. {p}." for i, p in enumerate(points))

def add_title(text, topic):    # stands in for model call 3
    return f"Guide: {topic.title()}\\n{text}"

def run(topic):
    log = []
    pts = outline(topic); log.append(("outline", len(pts)))
    if not gate(pts):
        return "stopped at gate", log
    text = draft(pts); log.append(("draft", len(text)))
    out = add_title(text, topic); log.append(("add_title", len(out)))
    return out, log

result, log = run("unit testing")
for step, size in log: print(f"{step:<10} -> output size {size}")
print(result)`, caption: 'Output: the run log with output sizes, then the titled guide. Each function stands in for one model call so the chain runs offline.' },
    details: [
      'Keep each step\'s prompt short and specific; that is the main accuracy gain.',
      'Log inputs and outputs of every step so you can replay a failed run.',
      'If one step fails often, fix that step alone instead of rewriting the chain.',
    ],
    myths: [
      ['"One big prompt is always faster and just as good."', 'It is faster, but focused steps with checks are often more accurate on multi-part tasks.'],
      ['"Gates need another model call."', 'Many gates are cheap plain-code checks on length, format or required fields.'],
    ],
    recap: ['Fixed steps, fixed order.', 'Each output feeds the next step.', 'Gates stop bad output early.'],
    quiz: [
      Q('What is a gate in a sequential workflow?', ['A model that picks the next step', 'A check between steps that can stop the chain', 'A parallel branch', 'A database'], 1, 'A gate checks an intermediate result and stops the chain if it fails.'),
      Q('What is the main cost of chaining?', ['Less accuracy', 'Extra latency from steps waiting on each other', 'No logs', 'It cannot use tools'], 1, 'Each step waits for the previous one, so total time grows with the number of steps.'),
    ],
    refs: ['anthropic-building-agents', 'claude-prompt-best', 'py-functional'],
  },
  {
    id: 'p12-2-conditional-workflows', minutes: 8, level: 'Intermediate',
    summary: 'A conditional workflow, often called routing, classifies the input first and then sends it down one of several specialised branches, with a fallback for anything that does not fit.',
    keywords: ['conditional workflow', 'routing', 'classification', 'branch', 'fallback'],
    goals: ['Explain routing', 'Design labels and branches', 'Always include a fallback', 'Measure routing accuracy'],
    what: 'A **conditional workflow** makes one decision at the start: which **branch** should handle this input? A classifier (a small model call or plain rules) returns one **label**, such as billing, technical or faq, and code sends the input to the matching branch. Each branch can have its own prompt, tools and even model size. Inputs that match no label go to a **fallback**, often a person. Because routing errors send work to the wrong place, you measure the classifier\'s accuracy on labelled examples.',
    why: 'Routing lets each branch be simple and specialised, and lets cheap inputs use cheap models, instead of one prompt that tries to handle every case.',
    analogy: 'A hospital triage desk: one quick assessment decides whether you go to the emergency room, a clinic or the pharmacy. Unclear cases are sent to a nurse.',
    steps: [
      S('Classify first', 'CLASSIFY', 'Every message goes through one classification step that returns a single label from a fixed list.', {
        ents: {
          u: usr(...xy(-320, 0), { label: 'message', color: 'blue' }),
          c: bot(...xy(-60, 0), { label: 'classifier', color: 'purple' }),
        },
        links: { uc: ln('u', 'c') },
      }, { hud: [['Labels', '3 + unknown']], events: [pk('uc', 'I was charged twice', { c: 'request' })] }),
      S('Branches', 'ROUTE', 'Code looks up the label and sends the message to the matching branch, each with its own prompt and tools.', {
        ents: {
          b1: blk(...xy(240, -150), { label: 'billing', color: 'orange' }),
          b2: blk(...xy(260, 0), { label: 'technical', color: 'orange' }),
          b3: blk(...xy(240, 150), { label: 'faq', color: 'orange' }),
        },
        links: { c1: ln('c', 'b1'), c2: ln('c', 'b2'), c3: ln('c', 'b3') },
      }, { hud: [['Label', 'billing']], events: [pk('c1', 'billing', { c: 'message' })] }),
      S('Fallback', 'FALLBACK', 'A message that fits no label, such as a joke request, goes to a person instead of being forced into the wrong branch.', {
        ents: {
          u: null, c: null, b1: null, b2: null, b3: null,
          t: tbl(0, 0, ['message', 'label', 'goes to'], [['I was charged twice', 'billing', 'billing agent'], ['App crashes on start', 'technical', 'tech agent'], ['What are your hours?', 'faq', 'help centre answer'], ['Tell me a joke', 'unknown', 'a person']], { title: 'routing results', hl: { r: 3 } }),
        },
      }, { hud: [['Fallback', 'person']] }),
      S('Measure routing', 'MEASURE', 'Build a labelled set of real messages and check how often the classifier picks the right branch. Misroutes are the most common failure in this pattern.', {
        ents: {
          t: null,
          k: bars(0, 0, [{ l: 'billing', v: 96, vl: '96%', c: 'g' }, { l: 'technical', v: 91, vl: '91%', c: 'g' }, { l: 'faq', v: 88, vl: '88%', c: 'o' }], { title: 'example accuracy per label', max: 100 }),
        },
      }, { hud: [['Check', 'per label']] }),
    ],
    examples: [
      'Sending easy questions to a small fast model and hard ones to a larger model.',
      'Routing support tickets to billing, technical or account teams.',
      'Choosing a retrieval index based on which product a question is about.',
    ],
    code: { lang: 'python', title: 'classify then route, with a fallback', src: `
# Conditional workflow (routing): classify first, then send the input down one branch.
def classify(msg):  # stands in for a cheap model call that returns one label
    m = msg.lower()
    if "refund" in m or "charged" in m: return "billing"
    if "error" in m or "crash" in m: return "technical"
    if "hours" in m or "address" in m: return "faq"
    return "unknown"

ROUTES = {
    "billing":   lambda m: "billing agent: check invoice, follow refund policy",
    "technical": lambda m: "tech agent: ask for logs, search known issues",
    "faq":       lambda m: "faq: answer from help centre text",
}

def route(msg):
    label = classify(msg)
    handler = ROUTES.get(label)
    if handler is None:
        return label, "fallback: hand to a person"
    return label, handler(msg)

for msg in ["I was charged twice", "App crashes on start", "What are your hours?", "Tell me a joke"]:
    label, action = route(msg)
    print(f"{msg:<24} [{label:<9}] {action}")`, caption: 'Output: four messages with their label and the branch that handles them. The classifier is keyword rules standing in for a small model call.' },
    details: [
      'Ask the classifier for exactly one label from a fixed list, and validate the answer in code.',
      'The accuracy numbers in the scene are an illustration; measure your own on real data.',
      'Log the label with every request so you can review misroutes later.',
    ],
    myths: [
      ['"Every input fits a branch."', 'Real traffic always includes odd inputs; a fallback branch is essential.'],
      ['"Routing needs a large model."', 'Classification is often handled well by small models or simple rules.'],
    ],
    recap: ['Classify once, then branch.', 'Each branch is specialised.', 'Always have a fallback and measure accuracy.'],
    quiz: [
      Q('What should happen to an input that matches no label?', ['Send it to a random branch', 'Send it to a fallback, such as a person', 'Drop it', 'Retry forever'], 1, 'A fallback catches inputs the routes were not designed for.'),
      Q('Why route at all?', ['So each branch can be simple and specialised', 'To use more tokens', 'To avoid logging', 'Because classifiers never fail'], 0, 'Specialised branches are easier to prompt, test and size than one prompt for everything.'),
    ],
    refs: ['anthropic-building-agents', 'claude-prompt-best', 'py-datastructures'],
  },
  {
    id: 'p12-2-parallel-workflows', minutes: 8, level: 'Intermediate',
    summary: 'A parallel workflow runs independent steps at the same time and combines their results. Two common forms are sectioning (different subtasks) and voting (the same task several times).',
    keywords: ['parallel workflow', 'sectioning', 'voting', 'asyncio', 'gather', 'concurrency'],
    goals: ['Spot independent steps', 'Run them concurrently', 'Combine results with a clear rule', 'Know the limits: rate limits and cost'],
    what: 'When steps do not depend on each other, you can run them **in parallel**. In **sectioning**, each call handles a different part, for example policy check, personal data check and tone check on the same draft. In **voting**, you run the same task several times and combine the answers, for example flagging content if two of three runs flag it. In Python, `asyncio.gather` runs async calls concurrently. Total time becomes roughly the slowest call, not the sum. You still need a **combine rule** and must respect rate limits.',
    why: 'Parallel calls cut waiting time a lot when steps are independent, and separate focused checks are easier to get right than one prompt that checks everything.',
    analogy: 'Three inspectors look at the same car at the same time, one for brakes, one for lights, one for tyres, instead of one inspector doing all three in turn.',
    steps: [
      S('Independent checks', 'FAN OUT', 'The draft is sent to three checks at once. None of them needs another check\'s result.', {
        ents: {
          d: doc(...xy(-320, 0), { label: 'draft', color: 'blue' }),
          a: shield(...xy(0, -150), { label: 'policy', color: 'green' }),
          b: shield(...xy(0, 0), { label: 'pii', color: 'green' }),
          c: shield(...xy(0, 150), { label: 'tone', color: 'green' }),
        },
        links: { da: ln('d', 'a'), db: ln('d', 'b'), dc: ln('d', 'c') },
      }, { hud: [['Running', '3 at once']], events: [pk('da', 'check', { c: 'request' }), pk('db', 'check', { c: 'request' }), pk('dc', 'check', { c: 'request' })] }),
      S('Combine', 'FAN IN', 'Results meet at one combine step. Here the rule is strict: every check must pass. Tone failed, so the draft is sent back.', {
        ents: {
          c: shield(...xy(0, 150), { label: 'tone: fail', color: 'red' }),
          m: blk(...xy(320, 0), { label: 'combine: all must pass', color: 'orange' }),
        },
        links: { am: ln('a', 'm'), bm: ln('b', 'm'), cm: ln('c', 'm') },
      }, { hud: [['Result', 'fail']], events: [pk('cm', 'fail', { c: 'message' })] }),
      S('Time saved', 'TIME', 'Run one after another, the checks take the sum of their times. Run together, they take about as long as the slowest one.', {
        ents: {
          d: null, a: null, b: null, c: null, m: null,
          k: bars(0, 0, [{ l: 'sequential', v: 0.75, vl: '0.75 s', c: 'r' }, { l: 'parallel', v: 0.3, vl: '~0.3 s', c: 'g' }], { title: 'three checks of 0.3, 0.2 and 0.25 s', max: 0.8 }),
        },
      }, { hud: [['Speed-up', '~2.5x']] }),
      S('Voting and limits', 'VOTING', 'Voting runs the same check several times and takes the majority. Every parallel call still costs tokens and counts toward rate limits, so cap how many run at once.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['form', 'what runs in parallel', 'combine rule'], [['sectioning', 'different subtasks', 'merge or all-must-pass'], ['voting', 'same task several times', 'majority or threshold']], { title: 'two forms' }),
        },
      }, { hud: [['Watch', 'rate limits']] }),
    ],
    examples: [
      'Running a guardrail check alongside the main answer instead of before it.',
      'Asking three reviewers (prompts) to look for different kinds of bugs in the same diff.',
      'Voting across several runs to decide whether content breaks a policy.',
    ],
    code: { lang: 'python', title: 'three checks with asyncio.gather', src: `
# Parallel workflow: independent checks run at the same time, then results are combined.
import asyncio, time

async def check(name, seconds, verdict):  # stands in for an independent model or tool call
    await asyncio.sleep(seconds)
    return name, verdict

async def main():
    checks = [check("policy", 0.3, "pass"), check("pii", 0.2, "pass"), check("tone", 0.25, "fail")]
    t0 = time.perf_counter()
    results = await asyncio.gather(*checks)          # all three run concurrently
    took = time.perf_counter() - t0
    for name, v in results: print(f"{name:<7} {v}")
    print("combined:", "pass" if all(v == "pass" for _, v in results) else "fail")
    print(f"parallel time ~{took:.1f}s (sequential would be ~0.75s)")

asyncio.run(main())`, caption: 'Output: each check result, the combined verdict, and the measured time (about 0.3 s instead of 0.75 s). asyncio.sleep stands in for network calls.' },
    details: [
      'Use a semaphore or a worker pool to limit how many calls run at once.',
      'Decide what happens if one branch errors: fail the whole step, or continue with the rest.',
      'Parallel calls cost the same tokens as sequential ones; only time is saved.',
    ],
    myths: [
      ['"Parallel calls are cheaper."', 'They are faster, not cheaper. Every call still uses tokens.'],
      ['"Anything can run in parallel."', 'Only steps that do not need each other\'s output.'],
    ],
    recap: ['Run independent steps together.', 'Combine with a clear rule.', 'Respect rate limits and cost.'],
    quiz: [
      Q('Three independent calls take 2 s, 3 s and 1 s. About how long do they take in parallel?', ['6 s', '3 s', '1 s', '2 s'], 1, 'In parallel, total time is roughly the slowest call, here 3 seconds.'),
      Q('What is voting?', ['Running different subtasks', 'Running the same task several times and combining answers', 'Asking the user', 'Routing by label'], 1, 'Voting repeats one task and uses a majority or threshold to decide.'),
    ],
    refs: ['anthropic-building-agents', 'py-asyncio', 'claude-rate-limits'],
  },
  {
    id: 'p12-2-workflow-orchestration', minutes: 9, level: 'Intermediate',
    summary: 'Workflow orchestration means running steps from a definition: in dependency order, with retries, timeouts and logs. An orchestrator separates what the steps are from how they are run.',
    keywords: ['orchestration', 'DAG', 'dependencies', 'retries', 'orchestrator', 'workflow engine'],
    goals: ['Define steps and their dependencies', 'Run them in a valid order', 'Add retries and status', 'Know when to adopt a workflow engine'],
    what: 'As workflows grow, you stop hand-writing the order of calls. Instead you **define** steps and what each depends on, forming a **DAG** (directed acyclic graph). An **orchestrator** reads the definition, computes a valid order (a topological sort), runs each step, **retries** failures up to a limit, and records a status per step. Python\'s `graphlib.TopologicalSorter` can compute the order. Dedicated **workflow engines** such as Apache Airflow or Temporal add scheduling, persistence, dashboards and distributed workers.',
    why: 'Separating the definition from the runner means retries, logging and ordering are written once and reused, instead of being copied into every workflow by hand.',
    analogy: 'A conductor with a score: the score says which parts come after which, and the conductor makes sure each section starts at the right moment and recovers if someone misses a cue.',
    steps: [
      S('Definition', 'DEFINE', 'Four steps and their dependencies: fetch, then clean, then stats, then report. The definition says nothing about retries or order of execution.', {
        ents: {
          a: doc(...xy(-360, 0), { label: 'fetch', color: 'blue' }),
          b: doc(...xy(-120, 0), { label: 'clean', color: 'blue' }),
          c: doc(...xy(120, 0), { label: 'stats', color: 'blue' }),
          d: doc(...xy(360, 0), { label: 'report', color: 'blue' }),
        },
        links: { ab: ln('a', 'b'), bc: ln('b', 'c'), cd: ln('c', 'd') },
      }, { hud: [['Steps', '4']] }),
      S('Retry on failure', 'RETRY', 'The first fetch times out. The orchestrator retries it, the second attempt succeeds, and the run continues.', {
        ents: {
          a: doc(...xy(-360, 0), { label: 'fetch: retry 1', color: 'yellow' }),
          o: srv(...xy(-360, -200), { label: 'orchestrator', color: 'dark' }),
        },
        links: { oa: ln('o', 'a') },
      }, { hud: [['Attempts', '2']], events: [pk('oa', 'retry', { c: 'request' })] }),
      S('Statuses', 'STATUS', 'Every step ends with a status and attempt count, which a dashboard or log can show.', {
        ents: {
          a: null, b: null, c: null, d: null, o: null,
          t: tbl(0, 0, ['step', 'status', 'attempts'], [['fetch', 'ok', '2'], ['clean', 'ok', '1'], ['stats', 'ok', '1'], ['report', 'ok', '1']], { title: 'run summary', hl: { r: 0 } }),
        },
      }, { hud: [['Run', 'done']] }),
      S('Engines', 'ENGINES', 'A small in-process runner is enough for a few steps. Workflow engines add schedules, persistence across restarts, distributed workers and a UI.', {
        ents: {
          t: null,
          k: card(0, 0, 'Consider a workflow engine when', ['runs take minutes to days', 'steps must survive restarts', 'many workflows run on schedules', 'you need a UI for run history'], { tone: 'blue' }),
        },
      }, { hud: [['Examples', 'Airflow, Temporal']] }),
    ],
    examples: [
      'A nightly pipeline that fetches documents, chunks them, embeds them and updates a vector index.',
      'An evaluation run that generates answers, grades them and writes a report.',
      'A content pipeline where research, drafting and review are separate steps.',
    ],
    code: { lang: 'python', title: 'a tiny orchestrator with dependency order and retries', src: `
# Workflow orchestration: a small engine runs steps from a definition, in dependency order, with retries.
from graphlib import TopologicalSorter

calls = {"fetch": 0}
def fetch(ctx):
    calls["fetch"] += 1
    if calls["fetch"] == 1: raise TimeoutError("source slow")   # fails once, then works
    return [3, 5, 8]
def clean(ctx):  return [x for x in ctx["fetch"] if x > 3]
def stats(ctx):  return sum(ctx["clean"]) / len(ctx["clean"])
def report(ctx): return f"mean of cleaned values = {ctx['stats']}"

STEPS = {"fetch": (fetch, []), "clean": (clean, ["fetch"]), "stats": (stats, ["clean"]), "report": (report, ["stats"])}

def run(steps, max_retries=2):
    order = TopologicalSorter({k: deps for k, (_, deps) in steps.items()}).static_order()
    ctx = {}
    for name in order:
        fn = steps[name][0]
        for attempt in range(1, max_retries + 2):
            try:
                ctx[name] = fn(ctx); print(f"{name:<7} ok (attempt {attempt})"); break
            except Exception as e:
                print(f"{name:<7} failed: {e}")
        else:
            return "failed", ctx
    return "done", ctx

status, ctx = run(STEPS)
print(status, "|", ctx["report"])`, caption: 'Output: fetch fails once and succeeds on the retry, the other steps run once, and the report shows a mean of 6.5. The failure is simulated.' },
    details: [
      'Make steps idempotent (safe to run twice), because retries will sometimes repeat work.',
      'Set a timeout on each step, not only a retry count.',
      'Store the definition in version control so you can see when the workflow changed.',
    ],
    myths: [
      ['"Orchestration needs a big platform."', 'A few steps can be orchestrated with a small, tested runner; adopt an engine when you need its features.'],
      ['"Retries fix all failures."', 'Retries help with temporary errors. Bad input fails again and needs a different fix.'],
    ],
    recap: ['Define steps and dependencies.', 'Run in topological order.', 'Retries, timeouts and statuses live in the runner.'],
    quiz: [
      Q('What does a topological sort give you?', ['A random order', 'An order where every step runs after the steps it depends on', 'The fastest model', 'A retry count'], 1, 'A topological order respects every dependency in the graph.'),
      Q('Why should retried steps be idempotent?', ['To use more tokens', 'Because a retry may repeat work, and repeating must not cause harm', 'So they run in parallel', 'It is required by Python'], 1, 'Idempotent steps give the same result when run again, so retries are safe.'),
    ],
    refs: ['py-graphlib', 'airflow-docs', 'temporal-workflow-exec', 'aws-backoff'],
  },
  {
    id: 'p12-2-human-in-the-loop', minutes: 8, level: 'Intermediate', status: 'evolving',
    summary: 'Human-in-the-loop means pausing an agent or workflow at chosen points so a person can approve, edit or reject an action. Risk rules decide which actions need a person.',
    keywords: ['human-in-the-loop', 'approval', 'risk', 'permissions', 'review', 'escalation'],
    goals: ['Decide which actions need approval', 'Pause and resume a run around a decision', 'Record who approved what', 'Keep approval requests manageable'],
    what: '**Human-in-the-loop (HITL)** adds people at the points where mistakes are costly. A **risk rule** classifies each proposed action: low-risk actions (reading data) run automatically, while high-risk actions (refunds, deletions, messages to outsiders) **pause** and wait for a person to **approve**, **edit** or **reject**. The run saves its state while waiting, so it can resume later. Every decision is **logged** with who made it. Agent frameworks, including the Claude Agent SDK, provide permission modes and hooks for this.',
    why: 'Agents can act quickly and wrongly. A human check on the few actions that cannot be undone gives most of the safety at a small cost in speed.',
    analogy: 'A junior employee can look up any order alone, but needs a manager\'s signature before issuing a large refund.',
    steps: [
      S('Risk levels', 'RISK', 'Each action has a risk level. Reading an order is low, sending an email is medium, issuing a refund is high.', {
        ents: {
          t: tbl(0, 0, ['action', 'risk', 'rule'], [['read_order', 'low', 'auto'], ['send_email', 'medium', 'auto to own domain'], ['issue_refund', 'high', 'always ask']], { title: 'policy' }),
        },
      }, { hud: [['Levels', '3']] }),
      S('Pause for approval', 'PAUSE', 'The agent proposes a refund. The run pauses, saves its state and sends an approval request to a person.', {
        ents: {
          t: null,
          a: bot(...xy(-300, 0), { label: 'agent', color: 'purple' }),
          q: que(...xy(0, 0), { label: 'approval queue', color: 'yellow' }),
          h: usr(...xy(300, 0), { label: 'approver', color: 'blue' }),
        },
        links: { aq: ln('a', 'q'), qh: ln('q', 'h') },
      }, { hud: [['Run', 'waiting']], events: [pk('aq', 'refund 30', { c: 'request' }), pk('qh', 'review', { c: 'message' })] }),
      S('Decision', 'DECIDE', 'The approver accepts the 30 refund and rejects the 400 refund. The run resumes with each decision, and both are logged.', {
        ents: {
          a: null, q: null, h: null,
          t: tbl(0, 0, ['action', 'decision', 'by'], [['read_order A1001', 'auto', 'policy'], ['send_email pat@example.com', 'auto', 'policy'], ['issue_refund 30', 'approve', 'approver'], ['issue_refund 400', 'reject', 'approver']], { title: 'decision log', hl: { r: 3 } }),
        },
      }, { hud: [['Logged', '4 decisions']] }),
      S('Avoid fatigue', 'FATIGUE', 'If people are asked about everything they start approving without reading. Ask only for actions that are risky or irreversible, and show the exact action and its effect.', {
        ents: {
          t: null,
          k: card(0, 0, 'A good approval request shows', ['the exact action and arguments', 'why the agent wants it', 'what changes if approved', 'approve, edit and reject options'], { tone: 'amber' }),
        },
      }, { hud: [['Ask for', 'risky actions only']] }),
    ],
    examples: [
      'A coding agent that asks before running shell commands outside the project folder.',
      'An email assistant that drafts replies but needs a click before sending.',
      'A finance workflow where payments above a limit need a second person.',
    ],
    code: { lang: 'python', title: 'risk rules and an approval step', src: `
# Human-in-the-loop: risky actions pause for approval; safe ones run automatically.
RISK = {"read_order": "low", "send_email": "medium", "issue_refund": "high"}

def needs_approval(action, args):
    if RISK[action] == "high": return True
    if action == "send_email" and not args["to"].endswith("@example.com"): return True
    return False

def run(actions, approver):
    for action, args in actions:
        if needs_approval(action, args):
            decision = approver(action, args)        # a person decides; here a scripted stand-in
            print(f"{action:<13} {args} -> waiting for approval -> {decision}")
            if decision != "approve": continue
        else:
            print(f"{action:<13} {args} -> auto")
        # the real tool call would run here

def approver(action, args):
    return "approve" if args.get("amount", 0) <= 50 else "reject"

run([("read_order", {"id": "A1001"}),
     ("send_email", {"to": "pat@example.com"}),
     ("issue_refund", {"id": "A1001", "amount": 30}),
     ("issue_refund", {"id": "A1002", "amount": 400})], approver)`, caption: 'Output: two actions run automatically, one refund is approved and one is rejected. The approver is a scripted function standing in for a person clicking a button.' },
    details: [
      'Approval must happen outside the model: the model can propose, but code enforces the pause.',
      'Set a timeout for waiting runs and decide what happens if nobody answers.',
      'Frameworks are adding richer approval features quickly; check current docs for yours.',
    ],
    myths: [
      ['"Asking the model to be careful is enough."', 'Instructions help, but only code that blocks the action guarantees the pause.'],
      ['"More approvals means more safety."', 'Too many requests cause rubber-stamping. Focus approvals on high-risk actions.'],
    ],
    recap: ['Classify actions by risk.', 'Pause, save state, ask a person.', 'Log every decision.'],
    quiz: [
      Q('Where should the approval rule be enforced?', ['In the prompt only', 'In code that runs before the tool executes', 'In the model weights', 'Nowhere'], 1, 'Code that sits between the model and the tool can reliably block or pause actions.'),
      Q('What is approval fatigue?', ['A model error', 'People approving without reading because they are asked too often', 'A rate limit', 'A database lock'], 1, 'Too many requests lead to careless approvals, so ask only when it matters.'),
    ],
    refs: ['anthropic-building-agents', 'agent-sdk-permissions', 'agent-sdk-hooks', 'owasp-llm-top10'],
  },
  {
    id: 'p12-2-long-running-workflows', minutes: 9, level: 'Advanced',
    summary: 'Long-running workflows last minutes to days. They must split work into small units, save progress after each unit, and resume after crashes, restarts or waits for people.',
    keywords: ['long-running', 'durable execution', 'resume', 'idempotency', 'background jobs', 'atomic write'],
    goals: ['Spot what breaks in long runs', 'Split work into resumable units', 'Save progress safely', 'Resume without repeating work'],
    what: 'Some workflows take a long time: processing thousands of documents, waiting a day for approval, or running a research task for an hour. Over that time, **processes crash**, servers **restart** and deploys happen. A long-running workflow survives by splitting work into **units**, **saving progress** after each unit, and **resuming** from the saved state on restart. Saves must be **atomic** (all or nothing), and units should be **idempotent**. Systems built around this idea are often described as providing **durable execution**.',
    why: 'Without saved progress, a crash near the end of a long run throws away all the work and money spent so far, and users see the task fail for reasons unrelated to it.',
    analogy: 'Writing a long book: you save after every chapter, so a power cut costs you minutes, not months.',
    steps: [
      S('Units of work', 'UNITS', 'Six documents are processed one at a time. Each one is a unit that can be done, saved and skipped on restart.', {
        ents: {
          k: toks(0, 0, [{ t: 'doc-1', c: 'b' }, { t: 'doc-2', c: 'b' }, { t: 'doc-3', c: 'b' }, { t: 'doc-4', c: 'b' }, { t: 'doc-5', c: 'b' }, { t: 'doc-6', c: 'b' }], { title: 'work queue' }),
        },
      }, { hud: [['Units', '6']] }),
      S('Crash', 'CRASH', 'After four documents, the worker crashes. Progress was saved after each one, so the four results are safe on disk.', {
        ents: {
          k: toks(0, 0, [{ t: 'doc-1', c: 'g' }, { t: 'doc-2', c: 'g' }, { t: 'doc-3', c: 'g' }, { t: 'doc-4', c: 'g' }, { t: 'doc-5', c: 'r' }, { t: 'doc-6', c: 'k' }], { title: 'saved: 4 done' }),
        },
      }, { hud: [['Worker', 'crashed']] }),
      S('Resume', 'RESUME', 'A new worker loads the saved state, skips the finished units and processes only doc-5 and doc-6.', {
        ents: {
          k: null,
          s: db(...xy(-250, 0), { label: 'run.json', color: 'store' }),
          w: srv(...xy(150, 0), { label: 'new worker', color: 'dark' }),
        },
        links: { sw: ln('s', 'w') },
      }, { hud: [['Processed', '6, none twice']], events: [pk('sw', 'done: 4', { c: 'message' })] }),
      S('Safe saves', 'ATOMIC', 'Write the new state to a temporary file, then swap it into place in one step. A crash during the write never leaves a half-written state file.', {
        ents: {
          s: null, w: null,
          k: card(0, 0, 'Rules for long runs', ['save after every unit', 'atomic writes (write temp, then replace)', 'idempotent units', 'a status field: running, waiting, done, failed'], { tone: 'green' }),
        },
      }, { hud: [['Write', 'atomic']] }),
    ],
    examples: [
      'Embedding a large document collection overnight in resumable batches.',
      'A research agent that runs for an hour and can resume after a deploy.',
      'An onboarding workflow that waits days for a signed form.',
    ],
    code: { lang: 'python', title: 'crash and resume with saved progress', src: `
# Long-running workflow: work is split into resumable units, progress is saved, and the run survives a crash.
import json, os, tempfile

STATE = os.path.join(tempfile.mkdtemp(), "run.json")
DOCS = [f"doc-{i}" for i in range(1, 7)]

def load():
    if os.path.exists(STATE):
        with open(STATE) as f: return json.load(f)
    return {"done": [], "status": "running"}

def save(state):
    tmp = STATE + ".tmp"
    with open(tmp, "w") as f: json.dump(state, f)
    os.replace(tmp, STATE)                      # atomic swap: never a half-written file

def worker(crash_after=None):
    state = load()
    for i, doc in enumerate(d for d in DOCS if d not in state["done"]):
        if crash_after is not None and i == crash_after:
            raise SystemExit("worker crashed")
        state["done"].append(doc); save(state)   # save after every unit
    state["status"] = "done"; save(state)
    return state

try:
    worker(crash_after=4)
except SystemExit as e:
    print(e, "| saved progress:", load()["done"])
final = worker()                                  # restart picks up where it stopped
print("resumed and finished:", final["status"], "| processed", len(final["done"]), "docs, none twice")`, caption: 'Output: the worker crashes after four documents, then a restart finishes the remaining two. The crash is simulated; the state file lives in a temporary folder.' },
    details: [
      'os.replace swaps a file in one step on the same file system, which is what makes the save atomic.',
      'Long runs should report progress so users know the task is alive.',
      'Durable execution engines such as Temporal handle saving and replay for you, at the cost of learning their model.',
    ],
    myths: [
      ['"Our servers do not crash."', 'Deploys, scaling and restarts end processes routinely. Plan for it.'],
      ['"Saving once at the end is enough."', 'Then any interruption loses everything. Save after each unit.'],
    ],
    recap: ['Split into units.', 'Save after each one, atomically.', 'Resume and skip finished work.'],
    quiz: [
      Q('Why write to a temporary file and then replace?', ['It is faster', 'So a crash never leaves a half-written state file', 'To use less disk', 'To encrypt the file'], 1, 'The replace is a single step, so the state file is either the old version or the new one.'),
      Q('After a crash, what should a resumed run do?', ['Start from the beginning', 'Load saved state and skip finished units', 'Delete the state', 'Ask the model what happened'], 1, 'Resuming from saved progress avoids repeating work and cost.'),
    ],
    refs: ['temporal-workflow-exec', 'py-os', 'py-json', 'langgraph-persistence'],
  },
  {
    id: 'p12-2-state-persistence', minutes: 8, level: 'Intermediate',
    summary: 'State persistence stores a run\'s state outside the process, usually in a database, so any worker can load it, people can inspect it, and queries can find runs by status.',
    keywords: ['state persistence', 'database', 'sqlite', 'upsert', 'run state', 'serialization'],
    goals: ['Choose what state to persist', 'Store it in a database with a run id', 'Query runs by status', 'Version the state format'],
    what: 'In memory, a run\'s state disappears when the process ends. **Persisting** it means writing it to durable storage, usually a **database table** keyed by **run id**. A common shape is a few indexed columns (run id, status, updated time) plus the full state as **JSON**. An **upsert** (insert or update) saves the latest version. Because status is a column, you can **query** for runs that are waiting for approval or have failed. Add a **schema version** field so old saved states can still be read after the code changes.',
    why: 'Persisted state lets runs move between workers, survive restarts, appear in dashboards and be audited later. In-memory state allows none of that.',
    analogy: 'A hospital chart kept at the nurses\' station instead of in one doctor\'s head: any doctor on shift can read it and continue care.',
    steps: [
      S('Run row', 'ROW', 'Each run is one row: run id, status, the state as JSON, and a version that goes up with every save.', {
        ents: {
          t: tbl(0, 0, ['run_id', 'status', 'state', 'version'], [['run-7', 'running', '{goal, step: 1, messages: 2}', '1']], { title: 'runs table' }),
        },
      }, { hud: [['Rows', '1']] }),
      S('Upsert', 'UPSERT', 'Later the run reaches an approval step. The same row is updated in place with the new status and state.', {
        ents: {
          t: null,
          w: srv(...xy(-250, 0), { label: 'worker', color: 'dark' }),
          d: db(...xy(200, 0), { label: 'runs table', color: 'store' }),
        },
        links: { wd: ln('w', 'd') },
      }, { hud: [['Version', '2']], events: [pk('wd', 'upsert run-7', { c: 'request' })] }),
      S('Query by status', 'QUERY', 'Because status is its own column, an approvals page can list every run waiting for a person with one query.', {
        ents: {
          w: null, d: null,
          t: tbl(0, 0, ['run_id', 'status', 'step', 'version'], [['run-7', 'waiting_for_approval', '3', '2']], { title: 'WHERE status = waiting_for_approval' }),
        },
      }, { hud: [['Waiting', '1 run']] }),
      S('What to store', 'CHOOSE', 'Store what you need to resume and to audit. Large files go to object storage with a link in the state. Never store secrets in run state.', {
        ents: {
          t: null,
          k: card(0, 0, 'Persist', ['goal, step, status, counters', 'messages or a summary of them', 'tool results needed to continue', 'schema version of the state'], { tone: 'blue' }),
        },
      }, { hud: [['Secrets', 'never']] }),
    ],
    examples: [
      'An approvals dashboard that lists every agent run waiting for a person.',
      'A support bot whose conversations continue across devices.',
      'Auditing a failed run a week later from its saved state.',
    ],
    code: { lang: 'python', title: 'saving and querying run state in SQLite', src: `
# State persistence: store run state in SQLite so any process can load it later.
import sqlite3, json

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE runs (run_id TEXT PRIMARY KEY, status TEXT, state TEXT, updated INTEGER)")

def save(run_id, status, state, version):
    db.execute("INSERT INTO runs VALUES (?,?,?,?) ON CONFLICT(run_id) DO UPDATE SET status=excluded.status, state=excluded.state, updated=excluded.updated",
               (run_id, status, json.dumps(state), version))
    db.commit()

def load(run_id):
    row = db.execute("SELECT status, state, updated FROM runs WHERE run_id=?", (run_id,)).fetchone()
    return None if row is None else {"status": row[0], "state": json.loads(row[1]), "version": row[2]}

save("run-7", "running", {"goal": "weekly report", "step": 1, "messages": 2}, 1)
save("run-7", "waiting_for_approval", {"goal": "weekly report", "step": 3, "messages": 6}, 2)
print(load("run-7"))
waiting = db.execute("SELECT run_id FROM runs WHERE status='waiting_for_approval'").fetchall()
print("runs waiting for a person:", [r[0] for r in waiting])`, caption: 'Output: the latest saved state for run-7 and the list of runs waiting for approval. The database is in memory for the demo; use a file or a server database in practice.' },
    details: [
      'SQLite supports ON CONFLICT ... DO UPDATE for upserts; PostgreSQL has the same syntax.',
      'Use the version column for optimistic locking so two workers do not overwrite each other.',
      'Keep state JSON small; trim or summarise long message histories.',
    ],
    myths: [
      ['"A cache is persistence."', 'Caches may drop data at any time. Use durable storage for state you need.'],
      ['"Store everything just in case."', 'Large state is slow and risky. Store what you need to resume and audit.'],
    ],
    recap: ['One row per run, keyed by id.', 'Status as a column for queries.', 'Version the state format.'],
    quiz: [
      Q('Why keep status in its own column instead of only inside the JSON?', ['To save space', 'So you can query and index runs by status easily', 'Databases require it', 'To hide it'], 1, 'Columns can be indexed and filtered, which makes dashboards and queues simple.'),
      Q('What does an upsert do?', ['Deletes a row', 'Inserts a row, or updates it if the key exists', 'Creates a table', 'Backs up the database'], 1, 'Upserts save the latest state under the same run id.'),
    ],
    refs: ['py-sqlite3', 'py-json', 'agent-sdk-sessions', 'langgraph-persistence'],
  },
  {
    id: 'p12-2-checkpointing', minutes: 8, level: 'Intermediate',
    summary: 'Checkpointing saves a snapshot of state after each step, keeping a history. You can resume from the latest checkpoint, inspect any earlier one, or roll back to before a bad step.',
    keywords: ['checkpoint', 'snapshot', 'rollback', 'resume', 'time travel', 'deep copy'],
    goals: ['Explain checkpoints versus a single saved state', 'Save a snapshot after each step', 'Roll back to an earlier checkpoint', 'Manage checkpoint storage'],
    what: 'Persisting state keeps the **latest** version. **Checkpointing** keeps a **history**: a snapshot after every step. With checkpoints you can **resume** from the latest one, **inspect** what the agent knew at step 2, or **roll back** to step 2 when step 3 went wrong and try again with a fix. Each snapshot must be a real copy, not a reference to the live state, or later changes will alter old checkpoints. Some agent frameworks, such as LangGraph, build checkpointing in, keyed by a thread or run id.',
    why: 'Agents make mistakes mid-run. Rolling back to a good checkpoint is cheaper and safer than starting over, and step-by-step history makes debugging much easier.',
    analogy: 'Save points in a long video game: you can load the latest one after a power cut, or go back to an earlier one after a bad decision.',
    steps: [
      S('Snapshot per step', 'SAVE', 'After each step, a deep copy of the state is stored with its step number.', {
        ents: {
          k: toks(0, 0, [{ t: '1: searched docs', c: 'g' }, { t: '2: drafted answer', c: 'g' }, { t: '3: wrong tool: deleted draft', c: 'r' }], { title: 'checkpoints', maxW: 1 }),
        },
      }, { hud: [['Checkpoints', '3']] }),
      S('Roll back', 'ROLLBACK', 'Step 3 used the wrong tool. Loading checkpoint 2 restores the state from before the mistake.', {
        ents: {
          k: toks(0, 0, [{ t: '1: searched docs', c: 'g' }, { t: '2: drafted answer', c: 'b' }, { t: '3: wrong tool: deleted draft', c: 'k' }], { title: 'load checkpoint 2', maxW: 1 }),
        },
      }, { hud: [['Current', 'step 2']] }),
      S('Continue', 'BRANCH', 'The run continues from checkpoint 2 with a revised answer saved as checkpoint 4. History is kept, so the mistake stays visible for debugging.', {
        ents: {
          k: toks(0, 0, [{ t: '1', c: 'g' }, { t: '2', c: 'g' }, { t: '3 (abandoned)', c: 'k' }, { t: '4: revised answer', c: 'g' }], { title: 'history' }),
        },
      }, { hud: [['History', '4 kept']] }),
      S('Storage', 'STORAGE', 'Checkpoints add up. Keep recent ones in full, prune old runs, and note that rollback restores state but not side effects already done in the outside world.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['concern', 'practice'], [['size', 'prune old runs, store diffs if large'], ['copies', 'deep copy, never a live reference'], ['side effects', 'rollback cannot unsend an email'], ['privacy', 'checkpoints contain user data']], { title: 'checkpoint hygiene' }),
        },
      }, { hud: [['Side effects', 'not undone']] }),
    ],
    examples: [
      'Debugging an agent by replaying its state at each step.',
      'Letting a user edit the agent\'s plan at step 2 and continue from there.',
      'Resuming a long run from the latest checkpoint after a deploy.',
    ],
    code: { lang: 'python', title: 'snapshots, rollback and history', src: `
# Checkpointing: snapshot state after each step so you can resume, inspect or roll back.
import copy

class Checkpointer:
    def __init__(self): self.snaps = []
    def save(self, step, state): self.snaps.append((step, copy.deepcopy(state)))
    def latest(self): return self.snaps[-1]
    def at(self, step): return next(copy.deepcopy(s) for n, s in self.snaps if n == step)

cp = Checkpointer()
state = {"notes": []}
for step, note in enumerate(["searched docs", "drafted answer", "wrong tool: deleted draft"], start=1):
    state["notes"].append(note)
    cp.save(step, state)

print("latest:", cp.latest())
state = cp.at(2)                                  # roll back to before the bad step
print("rolled back to step 2:", state)
state["notes"].append("revised answer"); cp.save(4, state)
print("history kept:", [n for n, _ in cp.snaps])`, caption: 'Output: the latest checkpoint, the state after rolling back to step 2, and the kept history [1, 2, 3, 4]. copy.deepcopy makes each snapshot independent.' },
    details: [
      'A shallow copy would share the notes list, so later changes would alter old checkpoints.',
      'Rollback restores data only. External actions (payments, emails) need their own compensation steps.',
      'Treat checkpoint storage like any store of user data: access control and retention limits.',
    ],
    myths: [
      ['"Rollback undoes everything."', 'It restores saved state. Actions already taken outside the system stay done.'],
      ['"Saving the latest state is the same as checkpointing."', 'Checkpointing keeps history, which enables rollback and step-by-step debugging.'],
    ],
    recap: ['Snapshot after every step.', 'Resume, inspect or roll back.', 'Deep copies, pruning, and care with side effects.'],
    quiz: [
      Q('Why use a deep copy for each checkpoint?', ['It is smaller', 'So later changes to live state do not alter saved checkpoints', 'It is required by JSON', 'To encrypt it'], 1, 'Without a deep copy, nested objects are shared and old snapshots change too.'),
      Q('What can rollback not undo?', ['Saved notes', 'An email already sent', 'A step counter', 'A plan'], 1, 'External side effects stay done; rollback only restores stored state.'),
    ],
    refs: ['langgraph-persistence', 'py-copy', 'agent-sdk-sessions'],
  },
  {
    id: 'p12-2-agent-reliability', minutes: 9, level: 'Advanced', status: 'evolving',
    summary: 'Agent reliability is how often an agent completes a task correctly across many runs. Because models are non-deterministic, you measure success rates, then improve them with simpler designs, validation, retries and limits.',
    keywords: ['reliability', 'success rate', 'non-determinism', 'retries', 'evaluation', 'compounding errors'],
    goals: ['Measure reliability as a rate over many runs', 'Understand why multi-step tasks fail more', 'Apply practical reliability techniques', 'Track reliability over time'],
    what: 'A single successful demo says little: models are **non-deterministic**, so the same task can pass one time and fail the next. **Reliability** is measured as a **success rate** over many runs of a fixed task set. Errors **compound**: if each of 5 steps succeeds 95% of the time, all five succeed only about 77% of the time (0.95 to the power 5). Common improvements: fewer steps, **validation** of every tool call and output, **retries** for temporary failures, clear **stop conditions**, checkpoints, and human review for risky actions.',
    why: 'Users judge an agent by how often it works, not by its best run. Measuring rates shows where to invest and catches regressions when prompts or models change.',
    analogy: 'A basketball player is judged by free-throw percentage over a season, not by one perfect shot.',
    steps: [
      S('Many runs', 'RATE', 'Each task is run 200 times. Simple lookups almost always succeed; multi-step reports fail far more often.', {
        ents: {
          k: bars(0, 0, [{ l: 'lookup', v: 94, vl: '94%', c: 'g' }, { l: 'refund', v: 78, vl: '78%', c: 'o' }, { l: 'multi-step report', v: 57, vl: '57%', c: 'r' }], { title: 'success rate, no retries (simulated)', max: 100 }),
        },
      }, { hud: [['Runs', '200 per task']] }),
      S('Compounding', 'COMPOUND', 'Errors multiply across steps. Five steps at 95% each give about 77% end to end. Ten steps give about 60%.', {
        ents: {
          k: bars(0, 0, [{ l: '1 step', v: 95, vl: '95%', c: 'g' }, { l: '5 steps', v: 77, vl: '77%', c: 'o' }, { l: '10 steps', v: 60, vl: '60%', c: 'r' }], { title: 'each step 95% reliable', max: 100 }),
        },
      }, { hud: [['Rule', 'p to the power n']] }),
      S('One retry', 'RETRY', 'With one retry for failed attempts, the same simulated tasks reach 99%, 96% and 82%. Retries help temporary failures but double the cost of failed attempts.', {
        ents: {
          k: bars(0, 0, [{ l: 'lookup', v: 99, vl: '99%', c: 'g' }, { l: 'refund', v: 96, vl: '96%', c: 'g' }, { l: 'multi-step report', v: 82, vl: '82%', c: 'o' }], { title: 'success rate, 1 retry (simulated)', max: 100 }),
        },
      }, { hud: [['Retries', '1']] }),
      S('Toolkit', 'TOOLKIT', 'Retries are one tool among several. Simpler designs and validation usually give the largest, cheapest gains.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['technique', 'helps with'], [['fewer, simpler steps', 'compounding errors'], ['validate tool inputs and outputs', 'bad arguments, bad data'], ['retries with back-off', 'temporary failures'], ['checkpoints', 'crashes mid-run'], ['eval suite in CI', 'regressions after changes']], { title: 'reliability techniques' }),
        },
      }, { hud: [['Measure', 'before and after']] }),
    ],
    examples: [
      'Running a 50-task agent eval on every prompt change and blocking merges if success drops.',
      'Splitting a 12-step agent into a workflow plus a small agent to cut compounding errors.',
      'Tracking the weekly success rate of production runs on a dashboard.',
    ],
    code: { lang: 'python', title: 'measuring success rates with and without a retry', src: `
# Agent reliability: run the same tasks many times and measure success rate, not one lucky run.
import random

def flaky_agent(task, rng, retries):
    for attempt in range(retries + 1):
        if rng.random() > task["fail_rate"]:     # stands in for a non-deterministic model run
            return True
    return False

TASKS = [{"name": "lookup", "fail_rate": 0.05}, {"name": "refund", "fail_rate": 0.2}, {"name": "multi-step report", "fail_rate": 0.4}]
rng = random.Random(7)
for retries in (0, 1):
    print(f"retries={retries}")
    for t in TASKS:
        ok = sum(flaky_agent(t, rng, retries) for _ in range(200))
        print(f"  {t['name']:<18} {ok/200:.0%} of 200 runs")`, caption: 'Output: success rates over 200 simulated runs per task, with 0 and 1 retries. The failure rates are made up; a fixed random seed makes the output repeatable.' },
    details: [
      'Retries only help when failures are independent. A task the agent cannot do will fail every time.',
      'Report rates with the number of runs, since small samples give noisy numbers.',
      'Agent evaluation practice is changing quickly; check current guidance from model providers.',
    ],
    myths: [
      ['"It worked in the demo, so it is reliable."', 'One run is a sample of one. Measure over many runs.'],
      ['"Retries fix reliability."', 'They help temporary failures but cost more and cannot fix systematic errors.'],
    ],
    recap: ['Reliability is a rate over many runs.', 'Errors compound across steps.', 'Simplify, validate, retry, measure.'],
    quiz: [
      Q('Each of 3 steps succeeds 90% of the time. About how often does the whole task succeed?', ['90%', 'About 73%', '30%', '100%'], 1, '0.9 x 0.9 x 0.9 is about 0.73, so roughly 73% of runs succeed end to end.'),
      Q('Which failures do retries help most?', ['Systematic errors in the prompt', 'Temporary, independent failures', 'Missing tools', 'Wrong goals'], 1, 'If a failure is random and temporary, trying again often succeeds.'),
    ],
    refs: ['anthropic-building-agents', 'anthropic-eval-stats', 'aws-backoff', 'claude-errors'],
  },
];
