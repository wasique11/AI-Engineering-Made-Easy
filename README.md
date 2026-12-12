<div align="center">

# AI Engineering Made Easy

### Learn AI Engineering one animated diagram at a time

**489 interactive lessons · 13 phases · 2,100 animated steps · 1,069 quiz questions**

From Python basics to RAG, agents, fine-tuning, security and running LLM systems in production.

![Lessons](https://img.shields.io/badge/lessons-489-6b8e3a) ![Animated steps](https://img.shields.io/badge/animated%20steps-2100-8a5cf6) ![Browser tests](https://img.shields.io/badge/browser%20tests-13%2F13%20passing-2e7d32) ![Docker](https://img.shields.io/badge/docker-dev%20%2B%20prod-1d63ed) ![No framework](https://img.shields.io/badge/framework-none%20(vanilla%20JS)-444)

<img src="screenshots/demo.gif" alt="Animated lesson: a model asks the app to call a tool, the app runs it and sends the result back" width="880" />

*Function calling, step by step: the tool is described, the model asks for a call, your code runs it, the result goes back.*

</div>

---

## Why this exists

Most AI Engineering material is either a wall of text or a video you cannot pause at the right moment. This course turns every topic into a small animated system you can **step through, pause, replay and zoom**, then explains it in plain words, shows working code, and checks your understanding.

Every one of the 489 topics in the syllabus has its own lesson, its own diagram and its own address.

## What's inside every lesson

| | |
|---|---|
| **Visual** | An animated SVG scene of 4 to 6 steps. Requests travel as packets, components change state, tables and charts update. Play, pause, replay, autoplay, speed, zoom, pan and fullscreen. |
| **Read** | What it is, why it matters, an everyday analogy, practical examples, a code sample, deeper details, common misconceptions and a recap. |
| **Check** | 2 or 3 questions with an explanation for every answer. |
| **Sources** | References to official docs, standards and original papers, with a review date. Fast-moving topics are clearly marked. |

## Screenshots

**A lesson on desktop:** step timeline under the stage, step guide on the right, full course tree on the left.

![Function calling lesson on desktop](screenshots/lesson-visual.png)

**Dark theme:** self-attention weights for one sentence.

![Self-attention lesson in dark theme](screenshots/lesson-dark.png)

**Read tab:** every lesson has a code sample, with its output described.

![Read tab with a toy RAG pipeline in Python](screenshots/lesson-read.png)

**Check tab:** answer, then see why.

![Quiz with explanation](screenshots/lesson-quiz.png)

**Home and course map**

![Home page](screenshots/home.png)

![Course map in dark theme](screenshots/map-dark.png)

**On a phone:** lesson, quiz and course drawer.

![Mobile views](screenshots/mobile.png)

## The 13 phases

1. Software Engineering and Programming Fundamentals
2. Mathematics and Statistics for AI
3. Data Engineering and Data Preparation
4. Machine Learning Fundamentals
5. Deep Learning and Neural Networks
6. NLP, Transformers and LLM Fundamentals
7. LLM Application Engineering
8. RAG and Knowledge Systems
9. AI Evaluation and Quality Engineering
10. Fine-Tuning and Model Adaptation
11. AI Security, Safety and Responsible AI
12. AI Agents and Agentic AI Engineering
13. Production AI Engineering and MLOps/LLMOps

The full topic list with a link to every lesson is in [docs/CURRICULUM_COVERAGE.md](docs/CURRICULUM_COVERAGE.md).

## Features

- **Progress tracking** per lesson and phase, **bookmarks**, quiz history, and **export / import** to a JSON file. Everything stays in your browser; there is no account and no server-side storage.
- **Search** across lessons and concepts with `Ctrl K` / `Cmd K`.
- **Keyboard first:** arrow keys step through a lesson, `Space` pauses, `R` replays, `P` autoplays, `0` fits the diagram.
- **Light and dark themes**, a **reduced-motion** mode that follows your system setting, and layouts for desktop, tablet and phone.
- **Deep links** to any lesson, tab or step, for example `/lesson/p8-1-rag-pipeline?step=3`.

## Run it

### With Docker (recommended)

```bash
# Production build served by Nginx
docker compose --profile prod up -d --build prod
# open http://localhost:8080

# Development with hot reload
docker compose up --build dev
# open http://localhost:5173
```

### With Node.js 22.12+

```bash
npm ci
npm run dev       # http://localhost:5173
npm run build     # validates all 489 lessons, then builds dist/
```

More detail in [docs/DOCKER_GUIDE.md](docs/DOCKER_GUIDE.md).

## Quality checks

| Check | Result |
|---|---|
| Content validator (runs on every build) | 489 of 489 lessons, 0 errors |
| Playwright browser tests against the production container | 13 of 13 passing |
| Every lesson opened in a real browser | 489 of 489 with no console errors |
| Python code samples run as written | 446 of 476 (the rest need data files, databases, API keys or PyTorch) |
| Production container | Non-root, read-only filesystem, strict Content Security Policy, health check |

Details and known limits: [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md).

## Built with

Vanilla JavaScript ES modules, SVG and CSS, bundled with [Vite](https://vite.dev). No UI framework and no runtime dependencies apart from the self-hosted JetBrains Mono font. Served by unprivileged Nginx in Docker.

## Project docs

| Document | What it covers |
|---|---|
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Code layout, data flow, the animation engine |
| [CURRICULUM_COVERAGE](docs/CURRICULUM_COVERAGE.md) | Every topic and lesson, and how sources were checked |
| [ANIMATION_CATALOG](docs/ANIMATION_CATALOG.md) | The scene system and the diagram in each lesson |
| [CONTENT_STYLE_GUIDE](docs/CONTENT_STYLE_GUIDE.md) | Writing rules enforced by the validator |
| [DOCKER_GUIDE](docs/DOCKER_GUIDE.md) | Containers, health checks, hardening |
| [IMPLEMENTATION_STATUS](docs/IMPLEMENTATION_STATUS.md) | What was tested, how, and known limits |

<details>
<summary><b>All npm scripts</b></summary>

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot module reload |
| `npm run build` | Syllabus parse, content validation, production bundle |
| `npm run validate` | Content validator only |
| `npm run syllabus` | Regenerates `src/curriculum/syllabus.js` from the syllabus Markdown |
| `npm run coverage` | Topic coverage report |
| `npm run catalog` | Regenerates `docs/ANIMATION_CATALOG.md` |
| `npm run links` | Checks every cited reference URL |
| `npm run test:e2e` | Playwright browser tests (`BASE_URL`, `--all-lessons`, `--shots <dir>`) |
| `node scripts/extract-code.mjs <dir>` | Writes every code sample to a folder so it can be run |

</details>

## Author

Built by **[wasique11](https://github.com/wasique11)**. If this helped you, a star on the repo is appreciated.
