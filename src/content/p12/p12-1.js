// Phase 12, section 1: AI Agent Fundamentals
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, lock, shield, cld, que } from '../../engine/kit.js';

export default [
  {
    id: 'p12-1-what-is-an-ai-agent', minutes: 9, level: 'Beginner', status: 'evolving',
    summary: 'An AI agent is a system where a model decides which steps to take, using tools and the results it observes, until a goal is reached. A workflow follows steps fixed in code; an agent chooses its path at run time.',
    keywords: ['ai agent', 'workflow', 'autonomy', 'tools', 'goal', 'loop'],
    goals: ['Define an AI agent', 'Tell agents from workflows', 'Know when an agent is worth the extra cost', 'Recognise the main building blocks'],
    what: 'An **AI agent** uses a model to **decide** what to do next: call a tool, ask a question, or finish. It runs in a **loop**: decide, act, observe the result, decide again, until the goal is met or a limit is hit. A **workflow** also uses models, but the **steps are fixed in code** (classify, then look up, then draft). Agents are flexible for open-ended tasks where the steps cannot be known in advance, but they cost more, are slower and are harder to test. A common recommendation is to start with the simplest design that works and add autonomy only when needed.',
    why: 'Knowing the difference helps you avoid building a costly, unpredictable agent where a simple workflow would be more reliable.',
    analogy: 'A workflow is a recipe followed line by line. An agent is a cook who checks the fridge, tastes as they go, and decides what to do next.',
    steps: [
      S('Fixed workflow', 'WORKFLOW', 'Every ticket goes through the same three steps, whether they are needed or not.', {
        ents: {
          k: toks(0, 0, [{ t: 'classify', c: 'b' }, { t: 'lookup_order', c: 'b' }, { t: 'draft_reply', c: 'b' }], { title: 'workflow: same path every time' }),
        },
      }, { hud: [['Path', 'fixed']] }),
      S('Agent loop', 'LOOP', 'The agent repeatedly asks the model for the next action, runs it, and feeds the result back.', {
        ents: {
          k: null,
          m: bot(...xy(-200, 0), { label: 'model decides', color: 'purple' }),
          t: blk(...xy(120, -100), { label: 'act (tool)', color: 'orange' }),
          o: doc(...xy(120, 100), { label: 'observe result', color: 'green' }),
        },
        links: { mt: ln('m', 't'), to: ln('t', 'o'), om: ln('o', 'm') },
      }, { hud: [['Path', 'chosen at run time']], events: [pk('mt', 'action', { c: 'request' }), pk('to', 'output', { c: 'message' }), pk('om', 'observation', { c: 'message' })] }),
      S('Different paths', 'PATHS', 'A damaged-order ticket takes four steps; an opening-hours question takes two. The workflow would run all three steps for both.', {
        ents: {
          m: null, t: null, o: null,
          tb: tbl(0, 0, ['ticket', 'agent path'], [['order A1001 looks damaged', 'lookup_order, check_refund_policy, draft_reply, finish'], ['opening hours?', 'answer_from_faq, finish']], { title: 'agent decisions' }),
        },
      }, { hud: [['Adapts', 'yes']] }),
      S('When to use which', 'CHOOSE', 'Agents trade predictability for flexibility. Use a workflow when the steps are known, and an agent when they are not.', {
        ents: {
          tb: null,
          t2: tbl(0, 0, ['', 'workflow', 'agent'], [['steps known in advance', 'best fit', 'overkill'], ['open-ended tasks', 'struggles', 'best fit'], ['cost and latency', 'lower', 'higher'], ['testing', 'easier', 'harder']], { title: 'trade-offs' }),
        },
      }, { hud: [['Start with', 'simplest design']] }),
    ],
    examples: [
      'A coding agent that reads files, runs tests and edits code until tests pass.',
      'A research agent that searches, reads and decides what to search next.',
      'A fixed document-processing pipeline (a workflow) that extracts fields from invoices.',
    ],
    code: { lang: 'python', title: 'workflow vs agent paths', src: `
# Workflow vs agent: a workflow follows fixed steps; an agent decides its next step from what it observes.
def workflow(ticket):
    steps = ["classify", "lookup_order", "draft_reply"]        # always the same path
    return steps

def agent(ticket, decide):
    done, trace = False, []
    while not done and len(trace) < 6:
        action = decide(ticket, trace)                           # the model chooses (scripted here)
        trace.append(action); done = action == "finish"
    return trace

def scripted_decide(ticket, trace):                              # stands in for an LLM's choices
    if "order" not in ticket: return "finish" if trace else "answer_from_faq"
    plan = ["lookup_order", "check_refund_policy", "draft_reply", "finish"]
    return plan[len(trace)]

for t in ["Where is order A1001? It looks damaged.", "What are your opening hours?"]:
    print(t)
    print("  workflow:", workflow(t))
    print("  agent:   ", agent(t, scripted_decide))`, caption: 'Output: the workflow runs the same three steps for both tickets; the agent takes four steps for the damaged order and two for the opening-hours question. A scripted function stands in for the model\'s decisions.' },
    details: [
      'Many useful systems are workflows with one or two model decisions, not fully autonomous agents.',
      'Agents need limits: maximum steps, budgets, permissions and sometimes human approval.',
      'The term "agent" is used loosely in industry; ask what actually decides the next step.',
    ],
    myths: [
      ['"Every LLM app should be an agent."', 'Fixed workflows are cheaper, faster and easier to test when the steps are known.'],
      ['"Agents work without supervision."', 'Most production agents run with limits, monitoring and approval points.'],
    ],
    recap: ['Agents choose their next step in a loop.', 'Workflows follow fixed steps.', 'Use the simplest design that solves the task.'],
    quiz: [
      Q('What makes a system an agent rather than a workflow?', ['It uses an LLM', 'The model decides the next step at run time', 'It has a database', 'It runs in the cloud'], 1, 'In an agent, the model\'s decisions determine the path.'),
      Q('When is a fixed workflow usually the better choice?', ['When the steps are known in advance', 'When the task is open-ended research', 'When no tools exist', 'Never'], 0, 'Known steps are cheaper and more reliable to hard-code.'),
    ],
    refs: ['anthropic-building-agents', 'agent-sdk-overview', 'react-paper', 'agent-sdk-loop'],
  },
  {
    id: 'p12-1-llm-powered-agents', minutes: 10, level: 'Intermediate',
    summary: 'An LLM-powered agent sends messages and tool definitions to a model. When the model asks for a tool, your code runs it and sends back a tool result; the loop ends when the model returns a final answer.',
    keywords: ['tool use', 'messages', 'tool_use', 'tool_result', 'stop reason', 'llm agent'],
    goals: ['Describe the message flow of a tool-using model', 'Recognise tool_use and tool_result blocks', 'Use the stop reason to drive the loop', 'Keep the full history in each request'],
    what: 'The model API is stateless: each request contains the conversation so far plus **tool definitions** (name, description, input schema). If the model wants a tool, it returns a **tool_use** block with an id and input, and a **stop reason** saying it stopped for tool use. Your code runs the tool and appends a user message containing a **tool_result** block with the same id. The next request includes everything. When the model returns a normal answer (stop reason end_turn), the loop ends. The model never runs tools itself; your code does.',
    why: 'Understanding the exact message flow makes agents debuggable: every decision and result is visible in the history.',
    analogy: 'A manager on the phone who cannot leave their desk. They ask an assistant to look something up, wait for the answer, and then decide what to say.',
    steps: [
      S('Request with tools', 'REQUEST', 'The app sends the user\'s question and the get_order tool definition to the model.', {
        ents: {
          a: srv(...xy(-240, 0), { label: 'your app', color: 'blue' }),
          m: bot(...xy(160, 0), { label: 'model', color: 'purple' }),
        },
        links: { am: ln('a', 'm', { label: 'messages + tools' }) },
      }, { hud: [['Stateless', 'send history']], events: [pk('am', 'Where is order A1001?', { c: 'request' })] }),
      S('Model asks for a tool', 'TOOL_USE', 'The reply has a text block and a tool_use block (id toolu_1, get_order, order_id A1001). Stop reason: tool_use.', {
        ents: {
          a: null, m: null,
          c: card(0, 0, 'assistant message', ['text: Let me check that order.', 'tool_use: id toolu_1, get_order', '          input {order_id: A1001}', 'stop_reason: tool_use'], { tone: 'violet' }),
        },
      }, { hud: [['Stop reason', 'tool_use']] }),
      S('Your code runs it', 'RESULT', 'The app runs get_order and appends a user message with a tool_result block linked by the same id.', {
        ents: {
          c: card(0, 0, 'user message', ['tool_result: tool_use_id toolu_1', 'content: {status: shipped, date: Monday}'], { tone: 'green' }),
        },
      }, { hud: [['Link', 'tool_use_id']] }),
      S('Final answer', 'END', 'The model now has the result and answers. Stop reason end_turn ends the loop. Four messages are in the history.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: 'user: question', c: 'b' }, { t: 'assistant: tool_use', c: 'p' }, { t: 'user: tool_result', c: 'g' }, { t: 'assistant: Order A1001 shipped on Monday.', c: 'p' }], { title: 'history', maxW: 1 }),
        },
      }, { hud: [['Stop reason', 'end_turn']] }),
    ],
    examples: [
      'A support assistant that calls order and refund tools through the Messages API.',
      'An agent SDK that runs this loop for you and exposes hooks around each tool call.',
      'Debugging an agent by reading the stored tool_use and tool_result blocks.',
    ],
    code: { lang: 'python', title: 'the tool-use message loop', src: `
# An LLM-powered agent talks to the model in messages. Tool requests and results are structured blocks.
import json
tools = [{"name": "get_order", "description": "Look up an order's status by id.",
          "input_schema": {"type": "object", "properties": {"order_id": {"type": "string"}}, "required": ["order_id"]}}]

def fake_model(messages):            # returns what a tool-using model might return; no API call is made
    if messages[-1]["role"] == "user" and isinstance(messages[-1]["content"], str):
        return {"stop_reason": "tool_use", "content": [
            {"type": "text", "text": "Let me check that order."},
            {"type": "tool_use", "id": "toolu_1", "name": "get_order", "input": {"order_id": "A1001"}}]}
    return {"stop_reason": "end_turn", "content": [{"type": "text", "text": "Order A1001 shipped on Monday."}]}

messages = [{"role": "user", "content": "Where is order A1001?"}]
while True:
    reply = fake_model(messages)
    messages.append({"role": "assistant", "content": reply["content"]})
    if reply["stop_reason"] != "tool_use":
        break
    call = next(b for b in reply["content"] if b["type"] == "tool_use")
    result = {"status": "shipped", "date": "Monday"}                  # run the real tool here
    messages.append({"role": "user", "content": [{"type": "tool_result", "tool_use_id": call["id"],
                                                  "content": json.dumps(result)}]})
for m in messages:
    print(m["role"], "->", json.dumps(m["content"])[:90])`, caption: 'Output: four messages: the user question, the assistant tool_use, the user tool_result, and the final answer. fake_model returns blocks shaped like the Claude Messages API so no API call is needed.' },
    details: [
      'Models can request several tools in one turn; return all results in the next user message.',
      'Mark failed tools with is_error so the model knows the call did not succeed.',
      'Agent SDKs implement this loop, permissions and context management; check their docs for current behaviour.',
    ],
    myths: [
      ['"The model executes the tools."', 'The model only requests calls; your code decides whether and how to run them.'],
      ['"The API remembers the conversation."', 'Each request must include the history you want the model to see.'],
    ],
    recap: ['Send history plus tool definitions.', 'tool_use in, tool_result back, linked by id.', 'Loop until the stop reason is end_turn.'],
    quiz: [
      Q('Who runs the tool when the model returns a tool_use block?', ['The model', 'Your application code', 'The user', 'Nobody'], 1, 'The model requests; your code executes and returns the result.'),
      Q('How is a tool_result matched to its request?', ['By timestamp', 'By the tool_use_id equal to the tool_use block\'s id', 'By tool name only', 'By message length'], 1, 'The id links each result to the exact call.'),
    ],
    refs: ['claude-tool-use', 'claude-handle-tool-calls', 'claude-define-tools', 'agent-sdk-loop'],
  },
  {
    id: 'p12-1-agent-architecture', minutes: 9, level: 'Intermediate',
    summary: 'A typical agent is built from a model that decides, tools that act, memory that keeps context, guards that check actions, and an orchestrator that runs the loop. Clear boundaries make each part testable and replaceable.',
    keywords: ['agent architecture', 'orchestrator', 'tools', 'memory', 'guardrails', 'components'],
    goals: ['Name the core components of an agent', 'Explain what each component is responsible for', 'Trace one run through the components', 'See why separation helps testing and safety'],
    what: 'Most agents share the same parts. The **model** decides the next action. **Tools** perform actions and return results. **Memory** keeps conversation history and longer-term facts. **Guards** (permissions, validation, approval) check actions before they run. The **orchestrator** runs the loop, enforces limits and records traces. Keeping these as separate components means you can swap the model, add a tool, or tighten a guard without rewriting everything, and test each part on its own.',
    why: 'Agents grow quickly. Without clear structure, prompts, tool code and safety checks get tangled, and failures become hard to trace.',
    analogy: 'A small company: a manager decides (model), staff carry out tasks (tools), files keep records (memory), compliance checks risky actions (guards), and operations keeps everything running on schedule (orchestrator).',
    steps: [
      S('The parts', 'PARTS', 'Five components, each with one job: model, tools, memory, guards and the orchestrator that runs the loop.', {
        ents: {
          o: srv(...xy(0, -150), { label: 'orchestrator', color: 'dark' }),
          m: bot(...xy(-260, 20), { label: 'model', color: 'purple' }),
          g: shield(...xy(-40, 60), { label: 'guards', color: 'green' }),
          t: blk(...xy(180, 20), { label: 'tools', color: 'orange' }),
          me: db(...xy(380, 60), { label: 'memory', color: 'store' }),
        },
        links: { om: ln('o', 'm'), og: ln('o', 'g'), ot: ln('o', 't'), ome: ln('o', 'me') },
      }, { hud: [['Components', '5']] }),
      S('Step 1', 'TRACE 1', 'The model chooses search_docs("refund policy"). The guard allows it. The tool returns a policy sentence, which memory stores.', {
        ents: {
          o: null, m: null, g: null, t: null, me: null,
          k: toks(0, 0, [{ t: 'model: search_docs', c: 'p' }, { t: 'guard: allowed', c: 'g' }, { t: 'tools: Refunds within 30 days...', c: 'o' }, { t: 'memory: stored', c: 's' }], { title: 'step 1', maxW: 1 }),
        },
      }, { hud: [['Step', '1']] }),
      S('Step 2', 'TRACE 2', 'With the observation in memory, the model chooses finish and returns the answer.', {
        ents: {
          k: toks(0, 0, [{ t: 'model: finish', c: 'p' }, { t: 'answer: Refunds within 30 days with receipt.', c: 'g' }], { title: 'step 2', maxW: 1 }),
        },
      }, { hud: [['Step', '2']] }),
      S('Why separate', 'BENEFITS', 'Each part can be tested, swapped and secured independently, so a change to one does not break the others.', {
        ents: {
          k: null,
          t2: tbl(0, 0, ['part', 'test on its own by...'], [['model + prompt', 'eval set of decisions'], ['tools', 'unit tests'], ['guards', 'policy tests with bad calls'], ['orchestrator', 'scripted model runs']], { title: 'testing' }),
        },
      }, { hud: [['Swap', 'any part']] }),
    ],
    examples: [
      'Swapping a hosted model for a smaller one without touching tool code.',
      'Adding a new guard that requires approval for refunds over a limit.',
      'Replacing an in-memory history with a database-backed store for long tasks.',
    ],
    code: { lang: 'python', title: 'components and a two-step trace', src: `
# Agent architecture: separate parts with clear jobs. Each line of the trace shows which part acted.
class Model:      # decides the next action
    def decide(self, goal, memory): return ("search_docs", "refund policy") if not memory.items else ("finish", memory.items[-1])
class Tools:      # executes actions in the outside world
    registry = {"search_docs": lambda q: "Refunds within 30 days with receipt."}
    def run(self, name, arg): return self.registry[name](arg)
class Memory:     # keeps what was observed
    def __init__(self): self.items = []
    def add(self, x): self.items.append(x)
class Guard:      # checks actions before they run
    allowed = {"search_docs", "finish"}
    def check(self, name): return name in self.allowed

model, tools, memory, guard = Model(), Tools(), Memory(), Guard()
goal = "Answer: what is the refund policy?"
for step in range(1, 5):
    name, arg = model.decide(goal, memory);           print(f"step {step} model  -> {name}({arg!r})")
    if not guard.check(name):                         print("        guard  -> blocked"); break
    if name == "finish":                              print("        answer ->", arg); break
    obs = tools.run(name, arg); memory.add(obs);      print("        tools  ->", obs)`, caption: 'Output: step 1 searches docs and stores the result; step 2 finishes with the answer. Small classes stand in for each component; the model is a fixed rule so the trace is repeatable.' },
    details: [
      'Agent frameworks package these parts; knowing them helps you evaluate any framework.',
      'Keep prompts and tool definitions in version control alongside code.',
      'Traces of every step are the most useful debugging tool for agents.',
    ],
    myths: [
      ['"An agent is just a prompt."', 'Tools, memory, guards and the loop matter as much as the prompt.'],
      ['"Safety can be added later."', 'Guards are easier to design in from the start.'],
    ],
    recap: ['Model, tools, memory, guards, orchestrator.', 'Each has one job.', 'Separation makes testing and changes easier.'],
    quiz: [
      Q('Which component should check whether an action is allowed?', ['The model', 'Guards', 'Memory', 'The tokenizer'], 1, 'Guards enforce permissions and policies before actions run.'),
      Q('What does the orchestrator do?', ['Stores embeddings', 'Runs the loop, enforces limits and records traces', 'Trains the model', 'Renders the UI'], 1, 'The orchestrator coordinates the other parts: it calls the model, runs tools, checks limits and logs each step.'),
    ],
    refs: ['anthropic-building-agents', 'agent-sdk-overview', 'agent-sdk-hooks', 'anthropic-context-eng'],
  },
  {
    id: 'p12-1-agent-execution-loop', minutes: 9, level: 'Intermediate',
    summary: 'The execution loop repeats decide, act and observe. It must have clear stop conditions: the task is done, a step limit is reached, or a token or cost budget is exhausted.',
    keywords: ['execution loop', 'stop conditions', 'max steps', 'budget', 'termination', 'agent loop'],
    goals: ['Write the core agent loop', 'Add multiple stop conditions', 'Return a clear status for each ending', 'Tune limits from real runs'],
    what: 'The **agent loop** asks the model for an action, runs it, adds the result to the history and repeats. Without good **stop conditions**, it can run forever or spend too much. Typical conditions: the model says it is **finished**, the **step limit** is reached, the **token or cost budget** is exhausted, a **timeout** passes, or a guard requires **human input**. Each ending should return a clear **status**, so callers know whether the task completed or was cut off.',
    why: 'Runaway loops are one of the most common and expensive agent failures, so every loop needs clear, tested stop conditions.',
    analogy: 'A search party: they keep searching until they find the person, run out of daylight, or run out of supplies, and they report which one happened.',
    steps: [
      S('The loop', 'LOOP', 'Each turn: ask the model, check limits, run the action, record the result.', {
        ents: {
          k: toks(0, 0, [{ t: 'ask model', c: 'p' }, { t: 'check limits', c: 'y' }, { t: 'run action', c: 'o' }, { t: 'record result', c: 'g' }, { t: 'repeat', c: 's' }], { title: 'one iteration' }),
        },
      }, { hud: [['Limits', 'checked each turn']] }),
      S('Stop conditions', 'STOPS', 'Several independent conditions can end the loop: a final answer, a step limit, a budget limit or an error.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['condition', 'status returned'], [['model says finish', 'finished'], ['step limit (6)', 'stopped: step limit'], ['token budget (4,000)', 'stopped: token budget'], ['needs approval', 'waiting for human']], { title: 'endings' }),
        },
      }, { hud: [['Conditions', '4']] }),
      S('Three runs', 'RUNS', 'A good model finishes in 3 steps. A looping model hits the 6-step limit. A wordy model exceeds the budget at step 3.', {
        ents: {
          t: null,
          t2: tbl(0, 0, ['model', 'ending', 'step'], [['good', 'finished', '3'], ['looping', 'step limit', '6'], ['wordy', 'token budget (4,500 > 4,000)', '3']], { title: 'results', hl: { r: 1 } }),
        },
      }, { hud: [['All', 'terminated']] }),
      S('Tune limits', 'TUNE', 'Set limits from real traces: most successful runs finish well under the limit; runs that hit it need investigation.', {
        ents: {
          t2: null,
          b: bars(0, 0, [{ l: 'finished', v: 82, vl: '82%', c: 'g' }, { l: 'step limit', v: 11, vl: '11%', c: 'o' }, { l: 'budget', v: 7, vl: '7%', c: 'r' }], { title: 'example: endings over 1,000 runs', max: 100 }),
        },
      }, { hud: [['Watch', 'non-finished share']] }),
    ],
    examples: [
      'A research agent stopped at 25 tool calls with a partial report and a note.',
      'Per-user daily cost budgets enforced by the loop.',
      'A dashboard showing the share of runs that end on limits instead of finishing.',
    ],
    code: { lang: 'python', title: 'a loop with three stop conditions', src: `
# The execution loop: ask the model, run the tool, feed back the result, and stop on a clear condition.
def run_agent(model, max_steps=6, token_budget=4000):
    used, history = 0, []
    for step in range(1, max_steps + 1):
        action, cost = model(history)
        used += cost
        if used > token_budget:
            return f"stopped: token budget ({used} > {token_budget})", step
        if action == "finish":
            return "finished: task complete", step
        history.append(f"result of {action}")
    return "stopped: step limit", max_steps

def good_model(h):    return ("finish", 500) if len(h) >= 2 else ("search", 500)
def looping_model(h): return ("search", 300)
def wordy_model(h):   return ("search", 1500)
for name, m in [("good", good_model), ("looping", looping_model), ("wordy", wordy_model)]:
    print(f"{name:<8} ->", *run_agent(m))`, caption: 'Output: good finished at step 3, looping stopped at the step limit of 6, wordy stopped on token budget (4500 > 4000) at step 3. Scripted models return an action and a token cost each turn.' },
    details: [
      'Also stop on repeated identical actions; a model calling the same tool with the same input is usually stuck.',
      'Return partial results with a clear status rather than nothing.',
      'The example ending percentages are illustrative; measure your own.',
    ],
    myths: [
      ['"The model will always decide to stop."', 'Models can loop; the code must enforce limits.'],
      ['"Hitting a limit means the agent failed."', 'It may have done useful work; return what it has with a clear status.'],
    ],
    recap: ['Decide, act, observe, repeat.', 'Stop on finish, steps, budget, time or approval.', 'Return a clear status and tune limits from traces.'],
    quiz: [
      Q('Which condition protects against an agent that never says it is done?', ['A larger context window', 'A maximum step limit', 'A better font', 'More tools'], 1, 'Step limits end loops regardless of the model\'s choice.'),
      Q('Why return a status like "stopped: token budget"?', ['To confuse users', 'So callers know the run did not complete normally', 'It is required by Python', 'To save memory'], 1, 'Clear statuses let callers handle partial results correctly.'),
    ],
    refs: ['agent-sdk-loop', 'anthropic-building-agents', 'react-paper', 'claude-handle-tool-calls'],
  },
  {
    id: 'p12-1-agent-state', minutes: 9, level: 'Intermediate',
    summary: 'Agent state is everything needed to continue a run: goal, messages, tool calls and results, step count, budget used and status. Keeping it in one serializable object lets runs pause, resume and be inspected.',
    keywords: ['agent state', 'serialization', 'resume', 'status', 'dataclass', 'persistence'],
    goals: ['List what belongs in agent state', 'Store state as one serializable object', 'Resume a run from saved state', 'Use status values to manage the run'],
    what: '**Agent state** holds the **goal**, the **message history**, the **tool calls** with their results, the **step** number, **tokens or cost used**, and a **status** such as running, waiting_for_approval, done or failed. Keep it in one object that can be **serialized** (for example to JSON) and saved after every step. Then a run can **pause** for approval, **resume** on another server after a restart, and be **inspected** when something goes wrong.',
    why: 'Agents often run longer than one request and may wait for people. State that lives only in memory is lost on restart.',
    analogy: 'A save file in a video game: it records where you are, what you carry and what you have done, so you can stop and continue later.',
    steps: [
      S('What state holds', 'FIELDS', 'One object with everything needed to continue: the goal, messages, tool results, counters and status.', {
        ents: {
          t: tbl(0, 0, ['field', 'example'], [['run_id', 'run-42'], ['goal', 'Refund order A1001 if eligible'], ['step', '2'], ['status', 'waiting_for_approval'], ['messages', '1 message'], ['tool_calls', 'get_order -> delivered 3 days ago'], ['tokens_used', '1,830']], { title: 'AgentState' }),
        },
      }, { hud: [['Format', 'JSON-serializable']] }),
      S('Save after each step', 'SAVE', 'After every step the state is written to a database. It is 304 bytes as JSON in this example.', {
        ents: {
          t: null,
          a: bot(...xy(-240, 0), { label: 'agent', color: 'purple' }),
          d: db(...xy(120, 0), { label: 'state store', color: 'store' }),
        },
        links: { ad: ln('a', 'd', { label: 'save' }) },
      }, { hud: [['Saved', '304 bytes']], events: [pk('ad', 'state', { c: 'message' })] }),
      S('Pause and resume', 'RESUME', 'The run waits for approval. Later, maybe on a different server, the state is loaded and the run continues from step 2.', {
        ents: {
          a: null,
          s: srv(...xy(360, 0), { label: 'another server', color: 'blue' }),
        },
        links: { ds: ln('d', 's', { label: 'load' }) },
      }, { hud: [['Status', 'waiting_for_approval']], events: [pk('ds', 'run-42', { c: 'message' })] }),
      S('Status drives behaviour', 'STATUS', 'The orchestrator checks status: only running runs continue; waiting runs are shown to approvers; done and failed runs are archived.', {
        ents: {
          d: null, s: null,
          k: toks(0, 0, [{ t: 'running', c: 'b' }, { t: 'waiting_for_approval', c: 'y' }, { t: 'done', c: 'g' }, { t: 'failed', c: 'r' }], { title: 'status values' }),
        },
      }, { hud: [['Inspectable', 'yes']] }),
    ],
    examples: [
      'An expense agent that pauses for a manager and resumes the next day.',
      'Inspecting a failed run\'s saved state to see the last tool result.',
      'Moving runs between workers during a deployment without losing progress.',
    ],
    code: { lang: 'python', title: 'a serializable agent state', src: `
# Agent state: everything needed to continue a run, kept in one serializable object.
import json
from dataclasses import dataclass, field, asdict
@dataclass
class AgentState:
    run_id: str
    goal: str
    step: int = 0
    status: str = "running"                     # running | waiting_for_approval | done | failed
    messages: list = field(default_factory=list)
    tool_calls: list = field(default_factory=list)
    tokens_used: int = 0

s = AgentState("run-42", "Refund order A1001 if eligible")
s.messages.append({"role": "user", "content": s.goal})
s.tool_calls.append({"name": "get_order", "input": {"id": "A1001"}, "result": "delivered 3 days ago"})
s.step, s.tokens_used, s.status = 2, 1830, "waiting_for_approval"

saved = json.dumps(asdict(s))                    # store in a database between steps
restored = AgentState(**json.loads(saved))       # later, possibly on another server
print("saved bytes:", len(saved))
print("restored:", restored.run_id, restored.status, "step", restored.step, "| tool calls:", len(restored.tool_calls))`, caption: 'Output: 304 saved bytes, then the restored run-42 with status waiting_for_approval, step 2 and one tool call. Uses a dataclass and JSON; a database row would hold the same data.' },
    details: [
      'Store a schema version with the state so older runs can be migrated after code changes.',
      'Keep large tool outputs in separate storage and reference them from state.',
      'Treat saved state as sensitive: it contains conversation and tool data.',
    ],
    myths: [
      ['"State is just the chat history."', 'Status, step counts, budgets and tool results are needed too.'],
      ['"In-memory state is fine for agents."', 'Restarts and long waits lose it; persist after each step.'],
    ],
    recap: ['One object with everything needed to continue.', 'Save after every step.', 'Status controls whether and how the run continues.'],
    quiz: [
      Q('Why save agent state after every step?', ['To slow the agent', 'So the run can resume after a pause or crash', 'To train the model', 'To reduce tokens'], 1, 'Persisted state survives restarts and waits.'),
      Q('Which field tells the orchestrator a run needs a person?', ['tokens_used', 'status', 'run_id', 'goal'], 1, 'A status like waiting_for_approval signals human input is needed.'),
    ],
    refs: ['py-dataclasses', 'py-json', 'agent-sdk-sessions', 'anthropic-building-agents'],
  },
  {
    id: 'p12-1-agent-memory', minutes: 9, level: 'Intermediate',
    summary: 'Agent memory has two parts: short-term memory is the recent conversation that fits in the context window; long-term memory stores facts outside the model and recalls relevant ones when needed.',
    keywords: ['agent memory', 'short-term memory', 'long-term memory', 'context window', 'recall', 'summarization'],
    goals: ['Explain short-term and long-term memory', 'Trim history to fit a budget', 'Recall relevant long-term facts', 'Decide what is worth remembering'],
    what: '**Short-term memory** is the message history sent with each request. It is limited by the **context window** and cost, so older messages are **trimmed** or **summarized**. **Long-term memory** lives outside the model, in a database or files, and holds facts such as user preferences or past outcomes. On each turn, the agent **recalls** only relevant items (by keyword, embedding search or explicit lookup) and adds them to the context. Good memory design decides what to store, how long to keep it, and how to keep it accurate.',
    why: 'Without memory, agents repeat questions and lose track of long tasks. With too much, they waste tokens and get distracted by irrelevant details.',
    analogy: 'A worker\'s desk (short-term: what is in front of them now) and a filing cabinet (long-term: looked up when needed).',
    steps: [
      S('Two kinds', 'KINDS', 'The context window holds recent messages; a store holds durable facts.', {
        ents: {
          c: card(-220, 0, 'short-term', ['recent messages', 'limited by context window', 'trimmed or summarized'], { tone: 'blue' }),
          l: card(220, 0, 'long-term', ['stored outside the model', 'facts, preferences, outcomes', 'recalled when relevant'], { tone: 'violet' }),
        },
      }, { hud: [['Both', 'needed']] }),
      S('Trim to fit', 'TRIM', 'With a 25-word budget, only the three most recent messages fit. Older greetings are dropped.', {
        ents: {
          c: null, l: null,
          k: toks(0, 0, [{ t: 'I already restarted the router twice', c: 'b' }, { t: 'it is the one you sent me last year', c: 'b' }, { t: 'what should I try next?', c: 'b' }], { title: 'kept in context', maxW: 1 }),
        },
      }, { hud: [['Budget', '25 words']] }),
      S('Recall what matters', 'RECALL', 'The question mentions the router, so the stored fact about the router model is recalled. Language and plan facts are not needed now.', {
        ents: {
          k: null,
          d: db(...xy(-200, 0), { label: 'long-term store', color: 'store' }),
          a: bot(...xy(160, 0), { label: 'agent', color: 'purple' }),
        },
        links: { da: ln('d', 'a', { label: 'router model is X200' }) },
      }, { hud: [['Recalled', '1 of 3']], events: [pk('da', 'fact', { c: 'message' })] }),
      S('Memory policy', 'POLICY', 'Decide what to save, for how long, and how users can see or delete it.', {
        ents: {
          d: null, a: null,
          t: tbl(0, 0, ['question', 'example answer'], [['what to save?', 'stable preferences, task outcomes'], ['who can write?', 'user settings, verified sources'], ['how long?', '90 days unless refreshed'], ['user control?', 'view and delete']], { title: 'policy' }),
        },
      }, { hud: [['Security', 'see memory poisoning']] }),
    ],
    examples: [
      'A coding agent keeping notes about the project\'s build commands in a file.',
      'A support assistant recalling the customer\'s product model from past tickets.',
      'Summarizing a long research session into key findings before continuing.',
    ],
    code: { lang: 'python', title: 'trimming history and recalling facts', src: `
# Agent memory: short-term (the recent conversation, trimmed to fit) and long-term (facts looked up when relevant).
def short_term(messages, max_words=25):
    kept, words = [], 0
    for m in reversed(messages):                        # keep the most recent messages that fit
        n = len(m.split())
        if words + n > max_words: break
        kept.insert(0, m); words += n
    return kept

long_term = {"language": "User prefers replies in Spanish.", "plan": "User is on the Pro plan since 2024.",
             "device": "User's router model is X200."}
def recall(query):
    return [v for k, v in long_term.items() if k in query.lower() or any(w in v.lower() for w in query.lower().split() if len(w) > 4)]

chat = ["hi there", "my internet keeps dropping every evening around eight", "I already restarted the router twice",
        "it is the one you sent me last year", "what should I try next?"]
print("short-term window:", short_term(chat))
print("long-term recall: ", recall("router keeps dropping"))`, caption: 'Output: the last three messages kept within 25 words, and the router fact recalled. Word counts stand in for tokens and keyword matching stands in for embedding search.' },
    details: [
      'Summaries lose detail; keep important facts in structured form rather than only prose.',
      'Some model providers offer memory tools and context editing; check how they store and expire data.',
      'Long-term memory needs the same security care as any user data.',
    ],
    myths: [
      ['"Bigger context windows remove the need for memory design."', 'Large contexts are costly, and models can miss details in very long inputs.'],
      ['"Remember everything just in case."', 'Irrelevant memories cost tokens and can mislead the model.'],
    ],
    recap: ['Short-term: recent messages within the window.', 'Long-term: stored facts recalled when relevant.', 'Decide what to keep, how long, and who can write.'],
    quiz: [
      Q('Where does long-term agent memory usually live?', ['Inside the model weights', 'In an external store such as a database', 'In the tokenizer', 'In the GPU cache'], 1, 'Long-term memory is stored outside the model and recalled into context.'),
      Q('Why trim or summarize short-term memory?', ['To fit the context window and control cost', 'To make answers longer', 'Because history is wrong', 'To train the model'], 0, 'Context is limited and every token costs money.'),
    ],
    refs: ['claude-context-windows', 'claude-memory-tool', 'memgpt-paper', 'anthropic-context-eng'],
  },
  {
    id: 'p12-1-planning', minutes: 9, level: 'Intermediate',
    summary: 'Planning means writing down the steps before acting. The agent executes the plan one step at a time, checks results, and replans when a step fails or new information changes the situation.',
    keywords: ['planning', 'plan-and-execute', 'replanning', 'todo list', 'reasoning', 'agent'],
    goals: ['Explain plan-then-execute', 'Track progress against a plan', 'Replan after a failed step', 'Limit replanning'],
    what: 'In **plan-and-execute**, the agent first produces a **plan**: an ordered list of steps toward the goal. It then **executes** each step, checking the result. If a step fails or reveals something new, it **replans**: adds, removes or reorders steps. Writing the plan down (for example as a todo list) keeps long tasks on track, lets people review the approach, and makes progress visible. Replanning must be **limited**, or the agent can get stuck in a cycle of failing and replanning.',
    why: 'Agents that act without a plan on long tasks tend to wander, repeat work or forget parts of the goal.',
    analogy: 'Planning a trip: list the steps, book in order, and if a train is cancelled, adjust the plan instead of starting over.',
    steps: [
      S('Make a plan', 'PLAN', 'For "trip to Berlin on Monday under 300", the agent writes four steps.', {
        ents: {
          k: toks(0, 0, [{ t: '1 find flights Mon', c: 'b' }, { t: '2 check budget', c: 'b' }, { t: '3 book cheapest', c: 'b' }, { t: '4 email itinerary', c: 'b' }], { title: 'plan', maxW: 1 }),
        },
      }, { hud: [['Steps', '4']] }),
      S('Execute and check', 'EXECUTE', 'Steps 1 and 2 succeed. Step 3 fails: the fare is no longer available.', {
        ents: {
          k: toks(0, 0, [{ t: '1 find flights Mon: done', c: 'g' }, { t: '2 check budget: done', c: 'g' }, { t: '3 book cheapest: FAIL', c: 'r' }, { t: '4 email itinerary', c: 's' }], { title: 'progress', maxW: 1 }),
        },
      }, { hud: [['Failed', 'step 3']] }),
      S('Replan', 'REPLAN', 'The agent inserts "refresh fares" before retrying the booking. Now the booking succeeds and the email is sent.', {
        ents: {
          k: toks(0, 0, [{ t: 'find flights Mon', c: 'g' }, { t: 'check budget', c: 'g' }, { t: 'refresh fares (new)', c: 'o' }, { t: 'book cheapest', c: 'g' }, { t: 'email itinerary', c: 'g' }], { title: 'final plan', maxW: 1 }),
        },
      }, { hud: [['Replans', '1']] }),
      S('Limit replanning', 'LIMIT', 'After two replans the agent stops and asks the user, instead of looping.', {
        ents: {
          k: null,
          c: card(0, 0, 'replanning rules', ['at most 2 replans per goal', 'then ask the user', 'log every plan change'], { tone: 'amber' }),
        },
      }, { hud: [['Max replans', '2']] }),
    ],
    examples: [
      'A coding agent writing a todo list before a multi-file change.',
      'A research agent planning which questions to search before starting.',
      'Showing the plan to a user for approval before execution.',
    ],
    code: { lang: 'python', title: 'plan, execute, replan', src: `
# Planning: write a plan first, execute step by step, and replan when a step fails.
def make_plan(goal):
    return ["find flights Mon", "check budget", "book cheapest", "email itinerary"]

failed_once = set()
def execute(step):
    if step == "book cheapest" and step not in failed_once:
        failed_once.add(step)
        return False, "fare no longer available"
    return True, "ok"

plan, i, replans = make_plan("Trip to Berlin on Monday under 300"), 0, 0
while i < len(plan):
    ok, info = execute(plan[i])
    print(f"{'done' if ok else 'FAIL'}  {plan[i]:<22} {'' if ok else info}")
    if ok:
        i += 1
    elif replans < 2:                                 # replan: insert a recovery step before retrying
        plan[i:i] = ["refresh fares"]; replans += 1
    else:
        print("giving up: ask the user"); break
print("final plan:", plan)`, caption: 'Output: two steps done, book cheapest fails, refresh fares is inserted, then booking and email succeed; the final plan has five steps. Execution results are scripted so the run is repeatable.' },
    details: [
      'Plans can be produced by the same model or a separate planner; both approaches are used.',
      'Extended thinking or reasoning modes can improve planning quality on complex tasks.',
      'Keep the plan in state so it survives pauses and restarts.',
    ],
    myths: [
      ['"A good plan never changes."', 'Real tasks surprise; replanning is expected.'],
      ['"Planning is always worth it."', 'For short, simple tasks, a plan adds cost without benefit.'],
    ],
    recap: ['Write a plan, then execute step by step.', 'Replan on failure or new information.', 'Limit replans and escalate.'],
    quiz: [
      Q('What should happen when a plan step fails?', ['Stop the program', 'Replan, within a limit', 'Repeat the same step forever', 'Delete the plan'], 1, 'Replanning adapts the approach; limits prevent cycles.'),
      Q('Why write the plan down?', ['It is required by the API', 'To keep long tasks on track and make progress visible', 'To use more tokens', 'To train the model'], 1, 'A written plan guides execution and allows review.'),
    ],
    refs: ['plan-and-solve-paper', 'agent-sdk-todos', 'claude-extended-thinking', 'anthropic-building-agents'],
  },
  {
    id: 'p12-1-task-decomposition', minutes: 9, level: 'Intermediate',
    summary: 'Task decomposition breaks a big goal into smaller subtasks with dependencies. Ordering them as a graph shows which can run in parallel and which must wait.',
    keywords: ['task decomposition', 'subtasks', 'dependencies', 'dag', 'topological order', 'parallelism'],
    goals: ['Break a goal into subtasks', 'Record dependencies between them', 'Find a valid execution order', 'Spot subtasks that can run in parallel'],
    what: '**Task decomposition** splits a goal ("write the quarterly report") into smaller **subtasks** that are easier to do and check. Many subtasks depend on others: you cannot summarize sales before collecting the data. Writing these **dependencies** as a directed acyclic graph (**DAG**) lets you compute a valid order with a **topological sort**. Subtasks with no unfinished dependencies form a **wave** that can run in **parallel**. Good subtasks are small, have clear inputs and outputs, and can be verified.',
    why: 'Models do better on focused subtasks than on one huge request, and running independent subtasks in parallel waves cuts total time.',
    analogy: 'Cooking a dinner: chop vegetables and boil water at the same time, but you can only add pasta after the water boils.',
    steps: [
      S('Subtasks', 'SPLIT', 'The report goal becomes six subtasks, each small enough for one focused model or tool call.', {
        ents: {
          k: toks(0, 0, [{ t: 'collect sales data', c: 'b' }, { t: 'collect support tickets', c: 'b' }, { t: 'summarize sales', c: 'o' }, { t: 'summarize ticket themes', c: 'o' }, { t: 'compare with last quarter', c: 'p' }, { t: 'write report', c: 'g' }], { title: 'subtasks', maxW: 1 }),
        },
      }, { hud: [['Subtasks', '6']] }),
      S('Dependencies', 'GRAPH', 'Arrows show what each subtask needs first. Subtasks with no arrow between them can run at the same time.', {
        ents: {
          k: null,
          a: doc(...xy(-340, -90), { label: 'collect sales', color: 'blue' }),
          b: doc(...xy(-340, 90), { label: 'collect tickets', color: 'blue' }),
          c: doc(...xy(-100, -90), { label: 'summarize sales', color: 'orange' }),
          d: doc(...xy(-100, 90), { label: 'ticket themes', color: 'orange' }),
          e: doc(...xy(130, -90), { label: 'compare quarter', color: 'purple' }),
          f: doc(...xy(360, 0), { label: 'write report', color: 'green' }),
        },
        links: { ac: ln('a', 'c'), bd: ln('b', 'd'), ce: ln('c', 'e'), ef: ln('e', 'f'), cf: ln('c', 'f'), df: ln('d', 'f') },
      }, { hud: [['Graph', 'DAG']] }),
      S('Waves', 'ORDER', 'A topological sort gives four waves. Subtasks in the same wave can run at the same time.', {
        ents: {
          a: null, b: null, c: null, d: null, e: null, f: null,
          t: tbl(0, 0, ['wave', 'subtasks'], [['1', 'collect sales data, collect support tickets'], ['2', 'summarize sales, summarize ticket themes'], ['3', 'compare with last quarter'], ['4', 'write report']], { title: 'execution order' }),
        },
      }, { hud: [['Waves', '4']] }),
      S('Good subtasks', 'QUALITY', 'Each subtask should be small, have clear inputs and outputs, and be checkable.', {
        ents: {
          t: null,
          c2: card(0, 0, 'subtask checklist', ['clear input and output', 'small enough for one focused call', 'result can be verified', 'no hidden dependencies'], { tone: 'green' }),
        },
      }, { hud: [['Verify', 'each result']] }),
    ],
    examples: [
      'An orchestrator that splits a research question into parallel search subtasks.',
      'A migration agent that orders file changes by import dependencies.',
      'Breaking a long document review into per-section checks plus a final summary.',
    ],
    code: { lang: 'python', title: 'dependency waves with graphlib', src: `
# Task decomposition: split a goal into subtasks with dependencies, then run them in a valid order.
from graphlib import TopologicalSorter
subtasks = {
    "collect sales data":        set(),
    "collect support tickets":   set(),
    "summarize sales":           {"collect sales data"},
    "summarize ticket themes":   {"collect support tickets"},
    "compare with last quarter": {"summarize sales"},
    "write report":              {"summarize sales", "summarize ticket themes", "compare with last quarter"},
}
ts = TopologicalSorter(subtasks); ts.prepare()
wave = 1
while ts.is_active():
    ready = sorted(ts.get_ready())                   # these have no unfinished dependencies: can run in parallel
    print(f"wave {wave}: {ready}")
    ts.done(*ready); wave += 1`, caption: 'Output: wave 1 collects both datasets, wave 2 writes both summaries, wave 3 compares quarters, wave 4 writes the report. Uses Python\'s standard graphlib TopologicalSorter.' },
    details: [
      'A cycle in dependencies means the decomposition is wrong; graphlib raises an error for cycles.',
      'Models can propose decompositions, but check them: missing dependencies cause wrong results.',
      'Parallel waves need rate-limit awareness when each subtask calls a model.',
    ],
    myths: [
      ['"More subtasks are always better."', 'Too many tiny subtasks add overhead and lose context between them.'],
      ['"Order does not matter."', 'Running a subtask before its inputs exist produces wrong results.'],
    ],
    recap: ['Split goals into checkable subtasks.', 'Record dependencies as a DAG.', 'Run independent subtasks in parallel waves.'],
    quiz: [
      Q('Which subtasks can run in parallel?', ['Any two subtasks', 'Those with no unfinished dependencies at the same time', 'Only the last one', 'None'], 1, 'A wave contains subtasks whose dependencies are all done.'),
      Q('What does a topological sort give you?', ['The fastest model', 'An order that respects all dependencies', 'Random order', 'A summary'], 1, 'It orders nodes so each comes after its dependencies.'),
    ],
    refs: ['py-graphlib', 'anthropic-multi-agent', 'anthropic-building-agents', 'plan-and-solve-paper'],
  },
  {
    id: 'p12-1-tool-selection', minutes: 9, level: 'Intermediate',
    summary: 'The model chooses tools mainly from their names, descriptions and input schemas. Clear, specific descriptions lead to the right choice; vague or overlapping ones cause wrong or random picks.',
    keywords: ['tool selection', 'tool descriptions', 'tool names', 'overlap', 'tool count', 'evaluation'],
    goals: ['Explain what the model uses to choose tools', 'Write clear tool names and descriptions', 'Avoid overlapping tools', 'Evaluate tool choice'],
    what: 'When a model chooses a tool, it relies on the **name**, **description** and **input schema** you provide. Descriptions should say **what** the tool does, **when** to use it, what it returns, and its limits. **Vague** descriptions ("gets data") give the model nothing to go on. **Overlapping** tools (two that both "search") cause inconsistent choices. Keep the tool set **small** for each task, and **evaluate** selection with labelled test messages, including ones that need no tool.',
    why: 'Wrong tool choice wastes steps and money, and can trigger the wrong action, such as a refund instead of a lookup.',
    analogy: 'A toolbox with clearly labelled drawers versus one where every drawer says "stuff".',
    steps: [
      S('What the model sees', 'INPUTS', 'Only the definitions you send: name, description and input schema. It never sees your code.', {
        ents: {
          c: card(0, 0, 'tool definition', ['name: get_order_status', 'description: Look up the shipping status and', '  delivery date of a customer order by order id.', 'input_schema: {order_id: string}'], { tone: 'paper' }),
        },
      }, { hud: [['Source', 'definition only']] }),
      S('Vague descriptions', 'VAGUE', 'With descriptions like "Gets data" and "Does lookups", no tool matches the request at all (best score 0.00). The pick is arbitrary.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['tool', 'description'], [['tool_a', 'Gets data.'], ['tool_b', 'Handles things for customers.'], ['tool_c', 'Does lookups.']], { title: 'vague set' }),
        },
      }, { hud: [['Choice', 'arbitrary']] }),
      S('Clear descriptions', 'CLEAR', 'With specific descriptions, the delivery question matches get_order_status.', {
        ents: {
          t: tbl(0, 0, ['tool', 'description (start)'], [['get_order_status', 'shipping status and delivery date...'], ['refund_order', 'issue a refund... up to the amount paid'], ['search_help_articles', 'policies, returns and accounts']], { title: 'clear set', hl: { r: 0 } }),
        },
      }, { hud: [['Choice', 'get_order_status']] }),
      S('Evaluate selection', 'EVAL', 'Test with labelled messages and track accuracy as tools are added or reworded.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'labelled messages', c: 'b' }, { t: 'include no-tool cases', c: 'o' }, { t: 'measure choice accuracy', c: 'g' }, { t: 're-test after edits', c: 'p' }], { title: 'selection eval' }),
        },
      }, { hud: [['Track', 'accuracy']] }),
    ],
    examples: [
      'Renaming "search" to "search_help_articles" and "search_orders" to stop confusion.',
      'Adding "Do not use for refunds" to a lookup tool\'s description.',
      'Loading only billing tools for billing conversations.',
    ],
    code: { lang: 'python', title: 'how descriptions affect the match', src: `
# Tool selection depends on tool names and descriptions. Vague descriptions make the wrong tool look right.
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
def pick(tools, request):
    vec = TfidfVectorizer().fit(list(tools.values()) + [request])
    s = cosine_similarity(vec.transform([request]), vec.transform(list(tools.values())))[0]
    best = max(zip(s, tools), key=lambda t: t[0])
    return f"{best[1]} (best score {best[0]:.2f})"

vague = {"tool_a": "Gets data.", "tool_b": "Handles things for customers.", "tool_c": "Does lookups."}
clear = {"get_order_status": "Look up the shipping status and delivery date of a customer order by order id.",
         "refund_order": "Issue a refund for a customer order, up to the amount paid.",
         "search_help_articles": "Search help centre articles about policies, returns and accounts."}
request = "When will order A1001 be delivered?"
print("vague descriptions ->", pick(vague, request))
print("clear descriptions ->", pick(clear, request))`, caption: 'Output: vague descriptions give tool_a with a best score of 0.00 (an arbitrary pick); clear descriptions give get_order_status. TF-IDF similarity is a rough stand-in for how a model relates the request to descriptions.' },
    details: [
      'Return useful, concise results and clear errors; models use results to decide follow-up calls.',
      'Too many tools in one request increases confusion and cost; group or load them as needed.',
      'Anthropic\'s guidance on writing tools for agents covers naming, descriptions and evaluation.',
    ],
    myths: [
      ['"The model reads the tool\'s code."', 'It only sees the definition you send.'],
      ['"Short descriptions are best."', 'Specific, complete descriptions help more than brevity.'],
    ],
    recap: ['Names, descriptions and schemas drive selection.', 'Be specific; avoid overlap.', 'Evaluate choice with labelled cases.'],
    quiz: [
      Q('What does the model use to pick a tool?', ['The tool\'s source code', 'Its name, description and input schema', 'The server\'s IP address', 'Random choice only'], 1, 'Only the definition sent in the request is visible to the model.'),
      Q('Two tools are both described as "search". What is the likely result?', ['Perfect choices', 'Inconsistent choices between them', 'Faster responses', 'No effect'], 1, 'Overlapping descriptions make the choice ambiguous.'),
    ],
    refs: ['anthropic-writing-tools', 'claude-define-tools', 'claude-tool-use', 'toolformer-paper'],
  },
  {
    id: 'p12-1-function-calling', minutes: 9, level: 'Intermediate',
    summary: 'Function calling lets a model request a function with structured arguments. Your code validates the arguments against the schema, runs the function, and returns the result or a clear error marked as such.',
    keywords: ['function calling', 'tool use', 'json schema', 'validation', 'tool_result', 'is_error'],
    goals: ['Define a function with an input schema', 'Validate model arguments', 'Return results and errors in the right format', 'Let the model recover from errors'],
    what: '**Function calling** (tool use) turns a model reply into a structured request: a function **name** and **arguments** matching an **input schema** (JSON Schema). Your code must **validate** the arguments, because models can produce wrong types, unknown fields or out-of-range values. If valid, run the function and return a **tool_result** with the output. If not, return a tool_result with a clear message and **is_error** set, so the model can correct the call. Never pass unvalidated arguments to code with side effects.',
    why: 'Structured calls connect models to real systems. Validation is the boundary that keeps bad arguments from reaching them.',
    analogy: 'A form with required fields and allowed values. If a field is wrong, the clerk hands the form back with a note instead of processing it.',
    steps: [
      S('Schema', 'SCHEMA', 'get_weather takes a required city and an optional unit, C or F. No other fields are allowed.', {
        ents: {
          c: card(0, 0, 'input_schema', ['city: string (required)', 'unit: "C" or "F"', 'additionalProperties: false'], { tone: 'blue' }),
        },
      }, { hud: [['Required', 'city']] }),
      S('Valid call', 'VALID', 'The model sends city Lisbon. Validation passes, the function runs, and the result goes back with is_error false.', {
        ents: {
          c: null,
          m: bot(...xy(-260, 0), { label: 'model', color: 'purple' }),
          v: shield(...xy(20, 0), { label: 'validate', color: 'green' }),
          f: srv(...xy(280, 0), { label: 'get_weather', color: 'blue' }),
        },
        links: { mv: ln('m', 'v', { label: '{city: Lisbon}' }), vf: ln('v', 'f') },
      }, { hud: [['Result', '18 C']], events: [pk('mv', 'tool_use', { c: 'request' }), pk('vf', 'call', { c: 'request' })] }),
      S('Invalid call', 'INVALID', 'The model sends unit K. Validation fails and the tool_result explains why, with is_error true. The function never runs.', {
        ents: {
          m: null, v: null, f: null,
          c2: card(0, 0, 'tool_result', ['tool_use_id: t2', 'content: invalid input: \'K\' is not one of [\'C\', \'F\']', 'is_error: true'], { tone: 'red' }),
        },
      }, { hud: [['Function ran', 'no']] }),
      S('Model corrects itself', 'RECOVER', 'Given a clear error, the model can retry with a valid unit or ask the user.', {
        ents: {
          c2: null,
          k: toks(0, 0, [{ t: 'unit K: error', c: 'r' }, { t: 'model reads error', c: 'y' }, { t: 'retry with unit C', c: 'g' }], { title: 'recovery' }),
        },
      }, { hud: [['Errors', 'informative']] }),
    ],
    examples: [
      'Validating a date range before running a reporting query.',
      'Rejecting unknown fields so the model cannot pass hidden parameters.',
      'Returning "order not found" as an error result instead of throwing an exception.',
    ],
    code: { lang: 'python', title: 'validate, run, return', src: `
# Function calling: validate the model's arguments, run the function, and return a result or a clear error.
import json
from jsonschema import validate, ValidationError
SCHEMA = {"type": "object", "properties": {"city": {"type": "string"}, "unit": {"enum": ["C", "F"]}},
          "required": ["city"], "additionalProperties": False}
def get_weather(city, unit="C"): return {"city": city, "temp": 18 if unit == "C" else 64, "unit": unit}

def handle(tool_use):
    try:
        validate(tool_use["input"], SCHEMA)
        content, err = json.dumps(get_weather(**tool_use["input"])), False
    except ValidationError as e:
        content, err = f"invalid input: {e.message}", True
    return {"type": "tool_result", "tool_use_id": tool_use["id"], "content": content, "is_error": err}

print(handle({"id": "t1", "name": "get_weather", "input": {"city": "Lisbon"}}))
print(handle({"id": "t2", "name": "get_weather", "input": {"city": "Lisbon", "unit": "K"}}))`, caption: 'Output: a successful tool_result with the weather, then an error tool_result for unit K with is_error True. Validation uses the jsonschema library; the result dictionaries follow the Claude tool_result shape.' },
    details: [
      'Some APIs offer strict schema modes that constrain arguments; validate anyway before side effects.',
      'Keep error messages short, specific and free of internal details.',
      'Log validation failures; spikes often mean a prompt or tool description needs work.',
    ],
    myths: [
      ['"The model always produces valid arguments."', 'Arguments can be wrong; validation is required.'],
      ['"Errors should be hidden from the model."', 'Clear errors let the model fix the call.'],
    ],
    recap: ['Define tools with a JSON Schema.', 'Validate before running.', 'Return results or clear errors with is_error.'],
    quiz: [
      Q('Arguments fail validation. What should the tool_result contain?', ['Nothing', 'A clear error message with is_error set', 'A random value', 'The full stack trace'], 1, 'An informative error lets the model correct its call.'),
      Q('Why set additionalProperties to false?', ['To allow any field', 'To reject fields not defined in the schema', 'To speed up the model', 'To make fields optional'], 1, 'Unknown fields are rejected, preventing hidden parameters.'),
    ],
    refs: ['claude-define-tools', 'claude-handle-tool-calls', 'python-jsonschema', 'json-schema'],
  },
  {
    id: 'p12-1-observation-and-execution', minutes: 8, level: 'Intermediate',
    summary: 'After a tool runs, its raw output becomes an observation for the model. Turn large, noisy outputs into short, structured observations with counts, key items and a note about what was left out.',
    keywords: ['observation', 'tool output', 'truncation', 'pagination', 'context budget', 'summarization'],
    goals: ['Explain the role of observations in the loop', 'Shrink raw tool output to what matters', 'Tell the model what was omitted', 'Offer pagination instead of dumping everything'],
    what: 'The **observation** is what the model sees after an action. Raw tool output can be huge (40 tickets with long bodies) and full of irrelevant fields. Sending it all wastes **context**, costs money and can bury the important part. Shape observations: return **counts**, the **key fields** of the first few items, and a **note** about what was omitted, with a way to **page** for more. Keep a consistent structure so the model learns how to read it. Store the full output elsewhere if it is needed later.',
    why: 'The quality of observations largely decides the quality of the agent\'s next decision, so tool results must be clear and compact.',
    analogy: 'A briefing note for a busy executive: the key numbers and top items, with the full report available on request.',
    steps: [
      S('Raw output', 'RAW', 'The ticket search returns 40 tickets with long bodies: about 38,000 characters.', {
        ents: {
          t: blk(...xy(-240, 0), { label: 'search_tickets', color: 'orange' }),
          r: doc(...xy(120, 0), { label: '38,208 chars', color: 'red' }),
        },
        links: { tr: ln('t', 'r', { label: 'raw' }) },
      }, { hud: [['Raw', '38,208 chars']], events: [pk('tr', 'rows', { c: 'message' })] }),
      S('Shape it', 'SHAPE', 'The observation keeps totals, the first five open tickets\' ids and subjects, and a note about the rest.', {
        ents: {
          t: null, r: null,
          c: card(0, 0, 'observation', ['total: 40, open: 27', 'first_open: T1, T2, T4, T5, T7 (id + subject)', 'note: 22 more open tickets not shown;', '      ask to page if needed'], { tone: 'green' }),
        },
      }, { hud: [['Observation', '321 chars']] }),
      S('Size difference', 'SIZE', 'The observation is about 120 times smaller and contains what the model needs to decide.', {
        ents: {
          c: null,
          b: bars(0, 0, [{ l: 'raw output', v: 38208, vl: '38,208', c: 'r' }, { l: 'observation', v: 321, vl: '321', c: 'g' }], { title: 'characters', max: 38208 }),
        },
      }, { hud: [['Smaller', 'about 120x']] }),
      S('Observation rules', 'RULES', 'Keep observations consistent, compact and honest about what is missing, truncated or failed.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'counts first', c: 'b' }, { t: 'key fields only', c: 'o' }, { t: 'say what is omitted', c: 'y' }, { t: 'offer paging', c: 'g' }, { t: 'same shape every time', c: 'p' }], { title: 'rules', maxW: 1 }),
        },
      }, { hud: [['Full data', 'stored separately']] }),
    ],
    examples: [
      'A file-search tool returning matching file paths and line numbers, not whole files.',
      'A web tool returning the page title and the relevant paragraphs.',
      'A database tool returning a row count and the first 10 rows.',
    ],
    code: { lang: 'python', title: 'shaping a large tool output', src: `
# Observations: turn raw tool output into a short, structured result the model can use.
import json
raw = [{"id": f"T{i}", "status": "open" if i % 3 else "closed", "subject": f"Login issue #{i}",
        "body": "Long customer message " * 40} for i in range(1, 41)]   # 40 tickets with long bodies

def observe(rows, max_items=5):
    open_rows = [r for r in rows if r["status"] == "open"]
    return {"total": len(rows), "open": len(open_rows),
            "first_open": [{"id": r["id"], "subject": r["subject"]} for r in open_rows[:max_items]],
            "note": f"{len(open_rows) - max_items} more open tickets not shown; ask to page if needed"}

print("raw size (chars):        ", len(json.dumps(raw)))
obs = observe(raw)
print("observation size (chars):", len(json.dumps(obs)))
print(json.dumps(obs, indent=1)[:300])`, caption: 'Output: raw size 38,208 characters, observation 321 characters, then the start of the observation JSON. The ticket data is generated for the demo.' },
    details: [
      'Never silently truncate; the model may assume it saw everything.',
      'Errors are observations too: make them short and specific.',
      'Context editing features can remove old tool results automatically in long runs.',
    ],
    myths: [
      ['"More data in the observation helps the model."', 'Irrelevant data costs tokens and can distract it.'],
      ['"Truncating is enough."', 'Without a note, the model does not know that data is missing.'],
    ],
    recap: ['Observations feed the next decision.', 'Keep them small, structured and honest.', 'Offer paging; store full data separately.'],
    quiz: [
      Q('Why tell the model how many items were omitted?', ['It is required by JSON', 'So it knows the list is incomplete and can ask for more', 'To use more tokens', 'To hide data'], 1, 'Knowing data is missing changes what the model should do next.'),
      Q('What is the main cost of dumping raw tool output into context?', ['Nothing', 'Wasted tokens and a buried signal', 'Faster replies', 'Better accuracy always'], 1, 'Large raw outputs are costly and make key facts harder to find.'),
    ],
    refs: ['anthropic-writing-tools', 'claude-context-editing', 'anthropic-context-eng', 'claude-handle-tool-calls'],
  },
  {
    id: 'p12-1-error-handling-and-recovery', minutes: 9, level: 'Intermediate',
    summary: 'Agents meet two kinds of errors: transient ones (timeouts, rate limits) that are worth retrying, and input errors that the model can fix if told clearly. Retry the first, report the second, and fall back when retries run out.',
    keywords: ['error handling', 'retries', 'transient errors', 'fallback', 'recovery', 'is_error'],
    goals: ['Tell transient from permanent errors', 'Retry transient errors with a limit', 'Report input errors to the model', 'Use fallbacks when a tool stays down'],
    what: 'Tool calls fail. **Transient** errors (timeouts, rate limits, temporary outages) often succeed on **retry**, ideally with back-off and a retry limit. **Input** errors (wrong id format, missing field) will fail every time, so return them to the model as a clear **error result**; it can correct the input or ask the user. When retries run out, use a **fallback**: another tool, a cached answer, or a message to the user. Record every failure in the trace for later analysis.',
    why: 'Agents with poor error handling either give up too early or retry pointless calls until they hit limits.',
    analogy: 'Calling a busy phone line (try again shortly) versus dialling a wrong number (no point redialling: check the number).',
    steps: [
      S('Two kinds of errors', 'KINDS', 'The right response depends on whether trying again can help.', {
        ents: {
          t: tbl(0, 0, ['error', 'kind', 'response'], [['timeout, 429, 503', 'transient', 'retry with back-off'], ['bad id format, missing field', 'input', 'tell the model'], ['retries exhausted', 'outage', 'fallback']], { title: 'error handling' }),
        },
      }, { hud: [['Kinds', '2 + fallback']] }),
      S('Retry transient errors', 'RETRY', 'The search tool times out twice, then succeeds on the third attempt.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'attempt 1: timeout', c: 'r' }, { t: 'attempt 2: timeout', c: 'r' }, { t: 'attempt 3: doc-7 found', c: 'g' }], { title: 'flaky_search' }),
        },
      }, { hud: [['Attempts', '3']] }),
      S('Report input errors', 'REPORT', 'An order id without the A prefix fails at once. Retrying would not help, so the error goes back to the model, which retries with A1001 and succeeds.', {
        ents: {
          k: toks(0, 0, [{ t: 'lookup 1001: unknown order id format', c: 'r' }, { t: 'model fixes input', c: 'y' }, { t: 'lookup A1001: shipped', c: 'g' }], { title: 'strict_lookup', maxW: 1 }),
        },
      }, { hud: [['Retries', '0 wasted']] }),
      S('Fallback', 'FALLBACK', 'If the search stays down after three attempts, the agent uses a cached FAQ answer or tells the user it cannot check right now.', {
        ents: {
          k: null,
          c: card(0, 0, 'fallback options', ['another tool with the same purpose', 'cached or default answer', 'honest message to the user', 'log for follow-up'], { tone: 'amber' }),
        },
      }, { hud: [['Never', 'silent failure']] }),
    ],
    examples: [
      'Retrying a web fetch after a 503 with exponential back-off.',
      'Returning "date must be YYYY-MM-DD" so the model reformats its input.',
      'Switching to a backup search provider when the primary is down.',
    ],
    code: { lang: 'python', title: 'retry, report, fall back', src: `
# Error handling and recovery: retry transient errors, report other errors back to the model, then fall back.
class Transient(Exception): pass
calls = {"n": 0}
def flaky_search(q):
    calls["n"] += 1
    if calls["n"] < 3: raise Transient("timeout")
    return ["doc-7: Refunds within 30 days"]
def strict_lookup(order_id):
    if not order_id.startswith("A"): raise ValueError(f"unknown order id format: {order_id}")
    return {"status": "shipped"}

def call_tool(fn, arg, retries=3):
    for attempt in range(1, retries + 1):
        try:
            return {"ok": True, "result": fn(arg), "attempts": attempt}
        except Transient:
            continue                                  # transient: try again
        except ValueError as e:
            return {"ok": False, "error": str(e), "attempts": attempt}   # model can fix its input
    return {"ok": False, "error": "service unavailable, use fallback", "attempts": retries}

print(call_tool(flaky_search, "refunds"))
print(call_tool(strict_lookup, "1001"))
print(call_tool(strict_lookup, "A1001"))`, caption: 'Output: flaky_search succeeds on attempt 3; strict_lookup("1001") returns an error after 1 attempt; strict_lookup("A1001") succeeds. Exceptions stand in for real tool failures.' },
    details: [
      'Add jittered exponential back-off between retries to avoid hammering a struggling service.',
      'Count retries against the agent\'s budgets too.',
      'Avoid retrying actions with side effects unless they are idempotent (safe to repeat).',
    ],
    myths: [
      ['"Retry every error a few times."', 'Input errors fail every time; retrying wastes time and money.'],
      ['"Hide errors from the model so it stays on track."', 'Clear errors help it recover correctly.'],
    ],
    recap: ['Retry transient errors with limits.', 'Report input errors to the model.', 'Fall back honestly when retries run out.'],
    quiz: [
      Q('Which error is worth retrying?', ['Unknown order id format', 'A network timeout', 'Missing required field', 'Permission denied'], 1, 'Timeouts are often temporary; the others will fail again.'),
      Q('Why be careful retrying a payment tool call?', ['Payments are slow', 'Repeating it could charge twice unless the call is idempotent', 'Payments never fail', 'It is illegal'], 1, 'Side-effecting calls must be safe to repeat before retrying.'),
    ],
    refs: ['claude-handle-tool-calls', 'aws-backoff', 'claude-errors', 'anthropic-writing-tools'],
  },
];
