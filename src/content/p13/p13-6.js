// Phase 13, section 6: Monitoring and observability
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, db, doc, blk, shield, gpu, bot, que, meter } from '../../engine/kit.js';

export default [
  {
    id: 'p13-6-application-logging', minutes: 9, level: 'Beginner',
    summary: 'Application logs record what happened inside a service. Good logs are structured (JSON), use the right level, carry a request ID on every line, and never contain secrets or personal data.',
    keywords: ['logging', 'structured logs', 'JSON', 'log levels', 'request ID', 'redaction'],
    goals: ['Write structured JSON log lines', 'Choose log levels sensibly', 'Attach a request ID to every line', 'Redact secrets and personal data'],
    what: 'A **log** is a timestamped record of an event in your service. **Structured logs** are written as JSON objects with named fields (route, model, latency_ms, error_type) instead of free text, so a log system can filter and count them. **Levels** say how important a line is: **DEBUG** for detail during development (usually off in production), **INFO** for normal events, **WARNING** for something unusual, **ERROR** for a failure. A **request ID** added to every line of one request lets you pull out its whole story. AI apps need extra care: prompts and answers can contain **personal data**, and keys can leak into error messages, so **redact** them before writing. Python\'s `logging` module with a custom formatter and `contextvars` covers all of this.',
    why: 'When something goes wrong at 3 a.m., logs are often the first thing you read. Unstructured, noisy or leaky logs slow the fix and can create a security incident of their own.',
    analogy: 'A ship\'s logbook: short, consistent entries with time, event and position, so anyone can reconstruct the voyage, and no one writes the safe combination in it.',
    steps: [
      S('Structured lines', 'JSON', 'Each line is a JSON object with level, logger, request ID, message and extra fields such as route or latency.', {
        ents: {
          k: toks(0, 0, [{ t: '"level": "INFO"', c: 'g' }, { t: '"request_id": "b311fd17"', c: 'b' }, { t: '"msg": "model call done"', c: 'k' }, { t: '"model": "claude-haiku-5-5"', c: 'p' }, { t: '"latency_ms": 412', c: 'o' }], { title: 'one log line, as fields', maxW: 1 }),
        },
      }, { hud: [['Format', 'JSON']] }),
      S('One request, one ID', 'REQUEST ID', 'Every line written while handling this request carries the same request ID, so you can filter the full story.', {
        ents: {
          k: null,
          a: srv(...xy(-280, 0), { label: 'ask-api', color: 'dark' }),
          l: db(...xy(260, 0), { label: 'log store', color: 'teal' }),
        },
        links: { al: ln('a', 'l') },
      }, { hud: [['request_id', 'b311fd17']], events: [pk('al', 'INFO request received', { c: 'message' }), pk('al', 'INFO model call done', { c: 'message' }), pk('al', 'WARNING slow retrieval', { c: 'message' }), pk('al', 'ERROR retrieval failed', { c: 'message' })] }),
      S('Levels', 'LEVELS', 'The DEBUG line with the full prompt is not written, because production runs at INFO. Four lines are written.', {
        ents: {
          a: null, l: null,
          k: tbl(0, 0, ['level', 'example', 'written?'], [['DEBUG', 'full prompt text', 'no (level is INFO)'], ['INFO', 'request received, model call done', 'yes'], ['WARNING', 'slow retrieval: 1450 ms', 'yes'], ['ERROR', 'retrieval failed: TimeoutError', 'yes']], { title: 'log levels in this request', hl: { r: 0 } }),
        },
      }, { hud: [['Lines', '4']] }),
      S('Redaction', 'REDACT', 'The formatter masks the email address and all but the start of the API key before anything reaches the log store.', {
        ents: {
          k: null,
          c: card(0, 0, 'Redacted output', ['slow retrieval for [email redacted]', 'key sk-ant-api03a...[redacted] was used', 'never log full keys or passwords', 'log prompt text only if policy allows'], { tone: 'dark' }),
        },
      }, { hud: [['Leaks', '0']] }),
    ],
    examples: [
      'Searching logs for one request ID that a user reported from an error page.',
      'Counting ERROR lines per error_type to see what is failing most.',
      'A log policy that forbids storing raw prompts for a health app.',
    ],
    code: { lang: 'python', title: 'JSON logs with request IDs and redaction', src: `
# Application logging: structured JSON logs with levels, a request ID on every line, and redaction of secrets.
import contextvars, json, logging, re, sys, uuid

request_id = contextvars.ContextVar("request_id", default="-")
SECRET = re.compile(r"(sk-ant-[A-Za-z0-9_-]{6})[A-Za-z0-9_-]*|\\b[\\w.+-]+@[\\w-]+\\.[\\w.]+\\b")

class JsonFormatter(logging.Formatter):
    def format(self, record):
        msg = SECRET.sub(lambda m: (m.group(1) + "...[redacted]") if m.group(1) else "[email redacted]", record.getMessage())
        entry = {"level": record.levelname, "logger": record.name, "request_id": request_id.get(), "msg": msg}
        entry.update(getattr(record, "fields", {}))
        return json.dumps(entry)

handler = logging.StreamHandler(sys.stdout); handler.setFormatter(JsonFormatter())
log = logging.getLogger("ask-api"); log.addHandler(handler); log.setLevel(logging.INFO)

def handle(question, user_email):
    request_id.set(uuid.uuid4().hex[:8])
    log.info("request received", extra={"fields": {"route": "/ask", "chars": len(question)}})
    log.debug("full prompt: %s", question)                 # DEBUG is off in production, so this is not written
    log.info("model call done", extra={"fields": {"model": "claude-haiku-5-5", "latency_ms": 412, "output_tokens": 88}})
    log.warning("slow retrieval for %s", user_email, extra={"fields": {"retrieval_ms": 1450}})
    try:
        raise TimeoutError("vector store timed out")
    except TimeoutError:
        log.error("retrieval failed, answered without context; key sk-ant-api03abcdefghijklmn was used",
                  extra={"fields": {"error_type": "TimeoutError"}})

handle("How do I export my notes?", "dana@example.com")`, caption: 'Output: four JSON lines sharing one request ID (random on each run); the DEBUG line is suppressed, the email is redacted and the key is shortened. The key and email are fake. Uses only the standard library.' },
    details: [
      'Add a timestamp in UTC (ISO 8601) to every line; most log shippers add one if your formatter does not.',
      'Log the provider\'s request ID from error responses too; support teams ask for it.',
      'Set retention periods for logs, and shorter ones for any that may contain user content.',
    ],
    myths: [
      ['"More logging is always better."', 'Noise hides the important lines and costs money to store; log events you will act on.'],
      ['"print() is fine in production."', 'It has no levels, no structure and no request context; use a logger.'],
    ],
    recap: ['JSON lines with named fields.', 'A request ID on every line.', 'Right levels; redact secrets and personal data.'],
    quiz: [
      Q('Why add a request ID to every log line?', ['To keep log lines in time order across servers', 'To find every line written for one request', 'To let the log store drop duplicate lines', 'To decide which lines are kept at each level'], 1, 'Filtering by the ID shows the full sequence of events for that request.'),
      Q('Which should never be written to logs?', ['Latency in milliseconds for each call', 'A full API key sent by the client', 'The route name and HTTP status', 'The model ID and token counts'], 1, 'Secrets in logs can be read by anyone with log access, so they must be redacted.'),
    ],
    refs: ['py-logging', 'py-logging-cookbook', 'claude-errors'],
  },
  {
    id: 'p13-6-metrics-collection', minutes: 9, level: 'Intermediate',
    summary: 'Metrics are numbers measured over time: counters for things that only go up, gauges for current values, and histograms for distributions such as latency. Prometheus scrapes them from a /metrics endpoint.',
    keywords: ['metrics', 'Prometheus', 'counter', 'gauge', 'histogram', 'labels', 'buckets'],
    goals: ['Choose between counter, gauge and histogram', 'Add labels without exploding cardinality', 'Read the Prometheus text format', 'Use histogram buckets for latency'],
    what: '**Metrics** are cheap numeric time series, ideal for dashboards and alerts. **Prometheus** defines the common types. A **counter** only increases (requests, tokens, errors); you look at its **rate**. A **gauge** goes up and down (requests in flight, queue length, GPU memory). A **histogram** counts observations into **buckets** (for example latency under 0.5 s, 1 s, 2 s), so percentiles can be estimated later. **Labels** split a metric by dimension, such as feature or status; keep their values to a small, fixed set, because every combination becomes its own series (**cardinality**). Your app exposes metrics on a `/metrics` endpoint, and Prometheus **scrapes** it every few seconds.',
    why: 'Logs tell you about single events; metrics tell you about trends across millions of them, cheaply. Most alerts (error rate, latency, saturation) are built on metrics.',
    analogy: 'A car dashboard: the odometer only goes up (counter), the fuel gauge rises and falls (gauge), and a record of how often you drove in each speed band is a histogram.',
    steps: [
      S('Instrument', 'INSTRUMENT', 'The app updates a counter, a gauge and a histogram as it serves 500 requests. Prometheus scrapes /metrics.', {
        ents: {
          a: srv(...xy(-280, 0), { label: 'app /metrics', color: 'dark' }),
          p: db(...xy(260, 0), { label: 'Prometheus', color: 'orange' }),
        },
        links: { pa: ln('p', 'a') },
      }, { hud: [['Requests', '500']], events: [pk('pa', 'scrape every 15 s', { c: 'request' })] }),
      S('Counter', 'COUNTER', 'ai_requests_total counts requests by feature and status. Summaries have 7 errors out of 230 requests, chat 4 out of 270.', {
        ents: {
          a: null, p: null,
          k: tbl(0, 0, ['series', 'value'], [['ai_requests_total{feature="chat",status="ok"}', '266'], ['ai_requests_total{feature="chat",status="error"}', '4'], ['ai_requests_total{feature="summarise",status="ok"}', '223'], ['ai_requests_total{feature="summarise",status="error"}', '7']], { title: 'counter (sample output)' }),
        },
      }, { hud: [['Type', 'counter']] }),
      S('Gauge', 'GAUGE', 'ai_requests_in_flight is a snapshot: 7 requests running right now. It goes up and down.', {
        ents: {
          k: null,
          m: meter(0, 0, [{ l: 'ai_requests_in_flight', v: 0.35, vl: '7', c: 'b' }], { title: 'gauge', w: 340 }),
        },
      }, { hud: [['Type', 'gauge']] }),
      S('Histogram', 'HISTOGRAM', 'Latency buckets for chat are cumulative: 136 of 270 requests took at most 1 s, 238 at most 2 s, 267 at most 4 s.', {
        ents: {
          m: null,
          b: bars(0, 0, [{ l: '<= 0.25 s', v: 3, vl: '3', c: 'g' }, { l: '<= 0.5 s', v: 33, vl: '33', c: 'g' }, { l: '<= 1 s', v: 136, vl: '136', c: 'b' }, { l: '<= 2 s', v: 238, vl: '238', c: 'o' }, { l: '<= 4 s', v: 267, vl: '267', c: 'o' }, { l: '<= 8 s', v: 270, vl: '270', c: 'r' }], { title: 'ai_request_seconds_bucket, feature="chat"', max: 280 }),
        },
      }, { hud: [['Type', 'histogram']] }),
    ],
    examples: [
      'An alert on rate(ai_requests_total{status="error"}[5m]) divided by all requests.',
      'A dashboard of output tokens per second by feature.',
      'A queue-length gauge that drives autoscaling of worker pods.',
    ],
    code: { lang: 'python', title: 'counter, gauge and histogram with prometheus_client', src: `
# Metrics collection with the Prometheus Python client: a counter, a gauge and a histogram,
# then the text format that Prometheus scrapes from /metrics.
import random
from prometheus_client import CollectorRegistry, Counter, Gauge, Histogram, generate_latest

reg = CollectorRegistry()
REQUESTS = Counter("ai_requests", "Model requests", ["feature", "status"], registry=reg)
TOKENS = Counter("ai_output_tokens", "Output tokens generated", ["feature"], registry=reg)
IN_FLIGHT = Gauge("ai_requests_in_flight", "Requests currently being processed", registry=reg)
LATENCY = Histogram("ai_request_seconds", "Request latency", ["feature"],
                    buckets=(0.25, 0.5, 1, 2, 4, 8), registry=reg)

random.seed(2)
for _ in range(500):
    feature = random.choice(["chat", "summarise"])
    IN_FLIGHT.inc()
    seconds = random.lognormvariate(0, 0.6) * (1.0 if feature == "chat" else 2.0)
    LATENCY.labels(feature).observe(seconds)
    status = "error" if random.random() < 0.02 else "ok"
    REQUESTS.labels(feature, status).inc()
    TOKENS.labels(feature).inc(random.randint(50, 400))
    IN_FLIGHT.dec()
IN_FLIGHT.set(7)        # a snapshot value: 7 requests running right now

text = generate_latest(reg).decode()
wanted = ("ai_requests_total", "ai_requests_in_flight ", 'ai_request_seconds_bucket{feature="chat"', 'ai_request_seconds_count')
print("\\n".join(line for line in text.splitlines() if line.startswith(wanted)))`, caption: 'Output: selected lines of the Prometheus text format: request counters by feature and status, the in-flight gauge (7) and the cumulative latency buckets for chat. Traffic is simulated with a fixed seed. Tested with prometheus-client 0.26.0.' },
    details: [
      'Never use user IDs, prompts or request IDs as label values; that creates unbounded cardinality.',
      'Choose histogram buckets around your targets (for example 1 s if your goal is under 1 s).',
      'Counters reset when a process restarts; Prometheus rate functions handle this.',
    ],
    myths: [
      ['"A gauge works for request counts."', 'Counts only go up, and rate() needs a counter to handle restarts correctly.'],
      ['"Averages are enough for latency."', 'Histograms keep the distribution, so you can see slow tails.'],
    ],
    recap: ['Counter, gauge, histogram.', 'Small, fixed label sets.', 'Scrape /metrics; alert on rates.'],
    quiz: [
      Q('Which type fits "requests currently being processed"?', ['Counter', 'Gauge', 'Histogram', 'Summary'], 1, 'The value goes up and down, which is what a gauge represents.'),
      Q('Why avoid user IDs as metric labels?', ['Label values cannot contain digits', 'Each unique value creates a new time series', 'Labels are only read by dashboards', 'Counters reset when a label changes'], 1, 'Unbounded label values make storage and queries expensive.'),
    ],
    refs: ['prometheus-metric-types', 'prometheus-client-python', 'sre-monitoring'],
  },
  {
    id: 'p13-6-distributed-tracing', minutes: 9, level: 'Intermediate',
    summary: 'Distributed tracing follows one request across several services. Each service creates spans and passes the trace context in the W3C traceparent header, so all spans join a single trace.',
    keywords: ['distributed tracing', 'traceparent', 'W3C Trace Context', 'context propagation', 'span', 'service'],
    goals: ['Explain context propagation between services', 'Read a traceparent header', 'Inject and extract context with OpenTelemetry', 'See one trace spanning several services'],
    what: 'Modern AI apps are several services: a gateway, a RAG service, a vector database, a model provider. A trace that stops at the first service boundary is not much use. **Distributed tracing** keeps one trace across them through **context propagation**. When service A calls service B, it **injects** the current trace context into the request headers using the **W3C Trace Context** format: a `traceparent` header with a version, the **trace ID**, the **parent span ID** and **flags**. Service B **extracts** it and starts its spans as children of A\'s span. Each service reports its spans with its own **service name**, and the tracing backend stitches them into one tree.',
    why: 'When a request is slow, distributed tracing shows which service, and which step inside it, is responsible. Without it, every team looks at its own logs and none sees the whole path.',
    analogy: 'A relay race baton with a number on it: each runner hands it on, and the stopwatch records each leg under the same race number.',
    steps: [
      S('Service A starts', 'START', 'The API gateway receives POST /ask and starts a trace. It creates a child span for the call to the RAG service.', {
        ents: {
          u: usr(...xy(-420, 0), { label: 'client', color: 'blue' }),
          g: srv(...xy(-140, 0), { label: 'api-gateway', color: 'dark' }),
        },
        links: { ug: ln('u', 'g') },
      }, { hud: [['Services', '1']], events: [pk('ug', 'POST /ask', { c: 'request' })] }),
      S('Inject the header', 'INJECT', 'The gateway injects a traceparent header: version 00, the 32-hex-digit trace ID, its span ID and flags.', {
        ents: {
          r: srv(...xy(200, 0), { label: 'rag-service', color: 'purple' }),
          h: toks(0, -230, [{ t: '00', c: 'k' }, { t: '424bfe74...a20486', c: 'b' }, { t: '3733a61c4013421c', c: 'o' }, { t: '03', c: 'g' }], { title: 'traceparent: version, trace ID, parent span ID, flags' }),
        },
        links: { gr: ln('g', 'r') },
      }, { hud: [['Header', 'traceparent']], events: [pk('gr', 'traceparent: 00-424b...-03', { c: 'request' })] }),
      S('Extract and continue', 'EXTRACT', 'The RAG service extracts the context and creates its spans (POST /answer, vector search, chat) under the gateway\'s span.', {
        ents: {
          h: null,
          v: db(...xy(420, -150), { label: 'vector search', color: 'teal' }),
          c: bot(...xy(420, 150), { label: 'chat', color: 'purple' }),
        },
        links: { rv: ln('r', 'v'), rc: ln('r', 'c') },
      }, { hud: [['Services', '2']], events: [pk('rv', 'span', { c: 'message' }), pk('rc', 'span', { c: 'message' })] }),
      S('One trace', 'TREE', 'All five spans share one trace ID, and the tree shows which service each came from.', {
        ents: {
          u: null, g: null, r: null, v: null, c: null,
          k: tbl(0, 0, ['span', 'service', 'parent'], [['POST /ask', 'api-gateway', '-'], ['call rag-service', 'api-gateway', 'POST /ask'], ['POST /answer', 'rag-service', 'call rag-service'], ['vector search', 'rag-service', 'POST /answer'], ['chat', 'rag-service', 'POST /answer']], { title: 'trace 424bfe74... (sample output)' }),
        },
      }, { hud: [['Trace IDs', '1']] }),
    ],
    examples: [
      'Seeing that a slow answer was caused by the vector database, two services away.',
      'Following a request from a web front end through a queue to a background worker.',
      'Sampling decisions made at the gateway and respected by every downstream service.',
    ],
    code: { lang: 'python', title: 'propagating a trace between two services', src: `
# Distributed tracing: service A starts a trace and sends the W3C traceparent header with its HTTP call;
# service B extracts it, so both services' spans join one trace. HTTP is replaced by a dict of headers.
from opentelemetry import trace
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor
from opentelemetry.sdk.trace.export.in_memory_span_exporter import InMemorySpanExporter
from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator

exporter = InMemorySpanExporter()
def tracer_for(service):
    p = TracerProvider(resource=Resource.create({"service.name": service}))
    p.add_span_processor(SimpleSpanProcessor(exporter))
    return p.get_tracer(service)

gateway, rag = tracer_for("api-gateway"), tracer_for("rag-service")
prop = TraceContextTextMapPropagator()

def rag_service(headers):                       # runs in another process in real life
    ctx = prop.extract(headers)                 # continue the caller's trace
    with rag.start_as_current_span("POST /answer", context=ctx):
        with rag.start_as_current_span("vector search"): pass
        with rag.start_as_current_span("chat"): pass

with gateway.start_as_current_span("POST /ask"):
    with gateway.start_as_current_span("call rag-service"):
        headers = {}
        prop.inject(headers)                    # adds the traceparent header
        print("outgoing header:", headers)
        rag_service(headers)

spans = exporter.get_finished_spans()
by_id = {s.context.span_id: s for s in spans}
print("trace ids:", {format(s.context.trace_id, "032x") for s in spans})
def depth(s): return 0 if s.parent is None else 1 + depth(by_id[s.parent.span_id])
for s in sorted(spans, key=lambda s: s.start_time):
    print("  " * depth(s) + f"{s.name:20} [{s.resource.attributes['service.name']}]")`, caption: 'Output: the traceparent header (IDs are random on each run), a single trace ID, and a five-span tree across api-gateway and rag-service. Both services run in one process here, with a dictionary standing in for HTTP headers. Tested with opentelemetry-sdk 1.46.1.' },
    details: [
      'Instrumentation libraries for common HTTP clients and servers inject and extract headers automatically.',
      'Queues and background jobs need the context copied into the message, since there is no HTTP header.',
      'Calls to an external model API usually end the trace at your client span, because the provider does not report spans to you.',
    ],
    myths: [
      ['"Each service should start its own trace."', 'Then the request is split into unconnected pieces; propagate the context.'],
      ['"Trace IDs must be generated by the backend."', 'The first service creates them and passes them on in headers.'],
    ],
    recap: ['Inject context into outgoing requests.', 'Extract it in the receiving service.', 'One trace ID across all services.'],
    quiz: [
      Q('What does the traceparent header carry?', ['Trace ID, span name and start time', 'Version, trace ID, parent span ID and flags', 'Every span recorded so far', 'Service name, trace ID and duration'], 1, 'W3C Trace Context defines these four fields.'),
      Q('What happens if a downstream service ignores the incoming header?', ['Its spans still join the caller\'s trace', 'Its spans start a new, separate trace', 'The request is rejected by the server', 'The caller\'s trace is closed early'], 1, 'Without extraction, the service cannot link its spans to the caller\'s trace.'),
    ],
    refs: ['w3c-trace-context', 'otel-python', 'opentelemetry'],
  },
  {
    id: 'p13-6-ai-request-tracing', minutes: 10, level: 'Intermediate', status: 'evolving',
    summary: 'AI request tracing records every model turn and tool call of an agent as spans with status and attributes. Reading the trace shows slow steps, failed tools and loops that logs alone would hide.',
    keywords: ['agent tracing', 'tool calls', 'invoke_agent', 'execute_tool', 'span status', 'loops'],
    goals: ['Trace each agent turn and tool call', 'Record errors on spans', 'Find slow, failed and repeated steps', 'Use GenAI operation names for agents'],
    what: 'An **agent** handles one request with many steps: model turns, **tool calls**, retries. **AI request tracing** gives each step a span under one root. The OpenTelemetry GenAI conventions (still in development) name operations such as **invoke_agent** for the agent run, **chat** for model calls and **execute_tool** for tool calls, with attributes like `gen_ai.tool.name`. When a step fails, the span gets an **error status** and an exception event. Reading the finished trace answers practical questions: which step was **slowest**, which tool **failed**, and whether the agent **repeated** the same tool call several times, a common sign of a **loop** where the agent does not know when to stop.',
    why: 'Agent failures are rarely a single error. They are a slow tool, a retry, a misunderstanding and a loop, spread over many steps. A trace shows the sequence at a glance.',
    analogy: 'A flight data recorder: after an incident, it shows every control input and reading in order, which is the only way to understand a chain of small events.',
    steps: [
      S('Agent run', 'RUN', 'The root span invoke_agent covers the whole request "Why was I charged twice?". Each model turn and tool call becomes a child span.', {
        ents: {
          a: bot(...xy(-280, 0), { label: 'invoke_agent', color: 'purple' }),
          t: blk(...xy(240, -150), { label: 'execute_tool', color: 'orange' }),
          m: bot(...xy(240, 150), { label: 'chat', color: 'blue' }),
        },
        links: { am: ln('a', 'm'), at: ln('a', 't') },
      }, { hud: [['Turns', '5']], events: [pk('am', 'turn 1', { c: 'request' }), pk('at', 'search_orders', { c: 'request' })] }),
      S('A failed tool', 'ERROR', 'The first get_invoice call times out after 150 ms. Its span has status ERROR with the exception type, and the agent retries.', {
        ents: {
          t: blk(...xy(240, -150), { label: 'get_invoice: ERROR', color: 'red' }),
        },
      }, { hud: [['Failed', '1']], events: [pk('at', 'get_invoice (timeout)', { c: 'request' }), pk('at', 'get_invoice (retry ok)', { c: 'request' })] }),
      S('Read the trace', 'ANALYSE', 'Analysing the spans: 5 model turns, 5 tool calls, the slowest span is the failed get_invoice, and search_orders ran 3 times.', {
        ents: {
          a: null, t: null, m: null,
          k: tbl(0, 0, ['finding', 'value'], [['total time', '492 ms'], ['model turns / tool calls', '5 / 5'], ['slowest span', 'execute_tool get_invoice (150 ms)'], ['failed spans', 'get_invoice: TimeoutError'], ['repeated tool', 'search_orders x3']], { title: 'trace analysis (sample output)', hl: { r: 4 } }),
        },
      }, { hud: [['Loop?', 'search_orders x3']] }),
      S('Act on it', 'ACT', 'Each finding maps to a fix: timeouts and retries for the tool, and a clearer stop condition or tool result for the loop.', {
        ents: {
          k: null,
          c: card(0, 0, 'From trace to fix', ['slow tool: add a timeout and cache', 'failed tool: retry with back-off', 'repeated calls: improve tool output', 'loops: set a max turn limit', 'alert on turns per request'], { tone: 'dark' }),
        },
      }, { hud: [['Fixes', '5']] }),
    ],
    examples: [
      'Discovering an agent called the same search tool 11 times because results lacked dates.',
      'Alerting when the average number of turns per request doubles after a prompt change.',
      'Linking a user complaint to a trace where a tool error was silently ignored.',
    ],
    code: { lang: 'python', title: 'tracing an agent loop and analysing the spans', src: `
# AI request tracing for an agent: every model turn and tool call is a span. Reading the finished trace
# finds the slow step, the failed tool call and a repeated (looping) tool call. Model and tools are simulated.
import time
from collections import Counter
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor
from opentelemetry.sdk.trace.export.in_memory_span_exporter import InMemorySpanExporter
from opentelemetry.trace import Status, StatusCode

exporter = InMemorySpanExporter()
provider = TracerProvider(); provider.add_span_processor(SimpleSpanProcessor(exporter))
tracer = provider.get_tracer("agent")

PLAN = [("search_orders", 0.02, None), ("get_invoice", 0.15, "TimeoutError"), ("get_invoice", 0.03, None),
        ("search_orders", 0.02, None), ("search_orders", 0.02, None)]       # what the simulated model asks for

with tracer.start_as_current_span("invoke_agent support-agent") as root:
    root.set_attribute("gen_ai.operation.name", "invoke_agent")
    root.set_attribute("app.task", "Why was I charged twice?")
    for turn, (tool, secs, error) in enumerate(PLAN, 1):
        with tracer.start_as_current_span("chat") as s:
            s.set_attribute("gen_ai.operation.name", "chat"); s.set_attribute("app.turn", turn)
            time.sleep(0.05)
        with tracer.start_as_current_span(f"execute_tool {tool}") as s:
            s.set_attribute("gen_ai.operation.name", "execute_tool"); s.set_attribute("gen_ai.tool.name", tool)
            time.sleep(secs)
            if error:
                s.set_status(Status(StatusCode.ERROR, error)); s.add_event("exception", {"exception.type": error})

spans = [s for s in exporter.get_finished_spans() if not s.name.startswith("invoke_agent")]
total = [s for s in exporter.get_finished_spans() if s.name.startswith("invoke_agent")][0]
ms = lambda s: (s.end_time - s.start_time) / 1e6
print(f"invoke_agent: {ms(total):.0f} ms, {sum(s.name == 'chat' for s in spans)} model turns, "
      f"{sum(s.name.startswith('execute_tool') for s in spans)} tool calls")
slow = max(spans, key=ms)
print(f"slowest span: {slow.name} ({ms(slow):.0f} ms)")
print("failed spans:", [(s.name, s.status.description) for s in spans if s.status.status_code == StatusCode.ERROR])
calls = Counter(s.attributes["gen_ai.tool.name"] for s in spans if s.name.startswith("execute_tool"))
print("repeated tools:", {t: n for t, n in calls.items() if n >= 3}, "<- possible loop, check the agent's stop condition")`, caption: 'Output: 492 ms in total, 5 model turns and 5 tool calls, the slowest span (the failed get_invoice at 150 ms), the TimeoutError, and search_orders repeated 3 times. The model and tools are simulated with sleeps; the spans are real OpenTelemetry spans (opentelemetry-sdk 1.46.1).' },
    details: [
      'Record tool arguments and results only when your data policy allows; they often contain personal data.',
      'Count turns and tool calls per request as metrics too, so loops show up on dashboards.',
      'Agent frameworks and SDKs increasingly emit these spans automatically; check what yours provides.',
    ],
    myths: [
      ['"If the agent returned an answer, the run was fine."', 'It may have taken 20 turns and failed tools along the way; the trace shows it.'],
      ['"Errors inside tools are rare enough to ignore."', 'Silent tool failures are a common cause of wrong agent answers.'],
    ],
    recap: ['A span per turn and per tool call.', 'Mark errors on spans.', 'Look for slow steps, failures and loops.'],
    quiz: [
      Q('Which pattern in a trace suggests an agent loop?', ['One model call that takes 20 seconds', 'The same tool called many times with similar inputs', 'A single tool call that returns an error', 'Several different tools called once each'], 1, 'Repeated identical calls often mean the agent does not get what it needs to stop.'),
      Q('How should a failed tool call appear in the trace?', ['It should be dropped to keep traces clean', 'As a span with error status and an exception event', 'As a log line, with no span at all', 'As a separate trace linked by user ID'], 1, 'Marking the span as an error makes failures easy to find and count.'),
    ],
    refs: ['otel-genai-spans', 'otel-genai', 'anthropic-agent-evals'],
  },
  {
    id: 'p13-6-model-performance-monitoring', minutes: 10, level: 'Intermediate',
    summary: 'Model performance monitoring tracks quality in production. True metrics like accuracy need labels, which often arrive late, so you also watch proxy signals such as confidence that are available immediately.',
    keywords: ['performance monitoring', 'delayed labels', 'proxy metrics', 'confidence', 'baseline', 'alerts'],
    goals: ['Explain why labels arrive late', 'Track a proxy metric daily', 'Compute real accuracy when labels land', 'Alert on changes in either direction'],
    what: 'In production you rarely know right away whether a prediction was correct. **Labels** (the true answers) arrive **late**: a fraud case is confirmed weeks later, a ticket is resolved days later. So monitoring has two layers. **Proxy metrics** are available immediately: the model\'s **mean confidence**, the class mix of predictions, the share of low-confidence answers. **True metrics** such as accuracy are computed per day once that day\'s labels arrive. Both are compared with a **baseline** from launch. A proxy can move in either direction when something breaks (in the sample below, broken inputs made the model *more* confident), so alert on **any significant change**, not only drops.',
    why: 'Waiting for labels alone means finding problems days or weeks late. Proxies give an early warning, and true metrics confirm whether quality really fell.',
    analogy: 'A doctor checking temperature and pulse every hour (proxies) while waiting for lab results that take three days (true labels).',
    steps: [
      S('Two clocks', 'DELAY', 'Predictions happen today, but labels for them arrive 3 days later. Proxies are measured on today\'s traffic.', {
        ents: {
          m: srv(...xy(-300, 0), { label: 'model (today)', color: 'dark' }),
          p: shield(...xy(40, -150), { label: 'proxy: confidence', color: 'yellow' }),
          l: db(...xy(320, 150), { label: 'labels (+3 days)', color: 'teal' }),
        },
        links: { mp: ln('m', 'p'), ml: ln('m', 'l') },
      }, { hud: [['Label delay', '3 days']], events: [pk('mp', 'now', { c: 'message' }), pk('ml', 'later', { c: 'message' })] }),
      S('Days 1 to 5', 'STABLE', 'Confidence stays close to the 0.906 baseline and accuracy for days 1 and 2 stays near 0.908.', {
        ents: {
          m: null, p: null, l: null,
          b: bars(0, 0, [{ l: 'day 1', v: 0.904, vl: '0.904', c: 'g' }, { l: 'day 3', v: 0.912, vl: '0.912', c: 'g' }, { l: 'day 5', v: 0.915, vl: '0.915', c: 'g' }, { l: 'day 6', v: 0.943, vl: '0.943', c: 'r' }, { l: 'day 9', v: 0.974, vl: '0.974', c: 'r' }], { title: 'mean confidence (baseline 0.906)', max: 1 }),
        },
      }, { hud: [['Proxy alert', 'day 6']] }),
      S('Proxy alert first', 'EARLY', 'A broken upstream feature from day 5 makes the model more confident, not less. The two-sided proxy alert fires on day 6.', {
        ents: {
          b: null,
          k: tbl(0, 0, ['day', 'confidence', 'accuracy (labels)'], [['6', '0.943 ALERT', 'day 3: 0.917'], ['7', '0.952 ALERT', 'day 4: 0.905'], ['8', '0.958 ALERT', 'day 5: 0.788 ALERT'], ['9', '0.974 ALERT', 'day 6: 0.695 ALERT']], { title: 'monitoring log (sample output)', hl: { r: 0 } }),
        },
      }, { hud: [['Head start', '2 days']] }),
      S('Confirmed', 'CONFIRM', 'On day 8 labels for day 5 arrive: accuracy has fallen to 0.788. The proxy gave a two-day head start.', {
        ents: {
          k: null,
          m: meter(0, 0, [{ l: 'accuracy, day 5 traffic', v: 0.788, vl: '0.788 (baseline 0.908)', c: 'r' }, { l: 'accuracy, day 6 traffic', v: 0.695, vl: '0.695', c: 'r' }], { title: 'true metric once labels arrive', w: 400 }),
        },
      }, { hud: [['Accuracy', '0.695']] }),
    ],
    examples: [
      'A fraud model monitored daily by score distribution and monthly by confirmed fraud labels.',
      'A ticket router whose labels come from the team that finally resolved each ticket.',
      'An LLM classifier monitored by the share of answers with low self-reported confidence.',
    ],
    code: { lang: 'python', title: 'proxy and delayed-label monitoring', src: `
# Model performance monitoring: labels arrive late, so track a proxy (mean confidence) every day and the real
# metric (accuracy) once labels land, each against its launch baseline. Traffic is simulated.
import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression

X, y = make_classification(n_samples=24000, n_features=8, n_informative=5, random_state=0)
model = LogisticRegression(max_iter=1000).fit(X[:4000], y[:4000])
base_acc = model.score(X[4000:6000], y[4000:6000])
base_conf = model.predict_proba(X[4000:6000]).max(axis=1).mean()
print(f"launch baseline: accuracy {base_acc:.3f}, mean confidence {base_conf:.3f}")

rng = np.random.default_rng(1)
days = {}
for day in range(1, 10):
    Xd, yd = X[4000 + day * 2000: 6000 + day * 2000].copy(), y[4000 + day * 2000: 6000 + day * 2000]
    if day >= 5:                                   # from day 5 a broken upstream feature adds noise
        Xd[:, :3] += rng.normal(0, 1.5 * (day - 4), (len(Xd), 3))
    days[day] = (Xd, yd)

LABEL_DELAY = 3                                   # days until ground-truth labels arrive
for day, (Xd, _) in days.items():
    conf = model.predict_proba(Xd).max(axis=1).mean()
    line = f"day {day}: confidence {conf:.3f}" + ("  ALERT proxy moved" if abs(conf - base_conf) > 0.03 else "")
    if day > LABEL_DELAY:
        Xl, yl = days[day - LABEL_DELAY]
        acc = model.score(Xl, yl)
        line += f" | labels for day {day - LABEL_DELAY}: accuracy {acc:.3f}" + ("  ALERT accuracy" if acc < base_acc - 0.03 else "")
    print(line)`, caption: 'Output: confidence alerts from day 6 (0.943 against a 0.906 baseline) and accuracy alerts from day 8 when labels for day 5 show 0.788. The data is simulated: from day 5 noise is added to three features to mimic a broken upstream feed. Tested with scikit-learn 1.9.1.' },
    details: [
      'Track the prediction class mix too; a sudden shift in predicted classes is another early proxy.',
      'Label a small random sample quickly (for example with human reviewers) to reduce the delay.',
      'Compare like with like: monitor per segment, since overall numbers can hide a failing group.',
    ],
    myths: [
      ['"Higher confidence means the model is doing better."', 'In the sample, broken inputs raised confidence while accuracy fell.'],
      ['"Without labels you cannot monitor quality."', 'Proxies and data checks give early warning until labels arrive.'],
    ],
    recap: ['Labels often arrive late.', 'Watch proxies now, true metrics later.', 'Alert on changes in either direction.'],
    quiz: [
      Q('Why monitor proxy metrics like mean confidence?', ['They are more accurate than labels', 'They are available before labels arrive', 'They remove the need for evaluation', 'They cost less to store than labels'], 1, 'Proxies give early warning while true labels are delayed.'),
      Q('Confidence rose sharply after an upstream change. What should you do?', ['Treat it as a quality gain', 'Investigate, since a change in either direction is a signal', 'Lower the confidence threshold', 'Wait for the weekly accuracy report'], 1, 'In the sample, rising confidence came with falling accuracy.'),
    ],
    refs: ['google-mlops-cd', 'ml-test-score', 'sklearn-metrics'],
  },
  {
    id: 'p13-6-data-drift', minutes: 10, level: 'Intermediate',
    summary: 'Data drift is a change in the inputs a model receives compared with its training data. Detect it per feature: KS test and PSI for numbers, category shares and unseen values for categories, and length and vocabulary checks for text.',
    keywords: ['data drift', 'covariate shift', 'KS test', 'PSI', 'categorical drift', 'unseen categories', 'text drift'],
    goals: ['Compare current inputs with a reference window', 'Use KS and PSI for numeric features', 'Track category shares and unseen values', 'Watch simple text statistics'],
    what: '**Data drift** (also called covariate shift) means the distribution of **inputs** has changed since training: customers spend more, a new sales channel appears, users start writing in another language. Detection compares a **current window** (for example this week) with a **reference** (the training data or a stable period). For **numeric** features, the **Kolmogorov-Smirnov (KS) test** measures the largest gap between the two distributions, and the **population stability index (PSI)** sums the change across bins (above about 0.2 is a common rule of thumb for a significant shift). For **categorical** features, compare the share of each value and flag **unseen categories**. For **text**, track simple statistics such as length and the **unseen-word rate**. With large samples, KS p-values become tiny even for small shifts, so use effect sizes (KS statistic, PSI) to decide what matters.',
    why: 'Drifted inputs are the most common reason a good model slowly gets worse. Drift checks need no labels, so they warn you early and point to the feature that changed.',
    analogy: 'A bakery that planned for its usual customers noticing a coach party arrive: the orders look different before anyone complains about the bread.',
    steps: [
      S('Reference versus now', 'COMPARE', 'Each feature in this week\'s data is compared with the same feature in the reference data.', {
        ents: {
          r: db(...xy(-300, 0), { label: 'reference (training)', color: 'blue' }),
          c: db(...xy(300, 0), { label: 'current week', color: 'orange' }),
          d: shield(...xy(0, 200), { label: 'drift checks', color: 'green' }),
        },
        links: { rd: ln('r', 'd'), cd: ln('c', 'd') },
      }, { hud: [['Features', '4']], events: [pk('rd', 'distribution', { c: 'message' }), pk('cd', 'distribution', { c: 'message' })] }),
      S('Numeric features', 'NUMERIC', 'amount has shifted (KS 0.234, PSI 0.33). age_days is stable (KS 0.010, PSI 0.00).', {
        ents: {
          r: null, c: null, d: null,
          k: tbl(0, 0, ['feature', 'KS statistic', 'PSI', 'verdict'], [['amount', '0.234', '0.33', 'DRIFT'], ['age_days', '0.010', '0.00', 'stable']], { title: 'numeric drift (sample output)', hl: { r: 0 } }),
        },
      }, { hud: [['Drifted', 'amount']] }),
      S('Categories', 'CATEGORIES', 'Channel shares moved, and a new value "voice" makes up 20% of traffic. The model never saw it in training.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'web', v: 34, vl: '50% -> 34%', c: 'b' }, { l: 'app', v: 36, vl: '40% -> 36%', c: 'b' }, { l: 'email', v: 10, vl: '10% -> 10%', c: 'g' }, { l: 'voice (new)', v: 20, vl: '0% -> 20%', c: 'r' }], { title: 'channel share, reference -> current', max: 55 }),
        },
      }, { hud: [['Unseen', 'voice']] }),
      S('Text', 'TEXT', 'Mean words per message barely changes (5.7 to 5.0), but 47% of words are unseen in the reference: many messages are now in another language.', {
        ents: {
          b: null,
          m: meter(0, 0, [{ l: 'mean words per message', v: 0.5, vl: '5.7 -> 5.0', c: 'g' }, { l: 'unseen-word rate', v: 0.47, vl: '47%', c: 'r' }], { title: 'text drift signals', w: 380 }),
        },
      }, { hud: [['Unseen words', '47%']] }),
    ],
    examples: [
      'A pricing model seeing larger orders after a marketing campaign.',
      'A support classifier receiving a new product category it was never trained on.',
      'A chatbot suddenly getting questions in Spanish after launching in a new market.',
    ],
    code: { lang: 'python', title: 'KS, PSI, category shares and text checks', src: `
# Data drift: compare this week's inputs with the training-time reference, feature by feature.
# Numeric: KS test and PSI. Categorical: share of each category. Text: length and unseen-word rate.
import numpy as np
from collections import Counter
from scipy.stats import ks_2samp

rng = np.random.default_rng(4)
ref = {"amount": rng.lognormal(3.0, 0.5, 5000), "age_days": rng.exponential(300, 5000),
       "channel": rng.choice(["web", "app", "email"], 5000, p=[0.5, 0.4, 0.1])}
cur = {"amount": rng.lognormal(3.3, 0.5, 5000), "age_days": rng.exponential(300, 5000),           # amount shifted
       "channel": rng.choice(["web", "app", "email", "voice"], 5000, p=[0.35, 0.35, 0.1, 0.2])}   # new category

def psi(a, b, bins=10):
    edges = np.quantile(a, np.linspace(0, 1, bins + 1)); edges[0], edges[-1] = -np.inf, np.inf
    pa = np.histogram(a, edges)[0] / len(a) + 1e-6; pb = np.histogram(b, edges)[0] / len(b) + 1e-6
    return float(np.sum((pb - pa) * np.log(pb / pa)))

for f in ("amount", "age_days"):
    ks = ks_2samp(ref[f], cur[f])
    p = psi(ref[f], cur[f])
    print(f"{f:9} KS statistic {ks.statistic:.3f} (p={ks.pvalue:.1e})  PSI {p:.2f}  -> {'DRIFT' if p > 0.2 else 'stable'}")

r, c = Counter(ref["channel"]), Counter(cur["channel"])
shares = {k: (r[k] / 5000, c[k] / 5000) for k in sorted(set(r) | set(c))}
print("channel  " + "  ".join(f"{k}: {a:.0%} -> {b:.0%}" for k, (a, b) in shares.items()))
print("         unseen categories:", sorted(str(k) for k in set(c) - set(r)))

ref_text = ["export my notes to pdf", "sync is slow on my phone", "how do I share a notebook"] * 50
cur_text = ["exportar mis notas a pdf", "la sincronizacion es lenta", "how do I share a notebook"] * 50
vocab = {w for t in ref_text for w in t.split()}
oov = np.mean([w not in vocab for t in cur_text for w in t.split()])
print(f"text     mean words {np.mean([len(t.split()) for t in ref_text]):.1f} -> {np.mean([len(t.split()) for t in cur_text]):.1f}, "
      f"unseen-word rate {oov:.0%}")`, caption: 'Output: amount drifts (KS 0.234, PSI 0.33) while age_days is stable; the channel feature gains an unseen category "voice" at 20%; the text unseen-word rate is 47%. The data is simulated. Tested with SciPy 1.18.1 and NumPy 2.5.3.' },
    details: [
      'For embeddings, compare distances to the reference centroid or train a classifier to tell reference from current data.',
      'Seasonal patterns (weekends, holidays) can look like drift; compare with the same period last year or week.',
      'Drift does not always hurt accuracy; combine drift checks with performance monitoring before retraining.',
    ],
    myths: [
      ['"A tiny p-value means a big problem."', 'With thousands of rows even trivial shifts are significant; look at the size of the change.'],
      ['"Drift checks need labels."', 'They only compare inputs, so they work immediately.'],
    ],
    recap: ['Compare current inputs with a reference.', 'KS and PSI for numbers; shares for categories.', 'Watch unseen values and text statistics.'],
    quiz: [
      Q('What does data drift refer to?', ['A change in the model weights after retraining', 'A change in the distribution of input data', 'A change in how inputs map to correct answers', 'A gradual rise in serving latency'], 1, 'Data drift is about inputs changing compared with the training data.'),
      Q('A new category appears in 20% of traffic. Why does it matter?', ['It only matters if the category is rare', 'The model never saw it, so its predictions for it are unreliable', 'The encoder will map it to the closest known value', 'It matters only when total traffic also rises'], 1, 'Unseen values are outside what the model learned.'),
    ],
    refs: ['scipy-ks2samp', 'scipy-stats', 'google-mlops-cd'],
  },
  {
    id: 'p13-6-model-drift', minutes: 9, level: 'Intermediate',
    summary: 'Model drift (concept drift) is when the relationship between inputs and the correct answer changes. Inputs can look exactly the same, so input checks miss it; only error rates on labelled data reveal it.',
    keywords: ['model drift', 'concept drift', 'error rate', 'labels', 'retraining', 'data drift'],
    goals: ['Distinguish concept drift from data drift', 'See why input checks miss concept drift', 'Detect it from rising error rates', 'Respond with retraining and new labels'],
    what: '**Model drift**, more precisely **concept drift**, happens when the **rule** linking inputs to the right answer changes. The inputs can stay exactly the same while the correct output changes: what counts as spam evolves, a policy change alters which tickets are urgent, customer preferences shift. Because the input distribution does not move, **data drift checks see nothing**. The signal is in **performance**: the **error rate** on newly labelled data rises against its baseline. Concept drift can be **sudden** (a rule change on one day), **gradual** (preferences slowly shifting) or **recurring** (seasonal). The fix is usually to **retrain on recent labelled data**, sometimes giving recent examples more weight.',
    why: 'Teams that only monitor inputs can be confident everything is fine while the model is increasingly wrong. Knowing the difference tells you which monitor to trust and what fix to apply.',
    analogy: 'Traffic rules changing to drive on the other side of the road: the roads and cars look the same, but the right action is now different.',
    steps: [
      S('Same inputs', 'INPUTS', 'Every week the inputs come from the same distribution. The KS statistic stays around 0.02 and input drift checks pass.', {
        ents: {
          b: bars(0, 0, [{ l: 'week 1', v: 0.021, vl: '0.021', c: 'g' }, { l: 'week 2', v: 0.027, vl: '0.027', c: 'g' }, { l: 'week 3', v: 0.019, vl: '0.019', c: 'g' }, { l: 'week 4', v: 0.022, vl: '0.022', c: 'g' }, { l: 'week 5', v: 0.017, vl: '0.017', c: 'g' }, { l: 'week 6', v: 0.029, vl: '0.029', c: 'g' }], { title: 'input KS statistic (no input drift)', max: 0.1 }),
        },
      }, { hud: [['Input drift', 'none']] }),
      S('The rule changes', 'CONCEPT', 'From week 4 the rule that decides the right label slowly rotates. The model still uses the old rule.', {
        ents: {
          b: null,
          o: doc(...xy(-260, 0), { label: 'old rule: x1 + x2 > 0', color: 'blue' }),
          n: doc(...xy(260, 0), { label: 'new rule (week 6): x1 - 0.5 x2 > 0', color: 'red' }),
        },
        links: { on: ln('o', 'n') },
      }, { hud: [['From', 'week 4']], events: [pk('on', 'gradual change', { c: 'message' })] }),
      S('Errors rise', 'ERRORS', 'The error rate jumps from near 0 to 0.109, 0.252 and 0.418 in weeks 4 to 6, while the input checks still pass.', {
        ents: {
          o: null, n: null,
          b: bars(0, 0, [{ l: 'week 3', v: 0.001, vl: '0.001', c: 'g' }, { l: 'week 4', v: 0.109, vl: '0.109', c: 'o' }, { l: 'week 5', v: 0.252, vl: '0.252', c: 'r' }, { l: 'week 6', v: 0.418, vl: '0.418', c: 'r' }], { title: 'error rate on labelled data (sample output)', max: 0.5 }),
        },
      }, { hud: [['Alert', 'concept drift']] }),
      S('Data drift or concept drift?', 'COMPARE', 'Which monitor fires tells you what kind of drift you have: input checks catch data drift, while only error rates on fresh labels catch concept drift.', {
        ents: {
          b: null,
          k: tbl(0, 0, ['', 'data drift', 'concept drift'], [['what changes', 'inputs', 'input-to-answer rule'], ['input checks', 'fire', 'stay quiet'], ['error rate', 'may rise', 'rises'], ['needs labels to see', 'no', 'yes'], ['typical fix', 'retrain, add data', 'retrain on recent labels']], { title: 'two kinds of drift' }),
        },
      }, { hud: [['Key', 'labels']] }),
    ],
    examples: [
      'A spam filter whose definition of spam changes as attackers change tactics.',
      'A ticket priority model after the company changes its service-level policy.',
      'A recommendation model during a holiday season when preferences shift temporarily.',
    ],
    code: { lang: 'python', title: 'stable inputs, rising errors', src: `
# Model drift (concept drift): the inputs look the same, but the relationship between inputs and the right
# answer changes, so a fixed model gets worse. Input drift checks miss it; error-rate monitoring catches it.
import numpy as np
from scipy.stats import ks_2samp
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(8)
def batch(week, n=2000):
    X = rng.normal(0, 1, (n, 2))                         # the same input distribution every week
    w = np.array([1.0, 1.0 - 0.5 * max(0, week - 3)])   # from week 4 the rule slowly changes
    y = (X @ w > 0).astype(int)
    return X, y

X0, y0 = batch(0)
model = LogisticRegression().fit(X0, y0)
base_err = 1 - model.score(*batch(0))
print(f"baseline error rate {base_err:.3f}")
for week in range(1, 7):
    X, y = batch(week)
    ks = ks_2samp(X0[:, 0], X[:, 0]).statistic
    err = 1 - model.score(X, y)
    flag = "  ALERT: error rate jumped, inputs unchanged -> concept drift" if err > base_err + 0.05 else ""
    inputs = "no input drift" if ks < 0.05 else "input drift"
    print(f"week {week}: input KS {ks:.3f} ({inputs})  error rate {err:.3f}{flag}")`, caption: 'Output: the input KS statistic stays between 0.017 and 0.029 every week, while the error rate rises from about 0.001 to 0.109, 0.252 and 0.418 in weeks 4 to 6 and triggers concept drift alerts. The data and rule change are simulated. Tested with scikit-learn 1.9.1 and SciPy 1.18.1.' },
    details: [
      'Some teams use the term "model drift" for any decline in model quality; ask which kind is meant.',
      'Detecting concept drift needs a steady flow of labels; plan how to get them before launch.',
      'For LLM apps, the "rule" can change when your product, policies or facts change, so evals need updating too.',
    ],
    myths: [
      ['"If the inputs have not changed, the model is fine."', 'Concept drift changes the right answers without changing the inputs.'],
      ['"Retraining on old data fixes drift."', 'It must include recent labelled examples that reflect the new rule.'],
    ],
    recap: ['Concept drift changes the input-to-answer rule.', 'Input checks can stay quiet.', 'Watch error rates on fresh labels.'],
    quiz: [
      Q('Input drift checks pass, but the error rate climbs. What is the likely cause?', ['Data drift', 'Concept drift', 'Training and serving skew', 'Label noise in training data'], 1, 'When inputs are stable but errors rise, the relationship between inputs and answers has changed.'),
      Q('What is needed to detect concept drift directly?', ['Input statistics such as PSI', 'Labelled outcomes for recent predictions', 'Model confidence scores', 'Embedding distance from training data'], 1, 'Only labels reveal that the right answers have changed.'),
    ],
    refs: ['google-mlops-cd', 'scipy-ks2samp', 'ml-test-score'],
  },
  {
    id: 'p13-6-hallucination-monitoring', minutes: 10, level: 'Intermediate', status: 'evolving',
    summary: 'Hallucination monitoring checks production answers for claims their sources do not support: score each sentence against the retrieved text, verify citations point to real retrieved sources, and send low-support answers for review.',
    keywords: ['hallucination', 'groundedness', 'faithfulness', 'citations', 'unsupported claims', 'review queue'],
    goals: ['Define groundedness for RAG answers', 'Score sentence support against sources', 'Validate citations automatically', 'Route risky answers to review and track the rate'],
    what: 'A **hallucination** is a confident claim that is not supported by the facts available, such as an invented policy or a wrong number. In a RAG app the practical check is **groundedness** (also called **faithfulness**): is each statement in the answer **supported by the retrieved sources**? Monitoring does this automatically on production answers: split the answer into **sentences**, score each against the sources (production systems use an entailment model or an **LLM judge**; the sample uses word overlap plus a number check), and **validate citations**: every cited ID must be one of the documents actually retrieved. Answers with unsupported sentences or invalid citations go to a **review queue**, and the **flagged rate** is tracked over time like any other metric.',
    why: 'Hallucinations damage trust more than slow or unhelpful answers, and they are not visible in error rates or latency. Measuring them is the only way to know whether prompt or retrieval changes made things better.',
    analogy: 'A newspaper fact-checker reading each sentence of an article against the reporter\'s notes and checking every quoted source actually exists.',
    steps: [
      S('Answer and sources', 'INPUT', 'Each answer is checked against the documents that were actually retrieved for it.', {
        ents: {
          a: doc(...xy(-300, 0), { label: 'answer sentences', color: 'orange' }),
          s: db(...xy(0, -150), { label: 'retrieved sources', color: 'teal' }),
          c: shield(...xy(300, 0), { label: 'groundedness check', color: 'green' }),
        },
        links: { ac: ln('a', 'c'), sc: ln('s', 'c') },
      }, { hud: [['Answers', '3']], events: [pk('ac', 'sentences', { c: 'message' }), pk('sc', 'kb-12, kb-40', { c: 'message' })] }),
      S('Score sentences', 'SUPPORT', 'Answer a1 is fully supported. In a2, "We also refund the unused months automatically" has no support in kb-40.', {
        ents: {
          a: null, s: null, c: null,
          k: tbl(0, 0, ['answer', 'sentence support', 'citations'], [['a1', '1.0, 0.75', 'valid'], ['a2', '1.0, 0.0', 'valid'], ['a3', '0.0 (60 days not in source)', 'kb-99 not retrieved']], { title: 'groundedness results (sample output)', hl: { r: 1 } }),
        },
      }, { hud: [['Unsupported', '2 sentences']] }),
      S('Check citations', 'CITATIONS', 'Answer a3 cites kb-99, which was never retrieved, and states 60 days where the source says 30. Both are flagged.', {
        ents: {
          k: null,
          c: card(0, 0, 'a3: "Refunds are available within 60 days [kb-99]."', ['kb-99: not among retrieved sources', 'number 60 does not appear in kb-12', 'source says: within 30 days', 'flag for review'], { tone: 'red' }),
        },
      }, { hud: [['Invalid cites', '1']] }),
      S('Track the rate', 'RATE', 'Flagged answers go to a review queue. The flagged rate (here 2 of 3) is tracked per day and per prompt version.', {
        ents: {
          c: null,
          q: que(...xy(-200, 0), { label: 'review queue: a2, a3', color: 'red' }),
          r: usr(...xy(220, 0), { label: 'reviewer', color: 'blue' }),
        },
        links: { qr: ln('q', 'r') },
      }, { hud: [['Flagged', '67%']], events: [pk('qr', '2 answers', { c: 'request' })] }),
    ],
    examples: [
      'An LLM judge scoring a 5% sample of answers for faithfulness every hour.',
      'Blocking answers whose citations do not match the retrieved documents.',
      'A dashboard of flagged-answer rate by prompt version after a retrieval change.',
    ],
    code: { lang: 'python', title: 'sentence support, number check and citation validation', src: `
# Hallucination monitoring for a RAG app: check each answer sentence against the retrieved sources,
# validate citations, and send low-support answers for review. Word overlap stands in for the
# entailment model or LLM judge a real system would use.
import re

SOURCES = {
    "kb-12": "Refunds are available within 30 days of purchase. Refunds go back to the original payment method.",
    "kb-40": "Annual plans can be cancelled at any time. Cancelling stops renewal at the end of the term.",
}
ANSWERS = [
    ("a1", ["kb-12"], "Refunds are available within 30 days of purchase [kb-12]. The money goes back to the original payment method [kb-12]."),
    ("a2", ["kb-40"], "You can cancel an annual plan at any time [kb-40]. We also refund the unused months automatically [kb-40]."),
    ("a3", ["kb-12"], "Refunds are available within 60 days [kb-99]."),
]
STOP = {"the", "a", "an", "to", "of", "at", "any", "is", "are", "and", "you", "we", "can", "also", "goes", "go", "back"}
def stem(w): return re.sub(r"(led|ling|ed|s)$", "", w) if len(w) > 4 else w
def words(t): return {stem(w) for w in re.findall(r"[a-z0-9]+", t.lower()) if w not in STOP}
def numbers(t): return set(re.findall(r"\\d+", t))

def support(sentence, retrieved):
    text = re.sub(r"\\[[\\w-]+\\]", "", sentence)
    best = 0.0
    for d in (d for d in retrieved if d in SOURCES):
        if not numbers(text) <= numbers(SOURCES[d]):
            continue                                  # a number the source does not contain: unsupported
        s = words(text)
        best = max(best, len(s & words(SOURCES[d])) / len(s) if s else 1.0)
    return best

flagged = 0
for aid, retrieved, answer in ANSWERS:
    sentences = [x for x in re.split(r"(?<=[.!?])\\s+", answer) if x]
    scores = [support(x, retrieved) for x in sentences]
    bad_cites = [c for c in re.findall(r"\\[([\\w-]+)\\]", answer) if c not in retrieved]
    unsupported = [x for x, sc in zip(sentences, scores) if sc < 0.6]
    review = bool(unsupported or bad_cites)
    flagged += review
    print(f"{aid}: support per sentence {[round(sc, 2) for sc in scores]}  invalid citations {bad_cites}"
          + (f"\\n    REVIEW: {unsupported}" if review else ""))
print(f"flagged for review: {flagged} of {len(ANSWERS)} answers ({flagged / len(ANSWERS):.0%})")`, caption: 'Output: a1 passes; a2 has one unsupported sentence; a3 has an unsupported number and an invalid citation (kb-99); 2 of 3 answers are flagged. Word overlap with simple stemming stands in for the entailment model or LLM judge a production system would use, and it can misjudge paraphrases.' },
    details: [
      'Validate any automatic judge against human labels on a sample before trusting its rate.',
      'Prompting the model to quote sources and to say "I don\'t know" when sources are missing reduces hallucinations at the source.',
      'Track hallucinations by topic and source collection; they often cluster where documents are missing or outdated.',
    ],
    myths: [
      ['"RAG prevents hallucinations."', 'It reduces them, but models can still add unsupported details; monitor groundedness.'],
      ['"A citation proves the claim."', 'The cited source must exist in the retrieved set and actually support the sentence.'],
    ],
    recap: ['Check each sentence against sources.', 'Validate citations.', 'Review flagged answers; track the rate.'],
    quiz: [
      Q('What does groundedness measure in a RAG answer?', ['Whether it answers the question asked', 'Whether its statements are supported by the retrieved sources', 'Whether the retriever found the right documents', 'Whether it matches a reference answer'], 1, 'Groundedness compares the answer with the sources it was given.'),
      Q('An answer cites a document that was not retrieved. What should monitoring do?', ['Accept it if the document exists', 'Flag the citation as invalid', 'Add the document to the index', 'Lower the retrieval threshold'], 1, 'A citation to something the model never saw cannot support the claim.'),
    ],
    refs: ['claude-reduce-hallucinations', 'ragas-paper', 'claude-evals'],
  },
  {
    id: 'p13-6-error-monitoring', minutes: 10, level: 'Intermediate',
    summary: 'Error monitoring classifies failures by cause (rate limits, provider overload, server errors, timeouts, bad model output) and alerts on SLO burn rate, so on-call engineers are paged for real incidents rather than for every single error.',
    keywords: ['error monitoring', 'error classes', 'SLO', 'error budget', 'burn rate', '429', '529'],
    goals: ['Classify errors by cause and owner', 'Know the main model API error types', 'Explain error budgets and burn rate', 'Use multiwindow burn-rate alerts'],
    what: 'Not all errors mean the same thing. **Classify** them so the right action follows. From the Claude API docs: **429 rate_limit_error** (you are sending too much; back off), **529 overloaded_error** (the API is temporarily overloaded; retry later), **500 api_error** (an unexpected provider-side error), plus errors on your side such as **timeouts** and **bad model output** your code could not parse. For alerting, set a **service level objective (SLO)**, for example 99.9% of requests succeed. The allowed 0.1% is the **error budget**. **Burn rate** is how fast you are using it: 1 means exactly on budget for the period. The Google SRE Workbook suggests paging when the burn rate is above **14.4** over both a **1-hour** and a **5-minute** window (2% of a 30-day budget gone in an hour).',
    why: 'Alerting on every error wakes people for noise; alerting on nothing lets real outages run. Classified errors and burn-rate alerts make pages rare, urgent and actionable.',
    analogy: 'A monthly spending allowance: an occasional coffee is fine, but if you spend a week\'s budget in one afternoon, someone should notice right away.',
    steps: [
      S('Classify errors', 'CLASSIFY', 'Each failed request is classified by status code or failure type, which tells you who should act and how.', {
        ents: {
          k: tbl(0, 0, ['class', 'meaning', 'action'], [['429 rate_limit_error', 'you exceeded a rate limit', 'back off, raise limits'], ['529 overloaded_error', 'API temporarily overloaded', 'retry later, fall back'], ['500 api_error', 'unexpected provider error', 'retry if allowed'], ['timeout', 'our client gave up', 'check timeouts, streaming'], ['bad model output', 'our parsing failed', 'fix prompt or parser']], { title: 'error classes' }),
        },
      }, { hud: [['Classes', '5']] }),
      S('Error budget', 'BUDGET', 'With a 99.9% SLO and 1,000 requests a minute, about 1 failure per minute is within budget. Normal traffic sits well below that.', {
        ents: {
          k: null,
          m: meter(0, 0, [{ l: 'SLO', v: 0.999, vl: '99.9% success', c: 'g' }, { l: 'error budget', v: 0.001, vl: '0.1% of requests', c: 'o' }, { l: 'normal error rate', v: 0.0009, vl: 'about 0.09%', c: 'g' }], { title: 'budget', w: 360 }),
        },
      }, { hud: [['Burn rate', 'below 1']] }),
      S('An incident', 'INCIDENT', 'At minute 30 the provider starts returning many 529 errors. The 5-minute burn rate soars, and by minute 36 the 1-hour rate also passes 14.4: page.', {
        ents: {
          m: null,
          b: bars(0, 0, [{ l: 'burn 5m', v: 83.8, vl: '83.8', c: 'r' }, { l: 'burn 1h', v: 16.2, vl: '16.2', c: 'r' }, { l: 'page threshold', v: 14.4, vl: '14.4', c: 'k' }], { title: 'burn rate at minute 36 (sample output)', max: 90 }),
        },
      }, { hud: [['Page', 'minute 36']] }),
      S('What failed', 'BREAKDOWN', 'The classified counts point straight at the cause: provider overload, not your code.', {
        ents: {
          b: bars(0, 0, [{ l: 'overloaded (529)', v: 570, vl: '570', c: 'r' }, { l: 'rate limit (429)', v: 12, vl: '12', c: 'o' }, { l: 'api_error (500)', v: 10, vl: '10', c: 'o' }, { l: 'bad output', v: 6, vl: '6', c: 'b' }], { title: 'errors by class', max: 600 }),
        },
      }, { hud: [['Cause', 'provider overload']] }),
    ],
    examples: [
      'Switching to a fallback model automatically when 529 errors spike.',
      'A ticket (not a page) when the 3-day burn rate exceeds 1.',
      'A dashboard of bad-output errors per prompt version to catch format regressions.',
    ],
    code: { lang: 'python', title: 'error classes and multiwindow burn-rate paging', src: `
# Error monitoring: classify errors by cause (so the right team acts), and alert on SLO burn rate
# instead of on every single error. Request outcomes are simulated.
import random
from collections import Counter
random.seed(9)

CLASSES = {  # how this app classifies outcomes; status codes follow the Claude API error docs
    429: "rate_limit_error (slow down, retry with back-off)",
    529: "overloaded_error (provider busy, retry later)",
    500: "api_error (provider side)",
    "timeout": "timeout (our client gave up)",
    "parse": "bad model output (our JSON parsing failed)",
}
def outcome(minute):
    incident = 30 <= minute < 45                       # a 15-minute incident: many 529s
    r = random.random()
    if r < (0.08 if incident else 0.0003): return 529
    if r < (0.0806 if incident else 0.0006): return 429
    if r < (0.0808 if incident else 0.0007): return 500
    if r < (0.0811 if incident else 0.0009): return "parse"
    return "ok"

SLO = 0.999                                            # 99.9% of requests succeed
BUDGET = 1 - SLO
counts, window = Counter(), []
for minute in range(60):
    results = [outcome(minute) for _ in range(1000)]    # 1,000 requests per minute
    errs = sum(r != "ok" for r in results)
    counts.update(r for r in results if r != "ok")
    window = (window + [errs])[-60:]
    burn_5m = sum(window[-5:]) / (5 * 1000) / BUDGET
    burn_1h = sum(window) / (len(window) * 1000) / BUDGET
    if burn_5m > 14.4 and burn_1h > 14.4:              # fast-burn page, from the SRE workbook
        print(f"minute {minute}: PAGE  burn rate 5m {burn_5m:.1f}, 1h {burn_1h:.1f}")
        break
print("errors by class:")
for k, n in counts.most_common():
    print(f"  {n:5}  {CLASSES[k]}")`, caption: 'Output: a page at minute 36 with burn rates of 83.8 (5 minutes) and 16.2 (1 hour, computed over the minutes so far), and errors by class led by 570 overloaded errors. Traffic and the incident are simulated. Error meanings follow the Claude API errors page; thresholds follow the SRE Workbook\'s starting values.' },
    details: [
      'Streaming responses can fail after a 200 status; capture error events in the stream too.',
      'Include the provider\'s request ID in error logs so support can trace the request.',
      'Do not retry errors that cannot succeed, such as invalid requests (400) or bad credentials (401).',
    ],
    myths: [
      ['"Every error should page someone."', 'Small numbers of errors are expected; page on fast budget burn.'],
      ['"All 5xx errors are our fault."', 'Provider-side errors like 529 need a different response than bugs in your code.'],
    ],
    recap: ['Classify errors by cause.', 'SLO, error budget, burn rate.', 'Page on fast burn in two windows.'],
    quiz: [
      Q('What does a burn rate of 1 mean?', ['The service has used its whole budget', 'The budget is being used at exactly the planned pace', 'One error is happening per minute', 'The service is meeting a 100% SLO'], 1, 'At burn rate 1 the budget runs out exactly at the end of the period.'),
      Q('Which Claude API error means the API is temporarily overloaded?', ['400', '401', '529', '404'], 2, 'The docs list 529 overloaded_error for temporary overload.'),
    ],
    refs: ['claude-errors', 'sre-alerting-slos', 'sre-monitoring'],
  },
  {
    id: 'p13-6-cost-monitoring', minutes: 9, level: 'Intermediate',
    summary: 'Operational cost monitoring watches daily AI spend for anomalies against a baseline that respects weekly patterns, then drills down by customer and feature to find the cause quickly.',
    keywords: ['cost monitoring', 'anomaly detection', 'baseline', 'seasonality', 'attribution', 'spend alerts'],
    goals: ['Build a spend baseline that respects weekly patterns', 'Detect spend anomalies with a ratio threshold', 'Attribute spend to customers and features', 'Respond to runaway spend'],
    what: 'The LLMOps lesson on AI cost covered turning tokens into money and budgets. This lesson is about **operations**: noticing **unexpected spend** fast. Daily spend has **patterns**: weekdays may be busier than weekends, so comparing today with yesterday produces false alarms. A simple, robust **baseline** is the median spend on the **same weekday** over the last few weeks. When today\'s spend exceeds the baseline by a set ratio (for example 1.3 times), raise an **anomaly** alert. Because every call is tagged with **customer** and **feature**, the alert can name the biggest increase. Common causes are client bugs that resend requests, prompts that grew, a routing change to a more expensive model, or abuse. Provider-side **spend limits** add a hard ceiling.',
    why: 'AI spend can multiply in hours. A daily anomaly check with attribution turns a surprise invoice at month end into a same-day fix.',
    analogy: 'A smart electricity meter that knows your Monday is usually busier than your Sunday, and texts you when this Monday looks like three Mondays.',
    steps: [
      S('Weekly pattern', 'BASELINE', 'Spend is higher on two busy weekdays each week. The baseline for each day is the median of the same weekday over the past three weeks.', {
        ents: {
          b: bars(0, 0, [{ l: 'day 22', v: 207, vl: '$207', c: 'g' }, { l: 'day 23', v: 213, vl: '$213', c: 'g' }, { l: 'day 24', v: 275, vl: '$275', c: 'r' }, { l: 'day 25', v: 282, vl: '$282', c: 'r' }, { l: 'day 26', v: 248, vl: '$248', c: 'r' }], { title: 'daily spend (sample data)', max: 300 }),
        },
      }, { hud: [['Baseline', 'same weekday']] }),
      S('Anomaly', 'ANOMALY', 'Day 24 spends $275 against a usual $167 for that weekday: 1.64 times, above the 1.3 threshold.', {
        ents: {
          b: null,
          m: meter(0, 0, [{ l: 'day 22 vs baseline', v: 0.46, vl: '0.92x', c: 'g' }, { l: 'day 23 vs baseline', v: 0.48, vl: '0.96x', c: 'g' }, { l: 'day 24 vs baseline', v: 0.82, vl: '1.64x ANOMALY', c: 'r' }], { title: 'spend ratio (threshold 1.3x)', w: 380 }),
        },
      }, { hud: [['Ratio', '1.64x']] }),
      S('Attribute', 'ATTRIBUTE', 'Comparing each customer and feature with the same day last week, the biggest increase is initech/summaries: +$102.', {
        ents: {
          m: null,
          c: usr(...xy(-300, 0), { label: 'initech', color: 'blue' }),
          f: blk(...xy(0, 0), { label: 'summaries', color: 'orange' }),
          a: shield(...xy(300, 0), { label: '+$102 vs last week', color: 'red' }),
        },
        links: { cf: ln('c', 'f'), fa: ln('f', 'a') },
      }, { hud: [['Cause', 'initech/summaries']], events: [pk('cf', 'resent documents', { c: 'request' }), pk('fa', '9x usual', { c: 'message' })] }),
      S('Respond', 'RESPOND', 'The alert stays on each following day until fixed. A per-customer limit or a fix in the client stops the runaway spend.', {
        ents: {
          c: null, f: null, a: null,
          k: card(0, 0, 'Runaway spend playbook', ['confirm with usage records and traces', 'contact the customer or fix the bug', 'apply a per-customer rate or spend limit', 'check provider spend limits are set', 'add a test for the failure'], { tone: 'dark' }),
        },
      }, { hud: [['Days flagged', '5']] }),
    ],
    examples: [
      'Catching a retry loop that tripled spend within one afternoon.',
      'Spotting a customer whose usage jumped after an integration change.',
      'Reviewing a spend anomaly that turned out to be a successful product launch.',
    ],
    code: { lang: 'python', title: 'weekday-aware spend anomalies with attribution', src: `
# Cost monitoring in operations: detect unusual daily spend against a baseline that respects the weekly
# pattern, then find which customer and feature caused it. Spend data is simulated.
import random, statistics
from collections import defaultdict
random.seed(10)

days = []
for d in range(1, 29):
    rows = []
    for cust in ("acme", "globex", "initech", "umbrella"):
        for feat, base in (("chat", 30), ("summaries", 12)):
            spend = base * random.uniform(0.85, 1.15) * (1.3 if d % 7 in (1, 2) else 1.0)   # busier weekdays
            if cust == "initech" and feat == "summaries" and d >= 24:
                spend *= 9                                     # a client bug starts re-sending every document
            rows.append((cust, feat, spend))
    days.append(rows)

for d, rows in enumerate(days, 1):
    total = sum(s for *_, s in rows)
    same_weekday = [sum(s for *_, s in days[k - 1]) for k in (d - 7, d - 14, d - 21) if k >= 1]
    if len(same_weekday) < 3:
        continue                                               # need three weeks of history
    base = statistics.median(same_weekday)                     # weekly pattern: compare with the same weekday
    ratio = total / base
    if ratio > 1.3:
        prev = defaultdict(float)
        for c, f, s in days[d - 8]: prev[(c, f)] = s           # same weekday last week, per customer and feature
        jump = max((s - prev[(c, f)], c, f) for c, f, s in rows)
        print(f"day {d}: spend \${total:,.0f} vs \${base:,.0f} usual for this weekday ({ratio:.2f}x) -> ANOMALY, "
              f"biggest increase {jump[1]}/{jump[2]} +\${jump[0]:,.0f}")
    else:
        print(f"day {d}: spend \${total:,.0f} vs \${base:,.0f} usual ({ratio:.2f}x)")`, caption: 'Output: days 22 and 23 are normal (0.92x and 0.96x); days 24 to 28 are flagged (1.49x to 1.64x), each naming initech/summaries as the biggest increase. Spend is simulated: from day 24 one customer\'s summaries feature costs about 9 times its usual amount.' },
    details: [
      'Check hourly as well as daily; a runaway loop can burn a day\'s budget before the daily job runs.',
      'Reconcile your own cost records with the provider\'s usage and cost reports to catch untagged usage.',
      'Not every anomaly is bad; a launch can raise spend legitimately, so confirm before throttling.',
    ],
    myths: [
      ['"Compare today with yesterday."', 'Weekly patterns make that noisy; compare with the same weekday.'],
      ['"Monthly invoices are enough to track cost."', 'By then the money is spent; daily or hourly checks catch problems early.'],
    ],
    recap: ['Baseline on the same weekday.', 'Alert on a spend ratio.', 'Attribute to customer and feature.'],
    quiz: [
      Q('Why compare spend with the same weekday in earlier weeks?', ['It needs less history to compute', 'It accounts for regular weekly patterns', 'It smooths out one-off spikes', 'It matches the provider\'s billing cycle'], 1, 'Busy weekdays naturally spend more, so a weekday baseline avoids false alerts.'),
      Q('What makes it possible to name the customer and feature behind a spend jump?', ['Reading the provider\'s monthly invoice', 'Tagging every model call with customer and feature', 'Comparing daily totals across weeks', 'Counting requests per API key'], 1, 'Attribution needs those tags on the usage records.'),
    ],
    refs: ['claude-usage-cost-api', 'claude-pricing', 'sre-monitoring'],
  },
  {
    id: 'p13-6-performance-monitoring', minutes: 10, level: 'Intermediate',
    summary: 'Performance monitoring tracks the four golden signals (latency, traffic, errors and saturation) against a service level objective such as "95% of chat requests get a first token within 1 second".',
    keywords: ['performance monitoring', 'golden signals', 'latency', 'traffic', 'saturation', 'SLI', 'SLO', 'TTFT'],
    goals: ['Name and measure the four golden signals', 'Define an SLI and SLO for an AI feature', 'Read latency percentiles against an SLO', 'See how saturation drives latency and errors'],
    what: 'Google\'s SRE book recommends watching four **golden signals** for any user-facing service: **latency** (how long requests take), **traffic** (how many requests), **errors** (how many fail) and **saturation** (how full the service is). For an AI chat feature, latency is best measured as **time to first token (TTFT)** for streaming, and total time for non-streaming calls. A **service level indicator (SLI)** is the measured number, for example "share of requests with TTFT under 1 s"; a **service level objective (SLO)** is the target, for example 95%. Watching all four signals together explains incidents: when **traffic** rises past capacity, **saturation** hits 100%, requests queue, **latency** rises and **errors** follow.',
    why: 'A single latency number cannot tell you why things are slow. The four signals together show whether the cause is load, capacity, a dependency or a bug, and an SLO tells you when it matters to users.',
    analogy: 'A car\'s dashboard: speed, engine revs, warning lights and fuel. Looking at only one of them can mislead you; together they tell the story.',
    steps: [
      S('Normal load', 'NORMAL', 'At 400 requests a minute, saturation is 83%, p95 TTFT is about 0.8 s and about 99% of requests meet the 1-second target.', {
        ents: {
          m: meter(0, 0, [{ l: 'latency: p95 TTFT', v: 0.78, vl: '0.78 s', c: 'g' }, { l: 'traffic', v: 0.57, vl: '400 / min', c: 'b' }, { l: 'errors', v: 0.02, vl: '0.2%', c: 'g' }, { l: 'saturation', v: 0.83, vl: '83%', c: 'o' }], { title: 'golden signals, minute 0', w: 380 }),
        },
      }, { hud: [['SLO', '99.0% ok']] }),
      S('Traffic jumps', 'LOAD', 'At minute 30 traffic rises to 700 a minute. Saturation reaches 100%: the service cannot take more at once.', {
        ents: {
          m: null,
          u: usr(...xy(-380, 0), { label: '700 req/min', color: 'blue' }),
          q: que(...xy(-60, 0), { label: 'queue grows', color: 'orange' }),
          s: srv(...xy(280, 0), { label: 'service: 100% busy', color: 'red' }),
        },
        links: { uq: ln('u', 'q'), qs: ln('q', 's') },
      }, { hud: [['Saturation', '100%']], events: [pk('uq', 'more requests', { c: 'request' }), pk('qs', 'wait for capacity', { c: 'request' })] }),
      S('Latency and errors follow', 'IMPACT', 'Queueing pushes p95 TTFT to about 1.3 s, errors rise to about 2%, and only about 70% of requests meet the target.', {
        ents: {
          u: null, q: null, s: null,
          k: tbl(0, 0, ['minute', 'traffic', 'p95 TTFT', 'errors', 'saturation', 'SLO'], [['29', '400', '0.79 s', '0.0%', '83%', '99.2% ok'], ['30', '700', '1.26 s', '2.1%', '100%', '71.0% BREACH'], ['40', '700', '1.31 s', '1.9%', '100%', '69.9% BREACH']], { title: 'golden signals over time (sample output)', hl: { r: 1 } }),
        },
      }, { hud: [['SLO', 'BREACH']] }),
      S('Read the signals together', 'DIAGNOSE', 'Traffic up, saturation full, then latency and errors: a capacity problem, fixed by scaling or shedding load, not by changing the model.', {
        ents: {
          k: null,
          c: card(0, 0, 'What the pattern tells you', ['traffic up + saturation full: capacity', 'latency up, saturation normal: a slow dependency', 'errors up, traffic normal: a bug or provider issue', 'SLO decides how urgent it is'], { tone: 'dark' }),
        },
      }, { hud: [['Cause', 'capacity']] }),
    ],
    examples: [
      'An SLO of 95% of chat requests with TTFT under 1 second, reviewed weekly.',
      'A dashboard with one row per golden signal for each AI feature.',
      'Autoscaling triggered by saturation before latency starts to rise.',
    ],
    code: { lang: 'python', title: 'golden signals and an SLO check', src: `
# Performance monitoring with the four golden signals (latency, traffic, errors, saturation) and an SLO:
# "95% of chat requests get their first token within 1 second". Request data is simulated.
import random
random.seed(12)

def minute(m):
    load = 400 + 300 * (m >= 30)                          # traffic jumps at minute 30
    slots = 120                                           # concurrent requests the service can handle
    busy = min(1.0, load * 0.25 / slots)                  # saturation: share of capacity in use
    queueing = max(0.0, (busy - 0.8) * 4)                 # waiting grows once capacity is nearly full
    ttft = [random.lognormvariate(-0.9, 0.35) + queueing * random.random() for _ in range(load)]
    errors = sum(random.random() < 0.002 + 0.02 * (busy > 0.95) for _ in range(load))
    return load, ttft, errors, busy

print("min  traffic  p50 TTFT  p95 TTFT  errors  saturation  SLO (95% < 1 s)")
for m in (0, 10, 20, 29, 30, 31, 40, 50):
    load, ttft, errors, busy = minute(m)
    ttft.sort()
    within = sum(t < 1.0 for t in ttft) / len(ttft)
    print(f"{m:>3}  {load:>7}  {ttft[len(ttft) // 2]:7.2f} s  {ttft[int(len(ttft) * 0.95)]:7.2f} s  "
          f"{errors / load:6.1%}  {busy:9.0%}   {within:5.1%} {'ok' if within >= 0.95 else 'BREACH'}")`, caption: 'Output: at 400 requests a minute about 99% of requests meet the 1-second TTFT target; at 700 a minute saturation is 100%, p95 TTFT is about 1.3 s, errors about 2%, and only about 70% meet the target. The service model (capacity, queueing, error rates) is simulated.' },
    details: [
      'Measure saturation with the resource that limits you first: concurrency slots, GPU memory, queue length or provider rate limits.',
      'Set SLOs from what users need, then check them against what the system can do; do not start from 100%.',
      'Show percentiles, not averages, on latency dashboards.',
    ],
    myths: [
      ['"Latency is the only performance metric."', 'Without traffic and saturation you cannot tell why latency changed.'],
      ['"An SLO should be 100%."', 'No real system achieves it; a realistic target leaves room for change and maintenance.'],
    ],
    recap: ['Latency, traffic, errors, saturation.', 'SLI is measured; SLO is the target.', 'Read the signals together to find the cause.'],
    quiz: [
      Q('Which is NOT one of the four golden signals?', ['Latency', 'Traffic', 'Cost per request', 'Saturation'], 2, 'The four are latency, traffic, errors and saturation.'),
      Q('Traffic rises, saturation hits 100%, then latency and errors rise. What is the likely cause?', ['A bug in the latest model version', 'Not enough capacity for the load', 'An expired TLS certificate', 'A misconfigured alert threshold'], 1, 'The service is full, so requests queue and some fail.'),
    ],
    refs: ['sre-monitoring', 'sre-alerting-slos', 'prometheus-metric-types'],
  },
];
