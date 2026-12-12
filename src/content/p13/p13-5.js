// Phase 13, section 5: Performance and scalability
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, db, doc, blk, shield, gpu, bot, que, meter } from '../../engine/kit.js';

export default [
  {
    id: 'p13-5-inference-optimization', minutes: 10, level: 'Intermediate',
    summary: 'Inference optimisation makes model-powered requests faster and cheaper. Start by measuring where time goes in each stage, then apply the fix that saves the most: usually fewer output tokens, caching or a smaller model.',
    keywords: ['inference optimisation', 'profiling', 'time to first token', 'output tokens', 'bottleneck', 'trade-offs'],
    goals: ['Break a request into timed stages', 'Find the biggest bottleneck before optimising', 'Estimate what each fix would save', 'Know the main optimisation levers'],
    what: '**Inference** is running a trained model to get an answer. For LLM apps, a request\'s time is mostly spent in the model: first the **prompt is processed** (this sets the **time to first token**, TTFT), then **output tokens are generated one by one**, so long answers take longer. Around it sit retrieval, reranking and your own code. **Inference optimisation** means measuring each stage (from traces), finding the biggest share, and applying the lever that cuts it most: **shorter outputs**, **prompt caching**, **response caching**, a **smaller or routed model**, **parallel calls**, **batching** for offline work, or, when you host models yourself, **quantisation** and better **GPU batching**. Every lever trades something (quality, freshness, cost), so measure quality as well as speed.',
    why: 'Teams often optimise the part they understand rather than the part that is slow. A few minutes of measurement usually shows one stage dominates, and fixing it beats ten small tweaks elsewhere.',
    analogy: 'Speeding up a commute: if 77% of the time is the train, buying faster shoes for the walk to the station will not help much.',
    steps: [
      S('Measure stages', 'MEASURE', 'Traces give the median time of each stage. The model\'s generation of 400 tokens takes 3.2 s, 77% of the 4.2 s total.', {
        ents: {
          b: bars(0, 0, [{ l: 'generate 400 tokens', v: 3200, vl: '3200 ms', c: 'r' }, { l: 'time to first token', v: 650, vl: '650 ms', c: 'o' }, { l: 'rerank', v: 180, vl: '180 ms', c: 'b' }, { l: 'vector search', v: 60, vl: '60 ms', c: 'b' }, { l: 'embed query', v: 45, vl: '45 ms', c: 'b' }], { title: 'median time per stage (sample)', max: 3400 }),
        },
      }, { hud: [['Total', '4155 ms']] }),
      S('Compare fixes', 'FIXES', 'Each candidate fix is estimated against its own stage. Halving the answer length saves more than all other fixes combined.', {
        ents: {
          b: null,
          k: tbl(0, 0, ['fix', 'saves', 'new total'], [['cap answers at 200 tokens', '1600 ms', '2555 ms'], ['prompt caching', '250 ms', '3905 ms'], ['smaller rerank model', '120 ms', '4035 ms'], ['cache query embeddings', '40 ms', '4115 ms']], { title: 'estimated savings', hl: { r: 0 } }),
        },
      }, { hud: [['Best fix', 'shorter answers']] }),
      S('The levers', 'LEVERS', 'Most inference wins come from a short list of levers. The following lessons cover each one.', {
        ents: {
          k: null,
          c: card(0, 0, 'Optimisation levers', ['fewer output tokens (max_tokens, concise prompts)', 'prompt caching and response caching', 'smaller or routed models', 'parallel independent calls, streaming', 'batch APIs for offline work', 'self-hosted: quantisation, GPU batching'], { tone: 'dark' }),
        },
      }, { hud: [['Levers', '6']] }),
      S('Check quality', 'QUALITY', 'After each change, rerun the evaluation suite. A faster answer that is wrong is not an optimisation.', {
        ents: {
          c: null,
          a: srv(...xy(-300, 0), { label: 'optimised app', color: 'dark' }),
          e: shield(...xy(260, 0), { label: 'eval suite', color: 'green' }),
        },
        links: { ae: ln('a', 'e') },
      }, { hud: [['Rule', 'measure both']], events: [pk('ae', 'speed + quality', { c: 'request' })] }),
    ],
    examples: [
      'Cutting a chatbot\'s median response time in half by asking for shorter answers.',
      'Finding that a reranker, not the LLM, caused most of a search feature\'s latency.',
      'Using traces to show that a slow customer request made 12 sequential model calls.',
    ],
    code: { lang: 'python', title: 'stage breakdown and estimated savings', src: `
# Inference optimisation starts with measurement: time each stage, then see what each fix would save.
STAGES = {  # median milliseconds per request, measured from traces (sample numbers)
    "auth + validation": 8,
    "embed query": 45,
    "vector search": 60,
    "rerank": 180,
    "model: time to first token": 650,
    "model: generate 400 tokens": 3200,
    "post-process": 12,
}
total = sum(STAGES.values())
print(f"total {total} ms")
for name, ms in sorted(STAGES.items(), key=lambda kv: -kv[1]):
    print(f"  {name:28} {ms:5} ms  {ms / total:5.1%}  " + "#" * round(40 * ms / total))

FIXES = [  # (fix, stage, new ms): what each change would make that stage
    ("cap answers at 200 tokens", "model: generate 400 tokens", 1600),
    ("prompt caching of long system prompt", "model: time to first token", 400),
    ("smaller rerank model", "rerank", 60),
    ("cache query embeddings", "embed query", 5),
]
print("\\nfix                                   saves    new total")
for fix, stage, new_ms in FIXES:
    saved = STAGES[stage] - new_ms
    print(f"  {fix:36} {saved:5} ms  {total - saved:6} ms")`, caption: 'Output: the stage table with generation at 77% of 4,155 ms, and the estimated savings of four fixes, led by capping answers at 200 tokens (1,600 ms). The stage timings are sample numbers of the kind you would read from traces.' },
    details: [
      'Generation time grows roughly with the number of output tokens, so output length is often the biggest lever.',
      'Measure percentiles (p50, p95), not only averages; slow tails are what users complain about.',
      'Optimise for the goal that matters: interactive features need low latency, batch jobs need low cost and high throughput.',
    ],
    myths: [
      ['"A faster model is always the answer."', 'Often the prompt, output length or sequential calls are the real cause.'],
      ['"Optimise everything a little."', 'Fix the largest share first; small stages cannot save much even if you remove them.'],
    ],
    recap: ['Measure stages before optimising.', 'Fix the biggest share first.', 'Recheck quality after every change.'],
    quiz: [
      Q('Generation takes 77% of request time. Which fix is likely to help most?', ['Faster authentication', 'Shorter answers or fewer output tokens', 'A faster database index', 'Smaller logs'], 1, 'Generation time grows with output length, so fewer output tokens cut the largest stage.'),
      Q('What should you do after an optimisation?', ['Nothing', 'Rerun quality evaluations as well as latency checks', 'Delete the traces', 'Increase max_tokens'], 1, 'Optimisations can change answers, so quality must be checked too.'),
    ],
    refs: ['claude-reduce-latency', 'claude-prompt-caching', 'otel-genai'],
  },
  {
    id: 'p13-5-response-latency', minutes: 9, level: 'Intermediate',
    summary: 'Response latency is how long a user waits. For LLM apps, time to first token matters as much as total time: streaming shows progress immediately, and running independent steps in parallel removes waiting.',
    keywords: ['latency', 'time to first token', 'TTFT', 'streaming', 'parallel calls', 'asyncio', 'percentiles'],
    goals: ['Distinguish time to first token from total time', 'Use streaming to improve perceived latency', 'Run independent calls in parallel', 'Track latency percentiles'],
    what: '**Latency** is the time from request to response. For LLM answers there are two numbers: **time to first token (TTFT)**, when the first words appear, and **total time**, when the answer is complete. **Streaming** sends tokens as they are generated, so users see text after the TTFT instead of waiting for the whole answer; total time is similar, but the wait feels much shorter. Another common cause of latency is doing **independent steps one after another**. If intent classification, retrieval and loading a profile do not depend on each other, run them **in parallel** (for example with `asyncio.gather`), so the wait is the slowest step instead of the sum. Track **p50** and **p95** latency, because users remember the slow requests.',
    why: 'Users judge an AI feature by how quickly it responds. Streaming and parallelism often cut the felt wait in half without changing the model at all.',
    analogy: 'A restaurant that brings bread while the main course cooks (streaming), and a kitchen where three cooks prepare starters at the same time instead of one after another (parallel calls).',
    steps: [
      S('Without streaming', 'WAIT', 'The full answer takes about 1.1 s. Without streaming the screen is blank for that whole time.', {
        ents: {
          u: usr(...xy(-320, 0), { label: 'user (waiting)', color: 'blue' }),
          m: bot(...xy(260, 0), { label: 'model', color: 'purple' }),
        },
        links: { um: ln('u', 'm') },
      }, { hud: [['Blank screen', '1108 ms']], events: [pk('um', 'request', { c: 'request' })] }),
      S('With streaming', 'STREAM', 'With streaming, the first token appears after 300 ms and text keeps arriving. Total time is the same; the wait feels short.', {
        ents: {
          k: toks(0, -220, [{ t: '300 ms: first token', c: 'g' }, { t: 'tokens arrive...', c: 'b' }, { t: '1108 ms: done', c: 'k' }], { title: 'streamed answer' }),
        },
      }, { hud: [['TTFT', '300 ms']], events: [pk('um', 'tokens stream back', { c: 'message' })] }),
      S('Sequential steps', 'SEQUENTIAL', 'Three independent preparation steps run one after another: 250 + 300 + 200 ms, about 750 ms in total.', {
        ents: {
          u: null, m: null, k: null,
          b: bars(0, 0, [{ l: 'classify intent', v: 250, vl: '250 ms', c: 'b' }, { l: 'retrieve docs', v: 300, vl: '300 ms', c: 'o' }, { l: 'load profile', v: 200, vl: '200 ms', c: 'g' }, { l: 'sequential total', v: 751, vl: '751 ms', c: 'r' }], { title: 'one after another', max: 800 }),
        },
      }, { hud: [['Total', '751 ms']] }),
      S('Parallel steps', 'PARALLEL', 'Run together with asyncio.gather, the total is the slowest step: about 300 ms.', {
        ents: {
          b: bars(0, 0, [{ l: 'sequential', v: 751, vl: '751 ms', c: 'r' }, { l: 'parallel', v: 301, vl: '301 ms', c: 'g' }], { title: 'same three steps', max: 800 }),
        },
      }, { hud: [['Saved', '450 ms']] }),
    ],
    examples: [
      'A chat interface that streams answers token by token.',
      'Fetching retrieval results and user settings at the same time before the model call.',
      'Showing a "searching documents" status while retrieval runs.',
    ],
    code: { lang: 'python', title: 'TTFT versus total time, and sequential versus parallel', src: `
# Response latency: time to first token (TTFT) versus total time, and running independent calls in parallel.
# Model calls are simulated with asyncio.sleep so the timing is real but no API is needed.
import asyncio, time

async def stream_answer(ttft=0.30, tokens=40, per_token=0.02):
    await asyncio.sleep(ttft)                      # prompt processing before the first token
    for i in range(tokens):
        yield f"tok{i}"
        await asyncio.sleep(per_token)             # each output token takes time to generate

async def timed_stream():
    start = time.perf_counter(); first = None
    async for _ in stream_answer():
        if first is None:
            first = time.perf_counter() - start
    return first, time.perf_counter() - start

async def call(name, seconds):
    await asyncio.sleep(seconds); return name

async def main():
    ttft, total = await timed_stream()
    print(f"streaming: first token after {ttft * 1000:.0f} ms, full answer after {total * 1000:.0f} ms")
    print(f"  without streaming the user would stare at a blank screen for {total * 1000:.0f} ms")

    jobs = [("classify intent", 0.25), ("retrieve docs", 0.30), ("load user profile", 0.20)]
    t = time.perf_counter()
    for name, s in jobs:
        await call(name, s)
    seq = time.perf_counter() - t
    t = time.perf_counter()
    await asyncio.gather(*(call(n, s) for n, s in jobs))
    par = time.perf_counter() - t
    print(f"3 independent steps: sequential {seq * 1000:.0f} ms, parallel {par * 1000:.0f} ms")

asyncio.run(main())`, caption: 'Output: first token after about 300 ms and the full answer after about 1,108 ms; three independent steps take about 751 ms in sequence and about 301 ms in parallel. Model calls are simulated with asyncio.sleep, so the timings are real but no API is called.' },
    details: [
      'Longer prompts increase time to first token; prompt caching can reduce it for repeated long prefixes.',
      'Only parallelise steps that truly do not depend on each other, and watch rate limits when you do.',
      'Set timeouts so one slow dependency cannot hold the whole request.',
    ],
    myths: [
      ['"Streaming makes the model faster."', 'Total generation time is similar; streaming shows progress sooner.'],
      ['"Average latency is enough."', 'A good average can hide a slow p95 that many users experience.'],
    ],
    recap: ['TTFT and total time are different.', 'Stream long answers.', 'Run independent steps in parallel.'],
    quiz: [
      Q('What does streaming mainly improve?', ['Total cost', 'How soon the user sees the first part of the answer', 'Model accuracy', 'Token count'], 1, 'Streaming shows tokens as they are generated, cutting the visible wait.'),
      Q('Three independent steps take 250, 300 and 200 ms. Run in parallel, about how long is the wait?', ['750 ms', '300 ms', '200 ms', '50 ms'], 1, 'In parallel, the wait is roughly the slowest step.'),
    ],
    refs: ['claude-streaming', 'claude-reduce-latency', 'py-asyncio'],
  },
  {
    id: 'p13-5-throughput', minutes: 9, level: 'Intermediate',
    summary: 'Throughput is how many requests a system completes per second. Raising concurrency increases throughput until a limit (provider slots, rate limits or GPUs) is reached; beyond that, requests only wait longer.',
    keywords: ['throughput', 'concurrency', 'rate limits', 'semaphore', 'saturation', 'queueing'],
    goals: ['Define throughput and how it differs from latency', 'Find the concurrency at which a system saturates', 'Use a client-side concurrency limit', 'Recognise when extra concurrency only adds waiting'],
    what: '**Throughput** is completed requests (or tokens) per second; **latency** is how long each one takes. With a fixed latency, more **concurrent** requests mean more throughput, until a **limit** is reached: the provider\'s **rate limits** (requests or tokens per minute), the number of requests a server or GPU can work on at once, or your own connection pool. Past that point the system is **saturated**: throughput stops growing and extra requests just **queue**, so latency rises. A **client-side concurrency limit**, for example an `asyncio.Semaphore`, keeps your app near the best point and avoids flooding a provider with requests that will be rejected or delayed.',
    why: 'Batch jobs and busy services need throughput, but blindly adding parallel requests leads to rate-limit errors and slow responses. Knowing the saturation point lets you size workers and limits correctly.',
    analogy: 'Checkout lanes in a shop: opening more lanes serves more customers per minute, but if there are only 8 cashiers, sending 32 queues to 8 tills just makes everyone wait longer.',
    steps: [
      S('Below the limit', 'SCALE', 'Each call takes 200 ms. Raising concurrency from 1 to 8 raises throughput from 5 to about 40 requests per second, with latency unchanged.', {
        ents: {
          b: bars(0, 0, [{ l: 'c=1', v: 5, vl: '5.0', c: 'b' }, { l: 'c=2', v: 10, vl: '10.0', c: 'b' }, { l: 'c=4', v: 20, vl: '20.0', c: 'b' }, { l: 'c=8', v: 39.9, vl: '39.9', c: 'g' }], { title: 'throughput, requests per second', max: 45 }),
        },
      }, { hud: [['p50', '200 ms']] }),
      S('The limit', 'LIMIT', 'The simulated provider handles at most 8 calls at once. Requests beyond that wait for a free slot.', {
        ents: {
          b: null,
          q: que(...xy(-260, 0), { label: 'waiting requests', color: 'orange' }),
          s: gpu(...xy(220, 0), { label: '8 slots busy', color: 'purple' }),
        },
        links: { qs: ln('q', 's') },
      }, { hud: [['Slots', '8']], events: [pk('qs', 'next free slot', { c: 'request' })] }),
      S('Saturated', 'SATURATED', 'At concurrency 16 and 32, throughput stays at about 40 per second, but latency doubles and then quadruples.', {
        ents: {
          q: null, s: null,
          k: tbl(0, 0, ['concurrency', 'throughput', 'p50 latency'], [['8', '39.9 req/s', '200 ms'], ['16', '39.9 req/s', '401 ms'], ['32', '39.9 req/s', '802 ms']], { title: 'past the limit (sample output)', hl: { r: 2 } }),
        },
      }, { hud: [['Extra', 'only waiting']] }),
      S('Set limits', 'LIMITS', 'Size your client-side limit to the real capacity and read your provider\'s rate limits for requests and tokens per minute.', {
        ents: {
          k: null,
          c: card(0, 0, 'Throughput checklist', ['measure throughput and latency together', 'find the saturation point', 'cap concurrency just below it', 'respect requests and tokens per minute', 'retry 429 responses with back-off'], { tone: 'dark' }),
        },
      }, { hud: [['Best', 'c = 8']] }),
    ],
    examples: [
      'Labelling 100,000 documents with a worker pool capped at the provider\'s rate limit.',
      'A load test that finds a self-hosted model saturates at 24 concurrent requests.',
      'An API that returns 429 and asks clients to back off when it is full.',
    ],
    code: { lang: 'python', title: 'throughput and latency as concurrency grows', src: `
# Throughput: how many requests per second you complete. More concurrency helps until a limit is hit,
# then requests only queue up. The "API" below is simulated: 0.2 s per call, at most 8 calls in flight.
import asyncio, time

API_SLOTS = None

async def model_call():
    async with API_SLOTS:                 # the provider (or your GPU) can only work on 8 at once
        await asyncio.sleep(0.2)

async def run(concurrency, total=96):
    sem = asyncio.Semaphore(concurrency)  # your client-side concurrency limit
    latencies = []
    async def one():
        async with sem:
            t = time.perf_counter()
            await model_call()
            latencies.append(time.perf_counter() - t)
    start = time.perf_counter()
    await asyncio.gather(*(one() for _ in range(total)))
    elapsed = time.perf_counter() - start
    latencies.sort()
    return total / elapsed, latencies[len(latencies) // 2], latencies[int(len(latencies) * 0.95)]

async def main():
    global API_SLOTS
    API_SLOTS = asyncio.Semaphore(8)
    print("concurrency  throughput   p50 latency  p95 latency")
    for c in (1, 2, 4, 8, 16, 32):
        rps, p50, p95 = await run(c)
        print(f"{c:>11}  {rps:6.1f} req/s  {p50 * 1000:7.0f} ms   {p95 * 1000:7.0f} ms")

asyncio.run(main())`, caption: 'Output: throughput rises from 5.0 to 39.9 requests per second as concurrency goes from 1 to 8, then stays at 39.9 while p50 latency grows to 401 ms and 802 ms. The provider is simulated as 8 slots of 200 ms each.' },
    details: [
      'Little\'s law links the numbers: requests in flight = throughput times latency (8 = 40 per second times 0.2 s).',
      'Token-based rate limits mean long prompts reduce how many requests per minute you can send.',
      'For self-hosted models, GPU batching raises throughput; the GPU utilisation lesson covers this.',
    ],
    myths: [
      ['"More parallel requests always means faster jobs."', 'Only up to the capacity limit; after that they just wait.'],
      ['"Throughput and latency are the same thing."', 'Throughput is how many per second; latency is how long each takes.'],
    ],
    recap: ['Throughput rises with concurrency until a limit.', 'Past saturation, latency grows instead.', 'Cap concurrency near capacity.'],
    quiz: [
      Q('Throughput stays flat as concurrency doubles, but latency doubles. What does this show?', ['The system is saturated', 'The model got smarter', 'Throughput is broken', 'Latency is measured wrongly'], 0, 'Extra requests only wait for capacity, so they take longer without increasing completions.'),
      Q('What does an asyncio.Semaphore do in this context?', ['Encrypts requests', 'Limits how many requests run at once', 'Caches answers', 'Counts tokens'], 1, 'It allows at most N tasks into the guarded section at the same time.'),
    ],
    refs: ['claude-rate-limits', 'py-asyncio', 'sre-monitoring'],
  },
  {
    id: 'p13-5-batch-processing', minutes: 10, level: 'Intermediate', status: 'evolving',
    summary: 'Batch processing sends large numbers of requests that do not need an immediate answer as one asynchronous job. The Claude Message Batches API processes them within 24 hours at a 50% discount, and you match results back by custom_id.',
    keywords: ['batch processing', 'Message Batches API', 'custom_id', 'asynchronous', 'cost', 'retries'],
    goals: ['Decide when work can be batched', 'Build batch requests with stable custom_ids', 'Stay within batch size limits', 'Map results back and retry failures'],
    what: 'Many AI jobs do not need an answer in seconds: labelling a backlog of tickets, summarising documents overnight, running evaluations. **Batch processing** submits them as one **asynchronous job**. With the Claude **Message Batches API**, each request has a **custom_id** (1 to 64 letters, digits, hyphens or underscores) and normal Messages **params**. A batch can hold up to **100,000 requests or 256 MB**, whichever comes first. Most batches finish within an hour; results are available when all requests finish or after **24 hours**, and are kept for **29 days**. Each result has a type such as **succeeded**, **errored**, **canceled** or **expired**, and results can come back in any order, so you **match them by custom_id**. Batch pricing on the pricing page is **50% off** both input and output tokens.',
    why: 'For offline work, paying full price for instant answers you do not need wastes money, and sending thousands of single requests runs into rate limits. Batches are cheaper and simpler to manage.',
    analogy: 'Dropping a bag of laundry at a service: you hand it all over at once with a ticket, collect it later, and pay less than for express service.',
    steps: [
      S('Build requests', 'BUILD', '2,500 tickets become 2,500 typed requests. Each custom_id is the ticket ID, so results can be matched back later.', {
        ents: {
          d: db(...xy(-340, 0), { label: '2,500 tickets', color: 'blue' }),
          r: doc(...xy(0, 0), { label: 'requests (custom_id + params)', color: 'orange' }),
        },
        links: { dr: ln('d', 'r') },
      }, { hud: [['Requests', '2,500']], events: [pk('dr', 'ticket-00001 ...', { c: 'request' })] }),
      S('Submit a batch', 'SUBMIT', 'They fit in one batch (about 0.65 MB, far below the limits). The API returns a batch ID with status in_progress.', {
        ents: {
          a: bot(...xy(320, 0), { label: 'Message Batches API', color: 'purple' }),
        },
        links: { ra: ln('r', 'a') },
      }, { hud: [['Status', 'in_progress']], events: [pk('ra', 'create batch', { c: 'request' })] }),
      S('Collect results', 'RESULTS', 'When the batch ends, each result is matched by custom_id. In the simulated run, 2,497 succeeded and 3 errored and go into a retry list.', {
        ents: {
          d: null, r: null, a: null,
          k: tbl(0, 0, ['custom_id', 'result', 'action'], [['ticket-00001', 'succeeded: bug', 'store label'], ['...', '...', '...'], ['ticket-02498', 'errored', 'retry'], ['ticket-02499', 'errored', 'retry'], ['ticket-02500', 'errored', 'retry']], { title: 'results matched by custom_id (simulated)', hl: { r: 2 } }),
        },
      }, { hud: [['Succeeded', '2,497']] }),
      S('Cost', 'COST', 'Batch tokens cost half the standard price. For this small job that is about $0.0063 instead of $0.0125; at scale it is a large saving.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'standard', v: 0.0125, vl: '$0.0125', c: 'o' }, { l: 'batch (50% off)', v: 0.00625, vl: '$0.0063', c: 'g' }], { title: 'estimated cost for 2,500 labels', max: 0.014 }),
        },
      }, { hud: [['Discount', '50%']] }),
    ],
    examples: [
      'Nightly summaries of all support conversations from the previous day.',
      'Running a 5,000-case evaluation suite against a new prompt.',
      'Classifying a product catalogue before a launch.',
    ],
    code: { lang: 'python', title: 'typed batch requests with the anthropic SDK', src: `
# Batch processing with the Claude Message Batches API: build typed requests with stable custom_ids,
# split into batches within the limits, and map results back by custom_id.
# Submitting needs an API key; without one this runs the offline parts and simulates the results.
import os, re, json
import anthropic
from anthropic.types.message_create_params import MessageCreateParamsNonStreaming
from anthropic.types.messages.batch_create_params import Request

MAX_REQUESTS = 100_000          # per batch, from the batch processing docs (also a 256 MB size limit)
tickets = {f"ticket-{i:05d}": f"Customer message number {i}: the app crashes on export." for i in range(1, 2501)}

requests = [
    Request(custom_id=tid, params=MessageCreateParamsNonStreaming(
        model="claude-haiku-5-5", max_tokens=50,
        messages=[{"role": "user", "content": f"Label this ticket as bug, billing or other. Reply with one word.\\n\\n{text}"}]))
    for tid, text in tickets.items()
]
assert all(re.fullmatch(r"[a-zA-Z0-9_-]{1,64}", r["custom_id"]) for r in requests)
batches = [requests[i:i + MAX_REQUESTS] for i in range(0, len(requests), MAX_REQUESTS)]
size_mb = len(json.dumps(requests).encode()) / 1e6
print(f"{len(requests)} requests in {len(batches)} batch(es), about {size_mb:.2f} MB")

if os.environ.get("ANTHROPIC_API_KEY"):
    client = anthropic.Anthropic()
    batch = client.messages.batches.create(requests=batches[0])
    print("created", batch.id, batch.processing_status)   # poll later, then read client.messages.batches.results(batch.id)
else:
    # Simulated results in the documented shape: each has custom_id and a result type.
    results = [{"custom_id": r["custom_id"], "result": {"type": "succeeded", "label": "bug"}} for r in requests[:-3]]
    results += [{"custom_id": r["custom_id"], "result": {"type": "errored"}} for r in requests[-3:]]
    labels = {x["custom_id"]: x["result"].get("label") for x in results if x["result"]["type"] == "succeeded"}
    retry = [x["custom_id"] for x in results if x["result"]["type"] != "succeeded"]
    print(f"simulated results: {len(labels)} succeeded, {len(retry)} to retry: {retry}")

per_call_in, per_call_out = 40, 2      # rough token counts per ticket for this prompt
std = len(requests) * (per_call_in * 0.10 + per_call_out * 0.50) / 1e6
print(f"estimated cost: standard \${std:.4f}, batch (50% off) \${std / 2:.4f}")`, caption: 'Output: 2,500 requests in 1 batch of about 0.65 MB, simulated results with 2,497 succeeded and 3 to retry, and the standard versus batch cost estimate. With ANTHROPIC_API_KEY set it calls client.messages.batches.create for real; this run had no key, so results were simulated. Request types from anthropic 2.19.0. Limits and prices from the Claude docs on 2026-12-09.' },
    details: [
      'Make custom_ids meaningful (for example your record ID) so results can be joined without extra lookups.',
      'Batches expire if not finished within 24 hours; expired requests can be resubmitted.',
      'Prompt caching can be combined with batches when many requests share a long prefix.',
    ],
    myths: [
      ['"Batches return results in the order sent."', 'Results can be in any order; always match by custom_id.'],
      ['"Batching is only about cost."', 'It also avoids managing thousands of concurrent calls and their rate limits.'],
    ],
    recap: ['Batch work that can wait.', 'Use stable custom_ids and match on them.', 'Retry errored and expired requests.'],
    quiz: [
      Q('How do you know which result belongs to which input?', ['By position in the list', 'By the custom_id you set on each request', 'By timestamp', 'By token count'], 1, 'Results can be returned in any order, so the custom_id is the link.'),
      Q('Which job suits the Batches API best?', ['A live chat reply', 'Labelling 50,000 archived tickets overnight', 'Autocomplete while typing', 'A voice assistant'], 1, 'Batch work can wait for results, so it qualifies for the lower batch price.'),
    ],
    refs: ['claude-batch', 'claude-pricing', 'claude-rate-limits'],
  },
  {
    id: 'p13-5-caching', minutes: 10, level: 'Intermediate',
    summary: 'Caching reuses earlier work: exact response caches return stored answers for repeated requests, semantic caches also match reworded ones, and prompt caching reuses a processed prompt prefix. Each saves time and money but needs careful keys, TTLs and thresholds.',
    keywords: ['caching', 'response cache', 'semantic cache', 'prompt caching', 'TTL', 'cache key', 'false hits'],
    goals: ['Build an exact-match cache with a safe key', 'Expire entries with a TTL', 'Understand semantic caching and its risks', 'Know when prompt caching applies'],
    what: 'Three kinds of caching help AI apps. An **exact response cache** stores answers under a **key**; the key must include everything that changes the answer: the **normalised question**, the **model** and the **prompt version** (and the user, if answers are personal). A **TTL** (time to live) expires entries so answers do not go stale. A **semantic cache** also returns stored answers for questions that are **similar enough** (above a similarity threshold), catching rewordings, but it can return a **wrong answer** for a question that looks similar and means something different. **Prompt caching** is different: the provider reuses the processed **prompt prefix** (for example a long system prompt), lowering cost and time to first token while still generating a fresh answer.',
    why: 'Many apps see the same questions again and again. A cache hit costs almost nothing and returns instantly, but a careless cache serves stale or wrong answers to real users.',
    analogy: 'A help desk\'s list of frequent answers: copying a stored answer is fast, but only if the question really is the same one, and the list must be updated when policies change.',
    steps: [
      S('Exact hit', 'EXACT', 'The first question calls the model. The same question in different case and punctuation normalises to the same key and is an exact hit.', {
        ents: {
          u: usr(...xy(-380, 0), { label: 'user', color: 'blue' }),
          c: db(...xy(-60, 0), { label: 'cache', color: 'teal' }),
          m: bot(...xy(300, 0), { label: 'model', color: 'purple' }),
        },
        links: { uc: ln('u', 'c'), cm: ln('c', 'm') },
      }, { hud: [['Model calls', '1']], events: [pk('uc', 'reset my password?', { c: 'request' }), pk('cm', 'miss: call model', { c: 'request' }), pk('uc', 'how do I reset my password: hit', { c: 'message' })] }),
      S('Semantic hit', 'SEMANTIC', '"How can I reset my password?" has similarity 0.83 with the stored question, above the 0.8 threshold, so it reuses the answer correctly.', {
        ents: {},
      }, { hud: [['Similarity', '0.83']], events: [pk('uc', 'reworded: semantic hit', { c: 'message' })] }),
      S('A false hit', 'RISK', '"How do I reset my email?" also scores 0.83 and gets the password answer. Similar words, different meaning: a wrong answer.', {
        ents: {
          u: null, c: null, m: null,
          k: tbl(0, 0, ['question', 'result'], [['How do I reset my password?', 'model call'], ['how do I reset my password', 'exact hit'], ['How can I reset my password?', 'semantic hit (0.83)'], ['How do I delete my account?', 'model call'], ['How do I reset my email?', 'semantic hit (0.83): WRONG'], ['reset my password, 2 hours later', 'model call (TTL expired)']], { title: 'cache log (sample output)', hl: { r: 4 } }),
        },
      }, { hud: [['False hits', '1']] }),
      S('Choose the right cache', 'CHOOSE', 'Exact caches are safe with good keys. Semantic caches need tuned thresholds and checks. Prompt caching is safe because the answer is still generated fresh.', {
        ents: {
          k: null,
          c: card(0, 0, 'Caching rules', ['key: question + model + prompt version (+ user)', 'TTL so answers expire', 'semantic: high threshold, test on near-misses', 'never share personal answers across users', 'prompt caching for long, repeated prefixes'], { tone: 'dark' }),
        },
      }, { hud: [['Model calls', '4 of 7']] }),
    ],
    examples: [
      'An FAQ bot that serves 40% of questions from an exact cache in Redis.',
      'Prompt caching a 20-page product manual used as context in every request.',
      'Caching embeddings of documents so re-indexing only embeds changed chunks.',
    ],
    code: { lang: 'python', title: 'exact and semantic caches with TTL', src: `
# Caching for AI apps: an exact-match response cache with normalised keys and a TTL,
# plus a semantic cache that also matches reworded questions above a similarity threshold.
import hashlib, math, re, time
from collections import Counter

def normalise(q): return " ".join(re.findall(r"[a-z0-9]+", q.lower()))

class ExactCache:
    def __init__(self, ttl): self.ttl, self.store = ttl, {}
    def key(self, model, prompt_version, q):           # everything that changes the answer goes in the key
        return hashlib.sha256(f"{model}|{prompt_version}|{normalise(q)}".encode()).hexdigest()
    def get(self, k, now):
        hit = self.store.get(k)
        return hit[1] if hit and now - hit[0] < self.ttl else None
    def put(self, k, v, now): self.store[k] = (now, v)

def vec(q): return Counter(normalise(q).split())
def cosine(a, b):
    dot = sum(a[w] * b[w] for w in a)
    return dot / (math.sqrt(sum(v * v for v in a.values())) * math.sqrt(sum(v * v for v in b.values())))

cache, semantic, calls = ExactCache(ttl=3600), [], 0
def answer(q, now, threshold=0.8):
    global calls
    k = cache.key("claude-haiku-5-5", "faq@v3", q)
    if (hit := cache.get(k, now)) is not None:
        return hit, "exact hit"
    for t, v, a in semantic:
        if now - t < cache.ttl and cosine(vec(q), v) >= threshold:
            return a, f"semantic hit ({cosine(vec(q), v):.2f})"
    calls += 1
    a = f"answer to '{normalise(q)}'"                    # stands in for a model call
    cache.put(k, a, now); semantic.append((now, vec(q), a))
    return a, "model call"

t0 = time.time()
for q, dt in [("How do I reset my password?", 0), ("how do I reset my password", 5),
              ("How can I reset my password?", 10), ("What are your opening hours?", 20),
              ("How do I delete my account?", 30), ("How do I reset my email?", 40),
              ("How do I reset my password?", 7200)]:
    a, how = answer(q, t0 + dt)
    wrong = "  WRONG ANSWER: " + a if "password" in a and "password" not in q else ""
    print(f"t+{dt:>5}s  {q:32} -> {how}{wrong}")
print(f"model calls: {calls} of 7 requests")`, caption: 'Output: an exact hit, a correct semantic hit (0.83), a wrong semantic hit for "reset my email" (also 0.83), and a model call after the TTL expired; 4 model calls for 7 requests. Similarity uses simple word counts to keep the example small; real semantic caches use embeddings and still need threshold testing.' },
    details: [
      'Invalidate cached answers when the prompt, model or source documents change, by including their versions in the key.',
      'Store cached answers in a shared store such as Redis so every server instance benefits.',
      'Prompt caching works on prefixes: put stable content first and changing content (like the user question) last.',
    ],
    myths: [
      ['"A semantic cache is a free speed-up."', 'It can serve wrong answers to similar-looking questions; test thresholds carefully.'],
      ['"Prompt caching returns old answers."', 'It reuses the processed prompt, not the answer; the model still generates a new response.'],
    ],
    recap: ['Exact caches need complete keys and TTLs.', 'Semantic caches risk false hits.', 'Prompt caching reuses prefixes, not answers.'],
    quiz: [
      Q('Why include the prompt version in a response cache key?', ['To make keys longer', 'So answers from an old prompt are not served after the prompt changes', 'It is required by Redis', 'To save memory'], 1, 'A new prompt can produce different answers, so old entries must not match.'),
      Q('What is the main risk of a semantic cache?', ['It is slow', 'It may return an answer for a similar-looking but different question', 'It uses too many tokens', 'It cannot expire entries'], 1, 'Similar wording does not guarantee the same meaning.'),
    ],
    refs: ['claude-prompt-caching', 'redis-expire', 'redis-docs'],
  },
  {
    id: 'p13-5-token-optimization', minutes: 9, level: 'Intermediate',
    summary: 'Token optimisation sends fewer tokens without losing quality: trim long conversation history to a budget with a short summary, include only relevant retrieved text, and cap output length.',
    keywords: ['token optimisation', 'context window', 'history trimming', 'summarisation', 'max_tokens', 'retrieval'],
    goals: ['Keep conversation history within a token budget', 'Summarise older turns instead of resending them', 'Send only relevant context', 'Cap output with max_tokens'],
    what: 'Every token sent and generated costs money and time. Three habits cut tokens the most. **Trim history**: a chat app that resends the whole conversation grows with every turn; keep the most recent turns that fit a **token budget**, and replace older ones with a short **summary**. **Send only relevant context**: retrieve the passages that match the question instead of attaching whole documents. **Cap output**: set `max_tokens` per feature and ask for concise answers, because output tokens cost more and take longer than input. Measure before and after with real token counts (for example the provider\'s token counting endpoint), and rerun evaluations, because aggressive trimming can remove information the model needs.',
    why: 'Token use grows quietly as conversations get longer and prompts gather extras. Trimming often cuts input by more than half with no visible quality loss, which lowers cost and latency together.',
    analogy: 'Briefing a colleague who joins a long meeting: you give a two-line summary and the last few points, not a transcript of the whole morning.',
    steps: [
      S('Before', 'BEFORE', 'Turn 31 of a chat resends 60 earlier messages and three full help documents: about 5,400 input tokens for one short question.', {
        ents: {
          k: toks(0, 0, [{ t: 'system prompt', c: 'k' }, { t: '60 history messages', c: 'r' }, { t: 'billing-faq (whole)', c: 'o' }, { t: 'keyboard-shortcuts (whole)', c: 'o' }, { t: 'sync-troubleshooting', c: 'g' }, { t: 'question', c: 'b' }], { title: 'input before (about 5,393 tokens)', maxW: 1 }),
        },
      }, { hud: [['Input', '5,393']] }),
      S('Trim history', 'HISTORY', 'Only the 8 most recent messages fit the 600-token history budget. A one-line summary of the rest is folded into the first kept turn.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'history before', v: 60, vl: '60 msgs', c: 'r' }, { l: 'history after', v: 8, vl: '8 + summary', c: 'g' }], { title: 'conversation history', max: 65 }),
        },
      }, { hud: [['Budget', '600 tokens']] }),
      S('Relevant context only', 'CONTEXT', 'Only the sync article is relevant to a sync question, so the other two documents are dropped.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'system prompt', c: 'k' }, { t: 'summary + 8 recent', c: 'g' }, { t: 'sync-troubleshooting', c: 'g' }, { t: 'question', c: 'b' }], { title: 'input after (about 691 tokens)', maxW: 1 }),
        },
      }, { hud: [['Input', '691']] }),
      S('Result', 'RESULT', 'Input falls by 87%. Lowering max_tokens from 1,024 to 300 also cuts the longest possible answer by about 71%.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'input before', v: 5393, vl: '5,393', c: 'r' }, { l: 'input after', v: 691, vl: '691', c: 'g' }], { title: 'estimated input tokens per call', max: 5600 }),
        },
      }, { hud: [['Saved', '87%']] }),
    ],
    examples: [
      'A support chat that summarises every 20 turns into a short running summary.',
      'A RAG app that sends the top 3 chunks instead of whole PDFs.',
      'Setting max_tokens to 50 for a classification feature that answers with one word.',
    ],
    code: { lang: 'python', title: 'history budget, relevant context and output cap', src: `
# Token optimisation: keep the conversation within a token budget, send only the retrieved text that matters,
# and cap output. Token counts use a rough estimate (about 4 characters per token for English);
# use the provider's token counting endpoint for exact numbers.
def est_tokens(text): return max(1, len(text) // 4)

SYSTEM = "You are a support assistant for Acme Notes. Answer briefly and cite the help article you used."
history = []
for i in range(1, 31):
    history.append({"role": "user", "content": f"Question {i}: " + "details about my notebook sync problem " * 6})
    history.append({"role": "assistant", "content": f"Answer {i}: " + "steps to check the sync settings and retry " * 8})

def fit_history(msgs, budget):
    kept, used = [], 0
    for m in reversed(msgs):                       # keep the most recent turns that fit
        t = est_tokens(m["content"])
        if used + t > budget: break
        kept.append(m); used += t
    kept.reverse()
    if kept and kept[0]["role"] == "assistant": kept = kept[1:]   # conversations must start with a user turn
    note = (f"(Summary of {len(msgs) - len(kept)} earlier messages: user has a sync problem; "
            "basic checks already tried.)\\n\\n")
    kept[0] = {"role": "user", "content": note + kept[0]["content"]}   # fold the summary into the first kept turn
    return kept

DOCS = {"sync-troubleshooting": "Open Settings, choose Sync, sign out and in again. " * 3,
        "billing-faq": "Plans renew monthly. Refunds within 30 days. " * 40,
        "keyboard-shortcuts": "Ctrl+N creates a note. Ctrl+F searches. " * 40}
question = "Sync still fails after signing in again. What next?"

before = est_tokens(SYSTEM) + sum(est_tokens(m["content"]) for m in history) + sum(map(est_tokens, DOCS.values())) + est_tokens(question)
trimmed = fit_history(history, budget=600)
relevant = {k: v for k, v in DOCS.items() if "sync" in k}         # stands in for retrieval with a relevance cut-off
after = est_tokens(SYSTEM) + sum(est_tokens(m["content"]) for m in trimmed) + sum(map(est_tokens, relevant.values())) + est_tokens(question)

print(f"input tokens per call: before {before:,}, after {after:,} ({1 - after / before:.0%} fewer)")
print(f"history: {len(history)} messages -> {len(trimmed)} recent, with a one-line summary of the rest")
print(f"documents: {len(DOCS)} -> {len(relevant)}")
print("max_tokens 1024 -> 300: the longest possible answer, and its cost, drops by about 71%")`, caption: 'Output: input falls from about 5,393 to 691 estimated tokens (87% fewer), history from 60 messages to 8 recent ones with a summary, and documents from 3 to 1. Token counts are rough estimates (about 4 characters per token); use the token counting endpoint for exact numbers. The summary is fixed text here; in practice a model writes it.' },
    details: [
      'Keep the beginning of the conversation that sets goals or constraints, not just the latest turns.',
      'Context editing and server-side tools can clear old tool results automatically in long agent sessions.',
      'Check quality after trimming; some tasks need older details that a summary drops.',
    ],
    myths: [
      ['"More context always gives better answers."', 'Irrelevant context costs tokens and can distract the model.'],
      ['"max_tokens makes answers shorter."', 'It only cuts answers off. Ask for concise answers in the prompt as well.'],
    ],
    recap: ['Budget history; summarise the rest.', 'Send only relevant context.', 'Cap outputs and ask for brevity.'],
    quiz: [
      Q('A chat app\'s cost per message keeps rising during long conversations. Likely cause?', ['The model is getting slower', 'The whole history is resent on every turn', 'Caching is on', 'The output is cached'], 1, 'Resending every earlier message makes input grow with each turn.'),
      Q('What does setting max_tokens alone do?', ['Makes answers naturally concise', 'Stops generation at that many tokens, possibly mid-sentence', 'Reduces input tokens', 'Changes the model'], 1, 'It is a hard cap; the prompt must also ask for brevity.'),
    ],
    refs: ['claude-token-counting', 'claude-context-windows', 'claude-context-editing'],
  },
  {
    id: 'p13-5-model-quantization', minutes: 10, level: 'Advanced',
    summary: 'For self-hosted models, quantisation stores weights in fewer bits (8 or 4 instead of 16), cutting memory so a model fits on smaller or fewer GPUs. Quality can drop, especially at very low bits, so measure it before deploying.',
    keywords: ['quantisation', 'INT8', 'INT4', 'memory', 'self-hosting', 'accuracy', 'GPTQ', 'AWQ'],
    goals: ['Estimate weight memory at different precisions', 'Explain the memory and quality trade-off', 'Measure accuracy after quantisation', 'Know common quantisation methods'],
    what: 'A model\'s weights are usually stored in 16-bit formats (FP16 or BF16): **2 bytes per parameter**, so an 8-billion-parameter model needs about **16 GB** just for weights. **Quantisation** stores them with fewer bits: **INT8** (about 8 GB) or **INT4** (about 4 GB). Each group of weights shares a **scale**, and values are rounded to the nearest level, which adds a small error. Less memory means the model fits on a smaller GPU, leaves more room for the **KV cache** (more concurrent users), and often speeds up generation, which is limited by reading weights from memory. Quality usually holds well at 8 bits and can drop at 4 bits or below, depending on the method (for example **GPTQ** or **AWQ**). This lesson applies to models you host; API providers handle this themselves.',
    why: 'GPU memory is often the main cost of self-hosting. Quantisation can halve or quarter it, but only an evaluation tells you whether the quality loss is acceptable for your task.',
    analogy: 'Saving photos at a lower quality setting: files get much smaller and most photos look the same, but push it too far and you see blocky artefacts.',
    steps: [
      S('Memory per precision', 'MEMORY', 'Weights for an 8B model: 16 GB at 16-bit, 8 GB at INT8, 4 GB at INT4. The KV cache and activations need memory on top of this.', {
        ents: {
          b: bars(0, 0, [{ l: 'FP16 / BF16', v: 16, vl: '16 GB', c: 'r' }, { l: 'INT8', v: 8, vl: '8 GB', c: 'o' }, { l: 'INT4', v: 4, vl: '4 GB', c: 'g' }], { title: '8B-parameter model, weights only', max: 18 }),
        },
      }, { hud: [['FP16', '2 bytes/param']] }),
      S('Quantise weights', 'ROUND', 'Each column of weights gets a scale, and every weight is rounded to one of the available levels. Fewer bits mean fewer levels and a larger rounding error.', {
        ents: {
          b: null,
          w: blk(...xy(-300, 0), { label: '16-bit weights', color: 'blue' }),
          q: blk(...xy(240, 0), { label: 'INT8 / INT4 + scales', color: 'green' }),
        },
        links: { wq: ln('w', 'q') },
      }, { hud: [['Levels', '255 / 15']], events: [pk('wq', 'scale and round', { c: 'request' })] }),
      S('Measure quality', 'MEASURE', 'A small digits classifier: INT8 keeps 0.980 accuracy, INT4 drops slightly to 0.972, and INT2 collapses to 0.467.', {
        ents: {
          w: null, q: null,
          k: tbl(0, 0, ['precision', 'accuracy', 'mean weight error'], [['full', '0.980', '0'], ['INT8', '0.980', '0.6%'], ['INT4', '0.972', '11.1%'], ['INT2', '0.467', '74.7%']], { title: 'accuracy after quantisation (sample output)', hl: { r: 3 } }),
        },
      }, { hud: [['INT2', 'unusable']] }),
      S('Deploy carefully', 'DEPLOY', 'Pick the smallest precision that passes your evaluation suite, then load-test memory and speed on the real GPU.', {
        ents: {
          k: null,
          c: card(0, 0, 'Quantisation checklist', ['estimate memory: weights + KV cache', 'try INT8 first, then INT4', 'use a proven method (GPTQ, AWQ)', 'run the full evaluation suite', 'load-test throughput on target GPU'], { tone: 'dark' }),
        },
      }, { hud: [['Rule', 'measure, then ship']] }),
    ],
    examples: [
      'Serving an 8B model in INT4 on a single consumer GPU.',
      'Using INT8 to fit a larger model on the same server and improve answer quality.',
      'Rejecting a 3-bit version after it failed the evaluation suite on maths questions.',
    ],
    code: { lang: 'python', title: 'memory estimate and accuracy after quantising weights', src: `
# Model quantisation for serving: estimate weight memory at each precision, then check accuracy
# after quantising a trained model's weights. Always measure quality before deploying a quantised model.
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier

params = 8e9                                         # an 8-billion-parameter model
for name, bits in [("FP16/BF16", 16), ("INT8", 8), ("INT4", 4)]:
    print(f"{name:9} weights: {params * bits / 8 / 1e9:5.1f} GB")

X, y = load_digits(return_X_y=True); X = X / 16
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)
mlp = MLPClassifier(hidden_layer_sizes=(64,), max_iter=600, random_state=0).fit(Xtr, ytr)
base = mlp.score(Xte, yte)

def quantise(w, bits):                               # symmetric, one scale per output column
    qmax = 2 ** (bits - 1) - 1
    scale = np.abs(w).max(axis=0, keepdims=True) / qmax
    return np.round(w / scale).clip(-qmax, qmax) * scale

original = [w.copy() for w in mlp.coefs_]
for bits in (8, 4, 2):
    mlp.coefs_ = [quantise(w, bits) for w in original]
    err = np.mean([np.abs(q - w).mean() / np.abs(w).mean() for q, w in zip(mlp.coefs_, original)])
    print(f"INT{bits}: accuracy {mlp.score(Xte, yte):.3f} (full precision {base:.3f}), mean weight error {err:.1%}")
mlp.coefs_ = original`, caption: 'Output: 16.0, 8.0 and 4.0 GB for an 8B model at 16, 8 and 4 bits; a digits classifier keeps 0.980 accuracy at INT8, 0.972 at INT4 and drops to 0.467 at INT2. The quantisation here is simple per-column rounding to show the effect; production methods such as GPTQ and AWQ reduce the error further. Tested with scikit-learn 1.9.1.' },
    details: [
      'Large language models are more sensitive to quantisation in some layers than others; good methods treat outlier weights specially.',
      'Quantising the KV cache is a separate choice that saves memory for long contexts.',
      'See the earlier Phase 10 lessons on quantisation for how the rounding works in detail.',
    ],
    myths: [
      ['"4-bit is always good enough."', 'It depends on the model, method and task; only an evaluation can tell.'],
      ['"Quantisation only saves memory."', 'It often speeds up generation too, because less data is read per token.'],
    ],
    recap: ['Fewer bits, less memory.', 'Quality drops faster at very low bits.', 'Evaluate before deploying.'],
    quiz: [
      Q('About how much memory do the weights of an 8B-parameter model need at 16-bit?', ['8 GB', '16 GB', '32 GB', '4 GB'], 1, '8 billion parameters times 2 bytes is about 16 GB.'),
      Q('What should decide whether a quantised model can be deployed?', ['Its file size', 'Results on your evaluation suite', 'The number of layers', 'The GPU brand'], 1, 'Only measured quality on your tasks shows whether the loss is acceptable.'),
    ],
    refs: ['hf-quantization', 'gptq-paper', 'awq-paper', 'llm-int8-paper'],
  },
  {
    id: 'p13-5-model-routing', minutes: 10, level: 'Intermediate', status: 'evolving',
    summary: 'Cost-aware routing uses a cascade: a small, cheap model answers first and only low-confidence requests are escalated to a larger model. Tuning the confidence threshold trades cost against accuracy.',
    keywords: ['model routing', 'cascade', 'confidence threshold', 'cost-quality trade-off', 'escalation', 'FrugalGPT'],
    goals: ['Explain a small-to-large model cascade', 'Use confidence to decide escalation', 'Sweep thresholds to see the trade-off', 'Pick an operating point with evaluations'],
    what: 'The architecture lesson on model routing chose a model by request type. This lesson looks at routing as a **cost optimisation**. In a **cascade**, every request first goes to a **small model**. If its **confidence** (for example a self-reported score, a classifier probability or a verifier check) is below a **threshold**, the request is **escalated** to a **large model**. A low threshold escalates little and saves the most money but keeps more small-model mistakes; a high threshold escalates more and costs more. Sweeping the threshold on an evaluation set gives a **cost-quality curve**, and you choose the point that meets your quality target at the lowest cost. Research such as **FrugalGPT** and **RouteLLM** studies learned versions of this idea.',
    why: 'Most traffic is often easy. Sending everything to the largest model pays premium prices for simple answers; a well-tuned cascade can keep quality close to the large model at a fraction of the cost.',
    analogy: 'A hospital triage nurse: most visitors are handled quickly by the first person they see, and only uncertain or serious cases go to the specialist.',
    steps: [
      S('The cascade', 'CASCADE', 'Each request goes to the small model first. Confident answers are returned; uncertain ones are escalated.', {
        ents: {
          u: usr(...xy(-420, 0), { label: 'request', color: 'blue' }),
          s: bot(...xy(-120, 0), { label: 'small model', color: 'green' }),
          d: shield(...xy(150, 0), { label: 'confidence >= threshold?', color: 'yellow' }),
          l: bot(...xy(400, 150), { label: 'large model', color: 'purple' }),
        },
        links: { us: ln('u', 's'), sd: ln('s', 'd'), dl: ln('d', 'l') },
      }, { hud: [['Small cost', '0.05']], events: [pk('us', 'question', { c: 'request' }), pk('sd', 'answer + confidence', { c: 'message' }), pk('dl', 'low: escalate', { c: 'request' })] }),
      S('Sweep thresholds', 'SWEEP', 'On 10,000 simulated requests, raising the threshold raises both accuracy and cost.', {
        ents: {
          u: null, s: null, d: null, l: null,
          k: tbl(0, 0, ['strategy', 'accuracy', 'cost', 'escalated'], [['large only', '0.973', '1.000', '-'], ['small only', '0.854', '0.050', '0%'], ['threshold 0.5', '0.923', '0.123', '7.3%'], ['threshold 0.6', '0.945', '0.147', '9.7%'], ['threshold 0.7', '0.966', '0.385', '33.5%'], ['threshold 0.8', '0.983', '0.618', '56.8%']], { title: 'cost-quality trade-off (simulated)', hl: { r: 5 } }),
        },
      }, { hud: [['Requests', '10,000']] }),
      S('The curve', 'CURVE', 'Threshold 0.8 beats large-only accuracy at about 62% of its cost; 0.6 reaches 0.945 at under 15% of the cost.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'small only', v: 0.05, vl: '0.854 acc', c: 'o' }, { l: 't=0.6', v: 0.147, vl: '0.945 acc', c: 'g' }, { l: 't=0.7', v: 0.385, vl: '0.966 acc', c: 'b' }, { l: 't=0.8', v: 0.618, vl: '0.983 acc', c: 'b' }, { l: 'large only', v: 1.0, vl: '0.973 acc', c: 'r' }], { title: 'relative cost per request (label: accuracy)', max: 1.1 }),
        },
      }, { hud: [['Choose', 'by target']] }),
      S('Pick the point', 'DECIDE', 'Set a quality target first, then choose the cheapest threshold that meets it on your real evaluation set.', {
        ents: {
          b: null,
          c: card(0, 0, 'Running a cascade', ['define the quality target first', 'use a reliable confidence signal', 'tune the threshold on real eval data', 'monitor escalation rate in production', 'recheck when either model changes'], { tone: 'dark' }),
        },
      }, { hud: [['Watch', 'escalation rate']] }),
    ],
    examples: [
      'A support assistant where a small model answers FAQs and a large model handles complex cases.',
      'A code review tool that escalates only diffs touching security-sensitive files.',
      'A classifier that escalates when its top probability is under 0.7.',
    ],
    code: { lang: 'python', title: 'cascade threshold sweep', src: `
# Cost-quality routing with a cascade: try a small model first and escalate to a large model only when
# the small model's confidence is low. Sweeping the threshold shows the trade-off. Model behaviour is simulated.
import random
random.seed(5)

SMALL_COST, LARGE_COST = 0.05, 1.00          # relative cost per request
requests = []
for _ in range(10_000):
    hard = random.random() < 0.3              # 30% of traffic is hard
    small_ok = random.random() < (0.55 if hard else 0.97)
    conf = random.uniform(0.6, 1.0) if small_ok else random.uniform(0.2, 0.8)   # wrong answers tend to be less confident
    large_ok = random.random() < (0.93 if hard else 0.99)
    requests.append((small_ok, conf, large_ok))

def evaluate(threshold):
    cost = correct = escalated = 0
    for small_ok, conf, large_ok in requests:
        cost += SMALL_COST
        if conf < threshold:
            escalated += 1; cost += LARGE_COST; correct += large_ok
        else:
            correct += small_ok
    n = len(requests)
    return correct / n, cost / n, escalated / n

print("strategy                accuracy  cost/request  escalated")
large_only = sum(r[2] for r in requests) / len(requests)
print(f"large model only          {large_only:.3f}       {LARGE_COST:.3f}        -")
for t in (0.0, 0.5, 0.6, 0.7, 0.8):
    acc, cost, esc = evaluate(t)
    label = "small model only" if t == 0 else f"cascade, threshold {t}"
    print(f"{label:24}  {acc:.3f}       {cost:.3f}      {esc:5.1%}")`, caption: 'Output: large-only reaches 0.973 accuracy at cost 1.000; small-only 0.854 at 0.050; cascades range from 0.923 at 0.123 (threshold 0.5) to 0.983 at 0.618 (threshold 0.8). Model behaviour is simulated with a fixed seed: wrong small-model answers are made less confident on average, which real confidence signals only partly achieve.' },
    details: [
      'Escalated requests pay for both models and take longer, so latency rises with the escalation rate.',
      'Self-reported confidence from LLMs can be poorly calibrated; check it against labelled data.',
      'A sudden change in escalation rate is a useful monitoring signal for input drift.',
    ],
    myths: [
      ['"A cascade always loses quality."', 'With a good confidence signal it can match or beat the large model, as in this simulation at threshold 0.8.'],
      ['"Set the threshold once."', 'Traffic and models change; retune it with fresh evaluation data.'],
    ],
    recap: ['Small model first; escalate when unsure.', 'Threshold trades cost for accuracy.', 'Choose with evals; monitor escalation.'],
    quiz: [
      Q('Raising the escalation threshold usually...', ['lowers cost and accuracy', 'raises cost and accuracy', 'has no effect', 'lowers latency'], 1, 'More requests reach the large model, which costs more and fixes more mistakes.'),
      Q('What makes a cascade work well?', ['A large small model', 'A confidence signal that is low when the small model is wrong', 'Random escalation', 'Turning off evaluation'], 1, 'Escalation only helps if it catches the cases the small model gets wrong.'),
    ],
    refs: ['frugalgpt-paper', 'routellm-paper', 'claude-models', 'claude-pricing'],
  },
  {
    id: 'p13-5-gpu-utilization', minutes: 10, level: 'Advanced',
    summary: 'When you serve your own LLM, GPU memory decides how many sequences fit at once (weights plus KV cache), and batching decides how much useful work each decode step does. Good serving keeps the GPU busy without making each user wait too long.',
    keywords: ['GPU utilisation', 'KV cache', 'batch size', 'memory bandwidth', 'tokens per second', 'continuous batching'],
    goals: ['Compute KV cache memory per token', 'Estimate how many sequences fit in GPU memory', 'See why batching raises total throughput', 'Balance total throughput against per-user speed'],
    what: 'An LLM on a GPU needs memory for its **weights** and for the **KV cache**: the keys and values of every past token, for every layer, kept so they are not recomputed. KV cache per token is **2 x layers x KV heads x head size x bytes**. For a common 8B configuration (32 layers, 8 KV heads of size 128, 16-bit) that is **128 KiB per token**, so long contexts quickly fill memory and limit how many **sequences** fit at once. During generation, each **decode step** reads all the weights from memory, so a single sequence leaves the GPU mostly idle. **Batching** many sequences into one step shares that cost: **total tokens per second** rises a lot, while each user\'s own speed drops somewhat. Serving engines such as **vLLM** use **continuous batching** and **paged** KV cache memory to keep the GPU busy.',
    why: 'GPUs are expensive. A server that runs one request at a time may use a small fraction of what you pay for, while one that batches too aggressively makes every user wait. Utilisation planning finds the balance.',
    analogy: 'A bus: driving it costs about the same whether it carries 1 or 40 passengers, so filling seats is efficient, but stopping for every passenger makes each trip slower.',
    steps: [
      S('Memory budget', 'MEMORY', 'An 80 GB GPU holds 16 GB of weights and keeps 4 GB spare. The remaining 60 GB is for the KV cache.', {
        ents: {
          m: meter(0, 0, [{ l: 'weights (8B, 16-bit)', v: 0.2, vl: '16 GB', c: 'p' }, { l: 'overhead and activations', v: 0.05, vl: '4 GB', c: 'o' }, { l: 'KV cache', v: 0.75, vl: '60 GB', c: 'g' }], { title: '80 GB GPU memory', w: 380 }),
        },
      }, { hud: [['KV/token', '128 KiB']] }),
      S('How many fit', 'FIT', '60 GB holds about 458,000 tokens of KV cache. At 2,000 tokens per sequence that is 228 sequences; at 32,000, only 14.', {
        ents: {
          m: null,
          b: bars(0, 0, [{ l: '2k context', v: 228, vl: '228 seqs', c: 'g' }, { l: '8k context', v: 57, vl: '57 seqs', c: 'b' }, { l: '32k context', v: 14, vl: '14 seqs', c: 'r' }], { title: 'concurrent sequences that fit', max: 240 }),
        },
      }, { hud: [['Tokens fit', '457,764']] }),
      S('Batching', 'BATCH', 'Larger batches share each step\'s weight reads. In this illustrative model, total throughput grows from about 109 to 3,700 tokens per second.', {
        ents: {
          b: bars(0, 0, [{ l: 'batch 1', v: 109, vl: '109 tok/s', c: 'r' }, { l: 'batch 8', v: 755, vl: '755', c: 'o' }, { l: 'batch 32', v: 2078, vl: '2,078', c: 'b' }, { l: 'batch 64', v: 2936, vl: '2,936', c: 'g' }, { l: 'batch 128', v: 3699, vl: '3,699', c: 'g' }], { title: 'total tokens per second (illustrative)', max: 4000 }),
        },
      }, { hud: [['Gain', 'about 34x']] }),
      S('The trade-off', 'TRADEOFF', 'Each user\'s speed drops as the batch grows: from about 109 to 29 tokens per second. Set the maximum batch to keep per-user speed acceptable.', {
        ents: {
          b: null,
          k: tbl(0, 0, ['batch', 'total tok/s', 'per-user tok/s'], [['1', '109', '108.7'], ['8', '755', '94.3'], ['32', '2,078', '64.9'], ['64', '2,936', '45.9'], ['128', '3,699', '28.9']], { title: 'throughput versus per-user speed', hl: { r: 2 } }),
        },
      }, { hud: [['Balance', 'set a max batch']] }),
    ],
    examples: [
      'Limiting maximum context length so a server can run more users at once.',
      'Raising utilisation from 20% to 70% by switching to an engine with continuous batching.',
      'Choosing a GPU with more memory to serve long-context requests.',
    ],
    code: { lang: 'python', title: 'KV cache capacity and batching throughput', src: `
# GPU utilisation for LLM serving: memory decides how many sequences fit (KV cache), and batching decides
# how much useful work each decode step does. The timing model is a simplification for illustration.
GPU_GB = 80
WEIGHTS_GB = 16                          # 8B parameters in 16-bit
LAYERS, KV_HEADS, HEAD_DIM, BYTES = 32, 8, 128, 2   # a common 8B configuration with grouped-query attention

kv_per_token = 2 * LAYERS * KV_HEADS * HEAD_DIM * BYTES      # keys and values, every layer
free_gb = GPU_GB - WEIGHTS_GB - 4                             # keep about 4 GB for activations and overhead
tokens_fit = free_gb * 1e9 / kv_per_token
print(f"KV cache per token: {kv_per_token / 1024:.0f} KiB; free memory {free_gb} GB fits {tokens_fit:,.0f} tokens")
for ctx in (2_000, 8_000, 32_000):
    print(f"  at {ctx:>6,} tokens per sequence: up to {int(tokens_fit // ctx):>3} sequences at once")

# Decode is mostly limited by reading the weights each step, so bigger batches share that cost.
def step_ms(batch): return 9 + 0.2 * batch     # illustrative numbers, not a benchmark
print("\\nbatch  step time  tokens/s  per-user tokens/s")
for b in (1, 8, 32, 64, 128):
    t = step_ms(b)
    print(f"{b:>5}  {t:6.1f} ms  {b * 1000 / t:8.0f}  {1000 / t:10.1f}")`, caption: 'Output: 128 KiB of KV cache per token, about 457,764 tokens in 60 GB (228, 57 or 14 sequences at 2k, 8k and 32k tokens), and a table of total and per-user tokens per second by batch size. The memory arithmetic is exact for the stated configuration; the step-time formula is an illustrative simplification, not a benchmark.' },
    details: [
      'GPU utilisation percentages from monitoring tools show whether the GPU is busy, not whether it is doing efficient work; track tokens per second too.',
      'Grouped-query attention (fewer KV heads than attention heads) shrinks the KV cache, which is why the example uses 8 KV heads.',
      'Prefill (processing the prompt) is compute-heavy, while decode is memory-heavy; serving engines schedule both.',
    ],
    myths: [
      ['"One request at a time gives the best performance."', 'It gives the best per-user speed but wastes most of the GPU.'],
      ['"Memory is only for weights."', 'The KV cache for long contexts can need more memory than the weights.'],
    ],
    recap: ['KV cache per token limits concurrency.', 'Batching raises total throughput.', 'Balance against per-user speed.'],
    quiz: [
      Q('Why does batching raise total throughput during decoding?', ['It makes the model smaller', 'Each step reads the weights once and serves many sequences', 'It skips tokens', 'It lowers precision'], 1, 'The weight reads are shared across the batch, so more tokens are produced per step.'),
      Q('Doubling the context length per sequence roughly...', ['doubles how many sequences fit', 'halves how many sequences fit in the KV cache', 'has no effect on memory', 'halves the weights'], 1, 'KV cache memory grows with tokens, so longer sequences mean fewer fit.'),
    ],
    refs: ['vllm-paper', 'vllm-docs', 'flashattention-paper'],
  },
  {
    id: 'p13-5-autoscaling', minutes: 9, level: 'Intermediate',
    summary: 'Autoscaling adds replicas when load rises and removes them when it falls. The Kubernetes HPA formula scales on a metric such as in-flight requests per replica, and a scale-down stabilisation window prevents flapping.',
    keywords: ['autoscaling', 'HPA', 'replicas', 'target metric', 'stabilisation window', 'scale up', 'scale down'],
    goals: ['Apply the HPA desired-replicas formula', 'Choose a good scaling metric for AI services', 'Use a stabilisation window to avoid flapping', 'Set minimum and maximum replicas'],
    what: '**Autoscaling** changes the number of **replicas** (copies of a service) to match load. The Kubernetes **Horizontal Pod Autoscaler (HPA)** uses `desiredReplicas = ceil(currentReplicas x currentMetric / targetMetric)`. For AI services, CPU is often a poor signal, because requests mostly wait on a model; better metrics are **in-flight requests per replica**, **queue depth** or GPU load. **Minimum replicas** keep capacity ready; **maximum replicas** cap cost and protect downstream limits. Scaling **up** should be fast. Scaling **down** should be cautious: a **stabilisation window** (the HPA default for scale-down is 300 seconds) uses the highest recommendation of the recent past, so a short dip does not remove capacity that is needed a minute later. Remember that new replicas take time to start, especially if they load a model.',
    why: 'Traffic to AI features is spiky. Fixed capacity either wastes money at night or falls over at peak. Autoscaling with sensible metrics and windows handles both.',
    analogy: 'A supermarket opening more tills as queues grow, but not closing them the moment one queue is briefly empty, because the next rush is often minutes away.',
    steps: [
      S('Scale up', 'UP', 'Load climbs from 14 to 120 in-flight requests. With a target of 8 per replica, the HPA formula takes replicas from 2 to 15 within a few minutes.', {
        ents: {
          b: bars(0, 0, [{ l: 'min 2', v: 2, vl: '2', c: 'g' }, { l: 'min 3', v: 4, vl: '4', c: 'b' }, { l: 'min 4', v: 8, vl: '8', c: 'b' }, { l: 'min 5', v: 12, vl: '12', c: 'o' }, { l: 'min 6', v: 15, vl: '15', c: 'r' }], { title: 'replicas as load rises', max: 16 }),
        },
      }, { hud: [['Target', '8 per replica']] }),
      S('The formula', 'FORMULA', 'At minute 4: 4 replicas each see 15 in-flight requests. ceil(4 x 15 / 8) = 8 replicas.', {
        ents: {
          b: null,
          c: card(0, 0, 'desired = ceil(current x metric / target)', ['current = 4 replicas', 'metric = 15 in-flight per replica', 'target = 8', 'desired = ceil(4 x 15 / 8) = 8', 'clamped to min 2, max 20'], { tone: 'dark' }),
        },
      }, { hud: [['Desired', '8']] }),
      S('A short dip', 'DIP', 'At minute 8 load briefly halves and the formula asks for 8 replicas. The 5-minute window keeps 15, and load returns to 115 a minute later.', {
        ents: {
          c: null,
          k: tbl(0, 0, ['minute', 'load', 'desired', 'replicas'], [['7', '118', '15', '15'], ['8', '60', '8', '15 (held)'], ['9', '115', '15', '15'], ['10', '110', '14', '15']], { title: 'stabilisation in action (sample output)', hl: { r: 1 } }),
        },
      }, { hud: [['Window', '5 min']] }),
      S('Scale down', 'DOWN', 'After the peak, replicas step down gradually: 15, 14, 9, 5, 3 as the window moves past the busy minutes.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'min 13', v: 15, vl: '15', c: 'r' }, { l: 'min 14', v: 14, vl: '14', c: 'o' }, { l: 'min 15', v: 9, vl: '9', c: 'b' }, { l: 'min 16', v: 5, vl: '5', c: 'b' }, { l: 'min 17', v: 3, vl: '3', c: 'g' }], { title: 'replicas as load falls', max: 16 }),
        },
      }, { hud: [['Final', '3']] }),
    ],
    examples: [
      'Scaling an AI API on in-flight requests rather than CPU.',
      'Scaling queue workers on queue depth for a document processing pipeline.',
      'Keeping a minimum of 2 replicas so a model is always loaded and ready.',
    ],
    code: { lang: 'python', title: 'HPA formula with a scale-down window', src: `
# Autoscaling: the Kubernetes HPA rule desired = ceil(current * metric / target), applied to in-flight
# requests per replica, with a scale-down stabilisation window so brief dips do not remove capacity.
import math

TARGET = 8                 # target in-flight requests per replica
MIN_R, MAX_R = 2, 20
DOWN_WINDOW = 5            # minutes: scale down only to the highest recommendation of the last 5 minutes
traffic = [10, 12, 14, 30, 60, 90, 120, 118, 60, 115, 110, 70, 40, 20, 15, 12, 12, 10]   # in-flight requests per minute

replicas, recent = MIN_R, []
print("min  load  per-replica  desired  replicas")
for minute, load in enumerate(traffic):
    per_replica = load / replicas
    desired = math.ceil(replicas * per_replica / TARGET)
    desired = max(MIN_R, min(MAX_R, desired))
    recent = (recent + [desired])[-DOWN_WINDOW:]
    if desired > replicas:
        replicas = desired                          # scale up straight away
    else:
        replicas = max(recent)                      # scale down only as far as the window allows
    print(f"{minute:>3}  {load:>4}  {per_replica:>11.1f}  {desired:>7}  {replicas:>8}")`, caption: 'Output: replicas rise from 2 to 15 as load grows, stay at 15 through a one-minute dip at minute 8, and step down 14, 9, 5, 3 after the peak. This simulation applies the HPA formula once per minute; the real HPA also has a tolerance band (10% by default) and configurable scaling policies.' },
    details: [
      'Slow-starting replicas (for example ones that load a large model) need earlier scale-up or a higher minimum.',
      'Set the maximum with downstream limits in mind: 50 replicas can exceed a model provider\'s rate limit.',
      'Readiness checks stop traffic reaching a new replica before it has loaded.',
    ],
    myths: [
      ['"CPU is the right metric for every service."', 'AI services that wait on model calls can be overloaded at low CPU.'],
      ['"Scale down as fast as you scale up."', 'Fast scale-down causes flapping; use a stabilisation window.'],
    ],
    recap: ['desired = ceil(current x metric / target).', 'Scale on in-flight requests or queue depth.', 'Fast up, cautious down.'],
    quiz: [
      Q('4 replicas each see 15 in-flight requests with a target of 8. How many replicas does the formula want?', ['4', '8', '15', '60'], 1, 'The formula gives ceil(4 x 15 / 8) = ceil(7.5) = 8 replicas.'),
      Q('What does a scale-down stabilisation window prevent?', ['Scaling up', 'Removing replicas during a short dip and then needing them again (flapping)', 'Health checks', 'Rate limits'], 1, 'It uses the highest recent recommendation, so brief dips do not shrink capacity.'),
    ],
    refs: ['k8s-hpa', 'sre-monitoring', 'claude-rate-limits'],
  },
];
