// Phase 7, section 1: LLM API Integration
import { Q, S, bars, card, db, doc, ln, lock, note, pk, plot, curve, pts, pulse, srv, stk, tbl, toks, usr, xy, laptop, label, hl } from '../../engine/kit.js';

export default [
  {
    id: 'p7-1-working-with-llm-apis-and-sdks', minutes: 11, level: 'Beginner',
    summary: 'An LLM API is an HTTPS endpoint: you send a JSON request with a model name and a list of messages, and get back JSON with the reply, a finish reason and token usage. SDKs wrap this in typed functions with retries built in.',
    keywords: ['llm api', 'sdk', 'chat completions', 'messages api', 'http request', 'json', 'api client', 'rest api'],
    goals: ['Describe the request and response of a chat API', 'Know what an SDK adds over raw HTTP', 'Send a request and read the reply, finish reason and usage', 'Keep provider details out of business logic'],
    what: 'Most hosted LLMs are used through an **HTTP API**. A request names a **model**, a list of **messages** with roles (system, user, assistant), and settings such as **max_tokens**. The response contains the assistant **message**, a **finish/stop reason** (for example "stop" or "length") and **usage** (input and output tokens). Providers publish official **SDKs** (Python, TypeScript and others) that build requests, parse responses into objects, handle streaming and apply sensible retries and timeouts. Field names differ between providers, so check the reference for the one you use.',
    why: 'Every LLM application starts with this call. Understanding the raw shape helps you debug SDK errors, log the right fields, switch providers and write tests with fake responses.',
    analogy: 'Ordering by post with a standard form. You fill in which kitchen (model), the conversation so far (messages) and the maximum portion (max_tokens). The reply comes back with the dish, a note on whether it was finished, and the bill (usage).',
    steps: [
      S('The request', 'REQUEST', 'Your app sends a POST with a JSON body: model, max_tokens and messages. The API key travels in a header, never in the body or URL.', {
        ents: {
          a: srv(...xy(-280, 0), { label: 'your backend', color: 'blue' }),
          p: srv(...xy(260, 0), { label: 'LLM provider API', color: 'purple' }),
          b: card(0, -120, 'POST /v1/...  (JSON)', ['model: "example-model"', 'max_tokens: 200', 'messages: [system, user]'], { tone: 'paper' }),
        },
        links: { ap: ln('a', 'p', { label: 'HTTPS' }) },
      }, { hud: [['Method', 'POST'], ['Auth', 'header']], events: [pk('ap', 'request', { c: 'request' }), pulse('p')] }),
      S('The response', 'RESPONSE', 'The reply carries the text, why generation stopped and how many tokens were used. Log all three.', {
        ents: {
          b: card(0, -120, '200 OK  (JSON)', ['message: "Open Settings, then Billing..."', 'finish_reason: "stop"', 'usage: 23 in, 9 out'], { tone: 'green' }),
        },
        links: { ap: null, pa: ln('p', 'a', { label: 'HTTPS' }) },
      }, { hud: [['Status', '200'], ['Tokens', '23 in / 9 out']], events: [pk('pa', 'response', { c: 'message' })] }),
      S('What an SDK adds', 'SDK', 'The SDK turns this into a function call with typed objects, streaming helpers, automatic retries for transient errors and default timeouts.', {
        ents: {
          a: null, p: null, b: null,
          s: stk(...xy(0, 40), ['HTTPS + JSON', 'retries, timeouts', 'typed request/response', 'your code: client.create(...)'], { label: 'SDK layers', colors: ['slab', 'teal', 'blue', 'orange'] }),
        },
        links: {},
      }, { hud: [['Use', 'the official SDK when one exists']] }),
      S('Wrap it once', 'ADAPTER', 'Put provider calls behind one small module of your own. The rest of the app calls ask_llm(), so switching providers, mocking in tests and adding logging happen in one place.', {
        ents: {
          s: null,
          r: card(-260, 0, 'routes, jobs, agents', ['call ask_llm()'], { tone: 'paper' }),
          w: card(0, 0, 'llm_client.py', ['build request', 'call SDK', 'log usage'], { tone: 'amber' }),
          p: srv(...xy(270, 0), { label: 'provider SDK', color: 'purple' }),
        },
        links: { rw: ln('r', 'w'), wp: ln('w', 'p') },
      }, { hud: [['Provider code lives in', '1 module']], events: [pk('rw', 'ask_llm()', { c: 'request' }), pk('wp', 'SDK call', { c: 'request' })] }),
    ],
    examples: [
      'A support backend that calls the API to draft a reply for each new ticket.',
      'A nightly job that summarises the day\'s incidents by calling the API in a loop.',
      'Integration tests that point the client at a fake local server instead of the real provider.',
    ],
    code: { lang: 'python', title: 'one chat request over HTTP (against a local fake provider)', src: `
import json, threading, urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

class FakeProvider(BaseHTTPRequestHandler):
    """A local stand-in for an LLM provider's chat endpoint, so this runs offline."""
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        reply = {"model": body["model"], "finish_reason": "stop",
                 "message": {"role": "assistant", "content": "Open Settings, then Billing, then Refunds."},
                 "usage": {"input_tokens": 23, "output_tokens": 9}}
        data = json.dumps(reply).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)
    def log_message(self, *args): pass

server = HTTPServer(("127.0.0.1", 0), FakeProvider)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/v1/chat"

payload = {
    "model": "example-model",
    "max_tokens": 200,
    "messages": [{"role": "system", "content": "You are a concise support assistant."},
                 {"role": "user", "content": "How do I request a refund?"}],
}
req = urllib.request.Request(url, data=json.dumps(payload).encode(), method="POST",
                             headers={"Content-Type": "application/json", "Authorization": "Bearer test-key"})
with urllib.request.urlopen(req, timeout=10) as resp:
    out = json.load(resp)
print(resp.status, out["finish_reason"])
print(out["message"]["content"])
print(out["usage"])
server.shutdown()`, caption: 'Output: 200 stop, the reply text, then {\'input_tokens\': 23, \'output_tokens\': 9}. A local fake server stands in for the provider so this runs offline; real field names vary by provider.' },
    details: [
      'Keep calls on your backend. Calling a provider directly from a browser or mobile app would expose your API key.',
      'Providers version their APIs; pin the SDK version and read changelogs before upgrading.',
      'Many open-model servers (for example vLLM and Ollama) offer OpenAI-compatible endpoints, so one client format can reach several back ends.',
    ],
    myths: [
      ['"The model remembers my previous requests."', 'Each API call is independent. To continue a conversation you resend the earlier messages.'],
      ['"An SDK is a different service from the API."', 'It is a client library that sends the same HTTPS requests for you.'],
    ],
    recap: ['Request: model, messages, settings; key in a header.', 'Response: message, finish reason, usage.', 'Use the SDK and wrap it in one module of your own.'],
    quiz: [
      Q('Where should an API key be sent?', ['In the URL', 'In a request header from your backend', 'In the system prompt', 'In browser JavaScript'], 1, 'Keys belong in an authorization header sent by server-side code, so they never appear in URLs, logs or client apps.'),
      Q('Which response field tells you the output was cut off by max_tokens?', ['usage', 'model', 'finish or stop reason', 'role'], 2, 'A finish reason such as "length" or "max_tokens" means generation stopped because it hit the token limit.'),
    ],
    refs: ['claude-api-overview', 'rfc9110', 'hf-chat-templates'],
  },
  {
    id: 'p7-1-api-authentication', minutes: 9, level: 'Beginner',
    summary: 'LLM APIs authenticate with secret keys sent in a request header. Keys must stay on the server, come from environment variables or a secrets manager, never appear in code or logs, and be rotated and scoped.',
    keywords: ['api key', 'authentication', 'bearer token', 'environment variables', 'secrets manager', 'key rotation', 'least privilege'],
    goals: ['Load an API key safely from the environment', 'Keep keys out of code, logs and clients', 'Fail fast when a key is missing', 'Rotate and scope keys'],
    what: 'Most providers issue an **API key**, a long secret string that identifies your account and is billed for every call. It is sent in a header such as **Authorization: Bearer ...** or a provider-specific key header. Good practice: load the key from an **environment variable** or a **secrets manager**, never commit it to Git, never send it to browsers or mobile apps, mask it in logs, give separate keys per environment and service, and **rotate** keys regularly and immediately after a leak.',
    why: 'A leaked key lets anyone spend your budget and possibly read data tied to your account. Leaked keys in public repositories are found by automated scanners quickly.',
    analogy: 'A company credit card. It stays in the finance office, each team gets its own card with a limit, and if one is lost you cancel it at once rather than hoping nobody uses it.',
    steps: [
      S('Where the key lives', 'STORE', 'The key is injected at runtime from the environment or a secrets manager. The code only knows the variable name.', {
        ents: {
          v: lock(...xy(-260, 0), { label: 'secrets manager / env' }),
          a: srv(...xy(0, 0), { label: 'backend', color: 'blue' }),
          p: srv(...xy(260, 0), { label: 'provider', color: 'purple' }),
        },
        links: { va: ln('v', 'a', { label: 'LLM_API_KEY' }), ap: ln('a', 'p', { label: 'Authorization header' }) },
      }, { hud: [['In Git', 'never', 'good']], events: [pk('va', 'key', { c: 'message' }), pk('ap', 'request', { c: 'request' })] }),
      S('Never in the client', 'BOUNDARY', 'Browsers and mobile apps are fully readable by users. They call your backend, which holds the key and enforces your own auth and limits.', {
        ents: {
          v: null,
          u: laptop(...xy(-260, 0), { label: 'browser' }),
        },
        links: { ua: ln('u', 'a', { label: 'your session auth' }), ap: ln('a', 'p', { label: 'provider key' }) },
      }, { hud: [['Key in browser', 'no', 'good']], events: [pk('ua', 'question', { c: 'request' }), pk('ap', 'request + key', { c: 'request' })] }),
      S('Fail fast, log masked', 'STARTUP', 'At startup, refuse to run if the key is missing instead of failing on the first user request. Log only a masked form such as sk-t...cd.', {
        ents: {
          u: null, a: null, p: null,
          c: card(-200, 0, 'startup check', ['LLM_API_KEY set? yes', 'log: "loaded key sk-t...cd"'], { tone: 'green' }),
          d: card(200, 0, 'missing key', ['RuntimeError at boot', 'deploy fails early'], { tone: 'red' }),
        },
      }, { hud: [['Full key in logs', 'never']] }),
      S('Scope and rotate', 'ROTATE', 'Use separate keys per environment and service with spending limits. Rotate on a schedule: add the new key, deploy, then revoke the old one.', {
        ents: {
          c: null, d: null,
          k: toks(0, 0, [{ t: 'create new key', c: 'g' }, { t: 'deploy with new key', c: 'b' }, { t: 'verify traffic', c: 'b' }, { t: 'revoke old key', c: 'r' }], { title: 'zero-downtime rotation' }),
        },
      }, { hud: [['Keys', 'dev / staging / prod']] }),
    ],
    examples: [
      'A .env file loaded in local development, listed in .gitignore, with a .env.example showing only variable names.',
      'A secret scanner in CI that blocks commits containing key-like strings.',
      'Cloud deployments reading keys from the platform\'s secrets service at startup.',
    ],
    code: { lang: 'python', title: 'load an API key safely', src: `
import os

def load_api_key(name="LLM_API_KEY"):
    key = os.environ.get(name)                     # set by your shell, a .env loader or a secrets manager
    if not key:
        raise RuntimeError(f"{name} is not set; refusing to start")   # fail fast, never fall back to a hard-coded key
    return key

def masked(key):
    return key[:4] + "..." + key[-2:] if len(key) > 8 else "***"

os.environ["LLM_API_KEY"] = "sk-test-1234567890abcd"   # demo only; in real code the environment provides it
key = load_api_key()
headers = {"Authorization": f"Bearer {key}"}
print("loaded key", masked(key))                       # log a masked form, never the full key
del os.environ["LLM_API_KEY"]
try:
    load_api_key()
except RuntimeError as e:
    print("error:", e)`, caption: 'Output: "loaded key sk-t...cd", then "error: LLM_API_KEY is not set; refusing to start". The key value here is fake and set only for the demo.' },
    details: [
      'Some cloud platforms support short-lived credentials or workload identity instead of long-lived keys; prefer them when available.',
      'Set budget alerts and usage limits in the provider console so a leaked key cannot run up unlimited cost.',
      'If a key is committed by mistake, rotate it immediately; deleting the commit is not enough because history and forks keep it.',
    ],
    myths: [
      ['"A private repository is a safe place for keys."', 'Private repos get cloned, shared and sometimes exposed. Keys belong in a secrets store.'],
      ['"Hiding the key in minified JavaScript protects it."', 'Anything shipped to a browser can be read. Keep keys on the server.'],
    ],
    recap: ['Key in env or secrets manager, sent in a header from the backend.', 'Never in Git, clients or logs.', 'Separate keys, limits and regular rotation.'],
    quiz: [
      Q('A developer commits an API key to a public repo, then deletes the file in the next commit. What must happen?', ['Nothing, it is deleted', 'Rotate (revoke) the key immediately', 'Rename the repository', 'Make the repo private only'], 1, 'The key stays in Git history and may already be copied, so the only safe fix is to revoke it and issue a new one.'),
      Q('How should a mobile app use an LLM API?', ['Embed the key in the app', 'Call your backend, which holds the key', 'Ask users for the company key', 'Store the key in local storage'], 1, 'Client apps can be inspected, so they call your server, which authenticates users and makes the provider call with its secret key.'),
    ],
    refs: ['owasp-secrets', 'twelve-factor-config', 'claude-api-overview'],
  },
  {
    id: 'p7-1-model-selection', minutes: 9, level: 'Intermediate',
    summary: 'In an application, model selection means mapping each task to a model tier in configuration, so cheap fast models handle simple work, stronger models handle hard work, and swaps need no code changes.',
    keywords: ['model selection', 'model tiers', 'model id', 'configuration', 'cost latency trade-off', 'model aliases', 'model deprecation'],
    goals: ['Map tasks to model tiers', 'Keep model ids in configuration', 'Upgrade models based on input size or difficulty', 'Plan for model deprecation'],
    what: 'An application usually has several LLM tasks with different needs: classifying a ticket, drafting a reply, summarising a long thread, handling a complex escalation. Instead of one model for all, you keep a **task-to-model map in configuration**, choose the cheapest model that meets each task\'s quality bar (measured with evals), and add rules such as switching to a **long-context** model for big inputs. Providers **deprecate** model versions over time, so pin specific versions and plan upgrades.',
    why: 'Model cost and latency can differ by more than ten times. Matching tiers to tasks cuts cost without hurting quality, and keeping the choice in config lets you upgrade quickly when better models appear.',
    analogy: 'A hospital triage desk. Routine cases go to a nurse, complex ones to a specialist. Sending everyone to the specialist would be slow and expensive without helping the routine cases.',
    steps: [
      S('One app, many tasks', 'TASKS', 'Each feature in a support app has its own needs for quality, speed and context length, so one model rarely fits all.', {
        ents: {
          t: tbl(0, 0, ['task', 'needs', 'tier'], [['classify ticket', 'fast, cheap, short input', 'small'], ['draft reply', 'good writing', 'medium'], ['summarise long thread', 'big context', 'medium long-context'], ['complex escalation', 'best reasoning', 'large']], { title: 'task-to-tier map (config)' }),
        },
      }, { hud: [['Tasks', 4]] }),
      S('Pick at call time', 'ROUTE', 'A small function reads the map, then applies rules. A 45,000-token draft_reply is moved to the long-context model.', {
        ents: {
          t: null,
          r: card(-230, 0, 'pick_model(task, tokens)', ['draft_reply, 45,000'], { tone: 'amber' }),
          a: card(200, -80, 'medium-model', ['limit 30,000 tokens'], { tone: 'paper' }),
          b: card(200, 70, 'medium-long-context-model', ['chosen'], { tone: 'green' }),
        },
        links: { rb: ln('r', 'b', { label: 'too long for medium' }) },
      }, { hud: [['Rule', 'input > 30k -> long context']], events: [pk('rb', 'upgrade', { c: 'request' })] }),
      S('Cost difference', 'COST', 'Illustrative relative cost per request. Moving classification from the large to the small tier is often the single biggest saving.', {
        ents: {
          r: null, a: null, b: null,
          c: bars(0, 0, [{ l: 'small', v: 1, vl: '1x', c: 'g' }, { l: 'medium', v: 6, vl: '6x', c: 'b' }, { l: 'large', v: 30, vl: '30x', c: 'r' }], { title: 'relative cost per request (illustrative)', w: 380 }),
        },
      }, { hud: [['Check', 'quality per tier with evals']] }),
      S('Pin and plan upgrades', 'VERSIONS', 'Use dated or versioned model ids in production. When a provider announces deprecation, run your evals on the replacement, then change the config.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: 'pinned model-v1', c: 'b' }, { t: 'deprecation notice', c: 'o' }, { t: 'eval model-v2', c: 'p' }, { t: 'config switch', c: 'g' }], { title: 'upgrade path' }),
        },
      }, { hud: [['Aliases like "latest"', 'avoid in prod']] }),
    ],
    examples: [
      'A config file mapping feature names to model ids, loaded at startup.',
      'Automatically falling back to a larger model when a smaller one returns low confidence.',
      'A dashboard showing cost per feature, revealing that one feature used the largest model unnecessarily.',
    ],
    code: { lang: 'python', title: 'task-to-model map with an upgrade rule', src: `
# Map each task in the app to a model tier, kept in config rather than scattered through the code
MODEL_FOR_TASK = {
    "classify_ticket": "small-fast-model",
    "draft_reply": "medium-model",
    "summarise_long_thread": "medium-long-context-model",
    "complex_escalation": "large-model",
}
DEFAULT = "medium-model"

def pick_model(task, input_tokens):
    model = MODEL_FOR_TASK.get(task, DEFAULT)
    if input_tokens > 30_000 and "long-context" not in model:
        model = "medium-long-context-model"           # upgrade when the input will not fit
    return model

for task, n in [("classify_ticket", 300), ("draft_reply", 1_200), ("draft_reply", 45_000), ("unknown_task", 500)]:
    print(f"{task:16s} {n:>6,} tokens -> {pick_model(task, n)}")`, caption: 'Output: classify_ticket -> small-fast-model, draft_reply -> medium-model, a 45,000-token draft_reply -> medium-long-context-model, unknown_task -> medium-model. Model names are placeholders.' },
    details: [
      'Check each provider\'s models page for context limits, prices and deprecation dates; these change often.',
      'Record the model id with every logged request so you can explain differences in behaviour later.',
      'Phase 6 covers selecting models by evaluation; this lesson covers wiring the choice into an app.',
    ],
    myths: [
      ['"Using the newest, largest model everywhere is safest."', 'It is often slower and costlier with no gain on simple tasks; measure per task.'],
      ['"Model aliases always point to the same model."', 'Aliases can move to newer versions; pin explicit versions for reproducible behaviour.'],
    ],
    recap: ['Map tasks to tiers in configuration.', 'Apply simple rules such as long-context upgrades.', 'Pin versions and upgrade with evals.'],
    quiz: [
      Q('Why keep model ids in configuration rather than code?', ['It is faster to run', 'You can change models without code changes or redeploying logic', 'Providers require it', 'It reduces token usage'], 1, 'A config change lets you switch or upgrade models per task quickly, with the same code and tests.'),
      Q('Which task most likely suits the small, cheap tier?', ['Complex legal analysis', 'Classifying tickets into 5 categories', 'Writing a long research report', 'Multi-step agent planning'], 1, 'Short-input classification is simple and high-volume, so a small fast model often meets the quality bar at the lowest cost.'),
    ],
    refs: ['claude-models', 'claude-api-overview'],
    status: 'evolving',
  },
  {
    id: 'p7-1-model-parameters', minutes: 9, level: 'Beginner',
    summary: 'Request parameters such as max_tokens, temperature, top_p and stop sequences control length, randomness and where output ends. Validate them in your code so mistakes fail clearly before the call.',
    keywords: ['api parameters', 'max_tokens', 'temperature', 'top_p', 'stop sequences', 'generation settings', 'request validation'],
    goals: ['Name the common generation parameters', 'Choose values for a task', 'Use stop sequences', 'Validate parameters before calling'],
    what: 'Chat APIs share a common set of **generation parameters**. **max_tokens** caps the output length (and cost). **temperature** and **top_p** control randomness. **stop sequences** end generation when a given string appears. Some APIs add options such as a seed, penalties for repetition, or structured output settings. Allowed ranges and defaults differ by provider and model, so read the reference and validate values in your own code.',
    why: 'Parameters decide whether answers are consistent, how long they can be and how much they cost. Wrong settings, such as a max_tokens too small for the task, cause truncated answers that look like model failures.',
    analogy: 'Settings on a printer: page limit (max_tokens), how bold the ink is (temperature), and a rule to stop at the end of section one (stop sequence).',
    steps: [
      S('The common knobs', 'PARAMETERS', 'Four settings appear in almost every chat API. They control length, randomness and where output ends.', {
        ents: {
          t: tbl(0, 0, ['parameter', 'controls', 'typical use'], [['max_tokens', 'maximum output length', 'cap cost and length'], ['temperature', 'randomness', 'low for extraction'], ['top_p', 'probability cut-off', 'often left at default'], ['stop', 'strings that end output', 'stop after one item']], { title: 'generation parameters' }),
        },
      }, { hud: [['Defaults', 'provider-specific']] }),
      S('Size max_tokens to the task', 'LENGTH', 'Too small truncates answers; too large allows runaway output and cost. Estimate the longest valid answer and add headroom.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'label only', v: 10, vl: '10', c: 'g' }, { l: 'short reply', v: 300, vl: '300', c: 'b' }, { l: 'report section', v: 1500, vl: '1,500', c: 'o' }], { title: 'example max_tokens by task', w: 420 }),
        },
      }, { hud: [['Rule', 'longest valid answer + margin']] }),
      S('Stop sequences', 'STOP', 'With stop = ["\\n\\n"], generation ends at the first blank line, which keeps a list from running into extra commentary.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'Damaged item' }, { t: '\\n' }, { t: 'Late delivery' }, { t: '\\n' }, { t: 'Wrong size' }, { t: '\\n\\n', c: 'r' }, { t: 'I hope this helps!', c: 's' }], { title: 'output stops at the red token; grey is never generated', maxW: 560 }),
        },
      }, { hud: [['Stop reason', 'stop sequence']] }),
      S('Validate before sending', 'VALIDATE', 'A small builder checks ranges and raises a clear error locally, instead of a vague 400 response from the API later.', {
        ents: {
          k: null,
          a: card(-200, 0, 'temperature=3', ['rejected locally:', 'must be between 0 and 2'], { tone: 'red' }),
          b: card(200, 0, 'temperature=0.0, max_tokens=120', ['request built and sent'], { tone: 'green' }),
        },
      }, { hud: [['Errors caught', 'before the network']] }),
    ],
    examples: [
      'temperature 0 and max_tokens 10 for a classifier that returns one label.',
      'A stop sequence after a closing tag when extracting one XML or JSON block.',
      'Raising max_tokens after logs showed 4% of summaries ended with a length finish reason.',
    ],
    code: { lang: 'python', title: 'build and validate request parameters', src: `
def build_request(messages, *, model, max_tokens=512, temperature=0.2, stop=None):
    """Validate generation parameters before sending, so mistakes fail locally and clearly."""
    if not 1 <= max_tokens <= 8_192:
        raise ValueError("max_tokens must be between 1 and 8192 for this model")
    if not 0.0 <= temperature <= 2.0:
        raise ValueError("temperature must be between 0 and 2")
    req = {"model": model, "messages": messages, "max_tokens": max_tokens, "temperature": temperature}
    if stop:
        req["stop"] = stop                        # generation ends when one of these strings appears
    return req

msgs = [{"role": "user", "content": "List three refund reasons, one per line."}]
print(build_request(msgs, model="example-model", max_tokens=120, temperature=0.0, stop=["\\n\\n"]))
try:
    build_request(msgs, model="example-model", temperature=3)
except ValueError as e:
    print("rejected:", e)`, caption: 'Output: the request dictionary with max_tokens 120, temperature 0.0 and a stop sequence, then "rejected: temperature must be between 0 and 2". The ranges are example limits; use your provider\'s documented values.' },
    details: [
      'Some newer reasoning models restrict or ignore sampling parameters such as temperature; check the model documentation.',
      'max_tokens counts output tokens only, but input plus output must still fit the context window.',
      'Log the parameters with each request so behaviour changes can be traced to configuration changes.',
    ],
    myths: [
      ['"max_tokens makes answers longer."', 'It is a cap, not a target. The model can stop earlier.'],
      ['"Every provider accepts the same parameters."', 'Names, ranges and defaults differ; an adapter layer smooths this out.'],
    ],
    recap: ['max_tokens caps length and cost.', 'temperature and top_p control randomness; stop sequences end output.', 'Validate values locally against documented ranges.'],
    quiz: [
      Q('A summary endpoint often returns answers ending mid-sentence. What should you check first?', ['Temperature', 'max_tokens and the finish reason', 'The API key', 'top_p'], 1, 'Mid-sentence endings with a length finish reason mean output hit the max_tokens cap, so the limit is too small.'),
      Q('What does a stop sequence do?', ['Stops the API server', 'Ends generation when a given string appears', 'Blocks unsafe words', 'Limits input length'], 1, 'Generation halts as soon as the model produces the stop string, which keeps output to the part you need.'),
    ],
    refs: ['claude-api-overview', 'hf-generation'],
  },
  {
    id: 'p7-1-token-counting', minutes: 9, level: 'Beginner',
    summary: 'Count tokens to stay within limits and predict cost. Estimate before the call, use the provider\'s tokenizer or counting endpoint when precision matters, and record the actual usage the API returns.',
    keywords: ['token counting', 'usage', 'input tokens', 'output tokens', 'cost estimation', 'pricing', 'budget'],
    goals: ['Estimate tokens from text length', 'Compute cost per call and per month', 'Use reported usage as the source of truth', 'Know when an exact count is needed'],
    what: 'Before a call you can **estimate** tokens (for English, roughly 4 characters per token) or get an **exact count** with the model\'s tokenizer or a provider **token-counting endpoint**. After a call, the response\'s **usage** field reports the true input and output tokens, which is what you are billed for. Cost per call = input tokens x input price + output tokens x output price; prices are usually quoted per million tokens and output tokens typically cost more.',
    why: 'Token counts drive both limits and spend. Teams that log usage per feature find cost problems early; teams that guess find them on the invoice.',
    analogy: 'A taxi meter. You can estimate the fare from the distance before you leave, but the meter at the end is what you pay, and you check it to improve future estimates.',
    steps: [
      S('Estimate before the call', 'ESTIMATE', 'A 5,259-character prompt is about 5,259 / 4 = 1,315 tokens. Good enough for budgeting; not for cutting it close to the limit.', {
        ents: {
          d: doc(...xy(-240, 0), { label: '5,259 characters' }),
          e: card(60, 0, 'estimate', ['/ 4 chars per token', '~ 1,315 tokens'], { tone: 'amber' }),
        },
        links: { de: ln('d', 'e') },
      }, { hud: [['Estimate', '~1,315']], events: [pk('de', 'text', { c: 'request' })] }),
      S('Price it', 'COST', 'With example prices of $3 per million input and $15 per million output tokens, 1,315 in and 300 out costs about $0.0084. At 50,000 calls a month that is about $422.', {
        ents: {
          d: null, e: null,
          b: bars(0, 0, [{ l: 'input 1,315 tokens', v: 0.0039, vl: '$0.0039', c: 'b' }, { l: 'output 300 tokens', v: 0.0045, vl: '$0.0045', c: 'o' }], { title: 'cost of one call (example prices)', w: 420 }),
        },
      }, { hud: [['Per month', '~$422']] }),
      S('Trust the usage field', 'ACTUAL', 'The response reports 1,317 input and 288 output tokens: actual cost $0.0083. Store usage with every request for dashboards and alerts.', {
        ents: {
          b: null,
          r: card(-200, 0, 'response.usage', ['input_tokens: 1,317', 'output_tokens: 288'], { tone: 'green' }),
          g: db(...xy(200, 0), { label: 'usage log', color: 'blue' }),
        },
        links: { rg: ln('r', 'g', { label: 'per feature, per user' }) },
      }, { hud: [['Actual', '$0.0083']], events: [pk('rg', 'usage', { c: 'message' })] }),
      S('When exact counts matter', 'EXACT', 'Use exact counting when a request is near the context limit, when you split documents into chunks of a fixed token size, or when you enforce per-user token quotas.', {
        ents: {
          r: null, g: null,
          t: tbl(0, 0, ['situation', 'method'], [['monthly budget forecast', 'estimate is fine'], ['near the context limit', 'exact count'], ['chunking documents by tokens', 'model tokenizer'], ['billing reconciliation', 'API usage field']], { title: 'estimate or count?' }),
        },
      }, { hud: [['Source of truth', 'usage field']] }),
    ],
    examples: [
      'A pre-flight check that counts tokens exactly when an estimate is within 10% of the limit.',
      'A per-feature cost dashboard built from logged usage fields.',
      'Alerting when average output tokens per request suddenly doubles after a prompt change.',
    ],
    code: { lang: 'python', title: 'estimate tokens and cost', src: `
import math

def estimate_tokens(text):
    """Rough English estimate (about 4 characters per token). Use the provider's tokenizer or
    token-counting endpoint when you need exact numbers."""
    return math.ceil(len(text) / 4)

def cost_usd(input_tokens, output_tokens, in_per_million, out_per_million):
    return input_tokens / 1e6 * in_per_million + output_tokens / 1e6 * out_per_million

prompt = "You are a support assistant. " + "Policy text. " * 400 + "Question: how do refunds work?"
est = estimate_tokens(prompt)
print(f"{len(prompt):,} characters -> about {est:,} tokens")

# Example prices per million tokens; check your provider's current price list
per_call = cost_usd(est, 300, in_per_million=3.00, out_per_million=15.00)
print(f"about \${per_call:.4f} per call, \${per_call * 50_000:,.0f} for 50,000 calls a month")

usage = {"input_tokens": 1_317, "output_tokens": 288}       # what the API reports after the call
print(f"actual cost \${cost_usd(usage['input_tokens'], usage['output_tokens'], 3.00, 15.00):.4f}")`, caption: 'Output: 5,259 characters -> about 1,315 tokens; about $0.0084 per call, $422 for 50,000 calls; actual cost $0.0083. Prices are example values, not any provider\'s current list.' },
    details: [
      'Images, files and tool definitions also count toward input tokens on many APIs.',
      'Some providers discount cached prompt prefixes or batch requests; include these in cost models when you use them.',
      'Non-English text and code often use more tokens per character than English prose.',
    ],
    myths: [
      ['"Estimates are good enough for limit checks."', 'An estimate can be off by 10% or more; count exactly when you are close to a limit.'],
      ['"Only input tokens matter for cost."', 'Output tokens usually cost several times more per token and often dominate spend.'],
    ],
    recap: ['Estimate ~4 characters per token for English.', 'Cost = input x price_in + output x price_out.', 'Log the usage field; count exactly near limits.'],
    quiz: [
      Q('Prices: $2 per million input, $8 per million output. A call uses 10,000 input and 1,000 output tokens. Cost?', ['$0.028', '$0.010', '$0.280', '$2.80'], 0, '10,000 / 1e6 x $2 = $0.02 plus 1,000 / 1e6 x $8 = $0.008, for a total of $0.028.'),
      Q('What is the most reliable source for tokens billed on a call?', ['A character-count estimate', 'The usage field in the API response', 'The prompt length in words', 'The model card'], 1, 'The provider reports the exact input and output tokens it processed, which is what billing uses.'),
    ],
    refs: ['claude-token-counting', 'hf-tokenizers', 'tiktoken'],
  },
  {
    id: 'p7-1-context-window-management', minutes: 10, level: 'Intermediate',
    summary: 'Context window management means filling a limited token budget in priority order: instructions and the question first, then the most relevant documents, then as much recent history as fits, with room reserved for the answer.',
    keywords: ['context window management', 'token budget', 'prioritisation', 'truncation', 'reserve output tokens', 'conversation history'],
    goals: ['Reserve space for the output', 'Fill the window in priority order', 'Drop or shorten low-priority content', 'Report how much budget is left'],
    what: 'A request must fit **window = input + output**. A practical builder: start from the window, **reserve output tokens**, subtract the **system prompt** and **current question** (never dropped), add **retrieved documents** in order of relevance while they fit, then add **recent conversation turns** newest first. Whatever does not fit is dropped, summarised or retrieved later. Phase 7 section 3 goes deeper into context engineering; this lesson is the API-side mechanics.',
    why: 'Without a budget, requests fail at random when users paste long text or chats grow long, or the answer gets truncated because the input used all the space.',
    analogy: 'Packing a carry-on with a weight limit. Passport and essentials first, then the most useful items, then extras if there is room, leaving space for things you will buy on the trip.',
    steps: [
      S('Reserve, then fill', 'BUDGET', 'Window 1,000 tokens. Reserve 200 for the answer; system prompt and question take 10. That leaves 790 for documents and history.', {
        ents: {
          b: bars(0, 0, [{ l: 'window', v: 1000, vl: '1,000', c: 's' }, { l: 'reserved output', v: 200, vl: '200', c: 'g' }, { l: 'system + question', v: 10, vl: '10', c: 'p' }, { l: 'left to fill', v: 790, vl: '790', c: 'b' }], { title: 'starting budget', w: 460 }),
        },
      }, { hud: [['Available', '790']] }),
      S('Documents by relevance', 'DOCS', 'The refund policy (relevance 0.91, 303 tokens) and billing FAQ (0.75, 353 tokens) fit. The shipping page (0.40, 227 tokens) no longer fits in the 134 left, so it is skipped.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'refund policy', sub: '0.91 / 303', c: 'g' }, { t: 'billing FAQ', sub: '0.75 / 353', c: 'g' }, { t: 'shipping', sub: '0.40 / 227', c: 'r' }], { title: 'documents (relevance / tokens)' }),
        },
      }, { hud: [['Left after docs', '134']] }),
      S('Recent history', 'HISTORY', 'Add turns newest first until the budget runs out. All three short turns fit, using 16 tokens.', {
        ents: {
          k: toks(0, 0, [{ t: 'user: I was charged twice', c: 'g' }, { t: 'assistant: hello...', c: 'g' }, { t: 'user: hi', c: 'g' }], { title: 'history, newest first', maxW: 300 }),
        },
      }, { hud: [['Spare', '118 tokens']] }),
      S('Final layout', 'ASSEMBLE', 'The request is assembled in a fixed order so the model always finds instructions first and the question last.', {
        ents: {
          k: null,
          s: stk(...xy(0, 40), ['system prompt', 'documents (by relevance)', 'conversation history', 'current question', '[reserved for answer]'], { label: 'request layout', colors: ['purple', 'teal', 'blue', 'orange', 'slab'] }),
        },
      }, { hud: [['Fits', 'yes', 'good']] }),
    ],
    examples: [
      'A chat backend that reserves 1,000 output tokens and trims history to fit the rest.',
      'A RAG service that takes the top chunks by score until a token budget is reached.',
      'An agent that truncates long tool outputs to their first and last 50 lines.',
    ],
    code: { lang: 'python', title: 'fill a token budget in priority order', src: `
def n_tok(text):
    return max(1, len(text) // 4)                      # stand-in for a real token counter

def build_context(system, question, docs, history, window=1_000, reserve_output=200):
    """Fill the window in priority order: system, question, documents (best first), then recent history."""
    budget = window - reserve_output - n_tok(system) - n_tok(question)
    chosen_docs, chosen_hist = [], []
    for score, doc in sorted(docs, reverse=True):      # highest relevance first
        if n_tok(doc) <= budget:
            chosen_docs.append(doc); budget -= n_tok(doc)
    for msg in reversed(history):                       # newest first
        if n_tok(msg) > budget:
            break
        chosen_hist.insert(0, msg); budget -= n_tok(msg)
    return chosen_docs, chosen_hist, budget

docs = [(0.91, "Refund policy: " + "x" * 1200), (0.75, "Billing FAQ: " + "y" * 1400), (0.40, "Shipping: " + "z" * 900)]
history = ["user: hi", "assistant: hello, how can I help?", "user: I was charged twice"]
d, h, left = build_context("You are a support bot.", "How do I get a refund?", docs, history)
print([x[:12] for x in d], h, f"{left} tokens spare")`, caption: 'Output: [\'Refund polic\', \'Billing FAQ:\'], the three history messages, and 118 tokens spare. Replace n_tok with a real token counter in production.' },
    details: [
      'Instead of dropping old turns entirely, many apps keep a running summary of them.',
      'Truncating a document in the middle of a sentence can confuse the model; cut at paragraph boundaries.',
      'Log how many items were dropped per request to spot when the budget is routinely too small.',
    ],
    myths: [
      ['"Using the whole window gives the best answers."', 'Irrelevant text can distract the model and costs money; include what helps the task.'],
      ['"The system prompt can be trimmed like history."', 'Instructions and the current question should always be kept; trim lower-priority content.'],
    ],
    recap: ['Reserve output tokens first.', 'Then fixed items, best documents, recent history.', 'Drop, summarise or retrieve what does not fit.'],
    quiz: [
      Q('Window 8,000; reserved output 1,000; system + question 500. How many tokens remain for documents and history?', ['8,000', '7,000', '6,500', '7,500'], 2, '8,000 minus 1,000 reserved minus 500 for fixed items leaves 6,500 tokens.'),
      Q('Which item should be dropped first when over budget?', ['The current question', 'The system prompt', 'The oldest conversation turn or least relevant document', 'The reserved output space'], 2, 'Old turns and low-relevance documents contribute least, so they go before instructions, the question or answer space.'),
    ],
    refs: ['claude-context-windows', 'lost-in-middle'],
  },
  {
    id: 'p7-1-response-handling', minutes: 9, level: 'Beginner',
    summary: 'Handling a response means checking why generation stopped, extracting and cleaning the text, recording usage, and treating truncated, filtered or empty answers as errors rather than passing them on.',
    keywords: ['response handling', 'finish reason', 'stop reason', 'truncation', 'content filter', 'parsing', 'usage'],
    goals: ['Check the finish reason on every response', 'Detect truncated and empty answers', 'Extract and clean the text', 'Decide what to do with each failure type'],
    what: 'A successful HTTP status does not mean a usable answer. Check the **finish (stop) reason**: a normal stop means the model finished; **length** or **max tokens** means it was cut off; some APIs report a **content filter** or refusal; tool-use APIs report that the model wants to **call a tool**. Then extract the text, strip whitespace, check it is not empty, parse it if a format was requested, and record **usage**. Each failure type gets its own handling: retry with a higher limit, show a safe message, or escalate.',
    why: 'Most "the AI said something weird" bugs are unhandled edge cases: half answers, empty strings or JSON that does not parse. Handling them explicitly makes the product reliable.',
    analogy: 'Receiving a parcel. You check it is complete and undamaged before handing it to the customer, rather than forwarding whatever arrives.',
    steps: [
      S('Read the finish reason', 'REASON', 'The finish reason decides the next step before you even look at the text.', {
        ents: {
          t: tbl(0, 0, ['finish reason (typical)', 'meaning', 'action'], [['stop / end_turn', 'completed normally', 'use the answer'], ['length / max_tokens', 'cut off', 'raise limit or continue'], ['tool_use / tool_calls', 'model wants a tool', 'run tool, send result'], ['content_filter / refusal', 'blocked or declined', 'safe fallback message']], { title: 'finish reasons (names vary by provider)' }),
        },
      }, { hud: [['Check', 'every response']] }),
      S('A clean answer', 'OK', 'Reason "stop", non-empty text after trimming: return the text and record 6 output tokens.', {
        ents: {
          t: null,
          a: card(-200, 0, 'raw', ['" Refunds take 5 days. "', 'finish_reason: stop'], { tone: 'paper' }),
          b: card(200, 0, 'handled', ['ok: true', 'text: "Refunds take 5 days."'], { tone: 'green' }),
        },
        links: { ab: ln('a', 'b', { label: 'trim, check' }) },
      }, { hud: [['Result', 'ok']], events: [pk('ab', 'text', { c: 'request' })] }),
      S('A truncated answer', 'CUT OFF', 'Reason "length": the text stops at "Step 2: choose". Showing it would confuse the user, so it is flagged.', {
        ents: {
          a: card(-200, 0, 'raw', ['"Step 1: open Settings.', ' Step 2: choose"', 'finish_reason: length'], { tone: 'paper' }),
          b: card(200, 0, 'handled', ['ok: false', 'why: cut off at max_tokens'], { tone: 'red' }),
        },
      }, { hud: [['Result', 'retry with higher limit']] }),
      S('Route each outcome', 'ROUTE', 'A single handler turns raw responses into a small set of outcomes the rest of the app understands.', {
        ents: {
          a: null, b: null,
          h: card(-240, 0, 'handle(response)', ['check reason, text, format'], { tone: 'amber' }),
          o: card(200, -100, 'ok', ['show to user'], { tone: 'green' }),
          r: card(200, 0, 'retryable', ['retry with changes'], { tone: 'blue' }),
          f: card(200, 100, 'failed', ['fallback message + alert'], { tone: 'red' }),
        },
        links: { ho: ln('h', 'o'), hr: ln('h', 'r'), hf: ln('h', 'f') },
      }, { hud: [['Outcomes', 3]] }),
    ],
    examples: [
      'Automatically retrying once with double max_tokens when a summary is cut off.',
      'Showing "Sorry, I can\'t help with that here" when the provider reports a refusal or filter.',
      'Rejecting an empty answer and logging the prompt for investigation.',
    ],
    code: { lang: 'python', title: 'check how generation ended', src: `
import json

def handle(response_json):
    """Check how generation ended before trusting the text."""
    r = json.loads(response_json)
    text = r["message"]["content"]
    reason = r["finish_reason"]
    if reason == "length":
        return {"ok": False, "why": "cut off at max_tokens", "partial": text}
    if reason == "content_filter":
        return {"ok": False, "why": "blocked by provider safety filter"}
    if not text.strip():
        return {"ok": False, "why": "empty answer"}
    return {"ok": True, "text": text.strip(), "tokens": r["usage"]["output_tokens"]}

good = '{"message": {"content": " Refunds take 5 days. "}, "finish_reason": "stop", "usage": {"output_tokens": 6}}'
cut = '{"message": {"content": "Step 1: open Settings. Step 2: choose"}, "finish_reason": "length", "usage": {"output_tokens": 12}}'
print(handle(good))
print(handle(cut))`, caption: 'Output: {\'ok\': True, \'text\': \'Refunds take 5 days.\', \'tokens\': 6}, then {\'ok\': False, \'why\': \'cut off at max_tokens\', ...}. Field names follow a simplified example format.' },
    details: [
      'Parsing structured output (JSON) has its own validation step, covered in the structured outputs section.',
      'When streaming, the finish reason arrives in the final event, so handle it after the stream ends.',
      'Keep the raw response in logs (with sensitive data handled properly) to debug odd outputs later.',
    ],
    myths: [
      ['"HTTP 200 means the answer is good."', 'It means the request succeeded; the answer may still be truncated, empty or refused.'],
      ['"Truncated answers are rare enough to ignore."', 'They are common with tight max_tokens or long tasks; detect them every time.'],
    ],
    recap: ['Always check the finish reason.', 'Treat truncated, empty and filtered output as failures.', 'Map responses to ok, retryable or failed.'],
    quiz: [
      Q('A response has HTTP 200 and finish reason "length". What does it mean?', ['The answer is complete', 'The output hit the token limit and is cut off', 'The API key is invalid', 'The model wants a tool'], 1, 'A length finish reason means generation stopped at max_tokens, so the answer is incomplete.'),
      Q('What should happen to an empty answer?', ['Show it to the user', 'Treat it as a failure and handle it', 'Cache it', 'Ignore usage'], 1, 'An empty string is not a useful answer, so it should be retried or replaced with a fallback and logged.'),
    ],
    refs: ['claude-api-overview', 'claude-errors'],
  },
  {
    id: 'p7-1-error-handling', minutes: 10, level: 'Intermediate',
    summary: 'API errors fall into two groups: transient ones worth retrying (rate limits, timeouts, overloaded servers) and permanent ones that need a fix (bad requests, auth failures). Classify by status code and act accordingly.',
    keywords: ['error handling', 'http status codes', '429', '500', '503', 'retryable errors', 'fallback', 'graceful degradation'],
    goals: ['Classify errors as retryable or not', 'Map common status codes to actions', 'Fail gracefully for users', 'Log errors with useful context'],
    what: 'API calls fail. HTTP **status codes** tell you why. **4xx** codes are client-side: 400 (bad request), 401 (bad credentials), 403 (forbidden), 404 (unknown model or path), 413 or 422 (input too large or invalid) need a code or config fix, not a retry. **429** (too many requests) and **5xx** server codes such as 500, 502, 503 and 504, plus network timeouts, are usually **transient** and worth retrying with backoff. Providers may define extra codes (for example for overload), so read their error reference.',
    why: 'Retrying permanent errors wastes time and money; not retrying transient ones makes your app flaky. Correct classification is the foundation of reliable LLM features.',
    analogy: 'Calling a busy shop. A busy tone (429, 503) means try again shortly. "Number not in service" (404) or "wrong PIN" (401) means redialling will never work; fix the number first.',
    steps: [
      S('Two families', 'CLASSIFY', 'Transient errors may succeed on retry. Permanent errors fail the same way every time.', {
        ents: {
          a: card(-210, 0, 'transient: retry', ['408 timeout, 429 rate limit', '500, 502, 503, 504'], { tone: 'blue' }),
          b: card(210, 0, 'permanent: fix', ['400 bad request, 401 auth', '403, 404, 413, 422'], { tone: 'red' }),
        },
      }, { hud: [['Decide by', 'status code']] }),
      S('Status to action', 'MAP', 'A small classifier turns each error into one of a few actions.', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['status', 'example message', 'action'], [['429', 'rate limit exceeded', 'retry with backoff'], ['503', 'overloaded', 'retry with backoff'], ['401', 'invalid key', 'stop: fix credentials'], ['400', 'max_tokens too large', 'stop: fix the request'], ['418', 'unexpected', 'stop and alert']], { title: 'classification', cellC: { '0,2': 'b', '1,2': 'b', '2,2': 'r', '3,2': 'r', '4,2': 'o' } }),
        },
      }, { hud: [['Retryable here', '2 of 5']] }),
      S('Degrade gracefully', 'USER', 'When retries are exhausted, the user should get a clear, honest message and the app should keep working, for example by queueing the job or using a fallback model.', {
        ents: {
          t: null,
          u: usr(...xy(-260, 0), { label: 'user' }),
          a: srv(...xy(0, 0), { label: 'your API', color: 'blue' }),
          m: card(240, 0, 'fallback', ['"We are busy, your reply', 'will arrive by email"'], { tone: 'amber' }),
        },
        links: { ua: ln('u', 'a'), am: ln('a', 'm') },
      }, { hud: [['Raw stack trace to user', 'never']], events: [pk('ua', 'request', { c: 'request' }), pk('am', 'fallback', { c: 'message' })] }),
      S('Log for diagnosis', 'LOG', 'Log status, error type, model, request id, attempt number and latency. Never log the API key; handle prompt content according to your privacy rules.', {
        ents: {
          u: null, a: null, m: null,
          k: toks(0, 0, [{ t: 'status=503' }, { t: 'model=medium' }, { t: 'request_id=abc123' }, { t: 'attempt=3' }, { t: 'latency=31s' }], { title: 'structured error log' }),
        },
      }, { hud: [['Alert on', 'rate of permanent errors']] }),
    ],
    examples: [
      'An alert when 401 errors appear, which usually means a rotated or revoked key.',
      'A 413 error triggering automatic chunking of an oversized document.',
      'Background jobs retrying 503s for minutes while interactive requests fail fast to a fallback.',
    ],
    code: { lang: 'python', title: 'classify API errors by status code', src: `
class APIError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status

RETRYABLE = {408, 409, 429, 500, 502, 503, 504}      # timeouts, rate limits, conflicts, server-side trouble

def classify(err):
    if err.status in RETRYABLE:
        return "retry with backoff"
    if err.status in (401, 403):
        return "stop: fix credentials or permissions"
    if err.status in (400, 404, 413, 422):
        return "stop: fix the request (bad parameters, unknown model, too long)"
    return "stop and alert"

for status, msg in [(429, "rate limit exceeded"), (503, "overloaded"), (401, "invalid key"),
                    (400, "max_tokens too large"), (418, "unexpected")]:
    print(f"{status} {msg:22s} -> {classify(APIError(status, msg))}")`, caption: 'Output: 429 and 503 -> retry with backoff; 401 -> fix credentials; 400 -> fix the request; 418 -> stop and alert.' },
    details: [
      'SDKs raise typed exceptions (for example a rate-limit error class); catch those rather than parsing strings.',
      'Some providers return a request id header; include it when contacting support.',
      'Treat a timeout after the server may have started work carefully for non-idempotent actions such as sending an email via a tool.',
    ],
    myths: [
      ['"Retry everything a few times to be safe."', 'Retrying a 400 or 401 only repeats the same failure and adds load.'],
      ['"Errors are rare with big providers."', 'Rate limits, overloads and timeouts happen regularly at scale; design for them.'],
    ],
    recap: ['429, 5xx and timeouts: retry with backoff.', '400, 401, 403, 404, 413, 422: fix, do not retry.', 'Degrade gracefully and log with context.'],
    quiz: [
      Q('Which error should be retried?', ['401 invalid API key', '400 invalid parameter', '503 service unavailable', '404 model not found'], 2, 'A 503 signals temporary server trouble, so retrying after a delay can succeed; the others need a fix.'),
      Q('What should a user see when all retries fail?', ['The raw stack trace', 'A clear message and a fallback path', 'Nothing, the page hangs', 'The API key for debugging'], 1, 'Users need an honest, friendly message and, where possible, an alternative such as a queued result.'),
    ],
    refs: ['rfc9110', 'claude-errors', 'rfc6585'],
  },
  {
    id: 'p7-1-rate-limits', minutes: 10, level: 'Intermediate',
    summary: 'Providers cap requests and tokens per minute. Stay under the limits with client-side throttling, queues and backoff, and plan capacity from your expected traffic.',
    keywords: ['rate limits', 'requests per minute', 'tokens per minute', '429 too many requests', 'token bucket', 'throttling', 'quota'],
    goals: ['Explain request and token rate limits', 'Throttle requests with a token bucket', 'Handle 429 responses', 'Estimate whether traffic fits the limits'],
    what: 'Providers enforce **rate limits** per account or key, typically **requests per minute (RPM)** and **tokens per minute (TPM)**, sometimes separately for input and output tokens, and often per model. Exceeding them returns **429 Too Many Requests**, sometimes with a **Retry-After** header. Clients stay within limits by **throttling** (for example a **token bucket** that refills at a steady rate), **queueing** work, **batching** where possible and retrying 429s with backoff. Limits usually rise with your usage tier; check the provider\'s current table.',
    why: 'A launch, a batch job or a retry storm can exceed limits and take the whole feature down. Planning capacity and throttling smoothly keeps the app available.',
    analogy: 'A motorway on-ramp meter. Cars are let on at a steady rate so the motorway does not jam. A short queue on the ramp is better than gridlock for everyone.',
    steps: [
      S('What is limited', 'LIMITS', 'Example limits for one model: 50 requests and 40,000 input tokens per minute. Whichever you hit first triggers 429s.', {
        ents: {
          t: tbl(0, 0, ['limit', 'example', 'hit when'], [['requests per minute', '50', 'many small calls'], ['input tokens per minute', '40,000', 'few large calls'], ['output tokens per minute', '8,000', 'long answers']], { title: 'rate limits (example values)' }),
        },
      }, { hud: [['Over limit', '429']] }),
      S('Token bucket', 'THROTTLE', 'A bucket holds up to 3 permits and refills at 2 per second. Each request takes one permit; with none left the client waits instead of sending.', {
        ents: {
          t: null,
          q: toks(-220, 0, [{ t: 'req' }, { t: 'req' }, { t: 'req' }, { t: 'req' }, { t: 'req' }], { title: 'queued requests', maxW: 1 }),
          b: db(...xy(40, 0), { label: 'bucket: 3 max, +2/s', color: 'green' }),
          p: srv(...xy(290, 0), { label: 'provider', color: 'purple' }),
        },
        links: { qb: ln('q', 'b'), bp: ln('b', 'p') },
      }, { hud: [['Rate', '2/s'], ['Burst', 3]], events: [pk('qb', 'req', { c: 'request' }), pk('bp', 'send', { c: 'request' }), pk('qb', 'req', { c: 'request' }), pk('bp', 'send', { c: 'request' })] }),
      S('A burst, then steady', 'TIMELINE', 'Three requests at 0.0 to 0.2 s use the burst. Requests at 0.3 and 0.4 s wait. By 1.0 s the bucket has refilled enough to send again.', {
        ents: {
          q: null, b: null, p: null,
          k: toks(0, 0, [{ t: '0.0 send', c: 'g' }, { t: '0.1 send', c: 'g' }, { t: '0.2 send', c: 'g' }, { t: '0.3 wait', c: 'o' }, { t: '0.4 wait', c: 'o' }, { t: '1.0 send', c: 'g' }, { t: '1.1 send', c: 'g' }, { t: '2.5 send', c: 'g' }], { title: 'decisions over time (seconds)', maxW: 600 }),
        },
      }, { hud: [['Sent', '6 of 8'], ['Waited', 2]] }),
      S('Plan capacity', 'CAPACITY', 'Peak 600 chats per minute x 2,500 input tokens = 1.5M input tokens per minute. If the limit is lower, request a higher tier, spread load, cut prompt size or use several models.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'needed at peak', v: 1.5, vl: '1.5M TPM', c: 'o' }, { l: 'current limit', v: 1.0, vl: '1.0M TPM', c: 's' }], { title: 'input tokens per minute (example)', w: 400 }),
        },
      }, { hud: [['Gap', '0.5M TPM', 'bad']] }),
    ],
    examples: [
      'A worker pool that limits concurrent LLM calls to stay under the RPM limit during batch jobs.',
      'Separate API keys or projects for interactive traffic and nightly batch work so one cannot starve the other.',
      'Reading rate-limit headers to slow down before hitting 429s.',
    ],
    code: { lang: 'python', title: 'a client-side token bucket', src: `
class TokenBucket:
    """Client-side limiter: allow \`rate\` requests per second with bursts up to \`capacity\`."""
    def __init__(self, rate, capacity):
        self.rate, self.capacity, self.tokens, self.last = rate, capacity, capacity, 0.0

    def try_acquire(self, now):
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

bucket = TokenBucket(rate=2, capacity=3)           # 2 requests/second, bursts of 3
arrivals = [0.0, 0.1, 0.2, 0.3, 0.4, 1.0, 1.1, 2.5]  # seconds at which requests want to go out
for t in arrivals:
    print(f"t={t:.1f}s  {'send' if bucket.try_acquire(t) else 'wait (would exceed limit)'}")`, caption: 'Output: sends at 0.0, 0.1 and 0.2 s, waits at 0.3 and 0.4 s, then sends at 1.0, 1.1 and 2.5 s.' },
    details: [
      'Provider limits apply across all your servers, so a per-process limiter is not enough at scale; use a shared limiter (for example in Redis) or a gateway.',
      'Many providers return headers describing remaining requests and tokens; use them to adapt.',
      'Batch APIs, where offered, process large jobs asynchronously with separate, often cheaper, limits.',
    ],
    myths: [
      ['"Rate limits only count requests."', 'Token-based limits are often the binding constraint for LLMs, especially with long prompts.'],
      ['"Retrying immediately after a 429 is fine."', 'Immediate retries make the overload worse; wait for Retry-After or back off.'],
    ],
    recap: ['Limits: requests and tokens per minute, per model.', 'Throttle with a token bucket and queues.', 'Plan peak capacity against limits.'],
    quiz: [
      Q('Limit: 100,000 input tokens per minute. Each request uses 4,000. Max requests per minute from tokens alone?', ['4', '25', '100', '400'], 1, '100,000 divided by 4,000 tokens per request allows 25 requests per minute before the token limit is reached.'),
      Q('What does a token bucket do?', ['Counts tokens in a prompt', 'Allows a steady rate of actions with limited bursts', 'Stores API keys', 'Caches responses'], 1, 'Permits refill at a fixed rate up to a cap, so short bursts are allowed but the long-run rate is limited.'),
    ],
    refs: ['claude-rate-limits', 'rfc6585', 'sre-overload'],
  },
  {
    id: 'p7-1-retries-and-timeouts', minutes: 10, level: 'Intermediate',
    summary: 'Every API call needs a timeout, and transient failures need retries with exponential backoff and jitter, a cap on attempts, and respect for Retry-After. Otherwise requests hang or retry storms make outages worse.',
    keywords: ['retries', 'timeouts', 'exponential backoff', 'jitter', 'retry-after', 'idempotency', 'circuit breaker'],
    goals: ['Set sensible timeouts', 'Implement exponential backoff with jitter', 'Honour Retry-After', 'Know when not to retry'],
    what: 'A **timeout** bounds how long you wait for a response; without one a stuck connection can hang a request forever. On a transient failure, wait before retrying, doubling the wait each attempt (**exponential backoff**) up to a cap, and add randomness (**jitter**) so many clients do not retry in sync. Stop after a few attempts. If the server sends **Retry-After**, wait that long. Retrying is safe only for **idempotent** work; LLM calls themselves are, but side effects triggered by them may not be.',
    why: 'Correct retries turn brief provider hiccups into invisible blips. Wrong retries, too many, too fast or synchronised, turn a small outage into a big one and multiply your bill.',
    analogy: 'Trying to get through to a busy helpline. You wait a bit, then longer, then longer still, and you do not call at exactly the same second as everyone else who was cut off.',
    steps: [
      S('Always set a timeout', 'TIMEOUT', 'Pick timeouts from real latency data: long enough for your longest normal response, short enough that users are not left waiting. Streaming calls can use a separate idle timeout between chunks.', {
        ents: {
          p: plot(0, 0, { w: 440, h: 230, xr: [0, 40], yr: [0, 1], title: 'latency distribution (illustrative)', xl: 'seconds', items: { c: curve([[0, 0], [3, 0.6], [6, 0.9], [10, 0.5], [15, 0.2], [25, 0.05], [40, 0.01]], { c: 'b' }), t: label([30, 0.5], 'timeout 30 s', { c: 'r' }) } }),
        },
      }, { hud: [['Timeout', '30 s (example)']] }),
      S('Backoff with jitter', 'BACKOFF', 'Maximum wait doubles each attempt: 1, 2, 4, 8 seconds (capped). Full jitter picks a random wait between 0 and that maximum.', {
        ents: {
          p: null,
          b: bars(0, 0, [{ l: 'attempt 1', v: 1, vl: '0-1 s', c: 'b' }, { l: 'attempt 2', v: 2, vl: '0-2 s', c: 'b' }, { l: 'attempt 3', v: 4, vl: '0-4 s', c: 'b' }, { l: 'attempt 4', v: 8, vl: '0-8 s', c: 'o' }], { title: 'maximum wait before retry (base 0.5 s, cap 8 s)', w: 460 }),
        },
      }, { hud: [['Max attempts', 5]] }),
      S('A recovered call', 'RECOVER', 'Attempt 1 fails and waits 0.64 s (random). Attempt 2 fails with Retry-After 2 s, so the client waits exactly 2.00 s. Attempt 3 succeeds.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'try 1: error', c: 'r' }, { t: 'wait 0.64 s', c: 's' }, { t: 'try 2: error, Retry-After 2', c: 'r' }, { t: 'wait 2.00 s', c: 's' }, { t: 'try 3: ok', c: 'g' }], { title: 'timeline', maxW: 640 }),
        },
      }, { hud: [['Attempts', 3], ['Result', 'success', 'good']] }),
      S('Know when to stop', 'LIMITS', 'Cap attempts and total time. If failures persist, a circuit breaker stops calling for a while and uses a fallback, giving the provider time to recover.', {
        ents: {
          k: null,
          c: card(-210, 0, 'circuit closed', ['calls flow normally'], { tone: 'green' }),
          o: card(210, 0, 'circuit open', ['too many failures:', 'skip calls, use fallback'], { tone: 'red' }),
        },
        links: { co: ln('c', 'o', { label: 'error rate high' }) },
      }, { hud: [['Retry storm', 'prevented']] }),
    ],
    examples: [
      'An SDK configured with max_retries=3 and a 60-second timeout for summarisation jobs.',
      'Interactive chat using a short timeout and one retry, then a friendly fallback.',
      'A batch pipeline that retries for up to 10 minutes because nobody is waiting on it live.',
    ],
    code: { lang: 'python', title: 'exponential backoff with jitter and Retry-After', src: `
import random

class TransientError(Exception):
    def __init__(self, retry_after=None):
        self.retry_after = retry_after

def call_with_retries(fn, max_attempts=5, base=0.5, cap=8.0, rng=random.Random(42)):
    """Exponential backoff with full jitter; honours a server Retry-After value when given."""
    for attempt in range(1, max_attempts + 1):
        try:
            return fn(timeout=30)                          # always pass a timeout
        except TransientError as e:
            if attempt == max_attempts:
                raise
            delay = e.retry_after or rng.uniform(0, min(cap, base * 2 ** attempt))
            print(f"attempt {attempt} failed, waiting {delay:.2f}s")
            # time.sleep(delay) in real code

outcomes = iter([TransientError(), TransientError(retry_after=2.0), "Refunds take 5 days."])
def flaky_api(timeout):
    r = next(outcomes)
    if isinstance(r, Exception):
        raise r
    return r

print(call_with_retries(flaky_api))`, caption: 'Output: "attempt 1 failed, waiting 0.64s", "attempt 2 failed, waiting 2.00s", then the answer. The sleep is commented out so the demo runs instantly; the random generator is seeded for repeatable output.' },
    details: [
      'Official SDKs usually retry some errors automatically; know their defaults so you do not stack your own retries on top and multiply attempts.',
      'Retries add latency; for interactive use, total time across retries matters more than the attempt count.',
      'If a tool call with side effects (sending a message, charging a card) might have run, use idempotency keys or check state before repeating it.',
    ],
    myths: [
      ['"More retries means more reliability."', 'Beyond a few attempts, retries mostly add load and latency during real outages.'],
      ['"Default timeouts are always fine."', 'Defaults may be very long or absent; set timeouts that match your use case.'],
    ],
    recap: ['Set timeouts on every call.', 'Exponential backoff + jitter, capped, honouring Retry-After.', 'Stop early with circuit breakers; protect side effects.'],
    quiz: [
      Q('Why add jitter to backoff?', ['To make retries faster', 'So many clients do not retry at the same moment', 'To reduce token usage', 'Providers require it'], 1, 'Random waits spread retries over time, avoiding synchronised bursts that would overload the recovering server.'),
      Q('The server returns 429 with Retry-After: 10. What should the client do?', ['Retry immediately', 'Wait about 10 seconds before retrying', 'Switch API keys', 'Give up forever'], 1, 'Retry-After tells the client how long to wait; honouring it is the cheapest way to succeed on the next attempt.'),
    ],
    refs: ['aws-backoff', 'claude-errors', 'sre-overload'],
  },
  {
    id: 'p7-1-streaming-responses', minutes: 10, level: 'Intermediate',
    summary: 'Streaming sends the answer in small chunks as tokens are generated, usually as server-sent events. Users see text within a fraction of a second instead of waiting for the whole reply.',
    keywords: ['streaming', 'server-sent events', 'sse', 'time to first token', 'chunks', 'delta', 'websocket', 'real-time ui'],
    goals: ['Explain why streaming improves perceived latency', 'Parse a server-sent event stream', 'Assemble the final text and metadata', 'Handle errors mid-stream'],
    what: 'With **streaming** enabled, the API keeps the HTTP connection open and sends **events** as the model generates: text **deltas** (small pieces), then a final event with the finish reason and usage. Many providers use **server-sent events (SSE)**: lines starting with "data:" separated by blank lines. Your backend forwards deltas to the UI (via SSE, WebSockets or HTTP chunked responses) and also assembles the full text for logging and post-processing.',
    why: 'Generation of a 300-token answer can take several seconds. Streaming lets users start reading after the first token, which feels far faster and lets them stop a bad answer early.',
    analogy: 'A news ticker instead of a printed newspaper. You read headlines as they arrive rather than waiting for the whole paper to be printed.',
    steps: [
      S('Without and with streaming', 'PERCEIVED', 'Same 5.25-second generation. Without streaming the user waits for everything; with streaming text appears after about 0.25 s.', {
        ents: {
          b: bars(0, 0, [{ l: 'first text, no streaming', v: 5.25, vl: '5.25 s', c: 'r' }, { l: 'first text, streaming', v: 0.25, vl: '0.25 s', c: 'g' }], { title: 'time until the user sees text', w: 440 }),
        },
      }, { hud: [['Total time', 'same']] }),
      S('The event stream', 'SSE', 'Each event is a "data:" line with JSON. The stream ends with a final event and a done marker.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'data: {"delta": "Refunds "}', c: 'b' }, { t: 'data: {"delta": "usually take "}', c: 'b' }, { t: 'data: {"delta": "5 business days."}', c: 'b' }, { t: 'data: {"finish_reason": "stop", ...}', c: 'g' }, { t: 'data: [DONE]', c: 's' }], { title: 'raw SSE body', maxW: 1 }),
        },
      }, { hud: [['Events', 5]] }),
      S('Forward and assemble', 'RELAY', 'The backend parses each event, forwards deltas to the browser immediately and keeps a buffer for the full text.', {
        ents: {
          k: null,
          p: srv(...xy(-280, 0), { label: 'provider', color: 'purple' }),
          a: srv(...xy(0, 0), { label: 'your backend', color: 'blue' }),
          u: laptop(...xy(280, 0), { label: 'browser' }),
        },
        links: { pa: ln('p', 'a', { label: 'SSE' }), au: ln('a', 'u', { label: 'SSE / WebSocket' }) },
      }, { hud: [['Buffer', '"Refunds usually take 5 business days."']], events: [pk('pa', 'Refunds', { c: 'message' }), pk('au', 'Refunds', { c: 'message' }), pk('pa', 'usually take', { c: 'message' }), pk('au', 'usually take', { c: 'message' }), pk('pa', '5 business days.', { c: 'message' }), pk('au', '5 business days.', { c: 'message' })] }),
      S('Errors mid-stream', 'FAILURE', 'A stream can break after some text was shown. Show a clear "response interrupted" note, keep the partial text visible, and offer a retry rather than silently stopping.', {
        ents: {
          p: null, a: null, u: null,
          c: card(0, 0, 'UI after a broken stream', ['Refunds usually take 5 busi...', '[connection lost, retry?]'], { tone: 'red' }),
        },
      }, { hud: [['Finish reason', 'missing = incomplete']] }),
    ],
    examples: [
      'Chat interfaces that render tokens as they arrive with a stop button.',
      'Voice assistants that start speaking the first sentence while the rest is still being generated.',
      'Streaming tool-call arguments to show progress in agent UIs.',
    ],
    code: { lang: 'python', title: 'parse a server-sent event stream', src: `
import json

# What a streamed HTTP response body looks like with server-sent events (SSE): one "data:" line per chunk
raw_stream = """data: {"delta": "Refunds "}

data: {"delta": "usually take "}

data: {"delta": "5 business days."}

data: {"finish_reason": "stop", "usage": {"output_tokens": 7}}

data: [DONE]
"""

def iter_events(lines):
    for line in lines:
        if line.startswith("data: "):
            payload = line[len("data: "):]
            if payload == "[DONE]":
                return
            yield json.loads(payload)

text = []
for i, event in enumerate(iter_events(raw_stream.splitlines())):
    if "delta" in event:
        text.append(event["delta"])
        print(f"chunk {i}: show {event['delta']!r} to the user now")
    else:
        print("finished:", event["finish_reason"], event["usage"])
print("full text:", "".join(text))`, caption: 'Output: three chunk lines, "finished: stop {\'output_tokens\': 7}", then the full text. The event format is simplified; each provider documents its own event types.' },
    details: [
      'Official SDKs provide stream helpers that handle parsing, reconnection details and final message assembly.',
      'Proxies and load balancers may buffer responses; configure them to pass streams through immediately.',
      'Run moderation or validation on the assembled text too, since checks on partial chunks can miss problems.',
    ],
    myths: [
      ['"Streaming makes generation faster."', 'Total generation time is unchanged; only perceived latency improves.'],
      ['"You can skip the final event."', 'The final event carries the finish reason and usage you need for correctness and billing.'],
    ],
    recap: ['Streaming sends deltas as they are generated.', 'SSE: "data:" lines, ending with a final event.', 'Forward deltas, assemble text, handle broken streams.'],
    quiz: [
      Q('What does streaming mainly improve?', ['Total generation time', 'Time until the user sees the first text', 'Token cost', 'Accuracy'], 1, 'Streaming shows text as soon as it is generated, so perceived latency drops while total time stays the same.'),
      Q('Where do you usually find the finish reason in a streamed response?', ['In the first chunk', 'In the final event', 'In the HTTP status line', 'It is not available'], 1, 'Providers send the stop reason and usage in a closing event after the last text delta.'),
    ],
    refs: ['claude-streaming', 'sse-spec'],
  },
  {
    id: 'p7-1-provider-switching-and-model-routing', minutes: 10, level: 'Intermediate',
    summary: 'Provider switching and model routing send each request to the best available model, falling back to another provider or model when one fails, behind a single internal interface.',
    keywords: ['model routing', 'provider switching', 'fallback', 'failover', 'llm gateway', 'vendor lock-in', 'adapter pattern'],
    goals: ['Design a provider-neutral interface', 'Implement an ordered fallback chain', 'Route by task, cost or health', 'Keep behaviour consistent across providers'],
    what: 'A **router** decides which model and provider serve a request. **Static routing** maps tasks to models. **Fallback (failover)** tries the next option when the first fails or is too slow. **Dynamic routing** can pick by cost, latency or difficulty. All of this sits behind one **adapter interface** in your code (or an **LLM gateway** service), which converts your internal request format into each provider\'s format. Each fallback model must be evaluated for your task, because prompts and outputs do not transfer perfectly.',
    why: 'Single-provider apps go down when that provider has an outage, and they are hard to move when prices or quality change. Routing reduces downtime and lock-in.',
    analogy: 'A delivery app with several courier companies. If the usual courier has no drivers, the order goes to the next one automatically, and the customer just sees "on its way".',
    steps: [
      S('One interface, many back ends', 'ADAPTER', 'Application code calls complete(prompt). Adapters translate to each provider\'s API.', {
        ents: {
          a: card(-280, 0, 'complete(prompt)', ['your interface'], { tone: 'amber' }),
          p: srv(...xy(150, -120), { label: 'primary: model-a', color: 'purple' }),
          s: srv(...xy(150, 0), { label: 'secondary: model-b', color: 'blue' }),
          l: srv(...xy(150, 120), { label: 'local: small-open-model', color: 'green' }),
        },
        links: { ap: ln('a', 'p'), as: ln('a', 's'), al: ln('a', 'l') },
      }, { hud: [['Providers', 3]] }),
      S('Primary fails', 'FAILOVER', 'The primary raises "unavailable". The router records the error and tries the secondary, which answers.', {
        ents: {
          p: srv(...xy(150, -120), { label: 'primary: DOWN', color: 'red' }),
        },
      }, { hud: [['Served by', 'secondary']], events: [pk('ap', 'try 1', { c: 'request' }), note('p', 'unavailable'), pk('as', 'try 2', { c: 'request' }), pulse('s')] }),
      S('Routing policies', 'POLICY', 'Fallback order is one policy. Others route by task, cost, latency or detected difficulty.', {
        ents: {
          a: null, p: null, s: null, l: null,
          t: tbl(0, 0, ['policy', 'rule', 'benefit'], [['fallback chain', 'next option on failure', 'availability'], ['task-based', 'task -> model map', 'cost and quality fit'], ['cost/latency', 'cheapest or fastest that is healthy', 'efficiency'], ['difficulty', 'small model first, escalate if unsure', 'big savings']], { title: 'routing policies' }),
        },
      }, { hud: [['Common start', 'fallback + task map']] }),
      S('Test every route', 'EVALUATE', 'A fallback that has never been tested is a guess. Run the same eval set on every model in the chain and keep prompts per model where needed.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'model-a (primary)', v: 0.92, vl: '0.92', c: 'g' }, { l: 'model-b (secondary)', v: 0.89, vl: '0.89', c: 'b' }, { l: 'small-open-model', v: 0.81, vl: '0.81', c: 'o' }], { title: 'task accuracy per route (example)', w: 460, max: 1 }),
        },
      }, { hud: [['Weakest route', '0.81']] }),
    ],
    examples: [
      'Falling back to a second cloud region or provider during an outage.',
      'Sending most requests to a small model and escalating only when its answer fails a validation check.',
      'An internal LLM gateway that adds routing, logging, rate limits and key management for all teams.',
    ],
    code: { lang: 'python', title: 'an ordered fallback chain', src: `
class ProviderDown(Exception):
    pass

def make_provider(name, healthy):
    def call(prompt):
        if not healthy:
            raise ProviderDown(f"{name} unavailable")
        return f"[{name}] answer to: {prompt}"
    return call

# Ordered by preference; each entry is (provider name, model id, client function)
ROUTE = [
    ("primary", "model-a", make_provider("primary", healthy=False)),
    ("secondary", "model-b", make_provider("secondary", healthy=True)),
    ("local", "small-open-model", make_provider("local", healthy=True)),
]

def complete(prompt):
    errors = []
    for name, model, call in ROUTE:
        try:
            return call(prompt), name, errors
        except ProviderDown as e:
            errors.append(str(e))                   # record and fall through to the next option
    raise RuntimeError(f"all providers failed: {errors}")

answer, used, errors = complete("How do refunds work?")
print(answer)
print("served by", used, "after", errors)`, caption: 'Output: "[secondary] answer to: How do refunds work?" and "served by secondary after [\'primary unavailable\']". The providers are fake functions so the failover logic is easy to see.' },
    details: [
      'Different providers tokenise, format and refuse differently; normalise outputs and test parsers on each.',
      'Data-handling terms differ by provider; make sure every route meets your privacy and compliance rules.',
      'Log which route served each request so quality issues can be traced to a specific model.',
    ],
    myths: [
      ['"Any model can replace any other with the same prompt."', 'Prompts often need tuning per model, and quality differs; evaluate each route.'],
      ['"A gateway removes the need for error handling."', 'It centralises it, but your app still needs timeouts, fallbacks and user-facing messages.'],
    ],
    recap: ['Hide providers behind one interface.', 'Fallback chains keep the feature up during outages.', 'Evaluate every route and log which one served each request.'],
    quiz: [
      Q('What is the main benefit of a fallback chain?', ['Lower token usage', 'Keeping the feature available when a provider fails', 'Better prompts', 'Faster tokenisation'], 1, 'If the preferred provider errors or times out, the next option serves the request, so users still get an answer.'),
      Q('Why must each fallback model be evaluated?', ['Providers require it', 'Quality and behaviour differ between models, even with the same prompt', 'To get a discount', 'Evaluation speeds up routing'], 1, 'A fallback that performs badly on your task trades an outage for wrong answers, so measure each route.'),
    ],
    refs: ['claude-models', 'claude-errors', 'sre-overload'],
  },
];
