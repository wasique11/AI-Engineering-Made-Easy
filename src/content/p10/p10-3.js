// Phase 10, section 3: Model Optimization
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, gpu, lock, cld, plot, curve, pts, label, hl } from '../../engine/kit.js';

export default [
  {
    id: 'p10-3-quantization', minutes: 10, level: 'Intermediate',
    summary: 'Quantization stores weights (and sometimes activations) as low-precision integers plus a scale. Going from 32-bit floats to 8-bit integers cuts memory by four times with only a small rounding error.',
    keywords: ['quantization', 'int8', 'scale', 'dequantize', 'precision', 'post-training quantization'],
    goals: ['Quantize and dequantize a weight matrix', 'Measure memory saving and rounding error', 'Tell weight-only from weight-and-activation quantization', 'Know post-training vs quantization-aware training'],
    what: '**Quantization** maps floating-point values to a small set of integer levels. In **symmetric int8** quantization, a **scale** is chosen so the largest absolute weight maps to 127; each weight becomes round(w / scale), stored in one byte. To compute, values are **dequantized** as q times scale, or integer kernels are used directly. Memory falls by 4 times versus float32 (2 times versus 16-bit), and memory bandwidth, often the bottleneck in LLM inference, falls too. **Post-training quantization** (PTQ) quantizes a trained model; **quantization-aware training** simulates rounding during training.',
    why: 'Large models are limited by memory and memory bandwidth. Quantization lets bigger models fit on smaller hardware and often run faster.',
    analogy: 'Recording prices to the nearest cent instead of to ten decimal places. The ledger gets much smaller and the totals barely change.',
    steps: [
      S('Pick a scale', 'SCALE', 'The largest absolute weight sets the scale: max |w| divided by 127. Every weight is then divided by this scale and rounded.', {
        ents: {
          k: toks(0, 0, [{ t: 'w = 0.00251', c: 'b' }, { t: '/ scale', c: 's' }, { t: 'round', c: 'o' }, { t: 'q = 3', c: 'g' }], { title: 'one weight' }),
        },
      }, { hud: [['Range', '-127 .. 127']] }),
      S('Store int8, dequantize to use', 'ROUND TRIP', 'Three times the scale gives 0.00236, close to the original 0.00251. Each value moves to the nearest level.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['original', 'int8', 'dequantized'], [['0.00251', '3', '0.00236'], ['-0.00264', '-3', '-0.00236'], ['0.01281', '16', '0.01259'], ['0.00210', '3', '0.00236']], { title: 'first four weights' }),
        },
      }, { hud: [['Bytes each', '1']] }),
      S('Memory and error', 'RESULT', 'A 1024 by 1024 matrix shrinks from 4.19 MB to 1.05 MB. Mean relative error is about 1.2%.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'float32', v: 4.19, vl: '4.19 MB', c: 'o' }, { l: 'int8', v: 1.05, vl: '1.05 MB', c: 'g' }], { title: 'one weight matrix', max: 4.19 }),
        },
      }, { hud: [['Rel. error', '1.23%']] }),
      S('Kinds of quantization', 'KINDS', 'Weight-only quantization is common for LLMs. Quantizing activations as well enables integer maths but needs more care.', {
        ents: {
          b: null,
          tt: tbl(0, 0, ['approach', 'what'], [['weight-only PTQ', 'quantize trained weights; compute in 16-bit'], ['weights + activations', 'integer matmuls; needs calibration'], ['quantization-aware training', 'simulate rounding while training']], { title: 'approaches' }),
        },
      }, { hud: [['Common for LLMs', 'weight-only']] }),
    ],
    examples: [
      'Serving a model with 8-bit weights to fit on one GPU instead of two.',
      'Running a 4-bit model on a laptop CPU for local testing.',
      'Calibrating activation ranges on a few hundred sample inputs before int8 deployment.',
    ],
    code: { lang: 'python', title: 'symmetric int8 quantization', src: `
# Quantization: store weights as 8-bit integers plus a scale, and measure the error and the memory saved.
import numpy as np
rng = np.random.default_rng(0)
w = rng.normal(0, 0.02, size=(1024, 1024)).astype(np.float32)

scale = np.abs(w).max() / 127                         # symmetric: map [-max, max] to [-127, 127]
q = np.clip(np.round(w / scale), -127, 127).astype(np.int8)
w_hat = q.astype(np.float32) * scale

print("first weights:  ", np.round(w[0, :4], 5))
print("as int8:        ", q[0, :4])
print("dequantized:    ", np.round(w_hat[0, :4], 5))
print(f"memory: {w.nbytes / 1e6:.2f} MB float32 -> {q.nbytes / 1e6:.2f} MB int8")
print(f"mean abs error {np.abs(w - w_hat).mean():.6f}, relative {np.abs(w - w_hat).mean() / np.abs(w).mean():.2%}")`, caption: 'Output: the first weights, their int8 codes and dequantized values; memory 4.19 MB to 1.05 MB; relative error 1.23%. Uses one scale for the whole matrix; real libraries usually use per-channel or per-block scales.' },
    details: [
      'Always evaluate quality after quantizing. Some tasks, such as maths or code, can be more sensitive.',
      'Speed gains depend on hardware and kernels; smaller weights do not automatically mean faster inference.',
      'Popular methods such as GPTQ and AWQ use calibration data to reduce error at low bit widths.',
    ],
    myths: [
      ['"Quantization always ruins quality."', '8-bit weights usually change quality very little; lower bit widths need careful methods and evaluation.'],
      ['"Quantization is lossless compression."', 'Rounding loses information; the question is whether the loss matters for your task.'],
    ],
    recap: ['Integer levels plus a scale.', 'int8 is 4x smaller than float32.', 'Evaluate quality after quantizing.'],
    quiz: [
      Q('In symmetric int8 quantization, how is the scale usually set?', ['Mean weight divided by 2', 'Largest absolute weight divided by 127', 'Always 1.0', 'Number of weights divided by 8'], 1, 'The largest magnitude maps to the top integer level, 127.'),
      Q('Why does quantization often speed up LLM inference?', ['Fewer layers run', 'Less data moves from memory per token', 'The model skips tokens', 'It increases batch size automatically'], 1, 'LLM decoding is often memory-bandwidth bound, so smaller weights help.'),
    ],
    refs: ['hf-quantization', 'llm-int8-paper', 'gptq-paper', 'awq-paper'],
  },
  {
    id: 'p10-3-8-bit-and-4-bit-quantization', minutes: 10, level: 'Advanced',
    summary: '8-bit quantization has 255 levels and small error; 4-bit has only 15 to 16 levels and much larger error. Outlier weights make a shared scale coarse, so per-block scales and outlier-aware methods matter most at 4-bit.',
    keywords: ['8-bit', '4-bit', 'outliers', 'block-wise quantization', 'group size', 'gptq awq'],
    goals: ['Compare error at 8-bit and 4-bit', 'See how one outlier hurts a shared scale', 'Use block-wise scales to contain outliers', 'Know common 4-bit methods'],
    what: 'With **8 bits** there are 255 signed levels, so rounding error is small. With **4 bits** there are only 15 (symmetric) or 16 levels, so error is much larger. A single **outlier** weight stretches the scale so most weights round to zero. **Block-wise** (group-wise) quantization uses a separate scale for each block, such as 64 weights, so an outlier only affects its own block. Methods like **LLM.int8()** handle outlier features separately, and **GPTQ** and **AWQ** use calibration data to choose roundings or scales that reduce output error at 4-bit.',
    why: 'Choosing bit width and block size is the main trade-off between memory and quality when serving quantized models.',
    analogy: 'Measuring a room with a ruler marked only every metre. If one wall is unusually long, a single coarse ruler makes every other measurement useless; give each wall its own ruler.',
    steps: [
      S('Levels available', 'LEVELS', '8-bit has 255 signed levels; symmetric 4-bit has 15. Fewer levels means each weight moves further when rounded.', {
        ents: {
          b: bars(0, 0, [{ l: '8-bit', v: 255, vl: '255 levels', c: 'b' }, { l: '4-bit', v: 15, vl: '15 levels', c: 'o' }], { title: 'symmetric integer levels', max: 255 }),
        },
      }, { hud: [['Ratio', '17x']] }),
      S('Normal weights', 'NORMAL', 'With one scale for all 4,096 weights, error is 1.0% at 8-bit and 17.5% at 4-bit. Blocks of 64 bring 4-bit down to 11.2%.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['scales', '8-bit', '4-bit'], [['one per tensor', '1.0%', '17.5%'], ['one per 64 weights', '0.6%', '11.2%']], { title: 'mean relative error' }),
        },
      }, { hud: [['Best', 'blocks']] }),
      S('One outlier', 'OUTLIER', 'Set one weight to 0.8 (40 times the typical size). With one shared scale, 4-bit error jumps to 98.5%: nearly every weight rounds to zero.', {
        ents: {
          t: null,
          b2: bars(0, 0, [{ l: '8-bit shared', v: 9.7, vl: '9.7%', c: 'o' }, { l: '4-bit shared', v: 98.5, vl: '98.5%', c: 'r' }, { l: '8-bit blocks', v: 0.7, vl: '0.7%', c: 'g' }, { l: '4-bit blocks', v: 12.3, vl: '12.3%', c: 'b' }], { title: 'error with one outlier', max: 100 }),
        },
      }, { hud: [['Outlier', '0.8']] }),
      S('Practical methods', 'METHODS', 'Real 4-bit methods add more than block scales. Each one targets the outliers or error in a different way.', {
        ents: {
          b2: null,
          tt: tbl(0, 0, ['method', 'main idea'], [['LLM.int8()', '8-bit with outlier features kept in 16-bit'], ['GPTQ', 'rounds weights to minimize layer output error'], ['AWQ', 'protects weights that matter most for activations'], ['NF4 (QLoRA)', '4-bit levels matched to normal weights']], { title: 'common approaches' }),
        },
      }, { hud: [['Always', 'evaluate']] }),
    ],
    examples: [
      'Choosing 8-bit for a quality-sensitive medical model and 4-bit for a chat demo on a laptop.',
      'Comparing group sizes of 32, 64 and 128 for a 4-bit model on your eval set.',
      'Downloading a GPTQ-quantized checkpoint and checking its scores against the 16-bit original.',
    ],
    code: { lang: 'python', title: '8-bit vs 4-bit, shared vs block scales', src: `
# 8-bit vs 4-bit: fewer levels means more rounding error, and one outlier hurts a shared scale.
import numpy as np
rng = np.random.default_rng(0)
w = rng.normal(0, 0.02, 4096).astype(np.float32)
w_out = w.copy(); w_out[7] = 0.8                       # one large outlier weight

def quant(x, bits, block=None):
    levels = 2 ** (bits - 1) - 1                      # 127 for 8-bit, 7 for 4-bit
    xb = x.reshape(-1, block) if block else x.reshape(1, -1)
    s = np.abs(xb).max(1, keepdims=True) / levels
    return (np.round(xb / s) * s).reshape(x.shape)

def rel_err(x, y): return np.abs(x - y).mean() / np.abs(x).mean()
print("                      8-bit    4-bit")
for name, x in [("normal weights", w), ("with one outlier", w_out)]:
    print(f"{name:<18} per-tensor  {rel_err(x, quant(x, 8)):6.1%}  {rel_err(x, quant(x, 4)):6.1%}")
    print(f"{name:<18} block of 64 {rel_err(x, quant(x, 8, 64)):6.1%}  {rel_err(x, quant(x, 4, 64)):6.1%}")`, caption: 'Output: normal weights 1.0% and 17.5% error per-tensor, 0.6% and 11.2% with blocks of 64; with one outlier 9.7% and 98.5% per-tensor, 0.7% and 12.3% with blocks. Plain round-to-nearest; real methods do better at 4-bit.' },
    details: [
      'Relative weight error is a rough guide. What matters is the change in model outputs and task scores.',
      'Smaller blocks reduce error but store more scales, adding memory overhead.',
      'Quantization formats and tools change quickly; check your serving engine for supported formats.',
    ],
    myths: [
      ['"4-bit is just half as good as 8-bit."', 'Error grows much faster than that; 4-bit has 17 times fewer levels and needs smarter methods.'],
      ['"Outliers are rare, so they do not matter."', 'One outlier can ruin a shared scale for thousands of weights.'],
    ],
    recap: ['8-bit: small error; 4-bit: much larger.', 'Outliers break shared scales.', 'Use block scales and outlier-aware methods.'],
    quiz: [
      Q('Why does one large outlier hurt per-tensor 4-bit quantization so much?', ['It is deleted', 'It stretches the scale so most weights round to zero', 'It doubles memory', 'It changes the model architecture'], 1, 'The scale is set by the largest value, leaving few levels for normal weights.'),
      Q('What does block-wise quantization change?', ['Each block of weights gets its own scale', 'All weights share one scale', 'Weights are stored in 32-bit', 'Activations are removed'], 0, 'Separate scales contain the effect of outliers to their own block.'),
    ],
    refs: ['llm-int8-paper', 'gptq-paper', 'awq-paper', 'qlora-paper'],
  },
  {
    id: 'p10-3-inference-optimization', minutes: 10, level: 'Advanced', status: 'evolving',
    summary: 'Inference optimization speeds up text generation with a KV cache that reuses past keys and values, batching that shares each weight read across many requests, and techniques like quantization and speculative decoding.',
    keywords: ['inference optimization', 'kv cache', 'batching', 'continuous batching', 'speculative decoding', 'throughput'],
    goals: ['Explain what the KV cache saves', 'See how batching raises throughput', 'Know the latency vs throughput trade-off', 'Name further techniques'],
    what: 'Generating text runs the model once per new token. Without a cache, each step would reprocess the whole sequence. The **KV cache** stores each token\'s attention keys and values, so each new token is processed once and reuses the cache. **Batching** runs many requests in one forward pass; the cost of reading weights from memory is shared, so **throughput** (tokens per second across users) rises, while each request\'s step gets a little slower. Serving engines use **continuous batching** to add and remove requests between steps. Other techniques include **quantization**, **FlashAttention** and **speculative decoding**, where a small model drafts tokens that the large model verifies.',
    why: 'Inference cost and latency decide whether an AI feature is affordable and pleasant to use at scale. Most of the lifetime cost of a model is serving it, not training it.',
    analogy: 'A bus instead of individual taxis. Each passenger\'s trip is a bit slower, but the cost per passenger drops a lot.',
    steps: [
      S('Without a KV cache', 'NO CACHE', 'Generating 200 tokens after a 1,000-token prompt would reprocess the growing sequence each step: about 220,100 token positions in total.', {
        ents: {
          k: toks(0, 0, [{ t: 'step 1: 1,001 tokens', c: 'r' }, { t: 'step 2: 1,002 tokens', c: 'r' }, { t: '...', c: 's' }, { t: 'step 200: 1,200 tokens', c: 'r' }], { title: 'recompute everything', maxW: 1 }),
        },
      }, { hud: [['Positions', '220,100']] }),
      S('With a KV cache', 'CACHE', 'Each token is processed once and its keys and values are kept. Total: 1,200 positions, about 183 times fewer. Attention still reads the cache each step.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'no cache', v: 220100, vl: '220,100', c: 'r' }, { l: 'KV cache', v: 1200, vl: '1,200', c: 'g' }], { title: 'token positions processed', max: 220100 }),
        },
      }, { hud: [['Saving', '183x']] }),
      S('Batching', 'BATCH', 'In this example timing model each step costs 20 ms to read weights plus 1 ms per request. Batch 32 gives 615 tokens per second in total versus 48.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['batch', 'ms per step', 'tokens/s total'], [['1', '21', '48'], ['8', '28', '286'], ['32', '52', '615']], { title: 'throughput vs latency (example)', hl: { r: 2 } }),
        },
      }, { hud: [['Trade-off', 'latency for throughput']] }),
      S('More techniques', 'MORE', 'Serving engines combine several optimizations. Measure on your hardware and traffic.', {
        ents: {
          t: null,
          k2: toks(0, 0, [{ t: 'continuous batching', c: 'b' }, { t: 'paged KV cache', c: 'b' }, { t: 'quantization', c: 'o' }, { t: 'FlashAttention', c: 'p' }, { t: 'speculative decoding', c: 'g' }], { title: 'common techniques', maxW: 1 }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'Moving from a simple server loop to an engine with continuous batching to serve more users per GPU.',
      'Using prompt caching for a long shared system prompt.',
      'Adding speculative decoding with a small draft model to cut latency.',
    ],
    code: { lang: 'python', title: 'counting the KV cache saving and batching throughput', src: `
# Inference optimization: a KV cache avoids recomputing keys and values for earlier tokens.
prompt, new = 1000, 200        # tokens in the prompt, tokens to generate

no_cache = sum(prompt + t for t in range(1, new + 1))   # every step re-processes the whole sequence
with_cache = prompt + new                               # each token is processed once; later steps reuse its K and V
print(f"token positions processed without cache: {no_cache:,}")
print(f"token positions processed with cache:    {with_cache:,}  ({no_cache / with_cache:.0f}x fewer)")

# Batching: one forward pass serves many requests at once, so the fixed cost of reading the weights is shared.
weight_read_ms, per_request_ms = 20.0, 1.0              # example timing model for one decoding step
for batch in [1, 8, 32]:
    step = weight_read_ms + per_request_ms * batch
    print(f"batch {batch:>2}: {batch / step * 1000:6.0f} tokens/s total, {step:4.0f} ms per step")`, caption: 'Output: 220,100 vs 1,200 token positions (183x fewer); batch 1, 8 and 32 give 48, 286 and 615 tokens per second. These are counts and a simple timing model, not measurements; attention over the cache still grows with length.' },
    details: [
      'The KV cache itself uses memory that grows with sequence length and batch size. Paged KV caches (as in vLLM) reduce waste.',
      'Time to first token (prefill) and time per output token (decode) behave differently; measure both.',
      'Serving engines change quickly; check current docs for supported features and models.',
    ],
    myths: [
      ['"Bigger batches are always better."', 'They raise throughput but add latency per request; pick a balance for your users.'],
      ['"The KV cache makes generation cost constant per token."', 'Attention still reads all cached keys, so per-token cost grows slowly with length.'],
    ],
    recap: ['KV cache avoids reprocessing past tokens.', 'Batching shares weight reads across requests.', 'Combine techniques and measure.'],
    quiz: [
      Q('What does the KV cache store?', ['The model weights', 'Attention keys and values for tokens already processed', 'The user\'s prompt as text', 'The tokenizer vocabulary'], 1, 'Cached keys and values let each new token attend to past tokens without recomputing them.'),
      Q('Batching raises throughput because...', ['Each request skips layers', 'The cost of reading the weights is shared across requests', 'It reduces the number of tokens', 'It disables attention'], 1, 'One weight read serves many requests in the same step.'),
    ],
    refs: ['vllm-paper', 'vllm-docs', 'hf-llm-optims', 'speculative-decoding-paper', 'flashattention-paper'],
  },
  {
    id: 'p10-3-memory-optimization', minutes: 10, level: 'Advanced',
    summary: 'Training memory comes from weights, gradients, optimizer states and activations. Full fine-tuning with Adam needs about 16 bytes per parameter; LoRA and QLoRA cut this sharply, and gradient checkpointing trades compute for activation memory.',
    keywords: ['memory optimization', 'optimizer states', 'mixed precision', 'gradient checkpointing', 'zero', 'lora memory'],
    goals: ['List what uses GPU memory during training', 'Estimate memory for full fine-tuning vs LoRA and QLoRA', 'Explain gradient checkpointing', 'Know sharding options for large runs'],
    what: 'During training, GPU memory holds **weights**, **gradients**, **optimizer states** (Adam keeps two values per parameter) and **activations** saved for the backward pass. A common rule of thumb for full fine-tuning with Adam is about **16 bytes per parameter** before activations, whether in fp32 or in **mixed precision** (which keeps an fp32 master copy). **LoRA** keeps the base frozen, so only a small fraction needs gradients and optimizer state; **QLoRA** also stores the base in 4-bit. **Gradient checkpointing** saves only some activations and recomputes the rest, trading extra compute for memory. **ZeRO**-style sharding splits states across GPUs.',
    why: 'Out-of-memory errors are the most common blocker in fine-tuning. Estimating memory first saves hours of failed runs.',
    analogy: 'Packing for a trip. The suitcase (GPU) must hold the clothes (weights), spares (gradients), notes (optimizer) and souvenirs (activations); you can leave spares at home or ship some ahead.',
    steps: [
      S('What fills memory', 'PARTS', 'For full fine-tuning with Adam, each parameter needs space for its value, its gradient and two optimizer moments, plus activations.', {
        ents: {
          t: tbl(0, 0, ['item', 'bytes per param (fp32 + Adam)'], [['weights', '4'], ['gradients', '4'], ['Adam moments', '8'], ['activations', 'depends on batch and length']], { title: 'training memory' }),
        },
      }, { hud: [['Total', '16 B + activations']] }),
      S('Estimates for 7B', 'ESTIMATE', 'Full fine-tuning needs about 112 GB before activations; LoRA about 15 GB; QLoRA about 4.6 GB.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'full FT', v: 112, vl: '112 GB', c: 'r' }, { l: 'LoRA, bf16 base', v: 15.1, vl: '15.1 GB', c: 'o' }, { l: 'QLoRA, 4-bit base', v: 4.6, vl: '4.6 GB', c: 'g' }], { title: '7B model, excluding activations', max: 112 }),
        },
      }, { hud: [['Rule of thumb', 'estimate first']] }),
      S('Gradient checkpointing', 'CHECKPOINT', 'Instead of keeping every layer\'s activations, keep some and recompute the others during the backward pass.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'store all activations: more memory', c: 'r' }, { t: 'store checkpoints only: less memory', c: 'g' }, { t: 'cost: extra forward compute', c: 'o' }], { title: 'trade-off', maxW: 1 }),
        },
      }, { hud: [['Trade', 'compute for memory']] }),
      S('Other levers', 'LEVERS', 'Smaller batches with gradient accumulation, shorter sequences, and sharding across GPUs all reduce per-GPU memory.', {
        ents: {
          k: null,
          tt: tbl(0, 0, ['lever', 'reduces'], [['gradient accumulation', 'activations (smaller micro-batches)'], ['shorter max length', 'activations'], ['ZeRO / FSDP sharding', 'states split across GPUs'], ['8-bit optimizers', 'optimizer state']], { title: 'more options' }),
        },
      }, { hud: [['First try', 'LoRA']] }),
    ],
    examples: [
      'Switching from full fine-tuning to LoRA to fit a 7B model on a 24 GB GPU.',
      'Turning on gradient checkpointing to double the sequence length that fits.',
      'Using gradient accumulation of 8 micro-batches to reach an effective batch of 64.',
    ],
    code: { lang: 'python', title: 'memory estimates for a 7B model', src: `
# Memory optimization: estimate GPU memory for training a 7B model with different methods.
# Rule-of-thumb byte counts per parameter; activations are excluded and depend on batch and sequence length.
P = 7e9
def gb(x): return x / 1e9
setups = {
    "full FT, fp32 + Adam":   P * (4 + 4 + 8),        # weights, gradients, two Adam moments
    "full FT, mixed precision": P * (2 + 2 + 4 + 8),  # bf16 weights and grads, fp32 master copy and Adam moments
    "LoRA, bf16 base":        P * 2 + 0.01 * P * 16,  # frozen bf16 base, ~1% trainable params with full optimizer state
    "QLoRA, 4-bit base":      P * 0.5 + 0.01 * P * 16,
}
for name, b in setups.items():
    print(f"{name:<26} {gb(b):6.1f} GB")`, caption: 'Output: full FT 112.0 GB in fp32 and in mixed precision, LoRA 15.1 GB, QLoRA 4.6 GB. Rule-of-thumb byte counts, assuming about 1% trainable parameters for LoRA; activations and framework overhead are excluded.' },
    details: [
      'Mixed precision mainly saves activation memory and speeds up maths; the fp32 master weights and Adam states remain.',
      'Actual memory depends on the framework, kernels and sequence length. Measure with a short trial run.',
      'Activation memory grows with batch size and sequence length, so long-context fine-tuning needs special care.',
    ],
    myths: [
      ['"A 7B model in 16-bit needs 14 GB to fine-tune."', '14 GB is the weights alone; full fine-tuning needs gradients, optimizer states and activations too.'],
      ['"Gradient checkpointing is free."', 'It saves memory but adds recomputation, typically making training slower.'],
    ],
    recap: ['Weights, gradients, optimizer states, activations.', 'About 16 bytes per parameter for full FT with Adam.', 'LoRA, QLoRA, checkpointing and sharding reduce memory.'],
    quiz: [
      Q('Which part of training memory does LoRA reduce most?', ['Activations only', 'Gradients and optimizer states, since the base is frozen', 'The tokenizer', 'Nothing'], 1, 'Only the small LoRA weights need gradients and optimizer states.'),
      Q('What does gradient checkpointing trade?', ['Accuracy for speed', 'Extra compute for lower activation memory', 'Memory for disk space', 'Batch size for learning rate'], 1, 'Recomputing activations in the backward pass saves memory at the cost of compute.'),
    ],
    refs: ['hf-gpu-training', 'grad-checkpoint-paper', 'zero-paper', 'mixed-precision-paper', 'pytorch-amp'],
  },
  {
    id: 'p10-3-model-deployment-after-fine-tuning', minutes: 10, level: 'Intermediate',
    summary: 'Deploying a fine-tuned model means merging or packaging the weights, recording a manifest with the base model, method, eval scores and a file hash, verifying the file at startup, running a smoke test, and rolling out gradually.',
    keywords: ['model deployment', 'model registry', 'manifest', 'checksum', 'smoke test', 'canary'],
    goals: ['Package a tuned model with a manifest', 'Verify integrity with a hash', 'Run a smoke test before traffic', 'Roll out gradually with a rollback plan'],
    what: 'After training, either **merge** LoRA weights into the base or keep them as an adapter loaded at startup. Record a **manifest** (or registry entry) with the model name and **version**, the **base model**, the training **method**, the dataset version, **eval scores** and a **hash** of the weight file. At startup the server **verifies the hash**, loads the weights and runs a **smoke test** on fixed inputs before taking traffic. Release with a **canary** (a small share of traffic) and compare live metrics with the previous version, keeping the old version ready for **rollback**.',
    why: 'Without records and checks it is impossible to know which model is serving, how it was trained, or to roll back quickly when it misbehaves.',
    analogy: 'Shipping a new medicine batch with a label, a batch number and a seal. Pharmacies check the seal, test a sample and keep the previous batch until the new one is proven.',
    steps: [
      S('Package and describe', 'PACKAGE', 'The merged weights are saved and a manifest records where they came from and how they scored.', {
        ents: {
          w: doc(...xy(-240, 0), { label: 'weights file', color: 'slab' }),
          m: card(200, 0, 'manifest', ['name: ticket-classifier', 'version: 2026-12-09.1', 'method: LoRA r=8, merged', 'eval_pass_rate: 0.88', 'sha256: 12cf8dcb86a0a0cb'], { tone: 'paper' }),
        },
      }, { hud: [['Version', '2026-12-09.1']] }),
      S('Verify at startup', 'VERIFY', 'The server recomputes the file hash and refuses to start if it does not match the manifest.', {
        ents: {
          w: null, m: null,
          r: db(...xy(-260, 0), { label: 'model registry', color: 'store' }),
          s: srv(...xy(60, 0), { label: 'model server', color: 'blue' }),
          l: lock(...xy(300, 0), { label: 'hash check', color: 'green' }),
        },
        links: { rs: ln('r', 's', { label: 'download' }), sl: ln('s', 'l') },
      }, { hud: [['Hash', 'match']], events: [pk('rs', 'weights', { c: 'message' })] }),
      S('Smoke test', 'SMOKE', 'A fixed input goes through the loaded model. Its output must equal the output recorded at training time.', {
        ents: {
          r: null, l: null, s: null,
          c: card(0, 0, 'smoke test', ['input: fixed test vector', 'loaded output == trained output: True', 'ready for traffic'], { tone: 'green' }),
        },
      }, { hud: [['Smoke', 'pass']] }),
      S('Canary rollout', 'ROLLOUT', 'Five percent of traffic goes to the new version first. If live metrics hold, the share grows; if not, traffic returns to the old version.', {
        ents: {
          c: null,
          u: usr(...xy(-300, 0), { label: 'traffic' }),
          o: srv(...xy(60, -90), { label: 'v1 (95%)', color: 'slab' }),
          n: srv(...xy(60, 90), { label: 'v2 canary (5%)', color: 'green' }),
        },
        links: { uo: ln('u', 'o', { label: '95%' }), un: ln('u', 'n', { label: '5%' }) },
      }, { hud: [['Rollback', 'ready']], events: [pk('uo', 'requests', { c: 'request' }), pk('un', 'requests', { c: 'request' })] }),
    ],
    examples: [
      'Storing each tuned model in a registry with its eval report and training config.',
      'A Kubernetes readiness probe that only passes after the smoke test succeeds.',
      'Rolling back to the previous adapter within minutes when complaint rates rise.',
    ],
    code: { lang: 'python', title: 'manifest, hash check and smoke test', src: `
# Deployment after fine-tuning: save the merged weights, record a manifest, and check the loaded model.
import torch, torch.nn as nn, hashlib, json, io
torch.manual_seed(0)
model = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, 3))     # stands in for a merged, tuned model

buf = io.BytesIO(); torch.save(model.state_dict(), buf); blob = buf.getvalue()
manifest = {"name": "ticket-classifier", "version": "2026-12-09.1", "base": "example-base-model",
            "method": "LoRA r=8, merged", "eval_pass_rate": 0.88, "sha256": hashlib.sha256(blob).hexdigest()[:16]}
print(json.dumps(manifest, indent=1))

# At startup: verify the file hash, load, and run a fixed smoke input before taking traffic.
assert hashlib.sha256(blob).hexdigest()[:16] == manifest["sha256"]
loaded = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, 3))
loaded.load_state_dict(torch.load(io.BytesIO(blob)))
x = torch.ones(1, 16)
print("smoke test, same output as trained model:", torch.equal(loaded(x), model(x)))`, caption: 'Output: the manifest JSON with a short sha256, then smoke test True. A small network stands in for a merged model; the save and load use an in-memory buffer instead of a file.' },
    details: [
      'Only load weight files from trusted sources. Formats like safetensors avoid running code during loading.',
      'Pin the serving engine and library versions in the manifest too; they can change outputs.',
      'Keep the training data version and eval set version so results can be reproduced.',
    ],
    myths: [
      ['"If training finished, the model is ready to serve."', 'It still needs evaluation, packaging, integrity checks and a gradual rollout.'],
      ['"Rollback is only for code."', 'Model versions need rollback plans just like code releases.'],
    ],
    recap: ['Package weights with a manifest and hash.', 'Verify and smoke test at startup.', 'Canary release with rollback ready.'],
    quiz: [
      Q('Why store a hash of the weight file in the manifest?', ['To compress the file', 'To verify the loaded file is exactly the one that was evaluated', 'To speed up inference', 'To encrypt the weights'], 1, 'A matching hash proves the file has not been changed or corrupted.'),
      Q('What is a canary release?', ['Sending all traffic to the new model at once', 'Sending a small share of traffic to the new version first', 'Deleting the old model', 'Training on live traffic'], 1, 'A small share limits the impact if the new version misbehaves.'),
    ],
    refs: ['pytorch-saveload', 'hf-model-cards', 'hf-peft', 'py-hashlib'],
  },
];
