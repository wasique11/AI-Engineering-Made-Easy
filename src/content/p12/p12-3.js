// Phase 12, section 3: Agent Frameworks
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, shield, cld } from '../../engine/kit.js';

export default [
  {
    id: 'p12-3-agent-framework-fundamentals', minutes: 9, level: 'Intermediate', status: 'evolving',
    summary: 'An agent framework packages the parts every agent needs: a tool registry, the decide-act-observe loop, memory, hooks and tracing. Understanding those parts lets you judge any framework and know when plain code is enough.',
    keywords: ['agent framework', 'tool registry', 'hooks', 'abstraction', 'SDK', 'build vs buy'],
    goals: ['List what agent frameworks provide', 'See how a framework maps to the agent parts you already know', 'Weigh a framework against plain code', 'Evaluate a framework with clear questions'],
    what: 'An **agent framework** is a library that provides the common parts of an agent so you do not write them each time: a **tool registry** (often a decorator that turns a function into a tool with a schema), the **agent loop** with limits, **memory** or session storage, **hooks** that run before or after tool calls, and **tracing**. Examples include the Claude Agent SDK, LangGraph and the OpenAI Agents SDK. Frameworks save time but add **abstraction**: when something goes wrong you must understand what the framework sends to the model. Many teams start with direct API calls and adopt a framework when its features clearly pay off.',
    why: 'New frameworks appear constantly. Knowing the underlying parts lets you choose one on its merits, debug it when it misbehaves, and avoid adopting one you do not need.',
    analogy: 'A web framework gives you routing, sessions and templates so you do not build them yourself, but you still need to know how HTTP works when a request fails.',
    steps: [
      S('Common parts', 'PARTS', 'Almost every agent framework provides the same five things. The names differ; the jobs are the same.', {
        ents: {
          t: tbl(0, 0, ['part', 'what it does'], [['tool registry', 'turns functions into tools with schemas'], ['agent loop', 'decide, act, observe, with limits'], ['memory / sessions', 'keeps history across turns'], ['hooks', 'run code before or after tool calls'], ['tracing', 'records every step for debugging']], { title: 'what frameworks provide' }),
        },
      }, { hud: [['Parts', '5']] }),
      S('Register a tool', 'REGISTRY', 'A decorator registers get_weather as a tool. The model only ever sees its name and description, never the Python code.', {
        ents: {
          t: null,
          f: doc(...xy(-300, 0), { label: 'get_weather()', color: 'blue' }),
          r: blk(...xy(0, 0), { label: 'tool registry', color: 'orange' }),
          m: bot(...xy(300, 0), { label: 'model', color: 'purple' }),
        },
        links: { fr: ln('f', 'r'), rm: ln('r', 'm') },
      }, { hud: [['Tools', '1']], events: [pk('fr', '@tool', { c: 'request' }), pk('rm', 'name + description', { c: 'message' })] }),
      S('Loop and hook', 'LOOP', 'The framework runs the loop. Before the tool call, a hook logs it; the tool returns 18 C and the model finishes in two steps.', {
        ents: {
          h: shield(...xy(0, -180), { label: 'before_tool hook', color: 'green' }),
        },
        links: { rh: ln('r', 'h') },
      }, { hud: [['Steps', '2'], ['Status', 'done']], events: [pk('rh', 'get_weather(Oslo)', { c: 'request' }), pk('rm', '18 C', { c: 'message' })] }),
      S('Framework or plain code', 'CHOOSE', 'A framework pays off when you need its features. For a single tool call or a fixed workflow, direct API calls are often simpler to run and debug.', {
        ents: {
          f: null, r: null, m: null, h: null,
          t: tbl(0, 0, ['question to ask', 'why it matters'], [['can I see the exact prompt sent?', 'debugging'], ['how are limits and errors handled?', 'cost and reliability'], ['can I swap the model?', 'lock-in'], ['is it maintained and documented?', 'long-term risk']], { title: 'evaluating a framework' }),
        },
      }, { hud: [['Default', 'start simple']] }),
    ],
    examples: [
      'Using an agent SDK to get file editing, shell and web tools without writing them.',
      'Adopting a graph-based framework when a workflow needs checkpoints and human approval.',
      'Staying with direct API calls for a single classification step.',
    ],
    code: { lang: 'python', title: 'a tiny framework built by hand', src: `
# What an agent framework gives you: a tool registry, a loop with limits, and hooks. A tiny version, built by hand.
import json

class MiniFramework:
    def __init__(self, max_steps=5):
        self.tools, self.hooks, self.max_steps = {}, {"before_tool": []}, max_steps

    def tool(self, description):                       # decorator: register a function as a tool
        def wrap(fn):
            self.tools[fn.__name__] = {"fn": fn, "description": description}
            return fn
        return wrap

    def run(self, goal, model):
        history = [("user", goal)]
        for step in range(1, self.max_steps + 1):
            action = model(history, list(self.tools))   # the model sees tool names, not code
            if action["type"] == "final":
                return {"status": "done", "answer": action["text"], "steps": step}
            if any(h(action) is False for h in self.hooks["before_tool"]):
                history.append(("tool", "blocked by hook")); continue
            result = self.tools[action["name"]]["fn"](**action["args"])
            history.append(("tool", json.dumps(result)))
        return {"status": "max_steps", "steps": self.max_steps}

app = MiniFramework()

@app.tool("Get the weather for a city")
def get_weather(city): return {"city": city, "temp_c": 18}

app.hooks["before_tool"].append(lambda a: print(f"hook: about to call {a['name']}({a['args']})"))

def scripted_model(history, tools):                     # stands in for an LLM call
    if history[-1][0] == "tool": return {"type": "final", "text": f"It is {json.loads(history[-1][1])['temp_c']} C."}
    return {"type": "tool", "name": "get_weather", "args": {"city": "Oslo"}}

print("tools:", list(app.tools))
print(app.run("Weather in Oslo?", scripted_model))`, caption: 'Output: the registered tool list, the hook\'s log line, then the run result after two steps. The model is a scripted function, so the run is repeatable offline.' },
    details: [
      'Framework names and features change quickly; check current documentation before choosing.',
      'Whatever framework you use, keep your tool functions plain and testable on their own.',
      'Turn on tracing early: it shows what the framework actually sends to the model.',
    ],
    myths: [
      ['"You need a framework to build an agent."', 'A loop, a few tools and a model API are enough for many agents.'],
      ['"A framework makes the agent smarter."', 'The model makes decisions. A framework organises the code around it.'],
    ],
    recap: ['Frameworks package tools, loop, memory, hooks, tracing.', 'Know the parts underneath.', 'Adopt one when its features pay off.'],
    quiz: [
      Q('What does a tool registry usually do?', ['Trains the model', 'Turns functions into tools with names, descriptions and schemas', 'Stores embeddings', 'Hosts the website'], 1, 'Registering a function gives the model a name, a description and an input schema to call it by.'),
      Q('When is plain code often a better choice than a framework?', ['A long multi-agent system', 'A single model call or a short fixed workflow', 'Never', 'When you need tracing'], 1, 'Simple, fixed flows rarely need the extra abstraction a framework brings.'),
    ],
    refs: ['anthropic-building-agents', 'agent-sdk-overview', 'agent-sdk-hooks', 'claude-define-tools'],
  },
  {
    id: 'p12-3-agent-orchestration', minutes: 9, level: 'Advanced', status: 'evolving',
    summary: 'Agent orchestration coordinates one or more agents on a task. A common pattern is orchestrator-workers: a lead agent splits the task, worker agents handle parts with their own context, and a final step combines the results.',
    keywords: ['orchestration', 'orchestrator-workers', 'subagents', 'synthesis', 'context isolation', 'delegation'],
    goals: ['Describe the orchestrator-workers pattern', 'Explain why workers get their own context', 'Combine worker results', 'Know the cost trade-off'],
    what: 'In **orchestrator-workers**, a lead agent (the **orchestrator**) reads the task and decides the subtasks at run time, unlike a fixed parallel workflow. It hands each subtask to a **worker** (often called a **subagent**) with a focused prompt and its own **context window**, so workers do not fill each other\'s context with irrelevant detail. Workers run, often in parallel, and return short results. A **synthesis** step combines them. Anthropic has described using this pattern in its multi-agent research system, noting that in their measurements multi-agent systems used about 15 times more tokens than chat interactions.',
    why: 'Large tasks overflow one context window and mix unrelated details. Splitting work across workers keeps each context focused, at the price of more tokens and more coordination.',
    analogy: 'An editor plans a magazine issue, assigns articles to writers who research separately, and then edits the pieces into one issue.',
    steps: [
      S('Plan subtasks', 'PLAN', 'The orchestrator reads "Compare vendor A and B" and decides on three subtasks: pricing, security and support.', {
        ents: {
          o: bot(...xy(-300, 0), { label: 'orchestrator', color: 'purple' }),
          k: toks(150, 0, [{ t: 'pricing', c: 'b' }, { t: 'security', c: 'b' }, { t: 'support', c: 'b' }], { title: 'subtasks (chosen at run time)' }),
        },
      }, { hud: [['Subtasks', '3']] }),
      S('Workers', 'DELEGATE', 'Each subtask goes to a worker with a focused prompt and its own context. The workers run in parallel.', {
        ents: {
          k: null,
          w1: bot(...xy(150, -170), { label: 'worker: pricing', color: 'blue' }),
          w2: bot(...xy(150, 0), { label: 'worker: security', color: 'blue' }),
          w3: bot(...xy(150, 170), { label: 'worker: support', color: 'blue' }),
        },
        links: { o1: ln('o', 'w1'), o2: ln('o', 'w2'), o3: ln('o', 'w3') },
      }, { hud: [['Running', '3 workers']], events: [pk('o1', 'pricing', { c: 'request' }), pk('o2', 'security', { c: 'request' }), pk('o3', 'support', { c: 'request' })] }),
      S('Synthesise', 'SYNTHESISE', 'Workers return short findings, not their full working. A synthesis step combines them into one answer.', {
        ents: {
          w1: null, w2: null, w3: null, o: null,
          t: tbl(0, 0, ['subtask', 'finding'], [['pricing', 'Vendor B is 20% cheaper'], ['security', 'both have SOC 2 reports'], ['support', 'Vendor A offers 24/7 support']], { title: 'combined summary' }),
        },
      }, { hud: [['Result', '1 summary']] }),
      S('Trade-offs', 'COST', 'More agents means more tokens, more latency for planning, and more places to fail. Use the pattern when the task is broad and parts are truly separate.', {
        ents: {
          t: null,
          k: card(0, 0, 'Use orchestrator-workers when', ['subtasks are not known in advance', 'parts can be researched separately', 'one context would overflow', 'the task is worth the extra tokens'], { tone: 'violet' }),
        },
      }, { hud: [['Cost', 'higher']] }),
    ],
    examples: [
      'A research agent that sends separate workers to search different sources.',
      'A coding agent that uses subagents to explore different parts of a codebase.',
      'A due-diligence task split into legal, financial and technical reviews.',
    ],
    code: { lang: 'python', title: 'orchestrator, parallel workers and synthesis', src: `
# Orchestrator-workers: an orchestrator splits a task, workers handle parts in parallel, a synthesiser combines them.
import asyncio

def orchestrate(question):                    # stands in for a planning model call
    return [f"{question} :: pricing", f"{question} :: security", f"{question} :: support"]

async def worker(subtask):                    # stands in for a worker agent with its own context
    await asyncio.sleep(0.05)
    topic = subtask.split(" :: ")[1]
    findings = {"pricing": "Vendor B is 20% cheaper", "security": "both have SOC 2 reports", "support": "Vendor A offers 24/7 support"}
    return topic, findings[topic]

def synthesise(results):                      # stands in for a final model call
    return "; ".join(f"{t}: {f}" for t, f in sorted(results))

async def main():
    subtasks = orchestrate("Compare vendor A and B")
    print("subtasks:", [s.split(' :: ')[1] for s in subtasks])
    results = await asyncio.gather(*(worker(s) for s in subtasks))
    print("summary:", synthesise(results))

asyncio.run(main())`, caption: 'Output: the three subtasks and one combined summary. Planning, workers and synthesis are plain functions standing in for model calls; the vendor facts are invented sample data.' },
    details: [
      'Give each worker a clear output format so synthesis is easy and reliable.',
      'Workers should return summaries, not full transcripts, to keep the orchestrator\'s context small.',
      'Multi-agent practice is evolving quickly; measure whether the extra cost improves results for your task.',
    ],
    myths: [
      ['"More agents always give better answers."', 'They help on broad, separable tasks. On tightly linked tasks they add cost and confusion.'],
      ['"Workers share one memory."', 'Usually each worker has its own context; only results flow back.'],
    ],
    recap: ['Orchestrator plans subtasks at run time.', 'Workers have focused, separate contexts.', 'Synthesis combines short results.'],
    quiz: [
      Q('How does orchestrator-workers differ from a fixed parallel workflow?', ['It never uses parallel calls', 'The subtasks are decided at run time by the orchestrator', 'It has no synthesis step', 'It uses no model'], 1, 'In a fixed workflow the branches are coded in advance; an orchestrator chooses them for each task.'),
      Q('Why give each worker its own context?', ['To save money', 'To keep each context focused and avoid overflow', 'Because models require it', 'To hide results'], 1, 'Separate contexts stop unrelated details from crowding out what each worker needs.'),
    ],
    refs: ['anthropic-multi-agent', 'anthropic-building-agents', 'agent-sdk-subagents', 'py-asyncio'],
  },
  {
    id: 'p12-3-tool-integrations', minutes: 9, level: 'Intermediate',
    summary: 'A tool integration wraps an external system, such as a CRM, database or search API, so an agent can use it safely: validated inputs, timeouts, clear error messages and small, relevant results.',
    keywords: ['tool integration', 'API wrapper', 'timeouts', 'error messages', 'least privilege', 'response shaping'],
    goals: ['Wrap an external API as an agent tool', 'Validate inputs before calling out', 'Turn failures into helpful observations', 'Return only what the agent needs'],
    what: 'Agents reach the outside world through **tools** that wrap real systems. A good wrapper does four jobs. It **validates input** before calling out, so a bad id never reaches the API. It sets **timeouts** so one slow service cannot hang the agent. It turns failures into **clear error observations** with a hint, such as "not found: check the id or search by email", which the model can act on. And it **shapes the response**, returning only the fields the agent needs, since raw API responses waste tokens and may leak internal data. Credentials stay in the wrapper, never in the prompt.',
    why: 'Most agent failures in production come from the boundary with other systems. A careful wrapper turns slow, messy APIs into tools the model can use reliably.',
    analogy: 'A receptionist between visitors and a busy office: checks the visitor\'s details first, gives up politely if the person is unavailable, and passes on only the message that matters.',
    steps: [
      S('Wrapper position', 'WRAP', 'The agent never calls the CRM directly. It calls get_customer, which holds the credentials and talks to the CRM.', {
        ents: {
          a: bot(...xy(-330, 0), { label: 'agent', color: 'purple' }),
          w: shield(...xy(0, 0), { label: 'get_customer wrapper', color: 'green' }),
          c: cld(...xy(330, 0), { label: 'CRM API', color: 'blue' }),
        },
        links: { aw: ln('a', 'w'), wc: ln('w', 'c') },
      }, { hud: [['Credentials', 'in wrapper']], events: [pk('aw', 'C-123', { c: 'request' }), pk('wc', 'GET /customers/C-123', { c: 'request' })] }),
      S('Shape the result', 'SHAPE', 'The CRM returns a large record with 5,000 characters of notes and an internal score. The wrapper returns only id, name and plan.', {
        ents: {
          a: null, w: null, c: null,
          t: tbl(0, 0, ['field', 'raw API', 'to agent'], [['id, name, plan', 'yes', 'yes'], ['notes (5,000 chars)', 'yes', 'no'], ['internal_score', 'yes', 'no']], { title: 'response shaping' }),
        },
      }, { hud: [['Fields kept', '3 of 5']] }),
      S('Errors as observations', 'ERRORS', 'Bad input, missing records and timeouts each come back as a short error with a hint the model can act on, never a stack trace.', {
        ents: {
          t: tbl(0, 0, ['input', 'agent sees'], [['C-123', 'id, name, plan'], ['123', 'invalid_input: must look like C-123'], ['C-404', 'not_found: check the id or search by email'], ['C-SLOW', 'timeout: try again later']], { title: 'four calls', hl: { r: 1 } }),
        },
      }, { hud: [['Crashes', '0']] }),
      S('Checklist', 'CHECKLIST', 'The same checklist applies to every integration, whether it is a database, a search API or an internal service.', {
        ents: {
          t: null,
          k: card(0, 0, 'Tool integration checklist', ['validate input before calling out', 'timeout on every external call', 'clear errors with a next step', 'return only needed fields', 'least-privilege credentials'], { tone: 'green' }),
        },
      }, { hud: [['Apply to', 'every tool']] }),
    ],
    examples: [
      'A get_order tool that hides internal warehouse codes from the agent.',
      'A search tool that returns the top 5 results with titles and short snippets only.',
      'A database tool that uses a read-only account and a statement timeout.',
    ],
    code: { lang: 'python', title: 'wrapping a CRM API as a tool', src: `
# Tool integration: wrap an external API so the agent gets validated input, timeouts, clean errors and small results.
import time

def fake_crm_api(customer_id, timeout):       # stands in for an HTTP call to a CRM
    if customer_id == "C-404": raise LookupError("404 not found")
    if customer_id == "C-SLOW": time.sleep(timeout + 0.01); raise TimeoutError("timed out")
    return {"id": customer_id, "name": "Ada Lee", "plan": "pro", "notes": "x" * 5000, "internal_score": 0.82}

def get_customer(customer_id: str) -> dict:
    """Tool the agent sees: look up one customer by id (format C-123)."""
    if not (isinstance(customer_id, str) and customer_id.startswith("C-")):
        return {"error": "invalid_input", "hint": "customer_id must look like C-123"}
    try:
        raw = fake_crm_api(customer_id, timeout=0.05)
    except LookupError:
        return {"error": "not_found", "hint": "check the id or search by email"}
    except TimeoutError:
        return {"error": "timeout", "hint": "try again later"}
    return {"id": raw["id"], "name": raw["name"], "plan": raw["plan"]}   # only fields the agent needs

for cid in ["C-123", "123", "C-404", "C-SLOW"]:
    print(f"{cid:<7} -> {get_customer(cid)}")`, caption: 'Output: one good lookup and three clear errors (invalid input, not found, timeout). fake_crm_api stands in for a real HTTP call; the timeout is simulated with a short sleep.' },
    details: [
      'Write the tool description for the model: what it does, the input format and when to use it.',
      'Use a separate API key per tool or agent, with only the permissions it needs.',
      'Log every external call with its duration and outcome for debugging and cost tracking.',
    ],
    myths: [
      ['"Return the full API response so the model has everything."', 'Extra fields waste tokens, distract the model and can leak private data.'],
      ['"Raise the exception so the agent knows it failed."', 'A short error with a hint is more useful to the model than a stack trace.'],
    ],
    recap: ['Validate, timeout, explain errors, shape results.', 'Credentials stay in the wrapper.', 'Least privilege for every tool.'],
    quiz: [
      Q('Why shape the API response before returning it to the agent?', ['To make it larger', 'To save tokens and avoid exposing fields the agent does not need', 'Because JSON requires it', 'To slow the agent down'], 1, 'Smaller, relevant results cost less, focus the model and reduce data exposure.'),
      Q('What should the agent receive when a record is not found?', ['A stack trace', 'A short error with a hint about what to try next', 'Nothing', 'A made-up record'], 1, 'A clear error plus a next step lets the model recover sensibly.'),
    ],
    refs: ['anthropic-writing-tools', 'claude-define-tools', 'agent-sdk-custom-tools', 'owasp-llm-top10'],
  },
  {
    id: 'p12-3-memory-integration', minutes: 8, level: 'Intermediate', status: 'evolving',
    summary: 'Memory integration connects an agent to short-term memory (recent messages in context) and long-term memory (facts stored outside the model and recalled when relevant), and decides what goes into each prompt.',
    keywords: ['memory integration', 'short-term memory', 'long-term memory', 'recall', 'context building', 'memory tool'],
    goals: ['Separate short-term and long-term memory', 'Recall relevant long-term facts', 'Build a prompt context from both', 'Apply privacy rules to stored memory'],
    what: '**Short-term memory** is the recent conversation, kept in the context window and trimmed or summarised as it grows. **Long-term memory** lives outside the model, in a database, files or a vector store, and holds facts worth keeping across sessions, such as a user\'s device model or preferences. On each turn, the integration **recalls** only the long-term facts relevant to the current question, then **builds the context**: recalled facts, recent messages and the new question. Some model APIs offer a memory tool that lets the model itself read and write memory files.',
    why: 'Without memory the agent forgets everything between turns or sessions. With too much memory the context fills with noise. Integration is about choosing what to include each time.',
    analogy: 'A doctor glances at your chart for the relevant history, listens to what you said in the last few minutes, and does not reread every visit from ten years ago.',
    steps: [
      S('Two stores', 'STORES', 'Recent messages are kept in a short buffer of the last three. Long-term facts are saved separately and kept across sessions.', {
        ents: {
          s: toks(-220, 0, [{ t: 'my wifi drops', c: 'b' }, { t: 'already restarted twice', c: 'b' }, { t: 'it is the one from last year', c: 'b' }], { title: 'short-term (last 3)', maxW: 1 }),
          l: db(...xy(260, 0), { label: 'long-term facts', color: 'store' }),
        },
      }, { hud: [['Recent', '3 kept']] }),
      S('Recall', 'RECALL', 'The question mentions a router. Of three saved facts, only the router model is relevant, so only it is recalled.', {
        ents: {
          s: null, l: null,
          t: tbl(0, 0, ['saved fact', 'relevant to router question?'], [['prefers metric units', 'no'], ['router model is X200', 'yes'], ['billing plan is annual', 'no']], { title: 'recall', hl: { r: 1 } }),
        },
      }, { hud: [['Recalled', '1 of 3']] }),
      S('Build context', 'BUILD', 'The prompt gets the recalled fact, the recent messages and the new question, and nothing else.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'fact: router model is X200', c: 'p' }, { t: 'recent: 3 messages', c: 'b' }, { t: 'question: what should I try next?', c: 'g' }], { title: 'context sent to model', maxW: 1 }),
        },
      }, { hud: [['Context', 'focused']] }),
      S('Memory rules', 'RULES', 'Decide what is saved, who can change it, how long it is kept, and how users can see and delete it. Memory is a target for poisoning, so only trusted sources should write to it.', {
        ents: {
          k: null,
          c: card(0, 0, 'Memory policy', ['save stable facts, not every message', 'trusted writers only', 'expiry for old facts', 'users can view and delete'], { tone: 'amber' }),
        },
      }, { hud: [['Privacy', 'by design']] }),
    ],
    examples: [
      'A support agent that remembers a customer\'s product across conversations.',
      'A coding agent that keeps project notes in a memory file between sessions.',
      'A tutor that recalls which topics a learner struggled with last week.',
    ],
    code: { lang: 'python', title: 'short-term buffer plus long-term recall', src: `
# Memory integration: recent messages stay in context; long-term facts are stored and recalled by relevance.
import re

def words(t): return set(re.findall(r"[a-z0-9]+", t.lower()))

class Memory:
    def __init__(self, keep_recent=3):
        self.recent, self.long_term, self.keep = [], [], keep_recent
    def add_message(self, text):
        self.recent.append(text); self.recent = self.recent[-self.keep:]    # short-term: last N only
    def remember(self, fact): self.long_term.append(fact)                 # long-term: explicit saves
    def recall(self, query, k=1):
        scored = sorted(self.long_term, key=lambda f: len(words(f) & words(query)), reverse=True)
        return [f for f in scored[:k] if words(f) & words(query)]
    def build_context(self, query):
        return {"facts": self.recall(query), "recent": self.recent, "question": query}

m = Memory()
m.remember("User prefers answers in metric units")
m.remember("User's router model is X200")
m.remember("User's billing plan is annual")
for msg in ["hi", "my wifi drops", "already restarted twice", "it is the one from last year"]:
    m.add_message(msg)
print(m.build_context("what should I try next with my router?"))`, caption: 'Output: the built context with one recalled fact and the last three messages. Recall here is word overlap; real systems often use embeddings.' },
    details: [
      'Summarise older messages instead of dropping them when earlier details still matter.',
      'Store where each memory came from, so you can remove facts from an untrusted source.',
      'Memory features in model APIs and frameworks are changing; check current docs.',
    ],
    myths: [
      ['"Put all memory in every prompt."', 'Irrelevant memory costs tokens and can mislead the model. Recall selectively.'],
      ['"The model remembers past sessions by itself."', 'Models are stateless between calls; memory comes from what your system sends.'],
    ],
    recap: ['Short-term: recent messages.', 'Long-term: stored facts, recalled when relevant.', 'Build a focused context each turn.'],
    quiz: [
      Q('Where does long-term memory live?', ['In the model weights', 'Outside the model, in storage that is read back when relevant', 'In the GPU cache', 'Only in the user\'s head'], 1, 'Long-term memory is stored by your system and added to prompts when needed.'),
      Q('Why limit who can write to memory?', ['Speed', 'Untrusted writes can poison future answers', 'It saves disk', 'Models require it'], 1, 'A poisoned memory entry is recalled later and can steer the agent wrongly.'),
    ],
    refs: ['claude-memory-tool', 'anthropic-context-eng', 'memgpt-paper', 'owasp-llm-top10'],
  },
  {
    id: 'p12-3-workflow-management', minutes: 8, level: 'Intermediate',
    summary: 'Workflow management covers the operations side of agent workflows: versioned definitions, a registry of runs, status queries, cancelling, and making sure in-flight runs keep the version they started with.',
    keywords: ['workflow management', 'versioning', 'run registry', 'cancel', 'status', 'operations'],
    goals: ['Version workflow definitions', 'Pin each run to the version it started with', 'List, inspect and cancel runs', 'Plan safe rollouts of new versions'],
    what: 'Once workflows run in production you need to **manage** them. Each workflow **definition** has a **version**; when you ship version 2, runs that started on version 1 keep running on version 1, because changing steps mid-run can break them. A **run registry** records every run with its workflow, version, progress and status, so operators can **list** running jobs, **inspect** a stuck one, and **cancel** runs that are no longer needed. New versions are often rolled out gradually and watched before becoming the default.',
    why: 'Without versions and a registry, a deploy can silently break runs in progress, and nobody can answer simple questions like which runs are stuck right now.',
    analogy: 'An airline changes its boarding procedure from Monday, but flights already in the air finish under the old one, and the operations desk can see the status of every flight.',
    steps: [
      S('Versions', 'VERSIONS', 'The triage workflow has two versions. Version 2 adds a policy check. New runs use the latest version by default.', {
        ents: {
          t: tbl(0, 0, ['workflow', 'version', 'steps'], [['triage', 'v1', 'classify, reply'], ['triage', 'v2 (latest)', 'classify, check_policy, reply']], { title: 'definitions' }),
        },
      }, { hud: [['Latest', 'v2']] }),
      S('Pinned runs', 'PIN', 'run-1 started before v2 shipped, so it finishes on v1. run-2 and run-3 start on v2.', {
        ents: {
          t: null,
          r1: doc(...xy(-300, 0), { label: 'run-1 (v1)', color: 'yellow' }),
          r2: doc(...xy(0, 0), { label: 'run-2 (v2)', color: 'blue' }),
          r3: doc(...xy(300, 0), { label: 'run-3 (v2)', color: 'blue' }),
        },
      }, { hud: [['Pinned', 'yes']] }),
      S('Registry', 'REGISTRY', 'The registry shows progress and status for every run. run-3 was no longer needed and was cancelled.', {
        ents: {
          r1: null, r2: null, r3: null,
          t: tbl(0, 0, ['run', 'version', 'progress', 'status'], [['run-1', 'v1', '2/2', 'done'], ['run-2', 'v2', '1/3', 'running'], ['run-3', 'v2', '0/3', 'cancelled']], { title: 'run registry', hl: { r: 2 } }),
        },
      }, { hud: [['Running', '1']] }),
      S('Operations', 'OPS', 'Day-to-day management is mostly answering questions from the registry and acting on the answers.', {
        ents: {
          t: null,
          k: card(0, 0, 'Operator questions', ['which runs are stuck or slow?', 'which version is each run on?', 'can I cancel or retry this run?', 'did the new version change success rates?'], { tone: 'blue' }),
        },
      }, { hud: [['Source', 'run registry']] }),
    ],
    examples: [
      'A dashboard listing all agent runs waiting more than an hour.',
      'Rolling out a new prompt version to 10% of runs and comparing outcomes.',
      'Cancelling all runs for a customer who closed their account.',
    ],
    code: { lang: 'python', title: 'versions, pinned runs and a registry', src: `
# Workflow management: versioned definitions, runs pinned to a version, and a run registry you can query and cancel.
import itertools

DEFINITIONS = {("triage", 1): ["classify", "reply"], ("triage", 2): ["classify", "check_policy", "reply"]}
LATEST = {"triage": 2}
runs, ids = {}, itertools.count(1)

def start(name, version=None):
    v = version or LATEST[name]
    rid = f"run-{next(ids)}"
    runs[rid] = {"workflow": name, "version": v, "steps": DEFINITIONS[(name, v)], "done": 0, "status": "running"}
    return rid

def advance(rid):
    r = runs[rid]
    if r["status"] != "running": return
    r["done"] += 1
    if r["done"] == len(r["steps"]): r["status"] = "done"

def cancel(rid): runs[rid]["status"] = "cancelled"

old = start("triage", version=1)          # started before v2 shipped; stays on v1
a, b = start("triage"), start("triage")
for _ in range(2): advance(old)
advance(a); cancel(b)
for rid, r in runs.items():
    print(f"{rid}  v{r['version']}  {r['done']}/{len(r['steps'])}  {r['status']}")
print("running:", [rid for rid, r in runs.items() if r["status"] == "running"])`, caption: 'Output: three runs with their version, progress and status, and the list of runs still running. Storage is an in-memory dict; production systems use a database.' },
    details: [
      'Cancelling should stop future steps; it cannot undo side effects already done.',
      'Store prompt and model versions with each run, not only the workflow version.',
      'Workflow engines provide registries and versioning; small systems can use one database table.',
    ],
    myths: [
      ['"Deploying a new version updates all runs."', 'Runs in progress should keep the version they started with.'],
      ['"Logs are enough to manage runs."', 'Logs help debugging; a registry answers status questions directly.'],
    ],
    recap: ['Version every definition.', 'Pin runs to their starting version.', 'A registry to list, inspect and cancel.'],
    quiz: [
      Q('Why pin a run to the version it started with?', ['To save storage', 'Changing steps mid-run can break it', 'Versions are required by Python', 'To make it faster'], 1, 'A run expects the steps it started with; swapping them mid-way can leave it inconsistent.'),
      Q('What does a run registry let operators do?', ['Train models', 'List, inspect and cancel runs by status', 'Write prompts', 'Store embeddings'], 1, 'The registry records each run\'s version, progress and status.'),
    ],
    refs: ['temporal-workflow-exec', 'airflow-docs', 'langgraph-persistence'],
  },
  {
    id: 'p12-3-one-major-agent-framework-in-practical-depth', minutes: 12, level: 'Advanced', status: 'evolving',
    summary: 'A practical look at one framework, the Claude Agent SDK for Python: defining a custom tool, serving it from an in-process MCP server, pre-approving it, blocking a risky tool with a hook, and limiting turns.',
    keywords: ['Claude Agent SDK', 'claude-agent-sdk', 'custom tools', 'MCP server', 'hooks', 'ClaudeAgentOptions'],
    goals: ['Install and import the Claude Agent SDK for Python', 'Define a custom tool with @tool', 'Configure tools, hooks and limits with ClaudeAgentOptions', 'Read results from query()'],
    what: 'The **Claude Agent SDK** gives your program the same agent loop and built-in tools (files, shell, web search and more) that power Claude Code. In Python you install `claude-agent-sdk`. You define **custom tools** with the `@tool` decorator (name, description, input schema) and serve them from an **in-process MCP server** made with `create_sdk_mcp_server`. **ClaudeAgentOptions** sets the system prompt, MCP servers, `allowed_tools` (tools that run without asking; custom ones are named `mcp__<server>__<tool>`), **hooks** such as PreToolUse, and limits like `max_turns`. `query()` runs the loop and yields messages, ending with a **ResultMessage** that includes the result, turn count and cost.',
    why: 'Seeing every agent part (tools, loop, permissions, hooks, limits) in one real framework turns the earlier lessons into code you can ship, and shows what to look for in any other framework.',
    analogy: 'Earlier lessons drew the engine; this lesson opens the bonnet of one real car and names each part.',
    steps: [
      S('Custom tool', 'TOOL', 'The @tool decorator declares get_order_status with a description and an input schema. The handler returns MCP-style content blocks.', {
        ents: {
          f: doc(...xy(-300, 0), { label: '@tool get_order_status', color: 'blue' }),
          s: srv(...xy(50, 0), { label: 'MCP server "shop"', color: 'dark' }),
        },
        links: { fs: ln('f', 's') },
      }, { hud: [['Tools', '1']], events: [pk('fs', 'register', { c: 'request' })] }),
      S('Options', 'OPTIONS', 'ClaudeAgentOptions wires it up: system prompt, the shop server, the pre-approved tool name, a PreToolUse hook on Bash, and max_turns of 5.', {
        ents: {
          f: null, s: null,
          t: tbl(0, 0, ['option', 'value'], [['system_prompt', 'concise order-support agent'], ['mcp_servers', '{"shop": shop}'], ['allowed_tools', 'mcp__shop__get_order_status'], ['hooks', 'PreToolUse on Bash -> deny'], ['max_turns', '5']], { title: 'ClaudeAgentOptions' }),
        },
      }, { hud: [['Limit', '5 turns']] }),
      S('The run', 'RUN', 'query() starts the loop. Claude calls the order tool, the hook would deny any Bash call, and the loop ends with a ResultMessage.', {
        ents: {
          t: null,
          u: usr(...xy(-380, 0), { label: 'your program', color: 'blue' }),
          c: bot(...xy(-100, 0), { label: 'Claude (agent loop)', color: 'purple' }),
          h: shield(...xy(130, -150), { label: 'PreToolUse hook', color: 'green' }),
          s: srv(...xy(250, 80), { label: 'shop server', color: 'dark' }),
        },
        links: { uc: ln('u', 'c'), ch: ln('c', 'h'), cs: ln('c', 's') },
      }, { hud: [['Status', 'running']], events: [pk('uc', 'Where is order A1001?', { c: 'request' }), pk('cs', 'get_order_status', { c: 'request' }), pk('cs', 'A1001: shipped', { c: 'message' })] }),
      S('Result message', 'RESULT', 'The final ResultMessage carries the answer plus fields you should log: number of turns, total cost and whether it ended with an error.', {
        ents: {
          u: null, c: null, h: null, s: null,
          t: tbl(0, 0, ['ResultMessage field', 'use it for'], [['result', 'the final answer text'], ['num_turns', 'spotting runaway loops'], ['total_cost_usd', 'cost tracking'], ['is_error, subtype', 'alerting on failures']], { title: 'what to log' }),
        },
      }, { hud: [['Log', 'every run']] }),
    ],
    examples: [
      'An internal support agent with read-only order tools and no shell access.',
      'A code review bot that can read files but needs approval for edits.',
      'A research agent using subagents defined through the SDK\'s agents option.',
    ],
    code: { lang: 'python', title: 'Claude Agent SDK: tool, server, hook, limits', src: `
# Claude Agent SDK (Python): a custom tool, an in-process MCP server, a PreToolUse hook and limits.
# Needs: pip install claude-agent-sdk. Without an API key it only checks the setup offline.
import asyncio, os
from claude_agent_sdk import (ClaudeAgentOptions, HookMatcher, ResultMessage,
                              create_sdk_mcp_server, query, tool)

ORDERS = {"A1001": "shipped", "A1002": "processing"}

@tool("get_order_status", "Look up the status of one order by id, for example A1001", {"order_id": str})
async def get_order_status(args):
    status = ORDERS.get(args["order_id"], "not found")
    return {"content": [{"type": "text", "text": f"{args['order_id']}: {status}"}]}

shop = create_sdk_mcp_server(name="shop", version="1.0.0", tools=[get_order_status])

async def block_shell(input_data, tool_use_id, context):       # runs before every matching tool call
    if input_data["tool_name"] == "Bash":
        return {"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny",
                                       "permissionDecisionReason": "shell is not allowed in this agent"}}
    return {}

options = ClaudeAgentOptions(
    system_prompt="You are a concise order-support agent.",
    mcp_servers={"shop": shop},
    allowed_tools=["mcp__shop__get_order_status"],               # pre-approves it; name is mcp__<server>__<tool>
    hooks={"PreToolUse": [HookMatcher(matcher="Bash", hooks=[block_shell])]},
    max_turns=5,
)

async def main():
    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("offline check: tool returns ->", (await get_order_status.handler({"order_id": "A1001"}))["content"][0]["text"])
        print("offline check: hook on Bash ->", (await block_shell({"tool_name": "Bash"}, None, None))["hookSpecificOutput"]["permissionDecision"])
        print("allowed tools:", options.allowed_tools, "| max_turns:", options.max_turns)
        return
    async for message in query(prompt="Where is order A1001?", options=options):
        if isinstance(message, ResultMessage):
            print(message.result, "| turns:", message.num_turns, "| cost USD:", message.total_cost_usd)

asyncio.run(main())`, caption: 'Tested with claude-agent-sdk 0.2.190 in December 2026. Without ANTHROPIC_API_KEY set, the script runs offline checks and prints: the tool returns "A1001: shipped", the hook returns "deny", and the options. With a key, query() runs the real agent loop, which this course did not run.' },
    details: [
      'allowed_tools pre-approves tools so they run without a permission prompt; it is not the list of tools that exist.',
      'Hooks receive the tool name and input and can allow, deny, ask, or change the input before the call.',
      'The SDK runs the Claude Code engine as a subprocess, so deploy it where that process can run safely, ideally in a sandbox.',
      'The SDK changes quickly; check the current docs and changelog before upgrading.',
    ],
    myths: [
      ['"allowed_tools hides every other tool."', 'It pre-approves the listed tools. Use disallowed_tools, permission modes or hooks to block others.'],
      ['"An SDK makes the agent safe by default."', 'Safety comes from your permissions, hooks, limits and where the agent runs.'],
    ],
    recap: ['@tool plus create_sdk_mcp_server for custom tools.', 'ClaudeAgentOptions for tools, hooks and limits.', 'Log the ResultMessage of every run.'],
    quiz: [
      Q('What is the name of the custom tool in allowed_tools?', ['get_order_status', 'mcp__shop__get_order_status', 'shop.get_order_status', 'tool_get_order_status'], 1, 'Custom MCP tools are referenced as mcp__<server>__<tool>, here mcp__shop__get_order_status.'),
      Q('What does the PreToolUse hook in the example do?', ['Logs the cost', 'Denies Bash tool calls before they run', 'Retries failed tools', 'Summarises the context'], 1, 'It returns permissionDecision "deny" for Bash, so shell commands never execute.'),
      Q('Which message tells you the run\'s cost and turn count?', ['AssistantMessage', 'ResultMessage', 'SystemMessage', 'UserMessage'], 1, 'The final ResultMessage includes num_turns and total_cost_usd.'),
    ],
    refs: ['agent-sdk-overview', 'agent-sdk-python', 'agent-sdk-custom-tools', 'agent-sdk-hooks', 'agent-sdk-permissions', 'agent-sdk-py-repo'],
  },
];
