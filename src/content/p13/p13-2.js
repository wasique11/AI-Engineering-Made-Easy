// Phase 13, section 2: Deployment
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, shield, cld, que, laptop, wall, lock, gpu } from '../../engine/kit.js';

export default [
  {
    id: 'p13-2-fastapi-deployment', minutes: 10, level: 'Intermediate',
    summary: 'Deploying a FastAPI service means running it with a production server, loading heavy resources once at startup, exposing health and readiness checks, and validating every request.',
    keywords: ['FastAPI', 'deployment', 'uvicorn', 'lifespan', 'health check', 'readiness', 'workers'],
    goals: ['Load models and clients once with a lifespan handler', 'Add liveness and readiness endpoints', 'Validate requests with Pydantic models', 'Run the app with a production command'],
    what: '**FastAPI** is a popular Python framework for AI backends. For production, four things matter. A **lifespan** handler runs code once at **startup** (load a model, open a client) and at **shutdown** (close connections), instead of on every request. **Health endpoints** let the platform check the app: **liveness** (`/healthz`: the process is running) and **readiness** (`/readyz`: dependencies are loaded and it can take traffic). **Pydantic models** validate request bodies automatically and return **422** with details when input is wrong. Finally the app runs under an ASGI server such as **Uvicorn**, for example `fastapi run app.py --workers 2`, usually behind a proxy that handles HTTPS.',
    why: 'A FastAPI app that works on a laptop can still fail in production: slow cold starts, traffic sent before it is ready, or crashes on bad input. These four habits prevent most of those failures.',
    analogy: 'A shop opening for the day: stock the shelves before opening (lifespan), put the "open" sign up only when ready (readiness), and check every order form at the counter (validation).',
    steps: [
      S('Startup', 'LIFESPAN', 'When the server starts, the lifespan handler loads the model once. Requests reuse it, and it is released on shutdown.', {
        ents: {
          s: srv(...xy(-260, 0), { label: 'FastAPI app', color: 'dark' }),
          m: gpu(...xy(220, 0), { label: 'model (loaded once)', color: 'purple' }),
        },
        links: { sm: ln('s', 'm') },
      }, { hud: [['Loads', 'once']], events: [pk('sm', 'load at startup', { c: 'request' })] }),
      S('Health and readiness', 'PROBES', 'The platform calls /healthz to check the process is alive and /readyz to check it can serve. Traffic is sent only after /readyz succeeds.', {
        ents: {
          p: shield(...xy(-260, -200), { label: 'platform probes', color: 'green' }),
        },
        links: { ps: ln('p', 's') },
      }, { hud: [['/healthz', 'ok'], ['/readyz', 'ready']], events: [pk('ps', 'GET /healthz', { c: 'request' }), pk('ps', 'GET /readyz', { c: 'request' })] }),
      S('Validation', 'VALIDATE', 'A valid question is answered. An empty question fails the Pydantic model and gets 422 with a clear message, without reaching any handler code.', {
        ents: {
          s: null, m: null, p: null,
          t: tbl(0, 0, ['request', 'status', 'body'], [['GET /healthz', '200', 'status: ok'], ['GET /readyz', '200', 'ready, model loaded'], ['POST /ask "What is RAG?"', '200', 'answer'], ['POST /ask ""', '422', 'at least 1 character']], { title: 'test client results', hl: { r: 3 } }),
        },
      }, { hud: [['Bad input', '422']] }),
      S('Run it', 'RUN', 'In production the app runs under Uvicorn with one or more worker processes, behind a proxy or load balancer that terminates HTTPS.', {
        ents: {
          t: null,
          k: card(0, 0, 'Production run', ['fastapi run app.py --port 8000 --workers 2', 'or: uvicorn app:app --host 0.0.0.0 --port 8000', 'behind a proxy: add --proxy-headers', 'one worker per container when the platform scales containers'], { tone: 'dark' }),
        },
      }, { hud: [['Server', 'Uvicorn']] }),
    ],
    examples: [
      'A RAG API that opens its vector database client once in the lifespan handler.',
      'A readiness check that fails until an embedding model has finished loading.',
      'Request models with maximum lengths so huge inputs are rejected before any model call.',
    ],
    code: { lang: 'python', title: 'lifespan, health checks and validation, tested with TestClient', src: `
# FastAPI app ready for deployment: settings from the environment, startup via lifespan, health and readiness checks.
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

STATE = {"model": None}

@asynccontextmanager
async def lifespan(app):
    STATE["model"] = f"loaded {os.environ.get('MODEL_NAME', 'demo-small')}"   # load once at startup
    yield
    STATE["model"] = None                                                       # clean up at shutdown

app = FastAPI(title="ask-api", lifespan=lifespan)

class Ask(BaseModel):
    question: str = Field(min_length=1, max_length=2000)

@app.get("/healthz")            # liveness: the process is running
def healthz(): return {"status": "ok"}

@app.get("/readyz")             # readiness: dependencies are loaded and the app can serve traffic
def readyz():
    if STATE["model"] is None: raise HTTPException(503, "not ready")
    return {"status": "ready", "model": STATE["model"]}

@app.post("/ask")
def ask(body: Ask): return {"answer": f"(answer to: {body.question})"}

with TestClient(app) as client:                     # runs the lifespan, like a real server start
    print(client.get("/healthz").json())
    print(client.get("/readyz").json())
    print(client.post("/ask", json={"question": "What is RAG?"}).json())
    r = client.post("/ask", json={"question": ""})
    print(r.status_code, r.json()["detail"][0]["msg"])
print("production command: fastapi run app.py --port 8000 --workers 2")`, caption: 'Output: health and readiness responses, an answer, a 422 for an empty question, and the production command. TestClient runs the lifespan just like a real server start. Tested with FastAPI 0.166.0.' },
    details: [
      'When a container platform runs several replicas, one Uvicorn worker per container is usually simpler than many workers per container.',
      'Readiness should check what the app truly needs (model loaded, database reachable), not just return ok.',
      'Set timeouts on outgoing model calls so a slow provider cannot hold every worker.',
    ],
    myths: [
      ['"The development server is fine for production."', 'Use a production command with proper workers, and turn off auto-reload.'],
      ['"Loading the model in each request is simpler."', 'It makes every request slow and wastes memory; load once at startup.'],
    ],
    recap: ['Lifespan for startup and shutdown.', 'Liveness and readiness endpoints.', 'Pydantic validation; run under Uvicorn.'],
    quiz: [
      Q('What is the difference between liveness and readiness?', ['None', 'Liveness: the process runs; readiness: it can serve traffic now', 'Readiness is only for databases', 'Liveness checks the model quality'], 1, 'A process can be alive but not yet ready, for example while a model loads.'),
      Q('What status does FastAPI return when a request body fails validation?', ['200', '404', '422', '500'], 2, 'FastAPI returns 422 Unprocessable Entity with details of each validation error.'),
    ],
    refs: ['fastapi-lifespan', 'fastapi-deploy-concepts', 'fastapi-testing', 'pydantic'],
  },
  {
    id: 'p13-2-docker-deployment', minutes: 10, level: 'Intermediate',
    summary: 'Docker packages an AI service and its dependencies into an image that runs the same everywhere. A good image pins versions, caches dependency layers, runs as a non-root user and includes a health check.',
    keywords: ['Docker', 'Dockerfile', 'image', 'container', 'health check', 'compose', 'non-root'],
    goals: ['Write a Dockerfile for a Python AI service', 'Order layers to use the build cache', 'Run as non-root with a health check', 'Run the service with Docker Compose'],
    what: 'A **Docker image** is a packaged file system with your code, its dependencies and a start command; a **container** is a running instance of it. A **Dockerfile** builds the image in **layers**: start from a pinned base image, copy and install **requirements first** (so that layer is reused until dependencies change), then copy the code. Good images run as a **non-root user**, declare the port, and define a **HEALTHCHECK** so Docker knows when the app is ready. **Docker Compose** describes how to run one or more containers with ports, environment variables and restart rules in a `compose.yaml` file. Images are tagged with versions so you can roll back.',
    why: 'Containers remove "works on my machine" problems and are the standard unit of deployment on almost every platform. Small mistakes, such as running as root or skipping health checks, become real security and reliability issues.',
    analogy: 'A shipping container: whatever is inside, ports and ships handle it the same way, and the label (tag) says exactly which shipment it is.',
    steps: [
      S('Build layers', 'LAYERS', 'Each Dockerfile instruction adds a layer. Requirements are installed before the code is copied, so code changes reuse the cached dependency layer.', {
        ents: {
          k: toks(0, 0, [{ t: 'FROM python:3.13-slim', c: 'k' }, { t: 'COPY requirements.txt', c: 'b' }, { t: 'RUN pip install (cached)', c: 'g' }, { t: 'COPY app.py', c: 'o' }, { t: 'USER appuser', c: 'p' }, { t: 'HEALTHCHECK + CMD', c: 'b' }], { title: 'image layers, top to bottom', maxW: 1 }),
        },
      }, { hud: [['Layers', '6']] }),
      S('Build and run', 'RUN', 'docker build creates the image ask-api:1.0.0. docker run starts a container with port 8000 published and MODEL_NAME set.', {
        ents: {
          k: null,
          d: doc(...xy(-320, 0), { label: 'Dockerfile', color: 'blue' }),
          i: blk(...xy(-40, 0), { label: 'image ask-api:1.0.0', color: 'orange' }),
          c: srv(...xy(260, 0), { label: 'container :8000', color: 'dark' }),
        },
        links: { di: ln('d', 'i'), ic: ln('i', 'c') },
      }, { hud: [['Tag', '1.0.0']], events: [pk('di', 'docker build', { c: 'request' }), pk('ic', 'docker run', { c: 'request' })] }),
      S('Healthy', 'HEALTH', 'Docker runs the health check every 10 seconds against /readyz. Once it passes, the container is marked healthy.', {
        ents: {
          h: shield(...xy(260, -200), { label: 'HEALTHCHECK: healthy', color: 'green' }),
        },
        links: { hc: ln('h', 'c') },
      }, { hud: [['Status', 'healthy'], ['User', 'appuser']], events: [pk('hc', 'GET /readyz', { c: 'request' })] }),
      S('Image checklist', 'CHECKLIST', 'These habits apply to every service image, whether it serves a model, an API or a background worker.', {
        ents: {
          d: null, i: null, c: null, h: null,
          t: tbl(0, 0, ['habit', 'why'], [['pin base image and packages', 'repeatable builds'], ['requirements before code', 'faster rebuilds'], ['non-root user', 'smaller blast radius'], ['HEALTHCHECK', 'platform knows when it is ready'], ['.dockerignore, no secrets in image', 'no leaked keys']], { title: 'Dockerfile habits' }),
        },
      }, { hud: [['Secrets', 'at run time']] }),
    ],
    examples: [
      'Shipping a RAG API as one image to staging and production with different environment variables.',
      'Running an API and a Redis cache together with Docker Compose during development.',
      'Rolling back by redeploying the previous image tag.',
    ],
    code: [
      { lang: 'dockerfile', title: 'Dockerfile for the FastAPI service', src: `
# syntax=docker/dockerfile:1
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app

# Install dependencies first so this layer is cached until requirements change.
# The optional "extra_ca" secret lets builds behind a corporate TLS proxy trust its certificate.
COPY requirements.txt .
RUN --mount=type=secret,id=extra_ca,required=false \\
    if [ -f /run/secrets/extra_ca ]; then export PIP_CERT=/run/secrets/extra_ca; fi; \\
    pip install --no-cache-dir -r requirements.txt

COPY app.py .

# Run as a non-root user.
RUN useradd --create-home appuser
USER appuser

EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \\
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/readyz', timeout=2)"

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]`, caption: 'Built with Docker 29.9.3 for the FastAPI app from the previous lesson (fastapi 0.166.0, uvicorn 0.56.0 in requirements.txt). The running container reported healthy, answered /readyz and /ask, and ran as appuser. The resulting image was about 201 MB.' },
      { lang: 'yaml', title: 'compose.yaml', src: `
services:
  api:
    build: .
    image: ask-api:1.0.0
    ports:
      - "8000:8000"
    environment:
      MODEL_NAME: demo-small
    restart: unless-stopped`, caption: 'Validated with docker compose config (Compose v5.7.1). Start with: docker compose up --build' },
    ],
    details: [
      'Use the exec form of CMD (a JSON list) so the app receives stop signals and can shut down cleanly.',
      'Pass secrets as environment variables or mounted secret files at run time, never in the image.',
      'Multi-stage builds keep build tools out of the final image; this course\'s own website image uses one.',
    ],
    myths: [
      ['"Containers are secure by default."', 'A container running as root with secrets baked in is still risky.'],
      ['"latest is a fine tag for production."', 'latest changes over time; pin versions so deploys are repeatable.'],
    ],
    recap: ['Pinned base, requirements first, code last.', 'Non-root user and HEALTHCHECK.', 'Compose for running; version tags for rollback.'],
    quiz: [
      Q('Why copy requirements.txt before the application code?', ['It is required by Docker', 'So the dependency install layer is cached when only code changes', 'To make the image smaller', 'To hide the code'], 1, 'Layers after a changed file are rebuilt; installing dependencies first keeps that slow step cached.'),
      Q('What does a HEALTHCHECK do?', ['Scans for viruses', 'Lets Docker test whether the app inside the container is working', 'Updates packages', 'Encrypts traffic'], 1, 'Docker runs the command regularly and marks the container healthy or unhealthy.'),
    ],
    refs: ['fastapi-docker', 'dockerfile-ref', 'docker-build-best', 'docker-compose'],
  },
  {
    id: 'p13-2-cloud-fundamentals', minutes: 9, level: 'Beginner',
    summary: 'Cloud computing rents computing resources on demand. Know the service models (IaaS, PaaS, SaaS, serverless), regions, shared responsibility, and how pay-per-use pricing compares with always-on servers.',
    keywords: ['cloud computing', 'IaaS', 'PaaS', 'SaaS', 'serverless', 'regions', 'shared responsibility'],
    goals: ['Describe the main cloud service models', 'Explain regions and availability zones', 'Understand the shared responsibility model', 'Compare always-on and pay-per-request costs'],
    what: '**Cloud computing** means renting compute, storage and services over the network, paying for what you use. NIST defines **service models**: **IaaS** (you rent virtual machines and manage the operating system), **PaaS** (you deploy code or containers and the platform runs them), and **SaaS** (you use finished software). **Serverless** functions and containers bill per request or per second of use. Providers run data centres in **regions**, each with several **availability zones**; choosing a region affects latency, cost and where data is stored. Under the **shared responsibility** model, the provider secures the infrastructure and you secure your configuration, data and access. AI workloads add **GPUs** and managed AI services to the menu.',
    why: 'Almost every AI product runs in the cloud. Picking the right service model and region, and knowing what you are responsible for, decides cost, speed and security.',
    analogy: 'Housing: owning a house (your own servers), renting an empty flat (IaaS), a serviced apartment (PaaS), a hotel room (SaaS), or paying per night only when you stay (serverless).',
    steps: [
      S('Service models', 'MODELS', 'The more the provider manages, the less you control and maintain.', {
        ents: {
          t: tbl(0, 0, ['model', 'you manage', 'example use'], [['IaaS', 'OS, runtime, app', 'GPU virtual machine'], ['PaaS / containers', 'app and config', 'container platform for an API'], ['serverless', 'function code', 'webhook handler'], ['SaaS', 'settings and data', 'hosted model API']], { title: 'who manages what' }),
        },
      }, { hud: [['Models', '4']] }),
      S('Regions', 'REGIONS', 'A region is a geographic area with several isolated availability zones. Deploy close to users and where data rules allow.', {
        ents: {
          t: null,
          a: cld(...xy(-260, -60), { label: 'region eu-west', color: 'blue' }),
          b: cld(...xy(260, -60), { label: 'region us-east', color: 'blue' }),
          u: usr(...xy(-260, 180), { label: 'EU users', color: 'green' }),
        },
        links: { ua: ln('u', 'a') },
      }, { hud: [['Zones per region', 'several']], events: [pk('ua', 'low latency', { c: 'request' })] }),
      S('Pay per use', 'COST', 'With made-up prices, an always-on server costs 73 dollars a month. Serverless is cheaper below about 36.5 million requests a month and more expensive above.', {
        ents: {
          a: null, b: null, u: null,
          k: bars(0, 0, [{ l: '100k req', v: 0.2, vl: '$0.20', c: 'g' }, { l: '10M req', v: 20, vl: '$20', c: 'g' }, { l: '100M req', v: 200, vl: '$200', c: 'r' }, { l: 'VM always on', v: 73, vl: '$73', c: 'b' }], { title: 'serverless vs VM per month (illustrative)', max: 200 }),
        },
      }, { hud: [['Break-even', '36.5M req']] }),
      S('Shared responsibility', 'SHARED', 'The provider secures the hardware and platform. You secure identities, configuration, network rules and data.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['provider secures', 'you secure'], [['data centres, hardware', 'user accounts and keys'], ['hypervisor, managed services', 'network and firewall rules'], ['physical network', 'data, backups, encryption settings'], ['platform patches (PaaS)', 'your code and dependencies']], { title: 'shared responsibility' }),
        },
      }, { hud: [['Misconfig', 'your risk']] }),
    ],
    examples: [
      'Running an API on a container platform in the region closest to most users.',
      'Using serverless functions for a low-traffic document upload webhook.',
      'Renting GPU instances only during nightly batch embedding jobs.',
    ],
    code: { lang: 'python', title: 'always-on versus pay-per-request cost', src: `
# Cloud fundamentals: compare an always-on server with pay-per-request (serverless) pricing. Prices are made up.
VM_PER_HOUR = 0.10                    # always-on virtual machine
SERVERLESS_PER_MILLION = 2.00         # per million requests, including compute time
HOURS_PER_MONTH = 730

def monthly(requests):
    vm = VM_PER_HOUR * HOURS_PER_MONTH
    serverless = requests / 1e6 * SERVERLESS_PER_MILLION
    return vm, serverless

for req in (100_000, 10_000_000, 100_000_000):
    vm, sl = monthly(req)
    cheaper = "serverless" if sl < vm else "VM"
    print(f"{req:>12,} requests/month: VM \${vm:>7.2f}  serverless \${sl:>7.2f}  -> {cheaper}")
print(f"break-even at {VM_PER_HOUR * HOURS_PER_MONTH / SERVERLESS_PER_MILLION * 1e6:,.0f} requests/month")`, caption: 'Output: monthly cost at three traffic levels and the break-even point of 36.5 million requests. All prices are invented for illustration; real prices vary by provider, region and resource size.' },
    details: [
      'Data residency rules can require that personal data stays in a specific region.',
      'Most cloud security incidents come from customer misconfiguration, such as public storage buckets or leaked keys.',
      'GPU capacity can be scarce in some regions; check availability before committing.',
    ],
    myths: [
      ['"The cloud provider handles all security."', 'They secure the platform; your configuration and data are your responsibility.'],
      ['"Serverless is always cheapest."', 'At steady high traffic, always-on capacity can cost less.'],
    ],
    recap: ['IaaS, PaaS, serverless, SaaS.', 'Regions and zones affect latency, cost and data location.', 'Shared responsibility.'],
    quiz: [
      Q('In IaaS, who manages the operating system?', ['The provider', 'You', 'Nobody', 'The model'], 1, 'With IaaS you rent virtual machines and manage the OS and everything above it.'),
      Q('Under shared responsibility, who is responsible for a storage bucket left public by mistake?', ['The provider', 'The customer', 'The internet provider', 'Nobody'], 1, 'Configuration of your resources is the customer\'s responsibility.'),
    ],
    refs: ['nist-cloud-def', 'twelve-factor'],
  },
  {
    id: 'p13-2-cloud-based-ai-services', minutes: 9, level: 'Beginner', status: 'evolving',
    summary: 'Cloud AI services give you models through managed APIs: directly from model makers or through cloud platforms. Choose on model availability, region, data terms, limits and integration, and keep your code provider-neutral.',
    keywords: ['managed AI services', 'model APIs', 'cloud AI platforms', 'data residency', 'provider abstraction'],
    goals: ['Name the main ways to access models in the cloud', 'Compare providers on practical criteria', 'Keep application code provider-neutral', 'Know what to check in data and usage terms'],
    what: 'You can use large models without running GPUs. Model makers offer their own **APIs**, and major cloud providers offer models through their **AI platforms**, often including the same model families; for example, Claude models are available through Anthropic\'s API, Amazon Bedrock, Google Cloud and Microsoft Foundry. Cloud platforms also offer managed **embeddings**, **vector search**, **speech** and **document** services. When choosing, compare **which models and features** are available (they can differ by platform), **regions** and data residency, **data use and retention terms**, **rate limits** and quotas, **pricing**, and integration with your existing cloud account, identity and billing. Wrap providers behind one internal interface so you can switch with configuration.',
    why: 'Managed services remove the hardest infrastructure work, but each choice brings different limits, features and data terms. A provider-neutral design keeps that choice reversible.',
    analogy: 'Buying a phone directly from the maker or through your mobile carrier: the phone may be the same, but plans, support and features differ.',
    steps: [
      S('Access paths', 'PATHS', 'Your service can reach a model directly through the model maker\'s API or through a cloud AI platform in your existing cloud account.', {
        ents: {
          a: srv(...xy(-300, 0), { label: 'your service', color: 'dark' }),
          d: cld(...xy(200, -120), { label: 'model maker API', color: 'blue' }),
          c: cld(...xy(200, 120), { label: 'cloud AI platform', color: 'blue' }),
        },
        links: { ad: ln('a', 'd'), ac: ln('a', 'c') },
      }, { hud: [['Paths', '2']], events: [pk('ad', 'request', { c: 'request' }), pk('ac', 'request', { c: 'request' })] }),
      S('Compare', 'COMPARE', 'Check the same questions for each option. Features and model versions can differ between platforms.', {
        ents: {
          a: null, d: null, c: null,
          t: tbl(0, 0, ['question', 'why it matters'], [['which models and features?', 'new features may arrive at different times'], ['which regions?', 'latency and data residency'], ['data use and retention?', 'privacy and compliance'], ['limits and quotas?', 'peak traffic'], ['billing and identity?', 'fits existing cloud account']], { title: 'selection checklist' }),
        },
      }, { hud: [['Check', 'current docs']] }),
      S('Provider-neutral code', 'ADAPTER', 'Application code calls one interface. A configuration value picks the adapter for the direct API or the cloud platform.', {
        ents: {
          t: null,
          i: blk(...xy(-260, 0), { label: 'generate() interface', color: 'purple' }),
          d: cld(...xy(200, -120), { label: 'direct-api adapter', color: 'blue' }),
          c: cld(...xy(200, 120), { label: 'cloud-platform adapter', color: 'blue' }),
        },
        links: { id: ln('i', 'd'), ic: ln('i', 'c') },
      }, { hud: [['Switch by', 'config']] }),
      S('Other managed services', 'MORE', 'Beyond chat models, managed services cover much of an AI stack.', {
        ents: {
          i: null, d: null, c: null,
          k: toks(0, 0, [{ t: 'embeddings', c: 'b' }, { t: 'vector search', c: 's' }, { t: 'speech to text', c: 'o' }, { t: 'document parsing', c: 'g' }, { t: 'batch processing', c: 'p' }], { title: 'managed building blocks' }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'Using a model through your company\'s existing cloud account to reuse billing and access controls.',
      'Choosing an EU region for a European customer\'s data.',
      'Switching providers during an outage by changing one configuration value.',
    ],
    code: { lang: 'python', title: 'one interface, two provider adapters', src: `
# Cloud AI services: one internal interface, several providers behind it, chosen by configuration.
from dataclasses import dataclass

@dataclass
class Reply:
    text: str
    provider: str
    region: str

class DirectAPI:                       # the model maker's own API
    def __init__(self, region): self.region = region
    def generate(self, prompt): return Reply(f"answer to {prompt!r}", "direct-api", self.region)

class CloudPlatform:                   # the same model family offered through a cloud provider's AI platform
    def __init__(self, region): self.region = region
    def generate(self, prompt): return Reply(f"answer to {prompt!r}", "cloud-platform", self.region)

PROVIDERS = {"direct": DirectAPI, "cloud": CloudPlatform}

def make_client(config):
    return PROVIDERS[config["provider"]](config["region"])

for config in [{"provider": "direct", "region": "us"}, {"provider": "cloud", "region": "eu-west"}]:
    r = make_client(config).generate("summarise the policy")
    print(f"{r.provider:<15} region={r.region:<8} {r.text}")`, caption: 'Output: the same request served by a direct-API adapter and a cloud-platform adapter, picked by configuration. Both adapters are stand-ins; real ones would call each provider\'s SDK.' },
    details: [
      'Model identifiers often differ between platforms for the same model; keep them in configuration.',
      'Feature availability (for example new tools or beta features) can differ by platform; check each platform\'s documentation.',
      'Provider offerings change often; review your choice regularly.',
    ],
    myths: [
      ['"The same model on two platforms behaves identically in every respect."', 'Core behaviour may match, but features, limits and versions can differ.'],
      ['"Abstraction layers are over-engineering."', 'A thin interface is cheap and makes provider changes and fallbacks easy.'],
    ],
    recap: ['Direct APIs or cloud AI platforms.', 'Compare features, regions, terms, limits, billing.', 'One interface, adapters per provider.'],
    quiz: [
      Q('Why keep model identifiers in configuration?', ['They are secret', 'They can differ between platforms and change over time', 'Code cannot store strings', 'For speed'], 1, 'Configuration lets you switch models or platforms without code changes.'),
      Q('Which is a valid reason to use a cloud AI platform instead of a direct API?', ['It always has newer models', 'It fits your existing cloud account, billing and access controls', 'It needs no API calls', 'It is always free'], 1, 'Integration with existing accounts and controls is a common practical reason.'),
    ],
    refs: ['claude-bedrock', 'claude-vertex', 'claude-foundry', 'claude-api-overview'],
  },
  {
    id: 'p13-2-model-deployment', minutes: 10, level: 'Intermediate', status: 'evolving',
    summary: 'Deploying a new model or prompt version safely means releasing it gradually: shadow tests, a canary with a small share of traffic, automatic comparison of error and quality metrics, and fast rollback.',
    keywords: ['model deployment', 'canary', 'blue-green', 'shadow deployment', 'rollback', 'A/B test'],
    goals: ['Compare blue-green, canary and shadow releases', 'Run a canary with clear promotion rules', 'Roll back automatically when metrics worsen', 'Know the limits of small samples'],
    what: 'A new model version, prompt or retrieval setting can change behaviour in ways tests miss. Release strategies limit the damage. **Shadow** deployment sends a copy of real traffic to the new version without showing its answers to users, so you can compare offline. **Canary** release sends a small share, such as 10%, of real traffic to the new version and compares metrics (errors, latency, quality scores, user feedback) with the current version. **Blue-green** keeps two full environments and switches all traffic at once, with instant switch-back. Promotion and **rollback** rules are written in advance, and the previous version stays ready to take traffic again.',
    why: 'AI changes are hard to predict. A gradual, measured release turns a possible outage into a small, reversible experiment.',
    analogy: 'Testing a new recipe: first cook it alongside the old one without serving it (shadow), then serve it to one table in ten (canary), and keep the old recipe ready if diners complain.',
    steps: [
      S('Canary split', 'SPLIT', 'The router sends about 10% of requests to v2 and the rest to v1.', {
        ents: {
          r: blk(...xy(-280, 0), { label: 'traffic router', color: 'purple' }),
          a: srv(...xy(160, -120), { label: 'v1 (90%)', color: 'dark' }),
          b: srv(...xy(160, 120), { label: 'v2 canary (10%)', color: 'orange' }),
        },
        links: { ra: ln('r', 'a'), rb: ln('r', 'b') },
      }, { hud: [['Canary', '10%']], events: [pk('ra', 'req', { c: 'request' }), pk('ra', 'req', { c: 'request' }), pk('rb', 'req', { c: 'request' })] }),
      S('Good version', 'PROMOTE', 'The good v2 shows an error rate no worse than v1 over about 400 canary requests, so it is promoted.', {
        ents: {
          r: null, a: null, b: null,
          k: bars(0, 0, [{ l: 'v1', v: 2.0, vl: '2.0%', c: 'b' }, { l: 'v2-good', v: 0.5, vl: '0.5%', c: 'g' }], { title: 'error rate (simulated)', max: 8 }),
        },
      }, { hud: [['Decision', 'promote']] }),
      S('Bad version', 'ROLLBACK', 'The bad v2 errors at 7.5% against 2.3% for v1, more than twice as often, so it is rolled back automatically.', {
        ents: {
          k: bars(0, 0, [{ l: 'v1', v: 2.3, vl: '2.3%', c: 'b' }, { l: 'v2-bad', v: 7.5, vl: '7.5%', c: 'r' }], { title: 'error rate (simulated)', max: 8 }),
        },
      }, { hud: [['Decision', 'roll back']] }),
      S('Strategies', 'STRATEGIES', 'Each strategy trades speed, cost and risk differently. Many teams shadow first, then canary, and keep blue-green for big changes.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['strategy', 'users see new version', 'rollback'], [['shadow', 'no', 'nothing to undo'], ['canary', 'a small share', 'shift traffic back'], ['blue-green', 'all at once', 'switch back instantly']], { title: 'release strategies' }),
        },
      }, { hud: [['Plan', 'rules in advance']] }),
    ],
    examples: [
      'Shadow-testing a new retrieval index by comparing answers offline for a week.',
      'A 5% canary for a new prompt version with automatic rollback on error spikes.',
      'Blue-green switch between two model-serving clusters.',
    ],
    code: { lang: 'python', title: 'canary with automatic promote or roll back', src: `
# Model deployment: a canary sends a small share of traffic to the new version and rolls back if errors rise.
import random
rng = random.Random(11)
ERROR_RATE = {"v1": 0.02, "v2-good": 0.02, "v2-bad": 0.09}        # simulated true error rates

def canary(new, share=0.10, requests=4000, max_ratio=2.0):
    seen = {"v1": [0, 0], new: [0, 0]}                          # [requests, errors]
    for _ in range(requests):
        v = new if rng.random() < share else "v1"
        seen[v][0] += 1; seen[v][1] += rng.random() < ERROR_RATE[v]
    old_rate = seen["v1"][1] / seen["v1"][0]; new_rate = seen[new][1] / seen[new][0]
    decision = "promote" if new_rate <= old_rate * max_ratio else "roll back"
    return seen[new][0], old_rate, new_rate, decision

for new in ("v2-good", "v2-bad"):
    n, old, nr, d = canary(new)
    print(f"{new:<8} got {n} requests: error {nr:.1%} vs v1 {old:.1%} -> {d}")`, caption: 'Output: the good version is promoted and the bad one rolled back. Error rates are simulated with a fixed seed. Note how noisy 400 requests are: the good version shows 0.5% although its true rate is 2%.' },
    details: [
      'Small canaries give noisy numbers; decide sample sizes and thresholds before starting.',
      'For AI quality, add automatic eval scores or user feedback to the error and latency metrics.',
      'Keep the previous model, prompt and index versions deployable until the new one is proven.',
    ],
    myths: [
      ['"If offline evals pass, release to everyone."', 'Real traffic differs from eval sets; release gradually.'],
      ['"A canary with 50 requests proves the new version is better."', 'Small samples are noisy; use enough traffic and pre-set rules.'],
    ],
    recap: ['Shadow, canary, blue-green.', 'Pre-set promotion and rollback rules.', 'Watch errors, latency and quality.'],
    quiz: [
      Q('In a shadow deployment, do users see the new version\'s answers?', ['Yes, all users', 'No, answers are only compared offline', 'Only admins', 'Half of users'], 1, 'Shadow traffic is processed but not shown, so there is no user risk.'),
      Q('Why set rollback rules before the canary starts?', ['To save tokens', 'So decisions are objective and fast when metrics change', 'Docker requires it', 'They are optional'], 1, 'Pre-set rules avoid debating while users are affected.'),
    ],
    refs: ['sre-monitoring', 'anthropic-eval-stats', 'claude-models'],
  },
  {
    id: 'p13-2-api-deployment', minutes: 9, level: 'Intermediate',
    summary: 'Deploying an API without breaking clients means versioning it, making only backwards-compatible changes within a version, announcing deprecations with headers and dates, and rolling out with zero downtime.',
    keywords: ['API versioning', 'deprecation', 'Sunset header', 'backwards compatibility', 'rolling deployment', 'zero downtime'],
    goals: ['Version an API so old clients keep working', 'Tell breaking from non-breaking changes', 'Announce deprecations with standard headers', 'Deploy without downtime'],
    what: 'Clients (apps, partners, other teams) depend on your API\'s shape. **Versioning**, for example `/v1/ask` and `/v2/ask`, lets you change the response shape without breaking old clients. Within a version, make only **backwards-compatible** changes: adding optional fields is fine; removing or renaming fields is **breaking**. When an old version will go away, announce it: the **Deprecation** header (RFC 9745) says the endpoint is deprecated, and the **Sunset** header (RFC 8594) gives the date after which it may stop working. Deploy with **rolling updates**: start new instances, wait until they are **ready**, shift traffic, then stop old instances, so there is no downtime.',
    why: 'An API change that breaks a mobile app version still installed on thousands of phones is very hard to undo. Versioning and clear deprecation protect clients and your reputation.',
    analogy: 'A railway timetable change: the old timetable stays valid until a published date, notices are posted at stations well in advance, and trains keep running during the switch.',
    steps: [
      S('Two versions', 'VERSIONS', 'v1 returns only text. v2 adds sources and usage. Old clients keep calling v1 unchanged.', {
        ents: {
          c1: laptop(...xy(-320, -110), { label: 'old app (v1)', color: 'blue' }),
          c2: laptop(...xy(-320, 110), { label: 'new app (v2)', color: 'blue' }),
          s: srv(...xy(200, 0), { label: 'API /v1 and /v2', color: 'dark' }),
        },
        links: { a: ln('c1', 's'), b: ln('c2', 's') },
      }, { hud: [['Versions', '2']], events: [pk('a', 'POST /v1/ask', { c: 'request' }), pk('b', 'POST /v2/ask', { c: 'request' })] }),
      S('Deprecation headers', 'HEADERS', 'v1 responses carry Deprecation (since 1 December 2026, as a Unix timestamp) and Sunset (30 June 2027), so client developers see the plan.', {
        ents: {
          c1: null, c2: null, s: null,
          t: tbl(0, 0, ['header', 'value'], [['Deprecation', '@1796083200 (2026-12-01)'], ['Sunset', 'Wed, 30 Jun 2027 23:59:59 GMT']], { title: 'v1 response headers' }),
        },
      }, { hud: [['Sunset', '2027-06-30']] }),
      S('Breaking or not', 'CHANGES', 'Only some changes are safe within a version. Anything that could break an existing client needs a new version.', {
        ents: {
          t: tbl(0, 0, ['change', 'breaking?'], [['add an optional response field', 'no'], ['add an optional request field', 'no'], ['remove or rename a field', 'yes'], ['change a field type', 'yes'], ['make an optional field required', 'yes']], { title: 'compatibility' }),
        },
      }, { hud: [['Breaking', 'new version']] }),
      S('Rolling update', 'ROLLING', 'New instances start and pass readiness checks before old ones stop, so the service never goes down.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'old', c: 'k' }, { t: 'old', c: 'k' }, { t: 'new (ready)', c: 'g' }, { t: 'new (starting)', c: 'y' }], { title: 'instances during a rolling update' }),
        },
      }, { hud: [['Downtime', 'none']] }),
    ],
    examples: [
      'Keeping /v1 alive for a year while mobile users update their apps.',
      'Adding a usage field to responses without a new version, because it is optional.',
      'A rolling deploy on a container platform with readiness checks.',
    ],
    code: { lang: 'python', title: 'v1 and v2 routes with deprecation headers', src: `
# API deployment: versioned routes so old clients keep working, with deprecation headers on the old version.
from fastapi import APIRouter, FastAPI, Response
from fastapi.testclient import TestClient

v1, v2 = APIRouter(prefix="/v1"), APIRouter(prefix="/v2")

@v1.post("/ask")
def ask_v1(body: dict, response: Response):
    response.headers["Deprecation"] = "@1796083200"                  # RFC 9745: deprecated since 2026-12-01 (Unix time)
    response.headers["Sunset"] = "Wed, 30 Jun 2027 23:59:59 GMT"     # RFC 8594: date after which v1 may be removed
    return {"answer": "text only"}

@v2.post("/ask")
def ask_v2(body: dict):
    return {"answer": "text", "sources": ["kb/refunds.md"], "usage": {"input_tokens": 420, "output_tokens": 80}}

app = FastAPI(); app.include_router(v1); app.include_router(v2)
client = TestClient(app)
for path in ("/v1/ask", "/v2/ask"):
    r = client.post(path, json={"question": "refunds?"})
    print(path, r.status_code, r.json(), {k: v for k, v in r.headers.items() if k in ("deprecation", "sunset")})`, caption: 'Output: the v1 response with Deprecation and Sunset headers, and the richer v2 response without them. Tested with FastAPI 0.166.0 using TestClient.' },
    details: [
      'Log which clients still call deprecated versions so you can contact them before the sunset date.',
      'Model providers version their own APIs too; pin the version your code was tested with.',
      'Database changes during rolling deploys must work with both old and new code at once.',
    ],
    myths: [
      ['"Adding a field can break clients."', 'Well-written clients ignore unknown fields; adding optional fields is normally safe.'],
      ['"We can remove v1 when v2 ships."', 'Clients update slowly; give a published sunset date and time.'],
    ],
    recap: ['Version the API.', 'Only compatible changes within a version.', 'Deprecation and Sunset headers; rolling deploys.'],
    quiz: [
      Q('Which change is breaking?', ['Adding an optional field', 'Renaming a response field', 'Adding a new endpoint', 'Improving latency'], 1, 'Clients reading the old name stop working when it is renamed.'),
      Q('What does the Sunset header tell clients?', ['The server timezone', 'The date after which the endpoint may stop working', 'The model version', 'The rate limit'], 1, 'RFC 8594 defines Sunset as the time the resource is expected to become unresponsive.'),
    ],
    refs: ['rfc-9745', 'rfc-8594', 'claude-api-versions', 'fastapi'],
  },
  {
    id: 'p13-2-environment-management', minutes: 9, level: 'Intermediate',
    summary: 'Environment management keeps development, staging and production separate but consistent: the same code and image, different configuration from environment variables, separate secrets, and pinned dependencies.',
    keywords: ['environments', 'dev staging production', 'environment variables', 'pydantic-settings', 'secrets', 'dependency pinning'],
    goals: ['Separate dev, staging and production', 'Load settings from environment variables with validation', 'Keep secrets out of code and logs', 'Pin dependencies for repeatable builds'],
    what: 'Most teams run at least three **environments**: **development** (laptops), **staging** (a production-like copy for testing) and **production** (real users). The **same code and image** move through them; only **configuration** changes, read from **environment variables** as the Twelve-Factor App recommends. A settings library such as **pydantic-settings** reads and **validates** these values at startup, with defaults where safe and **required** fields (such as API keys) with no default, so a missing secret stops the app immediately instead of failing later. Each environment has its **own secrets** and resources, and dependencies are **pinned** (exact versions in a lock or requirements file) so builds are repeatable.',
    why: 'Mixing environments causes classic incidents: tests hitting the production database, staging using production keys, or a library upgrade that only exists on one machine.',
    analogy: 'A theatre: rehearsals (dev), a dress rehearsal with costumes and lights (staging), and opening night (production). Same script, different audience and stakes.',
    steps: [
      S('Same code, different config', 'ENVS', 'One image is promoted from dev to staging to production. Each environment supplies its own settings and secrets.', {
        ents: {
          i: blk(...xy(-360, 0), { label: 'image 1.4.2', color: 'orange' }),
          d: srv(...xy(-60, -150), { label: 'dev', color: 'green' }),
          s: srv(...xy(80, 0), { label: 'staging', color: 'yellow' }),
          p: srv(...xy(220, 150), { label: 'production', color: 'red' }),
        },
        links: { id: ln('i', 'd'), ds: ln('d', 's'), sp: ln('s', 'p') },
      }, { hud: [['Images', '1']], events: [pk('id', 'deploy', { c: 'request' }), pk('ds', 'promote', { c: 'request' }), pk('sp', 'promote', { c: 'request' })] }),
      S('Validated settings', 'SETTINGS', 'Each environment reads APP_ variables. Dev and staging start with their own values; the API key is shown only as asterisks.', {
        ents: {
          i: null, d: null, s: null, p: null,
          t: tbl(0, 0, ['env', 'model', 'max_tokens', 'log', 'api_key'], [['dev', 'demo-small', '1024', 'DEBUG', '**********'], ['staging', 'demo-large', '1024', 'INFO', '**********'], ['prod', 'demo-large', '2048', 'INFO', 'missing']], { title: 'loaded settings', hl: { r: 2 } }),
        },
      }, { hud: [['Secrets', 'masked']] }),
      S('Fail fast', 'FAIL FAST', 'Production has no API key set, so the app refuses to start with a clear message instead of failing on the first user request.', {
        ents: {
          t: null,
          k: card(0, 0, 'prod refused to start', ['api_key is field required', 'fix: set APP_API_KEY from the secret store'], { tone: 'red' }),
        },
      }, { hud: [['Startup', 'refused']] }),
      S('Rules', 'RULES', 'A short set of rules keeps environments clean and stops test traffic from touching real users or data.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['rule', 'why'], [['config from environment variables', 'same image everywhere'], ['separate secrets per environment', 'a dev leak does not expose prod'], ['separate databases and keys', 'tests never touch real data'], ['pinned dependencies', 'repeatable builds'], ['.env files only for local dev, never committed', 'no secrets in git']], { title: 'environment rules' }),
        },
      }, { hud: [['Git', 'no secrets']] }),
    ],
    examples: [
      'A staging environment with its own lower-limit model API key.',
      'A requirements file with exact versions generated from a lock tool.',
      'A startup check that refuses to run production with DEBUG logging.',
    ],
    code: { lang: 'python', title: 'per-environment settings with pydantic-settings', src: `
# Environment management: the same code reads different settings in dev, staging and production.
from pydantic import SecretStr, ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="APP_")
    env: str = "dev"
    model_name: str = "demo-small"
    api_key: SecretStr                        # required: no default, never printed
    max_tokens: int = 1024
    log_level: str = "INFO"

ENVIRONMENTS = {   # in real deployments these come from the platform's environment variables or secret store
    "dev":     {"APP_ENV": "dev", "APP_API_KEY": "dev-key-123", "APP_LOG_LEVEL": "DEBUG"},
    "staging": {"APP_ENV": "staging", "APP_API_KEY": "stg-key-456", "APP_MODEL_NAME": "demo-large"},
    "prod":    {"APP_ENV": "prod", "APP_MODEL_NAME": "demo-large", "APP_MAX_TOKENS": "2048"},
}
import os
for name, env in ENVIRONMENTS.items():
    for k in [k for k in os.environ if k.startswith("APP_")]: del os.environ[k]
    os.environ.update(env)
    try:
        s = Settings()
        print(f"{name:<8} model={s.model_name:<11} max_tokens={s.max_tokens:<5} log={s.log_level:<5} api_key={s.api_key}")
    except ValidationError as e:
        print(f"{name:<8} refused to start: {e.errors()[0]['loc'][0]} is {e.errors()[0]['msg'].lower()}")`, caption: 'Output: dev and staging load with masked keys; prod refuses to start because the API key is missing. The environment variables are set in the script for the demo. Tested with pydantic-settings 2.16.4.' },
    details: [
      'SecretStr hides the value when printed or logged; call get_secret_value() only where the key is used.',
      'Staging should match production in versions and configuration shape, but use separate data and credentials.',
      'Secret stores (cloud secret managers, vaults) can inject values as environment variables or files.',
    ],
    myths: [
      ['"Staging can share the production database to be realistic."', 'Use separate data; sharing risks corrupting real records.'],
      ['"Defaults for API keys make setup easier."', 'A default key hides misconfiguration; required settings fail fast instead.'],
    ],
    recap: ['Dev, staging, production with one image.', 'Validated settings from environment variables.', 'Separate secrets; pinned dependencies.'],
    quiz: [
      Q('Why should a required setting like an API key have no default?', ['To save memory', 'So a missing value stops the app at startup', 'Defaults are not allowed in Python', 'For speed'], 1, 'Failing fast at startup is much easier to diagnose than failing on a user request.'),
      Q('What should change between staging and production?', ['The code', 'Configuration, secrets and data', 'The programming language', 'Nothing'], 1, 'The same code runs everywhere; only configuration and resources differ.'),
    ],
    refs: ['twelve-factor-config', 'pydantic-settings', 'fastapi-settings', 'docker-secrets'],
  },
  {
    id: 'p13-2-production-configuration', minutes: 9, level: 'Intermediate',
    summary: 'Production configuration is the set of settings that make a service safe and stable: debug off, strict CORS, sensible timeouts, input limits, log levels, replica counts and feature flags, checked automatically before start.',
    keywords: ['production configuration', 'debug', 'CORS', 'timeouts', 'feature flags', 'config validation'],
    goals: ['List the settings that matter most in production', 'Check configuration against rules before start', 'Use feature flags to release safely', 'Keep configuration reviewable'],
    what: 'Many incidents come from configuration, not code. Production settings to check: **debug mode off** (it can leak internals), **CORS** limited to exact trusted origins, **timeouts** on model and database calls, **maximum input size** and tokens, a production **log level**, enough **replicas** for redundancy, and **resource limits**. Encode these as **rules** and check them automatically at startup or in CI, refusing to deploy unsafe settings. **Feature flags** turn features on or off without redeploying, so a new retriever can be enabled for some users and switched off instantly if it misbehaves. Keep configuration in version control (except secrets) so changes are reviewed like code.',
    why: 'A single wrong setting, such as a wildcard CORS rule or a 10-minute timeout, can expose data or take a service down. Automatic checks catch these before users do.',
    analogy: 'A pre-flight checklist: pilots do not rely on memory; every switch is checked against the list before take-off.',
    steps: [
      S('Unsafe candidate', 'CHECK', 'A candidate configuration fails all six production rules and is refused.', {
        ents: {
          t: tbl(0, 0, ['rule', 'candidate'], [['debug off', 'debug = true'], ['exact CORS origins', '*'], ['timeout 5 to 120 s', '600 s'], ['max input tokens', 'not set'], ['log INFO or higher', 'DEBUG'], ['at least 2 replicas', '1']], { title: 'candidate config: REFUSED' }),
        },
      }, { hud: [['Failures', '6']] }),
      S('Fixed', 'FIXED', 'The fixed configuration passes every rule and the service is allowed to start.', {
        ents: {
          t: tbl(0, 0, ['setting', 'value'], [['debug', 'false'], ['cors_origins', 'https://app.example.com'], ['model_timeout_s', '60'], ['max_input_tokens', '8000'], ['log_level', 'INFO'], ['replicas', '3']], { title: 'fixed config: OK' }),
        },
      }, { hud: [['Failures', '0']] }),
      S('Feature flags', 'FLAGS', 'Flags switch features without a deploy. The new retriever ships turned off and can be enabled gradually.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'new_retriever: off', c: 'k' }, { t: 'streaming: on', c: 'g' }], { title: 'flags' }),
        },
      }, { hud: [['Rollout', 'by flag']] }),
      S('Where checks run', 'WHERE', 'Run the same rules in CI before deploy and again at startup, so a bad setting cannot slip through either path.', {
        ents: {
          k: null,
          c: card(0, 0, 'Config checks run', ['in CI on every config change', 'at service startup (fail fast)', 'in periodic audits of live settings'], { tone: 'green' }),
        },
      }, { hud: [['Checks', 'automatic']] }),
    ],
    examples: [
      'A CI step that fails when CORS allows "*" in production.',
      'A flag that disables tool use for all agents during an incident.',
      'A startup check that the model timeout is below the load balancer timeout.',
    ],
    code: { lang: 'python', title: 'checking config against production rules', src: `
# Production configuration: check settings against production rules at startup and refuse unsafe ones.
RULES = [
    ("debug must be off",                 lambda c: c["debug"] is False),
    ("CORS must list exact origins",      lambda c: "*" not in c["cors_origins"]),
    ("model timeout between 5 and 120 s", lambda c: 5 <= c["model_timeout_s"] <= 120),
    ("max input tokens set",              lambda c: c.get("max_input_tokens", 0) > 0),
    ("log level INFO or higher",          lambda c: c["log_level"] in ("INFO", "WARNING", "ERROR")),
    ("at least 2 replicas",               lambda c: c["replicas"] >= 2),
]
def check(config):
    return [name for name, ok in RULES if not ok(config)]

candidate = {"debug": True, "cors_origins": ["*"], "model_timeout_s": 600, "log_level": "DEBUG", "replicas": 1}
fixed = {"debug": False, "cors_origins": ["https://app.example.com"], "model_timeout_s": 60,
         "max_input_tokens": 8000, "log_level": "INFO", "replicas": 3,
         "flags": {"new_retriever": False, "streaming": True}}
for name, cfg in [("candidate", candidate), ("fixed", fixed)]:
    problems = check(cfg)
    print(f"{name}: " + ("OK, safe to start" if not problems else "REFUSED: " + "; ".join(problems)))
print("feature flags:", fixed["flags"])`, caption: 'Output: the candidate configuration is refused with six reasons, the fixed one passes, and the flags are listed. The rules are examples; adapt them to your service.' },
    details: [
      'Make the model timeout shorter than any proxy or load balancer timeout, so your code handles it, not the proxy.',
      'Feature flags need owners and clean-up dates, or they pile up.',
      'Keep a record of configuration changes with who changed what and when.',
    ],
    myths: [
      ['"Config is not code, so it does not need review."', 'Config changes cause many outages; review and test them like code.'],
      ['"Debug mode is harmless."', 'It can expose stack traces, settings and internal data.'],
    ],
    recap: ['Debug off, strict CORS, timeouts, limits, log level, replicas.', 'Automatic checks in CI and at startup.', 'Feature flags for safe releases.'],
    quiz: [
      Q('Why is CORS "*" unsafe in production for an authenticated API?', ['It is slow', 'Any website could call the API from users\' browsers', 'It breaks JSON', 'It disables logging'], 1, 'A wildcard lets any origin make browser requests to your API.'),
      Q('What do feature flags let you do?', ['Train models', 'Turn features on or off without redeploying', 'Encrypt data', 'Speed up builds'], 1, 'Flags separate releasing a feature from deploying code.'),
    ],
    refs: ['twelve-factor-config', 'owasp-api-top10', 'pydantic-settings'],
  },
  {
    id: 'p13-2-ci-cd-pipelines', minutes: 10, level: 'Intermediate',
    summary: 'A CI/CD pipeline tests, evaluates, builds and deploys every change automatically: unit tests and AI evals first, then a versioned image, then staging with smoke tests, then production behind an approval gate.',
    keywords: ['CI/CD', 'GitHub Actions', 'pipeline', 'evals in CI', 'container registry', 'approval gate'],
    goals: ['Describe the stages of a CI/CD pipeline', 'Add AI evals as a pipeline gate', 'Build and tag images by commit', 'Gate production deploys with environments and approvals'],
    what: '**Continuous integration (CI)** runs checks on every change; **continuous delivery/deployment (CD)** ships passing changes. A typical AI service pipeline: **test** (unit tests, linting), **evaluate** (run the prompt and model eval suite and fail below a minimum score), **build** a container image tagged with the **commit hash** and push it to a **registry**, **deploy to staging** and run **smoke tests**, then **deploy to production** after a **manual approval**. In GitHub Actions, jobs run in order through `needs`, secrets come from the repository or environment settings, and a protected **environment** can require reviewers before its jobs run.',
    why: 'Manual deploys are slow and error-prone, and AI changes need quality checks that people forget. A pipeline makes every release tested, traceable to a commit, and easy to repeat.',
    analogy: 'A factory line with inspection stations: every product passes the same checks in the same order, and a supervisor signs off before it leaves the building.',
    steps: [
      S('Stages', 'STAGES', 'Four jobs run in order. A failure at any stage stops everything after it.', {
        ents: {
          a: doc(...xy(-360, 0), { label: 'test + evals', color: 'blue' }),
          b: blk(...xy(-120, 0), { label: 'build image', color: 'orange' }),
          c: srv(...xy(120, 0), { label: 'staging + smoke', color: 'yellow' }),
          d: srv(...xy(360, 0), { label: 'production', color: 'red' }),
        },
        links: { ab: ln('a', 'b'), bc: ln('b', 'c'), cd: ln('c', 'd') },
      }, { hud: [['Jobs', '4']], events: [pk('ab', 'pass', { c: 'request' }), pk('bc', 'image:sha', { c: 'request' }), pk('cd', 'approved', { c: 'request' })] }),
      S('Evals as a gate', 'EVALS', 'The test job runs unit tests and an eval script with a minimum score of 0.85. A prompt change that lowers quality fails the pipeline.', {
        ents: {
          a: null, b: null, c: null, d: null,
          k: bars(0, 0, [{ l: 'main', v: 0.91, vl: '0.91', c: 'g' }, { l: 'change A', v: 0.89, vl: '0.89', c: 'g' }, { l: 'change B', v: 0.78, vl: '0.78 fail', c: 'r' }], { title: 'eval score (min 0.85, example values)', max: 1 }),
        },
      }, { hud: [['Gate', '0.85']] }),
      S('Traceable images', 'TAGS', 'Images are tagged with the commit hash, so any running version can be traced to its exact code and rebuilt or rolled back.', {
        ents: {
          k: toks(0, 0, [{ t: 'ghcr.io/org/ask-api:3f9c2e1', c: 'o' }, { t: 'commit 3f9c2e1', c: 'b' }, { t: 'staging: 3f9c2e1', c: 'y' }, { t: 'production: 3f9c2e1', c: 'r' }], { title: 'one tag through every stage', maxW: 1 }),
        },
      }, { hud: [['Tag', 'commit hash']] }),
      S('Approval gate', 'APPROVAL', 'The production job uses a protected environment. A reviewer must approve before it runs, and its secrets are only available to that job.', {
        ents: {
          k: null,
          u: usr(...xy(-250, 0), { label: 'reviewer', color: 'blue' }),
          g: lock(...xy(0, 0), { label: 'environment: production', color: 'green' }),
          p: srv(...xy(260, 0), { label: 'deploy job', color: 'dark' }),
        },
        links: { ug: ln('u', 'g'), gp: ln('g', 'p') },
      }, { hud: [['Approvers', 'required']], events: [pk('ug', 'approve', { c: 'request' }), pk('gp', 'run', { c: 'request' })] }),
    ],
    examples: [
      'Blocking a merge when the RAG eval score drops below its threshold.',
      'Deploying every merged commit to staging automatically.',
      'Requiring a team lead to approve production deploys.',
    ],
    code: { lang: 'yaml', title: 'GitHub Actions workflow: test, evaluate, build, deploy', src: `
# .github/workflows/deploy.yml: test, evaluate, build and deploy, with a manual gate before production.
name: deploy
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-python@v6
        with:
          python-version: "3.13"
      - run: pip install -r requirements.txt -r requirements-dev.txt
      - run: pytest -q                      # unit tests
      - run: python evals/run.py --min-score 0.85   # prompt and model evals must pass

  build:
    needs: test
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v6
      - run: echo "\${{ secrets.GITHUB_TOKEN }}" | docker login ghcr.io -u \${{ github.actor }} --password-stdin
      - run: docker build -t ghcr.io/\${{ github.repository }}:\${{ github.sha }} .
      - run: docker push ghcr.io/\${{ github.repository }}:\${{ github.sha }}

  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - run: ./scripts/deploy.sh staging \${{ github.sha }}
      - run: ./scripts/smoke_test.sh https://staging.example.com

  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment: production                 # configure required reviewers on this environment
    steps:
      - run: ./scripts/deploy.sh production \${{ github.sha }}`, caption: 'A workflow file for a repository with tests, an evals/run.py script and deploy scripts. It was checked to parse and to chain the four jobs through needs; it was not run on GitHub here. The deploy and smoke test scripts stand in for your own platform commands.' },
    details: [
      'Pin third-party actions to a version or commit, and review what they do; they run with your secrets.',
      'Keep eval sets small enough to run in minutes in CI, with a larger suite nightly.',
      'GITHUB_TOKEN with packages: write lets a workflow push images to GitHub Container Registry.',
    ],
    myths: [
      ['"Unit tests are enough for AI changes."', 'Prompt and model changes need eval gates that measure output quality.'],
      ['"Automatic deploy means no human control."', 'Protected environments and approvals keep people in charge of production.'],
    ],
    recap: ['Test and evaluate, build, staging, production.', 'Images tagged by commit.', 'Approval gate before production.'],
    quiz: [
      Q('Why tag images with the commit hash?', ['It is shorter', 'So every deployed version traces back to exact code', 'Registries require it', 'For speed'], 1, 'A commit tag links what runs to what was reviewed and tested.'),
      Q('Where do AI evals fit in a pipeline?', ['After production deploy only', 'As a gate before build and deploy', 'They do not belong in CI', 'Only on weekends'], 1, 'Running evals early stops quality regressions before they ship.'),
    ],
    refs: ['gh-actions', 'gh-environments', 'gh-actions-secrets', 'anthropic-eval-challenges'],
  },
];
