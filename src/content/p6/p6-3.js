// Phase 6, section 3: LLM Fundamentals
import { Q, S, bars, card, curve, fn, heat, label, ln, mx, note, pk, plot, pts, pulse, stk, tbl, toks, xy, line, vl, hl } from '../../engine/kit.js';

export default [
  {
    id: 'p6-3-what-is-an-llm', minutes: 10, level: 'Beginner',
    summary: 'A large language model is a neural network, usually a decoder-only transformer, trained on huge amounts of text to predict the next token. Repeating that prediction produces fluent text, answers and code.',
    keywords: ['large language model', 'llm', 'next token', 'generative ai', 'chat model', 'base model', 'transformer'],
    goals: ['Define an LLM in one sentence', 'Explain how next-token prediction becomes a conversation', 'Distinguish base models from chat models', 'Name what LLMs are good and bad at'],
    what: 'A **large language model (LLM)** is a neural network with billions of parameters, trained on very large text collections to predict the next **token**. To answer, it reads your text, predicts a likely next token, appends it, and repeats. A **base model** only continues text; a **chat** or **instruct** model has extra training so it follows instructions and holds a conversation. Many LLMs also accept images or audio.',
    why: 'LLMs are the central component of most AI products you will build in this course: assistants, RAG systems, agents and coding tools. Knowing what is inside the box helps you predict its strengths, its failure modes and its costs.',
    analogy: 'Phone autocomplete, grown enormously. It has read so much text that its guesses about what comes next capture grammar, facts, styles and reasoning patterns, not just common word pairs.',
    steps: [
      S('Predict, append, repeat', 'LOOP', 'Given "restart the", the model scores every possible next token, picks one, appends it and runs again until it emits an end token or hits a length limit.', {
        ents: {
          c: toks(-160, -40, [{ t: 'restart' }, { t: 'the' }], { title: 'text so far' }),
          m: card(160, -40, 'LLM', ['scores every next token'], { tone: 'amber' }),
          o: toks(0, 90, [{ t: 'restart' }, { t: 'the' }, { t: 'app', c: 'g' }], { title: 'after one step' }),
        },
        links: { cm: ln('c', 'm'), mo: ln('m', 'o', { label: 'append' }) },
      }, { hud: [['Step', 'one token at a time']], events: [pk('cm', 'context', { c: 'request' }), pulse('m'), pk('mo', '"app"', { c: 'message' })] }),
      S('Probabilities, learned from text', 'COUNTS TO NETWORKS', 'A tiny model that only counts word pairs already predicts "server" after "the" with probability 0.6. An LLM replaces counting with a transformer that uses the whole context, not just the previous word.', {
        ents: {
          c: null, m: null, o: null,
          b: bars(0, 0, [{ l: 'server', v: 0.6, vl: '0.60', c: 'g' }, { l: 'app', v: 0.4, vl: '0.40', c: 'b' }], { title: 'P(next | "the") from counting', w: 320 }),
        },
      }, { hud: [['Context used', '1 word (toy) vs thousands (LLM)']] }),
      S('Base model vs chat model', 'TUNING', 'A base model continues whatever text you give it. Instruction tuning and preference training turn it into an assistant that answers questions and follows a chat format.', {
        ents: {
          b: null,
          a: card(-210, 0, 'base model', ['"How do I reset my password?"', '-> "How do I change my email?"', '(continues a FAQ list)'], { tone: 'paper' }),
          i: card(210, 0, 'chat model', ['"How do I reset my password?"', '-> "Open Settings, then Security..."', '(answers)'], { tone: 'green' }),
        },
        links: { ai: ln('a', 'i', { label: 'instruction + preference tuning' }) },
      }, { hud: [['Same architecture', 'yes']] }),
      S('Strengths and limits', 'FIT', 'LLMs are strong at language tasks and general knowledge, and weak at guaranteed facts, exact arithmetic and anything after their training data unless you supply it.', {
        ents: {
          a: null, i: null,
          t: tbl(0, 0, ['good at', 'needs help with'], [['drafting, summarising, rewriting', 'facts not in the prompt or training'], ['classifying, extracting', 'exact arithmetic and counting'], ['writing and explaining code', 'events after training cut-off'], ['following format instructions', 'guaranteed correctness']], { title: 'what to expect', cellC: { '0,0': 'g', '1,0': 'g', '2,0': 'g', '3,0': 'g', '0,1': 'r', '1,1': 'r', '2,1': 'r', '3,1': 'r' } }),
        },
      }, { hud: [['Fix gaps with', 'context, tools, checks']] }),
    ],
    examples: [
      'A support assistant that drafts replies from a ticket and the help centre text.',
      'A coding assistant that completes functions and explains errors.',
      'An extraction pipeline that turns invoices into JSON fields.',
    ],
    code: { lang: 'python', title: 'the smallest possible language model', src: `
import random
from collections import Counter, defaultdict

corpus = ("the server is down . the server is slow . the app is down . "
          "restart the server . restart the app .").split()

# "Training": count which word follows which (a tiny statistical language model)
follow = defaultdict(Counter)
for prev, nxt in zip(corpus, corpus[1:]):
    follow[prev][nxt] += 1

def next_word_probs(word):
    counts = follow[word]
    total = sum(counts.values())
    return {w: round(c / total, 2) for w, c in counts.most_common()}

print(next_word_probs("the"))
print(next_word_probs("is"))

random.seed(1)
word, out = "restart", ["restart"]
for _ in range(5):                         # generate: sample the next word, append, repeat
    probs = follow[word]
    word = random.choices(list(probs), weights=probs.values())[0]
    out.append(word)
print(" ".join(out))`, caption: 'Output: {\'server\': 0.6, \'app\': 0.4}, {\'down\': 0.67, \'slow\': 0.33}, then a short generated sequence. An LLM follows the same predict-and-append loop with a transformer instead of counts.' },
    details: [
      '"Large" refers to parameter count and training data. There is no fixed threshold; published LLMs range from about a billion to hundreds of billions of parameters.',
      'Modern LLMs are trained in stages: pretraining on broad text, then supervised fine-tuning, then preference optimisation. Later lessons cover each stage.',
      'Because outputs are sampled, the same prompt can give different answers unless sampling is turned off.',
    ],
    myths: [
      ['"An LLM searches the internet to answer."', 'A plain LLM uses only its weights and the prompt. Search happens only if the application adds a search tool.'],
      ['"Next-token prediction cannot produce reasoning."', 'Predicting text well at scale forces a model to capture many patterns of reasoning, though its reasoning can still fail and must be checked.'],
    ],
    recap: ['LLM = big transformer trained to predict the next token.', 'Generation = predict, append, repeat.', 'Chat models are base models with extra tuning.'],
    quiz: [
      Q('What is the core training task of an LLM?', ['Translating sentences', 'Predicting the next token', 'Classifying images', 'Searching documents'], 1, 'Pretraining teaches the model to predict the next token over huge amounts of text; other abilities build on that.'),
      Q('What does a base model usually do with a question?', ['Always answers it', 'Continues the text, which may not be an answer', 'Refuses', 'Searches the web'], 1, 'Without instruction tuning a base model just continues the text in a plausible way, such as listing more questions.'),
    ],
    refs: ['gpt3-paper', 'hf-llm-course', 'slp3'],
  },
  {
    id: 'p6-3-foundation-models', minutes: 9, level: 'Beginner',
    summary: 'A foundation model is a large model trained once on broad data and then adapted to many tasks by prompting or fine-tuning. LLMs, embedding models and vision-language models are all foundation models.',
    keywords: ['foundation model', 'pretrained model', 'transfer learning', 'adaptation', 'fine-tuning', 'prompting', 'general-purpose model'],
    goals: ['Define a foundation model', 'Explain why one model can serve many tasks', 'List ways to adapt a foundation model', 'Name the risks of shared foundations'],
    what: 'The term **foundation model** (Stanford CRFM, 2021) describes a model trained on broad data at scale that can be **adapted** to a wide range of downstream tasks. Adaptation can be **prompting** (no training), **fine-tuning** (a small amount of extra training), or adding small task **heads**. GPT-style LLMs, BERT-style encoders, CLIP and speech models like Whisper are examples.',
    why: 'Almost no team trains its own model from scratch. You pick a foundation model and adapt it. Understanding this shapes your build-versus-buy choices, cost estimates and risk assessments.',
    analogy: 'A general medical degree. Years of broad training come first, then a short residency turns a doctor into a specialist. Nobody repeats medical school for each specialty.',
    steps: [
      S('Train once, broadly', 'PRETRAIN', 'One expensive run on broad data produces a general model. This is the step only a few organisations can afford.', {
        ents: {
          d: card(-250, 0, 'broad data', ['web text, books, code', 'images, audio (some models)'], { tone: 'paper' }),
          f: stk(...xy(40, 40), ['foundation model'], { label: 'trained once', colors: ['orange'] }),
        },
        links: { df: ln('d', 'f', { label: 'pretraining' }) },
      }, { hud: [['Cost', 'very high, paid once']], events: [pk('df', 'data', { c: 'request' })] }),
      S('Adapt many times, cheaply', 'ADAPT', 'The same backbone serves many tasks. In the code example a shared backbone of 1.41M parameters gets task heads of only 514 to 3,084 parameters.', {
        ents: {
          d: null,
          f: stk(...xy(-200, 40), ['shared backbone'], { label: '1,411,584 params', colors: ['orange'] }),
          a: card(200, -100, 'sentiment head', ['771 params'], { tone: 'green' }),
          b: card(200, 0, 'intent head', ['3,084 params'], { tone: 'blue' }),
          c: card(200, 100, 'toxicity head', ['514 params'], { tone: 'violet' }),
        },
        links: { fa: ln('f', 'a'), fb: ln('f', 'b'), fc: ln('f', 'c') },
      }, { hud: [['Tasks', 3], ['Backbones', 1]] }),
      S('Ways to adapt', 'OPTIONS', 'From cheapest to most involved: prompt it, give it retrieved context, fine-tune a small adapter, or fine-tune all weights.', {
        ents: {
          f: null, a: null, b: null, c: null,
          t: tbl(0, 0, ['method', 'training needed', 'typical use'], [['prompting', 'none', 'most LLM apps'], ['retrieval (RAG)', 'none', 'private or fresh knowledge'], ['adapter fine-tuning (LoRA)', 'small', 'style, format, narrow skills'], ['full fine-tuning', 'large', 'deep domain shift']], { title: 'adaptation ladder', hl: { 0: 'g' } }),
        },
      }, { hud: [['Start with', 'prompting']] }),
      S('Shared strengths, shared flaws', 'RISK', 'Everything built on one foundation inherits its biases, gaps and failure modes. A flaw in the base model can appear in thousands of products at once.', {
        ents: {
          t: null,
          f: card(0, -80, 'foundation model', ['bias, gaps, cut-off date'], { tone: 'red' }),
          a: card(-220, 80, 'app A', ['inherits'], { tone: 'paper' }),
          b: card(0, 80, 'app B', ['inherits'], { tone: 'paper' }),
          c: card(220, 80, 'app C', ['inherits'], { tone: 'paper' }),
        },
        links: { fa: ln('f', 'a'), fb: ln('f', 'b'), fc: ln('f', 'c') },
      }, { hud: [['Mitigation', 'evaluate per app']] }),
    ],
    examples: [
      'One LLM powering a chatbot, a summariser and a classifier in the same company through different prompts.',
      'A BERT-style encoder fine-tuned separately for spam detection and intent routing.',
      'CLIP used for image search without any task-specific training.',
    ],
    code: { lang: 'python', title: 'one backbone, many small heads', src: `
import torch.nn as nn

# One shared pretrained "backbone", many small task heads
backbone = nn.Sequential(nn.Embedding(5000, 256), nn.Linear(256, 256), nn.GELU(),
                         nn.Linear(256, 256))
heads = {
    "sentiment (3 classes)": nn.Linear(256, 3),
    "intent (12 classes)": nn.Linear(256, 12),
    "toxicity (2 classes)": nn.Linear(256, 2),
}

count = lambda m: sum(p.numel() for p in m.parameters())
print(f"backbone: {count(backbone):,} parameters, trained once")
for name, head in heads.items():
    print(f"{name}: {count(head):,} new parameters")`, caption: 'Output: the backbone has 1,411,584 parameters; each task head adds only 514 to 3,084. Real foundation models have billions of shared parameters.' },
    details: [
      'The Bommasani et al. report also highlights homogenisation: many systems sharing one base increases the impact of its defects.',
      '"Foundation model" and "pretrained model" overlap heavily; the first term stresses scale and breadth of reuse.',
      'Regulations such as the EU AI Act use related terms like "general-purpose AI model" with their own definitions.',
    ],
    myths: [
      ['"Using a foundation model means you cannot customise it."', 'Prompting, retrieval and fine-tuning all customise behaviour, at very different costs.'],
      ['"Each task needs a separately pretrained model."', 'The point of a foundation model is that one pretraining run serves many tasks.'],
    ],
    recap: ['Foundation model: broad pretraining, many adaptations.', 'Adapt by prompting, retrieval or fine-tuning.', 'Shared bases spread shared flaws.'],
    quiz: [
      Q('What makes a model a "foundation" model?', ['It is open source', 'It is trained broadly and adapted to many tasks', 'It has fewer than 1B parameters', 'It only handles images'], 1, 'The defining traits are broad pretraining at scale and reuse across many downstream tasks through adaptation.'),
      Q('Which adaptation requires no training at all?', ['Full fine-tuning', 'LoRA', 'Prompting', 'Pretraining'], 2, 'Prompting changes only the input text, so the model weights stay exactly as they were.'),
    ],
    refs: ['foundation-models-paper', 'hf-llm-course', 'bert-paper'],
  },
  {
    id: 'p6-3-llm-pretraining', minutes: 12, level: 'Intermediate',
    summary: 'Pretraining teaches an LLM by having it predict the next token across trillions of tokens of text. The loss falls as the model learns, and compute, data and model size must be balanced.',
    keywords: ['pretraining', 'training corpus', 'cross-entropy loss', 'scaling laws', 'chinchilla', 'compute', 'flops', 'data quality', 'deduplication'],
    goals: ['Describe the pretraining data pipeline', 'Explain the training objective and loss curve', 'Estimate training compute with 6 x N x D', 'Explain compute-optimal scaling'],
    what: '**Pretraining** is the first and most expensive stage. Text is collected (web pages, books, code, papers), filtered for quality, deduplicated and tokenised. The model reads sequences and is trained with **cross-entropy loss** on every next token. Training compute is roughly **6 x N x D** floating-point operations, for N parameters and D training tokens. **Scaling laws** describe how loss falls with more compute; the Chinchilla study found that for a fixed budget, about 20 tokens per parameter was compute-optimal.',
    why: 'Pretraining sets what a model knows and how capable it is. Even if you never pretrain a model yourself, its data cut-off, data mix and size explain much of the behaviour you see in production.',
    analogy: 'Reading an entire library while constantly playing "guess the next word". Each wrong guess slightly adjusts your intuition. After enough books, your guesses reflect grammar, facts and style.',
    steps: [
      S('Data pipeline', 'DATA', 'Raw text goes through filtering, deduplication and tokenisation. Data quality matters as much as quantity.', {
        ents: {
          a: card(-330, 0, 'raw text', ['web, books, code'], { tone: 'paper' }),
          b: card(-110, 0, 'filter', ['quality, language, safety'], { tone: 'amber' }),
          c: card(110, 0, 'deduplicate', ['near-copies removed'], { tone: 'blue' }),
          d: card(330, 0, 'tokenise', ['trillions of tokens'], { tone: 'green' }),
        },
        links: { ab: ln('a', 'b'), bc: ln('b', 'c'), cd: ln('c', 'd') },
      }, { hud: [['Stage', 'data']], events: [pk('ab', 'docs', { c: 'request' }), pk('bc', 'kept', { c: 'request' }), pk('cd', 'unique', { c: 'request' })] }),
      S('Learn by predicting', 'OBJECTIVE', 'Inputs and targets are the same text shifted by one token. Loss is the average negative log-probability of the true next token.', {
        ents: {
          a: null, b: null, c: null, d: null,
          i: toks(0, -50, [{ t: 't' }, { t: 'h' }, { t: 'e' }, { t: ' ' }, { t: 's' }], { title: 'input characters' }),
          o: toks(0, 50, [{ t: 'h', c: 'g' }, { t: 'e', c: 'g' }, { t: ' ', c: 'g' }, { t: 's', c: 'g' }, { t: 'e', c: 'g' }], { title: 'targets (shifted by one)' }),
        },
      }, { hud: [['Loss', 'cross-entropy']] }),
      S('The loss curve', 'TRAINING', 'In the code example a tiny model starts near 2.77 (a uniform guess over 16 characters) and falls to about 0.07 in 300 steps on a repetitive text. Real runs fall much more slowly over weeks.', {
        ents: {
          i: null, o: null,
          p: plot(0, 0, { w: 460, h: 240, xr: [0, 300], yr: [0, 3], title: 'training loss (tiny example)', xl: 'step', items: { c: curve([[0, 2.81], [25, 1.6], [50, 0.7], [100, 0.126], [200, 0.074], [300, 0.071]], { c: 'o' }), u: hl(2.773, { c: 's' }), l: label([200, 2.55], 'uniform guess 2.77', { c: 's' }) } }),
        },
      }, { hud: [['Start', '2.810'], ['Step 300', '0.071', 'good']] }),
      S('Compute and scaling', 'SCALE', 'Compute is about 6 x N x D. An 8B-parameter model trained on 2T tokens needs about 6 x 8e9 x 2e12 = 9.6e22 operations. Chinchilla-style budgets use about 20 tokens per parameter; many recent models train on far more to make inference cheaper.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['parameters N', 'tokens D', '6ND (FLOPs)', 'tokens per param'], [['1B', '20B', '1.2e20', '20'], ['8B', '2T', '9.6e22', '250'], ['70B', '1.4T', '5.9e23', '20']], { title: 'training compute estimates', hl: { 2: 'b' } }),
        },
      }, { hud: [['Rule', 'C ~ 6ND']] }),
    ],
    examples: [
      'A model card that lists "training data cut-off" tells you the newest information the model could have seen.',
      'Open datasets such as FineWeb document the filtering and deduplication steps used for web text.',
      'Teams choose a smaller model trained on more tokens when inference cost matters more than training cost.',
    ],
    code: { lang: 'python', title: 'a tiny next-character pretraining loop', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
text = "the server is down. restart the server. the app is up. " * 20
chars = sorted(set(text))
stoi = {c: i for i, c in enumerate(chars)}
data = torch.tensor([stoi[c] for c in text])

class TinyLM(nn.Module):                     # embedding -> GRU -> next-character scores
    def __init__(self, vocab, d=64):
        super().__init__()
        self.emb, self.rnn, self.head = nn.Embedding(vocab, d), nn.GRU(d, d, batch_first=True), nn.Linear(d, vocab)
    def forward(self, x):
        h, _ = self.rnn(self.emb(x))
        return self.head(h)

model = TinyLM(len(chars))
opt = torch.optim.AdamW(model.parameters(), lr=3e-3)
for step in range(301):
    i = torch.randint(0, len(data) - 33, (16,))
    x = torch.stack([data[j:j + 32] for j in i])           # inputs
    y = torch.stack([data[j + 1:j + 33] for j in i])       # targets = inputs shifted by one
    loss = nn.functional.cross_entropy(model(x).reshape(-1, len(chars)), y.reshape(-1))
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 100 == 0:
        print(f"step {step:3d}  loss {loss.item():.3f}")
print(f"vocabulary {len(chars)} characters, uniform-guess loss {torch.log(torch.tensor(len(chars))).item():.3f}")`, caption: 'Output on our run (CPU, torch seed 0): loss 2.810 at step 0, 0.126 at 100, 0.074 at 200, 0.071 at 300, against a uniform-guess loss of 2.773. Exact values can differ slightly across PyTorch versions.' },
    details: [
      'The 6ND rule counts a forward pass as about 2N operations per token and the backward pass as about 4N.',
      'Deduplication reduces memorisation of repeated text and improves generalisation.',
      'Pretraining data choices also shape bias and safety behaviour, which later tuning can only partly correct.',
    ],
    myths: [
      ['"More data always helps, whatever its quality."', 'Filtering low-quality and duplicated text often improves models more than adding raw volume.'],
      ['"The loss reaching zero is the goal."', 'On real text, zero loss would mean memorisation. Held-out loss and downstream evaluations are what matter.'],
    ],
    recap: ['Pretraining = next-token prediction over huge filtered corpora.', 'Compute ~ 6 x parameters x tokens.', 'Scaling laws guide the balance of size and data.'],
    quiz: [
      Q('Roughly how much training compute does a 1B-parameter model trained on 100B tokens need?', ['6e11 FLOPs', '6e20 FLOPs', '6e23 FLOPs', '1e9 FLOPs'], 1, 'Using C = 6ND gives 6 x 1e9 x 1e11 = 6e20 floating-point operations.'),
      Q('What did the Chinchilla study suggest for a fixed compute budget?', ['Use the biggest model possible', 'Balance size and data, about 20 tokens per parameter', 'Train on fewer tokens', 'Skip deduplication'], 1, 'It found earlier large models were undertrained and that scaling data with parameters, around 20 tokens each, was compute-optimal.'),
    ],
    refs: ['scaling-laws-paper', 'chinchilla-paper', 'gpt3-paper', 'karpathy-recipe'],
  },
  {
    id: 'p6-3-next-token-prediction', minutes: 10, level: 'Beginner',
    summary: 'Next-token prediction means scoring every vocabulary token as the possible continuation and learning from the probability given to the true one. The loss is the negative log of that probability.',
    keywords: ['next-token prediction', 'autoregressive', 'logits', 'softmax', 'cross-entropy', 'negative log likelihood', 'perplexity'],
    goals: ['Turn logits into next-token probabilities', 'Compute the loss for one position', 'Explain why uncertainty raises the loss', 'Connect loss to perplexity'],
    what: 'At each position the model outputs **logits**, one score per vocabulary token. **Softmax** turns them into probabilities. If the true next token received probability p, the loss is **-log p**: 0 when p = 1, large when p is small. Training averages this over all positions. **Perplexity** is exp(average loss), roughly how many tokens the model is choosing between.',
    why: 'This single objective explains a lot of LLM behaviour: why models prefer common phrasings, why they can be confidently wrong, and how to read loss and perplexity numbers in papers and fine-tuning logs.',
    analogy: 'A weather forecaster who must give a probability for rain. If it rains and they said 90%, they lose few points. If they said 10%, they lose many. Over time they learn to be well calibrated.',
    steps: [
      S('Inputs and targets', 'SHIFT', 'The sequence "<s> the server is down" gives 4 prediction problems: after each token, predict the next.', {
        ents: {
          i: toks(0, -50, [{ t: '<s>' }, { t: 'the' }, { t: 'server' }, { t: 'is' }], { title: 'inputs' }),
          o: toks(0, 50, [{ t: 'the', c: 'g' }, { t: 'server', c: 'g' }, { t: 'is', c: 'g' }, { t: 'down', c: 'g' }], { title: 'targets' }),
        },
      }, { hud: [['Problems', 4]] }),
      S('Probability of the right answer', 'SOFTMAX', 'After "is", the model\'s logits tie "down" and "up", so each gets probability 0.288. The other positions are more confident.', {
        ents: {
          i: null, o: null,
          b: bars(0, 0, [{ l: '<s> -> the', v: 0.78, vl: '0.780', c: 'g' }, { l: 'the -> server', v: 0.659, vl: '0.659', c: 'g' }, { l: 'server -> is', v: 0.801, vl: '0.801', c: 'g' }, { l: 'is -> down', v: 0.288, vl: '0.288', c: 'o' }], { title: 'p(true next token)', w: 460 }),
        },
      }, { hud: [['Least sure', '"down" 0.288']] }),
      S('Loss = -log p', 'LOSS', 'Confident and right gives small loss; unsure gives large loss. The four losses are 0.248, 0.417, 0.222 and 1.245, mean 0.533.', {
        ents: {
          b: null,
          p: plot(0, 0, { w: 440, h: 240, xr: [0, 1], yr: [0, 4], title: 'loss = -log(p)', xl: 'p(true token)', items: { c: curve(fn(x => -Math.log(x), 0.02, 1, 60), { c: 'o' }), d: pts([[0.78, 0.248, 'g'], [0.659, 0.417, 'g'], [0.801, 0.222, 'g'], [0.288, 1.245, 'r']], { r: 6 }) } }),
        },
      }, { hud: [['Mean loss', '0.533'], ['Perplexity', 'exp(0.533) = 1.70']] }),
      S('Many positions at once', 'BATCH', 'A training batch has thousands of positions per sequence and many sequences. The gradient of the average loss nudges all weights to raise the probability of each true next token.', {
        ents: {
          p: null,
          h: heat(0, 0, Array.from({ length: 4 }, (_, r) => Array.from({ length: 12 }, (_, c) => Math.round((0.3 + 0.6 * Math.abs(Math.sin(r * 1.3 + c * 0.8))) * 100) / 100)), { title: 'loss per position (4 sequences x 12 positions, illustrative)', c: 'o', cell: 26 }),
        },
      }, { hud: [['Objective', 'mean over all positions']] }),
    ],
    examples: [
      'Fine-tuning logs report training and validation loss; a validation loss that rises while training loss falls signals overfitting.',
      'Perplexity on held-out text is a quick, task-free quality check for language models.',
      'Log-probabilities returned by some APIs show how confident the model was in each output token.',
    ],
    code: { lang: 'python', title: 'next-token loss for one sequence', src: `
import torch
import torch.nn.functional as F

vocab = ["<s>", "the", "server", "is", "down", "up"]
ids = torch.tensor([0, 1, 2, 3, 4])                # <s> the server is down
inputs, targets = ids[:-1], ids[1:]                # predict each next token

# Pretend model scores (logits) for each of the 4 input positions
logits = torch.tensor([
    [0.0, 3.0, 0.5, 0.0, 0.0, 0.0],   # after <s>: "the" likely
    [0.0, 0.0, 2.5, 0.0, 0.5, 0.5],   # after the: "server" likely
    [0.0, 0.0, 0.0, 3.0, 0.0, 0.0],   # after server: "is" likely
    [0.0, 0.0, 0.0, 0.0, 1.0, 1.0],   # after is: "down" and "up" tied
])
probs = logits.softmax(dim=-1)
for pos in range(4):
    t = targets[pos].item()
    print(f"{vocab[inputs[pos]]:>6} -> {vocab[t]:<6} p = {probs[pos, t]:.3f}  loss = {-probs[pos, t].log():.3f}")
print(f"mean loss {F.cross_entropy(logits, targets):.3f}")`, caption: 'Output: four lines with p and loss for each position (0.248, 0.417, 0.222, 1.245), then mean loss 0.533.' },
    details: [
      'Loss is usually measured in nats (natural log). Divide by ln 2 to get bits.',
      'Perplexity is only comparable between models that use the same tokenizer, because token counts differ.',
      'A model can have low loss and still produce false statements: likelihood measures how text-like an output is, not whether it is true.',
    ],
    myths: [
      ['"The model stores one correct answer per prompt."', 'It stores weights that produce a probability distribution; the answer depends on how you sample from it.'],
      ['"Lower loss always means better answers in my app."', 'Loss on generic text is a rough signal. Task evaluations decide whether answers are actually better.'],
    ],
    recap: ['Logits -> softmax -> probability of each next token.', 'Loss per position = -log p(true token).', 'Perplexity = exp(mean loss).'],
    quiz: [
      Q('The model gives the correct next token probability 0.5. What is the loss?', ['0.5', 'About 0.693', '2', '0'], 1, 'The loss is the negative natural log of 0.5, which is about 0.693 nats.'),
      Q('What does a perplexity of 1 mean?', ['The model is always certain and right', 'The model is random', 'The vocabulary has 1 token', 'Training failed'], 0, 'Perplexity 1 means average loss 0, so the model gave probability 1 to every true next token.'),
    ],
    refs: ['slp3', 'd2l-rnn', 'gpt2-paper'],
  },
  {
    id: 'p6-3-context-windows', minutes: 10, level: 'Beginner',
    summary: 'The context window is the maximum number of tokens a model can consider at once, covering the system prompt, conversation, retrieved documents and the generated answer. Applications must budget and trim to fit.',
    keywords: ['context window', 'context length', 'token budget', 'truncation', 'conversation history', 'long context', 'lost in the middle'],
    goals: ['Define the context window', 'List what consumes it', 'Trim history to fit a budget', 'Know the quality and cost effects of long contexts'],
    what: 'The **context window** is the largest number of tokens a model can process in one request: input plus output. Everything the model knows about your request must fit: the **system prompt**, the **conversation history**, **retrieved documents**, **tool results**, and the **tokens it generates**. Window sizes range from a few thousand tokens in older or small models to hundreds of thousands or more in some current models. Anything outside the window does not exist for the model.',
    why: 'Context limits drive design decisions in chatbots, RAG and agents: how much history to keep, how many documents to retrieve, when to summarise. Longer contexts also cost more and run slower.',
    analogy: 'A desk of fixed size. You can spread out only so many papers at once. To add a new page, something old must go into a drawer, and papers in the middle of a messy pile are easy to overlook.',
    steps: [
      S('What fills the window', 'BUDGET', 'One request in a support chatbot with an 8,192-token window. The answer must fit too, so space is reserved for it.', {
        ents: {
          b: bars(0, 0, [{ l: 'system prompt', v: 600, vl: '600', c: 'p' }, { l: 'history', v: 2400, vl: '2,400', c: 'b' }, { l: 'retrieved docs', v: 3500, vl: '3,500', c: 't' }, { l: 'user message', v: 200, vl: '200', c: 'o' }, { l: 'reserved for answer', v: 1000, vl: '1,000', c: 'g' }], { title: 'token budget (example, 8,192 window)', w: 520 }),
        },
      }, { hud: [['Used', '7,700'], ['Window', '8,192']] }),
      S('Trim the oldest history', 'TRIM', 'When the budget is exceeded, keep the system prompt and the newest messages, and drop or summarise the oldest. In the code example 2 of 4 messages fit a 24-token budget.', {
        ents: {
          b: null,
          k: toks(0, -40, [{ t: 'system (8)', c: 'p' }, { t: 'msg 1 (6)', c: 's' }, { t: 'msg 2 (7)', c: 's' }, { t: 'msg 3 (7)', c: 'g' }, { t: 'msg 4 (6)', c: 'g' }], { title: 'conversation (tokens)' }),
          c: card(0, 80, 'kept: system + msg 3 + msg 4', ['21 of 24 tokens'], { tone: 'green' }),
        },
      }, { hud: [['Dropped', 2]] }),
      S('Long is not the same as well used', 'QUALITY', 'Studies found models often use information at the start and end of a long context better than information in the middle. Put key instructions and evidence where the model will use them, and evaluate.', {
        ents: {
          k: null, c: null,
          p: plot(0, 0, { w: 440, h: 230, xr: [1, 20], yr: [40, 80], title: 'accuracy vs position of the relevant document (illustrative U-shape)', xl: 'position in context', items: { c: curve([[1, 75], [5, 62], [10, 55], [15, 60], [20, 72]], { c: 'o' }) } }),
        },
      }, { hud: [['Pattern', 'lost in the middle']] }),
      S('Cost and latency', 'COST', 'Input tokens are billed and processed on every call. A 100,000-token context resent on every turn of a chat costs far more than retrieving the 3 most relevant passages.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['strategy', 'tokens per call', 'notes'], [['send everything', '100,000', 'slow, costly'], ['retrieve top passages', '3,000', 'needs good retrieval'], ['summarise old history', '1,500', 'may lose detail']], { title: 'ways to stay in budget', hl: { 1: 'g' } }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'A chatbot summarising the first 30 turns into a short memory note to keep long conversations within limits.',
      'A RAG system retrieving 5 chunks instead of 50 to leave room for the answer and reduce cost.',
      'An agent trimming verbose tool output (for example long logs) before adding it to the context.',
    ],
    code: { lang: 'python', title: 'keep the newest messages that fit a budget', src: `
def n_tokens(text):                # rough stand-in for a real tokenizer: 1 token per word
    return len(text.split())

def fit_history(system, messages, budget):
    """Keep the system prompt, then as many of the most recent messages as fit."""
    used = n_tokens(system)
    kept = []
    for msg in reversed(messages):             # newest first
        cost = n_tokens(msg)
        if used + cost > budget:
            break
        kept.insert(0, msg)
        used += cost
    return [system] + kept, used

system = "You are a support assistant for Acme billing."         # 8 tokens
chat = ["my card was charged twice yesterday",                     # 6
        "I see two charges of 20 dollars",                         # 7
        "can you refund one of them please",                       # 7
        "which card ending do you see"]                            # 6

window, used = fit_history(system, chat, budget=24)
print(window)
print(f"{used} of 24 tokens used; {len(chat) - (len(window) - 1)} oldest messages dropped")`, caption: 'Output: the system prompt plus the 2 newest messages, then "21 of 24 tokens used; 2 oldest messages dropped". Real code should count with the model\'s own tokenizer.' },
    details: [
      'The output limit is often separate and smaller than the total window; check the model documentation for both.',
      'Requests that exceed the window are rejected or silently truncated, depending on the API or serving engine.',
      'Prompt caching on some platforms makes repeated long prefixes cheaper and faster, which changes the cost trade-off.',
    ],
    myths: [
      ['"The model remembers earlier conversations."', 'Each request is independent. Memory exists only if the application resends or retrieves earlier content.'],
      ['"If it fits in the window, the model will use it."', 'Use of long contexts is uneven. Evaluate with your real documents and positions.'],
    ],
    recap: ['Context window = max tokens per request, input plus output.', 'Budget for system, history, documents and the answer.', 'Longer context costs more and is not always used well.'],
    quiz: [
      Q('Which of these consumes the context window?', ['Only the user message', 'System prompt, history, retrieved text and the generated answer', 'Only retrieved documents', 'Model weights'], 1, 'Every token the model reads or writes in a request counts against the window, including the answer it generates.'),
      Q('A chatbot hits its context limit. Which is a sensible fix?', ['Delete the system prompt', 'Summarise or drop the oldest turns', 'Raise temperature', 'Add more documents'], 1, 'Keeping instructions and recent turns while trimming or summarising older ones preserves what matters most.'),
    ],
    refs: ['lost-in-middle', 'hf-chat-templates', 'hf-llm-course'],
    status: 'evolving',
  },
  {
    id: 'p6-3-tokens-and-token-limits', minutes: 9, level: 'Beginner',
    summary: 'LLMs read and write tokens, not words. Token counts set cost, speed and limits, and they vary with language, spelling and the tokenizer, so always count with the model\'s own tokenizer.',
    keywords: ['tokens', 'token limit', 'max tokens', 'token counting', 'pricing per token', 'tokenizer', 'output limit'],
    goals: ['Explain what a token is in practice', 'Estimate tokens from text', 'Check that a request fits its limits', 'Know how tokens affect cost and speed'],
    what: 'A **token** is a piece of text from the model\'s vocabulary: a whole common word, part of a rarer word, a punctuation mark or a few bytes. For English text with common tokenizers, one token is roughly 4 characters or three quarters of a word, but other languages, code and unusual spellings often need more tokens. APIs bill per input and output token, and every request must satisfy **prompt tokens + max output tokens <= context window**.',
    why: 'Token counts determine your bill, your latency and whether a request fails. Estimating them correctly is a basic skill for budgeting, chunking documents and setting max_tokens.',
    analogy: 'Postage by weight. You pay for every gram, and two letters with the same number of words can weigh differently depending on the paper and the language.',
    steps: [
      S('Same words, different counts', 'COUNT', 'With a small BPE tokenizer trained on English support text: 3 known words become 3 tokens, small changes to the words become 6, and a German phrase becomes 10.', {
        ents: {
          b: bars(0, 0, [{ l: 'restart the server', v: 3, vl: '3', c: 'g' }, { l: 'restarting the servers', v: 6, vl: '6', c: 'o' }, { l: 'Server neu starten', v: 10, vl: '10', c: 'r' }], { title: 'tokens for 3 words each', w: 480 }),
        },
      }, { hud: [['Words', '3 each'], ['Tokens', '3 / 6 / 10']] }),
      S('Unknown pieces split', 'SPLIT', 'Words the tokenizer has not seen as a whole are broken into smaller learned pieces. Real LLM tokenizers have far bigger vocabularies, but the effect is the same.', {
        ents: {
          b: null,
          t: toks(0, 0, [{ t: 'restart' }, { t: 'in', c: 'o' }, { t: 'g', c: 'o' }, { t: 'the' }, { t: 'server' }, { t: 's', c: 'o' }], { title: '"restarting the servers"' }),
        },
      }, { hud: [['Extra tokens', 3]] }),
      S('Will it fit?', 'LIMIT', 'Prompt 3,900 tokens + max output 300 = 4,200, which is 104 over a 4,096 window. Shorten the prompt or lower max output tokens.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'prompt', v: 3900, vl: '3,900', c: 'b' }, { l: 'max output', v: 300, vl: '300', c: 'o' }, { l: 'window', v: 4096, vl: '4,096', c: 's' }], { title: 'request vs window', w: 420, max: 4300 }),
        },
      }, { hud: [['Over by', '104', 'bad']] }),
      S('Tokens drive cost and speed', 'COST', 'Price per call = input tokens x input price + output tokens x output price. Output tokens are usually priced higher and are generated one at a time, so long answers dominate latency.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['', 'input tokens', 'output tokens'], [['billed', 'yes', 'yes, usually higher rate'], ['processed', 'in parallel (fast)', 'one by one (slow)'], ['you control with', 'shorter prompts, retrieval', 'max_tokens, concise instructions']], { title: 'input vs output tokens' }),
        },
      }, { hud: [['Prices', 'check provider pages']] }),
    ],
    examples: [
      'Counting tokens before sending a long document to decide whether to chunk it.',
      'Setting max_tokens to 300 for short replies to cap cost and latency.',
      'Budgeting a multilingual product higher because some languages use more tokens per sentence.',
    ],
    code: { lang: 'python', title: 'count tokens and check a request fits', src: `
from tokenizers import Tokenizer, models, pre_tokenizers, trainers

corpus = ["the server is down", "restart the server", "the invoice is wrong",
          "refund the invoice", "the app is slow", "restart the app"] * 50
tok = Tokenizer(models.BPE(unk_token="[UNK]"))
tok.pre_tokenizer = pre_tokenizers.Whitespace()
tok.train_from_iterator(corpus, trainers.BpeTrainer(vocab_size=60, special_tokens=["[UNK]"]))

for text in ["restart the server", "restarting the servers", "Server neu starten"]:
    enc = tok.encode(text)
    print(f"{len(text.split())} words -> {len(enc.tokens):2d} tokens  {enc.tokens}")

context_window, prompt, max_new = 4096, 3900, 300
print("fits" if prompt + max_new <= context_window else
      f"too long by {prompt + max_new - context_window} tokens: shorten the prompt or lower max_new")`, caption: 'Output: 3, 6 and 10 tokens for the three phrases (with a 60-token vocabulary trained on tiny English text), then "too long by 104 tokens". Use the model\'s own tokenizer for real counts.' },
    details: [
      'Different model families use different tokenizers, so the same text has different token counts across providers.',
      'Chat formats add hidden tokens for roles and separators, so a conversation uses slightly more tokens than its visible text.',
      'Images and audio are also converted into tokens or token-like units and count toward limits and cost on multimodal models.',
    ],
    myths: [
      ['"One token equals one word."', 'Tokens are often sub-word pieces; for English about 0.75 words per token is a common rough estimate.'],
      ['"Token counts are the same across models."', 'Each tokenizer splits text differently. Count with the tokenizer of the model you call.'],
    ],
    recap: ['Tokens, not words, are the unit of limits and billing.', 'Counts vary by language, spelling and tokenizer.', 'Check prompt + max output <= window.'],
    quiz: [
      Q('A model has an 8,192-token window. Your prompt is 7,500 tokens. What is the largest safe max output setting?', ['8,192', '692', '7,500', 'Unlimited'], 1, 'Input and output share the window, so only 8,192 - 7,500 = 692 tokens remain for the answer.'),
      Q('Why may the same paragraph cost more in one language than another?', ['APIs charge by language', 'The tokenizer may split that language into more tokens', 'Some languages are not supported', 'Output is always longer'], 1, 'Tokenizers trained mostly on some languages represent others with more, shorter pieces, so token counts and cost rise.'),
    ],
    refs: ['hf-tokenizers', 'tiktoken', 'hf-llm-course'],
  },
  {
    id: 'p6-3-model-parameters', minutes: 10, level: 'Beginner',
    summary: 'Parameters are the learned numbers inside a model. Their count drives capability, memory and speed: memory is roughly parameters times bytes per parameter, plus room for the KV cache.',
    keywords: ['model parameters', 'weights', 'billions of parameters', 'model size', 'memory requirements', 'precision', 'bfloat16', 'quantization', 'mixture of experts'],
    goals: ['Explain what a parameter is', 'Estimate weight memory from parameter count and precision', 'Estimate KV cache memory', 'Know what "active parameters" means for MoE models'],
    what: '**Parameters** (weights) are the numbers the model learns during training: entries of the embedding, attention and feed-forward matrices. "8B" means about 8 billion of them. Each takes 4 bytes in float32, 2 in bfloat16, 1 in int8 and about 0.5 in 4-bit formats, so an 8B model needs about 16 GB in bfloat16 just for weights. Serving also needs the **KV cache**, which grows with context length and the number of concurrent requests. **Mixture-of-experts** models have many parameters but use only some of them per token (**active parameters**).',
    why: 'Parameter count and precision decide which GPU you need, how many users one server handles and how fast tokens come out. These estimates are the first step in any self-hosting or fine-tuning plan.',
    analogy: 'The knobs on a giant mixing desk. Training turns billions of knobs to the right positions. Storing the desk takes space proportional to the number of knobs and how finely each position is recorded.',
    steps: [
      S('Memory = parameters x bytes', 'WEIGHTS', 'Weight memory for an 8B-parameter model at different precisions.', {
        ents: {
          b: bars(0, 0, [{ l: 'float32', v: 32, vl: '32 GB', c: 'r' }, { l: 'bfloat16', v: 16, vl: '16 GB', c: 'o' }, { l: 'int8', v: 8, vl: '8 GB', c: 'b' }, { l: 'int4', v: 4, vl: '4 GB', c: 'g' }], { title: '8B parameters: weight memory', w: 460 }),
        },
      }, { hud: [['Formula', 'N x bytes per param']] }),
      S('Scale it up', 'SIZES', 'A 70B model needs 140 GB in bfloat16, more than one 80 GB GPU, but about 35 GB at 4 bits.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['params', 'float32', 'bfloat16', 'int8', 'int4'], [['1B', '4 GB', '2 GB', '1 GB', '0.5 GB'], ['8B', '32 GB', '16 GB', '8 GB', '4 GB'], ['70B', '280 GB', '140 GB', '70 GB', '35 GB']], { title: 'weights only', hl: { 2: 'o' } }),
        },
      }, { hud: [['70B bf16', '140 GB']] }),
      S('Add the KV cache', 'CACHE', 'For a model with 32 layers, 8 KV heads of size 128, one 8,192-token sequence needs 2 x 32 x 8 x 128 x 8,192 x 2 bytes = 1.07 GB. Ten such users need about 10.7 GB more.', {
        ents: {
          t: null,
          s: stk(...xy(0, 40), ['weights 16 GB', 'KV cache ~1.07 GB per 8K-token user', 'runtime overhead'], { label: 'GPU memory (8B bf16)', colors: ['orange', 'blue', 'slab'] }),
        },
      }, { hud: [['KV per user', '1.07 GB']] }),
      S('Total vs active parameters', 'MOE', 'In a mixture-of-experts model, a router sends each token to a few expert feed-forward blocks. All experts must be in memory, but compute per token depends on the active ones.', {
        ents: {
          s: null,
          r: card(-240, 0, 'router', ['picks 2 of 8 experts'], { tone: 'amber' }),
          e: toks(120, 0, [{ t: 'E1', c: 'g' }, { t: 'E2', c: 's' }, { t: 'E3', c: 's' }, { t: 'E4', c: 'g' }, { t: 'E5', c: 's' }, { t: 'E6', c: 's' }, { t: 'E7', c: 's' }, { t: 'E8', c: 's' }], { title: 'experts (green = active for this token)' }),
        },
        links: { re: ln('r', 'e') },
      }, { hud: [['Memory', 'all experts'], ['Compute', 'active experts']], events: [pk('re', 'token', { c: 'request' })] }),
    ],
    examples: [
      'Choosing a 4-bit quantised 8B model to run on a laptop GPU with 8 GB of memory.',
      'Planning two 80 GB GPUs to serve a 70B model in bfloat16 with room for the KV cache.',
      'Reading "total 47B, active 13B" on a mixture-of-experts model card.',
    ],
    code: { lang: 'python', title: 'estimate weight and KV cache memory', src: `
BYTES = {"float32": 4, "bfloat16": 2, "int8": 1, "int4": 0.5}

def weight_memory_gb(n_params, dtype):
    return n_params * BYTES[dtype] / 1e9

for n in (1e9, 8e9, 70e9):
    row = "  ".join(f"{d} {weight_memory_gb(n, d):6.1f} GB" for d in BYTES)
    print(f"{n / 1e9:>4.0f}B params: {row}")

# Weights are not everything: add the KV cache for long contexts.
layers, kv_heads, head_dim, context, batch = 32, 8, 128, 8192, 1
kv_bytes = 2 * layers * kv_heads * head_dim * context * batch * 2   # K and V, bfloat16
print(f"KV cache for one 8,192-token sequence: {kv_bytes / 1e9:.2f} GB")`, caption: 'Output: weight memory for 1B, 8B and 70B models at four precisions, then "KV cache for one 8,192-token sequence: 1.07 GB".' },
    details: [
      'Training needs much more memory than inference: gradients, optimiser states (two extra values per parameter for Adam) and activations.',
      'Quantisation to 4 bits usually loses a little quality; how much depends on the method and the model. Always evaluate.',
      'Grouped-query attention reduces the KV cache, which is why the example uses 8 KV heads.',
    ],
    myths: [
      ['"More parameters always means a better model."', 'Data quality, training length and tuning matter a lot; newer smaller models often beat older larger ones.'],
      ['"If the weights fit, the model will run fine."', 'You also need KV cache and runtime memory, which grow with context length and concurrent users.'],
    ],
    recap: ['Parameters = learned numbers; memory ~ count x bytes.', 'KV cache grows with context and users.', 'MoE: all experts in memory, few active per token.'],
    quiz: [
      Q('About how much memory do the weights of a 13B model need in bfloat16?', ['13 GB', '26 GB', '52 GB', '6.5 GB'], 1, 'bfloat16 uses 2 bytes per parameter, so 13 billion x 2 bytes is about 26 GB for the weights alone.'),
      Q('What does "active parameters" mean in a mixture-of-experts model?', ['Parameters that are trainable', 'Parameters used to process each token', 'Parameters stored on disk', 'Parameters in the embedding table'], 1, 'Only the selected experts run for a token, so compute depends on the active subset while memory holds all experts.'),
    ],
    refs: ['pytorch-amp', 'hf-transformers', 'scaling-laws-paper'],
  },
  {
    id: 'p6-3-instruction-tuning', minutes: 10, level: 'Intermediate',
    summary: 'Instruction tuning fine-tunes a pretrained model on many examples of instructions paired with good responses, so it learns to follow requests instead of just continuing text.',
    keywords: ['instruction tuning', 'instruct model', 'flan', 'chat template', 'instruction dataset', 'zero-shot', 'alignment'],
    goals: ['Explain what instruction tuning changes', 'Format an instruction dataset into chat messages', 'Know why chat templates matter', 'Relate instruction tuning to SFT and preference tuning'],
    what: '**Instruction tuning** trains a pretrained model on a dataset of (instruction, response) pairs covering many tasks: answer, summarise, classify, rewrite, write code. The model learns the general skill of following instructions, which improves **zero-shot** performance on tasks it has not seen. Examples are rendered with a **chat template** that marks roles (system, user, assistant) with special tokens. Technically this is a form of supervised fine-tuning, usually followed by preference tuning.',
    why: 'It is the step that turns a text-continuing base model into a useful assistant. When you fine-tune or prompt open models, using the exact chat template they were tuned with is essential for good results.',
    analogy: 'An apprentice who has read every book in the shop now practises with a mentor: "here is a request, here is how we answer it", across thousands of different requests, until they handle new ones well.',
    steps: [
      S('Many tasks, one format', 'DATASET', 'Each example has an instruction, optional input and the desired output. Diversity of tasks matters more than the number of examples per task.', {
        ents: {
          t: tbl(0, 0, ['instruction', 'input', 'output'], [['Classify as billing or technical.', 'I was charged twice.', 'billing'], ['Summarise in one sentence.', 'The app crashes when...', 'The Android app crashes...'], ['Translate to French.', 'Your order shipped.', 'Votre commande...']], { title: 'instruction dataset (examples)' }),
        },
      }, { hud: [['Task types', 'many']] }),
      S('Render with a chat template', 'TEMPLATE', 'Examples become role-tagged text. Each model family defines its own special tokens; the template shown is a made-up one for illustration.', {
        ents: {
          t: null,
          c: card(0, 0, 'rendered example', ['<|user|>', 'Classify the ticket as billing or technical.', 'I was charged twice this month.', '<|end|>', '<|assistant|>', 'billing', '<|end|>'], { tone: 'paper' }),
        },
      }, { hud: [['Roles', 'system, user, assistant']] }),
      S('Train on responses', 'TRAIN', 'The model is trained with next-token loss, usually only on the assistant part. Afterwards it answers instead of continuing.', {
        ents: {
          c: null,
          b: stk(...xy(-220, 40), ['base model'], { label: 'continues text', colors: ['slab'] }),
          i: stk(...xy(220, 40), ['instruct model'], { label: 'follows requests', colors: ['green'] }),
        },
        links: { bi: ln('b', 'i', { label: 'instruction tuning' }) },
      }, { hud: [['Loss', 'next-token on responses']], events: [pk('bi', 'examples', { c: 'request' })] }),
      S('Where it sits', 'PIPELINE', 'Typical modern pipeline: pretraining, then supervised instruction tuning, then preference tuning (RLHF or DPO). FLAN and InstructGPT were early influential examples.', {
        ents: {
          b: null, i: null,
          k: toks(0, 0, [{ t: 'pretraining', sub: 'next token, huge data' }, { t: 'instruction SFT', sub: 'demonstrations', c: 'g' }, { t: 'preference tuning', sub: 'RLHF / DPO', c: 'p' }, { t: 'chat model', c: 'o' }], { title: 'training stages' }),
        },
      }, { hud: [['This lesson', 'stage 2']] }),
    ],
    examples: [
      'Open "-Instruct" or "-Chat" model variants are base models after instruction and preference tuning.',
      'A company instruction-tunes a model on its own support macros to match house style.',
      'Using the tokenizer\'s apply_chat_template function so prompts match the model\'s training format.',
    ],
    code: { lang: 'python', title: 'turn instruction examples into chat text', src: `
examples = [
    {"instruction": "Classify the ticket as billing or technical.",
     "input": "I was charged twice this month.", "output": "billing"},
    {"instruction": "Summarise in one sentence.",
     "input": "The app crashes when I upload a photo larger than 10 MB on Android.",
     "output": "The Android app crashes on photo uploads over 10 MB."},
]

def to_chat(ex):
    """Turn an instruction example into the messages format most chat models train on."""
    user = ex["instruction"] + "\\n\\n" + ex["input"]
    return [{"role": "user", "content": user}, {"role": "assistant", "content": ex["output"]}]

def render(messages):              # a simple, made-up template; real models define their own
    return "".join(f"<|{m['role']}|>\\n{m['content']}\\n<|end|>\\n" for m in messages)

print(render(to_chat(examples[0])))`, caption: 'Output: the first example rendered with user and assistant roles. The <|user|> style tokens are illustrative; real models define their own template.' },
    details: [
      'FLAN (Wei et al., 2021) showed that instruction tuning on many tasks improved zero-shot results on held-out task types.',
      'InstructGPT (Ouyang et al., 2022) reported that labellers preferred outputs of a 1.3B instruction-tuned model over the 175B GPT-3 base model.',
      'Wrong or missing chat templates are a common cause of poor results with open models.',
    ],
    myths: [
      ['"Instruction tuning teaches the model new knowledge."', 'It mostly teaches format and behaviour. Knowledge comes largely from pretraining.'],
      ['"Any prompt format works the same with an instruct model."', 'Models respond best to the template they were tuned with.'],
    ],
    recap: ['Instruction tuning = supervised training on instruction-response pairs.', 'Chat templates mark roles with special tokens.', 'It turns a base model into an instruction follower.'],
    quiz: [
      Q('What is the main effect of instruction tuning?', ['Adds new facts', 'Teaches the model to follow requests and answer', 'Makes it smaller', 'Removes the need for tokens'], 1, 'Training on many instruction-response pairs teaches the model to respond helpfully rather than just continue the text.'),
      Q('Why must you use the model\'s own chat template?', ['For licensing', 'Because the model learned its role markers during tuning', 'To reduce cost', 'Templates are required by law'], 1, 'The special role tokens and layout were part of training, so matching them gives the behaviour the model learned.'),
    ],
    refs: ['flan-paper', 'instructgpt-paper', 'hf-chat-templates'],
  },
  {
    id: 'p6-3-supervised-fine-tuning', minutes: 11, level: 'Intermediate',
    summary: 'Supervised fine-tuning (SFT) continues training a pretrained model on curated input-output examples with the next-token loss, usually counting loss only on the response tokens.',
    keywords: ['supervised fine-tuning', 'sft', 'fine-tuning', 'loss masking', 'ignore index', 'demonstration data', 'lora', 'trl'],
    goals: ['Describe the SFT data and objective', 'Mask prompt tokens out of the loss', 'Know when SFT is the right tool', 'Avoid common SFT pitfalls'],
    what: '**Supervised fine-tuning (SFT)** trains a pretrained model on demonstrations: prompts paired with the exact responses you want. The objective is the same next-token loss as pretraining, but **labels for prompt tokens are set to -100** (an ignore value) so the model learns to produce responses rather than to predict the prompt. SFT can update all weights or only small **adapters** such as LoRA. Libraries like Hugging Face TRL provide ready-made SFT trainers.',
    why: 'SFT is the most common way to customise an open model: a fixed output format, a domain tone, a narrow skill. Knowing the mechanics helps you prepare data properly and spot why a fine-tune went wrong.',
    analogy: 'Training a new support agent with a binder of past tickets and the ideal reply to each. They study the replies, not the customer messages, until their own replies look the same.',
    steps: [
      S('Demonstrations', 'DATA', 'Each example is a prompt plus the desired response. A few hundred to a few thousand high-quality examples are common for narrow tasks.', {
        ents: {
          t: toks(0, 0, [{ t: 'p1', c: 's' }, { t: 'p2', c: 's' }, { t: 'p3', c: 's' }, { t: 'p4', c: 's' }, { t: 'r1', c: 'g' }, { t: 'r2', c: 'g' }, { t: 'r3', c: 'g' }], { title: 'one example: 4 prompt tokens, 3 response tokens' }),
        },
      }, { hud: [['Prompt', 4], ['Response', 3]] }),
      S('Mask the prompt', 'LABELS', 'Labels copy the token ids, then prompt positions are replaced by -100. Cross-entropy skips those positions.', {
        ents: {
          t: null,
          m: mx(0, 0, [[11, 12, 13, 14, 21, 22, 23], [-100, -100, -100, -100, 21, 22, 23]], { title: 'input ids and labels', rowLabels: ['ids', 'labels'], hl: { '1,0': 's', '1,1': 's', '1,2': 's', '1,3': 's', '1,4': 'g', '1,5': 'g', '1,6': 'g' }, cell: 48 }),
        },
      }, { hud: [['Trained positions', '3 of 6']] }),
      S('Train and watch validation', 'TRAIN', 'Run a few epochs at a small learning rate. Keep a validation set: if validation loss rises while training loss falls, the model is memorising.', {
        ents: {
          m: null,
          p: plot(0, 0, { w: 440, h: 230, xr: [0, 6], yr: [0, 2], title: 'SFT loss (illustrative)', xl: 'epoch', items: { a: curve([[0, 1.8], [1, 1.0], [2, 0.7], [3, 0.5], [4, 0.35], [5, 0.25], [6, 0.18]], { c: 'b' }), b: curve([[0, 1.85], [1, 1.1], [2, 0.9], [3, 0.88], [4, 0.95], [5, 1.05], [6, 1.15]], { c: 'o' }), v: vl(3, { c: 'g' }), l1: label([5.2, 0.38], 'train', { c: 'b' }), l2: label([5.2, 1.3], 'validation', { c: 'o' }), l3: label([3.1, 1.7], 'stop here', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Best epoch', 3]] }),
      S('When SFT is the right tool', 'CHOOSE', 'SFT changes behaviour and format reliably. For new or changing facts, retrieval is usually cheaper and easier to update.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['goal', 'better tool'], [['fixed JSON format every time', 'SFT (or structured output)'], ['company tone and style', 'SFT'], ['answers from changing documents', 'RAG'], ['one-off task', 'prompting']], { title: 'SFT or something else?', cellC: { '0,1': 'g', '1,1': 'g', '2,1': 'b', '3,1': 'b' } }),
        },
      }, { hud: [['Try first', 'prompting']] }),
    ],
    examples: [
      'Fine-tuning a small model with LoRA to output a strict JSON schema for invoice extraction.',
      'Teaching a model a company\'s reply style from 2,000 approved support answers.',
      'Distillation: SFT of a small model on responses written by a larger one, where the larger model\'s terms allow it.',
    ],
    code: { lang: 'python', title: 'mask prompt tokens out of the SFT loss', src: `
import torch
import torch.nn.functional as F

# Token ids for: [prompt tokens ...][response tokens ...]
ids = torch.tensor([11, 12, 13, 14, 21, 22, 23])
prompt_len = 4
labels = ids.clone()
labels[:prompt_len] = -100            # -100 = ignore: no loss on the prompt

torch.manual_seed(0)
logits = torch.randn(len(ids), 32)    # stand-in for model outputs over a 32-token vocabulary

# Shift so position t predicts token t+1, as in pretraining
loss_all = F.cross_entropy(logits[:-1], ids[1:])
loss_sft = F.cross_entropy(logits[:-1], labels[1:], ignore_index=-100)
print("positions trained, all tokens:", (ids[1:] >= 0).sum().item())
print("positions trained, response only:", (labels[1:] != -100).sum().item())
print(f"loss over all tokens {loss_all:.3f}, response-only loss {loss_sft:.3f}")`, caption: 'Output: 6 positions are trained without masking and 3 with masking, then the two loss values (3.421 and 3.457 for these random logits).' },
    details: [
      'Data quality beats quantity: a few hundred clean, consistent examples often outperform thousands of noisy ones.',
      'Too high a learning rate or too many epochs can cause "catastrophic forgetting" of general abilities.',
      'Evaluate the fine-tuned model on held-out examples and on general prompts to catch regressions.',
    ],
    myths: [
      ['"Fine-tuning is the best way to add company knowledge."', 'For facts that change, retrieval is usually more reliable and cheaper to update than retraining.'],
      ['"More epochs means a better fine-tune."', 'Beyond a point the model memorises; watch validation loss and task metrics.'],
    ],
    recap: ['SFT = next-token training on curated demonstrations.', 'Mask prompt tokens with -100.', 'Best for behaviour and format, not fast-changing facts.'],
    quiz: [
      Q('Why are prompt tokens given the label -100 in SFT?', ['To speed up tokenisation', 'So the loss ignores them and only responses are learned', 'To mark padding', 'To shuffle data'], 1, 'Cross-entropy skips positions labelled -100, so training focuses on producing the response rather than predicting the prompt.'),
      Q('Validation loss rises while training loss keeps falling. What is happening?', ['Underfitting', 'Overfitting', 'Data leakage only', 'The learning rate is too low'], 1, 'The model is memorising training examples and getting worse on new ones; stop earlier or add data.'),
    ],
    refs: ['trl-docs', 'instructgpt-paper', 'pytorch-optimization'],
  },
  {
    id: 'p6-3-rlhf-fundamentals', minutes: 12, level: 'Intermediate',
    summary: 'Reinforcement learning from human feedback (RLHF) trains a reward model on human preference comparisons, then optimises the LLM to earn higher reward while staying close to its starting point.',
    keywords: ['rlhf', 'reinforcement learning from human feedback', 'reward model', 'preference data', 'ppo', 'kl penalty', 'alignment', 'reward hacking'],
    goals: ['Describe the three RLHF stages', 'Compute the pairwise reward model loss', 'Explain the KL penalty', 'Recognise reward hacking'],
    what: '**RLHF** has three stages. 1) **SFT**: start from an instruction-tuned model. 2) **Reward model**: people compare two responses to the same prompt and pick the better one; a model learns to score responses so the chosen one scores higher, using the loss -log sigmoid(r_chosen - r_rejected). 3) **RL**: the LLM generates responses, the reward model scores them, and an algorithm such as **PPO** updates the LLM to get higher reward, with a **KL penalty** that keeps it close to the SFT model.',
    why: 'RLHF was central to making models like InstructGPT and early ChatGPT helpful and less harmful. Its ideas, preference data, reward models and trade-offs like reward hacking, appear throughout modern alignment and evaluation work.',
    analogy: 'A cooking contest. Judges taste pairs of dishes and say which is better. A trainee learns to predict the judges\' taste, then the chef practises to please that trainee, while being told not to stray too far from proven recipes.',
    steps: [
      S('Collect comparisons', 'PREFERENCES', 'For one prompt, two responses are shown. A labeller picks the better one. Comparing is easier and more consistent than writing perfect answers.', {
        ents: {
          p: card(0, -110, 'prompt', ['How do I get a refund?'], { tone: 'paper' }),
          a: card(-210, 40, 'response A', ['clear, correct steps'], { tone: 'green' }),
          b: card(210, 40, 'response B', ['vague answer'], { tone: 'red' }),
        },
        links: { pa: ln('p', 'a'), pb: ln('p', 'b') },
      }, { hud: [['Label', 'A preferred']] }),
      S('Train a reward model', 'REWARD', 'The reward model gives each response a score. Its loss is small when the chosen response scores higher and large when it scores lower.', {
        ents: {
          p: null, a: null, b: null,
          t: tbl(0, 0, ['r(chosen)', 'r(rejected)', 'P(chosen wins)', 'loss'], [['2.0', '0.5', '0.82', '0.201'], ['1.0', '1.0', '0.50', '0.693'], ['0.0', '1.5', '0.18', '1.701']], { title: 'loss = -log sigmoid(r_chosen - r_rejected)', cellC: { '0,3': 'g', '2,3': 'r' } }),
        },
      }, { hud: [['Learns', 'human taste']] }),
      S('Optimise the policy', 'RL', 'The LLM (the policy) writes answers, the reward model scores them, and PPO updates the policy. A KL penalty subtracts reward when the policy drifts far from the SFT model.', {
        ents: {
          t: null,
          l: card(-250, 0, 'policy LLM', ['writes a response'], { tone: 'amber' }),
          r: card(40, -80, 'reward model', ['score: 1.8'], { tone: 'green' }),
          k: card(40, 90, 'KL penalty', ['distance from SFT model'], { tone: 'violet' }),
          u: card(300, 0, 'PPO update', ['reward - beta x KL'], { tone: 'blue' }),
        },
        links: { lr: ln('l', 'r'), lk: ln('l', 'k'), ru: ln('r', 'u'), ku: ln('k', 'u') },
      }, { hud: [['Objective', 'reward - beta x KL']], events: [pk('lr', 'answer', { c: 'request' }), pk('lk', 'answer', { c: 'request' }), pk('ru', '+1.8', { c: 'message' }), pk('ku', '-0.2', { c: 'message' }), pulse('u')] }),
      S('Reward hacking', 'RISK', 'A policy can learn to exploit flaws in the reward model, for example by being longer or more flattering, without being more helpful. The KL penalty, better reward models and human checks limit this.', {
        ents: {
          l: null, r: null, k: null, u: null,
          p: plot(0, 0, { w: 440, h: 230, xr: [0, 10], yr: [0, 10], title: 'over-optimisation (illustrative)', xl: 'optimisation pressure', items: { a: curve(fn(x => 0.9 * x, 0, 10, 20), { c: 'b' }), b: curve(fn(x => 6 * Math.sin(x / 6.5), 0, 10, 40), { c: 'o' }), l1: label([7.5, 7.6], 'reward model score', { c: 'b' }), l2: label([7.5, 4.2], 'true quality', { c: 'o' }) } }),
        },
      }, { hud: [['Guard', 'KL penalty + evals']] }),
    ],
    examples: [
      'InstructGPT used labeller comparisons, a reward model and PPO on top of GPT-3.',
      'Thumbs up and thumbs down buttons in chat products can feed future preference datasets.',
      'Reward models are also used on their own to rank or filter candidate responses.',
    ],
    code: { lang: 'python', title: 'the pairwise reward model loss', src: `
import math

def preference_loss(r_chosen, r_rejected):
    """Reward-model loss: push the chosen answer's score above the rejected one's."""
    return -math.log(1 / (1 + math.exp(-(r_chosen - r_rejected))))

# (human-chosen answer, its reward, rejected answer, its reward)
pairs = [("clear, correct refund steps", 2.0, "vague answer", 0.5),
         ("polite and accurate", 1.0, "rude but accurate", 1.0),
         ("long and right", 0.0, "short and wrong", 1.5)]   # model currently disagrees with the label
for good, rc, bad, rr in pairs:
    p = 1 / (1 + math.exp(-(rc - rr)))
    print(f"P(chosen preferred) = {p:.2f}  loss = {preference_loss(rc, rr):.3f}   [{good} vs {bad}]")`, caption: 'Output: when the chosen answer scores higher the loss is 0.201; equal scores give 0.693; when the model scores the rejected answer higher the loss is 1.701.' },
    details: [
      'Christiano et al. (2017) introduced learning from human preference comparisons for reinforcement learning tasks; Ouyang et al. (2022) applied it at scale to instruction-following LLMs.',
      'RLHF is expensive: it needs human labels, a reward model and an RL loop running several models at once.',
      'Variants replace human labels with AI feedback (RLAIF) or replace the RL loop with direct methods such as DPO.',
    ],
    myths: [
      ['"RLHF makes the model truthful."', 'It optimises what labellers prefer, which correlates with helpfulness but can also reward confident-sounding errors.'],
      ['"The reward model is the final product."', 'It is a training tool; the policy LLM is what gets deployed.'],
    ],
    recap: ['Stages: SFT, reward model from comparisons, RL with KL penalty.', 'Reward loss = -log sigmoid(r_chosen - r_rejected).', 'Watch for reward hacking.'],
    quiz: [
      Q('What does the reward model learn from?', ['Raw web text', 'Human comparisons between pairs of responses', 'Token counts', 'Unit tests'], 1, 'Labellers pick the better of two responses, and the reward model learns to score preferred responses higher.'),
      Q('What is the purpose of the KL penalty in RLHF?', ['Speed up training', 'Keep the policy close to the SFT model to avoid exploiting the reward model', 'Increase vocabulary', 'Lower temperature'], 1, 'Penalising drift limits reward hacking and keeps the language quality learned in earlier stages.'),
    ],
    refs: ['instructgpt-paper', 'christiano-rlhf', 'hf-rlhf-blog'],
  },
  {
    id: 'p6-3-dpo-fundamentals', minutes: 10, level: 'Intermediate',
    summary: 'Direct Preference Optimization (DPO) trains on preference pairs directly, with a simple classification-style loss, removing the separate reward model and reinforcement learning loop of RLHF.',
    keywords: ['dpo', 'direct preference optimization', 'preference tuning', 'reference model', 'beta', 'log probabilities', 'alignment'],
    goals: ['Explain what DPO replaces in RLHF', 'Compute the DPO loss from log-probabilities', 'Explain the role of the reference model and beta', 'Compare DPO with RLHF'],
    what: '**DPO** (Rafailov et al., 2023) uses the same preference pairs as RLHF: prompt, chosen response, rejected response. Instead of training a reward model and running RL, it updates the LLM directly. For each pair it compares how much the **policy** raised the log-probability of the chosen answer and lowered that of the rejected answer, relative to a frozen **reference model** (usually the SFT model). The loss is -log sigmoid(beta x margin), where **beta** controls how far the policy may move from the reference.',
    why: 'DPO is simpler, cheaper and more stable to run than PPO-based RLHF, so it became a popular way for teams and open-model builders to do preference tuning with libraries such as TRL.',
    analogy: 'Instead of hiring a food critic to score every dish and then coaching the chef to please the critic, you show the chef pairs of dishes with the judges\' pick and say: "make more like this one and less like that one, but keep your usual style."',
    steps: [
      S('Same data, fewer parts', 'COMPARE', 'RLHF needs a reward model and an RL loop. DPO needs only the policy and a frozen reference copy.', {
        ents: {
          t: tbl(0, 0, ['', 'RLHF (PPO)', 'DPO'], [['preference pairs', 'yes', 'yes'], ['separate reward model', 'yes', 'no'], ['sampling during training', 'yes', 'no'], ['models in memory', 'policy, reference, reward, value', 'policy, reference']], { title: 'RLHF vs DPO', cellC: { '1,2': 'g', '2,2': 'g', '3,2': 'g' } }),
        },
      }, { hud: [['Moving parts', 'fewer']] }),
      S('The margin', 'MARGIN', 'Margin = beta x [(policy - reference) on chosen - (policy - reference) on rejected], using log-probabilities of whole answers.', {
        ents: {
          t: null,
          m: mx(0, 0, [[-42, -40], [-38, -44]], { title: 'log-probabilities (chosen, rejected)', rowLabels: ['reference', 'policy after training'], colLabels: ['chosen', 'rejected'], dp: 0, cell: 70, hl: { '1,0': 'g', '1,1': 'r' } }),
        },
      }, { hud: [['beta', 0.1]] }),
      S('Loss falls as the gap grows', 'LOSS', 'Before training the policy equals the reference: margin 0, loss 0.693. After raising the chosen answer by 4 and lowering the rejected by 4: margin 0.1 x 8 = 0.8, loss 0.371.', {
        ents: {
          m: null,
          p: plot(0, 0, { w: 440, h: 230, xr: [-3, 3], yr: [0, 3.2], title: 'DPO loss = -log sigmoid(margin)', xl: 'margin', items: { c: curve(fn(x => Math.log(1 + Math.exp(-x)), -3, 3, 60), { c: 'o' }), d: pts([[0, 0.693, 'b'], [0.8, 0.371, 'g']], { r: 7 }) } }),
        },
      }, { hud: [['Before', '0.693'], ['After', '0.371', 'good']] }),
      S('beta and the reference', 'CONTROL', 'The reference model anchors training. A small beta lets the policy move further from it; a large beta keeps it close. Too much movement can hurt general quality.', {
        ents: {
          p: null,
          r: stk(...xy(-200, 40), ['reference (frozen)'], { label: 'SFT model', colors: ['slab'] }),
          o: stk(...xy(200, 40), ['policy (trained)'], { label: 'moves toward chosen answers', colors: ['green'] }),
        },
        links: { ro: ln('r', 'o', { label: 'distance limited by beta' }) },
      }, { hud: [['Typical beta', '0.1 (common default)']] }),
    ],
    examples: [
      'Preference-tuning an open SFT model on pairs where the chosen answer cites sources and the rejected one does not.',
      'Using TRL\'s DPO trainer with a dataset of prompt, chosen and rejected columns.',
      'Teams iterating on many DPO variants such as IPO, KTO and ORPO, which change the loss or data format.',
    ],
    code: { lang: 'python', title: 'compute the DPO loss', src: `
import math

def dpo_loss(pol_chosen, pol_rejected, ref_chosen, ref_rejected, beta=0.1):
    """DPO loss from sequence log-probabilities under the policy and a frozen reference."""
    margin = beta * ((pol_chosen - ref_chosen) - (pol_rejected - ref_rejected))
    return -math.log(1 / (1 + math.exp(-margin))), margin

# Log-probabilities of a whole answer (sums over its tokens)
ref_c, ref_r = -42.0, -40.0                     # reference model slightly prefers the rejected answer
for pol_c, pol_r in [(-42.0, -40.0), (-38.0, -44.0)]:
    loss, m = dpo_loss(pol_c, pol_r, ref_c, ref_r)
    print(f"policy chosen {pol_c}, rejected {pol_r}: margin {m:+.2f}, loss {loss:.3f}")`, caption: 'Output: margin +0.00 and loss 0.693 when the policy equals the reference, then margin +0.80 and loss 0.371 after the policy prefers the chosen answer.' },
    details: [
      'The DPO paper shows that the optimal policy of the KL-regularised RLHF objective can be written in closed form, which leads to this loss.',
      'Because DPO learns from a fixed dataset, data quality and coverage matter a lot; it does not explore new responses during training.',
      'Preference-tuning methods change quickly; check current library documentation for recommended settings.',
    ],
    myths: [
      ['"DPO needs no preference data."', 'It needs the same kind of chosen and rejected pairs as RLHF; it only removes the reward model and RL loop.'],
      ['"DPO always beats RLHF."', 'Results depend on data and setup. DPO is simpler; it is not guaranteed to be better.'],
    ],
    recap: ['DPO: preference pairs, no reward model, no RL loop.', 'Loss = -log sigmoid(beta x margin) against a frozen reference.', 'beta controls how far the policy moves.'],
    quiz: [
      Q('Which component does DPO remove compared with PPO-based RLHF?', ['Preference data', 'The separate reward model and RL sampling loop', 'The tokenizer', 'The reference model'], 1, 'DPO optimises the policy directly from preference pairs, so no reward model is trained and no online sampling is needed.'),
      Q('If the policy is identical to the reference model, what is the DPO loss?', ['0', 'About 0.693', '1', 'Infinite'], 1, 'The margin is zero, and -log sigmoid(0) = -log 0.5, which is about 0.693.'),
    ],
    refs: ['dpo-paper', 'trl-docs', 'hf-rlhf-blog'],
    status: 'evolving',
  },
  {
    id: 'p6-3-model-inference', minutes: 11, level: 'Intermediate',
    summary: 'Inference is running a trained model to produce output. For LLMs it has a fast parallel prefill phase and a slower token-by-token decode phase, and latency, throughput and cost depend on both.',
    keywords: ['inference', 'prefill', 'decode', 'time to first token', 'tokens per second', 'latency', 'throughput', 'batching', 'kv cache', 'streaming'],
    goals: ['Separate prefill and decode', 'Estimate reply latency', 'Explain why decode is memory-bandwidth bound', 'Know the main levers for faster, cheaper inference'],
    what: '**Inference** means using a trained model. An LLM request has two phases. **Prefill** processes the whole prompt in parallel and builds the KV cache; it sets **time to first token (TTFT)**. **Decode** generates one token per forward pass; its speed is **tokens per second**. During decode each step must read all the weights from GPU memory, so a single sequence is limited by **memory bandwidth**. Servers raise **throughput** by **batching** many requests so each weight read serves many sequences.',
    why: 'Users feel TTFT and tokens per second; your budget feels throughput. Understanding the two phases explains why streaming helps, why long prompts delay the first token, and why quantisation and batching matter so much in production.',
    analogy: 'A chef who reads the whole order at once (prefill), then plates the dish one item at a time (decode). Fetching ingredients from the far pantry for every item is the bottleneck, so a smart kitchen fetches for several orders in one trip (batching).',
    steps: [
      S('Two phases', 'PREFILL / DECODE', 'Prefill reads all prompt tokens in one parallel pass. Decode then produces tokens one after another, each using the KV cache.', {
        ents: {
          p: card(-230, 0, 'prefill', ['all prompt tokens at once', 'builds KV cache', 'sets time to first token'], { tone: 'blue' }),
          d: card(230, 0, 'decode', ['one token per pass', 'reads all weights each pass', 'sets tokens per second'], { tone: 'amber' }),
        },
        links: { pd: ln('p', 'd', { label: 'first token' }) },
      }, { hud: [['Parallel', 'prefill'], ['Sequential', 'decode']], events: [pk('pd', 'KV cache', { c: 'message' })] }),
      S('Reply latency', 'LATENCY', 'Latency = TTFT + output tokens x time per token. With TTFT 0.25 s and 40 tokens per second, a 200-token reply takes 0.25 + 200/40 = 5.25 s.', {
        ents: {
          p: null, d: null,
          b: bars(0, 0, [{ l: 'TTFT', v: 0.25, vl: '0.25 s', c: 'b' }, { l: '200 tokens decode', v: 5, vl: '5.00 s', c: 'o' }], { title: 'where the time goes', w: 380 }),
        },
      }, { hud: [['Total', '5.25 s']] }),
      S('Bandwidth sets the ceiling', 'BOUND', 'If every token reads all weights once, tokens per second for one sequence is at most bandwidth / model size. With 1,000 GB/s: 8B bf16 (16 GB) ~62.5, 8B int4 (4 GB) ~250, 70B bf16 (140 GB) ~7.1.', {
        ents: {
          b: bars(0, 0, [{ l: '8B bfloat16', v: 62.5, vl: '62.5', c: 'o' }, { l: '8B int4', v: 250, vl: '250', c: 'g' }, { l: '70B bfloat16', v: 7.1, vl: '7.1', c: 'r' }], { title: 'upper bound, tokens/s per sequence (1,000 GB/s)', w: 460 }),
        },
      }, { hud: [['Formula', 'bandwidth / bytes of weights']] }),
      S('Levers for speed and cost', 'LEVERS', 'Batching serves many users per weight read. Quantisation shrinks the bytes to read. Shorter outputs, prompt caching and streaming improve what users feel.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['lever', 'helps', 'trade-off'], [['continuous batching', 'throughput, cost', 'slight per-user slowdown'], ['quantisation', 'speed, memory', 'possible quality loss'], ['streaming', 'perceived latency', 'none for total time'], ['shorter outputs', 'latency, cost', 'less detail'], ['prompt caching', 'TTFT, cost', 'provider support needed']], { title: 'inference levers' }),
        },
      }, { hud: [['Serving engines', 'vLLM, TGI, SGLang']] }),
    ],
    examples: [
      'Streaming tokens to a chat UI so users see text after 0.3 s instead of waiting 5 s.',
      'Serving engines with continuous batching handling many concurrent users on one GPU.',
      'Running a 4-bit model locally for faster single-user generation.',
    ],
    code: { lang: 'python', title: 'back-of-envelope inference estimates', src: `
# Back-of-envelope decode speed: each new token reads all weights from GPU memory once
def max_tokens_per_second(n_params, bytes_per_param, bandwidth_gb_s):
    model_gb = n_params * bytes_per_param / 1e9
    return bandwidth_gb_s / model_gb

bandwidth = 1000            # GB/s, an illustrative GPU memory bandwidth
for name, n, b in [("8B bfloat16", 8e9, 2), ("8B int4", 8e9, 0.5), ("70B bfloat16", 70e9, 2)]:
    print(f"{name:13s} upper bound ~ {max_tokens_per_second(n, b, bandwidth):5.1f} tokens/s per sequence")

# Latency of one reply = time to first token (prefill) + tokens x time per token (decode)
ttft, per_token, n_out = 0.25, 1 / 40, 200
print(f"reply of {n_out} tokens: {ttft + n_out * per_token:.2f} s")`, caption: 'Output: upper bounds of 62.5, 250.0 and 7.1 tokens per second, then "reply of 200 tokens: 5.25 s". Real speeds are lower and depend on hardware and software.' },
    details: [
      'Prefill is compute-bound (lots of parallel matrix maths); decode of a single sequence is memory-bandwidth-bound.',
      'Speculative decoding uses a small draft model to propose several tokens that the large model checks in one pass, speeding up decode.',
      'Benchmarks of serving engines change quickly; measure on your own hardware and traffic.',
    ],
    myths: [
      ['"A faster GPU always means proportionally faster generation."', 'Decode speed tracks memory bandwidth more than raw compute for single requests.'],
      ['"Streaming makes the model faster."', 'Total time is the same; streaming only shows tokens as they are produced.'],
    ],
    recap: ['Prefill (parallel) sets TTFT; decode (sequential) sets tokens/s.', 'Decode is limited by memory bandwidth.', 'Batching, quantisation and streaming are the main levers.'],
    quiz: [
      Q('Which phase determines time to first token?', ['Decode', 'Prefill', 'Tokenisation only', 'Training'], 1, 'The prompt must be fully processed in prefill before the first output token can be produced.'),
      Q('TTFT is 0.5 s and decode runs at 50 tokens/s. How long does a 100-token reply take?', ['2.0 s', '2.5 s', '50 s', '0.5 s'], 1, '0.5 s for the first token plus 100 / 50 = 2 s of decoding gives about 2.5 seconds.'),
    ],
    refs: ['hf-generation', 'hf-transformers', 'pytorch-cuda'],
    status: 'evolving',
  },
  {
    id: 'p6-3-temperature-and-sampling', minutes: 9, level: 'Beginner',
    summary: 'Sampling chooses each next token from the model\'s probabilities. Temperature reshapes those probabilities: low values make output focused and repeatable, high values make it more varied and risky.',
    keywords: ['temperature', 'sampling', 'greedy decoding', 'randomness', 'determinism', 'seed', 'creativity'],
    goals: ['Explain greedy decoding vs sampling', 'Compute softmax with temperature', 'Pick a temperature for a task', 'Know why outputs vary between runs'],
    what: 'After the model produces logits, a **decoding** rule picks the next token. **Greedy** decoding always takes the most likely token. **Sampling** draws a token at random according to the probabilities. **Temperature** T divides the logits before softmax: T < 1 sharpens the distribution (more predictable), T > 1 flattens it (more diverse), and T approaching 0 behaves like greedy.',
    why: 'Temperature is the most common setting you will change in LLM APIs. Extraction and classification usually want low temperature; brainstorming and creative writing can use higher values. It also explains why the same prompt can give different answers.',
    analogy: 'A thermostat for adventurousness. Turn it down and the model orders its usual dish every time. Turn it up and it starts trying unusual items on the menu, some delightful, some strange.',
    steps: [
      S('From logits to a choice', 'DECODE', 'Five candidate tokens after "the server is". Greedy always picks "down". Sampling picks "down" 44% of the time at T = 1.', {
        ents: {
          b: bars(0, 0, [{ l: 'down', v: 0.44, vl: '0.44', c: 'g' }, { l: 'up', v: 0.24, vl: '0.24', c: 'b' }, { l: 'slow', v: 0.15, vl: '0.15', c: 'b' }, { l: 'back', v: 0.10, vl: '0.10', c: 'b' }, { l: 'fine', v: 0.07, vl: '0.07', c: 'b' }], { title: 'T = 1.0', w: 420, max: 0.7 }),
        },
      }, { hud: [['Greedy pick', 'down']] }),
      S('Low temperature: sharper', 'T = 0.5', 'Dividing logits by 0.5 doubles their gaps. "down" rises to 0.67 and rare tokens almost vanish.', {
        ents: {
          b: bars(0, 0, [{ l: 'down', v: 0.67, vl: '0.67', c: 'g' }, { l: 'up', v: 0.20, vl: '0.20', c: 'b' }, { l: 'slow', v: 0.07, vl: '0.07', c: 'b' }, { l: 'back', v: 0.03, vl: '0.03', c: 'b' }, { l: 'fine', v: 0.02, vl: '0.02', c: 'b' }], { title: 'T = 0.5', w: 420, max: 0.7 }),
        },
      }, { hud: [['Top token', '0.67']] }),
      S('High temperature: flatter', 'T = 2.0', 'Dividing by 2 halves the gaps. Probabilities spread out (0.31 down to 0.12), giving more variety and more chance of odd choices.', {
        ents: {
          b: bars(0, 0, [{ l: 'down', v: 0.31, vl: '0.31', c: 'g' }, { l: 'up', v: 0.23, vl: '0.23', c: 'b' }, { l: 'slow', v: 0.18, vl: '0.18', c: 'b' }, { l: 'back', v: 0.15, vl: '0.15', c: 'b' }, { l: 'fine', v: 0.12, vl: '0.12', c: 'b' }], { title: 'T = 2.0', w: 420, max: 0.7 }),
        },
      }, { hud: [['Top token', '0.31']] }),
      S('Choosing a setting', 'CHOOSE', 'Match temperature to the task and evaluate. Some APIs or models restrict or ignore the setting; check documentation.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['task', 'typical temperature'], [['extraction, classification, code fixes', '0 to 0.3'], ['general chat, explanations', 'around 0.5 to 1'], ['brainstorming, creative writing', '0.8 to 1.2']], { title: 'starting points (tune with evals)' }),
        },
      }, { hud: [['Repeatable output', 'low T (+ seed if offered)']] }),
    ],
    examples: [
      'Setting temperature 0 for a JSON extraction pipeline so results are consistent across runs.',
      'Generating 5 tagline ideas at temperature 1.0 to get variety.',
      'Self-consistency: sampling several reasoning paths at moderate temperature and taking the majority answer.',
    ],
    code: { lang: 'python', title: 'temperature and sampling', src: `
import numpy as np

tokens = ["down", "up", "slow", "back", "fine"]
logits = np.array([2.0, 1.4, 0.9, 0.5, 0.1])

def probs(logits, temperature):
    z = logits / temperature
    e = np.exp(z - z.max())
    return e / e.sum()

for t in (0.5, 1.0, 2.0):
    p = probs(logits, t)
    print(f"T={t}: " + "  ".join(f"{w} {v:.2f}" for w, v in zip(tokens, p)))
print("T=0 (greedy):", tokens[int(np.argmax(logits))])

rng = np.random.default_rng(0)
draws = rng.choice(tokens, size=1000, p=probs(logits, 1.0))
print({w: int((draws == w).sum()) for w in tokens})`, caption: 'Output: probabilities at T = 0.5, 1.0 and 2.0, the greedy pick "down", then counts from 1,000 samples at T = 1.0 (420 down, 248 up, 163 slow, 103 back, 66 fine).' },
    details: [
      'Even at temperature 0, outputs can vary slightly across runs on some serving stacks because of non-deterministic GPU arithmetic and batching.',
      'Temperature does not add knowledge; high values just make less likely tokens more frequent.',
      'Temperature is usually combined with top-k or top-p filtering, covered in the next lesson.',
    ],
    myths: [
      ['"Temperature 0 guarantees correct answers."', 'It makes output more repeatable, not more accurate. A wrong most-likely answer stays wrong.'],
      ['"Higher temperature makes the model smarter or more creative in a deep sense."', 'It only flattens the probabilities, increasing variety and errors together.'],
    ],
    recap: ['Greedy = always the top token; sampling = draw by probability.', 'Temperature divides logits: low sharpens, high flattens.', 'Low for precise tasks, higher for variety.'],
    quiz: [
      Q('What does a temperature below 1 do to the distribution?', ['Flattens it', 'Sharpens it toward the top tokens', 'Removes the top token', 'Nothing'], 1, 'Dividing logits by a number below 1 widens the gaps between them, so softmax concentrates more probability on the top tokens.'),
      Q('Which temperature suits invoice field extraction best?', ['0 to 0.3', '1.5', '2.0', 'It does not matter'], 0, 'Extraction needs consistent, precise output, so a low temperature that favours the most likely tokens is the usual choice.'),
    ],
    refs: ['hf-generation', 'nucleus-paper', 'd2l-rnn'],
  },
  {
    id: 'p6-3-top-k-and-top-p-sampling', minutes: 9, level: 'Intermediate',
    summary: 'Top-k sampling keeps only the k most likely tokens; top-p (nucleus) sampling keeps the smallest set whose probabilities add up to p. Both cut off the unreliable tail before sampling.',
    keywords: ['top-k sampling', 'top-p sampling', 'nucleus sampling', 'truncation sampling', 'renormalization', 'min-p', 'decoding strategies'],
    goals: ['Apply top-k filtering', 'Apply top-p filtering', 'Explain renormalisation', 'Choose between them'],
    what: 'Pure sampling can occasionally pick a very unlikely, nonsensical token from the long tail. **Top-k** keeps the k highest-probability tokens and discards the rest. **Top-p** (nucleus sampling, Holtzman et al., 2019) sorts tokens by probability and keeps the smallest set whose cumulative probability reaches p. In both cases the kept probabilities are **renormalised** to sum to 1, then a token is sampled. Top-p adapts: it keeps few tokens when the model is confident and more when it is unsure.',
    why: 'These settings appear in nearly every generation API and library. Understanding them helps you avoid both repetitive, bland text and incoherent text, and debug odd outputs.',
    analogy: 'Choosing a restaurant. Top-k: only consider the 3 best-rated places, always. Top-p: consider the best places until together they make up 90% of good reviews, which might be 2 places in a small town or 10 in a big city.',
    steps: [
      S('The full distribution', 'TAIL', 'Six candidates. "purple" has only 3% probability and makes no sense after "the server is", but plain sampling would still pick it 3 times in 100.', {
        ents: {
          b: bars(0, 0, [{ l: 'down', v: 0.40, vl: '0.40', c: 'g' }, { l: 'up', v: 0.25, vl: '0.25', c: 'g' }, { l: 'slow', v: 0.15, vl: '0.15', c: 'g' }, { l: 'back', v: 0.10, vl: '0.10', c: 'b' }, { l: 'fine', v: 0.07, vl: '0.07', c: 'b' }, { l: 'purple', v: 0.03, vl: '0.03', c: 'r' }], { title: 'P(next | "the server is")', w: 480, max: 0.5 }),
        },
      }, { hud: [['Tail risk', '3% "purple"', 'bad']] }),
      S('Top-k with k = 3', 'TOP-K', 'Keep the 3 most likely tokens (total 0.80), drop the rest, and divide by 0.80: down 0.50, up 0.312, slow 0.187.', {
        ents: {
          b: bars(0, 0, [{ l: 'down', v: 0.5, vl: '0.500', c: 'g' }, { l: 'up', v: 0.3125, vl: '0.312', c: 'g' }, { l: 'slow', v: 0.1875, vl: '0.187', c: 'g' }, { l: 'back', v: 0, vl: '0', c: 's' }, { l: 'fine', v: 0, vl: '0', c: 's' }, { l: 'purple', v: 0, vl: '0', c: 's' }], { title: 'after top-k (k = 3), renormalised', w: 480, max: 0.5 }),
        },
      }, { hud: [['Kept', 3]] }),
      S('Top-p with p = 0.9', 'TOP-P', 'Add probabilities from the top: 0.40, 0.65, 0.80, 0.90. Four tokens reach 0.9, so keep them and divide by 0.90: down 0.444, up 0.278, slow 0.167, back 0.111.', {
        ents: {
          b: bars(0, 0, [{ l: 'down', v: 0.444, vl: '0.444', c: 'g' }, { l: 'up', v: 0.278, vl: '0.278', c: 'g' }, { l: 'slow', v: 0.167, vl: '0.167', c: 'g' }, { l: 'back', v: 0.111, vl: '0.111', c: 'g' }, { l: 'fine', v: 0, vl: '0', c: 's' }, { l: 'purple', v: 0, vl: '0', c: 's' }], { title: 'after top-p (p = 0.9), renormalised', w: 480, max: 0.5 }),
        },
      }, { hud: [['Kept', 4], ['Cumulative', '0.90']] }),
      S('Adaptive vs fixed', 'COMPARE', 'Top-p keeps fewer tokens when the model is confident and more when it is unsure; top-k always keeps k. Both are usually combined with temperature.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['', 'top-k', 'top-p'], [['kept set size', 'always k', 'adapts to confidence'], ['confident step (top token 0.95)', 'keeps k anyway', 'keeps 1 token'], ['uncertain step (flat)', 'may cut good options', 'keeps many'], ['common settings', 'k = 40 to 50', 'p = 0.9 to 0.95']], { title: 'top-k vs top-p' }),
        },
      }, { hud: [['Usual default', 'top-p ~0.9 to 1.0']] }),
    ],
    examples: [
      'Story generation with temperature 0.8 and top-p 0.95 for varied but coherent text.',
      'Setting top-k to 1, which is equivalent to greedy decoding.',
      'Newer filters such as min-p keep tokens above a fraction of the top token\'s probability.',
    ],
    code: { lang: 'python', title: 'top-k and top-p filtering', src: `
import numpy as np

tokens = np.array(["down", "up", "slow", "back", "fine", "purple"])
p = np.array([0.40, 0.25, 0.15, 0.10, 0.07, 0.03])

def top_k(p, k):
    keep = np.argsort(p)[::-1][:k]
    q = np.zeros_like(p); q[keep] = p[keep]
    return q / q.sum()

def top_p(p, threshold):
    order = np.argsort(p)[::-1]
    cum = np.cumsum(p[order])
    n = int(np.searchsorted(cum, threshold) + 1)   # smallest set whose mass reaches the threshold
    q = np.zeros_like(p); q[order[:n]] = p[order[:n]]
    return q / q.sum()

for name, q in [("top-k k=3", top_k(p, 3)), ("top-p p=0.9", top_p(p, 0.9))]:
    kept = {str(t): round(float(v), 3) for t, v in zip(tokens, q) if v > 0}
    print(f"{name}: {kept}")`, caption: 'Output: top-k keeps down 0.5, up 0.312, slow 0.187; top-p keeps down 0.444, up 0.278, slow 0.167, back 0.111.' },
    details: [
      'Holtzman et al. showed that maximisation-based decoding (greedy or beam search) often produces repetitive, bland text, and that nucleus sampling gave more human-like text.',
      'Some APIs recommend changing either temperature or top-p, not both, because their effects overlap.',
      'Repetition and frequency penalties are separate settings that lower the scores of tokens already used.',
    ],
    myths: [
      ['"Top-p = 0.9 keeps 90% of the tokens."', 'It keeps the smallest set of tokens whose probabilities sum to 0.9, often only a handful.'],
      ['"Filtering changes the order of preferences."', 'Kept tokens keep their relative ratios; only the tail is removed and the rest renormalised.'],
    ],
    recap: ['Top-k: keep the k most likely tokens.', 'Top-p: keep the smallest set reaching probability p.', 'Renormalise, then sample.'],
    quiz: [
      Q('Probabilities are 0.6, 0.3, 0.05, 0.05. With top-p = 0.85, how many tokens are kept?', ['1', '2', '3', '4'], 1, 'Cumulative sums are 0.6 then 0.9; two tokens already reach 0.85, so only those two are kept.'),
      Q('What is top-k sampling with k = 1 equivalent to?', ['Pure sampling', 'Greedy decoding', 'Top-p = 1', 'Beam search with 5 beams'], 1, 'Keeping only the single most likely token leaves nothing to sample between, so it always picks the top token.'),
    ],
    refs: ['nucleus-paper', 'hf-generation'],
  },
  {
    id: 'p6-3-hallucinations-and-their-causes', minutes: 11, level: 'Intermediate',
    summary: 'A hallucination is fluent output that is false or unsupported by the given sources. It follows from how LLMs are trained and decode, and is reduced, not eliminated, by grounding, verification and good evaluation.',
    keywords: ['hallucination', 'confabulation', 'factuality', 'grounding', 'faithfulness', 'citations', 'verification', 'knowledge cutoff'],
    goals: ['Define intrinsic and extrinsic hallucinations', 'Explain why LLMs hallucinate', 'Detect simple unsupported claims', 'Apply mitigation strategies'],
    what: 'A **hallucination** is model output that sounds plausible but is wrong or not supported. It can **contradict the source** you provided (unfaithful) or **invent facts** that no source supports (fabricated). Causes include: next-token training rewards plausible text, not verified truth; gaps or errors in training data; the **knowledge cut-off**; sampling picking less likely tokens; vague prompts; and training that rewards confident answers over admitting uncertainty.',
    why: 'Hallucinations are the main trust risk in LLM products: invented policy terms, fake citations, wrong numbers. You cannot prompt them away completely, so systems need grounding, checks and evaluation built in.',
    analogy: 'A confident student in an oral exam who never says "I don\'t know". When they remember, they are right; when they do not, they produce an answer that sounds just as sure.',
    steps: [
      S('Two kinds', 'TYPES', 'Unfaithful output contradicts the given context. Fabricated output adds claims from nowhere, like a citation that does not exist.', {
        ents: {
          s: card(-230, -60, 'source given', ['Annual plans: cancel within 30 days'], { tone: 'paper' }),
          a: card(230, -60, 'unfaithful', ['"Monthly plans: cancel within 14 days"'], { tone: 'red' }),
          b: card(230, 80, 'fabricated', ['"See Smith (2021), p. 4" (no such source)'], { tone: 'red' }),
        },
        links: { sa: ln('s', 'a', { label: 'contradicts' }) },
      }, { hud: [['Both look', 'fluent and confident']] }),
      S('Why it happens', 'CAUSES', 'The model is trained to produce likely text. When it lacks the fact, a plausible-sounding guess is still the most likely continuation.', {
        ents: {
          s: null, a: null, b: null,
          t: tbl(0, 0, ['cause', 'example'], [['objective rewards plausibility', 'invents a realistic-looking citation'], ['missing or stale knowledge', 'asks about events after cut-off'], ['sampling randomness', 'a rare wrong token derails the answer'], ['ambiguous prompt or bad context', 'retrieved the wrong policy page'], ['pressure to answer', 'never says "I don\'t know"']], { title: 'common causes' }),
        },
      }, { hud: [['Root cause', 'likely != true']] }),
      S('Catch unsupported claims', 'CHECK', 'A simple check compares numbers in the answer with the source. "14" never appears in the source, so that sentence is flagged.', {
        ents: {
          t: null,
          src: card(-240, -40, 'source', ['5 business days', '30 days, annual plans'], { tone: 'paper' }),
          ans: card(0, 80, 'answer', ['5 business days (ok)', '14 days, monthly plans (flag)'], { tone: 'amber' }),
          r: card(250, -40, 'checker', ['UNSUPPORTED [14]'], { tone: 'red' }),
        },
        links: { sa: ln('src', 'ans'), ar: ln('ans', 'r') },
      }, { hud: [['Flags', 1]], events: [pk('ar', 'sentences', { c: 'request' }), pulse('r')] }),
      S('Mitigation layers', 'MITIGATE', 'No single fix works. Combine grounding, instructions that permit "I don\'t know", citations, automatic checks and human review for high-stakes output.', {
        ents: {
          src: null, ans: null, r: null,
          s: stk(...xy(0, 40), ['retrieve trusted sources (RAG)', 'instruct: answer only from sources', 'require citations', 'automatic checks', 'evals + human review'], { label: 'defence in depth', colors: ['blue', 'green', 'teal', 'orange', 'purple'] }),
        },
      }, { hud: [['Goal', 'reduce and detect']] }),
    ],
    examples: [
      'A support bot quoting a refund period that differs from the policy document it was given.',
      'Legal filings that cited court cases which did not exist, generated by a chatbot and not checked.',
      'A RAG system that adds a citation check before showing answers to customers.',
    ],
    code: { lang: 'python', title: 'flag numbers the source does not support', src: `
import re

source = ("Refunds are issued within 5 business days. "
          "Annual plans can be cancelled within 30 days for a full refund.")
answer = ("Refunds are issued within 5 business days. "
          "Monthly plans can be cancelled within 14 days for a full refund.")

def unsupported_numbers(answer, source):
    """Flag numbers in the answer that never appear in the source: a cheap hallucination check."""
    src_nums = set(re.findall(r"\\d+", source))
    flags = []
    for sentence in re.split(r"(?<=\\.)\\s+", answer):
        missing = [n for n in re.findall(r"\\d+", sentence) if n not in src_nums]
        if missing:
            flags.append((sentence, missing))
    return flags

for sentence, nums in unsupported_numbers(answer, source):
    print(f"UNSUPPORTED {nums}: {sentence}")`, caption: 'Output: UNSUPPORTED [\'14\']: Monthly plans can be cancelled within 14 days for a full refund. This catches only one narrow kind of error; real systems combine several checks.' },
    details: [
      'Surveys of the topic (for example Huang et al., 2023) group causes into data, training and inference stages.',
      'LLM-as-judge and natural language inference models can check whether each claim is supported by the context, with their own error rates.',
      'Measuring hallucination rate on a fixed evaluation set lets you see whether prompt or model changes help.',
    ],
    myths: [
      ['"Bigger or newer models do not hallucinate."', 'Rates vary by model and task, but all current LLMs can produce confident false statements.'],
      ['"RAG eliminates hallucinations."', 'Grounding helps a lot, but models can still misread, mix up or go beyond the retrieved text.'],
    ],
    recap: ['Hallucination = fluent but false or unsupported output.', 'Caused by plausibility-based training, gaps, sampling and bad context.', 'Mitigate with grounding, citations, checks and evals.'],
    quiz: [
      Q('Which is the best description of why LLMs hallucinate?', ['They are programmed to lie', 'They generate likely text, which is not always true text', 'They lack a tokenizer', 'Temperature is always too high'], 1, 'Training rewards plausible continuations; when the model lacks the fact, a fluent guess can still be the most likely output.'),
      Q('Your bot answers from retrieved policy text but still invents details. What helps most?', ['Raise temperature', 'Instruct it to answer only from the sources, require citations and check claims', 'Remove the system prompt', 'Use more random seeds'], 1, 'Grounding instructions, citations and automated support checks together reduce and catch unsupported statements.'),
    ],
    refs: ['hallucination-survey', 'lost-in-middle', 'instructgpt-paper'],
  },
];
