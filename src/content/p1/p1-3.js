// Phase 1, section 3: Backend Development
import { Q, S, area, ball, bars, blk, bot, card, cld, cluster, curve, db, doc, fn, frame, gauss, gpu, heat, hl, label, laptop, line, ln, lock, meter, mx, net, note, par, phone, pk, plot, pt, pts, pulse, que, rect, rng, set, shield, srv, stk, tbl, toks, txt, usr, vec, vl, wait, wall, xy } from '../../engine/kit.js';

export default [
  {
    id: 'p1-3-http-and-https', minutes: 14, level: 'Beginner',
    summary: 'HTTP is the request and response protocol behind every web API; HTTPS wraps it in TLS so nobody on the path can read or change it.',
    keywords: ['http', 'https', 'tls', 'request', 'response', 'status code', 'header', 'method', 'certificate'],
    goals: ['Read the parts of an HTTP request and response', 'Choose the right method and status code', 'Explain what TLS adds', 'Know why model APIs require HTTPS'],
    what: '**HTTP** (Hypertext Transfer Protocol) is a text-based protocol where a client sends a **request** (method, path, headers, optional body) and a server sends back a **response** (status code, headers, optional body). **HTTPS** is HTTP sent inside a **TLS** connection, which encrypts the traffic and proves the server is who it claims to be.',
    why: 'Every call to a model provider, every vector database query over the network and every request from your chat front end to your backend is an HTTP request. Knowing methods, headers and status codes lets you debug failures quickly. HTTPS matters because these requests carry API keys, prompts and user data.',
    analogy: 'HTTP is a postcard: anyone handling it can read and even rewrite it. HTTPS is the same message in a locked box that only the addressed recipient can open, and the box comes with an ID card checked by a trusted office.',
    steps: [
      S('A request has four parts', 'REQUEST', 'The client names a **method** (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), a **path** such as `/v1/chat`, **headers** with metadata like `Authorization` and `Content-Type`, and an optional **body**, usually JSON.', {
        ents: {
          cli: laptop(...xy(-250, 20), { label: 'client', icon: 'terminal' }),
          req: card(-10, -10, 'request', [{ t: 'POST /v1/chat HTTP/1.1', b: 1, c: 'o' }, 'Host: api.example.com', 'Authorization: Bearer sk-...', 'Content-Type: application/json', '', '{"message": "hello"}'], { tone: 'amber' }),
          api: srv(...xy(250, 20), { n: 2, label: 'API server', icon: 'server' }),
        },
        links: { go: ln('cli', 'api', { curve: 0.18 }) },
      }, { hud: [['Method', 'POST'], ['Body', 'JSON']], events: [pk('go', 'POST /v1/chat', { c: 'request' })] }),
      S('A response starts with a status code', 'RESPONSE', 'The server replies with a three-digit **status code**: 2xx means success, 3xx redirect, 4xx a client mistake, 5xx a server failure. Headers describe the body, and the body carries the result.', {
        ents: {
          req: null,
          res: card(-10, -10, 'response', [{ t: 'HTTP/1.1 200 OK', b: 1, c: 'g' }, 'Content-Type: application/json', 'Content-Length: 41', '', '{"reply": "Hi! How can I help?"}'], { tone: 'green' }),
        },
      }, { hud: [['Status', '200 OK', 'good']], events: [pk('go', '200 OK', { c: 'response', back: true })] }),
      S('Status codes tell you who to blame', 'STATUS', 'A `400` or `422` says your input was wrong, `401` means missing or bad credentials, `403` means not allowed, `404` not found and `429` too many requests. `500` and `503` are server problems that are often worth retrying; most 4xx errors are not.', {
        ents: {
          res: null, cli: null, api: null,
          codes: tbl(0, 0, ['code', 'meaning', 'retry?'], [['200', 'OK', '-'], ['400 / 422', 'bad input', 'no, fix request'], ['401', 'not authenticated', 'no'], ['403', 'not allowed', 'no'], ['429', 'rate limited', 'yes, after waiting'], ['503', 'service unavailable', 'yes, with backoff']], { title: 'common status codes', hl: { 4: 'o', 5: 'o' } }),
        },
      }, { hud: [['Classes', '1xx to 5xx']] }),
      S('Plain HTTP can be read on the way', 'RISK', 'Between client and server sit Wi-Fi routers, ISPs and proxies. With plain HTTP every one of them can read the API key in the `Authorization` header and even change the response.', {
        ents: {
          codes: null,
          cli: laptop(...xy(-260, 20), { label: 'client', icon: 'terminal' }),
          mid: usr(...xy(0, 40), { label: 'router on the path', icon: 'eye', color: 'red' }),
          api: srv(...xy(260, 20), { n: 2, label: 'API server', icon: 'server' }),
        },
        links: { a: ln('cli', 'mid', { label: 'http://' }), b: ln('mid', 'api') },
      }, { hud: [['Encrypted', 'no', 'bad']], events: [pk(['a', 'b'], 'key: sk-abc123', { c: 'attack' }), note('mid', 'can read and modify every byte', { hold: 1800 })] }),
      S('HTTPS adds TLS', 'TLS', 'With HTTPS the client and server first run a **TLS handshake**: the server presents a certificate signed by a trusted authority, both sides agree on keys, and everything after that is encrypted and tamper-evident. The router now sees only scrambled bytes.', {
        ents: {
          mid: usr(...xy(0, 40), { label: 'router on the path', icon: 'eye', color: 'red', o: 0.6 }),
          lk: lock(...xy(0, -90), { label: 'TLS 1.3 session' }),
          cert: card(260, -150, 'certificate', ['subject: api.example.com', 'issuer: trusted CA', 'valid: yes'], { tone: 'blue' }),
        },
        links: { a: ln('cli', 'mid', { label: 'https://' }), b: ln('mid', 'api'), c: ln('cert', 'api', { style: 'dashed' }) },
      }, { hud: [['Encrypted', 'yes', 'good'], ['Server verified', 'yes', 'good']], events: [pk(['a', 'b'], '9f#2Lq...', { c: 'ok' }), pulse('lk', 'ok')] }),
    ],
    examples: [
      'Calling a model provider: `POST https://api.provider.com/v1/...` with an `Authorization` header and a JSON body, then checking for 200, 429 or 5xx.',
      'Using `curl -v` to see the exact request and response headers when an SDK call fails mysteriously.',
      'A health check endpoint `GET /healthz` returning 200 so a load balancer knows the service is alive.',
    ],
    code: { lang: 'python', title: 'an HTTP call with httpx', src: `
import httpx

resp = httpx.post(
    "https://api.example.com/v1/chat",
    headers={"Authorization": f"Bearer {api_key}"},
    json={"message": "hello"},          # sets Content-Type: application/json
    timeout=30.0,                       # never wait forever
)
if resp.status_code == 200:
    print(resp.json()["reply"])
elif resp.status_code == 429:
    print("rate limited, retry after", resp.headers.get("retry-after"))
else:
    resp.raise_for_status()             # raises for other 4xx and 5xx`, caption: 'Always set a timeout and branch on the status code instead of assuming success.' },
    details: [
      '`GET` should not change anything on the server; `PUT` and `DELETE` are idempotent (repeating them has the same effect as doing them once); `POST` usually is not.',
      'HTTP/1.1, HTTP/2 and HTTP/3 share the same methods, headers and status codes. HTTP/2 multiplexes many requests on one connection and HTTP/3 runs over QUIC instead of TCP.',
      'TLS protects data in transit only. The server still sees the decrypted request, so it must store and log data carefully.',
      'Certificate errors in production usually mean an expired certificate or the wrong hostname. Disabling verification hides the problem and removes the protection.',
    ],
    myths: [
      ['"HTTPS makes the whole application secure."', 'It protects the connection. Injection bugs, weak authentication and leaked logs are separate problems.'],
      ['"A 200 status means the answer is correct."', 'It means the server handled the request. The JSON may still contain an error field or a wrong model answer.'],
    ],
    recap: ['Requests have a method, path, headers and body.', 'Status codes tell you whether to fix the request or retry.', 'HTTPS encrypts traffic and verifies the server with a certificate.'],
    quiz: [
      Q('Your request to a model API returns 401. What is the most likely cause?', ['The server crashed', 'The API key is missing or invalid', 'You sent too many requests', 'The JSON body is too long'], 1, '401 Unauthorized means the server could not authenticate you. Check the Authorization header and the key value.'),
      Q('Which status code is usually worth retrying after a wait?', ['400', '404', '429', '403'], 2, '429 means you hit a rate limit. Waiting (ideally for the Retry-After time) and trying again usually succeeds. The others need a changed request.'),
      Q('What does TLS add to HTTP?', ['Faster responses', 'Encryption and server identity verification', 'Automatic retries', 'JSON support'], 1, 'TLS encrypts the traffic and uses certificates so the client can verify it is talking to the real server.'),
    ],
    refs: ['mdn-http', 'mdn-status', 'rfc9110', 'rfc8446'],
  },
  {
    id: 'p1-3-rest-apis', minutes: 13, level: 'Beginner',
    summary: 'REST organises an API around resources with URLs, uses HTTP methods for actions and keeps each request self-contained.',
    keywords: ['rest', 'resource', 'endpoint', 'crud', 'stateless', 'pagination', 'versioning', 'idempotent'],
    goals: ['Design resource-based URLs', 'Map actions to HTTP methods', 'Explain statelessness', 'Add pagination and versioning'],
    what: '**REST** (Representational State Transfer) is an architectural style for web APIs. Data is modelled as **resources** identified by URLs such as `/documents/42`. Clients use standard HTTP methods to read or change them, and every request carries all the information needed to handle it, so the server keeps no per-client session state between requests.',
    why: 'Most AI products expose features through REST endpoints: upload a document, start an ingestion job, ask a question, fetch conversation history. A consistent REST design makes your API predictable for front-end developers, easy to test and easy to put behind caches and load balancers.',
    analogy: 'A REST API is a well-organised library. Every book has a fixed shelf address, and there is a small set of standard requests at the desk: show me, add this, replace this, update this page, remove this. You never need a special phrase for each book.',
    steps: [
      S('Resources have addresses', 'RESOURCES', 'Name things with nouns, not verbs. A collection lives at `/documents` and one item at `/documents/42`. Nested resources show ownership, for example `/documents/42/chunks`.', {
        ents: {
          col: blk(...xy(-200, 0), { w: 2.4, d: 2.4, h: 14, color: 'yellow', label: '/documents', icon: 'folder' }),
          d42: doc(...xy(20, -70), { label: '/documents/42' }),
          d43: doc(...xy(20, 70), { label: '/documents/43' }),
          ch: stk(...xy(240, -70), ['chunk 1', 'chunk 2', 'chunk 3'], { label: '/documents/42/chunks' }),
        },
        links: { a: ln('col', 'd42'), b: ln('col', 'd43'), c: ln('d42', 'ch') },
      }, { hud: [['Resources', 3]] }),
      S('Methods are the verbs', 'METHODS', 'The same URL supports different actions through the method: `GET` reads, `POST` creates inside a collection, `PUT` replaces, `PATCH` changes some fields and `DELETE` removes. Responses use matching codes such as `201 Created` and `204 No Content`.', {
        ents: {
          col: null, d42: null, d43: null, ch: null,
          map: tbl(0, 0, ['method', 'path', 'does', 'returns'], [['GET', '/documents', 'list', '200 + items'], ['POST', '/documents', 'create', '201 + new item'], ['GET', '/documents/42', 'read one', '200'], ['PATCH', '/documents/42', 'change title', '200'], ['DELETE', '/documents/42', 'remove', '204']], { title: 'one resource, five actions', hl: { 1: 'g' } }),
        },
      }, { hud: [['Verbs in URLs', 0, 'good']] }),
      S('Every request stands alone', 'STATELESS', 'The server does not remember the previous call. Each request includes its own credentials and parameters. That lets any server instance answer any request, so you can add instances behind a load balancer without sticky sessions.', {
        ents: {
          map: null,
          cli: laptop(...xy(-260, 0), { label: 'client', icon: 'terminal' }),
          lb: blk(...xy(-60, 0), { w: 2, d: 2, h: 14, color: 'slab', label: 'load balancer', icon: 'scale' }),
          s1: srv(...xy(150, -90), { n: 2, label: 'instance A' }),
          s2: srv(...xy(150, 0), { n: 2, label: 'instance B' }),
          s3: srv(...xy(150, 90), { n: 2, label: 'instance C' }),
        },
        links: { c: ln('cli', 'lb'), l1: ln('lb', 's1'), l2: ln('lb', 's2'), l3: ln('lb', 's3') },
      }, { hud: [['Session on server', 'none', 'good']], events: [pk(['c', 'l1'], 'GET + token', { c: 'request' }), pk(['c', 'l3'], 'GET + token', { c: 'request' }), pk(['c', 'l2'], 'POST + token', { c: 'request' })] }),
      S('Large lists come in pages', 'PAGINATION', 'Returning 100,000 conversations in one response is slow and fragile. Return a page plus a way to get the next one: `?limit=50&cursor=abc`. Cursor pagination stays correct when new rows are inserted, which offset pagination does not.', {
        ents: {
          cli: null, lb: null, s1: null, s2: null, s3: null,
          pg: card(-40, -75, 'GET /conversations?limit=3', ['{"items": [', '   {"id": 981}, {"id": 980}, {"id": 979}', ' ],', ' "next_cursor": "979"}'], { tone: 'paper' }),
          pg2: card(40, 80, 'GET ...?limit=3&cursor=979', ['{"items": [', '   {"id": 978}, {"id": 977}, {"id": 976}', ' ],', ' "next_cursor": "976"}'], { tone: 'green' }),
        },
        links: { nx: ln('pg', 'pg2', { label: 'next page', curve: 0.3 }) },
      }, { hud: [['Page size', 3], ['Total rows', '100k']], events: [pk('nx', 'cursor=979', { c: 'data' })] }),
      S('Version the contract', 'VERSIONING', 'Clients depend on your field names and status codes. When you must break them, publish a new version such as `/v2/...` and keep `/v1` running for a migration period. Adding optional fields is safe; renaming or removing fields is a breaking change.', {
        ents: {
          pg: null, pg2: null,
          v1: card(-150, 0, '/v1/answer', ['{"answer": "..."}'], { tone: 'paper', tag: { t: 'still served', c: 'y' } }),
          v2: card(170, 0, '/v2/answer', ['{"answer": "...",', ' "citations": [...]}'], { tone: 'green', tag: { t: 'new clients', c: 'g' } }),
        },
      }, { hud: [['Breaking change', 'isolated in v2', 'good']] }),
    ],
    examples: [
      '`POST /v1/documents` uploads a file and returns `201` with the new document id; `GET /v1/documents/{id}/status` reports ingestion progress.',
      '`POST /v1/conversations/{id}/messages` adds a user message and returns the assistant reply.',
      'An evaluation service exposing `GET /runs?limit=20&cursor=...` for a results dashboard.',
    ],
    code: { lang: 'python', title: 'resource routes in FastAPI', src: `
from fastapi import FastAPI, HTTPException

app = FastAPI()
DOCS: dict[int, dict] = {}

@app.get("/v1/documents/{doc_id}")
def read_document(doc_id: int):
    if doc_id not in DOCS:
        raise HTTPException(status_code=404, detail="document not found")
    return DOCS[doc_id]

@app.post("/v1/documents", status_code=201)
def create_document(doc: dict):
    doc_id = len(DOCS) + 1
    DOCS[doc_id] = {"id": doc_id, **doc}
    return DOCS[doc_id]

@app.delete("/v1/documents/{doc_id}", status_code=204)
def delete_document(doc_id: int):
    DOCS.pop(doc_id, None)`, caption: 'Nouns in the path, the action in the method, and status codes that match the result.' },
    details: [
      'Not every operation fits CRUD. Actions such as "start a re-index" are often modelled as creating a job resource: `POST /reindex-jobs` returning a job id.',
      'Idempotency keys (a client-chosen header such as `Idempotency-Key`) let clients safely retry a `POST` without creating duplicates.',
      'Return errors in a consistent shape. RFC 9457 "problem details" is a standard JSON format for this.',
      'An OpenAPI document describes every endpoint and schema; frameworks like FastAPI generate it automatically.',
    ],
    myths: [
      ['"Any JSON over HTTP is REST."', 'REST implies resources, standard methods and stateless requests. An API with `/doThing` endpoints for everything is RPC over HTTP.'],
      ['"Stateless means the app has no database."', 'Data still lives in databases. Stateless means the server keeps no conversational memory of a client between requests.'],
    ],
    recap: ['URLs name resources; methods name actions.', 'Each request is self-contained, which makes scaling easy.', 'Paginate large lists and version breaking changes.'],
    quiz: [
      Q('Which design is most RESTful for deleting document 7?', ['POST /deleteDocument?id=7', 'GET /documents/7/delete', 'DELETE /documents/7', 'PUT /documents/delete/7'], 2, 'The resource is `/documents/7` and the action is the DELETE method. Verbs in URLs and GET requests that change data break REST conventions.'),
      Q('Why does statelessness help scaling?', ['Requests become smaller', 'Any server instance can handle any request', 'The database is no longer needed', 'Responses are cached forever'], 1, 'Because no client state lives in a particular server, a load balancer can send each request to any healthy instance.'),
      Q('Which change breaks existing clients?', ['Adding a new optional response field', 'Adding a new endpoint', 'Renaming the field "answer" to "text"', 'Speeding up the endpoint'], 2, 'Clients read the old field name. Renaming or removing fields breaks them, so it belongs in a new version.'),
    ],
    refs: ['rfc9110', 'rfc9457', 'fastapi-tutorial', 'mdn-http'],
  },
  {
    id: 'p1-3-json-and-serialization', minutes: 12, level: 'Beginner',
    summary: 'Serialization turns in-memory objects into bytes such as JSON text so they can be sent or stored, and parsing turns them back.',
    keywords: ['json', 'serialization', 'deserialization', 'parse', 'dumps', 'loads', 'utf-8', 'schema', 'jsonl'],
    goals: ['Map Python types to JSON types', 'Serialize and parse JSON safely', 'Handle types JSON lacks, such as dates', 'Use JSON Lines for datasets'],
    what: '**Serialization** converts a data structure in memory into a format that can be stored or sent, and **deserialization** (parsing) rebuilds it. **JSON** is the most common text format for this on the web: objects, arrays, strings, numbers, `true`, `false` and `null`, encoded as UTF-8.',
    why: 'Model APIs take and return JSON. Tool calls are JSON. Datasets for fine-tuning and evaluation are often JSON Lines. Structured output from a model has to be parsed and validated before your code trusts it. Bugs in serialization show up as crashed endpoints, lost precision or silently wrong data.',
    analogy: 'Serialization is flat-packing furniture for shipping: the chair becomes labelled flat pieces in a box. Parsing is assembling it at the other end, and it only works if both sides follow the same instructions.',
    steps: [
      S('Objects become text', 'SERIALIZE', '`json.dumps` walks a Python dict and writes JSON text. Dicts become objects, lists become arrays, `None` becomes `null`, `True` becomes `true`. The result is a plain string that can travel over HTTP.', {
        ents: {
          obj: card(-220, 0, 'python object', ["{'q': 'refund policy?',", " 'top_k': 3,", " 'filters': None,", " 'stream': True}"], { tone: 'blue' }),
          enc: blk(...xy(0, 0), { w: 2, d: 2, h: 14, color: 'orange', label: 'json.dumps', icon: 'code' }),
          txtj: card(230, 0, 'JSON text (UTF-8)', ['{"q": "refund policy?",', ' "top_k": 3,', ' "filters": null,', ' "stream": true}'], { tone: 'amber' }),
        },
        links: { a: ln('obj', 'enc'), b: ln('enc', 'txtj') },
      }, { hud: [['Direction', 'object to text']], events: [pk(['a', 'b'], 'dict', { c: 'data' })] }),
      S('Type mapping', 'TYPES', 'JSON has only six kinds of value. Tuples become arrays and come back as lists. Dict keys must be strings, so `{1: "a"}` comes back as `{"1": "a"}`. Dates, sets, bytes and decimals have no JSON type at all.', {
        ents: {
          obj: null, enc: null, txtj: null,
          map: tbl(0, 0, ['Python', 'JSON', 'comes back as'], [['dict', 'object', 'dict (keys as str)'], ['list, tuple', 'array', 'list'], ['str', 'string', 'str'], ['int, float', 'number', 'int, float'], ['True / False / None', 'true / false / null', 'same'], ['datetime, set, bytes', 'no type', 'TypeError']], { title: 'json module type mapping', hl: { 5: 'r' } }),
        },
      }, { hud: [['JSON value kinds', 6]] }),
      S('Custom types need a rule', 'ENCODE', 'For a `datetime`, choose a representation, usually an ISO 8601 string such as `"2026-12-09T10:41:07Z"`, and convert back on the way in. Libraries such as Pydantic do this both ways from type hints.', {
        ents: {
          map: null,
          bad: card(-190, -40, 'json.dumps(row)', [{ t: 'TypeError: Object of type', c: 'r' }, { t: 'datetime is not JSON serializable', c: 'r' }], { tone: 'red' }),
          good: card(180, -40, 'default=str  or  isoformat()', ['{"created": "2026-12-09T10:41:07Z"}'], { tone: 'green' }),
          dt: ball(...xy(0, 100), { r: 11, color: 'purple', label: 'datetime' }),
        },
        links: { x: ln('dt', 'bad', { style: 'dashed' }), y: ln('dt', 'good') },
      }, { hud: [['Format', 'ISO 8601']], events: [pk('x', 'raw', { c: 'fail', lost: 0 }), pk('y', 'isoformat()', { c: 'response' })] }),
      S('Parse untrusted text carefully', 'PARSE', '`json.loads` turns text back into Python. Text from a model or a client may be truncated or wrapped in extra prose, so parsing can fail with `JSONDecodeError`. Catch it, and validate the parsed shape before using it.', {
        ents: {
          bad: null, good: null, dt: null,
          llm: bot(...xy(-250, 0), { label: 'model output' }),
          raw: card(-20, -10, 'raw text', ['Sure! Here is the JSON:', '{"intent": "refund",', ' "order_id": "A-77"'], { tone: 'paper' }),
          chk: blk(...xy(210, 0), { w: 2, d: 2, h: 14, color: 'red', label: 'json.loads', icon: 'alert' }),
        },
        links: { a: ln('llm', 'raw'), b: ln('raw', 'chk') },
      }, { hud: [['Parse', 'JSONDecodeError', 'bad']], events: [pk(['a', 'b'], 'text', { c: 'message' }), note('chk', 'missing closing brace and extra prose', { hold: 1800 })] }),
      S('JSON Lines for datasets', 'JSONL', 'A **JSON Lines** file has one complete JSON object per line. You can append to it, stream it and process it line by line without loading the whole file, which is why training and evaluation sets use it.', {
        ents: {
          llm: null, raw: null, chk: null,
          jl: card(0, 0, 'eval.jsonl', ['{"q": "What is RAG?", "expected": "retrieval ..."}', '{"q": "Define a token", "expected": "a unit of ..."}', '{"q": "What is top_k?", "expected": "number of ..."}', { t: '... 12,000 more lines', o: 0.6 }], { tone: 'paper' }),
        },
      }, { hud: [['Records', '12,003'], ['Memory', 'one line at a time', 'good']] }),
    ],
    examples: [
      'Sending a chat request body and reading the `choices` or `content` array from the JSON response.',
      'Parsing a model\'s tool call arguments, which arrive as a JSON string, before calling the real function.',
      'Writing evaluation results as JSON Lines so a crash halfway keeps the rows already written.',
    ],
    code: { lang: 'python', title: 'round trip with care', src: `
import json
from datetime import datetime, timezone

record = {"q": "refund policy?", "created": datetime.now(timezone.utc)}
text = json.dumps(record, default=lambda o: o.isoformat(), ensure_ascii=False)

try:
    data = json.loads(model_output)
except json.JSONDecodeError as e:
    data = None                      # ask the model again or fail clearly
    print("bad JSON at char", e.pos)

with open("eval.jsonl", "a", encoding="utf-8") as f:
    f.write(json.dumps(record, default=str) + "\\n")   # one object per line`, caption: 'Decide how custom types are encoded, and treat every parse of outside text as something that can fail.' },
    details: [
      'Python allows `NaN` and `Infinity` in `json.dumps` by default, but strict JSON does not. Pass `allow_nan=False` when other systems must read the output.',
      'Large integers and money values can lose precision in JavaScript clients, which use 64-bit floats. Send them as strings when exactness matters.',
      'Never use `pickle` for data from untrusted sources: unpickling can execute code. JSON parsing cannot.',
      'Model providers offer structured output or JSON modes that constrain generation to valid JSON, but you should still validate the fields.',
    ],
    myths: [
      ['"If it parses, the data is valid."', 'Parsing checks syntax only. A field can still be missing, the wrong type or out of range, which is what schema validation catches.'],
      ['"JSON keeps Python types."', 'Tuples, sets, dates and non-string keys are changed or rejected. Only six value kinds survive.'],
    ],
    recap: ['Serialize to send or store; parse to rebuild.', 'JSON has six value kinds, so choose encodings for dates and other types.', 'Treat parsing of outside text as fallible, and validate the result.'],
    quiz: [
      Q('What does `json.loads(json.dumps({1: (2, 3)}))` return?', ['{1: (2, 3)}', '{"1": [2, 3]}', 'an error', '{1: [2, 3]}'], 1, 'JSON object keys are always strings and tuples become arrays, so the key comes back as "1" and the tuple as a list.'),
      Q('Why are datasets often stored as JSON Lines?', ['It compresses better', 'Each line is a full record, so files can be streamed and appended', 'It supports dates natively', 'It is the only format Python reads'], 1, 'One object per line lets you read, write and recover data incrementally without loading the whole file.'),
      Q('A model returns JSON for a tool call. What should your code do before using it?', ['Use it directly', 'Parse it and validate the fields', 'Convert it to pickle', 'Print it'], 1, 'Model output can be malformed or contain unexpected values. Parse it, check the shape and types, and handle failures.'),
    ],
    refs: ['py-json', 'rfc8259', 'pydantic-models'],
  },
  {
    id: 'p1-3-authentication-and-authorization', minutes: 15, level: 'Beginner',
    summary: 'Authentication proves who is calling; authorization decides what that caller may do. APIs use keys, tokens and scopes for both.',
    keywords: ['authentication', 'authorization', 'api key', 'jwt', 'oauth', 'bearer token', 'scope', 'rbac', 'password hashing'],
    goals: ['Separate authentication from authorization', 'Compare API keys, sessions and JWTs', 'Describe the OAuth 2.0 idea', 'Apply least privilege with roles and scopes'],
    what: '**Authentication** (authn) answers "who are you?" using something like a password, an API key or a signed token. **Authorization** (authz) answers "are you allowed to do this?" by checking roles, scopes or ownership against the requested action. They run in that order on every protected request.',
    why: 'AI applications hold private documents, conversation histories and paid model access. A missing authorization check can let one customer retrieve another customer\'s documents through a RAG endpoint, and a leaked key can run up a large bill. Broken object-level authorization is the top item on the OWASP API Security Top 10.',
    analogy: 'At a conference, the badge desk checks your ID and prints a badge: that is authentication. The doors to each room check the colour of your badge: that is authorization. A valid badge does not open every door.',
    steps: [
      S('First: who is calling?', 'AUTHN', 'The client sends a credential with each request, usually in the `Authorization` header. The server verifies it: it looks up a hashed API key, checks a session, or verifies a token signature. Failure returns `401`.', {
        ents: {
          u: usr(...xy(-260, 20), { label: 'client' }),
          gate: shield(...xy(-40, 0), { label: 'authenticate' }),
          api: srv(...xy(220, 0), { n: 2, label: 'API' }),
          id: card(-40, -150, 'verified identity', ['user_id: 517', 'org: acme', 'role: analyst'], { tone: 'green', hidden: true }),
        },
        links: { a: ln('u', 'gate', { label: 'Bearer token' }), b: ln('gate', 'api') },
      }, { hud: [['Identity', 'unknown']], events: [pk('a', 'token', { c: 'user' }), pulse('gate', 'ok'), set({ id: { hidden: false } }), pk('b', 'user 517', { c: 'request' })] }),
      S('Then: may they do this?', 'AUTHZ', 'Knowing the caller is not enough. The server checks the action against rules: role permissions, token scopes and, most often forgotten, **ownership**. User 517 may read their own conversation, not conversation 9001 that belongs to another org. Failure returns `403` (or `404` to avoid revealing it exists).', {
        ents: {
          u: null, gate: null,
          id: card(-260, -40, 'caller', ['user_id: 517', 'org: acme'], { tone: 'green' }),
          rule: blk(...xy(-20, 0), { w: 2.2, d: 2.2, h: 14, color: 'purple', label: 'authorize', icon: 'key' }),
          ok: doc(...xy(220, -80), { label: 'conv 31 (acme)', mark: 'ok' }),
          no: doc(...xy(220, 80), { label: 'conv 9001 (other org)', mark: 'bad' }),
        },
        links: { a: ln('id', 'rule'), y: ln('rule', 'ok'), n: ln('rule', 'no', { style: 'dashed' }) },
      }, { hud: [['GET /conversations/31', '200', 'good'], ['GET /conversations/9001', '403', 'bad']], events: [pk(['a', 'y'], 'read 31', { c: 'response' }), pk(['a', 'n'], 'read 9001', { c: 'fail', lost: 1 })] }),
      S('Credential types', 'CREDENTIALS', '**API keys** are long random strings for server-to-server calls; store only a hash and allow revoking. **Session cookies** suit browser apps. **JWTs** are signed JSON tokens containing claims such as user id and expiry, so any service with the key can verify them without a database lookup.', {
        ents: {
          id: null, rule: null, ok: null, no: null,
          cmp: tbl(0, 0, ['credential', 'typical use', 'revocation', 'watch out'], [['API key', 'service to service', 'delete the key', 'leaks in code and logs'], ['session cookie', 'browser apps', 'delete session', 'CSRF protection'], ['JWT access token', 'APIs, microservices', 'short expiry', 'cannot easily revoke early']], { title: 'common credentials' }),
        },
      }, { hud: [['Passwords stored', 'hashed only', 'good']] }),
      S('OAuth 2.0 delegates access', 'OAUTH', 'With **OAuth 2.0** a user lets an app act for them without giving it their password. The user signs in at the authorization server, approves **scopes** such as `drive.readonly`, and the app receives an access token limited to those scopes. AI agents that connect to calendars or drives use this flow.', {
        ents: {
          cmp: null,
          u: usr(...xy(-280, 60), { label: 'user' }),
          app: bot(...xy(-90, -40), { label: 'AI assistant app' }),
          as: shield(...xy(110, 60), { label: 'authorization server' }),
          rs: db(...xy(290, -40), { label: 'calendar API' }),
        },
        links: { s1: ln('u', 'as', { label: 'sign in + approve' }), s2: ln('as', 'app', { label: 'access token' }), s3: ln('app', 'rs', { label: 'scope: calendar.read' }) },
      }, { hud: [['Password shared with app', 'no', 'good']], events: [pk('s1', 'approve', { c: 'user' }), pk('s2', 'token', { c: 'ok' }), pk('s3', 'GET events', { c: 'request' })] }),
      S('Least privilege everywhere', 'LEAST PRIVILEGE', 'Give each user, service and agent only the permissions it needs. A support bot needs read access to tickets, not delete access to accounts. Short-lived tokens, narrow scopes and per-tenant filters limit the damage when something leaks or a model is tricked into misusing a tool.', {
        ents: {
          u: null, app: null, as: null, rs: null,
          rbac: mx(0, 0, [['yes', 'yes', 'no', 'no'], ['yes', 'yes', 'yes', 'no'], ['yes', 'yes', 'yes', 'yes']], { title: 'role permissions', rowLabels: ['viewer', 'editor', 'admin'], colLabels: ['read', 'search', 'upload', 'delete'], hl: 'r0' }),
        },
      }, { hud: [['Support bot role', 'viewer', 'good']] }),
    ],
    examples: [
      'A multi-tenant RAG service filtering vector search by `tenant_id` taken from the verified token, never from the request body.',
      'Issuing per-customer API keys with usage limits and showing only the last four characters in the dashboard.',
      'An agent with a Google Drive connector granted read-only scope instead of full drive access.',
    ],
    code: { lang: 'python', title: 'authn then authz in FastAPI', src: `
from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

def current_user(authorization: str = Header(...)) -> dict:
    token = authorization.removeprefix("Bearer ")
    user = verify_token(token)               # checks signature and expiry
    if user is None:
        raise HTTPException(401, "invalid or expired token")
    return user

@app.get("/conversations/{conv_id}")
def get_conversation(conv_id: int, user: dict = Depends(current_user)):
    conv = load_conversation(conv_id)
    if conv is None or conv["org_id"] != user["org_id"]:   # ownership check
        raise HTTPException(404, "not found")
    return conv`, caption: 'The ownership check is the line most often forgotten; without it any logged-in user can read anything.' },
    details: [
      'Store passwords with a slow, salted hash designed for passwords (such as Argon2id or bcrypt), never plain text or a fast hash.',
      'JWTs are signed, not encrypted by default. Anyone can read the claims, so never put secrets in them.',
      'Validate the JWT algorithm, issuer, audience and expiry. Accepting unsigned tokens has caused real breaches.',
      'For AI agents with tools, authorization must be enforced by the tool backend with the user\'s permissions, not by instructions in the prompt.',
    ],
    myths: [
      ['"If the user is logged in, they can access the endpoint."', 'Logged in only means authenticated. Every object access still needs an authorization check.'],
      ['"Hiding the admin endpoint is enough protection."', 'Obscure URLs are found quickly. Every endpoint must check permissions itself.'],
    ],
    recap: ['Authentication proves identity; authorization checks permission.', 'Use the right credential type and store secrets hashed.', 'Apply least privilege and check ownership on every object.'],
    quiz: [
      Q('A valid user requests another company\'s document and gets it. What failed?', ['Authentication', 'Authorization', 'TLS', 'Serialization'], 1, 'The user was correctly identified, so authentication worked. The missing ownership check is an authorization failure.'),
      Q('Why should a JWT never contain a password?', ['JWTs are too short', 'The payload is only encoded and signed, so anyone holding it can read it', 'Passwords break the signature', 'JWTs expire'], 1, 'The signature prevents tampering, not reading. The claims are base64url-encoded JSON that anyone can decode.'),
      Q('What does OAuth 2.0 let a user do?', ['Share their password safely', 'Grant an app limited access without sharing their password', 'Encrypt their files', 'Create API keys automatically'], 1, 'OAuth issues the app a scoped access token after the user approves at the authorization server.'),
    ],
    refs: ['owasp-auth', 'owasp-api-top10', 'rfc6749', 'rfc7519', 'fastapi-security'],
  },
  {
    id: 'p1-3-fastapi', minutes: 15, level: 'Beginner',
    summary: 'FastAPI is a Python web framework that builds APIs from type-hinted functions, validates input with Pydantic and generates documentation automatically.',
    keywords: ['fastapi', 'uvicorn', 'asgi', 'path operation', 'dependency injection', 'openapi', 'swagger', 'pydantic'],
    goals: ['Create endpoints with path and query parameters', 'Use Pydantic models for request bodies', 'Share logic with dependencies', 'Run the app with an ASGI server'],
    what: '**FastAPI** is a Python framework for building HTTP APIs. You write ordinary functions with type hints and decorate them with a method and path. FastAPI reads the hints to parse and validate input, convert output to JSON, and publish an **OpenAPI** schema with interactive docs at `/docs`. It runs on an **ASGI** server such as Uvicorn.',
    why: 'FastAPI is one of the most common ways to put a Python model, RAG pipeline or agent behind an API. It supports `async` endpoints for concurrent model calls, streaming responses for token-by-token output, and dependency injection for authentication and database sessions, with little boilerplate.',
    analogy: 'FastAPI is a receptionist who reads the form you designed. Because your form says "age: number", the receptionist rejects "twelve" at the desk, so your office only ever sees correctly filled forms.',
    steps: [
      S('A function becomes an endpoint', 'ROUTES', 'Decorate a function with `@app.get("/items/{item_id}")`. FastAPI matches incoming requests by method and path and calls your function. The return value, a dict or a model, is turned into a JSON response.', {
        ents: {
          req: card(-250, 0, 'incoming', ['GET /items/7?verbose=true'], { tone: 'amber' }),
          rt: blk(...xy(-30, 0), { w: 2.2, d: 2.2, h: 14, color: 'teal', label: 'router', icon: 'map' }),
          fnc: card(200, 0, '@app.get("/items/{item_id}")', ['def read_item(item_id: int,', '              verbose: bool = False):', '    return {"id": item_id}'], { tone: 'paper' }),
        },
        links: { a: ln('req', 'rt'), b: ln('rt', 'fnc') },
      }, { hud: [['Matched', 'GET /items/{item_id}', 'good']], events: [pk(['a', 'b'], 'item_id=7', { c: 'request' })] }),
      S('Type hints drive validation', 'VALIDATION', '`item_id: int` is a **path parameter**; `verbose: bool = False` is an optional **query parameter**. A body typed as a Pydantic model is parsed from JSON. Bad input never reaches your code: FastAPI returns `422` with a list of what was wrong.', {
        ents: {
          req: null, rt: null, fnc: null,
          bad: card(-200, 0, 'GET /items/seven', [], { tone: 'red' }),
          v: shield(...xy(0, 0), { label: 'validate from hints' }),
          err: card(220, 0, '422 Unprocessable Content', ['{"detail": [{', '  "loc": ["path", "item_id"],', '  "msg": "Input should be a valid integer"', '}]}'], { tone: 'red' }),
        },
        links: { a: ln('bad', 'v'), b: ln('v', 'err') },
      }, { hud: [['Your function called', 'no', 'good']], events: [pk('a', 'seven', { c: 'fail' }), set({ v: { color: 'red', mark: 'bad' } }), pulse('v', 'fail'), pk('b', '422', { c: 'fail' })] }),
      S('Dependencies share setup', 'DEPENDS', '`Depends(get_db)` or `Depends(current_user)` runs a helper before your endpoint and passes in its result. Authentication, database sessions and configuration are written once and reused, and they are easy to replace in tests.', {
        ents: {
          bad: null, v: null, err: null,
          d1: blk(...xy(-230, -80), { w: 2, d: 2, h: 12, color: 'purple', label: 'current_user', icon: 'key' }),
          d2: blk(...xy(-230, 80), { w: 2, d: 2, h: 12, color: 'blue', label: 'get_db', icon: 'db' }),
          ep1: blk(...xy(120, -90), { w: 2.2, d: 2.2, h: 14, color: 'green', label: 'POST /ask', icon: 'chat' }),
          ep2: blk(...xy(120, 90), { w: 2.2, d: 2.2, h: 14, color: 'green', label: 'GET /history', icon: 'clock' }),
        },
        links: { a: ln('d1', 'ep1'), b: ln('d1', 'ep2'), c: ln('d2', 'ep1'), d: ln('d2', 'ep2') },
      }, { hud: [['Auth code copies', 1, 'good']], events: [par(pk('a', 'user', { c: 'user' }), pk('d', 'session', { c: 'data' }))] }),
      S('Free documentation', 'OPENAPI', 'From the same type hints FastAPI publishes `/openapi.json` and an interactive page at `/docs`. Front-end developers can try every endpoint, and client SDKs can be generated from the schema.', {
        ents: {
          d1: null, d2: null, ep1: null, ep2: null,
          sch: card(-180, 0, '/openapi.json', ['"paths": {', '  "/ask": {"post": {...}},', '  "/history": {"get": {...}}', '}'], { tone: 'paper' }),
          docs: laptop(...xy(170, 0), { label: '/docs (interactive)', icon: 'globe' }),
        },
        links: { a: ln('sch', 'docs') },
      }, { hud: [['Docs written by hand', 0, 'good']], events: [pk('a', 'schema', { c: 'data' })] }),
      S('Run it with an ASGI server', 'RUN', 'FastAPI is the application; **Uvicorn** is the server that speaks HTTP and calls it. In development `fastapi dev main.py` or `uvicorn main:app --reload` restarts on changes. In production you run several worker processes behind a reverse proxy.', {
        ents: {
          sch: null, docs: null,
          px: blk(...xy(-230, 0), { w: 2, d: 2, h: 14, color: 'slab', label: 'reverse proxy', icon: 'shield' }),
          w1: srv(...xy(40, -90), { n: 2, label: 'uvicorn worker 1' }),
          w2: srv(...xy(40, 0), { n: 2, label: 'uvicorn worker 2' }),
          w3: srv(...xy(40, 90), { n: 2, label: 'uvicorn worker 3' }),
          appb: blk(...xy(260, 0), { w: 2.2, d: 2.2, h: 14, color: 'teal', label: 'FastAPI app', icon: 'code' }),
        },
        links: { a: ln('px', 'w1'), b: ln('px', 'w2'), c: ln('px', 'w3'), d: ln('w1', 'appb', { style: 'dashed' }), e: ln('w2', 'appb', { style: 'dashed' }), f: ln('w3', 'appb', { style: 'dashed' }) },
        flows: [{ route: ['a'], kind: 'request', rate: 1.2 }, { route: ['b'], kind: 'request', rate: 1 }, { route: ['c'], kind: 'request', rate: 0.9 }],
      }, { hud: [['Workers', 3]] }),
    ],
    examples: [
      'A `/ask` endpoint that takes a question, retrieves context and calls a model, protected by a `current_user` dependency.',
      'A `/health` endpoint used by Docker and Kubernetes probes.',
      'Wrapping a local embedding model in FastAPI so other services can call it over HTTP.',
    ],
    code: { lang: 'python', title: 'main.py', src: `
from fastapi import Depends, FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Support Bot API")

class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    top_k: int = Field(default=4, ge=1, le=20)

class AskResponse(BaseModel):
    answer: str
    sources: list[str]

@app.post("/ask", response_model=AskResponse)
async def ask(req: AskRequest, user=Depends(current_user)):
    chunks = await retrieve(req.question, k=req.top_k, tenant=user["org_id"])
    answer = await generate(req.question, chunks)
    return AskResponse(answer=answer, sources=[c.id for c in chunks])

# run:  uvicorn main:app --reload`, caption: 'Input limits, output shape, auth and async model calls in a few lines.' },
    details: [
      'FastAPI is built on Starlette (the ASGI toolkit) and Pydantic (validation). Its docs are the authoritative guide and change with releases.',
      'An `async def` endpoint runs on the event loop, so blocking calls inside it stall every request. Plain `def` endpoints are run in a thread pool instead.',
      '`response_model` filters the output to the declared fields, which helps avoid leaking internal fields.',
      '`app.dependency_overrides` lets tests swap real dependencies, such as the model client, for fakes.',
    ],
    myths: [
      ['"FastAPI is fast, so my endpoint will be fast."', 'The framework overhead is small. Your model calls, database queries and blocking code decide the latency.'],
      ['"async def makes code run in parallel."', 'It lets the server work on other requests while one awaits I/O. CPU-heavy work still blocks unless moved elsewhere.'],
    ],
    recap: ['Type-hinted functions become validated endpoints.', 'Depends shares auth, sessions and config.', 'OpenAPI docs are generated, and Uvicorn serves the app.'],
    quiz: [
      Q('A client sends `top_k=100` but the model declares `le=20`. What happens?', ['The value is clipped to 20', 'FastAPI returns 422 before your code runs', 'The request succeeds', 'The server crashes'], 1, 'Validation fails against the declared constraint, so FastAPI responds with 422 and a description of the error.'),
      Q('What is `Depends(current_user)` for?', ['Making the endpoint async', 'Running reusable setup such as auth and injecting its result', 'Generating docs', 'Caching responses'], 1, 'Dependencies run before the endpoint and pass their result in, so shared logic lives in one place.'),
      Q('Which tool actually listens on the port and speaks HTTP?', ['Pydantic', 'FastAPI', 'Uvicorn', 'OpenAPI'], 2, 'Uvicorn is the ASGI server. FastAPI is the application it calls for each request.'),
    ],
    refs: ['fastapi', 'fastapi-tutorial', 'fastapi-async', 'pydantic-models'],
  },
  {
    id: 'p1-3-pydantic-validation', minutes: 13, level: 'Beginner',
    summary: 'Pydantic checks and converts data against Python type hints, so bad input fails loudly at the edge instead of deep inside your code.',
    keywords: ['pydantic', 'basemodel', 'validation', 'field', 'validator', 'coercion', 'strict', 'model_validate', 'json schema'],
    goals: ['Define a model with types and constraints', 'Understand coercion versus strict mode', 'Write a custom field validator', 'Validate model output against a schema'],
    what: '**Pydantic** is a Python library that validates data using type hints. You declare a class that inherits from `BaseModel`, list fields with their types and constraints, and Pydantic checks incoming data, converts compatible values, and raises a `ValidationError` listing every problem.',
    why: 'Data crossing a boundary is untrusted: API requests, config files, rows from a CSV and especially structured output from a language model. Validating at the boundary means the rest of your code can trust the types. Pydantic models also produce JSON Schema, which many model APIs accept to constrain structured output.',
    analogy: 'Pydantic is airport security for data. Every item is scanned against a list of rules before it reaches the gate, and a rejected bag comes with a note saying exactly which rule it broke.',
    steps: [
      S('Declare the shape', 'MODEL', 'Each field has a type and optional constraints with `Field(...)`. Fields without defaults are required. This one class documents the data, validates it and can export a JSON Schema.', {
        ents: {
          m: card(0, 0, 'class Ticket(BaseModel)', ['id: int', 'email: EmailStr', 'priority: Literal["low", "high"]', 'summary: str = Field(max_length=200)', 'tags: list[str] = []'], { tone: 'blue' }),
        },
      }, { hud: [['Required fields', 4], ['Optional', 1]] }),
      S('Validation and coercion', 'VALIDATE', '`Ticket.model_validate(data)` checks each field. In the default lax mode, compatible values are converted: the string `"42"` becomes the int `42`. Values that cannot fit, such as `"urgent"` for a `Literal`, are errors.', {
        ents: {
          m: null,
          inp: card(-230, 0, 'input dict', ['"id": "42"', '"email": "ana@x.io"', '"priority": "high"', '"summary": "Login fails"'], { tone: 'amber' }),
          v: shield(...xy(0, 0), { label: 'model_validate' }),
          out: card(230, 0, 'Ticket', [{ t: 'id=42  (int)', c: 'g' }, 'email=ana@x.io', 'priority=high', 'summary=Login fails', 'tags=[]'], { tone: 'green' }),
        },
        links: { a: ln('inp', 'v'), b: ln('v', 'out') },
      }, { hud: [['Coerced', '"42" to 42']], events: [pk('a', 'dict', { c: 'data' }), pulse('v', 'ok'), pk('b', 'Ticket', { c: 'response' })] }),
      S('All errors at once', 'ERRORS', 'When several fields are wrong, Pydantic reports all of them with their location and reason. You can return that list to the client or feed it back to a model so it can correct its output.', {
        ents: {
          inp: card(-230, 0, 'input dict', ['"id": "abc"', '"email": "not-an-email"', '"priority": "urgent"'], { tone: 'red' }),
          out: card(230, 0, '3 validation errors', [{ t: 'id: not a valid integer', c: 'r' }, { t: 'email: not a valid email', c: 'r' }, { t: "priority: must be 'low' or 'high'", c: 'r' }, { t: 'summary: field required', c: 'r' }], { tone: 'red' }),
        },
      }, { hud: [['Errors reported', 4, 'bad']], events: [pk('a', 'dict', { c: 'fail' }), set({ v: { color: 'red', mark: 'bad' } }), pulse('v', 'fail'), pk('b', 'ValidationError', { c: 'fail' })] }),
      S('Custom rules', 'VALIDATORS', 'Types cannot express every rule. A `@field_validator` runs your own check on one field; a `@model_validator` can compare fields, for example "end date after start date". Raise `ValueError` with a clear message to reject.', {
        ents: {
          inp: null, v: null, out: null,
          code: card(0, 0, 'custom validator', ['@field_validator("summary")', '@classmethod', 'def no_secrets(cls, v: str) -> str:', '    if "sk-" in v:', '        raise ValueError("looks like an API key")', '    return v.strip()'], { tone: 'paper' }),
        },
      }, { hud: [['Rule', 'no keys in summary']] }),
      S('Guard model output', 'LLM OUTPUT', 'Ask the model for JSON matching `Ticket.model_json_schema()`, then validate the reply with `Ticket.model_validate_json(text)`. If it fails, retry with the error message included, or fall back. Your downstream code only ever sees a valid `Ticket`.', {
        ents: {
          code: null,
          llm: bot(...xy(-260, 0), { label: 'model' }),
          v: shield(...xy(-20, 0), { label: 'model_validate_json' }),
          app: srv(...xy(220, -60), { n: 2, label: 'ticket system' }),
          retry: blk(...xy(220, 90), { w: 2, d: 2, h: 12, color: 'red', label: 'retry with errors', icon: 'replay' }),
        },
        links: { a: ln('llm', 'v'), ok: ln('v', 'app'), bad: ln('v', 'retry'), back: ln('retry', 'llm', { style: 'dashed', curve: 0.25 }) },
      }, { hud: [['Invalid reaching app', 0, 'good']], events: [pk('a', 'JSON', { c: 'message' }), pk('bad', 'error list', { c: 'fail' }), pk('back', 'fix: priority', { c: 'fail' }), pk(['a', 'ok'], 'valid Ticket', { c: 'response' })] }),
    ],
    examples: [
      'FastAPI request and response bodies declared as Pydantic models.',
      'Loading settings from environment variables with `pydantic-settings`, failing at startup if a key is missing.',
      'Extracting invoice fields from documents with a model, then validating totals and dates with a model validator.',
    ],
    code: { lang: 'python', title: 'validate model output', src: `
from typing import Literal
from pydantic import BaseModel, Field, ValidationError, field_validator

class Ticket(BaseModel):
    priority: Literal["low", "high"]
    summary: str = Field(max_length=200)

    @field_validator("summary")
    @classmethod
    def strip(cls, v: str) -> str:
        return v.strip()

schema = Ticket.model_json_schema()          # send to the model as the target shape
try:
    ticket = Ticket.model_validate_json(model_reply)
except ValidationError as e:
    print(e.errors())                        # list of {loc, msg, type}
    # retry: include e.errors() in a follow-up prompt`, caption: 'The same class produces the schema you request and the check you apply.' },
    details: [
      'Pydantic v2 has a core written in Rust and uses methods such as `model_validate`, `model_dump` and `model_json_schema`. Older v1 code used `parse_obj` and `.dict()`.',
      'Strict mode (`ConfigDict(strict=True)` or `Field(strict=True)`) turns off coercion, so `"42"` is rejected for an int field.',
      'By default extra unknown fields are ignored. Set `extra="forbid"` to reject them, which catches typos in client payloads.',
      '`model_dump(mode="json")` produces JSON-safe values, for example datetimes as ISO strings.',
    ],
    myths: [
      ['"Type hints are checked by Python at runtime."', 'Python ignores hints at runtime. Pydantic reads them and does the checking.'],
      ['"Structured output mode means I do not need validation."', 'It improves format compliance, but business rules such as ranges, cross-field checks and allowed values still need validating.'],
    ],
    recap: ['BaseModel fields declare types and constraints.', 'Validation coerces compatible values and reports every error.', 'Validate all boundary data, including model output.'],
    quiz: [
      Q('In default mode, what happens to `{"id": "42"}` for a field `id: int`?', ['ValidationError', 'id becomes the int 42', 'id stays the string "42"', 'The field is dropped'], 1, 'Lax mode converts compatible values. Strict mode would reject the string.'),
      Q('Where should you check that `end_date` is after `start_date`?', ['In a field type', 'In a model validator that sees both fields', 'In the database only', 'Nowhere, the model handles it'], 1, 'A model-level validator runs with all fields available, so it can compare them.'),
      Q('Why validate a model\'s JSON reply even when it parses?', ['Parsing is slow', 'Fields can be missing, wrong type or outside allowed values', 'JSON cannot represent strings', 'It is required by HTTP'], 1, 'Parsing only checks syntax. Validation checks that the data matches the shape and rules your code relies on.'),
    ],
    refs: ['pydantic', 'pydantic-models', 'pydantic-validators', 'fastapi-tutorial'],
  },
  {
    id: 'p1-3-asynchronous-request-handling', minutes: 14, level: 'Intermediate',
    summary: 'An async server keeps handling other requests while one waits on a slow model or database call, so a single process can serve many users at once.',
    keywords: ['async', 'concurrency', 'event loop', 'asgi', 'blocking', 'threadpool', 'latency', 'throughput', 'semaphore'],
    goals: ['Explain why waiting on I/O wastes workers', 'See how the event loop interleaves requests', 'Spot blocking calls in async code', 'Limit concurrency to protect upstream services'],
    what: '**Asynchronous request handling** means a server process does not sit idle while a request waits on I/O such as a model API call. With `async`/`await`, the request pauses at the `await`, the event loop runs other requests, and the paused one resumes when its data arrives.',
    why: 'Model calls often take one to thirty seconds, and most of that time the server is just waiting. A synchronous worker that handles one request at a time would need hundreds of processes to serve hundreds of users. An async server can hold hundreds of waiting requests in one process, which cuts cost and improves latency under load.',
    analogy: 'A synchronous waiter takes one table\'s order, stands at the kitchen until the food is ready, serves it, and only then greets the next table. An async waiter puts in the order, serves other tables, and comes back when the kitchen bell rings.',
    steps: [
      S('Synchronous: one at a time', 'SYNC', 'Three requests arrive. A blocking worker handles request A, waits 2 seconds for the model, then starts B. Request C waits more than 4 seconds before work even begins, although the CPU was idle most of that time.', {
        ents: {
          tl: plot(0, 0, { w: 560, h: 210, xr: [0, 7], yr: [0, 3.4], xl: 'seconds', title: 'one blocking worker', items: [
            rect([0, 2.2], [0.2, 2.8], { c: 'o', fo: 0.9 }), rect([0.2, 2.2], [2.2, 2.8], { c: 's', fo: 0.35 }), label([1.20, 2.40], 'A: waits for model', { fs: 8.5 }),
            rect([2.2, 1.2], [2.4, 1.8], { c: 'o', fo: 0.9 }), rect([2.4, 1.2], [4.4, 1.8], { c: 's', fo: 0.35 }), label([3.40, 1.40], 'B: waits', { fs: 8.5 }),
            rect([4.4, 0.2], [4.6, 0.8], { c: 'o', fo: 0.9 }), rect([4.6, 0.2], [6.6, 0.8], { c: 's', fo: 0.35 }), label([5.60, 0.40], 'C: waits', { fs: 8.5 }),
          ] }),
        },
      }, { hud: [['Last response at', '6.6 s', 'bad'], ['CPU busy', '9%']] }),
      S('Async: interleave the waiting', 'ASYNC', 'With `await client.post(...)`, request A hands control back to the event loop while it waits. The loop starts B and C straight away. All three wait for the model at the same time, and all three finish shortly after 2 seconds.', {
        ents: {
          tl: plot(0, 0, { w: 560, h: 210, xr: [0, 7], yr: [0, 3.4], xl: 'seconds', title: 'one async worker', items: [
            rect([0, 2.2], [0.2, 2.8], { c: 'o', fo: 0.9 }), rect([0.2, 2.2], [2.2, 2.8], { c: 's', fo: 0.35 }), label([1.20, 2.40], 'A: awaits', { fs: 8.5 }),
            rect([0.2, 1.2], [0.4, 1.8], { c: 'o', fo: 0.9 }), rect([0.4, 1.2], [2.4, 1.8], { c: 's', fo: 0.35 }), label([1.40, 1.40], 'B: awaits', { fs: 8.5 }),
            rect([0.4, 0.2], [0.6, 0.8], { c: 'o', fo: 0.9 }), rect([0.6, 0.2], [2.6, 0.8], { c: 's', fo: 0.35 }), label([1.60, 0.40], 'C: awaits', { fs: 8.5 }),
          ] }),
        },
      }, { hud: [['Last response at', '2.6 s', 'good'], ['Processes', 1]] }),
      S('The event loop in action', 'EVENT LOOP', 'Inside the process, one event loop keeps a list of paused tasks. When a network response arrives for B, the loop resumes B at its `await`. No task runs in parallel on the CPU; they take turns at the points where they wait.', {
        ents: {
          tl: null,
          loop: blk(...xy(0, 0), { w: 2.6, d: 2.6, h: 16, color: 'teal', label: 'event loop', icon: 'replay' }),
          a: ball(...xy(-220, -90), { r: 11, color: 'orange', label: 'A awaiting' }),
          b: ball(...xy(-220, 0), { r: 11, color: 'orange', label: 'B awaiting' }),
          c: ball(...xy(-220, 90), { r: 11, color: 'orange', label: 'C awaiting' }),
          m: cld(...xy(240, 0), { label: 'model API', icon: 'brain' }),
        },
        links: { la: ln('a', 'loop'), lb: ln('b', 'loop'), lc: ln('c', 'loop'), lm: ln('loop', 'm') },
      }, { hud: [['Tasks paused', 3]], events: [pk('lm', 'A, B, C calls', { c: 'request' }), pk('lm', 'reply for B', { c: 'response', back: true }), set({ b: { c: 'g', label: 'B resumed' } }), pk('lm', 'reply for A', { c: 'response', back: true }), set({ a: { c: 'g', label: 'A resumed' } })] }),
      S('One blocking call stalls everyone', 'BLOCKING', 'Calling `time.sleep(2)`, the synchronous `requests` library or a heavy CPU loop inside an `async def` endpoint freezes the event loop. Every other request stops too. Use async clients, or move blocking work to a thread or process pool.', {
        ents: {
          loop: blk(...xy(0, 0), { w: 2.6, d: 2.6, h: 16, color: 'red', label: 'event loop (frozen)', icon: 'alert' }),
          a: ball(...xy(-220, -90), { r: 11, color: 'red', label: 'requests.post(...)' }),
          b: ball(...xy(-220, 0), { r: 11, color: 'slab', label: 'B stuck' }),
          c: ball(...xy(-220, 90), { r: 11, color: 'slab', label: 'C stuck' }),
        },
      }, { hud: [['Other requests served', 0, 'bad']], events: [note('loop', 'sync call inside async def', { hold: 2000 })] }),
      S('Limit how much you send', 'BACKPRESSURE', 'Async makes it easy to fire 500 model calls at once, which trips provider rate limits. An `asyncio.Semaphore(10)` lets only 10 calls run at a time while the rest wait their turn, keeping throughput high without errors.', {
        ents: {
          a: null, b: null, c: null, loop: null,
          q: que(...xy(-230, 0), { n: 6, label: '500 queued calls' }),
          sem: lock(...xy(0, 0), { label: 'Semaphore(10)' }),
          m: cld(...xy(240, 0), { label: 'model API', icon: 'brain' }),
        },
        links: { a: ln('q', 'sem'), b: ln('sem', 'm') },
        flows: [{ route: ['a', 'b'], kind: 'request', rate: 2 }],
      }, { hud: [['In flight', '10 max'], ['429 errors', 0, 'good']] }),
    ],
    examples: [
      'A chat endpoint that awaits retrieval and generation with `httpx.AsyncClient` so one process serves many concurrent users.',
      'Running embedding calls for 2,000 chunks with `asyncio.gather` behind a semaphore of 16.',
      'Moving PDF parsing (CPU heavy) into `run_in_threadpool` or a worker process so the API stays responsive.',
    ],
    code: { lang: 'python', title: 'async endpoint with a concurrency limit', src: `
import asyncio, httpx
from fastapi import FastAPI

app = FastAPI()
client = httpx.AsyncClient(timeout=60)
limit = asyncio.Semaphore(10)              # at most 10 model calls at once

async def call_model(prompt: str) -> str:
    async with limit:
        r = await client.post(MODEL_URL, json={"prompt": prompt})
        r.raise_for_status()
        return r.json()["text"]

@app.post("/summarize-many")
async def summarize_many(texts: list[str]):
    results = await asyncio.gather(*(call_model(t) for t in texts))
    return {"summaries": results}`, caption: 'A shared async client, awaited calls and a semaphore that respects upstream limits.' },
    details: [
      'Async improves throughput for I/O-bound work. It does not speed up a single request, and it does not help CPU-bound work such as running a model locally on the CPU.',
      'Reuse one HTTP client per process. Creating a new client per request wastes connection setup time.',
      'In FastAPI, a plain `def` endpoint is run in a thread pool, which is a safe choice when you must use blocking libraries.',
      'Set timeouts on every outbound call. A hung upstream request otherwise holds memory and a concurrency slot forever.',
    ],
    myths: [
      ['"async makes Python multi-core."', 'One event loop runs on one thread. For multiple cores, run several worker processes.'],
      ['"More concurrency is always faster."', 'Past the upstream rate limit or database pool size, more concurrency only creates errors and queueing.'],
    ],
    recap: ['Awaiting I/O lets one process serve many requests.', 'Never block the event loop inside async code.', 'Bound concurrency to respect upstream limits.'],
    quiz: [
      Q('An `async def` endpoint calls `time.sleep(5)`. What happens to other requests?', ['They run normally', 'They are blocked for 5 seconds', 'They run on another core', 'They are rejected with 503'], 1, '`time.sleep` blocks the thread running the event loop, so no other task can run until it returns. Use `await asyncio.sleep` instead.'),
      Q('What kind of work benefits most from async?', ['CPU-heavy matrix math', 'Waiting on network calls such as model APIs', 'Sorting a list', 'Compressing images'], 1, 'Async shines when tasks spend most of their time waiting on I/O, because others can run during the wait.'),
      Q('Why wrap model calls in a semaphore?', ['To encrypt them', 'To cap simultaneous calls and avoid rate limit errors', 'To make them synchronous', 'To cache results'], 1, 'The semaphore allows only N calls at a time, keeping you under the provider\'s limits while still running calls concurrently.'),
    ],
    refs: ['py-asyncio', 'fastapi-async'],
  },
  {
    id: 'p1-3-background-tasks-and-queues', minutes: 14, level: 'Intermediate',
    summary: 'Long jobs such as document ingestion move out of the request into background workers fed by a queue, so the API answers fast and work survives failures.',
    keywords: ['background task', 'queue', 'worker', 'celery', 'redis', 'job status', 'retry', 'idempotent', 'dead letter'],
    goals: ['Decide when work belongs in the background', 'Describe producer, queue and worker roles', 'Report job status to clients', 'Handle retries and poison messages'],
    what: 'A **background task** is work done after or outside the HTTP request that triggered it. For small jobs, a framework feature like FastAPI\'s `BackgroundTasks` runs a function after the response is sent. For larger or important jobs, the API puts a message on a **queue** (for example in Redis or RabbitMQ) and separate **worker** processes take jobs from the queue and run them.',
    why: 'Ingesting a 300-page PDF, re-embedding a knowledge base or running an evaluation suite can take minutes. Holding an HTTP request open that long leads to timeouts and lost work if the server restarts. Queues let the API reply immediately with a job id, spread work across workers and retry failures.',
    analogy: 'A dry cleaner takes your clothes, hands you a ticket and sends you home. The cleaning happens in the back by whoever is free. You come back with the ticket to check whether it is ready.',
    steps: [
      S('Do not make the client wait', 'PROBLEM', 'If `/ingest` parses, chunks and embeds a large PDF inside the request, the client waits minutes, proxies time out after 30 to 60 seconds, and a deploy in the middle loses the work.', {
        ents: {
          u: usr(...xy(-260, 0), { label: 'client' }),
          api: srv(...xy(0, 0), { n: 2, label: 'API doing all work', color: 'red' }),
          pdf: doc(...xy(230, 0), { label: '300-page PDF', n: 3 }),
        },
        links: { a: ln('u', 'api'), b: ln('api', 'pdf') },
      }, { hud: [['Request time', '4 min', 'bad'], ['Proxy timeout', '60 s', 'bad']], events: [pk('a', 'POST /ingest', { c: 'request' }), note('api', 'still working...', { hold: 1500 }), pk('a', '504 timeout', { c: 'fail', back: true })] }),
      S('Enqueue and answer fast', 'ENQUEUE', 'The API validates the request, stores the file, puts a small message `{job_id, file_path}` on the queue and returns `202 Accepted` with the job id in milliseconds.', {
        ents: {
          api: srv(...xy(-40, 0), { n: 2, label: 'API' }),
          pdf: null,
          q: que(...xy(200, 0), { n: 5, label: 'job queue' }),
        },
        links: { b: null, e: ln('api', 'q') },
      }, { hud: [['Response', '202 in 40 ms', 'good']], events: [pk('a', 'POST /ingest', { c: 'request' }), pk('e', 'job 81', { c: 'message', sq: true }), pk('a', '202 job_id=81', { c: 'response', back: true })] }),
      S('Workers pull jobs', 'WORKERS', 'Worker processes, often on separate machines, take messages from the queue and do the heavy work. Add workers to go faster. Because the queue holds jobs until a worker acknowledges completion, a crashed worker\'s job can be redelivered.', {
        ents: {
          u: null,
          w1: srv(...xy(250, -110), { n: 2, label: 'worker 1', color: 'green' }),
          w2: srv(...xy(250, 0), { n: 2, label: 'worker 2', color: 'green' }),
          w3: srv(...xy(250, 110), { n: 2, label: 'worker 3', color: 'green' }),
          q: que(...xy(40, 0), { n: 5, label: 'job queue' }),
          api: srv(...xy(-200, 0), { n: 2, label: 'API' }),
        },
        links: { a: null, e: ln('api', 'q'), x1: ln('q', 'w1'), x2: ln('q', 'w2'), x3: ln('q', 'w3') },
        flows: [{ route: ['e'], kind: 'message', rate: 1.2 }, { route: ['x1'], kind: 'message', rate: 0.5 }, { route: ['x2'], kind: 'message', rate: 0.5 }, { route: ['x3'], kind: 'message', rate: 0.4 }],
      }, { hud: [['Workers', 3], ['Queue depth', 12]] }),
      S('Report progress', 'STATUS', 'Workers write status to a database or cache: `queued`, `running 40%`, `done` or `failed` with an error. The client polls `GET /jobs/81`, or receives a webhook or server-sent event when it finishes.', {
        ents: {
          w1: null, w3: null, e: null,
          q: null,
          st: db(...xy(30, 0), { label: 'job status store' }),
          s: tbl(30, -170, ['job', 'state', 'progress'], [['79', 'done', '100%'], ['80', 'running', '62%'], ['81', 'queued', '0%']], { title: 'jobs', hl: { 2: 'y' } }),
          u: usr(...xy(-250, 40), { label: 'client' }),
        },
        links: { x1: null, x3: null, x2: ln('w2', 'st'), poll: ln('u', 'st', { label: 'GET /jobs/81' }) },
      }, { hud: [['Job 81', 'queued']], events: [pk('poll', 'poll', { c: 'request' }), set({ s: { rows: [['79', 'done', '100%'], ['80', 'done', '100%'], ['81', 'running', '35%']], hl: { 2: 'b' } } }), pk('x2', 'progress 35%', { c: 'data', back: true }), set({ s: { rows: [['79', 'done', '100%'], ['80', 'done', '100%'], ['81', 'done', '100%']], hl: { 2: 'g' } } })] }),
      S('Retries and poison messages', 'FAILURE', 'Transient failures (a model timeout) should be retried with backoff. A job that fails every time, such as a corrupted file, is a **poison message**: after a few attempts move it to a **dead-letter queue** for inspection, so it does not block others. Make jobs idempotent so a retry cannot double-charge or duplicate data.', {
        ents: {
          s: null, st: null, poll: null, u: null, api: null,
          q: que(...xy(-170, 0), { n: 5, label: 'job queue' }),
          w2: srv(...xy(60, 0), { n: 2, label: 'worker' }),
          dlq: que(...xy(260, 100), { n: 2, label: 'dead-letter queue', color: 'red' }),
          ok: db(...xy(260, -90), { label: 'vector store' }),
        },
        links: { x2: ln('q', 'w2'), d: ln('w2', 'dlq'), o: ln('w2', 'ok') },
      }, { hud: [['Max attempts', 3], ['Dead letters', 1, 'warn']], events: [pk('x2', 'corrupt.pdf try 1', { c: 'poison', sq: true }), pk('x2', 'try 3', { c: 'poison', sq: true }), pk('d', 'give up', { c: 'fail', sq: true }), pk(['x2', 'o'], 'next job', { c: 'response' })] }),
    ],
    examples: [
      'Document upload returns a job id; a worker parses, chunks, embeds and indexes the file, then marks the document ready.',
      'Nightly evaluation runs scheduled as queued jobs that write scores to a dashboard.',
      'Sending a feedback email after a response using FastAPI `BackgroundTasks`, since losing it on a crash is acceptable.',
    ],
    code: { lang: 'python', title: 'two levels of background work', src: `
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()

# 1) light, best-effort work: runs after the response is sent
@app.post("/feedback")
def feedback(item: dict, tasks: BackgroundTasks):
    tasks.add_task(send_thank_you_email, item["email"])
    return {"ok": True}

# 2) heavy, important work: hand it to a queue-backed worker
@app.post("/documents", status_code=202)
def ingest(doc: dict):
    job_id = save_upload(doc)
    ingest_document.delay(job_id)        # e.g. a Celery task, retried by workers
    return {"job_id": job_id, "status_url": f"/jobs/{job_id}"}`, caption: 'Framework background tasks die with the process; a queue survives restarts and spreads load.' },
    details: [
      'FastAPI `BackgroundTasks` run in the same process after the response. If the process restarts, they are lost, so use them only for small, optional work.',
      'Common queue tools in Python include Celery, RQ, Dramatiq and arq, with Redis or RabbitMQ as the broker. Managed options include SQS and Pub/Sub.',
      'Most queues deliver "at least once", so a job may run twice. Design jobs to be idempotent, for example by upserting chunks keyed by document id and position.',
      'Track queue depth and job age as metrics. A growing queue means you need more workers or a slower intake.',
    ],
    myths: [
      ['"A queue guarantees each job runs exactly once."', 'Most systems guarantee at least once. Duplicates happen after timeouts and crashes, so jobs must tolerate repeats.'],
      ['"Background tasks make the work faster."', 'They make the response faster. The work takes as long as before; it just no longer blocks the user.'],
    ],
    recap: ['Return 202 with a job id; do heavy work in workers.', 'Workers scale out and queues survive restarts.', 'Retry transient failures, dead-letter poison jobs, keep jobs idempotent.'],
    quiz: [
      Q('Which status code fits "job accepted, not finished yet"?', ['200', '201', '202', '204'], 2, '202 Accepted signals that the request was received and will be processed later.'),
      Q('A job fails on every attempt because the file is corrupt. What should happen?', ['Retry forever', 'Move it to a dead-letter queue after a few attempts', 'Delete the queue', 'Restart all workers'], 1, 'Endless retries waste capacity. A dead-letter queue sets it aside for investigation while other jobs continue.'),
      Q('Why must queued jobs be idempotent?', ['Queues compress duplicate jobs', 'A job may be delivered and run more than once', 'It makes jobs faster', 'Workers cannot read jobs otherwise'], 1, 'At-least-once delivery means repeats happen. Idempotent jobs give the same result when repeated.'),
    ],
    refs: ['fastapi-bg', 'celery', 'redis-docs'],
  },
  {
    id: 'p1-3-api-error-handling-rate-limits-and-retries', minutes: 15, level: 'Intermediate',
    summary: 'Robust clients classify errors, retry only the transient ones with exponential backoff and jitter, and respect rate limits; robust servers return clear, consistent errors.',
    keywords: ['error handling', 'rate limit', '429', 'retry', 'exponential backoff', 'jitter', 'timeout', 'circuit breaker', 'retry-after', 'idempotency'],
    goals: ['Classify errors as retryable or not', 'Implement exponential backoff with jitter', 'Respect Retry-After and rate limits', 'Return consistent errors from your own API'],
    what: '**Error handling** in APIs covers two sides. As a client, you decide what to do when a call fails: give up, fix the input, or **retry** after a wait. As a server, you return errors with the right status code and a clear body. **Rate limits** cap how many requests or tokens a caller may use per time window, and exceeding them returns `429 Too Many Requests`.',
    why: 'Model providers enforce limits on requests and tokens per minute, and they have occasional overloads and timeouts. An AI application that does not handle these fails visibly under load. One that retries badly, all clients at once with no waiting, makes the overload worse. Good retry logic is one of the cheapest reliability improvements you can make.',
    analogy: 'When a shop door says "busy, come back in 5 minutes", a polite customer waits and returns, and waits a bit longer if it is still busy. A rude crowd that pushes on the door every second keeps the shop jammed.',
    steps: [
      S('Classify the failure', 'CLASSIFY', 'Retry only what can succeed next time. Timeouts, connection resets, `429`, `500`, `502`, `503` and `504` are often transient. `400`, `401`, `403`, `404` and `422` will fail identically on every retry, so fix the request or stop.', {
        ents: {
          c: tbl(0, 0, ['failure', 'retry?', 'action'], [['timeout / connection reset', 'yes', 'backoff'], ['429 rate limited', 'yes', 'wait Retry-After'], ['500 / 502 / 503 / 504', 'yes', 'backoff, limited tries'], ['400 / 422 bad input', 'no', 'fix the request'], ['401 / 403', 'no', 'fix credentials or permissions']], { title: 'retry decision', cellC: { '0,1': 'g', '1,1': 'g', '2,1': 'g', '3,1': 'r', '4,1': 'r' } }),
        },
      }, { hud: [['Retryable classes', 3]] }),
      S('Back off exponentially', 'BACKOFF', 'Wait longer after each failure: 1 s, 2 s, 4 s, 8 s, up to a cap, and stop after a maximum number of attempts. Each failed attempt gives the service more room to recover.', {
        ents: {
          c: null,
          b: bars(0, 0, [{ l: 'try 1', v: 1, vl: '1 s' }, { l: 'try 2', v: 2, vl: '2 s' }, { l: 'try 3', v: 4, vl: '4 s' }, { l: 'try 4', v: 8, vl: '8 s' }, { l: 'try 5', v: 16, vl: '16 s', c: 'r' }], { title: 'delay before each retry', w: 420, h: 220 }),
        },
      }, { hud: [['Max attempts', 5], ['Cap', '20 s']] }),
      S('Add jitter', 'JITTER', 'If 1,000 clients all fail at the same moment and all wait exactly 2 s, they all hit the server again at the same moment. **Jitter** randomises each wait (for example a random value between 0 and the backoff) so retries spread out.', {
        ents: {
          b: null,
          p1: plot(-180, 0, { w: 300, h: 190, xr: [0, 8], yr: [0, 1000], title: 'no jitter', xl: 'seconds', yl: 'requests', items: [rect([0.9, 0], [1.1, 950], { c: 'r', fo: 0.75 }), rect([2.9, 0], [3.1, 900], { c: 'r', fo: 0.75 }), rect([6.9, 0], [7.1, 850], { c: 'r', fo: 0.75 })] }),
          p2: plot(180, 0, { w: 300, h: 190, xr: [0, 8], yr: [0, 1000], title: 'full jitter', xl: 'seconds', items: [area(fn(x => 160 + 60 * Math.sin(x * 2.1), 0, 8), { c: 'g' })] }),
        },
      }, { hud: [['Peak load', '6x lower', 'good']] }),
      S('Respect rate limits', 'RATE LIMITS', 'A `429` response often includes a `Retry-After` header saying how long to wait, and many providers return headers with your remaining requests or tokens. Wait at least that long. Better still, limit yourself on the client side so you rarely hit 429.', {
        ents: {
          p1: null, p2: null,
          app: srv(...xy(-250, 0), { n: 2, label: 'your service' }),
          bucket: meter(0, -150, [{ l: 'requests left this minute', v: 0.04, vl: '2 / 500', c: 'r' }], { title: 'rate limit' }),
          m: cld(...xy(240, 0), { label: 'model API', icon: 'brain' }),
        },
        links: { a: ln('app', 'm') },
      }, { hud: [['Status', '429', 'bad'], ['Retry-After', '12 s']], events: [pk('a', 'request', { c: 'request' }), pk('a', '429 Retry-After: 12', { c: 'fail', back: true }), note('app', 'sleep 12 s, then retry', { hold: 1600 }), set({ bucket: { items: [{ l: 'requests left this minute', v: 1, vl: '500 / 500', c: 'g' }] } }), pk('a', 'retry', { c: 'request' }), pk('a', '200 OK', { c: 'response', back: true })] }),
      S('Return errors your clients can use', 'SERVER SIDE', 'For your own API, return the matching status code and a consistent JSON body with a machine-readable type, a human message and a request id. Never leak stack traces. Log the full detail on the server under the same request id.', {
        ents: {
          app: null, bucket: null, m: null,
          good: card(-170, 0, '503 Service Unavailable', ['{"type": "upstream_unavailable",', ' "title": "Model provider is busy",', ' "retry_after": 10,', ' "request_id": "7c1e"}'], { tone: 'green', tag: { t: 'clear', c: 'g' } }),
          bad: card(190, 0, '500 Internal Server Error', ['Traceback (most recent call last):', '  File "/app/main.py", line 88', 'KeyError: OPENAI_API_KEY ...'], { tone: 'red', tag: { t: 'leaks internals', c: 'r' } }),
        },
      }, { hud: [['Stack traces sent', 0, 'good']] }),
    ],
    examples: [
      'Wrapping every model call in a retry helper that handles 429 and 5xx with capped exponential backoff and jitter.',
      'A token-bucket limiter in front of embedding calls during bulk ingestion so the job stays under the tokens-per-minute limit.',
      'Falling back to a secondary model when the primary returns repeated 503s, sometimes called a circuit breaker pattern.',
    ],
    code: { lang: 'python', title: 'retry with backoff and jitter', src: `
import random, time, httpx

RETRYABLE = {429, 500, 502, 503, 504}

def call_with_retry(send, max_attempts=5, base=1.0, cap=20.0):
    for attempt in range(1, max_attempts + 1):
        try:
            resp = send()
        except (httpx.TimeoutException, httpx.ConnectError):
            resp = None                              # transient network failure
        if resp is not None and resp.status_code not in RETRYABLE:
            resp.raise_for_status()                  # success, or a non-retryable error
            return resp
        if attempt == max_attempts:
            raise RuntimeError("gave up after retries")
        retry_after = resp.headers.get("retry-after") if resp is not None else None
        delay = float(retry_after) if retry_after and retry_after.isdigit() \\
            else random.uniform(0, min(cap, base * 2 ** (attempt - 1)))   # full jitter
        time.sleep(delay)`, caption: 'Retry only transient failures, honour Retry-After, cap the wait and the number of attempts.' },
    details: [
      'Retrying a non-idempotent request such as "charge the card" can duplicate it. Use an idempotency key, or only retry when you know the server did not process the request.',
      'Set both a per-request timeout and an overall deadline, so a retry loop cannot keep a user waiting for minutes.',
      'Most official model SDKs include retry logic with backoff. Check the defaults and configure them instead of wrapping your own retry around theirs, which multiplies attempts.',
      'A circuit breaker stops calling a failing dependency for a short period after many failures, giving it time to recover and failing fast for users.',
    ],
    myths: [
      ['"Retrying more times makes the system more reliable."', 'Unlimited retries amplify outages. Limited, delayed retries help; aggressive ones create retry storms.'],
      ['"A 429 means the provider is broken."', 'It means you exceeded your allowance. Slow down, spread load, or request a higher limit.'],
    ],
    recap: ['Retry transient errors only.', 'Use exponential backoff with jitter and a cap.', 'Honour Retry-After, and return clear errors from your own API.'],
    quiz: [
      Q('Which failure should NOT be retried unchanged?', ['503 Service Unavailable', 'Connection timeout', '422 validation error', '429 Too Many Requests'], 2, 'A 422 means the request itself is wrong. Repeating it gives the same error until the input is fixed.'),
      Q('What problem does jitter solve?', ['Slow DNS lookups', 'Many clients retrying in synchronized waves', 'Large response bodies', 'Expired tokens'], 1, 'Randomised delays spread retries over time instead of creating repeated spikes at the same instants.'),
      Q('A response says `429` with `Retry-After: 30`. Best action?', ['Retry immediately', 'Wait at least 30 seconds before retrying', 'Switch to HTTP', 'Delete the API key'], 1, 'The server is telling you when capacity is available again. Retrying earlier will most likely fail again.'),
    ],
    refs: ['mdn-429', 'aws-backoff', 'rfc9457', 'fastapi-errors'],
  },
  {
    id: 'p1-3-streaming-responses-sse-and-websockets', minutes: 15, level: 'Intermediate',
    summary: 'Streaming sends a model answer token by token as it is generated, using server-sent events for one-way updates or WebSockets for two-way conversations.',
    keywords: ['streaming', 'sse', 'server-sent events', 'websocket', 'event-stream', 'time to first token', 'chunked', 'eventsource'],
    goals: ['Explain why streaming improves perceived latency', 'Read the SSE wire format', 'Choose between SSE and WebSockets', 'Handle disconnects and errors while streaming'],
    what: '**Streaming** means the server sends a response in pieces as they become ready instead of one block at the end. **Server-sent events (SSE)** keep an HTTP response open and push text events from server to client with the `text/event-stream` format. **WebSockets** upgrade an HTTP connection into a persistent two-way channel where both sides can send messages at any time.',
    why: 'A language model can take ten seconds to write a long answer, but it produces the first token in a fraction of that. Streaming shows text as soon as it exists, which makes the app feel fast. Most model provider APIs stream with SSE, and chat interfaces, voice agents and live tool progress all rely on streaming.',
    analogy: 'Waiting for a complete response is like waiting for a whole letter to arrive. SSE is a live radio broadcast: the station talks, you listen. A WebSocket is a phone call: both sides can speak whenever they want.',
    steps: [
      S('Without streaming', 'BUFFERED', 'The server waits for the model to finish all 400 tokens, then sends the whole answer. The user stares at a spinner for the full generation time.', {
        ents: {
          u: laptop(...xy(-260, 0), { label: 'chat UI', icon: 'chat' }),
          api: srv(...xy(0, 0), { n: 2, label: 'your API' }),
          m: bot(...xy(250, 0), { label: 'model' }),
          pr: meter(0, -160, [{ l: 'tokens generated', v: 0.2, vl: '80 / 400' }, { l: 'tokens shown to user', v: 0, vl: '0', c: 'r' }], { title: 'progress' }),
        },
        links: { a: ln('u', 'api'), b: ln('api', 'm') },
      }, { hud: [['Wait before any text', '8.0 s', 'bad']], events: [pk(['a', 'b'], 'question', { c: 'request' }), set({ pr: { items: [{ l: 'tokens generated', v: 1, vl: '400 / 400' }, { l: 'tokens shown to user', v: 0, vl: '0', c: 'r' }] } }), pk(['b', 'a'], 'full answer', { c: 'response', back: true }), set({ pr: { items: [{ l: 'tokens generated', v: 1, vl: '400 / 400' }, { l: 'tokens shown to user', v: 1, vl: '400', c: 'g' }] } })] }),
      S('Stream token by token', 'STREAM', 'With streaming, each chunk is forwarded as soon as the model emits it. The user sees the first words after the **time to first token**, often well under a second, and reads while the rest arrives.', {
        ents: {
          pr: meter(0, -160, [{ l: 'tokens generated', v: 0.3, vl: '120 / 400' }, { l: 'tokens shown to user', v: 0.3, vl: '120', c: 'g' }], { title: 'progress' }),
        },
        flows: [{ route: ['b', 'a'], kind: 'message', rate: 3.5, bounce: false }],
      }, { hud: [['Time to first token', '0.4 s', 'good'], ['Total time', '8.0 s']], events: [pk(['b', 'a'], 'Paris', { c: 'token', back: true, quick: true }), pk(['b', 'a'], ' is', { c: 'token', back: true, quick: true }), pk(['b', 'a'], ' the', { c: 'token', back: true, quick: true })] }),
      S('The SSE wire format', 'SSE', 'An SSE response has `Content-Type: text/event-stream`. Each event is one or more `data:` lines followed by a blank line. Optional `event:` names the type and `id:` lets a reconnecting browser send `Last-Event-ID`. The browser `EventSource` API parses this for you and reconnects automatically.', {
        ents: {
          u: null, api: null, m: null, pr: null,
          wire: card(-160, 0, 'HTTP/1.1 200 OK  text/event-stream', ['data: {"delta": "Paris"}', '', 'data: {"delta": " is the capital"}', '', 'event: done', 'data: {"tokens": 412}', ''], { tone: 'paper' }),
          ui: card(200, 0, 'browser', ['const es = new EventSource("/stream")', 'es.onmessage = e =>', '  append(JSON.parse(e.data).delta)'], { tone: 'blue' }),
        },
        links: { w: ln('wire', 'ui') },
      }, { hud: [['Direction', 'server to client'], ['Transport', 'plain HTTP']], events: [pk('w', 'data: ...', { c: 'token' }), pk('w', 'data: ...', { c: 'token' }), pk('w', 'event: done', { c: 'ok' })] }),
      S('WebSockets talk both ways', 'WEBSOCKET', 'A WebSocket starts as an HTTP request with `Upgrade: websocket`; the server answers `101 Switching Protocols`. After that, client and server can each send messages at any time on the same connection, which suits voice agents, collaborative editing or letting the user interrupt generation.', {
        ents: {
          wire: null, ui: null,
          u: laptop(...xy(-240, 0), { label: 'voice client', icon: 'chat' }),
          api: srv(...xy(220, 0), { n: 2, label: 'agent server' }),
          up: card(-10, -150, 'handshake', ['GET /ws  Upgrade: websocket', '101 Switching Protocols'], { tone: 'amber' }),
        },
        links: { ws: ln('u', 'api', { label: 'ws:// or wss://' }) },
      }, { hud: [['Direction', 'both ways'], ['Connection', 'persistent']], events: [pk('ws', 'audio chunk', { c: 'user' }), pk('ws', 'partial reply', { c: 'response', back: true }), pk('ws', 'stop!', { c: 'user' }), pk('ws', 'cancelled', { c: 'ok', back: true })] }),
      S('Choose and handle failures', 'CHOOSE', 'Use SSE when the server pushes and the client only sends occasional normal requests: it works through most proxies and is simple. Use WebSockets for continuous two-way traffic. With either, the status code is sent before the stream starts, so errors mid-stream must be sent as events, and you must stop generation when the client disconnects.', {
        ents: {
          u: null, api: null, up: null,
          cmp: tbl(0, 0, ['', 'SSE', 'WebSocket'], [['direction', 'server to client', 'both ways'], ['protocol', 'HTTP response', 'upgraded TCP connection'], ['browser API', 'EventSource', 'WebSocket'], ['auto reconnect', 'built in', 'you write it'], ['typical AI use', 'streaming chat text', 'voice, realtime agents']], { title: 'which to use' }),
        },
      }, { hud: [['Default for chat text', 'SSE', 'good']] }),
    ],
    examples: [
      'Forwarding a provider\'s streamed chat completion to the browser through your FastAPI endpoint as SSE.',
      'Streaming agent progress events such as "searching", "reading 3 documents" and "writing answer" before the final text.',
      'A realtime voice assistant that sends microphone audio and receives speech over a WebSocket.',
    ],
    code: { lang: 'python', title: 'SSE endpoint in FastAPI', src: `
import json
from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse

app = FastAPI()

@app.post("/chat/stream")
async def chat_stream(body: dict, request: Request):
    async def events():
        try:
            async for delta in model.stream(body["message"]):   # your model client
                if await request.is_disconnected():
                    break                                       # stop paying for tokens
                yield f"data: {json.dumps({'delta': delta})}\\n\\n"
            yield "event: done\\ndata: {}\\n\\n"
        except Exception:
            yield "event: error\\ndata: {\\"message\\": \\"generation failed\\"}\\n\\n"
    return StreamingResponse(events(), media_type="text/event-stream")`, caption: 'Each event ends with a blank line; errors and completion are sent as named events.' },
    details: [
      'Reverse proxies may buffer responses and defeat streaming. Nginx, for example, can be told not to buffer with the `X-Accel-Buffering: no` response header or `proxy_buffering off`.',
      '`EventSource` only supports GET requests. To stream from a POST, browsers use `fetch` and read the response body stream instead.',
      'Streaming does not reduce total generation time or cost. It reduces the time before the user sees something.',
      'If you validate or filter output (for example for safety), decide whether to check partial text as it streams or buffer some tokens first.',
    ],
    myths: [
      ['"Streaming makes the model faster."', 'Total time is about the same. The user just starts reading earlier.'],
      ['"WebSockets are always better than SSE."', 'They are more flexible but harder to operate. For one-way text streaming, SSE is simpler and standard among model APIs.'],
    ],
    recap: ['Streaming shows output as it is generated.', 'SSE: one-way events over HTTP; WebSocket: two-way persistent channel.', 'Send mid-stream errors as events and stop work on disconnect.'],
    quiz: [
      Q('What separates two SSE events on the wire?', ['A comma', 'A blank line', 'A closing brace', 'A new HTTP request'], 1, 'Each event ends with an empty line. `data:` lines before it form the event payload.'),
      Q('Which fits a voice agent where the user can interrupt mid-answer?', ['SSE', 'WebSocket', 'A single POST', 'Polling every minute'], 1, 'Both sides need to send at any moment over one connection, which is what WebSockets provide.'),
      Q('The model fails halfway through a streamed answer. Why can you not return a 500?', ['500 is not allowed with JSON', 'The 200 status was already sent when the stream started', 'SSE has no errors', 'The browser ignores status codes'], 1, 'Headers and status go out first. Once streaming began, the error must be delivered inside the stream, for example as an `error` event.'),
    ],
    refs: ['mdn-sse', 'mdn-ws', 'rfc6455', 'fastapi-ws'],
  },
];
