// Phase 7, section 4: Structured Outputs and Tool Calling
import { Q, S, par, bars, card, db, doc, ln, lock, note, pk, pulse, shield, srv, stk, tbl, toks, usr, xy } from '../../engine/kit.js';

export default [
  {
    id: 'p7-4-structured-json-outputs', minutes: 10, level: 'Intermediate',
    summary: 'Structured outputs make the model return data your code can use directly, usually JSON matching a defined shape. Define the shape once as a typed model, request it, and validate every reply.',
    keywords: ['structured outputs', 'json output', 'json mode', 'pydantic', 'typed outputs', 'parsing', 'validation'],
    goals: ['Define an output shape as a typed model', 'Parse replies robustly', 'Validate and report precise errors', 'Know what provider structured output modes guarantee'],
    what: 'When code, not a person, consumes the answer, ask for **structured output**: JSON with known fields and types. Define the shape once, for example as a **Pydantic model**, which gives you validation and a JSON Schema for free. Ask for that shape in the prompt or, better, through the provider\'s **structured output** or JSON schema mode, which constrains generation so replies match the schema. Then **parse and validate** every reply: wrong enum values, missing fields or out-of-range numbers become clear errors, not silent bad data.',
    why: 'Extraction, classification, routing and agents all need machine-readable answers. Structured outputs turn the LLM into a reliable component instead of a source of free text to scrape.',
    analogy: 'A web form instead of a free-text email. Each answer lands in the right box with the right type, and the form refuses "maybe" in a date field.',
    steps: [
      S('Define the shape', 'MODEL', 'One typed model describes the output: category is one of three values, urgency is 1 to 3, summary is at most 120 characters.', {
        ents: {
          c: card(0, 0, 'class Ticket(BaseModel)', ['category: "billing" | "technical" | "account"', 'urgency: int, 1 <= urgency <= 3', 'summary: str, max 120 chars'], { tone: 'blue' }),
        },
      }, { hud: [['Fields', 3]] }),
      S('Same shape, three uses', 'REUSE', 'The model class generates the JSON Schema you send to the API, validates replies, and gives your code typed objects.', {
        ents: {
          c: card(-250, 0, 'Ticket model', ['single source of truth'], { tone: 'blue' }),
          s: card(120, -110, 'JSON Schema', ['sent with the request'], { tone: 'paper' }),
          v: card(120, 0, 'validation', ['check every reply'], { tone: 'amber' }),
          o: card(120, 110, 'typed object', ['ticket.urgency in code'], { tone: 'green' }),
        },
        links: { cs: ln('c', 's'), cv: ln('c', 'v'), co: ln('c', 'o') },
      }, { hud: [['Definitions', 1]] }),
      S('Parse and validate', 'CHECK', 'A fenced JSON reply parses into a Ticket. A reply with category "refunds" fails with a precise message.', {
        ents: {
          c: null, s: null, v: null, o: null,
          a: card(-220, 0, '```json {...billing, 2...}```', ['-> Ticket(category=billing,', '   urgency=2, ...)'], { tone: 'green' }),
          b: card(220, 0, '{"category": "refunds", ...}', ['-> 1 error: category must be', '   billing, technical or account'], { tone: 'red' }),
        },
      }, { hud: [['Valid', '1 of 2']] }),
      S('Constrained generation', 'GUARANTEE', 'Provider structured output modes make replies follow the schema. Validation still catches rules the schema cannot express, and refusals or truncation still need handling.', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['approach', 'valid JSON shape', 'your business rules'], [['prompt only', 'usually', 'not checked'], ['structured output mode', 'enforced (when supported)', 'not checked'], ['+ Pydantic validation', 'checked', 'checked']], { title: 'combine both', hl: { 2: 'g' } }),
        },
      }, { hud: [['Always', 'validate']] }),
    ],
    examples: [
      'Extracting invoice number, date, total and currency from emails into a typed record.',
      'Routing tickets with a category and urgency object that feeds a queue system.',
      'Agents returning a typed plan (list of steps) that code then executes.',
    ],
    code: { lang: 'python', title: 'typed outputs with Pydantic', src: `
import json
from typing import Literal
from pydantic import BaseModel, Field, ValidationError

class Ticket(BaseModel):
    category: Literal["billing", "technical", "account"]
    urgency: int = Field(ge=1, le=3)
    summary: str = Field(max_length=120)

def parse(reply: str) -> Ticket:
    text = reply.strip()
    if text.startswith("\`\`\`"):                          # tolerate a fenced code block
        text = text.split("\\n", 1)[1].rsplit("\`\`\`", 1)[0]
    return Ticket.model_validate(json.loads(text))

good = '\`\`\`json\\n{"category": "billing", "urgency": 2, "summary": "Charged twice in March"}\\n\`\`\`'
bad = '{"category": "refunds", "urgency": 2, "summary": "Wants money back"}'
print(parse(good))
try:
    parse(bad)
except ValidationError as e:
    print(e.error_count(), "error:", e.errors()[0]["loc"], e.errors()[0]["msg"])
print(json.dumps(Ticket.model_json_schema()["properties"]["category"]))`, caption: 'Output (pydantic 2.13): category=\'billing\' urgency=2 summary=\'Charged twice in March\', then "1 error: (\'category\',) Input should be \'billing\', \'technical\' or \'account\'", then the generated JSON Schema for category.' },
    details: [
      'Keep schemas simple: flat objects, enums, required fields. Deeply nested optional structures are harder for models and for validation.',
      'Field descriptions in the schema act as instructions; write them clearly.',
      'Some structured output modes support only a subset of JSON Schema features; check the provider documentation.',
    ],
    myths: [
      ['"JSON mode means the data is correct."', 'It means the data parses and matches a shape. Values can still be wrong; validate and evaluate.'],
      ['"Regex scraping of free text is good enough."', 'It breaks on small wording changes; structured outputs are far more robust.'],
    ],
    recap: ['Define the output once as a typed model.', 'Use structured output modes where available.', 'Parse and validate every reply.'],
    quiz: [
      Q('What does a Pydantic model give you for LLM outputs?', ['Faster generation', 'A JSON Schema, validation and typed objects from one definition', 'Lower token prices', 'Streaming'], 1, 'One class serves as the schema you send, the validator you run and the typed result your code uses.'),
      Q('A provider\'s structured output mode is on. Do you still need validation?', ['No, never', 'Yes, for business rules and edge cases like refusals', 'Only for images', 'Only in development'], 1, 'Constrained decoding enforces shape, but business rules, refusals and truncation still need checks.'),
    ],
    refs: ['claude-structured-outputs', 'pydantic', 'json-schema'],
  },
  {
    id: 'p7-4-json-schema', minutes: 10, level: 'Intermediate',
    summary: 'JSON Schema is a standard vocabulary for describing JSON data: types, required fields, enums, patterns and ranges. LLM APIs use it to define structured outputs and tool inputs, and validators use it to check data.',
    keywords: ['json schema', 'schema validation', 'required', 'enum', 'pattern', 'additionalProperties', 'draft 2020-12'],
    goals: ['Read and write a JSON Schema', 'Use enum, pattern, minimum and required', 'Forbid unexpected fields', 'Validate data and report all errors'],
    what: '**JSON Schema** describes what valid JSON looks like. Key keywords: **type** (object, string, number, integer, boolean, array), **properties** and **required** for objects, **enum** for fixed choices, **pattern** for regex-checked strings, **minimum/maximum** for numbers, **maxLength** for strings, **items** for arrays and **additionalProperties: false** to reject unknown fields. Tool definitions in LLM APIs use JSON Schema for their inputs, and structured output modes use it for replies.',
    why: 'A good schema is both documentation for the model and a contract your code can check. Most tool-calling bugs trace back to loose or unclear schemas.',
    analogy: 'A building inspector\'s checklist: every room listed, sizes within limits, only approved materials, and nothing built that is not on the plan.',
    steps: [
      S('A refund request schema', 'SCHEMA', 'Four properties, three required, and no extra fields allowed.', {
        ents: {
          t: tbl(0, 0, ['property', 'rule'], [['order_id', 'string, pattern ^A[0-9]{2,6}$'], ['reason', 'enum: damaged, late, wrong_item, other'], ['amount', 'number, minimum 0'], ['notes', 'string, maxLength 200 (optional)'], ['(anything else)', 'not allowed']], { title: 'refund_request', cellC: { '4,1': 'r' } }),
        },
      }, { hud: [['Required', 'order_id, reason, amount']] }),
      S('Valid data', 'PASS', '{"order_id": "A12", "reason": "damaged", "amount": 49.0} meets every rule.', {
        ents: {
          t: null,
          c: card(0, 0, 'candidate 1', ['order_id: "A12"', 'reason: "damaged"', 'amount: 49.0'], { tone: 'green' }),
        },
      }, { hud: [['Errors', 0, 'good']] }),
      S('Invalid data, every error reported', 'FAIL', 'A second candidate breaks four rules at once; the validator lists all of them, which makes a precise retry message possible.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: '\'priority\' not allowed', c: 'r' }, { t: '-5 below minimum 0', c: 'r' }, { t: '\'12\' does not match pattern', c: 'r' }, { t: '\'broken\' not in enum', c: 'r' }], { title: 'validation errors', maxW: 520 }),
        },
      }, { hud: [['Errors', 4, 'bad']] }),
      S('Schemas guide the model too', 'DESCRIBE', 'Add descriptions and examples to properties. The model reads them when filling in values, so "order id, e.g. A12" prevents many mistakes.', {
        ents: {
          k: null,
          c: card(0, 0, '"order_id"', ['type: string', 'pattern: ^A[0-9]{2,6}$', 'description: "Customer order id, e.g. A12"'], { tone: 'blue' }),
        },
      }, { hud: [['Descriptions', 'instructions for the model']] }),
    ],
    examples: [
      'A tool input schema with an enum of allowed report types.',
      'Rejecting replies with extra fields using additionalProperties: false.',
      'Sharing one schema file between a backend validator and the LLM tool definition.',
    ],
    code: { lang: 'python', title: 'validate data against a JSON Schema', src: `
from jsonschema import Draft202012Validator

schema = {
    "type": "object",
    "properties": {
        "order_id": {"type": "string", "pattern": "^A[0-9]{2,6}$"},
        "reason": {"type": "string", "enum": ["damaged", "late", "wrong_item", "other"]},
        "amount": {"type": "number", "minimum": 0},
        "notes": {"type": "string", "maxLength": 200},
    },
    "required": ["order_id", "reason", "amount"],
    "additionalProperties": False,
}
validator = Draft202012Validator(schema)

for candidate in [
    {"order_id": "A12", "reason": "damaged", "amount": 49.0},
    {"order_id": "12", "reason": "broken", "amount": -5, "priority": "high"},
]:
    errors = sorted(validator.iter_errors(candidate), key=lambda e: list(e.path))
    print("valid" if not errors else [e.message for e in errors])`, caption: 'Output (jsonschema 4.26): "valid" for the first candidate, then four error messages for the second (extra property, minimum, pattern, enum).' },
    details: [
      'The current JSON Schema release is draft 2020-12; validators let you pick the draft explicitly.',
      'Some LLM structured output features support only part of JSON Schema (for example limited pattern or format support).',
      'Generating schemas from typed models (Pydantic, Zod) keeps code and schema in sync.',
    ],
    myths: [
      ['"Schemas are only for validation after the fact."', 'In LLM apps the schema is also part of the prompt; descriptions steer generation.'],
      ['"A loose schema is more flexible and therefore better."', 'Loose schemas let bad data through and give the model less guidance.'],
    ],
    recap: ['type, properties, required, enum, pattern, minimum, additionalProperties.', 'Validators report every error precisely.', 'Descriptions in schemas guide the model.'],
    quiz: [
      Q('Which keyword rejects fields that are not listed in properties?', ['required', 'additionalProperties: false', 'enum', 'pattern'], 1, 'Setting additionalProperties to false makes any unlisted field a validation error.'),
      Q('How do you restrict "reason" to four allowed values?', ['pattern', 'enum', 'maxLength', 'minimum'], 1, 'The enum keyword lists the exact permitted values, and anything else fails validation.'),
    ],
    refs: ['json-schema', 'python-jsonschema', 'claude-define-tools'],
  },
  {
    id: 'p7-4-function-calling', minutes: 11, level: 'Intermediate',
    summary: 'Function (tool) calling lets a model ask your code to run a function. You describe tools with names, descriptions and input schemas; the model returns a structured call; your code runs it and sends back the result.',
    keywords: ['function calling', 'tool calling', 'tool use', 'tool definitions', 'tool_use', 'tool_result', 'agents'],
    goals: ['Describe a tool to a model', 'Recognise a tool call in the response', 'Run the tool and return the result', 'Explain why the model never runs code itself'],
    what: '**Function calling** (also called **tool use**) connects LLMs to real systems. You send **tool definitions**: a name, a description and a JSON Schema for the input. When the model decides a tool would help, it stops with a **tool call**: the tool name and arguments as JSON, plus an id. **Your code** runs the matching function and sends a **tool result** back, referencing the call id. The model then uses the result to answer or to call more tools. The model never executes anything itself; it only proposes calls.',
    why: 'Tools let models look up live data, take actions and use exact computation. They are the foundation of agents and of most useful LLM integrations.',
    analogy: 'A manager who cannot leave the office but can send request slips. They write "check order A12 status" on a slip; an assistant runs to the warehouse and brings back the answer.',
    steps: [
      S('Describe the tool', 'DEFINE', 'The model only sees the name, description and input schema, so write them clearly.', {
        ents: {
          c: card(0, 0, 'tool: get_order_status', ['description: Look up the shipping status', '  of a customer order by its id, e.g. A12.', 'input_schema: { order_id: string } (required)'], { tone: 'blue' }),
        },
      }, { hud: [['Tools offered', 1]] }),
      S('The model asks for a call', 'TOOL CALL', 'For "Where is my order A12?" the model stops with stop reason tool_use and a call: get_order_status({"order_id": "A12"}), id call_1.', {
        ents: {
          c: null,
          u: usr(...xy(-300, 0), { label: 'user' }),
          a: srv(...xy(-60, 0), { label: 'your app', color: 'blue' }),
          m: srv(...xy(200, 0), { label: 'LLM', color: 'purple' }),
        },
        links: { ua: ln('u', 'a'), am: ln('a', 'm', { label: 'messages + tools' }) },
      }, { hud: [['Stop reason', 'tool_use']], events: [pk('ua', '"Where is A12?"', { c: 'request' }), pk('am', 'request', { c: 'request' }), pulse('m'), note('m', 'tool call: A12')] }),
      S('Your code runs it', 'EXECUTE', 'The app looks up the function by name, runs it with the arguments, and gets {"status": "shipped", "eta": "2025-03-14"}.', {
        ents: {
          u: null,
          f: db(...xy(-60, 170), { label: 'orders service', color: 'green' }),
        },
        links: { af: ln('a', 'f', { label: 'get_order_status(A12)' }) },
      }, { hud: [['Executed by', 'your code', 'good']], events: [pk('af', 'A12', { c: 'request' }), pulse('f')] }),
      S('Return the result', 'RESULT', 'The result goes back as a tool_result linked to call_1. The model now writes the answer: "Your order A12 has shipped and should arrive on 14 March."', {
        ents: {
          f: null,
          r: card(240, 150, 'final answer', ['Your order A12 has shipped and', 'should arrive on 14 March.'], { tone: 'green' }),
        },
        links: { af: null, am: ln('a', 'm', { label: 'tool_result (call_1)' }), mr: ln('m', 'r') },
      }, { hud: [['Round trips', 2]], events: [pk('am', 'result', { c: 'message' }), pk('mr', 'answer', { c: 'message' })] }),
    ],
    examples: [
      'A support bot calling get_order_status and search_help_center.',
      'A data assistant calling run_sql_query with a read-only connection.',
      'A calendar assistant calling find_free_slots, then create_event after the user confirms.',
    ],
    code: { lang: 'python', title: 'one tool call, end to end (simulated model reply)', src: `
import json

# 1) Describe the tool to the model: name, description and a JSON Schema for its input
TOOLS = [{
    "name": "get_order_status",
    "description": "Look up the shipping status of a customer order by its id, e.g. A12.",
    "input_schema": {"type": "object",
                     "properties": {"order_id": {"type": "string"}},
                     "required": ["order_id"]},
}]

def get_order_status(order_id):                       # 2) your real function
    return {"order_id": order_id, "status": "shipped", "eta": "2025-03-14"}

# 3) The model replies with a tool call instead of text (simulated reply in a typical shape)
model_reply = {"stop_reason": "tool_use",
               "content": [{"type": "tool_use", "id": "call_1", "name": "get_order_status",
                            "input": {"order_id": "A12"}}]}

REGISTRY = {"get_order_status": get_order_status}
results = []
for block in model_reply["content"]:
    if block["type"] == "tool_use":
        output = REGISTRY[block["name"]](**block["input"])          # 4) your code runs the tool
        results.append({"type": "tool_result", "tool_use_id": block["id"], "content": json.dumps(output)})

# 5) Send the result back as the next user turn; the model then writes the final answer
print(json.dumps({"role": "user", "content": results}, indent=1))`, caption: 'Output: the user message containing one tool_result for call_1 with the order status JSON. The model\'s tool_use reply is simulated in the shape used by Anthropic\'s Messages API; other providers use similar structures with different field names.' },
    details: [
      'Providers let you control tool choice: let the model decide, force a specific tool, or forbid tools for a turn.',
      'Tool definitions count as input tokens on every request that includes them.',
      'Toolformer (Schick et al., 2023) showed models can learn when to call tools; modern APIs build tool use into instruction tuning.',
    ],
    myths: [
      ['"The model runs my functions."', 'The model only returns a structured request. Your code decides whether and how to run it.'],
      ['"Function calling guarantees correct arguments."', 'Arguments can be wrong or malicious; validate them before execution.'],
    ],
    recap: ['Define tools: name, description, input schema.', 'Model returns a tool call; your code executes it.', 'Send the tool result back with the call id.'],
    quiz: [
      Q('Who executes the function in tool calling?', ['The LLM provider', 'Your application code', 'The user\'s browser', 'Nobody'], 1, 'The model only proposes a call with arguments; your code chooses to run it and returns the result.'),
      Q('Why does a tool result include the call id?', ['For billing', 'So the model can match each result to the call that requested it', 'To encrypt it', 'It is optional decoration'], 1, 'With several calls in flight, the id links each result to its request so the model reads them correctly.'),
    ],
    refs: ['claude-tool-use', 'claude-define-tools', 'toolformer-paper'],
  },
  {
    id: 'p7-4-tool-selection', minutes: 9, level: 'Intermediate',
    summary: 'Tool selection is about which tools the model can choose from and how well it chooses. Offer only the tools a user may use and a task needs, give them distinct names and clear descriptions, and test selection accuracy.',
    keywords: ['tool selection', 'tool descriptions', 'tool routing', 'tool_choice', 'least privilege', 'tool count'],
    goals: ['Filter tools by permission and task', 'Write descriptions that prevent confusion', 'Use tool choice settings', 'Measure selection accuracy'],
    what: 'The model picks a tool from the definitions you send, guided by names and descriptions. Selection gets worse when there are **many similar tools** or vague descriptions, and every definition costs tokens. Good practice: **filter tools per request** by the user\'s **permissions** and the task, give tools **distinct names** and **descriptions** that say when to use them and when not to, use **tool choice** settings to force or forbid tool use when you know the answer, and **evaluate** selection on labelled examples.',
    why: 'Wrong tool choices cause wrong actions, wasted calls and confusing answers. Offering a tool the user should not have is a security issue, not just a quality issue.',
    analogy: 'A toolbox for a specific job. An electrician on a socket repair gets the screwdriver and voltage tester, not the chainsaw, and each tool is clearly labelled.',
    steps: [
      S('Filter by permission', 'PERMISSIONS', 'Customers never see refund or account-editing tools. Agents see them. Analysts get reporting tools only.', {
        ents: {
          t: tbl(0, 0, ['tool', 'customer', 'agent', 'analyst'], [['search_help_center', 'yes', 'yes', 'no'], ['get_order_status', 'yes', 'yes', 'no'], ['issue_refund', 'no', 'yes', 'no'], ['edit_user_account', 'no', 'yes', 'no'], ['run_sql_report', 'no', 'no', 'yes']], { title: 'tool access by role', cellC: { '2,1': 'r', '3,1': 'r' } }),
        },
      }, { hud: [['Principle', 'least privilege']] }),
      S('Filter by task', 'TASK', 'For a customer\'s order question, offer just two tools: 330 tokens of definitions instead of 1,310 for all five.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'customer order question', v: 330, vl: '330', c: 'g' }, { l: 'agent refund request', v: 890, vl: '890', c: 'b' }, { l: 'all tools', v: 1310, vl: '1,310', c: 'r' }], { title: 'tool definition tokens per request', w: 460 }),
        },
      }, { hud: [['Saved', '980 tokens']] }),
      S('Descriptions that disambiguate', 'DESCRIBE', 'Similar tools need descriptions that say when to use each one.', {
        ents: {
          b: null,
          a: card(-220, 0, 'confusing', ['search: "Search things"', 'lookup: "Look things up"'], { tone: 'red' }),
          c: card(220, 0, 'clear', ['search_help_center: articles by keyword;', '  not for order data', 'get_order_status: one order by id (A12)'], { tone: 'green' }),
        },
      }, { hud: [['Overlap', 'removed']] }),
      S('Test selection', 'EVALUATE', 'Label which tool (or none) each test request should trigger, run them, and measure accuracy. Re-test after adding or renaming tools.', {
        ents: {
          a: null, c: null,
          t: tbl(0, 0, ['request', 'expected tool', 'chosen'], [['Where is order A12?', 'get_order_status', 'get_order_status'], ['How do refunds work?', 'search_help_center', 'search_help_center'], ['Hi there!', 'none', 'none'], ['Change my email', 'edit_user_account', 'search_help_center']], { title: 'selection test (illustrative)', cellC: { '3,2': 'r' } }),
        },
      }, { hud: [['Accuracy', '3 / 4']] }),
    ],
    examples: [
      'An agent with 40 possible tools that offers only the 6 relevant to the current workflow.',
      'Forcing a specific extraction tool so the model always returns structured data.',
      'Renaming two overlapping tools after tests showed the model mixing them up.',
    ],
    code: { lang: 'python', title: 'offer tools by role and intent', src: `
ALL_TOOLS = {
    "search_help_center": {"desc": "Search help articles", "roles": {"customer", "agent"}, "tokens": 180},
    "get_order_status":   {"desc": "Look up an order", "roles": {"customer", "agent"}, "tokens": 150},
    "issue_refund":       {"desc": "Refund an order (money moves)", "roles": {"agent"}, "tokens": 260},
    "edit_user_account":  {"desc": "Change account details", "roles": {"agent"}, "tokens": 300},
    "run_sql_report":     {"desc": "Run analytics SQL", "roles": {"analyst"}, "tokens": 420},
}

def tools_for(role, intent):
    """Offer only tools this user may use and this task needs: fewer, clearer choices for the model."""
    allowed = {n: t for n, t in ALL_TOOLS.items() if role in t["roles"]}
    if intent == "order_question":
        allowed = {n: t for n, t in allowed.items() if n in ("get_order_status", "search_help_center")}
    return allowed

for role, intent in [("customer", "order_question"), ("agent", "refund_request")]:
    chosen = tools_for(role, intent)
    print(f"{role:8s} {intent:15s} -> {sorted(chosen)} ({sum(t['tokens'] for t in chosen.values())} tokens of definitions)")
print("all tools:", sum(t["tokens"] for t in ALL_TOOLS.values()), "tokens of definitions")`, caption: 'Output: the customer gets 2 tools (330 tokens of definitions), the agent gets 4 (890), against 1,310 for all tools. Token counts are example values.' },
    details: [
      'Permission checks must also happen when executing a tool; filtering the list is not enough on its own.',
      'Some platforms support tool search or deferred loading so large tool sets do not fill the context.',
      'Prefixing tool names by service (orders_get_status) helps when tools come from several systems.',
    ],
    myths: [
      ['"Give the model every tool and let it decide."', 'Large, overlapping tool lists reduce accuracy, cost tokens and widen the attack surface.'],
      ['"Hiding a tool from the list is enough security."', 'Always re-check permissions in the code that executes tools.'],
    ],
    recap: ['Offer tools by permission and task.', 'Distinct names and descriptions that say when (not) to use each.', 'Evaluate selection; re-check permissions at execution.'],
    quiz: [
      Q('A customer-facing bot can see an issue_refund tool. What is wrong?', ['Nothing', 'It violates least privilege; customers should not be offered that tool', 'The name is too long', 'It costs too few tokens'], 1, 'Tools should match the user\'s permissions; offering a refund tool to customers invites misuse.'),
      Q('The model keeps confusing two search tools. First fix?', ['Add more tools', 'Rewrite names and descriptions to say when to use each', 'Raise temperature', 'Remove the system prompt'], 1, 'Clear, distinct descriptions are the main signal the model uses to choose between tools.'),
    ],
    refs: ['claude-define-tools', 'claude-tool-use', 'bfcl'],
  },
  {
    id: 'p7-4-tool-argument-validation', minutes: 10, level: 'Intermediate',
    summary: 'Before running a tool, validate the model\'s arguments: types and formats against the schema, then business rules against your real data. Reject with a clear message the model can use to fix the call.',
    keywords: ['argument validation', 'input validation', 'pydantic', 'business rules', 'tool safety', 'defensive programming'],
    goals: ['Validate types, formats and ranges', 'Check business rules against the system of record', 'Return useful error messages', 'Treat model arguments as untrusted input'],
    what: 'Tool arguments come from a model that may misread the request, hallucinate ids or be manipulated by injected text, so treat them as **untrusted input**. Validate in two layers: **schema validation** (types, formats, ranges, required fields) and **business rules** checked against real data (the invoice exists, the refund does not exceed the total, the user owns the order). On failure, return a **specific error message** so the model can correct itself or ask the user.',
    why: 'Most damaging tool incidents come from executing arguments nobody checked: refunding the wrong amount, deleting the wrong record, querying another user\'s data.',
    analogy: 'A bank teller checking a withdrawal slip. The form must be filled correctly, and the account must exist, belong to the customer and have enough money, before any cash moves.',
    steps: [
      S('Layer 1: schema', 'FORMAT', 'invoice_id must match INV-<digits>, amount must be above 0, reason 3 to 200 characters. "88" fails the pattern.', {
        ents: {
          c: card(-220, 0, 'args', ['invoice_id: "88"', 'amount: 10', 'reason: "x"'], { tone: 'paper' }),
          r: card(220, 0, 'rejected', ['String should match', 'pattern ^INV-\\d+$'], { tone: 'red' }),
        },
        links: { cr: ln('c', 'r', { label: 'schema' }) },
      }, { hud: [['Layer', 'types and formats']] }),
      S('Layer 2: business rules', 'RULES', 'INV-88 exists, but a refund of 490 exceeds its total of 49. The schema cannot know that; your code checks the system of record.', {
        ents: {
          c: card(-260, 0, 'args', ['invoice_id: "INV-88"', 'amount: 490'], { tone: 'paper' }),
          d: db(...xy(0, 0), { label: 'invoices: INV-88 = 49.00', color: 'blue' }),
          r: card(260, 0, 'rejected', ['amount 490.0 exceeds', 'invoice total 49.0'], { tone: 'red' }),
        },
        links: { cd: ln('c', 'd', { label: 'look up' }), dr: ln('d', 'r') },
      }, { hud: [['Layer', 'real data']], events: [pk('cd', 'INV-88', { c: 'request' }), pk('dr', 'total 49', { c: 'message' })] }),
      S('Valid call', 'PASS', 'INV-88, amount 49, reason "damaged item" passes both layers and may proceed to execution (and approval, if required).', {
        ents: {
          c: card(-200, 0, 'args', ['invoice_id: "INV-88"', 'amount: 49', 'reason: "damaged item"'], { tone: 'paper' }),
          d: null,
          r: card(200, 0, 'ok', ['proceed to execution'], { tone: 'green' }),
        },
        links: { cr: ln('c', 'r') },
      }, { hud: [['Checks passed', 2, 'good']] }),
      S('Errors the model can use', 'FEEDBACK', 'Return the reason, not just "invalid". With "amount exceeds invoice total 49.0" the model can correct the amount or ask the user.', {
        ents: {
          c: null, r: null,
          t: tbl(0, 0, ['error message', 'model can...'], [['"invalid input"', 'only guess'], ['"invoice_id must look like INV-123"', 'fix the format'], ['"amount exceeds invoice total 49.0"', 'correct or ask the user'], ['"order belongs to another account"', 'stop and explain']], { title: 'helpful errors', cellC: { '0,1': 'r' } }),
        },
      }, { hud: [['Message', 'specific']] }),
    ],
    examples: [
      'Checking that a requested date range is not longer than 90 days before running a report tool.',
      'Verifying the logged-in user owns an order before returning its details.',
      'Rejecting SQL that is not a single SELECT statement in a reporting tool.',
    ],
    code: { lang: 'python', title: 'validate tool arguments in two layers', src: `
from pydantic import BaseModel, Field, ValidationError, field_validator

INVOICES = {"INV-88": 49.00, "INV-90": 120.00}           # what the system of record says

class RefundArgs(BaseModel):
    invoice_id: str = Field(pattern=r"^INV-\\d+$")
    amount: float = Field(gt=0)
    reason: str = Field(min_length=3, max_length=200)

    @field_validator("invoice_id")
    @classmethod
    def must_exist(cls, v):
        if v not in INVOICES:
            raise ValueError("unknown invoice")
        return v

def validate_refund(raw_args):
    args = RefundArgs.model_validate(raw_args)            # types, formats, ranges
    if args.amount > INVOICES[args.invoice_id]:            # business rule the schema cannot express
        raise ValueError(f"amount {args.amount} exceeds invoice total {INVOICES[args.invoice_id]}")
    return args

for raw in [{"invoice_id": "INV-88", "amount": 49, "reason": "damaged item"},
            {"invoice_id": "INV-88", "amount": 490, "reason": "damaged item"},
            {"invoice_id": "88", "amount": 10, "reason": "x"}]:
    try:
        print("ok:", validate_refund(raw))
    except (ValidationError, ValueError) as e:
        msg = e.errors()[0]["msg"] if isinstance(e, ValidationError) else str(e)
        print("rejected:", msg)`, caption: 'Output (pydantic 2.13): ok for INV-88 / 49, rejected for 490 (exceeds total 49.0), rejected for "88" (pattern mismatch).' },
    details: [
      'Always derive identity (which user) from your session, never from a model-supplied argument.',
      'Normalise inputs (trim spaces, upper-case ids) before validating to avoid needless failures.',
      'Log rejected calls; patterns of rejections reveal prompt problems or attacks.',
    ],
    myths: [
      ['"If the schema passed, the call is safe."', 'Schemas check shape, not whether the action is allowed or sensible with real data.'],
      ['"The model will not invent ids."', 'Models can and do hallucinate plausible-looking ids; check they exist and belong to the user.'],
    ],
    recap: ['Model arguments are untrusted input.', 'Validate schema, then business rules against real data.', 'Return specific errors the model can act on.'],
    quiz: [
      Q('Which check can a JSON Schema NOT do on its own?', ['Check that amount is a number', 'Check that the refund does not exceed the real invoice total', 'Check the id pattern', 'Check required fields'], 1, 'The invoice total lives in your database; only code that looks it up can enforce that rule.'),
      Q('Where should the acting user\'s identity come from?', ['A model-supplied user_id argument', 'Your authenticated session', 'The prompt text', 'A tool description'], 1, 'Identity must come from trusted authentication, never from arguments the model can be tricked into changing.'),
    ],
    refs: ['pydantic', 'claude-define-tools', 'owasp-secrets'],
  },
  {
    id: 'p7-4-tool-execution', minutes: 10, level: 'Intermediate',
    summary: 'Executing tools safely means an allowlist of known functions, permission and approval checks, timeouts, least-privilege credentials and audit logs, so a model\'s request can never run something unexpected.',
    keywords: ['tool execution', 'allowlist', 'human approval', 'timeouts', 'audit log', 'least privilege', 'sandbox'],
    goals: ['Dispatch only allowlisted tools', 'Require approval for high-impact actions', 'Bound execution with timeouts', 'Log every execution'],
    what: 'The execution layer turns a validated tool call into a real action. It should: run only tools in an **allowlist registry** (never eval or dynamic imports from model output); enforce **permissions**; require **human approval** for actions that move money, delete data or contact people; apply **timeouts**; use **least-privilege credentials** (read-only database users, scoped API keys); run risky code in a **sandbox**; and write an **audit log** of who, what, arguments, result and duration.',
    why: 'This layer is where model mistakes or manipulation become real-world effects. Strong execution controls limit damage even when everything upstream fails.',
    analogy: 'A warehouse dispatch desk. Only listed products ship, large orders need a manager\'s signature, every shipment is logged, and the desk clerk has no keys to the vault.',
    steps: [
      S('Allowlisted registry', 'REGISTRY', 'The model can only trigger functions registered by name. "delete_database" is not in the registry, so nothing runs.', {
        ents: {
          r: tbl(0, 0, ['name', 'function', 'needs approval'], [['get_order_status', 'get_order_status()', 'no'], ['issue_refund', 'issue_refund()', 'yes'], ['delete_database', '(not registered)', '-']], { title: 'tool registry', cellC: { '2,1': 'r' } }),
        },
      }, { hud: [['Unknown tool', 'error, nothing runs']] }),
      S('Approval for high impact', 'APPROVAL', 'issue_refund returns "needs human approval" with the pending call. A person confirms in the UI; only then does it run.', {
        ents: {
          r: null,
          m: srv(...xy(-280, 0), { label: 'agent', color: 'purple' }),
          g: shield(...xy(0, 0), { label: 'approval gate' }),
          u: usr(...xy(0, 170), { label: 'human reviewer' }),
          x: srv(...xy(280, 0), { label: 'payments', color: 'green' }),
        },
        links: { mg: ln('m', 'g', { label: 'issue_refund(INV-88, 49)' }), ug: ln('u', 'g', { label: 'approve' }), gx: ln('g', 'x') },
      }, { hud: [['Money moves', 'after approval']], events: [pk('mg', 'refund', { c: 'request' }), pk('ug', 'approve', { c: 'message' }), pk('gx', 'execute', { c: 'request' })] }),
      S('Timeouts and limits', 'BOUNDS', 'Each tool runs with a timeout (5 s here) in a worker pool. Slow tools return an error instead of hanging the agent.', {
        ents: {
          m: null, g: null, u: null, x: null,
          k: toks(0, 0, [{ t: 'timeout 5 s', c: 'b' }, { t: 'max 4 workers', c: 'b' }, { t: 'read-only DB user', c: 'g' }, { t: 'sandbox for code', c: 'p' }], { title: 'execution bounds' }),
        },
      }, { hud: [['Hangs', 'prevented']] }),
      S('Audit everything', 'AUDIT', 'Every execution is logged: tool, arguments, user, result summary and duration. Logs make incidents traceable and support reviews.', {
        ents: {
          k: null,
          d: db(...xy(0, 0), { label: 'audit log', color: 'blue' }),
          l: card(0, -150, 'log line', ['tool=issue_refund args={"invoice_id": "INV-88",', '"amount": 49} user=agent_7 approved=yes ms=0'], { tone: 'paper' }),
        },
      }, { hud: [['Retention', 'per policy']] }),
    ],
    examples: [
      'An agent that drafts emails but needs a click to send them.',
      'A data assistant whose database user can only SELECT from approved views.',
      'Running model-written code in a container with no network and a CPU time limit.',
    ],
    code: { lang: 'python', title: 'allowlist, approval, timeout and logging', src: `
import json, time
from concurrent.futures import ThreadPoolExecutor, TimeoutError as Timeout

def get_order_status(order_id):
    return {"order_id": order_id, "status": "shipped"}

def issue_refund(invoice_id, amount):
    return {"refund_id": "R-1", "invoice_id": invoice_id, "amount": amount}

REGISTRY = {  # name -> (function, needs human approval?)
    "get_order_status": (get_order_status, False),
    "issue_refund": (issue_refund, True),
}
pool = ThreadPoolExecutor(max_workers=4)

def execute(name, args, user_approved=False, timeout_s=5):
    if name not in REGISTRY:                                   # allowlist: unknown tools never run
        return {"error": f"unknown tool {name}"}
    fn, needs_approval = REGISTRY[name]
    if needs_approval and not user_approved:
        return {"error": "needs human approval", "pending": {"tool": name, "args": args}}
    start = time.perf_counter()
    try:
        result = pool.submit(fn, **args).result(timeout=timeout_s)
    except Timeout:
        return {"error": f"{name} timed out after {timeout_s}s"}
    print(f"log: tool={name} args={json.dumps(args)} ms={1000 * (time.perf_counter() - start):.0f}")
    return result

print(execute("get_order_status", {"order_id": "A12"}))
print(execute("issue_refund", {"invoice_id": "INV-88", "amount": 49}))
print(execute("issue_refund", {"invoice_id": "INV-88", "amount": 49}, user_approved=True))
print(execute("delete_database", {}))`, caption: 'Output: order status returned with a log line; refund blocked pending approval; refund executed after approval with a log line; unknown tool rejected. The ms values can differ slightly between runs.' },
    details: [
      'Make tools idempotent where possible (idempotency keys), so retries cannot double-charge or double-send.',
      'Phase 11 covers excessive agency, unsafe code execution and tool misuse in depth.',
      'Approval UIs should show exactly what will happen (amount, recipient, record) in plain language.',
    ],
    myths: [
      ['"Validated arguments mean execution is safe."', 'Approval, permissions, limits and logging are still needed for high-impact actions.'],
      ['"Using eval on the tool name is a quick way to dispatch."', 'Never execute code or names from model output directly; use a fixed registry.'],
    ],
    recap: ['Allowlist registry, no dynamic dispatch.', 'Approvals for high-impact actions; timeouts and least privilege.', 'Audit every execution.'],
    quiz: [
      Q('The model asks to call "delete_database", which is not registered. What happens?', ['It runs', 'Nothing runs; an error is returned', 'The model registers it', 'It runs in a sandbox'], 1, 'Only allowlisted tools can execute, so unknown names produce an error and no action.'),
      Q('Which action most clearly needs human approval?', ['Reading a help article', 'Issuing a refund', 'Checking order status', 'Counting tokens'], 1, 'Moving money is high impact and hard to undo, so a person should confirm it first.'),
    ],
    refs: ['claude-tool-use', 'owasp-secrets', 'py-concurrent'],
  },
  {
    id: 'p7-4-handling-tool-errors', minutes: 9, level: 'Intermediate',
    summary: 'When a tool fails, retry transient errors quietly, and report other failures back to the model as an error result with a clear message, so it can fix its call, try another approach or tell the user.',
    keywords: ['tool errors', 'is_error', 'error messages', 'retries', 'recovery', 'graceful failure', 'agent loops'],
    goals: ['Separate transient and permanent tool errors', 'Return errors as tool results', 'Write messages that enable recovery', 'Prevent endless retry loops'],
    what: 'Tools fail: services time out, ids do not exist, permissions are missing. Do not crash the conversation. **Transient** errors (timeouts, 503s) can be retried a limited number of times in code. **Permanent** errors (not found, invalid input, forbidden) should go back to the model as a **tool result flagged as an error** with a **specific message** ("order \'12\' not found; ids look like A12"). The model can then correct its call, try another tool, or explain the problem. Cap total attempts so agents do not loop forever.',
    why: 'Good error handling turns many failures into self-corrections the user never notices, and turns the rest into honest explanations instead of crashes or invented answers.',
    analogy: 'A colleague who gets a "file not found" while helping you. A good one tells you exactly what was not found and what it should look like, rather than silently giving up or pretending it worked.',
    steps: [
      S('Classify the failure', 'TYPES', 'Transient failures may succeed on retry; permanent ones need a different call or an explanation.', {
        ents: {
          a: card(-210, 0, 'transient', ['timeout, 503, rate limit', '-> retry in code (limited)'], { tone: 'blue' }),
          b: card(210, 0, 'permanent', ['not found, invalid, forbidden', '-> tell the model'], { tone: 'red' }),
        },
      }, { hud: [['Decide', 'per error type']] }),
      S('Bad id: tell the model', 'NOT FOUND', 'The model passed "12". The tool result says the order was not found and shows the expected format, so the model can ask for or fix the id.', {
        ents: {
          a: null, b: null,
          c: card(0, 0, 'tool_result (is_error: true)', ['call_7: Error: order \'12\' not found;', 'ids look like A12'], { tone: 'red' }),
        },
      }, { hud: [['Recoverable', 'yes']] }),
      S('Service down: retry, then report', 'TRANSIENT', 'The orders service is unavailable. One quiet retry fails too, so the model gets "orders service unavailable (after retry)" and can tell the user to try later.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: 'attempt 1: unavailable', c: 'r' }, { t: 'retry', c: 's' }, { t: 'attempt 2: unavailable', c: 'r' }, { t: 'error result to model', c: 'o' }], { title: 'call_8', maxW: 560 }),
        },
      }, { hud: [['Attempts', 2]] }),
      S('Stop loops', 'LIMITS', 'Count tool errors per conversation. After a few consecutive failures, stop calling tools and give the user a clear message or hand off to a person.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'error 1', v: 1, vl: 'retry', c: 'o' }, { l: 'error 2', v: 2, vl: 'retry', c: 'o' }, { l: 'error 3', v: 3, vl: 'stop + hand off', c: 'r' }], { title: 'consecutive tool errors', w: 420, max: 3 }),
        },
      }, { hud: [['Max errors', 3]] }),
    ],
    examples: [
      'An agent that receives "file not found" and lists the directory to find the right path.',
      'A support bot saying "our order system is down; I\'ve created a ticket" after retries fail.',
      'A SQL tool returning the database error text so the model can fix a column name.',
    ],
    code: { lang: 'python', title: 'return tool failures as error results', src: `
import json

class ToolError(Exception):
    def __init__(self, message, retryable):
        super().__init__(message)
        self.retryable = retryable

def get_order_status(order_id):
    if not order_id.startswith("A"):
        raise ToolError(f"order '{order_id}' not found; ids look like A12", retryable=False)
    raise ToolError("orders service unavailable", retryable=True)

def run_tool(call, attempts=2):
    """Turn failures into tool_result messages the model can read and react to."""
    for attempt in range(1, attempts + 1):
        try:
            out = get_order_status(**call["input"])
            return {"type": "tool_result", "tool_use_id": call["id"], "content": json.dumps(out)}
        except ToolError as e:
            if e.retryable and attempt < attempts:
                continue                                       # transient: retry quietly once
            return {"type": "tool_result", "tool_use_id": call["id"], "is_error": True,
                    "content": f"Error: {e}" + (" (after retry)" if e.retryable else "")}

print(run_tool({"id": "call_7", "input": {"order_id": "12"}}))
print(run_tool({"id": "call_8", "input": {"order_id": "A12"}}))`, caption: 'Output: an is_error result for call_7 explaining the id format, then an is_error result for call_8 saying the service was unavailable after a retry.' },
    details: [
      'Do not leak internal details (stack traces, hostnames, secrets) in error messages sent to the model.',
      'The "is_error" flag shown matches Anthropic\'s tool result format; other APIs mark errors differently or just use the content text.',
      'Log tool errors with call ids so failures can be analysed later.',
    ],
    myths: [
      ['"Throwing an exception is the cleanest way to handle tool errors."', 'Unhandled exceptions end the conversation; error results let the model recover.'],
      ['"Models always retry sensibly on their own."', 'They can loop on the same failing call; cap attempts in code.'],
    ],
    recap: ['Retry transient errors a few times in code.', 'Send permanent errors back as error results with specific messages.', 'Cap consecutive failures and hand off.'],
    quiz: [
      Q('A tool returns "order not found". What should your code do?', ['Crash', 'Return an error tool result with a helpful message to the model', 'Retry forever', 'Hide the error and return empty data'], 1, 'The model can use a clear error to fix its arguments or explain the problem to the user.'),
      Q('Why cap consecutive tool errors?', ['To save disk space', 'To stop agents looping on failing calls', 'Providers require it', 'To speed up the model'], 1, 'Without a cap, an agent can repeat the same failing action many times, wasting time and money.'),
    ],
    refs: ['claude-tool-use', 'claude-errors', 'aws-backoff'],
  },
  {
    id: 'p7-4-multiple-tool-calls', minutes: 10, level: 'Intermediate',
    summary: 'Models can request several tool calls in one turn. Run independent calls in parallel, run dependent ones in sequence, and return every result matched to its call id.',
    keywords: ['parallel tool calls', 'multiple tool calls', 'sequential tool calls', 'dependencies', 'concurrency', 'call ids'],
    goals: ['Recognise independent and dependent calls', 'Run independent calls concurrently', 'Return all results with matching ids', 'Handle partial failures'],
    what: 'A single model turn can contain **several tool calls**, for example weather for two cities and an exchange rate. If calls are **independent**, run them **in parallel** and return **all results** in the next message, each linked to its **call id**. If a call **depends** on another\'s output (look up the customer, then their orders), the model usually makes them over successive turns. If some calls fail, return successes and error results together so the model can work with what it has.',
    why: 'Parallel execution cuts latency for multi-part questions. Correct id matching and partial-failure handling keep answers accurate when several things happen at once.',
    analogy: 'Sending three colleagues on three errands at the same time instead of one after another, then putting each report in the folder labelled for that errand.',
    steps: [
      S('Three calls in one turn', 'REQUEST', 'For "Weather in Paris and Oslo, and the EUR/NOK rate?" the model returns three independent tool calls: c1, c2, c3.', {
        ents: {
          k: toks(0, 0, [{ t: 'c1: get_weather(Paris)', c: 'b' }, { t: 'c2: get_weather(Oslo)', c: 'b' }, { t: 'c3: get_exchange_rate(EUR/NOK)', c: 'o' }], { title: 'tool calls in one reply', maxW: 560 }),
        },
      }, { hud: [['Calls', 3]] }),
      S('Run independent calls in parallel', 'PARALLEL', 'Each call takes 0.2 s. Run together, all three finish in about 0.2 s instead of 0.6 s.', {
        ents: {
          k: null,
          a: srv(...xy(-260, 0), { label: 'your app', color: 'blue' }),
          w1: srv(...xy(160, -120), { label: 'weather API (Paris)', color: 'teal' }),
          w2: srv(...xy(160, 0), { label: 'weather API (Oslo)', color: 'teal' }),
          fx: srv(...xy(160, 120), { label: 'rates API', color: 'orange' }),
        },
        links: { a1: ln('a', 'w1'), a2: ln('a', 'w2'), a3: ln('a', 'fx') },
      }, { hud: [['Time', '0.2 s vs 0.6 s', 'good']], events: [par(pk('a1', 'c1', { c: 'request' }), pk('a2', 'c2', { c: 'request' }), pk('a3', 'c3', { c: 'request' }))] }),
      S('Return all results, matched by id', 'RESULTS', 'One message carries three tool results, each with its call id, so the model knows which number belongs to which question.', {
        ents: {
          a: null, w1: null, w2: null, fx: null,
          t: tbl(0, 0, ['tool_use_id', 'content'], [['c1', '{"city": "Paris", "temp_c": 14}'], ['c2', '{"city": "Oslo", "temp_c": 3}'], ['c3', '{"pair": "EUR/NOK", "rate": 11.6}']], { title: 'tool results (demo values)' }),
        },
      }, { hud: [['Results', '3 of 3']] }),
      S('Dependent calls are sequential', 'SEQUENCE', 'If one call needs another\'s output, it must wait: find_customer(email) gives an id, then list_orders(id). Partial failures are returned as error results alongside successes.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'turn 1: find_customer(email)', c: 'b' }, { t: '-> customer_id 731', c: 's' }, { t: 'turn 2: list_orders(731)', c: 'b' }, { t: '-> 3 orders', c: 's' }], { title: 'dependent chain', maxW: 560 }),
        },
      }, { hud: [['Order', 'enforced by data']] }),
    ],
    examples: [
      'A travel assistant fetching flights, hotels and weather in parallel for one trip question.',
      'A coding agent reading three files at once before proposing a change.',
      'A support bot looking up the customer first, then their recent orders.',
    ],
    code: { lang: 'python', title: 'run independent tool calls in parallel', src: `
import json, time
from concurrent.futures import ThreadPoolExecutor

def get_weather(city):
    time.sleep(0.2); return {"city": city, "temp_c": {"Paris": 14, "Oslo": 3}[city]}

def get_exchange_rate(pair):
    time.sleep(0.2); return {"pair": pair, "rate": 11.6}

REGISTRY = {"get_weather": get_weather, "get_exchange_rate": get_exchange_rate}

# The model asked for three independent calls in one turn
calls = [{"id": "c1", "name": "get_weather", "input": {"city": "Paris"}},
         {"id": "c2", "name": "get_weather", "input": {"city": "Oslo"}},
         {"id": "c3", "name": "get_exchange_rate", "input": {"pair": "EUR/NOK"}}]

start = time.perf_counter()
with ThreadPoolExecutor() as pool:                     # independent calls: run in parallel
    futures = {c["id"]: pool.submit(REGISTRY[c["name"]], **c["input"]) for c in calls}
results = [{"type": "tool_result", "tool_use_id": cid, "content": json.dumps(f.result())}
           for cid, f in futures.items()]              # match every result to its call id
print(f"{len(results)} results in {time.perf_counter() - start:.1f}s (about 0.6s if run one by one)")
for r in results:
    print(r["tool_use_id"], r["content"])`, caption: 'Output: "3 results in 0.2s (about 0.6s if run one by one)", then c1, c2 and c3 with their JSON. Timing can vary slightly; the weather and rate values are made-up demo data.' },
    details: [
      'Some APIs let you disable parallel tool calls when your tools must run one at a time.',
      'Calls with side effects (two refunds at once) may need ordering or locking even if the model sends them together.',
      'Return results in one message; splitting them across messages can confuse some APIs.',
    ],
    myths: [
      ['"Tool calls always run one at a time."', 'Models can request several in one turn, and independent ones can run concurrently.'],
      ['"If one call fails, discard all results."', 'Return successes and error results together; the model can still answer most of the question.'],
    ],
    recap: ['One turn can contain several tool calls.', 'Independent calls in parallel; dependent ones in sequence.', 'Return every result with its call id, including errors.'],
    quiz: [
      Q('Three independent tool calls each take 1 second. Roughly how long in parallel?', ['3 seconds', 'About 1 second', '0.3 seconds', '6 seconds'], 1, 'Run concurrently, the total time is close to the slowest single call, about one second.'),
      Q('Why must each tool result carry its call id?', ['For encryption', 'So the model can match results to the correct calls', 'To reduce tokens', 'It is not needed with parallel calls'], 1, 'With several results returned together, ids are the only reliable way to know which result answers which call.'),
    ],
    refs: ['claude-tool-use', 'py-concurrent'],
  },
];
