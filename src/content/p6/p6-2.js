// Phase 6, section 2: Transformer Architecture
import { Q, S, bars, card, curve, fn, heat, label, ln, mx, net, note, pk, plot, pulse, stk, tbl, toks, xy } from '../../engine/kit.js';

export default [
  {
    id: 'p6-2-attention-mechanism', minutes: 12, level: 'Intermediate',
    summary: 'Attention lets a model build each output as a weighted average of input vectors, where the weights come from how well a query matches each key. Scaled dot-product attention is the version used inside transformers.',
    keywords: ['attention', 'attention mechanism', 'query key value', 'scaled dot-product attention', 'softmax', 'attention weights', 'bahdanau attention'],
    goals: ['Explain queries, keys and values', 'Compute scaled dot-product attention by hand', 'Read an attention weight matrix', 'Say why the scores are divided by the square root of the dimension'],
    what: '**Attention** is a way to look things up softly. Each position has a **query** (what am I looking for?), and every position offers a **key** (what do I contain?) and a **value** (what do I hand over?). The model scores each query against every key, turns the scores into weights with **softmax**, and returns the weighted average of the values. The transformer version is **scaled dot-product attention**: softmax(QK^T / sqrt(d)) V.',
    why: 'Attention is the core operation of every transformer, and therefore of every modern LLM, embedding model and many vision models. If you understand this one formula, the rest of the architecture is mostly plumbing around it.',
    analogy: 'A library search. Your question is the query, the label on each shelf is a key, and the books on the shelf are values. Instead of taking books from only one shelf, you take a few from every shelf in proportion to how well its label matches your question.',
    steps: [
      S('Query, key, value', 'ROLES', 'Every token is turned into three vectors. The query asks, the keys advertise, the values carry the content that gets mixed into the output. In this example there are 3 tokens and 4-dimensional queries and keys.', {
        ents: {
          q: mx(-260, 0, [[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 0, 0]], { title: 'Q (queries)', rowLabels: ['t1', 't2', 't3'], hl: 'r0' }),
          k: mx(0, 0, [[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 1, 1]], { title: 'K (keys)', rowLabels: ['t1', 't2', 't3'] }),
          v: mx(240, 0, [[1, 0], [0, 1], [1, 1]], { title: 'V (values)', rowLabels: ['t1', 't2', 't3'] }),
        },
      }, { hud: [['Tokens', 3], ['d (key size)', 4]] }),
      S('Score every pair', 'SCORES', 'Multiply queries by keys (a dot product for every pair) and divide by sqrt(4) = 2. Query 1 matches keys 1 and 3 equally well (score 1) and key 2 not at all (score 0).', {
        ents: {
          q: null, k: null, v: null,
          s: mx(0, 0, [[1, 0, 1], [0, 1, 1], [0.5, 0.5, 1]], { title: 'scores = QK^T / sqrt(d)', rowLabels: ['q1', 'q2', 'q3'], colLabels: ['k1', 'k2', 'k3'], dp: 1, hl: 'r0', cell: 48 }),
        },
      }, { hud: [['Scale', '1/sqrt(4) = 0.5']] }),
      S('Softmax into weights', 'WEIGHTS', 'Softmax turns each row of scores into positive weights that add up to 1. Query 1 gives 0.422 to token 1, 0.155 to token 2 and 0.422 to token 3.', {
        ents: {
          s: null,
          w: heat(0, 0, [[0.422, 0.155, 0.422], [0.155, 0.422, 0.422], [0.274, 0.274, 0.452]], { title: 'attention weights (rows sum to 1)', rowLabels: ['q1', 'q2', 'q3'], colLabels: ['k1', 'k2', 'k3'], c: 'o', cell: 56, showV: true }),
        },
      }, { hud: [['Row 1 sum', '1.000', 'good']] }),
      S('Mix the values', 'OUTPUT', 'Each output row is a weighted average of value rows. Output 1 = 0.422 x [1,0] + 0.155 x [0,1] + 0.422 x [1,1] = [0.845, 0.578]. Every output now carries information from every token.', {
        ents: {
          w: heat(-220, 0, [[0.422, 0.155, 0.422], [0.155, 0.422, 0.422], [0.274, 0.274, 0.452]], { title: 'weights', rowLabels: ['q1', 'q2', 'q3'], c: 'o', cell: 44, showV: true }),
          o: mx(220, 0, [[0.845, 0.578], [0.578, 0.845], [0.726, 0.726]], { title: 'output = weights x V', rowLabels: ['t1', 't2', 't3'], dp: 3, hl: 'r0', cell: 56 }),
        },
        links: { wo: ln('w', 'o', { label: 'x V' }) },
      }, { hud: [['Output shape', '3 x 2']], events: [pk('wo', 'weighted sum', { c: 'request' }), pulse('o')] }),
    ],
    examples: [
      'In translation, the word being generated attends most to the source words it translates.',
      'In a support bot, the token "refund" in a question attends strongly to refund-related tokens in the retrieved policy text.',
      'Attention weights are sometimes plotted as heatmaps to inspect what a model focused on, with care, since they are not a full explanation.',
    ],
    code: { lang: 'python', title: 'scaled dot-product attention in NumPy', src: `
import numpy as np

# 3 tokens, 4-dim queries/keys/values (small numbers so you can follow by hand)
Q = np.array([[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 0, 0]], dtype=float)
K = np.array([[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 1, 1]], dtype=float)
V = np.array([[1, 0], [0, 1], [1, 1]], dtype=float)

def softmax(x):
    e = np.exp(x - x.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

scores = Q @ K.T / np.sqrt(K.shape[1])    # how well each query matches each key
weights = softmax(scores)                 # each row sums to 1
out = weights @ V                         # weighted average of values

print(scores)
print(weights.round(3))
print(out.round(3))`, caption: 'Output: the score matrix, the softmax weights (rows sum to 1) and the 3 x 2 output, matching the animation.' },
    details: [
      'Dividing by sqrt(d) keeps dot products from growing with the vector size. Without it, large scores push softmax towards one-hot weights with tiny gradients.',
      'Attention was first popular as an add-on to recurrent translation models (Bahdanau et al., 2014). The transformer (Vaswani et al., 2017) made it the main building block.',
      'Cost grows with the square of sequence length, because every query is compared with every key. Many efficiency tricks, such as FlashAttention, reduce memory traffic without changing the result.',
    ],
    myths: [
      ['"Attention picks one token."', 'Softmax gives a weighting over all tokens. It can be sharp, but it is still a blend.'],
      ['"High attention weight proves the model used that token for its decision."', 'Weights show one internal step among many layers and heads. They are a clue, not a full explanation.'],
    ],
    recap: ['Scores = query . key / sqrt(d).', 'Softmax turns scores into weights that sum to 1.', 'Output = weighted average of values.'],
    quiz: [
      Q('After softmax, what is true of each row of attention weights?', ['It sums to 1', 'It has exactly one 1', 'It can be negative', 'It sums to the sequence length'], 0, 'Softmax makes every weight positive and normalises each row so it sums to 1, which turns the output into a weighted average.'),
      Q('Why divide the scores by sqrt(d)?', ['To save memory', 'To keep scores from growing with vector size and saturating softmax', 'To make the weights negative', 'To shorten the sequence'], 1, 'Dot products of longer vectors get larger. Scaling keeps softmax in a range where gradients stay useful.'),
      Q('In attention, which vectors are averaged to make the output?', ['Queries', 'Keys', 'Values', 'Scores'], 2, 'Queries and keys only decide the weights. The values are what actually get mixed into the output.'),
    ],
    refs: ['attention-paper', 'bahdanau-paper', 'd2l-transformer', 'pytorch-sdpa'],
  },
  {
    id: 'p6-2-self-attention', minutes: 11, level: 'Intermediate',
    summary: 'Self-attention is attention where the queries, keys and values all come from the same sequence, so every token can gather context from every other token in one step.',
    keywords: ['self-attention', 'intra-attention', 'contextual embeddings', 'query key value projections', 'coreference', 'attention matrix'],
    goals: ['Explain what makes attention "self" attention', 'Describe the Q, K and V projections', 'Read a token-to-token attention map', 'Contrast self-attention with recurrence'],
    what: 'In **self-attention**, one sequence attends to itself. Each token vector x is multiplied by three learned weight matrices to produce its query, key and value: Q = xW_Q, K = xW_K, V = xW_V. The result is an attention map of size tokens x tokens, and each output vector is a **contextual** version of its token, shaped by the words around it.',
    why: 'Self-attention is how a transformer knows that "bank" in "river bank" differs from "bank" in "bank transfer", and that "it" refers to "the server". It replaced recurrence because every token sees every other token directly, and all positions are computed in parallel.',
    analogy: 'A team meeting where everyone listens to everyone else at once, then rewrites their own notes based on what was most relevant to them. Nobody has to pass messages down a line.',
    steps: [
      S('One sequence, three roles', 'PROJECT', 'The same token vectors pass through three different linear layers. The projections are learned, so the model decides what makes a good question and a good answer for each token.', {
        ents: {
          x: toks(-250, 0, [{ t: 'the' }, { t: 'server' }, { t: 'crashed' }, { t: 'because' }, { t: 'it' }, { t: 'overheated' }], { title: 'input x', maxW: 1 }),
          q: card(150, -110, 'Q = x W_Q', ['what each token looks for'], { tone: 'amber' }),
          k: card(150, 0, 'K = x W_K', ['what each token offers'], { tone: 'blue' }),
          v: card(150, 110, 'V = x W_V', ['what each token passes on'], { tone: 'green' }),
        },
        links: { xq: ln('x', 'q'), xk: ln('x', 'k'), xv: ln('x', 'v') },
      }, { hud: [['Weight matrices', 3]], events: [pk('xq', 'x', { c: 'request' }), pk('xk', 'x', { c: 'request' }), pk('xv', 'x', { c: 'request' })] }),
      S('Every token looks at every token', 'MAP', 'The attention map has one row per token. The row for "it" puts most weight on "server", which is how the model links the pronoun to what it refers to. Weights here are illustrative, not from a trained model.', {
        ents: {
          x: null, q: null, k: null, v: null,
          h: heat(0, 0, [[0.6, 0.2, 0.1, 0.05, 0.03, 0.02], [0.15, 0.55, 0.15, 0.05, 0.05, 0.05], [0.05, 0.4, 0.4, 0.05, 0.05, 0.05], [0.05, 0.1, 0.3, 0.4, 0.05, 0.1], [0.05, 0.6, 0.1, 0.05, 0.15, 0.05], [0.03, 0.35, 0.2, 0.07, 0.15, 0.2]], { title: 'self-attention weights (illustrative)', rowLabels: ['the', 'server', 'crashed', 'because', 'it', 'overheated'], colLabels: ['the', 'server', 'crashed', 'because', 'it', 'overheated'], c: 'o', cell: 40, rowHL: 4, showV: true }),
        },
      }, { hud: [['"it" -> "server"', '0.60']] }),
      S('Context changes the vector', 'CONTEXT', 'The same word gets different output vectors in different sentences, because it attends to different neighbours. This is what "contextual embeddings" means.', {
        ents: {
          h: null,
          a: card(-200, -60, '"river bank"', ['bank attends to river', 'vector near: shore, water'], { tone: 'blue' }),
          b: card(200, -60, '"bank transfer"', ['bank attends to transfer', 'vector near: payment, account'], { tone: 'amber' }),
          c: card(0, 90, 'same input token', ['"bank" starts with one embedding', 'self-attention makes two meanings'], { tone: 'paper' }),
        },
        links: { ca: ln('c', 'a'), cb: ln('c', 'b') },
      }, { hud: [['Input vectors', 1], ['Output vectors', 2]] }),
      S('Parallel, not sequential', 'VS RNN', 'An RNN passes information one step at a time, so token 1 reaches token 6 after five hops. Self-attention connects every pair in one step and computes all positions at once on a GPU. The price: the map grows with the square of the length.', {
        ents: {
          a: null, b: null, c: null,
          t: tbl(0, 0, ['', 'RNN', 'self-attention'], [['path from token 1 to token n', 'n - 1 steps', '1 step'], ['parallel over positions', 'no', 'yes'], ['cost per layer vs length n', 'grows with n', 'grows with n^2']], { title: 'recurrence vs self-attention', cellC: { '0,2': 'g', '1,2': 'g', '2,2': 'r' } }),
        },
      }, { hud: [['Map size for 1,000 tokens', '1,000,000']] }),
    ],
    examples: [
      'Resolving which noun a pronoun refers to in a long support ticket.',
      'Giving "Apple" a company meaning next to "shares" and a fruit meaning next to "pie".',
      'Sentence embedding models use self-attention to mix every word into one context-aware representation.',
    ],
    code: { lang: 'python', title: 'a self-attention layer in PyTorch', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
x = torch.randn(1, 5, 16)                  # batch 1, 5 tokens, model width 16

class SelfAttention(nn.Module):
    def __init__(self, d):
        super().__init__()
        self.q, self.k, self.v = nn.Linear(d, d), nn.Linear(d, d), nn.Linear(d, d)

    def forward(self, x):
        Q, K, V = self.q(x), self.k(x), self.v(x)          # all three come from the same x
        scores = Q @ K.transpose(-2, -1) / K.shape[-1] ** 0.5
        weights = scores.softmax(dim=-1)                    # (1, 5, 5): token-to-token
        return weights @ V, weights

attn = SelfAttention(16)
out, w = attn(x)
print(out.shape, w.shape)
print(w[0].sum(dim=-1))                    # every row sums to 1`, caption: 'Output: the output has the same shape as the input (1, 5, 16), the weight map is (1, 5, 5), and each row of weights sums to 1.' },
    details: [
      'In practice the three projections are often fused into one matrix multiply and split afterwards, which is faster on GPUs.',
      'In a decoder, self-attention is masked so a token cannot look at later tokens. The next lesson on decoders covers this.',
      'Cross-attention is the variant where queries come from one sequence and keys and values from another, as in translation.',
    ],
    myths: [
      ['"Self-attention means the token attends only to itself."', 'It means the sequence attends to itself: each token can attend to every token, including itself.'],
      ['"The attention map is fixed for a model."', 'The weights in W_Q, W_K and W_V are fixed after training, but the map is recomputed for every input.'],
    ],
    recap: ['Q, K and V all come from the same sequence.', 'Each token gets a context-aware vector.', 'All pairs in one step, at n^2 cost.'],
    quiz: [
      Q('In self-attention, where do the keys come from?', ['A separate encoder', 'The same sequence as the queries', 'A fixed lookup table', 'The previous batch'], 1, 'Self-attention means the queries, keys and values are all projections of the same input sequence.'),
      Q('For a sequence of 2,000 tokens, how many entries does one attention map have?', ['2,000', '4,000', '4,000,000', '2,000 x 64'], 2, 'Every token attends to every token, so the map is 2,000 x 2,000, which is four million entries per head.'),
    ],
    refs: ['attention-paper', 'illustrated-transformer', 'd2l-transformer'],
  },
  {
    id: 'p6-2-multi-head-attention', minutes: 11, level: 'Intermediate',
    summary: 'Multi-head attention runs several smaller attention operations in parallel, each with its own projections, then concatenates their outputs. Different heads can track different relationships.',
    keywords: ['multi-head attention', 'attention heads', 'head dimension', 'concatenation', 'output projection', 'grouped query attention', 'multi-query attention'],
    goals: ['Explain why one attention map is not enough', 'Compute the head dimension', 'Follow the split, attend, concatenate, project flow', 'Know what grouped-query attention changes'],
    what: '**Multi-head attention** splits the model width into h **heads**. With width 64 and 8 heads, each head works with 8-dimensional queries, keys and values. Each head computes its own attention map, the head outputs are **concatenated** back to width 64, and a final linear layer mixes them. The parameter count is about the same as one big head, but the model gets h different views of the sequence.',
    why: 'One attention map can only express one weighting per token. Language has many relationships at once: grammar, coreference, nearby words, topic. Multiple heads let a layer track several of them in parallel, and head layout also affects the memory a model needs at inference time.',
    analogy: 'A review panel. Instead of one reviewer reading a document for everything, one checks grammar, one checks facts, one checks tone. Their notes are stapled together and summarised.',
    steps: [
      S('Split the width', 'SPLIT', 'Width 64 with 8 heads gives 8 dimensions per head. Each head has its own slice of the Q, K and V projections.', {
        ents: {
          w: heat(0, -40, [Array.from({ length: 16 }, (_, i) => (Math.floor(i / 2) % 2 ? 0.75 : 0.35))], { title: 'one token vector: 64 values (16 drawn), 8 heads', c: 'b', cell: 26 }),
          h: toks(0, 70, Array.from({ length: 8 }, (_, i) => ({ t: 'head ' + (i + 1), sub: '8 dims', c: i % 2 ? 'b' : 'p' })), { title: 'heads' }),
        },
      }, { hud: [['d_model', 64], ['Heads', 8], ['d_head', 8]] }),
      S('Each head attends on its own', 'ATTEND', 'Every head computes its own softmax(QK^T / sqrt(8)) V. One head might focus on the previous word, another on the subject of the sentence. Patterns shown are illustrative.', {
        ents: {
          w: null, h: null,
          a: heat(-260, 0, [[1, 0, 0, 0], [0.9, 0.1, 0, 0], [0.05, 0.9, 0.05, 0], [0, 0.05, 0.9, 0.05]], { title: 'head 1: previous token', c: 'o', cell: 34 }),
          b: heat(0, 0, [[0.7, 0.1, 0.1, 0.1], [0.7, 0.1, 0.1, 0.1], [0.6, 0.2, 0.1, 0.1], [0.6, 0.1, 0.2, 0.1]], { title: 'head 2: first token', c: 'p', cell: 34 }),
          c: heat(260, 0, [[0.25, 0.25, 0.25, 0.25], [0.25, 0.25, 0.25, 0.25], [0.2, 0.3, 0.2, 0.3], [0.2, 0.3, 0.2, 0.3]], { title: 'head 3: broad context', c: 't', cell: 34 }),
        },
      }, { hud: [['Maps per layer', 8]] }),
      S('Concatenate and project', 'MERGE', 'The 8 head outputs (8 values each) are placed side by side to make 64 values again, and an output projection W_O mixes information across heads.', {
        ents: {
          a: null, b: null, c: null,
          h: toks(-200, 0, Array.from({ length: 8 }, (_, i) => ({ t: 'h' + (i + 1), c: i % 2 ? 'b' : 'p' })), { title: 'head outputs', maxW: 1 }),
          cat: card(60, 0, 'concat', ['8 x 8 = 64 values'], { tone: 'paper' }),
          o: card(260, 0, 'W_O (64 x 64)', ['mixes the heads'], { tone: 'green' }),
        },
        links: { hc: ln('h', 'cat'), co: ln('cat', 'o') },
      }, { hud: [['Output width', 64]], events: [pk('hc', 'concat', { c: 'request' }), pk('co', '64', { c: 'request' })] }),
      S('Sharing keys and values', 'GQA', 'At inference, keys and values are cached for every past token, so they dominate memory. Multi-query attention shares one K and V across all heads; grouped-query attention shares them within groups. Fewer K/V heads means a smaller cache.', {
        ents: {
          h: null, cat: null, o: null,
          t: tbl(0, 0, ['variant', 'query heads', 'key/value heads', 'KV cache'], [['multi-head (MHA)', '8', '8', '100%'], ['grouped-query (GQA)', '8', '2', '25%'], ['multi-query (MQA)', '8', '1', '12.5%']], { title: 'heads in one layer (example with 8 query heads)', hl: { 1: 'g' } }),
        },
      }, { hud: [['Common in recent LLMs', 'GQA']] }),
    ],
    examples: [
      'Interpretability research has found heads that copy the previous token and heads that complete repeated patterns.',
      'Many open-weight LLM configuration files list num_attention_heads and a smaller num_key_value_heads, which means grouped-query attention.',
      'Choosing 12 heads for width 768 gives 64 dimensions per head, as in BERT-base and GPT-2 small.',
    ],
    code: { lang: 'python', title: 'nn.MultiheadAttention shapes', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
d_model, heads = 64, 8
mha = nn.MultiheadAttention(d_model, heads, batch_first=True)
x = torch.randn(2, 10, d_model)            # 2 sequences, 10 tokens each

out, w = mha(x, x, x, average_attn_weights=False)
print(out.shape)                           # same shape as the input
print(w.shape)                             # one 10x10 attention map per head
print(d_model // heads, "dimensions per head")
print(sum(p.numel() for p in mha.parameters()), "parameters")`, caption: 'Output: the output keeps shape (2, 10, 64), there are 8 maps of 10 x 10 per sequence, 8 dimensions per head and 16,640 parameters (four 64 x 64 matrices plus biases).' },
    details: [
      'The width must divide evenly by the number of heads.',
      'Multi-head attention has the same parameter count as single-head attention of the same width, because the heads are slices of the same projection matrices.',
      'Studies of trained models found that some heads can be removed with little loss, while others matter a lot.',
    ],
    myths: [
      ['"Each head is assigned a job such as grammar."', 'Nobody assigns roles. Specialisation, when it happens, is learned and often hard to label.'],
      ['"More heads always means a better model."', 'More heads means smaller heads. Width, depth and data usually matter more; head count is a design trade-off.'],
    ],
    recap: ['Split width into h heads of size d_model / h.', 'Each head attends separately, then outputs are concatenated and projected.', 'GQA and MQA share keys and values to shrink the cache.'],
    quiz: [
      Q('A model has width 1024 and 16 heads. What is the head dimension?', ['16', '64', '1024', '16,384'], 1, 'Each head gets an equal slice of the width: 1024 divided by 16 heads is 64 dimensions per head.'),
      Q('What does grouped-query attention reduce?', ['The number of query heads', 'The size of the key/value cache', 'The vocabulary', 'The number of layers'], 1, 'Several query heads share one key and value head, so fewer keys and values are cached per token at inference.'),
    ],
    refs: ['attention-paper', 'pytorch-mha', 'illustrated-transformer'],
  },
  {
    id: 'p6-2-positional-encoding', minutes: 11, level: 'Intermediate',
    summary: 'Attention ignores word order on its own, so transformers add position information. Options include fixed sinusoidal encodings, learned position embeddings and rotary embeddings (RoPE).',
    keywords: ['positional encoding', 'position embeddings', 'sinusoidal encoding', 'rope', 'rotary position embedding', 'alibi', 'word order'],
    goals: ['Explain why attention needs position information', 'Compute sinusoidal encodings', 'Compare learned, sinusoidal and rotary schemes', 'Link positions to context length limits'],
    what: 'Self-attention treats its input as a set: shuffle the tokens and each token gets the same output, just in a shuffled order. **Positional encoding** fixes this by giving each position a signature. The original transformer **added** fixed sine and cosine waves of different frequencies to the token embeddings. BERT and GPT-2 **learned** a position embedding table. Many recent LLMs use **rotary position embeddings (RoPE)**, which rotate queries and keys by an angle that depends on position, so attention scores depend on the distance between tokens.',
    why: '"Dog bites man" and "man bites dog" contain the same tokens. Without position information they would look identical to the model. The position scheme also affects how far a model can read beyond the lengths it saw in training.',
    analogy: 'Seat numbers at a concert. Two people with the same name are still distinct because they sit in different seats, and the gap between seat numbers tells you how far apart they are.',
    steps: [
      S('Attention alone has no order', 'PROBLEM', 'Without positions, both sentences give the same set of token vectors, and attention produces the same outputs for each word.', {
        ents: {
          a: toks(0, -60, [{ t: 'dog' }, { t: 'bites', c: 'o' }, { t: 'man' }], { title: 'sentence A' }),
          b: toks(0, 40, [{ t: 'man' }, { t: 'bites', c: 'o' }, { t: 'dog' }], { title: 'sentence B' }),
          c: card(0, 140, 'without positions', ['same tokens -> same outputs per token'], { tone: 'red' }),
        },
      }, { hud: [['Order visible', 'no', 'bad']] }),
      S('Sinusoidal signatures', 'SIN/COS', 'Each dimension pair uses a sine and cosine wave of a different frequency. Low dimensions change fast with position, high dimensions slowly. Every position gets a unique pattern.', {
        ents: {
          a: null, b: null, c: null,
          p: plot(-200, 0, { w: 360, h: 230, xr: [0, 20], yr: [-1.2, 1.2], title: 'value vs position for 2 dimensions', items: { f: curve(fn(x => Math.sin(x), 0, 20, 80), { c: 'o' }), s: curve(fn(x => Math.sin(x / 10), 0, 20, 80), { c: 'b' }), l1: label([12.5, 1.05], 'dim 0: fast', { c: 'o' }), l2: label([13, -0.55], 'dim 2: slow', { c: 'b' }) } }),
          m: mx(230, 0, [[0, 1, 0, 1], [0.84, 0.54, 0.1, 1], [0.91, -0.42, 0.2, 0.98], [0.14, -0.99, 0.3, 0.96]], { title: 'PE for positions 0-3 (dims 0-3)', rowLabels: ['pos 0', 'pos 1', 'pos 2', 'pos 3'], colLabels: ['sin', 'cos', 'sin', 'cos'], dp: 2, cell: 46 }),
        },
      }, { hud: [['Formula', 'sin(pos / 10000^(2i/d))']] }),
      S('Add to the embeddings', 'ADD', 'The position vector is added to the token embedding, so the same word at different positions enters the model as different vectors.', {
        ents: {
          p: null, m: null,
          e: card(-260, 0, 'token embedding', ['"bites" (same everywhere)'], { tone: 'blue' }),
          pp: card(0, 0, 'position vector', ['position 1 or position 2'], { tone: 'amber' }),
          s: card(260, 0, 'model input', ['embedding + position'], { tone: 'green' }),
        },
        links: { es: ln('e', 's', { label: '+' }), ps: ln('pp', 's') },
      }, { hud: [['Scheme', 'additive']], events: [pk('es', 'token', { c: 'request' }), pk('ps', 'position', { c: 'message' }), pulse('s')] }),
      S('Schemes in practice', 'TODAY', 'Learned tables are simple but cannot go past their maximum length. RoPE encodes relative distance inside attention and is widely used in open LLMs; context-extension methods rescale its angles. ALiBi adds a distance penalty to scores instead.', {
        ents: {
          e: null, pp: null, s: null,
          t: tbl(0, 0, ['scheme', 'how', 'used in (examples)'], [['sinusoidal', 'fixed waves added to input', 'original transformer'], ['learned absolute', 'trained table, one row per position', 'BERT, GPT-2'], ['RoPE', 'rotate Q and K by position angle', 'Llama family and many others'], ['ALiBi', 'linear distance penalty on scores', 'BLOOM']], { title: 'position schemes', hl: { 2: 'g' } }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'BERT-base has a learned table of 512 positions, so inputs are truncated at 512 tokens.',
      'GPT-2 learned 1,024 positions, which set its context window.',
      'Open models that advertise long contexts often use RoPE with a scaling method applied during extra training.',
    ],
    code: { lang: 'python', title: 'sinusoidal positional encoding', src: `
import numpy as np

def sinusoidal(n_positions, d):
    pos = np.arange(n_positions)[:, None]
    i = np.arange(0, d, 2)[None, :]
    angle = pos / (10000 ** (i / d))
    pe = np.zeros((n_positions, d))
    pe[:, 0::2] = np.sin(angle)            # even dimensions
    pe[:, 1::2] = np.cos(angle)            # odd dimensions
    return pe

pe = sinusoidal(6, 8)
print(pe.round(2))
emb = np.ones((6, 8))                      # pretend every token has the same embedding
x = emb + pe                               # adding positions makes the rows differ
print(np.allclose(x[0], x[1]))`, caption: 'Output: a 6 x 8 table where each row is a position, then False, showing that two identical embeddings become different after positions are added.' },
    details: [
      'Sinusoidal encodings let any relative offset be written as a linear function of the encodings, which was one motivation in the original paper.',
      'RoPE rotates pairs of dimensions in the query and key vectors. The dot product of a rotated query and key then depends on their position difference.',
      'Models usually perform worse on inputs longer than they were trained on, even when the position scheme can technically represent them.',
    ],
    myths: [
      ['"Transformers read left to right, so order is built in."', 'Plain attention is order-blind. Order comes only from position information (and, in decoders, from the causal mask).'],
      ['"A bigger advertised context window means the model uses all of it equally well."', 'Long-context quality varies. Evaluate on your own lengths and layouts.'],
    ],
    recap: ['Attention is order-blind without positions.', 'Sinusoidal and learned encodings are added to embeddings.', 'RoPE rotates Q and K so scores depend on distance.'],
    quiz: [
      Q('Why do transformers need positional information?', ['Attention is too slow without it', 'Attention by itself ignores token order', 'Tokenizers drop spaces', 'Softmax needs it'], 1, 'Self-attention gives the same per-token outputs for shuffled inputs, so order must be injected separately.'),
      Q('What does RoPE modify?', ['The vocabulary', 'The queries and keys, by rotating them according to position', 'The loss function', 'The output layer'], 1, 'Rotary embeddings rotate query and key vectors by a position-dependent angle, so their dot product reflects relative distance.'),
    ],
    refs: ['attention-paper', 'rope-paper', 'd2l-transformer'],
    status: 'evolving',
  },
  {
    id: 'p6-2-transformer-blocks', minutes: 12, level: 'Intermediate',
    summary: 'A transformer block is attention plus a feed-forward network, each wrapped with a residual connection and layer normalisation. Models stack the same block many times.',
    keywords: ['transformer block', 'feed-forward network', 'mlp', 'residual connection', 'layer normalization', 'pre-norm', 'post-norm', 'rmsnorm'],
    goals: ['Draw the parts of a transformer block', 'Explain residual connections and layer norm', 'Compare pre-norm and post-norm', 'Count where the parameters live'],
    what: 'A **transformer block** has two sub-layers. **Multi-head attention** lets tokens exchange information. A position-wise **feed-forward network** (two linear layers with a nonlinearity such as GELU, usually 4x wider in the middle) then processes each token on its own. Each sub-layer is wrapped in a **residual connection** (x + sublayer(x)) and **layer normalisation**. Modern LLMs mostly put the norm before each sub-layer (**pre-norm**), and many use **RMSNorm**, a simpler normaliser.',
    why: 'Every transformer, from BERT to the largest LLMs, is a stack of these blocks. Model sizes in papers are mostly "how many blocks, how wide", and most parameters sit in the feed-forward layers.',
    analogy: 'An assembly line station with two workers. The first asks the neighbours for parts (attention), the second polishes each part alone (feed-forward). A conveyor belt (the residual path) carries the original part past both, so nothing is lost if a worker does little.',
    steps: [
      S('Inside one block', 'LAYOUT', 'Input flows through norm, attention, add; then norm, feed-forward, add. The output has the same shape as the input, so blocks can be stacked.', {
        ents: {
          b: stk(...xy(-40, 40), ['LayerNorm', 'multi-head attention', '+ residual', 'LayerNorm', 'feed-forward (GELU)', '+ residual'], { label: 'one pre-norm block', colors: ['slab', 'orange', 'green', 'slab', 'blue', 'green'] }),
          i: card(-330, 0, 'in', ['12 tokens x 64'], { tone: 'paper' }),
          o: card(330, 0, 'out', ['12 tokens x 64'], { tone: 'paper' }),
        },
      }, { hud: [['Shape in', '(2, 12, 64)'], ['Shape out', '(2, 12, 64)', 'good']] }),
      S('The residual stream', 'RESIDUAL', 'Each sub-layer adds a change to the running vector instead of replacing it. Gradients can flow straight down the skip path, which is why very deep stacks still train.', {
        ents: {
          b: null, i: null, o: null,
          x: card(-300, 0, 'x', ['running vector'], { tone: 'paper' }),
          a: card(-60, -90, 'attention(norm(x))', ['adds context'], { tone: 'amber' }),
          f: card(170, -90, 'ffn(norm(x))', ['adds features'], { tone: 'blue' }),
          y: card(300, 60, 'x + a + f', ['same width'], { tone: 'green' }),
        },
        links: { xa: ln('x', 'a'), af: ln('a', 'f'), fy: ln('f', 'y'), xy: ln('x', 'y', { label: 'skip path', curve: 0.35 }) },
      }, { hud: [['Path for gradients', 'direct']], events: [pk('xy', 'x', { c: 'message' }), pk('xa', 'x', { c: 'request' }), pk('af', '+a', { c: 'request' }), pk('fy', '+f', { c: 'request' })] }),
      S('Where the parameters are', 'COUNT', 'For the block in the code below (width 64, FFN 256): attention has 16,640 parameters and the feed-forward part 33,088, about two thirds of the 49,984 total.', {
        ents: {
          x: null, a: null, f: null, y: null,
          c: bars(0, 0, [{ l: 'attention', v: 16640, vl: '16,640', c: 'o' }, { l: 'feed-forward', v: 33088, vl: '33,088', c: 'b' }, { l: 'layer norms', v: 256, vl: '256', c: 's' }], { title: 'parameters in one block', w: 420 }),
        },
      }, { hud: [['Total', '49,984'], ['FFN share', '66%']] }),
      S('Stack the blocks', 'DEPTH', 'Models repeat the block N times with separate weights. BERT-base and GPT-2 small use 12 blocks of width 768; large LLMs use dozens of blocks and widths in the thousands.', {
        ents: {
          c: null,
          s: stk(...xy(0, 40), ['block 1', 'block 2', 'block 3', '...', 'block N'], { label: 'N identical-shape blocks', colors: ['orange', 'orange', 'orange', 'slab', 'orange'] }),
        },
      }, { hud: [['BERT-base', '12 x 768'], ['GPT-2 small', '12 x 768']] }),
    ],
    examples: [
      'Reading a model config: num_hidden_layers is the block count, hidden_size is the width, intermediate_size is the FFN width.',
      'Many LLMs replace the GELU MLP with a gated variant (SwiGLU) that has three weight matrices instead of two.',
      'Fine-tuning methods like LoRA usually attach small adapters to the attention and feed-forward matrices inside each block.',
    ],
    code: { lang: 'python', title: 'one pre-norm transformer block', src: `
import torch
import torch.nn as nn

class Block(nn.Module):
    """One pre-norm transformer block: attention then feed-forward, each with a residual."""
    def __init__(self, d=64, heads=4, ff=256, p=0.1):
        super().__init__()
        self.ln1, self.ln2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.attn = nn.MultiheadAttention(d, heads, dropout=p, batch_first=True)
        self.ff = nn.Sequential(nn.Linear(d, ff), nn.GELU(), nn.Linear(ff, d), nn.Dropout(p))

    def forward(self, x, mask=None):
        h = self.ln1(x)
        x = x + self.attn(h, h, h, attn_mask=mask, need_weights=False)[0]   # residual 1
        x = x + self.ff(self.ln2(x))                                        # residual 2
        return x

torch.manual_seed(0)
block = Block()
x = torch.randn(2, 12, 64)
print(block(x).shape)
print(sum(p.numel() for p in block.parameters()), "parameters")
print(sum(p.numel() for p in block.ff.parameters()), "of them in the feed-forward part")`, caption: 'Output: the shape stays (2, 12, 64); the block has 49,984 parameters, 33,088 of them in the feed-forward part.' },
    details: [
      'The original transformer used post-norm (add, then normalise). Pre-norm became common because it trains more stably in deep stacks without careful warm-up.',
      'LayerNorm normalises each token vector across its features, unlike batch norm which normalises across the batch. RMSNorm skips the mean subtraction.',
      'Dropout is applied inside blocks during training; large LLM pretraining runs often use little or none.',
    ],
    myths: [
      ['"Attention holds most of a transformer\'s parameters."', 'In standard blocks the feed-forward network, with its 4x wider hidden layer, holds about two thirds of the block parameters.'],
      ['"Residual connections are an optional optimisation."', 'Deep transformers are very hard to train without them; they keep gradients flowing through dozens of layers.'],
    ],
    recap: ['Block = attention + feed-forward, each with residual and norm.', 'Pre-norm is the common modern layout.', 'Most block parameters are in the feed-forward layers.'],
    quiz: [
      Q('What does a residual connection compute?', ['sublayer(x) only', 'x + sublayer(x)', 'x x sublayer(x)', 'norm(x) only'], 1, 'The sub-layer output is added to its input, so the block learns a change and gradients have a direct path.'),
      Q('In a standard block with a 4x wider feed-forward layer, which part has more parameters?', ['Attention', 'Feed-forward network', 'Layer norm', 'They are equal'], 1, 'Two linear layers of size d x 4d hold about 8d^2 weights, while attention holds about 4d^2, so the feed-forward part is larger.'),
    ],
    refs: ['attention-paper', 'layernorm-paper', 'gelu-paper', 'd2l-transformer'],
  },
  {
    id: 'p6-2-encoder-architecture', minutes: 10, level: 'Intermediate',
    summary: 'An encoder is a stack of transformer blocks with full, two-way self-attention. It reads a whole input at once and outputs one contextual vector per token, ideal for understanding tasks.',
    keywords: ['transformer encoder', 'bidirectional attention', 'contextual embeddings', 'padding mask', 'pooling', 'classification head', 'encoder-only'],
    goals: ['Describe what an encoder outputs', 'Explain bidirectional attention', 'Use a padding mask', 'Turn token vectors into a sentence vector'],
    what: 'A **transformer encoder** is a stack of blocks whose self-attention is **bidirectional**: every token can see tokens before and after it. Its output is one vector per input token. For tasks that need one answer per text, the token vectors are **pooled** (averaged, or a special [CLS] token is used) and passed to a small head. A **padding mask** tells attention to ignore padding tokens added to make sequences in a batch the same length.',
    why: 'Encoders power classification, named entity recognition, reranking and most embedding models used in search and RAG. They are usually smaller and cheaper than generative LLMs for these jobs.',
    analogy: 'Reading a whole paragraph before answering a question about one word in it. You use context on both sides, unlike someone who must speak each word before hearing the next.',
    steps: [
      S('Whole input in, one vector per token out', 'ENCODE', 'Two sentences are padded to 6 tokens and encoded together. The output has the same number of positions as the input.', {
        ents: {
          i: toks(-250, 0, [{ t: 'my' }, { t: 'card' }, { t: 'was' }, { t: 'charged' }, { t: 'twice' }, { t: '.' }], { title: 'input (6 tokens)', maxW: 1 }),
          e: stk(...xy(0, 40), ['block 1', 'block 2'], { label: 'encoder', colors: ['blue', 'blue'] }),
          o: heat(250, 0, Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => Math.round((0.5 + 0.4 * Math.sin(r * 1.7 + c)) * 100) / 100)), { title: 'output: 6 vectors', c: 'b', cell: 22 }),
        },
        links: { ie: ln('i', 'e'), eo: ln('e', 'o') },
      }, { hud: [['Output shape', '(2, 6, 32)']], events: [pk('ie', 'tokens', { c: 'request' }), pk('eo', 'vectors', { c: 'request' })] }),
      S('Bidirectional attention', 'BOTH WAYS', 'No causal mask: "charged" can attend to "card" before it and to "twice" after it. Every cell of the attention map is allowed.', {
        ents: {
          i: null, e: null, o: null,
          h: heat(0, 0, Array.from({ length: 5 }, () => Array(5).fill(0.5)), { title: 'allowed attention (all pairs)', rowLabels: ['my', 'card', 'was', 'charged', 'twice'], colLabels: ['my', 'card', 'was', 'charged', 'twice'], c: 'g', cell: 40 }),
        },
      }, { hud: [['Mask', 'padding only']] }),
      S('Ignore the padding', 'PAD MASK', 'The second sentence has only 4 real tokens. The padding mask marks positions 5 and 6 as True, so no token attends to them and they do not affect the result.', {
        ents: {
          h: null,
          a: toks(0, -40, [{ t: 'refund' }, { t: 'not' }, { t: 'received' }, { t: '.' }, { t: '[PAD]', c: 's' }, { t: '[PAD]', c: 's' }], { title: 'sentence 2 tokens' }),
          m: toks(0, 60, [{ t: 'F' }, { t: 'F' }, { t: 'F' }, { t: 'F' }, { t: 'T', c: 'r' }, { t: 'T', c: 'r' }], { title: 'src_key_padding_mask (True = ignore)' }),
        },
      }, { hud: [['Real tokens', 4], ['Padding', 2]] }),
      S('Pool to one vector', 'POOL', 'For a sentence-level task, average the real token vectors (mean pooling) or read the special first token. A small head then predicts the label.', {
        ents: {
          a: null, m: null,
          v: heat(-220, 0, Array.from({ length: 4 }, (_, r) => Array.from({ length: 8 }, (_, c) => Math.round((0.5 + 0.4 * Math.cos(r + c * 0.9)) * 100) / 100)), { title: '4 token vectors', c: 'b', cell: 22 }),
          p: card(40, 0, 'mean pool', ['1 vector of 32'], { tone: 'blue' }),
          h: card(260, 0, 'classifier head', ['billing: 0.91'], { tone: 'green' }),
        },
        links: { vp: ln('v', 'p'), ph: ln('p', 'h') },
      }, { hud: [['Sentence vector', '(32,)']], events: [pk('vp', 'average', { c: 'request' }), pk('ph', 'vector', { c: 'request' }), note('h', 'label')] }),
    ],
    examples: [
      'Sentence embedding models used in RAG are usually encoders with mean pooling.',
      'Token classification (NER) puts a small head on every output vector.',
      'Cross-encoder rerankers feed a query and a document together and score their relevance from the pooled output.',
    ],
    code: { lang: 'python', title: 'an encoder with a padding mask', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
layer = nn.TransformerEncoderLayer(d_model=32, nhead=4, dim_feedforward=64,
                                   batch_first=True, norm_first=True)
encoder = nn.TransformerEncoder(layer, num_layers=2, enable_nested_tensor=False)
encoder.eval()

x = torch.randn(2, 6, 32)                                  # 2 sentences, padded to 6 tokens
pad = torch.tensor([[False] * 6, [False] * 4 + [True] * 2])  # True = padding, ignore it

out = encoder(x, src_key_padding_mask=pad)
print(out.shape)                                           # one vector per token
sentence_vec = out[1, :4].mean(dim=0)                      # mean-pool the real tokens only
print(sentence_vec.shape)`, caption: 'Output: (2, 6, 32), one 32-value vector per position, then (32,) for the mean-pooled sentence vector of sentence 2.' },
    details: [
      'Encoders cannot generate text left to right by themselves because every position sees the future.',
      'When mean pooling, exclude padding positions, or the sentence vector will drift towards padding embeddings.',
      'Encoder-only models are trained with objectives like masked language modelling, covered in the BERT lesson.',
    ],
    myths: [
      ['"Encoders are obsolete since LLMs."', 'Encoders remain the standard choice for embeddings, reranking and fast classification.'],
      ['"Padding tokens are harmless without a mask."', 'Unmasked padding takes attention weight and changes outputs. Always pass the mask.'],
    ],
    recap: ['Encoder = stack of blocks with bidirectional attention.', 'Output: one contextual vector per token.', 'Mask padding; pool for sentence-level tasks.'],
    quiz: [
      Q('What does a padding mask do?', ['Adds padding', 'Stops attention from using padding positions', 'Hides future tokens', 'Removes stop words'], 1, 'Positions marked as padding are excluded from attention, so artificial filler tokens do not change the real outputs.'),
      Q('Why is encoder attention called bidirectional?', ['It runs twice', 'Each token can attend to tokens before and after it', 'It translates both ways', 'It uses two heads'], 1, 'There is no causal mask, so every position sees the full sentence on both sides.'),
    ],
    refs: ['attention-paper', 'pytorch-transformer', 'bert-paper'],
  },
  {
    id: 'p6-2-decoder-architecture', minutes: 11, level: 'Intermediate',
    summary: 'A decoder is a stack of transformer blocks with causal (masked) self-attention, so each position sees only earlier tokens. This lets it be trained to predict the next token and then generate text one token at a time.',
    keywords: ['transformer decoder', 'causal mask', 'masked self-attention', 'autoregressive', 'decoder-only', 'kv cache', 'teacher forcing'],
    goals: ['Explain the causal mask', 'Describe training with teacher forcing', 'Describe generation one token at a time', 'Explain what the KV cache stores'],
    what: 'A **decoder** uses **causal self-attention**: a mask sets scores for future positions to negative infinity, so after softmax their weights are zero. Position t sees only tokens 0..t. During **training**, the model reads a whole sequence at once and learns to predict every next token in parallel (**teacher forcing**). During **generation**, it predicts one token, appends it, and repeats. A **KV cache** stores past keys and values so each new token does not recompute them.',
    why: 'GPT-style LLMs are decoder-only transformers. Understanding the causal mask explains why generation is sequential, why output speed is measured in tokens per second, and why long conversations use a lot of memory.',
    analogy: 'Writing a story with a sheet of paper covering everything after the current word. You can reread what you wrote but never peek ahead, so you write one word at a time.',
    steps: [
      S('The causal mask', 'MASK', 'Entries above the diagonal are -inf. After softmax they become 0, so row t spreads its weight over positions 0 to t only.', {
        ents: {
          m: heat(0, 0, [[1, 0, 0, 0, 0], [0.5, 0.5, 0, 0, 0], [0.33, 0.33, 0.33, 0, 0], [0.25, 0.25, 0.25, 0.25, 0], [0.2, 0.2, 0.2, 0.2, 0.2]], { title: 'softmax of equal scores + causal mask', rowLabels: ['t0', 't1', 't2', 't3', 't4'], colLabels: ['t0', 't1', 't2', 't3', 't4'], c: 'o', cell: 46, mask: true, showV: true }),
        },
      }, { hud: [['Future weights', '0']] }),
      S('Training in parallel', 'TEACHER FORCING', 'The whole sentence goes in at once. Each position predicts the next token, so one sentence of 5 tokens gives 4 training targets in a single pass.', {
        ents: {
          m: null,
          i: toks(0, -50, [{ t: 'the' }, { t: 'server' }, { t: 'is' }, { t: 'down' }], { title: 'input positions' }),
          t: toks(0, 50, [{ t: 'server', c: 'g' }, { t: 'is', c: 'g' }, { t: 'down', c: 'g' }, { t: '.', c: 'g' }], { title: 'targets (shifted by one)' }),
        },
      }, { hud: [['Targets per pass', 4]] }),
      S('Generating one token at a time', 'GENERATE', 'At inference there is no future text. The model predicts a token, appends it to the input, and runs again. Each new token costs one forward pass.', {
        ents: {
          i: null, t: null,
          a: toks(-150, -40, [{ t: 'the' }, { t: 'server' }, { t: 'is' }], { title: 'context' }),
          d: card(150, -40, 'decoder', ['predicts next token'], { tone: 'amber' }),
          o: toks(0, 90, [{ t: 'the' }, { t: 'server' }, { t: 'is' }, { t: 'down', c: 'g' }], { title: 'context + new token' }),
        },
        links: { ad: ln('a', 'd'), do: ln('d', 'o', { label: 'append' }) },
      }, { hud: [['Passes for 100 tokens', 100]], events: [pk('ad', 'context', { c: 'request' }), pulse('d'), pk('do', '"down"', { c: 'message' })] }),
      S('The KV cache', 'CACHE', 'Keys and values for past tokens never change under a causal mask, so they are stored and reused. Only the newest token computes fresh Q, K, V. The cache grows with every token, which is why long contexts need lots of GPU memory.', {
        ents: {
          a: null, d: null, o: null,
          c: heat(-120, 0, [[0.6, 0.6, 0.6, 0.6], [0.6, 0.6, 0.6, 0.6], [0.6, 0.6, 0.6, 0.6]], { title: 'cached K and V (past tokens)', rowLabels: ['the', 'server', 'is'], c: 'b', cell: 30 }),
          n: heat(180, 0, [[0.9, 0.9, 0.9, 0.9]], { title: 'new token: fresh Q, K, V', rowLabels: ['down'], c: 'o', cell: 30 }),
        },
        links: { nc: ln('n', 'c', { label: 'attend to cache' }) },
      }, { hud: [['Recompute past K/V', 'no', 'good'], ['Cache size', 'grows per token']] }),
    ],
    examples: [
      'Chat assistants stream output token by token because the decoder produces one token per pass.',
      'Serving engines track KV cache memory per request to decide how many conversations fit on one GPU.',
      'Code completion models are decoders that continue the code before the cursor.',
    ],
    code: { lang: 'python', title: 'build and apply a causal mask', src: `
import torch
import torch.nn as nn

mask = nn.Transformer.generate_square_subsequent_mask(5)
print(mask)                                # -inf above the diagonal: no peeking ahead

scores = torch.zeros(5, 5) + mask          # pretend all raw scores are equal
print(scores.softmax(dim=-1))              # row t spreads weight over tokens 0..t only`, caption: 'Output: a 5 x 5 mask with -inf above the diagonal, then the softmax rows 1, 1/2, 1/3, 1/4, 1/5 spread only over earlier positions.' },
    details: [
      'Decoder-only models use only masked self-attention. In the encoder-decoder design, decoder blocks also contain cross-attention, covered next.',
      'Generation speed has two phases: processing the prompt (prefill, parallel) and producing tokens (decode, sequential).',
      'Masking is applied by adding -inf before softmax, not by zeroing weights after it, so each row still sums to 1.',
    ],
    myths: [
      ['"The model sees the whole answer while writing it."', 'Each token is chosen seeing only the prompt and the tokens already generated.'],
      ['"Training is also one token at a time."', 'With teacher forcing, all positions of a training sequence are predicted in one parallel pass.'],
    ],
    recap: ['Causal mask: each position sees only the past.', 'Training predicts all next tokens in parallel.', 'Generation is one token per pass, sped up by the KV cache.'],
    quiz: [
      Q('What does the causal mask prevent?', ['Attention to padding', 'Attention to future positions', 'Attention to the first token', 'Gradient flow'], 1, 'Scores for later positions are set to minus infinity, so a token cannot use information from tokens that come after it.'),
      Q('What does the KV cache store?', ['Past queries', 'Keys and values of past tokens', 'The final answer', 'The vocabulary'], 1, 'Under a causal mask past keys and values do not change, so they are stored and reused for every new token.'),
    ],
    refs: ['attention-paper', 'gpt2-paper', 'pytorch-transformer', 'hf-generation'],
  },
  {
    id: 'p6-2-encoder-decoder-architecture', minutes: 10, level: 'Intermediate',
    summary: 'The encoder-decoder transformer reads an input with an encoder and writes an output with a decoder that consults the encoder through cross-attention. It suits tasks that map one sequence to another, such as translation.',
    keywords: ['encoder-decoder', 'sequence to sequence', 'seq2seq', 'cross-attention', 't5', 'translation', 'summarization'],
    goals: ['Describe the encoder-decoder data flow', 'Explain cross-attention', 'Know which tasks fit this design', 'Compare it with decoder-only models'],
    what: 'The original transformer is an **encoder-decoder** (sequence-to-sequence) model. The **encoder** reads the full source text with bidirectional attention. The **decoder** generates the target text with causal self-attention, and each decoder block adds **cross-attention**: queries come from the decoder, keys and values come from the encoder output. T5 and BART are well-known encoder-decoder models.',
    why: 'It is the classic design for translation and summarisation, and you will meet it in speech recognition (Whisper is an encoder-decoder) and many specialised models. Knowing it also explains where the "encoder" and "decoder" names in modern families come from.',
    analogy: 'An interpreter at a conference. They listen to the full sentence first (encoder), then speak the translation word by word, glancing back at their notes of the original whenever needed (cross-attention).',
    steps: [
      S('Two stacks', 'LAYOUT', 'The source goes into the encoder. The decoder receives the target tokens generated so far and the encoder output.', {
        ents: {
          s: toks(-280, -90, [{ t: 'Der' }, { t: 'Server' }, { t: 'ist' }, { t: 'down' }], { title: 'source' }),
          e: stk(...xy(-200, 60), ['enc block 1', 'enc block 2'], { label: 'encoder', colors: ['blue', 'blue'] }),
          d: stk(...xy(160, 60), ['dec block 1', 'dec block 2'], { label: 'decoder', colors: ['orange', 'orange'] }),
          t: toks(260, -90, [{ t: 'The' }, { t: 'server' }], { title: 'target so far' }),
        },
        links: { se: ln('s', 'e'), ed: ln('e', 'd', { label: 'memory' }), td: ln('t', 'd') },
      }, { hud: [['Stacks', 2]], events: [pk('se', 'source', { c: 'request' }), pk('ed', 'encoded', { c: 'message' }), pk('td', 'prefix', { c: 'request' })] }),
      S('Cross-attention', 'CROSS', 'Inside each decoder block: masked self-attention over the target, then cross-attention where decoder queries look at encoder keys and values, then the feed-forward layer.', {
        ents: {
          s: null, t: null, e: null,
          d: stk(...xy(0, 40), ['masked self-attention', 'cross-attention', 'feed-forward'], { label: 'one decoder block', colors: ['orange', 'purple', 'blue'] }),
          q: card(260, -60, 'queries', ['from the decoder'], { tone: 'amber' }),
          k: card(-260, -60, 'keys and values', ['from the encoder output'], { tone: 'blue' }),
        },
      }, { hud: [['Q from', 'decoder'], ['K, V from', 'encoder']] }),
      S('Alignment', 'ALIGN', 'When producing "is", cross-attention concentrates on "ist". Illustrative weights for the next target word.', {
        ents: {
          d: null, q: null, k: null,
          h: heat(0, 0, [[0.85, 0.1, 0.03, 0.02], [0.05, 0.85, 0.05, 0.05], [0.02, 0.05, 0.88, 0.05], [0.02, 0.05, 0.08, 0.85]], { title: 'cross-attention (illustrative)', rowLabels: ['The', 'server', 'is', 'down'], colLabels: ['Der', 'Server', 'ist', 'down'], c: 'p', cell: 44, rowHL: 2, showV: true }),
        },
      }, { hud: [['"is" -> "ist"', '0.88']] }),
      S('When to use which', 'CHOOSE', 'Encoder-decoder models are efficient for input-to-output tasks with a clear source. Decoder-only LLMs handle the same tasks by putting the source in the prompt, which is simpler to scale and is why most general LLMs are decoder-only.', {
        ents: {
          h: null,
          t: tbl(0, 0, ['family', 'attention', 'typical tasks'], [['encoder-only', 'bidirectional', 'classify, embed, tag'], ['decoder-only', 'causal', 'chat, generation, general LLMs'], ['encoder-decoder', 'bidirectional + causal + cross', 'translate, summarise, speech-to-text']], { title: 'three transformer families', hl: { 2: 'p' } }),
        },
      }, { hud: [['Examples', 'T5, BART, Whisper']] }),
    ],
    examples: [
      'Machine translation systems such as the original transformer and Marian models.',
      'Whisper transcribes audio by encoding the spectrogram and decoding text tokens.',
      'T5 frames every task as text-to-text, for example "summarize: <article>".',
    ],
    code: { lang: 'python', title: 'nn.Transformer: encoder and decoder together', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
model = nn.Transformer(d_model=32, nhead=4, num_encoder_layers=2, num_decoder_layers=2,
                       dim_feedforward=64, batch_first=True)
model.eval()

src = torch.randn(1, 7, 32)                # source sentence: 7 token embeddings
tgt = torch.randn(1, 4, 32)                # target so far: 4 token embeddings
causal = nn.Transformer.generate_square_subsequent_mask(4)

out = model(src, tgt, tgt_mask=causal)     # decoder reads the encoder output via cross-attention
print(out.shape)                           # one vector per target position`, caption: 'Output: (1, 4, 32), one vector per target position. A final linear layer would map each to vocabulary scores.' },
    details: [
      'The encoder runs once per input; only the decoder runs once per generated token, which can make encoder-decoder models efficient for long inputs and short outputs.',
      'Cross-attention keys and values can be cached once per input, just like the self-attention KV cache.',
      'Decoder-only models can mimic this design by placing the source text in the prompt before the target.',
    ],
    myths: [
      ['"Encoder-decoder models are outdated."', 'They are still widely used in translation, speech and specialised tasks; general chat LLMs simply favour decoder-only.'],
      ['"Cross-attention is the same as self-attention."', 'Its queries and its keys/values come from two different sequences.'],
    ],
    recap: ['Encoder reads the source; decoder writes the target.', 'Cross-attention: decoder queries, encoder keys and values.', 'Good fit for translation, summarisation, speech.'],
    quiz: [
      Q('In cross-attention, where do the keys and values come from?', ['The decoder', 'The encoder output', 'The vocabulary', 'The loss'], 1, 'Decoder positions ask the questions, and the encoder output supplies the keys and values so the decoder can consult the source.'),
      Q('Which model is an encoder-decoder?', ['GPT-2', 'BERT', 'T5', 'A bag-of-words classifier'], 2, 'T5 has both an encoder and a decoder and treats every task as converting input text to output text.'),
    ],
    refs: ['attention-paper', 't5-paper', 'pytorch-transformer'],
  },
  {
    id: 'p6-2-bert-architecture', minutes: 11, level: 'Intermediate',
    summary: 'BERT is an encoder-only transformer pretrained by predicting masked words from both sides. BERT-base has 12 layers, width 768, 12 heads and about 110 million parameters, and is fine-tuned for classification, tagging and search.',
    keywords: ['bert', 'masked language modeling', 'mlm', 'next sentence prediction', 'cls token', 'wordpiece', 'fine-tuning', 'encoder-only'],
    goals: ['Describe BERT\'s architecture and size', 'Explain masked language modelling', 'Know the role of [CLS] and [SEP]', 'Know what BERT is and is not good for'],
    what: '**BERT** (Bidirectional Encoder Representations from Transformers, Google, 2018) is an **encoder-only** transformer. It was pretrained on books and Wikipedia with **masked language modelling (MLM)**: 15% of token positions are selected and the model must predict the original tokens from context on both sides. It also used next sentence prediction, which later work found less useful. Input starts with a **[CLS]** token and separates segments with **[SEP]**. BERT-base: 12 layers, hidden size 768, 12 heads, 512 positions, about 110M parameters.',
    why: 'BERT made "pretrain once, fine-tune for each task" the standard recipe in NLP. Its descendants (RoBERTa, DeBERTa, ModernBERT and many embedding models) still power classification, NER, rerankers and retrieval.',
    analogy: 'A fill-in-the-blanks exercise. Covering random words in a page and guessing them from the rest of the page forces you to understand grammar, facts and context on both sides of the gap.',
    steps: [
      S('Masked language modelling', 'MLM', 'Some tokens are replaced by [MASK]. The model predicts the original token using both left and right context.', {
        ents: {
          i: toks(0, -60, [{ t: '[CLS]', c: 's' }, { t: 'the' }, { t: 'invoice' }, { t: '[MASK]', c: 'o' }, { t: 'overdue' }, { t: '[SEP]', c: 's' }], { title: 'input' }),
          p: bars(0, 80, [{ l: 'is', v: 0.82, vl: '0.82', c: 'g' }, { l: 'was', v: 0.12, vl: '0.12', c: 'b' }, { l: 'looks', v: 0.04, vl: '0.04', c: 'b' }], { title: 'predictions at [MASK] (illustrative)', w: 320 }),
        },
      }, { hud: [['Masked share', '15% of positions']] }),
      S('Special tokens and segments', 'INPUT', 'Every input starts with [CLS]. Two segments, such as a question and a passage, are separated by [SEP] and marked with segment ids 0 and 1.', {
        ents: {
          i: null, p: null,
          t: toks(0, -30, [{ t: '[CLS]', c: 's' }, { t: 'refund', sub: 'seg 0' }, { t: 'time', sub: 'seg 0' }, { t: '?', sub: 'seg 0' }, { t: '[SEP]', c: 's' }, { t: 'within', sub: 'seg 1', c: 'b' }, { t: '5', sub: 'seg 1', c: 'b' }, { t: 'days', sub: 'seg 1', c: 'b' }, { t: '[SEP]', c: 's' }], { title: 'sentence pair input' }),
          c: card(0, 100, 'embedding = token + position + segment', ['3 learned tables, added together'], { tone: 'paper' }),
        },
      }, { hud: [['Max positions', 512]] }),
      S('Where 110M parameters go', 'SIZE', 'Embeddings take 23.8M (mostly the 30,522-word vocabulary x 768), each of the 12 layers 7.09M, and the pooler 0.59M: 109,482,240 in total.', {
        ents: {
          t: null, c: null,
          b: bars(0, 0, [{ l: 'embeddings', v: 23.84, vl: '23.84', c: 'p' }, { l: '12 layers', v: 85.05, vl: '85.05', c: 'o' }, { l: 'pooler', v: 0.59, vl: '0.59', c: 's' }], { title: 'BERT-base parameters (millions)', w: 420 }),
        },
      }, { hud: [['Total', '109,482,240']] }),
      S('Fine-tune with a small head', 'FINE-TUNE', 'For classification, a linear layer reads the [CLS] output. For NER, a linear layer reads every token output. All weights are updated on the labelled task data.', {
        ents: {
          b: null,
          e: stk(...xy(-120, 40), ['12 encoder layers'], { label: 'pretrained BERT', colors: ['blue'] }),
          c: card(180, -60, 'classification head', ['[CLS] -> label'], { tone: 'green' }),
          n: card(180, 70, 'token head', ['each token -> entity tag'], { tone: 'amber' }),
        },
        links: { ec: ln('e', 'c'), en: ln('e', 'n') },
      }, { hud: [['Labelled data needed', 'small']], events: [pk('ec', '[CLS]', { c: 'request' }), pk('en', 'tokens', { c: 'request' })] }),
    ],
    examples: [
      'Fine-tuning a BERT-family model on a few thousand labelled support tickets for intent routing.',
      'Cross-encoder rerankers built on BERT-style encoders score query-passage pairs in RAG systems.',
      'Many sentence embedding models start from a BERT-style encoder and are further trained with contrastive objectives.',
    ],
    code: { lang: 'python', title: 'count BERT-base parameters from its configuration', src: `
# Count BERT-base parameters from its published configuration
vocab, hidden, layers, ff, max_pos, types = 30522, 768, 12, 3072, 512, 2

embeddings = (vocab + max_pos + types) * hidden + 2 * hidden          # + LayerNorm
attention = 4 * (hidden * hidden + hidden)                             # Q, K, V, output
feed_forward = hidden * ff + ff + ff * hidden + hidden
per_layer = attention + feed_forward + 2 * (2 * hidden)                # + 2 LayerNorms
pooler = hidden * hidden + hidden

total = embeddings + layers * per_layer + pooler
print(f"embeddings {embeddings:,}")
print(f"per layer  {per_layer:,}")
print(f"total      {total:,}")`, caption: 'Output: embeddings 23,837,184, per layer 7,087,872, total 109,482,240, which matches the published BERT-base checkpoint size.' },
    details: [
      'Of the selected 15% of positions, 80% are replaced with [MASK], 10% with a random token and 10% left unchanged, so the model cannot rely on seeing [MASK].',
      'BERT uses a WordPiece vocabulary of about 30,000 tokens.',
      'RoBERTa (2019) showed that training longer on more data, dropping next sentence prediction and masking dynamically all improve results.',
    ],
    myths: [
      ['"BERT can chat like an LLM."', 'BERT is an encoder trained to fill blanks, not to generate continuations. It is used for understanding tasks.'],
      ['"Fine-tuning BERT needs huge datasets."', 'Because it is pretrained, a few thousand labelled examples often give strong results.'],
    ],
    recap: ['BERT = encoder-only, pretrained with masked language modelling.', '[CLS] for sentence tasks, [SEP] between segments.', 'BERT-base: 12 x 768, about 110M parameters.'],
    quiz: [
      Q('What is BERT\'s main pretraining task?', ['Next-token prediction', 'Predicting masked tokens using both sides of context', 'Translation', 'Image captioning'], 1, 'Masked language modelling hides some tokens and asks the encoder to recover them from left and right context.'),
      Q('For sentence classification with BERT, which output is commonly fed to the head?', ['The last token', 'The [CLS] token output', 'The [SEP] token', 'A random token'], 1, 'The [CLS] position is trained to summarise the input, so a classifier is placed on its output vector.'),
    ],
    refs: ['bert-paper', 'hf-llm-course', 'illustrated-transformer'],
  },
  {
    id: 'p6-2-gpt-architecture', minutes: 11, level: 'Intermediate',
    summary: 'GPT models are decoder-only transformers trained to predict the next token. GPT-2 small has 12 layers, width 768 and about 124 million parameters; the same design, scaled up and refined, underlies most of today\'s LLMs.',
    keywords: ['gpt', 'decoder-only', 'generative pretrained transformer', 'next-token prediction', 'gpt-2', 'weight tying', 'language model head'],
    goals: ['Describe the GPT data flow', 'Count GPT-2 small parameters', 'Explain the language model head and weight tying', 'Link GPT to modern LLM families'],
    what: '**GPT** (Generative Pretrained Transformer, OpenAI, 2018 onwards) is a **decoder-only** transformer: token embeddings plus position information, a stack of blocks with causal self-attention, a final layer norm, and a **language model head** that maps each output vector to a score for every vocabulary token. It is trained on large text corpora to predict the next token. GPT-2 small: 12 layers, width 768, 12 heads, 1,024 positions, 50,257-token BPE vocabulary, 124M parameters. Many later LLM families keep this outline and change details such as RoPE, RMSNorm, gated MLPs and grouped-query attention.',
    why: 'This is the architecture behind most chat assistants and code models you will build with. Knowing its parts helps you read model cards, estimate memory and understand behaviours such as context limits.',
    analogy: 'An extremely well-read autocomplete. It has read a huge library and learned which word tends to come next, and when that skill is big enough it can continue almost any text sensibly.',
    steps: [
      S('Data flow', 'FLOW', 'Tokens become vectors, flow up through causal blocks, and the last position\'s vector is turned into scores over the whole vocabulary.', {
        ents: {
          i: toks(-300, 0, [{ t: 'the' }, { t: 'server' }, { t: 'is' }], { title: 'tokens', maxW: 1 }),
          e: card(-130, 0, 'embed', ['token + position'], { tone: 'paper' }),
          b: stk(...xy(60, 40), ['causal block x 12', 'final LayerNorm'], { label: 'decoder stack', colors: ['orange', 'slab'] }),
          h: card(300, 0, 'LM head', ['768 -> 50,257 scores'], { tone: 'green' }),
        },
        links: { ie: ln('i', 'e'), eb: ln('e', 'b'), bh: ln('b', 'h') },
      }, { hud: [['Output', 'next-token scores']], events: [pk('ie', 'ids', { c: 'request' }), pk('eb', 'vectors', { c: 'request' }), pk('bh', 'last vector', { c: 'request' }), note('h', '"down"')] }),
      S('Scores to a next token', 'HEAD', 'The LM head produces one score (logit) per vocabulary token. Softmax turns them into probabilities, and a decoding rule picks the next token. Values shown are illustrative.', {
        ents: {
          i: null, e: null, b: null, h: null,
          p: bars(0, 0, [{ l: 'down', v: 0.41, vl: '0.41', c: 'g' }, { l: 'up', v: 0.22, vl: '0.22', c: 'b' }, { l: 'slow', v: 0.14, vl: '0.14', c: 'b' }, { l: 'back', v: 0.09, vl: '0.09', c: 'b' }, { l: 'other', v: 0.14, vl: '0.14', c: 's' }], { title: 'P(next token | "the server is")', w: 440 }),
        },
      }, { hud: [['Vocabulary', '50,257']] }),
      S('Where 124M parameters go', 'SIZE', 'Token embeddings (50,257 x 768) take 38.6M, positions 0.8M, and each block 7.09M. The output head reuses the token embedding matrix (weight tying), so it adds no new parameters.', {
        ents: {
          p: null,
          c: bars(0, 0, [{ l: 'token embeddings', v: 38.6, vl: '38.6', c: 'p' }, { l: 'positions', v: 0.79, vl: '0.79', c: 'p' }, { l: '12 blocks', v: 85.05, vl: '85.05', c: 'o' }, { l: 'final norm', v: 0.0015, vl: '0.0015', c: 's' }], { title: 'GPT-2 small parameters (millions)', w: 440 }),
        },
      }, { hud: [['Total', '124,439,808'], ['Embedding share', '32%']] }),
      S('Scaling the same recipe', 'SCALE', 'Later models keep the decoder-only outline and grow depth, width, data and context, while swapping parts for better ones. Exact architectures of closed models are often not published.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['model', 'layers', 'width', 'parameters', 'context'], [['GPT-2 small (2019)', '12', '768', '124M', '1,024'], ['GPT-2 XL (2019)', '48', '1,600', '1.5B', '1,024'], ['GPT-3 (2020)', '96', '12,288', '175B', '2,048']], { title: 'published GPT sizes', hl: { 0: 'g' } }),
        },
      }, { hud: [['Design', 'decoder-only']] }),
    ],
    examples: [
      'Chat assistants are GPT-style decoders further tuned to follow instructions.',
      'Open-weight families such as Llama, Mistral and Qwen use the decoder-only outline with modern components.',
      'nanoGPT-style projects train small GPT models from scratch on a single GPU to teach the architecture.',
    ],
    code: { lang: 'python', title: 'count GPT-2 small parameters', src: `
# Count GPT-2 small parameters from its published configuration
vocab, d, layers, ctx = 50257, 768, 12, 1024

embeddings = vocab * d + ctx * d                       # token + learned position embeddings
attention = d * 3 * d + 3 * d + d * d + d               # fused QKV projection + output projection
mlp = d * 4 * d + 4 * d + 4 * d * d + d
per_layer = attention + mlp + 2 * (2 * d)               # + 2 LayerNorms
total = embeddings + layers * per_layer + 2 * d         # + final LayerNorm
print(f"per layer {per_layer:,}")
print(f"total     {total:,}")                           # output layer reuses the token embeddings
print(f"share in embeddings {embeddings / total:.0%}")`, caption: 'Output: per layer 7,087,872, total 124,439,808 (the published GPT-2 small size), with 32% of parameters in the embeddings.' },
    details: [
      'Weight tying uses the same matrix to embed input tokens and to score output tokens, saving parameters in small models; many large models keep them separate.',
      'GPT-2 used learned absolute positions and post-attention GELU MLPs. Many newer open models use RoPE, RMSNorm and SwiGLU instead.',
      'Per-block parameters are the same as BERT-base at width 768, because both use standard blocks of that width; the difference is the causal mask, vocabulary and training objective.',
    ],
    myths: [
      ['"GPT models look up answers in a database."', 'They generate text token by token from learned weights. Any lookup must be added by the application, for example with retrieval.'],
      ['"Bigger vocabulary is always free."', 'The embedding and output matrices grow with vocabulary size; in small models they are a large share of all parameters.'],
    ],
    recap: ['GPT = decoder-only transformer + LM head.', 'Trained to predict the next token.', 'GPT-2 small: 12 x 768, 124M parameters; modern LLMs scale this design.'],
    quiz: [
      Q('What does the language model head output for each position?', ['A single word', 'A score for every token in the vocabulary', 'An attention map', 'A sentence embedding'], 1, 'The head maps the final vector to one logit per vocabulary entry, which softmax turns into next-token probabilities.'),
      Q('What is weight tying in GPT-2?', ['Sharing weights between layers', 'Reusing the token embedding matrix as the output head', 'Freezing the embeddings', 'Merging attention heads'], 1, 'The same matrix maps tokens to vectors and vectors back to token scores, so the head adds no extra parameters.'),
    ],
    refs: ['gpt2-paper', 'gpt3-paper', 'attention-paper', 'illustrated-transformer'],
  },
];
