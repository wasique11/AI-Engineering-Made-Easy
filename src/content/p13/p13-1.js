// Phase 13, section 1: AI System Architecture
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, shield, cld, que, laptop, gpu, wall } from '../../engine/kit.js';

export default [
  {
    id: 'p13-1-ai-application-architecture', minutes: 9, level: 'Intermediate',
    summary: 'An AI application is mostly ordinary software around a model call: a client, an API layer, orchestration, retrieval and tools, the model provider, post-processing, and storage. Each layer has one job.',
    keywords: ['AI application architecture', 'layers', 'orchestration', 'model provider', 'retrieval', 'post-processing'],
    goals: ['Name the layers of a typical AI application', 'Trace one request through them', 'See where time and cost go', 'Know which layers you own and which you rent'],
    what: 'A production AI application wraps the **model call** in familiar layers. The **client** (web or mobile app) sends a request and shows the answer, often streamed. The **API layer** handles authentication, validation and rate limits. **Orchestration** builds the prompt and decides whether to retrieve documents or call tools. **Retrieval** and **tools** fetch context. The **model provider** (an API or your own server) generates the answer. **Post-processing** checks and cleans the output. **Storage and logging** keep conversations, metrics and traces. The model is usually the slowest and most expensive step, but most of the code, and most bugs, live in the other layers.',
    why: 'Seeing the whole stack helps you put each concern in the right place, find the real bottleneck, and avoid building everything inside one giant prompt function.',
    analogy: 'A restaurant: the waiter (client), the host desk (API), the head chef planning the dish (orchestration), the pantry (retrieval), the stove (model), plating (post-processing) and the order book (storage).',
    steps: [
      S('The layers', 'LAYERS', 'A support assistant built from seven layers, from the user\'s browser to the database.', {
        ents: {
          u: laptop(...xy(-420, 0), { label: 'client', color: 'blue' }),
          a: wall(...xy(-260, 0), { label: 'API layer', color: 'orange' }),
          o: blk(...xy(-90, 0), { label: 'orchestration', color: 'purple' }),
          r: db(...xy(80, -150), { label: 'retrieval', color: 'store' }),
          m: cld(...xy(110, 40), { label: 'model provider', color: 'blue' }),
          p: shield(...xy(280, 0), { label: 'post-processing', color: 'green' }),
          s: db(...xy(420, 140), { label: 'storage + logs', color: 'store' }),
        },
        links: { ua: ln('u', 'a'), ao: ln('a', 'o'), or: ln('o', 'r'), om: ln('o', 'm'), mp: ln('m', 'p'), ps: ln('p', 's') },
      }, { hud: [['Layers', '7']], events: [pk('ua', 'question', { c: 'request' }), pk('ao', 'valid', { c: 'request' }), pk('or', 'search', { c: 'request' }), pk('om', 'prompt', { c: 'request' }), pk('mp', 'answer', { c: 'message' }), pk('ps', 'log', { c: 'message' })] }),
      S('Where time goes', 'TIME', 'In this simulated request the model call takes 900 of 971 milliseconds. Speeding up other layers barely helps; streaming and model choice matter most.', {
        ents: {
          u: null, a: null, o: null, r: null, m: null, p: null, s: null,
          k: bars(0, 0, [{ l: 'API', v: 8, vl: '8', c: 'o' }, { l: 'orchestr.', v: 5, vl: '5', c: 'p' }, { l: 'retrieval', v: 40, vl: '40', c: 's' }, { l: 'model', v: 900, vl: '900', c: 'r' }, { l: 'post', v: 12, vl: '12', c: 'g' }, { l: 'storage', v: 6, vl: '6', c: 'k' }], { title: 'milliseconds per layer (simulated)', max: 900 }),
        },
      }, { hud: [['Model share', '93%']] }),
      S('Own or rent', 'OWN', 'You usually rent the model and own everything around it. Your own layers decide quality, safety and cost control.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['layer', 'usually'], [['client, API, orchestration', 'you build'], ['retrieval index, tools', 'you build on managed services'], ['model', 'rented API or self-hosted'], ['logging, monitoring', 'you build on standard tools']], { title: 'ownership' }),
        },
      }, { hud: [['Your code', 'most layers']] }),
      S('Design rules', 'RULES', 'A few rules keep the architecture healthy as it grows: one model interface, checks on both sides, streaming and request ids.', {
        ents: {
          t: null,
          c: card(0, 0, 'Architecture rules', ['keep model calls behind one internal interface', 'validate input before, check output after', 'stream long answers to the client', 'log every request with an id'], { tone: 'blue' }),
        },
      }, { hud: [['Interface', 'one']] }),
    ],
    examples: [
      'A help-centre assistant with retrieval over articles and a ticket-creation tool.',
      'A document summariser with a queue in front of the model for large files.',
      'A coding assistant whose orchestration layer chooses between search and edit tools.',
    ],
    code: { lang: 'python', title: 'one request through the layers', src: `
# AI application architecture: one request passes through layers, each with one job. Timings are simulated.
LAYERS = [
    ("client (web app)",        "send question, show streamed answer", 0),
    ("API layer",               "auth, validation, rate limits",        8),
    ("orchestration",           "build prompt, decide retrieval/tools", 5),
    ("retrieval",               "vector search over help articles",    40),
    ("model provider",          "generate the answer",                 900),
    ("post-processing",         "check citations, redact data",        12),
    ("storage and logging",     "save conversation, log metrics",       6),
]
total = 0
for name, job, ms in LAYERS:
    total += ms
    print(f"{name:<22} {job:<40} {ms:>4} ms")
model_ms = dict((n, ms) for n, _, ms in LAYERS)["model provider"]
print(f"total {total} ms, of which the model call is {model_ms / total:.0%}")`, caption: 'Output: each layer, its job and its time, then the total of 971 ms with the model call at 93%. The timings are illustrative, not measured.' },
    details: [
      'Hiding the model behind one internal interface makes switching providers or adding routing much easier.',
      'Time to first token matters more to users than total time when answers are streamed.',
      'Each layer should log the same request id so problems can be traced end to end.',
    ],
    myths: [
      ['"An AI app is just a prompt."', 'The prompt is one part; reliable apps are mostly the layers around it.'],
      ['"Optimise every layer equally."', 'Measure first: the model call usually dominates latency and cost.'],
    ],
    recap: ['Client, API, orchestration, retrieval/tools, model, post-processing, storage.', 'The model dominates time and cost.', 'You own most layers.'],
    quiz: [
      Q('Which layer usually takes most of the request time?', ['API layer', 'The model call', 'Logging', 'Validation'], 1, 'Generating text is usually far slower than the surrounding code.'),
      Q('Why put model calls behind one internal interface?', ['To hide them from users', 'So providers or routing can change without touching every caller', 'To make them slower', 'It is required by HTTP'], 1, 'One interface localises provider changes, retries and logging.'),
    ],
    refs: ['anthropic-building-agents', 'claude-api-overview', 'claude-streaming', 'twelve-factor'],
  },
  {
    id: 'p13-1-client-server-architecture', minutes: 8, level: 'Beginner',
    summary: 'In client-server architecture, clients send requests over HTTP and a server responds. AI apps keep secrets and model calls on the server, use JSON APIs with clear status codes, and stream long answers.',
    keywords: ['client-server', 'HTTP', 'JSON API', 'status codes', 'streaming', 'API keys'],
    goals: ['Explain the client and server roles', 'Read a JSON request and response with status codes', 'Keep API keys on the server', 'Know when to stream responses'],
    what: 'A **client** (browser, mobile app, another service) sends an **HTTP request**; a **server** processes it and returns a **response** with a **status code** and usually a **JSON** body. In AI apps the client never calls the model provider directly: the **API key** stays on the server, which also validates input, applies limits and logs usage. Status codes tell the client what happened: **200** success, **400** bad input, **401** not authenticated, **429** too many requests, **500** server error. Long answers are often **streamed** (sent in pieces as they are generated), so users see text within a second instead of waiting for the full answer.',
    why: 'Putting the model call in the client leaks keys and removes every control you have. A clean client-server split is the foundation for security, limits and monitoring.',
    analogy: 'A customer at a pharmacy counter: they ask at the window (request), the pharmacist checks the prescription and fetches the medicine from the back (server), and the customer never gets the key to the store room.',
    steps: [
      S('Request and response', 'HTTP', 'The client posts a question as JSON. The server answers 200 with the answer and the model used.', {
        ents: {
          c: laptop(...xy(-300, 0), { label: 'client', color: 'blue' }),
          s: srv(...xy(200, 0), { label: 'server /ask', color: 'dark' }),
        },
        links: { cs: ln('c', 's') },
      }, { hud: [['Status', '200']], events: [pk('cs', 'POST {question}', { c: 'request' }), pk('cs', '200 {answer, model}', { c: 'message' })] }),
      S('Bad input', '400', 'An empty question is rejected with 400 and a message saying what is wrong. The model is never called.', {
        ents: {},
      }, { hud: [['Status', '400']], events: [pk('cs', 'POST {question: ""}', { c: 'request' }), pk('cs', '400 {error}', { c: 'message' })] }),
      S('Keys stay on the server', 'SECRETS', 'Only the server talks to the model provider, using a key the client never sees.', {
        ents: {
          m: cld(...xy(200, -200), { label: 'model provider', color: 'blue' }),
          k: shield(...xy(420, 0), { label: 'API key (server only)', color: 'green' }),
        },
        links: { sm: ln('s', 'm') },
      }, { hud: [['Key in client', 'never']], events: [pk('sm', 'model call + key', { c: 'request' })] }),
      S('Status codes', 'CODES', 'Clear status codes let clients react correctly, for example waiting and retrying after 429.', {
        ents: {
          c: null, s: null, m: null, k: null,
          t: tbl(0, 0, ['code', 'meaning', 'client should'], [['200', 'success', 'show answer'], ['400', 'bad input', 'fix the request'], ['401', 'not authenticated', 'sign in again'], ['429', 'too many requests', 'wait, then retry'], ['500 / 503', 'server problem', 'retry later, show apology']], { title: 'common status codes' }),
        },
      }, { hud: [['Codes', '5']] }),
    ],
    examples: [
      'A chat widget that calls your /chat endpoint, which calls the model provider.',
      'A mobile app that streams answers from your server over server-sent events.',
      'An internal tool that gets 429 and shows a "please wait" message.',
    ],
    code: { lang: 'python', title: 'a local JSON API server and client', src: `
# Client-server: a real local HTTP server with a JSON API, and a client calling it (standard library only).
import json, threading, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])) or b"{}")
        q = body.get("question")
        if not isinstance(q, str) or not q.strip():
            return self.reply(400, {"error": "question must be a non-empty string"})
        self.reply(200, {"answer": f"(model answer to: {q})", "model": "demo-small"})
    def reply(self, status, data):
        raw = json.dumps(data).encode()
        self.send_response(status); self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw))); self.end_headers(); self.wfile.write(raw)
    def log_message(self, *args): pass                    # keep demo output quiet

server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)   # port 0: the OS picks a free port
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/ask"

def ask(payload):
    req = urllib.request.Request(url, json.dumps(payload).encode(), {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=5) as r: return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read())

print(ask({"question": "What is RAG?"}))
print(ask({"question": ""}))
server.shutdown()`, caption: 'Output: a 200 response with an answer and a 400 response for an empty question. The server runs on a random local port using only the Python standard library; the "model answer" is a fixed string.' },
    details: [
      'Use HTTPS in production so requests and keys cannot be read in transit.',
      'Return error bodies in one consistent JSON shape across the API.',
      'For streaming, server-sent events are a common choice for one-way token streams.',
    ],
    myths: [
      ['"Calling the model from the browser is simpler."', 'It exposes your API key and removes validation, limits and logging.'],
      ['"Errors can all be 500."', 'Specific codes tell clients whether to fix, wait or give up.'],
    ],
    recap: ['Client requests, server responds.', 'Keys and model calls on the server.', 'Clear status codes; stream long answers.'],
    quiz: [
      Q('Where should the model provider API key live?', ['In the browser code', 'On the server only', 'In the URL', 'In local storage'], 1, 'Anything in the client can be read by users; keys belong on the server.'),
      Q('Which status code means "too many requests"?', ['200', '400', '429', '503'], 2, '429 tells the client to slow down and retry later.'),
    ],
    refs: ['mdn-http', 'claude-streaming', 'owasp-api-top10', 'fastapi'],
  },
  {
    id: 'p13-1-ai-backend-architecture', minutes: 9, level: 'Intermediate',
    summary: 'An AI backend processes each request through a pipeline: authenticate, validate, rate limit, check the cache, call the model, post-process and log. Each step can stop the request early with a clear status.',
    keywords: ['AI backend', 'request pipeline', 'middleware', 'authentication', 'cache', 'validation'],
    goals: ['Lay out the request pipeline of an AI backend', 'Stop bad requests before the model call', 'Use a cache to skip repeated work', 'Keep model access behind one service'],
    what: 'The **backend** sits between clients and the model. A clear pattern is a **pipeline** of steps (often called **middleware**), each with one job: **authenticate** the caller, **validate** the input (type, length, allowed content), apply **rate limits** and quotas, check a **cache**, call the **model** (with retrieval or tools as needed), **post-process** the output, and **log** the result. Cheap checks come first, so bad or repeated requests never reach the expensive model call. The backend also owns **secrets**, **timeouts** and **retries**. Frameworks such as FastAPI give you routing, validation and dependency injection for this.',
    why: 'Every request that fails early saves money and time. Ordering the pipeline well, and keeping it in one place, makes the backend cheaper, safer and easier to debug.',
    analogy: 'Airport check-in: ID check, bag check, security, then boarding. Someone without a ticket is stopped at the first desk, not at the plane door.',
    steps: [
      S('The pipeline', 'PIPELINE', 'Four steps in order: auth, validate, cache, model. Cheap checks run first.', {
        ents: {
          k: toks(0, 0, [{ t: '1 auth', c: 'b' }, { t: '2 validate', c: 'b' }, { t: '3 cache', c: 'g' }, { t: '4 model', c: 'r' }], { title: 'request pipeline' }),
        },
      }, { hud: [['Steps', '4']] }),
      S('Early exits', 'STOPS', 'An unknown key stops at auth (401). An empty question stops at validate (400). Neither costs a model call.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['request', 'stopped at', 'status'], [['bad key', 'auth', '401'], ['empty question', 'validate', '400'], ['reset password (first time)', 'model', '200'], ['reset password (again)', 'cache', '200']], { title: 'four requests', hl: { r: 3 } }),
        },
      }, { hud: [['Model calls', '1 of 4']] }),
      S('The model step', 'MODEL', 'Only valid, uncached requests reach the model service, which owns the key, timeout and retries.', {
        ents: {
          t: null,
          a: srv(...xy(-260, 0), { label: 'backend', color: 'dark' }),
          m: cld(...xy(220, 0), { label: 'model provider', color: 'blue' }),
          c: db(...xy(-260, 200), { label: 'cache', color: 'store' }),
        },
        links: { am: ln('a', 'm'), ac: ln('a', 'c') },
      }, { hud: [['Timeout', 'set']], events: [pk('ac', 'miss', { c: 'request' }), pk('am', 'prompt', { c: 'request' }), pk('am', 'answer', { c: 'message' }), pk('ac', 'store', { c: 'message' })] }),
      S('Backend checklist', 'CHECKLIST', 'The same checklist applies whatever framework you use, from FastAPI to a serverless function.', {
        ents: {
          a: null, m: null, c: null,
          k: card(0, 0, 'AI backend checklist', ['auth and validation before the model', 'rate limits and per-user quotas', 'timeouts and retries on model calls', 'cache safe, repeatable answers', 'log tokens, latency and status per request'], { tone: 'green' }),
        },
      }, { hud: [['Order', 'cheap first']] }),
    ],
    examples: [
      'A FastAPI app with a dependency that checks API keys before any route runs.',
      'A cache keyed by normalised question text for an FAQ bot.',
      'A per-user daily token quota enforced before each model call.',
    ],
    code: { lang: 'python', title: 'a request pipeline with early exits and a cache', src: `
# AI backend: a request goes through a chain of steps; any step can stop it early with a clear status.
import time
CACHE, CALLS = {}, {"model": 0}
KEYS = {"key-123": "team-a"}

def auth(req):     return None if req["api_key"] in KEYS else (401, "unknown API key")
def validate(req): return None if 0 < len(req["question"]) <= 2000 else (400, "question must be 1-2000 chars")
def cached(req):   return (200, CACHE[req["question"]] + " (cache)") if req["question"] in CACHE else None
def model(req):
    CALLS["model"] += 1; time.sleep(0.01)                       # stands in for a model call
    answer = f"answer to '{req['question']}'"; CACHE[req["question"]] = answer
    return 200, answer

PIPELINE = [auth, validate, cached, model]
def handle(req):
    for step in PIPELINE:
        result = step(req)
        if result: return step.__name__, result
for req in [{"api_key": "bad", "question": "hi"}, {"api_key": "key-123", "question": ""},
            {"api_key": "key-123", "question": "reset password"}, {"api_key": "key-123", "question": "reset password"}]:
    stopped_at, (status, body) = handle(req)
    print(f"{status} at {stopped_at:<8} {body}")
print("model calls:", CALLS["model"])`, caption: 'Output: four requests stopped at auth, validate, model and cache, and a single model call. The model is a short sleep standing in for a real call.' },
    details: [
      'Only cache answers that do not depend on private user data, or include the user in the cache key.',
      'Validation should include a maximum input size; huge inputs cost money and can be attacks.',
      'Keep the pipeline order in one place so it is easy to review.',
    ],
    myths: [
      ['"The model will reject bad input itself."', 'It will usually try to answer anything, at full cost. Validate first.'],
      ['"Caching AI answers is never safe."', 'Repeatable, non-personal answers (FAQs, classifications) cache well.'],
    ],
    recap: ['Auth, validate, limit, cache, model, post-process, log.', 'Cheap checks first.', 'The backend owns keys, timeouts and retries.'],
    quiz: [
      Q('Why put validation before the model call?', ['It looks tidier', 'Bad requests are rejected without paying for a model call', 'Models require it', 'To slow attackers'], 1, 'Early rejection saves cost and gives clearer errors.'),
      Q('A repeated FAQ question hits the cache. What happens?', ['The model is called again', 'The stored answer is returned without a model call', 'The request fails', 'The cache is cleared'], 1, 'A cache hit returns the stored answer and skips the expensive model call.'),
    ],
    refs: ['fastapi', 'fastapi-security', 'owasp-api-top10', 'redis-caching'],
  },
  {
    id: 'p13-1-model-serving-architecture', minutes: 10, level: 'Advanced', status: 'evolving',
    summary: 'Serving your own model means running an inference server that batches requests on GPUs. Dynamic batching groups requests that arrive close together, trading a few milliseconds of waiting for much higher throughput.',
    keywords: ['model serving', 'inference server', 'dynamic batching', 'continuous batching', 'GPU', 'throughput'],
    goals: ['Describe the parts of a model serving stack', 'Explain dynamic batching and its trade-off', 'Know what LLM-specific servers add', 'Choose between a hosted API and self-hosting'],
    what: 'If you **self-host** a model, an **inference server** loads it onto **GPUs** and answers requests. GPUs are fastest on **batches**, so servers use **dynamic batching**: requests wait a few milliseconds in a queue and are processed together, up to a **maximum batch size**. This raises **throughput** a lot at the cost of a small wait. LLM servers go further with **continuous batching** (new requests join the batch between generation steps) and memory techniques such as **PagedAttention** in vLLM for the attention cache. Around the server sit a load balancer, autoscaling and monitoring. Many teams instead use a **hosted API**, which handles all of this for them.',
    why: 'Self-hosting can cut cost or keep data in-house, but only if the GPUs are kept busy. Batching is the main reason a well-run server is many times more efficient than a naive one.',
    analogy: 'A lift (elevator): it waits a moment for more people before going up. Each trip takes slightly longer to start, but far more people move per hour than if it left with one person each time.',
    steps: [
      S('Serving stack', 'STACK', 'Requests pass a load balancer, wait in a queue, and are batched onto GPU workers.', {
        ents: {
          c: usr(...xy(-420, 0), { label: 'requests', color: 'blue' }),
          l: wall(...xy(-240, 0), { label: 'load balancer', color: 'orange' }),
          q: que(...xy(-40, 0), { label: 'request queue', color: 'yellow' }),
          b: blk(...xy(160, 0), { label: 'batcher', color: 'purple' }),
          g: gpu(...xy(360, 0), { label: 'GPU worker', color: 'green' }),
        },
        links: { cl: ln('c', 'l'), lq: ln('l', 'q'), qb: ln('q', 'b'), bg: ln('b', 'g') },
      }, { hud: [['Workers', '1']], events: [pk('cl', 'req', { c: 'request' }), pk('lq', 'req', { c: 'request' }), pk('qb', 'batch of 8', { c: 'request' }), pk('bg', 'run', { c: 'request' })] }),
      S('Batch size matters', 'BATCH', 'In the simulation, 32 requests take 32 model calls one at a time, but only 5 calls with batches of up to 8 and 3 with up to 16.', {
        ents: {
          c: null, l: null, q: null, b: null, g: null,
          k: bars(0, 0, [{ l: 'max 1', v: 32, vl: '32 calls', c: 'r' }, { l: 'max 8', v: 5, vl: '5 calls', c: 'o' }, { l: 'max 16', v: 3, vl: '3 calls', c: 'g' }], { title: 'model calls for 32 requests (simulated)', max: 32 }),
        },
      }, { hud: [['Max wait', '10 ms']] }),
      S('LLM servers', 'LLM', 'LLM-specific servers add techniques for long, token-by-token generation.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['technique', 'what it does'], [['continuous batching', 'requests join and leave between steps'], ['paged KV cache', 'packs attention memory efficiently'], ['quantisation', 'smaller weights, more fits per GPU'], ['streaming', 'tokens sent as generated']], { title: 'what LLM servers add' }),
        },
      }, { hud: [['Example', 'vLLM']] }),
      S('Hosted or self-hosted', 'CHOOSE', 'A hosted API removes all serving work. Self-hosting gives control and can be cheaper at steady high volume.', {
        ents: {
          t: tbl(0, 0, ['factor', 'hosted API', 'self-hosted'], [['setup', 'minutes', 'days to weeks'], ['GPU management', 'none', 'yours'], ['model choice', 'provider list', 'any open model'], ['cost at low volume', 'lower', 'higher (idle GPUs)'], ['data location', 'provider terms', 'your infrastructure']], { title: 'serving choice' }),
        },
      }, { hud: [['Default', 'hosted first']] }),
    ],
    examples: [
      'Serving an open embedding model with dynamic batching for a search service.',
      'Running an open LLM on vLLM for an internal tool with strict data rules.',
      'Using a hosted API for chat and self-hosting only a small classifier.',
    ],
    code: { lang: 'python', title: 'dynamic batching with a queue', src: `
# Model serving: dynamic batching groups waiting requests so the model runs fewer, larger batches.
import asyncio, time

async def run_model(batch):              # simulated model: fixed 50 ms per call plus 5 ms per item
    await asyncio.sleep(0.050 + 0.005 * len(batch))
    return [f"out:{x}" for x in batch]

async def serve(requests, max_batch, max_wait):
    queue, results, calls = asyncio.Queue(), {}, 0
    async def batcher():
        nonlocal calls
        while len(results) < len(requests):
            batch = [await queue.get()]
            deadline = time.perf_counter() + max_wait
            while len(batch) < max_batch and (left := deadline - time.perf_counter()) > 0:
                try: batch.append(await asyncio.wait_for(queue.get(), left))
                except asyncio.TimeoutError: break
            calls += 1
            for x, out in zip(batch, await run_model(batch)): results[x] = out
    task = asyncio.create_task(batcher())
    t0 = time.perf_counter()
    for r in requests: await queue.put(r); await asyncio.sleep(0.002)   # requests arrive 2 ms apart
    await task
    return calls, time.perf_counter() - t0

async def main():
    reqs = list(range(32))
    for max_batch in (1, 8, 16):
        calls, took = await serve(reqs, max_batch, max_wait=0.010)
        print(f"max_batch={max_batch:<3} model calls={calls:<3} total time={took:.2f}s")
asyncio.run(main())`, caption: 'Output: model calls and total time for maximum batch sizes 1, 8 and 16 (for example 32 calls in about 1.8 s versus 3 calls in about 0.3 s). The model is a simulated delay; exact times vary between runs.' },
    details: [
      'Measure latency percentiles as well as throughput; a too-large batch wait hurts p99 latency.',
      'GPU memory, not compute, often limits how many requests fit in a batch for LLMs.',
      'Serving software changes quickly; benchmark on your own model and traffic.',
    ],
    myths: [
      ['"Self-hosting is always cheaper."', 'Idle GPUs are expensive. It pays off only with steady, high utilisation.'],
      ['"Batching makes each request faster."', 'It adds a small wait per request but greatly increases total throughput.'],
    ],
    recap: ['Inference server + queue + batching on GPUs.', 'Batching trades a little latency for throughput.', 'Hosted first; self-host for control or scale.'],
    quiz: [
      Q('What does dynamic batching trade?', ['Accuracy for speed', 'A short wait per request for higher throughput', 'Memory for disk', 'Security for cost'], 1, 'Requests wait briefly so the GPU processes many at once.'),
      Q('What is continuous batching in LLM servers?', ['Batching once per day', 'New requests join the running batch between generation steps', 'Running one request at a time', 'Caching answers'], 1, 'It keeps the GPU busy as requests finish at different lengths.'),
    ],
    refs: ['vllm-paper', 'vllm-docs', 'hf-llm-optims'],
  },
  {
    id: 'p13-1-api-gateway', minutes: 9, level: 'Intermediate',
    summary: 'An API gateway is a single entry point in front of your services. It checks credentials, applies rate limits, adds request ids and routes each path to the right backend, so services do not each repeat this work.',
    keywords: ['API gateway', 'routing', 'rate limiting', 'token bucket', 'API keys', 'request id'],
    goals: ['Explain what an API gateway does', 'Route paths to backend services', 'Apply per-key rate limits with a token bucket', 'Know what belongs in the gateway and what does not'],
    what: 'As an AI product grows, it gets several services: chat, embeddings, file processing. An **API gateway** gives clients **one entry point** and handles cross-cutting work: **authentication** (API keys or tokens), **rate limiting** per key, **routing** each path to the right service, adding a **request id** for tracing, and sometimes TLS termination and request size limits. A common rate-limit algorithm is the **token bucket**: each key has a bucket that refills at a steady rate and allows short **bursts**; a request with no token left gets **429**. Business logic stays in the services, not the gateway.',
    why: 'Without a gateway, every service reimplements auth and limits slightly differently. A gateway applies them once and gives you one place to see and control traffic.',
    analogy: 'The reception desk of an office building: it checks badges, limits how many visitors go up at once, gives each visitor a pass number, and sends them to the right floor.',
    steps: [
      S('One entry point', 'ROUTE', 'Clients call the gateway. It sends /v1/chat to the chat service and /v1/embed to the embedding service.', {
        ents: {
          c: usr(...xy(-380, 0), { label: 'clients', color: 'blue' }),
          g: wall(...xy(-120, 0), { label: 'API gateway', color: 'orange' }),
          s1: srv(...xy(220, -120), { label: 'chat-service', color: 'dark' }),
          s2: srv(...xy(220, 120), { label: 'embedding-service', color: 'dark' }),
        },
        links: { cg: ln('c', 'g'), g1: ln('g', 's1'), g2: ln('g', 's2') },
      }, { hud: [['Routes', '2']], events: [pk('cg', '/v1/chat', { c: 'request' }), pk('g1', 'req-1001', { c: 'request' })] }),
      S('Token bucket', 'LIMIT', 'key-a has a burst of 3 and refills 2 per second. Three quick calls pass; the fourth and fifth, 0.1 s apart, get 429.', {
        ents: {
          c: null, g: null, s1: null, s2: null,
          t: tbl(0, 0, ['time', 'request', 'status'], [['0.0 s', '/v1/chat', '200'], ['0.1 s', '/v1/chat', '200'], ['0.2 s', '/v1/chat', '200'], ['0.3 s', '/v1/chat', '429'], ['0.4 s', '/v1/chat', '429'], ['1.5 s', '/v1/embed', '200 (refilled)']], { title: 'key-a', hl: { r: 3 } }),
        },
      }, { hud: [['Burst', '3'], ['Refill', '2/s']] }),
      S('Rejected early', 'REJECT', 'An unknown key gets 401 and an unknown path gets 404, before any service is touched.', {
        ents: {
          t: tbl(0, 0, ['request', 'status'], [['key-x /v1/chat', '401 invalid key'], ['key-a /v1/nope', '404 no route']], { title: 'stopped at the gateway' }),
        },
      }, { hud: [['Services touched', '0']] }),
      S('What goes where', 'SCOPE', 'The gateway handles shared concerns. Anything specific to one feature stays in its service.', {
        ents: {
          t: tbl(0, 0, ['in the gateway', 'in the service'], [['authentication', 'business rules'], ['rate limits, quotas', 'prompt building'], ['routing, request ids', 'model calls'], ['size limits, TLS', 'data access checks']], { title: 'responsibilities' }),
        },
      }, { hud: [['Logic', 'in services']] }),
    ],
    examples: [
      'Giving each customer an API key with its own requests-per-minute limit.',
      'Routing /v1/chat to a new service version for 5% of traffic during a rollout.',
      'Rejecting request bodies over 1 MB before they reach any service.',
    ],
    code: { lang: 'python', title: 'gateway with keys, routes and a token bucket', src: `
# API gateway: one entry point that checks keys, applies per-key rate limits, adds a request id and routes.
import itertools

class TokenBucket:
    def __init__(self, rate_per_s, burst): self.rate, self.cap, self.tokens, self.t = rate_per_s, burst, burst, 0.0
    def allow(self, now):
        self.tokens = min(self.cap, self.tokens + (now - self.t) * self.rate); self.t = now
        if self.tokens >= 1: self.tokens -= 1; return True
        return False

KEYS = {"key-a": TokenBucket(rate_per_s=2, burst=3), "key-b": TokenBucket(rate_per_s=10, burst=10)}
ROUTES = {"/v1/chat": "chat-service", "/v1/embed": "embedding-service"}
ids = itertools.count(1001)

def gateway(key, path, now):
    if key not in KEYS: return 401, "invalid key", None
    if path not in ROUTES: return 404, "no route", None
    if not KEYS[key].allow(now): return 429, "rate limited, retry later", None
    return 200, f"forwarded to {ROUTES[path]}", f"req-{next(ids)}"

calls = [("key-x", "/v1/chat", 0.0), ("key-a", "/v1/nope", 0.0)] + [("key-a", "/v1/chat", 0.1 * i) for i in range(5)] + [("key-a", "/v1/embed", 1.5)]
for key, path, t in calls:
    status, msg, rid = gateway(key, path, t)
    print(f"t={t:.1f}s {key} {path:<10} {status} {msg}" + (f" [{rid}]" if rid else ""))`, caption: 'Output: 401 and 404 rejections, three accepted calls, two 429s and a later accepted call after the bucket refills. Time is passed in as a number so the output is repeatable.' },
    details: [
      'Return a Retry-After header with 429 so clients know when to try again.',
      'For AI APIs, also limit tokens per minute, not only requests, since request sizes vary widely.',
      'Managed gateways (cloud API gateways, Kong, Envoy-based proxies) provide these features out of the box.',
    ],
    myths: [
      ['"A gateway replaces authorization in services."', 'It checks who is calling; services still check what that caller may access.'],
      ['"Rate limits are only for attackers."', 'They also protect you from your own buggy clients and runaway agents.'],
    ],
    recap: ['One entry point.', 'Auth, rate limits, routing, request ids.', 'Business logic stays in services.'],
    quiz: [
      Q('In a token bucket, what allows short bursts?', ['The refill rate', 'The bucket capacity', 'The route table', 'The request id'], 1, 'A full bucket can serve several requests at once before the refill rate limits it.'),
      Q('Which belongs in the gateway?', ['Prompt templates', 'Per-key rate limiting', 'Refund rules', 'Embedding model weights'], 1, 'Rate limiting is a shared concern every service needs.'),
    ],
    refs: ['azure-gateway-routing', 'owasp-api-top10', 'mdn-http', 'claude-rate-limits'],
  },
  {
    id: 'p13-1-model-routing', minutes: 9, level: 'Intermediate', status: 'evolving',
    summary: 'Model routing sends each request to the most suitable model: small and cheap for easy requests, larger for hard ones, with a fallback model when the first choice fails.',
    keywords: ['model routing', 'cost', 'fallback', 'classifier', 'small model', 'large model'],
    goals: ['Route requests by difficulty or type', 'Estimate the cost saving of routing', 'Add a fallback for outages', 'Measure routing quality'],
    what: '**Model routing** picks a model per request instead of using one model for everything. A **router** (rules, a small classifier, or a cheap model call) labels each request, for example easy or hard, and sends easy ones to a **small, fast, cheap** model and hard ones to a **larger** model. A **fallback** list handles failures: if the chosen model is down or rate-limited, try the next one. Routing can also be by **task** (code, summarisation, extraction) or by **customer tier**. The saving depends on traffic mix and prices, and must be checked against **quality**: a misrouted hard question gives a poor answer.',
    why: 'Most traffic is often simple. Paying large-model prices for every request wastes money, while sending everything to a small model hurts hard cases. Routing balances the two.',
    analogy: 'A clinic triage nurse sends a sprained ankle to a nurse practitioner and chest pain to a specialist, and has a backup doctor on call.',
    steps: [
      S('Route by difficulty', 'ROUTE', 'Five requests: three easy ones go to the small model, two that ask to compare or design go to the large model.', {
        ents: {
          r: blk(...xy(-250, 0), { label: 'router', color: 'purple' }),
          sm: cld(...xy(150, -120), { label: 'small model', color: 'green' }),
          lg: cld(...xy(150, 120), { label: 'large model', color: 'blue' }),
        },
        links: { rs: ln('r', 'sm'), rl: ln('r', 'lg') },
      }, { hud: [['Small', '3'], ['Large', '2']], events: [pk('rs', 'opening hours?', { c: 'request' }), pk('rl', 'compare plans', { c: 'request' })] }),
      S('Cost', 'COST', 'With made-up prices of 0.25 and 3.00 dollars per million tokens, this mix costs 2.70 dollars for 2 million tokens instead of 6.00 with the large model only.', {
        ents: {
          r: null, sm: null, lg: null,
          k: bars(0, 0, [{ l: 'all large', v: 6.0, vl: '$6.00', c: 'r' }, { l: 'routed', v: 2.7, vl: '$2.70', c: 'g' }], { title: 'cost for 2M tokens (illustrative prices)', max: 6 }),
        },
      }, { hud: [['Saving', '55%']] }),
      S('Fallback', 'FALLBACK', 'When the large model is unavailable, the hard request falls back to the small model rather than failing.', {
        ents: {
          k: toks(0, 0, [{ t: 'try large: unavailable', c: 'r' }, { t: 'try small: answered', c: 'g' }], { title: 'fallback order', maxW: 1 }),
        },
      }, { hud: [['Outage', 'handled']] }),
      S('Check quality', 'QUALITY', 'Routing is only a saving if quality holds. Evaluate each route on its own traffic and review misroutes.', {
        ents: {
          k: null,
          c: card(0, 0, 'Routing checks', ['eval set per route with expected quality', 'sample small-model answers for review', 'let users or graders flag bad answers', 'log which model served each request'], { tone: 'amber' }),
        },
      }, { hud: [['Measure', 'quality and cost']] }),
    ],
    examples: [
      'Classifying support messages with a small model and drafting complex replies with a larger one.',
      'Sending code questions to a code-specialised model.',
      'Falling back to a second provider during an outage.',
    ],
    code: { lang: 'python', title: 'difficulty routing, cost and fallback', src: `
# Model routing: send easy requests to a small model, hard ones to a large model, and fall back on failure.
PRICE = {"small": 0.25, "large": 3.00}            # made-up dollars per million input tokens
def difficulty(q):                                 # stands in for a classifier or rules
    hard_words = ("compare", "analyse", "plan", "why", "design")
    return "hard" if any(w in q.lower() for w in hard_words) or len(q) > 120 else "easy"
def call(model, q, outage=False):
    if outage: raise ConnectionError(f"{model} unavailable")
    return f"{model} answered"
def route(q, outage_on=None):
    primary = "large" if difficulty(q) == "hard" else "small"
    for model in [primary] + [m for m in ("small", "large") if m != primary]:
        try: return model, call(model, q, outage=(model == outage_on))
        except ConnectionError: continue
    return None, "all models failed"

qs = ["What are your opening hours?", "Reset my password", "Compare plan A and plan B for a 20 person team",
      "Track order A1001", "Design a rollout plan for the new feature"]
used = [route(q)[0] for q in qs]
for q, m in zip(qs, used): print(f"{m:<6} {q}")
tokens = 2_000_000
routed = sum(PRICE[m] for m in used) / len(used) * tokens / 1e6
all_large = PRICE["large"] * tokens / 1e6
print(f"cost for {tokens:,} tokens: routed \${routed:.2f} vs all-large \${all_large:.2f}")
print("with large model down:", route(qs[2], outage_on="large"))`, caption: 'Output: which model handled each question, routed versus all-large cost, and a fallback when the large model is down. Prices are made up for illustration; check current provider pricing.' },
    details: [
      'Router mistakes are asymmetric: sending a hard request to a small model usually costs more in quality than the reverse costs in money.',
      'Fallback to a different model may change answer style; test the fallback path too.',
      'Model line-ups and prices change often; keep routing rules in configuration, not code.',
    ],
    myths: [
      ['"Always use the best model."', 'For simple requests a smaller model is often just as good and much cheaper and faster.'],
      ['"Routing is free."', 'The router adds a little latency and can misroute; measure both.'],
    ],
    recap: ['Pick a model per request.', 'Small for easy, large for hard, fallback for failures.', 'Track cost and quality per route.'],
    quiz: [
      Q('What is a fallback in model routing?', ['A cheaper prompt', 'A next model to try if the chosen one fails', 'A cache', 'A user setting'], 1, 'Fallbacks keep requests working during outages or rate limits.'),
      Q('What must you check besides cost savings?', ['Disk usage', 'Answer quality on each route', 'Font size', 'Nothing'], 1, 'Savings mean little if routed answers are worse.'),
    ],
    refs: ['claude-models', 'claude-rate-limits', 'anthropic-building-agents'],
  },
  {
    id: 'p13-1-external-service-integration', minutes: 9, level: 'Intermediate',
    summary: 'AI apps depend on external services: model APIs, vector databases, search and business systems. Robust integrations use timeouts, retries with exponential back-off and jitter, and circuit breakers that stop calling a failing service.',
    keywords: ['external services', 'timeouts', 'retries', 'exponential back-off', 'jitter', 'circuit breaker'],
    goals: ['Set timeouts on every external call', 'Retry temporary failures with back-off and jitter', 'Use a circuit breaker for failing services', 'Decide which errors to retry'],
    what: 'Every external call can be slow or fail. Three tools make integrations robust. A **timeout** bounds how long you wait. **Retries** repeat calls that failed for temporary reasons (timeouts, 429, 503), waiting longer each time (**exponential back-off**) with random variation (**jitter**) so many clients do not retry at the same instant. A **circuit breaker** counts failures; after a threshold it **opens** and fails fast without calling the service, then after a cooldown lets a test call through (**half-open**) to see if the service has recovered. Errors such as 400 or 401 are not retried, because repeating them will not help.',
    why: 'Without these, one slow dependency can tie up all your workers and turn a partial outage into a full one, while blind retries make an overloaded service worse.',
    analogy: 'Phoning a busy office: you hang up after a while (timeout), call back later and later (back-off), and after several failures you stop calling for an hour (circuit open) before trying once more.',
    steps: [
      S('Retry with back-off', 'RETRY', 'Two timeouts, then success. The waits grow with each attempt and include random jitter.', {
        ents: {
          k: toks(0, 0, [{ t: 'try 1: timeout', c: 'r' }, { t: 'wait 0.05 s', c: 'k' }, { t: 'try 2: timeout', c: 'r' }, { t: 'wait 0.22 s', c: 'k' }, { t: 'try 3: ok', c: 'g' }], { title: 'retries', maxW: 1 }),
        },
      }, { hud: [['Attempts', '3']] }),
      S('Circuit opens', 'OPEN', 'The vendor is down. After three failures in a row the breaker opens, and calls at 3 s and 4 s fail fast without touching the vendor.', {
        ents: {
          k: null,
          a: srv(...xy(-260, 0), { label: 'your service', color: 'dark' }),
          b: shield(...xy(0, 0), { label: 'circuit breaker: OPEN', color: 'red' }),
          v: cld(...xy(260, 0), { label: 'vendor API (down)', color: 'red' }),
        },
        links: { ab: ln('a', 'b'), bv: ln('b', 'v') },
      }, { hud: [['Failures', '3'], ['State', 'open']], events: [pk('ab', 'call', { c: 'request' }), pk('ab', 'fast fail', { c: 'message' })] }),
      S('Half-open test', 'HALF-OPEN', 'After the 5 second cooldown, at 9 s one test call goes through. It fails, so the breaker opens again.', {
        ents: {
          b: shield(...xy(0, 0), { label: 'half-open: test call', color: 'yellow' }),
        },
      }, { hud: [['State', 'half-open -> open']], events: [pk('bv', 'test call', { c: 'request' })] }),
      S('What to retry', 'RULES', 'Retry only errors that might succeed next time, and always cap attempts.', {
        ents: {
          a: null, b: null, v: null,
          t: tbl(0, 0, ['error', 'retry?'], [['timeout, connection reset', 'yes, with back-off'], ['429 too many requests', 'yes, honour Retry-After'], ['500, 503', 'yes, a few times'], ['400 bad request', 'no, fix the input'], ['401, 403', 'no, fix credentials']], { title: 'retry rules' }),
        },
      }, { hud: [['Cap', '3 attempts']] }),
    ],
    examples: [
      'Retrying a model API call after 529 or 503 responses with back-off.',
      'Opening a circuit to a slow CRM and answering "order details temporarily unavailable".',
      'A 10-second timeout on a vector database query.',
    ],
    code: { lang: 'python', title: 'retries with jitter and a circuit breaker', src: `
# External service integration: timeouts, retries with exponential back-off and jitter, and a circuit breaker.
import random
rng = random.Random(3)

class CircuitBreaker:
    def __init__(self, threshold=3, cooldown=5.0): self.fails, self.threshold, self.cooldown, self.open_until = 0, threshold, cooldown, -1
    def call(self, fn, now):
        if now < self.open_until: return "fast fail: circuit open"
        try:
            out = fn(); self.fails = 0; return out
        except TimeoutError:
            self.fails += 1
            if self.fails >= self.threshold: self.open_until = now + self.cooldown
            raise

def with_retries(fn, attempts=3, base=0.2):
    waits = []
    for i in range(attempts):
        try: return fn(), waits
        except TimeoutError:
            if i == attempts - 1: raise
            waits.append(round(rng.uniform(0, base * 2 ** i), 2))   # "full jitter" back-off
    
flaky = iter([TimeoutError, TimeoutError, "ok"])
def sometimes():
    r = next(flaky)
    if r is TimeoutError: raise TimeoutError("vendor slow")
    return r
print("retry:", with_retries(sometimes))

breaker = CircuitBreaker()
def down(): raise TimeoutError("vendor down")
for t in [0, 1, 2, 3, 4, 9]:
    try: print(f"t={t}s", breaker.call(down, t))
    except TimeoutError as e: print(f"t={t}s error: {e} (failures={breaker.fails})")`, caption: 'Output: a call that succeeds on the third try with two jittered waits, then a breaker that opens after three failures, fails fast, and re-opens after a failed test call. Failures and time are simulated; a fixed seed makes the waits repeatable.' },
    details: [
      'Official SDKs for model APIs usually include retries with back-off; check their defaults before adding your own.',
      'Retries multiply load on a struggling service; keep attempts low and use jitter.',
      'Retried actions must be safe to repeat (idempotent), or use an idempotency key.',
    ],
    myths: [
      ['"More retries means more reliability."', 'Too many retries overload the failing service and slow your own users.'],
      ['"Timeouts are only needed for slow networks."', 'Any dependency can hang; without a timeout your worker waits forever.'],
    ],
    recap: ['Timeouts everywhere.', 'Retry temporary errors with back-off and jitter.', 'Circuit breakers fail fast when a service is down.'],
    quiz: [
      Q('Why add jitter to back-off?', ['To make waits shorter', 'So many clients do not retry at exactly the same moment', 'To encrypt requests', 'It is required by HTTP'], 1, 'Random variation spreads retries out and avoids synchronised spikes.'),
      Q('What does an open circuit breaker do?', ['Calls the service faster', 'Fails fast without calling the failing service', 'Deletes the cache', 'Retries forever'], 1, 'It protects both sides while the dependency recovers.'),
    ],
    refs: ['aws-backoff', 'fowler-circuit-breaker', 'azure-circuit-breaker', 'claude-errors'],
  },
  {
    id: 'p13-1-database-integration', minutes: 9, level: 'Intermediate',
    summary: 'AI apps store conversations, messages, documents and usage in databases. Use clear schemas, parameterised queries, transactions for related writes, and indexes on the columns you search by.',
    keywords: ['database integration', 'schema', 'parameterised queries', 'transactions', 'indexes', 'SQL injection'],
    goals: ['Design tables for conversations and model usage', 'Write data with parameterised queries', 'Group related writes in a transaction', 'Index columns used in lookups'],
    what: 'Most AI apps need a **relational database** for conversations, users, documents and **usage records** (model, tokens, cost). A clear **schema** with **constraints** (NOT NULL, CHECK, foreign keys) keeps data valid. Queries use **parameters** (`?` or `%s` placeholders) so user text, including model output, is never pasted into SQL, which prevents **SQL injection**. Related writes, such as the user message and the assistant reply, go in one **transaction** so either both are saved or neither. **Indexes** on columns you filter by (conversation id, user id, date) keep lookups fast as tables grow. Vector search can live in the same database (for example PostgreSQL with pgvector) or in a separate store.',
    why: 'Conversation history, audit trails and cost reports all depend on stored data. Unsafe queries and missing transactions are among the most common and costly backend bugs.',
    analogy: 'A well-run filing cabinet: labelled folders (schema), forms that only accept the right fields (constraints), and an index card system (indexes) so you can find a file in seconds.',
    steps: [
      S('Schema', 'SCHEMA', 'Two tables: conversations, and messages that belong to a conversation and record model and token counts.', {
        ents: {
          t: tbl(0, 0, ['table', 'key columns'], [['conversations', 'id, user_id, created'], ['messages', 'id, conversation_id, role, content'], ['messages (usage)', 'model, input_tokens, output_tokens'], ['index', 'messages(conversation_id)']], { title: 'tables' }),
        },
      }, { hud: [['Tables', '2']] }),
      S('One transaction', 'TRANSACTION', 'The user message and assistant reply are saved together. If the second insert failed, the first would be rolled back.', {
        ents: {
          t: null,
          s: srv(...xy(-250, 0), { label: 'backend', color: 'dark' }),
          d: db(...xy(220, 0), { label: 'database', color: 'store' }),
        },
        links: { sd: ln('s', 'd') },
      }, { hud: [['Writes', 'all or nothing']], events: [pk('sd', 'BEGIN', { c: 'request' }), pk('sd', 'INSERT user msg', { c: 'request' }), pk('sd', 'INSERT reply', { c: 'request' }), pk('sd', 'COMMIT', { c: 'message' })] }),
      S('Injection blocked', 'PARAMS', 'A message containing SQL is stored as plain text, because it was passed as a parameter, never pasted into the query.', {
        ents: {
          s: null, d: null,
          c: card(0, 0, 'stored safely as text', ["Give an example'); DROP TABLE messages;--", 'tables still intact', 'tokens used: 930 in, 200 out'], { tone: 'green' }),
        },
      }, { hud: [['Injection', 'blocked']] }),
      S('Rules', 'RULES', 'These rules apply whether you use SQLite, PostgreSQL or an ORM.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['rule', 'why'], [['parameterised queries only', 'prevents SQL injection'], ['transactions for related writes', 'no half-saved turns'], ['constraints in the schema', 'bad data rejected early'], ['indexes on lookup columns', 'fast history and reports'], ['store usage per call', 'cost reports and quotas']], { title: 'database rules' }),
        },
      }, { hud: [['Usage', 'per call']] }),
    ],
    examples: [
      'Loading the last 20 messages of a conversation by indexed conversation id.',
      'A monthly cost report from the stored token counts per model.',
      'Keeping document text and embeddings in PostgreSQL with pgvector.',
    ],
    code: { lang: 'python', title: 'conversations, transactions and parameters in SQLite', src: `
# Database integration: store conversations and model calls with parameterised queries and transactions.
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE conversations (id INTEGER PRIMARY KEY, user_id TEXT NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE messages (id INTEGER PRIMARY KEY, conversation_id INTEGER NOT NULL REFERENCES conversations(id),
                       role TEXT CHECK (role IN ('user','assistant')), content TEXT NOT NULL,
                       model TEXT, input_tokens INTEGER, output_tokens INTEGER);
CREATE INDEX idx_messages_conv ON messages(conversation_id);
""")
def save_turn(user_id, question, answer, model, tin, tout, conv_id=None):
    with db:                                            # one transaction: both rows or neither
        if conv_id is None:
            conv_id = db.execute("INSERT INTO conversations (user_id) VALUES (?)", (user_id,)).lastrowid
        db.execute("INSERT INTO messages (conversation_id, role, content) VALUES (?,?,?)", (conv_id, "user", question))
        db.execute("INSERT INTO messages (conversation_id, role, content, model, input_tokens, output_tokens) VALUES (?,?,?,?,?,?)",
                   (conv_id, "assistant", answer, model, tin, tout))
    return conv_id

c = save_turn("u-1", "What is RAG?", "Retrieval-augmented generation...", "demo-small", 420, 80)
save_turn("u-1", "Give an example'); DROP TABLE messages;--", "An example...", "demo-small", 510, 120, conv_id=c)
for row in db.execute("SELECT role, substr(content, 1, 40) FROM messages WHERE conversation_id = ? ORDER BY id", (c,)):
    print(row)
print("tokens used:", db.execute("SELECT SUM(input_tokens), SUM(output_tokens) FROM messages").fetchone())`, caption: 'Output: four stored messages, including one containing SQL that was saved as harmless text, and total token usage (930 input, 200 output). The database is in memory for the demo.' },
    details: [
      'Model output is untrusted input too: never build SQL from it, even inside agent tools.',
      'Use migrations (for example Alembic with SQLAlchemy) to change schemas safely over time.',
      'Set retention rules for stored conversations, since they may contain personal data.',
    ],
    myths: [
      ['"An ORM makes SQL injection impossible."', 'ORMs help, but raw SQL strings built with user text are still vulnerable.'],
      ['"We only need to store the final answer."', 'Usage, model and timestamps are what cost reports and debugging need.'],
    ],
    recap: ['Clear schema with constraints.', 'Parameterised queries and transactions.', 'Indexes and usage records.'],
    quiz: [
      Q('What prevents SQL injection?', ['Longer passwords', 'Passing user text as query parameters', 'Using JSON', 'Indexes'], 1, 'Parameters keep data separate from SQL code.'),
      Q('Why save the user message and reply in one transaction?', ['It is faster', 'So either both are saved or neither', 'To encrypt them', 'Databases require it'], 1, 'A transaction prevents half-saved conversation turns.'),
    ],
    refs: ['py-sqlite3', 'pg-tutorial', 'sqlalchemy', 'pgvector'],
  },
  {
    id: 'p13-1-scalable-system-design', minutes: 10, level: 'Advanced',
    summary: 'Scalable AI systems use stateless services that can be copied, queues to absorb bursts, and capacity planning from traffic and latency. External model rate limits are often the first ceiling.',
    keywords: ['scalability', 'stateless', 'horizontal scaling', 'queue', "Little's law", 'capacity planning', 'rate limits'],
    goals: ['Explain horizontal scaling of stateless services', 'Use queues for bursty or long work', "Estimate replicas with Little's law", 'Find the real bottleneck, often provider limits'],
    what: 'A system **scales** when it can handle more load by adding resources. The simplest path is **horizontal scaling**: run more copies (**replicas**) of a **stateless** service behind a load balancer, keeping state in databases and caches. **Queues** absorb bursts and let slow work, such as document processing, run in the background. For capacity planning, **Little\'s law** says the average number of requests in progress equals **arrival rate x time per request**. With LLM calls taking seconds, in-flight counts grow quickly. Often the true ceiling is the model provider\'s **rate limit** in requests or tokens per minute, so plan for that too.',
    why: 'AI requests are slow and expensive compared with typical web requests. Without planning, traffic spikes cause timeouts, and adding servers does not help if the provider limit is the bottleneck.',
    analogy: 'A busy bakery: more identical counters serve more customers (replicas), a ticket machine handles rush hour (queue), and you can only sell as many loaves as the oven can bake (provider limit).',
    steps: [
      S('Stateless replicas', 'SCALE OUT', 'Identical API replicas behind a load balancer. Any replica can serve any request because state lives in the database and cache.', {
        ents: {
          l: wall(...xy(-320, 0), { label: 'load balancer', color: 'orange' }),
          a: srv(...xy(-40, -150), { label: 'replica 1', color: 'dark' }),
          b: srv(...xy(-40, 0), { label: 'replica 2', color: 'dark' }),
          c: srv(...xy(-40, 150), { label: 'replica 3', color: 'dark' }),
          d: db(...xy(280, 0), { label: 'shared state', color: 'store' }),
        },
        links: { la: ln('l', 'a'), lb: ln('l', 'b'), lc: ln('l', 'c'), ad: ln('a', 'd'), bd: ln('b', 'd'), cd: ln('c', 'd') },
      }, { hud: [['Replicas', '3']], events: [pk('la', 'req', { c: 'request' }), pk('lb', 'req', { c: 'request' }), pk('lc', 'req', { c: 'request' })] }),
      S("Little's law", 'SIZING', 'At 3 seconds per request and 8 concurrent requests per replica with 30% headroom: 5 req/s needs 3 replicas, 20 needs 10, 80 needs 39.', {
        ents: {
          l: null, a: null, b: null, c: null, d: null,
          k: bars(0, 0, [{ l: '5 req/s', v: 3, vl: '3', c: 'g' }, { l: '20 req/s', v: 10, vl: '10', c: 'o' }, { l: '80 req/s', v: 39, vl: '39', c: 'r' }], { title: 'replicas needed', max: 39 }),
        },
      }, { hud: [['In flight', 'rate x time']] }),
      S('Queue for bursts', 'QUEUE', 'Long or bursty jobs go into a queue. Workers take jobs at a steady pace, and the API responds immediately with a job id.', {
        ents: {
          k: null,
          a: srv(...xy(-320, 0), { label: 'API', color: 'dark' }),
          q: que(...xy(-40, 0), { label: 'job queue', color: 'yellow' }),
          w: srv(...xy(260, 0), { label: 'workers', color: 'dark' }),
        },
        links: { aq: ln('a', 'q'), qw: ln('q', 'w') },
      }, { hud: [['Response', 'job id']], events: [pk('aq', 'job', { c: 'request' }), pk('aq', 'job', { c: 'request' }), pk('qw', 'next job', { c: 'request' })] }),
      S('The real ceiling', 'LIMITS', 'With a 400,000 tokens per minute limit and 1,500 tokens per request, the provider allows about 4.4 requests per second, whatever your replica count.', {
        ents: {
          a: null, q: null, w: null,
          c: card(0, 0, 'Check every ceiling', ['provider requests and tokens per minute', 'database connections', 'GPU memory (self-hosted)', 'downstream APIs and their limits'], { tone: 'red' }),
        },
      }, { hud: [['Max', '~4.4 req/s']] }),
    ],
    examples: [
      'Autoscaling API replicas on CPU and in-flight requests.',
      'A queue in front of PDF processing so uploads never time out.',
      'Requesting a higher provider rate limit before a product launch.',
    ],
    code: { lang: 'python', title: "sizing replicas with Little's law", src: `
# Scalable system design: size a stateless worker pool from traffic using Little's law (L = arrival rate x time).
import math
def replicas_needed(rps, latency_s, concurrency_per_replica, headroom=0.3):
    in_flight = rps * latency_s                          # Little's law: average requests in progress
    return in_flight, math.ceil(in_flight * (1 + headroom) / concurrency_per_replica)

for rps in (5, 20, 80):
    in_flight, n = replicas_needed(rps, latency_s=3.0, concurrency_per_replica=8)
    print(f"{rps:>3} req/s x 3.0 s = {in_flight:>5.0f} in flight -> {n:>2} replicas (8 each, 30% headroom)")

# The external model API usually limits you first: check tokens per minute too.
tpm_limit, tokens_per_request = 400_000, 1_500
print("max sustained req/s under a 400k tokens/minute limit:", round(tpm_limit / tokens_per_request / 60, 1))`, caption: "Output: in-flight requests and replicas for 5, 20 and 80 requests per second, then the maximum request rate under a 400k tokens per minute limit. The limits and latencies are example values." },
    details: [
      'Keep sessions out of server memory (store them in a database or cache) so any replica can serve any user.',
      'Long-running AI requests need longer load balancer timeouts or a job-and-poll design.',
      'Load test with realistic prompts; token counts drive both latency and provider limits.',
    ],
    myths: [
      ['"Add servers and it scales."', 'Only if services are stateless and the bottleneck is your servers, not a provider limit or database.'],
      ['"Queues make things slower."', 'They add a little delay but prevent timeouts and dropped work under bursts.'],
    ],
    recap: ['Stateless replicas behind a load balancer.', "Little's law for sizing; queues for bursts.", 'Provider limits are often the ceiling.'],
    quiz: [
      Q("Requests arrive at 10 per second and take 2 seconds each. By Little's law, how many are in progress on average?", ['5', '12', '20', '0.2'], 2, '10 per second x 2 seconds = 20 requests in progress.'),
      Q('Why must replicas be stateless to scale horizontally?', ['To save memory', 'So any replica can handle any request', 'To avoid logging', 'It is faster to start'], 1, 'If state lives in shared storage, a load balancer can send requests anywhere.'),
    ],
    refs: ['twelve-factor', 'sre-overload', 'claude-rate-limits', 'k8s-hpa'],
  },
];
