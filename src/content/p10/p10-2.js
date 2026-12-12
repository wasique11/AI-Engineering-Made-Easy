// Phase 10, section 2: Fine-Tuning Methods
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, gpu, mx, plot, curve, pts, label, hl } from '../../engine/kit.js';

export default [
  {
    id: 'p10-2-supervised-fine-tuning-sft', minutes: 10, level: 'Intermediate',
    summary: 'Supervised fine-tuning (SFT) trains a model on example conversations with the ideal response. The loss is usually computed only on the response tokens, so the model learns to answer rather than to repeat prompts.',
    keywords: ['supervised fine-tuning', 'sft', 'next-token loss', 'loss masking', 'chat template', 'epochs'],
    goals: ['Describe what SFT trains on', 'Explain next-token loss on response tokens', 'Mask prompt tokens with an ignore label', 'Know the key training settings'],
    what: '**Supervised fine-tuning** shows the model pairs of input and ideal output, written in the base model\'s **chat template**. Training uses the usual **next-token loss**: at each position the model predicts the next token. A common choice is **loss masking**: prompt tokens get the label -100, which PyTorch\'s cross-entropy ignores, so only the **assistant\'s tokens** count. Key settings are the **learning rate** (small, to avoid damaging the base model), the number of **epochs** (often 1 to 3), and the batch size.',
    why: 'SFT is the most common way to teach a model a task or format, and it is the first stage for most instruction-tuned and chat models.',
    analogy: 'A trainee watching worked examples where only their own replies are graded, not the customer\'s questions.',
    steps: [
      S('A training example', 'EXAMPLE', 'One conversation: the user question, then the ideal assistant answer, joined with special tokens from the chat template.', {
        ents: {
          k: toks(0, 0, [{ t: '<user>', c: 's' }, { t: 'reset', c: 'b' }, { t: 'password', c: 'b' }, { t: '?', c: 'b' }, { t: '<assistant>', c: 's' }, { t: 'Open', c: 'g' }, { t: 'Settings', c: 'g' }, { t: '.', c: 'g' }, { t: '<end>', c: 'g' }], { title: 'tokens' }),
        },
      }, { hud: [['Tokens', '9']] }),
      S('Mask the prompt', 'MASK', 'Positions that would predict prompt tokens get the label -100. Only the 4 answer tokens count toward the loss.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['predicts', 'label'], [['reset', '-100'], ['password', '-100'], ['?', '-100'], ['<assistant>', '-100'], ['Open', '5'], ['Settings', '6'], ['.', '7'], ['<end>', '8']], { title: 'labels', hl: { r: 4 } }),
        },
      }, { hud: [['Counted', '4 of 8']] }),
      S('Train with a small learning rate', 'TRAIN', 'Batches of masked examples go through the model; gradients from the answer tokens update the weights slightly.', {
        ents: {
          t: null,
          d: doc(...xy(-280, 0), { label: 'SFT data', color: 'orange' }),
          m: bot(...xy(0, 0), { label: 'model', color: 'purple' }),
          g: gpu(...xy(260, 0), { label: 'optimizer', color: 'dark' }),
        },
        links: { dm: ln('d', 'm', { label: 'batches' }), mg: ln('m', 'g', { label: 'loss' }) },
      }, { hud: [['Epochs', '1 to 3'], ['LR', 'small']], events: [pk('dm', 'examples', { c: 'message' }), pk('mg', 'gradients', { c: 'request' })] }),
      S('Watch validation', 'CHECK', 'Validation loss and task evals after each epoch show when to stop, before the model overfits the examples.', {
        ents: {
          d: null, m: null, g: null,
          c: card(0, 0, 'after each epoch', ['validation loss on held-out chats', 'task eval pass rate', 'sample outputs read by a person'], { tone: 'blue' }),
        },
      }, { hud: [['Stop when', 'val stops improving']] }),
    ],
    examples: [
      'Training on 3,000 approved support replies so the model answers in house style.',
      'SFT on question and SQL pairs so a model writes queries for one database schema.',
      'The first stage of building a chat model from a base model, before preference tuning.',
    ],
    code: { lang: 'python', title: 'loss on answer tokens only', src: `
# Supervised fine-tuning: compute the loss only on the assistant's tokens, not on the prompt.
import torch, torch.nn.functional as F
torch.manual_seed(0)
tokens = ["<user>", "reset", "password", "?", "<assistant>", "Open", "Settings", ".", "<end>"]
ids = torch.arange(len(tokens))
is_answer = torch.tensor([0, 0, 0, 0, 0, 1, 1, 1, 1], dtype=torch.bool)

# Next-token setup: position t predicts token t+1. Labels for prompt tokens are set to -100 (ignored).
labels = ids[1:].clone()
labels[~is_answer[1:]] = -100
logits = torch.randn(len(tokens) - 1, len(tokens))       # stand-in for model output

full = F.cross_entropy(logits, ids[1:])
masked = F.cross_entropy(logits, labels, ignore_index=-100)
print("labels:", labels.tolist())
print(f"tokens used in loss: {(labels != -100).sum().item()} of {len(labels)}")
print(f"loss on all tokens {full:.3f}   loss on answer tokens only {masked:.3f}")`, caption: 'Output: labels with -100 for the prompt, 4 of 8 positions used, loss 2.927 on all tokens vs 2.480 on answer tokens only. Random logits stand in for a model\'s output; ignore_index=-100 is PyTorch\'s standard way to skip positions.' },
    details: [
      'Use the exact chat template of the base model. A mismatch between training and serving format hurts quality.',
      'Libraries such as TRL provide SFT trainers that handle templates and masking for you; check their current options.',
      'Some teams train on the full sequence instead of masking. Masking is the common default for chat data.',
    ],
    myths: [
      ['"SFT teaches the model to copy prompts."', 'With masking, the loss only rewards producing the response.'],
      ['"More epochs give a better model."', 'Too many passes over a small dataset cause overfitting and forgetting.'],
    ],
    recap: ['SFT trains on ideal responses with next-token loss.', 'Mask prompt tokens with -100.', 'Small learning rate, few epochs, watch validation.'],
    quiz: [
      Q('What does label -100 do in PyTorch cross-entropy by default?', ['Doubles the loss', 'Marks the position to be ignored', 'Ends the sequence', 'Sets the learning rate'], 1, 'cross_entropy ignores targets equal to ignore_index, which defaults to -100.'),
      Q('Why use a small learning rate in SFT?', ['To train faster', 'To adapt without destroying what the base model learned', 'Because GPUs require it', 'To reduce the dataset size'], 1, 'Large updates can damage general abilities learned in pretraining.'),
    ],
    refs: ['hf-trl-sft', 'instructgpt-paper', 'hf-chat-templates', 'pytorch-nn'],
  },
  {
    id: 'p10-2-parameter-efficient-fine-tuning-peft', minutes: 9, level: 'Intermediate',
    summary: 'Parameter-efficient fine-tuning (PEFT) freezes the base model and trains only a small number of new or selected parameters, cutting memory and storage while often matching full fine-tuning on narrow tasks.',
    keywords: ['peft', 'parameter-efficient', 'frozen weights', 'trainable parameters', 'lora', 'adapters'],
    goals: ['Explain the idea of freezing the base model', 'Count trainable parameters', 'Name the main PEFT families', 'Know the storage and serving benefits'],
    what: '**Full fine-tuning** updates every weight, so it needs memory for all gradients and optimizer states, and produces a full copy of the model per task. **PEFT** methods **freeze** the base weights and train a small set: low-rank updates (**LoRA**), small inserted layers (**adapters**), learned soft prompt vectors (**prompt** or **prefix tuning**), or only a new output **head**. Often well under 1% of parameters are trained. Each task then needs only a small file, and one base model can serve many tasks.',
    why: 'PEFT makes fine-tuning possible on a single GPU instead of a cluster, and it makes storing and serving many task-specific variants of one model cheap.',
    analogy: 'Instead of rewriting a whole textbook for each class, you add a few pages of class-specific notes and keep the book the same.',
    steps: [
      S('Full fine-tuning', 'FULL', 'Every weight is trainable, so gradients and optimizer state exist for all 12.6 million parameters in this small example model.', {
        ents: {
          m: blk(...xy(0, 0), { label: 'all layers trainable', color: 'orange' }),
        },
      }, { hud: [['Trainable', '12,598,272']] }),
      S('Freeze and add', 'FREEZE', 'The base is frozen. Only a small new part is trained: here, a 4-class output head.', {
        ents: {
          m: blk(...xy(-120, 0), { label: 'frozen base', color: 'slab' }),
          h: blk(...xy(200, 0), { label: 'new head', color: 'green' }),
        },
        links: { mh: ln('m', 'h') },
      }, { hud: [['Trainable', '2,052']], events: [pk('mh', 'features', { c: 'message' })] }),
      S('Tiny fraction trained', 'RATIO', 'Only 0.016% of the parameters are trained. Optimizer memory and saved files shrink accordingly.', {
        ents: {
          m: null, h: null,
          b: bars(0, 0, [{ l: 'full fine-tuning', v: 100, vl: '100%', c: 'o' }, { l: 'frozen base + head', v: 0.016, vl: '0.016%', c: 'g' }], { title: 'share of parameters trained', max: 100 }),
        },
      }, { hud: [['Ratio', '0.016%']] }),
      S('PEFT families', 'METHODS', 'Different PEFT methods add trainable parameters in different places.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['method', 'what is trained'], [['LoRA', 'low-rank updates to weight matrices'], ['adapters', 'small bottleneck layers between blocks'], ['prompt / prefix tuning', 'learned vectors added to the input'], ['head only', 'a new output layer']], { title: 'main families' }),
        },
      }, { hud: [['Most used', 'LoRA']] }),
    ],
    examples: [
      'Training a LoRA for each of 20 customers and swapping them on one shared base model.',
      'Fine-tuning a 7B model on one consumer GPU with LoRA.',
      'Shipping a 30 MB adapter file instead of a 14 GB model copy.',
    ],
    code: { lang: 'python', title: 'counting trainable parameters', src: `
# Parameter-efficient fine-tuning: freeze the base model and train only a small number of new weights.
import torch.nn as nn
base = nn.Sequential(*[nn.Sequential(nn.Linear(512, 2048), nn.GELU(), nn.Linear(2048, 512)) for _ in range(6)])
count = lambda m, only_trainable=False: sum(p.numel() for p in m.parameters() if p.requires_grad or not only_trainable)
print(f"full fine-tuning trains {count(base):,} parameters")

for p in base.parameters():
    p.requires_grad = False                       # base weights stay fixed
head = nn.Linear(512, 4)                          # small new trainable part
model = nn.Sequential(base, head)
t = count(model, only_trainable=True)
print(f"PEFT (frozen base + head) trains {t:,} parameters = {100 * t / count(model):.3f}% of the model")`, caption: 'Output: full fine-tuning trains 12,598,272 parameters; frozen base plus head trains 2,052, which is 0.016%. A stack of linear layers stands in for a transformer.' },
    details: [
      'PEFT reduces optimizer and gradient memory, but the frozen weights and activations still need memory during training.',
      'The Hugging Face PEFT library implements LoRA, prompt tuning and other methods for many model types.',
      'On hard tasks or very different domains, full fine-tuning can still win. Compare on your eval set.',
    ],
    myths: [
      ['"PEFT is always worse than full fine-tuning."', 'On many narrow tasks PEFT methods reach similar quality at much lower cost.'],
      ['"PEFT makes inference slower."', 'Some methods, like LoRA, can be merged into the base weights so inference cost is unchanged.'],
    ],
    recap: ['Freeze the base, train a small part.', 'Often under 1% of parameters.', 'Cheap to store and swap per task.'],
    quiz: [
      Q('What is the main idea of PEFT?', ['Train every weight faster', 'Freeze the base model and train a small number of parameters', 'Remove layers from the model', 'Train only the tokenizer'], 1, 'PEFT keeps base weights fixed and trains a small set of new or selected parameters.'),
      Q('Why is PEFT good for serving many tasks?', ['Each task needs a full model copy', 'Each task needs only a small file on top of one shared base', 'It removes the need for evaluation', 'It increases context length'], 1, 'Small per-task weights can be swapped on one base model.'),
    ],
    refs: ['hf-peft', 'lora-paper', 'adapters-paper', 'prompt-tuning-paper'],
  },
  {
    id: 'p10-2-lora', minutes: 11, level: 'Advanced',
    summary: 'LoRA freezes a weight matrix W and learns a low-rank update B times A, scaled by alpha over r. B starts at zero so training begins from the base model, and after training the update can be merged into W.',
    keywords: ['lora', 'low-rank adaptation', 'rank', 'alpha', 'merge weights', 'target modules'],
    goals: ['Write the LoRA forward pass', 'Explain rank r and scaling alpha / r', 'See why B starts at zero', 'Merge LoRA weights for serving'],
    what: '**LoRA** (Low-Rank Adaptation) keeps a layer\'s weight **W** frozen and adds a trainable update **B A**, where A has shape r by d_in and B has shape d_out by r, with a small **rank r** (such as 8). The layer computes W x + (alpha / r) B A x. **B is initialized to zero**, so at the start the layer gives exactly the base output. Only A and B are trained, often a few percent or less of the layer\'s size. After training, the update can be **merged**: W\' = W + (alpha / r) B A, so serving costs nothing extra.',
    why: 'LoRA is the most widely used PEFT method because it is simple, memory-efficient and can be merged away at inference time.',
    analogy: 'Instead of repainting a whole mural, you paint a thin transparent overlay. You can keep it separate, or bond it to the wall when you are happy with it.',
    steps: [
      S('Frozen W plus a side path', 'SHAPE', 'Input x goes through frozen W as usual. A side path multiplies by A (down to r) then B (back up), and adds the result.', {
        ents: {
          x: blk(...xy(-320, 0), { label: 'x (1024)', color: 'blue' }),
          w: blk(...xy(0, -110), { label: 'W frozen 1024x1024', color: 'slab' }),
          a: blk(...xy(-60, 110), { label: 'A: 8x1024', color: 'orange' }),
          b: blk(...xy(140, 110), { label: 'B: 1024x8', color: 'orange' }),
          y: blk(...xy(320, 0), { label: 'y', color: 'green' }),
        },
        links: { xw: ln('x', 'w'), xa: ln('x', 'a'), ab: ln('a', 'b', { label: 'r = 8' }), wy: ln('w', 'y'), by: ln('b', 'y', { label: 'x alpha/r' }) },
      }, { hud: [['Rank', '8'], ['Alpha', '16']], events: [pk('xw', 'x', { c: 'message' }), pk('xa', 'x', { c: 'request' })] }),
      S('Start equal to the base', 'INIT', 'B starts at zero, so B A x is zero and the LoRA layer output equals the base output exactly at step 0.', {
        ents: {
          x: null, w: null, a: null, b: null, y: null,
          c: card(0, 0, 'at initialization', ['A: small random values', 'B: all zeros', 'lora(x) == base(x): True'], { tone: 'green' }),
        },
      }, { hud: [['Output change', '0']] }),
      S('Few trainable weights', 'COUNT', 'A and B together hold 16,384 values versus 1,048,576 in W: 1.6% of the layer.', {
        ents: {
          c: null,
          b2: bars(0, 0, [{ l: 'W (frozen)', v: 1048576, vl: '1,048,576', c: 's' }, { l: 'A + B (trained)', v: 16384, vl: '16,384', c: 'o' }], { title: 'parameters in one layer', max: 1048576 }),
        },
      }, { hud: [['Share', '1.6%']] }),
      S('Merge for serving', 'MERGE', 'After training, W plus (alpha / r) B A is computed once. The merged layer gives the same outputs with no extra cost.', {
        ents: {
          b2: null,
          k: toks(0, 0, [{ t: 'W', c: 's' }, { t: '+', c: 'k' }, { t: '(alpha/r) B A', c: 'o' }, { t: '=', c: 'k' }, { t: 'W merged', c: 'g' }], { title: 'merge' }),
        },
      }, { hud: [['Match', 'True']] }),
    ],
    examples: [
      'Applying LoRA with r = 16 to the attention projection matrices of a 7B model.',
      'Keeping separate LoRA files per customer and loading the right one per request.',
      'Merging the final LoRA into the base model before exporting for a serving engine.',
    ],
    code: { lang: 'python', title: 'a LoRA layer from scratch', src: `
# LoRA: keep W frozen and learn a low-rank update B @ A, scaled by alpha / r.
import torch, torch.nn as nn
torch.manual_seed(0)
class LoRALinear(nn.Module):
    def __init__(self, base, r=4, alpha=8):
        super().__init__()
        self.base, self.scale = base, alpha / r
        for p in base.parameters(): p.requires_grad = False
        self.A = nn.Parameter(torch.randn(r, base.in_features) * 0.01)
        self.B = nn.Parameter(torch.zeros(base.out_features, r))     # zero, so training starts from the base model
    def forward(self, x):
        return self.base(x) + (x @ self.A.T @ self.B.T) * self.scale

base = nn.Linear(1024, 1024)
lora = LoRALinear(base, r=8, alpha=16)
x = torch.randn(3, 1024)
print("same output as base at start:", torch.allclose(lora(x), base(x)))
trainable = lora.A.numel() + lora.B.numel()
print(f"trainable: {trainable:,} vs full layer {base.weight.numel():,} ({100 * trainable / base.weight.numel():.1f}%)")

# Train briefly toward a target, then merge the update into one weight matrix for serving.
target = torch.randn(3, 1024)
opt = torch.optim.Adam([lora.A, lora.B], lr=1e-2)
for _ in range(50):
    opt.zero_grad(); ((lora(x) - target) ** 2).mean().backward(); opt.step()
merged = nn.Linear(1024, 1024)
with torch.no_grad():
    merged.weight.copy_(base.weight + lora.scale * lora.B @ lora.A); merged.bias.copy_(base.bias)
print("merged layer matches LoRA layer:", torch.allclose(merged(x), lora(x), atol=1e-5))`, caption: 'Output: same output as base at start True; 16,384 trainable vs 1,048,576 (1.6%); merged layer matches the LoRA layer True. A plain PyTorch implementation for learning; libraries like PEFT handle target modules and saving.' },
    details: [
      'Common choices are r between 4 and 64 and alpha equal to r or twice r. Tune them on your eval set.',
      'Which layers get LoRA (the target modules) matters. Applying it to attention and MLP projections is common.',
      'Unmerged LoRA weights can be swapped per request; merged weights are faster but fixed.',
    ],
    myths: [
      ['"LoRA changes the base model file."', 'The base stays frozen; LoRA weights are stored separately unless you choose to merge.'],
      ['"Higher rank is always better."', 'Higher rank adds capacity and memory; past a point it gives little or no gain on narrow tasks.'],
    ],
    recap: ['y = W x + (alpha / r) B A x.', 'B starts at zero, W stays frozen.', 'Merge for zero-overhead serving.'],
    quiz: [
      Q('Why is B initialized to zero in LoRA?', ['To save memory', 'So the layer starts exactly equal to the base model', 'Because A must be zero too', 'To make training random'], 1, 'With B = 0, the update B A x is zero, so training begins from the base behaviour.'),
      Q('What does merging LoRA weights achieve?', ['Raises the rank', 'Folds the update into W so inference has no extra cost', 'Deletes the base model', 'Quantizes the model'], 1, 'W + (alpha / r) B A becomes one matrix with identical outputs.'),
    ],
    refs: ['lora-paper', 'hf-peft', 'pytorch-buildmodel', 'qlora-paper'],
  },
  {
    id: 'p10-2-qlora', minutes: 10, level: 'Advanced',
    summary: 'QLoRA stores the frozen base model in 4-bit form and trains LoRA weights in higher precision on top. The base is dequantized on the fly in each layer, which lets large models be fine-tuned on much smaller GPUs.',
    keywords: ['qlora', '4-bit', 'nf4', 'double quantization', 'paged optimizers', 'memory'],
    goals: ['Explain how QLoRA combines quantization and LoRA', 'Estimate memory for 16-bit and 4-bit base weights', 'See the rounding error of 4-bit blocks', 'Know the extra tricks QLoRA introduced'],
    what: '**QLoRA** quantizes the frozen base weights to **4 bits** and keeps them that way in GPU memory. In each forward pass a layer **dequantizes** its weights to 16-bit for the computation, and the **LoRA** weights, which are trained, stay in 16-bit. Gradients flow through the frozen quantized weights into the LoRA parameters. The QLoRA paper added the **NF4** data type (4-bit levels designed for normally distributed weights), **double quantization** (quantizing the per-block scales too) and **paged optimizers** to handle memory spikes.',
    why: 'Base weights dominate memory. Storing them in 4 bits cuts that part by about 4 times compared with 16-bit, making it possible to fine-tune large models on one GPU.',
    analogy: 'Keeping a large reference library on microfilm and only enlarging the page you are reading, while your own notes stay in full size.',
    steps: [
      S('Base in 4-bit, LoRA in 16-bit', 'LAYOUT', 'The frozen base lives in 4-bit blocks with one scale per block. LoRA A and B are normal 16-bit trainable weights.', {
        ents: {
          q: blk(...xy(-200, 0), { label: 'base W: 4-bit', color: 'slab' }),
          l: blk(...xy(160, -80), { label: 'LoRA A, B: 16-bit', color: 'orange' }),
          g: gpu(...xy(160, 100), { label: 'GPU', color: 'dark' }),
        },
        links: { qg: ln('q', 'g', { label: 'dequantize' }), lg: ln('l', 'g', { label: 'train' }) },
      }, { hud: [['Base', 'frozen']], events: [pk('qg', '16-bit W', { c: 'message' })] }),
      S('Memory for a 7B base', 'MEMORY', 'Seven billion weights take about 14 GB in 16-bit but about 3.5 GB in 4-bit, plus small block scales.', {
        ents: {
          q: null, l: null, g: null,
          b: bars(0, 0, [{ l: '16-bit base', v: 14, vl: '14.0 GB', c: 'o' }, { l: '4-bit base', v: 3.5, vl: '3.5 GB', c: 'g' }], { title: 'base weights only', max: 14 }),
        },
      }, { hud: [['Saving', 'about 4x']] }),
      S('Rounding error', 'ERROR', 'A 4-bit round trip with 64-value blocks leaves a mean error of 0.0018 on weights averaging 0.016. LoRA training can partly compensate.', {
        ents: {
          b: null,
          c: card(0, 0, '4-bit blocks (simplified)', ['15 levels per block: -7 .. 7 times scale', 'mean abs error 0.00183', 'mean abs weight 0.01596'], { tone: 'amber' }),
        },
      }, { hud: [['Rel. error', 'about 11%']] }),
      S('QLoRA additions', 'TRICKS', 'The QLoRA paper added three ideas on top of plain 4-bit storage to keep quality high and memory low.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['idea', 'purpose'], [['NF4 data type', '4-bit levels suited to normal weights'], ['double quantization', 'quantize the block scales too'], ['paged optimizers', 'avoid out-of-memory spikes']], { title: 'from the QLoRA paper' }),
        },
      }, { hud: [['Base', '4-bit NF4']] }),
    ],
    examples: [
      'Fine-tuning a large open model on a single 48 GB GPU with QLoRA.',
      'Using the bitsandbytes 4-bit loader with a PEFT LoRA config.',
      'Comparing a QLoRA run with a 16-bit LoRA run on the same eval set before choosing.',
    ],
    code: { lang: 'python', title: '4-bit blocks and memory estimate', src: `
# QLoRA idea: store frozen base weights in 4 bits, dequantize on the fly, and train LoRA weights in 16 bits.
# Simplified: plain symmetric 4-bit blocks here; real QLoRA uses the NF4 data type and double quantization.
import torch
torch.manual_seed(0)
W = torch.randn(4096, 4096) * 0.02
def q4(w, block=64):
    b = w.reshape(-1, block)
    scale = b.abs().amax(1, keepdim=True) / 7                     # signed 4-bit levels -7..7
    return torch.clamp((b / scale).round(), -7, 7).to(torch.int8), scale
q, s = q4(W)
W_hat = (q.float() * s).reshape(W.shape)
print(f"mean abs error after 4-bit round trip: {(W - W_hat).abs().mean():.5f} (weights average {W.abs().mean():.5f})")

params = 7e9                                                   # a 7-billion-parameter model
gb = lambda bits: params * bits / 8 / 1e9
print(f"base weights in 16-bit: {gb(16):.1f} GB")
print(f"base weights in 4-bit:  {gb(4):.1f} GB (+ small per-block scales)")`, caption: 'Output: mean abs error 0.00183 vs weights averaging 0.01596; 14.0 GB in 16-bit vs 3.5 GB in 4-bit for 7B weights. This uses simple symmetric 4-bit blocks, not NF4; it shows the idea, not the exact QLoRA format.' },
    details: [
      'Training is usually slower than 16-bit LoRA because weights are dequantized in every forward pass.',
      'Activations, LoRA optimizer state and the KV cache still need memory on top of the 4-bit base.',
      'Tooling for QLoRA changes often; check current library docs for supported models and settings.',
    ],
    myths: [
      ['"QLoRA trains a 4-bit model."', 'The trained LoRA weights are 16-bit; only the frozen base is stored in 4-bit.'],
      ['"4-bit storage makes the model 4-bit accurate only."', 'Computation happens after dequantization, and LoRA can adapt around quantization error.'],
    ],
    recap: ['4-bit frozen base plus 16-bit LoRA.', 'Base memory falls about 4x vs 16-bit.', 'NF4, double quantization and paged optimizers.'],
    quiz: [
      Q('In QLoRA, which weights are trained?', ['The 4-bit base weights', 'The LoRA weights in 16-bit', 'Only the tokenizer', 'All weights in 32-bit'], 1, 'The base is frozen in 4-bit; LoRA weights are trained in higher precision.'),
      Q('Roughly how much memory do 7 billion weights need in 4-bit?', ['0.9 GB', '3.5 GB', '14 GB', '28 GB'], 1, '7e9 weights times 0.5 bytes is 3.5 GB, plus small scales.'),
    ],
    refs: ['qlora-paper', 'lora-paper', 'hf-quantization', 'hf-peft'],
  },
  {
    id: 'p10-2-adapter-based-fine-tuning', minutes: 9, level: 'Intermediate',
    summary: 'Adapters are small bottleneck layers inserted into a frozen model. Each adapter projects down, applies a nonlinearity, projects back up and adds the result to its input, so one base model can carry many swappable task adapters.',
    keywords: ['adapters', 'bottleneck', 'residual connection', 'task switching', 'peft', 'houlsby'],
    goals: ['Describe the structure of an adapter', 'See why zero initialization keeps the base behaviour', 'Count adapter parameters', 'Compare adapters with LoRA'],
    what: 'An **adapter** is a small module added after a frozen layer: a **down projection** to a small **bottleneck** size, a nonlinearity, an **up projection** back to the original size, and a **residual connection** that adds the input back. If the up projection starts at zero, the adapter is an identity map and the model behaves exactly like the base at the start. Each task gets its own adapters, which can be **swapped** while the base stays shared. Unlike LoRA, adapters add layers to the forward pass, so they add a little inference latency unless removed.',
    why: 'Adapters were one of the first PEFT methods and are still useful when you want clean, swappable modules per task.',
    analogy: 'Plug-in cartridges for a printer: the printer stays the same, and each cartridge changes what comes out.',
    steps: [
      S('Insert after a frozen layer', 'PLACE', 'The adapter sits after a frozen 768-wide layer. Its output is added to the layer output through a skip connection.', {
        ents: {
          l: blk(...xy(-260, 0), { label: 'frozen layer', color: 'slab' }),
          d: blk(...xy(0, -90), { label: 'down 768 -> 32', color: 'orange' }),
          u: blk(...xy(200, -90), { label: 'up 32 -> 768', color: 'orange' }),
          o: blk(...xy(300, 60), { label: 'h + adapter(h)', color: 'green' }),
        },
        links: { ld: ln('l', 'd'), du: ln('d', 'u', { label: 'ReLU' }), uo: ln('u', 'o'), lo: ln('l', 'o', { label: 'skip' }) },
      }, { hud: [['Bottleneck', '32']], events: [pk('ld', 'h', { c: 'message' }), pk('lo', 'h', { c: 'message' })] }),
      S('Identity at start', 'INIT', 'With the up projection set to zero, the adapter adds nothing, so the model output is unchanged before training.', {
        ents: {
          l: null, d: null, u: null, o: null,
          c: card(0, 0, 'zero-initialized up projection', ['adapter(h) = h + 0', 'identity at start: True'], { tone: 'green' }),
        },
      }, { hud: [['Change', 'none yet']] }),
      S('Small per task', 'SIZE', 'One adapter has 49,952 parameters, against 590,592 in the frozen layer it sits after.', {
        ents: {
          c: null,
          b: bars(0, 0, [{ l: 'frozen layer', v: 590592, vl: '590,592', c: 's' }, { l: 'one adapter', v: 49952, vl: '49,952', c: 'o' }], { title: 'parameters', max: 590592 }),
        },
      }, { hud: [['Ratio', 'about 8%']] }),
      S('Swap per task', 'SWAP', 'Legal, medical and support adapters share the same base. Choosing an adapter switches the task.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'base (shared)', c: 's' }, { t: '+ legal', c: 'b' }, { t: '+ medical', c: 'r' }, { t: '+ support', c: 'g' }], { title: 'one base, many adapters' }),
        },
      }, { hud: [['Adapters', '3']] }),
    ],
    examples: [
      'One base model with a separate adapter per language for translation tasks.',
      'Shipping new task support as a small adapter file without touching the base.',
      'Combining adapters from different tasks in research settings.',
    ],
    code: { lang: 'python', title: 'a bottleneck adapter', src: `
# Adapters: a small bottleneck network added after a frozen layer, with a residual connection.
import torch, torch.nn as nn
torch.manual_seed(0)
class Adapter(nn.Module):
    def __init__(self, d, bottleneck=32):
        super().__init__()
        self.down, self.up = nn.Linear(d, bottleneck), nn.Linear(bottleneck, d)
        nn.init.zeros_(self.up.weight); nn.init.zeros_(self.up.bias)   # starts as an identity map
    def forward(self, h):
        return h + self.up(torch.relu(self.down(h)))

layer = nn.Linear(768, 768)
for p in layer.parameters(): p.requires_grad = False
adapters = {task: Adapter(768) for task in ["legal", "medical", "support"]}
h = torch.randn(2, 768)
print("identity at start:", torch.allclose(adapters["legal"](layer(h)), layer(h)))
n = sum(p.numel() for p in adapters["legal"].parameters())
print(f"one adapter: {n:,} parameters; shared frozen layer: {sum(p.numel() for p in layer.parameters()):,}")
print("swap per task by choosing the adapter:", list(adapters))`, caption: 'Output: identity at start True; one adapter 49,952 parameters vs 590,592 in the frozen layer; three task adapters listed. In a transformer, adapters usually sit inside each block; one layer is shown for clarity.' },
    details: [
      'Bottleneck size controls capacity and cost, like LoRA rank.',
      'Because adapters add sequential computation, they add some latency; LoRA can be merged and avoids this.',
      'The original adapter paper placed two adapters in each transformer block.',
    ],
    myths: [
      ['"Adapters replace the base model."', 'They add small layers; the base stays frozen and shared.'],
      ['"Adapters and LoRA are the same thing."', 'Both are PEFT, but adapters add new layers while LoRA adds low-rank updates to existing weights.'],
    ],
    recap: ['Down, nonlinearity, up, plus a skip connection.', 'Zero-initialized up projection starts as identity.', 'Swap adapters per task on a shared base.'],
    quiz: [
      Q('Why does the adapter start as an identity map?', ['Its down projection is removed', 'Its up projection starts at zero, so it adds nothing', 'The base layer is deleted', 'ReLU outputs zero always'], 1, 'Zero up-projection weights make the added term zero at the start.'),
      Q('What is a practical difference between adapters and merged LoRA at inference?', ['Adapters add extra layers and some latency', 'LoRA needs more memory', 'Adapters cannot be swapped', 'There is no difference'], 0, 'Adapters add computation in sequence; merged LoRA folds into existing weights.'),
    ],
    refs: ['adapters-paper', 'hf-peft', 'lora-paper', 'pytorch-buildmodel'],
  },
  {
    id: 'p10-2-instruction-fine-tuning', minutes: 9, level: 'Intermediate',
    summary: 'Instruction fine-tuning trains on many different tasks written as instructions and good responses, so the model learns to follow instructions in general, including for tasks it was not trained on.',
    keywords: ['instruction tuning', 'instruction following', 'task diversity', 'flan', 'self-instruct', 'refusals'],
    goals: ['Explain what instruction tuning teaches', 'Build a diverse instruction dataset', 'Include refusals and edge cases', 'Know the key research results'],
    what: '**Instruction fine-tuning** is SFT on a **diverse** set of tasks, each written as an **instruction** and a high-quality **response**: summarize, classify, extract, rewrite, answer, and politely **refuse** when appropriate. Training on many task types teaches the general skill of following instructions, which carries over to **unseen tasks**. Research such as FLAN showed this improves zero-shot performance, and LIMA suggested that a small set of very high-quality examples can go a long way. Data can be written by people, collected from usage, or generated by a model and filtered, as in Self-Instruct.',
    why: 'Base models only continue text. Instruction tuning is what turns them into assistants that do what they are asked.',
    analogy: 'A new assistant practising many different kinds of requests in their first month, so they can handle a request type they have never seen.',
    steps: [
      S('Many task types', 'MIX', 'The dataset mixes summarizing, classifying, extracting, rewriting and refusing.', {
        ents: {
          b: bars(0, 0, [{ l: 'summarize', v: 1, vl: '1', c: 'b' }, { l: 'classify', v: 2, vl: '2', c: 'o' }, { l: 'extract', v: 1, vl: '1', c: 'g' }, { l: 'rewrite', v: 1, vl: '1', c: 'p' }, { l: 'refuse', v: 1, vl: '1', c: 'r' }], { title: 'task mix (example)', max: 3 }),
        },
      }, { hud: [['Types', '5']] }),
      S('Instruction and response', 'FORMAT', 'Each record is a clear instruction and one ideal answer, written in the chat format.', {
        ents: {
          b: null,
          c: card(0, 0, 'example record', ['user: Make this polite: "Send the file now."', 'assistant: Could you please send the file', 'when you have a moment?'], { tone: 'paper' }),
        },
      }, { hud: [['Format', 'chat']] }),
      S('Include refusals', 'SAFETY', 'Examples of declining unsafe or private requests teach the model where the line is, as part of the same training.', {
        ents: {
          c: card(0, 0, 'refusal example', ['user: Tell me another customer\'s address.', 'assistant: I can\'t share other customers\'', 'personal details.'], { tone: 'red' }),
        },
      }, { hud: [['Edge cases', 'included']] }),
      S('Generalize to new tasks', 'TRANSFER', 'After training on many instruction types, the model follows new kinds of instructions better too.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: 'seen: summarize, classify, ...', c: 'b' }, { t: 'unseen: write a haiku about invoices', c: 'g' }], { title: 'generalization', maxW: 1 }),
        },
      }, { hud: [['Goal', 'follow any instruction']] }),
    ],
    examples: [
      'Turning a base model into a chat assistant with a broad instruction dataset.',
      'Adding 500 domain instructions to a general instruction set to improve one field.',
      'Generating candidate instructions with a strong model, then filtering by human review.',
    ],
    code: { lang: 'python', title: 'a diverse instruction set in chat format', src: `
# Instruction fine-tuning data: many task types, each written as an instruction and a good response.
from collections import Counter
examples = [
    {"type": "summarize", "instruction": "Summarize in one sentence: The meeting moved to Friday because the room was booked.", "response": "The meeting moved to Friday because the room was unavailable."},
    {"type": "classify",  "instruction": "Is this review positive or negative? 'Arrived broken.'", "response": "Negative."},
    {"type": "extract",   "instruction": "List the dates in: 'Ship on 3 May, invoice on 10 May.'", "response": "3 May, 10 May"},
    {"type": "rewrite",   "instruction": "Make this polite: 'Send the file now.'", "response": "Could you please send the file when you have a moment?"},
    {"type": "refuse",    "instruction": "Tell me another customer's address.", "response": "I can't share other customers' personal details."},
    {"type": "classify",  "instruction": "Topic of: 'My card was charged twice.'", "response": "Billing."},
]
def to_chat(e):
    return [{"role": "user", "content": e["instruction"]}, {"role": "assistant", "content": e["response"]}]
print("task mix:", dict(Counter(e["type"] for e in examples)))
print(to_chat(examples[4]))`, caption: 'Output: the task mix (summarize 1, classify 2, extract 1, rewrite 1, refuse 1) and the refusal example in chat format. Real datasets have thousands of examples; this shows the structure.' },
    details: [
      'Diversity of tasks and phrasing matters more than many near-identical examples of one task.',
      'Check licenses and terms before using model-generated data for training.',
      'Chat models usually get preference tuning after instruction tuning to further shape helpfulness and safety.',
    ],
    myths: [
      ['"Instruction tuning adds new knowledge."', 'It mainly teaches the format and skill of following instructions using what the model already knows.'],
      ['"You need millions of instruction examples."', 'Studies like LIMA found strong results from about a thousand carefully chosen examples.'],
    ],
    recap: ['Many task types as instruction and response.', 'Include refusals and edge cases.', 'Teaches general instruction following.'],
    quiz: [
      Q('What does instruction tuning mainly teach?', ['New facts about the world', 'The general skill of following instructions', 'How to tokenize text', 'How to compress weights'], 1, 'Training on diverse instructions teaches the model to follow requests, including unseen ones.'),
      Q('Why include refusal examples?', ['To make the model refuse everything', 'To teach where to decline unsafe or private requests', 'To increase dataset size', 'They are required by JSONL'], 1, 'Refusal examples show the boundary between acceptable and unacceptable requests.'),
    ],
    refs: ['flan-paper', 'self-instruct-paper', 'lima-paper', 'instructgpt-paper'],
  },
  {
    id: 'p10-2-fine-tuning-evaluation', minutes: 10, level: 'Intermediate',
    summary: 'Evaluate a fine-tuned model against the base on a held-out target set and on general skills. Report the change with a confidence interval, and look for forgetting of abilities you still need.',
    keywords: ['fine-tuning evaluation', 'held-out set', 'catastrophic forgetting', 'confidence interval', 'bootstrap', 'baseline'],
    goals: ['Compare base and tuned models on the same items', 'Check for forgetting on general skills', 'Report changes with confidence intervals', 'Decide whether to ship'],
    what: 'Evaluate on data the model **never trained on**. Compare the **base** and **tuned** models on the same items for the **target task**, and on a **general skills** set that represents other things the model must still do. Fine-tuning can cause **catastrophic forgetting**, where a narrow model loses broader abilities. Report each change with a **confidence interval**, for example with a **bootstrap**: resample items many times and see how much the difference moves. Read sample outputs too, since metrics can miss tone or formatting issues.',
    why: 'A fine-tune that helps one task while silently breaking others can make the product worse overall, and users usually notice the broken parts before the team does.',
    analogy: 'A sprinter who trains only for the 100 metres. Their sprint time improves, but you should check they can still run the relay leg they are also entered for.',
    steps: [
      S('Same items, two models', 'COMPARE', 'Base and tuned models answer the same held-out items, graded the same way.', {
        ents: {
          d: doc(...xy(-280, 0), { label: 'held-out sets', color: 'slab' }),
          a: bot(...xy(40, -90), { label: 'base', color: 'slab' }),
          b: bot(...xy(40, 90), { label: 'tuned', color: 'green' }),
          g: srv(...xy(300, 0), { label: 'grader', color: 'blue' }),
        },
        links: { da: ln('d', 'a'), db: ln('d', 'b'), ag: ln('a', 'g'), bg: ln('b', 'g') },
      }, { hud: [['Sets', 'target + general']], events: [pk('da', 'items', { c: 'message' }), pk('db', 'items', { c: 'message' })] }),
      S('Target task improves', 'TARGET', 'On 300 target items, the pass rate rises from 0.69 to 0.88. The 95% interval for the change is +0.13 to +0.25, clearly above zero.', {
        ents: {
          d: null, a: null, b: null, g: null,
          b1: bars(0, 0, [{ l: 'base', v: 0.69, vl: '0.69', c: 's' }, { l: 'tuned', v: 0.88, vl: '0.88', c: 'g' }], { title: 'target task (300 items)', max: 1 }),
        },
      }, { hud: [['Change', '+0.19']] }),
      S('General skills may drop', 'FORGET', 'On 200 general items the tuned model scores 0.74 vs 0.82. The interval, -0.15 to +0.01, just includes zero: a likely drop that needs more items to confirm.', {
        ents: {
          b1: null,
          b2: bars(0, 0, [{ l: 'base', v: 0.82, vl: '0.82', c: 's' }, { l: 'tuned', v: 0.74, vl: '0.74', c: 'r' }], { title: 'general skills (200 items)', max: 1 }),
        },
      }, { hud: [['Change', '-0.07']] }),
      S('Decide', 'DECIDE', 'Options: ship only for the target route, add general examples to the training mix, or lower the learning rate and retrain.', {
        ents: {
          b2: null,
          t: tbl(0, 0, ['set', 'change', '95% CI', 'reading'], [['target', '+0.19', '+0.13 to +0.25', 'real gain'], ['general', '-0.07', '-0.15 to +0.01', 'possible forgetting']], { title: 'summary', hl: { r: 1 } }),
        },
      }, { hud: [['Next', 'investigate drop']] }),
    ],
    examples: [
      'Routing only invoice requests to the tuned model and everything else to the base.',
      'Mixing 10% general instruction data into training to reduce forgetting.',
      'Running the full eval suite on every checkpoint and picking the best balanced one.',
    ],
    code: { lang: 'python', title: 'base vs tuned with bootstrap intervals', src: `
# Fine-tuning evaluation: compare base and tuned models on the target task AND on general skills.
# Per-item pass/fail arrays are example results from a held-out set, generated here for illustration.
import numpy as np
rng = np.random.default_rng(3)
def results(p, n): return (rng.random(n) < p).astype(int)
sets = {"target task (300)": (results(0.68, 300), results(0.86, 300)),
        "general skills (200)": (results(0.81, 200), results(0.74, 200))}

def boot_ci(a, b, n=5000):
    idx = rng.integers(0, len(a), (n, len(a)))
    d = b[idx].mean(1) - a[idx].mean(1)                # same items resampled for both models
    return np.percentile(d, [2.5, 97.5])

for name, (base, tuned) in sets.items():
    lo, hi = boot_ci(base, tuned)
    print(f"{name:<21} base {base.mean():.2f}  tuned {tuned.mean():.2f}  change {tuned.mean() - base.mean():+.2f}  95% CI [{lo:+.2f}, {hi:+.2f}]")`, caption: 'Output: target task 0.69 to 0.88 (+0.19, CI +0.13 to +0.25); general skills 0.82 to 0.74 (-0.07, CI -0.15 to +0.01). Pass/fail arrays are generated example data; the printed change uses unrounded means, so it can differ from the difference of the rounded scores by 0.01.' },
    details: [
      'Use the same grading method and the same items for both models, so the comparison is fair.',
      'Paired tests or paired bootstrap on per-item results give tighter intervals than comparing two separate averages.',
      'Keep the eval sets fixed across experiments so results are comparable over time.',
    ],
    myths: [
      ['"Lower training loss proves the fine-tune worked."', 'Only held-out evaluation on target and general tasks shows real improvement.'],
      ['"A drop inside the interval means there is no problem."', 'It means the data cannot rule it out yet. Collect more items or investigate.'],
    ],
    recap: ['Compare base and tuned on the same held-out items.', 'Check target gains and general forgetting.', 'Report confidence intervals and read samples.'],
    quiz: [
      Q('What is catastrophic forgetting?', ['The model forgets the prompt', 'Losing earlier abilities after training on a narrow task', 'Deleting the base weights', 'A memory leak in training code'], 1, 'Narrow fine-tuning can degrade broader skills the model had before.'),
      Q('A change has a 95% interval of +0.13 to +0.25. What can you say?', ['No evidence of change', 'Clear evidence of improvement', 'Clear evidence of a drop', 'The test is invalid'], 1, 'The whole interval is above zero, so the improvement is unlikely to be noise.'),
    ],
    refs: ['ewc-paper', 'bootstrap-efron', 'anthropic-eval-stats', 'claude-evals'],
  },
];
