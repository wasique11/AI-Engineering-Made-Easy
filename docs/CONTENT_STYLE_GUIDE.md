# Content style guide

Rules for writing and editing lessons. Most of them are enforced by `scripts/validate-content.mjs`, which runs on every build: a lesson that breaks a rule stops the build.

## Audience and voice

- Write for a motivated beginner who can program a little. Define a term the first time it appears, in plain words.
- Short sentences, active voice, concrete nouns. Say what a thing does before you say what it is called.
- Explain with numbers and real situations ("a 2,000-token prompt at 40 requests per second") rather than adjectives ("very large", "blazing fast").
- No hype and no filler. The validator rejects, among others: "delve", "in today's ...", "it's important to note", "let's dive", "game changer", "revolutionise", "seamless", "unlock(s) the", "embark", "in the realm of", "tapestry", "cutting-edge", "harness the power", "navigate the complexities", "ever-evolving", "dive deep", "supercharge".
- No em dashes or en dashes (both are rejected). Use a comma, a colon, parentheses or a new sentence.
- No placeholders: "TODO", "TBD", "lorem" and "placeholder" are rejected.

## Required parts of a lesson

| Field | Rule |
|---|---|
| `summary` | One or two sentences, more than 20 characters. Shown under the title and in search |
| `level`, `minutes` | `Beginner`, `Intermediate` or `Advanced`; whole minutes |
| `goals` | At least 3 things the learner will be able to do |
| `what` | What it is, more than 120 characters |
| `why` | Why it matters in AI engineering, more than 100 characters |
| `analogy` | One everyday comparison, more than 60 characters, and where the analogy stops working if that matters |
| `steps` | 4 to 8 animation steps (current lessons use 4 to 6). Each needs a title and a body of at least 60 characters that explains the change on screen. The first step must draw something |
| `examples` | At least 2 practical examples from real AI systems |
| `code` | At least one sample with a language and 3 or more lines. Prefer runnable, self-contained code using the standard library or widely used packages. When a sample is an excerpt (needs a database, a model or data files), say so in the caption |
| `details` | At least 2 deeper points: trade-offs, limits, numbers |
| `myths` | At least 1 common misconception and the correction |
| `recap` | At least 2 points |
| `quiz` | 2 or 3 questions, each with 3 or 4 options, a valid answer index and an explanation of at least 40 characters that says why the answer is right |
| `refs` | At least 1 key from `src/content/refs.js` |
| `status` | `'evolving'` for fast-moving topics (APIs, model names, prices, agent tooling, regulation) |

## Accuracy

- Every fact that can change (a price, a model ID, a limit, a default value, an API field) must come from the vendor's or project's own documentation, checked on the review date in `refs.js` (`REVIEWED`). Mark the lesson `status: 'evolving'`.
- Do not invent sources. Add a reference to `refs.js` only after opening it and confirming the title, author or publisher, and URL. Prefer official docs, standards and original papers.
- Numbers in examples must add up. If a step body says "0.0325", the arithmetic shown on screen must give 0.0325.
- Code samples should run. `node scripts/extract-code.mjs <dir>` writes them all to a folder so they can be executed.
- When a number is illustrative rather than measured, say so ("for example", "a typical value").

## Diagrams

- Each step changes one idea on screen. The step body explains exactly that change.
- Use the kit helpers in `src/engine/kit.js`. Entity colours must be names from the block palette; card tones are `paper, green, red, violet, amber, blue, dark, sand`.
- Every link must join two entities that exist in that step, and every packet route must follow existing links. The validator checks both.
- Two lessons may not share an identical diagram (the validator hashes scenes and events).
- Labels are short (one to three words). Longer explanations belong in the step body or a card.
- Colour is never the only signal: pair it with a label, an icon or a position.

## Quizzes

- Test understanding, not recall of wording. A good question asks the learner to predict, choose or diagnose.
- Wrong options must be plausible mistakes, not jokes.
- The explanation says why the right answer is right and, where useful, why the most tempting wrong answer is wrong.

## Spelling and formatting

- British or American spelling is fine, but be consistent within a lesson.
- Inline code in text uses backticks. Lists in text fields are arrays, not hand-made bullets.
