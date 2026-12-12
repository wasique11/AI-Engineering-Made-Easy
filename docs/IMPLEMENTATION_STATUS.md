# Implementation status

Status as of 2026-12-09. Everything listed as working below was run and checked in this environment. Gaps and limits are listed at the end.

## Done and verified

| Area | Result | How it was verified |
|---|---|---|
| Curriculum coverage | 489 of 489 syllabus topics have a lesson | `npm run validate` and `npm run coverage` (build fails if any topic is missing) |
| Lesson structure | 0 validation errors | Validator checks all required parts, 4 to 8 steps, 2 or 3 quiz questions with valid answers, known reference keys, code samples, banned phrasing, em/en dashes, placeholders, and diagram integrity |
| Diagrams | 2,100 animated steps; no two lessons share a diagram | Validator resolves every scene, checks entity types, colours, links and packet routes, and hashes scenes |
| Browser tests | 13 of 13 pass against the production container | `tests/e2e.mjs` with Playwright Chromium (see below) |
| All lessons open | 489 of 489 render with no console errors | `tests/e2e.mjs --all-lessons` |
| Screenshots | 30 images: home, lesson, quiz, map and progress at 1672x920, 1024x768 and 390x844, light and dark | `tests/e2e.mjs --shots docs/screenshots`; reviewed by eye |
| Docker production | Fresh `--no-cache` build succeeds; container is healthy | Health check, routes, headers, gzip, cache headers, 404 for missing assets, non-root UID 101, read-only filesystem |
| Docker development | Container healthy; hot reload works | Scripted browser test edited a mounted CSS file and saw the change without reload |
| Python code samples | 446 of 476 run without errors as written | `scripts/extract-code.mjs`, then each run with Python 3 and common packages (numpy, pandas, scikit-learn, scipy, statsmodels, duckdb, pyarrow, sqlalchemy, pydantic, fastapi, httpx, opentelemetry-sdk, prometheus-client, anthropic) |
| References | 527 cited URLs; 63 confirmed reachable, 0 broken, 464 not reachable from this network | `npm run links` plus manual checks; see [CURRICULUM_COVERAGE](CURRICULUM_COVERAGE.md#how-references-were-checked) |

### Browser test list

1. Home page loads with the course shell
2. Lesson renders diagram, steps, Read and Check tabs; only the active tab's pane is visible at desktop, tablet and phone widths
3. Keyboard: arrows move between steps; arrows switch tabs
4. Deep link to a step (`?step=3`) and the not-found page
5. Search: Ctrl+K, query, Enter opens the lesson
6. Theme and reduced-motion toggles persist across reloads
7. System `prefers-reduced-motion` is respected by the player
8. Quiz answer, mark complete, bookmark, progress counter
9. Export, reset and import progress, including a rejected malformed file
10. Mobile: drawer opens from the menu button and closes with Escape; no horizontal overflow
11. Accessibility basics: every button has a name, images are labelled, one `h1`
12. All 489 lessons render without console errors
13. Screenshots at three sizes

Every test also fails on any console error or uncaught page error, which includes Content Security Policy violations.

## Issues found and fixed during testing

- Nginx crash loop on hosts without IPv6 (`listen [::]:8080`). Now IPv4 only, documented in the Docker guide.
- Vite inlined the font as a `data:` URL, which the strict CSP blocked. Fonts are now always emitted as files.
- The inline pre-paint script required `script-src 'unsafe-inline'`. It moved to `public/boot.js` and the CSP now allows scripts from the site only.
- The header overflowed by 10 px at 390 px wide. The brand name now shrinks and truncates.
- The diagram stayed visible on the Read and Check tabs because a `display: flex` rule overrode the `hidden` attribute. Fixed globally and covered by test 2.
- The correct quiz answer was option B in 959 of 1069 questions. Options are now shown in a stable shuffled order per question, so the right answer is spread across A to D (260, 270, 266 and 273 questions). Stored answers keep their original index, so saved progress is unaffected.
- The home "Start lesson 1" button had an oversized icon, and the hero diagram labels overlapped. Both fixed.

## Known limits

- **Quiz option length.** In 792 of 1069 questions the correct option is still the longest one, which a test-wise learner can exploit. The 24 questions in Phase 13 Monitoring and Observability were rewritten with plausible distractors of similar length as the model for a wider pass. `npm run coverage` reports the current count.
- **30 Python samples do not run on their own.** They are realistic excerpts that need something outside the sample:
  - input data files: iterators and generators, sampling, CSV/JSON/XML/Parquet, data quality, missing values, data cleaning, EDA, batch processing, features and labels, unsupervised learning
  - running services: PostgreSQL, Redis, MongoDB, ETL pipeline, S3 access in DuckDB
  - environment variables or API keys: configuration management, application secrets, HTTP and HTTPS, async/await (calls a placeholder API host)
  - names defined earlier in a larger program: FastAPI, JSON, Pydantic, CRUD, transactions, cosine similarity, preprocessing; and an `app` package for the testing example
  - PyTorch and Transformers, which were not installed here: pretraining versus fine-tuning, Hugging Face ecosystem, model loading
  
  The 14 non-Python samples (bash, YAML, SQL, Dockerfile) were reviewed but not executed.
- **Simulated values in some samples.** Samples that would call a paid API (for example the Batch API and usage roll-ups) use the official SDK types with offline example data, and say so in their captions. No real API calls were made.
- **Links not reachable from the build network.** 464 URLs could not be opened by the automated checker because of the network allow-list. A sample of them was checked by hand. Run `npm run links` on an open network for a full pass.
- **Fast-moving facts.** 73 lessons are marked evolving. Prices, model IDs, deprecation dates and API limits were correct on 2026-12-09 and will change.
- **Small diagrams on phones.** At 390 px some wide scenes are small. Users can pinch to zoom, use fullscreen, or turn the phone sideways (the app suggests this in fullscreen).
- **No CI pipeline was run.** The repository has no hosted CI configuration; all checks above were run locally in Docker and Node.
- **Browser coverage.** Tests ran in Chromium only. Firefox and Safari were not tested.
