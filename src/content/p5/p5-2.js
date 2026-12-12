// Phase 5, section 2: Deep Learning Architectures
import { Q, S, bars, blk, card, heat, ln, mx, net, pk, plot, pts, tbl, toks, xy, curve, fn, label } from '../../engine/kit.js';

// 5 x 5 image: dark left (0), bright right (1); vertical-edge kernel; valid convolution computed below
const IMG = [0, 1, 2, 3, 4].map(() => [0, 0, 1, 1, 1]);
const KER = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]];
const CONV = [0, 1, 2].map(i => [0, 1, 2].map(j => { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += IMG[i + a][j + b] * KER[a][b]; return s; }));

export default [
  {
    id: 'p5-2-feedforward-neural-networks', minutes: 11, level: 'Beginner',
    summary: 'A feedforward network (multilayer perceptron) passes data through dense layers in one direction, from input to output. With hidden layers and non-linear activations it can learn curved decision boundaries.',
    keywords: ['feedforward neural network', 'multilayer perceptron', 'mlp', 'dense layers', 'universal approximation', 'tabular data', 'hidden layers'],
    goals: ['Describe the structure of an MLP', 'Show how hidden layers create non-linear boundaries', 'Train a small MLP in PyTorch', 'Know where MLPs are used today'],
    what: 'A **feedforward neural network**, or **multilayer perceptron (MLP)**, is a stack of dense layers with activations between them. Information flows strictly forward: no loops and no memory between inputs. Each input is processed independently. The **universal approximation theorem** says an MLP with one wide enough hidden layer can approximate any continuous function on a bounded region, though in practice depth and training data decide what it actually learns.',
    why: 'MLPs are the simplest deep networks and the building block inside every larger architecture: each transformer layer contains an MLP (the feed-forward block). They are also used directly as classification heads on top of embeddings and for some tabular problems.',
    analogy: 'A relay of translators, each rephrasing the message in a more useful vocabulary, until the last one can simply read off the answer.',
    steps: [
      S('Layers in a straight line', 'STRUCTURE', 'Two inputs, two hidden layers of 16 ReLU units, and two output scores. Every connection points forward; nothing loops back.', {
        ents: {
          n: net(0, 0, [2, 5, 5, 2], { title: '2 -> 16 -> 16 -> 2 (drawn smaller)', labels: ['input', 'hidden 1', 'hidden 2', 'output'] }),
        },
      }, { hud: [['Parameters', 354]] }),
      S('A curved problem', 'DATA', '1,000 points in a square; class 1 lies inside a circle of radius about 0.71. No straight line separates the classes, so logistic regression would fail.', {
        ents: {
          n: null,
          p: plot(0, 0, { w: 360, h: 300, xr: [-1, 1], yr: [-1, 1], title: 'inside the circle = class 1', items: { c: curve(fn(x => Math.sqrt(Math.max(0, 0.5 - x * x)), -0.707, 0.707, 40), { c: 'g' }), c2: curve(fn(x => -Math.sqrt(Math.max(0, 0.5 - x * x)), -0.707, 0.707, 40), { c: 'g' }), d: pts([[0.1, 0.2, 'o'], [-0.3, 0.1, 'o'], [0.4, -0.3, 'o'], [-0.2, -0.4, 'o'], [0.0, 0.5, 'o'], [-0.5, 0.2, 'o'], [0.8, 0.7, 'b'], [-0.9, 0.4, 'b'], [0.7, -0.8, 'b'], [-0.6, -0.8, 'b'], [0.9, 0.1, 'b'], [-0.1, 0.9, 'b']], { r: 5 }) } }),
        },
      }, { hud: [['Boundary', 'a circle']] }),
      S('Hidden units bend the boundary', 'HIDDEN', 'Each ReLU unit in the first hidden layer draws a line and keeps one side. The next layers combine these pieces into a closed, curved shape. After 300 epochs with Adam, the network classifies 99.9% of the training points correctly.', {
        ents: {
          p: null,
          c: card(0, 0, 'training result', ['300 full-batch epochs, Adam lr 0.01', 'final cross-entropy 0.009', { t: 'training accuracy 0.999', c: 'g', b: 1 }, 'a held-out set would be the real test'], { tone: 'green' }),
        },
      }, { hud: [['Accuracy', 0.999, 'good']] }),
      S('Where MLPs fit today', 'USES', 'MLPs process fixed-size vectors. They do not share weights across positions, so images and text use convolutions or attention instead, with MLP blocks inside.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['use', 'role of the MLP'], [['classifier head on embeddings', 'the whole model'], ['transformer layer', 'feed-forward block after attention'], ['tabular data', 'possible; boosted trees are often stronger'], ['images and text directly', 'poor fit: no weight sharing']], { title: 'MLPs in practice' }),
        },
      }, { hud: [['Input', 'fixed-size vector']] }),
    ],
    examples: [
      'A two-layer MLP on top of sentence embeddings to classify support tickets into 12 intents.',
      'The feed-forward sublayer inside every transformer block, often four times wider than the model dimension.',
      'A small MLP that predicts response latency from request features.',
    ],
    code: { lang: 'python', title: 'an MLP learns a circular boundary', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
X = torch.rand(1000, 2) * 2 - 1                       # points in a square
y = ((X ** 2).sum(dim=1) < 0.5).long()                 # class 1 inside a circle

model = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 16), nn.ReLU(), nn.Linear(16, 2))
opt = torch.optim.Adam(model.parameters(), lr=0.01)
for epoch in range(300):
    opt.zero_grad()
    loss = nn.functional.cross_entropy(model(X), y)
    loss.backward()
    opt.step()

acc = (model(X).argmax(dim=1) == y).float().mean().item()
print(round(loss.item(), 3), round(acc, 3))
print(sum(p.numel() for p in model.parameters()))`, caption: 'Output: 0.009 0.999 (final loss and training accuracy), then 354 parameters.' },
    details: [
      'The universal approximation theorem guarantees that a suitable network exists, not that training will find it or that it will generalise.',
      'For tabular data, gradient-boosted trees often beat MLPs unless the dataset is large or the features are embeddings.',
      'Common MLP widths shrink or stay constant towards the output, for example 512 -> 256 -> n_classes.',
    ],
    myths: [
      ['"MLPs are obsolete."', 'They are inside every transformer and are the standard head for embedding-based classifiers.'],
      ['"One hidden layer is always enough because of universal approximation."', 'It may need an impractically large width; deeper networks often learn the same function with far fewer parameters.'],
    ],
    recap: ['An MLP is dense layers with activations, flowing one way.', 'Hidden layers let it learn curved boundaries.', 'It is the building block inside larger architectures.'],
    quiz: [
      Q('What does "feedforward" mean?', ['The network has loops', 'Data flows from input to output without cycles or memory between inputs', 'The network predicts the future', 'Weights are fixed'], 1, 'A feedforward network processes each input in one forward direction, with no recurrent connections.'),
      Q('Why can\'t logistic regression separate points inside a circle from points outside?', ['It needs more data', 'Its decision boundary is a straight line', 'It cannot use two features', 'It only works on text'], 1, 'Logistic regression draws a linear boundary, while a circle needs a curved one.'),
    ],
    refs: ['d2l-mlp', 'pytorch-buildmodel', 'dlbook'],
  },
  {
    id: 'p5-2-convolutional-neural-networks-cnn', minutes: 13, level: 'Intermediate',
    summary: 'Convolutional neural networks slide small learned filters across an image, reusing the same weights at every position. This finds local patterns such as edges with far fewer parameters than dense layers.',
    keywords: ['convolutional neural network', 'cnn', 'convolution', 'kernel', 'filter', 'feature map', 'stride', 'padding', 'pooling', 'weight sharing', 'resnet'],
    goals: ['Compute a convolution by hand', 'Explain weight sharing and parameter savings', 'Track shapes through convolution and pooling', 'Describe how CNN layers build up features'],
    what: 'A **convolutional layer** slides a small **kernel** (filter), for example 3 x 3, over the input and computes a weighted sum at each position, producing a **feature map**. The same kernel weights are used everywhere (**weight sharing**), so a pattern is recognised wherever it appears. **Padding** adds a border to control output size, **stride** sets the step, and **pooling** downsamples. Stacks of these layers, often with residual connections as in **ResNet**, form a **CNN**.',
    why: 'CNNs made modern computer vision work, from photo search to document scanning and medical imaging. They are still widely used where efficiency matters, and their ideas (local patterns, weight sharing, hierarchy of features) explain much of how image models see. Vision transformers have taken over many large-scale tasks, but CNNs remain common in production.',
    analogy: 'Sliding a small stencil across a page and marking every place the stencil\'s pattern matches. One stencil finds vertical edges anywhere on the page.',
    steps: [
      S('An image and a filter', 'KERNEL', 'A 5 x 5 grayscale image is dark on the left (0) and bright on the right (1). A 3 x 3 kernel with -1 on the left column and +1 on the right responds to dark-to-bright vertical edges.', {
        ents: {
          i: mx(-230, 0, IMG, { title: 'image (5 x 5)', cell: 40 }),
          k: mx(220, 0, KER, { title: 'kernel (3 x 3)', cell: 44 }),
        },
      }, { hud: [['Kernel', '3 x 3']] }),
      S('Slide and sum', 'CONVOLVE', 'At each position, multiply the 3 x 3 window by the kernel element-wise and add. The window over columns 1 to 3 covers the edge: each row gives (-1 x 0) + (0 x 1) + (1 x 1) = 1, so the sum is 3. Over columns 2 to 4 everything is bright, and the sum is 0.', {
        ents: {
          i: { hl: { '0,1': 'o', '0,2': 'o', '0,3': 'o', '1,1': 'o', '1,2': 'o', '1,3': 'o', '2,1': 'o', '2,2': 'o', '2,3': 'o' } },
          k: null,
          o: mx(220, 0, CONV, { title: 'feature map (3 x 3)', cell: 44, hl: { '0,1': 'o' } }),
        },
      }, { hud: [['Output', '3 x 3']] }),
      S('A map of where the edge is', 'FEATURE MAP', 'The feature map holds 3 in the first two columns, where the window overlaps the edge, and 0 in the last column, where the window sees only bright pixels. The kernel found the edge without being told where it was.', {
        ents: {
          i: null,
          o: { at: [0, 0], hl: { c0: 'g', c1: 'g' }, cell: 60 },
        },
      }, { hud: [['Edge found', 'columns 0-1', 'good']] }),
      S('Weight sharing saves parameters', 'SHARING', 'A conv layer from 3 colour channels to 16 feature maps with 3 x 3 kernels has 16 x 3 x 3 x 3 + 16 = 448 parameters. A dense layer connecting the same 32 x 32 input to the same output size would need 50,348,032.', {
        ents: {
          o: null,
          b: bars(0, 0, [{ l: 'Conv2d(3, 16, 3)', v: 448, vl: '448', c: 'g' }, { l: 'equivalent dense layer', v: 50348032, vl: '50,348,032', c: 'r' }], { title: 'parameters (bar lengths not to scale)', max: 50348032 }),
        },
      }, { hud: [['Saving', 'about 112,000x']] }),
      S('Shapes through a CNN block', 'SHAPES', 'A batch of 8 RGB images of 32 x 32 has shape (8, 3, 32, 32). Conv2d with padding 1 keeps 32 x 32 and gives 16 channels; 2 x 2 max pooling halves the size. Deeper layers repeat this, building from edges to textures to object parts.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: '(8, 3, 32, 32)', sub: 'input' }, { t: '(8, 16, 32, 32)', sub: 'conv + ReLU', c: 'b' }, { t: '(8, 16, 16, 16)', sub: 'max pool', c: 'g' }], { title: 'batch, channels, height, width' }),
        },
      }, { hud: [['Pooling', 'halves H and W']] }),
    ],
    examples: [
      'Classifying photos of damaged products uploaded to a returns portal.',
      'Detecting text regions in scanned invoices before running OCR.',
      'Using a pretrained ResNet as an image feature extractor for similarity search.',
    ],
    code: { lang: 'python', title: 'convolution shapes and parameter counts', src: `
import torch
import torch.nn as nn

images = torch.randn(8, 3, 32, 32)                    # batch, channels, height, width
conv = nn.Conv2d(in_channels=3, out_channels=16, kernel_size=3, padding=1)
pool = nn.MaxPool2d(2)

h = pool(torch.relu(conv(images)))
print(tuple(conv.weight.shape), conv.weight.numel() + conv.bias.numel())
print(tuple(h.shape))

dense = nn.Linear(3 * 32 * 32, 16 * 32 * 32)          # a dense layer with the same input and output sizes
print(sum(p.numel() for p in dense.parameters()))`, caption: 'Output: (16, 3, 3, 3) 448, then (8, 16, 16, 16), then 50348032 for the dense comparison.' },
    details: [
      'Deep learning libraries actually compute cross-correlation (no kernel flip); it is still called convolution.',
      'Output size = (input + 2 x padding - kernel) / stride + 1, rounded down.',
      'Residual connections (ResNet, 2015) add a layer\'s input to its output, which made networks with 100+ layers trainable. Transformers use the same idea.',
      'Vision transformers split images into patches and use attention; CNNs and ViTs are both common, and hybrids exist.',
    ],
    myths: [
      ['"CNNs are only for images."', 'One-dimensional convolutions work on audio and time series, and they have been used on text.'],
      ['"Engineers design the filters."', 'The kernel weights are learned by backpropagation. Hand-designed edge filters were the pre-deep-learning approach.'],
    ],
    recap: ['A convolution slides a learned kernel over the input.', 'Weight sharing finds patterns anywhere with few parameters.', 'Stacked conv and pooling layers build features from edges to objects.'],
    quiz: [
      Q('How many parameters does Conv2d(1, 4, kernel_size=3) have?', ['9', '36', '40', '4'], 2, 'Each of the 4 filters has 1 x 3 x 3 = 9 weights plus one bias: 4 x 10 = 40.'),
      Q('What does weight sharing mean in a CNN?', ['Different layers share one optimiser', 'The same kernel weights are applied at every position of the input', 'Two models share a GPU', 'Weights are copied between batches'], 1, 'One kernel slides across the whole image, so a pattern is detected wherever it appears.'),
      Q('A 32 x 32 feature map goes through 2 x 2 max pooling. What is the new size?', ['32 x 32', '30 x 30', '16 x 16', '64 x 64'], 2, 'Non-overlapping 2 x 2 pooling keeps one value per 2 x 2 block, halving height and width.'),
    ],
    refs: ['cs231n-cnn', 'd2l-cnn', 'lecun-cnn', 'resnet-paper'],
  },
  {
    id: 'p5-2-recurrent-neural-networks-rnn-fundamentals', minutes: 12, level: 'Intermediate',
    summary: 'A recurrent neural network reads a sequence one step at a time, carrying a hidden state that summarises what it has seen. It shares weights across time steps but struggles with long-range dependencies.',
    keywords: ['recurrent neural network', 'rnn', 'hidden state', 'sequence', 'time step', 'unrolling', 'backpropagation through time', 'vanishing gradient', 'sequence modelling'],
    goals: ['Explain the recurrence h_t = f(x_t, h_t-1)', 'Unroll an RNN over time', 'Track RNN input and output shapes', 'Explain why plain RNNs forget long-range information'],
    what: 'A **recurrent neural network (RNN)** processes a sequence step by step. At each step t it combines the current input x_t with the previous **hidden state** h_(t-1) to produce a new hidden state: h_t = tanh(W_x x_t + W_h h_(t-1) + b). The same weights are used at every step. Training **unrolls** the network over the sequence and applies **backpropagation through time (BPTT)**.',
    why: 'RNNs introduced the idea of a learned memory for sequences and were the standard for text, speech and time series before transformers. Understanding their sequential bottleneck and vanishing gradients explains why attention and transformers replaced them for language.',
    analogy: 'Reading a sentence while keeping a running mental summary. Each new word updates the summary; by the end of a long paragraph, details from the first sentence have faded.',
    steps: [
      S('One cell, repeated', 'RECURRENCE', 'The RNN cell takes the input at step t and the previous hidden state, and outputs the new hidden state. The new state is both the output for this step and the memory passed to the next.', {
        ents: {
          x: toks(-300, 0, [{ t: 'x_t' }], { title: 'input' }),
          c: blk(...xy(0, 0), { label: 'RNN cell', color: 'purple' }),
          h: toks(300, 0, [{ t: 'h_t', c: 'p' }], { title: 'new hidden state' }),
        },
        links: { a: ln('x', 'c'), b: ln('c', 'h'), r: ln('h', 'c', { label: 'h_t-1 (next step)', curve: 0.6 }) },
      }, { hud: [['Weights', 'shared across steps']], events: [pk('a', 'x_t'), pk('b', 'h_t'), pk('r', 'memory')] }),
      S('Unrolled over a sentence', 'UNROLL', 'For "the server is down", the same cell runs four times. The final hidden state summarises the whole sequence and can feed a classifier.', {
        ents: {
          x: null, c: null, h: null,
          s: toks(0, -60, [{ t: 'the' }, { t: 'server' }, { t: 'is' }, { t: 'down' }], { title: 'inputs, one per step' }),
          k: toks(0, 60, [{ t: 'h1', c: 'p' }, { t: 'h2', c: 'p' }, { t: 'h3', c: 'p' }, { t: 'h4', c: 'p', sub: 'summary' }], { title: 'hidden states, each from the previous one' }),
        },
      }, { hud: [['Steps', 4]] }),
      S('Shapes and parameters', 'SHAPES', 'With 4 input features and a hidden size of 8, a batch of 2 sequences of length 5 gives outputs of shape (2, 5, 8) and a final state of shape (1, 2, 8). The layer has 8 x 4 + 8 x 8 + 8 + 8 = 112 parameters, whatever the sequence length.', {
        ents: {
          s: null, k: null,
          t: tbl(0, 0, ['tensor', 'shape', 'meaning'], [['x', '(2, 5, 4)', 'batch, steps, features'], ['outputs', '(2, 5, 8)', 'hidden state at every step'], ['h_last', '(1, 2, 8)', 'layers, batch, hidden'], ['parameters', '112', 'independent of length']], { title: 'nn.RNN(4, 8, batch_first=True)' }),
        },
      }, { hud: [['Parameters', 112]] }),
      S('Long-range memory fades', 'VANISHING', 'Gradients flowing back through many steps are multiplied by the recurrent weights and tanh slopes again and again, so they shrink (or explode). In practice plain RNNs struggle to connect information more than a few dozen steps apart.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 520, h: 230, xr: [0, 40], yr: [0, 1], title: 'gradient size reaching earlier steps (illustrative, factor 0.8 per step)', items: { c: curve(fn(k => Math.pow(0.8, k), 0, 40, 40), { c: 'r' }), l: label([20, 0.2], '0.8 to the power 20 = 0.012', { c: 'r', anchor: 'start' }) } }),
        },
      }, { hud: [['Problem', 'vanishing gradients', 'warn']] }),
      S('A sequential bottleneck', 'SPEED', 'Step 5 cannot start until step 4 finishes, so RNNs cannot process a sequence in parallel on a GPU. Transformers remove this by letting every position attend to every other at once.', {
        ents: {
          p: null,
          a: card(-220, 0, 'RNN', ['one step at a time', 'memory squeezed into h', { t: 'slow on long sequences', c: 'r' }], { tone: 'red' }),
          b: card(220, 0, 'transformer', ['all positions in parallel', 'direct links via attention', { t: 'fast on GPUs', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Successor', 'LSTM, then transformers']] }),
    ],
    examples: [
      'Early neural machine translation systems built on recurrent encoders and decoders.',
      'Small RNNs for on-device keyword spotting or sensor streams where memory is tight.',
      'Recent recurrent and state-space models that aim to combine parallel training with step-by-step inference.',
    ],
    code: { lang: 'python', title: 'nn.RNN and the same recurrence by hand', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
rnn = nn.RNN(input_size=4, hidden_size=8, batch_first=True)
x = torch.randn(2, 5, 4)                              # 2 sequences, 5 steps, 4 features per step
outputs, h_last = rnn(x)
print(tuple(outputs.shape), tuple(h_last.shape))
print(sum(p.numel() for p in rnn.parameters()))

# the same recurrence written by hand for one sequence
h = torch.zeros(8)
for t in range(5):
    h = torch.tanh(x[0, t] @ rnn.weight_ih_l0.T + rnn.bias_ih_l0 + h @ rnn.weight_hh_l0.T + rnn.bias_hh_l0)
print(torch.allclose(h, h_last[0, 0], atol=1e-6))`, caption: 'Output: (2, 5, 8) (1, 2, 8), then 112 parameters, then True: the hand-written loop matches PyTorch.' },
    details: [
      'Gradient clipping is standard when training RNNs to stop exploding gradients.',
      'Bidirectional RNNs run one pass forwards and one backwards and concatenate the states, useful when the whole sequence is available.',
      'State-space models and modern recurrent architectures revisit recurrence with designs that train in parallel; this area is evolving quickly.',
    ],
    myths: [
      ['"RNNs remember the whole sequence perfectly."', 'All history is compressed into a fixed-size hidden state, and older information fades.'],
      ['"A longer sequence needs more parameters."', 'The same weights are reused at every step; only computation grows with length.'],
    ],
    recap: ['An RNN updates a hidden state step by step with shared weights.', 'Training unrolls it and backpropagates through time.', 'Vanishing gradients and sequential computation limit it.'],
    quiz: [
      Q('What does the hidden state of an RNN represent?', ['The input at the current step only', 'A learned summary of the sequence seen so far', 'The final prediction', 'The model\'s weights'], 1, 'Each step mixes the new input with the previous hidden state, so the state summarises the history.'),
      Q('Why are RNNs slow to train on long sequences?', ['They have too many parameters', 'Each step depends on the previous one, so steps cannot run in parallel', 'They cannot use GPUs', 'They need labelled hidden states'], 1, 'The recurrence forces sequential computation along the sequence.'),
    ],
    refs: ['d2l-rnn', 'olah-lstm', 'dlbook'],
  },
  {
    id: 'p5-2-long-short-term-memory-lstm-fundamentals', minutes: 12, level: 'Intermediate',
    summary: 'An LSTM adds a separate cell state and three learned gates that decide what to forget, what to store and what to output. This lets information and gradients survive over much longer sequences than a plain RNN.',
    keywords: ['lstm', 'long short-term memory', 'cell state', 'forget gate', 'input gate', 'output gate', 'gru', 'gating', 'sequence model'],
    goals: ['Name the LSTM gates and their jobs', 'Explain why the cell state helps long-range memory', 'Compare LSTM and RNN parameter counts', 'Know where LSTMs and GRUs are still used'],
    what: 'A **long short-term memory (LSTM)** network keeps two states: the hidden state h and a **cell state** c that acts as a conveyor belt of memory. Three **gates**, each a sigmoid layer producing values between 0 and 1, control it: the **forget gate** decides how much of the old cell state to keep, the **input gate** decides how much new information to write, and the **output gate** decides how much of the cell state to expose as h. The **GRU** is a simpler variant with two gates.',
    why: 'LSTMs dominated sequence modelling for speech, translation and text from the mid-2010s until transformers. Their gating idea, learned multiplicative switches, reappears in modern architectures, including the gated feed-forward blocks of many LLMs.',
    analogy: 'A notebook with an eraser and a highlighter: at each step you decide what to erase (forget), what to write (input), and which notes to read aloud (output). Important notes can stay on the page for a long time.',
    steps: [
      S('Two states, three gates', 'PARTS', 'The cell state c runs along the top of the cell with only small, gated edits at each step. The gates read the input and previous hidden state and output numbers between 0 (block) and 1 (pass).', {
        ents: {
          t: tbl(0, 0, ['gate', 'question it answers', 'effect'], [['forget f', 'keep the old memory?', 'c <- f x c'], ['input i', 'write the new candidate?', 'c <- c + i x candidate'], ['output o', 'expose memory now?', 'h = o x tanh(c)']], { title: 'LSTM gates (sigmoid outputs from 0 to 1)' }),
        },
      }, { hud: [['States', 'h and c']] }),
      S('Forget, then write', 'UPDATE', 'Example for one cell value: old c = 0.8, forget gate 0.9, input gate 0.3, candidate 0.5. New c = 0.9 x 0.8 + 0.3 x 0.5 = 0.72 + 0.15 = 0.87. Most of the old memory survives and a little new information is added.', {
        ents: {
          t: null,
          c: card(0, 0, 'cell state update', ['c_new = f x c_old + i x candidate', '= 0.9 x 0.8 + 0.3 x 0.5', { t: '= 0.87', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['c', '0.8 -> 0.87']] }),
      S('Then decide what to show', 'OUTPUT', 'With output gate 0.6, h = 0.6 x tanh(0.87) = 0.6 x 0.701 = 0.42. The memory is kept in c even when the output gate hides most of it from h.', {
        ents: {
          c: card(0, 0, 'hidden state', ['h = o x tanh(c)', '= 0.6 x tanh(0.87) = 0.6 x 0.701', { t: '= 0.42', c: 'p', b: 1 }], { tone: 'violet' }),
        },
      }, { hud: [['h', 0.42]] }),
      S('Why gradients survive', 'MEMORY', 'Along the cell state, each step mostly multiplies by the forget gate. When the network learns forget values near 1, information and gradients pass through many steps with little shrinkage, unlike the repeated squashing in a plain RNN.', {
        ents: {
          c: null,
          p: plot(0, 0, { w: 520, h: 230, xr: [0, 40], yr: [0, 1], title: 'signal kept after k steps (illustrative)', items: { r: curve(fn(k => Math.pow(0.8, k), 0, 40, 40), { c: 'r' }), l: curve(fn(k => Math.pow(0.99, k), 0, 40, 40), { c: 'g' }), a: label([30, 0.78], 'LSTM path, forget = 0.99', { c: 'g' }), b: label([30, 0.12], 'plain RNN, factor 0.8', { c: 'r' }) } }),
        },
      }, { hud: [['After 40 steps', '0.67 vs 0.0001']] }),
      S('Four times the weights', 'SIZE', 'An LSTM layer computes four sets of RNN-style weights (three gates and the candidate). With 4 inputs and hidden size 8 it has 448 parameters, four times the 112 of a plain RNN.', {
        ents: {
          p: null,
          b: bars(0, 0, [{ l: 'RNN(4, 8)', v: 112, vl: '112' }, { l: 'GRU(4, 8)', v: 336, vl: '336', c: 'g' }, { l: 'LSTM(4, 8)', v: 448, vl: '448', c: 'p' }], { title: 'parameters', max: 500 }),
        },
      }, { hud: [['LSTM', '4 x RNN']] }),
    ],
    examples: [
      'Speech recognition and machine translation systems of the mid-2010s built on stacked LSTMs.',
      'Time-series forecasting of server load where a small LSTM runs cheaply on streaming data.',
      'Handwriting and keyboard-prediction models on mobile devices.',
    ],
    code: { lang: 'python', title: 'LSTM shapes and parameters', src: `
import torch
import torch.nn as nn

lstm = nn.LSTM(input_size=4, hidden_size=8, batch_first=True)
x = torch.randn(2, 5, 4)
outputs, (h_n, c_n) = lstm(x)
print(tuple(outputs.shape), tuple(h_n.shape), tuple(c_n.shape))
print(sum(p.numel() for p in lstm.parameters()))     # 4 gates' worth of RNN weights
print(tuple(lstm.weight_ih_l0.shape), tuple(lstm.weight_hh_l0.shape))`, caption: 'Output: (2, 5, 8) (1, 2, 8) (1, 2, 8), then 448, then (32, 4) (32, 8): four stacked blocks of 8 rows each for the gates and candidate.' },
    details: [
      'The LSTM was introduced by Hochreiter and Schmidhuber in 1997; the forget gate was added a few years later and is now standard.',
      'A GRU merges the forget and input gates into an update gate and has no separate cell state, using three blocks of weights instead of four.',
      'LSTMs still struggle with very long contexts compared with attention, and they process tokens sequentially.',
    ],
    myths: [
      ['"LSTMs have unlimited memory."', 'They remember much longer than plain RNNs, but everything still passes through a fixed-size state.'],
      ['"Transformers made gates irrelevant."', 'Gating ideas live on, for example in gated feed-forward layers such as SwiGLU and in newer recurrent designs.'],
    ],
    recap: ['LSTMs add a cell state and forget, input and output gates.', 'Gates near 1 let information and gradients travel far.', 'They have four times the weights of a plain RNN.'],
    quiz: [
      Q('Which gate decides how much of the old cell state to keep?', ['Input gate', 'Output gate', 'Forget gate', 'Candidate'], 2, 'The forget gate multiplies the previous cell state, keeping it when near 1 and erasing it when near 0.'),
      Q('Old c = 1.0, forget 0.5, input 1.0, candidate 0.2. What is the new c?', ['0.7', '1.2', '0.5', '0.1'], 0, 'Forget half the old memory and add the full candidate: c_new = 0.5 x 1.0 + 1.0 x 0.2 = 0.7.'),
    ],
    refs: ['olah-lstm', 'lstm-paper', 'd2l-rnn'],
  },
  {
    id: 'p5-2-transformer-architecture-prepare-for-phase-6', minutes: 13, level: 'Intermediate',
    summary: 'A transformer processes all tokens of a sequence in parallel. Self-attention lets each token gather information from every other token, and a feed-forward block then transforms each token, with residual connections and normalisation around both.',
    keywords: ['transformer', 'self-attention', 'attention weights', 'feed-forward block', 'residual connection', 'layer normalization', 'positional information', 'encoder', 'decoder'],
    goals: ['Describe the two sublayers of a transformer block', 'Explain attention as weighted mixing of token vectors', 'Track shapes through a transformer layer', 'Know what Phase 6 will cover in depth'],
    what: 'A **transformer** turns each input token into a vector and passes the whole sequence through a stack of identical **blocks**. Each block has a **self-attention** sublayer, where every token computes **attention weights** over all tokens and takes a weighted mix of their vectors, and a **feed-forward** (MLP) sublayer applied to each token separately. **Residual connections** add each sublayer\'s input to its output, and **layer normalisation** keeps values stable. Because attention ignores order, **positional information** is added. Introduced in "Attention Is All You Need" (2017), it is the architecture behind modern LLMs.',
    why: 'Every LLM you will call, fine-tune or evaluate in this course is a transformer. This lesson gives the big picture so that Phase 6 can go into attention, positions, encoders, decoders, BERT and GPT in detail.',
    analogy: 'A meeting where everyone can listen to everyone at once. Each person decides whose comments are most relevant to them (attention), then thinks it over on their own (feed-forward), and the meeting repeats for several rounds (layers).',
    steps: [
      S('Tokens become vectors', 'EMBED', 'The sentence "the server is down" becomes four tokens, each mapped to a vector of, say, 64 numbers, plus position information. A batch of 2 sentences of 10 tokens is a tensor of shape (2, 10, 64).', {
        ents: {
          k: toks(0, -40, [{ t: 'the' }, { t: 'server' }, { t: 'is' }, { t: 'down' }], { title: 'tokens' }),
          h: heat(0, 80, Array.from({ length: 4 }, (_, r) => Array.from({ length: 16 }, (_, c) => Math.round((0.5 + 0.45 * Math.sin(r * 2.1 + c * 0.7)) * 100) / 100)), { title: 'one vector per token (16 of 64 values shown)', c: 'b', cell: 18 }),
        },
      }, { hud: [['Shape', '(batch, tokens, 64)']] }),
      S('Self-attention mixes information', 'ATTENTION', 'Each token scores every token for relevance and takes a weighted average of their vectors. Here "down" attends mostly to "server" (0.6), which tells it what is down. The weights in each row sum to 1.', {
        ents: {
          k: null, h: null,
          a: mx(0, 0, [[0.7, 0.1, 0.1, 0.1], [0.2, 0.5, 0.1, 0.2], [0.1, 0.3, 0.4, 0.2], [0.05, 0.6, 0.1, 0.25]], { title: 'attention weights (illustrative), rows = attending token', rowLabels: ['the', 'server', 'is', 'down'], colLabels: ['the', 'server', 'is', 'down'], cell: 64, hl: { '3,1': 'o' } }),
        },
      }, { hud: [['Each row sums to', 1]] }),
      S('One transformer block', 'BLOCK', 'The block applies attention, adds the input back (residual) and normalises, then applies a feed-forward MLP to each token, adds and normalises again. The output has the same shape as the input, so blocks stack.', {
        ents: {
          a: null,
          i: toks(-360, 0, [{ t: '(2, 10, 64)' }], { title: 'in' }),
          at: blk(...xy(-150, 0), { label: 'self-attention + add & norm', color: 'orange' }),
          ff: blk(...xy(100, 0), { label: 'feed-forward + add & norm', color: 'blue' }),
          o: toks(350, 0, [{ t: '(2, 10, 64)', c: 'g' }], { title: 'out' }),
        },
        links: { a: ln('i', 'at'), b: ln('at', 'ff'), c: ln('ff', 'o') },
      }, { hud: [['Shape', 'unchanged']], events: [pk('a', 'tokens'), pk('b', 'mixed'), pk('c', 'refined')] }),
      S('Where the parameters are', 'PARAMS', 'For one PyTorch encoder layer with 64 dimensions, 4 heads and a 256-wide feed-forward block: attention has 16,640 parameters, the feed-forward block 33,088, and the two layer norms 256, a total of 49,984. In most transformers the feed-forward blocks hold the larger share.', {
        ents: {
          i: null, at: null, ff: null, o: null,
          b: bars(0, 0, [{ l: 'self-attention', v: 16640, vl: '16,640', c: 'o' }, { l: 'feed-forward', v: 33088, vl: '33,088', c: 'b' }, { l: 'layer norms', v: 256, vl: '256', c: 's' }], { title: 'parameters in one layer (d_model 64)', max: 36000 }),
        },
      }, { hud: [['Total', '49,984']] }),
      S('Coming up in Phase 6', 'NEXT', 'Phase 6 builds on this picture: how attention scores are computed with queries, keys and values; multi-head attention; positional encodings; encoder-only models like BERT; decoder-only models like GPT; and how LLMs are trained.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'attention (Q, K, V)', c: 'o' }, { t: 'multi-head', c: 'o' }, { t: 'positions', c: 'p' }, { t: 'encoder / decoder', c: 'b' }, { t: 'BERT, GPT', c: 'g' }], { title: 'Phase 6 topics' }),
        },
      }, { hud: [['Next', 'Phase 6']] }),
    ],
    examples: [
      'Every chat model, from small open-weight models to the largest proprietary ones, is built from stacked transformer blocks.',
      'Embedding models for semantic search are transformer encoders.',
      'Vision transformers apply the same blocks to image patches instead of words.',
    ],
    code: { lang: 'python', title: 'one transformer encoder layer in PyTorch', src: `
import torch
import torch.nn as nn

layer = nn.TransformerEncoderLayer(d_model=64, nhead=4, dim_feedforward=256, batch_first=True)
tokens = torch.randn(2, 10, 64)                       # 2 sequences, 10 tokens, 64 numbers per token
out = layer(tokens)
print(tuple(out.shape))
print(sum(p.numel() for p in layer.parameters()))
print(sum(p.numel() for p in layer.self_attn.parameters()), sum(p.numel() for n, p in layer.named_parameters() if n.startswith("linear")))`, caption: 'Output: (2, 10, 64), then 49984 parameters, then 16640 for attention and 33088 for the feed-forward linear layers.' },
    details: [
      'Attention cost grows with the square of sequence length, which is why long context is expensive; Phase 6 and Phase 7 return to this.',
      'Modern LLMs usually apply layer normalisation before each sublayer (pre-norm) and often use RMSNorm and gated feed-forward layers; details vary by model family.',
      'The original transformer had an encoder and a decoder; GPT-style LLMs use only the decoder stack with causal attention.',
    ],
    myths: [
      ['"Transformers understand language like people do."', 'They learn statistical patterns that support impressive behaviour; how far this amounts to understanding is debated. Treat them as powerful pattern learners.'],
      ['"Attention is the only part that matters."', 'The feed-forward blocks hold most of the parameters, and residual connections and normalisation are essential for training deep stacks.'],
    ],
    recap: ['Transformers process all tokens in parallel.', 'Each block: self-attention, then a feed-forward MLP, each with residual and normalisation.', 'Phase 6 explains attention and LLMs in depth.'],
    quiz: [
      Q('What does self-attention let each token do?', ['Ignore other tokens', 'Gather a weighted mix of information from all tokens in the sequence', 'Predict its own position', 'Store a hidden state from the previous step'], 1, 'Each token computes weights over all tokens and combines their vectors accordingly.'),
      Q('Why can transformers train faster than RNNs on GPUs?', ['They have fewer parameters', 'All positions are processed in parallel instead of one step at a time', 'They do not use backpropagation', 'They only work on short text'], 1, 'Without a step-by-step recurrence, the whole sequence is handled with large parallel matrix operations.'),
      Q('In the example layer, which part has the most parameters?', ['Layer norms', 'Self-attention', 'Feed-forward block', 'Positional encoding'], 2, 'The feed-forward block has 33,088 parameters versus 16,640 for attention.'),
    ],
    refs: ['attention-paper', 'illustrated-transformer', 'd2l-transformer'],
    status: 'evolving',
  },
];
