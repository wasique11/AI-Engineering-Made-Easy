// Phase 10, section 1: Fine-Tuning Fundamentals
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, gpu, stk, plot, curve, pts, label, hl, vl } from '../../engine/kit.js';

export default [
  {
    id: 'p10-1-what-is-fine-tuning', minutes: 9, level: 'Beginner',
    summary: 'Fine-tuning continues training an already trained model on a smaller, focused dataset so it adapts to a specific task, format or domain while keeping what it learned before.',
    keywords: ['fine-tuning', 'pretrained model', 'transfer learning', 'domain adaptation', 'training data', 'weights'],
    goals: ['Explain what fine-tuning changes inside a model', 'Describe the inputs and outputs of a fine-tuning run', 'See why a few examples can be enough', 'Name the main risks'],
    what: '**Fine-tuning** takes a **pretrained model** and keeps training it on a smaller dataset of examples from your task. Training nudges the model\'s **weights** so its outputs move toward the examples. The result is a new set of weights (or a small add-on, see LoRA) that behaves better on that task. Because the model already learned general patterns during pretraining, fine-tuning usually needs far less data and compute than training from scratch. This idea is called **transfer learning**.',
    why: 'Prompting alone sometimes cannot get consistent format, tone or accuracy on a narrow task. Fine-tuning bakes the desired behaviour into the model.',
    analogy: 'A trained chef joining a new restaurant. They already know how to cook; a week of practice on the house menu adapts their skills to this kitchen.',
    steps: [
      S('Start from a trained model', 'BASE', 'The base model has learned general patterns from a large, broad dataset. On our new domain it gets 75% right.', {
        ents: {
          d: db(...xy(-280, 0), { label: 'broad data', color: 'slab' }),
          m: bot(...xy(40, 0), { label: 'base model', color: 'purple' }),
        },
        links: { dm: ln('d', 'm', { label: 'pretraining' }) },
      }, { hud: [['New-domain accuracy', '0.75']], events: [pk('dm', 'patterns', { c: 'message' })] }),
      S('Add a small focused dataset', 'DATA', 'Sixty labelled examples from the new domain are enough to show the model where its boundary should move.', {
        ents: {
          d: null,
          s: doc(...xy(-280, 0), { label: '60 examples', color: 'orange' }),
          g: gpu(...xy(-60, 140), { label: 'training', color: 'dark' }),
        },
        links: { sm: ln('s', 'm', { label: 'fine-tune' }) },
      }, { hud: [['Examples', '60']], events: [pk('sm', 'gradients', { c: 'request' })] }),
      S('Weights shift', 'UPDATE', 'Each training step adjusts the weights a little to reduce the error on the examples. The general knowledge stays; the task behaviour changes.', {
        ents: {
          s: null, g: null, m: null,
          b: bars(0, 0, [{ l: 'base model', v: 0.75, vl: '0.75', c: 's' }, { l: 'after fine-tuning', v: 0.99, vl: '0.99', c: 'g' }], { title: 'accuracy on held-out new-domain data', max: 1 }),
        },
      }, { hud: [['Gain', '+0.24']] }),
      S('Output: a tuned model', 'RESULT', 'You get new weights to serve. They must be evaluated, versioned and monitored like any other model.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'tuned weights', c: 'p' }, { t: 'evaluate', c: 'o' }, { t: 'version', c: 'b' }, { t: 'deploy', c: 'g' }], { title: 'after training' }),
        },
      }, { hud: [['Next', 'evaluate']] }),
    ],
    examples: [
      'Fine-tuning a small open model to turn support emails into a fixed JSON format.',
      'Adapting a general model to medical note style with a few thousand reviewed examples.',
      'Teaching a model a company\'s preferred answer tone from past approved replies.',
    ],
    code: { lang: 'python', title: 'fine-tuning a tiny model on a shifted domain', src: `
# Fine-tuning: start from a trained model and continue training on a small, specific dataset.
import torch, torch.nn as nn
torch.manual_seed(0)

def data(n, shift):                      # two features; the "domain" shifts the decision boundary
    x = torch.randn(n, 2)
    y = ((x[:, 0] + x[:, 1]) > shift).float()
    return x, y

def acc(m, x, y):
    return ((m(x).squeeze(1) > 0).float() == y).float().mean().item()

def train(m, x, y, steps, lr):
    opt = torch.optim.SGD(m.parameters(), lr=lr)
    for _ in range(steps):
        opt.zero_grad(); nn.functional.binary_cross_entropy_with_logits(m(x).squeeze(1), y).backward(); opt.step()

base = nn.Linear(2, 1)
train(base, *data(5000, 0.0), steps=300, lr=0.5)       # "pretraining" on broad data
xs, ys = data(60, 1.0)                                 # small dataset from the new domain
xt, yt = data(2000, 1.0)                               # held-out test set, same new domain
print(f"base model on new domain:       {acc(base, xt, yt):.2f}")
train(base, xs, ys, steps=100, lr=0.5)                 # fine-tune on 60 examples
print(f"after fine-tuning (60 examples): {acc(base, xt, yt):.2f}")`, caption: 'Output: base model 0.75 on the new domain, 0.99 after fine-tuning on 60 examples. A two-input linear model stands in for a language model; the principle of continuing training from learned weights is the same.' },
    details: [
      'Fine-tuning changes behaviour more easily than it adds reliable new facts. For changing knowledge, retrieval is usually better.',
      'Training too long on a small dataset can cause overfitting and forgetting of general skills. Keep a validation set.',
      'Hosted APIs offer fine-tuning for some models; open-weight models can be fine-tuned on your own hardware.',
    ],
    myths: [
      ['"Fine-tuning trains a new model from scratch."', 'It starts from pretrained weights and adjusts them, which is why it needs far less data.'],
      ['"Fine-tuning is the first thing to try."', 'Prompting and retrieval are cheaper to try first and often enough.'],
    ],
    recap: ['Continue training a pretrained model on focused data.', 'Needs much less data than training from scratch.', 'Evaluate the tuned model before using it.'],
    quiz: [
      Q('Why can fine-tuning work with only a few hundred examples?', ['The model memorizes them all', 'The model already learned general patterns in pretraining', 'Examples are copied into the prompt', 'Fine-tuning skips training'], 1, 'Transfer learning reuses what pretraining learned, so the new data only has to adjust it.'),
      Q('What does a fine-tuning run produce?', ['A longer prompt', 'Updated model weights or a small weight add-on', 'A vector database', 'A new tokenizer only'], 1, 'Training changes weights; the output is a new set of weights or an adapter.'),
    ],
    refs: ['ulmfit-paper', 'hf-llm-course', 'pytorch-optimization', 'hf-trl-sft'],
  },
  {
    id: 'p10-1-pretraining-versus-fine-tuning', minutes: 9, level: 'Beginner',
    summary: 'Pretraining teaches a model general patterns from huge amounts of broad data and costs a lot of compute. Fine-tuning adapts that model to one task with a small dataset and a tiny fraction of the cost.',
    keywords: ['pretraining', 'fine-tuning', 'self-supervised learning', 'compute', 'transfer learning', 'base model'],
    goals: ['Compare the goals of pretraining and fine-tuning', 'Compare data and compute scale', 'See the benefit of pretrained features with little data', 'Know who usually does each stage'],
    what: '**Pretraining** trains a model from random weights on a very large, broad dataset, usually with a **self-supervised** objective such as predicting the next token. It is expensive and done by a few labs. **Fine-tuning** starts from those weights and trains on a small, labelled or curated dataset for a target behaviour. Most teams never pretrain; they choose a base model and fine-tune or prompt it. The benefit is clear when data is scarce: learned features let a model reach good accuracy from few examples.',
    why: 'Knowing the difference stops teams from overestimating what they need. You almost never need to pretrain; you need good data for the narrow task.',
    analogy: 'Pretraining is a general education through school and university. Fine-tuning is the two-week induction for a specific job.',
    steps: [
      S('Two stages', 'STAGES', 'Pretraining builds general features from a huge dataset. Fine-tuning reuses them for a narrow task.', {
        ents: {
          a: db(...xy(-320, 0), { label: 'huge broad data', color: 'slab' }),
          b: bot(...xy(-60, 0), { label: 'pretrained', color: 'purple' }),
          c: doc(...xy(160, -100), { label: 'small task data', color: 'orange' }),
          d: bot(...xy(300, 40), { label: 'fine-tuned', color: 'green' }),
        },
        links: { ab: ln('a', 'b', { label: 'pretrain' }), bd: ln('b', 'd', { label: 'fine-tune' }), cd: ln('c', 'd') },
      }, { hud: [['Stages', '2']], events: [pk('ab', 'tokens', { c: 'message' }), pk('bd', 'weights', { c: 'request' })] }),
      S('Different scales', 'SCALE', 'Pretraining uses enormous datasets and many accelerators for weeks. Fine-tuning often uses thousands of examples and hours.', {
        ents: {
          a: null, b: null, c: null, d: null,
          t: tbl(0, 0, ['', 'pretraining', 'fine-tuning'], [['data', 'very large, broad', 'small, focused'], ['labels', 'none (self-supervised)', 'often curated pairs'], ['compute', 'very high', 'low to moderate'], ['who', 'model labs', 'application teams']], { title: 'comparison' }),
        },
      }, { hud: [['Typical team', 'fine-tunes']] }),
      S('Few examples: scratch vs pretrained', 'EXPERIMENT', 'With only 40 labelled examples, a network trained from scratch is near chance. A pretrained network with a new output layer does much better.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'from scratch', v: 0.52, vl: '0.52', c: 'r' }, { l: 'pretrained + fine-tuned', v: 0.74, vl: '0.74', c: 'g' }], { title: 'test accuracy, 40 examples', max: 1 }),
        },
      }, { hud: [['Chance', '0.50']] }),
      S('Freeze or update', 'CHOICES', 'You can update all weights, freeze most and train a few, or add small new layers. Later lessons cover these options.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'full fine-tuning', c: 'o' }, { t: 'freeze base, new head', c: 'b' }, { t: 'LoRA / adapters', c: 'g' }], { title: 'ways to fine-tune', maxW: 1 }),
        },
      }, { hud: [['This demo', 'frozen layer']] }),
    ],
    examples: [
      'Using a public base model and fine-tuning it on 5,000 labelled support tickets.',
      'A lab pretraining a model on trillions of tokens of web text, code and books.',
      'Freezing a pretrained image encoder and training only a classifier head on 200 photos.',
    ],
    code: { lang: 'python', title: 'from scratch vs pretrained, with 40 examples', src: `
# Pretraining vs fine-tuning: a pretrained network adapts to a new task from few examples.
import torch, torch.nn as nn
torch.manual_seed(1)
W = torch.randn(20, 20) / 20 ** 0.5
def features(x): return (x @ W).abs()            # hidden structure shared by all tasks (non-linear)

def net(out): return nn.Sequential(nn.Linear(20, 64), nn.ReLU(), nn.Linear(64, out))
def fit(m, x, y, steps, loss):
    opt = torch.optim.Adam([p for p in m.parameters() if p.requires_grad], lr=1e-2)
    for _ in range(steps):
        opt.zero_grad(); loss(m(x), y).backward(); opt.step()

# 1. Pretrain on lots of unlabelled-style data: predict the hidden features (a broad, general task).
pre = net(20)
x_big = torch.randn(20000, 20)
fit(pre, x_big, features(x_big), 600, nn.functional.mse_loss)

# 2. New task with only 40 labelled examples: a different combination of the same features.
v = torch.randn(20)
def task(n):
    x = torch.randn(n, 20); s = features(x) @ v
    return x, (s > s.median()).long()
small_x, small_y = task(40)
test_x, test_y = task(4000)
def acc(m): return (m(test_x).argmax(1) == test_y).float().mean().item()

scratch = net(2); fit(scratch, small_x, small_y, 300, nn.functional.cross_entropy)
pre[2] = nn.Linear(64, 2)                        # replace the output layer, keep the learned features
for p in pre[0].parameters(): p.requires_grad = False   # freeze the pretrained layer
fit(pre, small_x, small_y, 300, nn.functional.cross_entropy)
print(f"from scratch, 40 examples:    {acc(scratch):.2f}")
print(f"pretrained + fine-tuned, 40:  {acc(pre):.2f}")`, caption: 'Output: from scratch 0.52, pretrained and fine-tuned 0.74. Small synthetic data and networks; pretraining here predicts shared hidden features, then the first layer is frozen and a new output layer is trained.' },
    details: [
      'Pretraining objectives are usually self-supervised (no human labels). Fine-tuning data is usually curated by people or by a careful pipeline.',
      'Many models also go through preference tuning after supervised fine-tuning; that is still a form of fine-tuning.',
      'Continued pretraining on domain text (for example legal documents) sits between the two stages.',
    ],
    myths: [
      ['"To use AI in our domain we must pretrain our own model."', 'Almost all teams adapt an existing model with prompting, retrieval or fine-tuning.'],
      ['"Fine-tuning and pretraining use the same amount of data."', 'Fine-tuning data is typically many orders of magnitude smaller.'],
    ],
    recap: ['Pretraining: general, huge, expensive.', 'Fine-tuning: focused, small, cheap.', 'Pretrained features make small datasets useful.'],
    quiz: [
      Q('Which stage usually uses self-supervised next-token prediction on broad data?', ['Fine-tuning', 'Pretraining', 'Evaluation', 'Quantization'], 1, 'Pretraining learns from huge unlabelled text by predicting the next token.'),
      Q('With very little labelled data, which approach usually works better?', ['Training from scratch', 'Fine-tuning a pretrained model', 'Using a random model', 'Training only the tokenizer'], 1, 'Pretrained features give a strong starting point, as the demo shows.'),
    ],
    refs: ['ulmfit-paper', 'gpt3-paper', 'scaling-laws-paper', 'hf-llm-course'],
  },
  {
    id: 'p10-1-fine-tuning-versus-rag', minutes: 9, level: 'Intermediate',
    summary: 'RAG gives a model the right facts at question time from documents you can update and cite. Fine-tuning changes how the model behaves: format, style and narrow skills. Many systems use both.',
    keywords: ['fine-tuning vs rag', 'knowledge', 'behaviour', 'citations', 'freshness', 'hybrid'],
    goals: ['Tell knowledge problems from behaviour problems', 'Match requirements to RAG or fine-tuning', 'See when to combine them', 'Remember to try prompting first'],
    what: 'Ask whether the problem is **knowledge** or **behaviour**. If the model needs facts that change, are private, or must be **cited**, use **RAG**: update the documents and the answers change at once. If the model needs a consistent **format**, **tone** or a narrow **skill**, consider **fine-tuning**. Fine-tuning can also shorten prompts by moving long instructions into the weights. Many production systems combine both: a tuned model for style and format, RAG for facts. Always try better **prompting** first, since it is the cheapest.',
    why: 'Choosing the wrong tool wastes weeks: fine-tuning facts in leads to stale or invented answers, and RAG alone cannot fix a format the model keeps breaking.',
    analogy: 'RAG is giving an employee the latest handbook to look things up. Fine-tuning is training how they write and behave. A good employee gets both.',
    steps: [
      S('Two different problems', 'SPLIT', 'Knowledge problems need the right facts at answer time. Behaviour problems need the model to respond in a certain way.', {
        ents: {
          k: card(-220, 0, 'knowledge', ['latest prices and policies', 'private documents', 'answers must cite sources'], { tone: 'blue' }),
          b: card(220, 0, 'behaviour', ['strict output format', 'brand tone', 'narrow repeated task'], { tone: 'violet' }),
        },
      }, { hud: [['First ask', 'which kind?']] }),
      S('RAG for knowledge', 'RAG', 'Documents are retrieved per question. Updating a document changes answers immediately, and sources can be cited.', {
        ents: {
          k: null, b: null,
          d: db(...xy(-260, 0), { label: 'documents', color: 'store' }),
          r: srv(...xy(0, 0), { label: 'retriever', color: 'blue' }),
          m: bot(...xy(260, 0), { label: 'model', color: 'purple' }),
        },
        links: { dr: ln('d', 'r'), rm: ln('r', 'm', { label: 'context' }) },
      }, { hud: [['Update cost', 'edit a doc']], events: [pk('rm', 'facts', { c: 'message' })] }),
      S('Fine-tuning for behaviour', 'TUNE', 'Examples teach a stable format or style. Changing facts later would need new training, so facts stay in RAG.', {
        ents: {
          d: null, r: null,
          e: doc(...xy(-260, 0), { label: 'examples', color: 'orange' }),
        },
        links: { em: ln('e', 'm', { label: 'train' }) },
      }, { hud: [['Update cost', 'retrain']], events: [pk('em', 'format', { c: 'request' })] }),
      S('Match needs to tools', 'DECIDE', 'A brand-voice support bot needs both: RAG for changing policies and fine-tuning for the voice.', {
        ents: {
          e: null, m: null,
          t: tbl(0, 0, ['use case', 'choice'], [['HR policy assistant', 'RAG'], ['ticket to JSON classifier', 'fine-tune'], ['support bot in brand voice', 'both'], ['one-off summary script', 'prompting']], { title: 'decision examples', hl: { r: 2 } }),
        },
      }, { hud: [['Default', 'prompt first']] }),
    ],
    examples: [
      'A legal research tool using RAG over case law so citations are verifiable.',
      'A tuned model that always returns valid invoice JSON, with no long instructions in the prompt.',
      'A customer assistant that combines a tuned tone with retrieval over the current help centre.',
    ],
    code: { lang: 'python', title: 'a simple decision helper', src: `
# Fine-tuning vs RAG: a simple decision helper that maps requirements to the usual choice.
def recommend(needs):
    reasons = []
    if needs.get("facts_change_often") or needs.get("must_cite_sources"):
        reasons.append("RAG: knowledge lives in documents you can update and cite")
    if needs.get("fixed_style_or_format") or needs.get("narrow_repeated_task"):
        reasons.append("fine-tune: teaches behaviour, format or style from examples")
    if needs.get("shorter_prompts_needed"):
        reasons.append("fine-tune: moves long instructions out of every prompt")
    if not reasons:
        reasons.append("prompting first: try a better prompt and examples before either")
    return reasons

cases = {
    "HR policy assistant":        {"facts_change_often": True, "must_cite_sources": True},
    "ticket -> JSON classifier":  {"narrow_repeated_task": True, "fixed_style_or_format": True, "shorter_prompts_needed": True},
    "support bot in brand voice": {"facts_change_often": True, "fixed_style_or_format": True},
    "one-off summary script":     {},
}
for name, needs in cases.items():
    print(name)
    for r in recommend(needs):
        print("   ", r)`, caption: 'Output: HR assistant gets RAG, the classifier gets fine-tuning, the brand-voice bot gets both, the one-off script gets prompting first. The rules are a teaching summary, not a complete decision procedure.' },
    details: [
      'Fine-tuning can teach some domain knowledge, but it is hard to update, hard to verify, and may still produce invented details.',
      'RAG adds latency and retrieval failures. Evaluate retrieval quality separately (see the RAG testing lessons).',
      'Measure before deciding: build a small eval set and compare prompting, RAG and fine-tuning on it.',
    ],
    myths: [
      ['"Fine-tuning is how you teach a model your documents."', 'For facts that change or need citing, retrieval is more reliable and easier to update.'],
      ['"RAG and fine-tuning are alternatives; you pick one."', 'They solve different problems and are often used together.'],
    ],
    recap: ['Knowledge problems: RAG.', 'Behaviour problems: consider fine-tuning.', 'Try prompting first, measure, and combine when needed.'],
    quiz: [
      Q('Prices change weekly and answers must cite the price list. Which approach fits?', ['Fine-tune every week', 'RAG over the current price list', 'A longer system prompt with old prices', 'Quantization'], 1, 'RAG reflects document changes immediately and supports citations.'),
      Q('A model keeps breaking a strict output format despite good prompts. What may help?', ['RAG', 'Fine-tuning on correct examples', 'Removing the format', 'Using a bigger context window'], 1, 'Format is behaviour, which fine-tuning on examples can make consistent.'),
    ],
    refs: ['rag-paper', 'claude-prompting', 'hf-trl-sft', 'anthropic-contextual-retrieval'],
  },
  {
    id: 'p10-1-when-to-fine-tune', minutes: 9, level: 'Intermediate',
    summary: 'Fine-tune when prompting and retrieval have been tried and measured, the task is narrow and repeated, you have good examples, and the gains in quality, cost or latency outweigh training and maintenance.',
    keywords: ['when to fine-tune', 'cost', 'latency', 'prompt length', 'baseline', 'maintenance'],
    goals: ['Use a checklist before fine-tuning', 'Estimate cost savings from shorter prompts', 'Account for ongoing maintenance', 'Set a measurable goal first'],
    what: 'Good reasons to **fine-tune**: a **narrow, high-volume** task; a format or style that prompting cannot hold; a need for **lower latency or cost**, for example by using a smaller tuned model or a much **shorter prompt**. Before starting, have a **baseline** (best prompt and RAG results on an eval set), a **measurable target**, and enough **high-quality examples**. Count the full cost: data preparation, training, evaluation, hosting, and **retraining** when the base model or the task changes.',
    why: 'Fine-tuning has hidden ongoing costs. Doing it without a baseline makes it impossible to tell whether it helped.',
    analogy: 'Buying a specialized machine for a factory. It pays off for a product you make every day, not for a one-off order.',
    steps: [
      S('Checklist first', 'CHECK', 'Every item on this list should be true before you invest time and money in a fine-tuning project.', {
        ents: {
          k: toks(0, 0, [{ t: 'prompting tried and measured', c: 'g' }, { t: 'narrow, repeated task', c: 'g' }, { t: 'hundreds+ good examples', c: 'g' }, { t: 'clear target metric', c: 'g' }, { t: 'owner for retraining', c: 'y' }], { title: 'before fine-tuning', maxW: 1 }),
        },
      }, { hud: [['Items', '5']] }),
      S('Long prompts cost money', 'COST', 'A few-shot prompt sends 3,000 tokens on every request. A tuned model may need only 300.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'few-shot prompt', v: 3000, vl: '3,000 tokens', c: 'o' }, { l: 'tuned model prompt', v: 300, vl: '300 tokens', c: 'g' }], { title: 'input tokens per request', max: 3000 }),
        },
      }, { hud: [['Requests', '50,000/day']] }),
      S('Payback estimate', 'PAYBACK', 'With example prices, daily cost falls from $187.50 to $78.75, so a $400 training run pays back in under 4 days, if quality is equal.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['', 'per day'], [['few-shot prompting', '$187.50'], ['fine-tuned model', '$78.75'], ['saving', '$108.75']], { title: 'example numbers', hl: { r: 2 } }),
        },
      }, { hud: [['Payback', '3.7 days']] }),
      S('Hidden costs', 'MAINTAIN', 'Data must be refreshed, evals rerun, and the model retrained when the base model is retired or the task changes.', {
        ents: {
          t: null,
          c: card(0, 0, 'ongoing costs', ['data curation and labelling', 'evaluation on every retrain', 'hosting the tuned model', 'retraining on base model updates'], { tone: 'amber' }),
        },
      }, { hud: [['Plan for', 'retraining']] }),
    ],
    examples: [
      'A team processing 2 million forms a month fine-tunes a small model to cut cost and latency.',
      'A team with 30 examples and a changing spec keeps improving its prompt instead.',
      'Replacing a 25-example prompt with a tuned model to stay under a latency budget.',
    ],
    code: { lang: 'python', title: 'cost of long prompts vs a tuned model', src: `
# When to fine-tune: compare the token cost of a long few-shot prompt with a short prompt to a tuned model.
# Prices below are made-up example values; use your provider's current price list.
requests_per_day = 50_000
long_prompt_tokens = 3_000      # instructions + 20 worked examples in every request
short_prompt_tokens = 300       # the tuned model needs only the input
output_tokens = 150
price_base = {"in": 1.00, "out": 5.00}     # example $ per million tokens, base model
price_tuned = {"in": 1.50, "out": 7.50}    # example: tuned models often cost more per token
one_time_training = 400.0                  # example one-off training cost in $

def daily(prompt, price):
    return requests_per_day * (prompt * price["in"] + output_tokens * price["out"]) / 1e6

a, b = daily(long_prompt_tokens, price_base), daily(short_prompt_tokens, price_tuned)
print(f"few-shot prompting: \${a:,.2f} per day")
print(f"fine-tuned model:   \${b:,.2f} per day")
print(f"training pays back after {one_time_training / (a - b):.1f} days, if quality is equal")`, caption: 'Output: $187.50 per day with few-shot prompting, $78.75 per day with the tuned model, payback after 3.7 days. All prices are invented example values; use your provider\'s current prices.' },
    details: [
      'Prompt caching can also cut the cost of long repeated prompts. Compare against it before fine-tuning for cost alone.',
      'Tuned models are tied to a base model version. Plan what happens when that version is retired.',
      'If quality is the goal, decide in advance how big an improvement on the eval set justifies the work.',
    ],
    myths: [
      ['"Fine-tuning always beats prompting."', 'On many tasks a well-built prompt with retrieval matches or beats a tuned model.'],
      ['"Fine-tuning is a one-time cost."', 'Data, evaluation, hosting and retraining continue for the life of the model.'],
    ],
    recap: ['Fine-tune narrow, high-volume tasks with good data.', 'Have a baseline and a target first.', 'Count maintenance and retraining costs.'],
    quiz: [
      Q('Which is the strongest sign fine-tuning may pay off?', ['A one-off task with 10 examples', 'A high-volume narrow task where prompts are long and format slips', 'Facts change daily', 'No eval set exists'], 1, 'High volume, narrow scope and format issues are where tuning gives the most benefit.'),
      Q('What must exist before fine-tuning to judge success?', ['A bigger GPU', 'A baseline score from prompting on an eval set', 'A new tokenizer', 'A vector database'], 1, 'Without a baseline you cannot tell whether the tuned model is better.'),
    ],
    refs: ['claude-prompt-caching', 'claude-evals', 'hf-trl-sft', 'lima-paper'],
  },
  {
    id: 'p10-1-model-selection', minutes: 9, level: 'Intermediate', status: 'evolving',
    summary: 'Choose a base model by first applying hard limits such as license, hardware and latency, then ranking the remaining models on your own eval results, speed and cost.',
    keywords: ['model selection', 'base model', 'license', 'latency', 'model size', 'evaluation'],
    goals: ['List hard constraints for a base model', 'Rank candidates on your own evals', 'Balance size, quality and cost', 'Know that the field changes quickly'],
    what: 'Start with **hard limits**: the **license** must allow your use, the model must **fit your hardware** (or your provider must offer tuning for it), and its **latency** must meet your budget. Then run every remaining candidate on **your own eval set**, before and after a small fine-tune if possible, and compare quality, speed and **cost**. Smaller models are cheaper and faster; larger models often start stronger. Public leaderboards are a starting point, not a decision, because your task is specific.',
    why: 'The base model sets the ceiling for quality and the floor for cost. A model you cannot legally use or afford to serve is not an option, however well it scores.',
    analogy: 'Hiring for a role. First check work permits and availability, then compare the remaining candidates on a realistic test of the job.',
    steps: [
      S('Candidates', 'POOL', 'Four candidate base models of different sizes, with results from your own eval set.', {
        ents: {
          t: tbl(0, 0, ['model', 'eval acc', 'p95 ms', 'license', 'fits GPU'], [['small-1B', '0.71', '120', 'ok', 'yes'], ['medium-8B', '0.83', '380', 'ok', 'yes'], ['large-70B', '0.88', '1900', 'ok', 'no'], ['medium-B', '0.85', '420', 'no', 'yes']], { title: 'example candidates' }),
        },
      }, { hud: [['Candidates', '4']] }),
      S('Apply hard limits', 'FILTER', 'large-70B does not fit the GPU and is too slow; medium-B\'s license does not allow the use. Two models remain.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'large-70B: rejected (hardware, latency)', c: 'r' }, { t: 'medium-B: rejected (license)', c: 'r' }, { t: 'small-1B: kept', c: 'g' }, { t: 'medium-8B: kept', c: 'g' }], { title: 'filter', maxW: 1 }),
        },
      }, { hud: [['Remaining', '2']] }),
      S('Rank what is left', 'RANK', 'A weighted score favours accuracy, with small penalties for latency and cost. medium-8B comes out just ahead.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'medium-8B', v: 0.488, vl: '0.488', c: 'g' }, { l: 'small-1B', v: 0.47, vl: '0.470', c: 'b' }], { title: 'weighted score', max: 0.6 }),
        },
      }, { hud: [['Pick', 'medium-8B']] }),
      S('Test after tuning', 'CONFIRM', 'Close scores mean both should be fine-tuned on a sample and re-evaluated; a small model sometimes catches up after tuning.', {
        ents: {
          b: null,
          c: card(0, 0, 'next step', ['tune both on 1,000 examples', 'rerun the same eval set', 'decide with cost per request'], { tone: 'blue' }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'Choosing an 8B open model because it fits one GPU and meets a 500 ms latency budget.',
      'Rejecting a strong model because its license forbids commercial use.',
      'Picking a hosted model with managed fine-tuning to avoid running GPUs.',
    ],
    code: { lang: 'python', title: 'filter by limits, then rank', src: `
# Model selection: filter candidates by hard limits, then rank by a weighted score.
# All numbers are example measurements from your own evals, not published benchmarks.
cands = {
    "small-1B":  {"acc": 0.71, "p95_ms": 120, "cost": 0.2, "license_ok": True,  "fits_gpu": True},
    "medium-8B": {"acc": 0.83, "p95_ms": 380, "cost": 1.0, "license_ok": True,  "fits_gpu": True},
    "large-70B": {"acc": 0.88, "p95_ms": 1900, "cost": 6.0, "license_ok": True, "fits_gpu": False},
    "medium-B":  {"acc": 0.85, "p95_ms": 420, "cost": 1.2, "license_ok": False, "fits_gpu": True},
}
limits = {"p95_ms": 800}
ok = {n: c for n, c in cands.items() if c["license_ok"] and c["fits_gpu"] and c["p95_ms"] <= limits["p95_ms"]}
print("rejected:", sorted(set(cands) - set(ok)))
score = lambda c: 0.7 * c["acc"] - 0.2 * c["p95_ms"] / 1000 - 0.1 * c["cost"] / 6
for n, c in sorted(ok.items(), key=lambda kv: -score(kv[1])):
    print(f"{n:<10} acc {c['acc']:.2f}  p95 {c['p95_ms']} ms  score {score(c):.3f}")`, caption: 'Output: large-70B and medium-B rejected, medium-8B scores 0.488 and small-1B 0.470. Model names and numbers are invented examples; the weights in the score reflect one team\'s priorities.' },
    details: [
      'Read the license and acceptable use policy of every open-weight model you consider.',
      'Model releases happen often. Re-check options when starting a new project rather than relying on last year\'s choice.',
      'Check context length, language support and tokenizer efficiency for your data, not only accuracy.',
    ],
    myths: [
      ['"The top model on a leaderboard is the best choice."', 'Leaderboards measure general tasks. Your eval set, license and budget decide.'],
      ['"Bigger is always better."', 'A smaller tuned model can match a larger one on a narrow task at a fraction of the cost.'],
    ],
    recap: ['Apply hard limits first: license, hardware, latency.', 'Rank candidates on your own eval set.', 'Confirm after a small fine-tune.'],
    quiz: [
      Q('A model scores best but its license forbids your use. What do you do?', ['Use it anyway', 'Exclude it in the hard-limit step', 'Fine-tune it to change the license', 'Quantize it'], 1, 'License is a hard constraint; no score can override it.'),
      Q('Why evaluate on your own data instead of only leaderboards?', ['Leaderboards are always wrong', 'Your task and data differ from general benchmarks', 'It is cheaper to skip evaluation', 'Leaderboards include licenses'], 1, 'General benchmarks may not predict performance on your specific task.'),
    ],
    refs: ['hf-model-cards', 'hf-hub-docs', 'lmarena', 'claude-models'],
  },
  {
    id: 'p10-1-dataset-preparation', minutes: 10, level: 'Intermediate',
    summary: 'Preparing a fine-tuning dataset means collecting realistic examples, removing duplicates and empty or broken records, scrubbing personal data, and writing everything in the chat format the training tool expects.',
    keywords: ['dataset preparation', 'jsonl', 'deduplication', 'pii', 'chat format', 'data quality'],
    goals: ['Collect examples that match real use', 'Clean duplicates, empties and broken records', 'Remove or mask personal data', 'Write examples in a chat JSONL format'],
    what: 'A fine-tuned model copies its training data, including its mistakes. **Dataset preparation** starts with realistic inputs and ideal outputs, then **cleans** them: drop **empty** or broken records, remove **duplicates** (they overweight some examples), and **mask personal data** such as emails. Each example is written in the training tool\'s format, commonly **JSONL** with one JSON object per line holding a list of **messages** with roles. Quality matters more than quantity: a few hundred excellent examples can beat thousands of noisy ones.',
    why: 'Bad examples teach bad behaviour. Personal data in training can be memorized and later repeated to other users.',
    analogy: 'Preparing a textbook for a student. Remove the wrong answers, the repeated pages and anyone\'s private details before handing it over.',
    steps: [
      S('Raw examples', 'RAW', 'Five raw question and answer pairs from support logs, with problems mixed in.', {
        ents: {
          t: tbl(0, 0, ['#', 'question', 'issue'], [['1', 'reset password?', '-'], ['2', 'reset password?', 'duplicate of 1'], ['3', 'where is my invoice?', 'empty answer'], ['4', 'change email to sam@...', 'personal data'], ['5', 'export my data?', '-']], { title: 'raw records' }),
        },
      }, { hud: [['Records', '5']] }),
      S('Clean', 'CLEAN', 'The duplicate and the empty answer are dropped. Hashing the normalized text finds exact duplicates quickly.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'kept', v: 3, vl: '3', c: 'g' }, { l: 'duplicate', v: 1, vl: '1', c: 'o' }, { l: 'empty', v: 1, vl: '1', c: 'r' }], { title: 'cleaning result', max: 5 }),
        },
      }, { hud: [['Kept', '3']] }),
      S('Mask personal data', 'PII', 'Email addresses are replaced with a tag in both the question and the answer, so the model learns the pattern without real data.', {
        ents: {
          b: null,
          c: card(0, 0, 'record 4 after masking', ['user: Change my email to [EMAIL]', 'assistant: Done. Your email is now [EMAIL].'], { tone: 'green' }),
        },
      }, { hud: [['Masked', 'emails']] }),
      S('Chat JSONL', 'FORMAT', 'Each example becomes one line of JSON with a messages list. This is the shape most chat fine-tuning tools accept.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: '{"messages": [', c: 's' }, { t: '{"role": "user", ...},', c: 'b' }, { t: '{"role": "assistant", ...}', c: 'g' }, { t: ']}', c: 's' }], { title: 'one line per example', maxW: 1 }),
        },
      }, { hud: [['Format', 'JSONL']] }),
    ],
    examples: [
      'Pulling 2,000 resolved tickets, keeping only answers rated helpful by customers.',
      'Removing near-duplicate examples with embedding similarity after exact-hash dedup.',
      'Having an expert rewrite 300 answers into the ideal style before training.',
    ],
    code: { lang: 'python', title: 'dedupe, drop empties, mask emails, write chat format', src: `
# Dataset preparation: clean raw examples and write them in chat format, one JSON object per line.
import json, re, hashlib
raw = [
    {"q": "How do I reset my password?", "a": "Go to Settings > Security and choose Reset password."},
    {"q": "How do I reset my password?", "a": "Go to Settings > Security and choose Reset password."},
    {"q": "Where is my invoice?", "a": ""},
    {"q": "Change my email to sam@example.com", "a": "Done. Your email is now sam@example.com."},
    {"q": "Can I export my data?", "a": "Yes. Use Settings > Privacy > Export, which emails a ZIP file."},
]
EMAIL = re.compile(r"[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+")
seen, kept, dropped = set(), [], {"duplicate": 0, "empty": 0}
for r in raw:
    if not r["q"].strip() or not r["a"].strip():
        dropped["empty"] += 1; continue
    key = hashlib.sha256((r["q"] + r["a"]).lower().encode()).hexdigest()
    if key in seen:
        dropped["duplicate"] += 1; continue
    seen.add(key)
    q, a = EMAIL.sub("[EMAIL]", r["q"]), EMAIL.sub("[EMAIL]", r["a"])
    kept.append({"messages": [{"role": "user", "content": q}, {"role": "assistant", "content": a}]})

print("kept", len(kept), "dropped", dropped)
print(json.dumps(kept[1]))`, caption: 'Output: kept 3, dropped 1 duplicate and 1 empty, and record 4 printed with both emails masked as [EMAIL]. A simple regex finds emails here; real pipelines use broader personal-data detection.' },
    details: [
      'Check the exact format your training tool requires, including any system message and the chat template of the base model.',
      'Keep the class or task mix close to real traffic, or the model will be biased toward over-represented cases.',
      'Store the cleaning script and the dataset version, so any model can be traced back to its data.',
    ],
    myths: [
      ['"More data always helps."', 'Noisy or wrong examples make the model worse. Curate quality first.'],
      ['"Private data is safe inside model weights."', 'Models can memorize and repeat training data. Mask or remove personal data.'],
    ],
    recap: ['Realistic inputs, ideal outputs.', 'Dedupe, drop broken records, mask personal data.', 'Write the format your training tool expects.'],
    quiz: [
      Q('Why remove duplicate examples?', ['They make files larger only', 'They overweight some examples and can bias the model', 'JSONL forbids duplicates', 'They improve accuracy'], 1, 'Repeated examples get more weight in training than others.'),
      Q('What does one line of a chat JSONL file usually hold?', ['A whole dataset', 'One example as a JSON object with a messages list', 'Only the model name', 'A Python function'], 1, 'JSONL means one JSON object per line, usually one training example each.'),
    ],
    refs: ['jsonl', 'hf-chat-templates', 'hf-datasets', 'owasp-secrets'],
  },
  {
    id: 'p10-1-training-and-validation-data', minutes: 9, level: 'Intermediate',
    summary: 'Split data into training and validation sets, and keep a separate test set. Split by group (such as conversation or customer) so near-duplicates never appear on both sides and inflate scores.',
    keywords: ['training set', 'validation set', 'test set', 'data leakage', 'group split', 'overfitting'],
    goals: ['Explain the role of training, validation and test data', 'Detect leakage from random splits', 'Split by group to prevent leakage', 'Use validation loss to stop training'],
    what: 'The **training set** is what the model learns from. The **validation set** is held out to tune settings and decide when to stop (for example when validation loss stops falling). A separate **test set** is used once at the end for an honest score. **Data leakage** happens when near-identical examples end up in both training and evaluation data, for example five messages from the same conversation. Then scores look great but do not generalize. A **group split** keeps every example from one conversation, customer or document on the same side.',
    why: 'Leaky splits make a model look better than it really is. You ship it with confidence, and the gap between the reported score and real quality only shows up in production.',
    analogy: 'A teacher who puts the homework questions on the exam. Every student passes, and nobody learns how well they actually understand.',
    steps: [
      S('Three sets', 'ROLES', 'Train on one set, tune and stop on another, and report on a third you touch only once.', {
        ents: {
          k: toks(0, 0, [{ t: 'train: learn', c: 'b' }, { t: 'validation: tune and stop', c: 'o' }, { t: 'test: final score', c: 'g' }], { title: 'data roles', maxW: 1 }),
        },
      }, { hud: [['Rule', 'test once']] }),
      S('Random split leaks', 'LEAK', 'There are 200 threads with 5 similar examples each. A random 80/20 split puts pieces of every validation thread into training too.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'random split', v: 132, vl: '132 of 132', c: 'r' }, { l: 'group split', v: 0, vl: '0 of 40', c: 'g' }], { title: 'validation threads also in training', max: 140 }),
        },
      }, { hud: [['Leak', '100%']] }),
      S('Group split', 'GROUPS', 'Splitting by thread keeps all five examples of a thread together. The validation set is now 40 unseen threads.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['split', 'train rows', 'validation rows', 'shared threads'], [['random', '800', '200', '132'], ['by thread', '800', '200', '0']], { title: 'same sizes, different honesty', hl: { r: 1 } }),
        },
      }, { hud: [['Leak', '0']] }),
      S('Stop on validation loss', 'STOP', 'Training loss keeps falling, but validation loss starts rising after epoch 3: the model is starting to overfit. Keep the epoch 3 checkpoint.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 420, h: 220, xr: [1, 6], yr: [0, 1.2], title: 'loss by epoch (example)', xl: 'epoch', items: [curve([[1, 1.0], [2, 0.7], [3, 0.5], [4, 0.38], [5, 0.3], [6, 0.24]], { c: 'b' }), curve([[1, 1.05], [2, 0.8], [3, 0.68], [4, 0.72], [5, 0.8], [6, 0.9]], { c: 'o' }), vl(3), label([4.6, 1.1], 'blue: train, orange: validation', { c: 'k' })] }),
        },
      }, { hud: [['Best epoch', '3']] }),
    ],
    examples: [
      'Splitting medical notes by patient so one patient\'s notes never appear in both sets.',
      'Splitting by date, training on older data and validating on the newest month.',
      'Keeping a frozen test set that only the release process may use.',
    ],
    code: { lang: 'python', title: 'random split vs group split', src: `
# Training and validation data: split by group so near-duplicates never land on both sides.
import numpy as np
from sklearn.model_selection import train_test_split, GroupShuffleSplit
rng = np.random.default_rng(0)
# 200 support threads, each with 5 examples taken from the same conversation (very similar text).
thread = np.repeat(np.arange(200), 5)
idx = np.arange(len(thread))

tr, va = train_test_split(idx, test_size=0.2, random_state=0)
leak = len(set(thread[tr]) & set(thread[va]))
print(f"random split:  {leak} of {len(set(thread[va]))} validation threads also appear in training")

gss = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=0)
tr, va = next(gss.split(idx, groups=thread))
leak = len(set(thread[tr]) & set(thread[va]))
print(f"group split:   {leak} of {len(set(thread[va]))} validation threads also appear in training")
print(f"sizes: train {len(tr)}, validation {len(va)}")`, caption: 'Output: random split, 132 of 132 validation threads also appear in training; group split, 0 of 40; sizes 800 and 200. Uses scikit-learn train_test_split and GroupShuffleSplit on synthetic thread ids.' },
    details: [
      'Time-based splits are best when the model will face future data that may differ from the past.',
      'Near-duplicates that differ by a few words also leak. Deduplicate with fuzzy matching before splitting.',
      'If you tune many settings on the validation set, it slowly becomes part of training. That is why a separate test set exists.',
    ],
    myths: [
      ['"A random split is always fair."', 'With grouped or repeated data, random splits leak and inflate scores.'],
      ['"Lower training loss means a better model."', 'Training loss can keep falling while the model overfits; watch validation loss.'],
    ],
    recap: ['Train, validation and test sets have different jobs.', 'Split by group to avoid leakage.', 'Stop training when validation loss stops improving.'],
    quiz: [
      Q('Five examples come from the same conversation. How should they be split?', ['Randomly across sets', 'All on the same side of the split', 'One per set', 'Removed entirely'], 1, 'Keeping a group together prevents near-duplicates from leaking into evaluation.'),
      Q('Validation loss rises while training loss falls. What is happening?', ['Underfitting', 'Overfitting', 'Data leakage only', 'Quantization error'], 1, 'The model fits training data better but generalizes worse: overfitting.'),
    ],
    refs: ['sklearn-group-split', 'google-ml-classification', 'hf-trl-sft', 'pytorch-data'],
  },
];
