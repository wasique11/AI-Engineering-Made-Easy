// Phase 6, section 4: Model Ecosystem
import { Q, S, bars, card, db, doc, ln, pk, pulse, srv, stk, tbl, toks, xy, note } from '../../engine/kit.js';

export default [
  {
    id: 'p6-4-open-source-versus-proprietary-models', minutes: 11, level: 'Beginner',
    summary: 'Proprietary models are used through a vendor\'s API; open-weight models can be downloaded and run yourself. The choice trades convenience and peak quality against control, privacy and customisation, and licences vary a lot.',
    keywords: ['open source models', 'open weights', 'proprietary models', 'closed models', 'model licenses', 'self-hosting', 'api models', 'open source ai definition'],
    goals: ['Distinguish proprietary, open-weight and fully open models', 'List the trade-offs of each', 'Read a model licence for key restrictions', 'Score options against your own requirements'],
    what: '**Proprietary** (closed) models are available only through the provider\'s API or products; you never see the weights. **Open-weight** models publish their weights for download, so you can run, inspect and fine-tune them, under a licence that may still restrict use. **Fully open** models also publish training code and detailed data information; the Open Source Initiative\'s Open Source AI Definition sets out what it considers required. Many popular "open" models are open-weight with custom licences rather than open source in that stricter sense.',
    why: 'This is one of the first architecture decisions in any AI project. It affects data privacy, cost at scale, latency, vendor lock-in, compliance and how far you can customise the model.',
    analogy: 'Renting a fully serviced flat versus buying a house. Renting is quick and someone else fixes the boiler, but you follow their rules. Owning gives full control, and every repair is yours.',
    steps: [
      S('Three levels of openness', 'SPECTRUM', 'Openness is a spectrum: API only, downloadable weights with a licence, and weights plus code and data details.', {
        ents: {
          a: card(-280, 0, 'proprietary', ['API access only', 'weights secret'], { tone: 'dark' }),
          b: card(0, 0, 'open-weight', ['weights downloadable', 'licence may limit use'], { tone: 'amber' }),
          c: card(280, 0, 'fully open', ['weights + code', '+ data details'], { tone: 'green' }),
        },
        links: { ab: ln('a', 'b'), bc: ln('b', 'c') },
      }, { hud: [['Axis', 'how much is released']] }),
      S('Where the model runs', 'DEPLOY', 'With an API, your prompt leaves your network for the provider. With open weights you can serve the model inside your own infrastructure.', {
        ents: {
          a: null, b: null, c: null,
          app: srv(...xy(-260, 0), { label: 'your app' }),
          api: srv(...xy(150, -90), { label: 'provider API', color: 'purple' }),
          own: srv(...xy(150, 90), { label: 'your GPU server', color: 'green' }),
        },
        links: { x: ln('app', 'api', { label: 'internet' }), y: ln('app', 'own', { label: 'private network' }) },
      }, { hud: [['Data leaves network', 'API: yes / self-host: no']], events: [pk('x', 'prompt', { c: 'request' }), pk('y', 'prompt', { c: 'request' })] }),
      S('Trade-offs', 'COMPARE', 'Neither is always better. Proprietary APIs often lead on peak capability and are easy to start with; open weights give control and can be cheaper at high, steady volume.', {
        ents: {
          app: null, api: null, own: null,
          t: tbl(0, 0, ['', 'proprietary API', 'open-weight, self-hosted'], [['setup effort', 'minutes', 'days to weeks'], ['data control', 'provider terms', 'full'], ['fine-tuning', 'limited, if offered', 'full access'], ['cost model', 'per token', 'GPUs + staff'], ['model changes', 'provider can update or retire it', 'you pin the version']], { title: 'typical trade-offs' }),
        },
      }, { hud: [['Status', 'evolving']] }),
      S('Score against your needs', 'DECIDE', 'Weight the criteria that matter to you and score each option from your own tests. In the example, privacy-heavy weights favour self-hosting: 4.00 versus 3.50.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'hosted proprietary API', v: 3.5, vl: '3.50', c: 'p' }, { l: 'self-hosted open-weight', v: 4.0, vl: '4.00', c: 'g' }], { title: 'weighted score (example)', w: 440, max: 5 }),
        },
      }, { hud: [['Top weight', 'data stays in network']] }),
    ],
    examples: [
      'A bank self-hosting an open-weight model so customer data never leaves its network.',
      'A startup using a proprietary API to launch in a week, planning to revisit at higher volume.',
      'A hybrid setup: a small self-hosted model for routine requests and an API model for hard ones.',
    ],
    code: { lang: 'python', title: 'weighted decision matrix', src: `
# Score two deployment options against weighted requirements (weights sum to 1)
weights = {"data stays in our network": 0.30, "top quality on our evals": 0.25,
           "low ops effort": 0.20, "cost at our volume": 0.15, "can fine-tune weights": 0.10}

# 1-5 scores from our own evaluation and pricing notes (example numbers)
options = {
    "hosted proprietary API": {"data stays in our network": 2, "top quality on our evals": 5,
                               "low ops effort": 5, "cost at our volume": 3, "can fine-tune weights": 2},
    "self-hosted open-weight": {"data stays in our network": 5, "top quality on our evals": 4,
                                "low ops effort": 2, "cost at our volume": 4, "can fine-tune weights": 5},
}
for name, s in options.items():
    total = sum(weights[k] * s[k] for k in weights)
    print(f"{name:24s} {total:.2f} / 5")`, caption: 'Output: hosted proprietary API 3.50 / 5, self-hosted open-weight 4.00 / 5. The scores are example numbers; use your own evaluations, prices and priorities.' },
    details: [
      'Read the licence: some open-weight licences restrict commercial use above a user threshold, require attribution or forbid using outputs to train other models.',
      'API terms differ on whether prompts may be stored or used for training; enterprise plans often offer stricter data handling.',
      'Self-hosting cost includes GPUs, monitoring, scaling, security patching and staff time, not just hardware.',
    ],
    myths: [
      ['"Open-weight means open source."', 'Many open-weight models have custom licences with restrictions and do not release training data, so they do not meet the OSI definition.'],
      ['"Self-hosting is always cheaper."', 'At low or spiky volume, paying per token is often cheaper than keeping GPUs running.'],
    ],
    recap: ['Proprietary = API only; open-weight = downloadable weights; fully open = weights, code and data details.', 'Trade convenience and peak quality against control and privacy.', 'Always read the licence and terms.'],
    quiz: [
      Q('What do you get with an open-weight model that you do not get with a proprietary API?', ['Guaranteed better quality', 'The model weights to run and fine-tune yourself', 'Free GPUs', 'No licence terms'], 1, 'Open-weight releases let you download the parameters, so you can host, inspect and fine-tune the model under its licence.'),
      Q('A team must keep all customer data inside its own network. Which option fits best?', ['Any public API with default settings', 'A self-hosted open-weight model', 'A browser extension', 'A larger proprietary model'], 1, 'Self-hosting keeps prompts and outputs on infrastructure the team controls, which satisfies a strict data-residency requirement.'),
    ],
    refs: ['osi-osaid', 'hf-hub-docs', 'foundation-models-paper'],
    status: 'evolving',
  },
  {
    id: 'p6-4-model-selection', minutes: 11, level: 'Intermediate',
    summary: 'Model selection means choosing the model that meets your quality, latency, cost and compliance requirements on your own task, usually the cheapest model that passes, not the biggest on a leaderboard.',
    keywords: ['model selection', 'llm benchmarks', 'leaderboards', 'evaluation', 'latency', 'cost', 'requirements', 'model routing'],
    goals: ['Turn requirements into measurable thresholds', 'Evaluate candidates on your own data', 'Pick the cheapest model that meets requirements', 'Know the limits of public leaderboards'],
    what: '**Model selection** starts from requirements: minimum quality on your task, maximum latency (often the 95th percentile), budget per request, context length, languages, data-handling rules and licence. You shortlist candidates, run them on a **representative evaluation set**, measure quality, latency and cost, then pick the **cheapest model that meets every hard requirement**. Public **benchmarks and leaderboards** help with shortlisting but rarely match your exact task.',
    why: 'Model costs differ by orders of magnitude, and the most capable model is often slower and more expensive than you need. A disciplined selection process saves money and gives you an evaluation set you can reuse whenever a new model is released.',
    analogy: 'Hiring for a role. You write the job requirements, give candidates the same realistic work sample, and hire the one who meets the bar at the salary you can afford, not the most famous name.',
    steps: [
      S('Write requirements first', 'REQUIREMENTS', 'Hard requirements are pass or fail. Soft preferences break ties.', {
        ents: {
          t: tbl(0, 0, ['requirement', 'threshold', 'type'], [['ticket routing accuracy', '>= 0.90', 'hard'], ['p95 latency', '<= 2.0 s', 'hard'], ['data handling', 'no training on our data', 'hard'], ['cost per 1,000 requests', 'lower is better', 'soft']], { title: 'support router requirements', cellC: { '0,2': 'r', '1,2': 'r', '2,2': 'r', '3,2': 'g' } }),
        },
      }, { hud: [['Hard limits', 3]] }),
      S('Evaluate on your data', 'EVAL', 'Run each candidate on the same labelled set drawn from real traffic. Record accuracy, latency and cost per request.', {
        ents: {
          t: null,
          d: db(...xy(-260, 0), { label: '500 real tickets', color: 'blue' }),
          a: card(80, -110, 'large model', ['acc 0.94, p95 3.8 s, $12.0'], { tone: 'paper' }),
          b: card(80, 0, 'medium model', ['acc 0.91, p95 1.6 s, $2.5'], { tone: 'paper' }),
          c: card(80, 110, 'small model', ['acc 0.84, p95 0.6 s, $0.4'], { tone: 'paper' }),
        },
        links: { da: ln('d', 'a'), db: ln('d', 'b'), dc: ln('d', 'c') },
      }, { hud: [['Candidates', 3]], events: [pk('da', 'eval set', { c: 'request' }), pk('db', 'eval set', { c: 'request' }), pk('dc', 'eval set', { c: 'request' })] }),
      S('Filter, then minimise cost', 'CHOOSE', 'The large model fails latency, the small model fails accuracy. The medium model passes both and is the cheapest passing option.', {
        ents: {
          d: null,
          a: card(80, -110, 'large model', ['fails: p95 3.8 s > 2.0 s'], { tone: 'red' }),
          b: card(80, 0, 'medium model', ['passes, $2.5 per 1,000'], { tone: 'green' }),
          c: card(80, 110, 'small model', ['fails: acc 0.84 < 0.90'], { tone: 'red' }),
        },
        links: {},
      }, { hud: [['Choice', 'medium model', 'good']] }),
      S('Leaderboards are a starting point', 'BENCHMARKS', 'Public benchmarks and preference arenas help build a shortlist. They can be saturated, contaminated by training data or far from your task, so your own evaluation decides.', {
        ents: {
          a: null, b: null, c: null,
          t: tbl(0, 0, ['source', 'good for', 'watch out for'], [['academic benchmarks', 'broad skill comparison', 'test data leaking into training'], ['crowd preference arenas', 'general chat quality', 'style over substance'], ['your own eval set', 'the actual decision', 'needs upkeep']], { title: 'evidence for model choice', hl: { 2: 'g' } }),
        },
      }, { hud: [['Decides', 'your eval set']] }),
    ],
    examples: [
      'Re-running a saved evaluation set whenever a provider releases a new model version.',
      'Routing easy requests to a small model and escalating uncertain ones to a larger model.',
      'Rejecting a top leaderboard model because its licence forbids the intended commercial use.',
    ],
    code: { lang: 'python', title: 'pick the cheapest model that meets requirements', src: `
# Pick the cheapest model that meets every hard requirement (example numbers from our own evals)
candidates = [
    {"name": "large model", "accuracy": 0.94, "p95_latency_s": 3.8, "cost_per_1k_requests": 12.0},
    {"name": "medium model", "accuracy": 0.91, "p95_latency_s": 1.6, "cost_per_1k_requests": 2.5},
    {"name": "small model", "accuracy": 0.84, "p95_latency_s": 0.6, "cost_per_1k_requests": 0.4},
]
requirements = {"accuracy": 0.90, "p95_latency_s": 2.0}

ok = [c for c in candidates
      if c["accuracy"] >= requirements["accuracy"] and c["p95_latency_s"] <= requirements["p95_latency_s"]]
for c in candidates:
    status = "passes" if c in ok else "fails"
    print(f'{c["name"]:13s} acc {c["accuracy"]:.2f}  p95 {c["p95_latency_s"]}s  \${c["cost_per_1k_requests"]:>5}  {status}')
best = min(ok, key=lambda c: c["cost_per_1k_requests"])
print("choose:", best["name"])`, caption: 'Output: the large and small models fail a requirement, the medium model passes, then "choose: medium model". Numbers are example values standing in for your own evaluation results.' },
    details: [
      'Measure latency under realistic load and prompt sizes; single-request tests can be misleading.',
      'Count total cost: input and output tokens, retries, and any extra calls such as guardrails or judges.',
      'Keep the evaluation set versioned so results stay comparable over time.',
    ],
    myths: [
      ['"The top leaderboard model is the best choice."', 'Leaderboards measure general tasks. The best model for you is the cheapest one that meets your requirements on your data.'],
      ['"Model choice is a one-time decision."', 'Models, prices and your traffic change. Re-evaluate periodically with the same test set.'],
    ],
    recap: ['Start from hard requirements.', 'Evaluate candidates on your own representative data.', 'Choose the cheapest model that passes every requirement.'],
    quiz: [
      Q('Model A: accuracy 0.95, p95 4 s. Model B: accuracy 0.92, p95 1.5 s. Requirements: accuracy >= 0.90, p95 <= 2 s. Which passes?', ['A only', 'B only', 'Both', 'Neither'], 1, 'Model A misses the latency limit, while model B meets both the accuracy and the latency thresholds.'),
      Q('Why are public leaderboards not enough on their own?', ['They are always wrong', 'They may not reflect your task, data or constraints', 'They only list open models', 'They ignore accuracy'], 1, 'Benchmarks measure general skills on public data; your task, language, format and limits can rank models differently.'),
    ],
    refs: ['lmarena', 'hf-hub-docs', 'hf-llm-course'],
    status: 'evolving',
  },
  {
    id: 'p6-4-hugging-face-ecosystem', minutes: 10, level: 'Beginner',
    summary: 'Hugging Face is the central hub for open models, datasets and demos, plus open-source libraries such as Transformers, Datasets, Tokenizers and safetensors for using them.',
    keywords: ['hugging face', 'hugging face hub', 'transformers library', 'datasets library', 'spaces', 'safetensors', 'tokenizers', 'model repository'],
    goals: ['Name the main parts of the Hugging Face ecosystem', 'Know which library does what', 'Recognise the standard files in a model repository', 'Save a model in Hub format'],
    what: '**Hugging Face** runs the **Hub**, a Git-based platform hosting models, datasets and **Spaces** (demo apps), and maintains open-source libraries: **Transformers** (model architectures, loading, generation and training), **Datasets** (loading and processing data), **Tokenizers** (fast tokenizers), **safetensors** (a safe, fast weight file format), PEFT (parameter-efficient fine-tuning) and TRL (preference and fine-tuning trainers). A model repository usually contains config.json, weights in .safetensors files, tokenizer files and a README.md model card.',
    why: 'Most open models are distributed through the Hub, and most fine-tuning and evaluation code uses these libraries. Knowing the layout lets you find, download, inspect and publish models quickly.',
    analogy: 'GitHub plus an app store for AI. Repositories hold models and datasets with version history, and the libraries are the standard tools that know how to open everything in the store.',
    steps: [
      S('The Hub', 'HUB', 'Three kinds of repository live on the Hub: models, datasets and Spaces. Each is a Git repository with files, history and a README card.', {
        ents: {
          h: srv(...xy(0, 0), { label: 'Hugging Face Hub', color: 'orange' }),
          m: doc(...xy(-280, -100), { label: 'models' }),
          d: db(...xy(-280, 100), { label: 'datasets', color: 'blue' }),
          s: srv(...xy(280, 0), { label: 'Spaces (demos)', color: 'purple' }),
        },
        links: { hm: ln('h', 'm'), hd: ln('h', 'd'), hs: ln('h', 's') },
      }, { hud: [['Storage', 'Git + large files']] }),
      S('The libraries', 'LIBRARIES', 'Each library covers one job. They work together but can be used on their own.', {
        ents: {
          h: null, m: null, d: null, s: null,
          t: tbl(0, 0, ['library', 'job'], [['transformers', 'model classes, loading, generation, training'], ['datasets', 'load, map, filter, stream data'], ['tokenizers', 'fast tokenizer training and use'], ['safetensors', 'safe, fast weight files'], ['peft / trl', 'adapters (LoRA), SFT and preference tuning'], ['huggingface_hub', 'download, upload, model cards']], { title: 'core open-source libraries' }),
        },
      }, { hud: [['Licence', 'open source']] }),
      S('Files in a model repository', 'FILES', 'Saving a tiny model in Hub format produces the same files you see on a real model page.', {
        ents: {
          t: null,
          f: toks(0, 0, [{ t: 'config.json', sub: 'architecture', c: 'b' }, { t: 'generation_config.json', sub: 'decode defaults', c: 'b' }, { t: 'model.safetensors', sub: 'weights', c: 'o' }, { t: 'tokenizer.json', sub: 'vocab + rules', c: 'g' }, { t: 'tokenizer_config.json', sub: 'special tokens', c: 'g' }, { t: 'README.md', sub: 'model card', c: 'p' }], { title: 'tiny-support-lm/', maxW: 520 }),
        },
      }, { hud: [['Weights format', 'safetensors']] }),
      S('Why safetensors', 'SAFETY', 'Older PyTorch .bin files use Python pickle, which can run code when loaded. safetensors stores only tensors, so loading cannot execute code, and it loads fast.', {
        ents: {
          f: null,
          a: card(-210, 0, 'pickle (.bin)', ['can execute code on load', 'trust the source'], { tone: 'red' }),
          b: card(210, 0, 'safetensors', ['tensors only', 'no code execution'], { tone: 'green' }),
        },
      }, { hud: [['Prefer', 'safetensors', 'good']] }),
    ],
    examples: [
      'Searching the Hub for text-classification models filtered by language and licence.',
      'Loading a dataset with the Datasets library and streaming it instead of downloading it all.',
      'Publishing a fine-tuned model with a model card so teammates can reuse it.',
    ],
    code: { lang: 'python', title: 'save a tiny model in Hub format', src: `
import os
import torch
from tokenizers import Tokenizer, models, pre_tokenizers, trainers
from transformers import GPT2Config, GPT2LMHeadModel, PreTrainedTokenizerFast

# Build a tiny model and tokenizer locally (no download), then save in Hub format
raw = Tokenizer(models.BPE(unk_token="[UNK]"))
raw.pre_tokenizer = pre_tokenizers.Whitespace()
raw.train_from_iterator(["the server is down", "restart the app", "the invoice is wrong"] * 20,
                        trainers.BpeTrainer(vocab_size=50, special_tokens=["[UNK]", "[EOS]"]))
tok = PreTrainedTokenizerFast(tokenizer_object=raw, unk_token="[UNK]", eos_token="[EOS]")

torch.manual_seed(0)
config = GPT2Config(vocab_size=len(tok), n_positions=64, n_embd=32, n_layer=2, n_head=2,
                    bos_token_id=tok.eos_token_id, eos_token_id=tok.eos_token_id)
model = GPT2LMHeadModel(config)                # random weights: structure only

model.save_pretrained("tiny-support-lm")
tok.save_pretrained("tiny-support-lm")
for name in sorted(os.listdir("tiny-support-lm")):
    print(name)
print(f"{model.num_parameters():,} parameters")`, caption: 'Output (transformers 5.27): the five files config.json, generation_config.json, model.safetensors, tokenizer.json and tokenizer_config.json, then "28,960 parameters". The model has random weights; it only shows the format.' },
    details: [
      'Large repositories store weights with Git large-file storage and often split them into several shards with an index file.',
      'Repositories can be public, private or gated (users must accept terms before downloading).',
      'Library APIs change between major versions; check the documentation for the version you install.',
    ],
    myths: [
      ['"Everything on the Hub is safe and vetted."', 'Anyone can upload. Check the publisher, licence and file formats, and prefer safetensors.'],
      ['"You need Transformers to use a Hub model."', 'Many runtimes (for example llama.cpp, vLLM, ONNX Runtime) load Hub models in their own way.'],
    ],
    recap: ['Hub = Git repositories for models, datasets and Spaces.', 'Transformers, Datasets, Tokenizers, safetensors, PEFT, TRL each do one job.', 'A model repo = config, weights, tokenizer files, model card.'],
    quiz: [
      Q('Which file holds the architecture settings of a Hub model?', ['README.md', 'config.json', 'tokenizer.json', 'model.safetensors'], 1, 'config.json records settings such as layer count, width and vocabulary size, which the library uses to build the model.'),
      Q('Why is safetensors preferred over pickle-based .bin files?', ['It is smaller in every case', 'Loading it cannot execute arbitrary code', 'It is required by law', 'It includes training data'], 1, 'safetensors stores raw tensors and metadata only, so opening an untrusted file cannot run hidden code.'),
    ],
    refs: ['hf-hub-docs', 'hf-transformers', 'safetensors', 'hf-datasets'],
  },
  {
    id: 'p6-4-model-repositories-and-model-cards', minutes: 9, level: 'Beginner',
    summary: 'A model card documents what a model is for, how it was trained and evaluated, and its limitations. On the Hub it is the repository README with YAML metadata for licence, tags and datasets.',
    keywords: ['model card', 'model documentation', 'readme', 'yaml metadata', 'intended use', 'limitations', 'responsible ai', 'model repository'],
    goals: ['List the sections of a good model card', 'Read a model card critically before using a model', 'Write a model card with metadata', 'Use repository revisions to pin versions'],
    what: 'A **model card** (Mitchell et al., 2018) is a short document that travels with a model. It covers **intended use** and out-of-scope uses, **training data**, **evaluation** results (ideally broken down by relevant groups), **limitations and risks**, and **licence**. On the Hugging Face Hub the card is the repository\'s README.md; a **YAML header** holds machine-readable metadata (license, language, tags, datasets, metrics) that powers search filters. Repositories also have **revisions** (commits, branches, tags) so you can pin an exact version.',
    why: 'Before you use a model, its card tells you whether it fits your task, language and legal situation. When you publish a model, a good card prevents misuse and saves your colleagues from guessing.',
    analogy: 'The label and leaflet on a medicine: what it treats, the dose, who should not take it, side effects and how it was tested.',
    steps: [
      S('Anatomy of a card', 'SECTIONS', 'Metadata on top, then human-readable sections. The headings below follow common practice.', {
        ents: {
          d: doc(...xy(-200, 0), { label: 'README.md' }),
          t: tbl(160, 0, ['section', 'answers'], [['YAML metadata', 'licence, language, tags, datasets'], ['intended use', 'what it is for and not for'], ['training data', 'what it learned from'], ['evaluation', 'how well, on what, for whom'], ['limitations', 'known failures and risks']], { title: 'model card sections' }),
        },
      }, { hud: [['Format', 'Markdown + YAML']] }),
      S('Read it before you use it', 'CHECK', 'Four questions to answer from any card: Is my use in scope? Does the licence allow it? Was it evaluated on data like mine? What are the known limitations?', {
        ents: {
          d: null, t: null,
          a: card(-210, -70, 'in scope?', ['English support tickets: yes'], { tone: 'green' }),
          b: card(210, -70, 'licence?', ['apache-2.0: commercial OK'], { tone: 'green' }),
          c: card(-210, 80, 'evaluated like my data?', ['1,500 held-out tickets'], { tone: 'amber' }),
          e: card(210, 80, 'limitations?', ['weak on very short tickets'], { tone: 'red' }),
        },
      }, { hud: [['Missing card', 'red flag', 'bad']] }),
      S('Pin a revision', 'VERSIONS', 'Repositories change. Loading with a specific revision (a commit hash or tag) makes your application reproducible.', {
        ents: {
          a: null, b: null, c: null, e: null,
          k: toks(0, 0, [{ t: 'a1f3c9e', sub: 'v1 weights' }, { t: '7bd201f', sub: 'card update' }, { t: 'e44a0c2', sub: 'v2 weights', c: 'o' }, { t: 'main', sub: 'moves over time', c: 's' }], { title: 'commit history' }),
        },
      }, { hud: [['Pin', 'commit hash']] }),
      S('Publish your own card', 'PUBLISH', 'When you share a fine-tuned model, write the card in the same structure, fill the metadata so others can filter for it, and report weaknesses next to headline scores.', {
        ents: {
          k: null,
          c: card(-200, 0, 'ModelCardData', ['license, language, tags', 'datasets, metrics'], { tone: 'blue' }),
          r: doc(...xy(160, 0), { label: 'README.md on the Hub' }),
        },
        links: { cr: ln('c', 'r', { label: 'card.save / push' }) },
      }, { hud: [['Weaknesses', 'reported', 'good']], events: [pk('cr', 'YAML + text', { c: 'request' }), pulse('r')] }),
    ],
    examples: [
      'Rejecting a model because its card says it was trained only on English while your users write in Spanish.',
      'Adding a fairness breakdown of accuracy by ticket language to your own model card.',
      'Pinning revision="a1f3c9e" in production code so an upstream change does not alter behaviour.',
    ],
    code: { lang: 'python', title: 'write a model card with metadata', src: `
from huggingface_hub import ModelCard, ModelCardData

data = ModelCardData(
    language="en", license="apache-2.0", library_name="transformers",
    tags=["text-classification", "support-tickets"],
    datasets=["internal-support-tickets-2025"],
    metrics=["accuracy", "f1"],
)
content = f"""---
{data.to_yaml()}
---

# Ticket router

Classifies customer support tickets as billing, technical or account.

## Intended use
Routing English support tickets to queues. Not for legal, medical or HR decisions.

## Training data
12,000 labelled tickets from 2025, personal data removed before training.

## Evaluation
Accuracy 0.91 and macro F1 0.88 on 1,500 held-out tickets. Lower recall on "account" tickets.

## Limitations
English only. Performance drops on tickets shorter than 5 words.
"""
card = ModelCard(content)
print(card.data.license, card.data.tags)
card.save("README.md")                       # the file the Hub shows as the model page
print("\\n".join(open("README.md").read().splitlines()[:14]))`, caption: 'Output (huggingface_hub 2.6): the licence and tags read back from the metadata, then the first 14 lines of the saved README.md with its YAML header. The dataset name and scores are example values.' },
    details: [
      'Dataset cards (datasheets) play the same role for datasets: collection process, composition, intended use and known issues.',
      'Some licences and regulations require specific documentation; the card is the natural place for it.',
      'A card is only as good as its honesty: report weaknesses, not just headline scores.',
    ],
    myths: [
      ['"Model cards are marketing pages."', 'Good cards document limits and risks as clearly as strengths.'],
      ['"Loading the main branch always gives the same model."', 'main can change with every push. Pin a revision for reproducibility.'],
    ],
    recap: ['Model card = intended use, data, evaluation, limitations, licence.', 'On the Hub: README.md with YAML metadata.', 'Pin revisions for reproducible deployments.'],
    quiz: [
      Q('Where does a Hub model card store its licence and tags?', ['In config.json', 'In the YAML header of README.md', 'In the weights file', 'In tokenizer.json'], 1, 'The README begins with a YAML metadata block that the Hub reads for licence, language, tags and dataset filters.'),
      Q('Why pin a revision when loading a model?', ['It downloads faster', 'So upstream updates cannot silently change your application', 'It is required for private models', 'It reduces memory'], 1, 'A commit hash refers to one fixed set of files, so your deployment keeps behaving the same even if the repository changes.'),
    ],
    refs: ['model-cards-paper', 'hf-model-cards', 'hf-hub-docs'],
  },
  {
    id: 'p6-4-model-loading-and-inference', minutes: 11, level: 'Intermediate',
    summary: 'Loading a model means building its architecture from the config, reading weights into memory in a chosen precision and device, and pairing it with its tokenizer. Inference then encodes text, generates tokens and decodes them.',
    keywords: ['model loading', 'from_pretrained', 'autotokenizer', 'automodel', 'pipeline', 'generate', 'dtype', 'device', 'inference'],
    goals: ['Load a tokenizer and model with the Auto classes', 'Choose precision and device', 'Run generate and decode the output', 'Use a pipeline for quick experiments'],
    what: 'With Transformers, **AutoTokenizer.from_pretrained(path)** and **AutoModelForCausalLM.from_pretrained(path)** read a Hub id or local folder: the config chooses the architecture class, weights are loaded from safetensors, and you choose the **dtype** (for example bfloat16 on GPUs) and **device**. Inference is three steps: **encode** text to token ids, **generate** new ids (greedy or sampled, with max_new_tokens), **decode** ids back to text. A **pipeline** wraps all of this in one call for quick tests.',
    why: 'Whether you prototype in a notebook or build a service, these few calls are where most open-model work starts. Mistakes here, such as the wrong dtype, missing chat template or forgotten eval mode, cause many "the model is bad" reports.',
    analogy: 'Setting up a rented machine: read the manual (config), install the parts (weights) in the right room (device), plug in the matching adapter (tokenizer), then feed it material and collect the output.',
    steps: [
      S('Load', 'LOAD', 'The config builds the right model class; weights fill it; the tokenizer comes from the same folder or Hub id.', {
        ents: {
          r: doc(...xy(-280, 0), { label: 'model folder / Hub id' }),
          t: card(20, -90, 'AutoTokenizer', ['tokenizer.json, special tokens'], { tone: 'green' }),
          m: card(20, 60, 'AutoModelForCausalLM', ['config.json -> GPT2LMHeadModel', 'model.safetensors -> weights'], { tone: 'amber' }),
          g: srv(...xy(300, 60), { label: 'CPU / GPU', color: 'dark' }),
        },
        links: { rt: ln('r', 't'), rm: ln('r', 'm'), mg: ln('m', 'g', { label: 'dtype, device' }) },
      }, { hud: [['Class picked from', 'config.json']], events: [pk('rt', 'tokenizer files', { c: 'request' }), pk('rm', 'config + weights', { c: 'request' }), pk('mg', 'float32', { c: 'message' })] }),
      S('Encode', 'ENCODE', 'Text becomes token ids and an attention mask. "the server is" becomes 3 ids for this tiny tokenizer.', {
        ents: {
          r: null, t: null, m: null, g: null,
          a: toks(0, -40, [{ t: 'the' }, { t: 'server' }, { t: 'is' }], { title: 'text' }),
          b: toks(0, 60, [{ t: 'id', c: 'b' }, { t: 'id', c: 'b' }, { t: 'id', c: 'b' }], { title: 'input_ids (shape 1 x 3)' }),
        },
      }, { hud: [['Shape', '(1, 3)']] }),
      S('Generate and decode', 'GENERATE', 'generate appends up to max_new_tokens ids; decode turns them back into text. With random weights the continuation is noise; a trained model would continue sensibly.', {
        ents: {
          a: null, b: null,
          g: toks(0, -30, [{ t: 'the' }, { t: 'server' }, { t: 'is' }, { t: 'is', c: 'o' }, { t: 'is', c: 'o' }, { t: 'is', c: 'o' }, { t: 'is', c: 'o' }, { t: 'is', c: 'o' }], { title: 'output ids decoded (shape 1 x 8)' }),
          n: card(0, 90, 'random weights', ['format demo only'], { tone: 'amber' }),
        },
      }, { hud: [['New tokens', 5]] }),
      S('Production checklist', 'CHECKLIST', 'These settings cause most of the problems people hit when they move from a tiny test model to a real one.', {
        ents: {
          g: null, n: null,
          t: tbl(0, 0, ['setting', 'why it matters'], [['dtype (bfloat16 on GPU)', 'halves memory vs float32'], ['device / device_map', 'weights on the GPU, not CPU'], ['model.eval() + no_grad', 'no dropout, no gradient memory'], ['chat template for chat models', 'matches the tuning format'], ['revision pinned', 'reproducible behaviour'], ['serving engine for scale', 'batching, KV cache management']], { title: 'loading checklist' }),
        },
      }, { hud: [['Scale-out', 'vLLM, TGI, SGLang']] }),
    ],
    examples: [
      'Prototyping a classifier with pipeline("text-classification", model=...) before writing custom code.',
      'Loading an 8B instruct model in bfloat16 with device_map="auto" across available GPUs.',
      'Wrapping generate behind a FastAPI endpoint for an internal tool, then moving to a serving engine for production traffic.',
    ],
    code: { lang: 'python', title: 'load, generate, decode', src: `
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, pipeline

path = "tiny-support-lm"                     # a local folder; a Hub id like "org/model" works the same way
tok = AutoTokenizer.from_pretrained(path)
model = AutoModelForCausalLM.from_pretrained(path, dtype=torch.float32)
model.eval()
print(type(model).__name__, model.device, model.dtype)

inputs = tok("the server is", return_tensors="pt")
with torch.no_grad():
    out = model.generate(**inputs, max_new_tokens=5, do_sample=False, pad_token_id=tok.eos_token_id)
print(out.shape)                             # prompt tokens + up to 5 new tokens
print(tok.decode(out[0]))                    # random weights, so the continuation is noise

gen = pipeline("text-generation", model=model, tokenizer=tok)
print(gen("restart the", max_new_tokens=3, do_sample=False)[0]["generated_text"])`, caption: 'Output (transformers 5.27, run after the "save a tiny model" example): GPT2LMHeadModel cpu torch.float32, torch.Size([1, 8]), then repetitive text because the weights are random. Point path at a real Hub model id to get meaningful text (needs a download).' },
    details: [
      'For chat models, build the prompt with tokenizer.apply_chat_template(messages, add_generation_prompt=True) rather than plain text.',
      'device_map="auto" (with the accelerate package) can split a model that does not fit on one GPU across several devices and CPU memory.',
      'Quantised loading (for example 4-bit) is offered through extra packages and formats; check that the model and your hardware support it.',
    ],
    myths: [
      ['"from_pretrained always downloads from the internet."', 'It also accepts a local folder, and it reuses a local cache after the first download.'],
      ['"A model that gives poor output must be a poor model."', 'Wrong dtype, missing chat template or bad generation settings often cause poor output from a good model.'],
    ],
    recap: ['from_pretrained: config picks the class, safetensors fills the weights.', 'Encode -> generate -> decode.', 'Mind dtype, device, eval mode, chat template and revision.'],
    quiz: [
      Q('What decides which model class AutoModelForCausalLM builds?', ['The file name', 'The config.json in the repository', 'The tokenizer', 'The GPU type'], 1, 'The config records the architecture type, and the Auto class maps that to the matching model implementation.'),
      Q('Which three steps make up text generation with a loaded model?', ['Train, test, deploy', 'Encode, generate, decode', 'Download, unzip, run', 'Tokenise, normalise, stem'], 1, 'Text is encoded into ids, the model generates new ids, and the tokenizer decodes them back into text.'),
    ],
    refs: ['hf-transformers', 'hf-pipelines', 'hf-generation', 'hf-chat-templates'],
  },
];
