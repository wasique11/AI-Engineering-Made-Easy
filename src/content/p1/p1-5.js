// Phase 1, section 5: Development Infrastructure
import { Q, S, area, ball, bars, blk, bot, card, cld, cluster, curve, db, doc, fn, frame, gauss, gpu, heat, hl, label, laptop, line, ln, lock, meter, mx, net, note, par, phone, pk, plot, pt, pts, pulse, que, rect, rng, set, shield, srv, stk, tbl, toks, txt, usr, vec, vl, wait, wall, xy } from '../../engine/kit.js';

export default [
  {
    id: 'p1-5-docker-and-containerization', minutes: 15, level: 'Beginner',
    summary: 'A container packages an application with its runtime and libraries so it runs the same on a laptop, a CI server and production.',
    keywords: ['docker', 'container', 'image', 'dockerfile', 'layer', 'registry', 'multi-stage build', 'volume', 'port'],
    goals: ['Tell an image from a container', 'Read and write a Dockerfile', 'Use layer caching and multi-stage builds', 'Run containers with ports, environment and volumes'],
    what: 'A **container** is an isolated process that sees its own filesystem, network and process list while sharing the host\'s operating system kernel. An **image** is the read-only template a container starts from, built in **layers** from a **Dockerfile**. **Docker** is the most widely used tool for building and running them.',
    why: 'AI services depend on exact versions of Python, CUDA libraries, model clients and system packages. "It works on my machine" failures waste days. A container image freezes that environment so the same artifact is tested in CI and deployed to production, and it is the unit that Kubernetes and most cloud platforms run.',
    analogy: 'An image is a shipping container packed and sealed at the factory. Any port with a crane (a Docker host) can unload and run it without caring what is inside. A container is one of those boxes currently opened and in use.',
    steps: [
      S('Containers share the kernel', 'ISOLATION', 'A virtual machine runs a whole guest operating system. Containers share the host kernel and only package the user-space files they need, so they start in about a second and use far less memory.', {
        ents: {
          host: blk(...xy(0, 70), { w: 9, d: 4, h: 10, color: 'slab', label: 'host OS kernel', icon: 'chip' }),
          c1: blk(...xy(-180, -40), { w: 2.4, d: 2.4, h: 22, color: 'blue', label: 'api container', icon: 'server' }),
          c2: blk(...xy(0, -40), { w: 2.4, d: 2.4, h: 22, color: 'green', label: 'worker container', icon: 'gear' }),
          c3: blk(...xy(180, -40), { w: 2.4, d: 2.4, h: 22, color: 'red', label: 'redis container', icon: 'bolt' }),
        },
      }, { hud: [['Guest OS copies', 0, 'good'], ['Start time', '~1 s']] }),
      S('A Dockerfile builds an image', 'DOCKERFILE', 'Each instruction adds a layer: start `FROM` a base image, `COPY` files, `RUN` commands, then declare the default `CMD`. `docker build -t support-bot:1.4 .` turns the Dockerfile into a tagged image.', {
        ents: {
          host: null, c1: null, c2: null, c3: null,
          df: card(-190, 0, 'Dockerfile', ['FROM python:3.12-slim', 'WORKDIR /app', 'COPY requirements.txt .', 'RUN pip install -r requirements.txt', 'COPY . .', 'CMD ["uvicorn", "main:app", "--host", "0.0.0.0"]'], { tone: 'paper' }),
          img: stk(...xy(200, 0), ['python:3.12-slim', 'COPY requirements', 'RUN pip install', 'COPY . .', 'CMD'], { label: 'image layers', colors: ['blue', 'orange', 'yellow', 'green', 'purple'] }),
        },
        links: { b: ln('df', 'img', { label: 'docker build' }) },
      }, { hud: [['Layers', 5]], events: [pk('b', 'build', { c: 'heavy', sq: true })] }),
      S('Order layers for caching', 'CACHE', 'Docker reuses a cached layer if its instruction and inputs did not change. Copying `requirements.txt` and installing dependencies **before** copying the source means editing code only rebuilds the last layers: seconds instead of minutes.', {
        ents: {
          df: null,
          img: stk(...xy(-200, 0), ['python:3.12-slim', 'COPY requirements', 'RUN pip install', 'COPY . .', 'CMD'], { label: 'rebuild after a code edit', colors: ['green', 'green', 'green', 'red', 'red'] }),
          leg: card(200, 0, 'result', [{ t: 'green: reused from cache', c: 'g' }, { t: 'red: rebuilt (this layer and all after it)', c: 'r' }, 'build time: 6 s instead of 3 min'], { tone: 'paper' }),
        },
      }, { hud: [['Cached layers', 3, 'good']] }),
      S('Run with ports, env and volumes', 'RUN', '`docker run -p 8000:8000 -e MODEL_URL=... -v ./data:/app/data support-bot:1.4` starts a container. `-p` maps a host port to the container, `-e` sets environment variables, and `-v` mounts a host folder so data survives when the container is removed.', {
        ents: {
          img: null, leg: null,
          lap: laptop(...xy(-260, 0), { label: 'browser :8000', icon: 'globe' }),
          ctr: blk(...xy(0, 0), { w: 2.6, d: 2.6, h: 22, color: 'blue', label: 'support-bot:1.4', icon: 'server' }),
          vol: db(...xy(230, 70), { label: './data volume' }),
          env: card(230, -110, 'environment', ['MODEL_URL=https://...', 'LOG_LEVEL=info'], { tone: 'amber' }),
        },
        links: { p: ln('lap', 'ctr', { label: '-p 8000:8000' }), v: ln('ctr', 'vol', { label: '-v' }), e: ln('env', 'ctr', { style: 'dashed' }) },
      }, { hud: [['Container filesystem', 'temporary'], ['Volume', 'persistent', 'good']], events: [pk('p', 'GET /health', { c: 'request' }), pk('p', '200', { c: 'response', back: true })] }),
      S('Push once, run anywhere', 'REGISTRY', 'Images are pushed to a **registry** (Docker Hub, GitHub Container Registry, a cloud registry) under a name and tag. CI builds and pushes; servers pull the exact same image. Multi-stage builds keep compilers and build tools out of the final image, making it smaller and safer.', {
        ents: {
          lap: null, vol: null, env: null, ctr: null,
          ci: srv(...xy(-250, 0), { n: 2, label: 'CI build', color: 'green' }),
          reg: cld(...xy(0, -40), { label: 'registry', icon: 'layers' }),
          s1: srv(...xy(240, -90), { n: 2, label: 'staging' }),
          s2: srv(...xy(240, 70), { n: 2, label: 'production' }),
        },
        links: { push: ln('ci', 'reg', { label: 'push :1.4' }), a: ln('reg', 's1', { label: 'pull' }), b: ln('reg', 's2', { label: 'pull' }) },
      }, { hud: [['Same image everywhere', 'yes', 'good']], events: [pk('push', 'image', { c: 'heavy', sq: true }), par(pk('a', ':1.4', { c: 'heavy', sq: true }), pk('b', ':1.4', { c: 'heavy', sq: true }))] }),
    ],
    examples: [
      'Packaging a FastAPI RAG service as an image that CI tests and the cloud platform deploys unchanged.',
      'Using an NVIDIA CUDA base image for a GPU inference server so drivers and libraries match.',
      'Running Postgres, Redis and a vector database locally as containers instead of installing them.',
    ],
    code: { lang: 'dockerfile', title: 'multi-stage Python image', src: `
# build stage: has compilers, builds wheels
FROM python:3.12-slim AS build
WORKDIR /src
COPY requirements.txt .
RUN pip wheel --wheel-dir /wheels -r requirements.txt

# runtime stage: only what is needed to run
FROM python:3.12-slim
RUN useradd --create-home app
WORKDIR /app
COPY --from=build /wheels /wheels
RUN pip install --no-cache-dir /wheels/* && rm -rf /wheels
COPY . .
# do not run as root
USER app
EXPOSE 8000
HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')"
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`, caption: 'Dependencies before source for caching, a separate build stage, and a non-root user.' },
    details: [
      'Pin base images to a specific version tag, or a digest for full reproducibility. `latest` changes under you.',
      'Use a `.dockerignore` file to keep `.git`, virtual environments, datasets and `.env` files out of the build context and the image.',
      'Never bake secrets into an image with `ENV` or `COPY`: anyone who pulls the image can read them. Inject them at runtime.',
      'Model weights are often several gigabytes. Mounting them as a volume or downloading at startup keeps images small; baking them in makes deployment self-contained. Both are valid trade-offs.',
    ],
    myths: [
      ['"Containers are lightweight virtual machines."', 'They are isolated processes sharing the host kernel. That makes them lighter, but isolation is weaker than a VM.'],
      ['"Data written inside a container is saved."', 'It disappears when the container is removed. Use volumes or external storage for anything that must persist.'],
    ],
    recap: ['An image is a layered template; a container is a running instance.', 'Order Dockerfile steps for caching and use multi-stage builds.', 'Pass config at runtime, persist data in volumes, and push images to a registry.'],
    quiz: [
      Q('Why copy requirements.txt and install packages before copying the source code?', ['It is required syntax', 'Code changes then reuse the cached dependency layer', 'It makes the image run faster', 'It hides the code'], 1, 'Layers after a changed input are rebuilt. Keeping dependencies earlier means code edits do not reinstall every package.'),
      Q('What does `-p 8000:8000` do?', ['Sets the process id', 'Maps host port 8000 to container port 8000', 'Limits CPU to 8000 units', 'Pulls version 8000'], 1, 'Port publishing makes a port inside the container reachable from the host.'),
      Q('Where should an API key for the model provider go?', ['In the Dockerfile with ENV', 'Injected at runtime from a secret store or environment', 'Committed in the image', 'In the image label'], 1, 'Anything in the image can be extracted by whoever pulls it. Supply secrets when the container starts.'),
    ],
    refs: ['docker-overview', 'dockerfile-ref', 'docker-multistage', 'docker-build-best'],
  },
  {
    id: 'p1-5-docker-compose', minutes: 13, level: 'Beginner',
    summary: 'Docker Compose describes a multi-container application in one YAML file and starts the whole stack, with networking and volumes, using one command.',
    keywords: ['docker compose', 'compose.yaml', 'services', 'networks', 'volumes', 'depends_on', 'healthcheck', 'profiles', 'environment'],
    goals: ['Read a compose.yaml file', 'Connect services by name on the default network', 'Order startup with health checks', 'Use volumes, env files and profiles'],
    what: '**Docker Compose** is a tool for defining and running applications made of several containers. A `compose.yaml` file lists **services** (each based on an image or a build), plus the **networks** and **volumes** they use. `docker compose up` creates everything, and `docker compose down` removes it.',
    why: 'A realistic AI app is rarely one container. It might need the API, a background worker, Postgres with pgvector, Redis and an observability tool. Compose gives every developer the same stack with one command and documents how the pieces connect.',
    analogy: 'If a Dockerfile is the recipe for one dish, a compose file is the menu for a whole dinner: which dishes, in what order, sharing which kitchen.',
    steps: [
      S('One file, many services', 'SERVICES', 'Each entry under `services:` becomes one or more containers. Here `api` and `worker` are built from the local Dockerfile, while `db` and `redis` use published images.', {
        ents: {
          y: card(-210, 0, 'compose.yaml', ['services:', '  api:     { build: ., ports: ["8000:8000"] }', '  worker:  { build: ., command: celery ... }', '  db:      { image: pgvector/pgvector:pg17 }', '  redis:   { image: redis:7 }', 'volumes:', '  pgdata: {}'], { tone: 'paper' }),
          api: blk(...xy(150, -110), { w: 2.2, d: 2.2, h: 16, color: 'blue', label: 'api', icon: 'server' }),
          wk: blk(...xy(150, -10), { w: 2.2, d: 2.2, h: 16, color: 'green', label: 'worker', icon: 'gear' }),
          dbs: db(...xy(320, -60), { label: 'db' }),
          rd: blk(...xy(320, 60), { w: 2, d: 2, h: 14, color: 'red', label: 'redis', icon: 'bolt' }),
        },
        links: { u: ln('y', 'api', { style: 'dashed' }) },
      }, { hud: [['Services', 4], ['Command', 'docker compose up']] }),
      S('Services find each other by name', 'NETWORK', 'Compose puts all services on a shared network with built-in DNS. The API connects to `postgresql://db:5432` and `redis://redis:6379` using the service names. Only ports you publish are reachable from your machine.', {
        ents: {
          y: null,
          api: blk(...xy(-120, -70), { w: 2.2, d: 2.2, h: 16, color: 'blue', label: 'api', icon: 'server' }),
          wk: blk(...xy(-120, 80), { w: 2.2, d: 2.2, h: 16, color: 'green', label: 'worker', icon: 'gear' }),
          dbs: db(...xy(140, -70), { label: 'db:5432' }),
          rd: blk(...xy(140, 80), { w: 2, d: 2, h: 14, color: 'red', label: 'redis:6379', icon: 'bolt' }),
          you: laptop(...xy(-330, -70), { label: 'localhost:8000', icon: 'globe' }),
        },
        links: { u: null, a1: ln('api', 'dbs', { label: 'host "db"' }), a2: ln('api', 'rd'), w1: ln('wk', 'dbs'), w2: ln('wk', 'rd', { label: 'host "redis"' }), pub: ln('you', 'api', { label: 'published' }) },
        flows: [{ route: ['a1'], kind: 'request', rate: 0.8 }, { route: ['w2'], kind: 'message', rate: 0.8 }],
      }, { hud: [['Network', 'app_default']], events: [pk('pub', 'GET /ask', { c: 'request' })] }),
      S('Start in the right order', 'HEALTH', '`depends_on` with `condition: service_healthy` makes the API wait until the database\'s **healthcheck** passes, not just until its container exists. Without it the API may crash because Postgres is still starting.', {
        ents: {
          hc: card(300, -190, 'db healthcheck', ['test: ["CMD", "pg_isready", "-U", "app"]', 'interval: 5s   retries: 10'], { tone: 'blue' }),
        },
      }, { hud: [['db', 'starting', 'warn'], ['api', 'waiting']], events: [note('dbs', 'pg_isready: not yet', { hold: 1100 }), pulse('dbs', 'ok'), set({ hc: { tone: 'green' } }), note('api', 'db healthy, starting api', { hold: 1300 })] }),
      S('Persist data with named volumes', 'VOLUMES', 'Containers are disposable, so database files live in a **named volume** such as `pgdata`, mounted at `/var/lib/postgresql/data`. `docker compose down` keeps volumes; `down -v` deletes them, which wipes the database.', {
        ents: {
          hc: null, you: null, api: null, wk: null, rd: null,
          dbs: db(...xy(-130, 0), { label: 'db container (replaced)' }),
          vol: stk(...xy(170, 0), ['documents', 'chunks', 'users'], { label: 'volume: pgdata' }),
        },
        links: { m: ln('dbs', 'vol', { label: 'mount' }) },
      }, { hud: [['Data after down', 'kept', 'good'], ['Data after down -v', 'deleted', 'bad']] }),
      S('Profiles and overrides', 'PROFILES', 'Services can be grouped with **profiles** so optional parts start only when asked: `docker compose --profile prod up`. Settings come from an `.env` file or `env_file:`, and `compose.override.yaml` can layer development tweaks such as bind-mounting source for hot reload.', {
        ents: {
          dbs: null, vol: null,
          base: card(-210, 0, 'compose.yaml', ['services: api, worker, db, redis'], { tone: 'paper' }),
          dev: card(30, -90, 'compose.override.yaml', ['api: volumes: [".:/app"]', '     command: uvicorn --reload'], { tone: 'green' }),
          prof: card(30, 90, 'profile: observability', ['tracing UI, metrics'], { tone: 'violet' }),
          run: blk(...xy(270, 0), { w: 2.2, d: 2.2, h: 14, color: 'teal', label: 'running stack', icon: 'layers' }),
        },
        links: { a: ln('base', 'run'), b: ln('dev', 'run'), c: ln('prof', 'run', { style: 'dashed' }) },
      }, { hud: [['Optional services', 'off by default']] }),
    ],
    examples: [
      'A local development stack: FastAPI with hot reload, a Celery worker, Postgres with pgvector and Redis.',
      'An evaluation environment that starts the app plus a mock model server so tests do not call a paid API.',
      'Running an open source tracing tool alongside your app under an `observability` profile.',
    ],
    code: { lang: 'yaml', title: 'compose.yaml', src: `
services:
  api:
    build: .
    ports: ["8000:8000"]
    env_file: .env                     # not committed; holds local secrets
    environment:
      DATABASE_URL: postgresql://app:app@db:5432/app
      REDIS_URL: redis://redis:6379/0
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_started }
  db:
    image: pgvector/pgvector:pg17
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: app }
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "app"]
      interval: 5s
      retries: 10
  redis:
    image: redis:7
volumes:
  pgdata: {}`, caption: 'Service names are hostnames; health checks order startup; named volumes keep data.' },
    details: [
      'The current command is `docker compose` (Compose V2, a Docker CLI plugin). The older standalone `docker-compose` is no longer maintained.',
      'The top-level `version:` key is obsolete in the Compose Specification and is ignored.',
      'Compose targets a single host. For many machines, autoscaling and rolling updates, teams use Kubernetes or a managed container platform.',
      '`docker compose logs -f api`, `docker compose ps` and `docker compose exec api sh` are the everyday debugging commands.',
    ],
    myths: [
      ['"depends_on waits until the dependency is ready."', 'By default it only waits for the container to start. Use a healthcheck with `condition: service_healthy` to wait for readiness.'],
      ['"docker compose down deletes my database."', 'Named volumes survive `down`. Only `down -v` removes them.'],
    ],
    recap: ['compose.yaml declares services, networks and volumes.', 'Services reach each other by name; health checks order startup.', 'Named volumes persist data; profiles and overrides adapt the stack.'],
    quiz: [
      Q('Inside the compose network, how does the API reach Postgres defined as service `db`?', ['localhost:5432', 'db:5432', '127.0.0.1:5432', 'postgres.local'], 1, 'Compose provides DNS for service names, so `db` resolves to the database container.'),
      Q('Which setting makes the API wait until Postgres accepts connections?', ['ports', 'depends_on with condition: service_healthy plus a healthcheck', 'restart: always', 'profiles'], 1, 'The healthcheck tests readiness, and the condition makes dependents wait for it to pass.'),
      Q('What does `docker compose down -v` do that `down` does not?', ['Stops containers', 'Deletes named volumes, including database data', 'Pulls new images', 'Restarts services'], 1, 'The `-v` flag removes volumes. Plain `down` keeps them.'),
    ],
    refs: ['compose-docs', 'compose-spec'],
  },
  {
    id: 'p1-5-ci-cd-fundamentals', minutes: 14, level: 'Beginner',
    summary: 'Continuous integration tests every change automatically; continuous delivery and deployment ship tested changes to users through a repeatable pipeline.',
    keywords: ['ci', 'cd', 'continuous integration', 'continuous delivery', 'continuous deployment', 'pipeline', 'github actions', 'workflow', 'artifact', 'rollback'],
    goals: ['Describe the stages of a CI/CD pipeline', 'Explain the difference between delivery and deployment', 'Add AI-specific checks such as evaluation gates', 'Plan safe rollouts and rollbacks'],
    what: '**Continuous integration (CI)** means every change pushed to the repository is automatically built and tested, so problems are found within minutes. **Continuous delivery (CD)** keeps the main branch always releasable and produces a deployable artifact; **continuous deployment** goes further and releases every passing change automatically.',
    why: 'AI applications change through code, prompts, model versions and data. A prompt tweak can silently lower answer quality, and a dependency update can break parsing. A pipeline that runs tests, linting, security scans and evaluation suites on every pull request catches these before users do, and a scripted deployment removes manual mistakes.',
    analogy: 'CI/CD is a car factory\'s assembly line with inspection stations. Every car passes the same checks in the same order, and a car that fails a check never leaves the factory.',
    steps: [
      S('A push starts the pipeline', 'TRIGGER', 'Opening or updating a pull request triggers a **workflow** on a CI service such as GitHub Actions. A fresh runner checks out the code, so results do not depend on anyone\'s laptop.', {
        ents: {
          dev: laptop(...xy(-270, 0), { label: 'developer', icon: 'terminal' }),
          gh: cld(...xy(-60, -20), { label: 'repository', icon: 'code' }),
          run: srv(...xy(170, 0), { n: 2, label: 'CI runner', color: 'teal' }),
        },
        links: { p: ln('dev', 'gh', { label: 'git push' }), t: ln('gh', 'run', { label: 'trigger' }) },
      }, { hud: [['Event', 'pull_request']], events: [pk('p', 'commit', { c: 'request' }), pk('t', 'workflow', { c: 'message', sq: true })] }),
      S('Stages run in order', 'STAGES', 'Typical stages: install, lint and type check, unit tests, build the container image, integration tests, security scan. Each stage must pass for the next to start, and fast checks run first so failures show up early.', {
        ents: {
          dev: null, gh: null, run: null,
          s1: blk(...xy(-300, 0), { w: 1.8, d: 1.8, h: 12, color: 'slab', label: 'lint + types', icon: 'check' }),
          s2: blk(...xy(-150, 0), { w: 1.8, d: 1.8, h: 12, color: 'slab', label: 'unit tests', icon: 'bug' }),
          s3: blk(...xy(0, 0), { w: 1.8, d: 1.8, h: 12, color: 'slab', label: 'build image', icon: 'layers' }),
          s4: blk(...xy(150, 0), { w: 1.8, d: 1.8, h: 12, color: 'slab', label: 'integration', icon: 'link' }),
          s5: blk(...xy(300, 0), { w: 1.8, d: 1.8, h: 12, color: 'slab', label: 'security scan', icon: 'shield' }),
        },
        links: { a: ln('s1', 's2'), b: ln('s2', 's3'), c: ln('s3', 's4'), d: ln('s4', 's5') },
      }, { hud: [['Duration', '7 min']], events: [set({ s1: { color: 'green' } }), pk('a', 'pass', { c: 'ok' }), set({ s2: { color: 'green' } }), pk('b', 'pass', { c: 'ok' }), set({ s3: { color: 'green' } }), pk('c', 'pass', { c: 'ok' }), set({ s4: { color: 'green' } }), pk('d', 'pass', { c: 'ok' }), set({ s5: { color: 'green' } })] }),
      S('Quality gates for AI', 'EVAL GATE', 'For LLM features add an **evaluation stage**: run a fixed set of test questions through the changed prompt or model and compare scores with the main branch. If faithfulness drops below a threshold, the check fails and the pull request cannot merge.', {
        ents: {
          s1: null, s2: null, s3: null, s4: null, s5: null,
          ev: bars(-150, 0, [{ l: 'main', v: 0.91, vl: '0.91' }, { l: 'this PR', v: 0.84, vl: '0.84', c: 'r', hl: 1 }], { title: 'faithfulness', w: 230 }),
          gate: card(170, 0, 'eval gate', ['threshold: >= 0.90', { t: 'result: 0.84  FAILED', c: 'r', b: 1 }, 'merge: blocked'], { tone: 'red' }),
        },
      }, { hud: [['Check', 'failed', 'bad']] }),
      S('Delivery versus deployment', 'CD', 'When main passes, the pipeline publishes a versioned artifact, usually a container image. With **continuous delivery** a person approves the release to production. With **continuous deployment** it goes out automatically. Both deploy the same artifact that was tested.', {
        ents: {
          ev: null, gate: null,
          img: stk(...xy(-240, 0), ['app:1.4.2'], { label: 'artifact' }),
          stg: srv(...xy(-20, -80), { n: 2, label: 'staging', color: 'green' }),
          ap: usr(...xy(140, 40), { label: 'approval (delivery)' }),
          prod: srv(...xy(290, -40), { n: 3, label: 'production' }),
        },
        links: { a: ln('img', 'stg'), b: ln('stg', 'ap'), c: ln('ap', 'prod'), auto: ln('stg', 'prod', { style: 'dashed', label: 'automatic (deployment)', curve: -0.2 }) },
      }, { hud: [['Artifact', 'app:1.4.2']], events: [pk('a', 'deploy', { c: 'heavy', sq: true }), pk(['b', 'c'], 'approved', { c: 'user' })] }),
      S('Roll out gradually, roll back fast', 'ROLLOUT', 'Production releases can go to a small share of traffic first (a **canary**) while error rates and quality metrics are watched. If they worsen, the pipeline rolls back to the previous image in minutes, because that image still exists in the registry.', {
        ents: {
          img: null, stg: null, ap: null,
          lb: blk(...xy(-230, 0), { w: 2, d: 2, h: 14, color: 'slab', label: 'traffic', icon: 'scale' }),
          old: srv(...xy(40, -90), { n: 3, label: 'v1.4.1  95%' }),
          prod: srv(...xy(40, 90), { n: 2, label: 'v1.4.2  5% canary', color: 'yellow' }),
          m: meter(270, 0, [{ l: 'error rate canary', v: 0.12, vl: '0.4%', c: 'g' }, { l: 'error rate stable', v: 0.1, vl: '0.3%', c: 'g' }], { title: 'watch' }),
        },
        links: { x: ln('lb', 'old'), y: ln('lb', 'prod') },
        flows: [{ route: ['x'], kind: 'request', rate: 2.4 }, { route: ['y'], kind: 'request', rate: 0.3 }],
      }, { hud: [['Rollback time', '< 5 min', 'good']] }),
    ],
    examples: [
      'A GitHub Actions workflow that runs pytest, ruff and mypy, builds the Docker image and runs a 100-question evaluation on every pull request.',
      'Deploying to staging automatically on merge and to production after a manual approval.',
      'A canary release of a new model version to 5% of users, watching thumbs-down rate before full rollout.',
    ],
    code: { lang: 'yaml', title: '.github/workflows/ci.yml', src: `
name: ci
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12" }
      - run: pip install -r requirements.txt -r requirements-dev.txt
      - run: ruff check . && mypy app
      - run: pytest -q
      - run: python evals/run.py --dataset evals/smoke.jsonl --min-score 0.90
        env:
          MODEL_API_KEY: \${{ secrets.MODEL_API_KEY }}   # stored as a repository secret`, caption: 'Cheap checks first, then tests, then an evaluation gate that reads its key from CI secrets.' },
    details: [
      'Keep the pipeline fast. Slow pipelines get skipped or batched, which defeats the point; cache dependencies and run independent jobs in parallel.',
      'LLM evaluations cost money and vary run to run. Use a small smoke set on every pull request and a larger suite nightly or before release.',
      'Pin action versions (or commit SHAs) and give workflow tokens the least permissions they need; CI systems are an attack target.',
      'Infrastructure as code (Terraform, Pulumi, Kubernetes manifests) lets the same pipeline review and apply infrastructure changes.',
    ],
    myths: [
      ['"CI means having a build server."', 'CI is a practice: integrating small changes often with automated checks. The server is just the tool.'],
      ['"Continuous deployment is reckless."', 'With good tests, gradual rollouts and fast rollback, small frequent releases are usually safer than rare large ones.'],
    ],
    recap: ['CI builds and tests every change automatically.', 'CD ships the same tested artifact, with or without a manual approval.', 'Add evaluation gates for AI features and roll out gradually.'],
    quiz: [
      Q('What separates continuous delivery from continuous deployment?', ['Delivery skips tests', 'Deployment releases automatically; delivery waits for a manual approval', 'They are identical', 'Delivery only works with Docker'], 1, 'Both keep main releasable. Continuous deployment removes the manual release step.'),
      Q('Why run lint and unit tests before the slower stages?', ['Required by GitHub', 'Fast checks give feedback quickly and stop bad changes early', 'They are more accurate', 'To save disk space'], 1, 'Failing fast saves time and compute when an obvious problem exists.'),
      Q('What is an evaluation gate in an AI pipeline?', ['A firewall rule', 'A check that blocks a merge if quality scores fall below a threshold', 'A code formatter', 'A load balancer'], 1, 'It runs test questions through the changed system and fails the pipeline when quality regresses.'),
    ],
    refs: ['gh-actions', 'martinfowler-ci', 'gh-actions-secrets'],
  },
  {
    id: 'p1-5-application-configuration-and-secrets', minutes: 13, level: 'Beginner',
    summary: 'Keep settings outside the code, load and validate them at startup, and handle secrets such as API keys with a secret manager, least access and rotation.',
    keywords: ['configuration', 'secrets', 'environment variables', 'secret manager', '.env', 'rotation', 'least privilege', 'pydantic-settings', 'vault'],
    goals: ['Separate code, configuration and secrets', 'Validate configuration at startup', 'Store and inject secrets safely', 'Respond to a leaked key'],
    what: '**Configuration** is everything that differs between environments: URLs, model names, timeouts, feature flags. **Secrets** are the sensitive subset: API keys, database passwords, signing keys. Good practice keeps both out of the source code, injects them at runtime, and treats secrets with extra controls such as encryption, access policies, auditing and rotation.',
    why: 'AI apps hold powerful secrets: a model provider key can run up large bills, and a database password exposes user conversations. Keys leaked in Git repositories, Docker images, logs and client-side code are a frequent source of incidents. Clean configuration also lets the same image run in development, staging and production.',
    analogy: 'Configuration is the settings menu of an app; secrets are the keys to the building. You can print the settings on the wall, but keys are issued per person, logged when used, and changed when someone leaves.',
    steps: [
      S('Three layers', 'LAYERS', 'Code is identical everywhere. Configuration changes per environment. Secrets change per environment and must stay confidential. Mixing them, for example a key hard-coded in code, makes every copy of the code a copy of the secret.', {
        ents: {
          c: blk(...xy(-220, 0), { w: 2.4, d: 2.4, h: 16, color: 'blue', label: 'code (same everywhere)', icon: 'code' }),
          f: blk(...xy(0, 0), { w: 2.4, d: 2.4, h: 16, color: 'yellow', label: 'config (per env)', icon: 'gear' }),
          s: blk(...xy(220, 0), { w: 2.4, d: 2.4, h: 16, color: 'red', label: 'secrets (per env, restricted)', icon: 'key' }),
        },
      }, { hud: [['Secrets in Git', 0, 'good']] }),
      S('Load and validate at startup', 'VALIDATE', 'A settings class reads environment variables (and optionally a local `.env` file), converts types and fails immediately if something required is missing. A clear crash at startup beats a confusing error on the first user request.', {
        ents: {
          c: null, f: null, s: null,
          env: card(-220, 0, 'environment', ['MODEL_NAME=large-v2', 'REQUEST_TIMEOUT=30', 'DATABASE_URL=postgresql://...', { t: 'MODEL_API_KEY= (missing)', c: 'r' }], { tone: 'amber' }),
          st: shield(...xy(0, 0), { label: 'Settings()', mark: 'none' }),
          out: card(220, 0, 'startup failed', [{ t: 'model_api_key: Field required', c: 'r' }, 'process exits with code 1'], { tone: 'red', hidden: true }),
        },
        links: { a: ln('env', 'st'), b: ln('st', 'out') },
      }, { hud: [['Fails', 'at startup', 'good']], events: [pk('a', 'env vars', { c: 'data' }), set({ st: { color: 'red', mark: 'bad' } }), pulse('st', 'fail'), set({ out: { hidden: false } }), pk('b', 'error', { c: 'fail' })] }),
      S('Secrets come from a manager', 'SECRET STORE', 'In production, secrets live in a **secret manager** (for example AWS Secrets Manager, Google Secret Manager, Azure Key Vault or HashiCorp Vault). The platform injects them into the container at start, access is limited by identity, and every read is audited.', {
        ents: {
          env: null, out: null,
          vault: lock(...xy(-230, 0), { label: 'secret manager' }),
          plat: srv(...xy(0, 0), { n: 2, label: 'platform (runtime)' }),
          app: blk(...xy(230, 0), { w: 2.4, d: 2.4, h: 16, color: 'blue', label: 'app container', icon: 'server' }),
          audit: card(-230, -150, 'audit log', ['10:41 app-prod read MODEL_API_KEY'], { tone: 'paper' }),
          st: null,
        },
        links: { a: ln('vault', 'plat', { label: 'by identity' }), b: ln('plat', 'app', { label: 'env / file' }) },
      }, { hud: [['Secret in image', 'no', 'good'], ['Reads audited', 'yes', 'good']], events: [pk(['a', 'b'], 'MODEL_API_KEY', { c: 'mine' })] }),
      S('Where secrets leak', 'LEAKS', 'Common leaks: committed `.env` files, keys in Dockerfiles, keys shipped to the browser in front-end code, stack traces and request logs, and screenshots. Use `.gitignore`, secret scanning in CI, log redaction, and keep model calls on the server side.', {
        ents: {
          vault: null, plat: null, audit: null,
          app: null,
          l1: doc(...xy(-260, -60), { label: '.env in Git', mark: 'bad', color: 'red' }),
          l2: doc(...xy(-90, 60), { label: 'ENV in Dockerfile', mark: 'bad', color: 'red' }),
          l3: phone(...xy(90, -60), { label: 'key in browser JS' }),
          l4: doc(...xy(260, 60), { label: 'key in logs', mark: 'bad', color: 'red' }),
          scan: shield(...xy(0, -170), { label: 'secret scanning in CI' }),
        },
      }, { hud: [['Leak paths', 4, 'warn']], events: [pulse('scan', 'ok'), note('l1', 'blocked by push protection', { hold: 1500 })] }),
      S('Rotate, scope and respond', 'ROTATION', 'Give each service its own key with the narrowest permissions and spending limits. Rotate keys on a schedule. If a key leaks: revoke it, issue a new one, deploy, then check usage logs for abuse. Removing it from Git history comes last, because copies already exist.', {
        ents: {
          l1: null, l2: null, l3: null, l4: null, scan: null,
          steps: toks(0, -40, [{ t: '1 revoke old key', c: 'r' }, { t: '2 issue new key', c: 'y' }, { t: '3 deploy', c: 'b' }, { t: '4 review usage', c: 'p' }, { t: '5 clean history', c: 's' }], { title: 'leaked key response' }),
          m: meter(0, 100, [{ l: 'monthly spend limit', v: 0.35, vl: '$350 / $1000', c: 'g' }], { title: 'per-key limits' }),
        },
      }, { hud: [['Key age', '41 days'], ['Rotation', '90 days']] }),
    ],
    examples: [
      'A `Settings` class with pydantic-settings that reads `MODEL_API_KEY`, `DATABASE_URL` and `TOP_K` and refuses to start if the key is missing.',
      'Separate model provider keys for development, staging and production, each with its own spending limit.',
      'Front-end code calling your backend, which holds the model key, instead of calling the provider directly from the browser.',
    ],
    code: { lang: 'python', title: 'typed settings with pydantic-settings', src: `
from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    model_name: str = "large-v2"
    request_timeout: float = 30.0
    database_url: str                      # required
    model_api_key: SecretStr               # required, hidden when printed

settings = Settings()                      # raises at startup if anything is missing
print(settings.model_api_key)              # **********
client = make_client(api_key=settings.model_api_key.get_secret_value())`, caption: 'Types, defaults, required fields and a secret type that will not print itself into logs.' },
    details: [
      'The twelve-factor app methodology recommends storing config in environment variables. Some platforms mount secrets as files instead, which avoids exposing them in process listings.',
      'Commit a `.env.example` with variable names and dummy values so new developers know what to set, and keep the real `.env` in `.gitignore`.',
      'GitHub push protection and secret scanning can block commits that contain recognised key formats.',
      'Workload identity (for example IAM roles for cloud services) removes many long-lived keys entirely by letting services authenticate as themselves.',
    ],
    myths: [
      ['"A private repository is a safe place for secrets."', 'Everyone with access, every fork and every CI log can expose them. Private only narrows the audience.'],
      ['"Environment variables are encrypted."', 'They are plain text to the process and anyone who can inspect it. They are a delivery mechanism, not a vault.'],
    ],
    recap: ['Separate code, configuration and secrets.', 'Validate settings at startup and inject secrets at runtime from a manager.', 'Scope, limit and rotate keys; revoke first when one leaks.'],
    quiz: [
      Q('A teammate pushed a production API key to a public repository. First step?', ['Delete the commit', 'Revoke the key and issue a new one', 'Make the repo private', 'Wait and see'], 1, 'Automated scrapers find exposed keys within minutes. Revoking makes the leaked value useless; cleanup comes after.'),
      Q('Why validate configuration at startup?', ['It makes requests faster', 'Missing or invalid settings fail clearly before serving users', 'It encrypts settings', 'It is required by Docker'], 1, 'A startup failure with a clear message is easier to fix than an error deep inside the first request.'),
      Q('Why should the browser not call the model provider with your key?', ['Browsers cannot send HTTP', 'Anyone can read the key from the page and use it', 'Providers forbid JSON', 'It is slower'], 1, 'Everything sent to the browser is visible to the user. Keep keys on the server and proxy the calls.'),
    ],
    refs: ['twelve-factor-config', 'pydantic-settings', 'owasp-secrets', 'docker-secrets', 'gh-actions-secrets'],
  },
];
