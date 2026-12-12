// Phase 5, section 1: Neural Network Fundamentals
import { Q, S, bars, blk, card, curve, fn, hl, label, line, ln, mx, net, pk, plot, pts, tbl, toks, vl, xy, db } from '../../engine/kit.js';

const sig = z => 1 / (1 + Math.exp(-z));
const gelu = z => 0.5 * z * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z ** 3)));

// loss per step for three optimisers on 0.5 w1^2 + 5 w2^2 starting at (3, 3), recorded with PyTorch every 4 steps
const OPT = {"sgd": [[0, 49.5], [4, 23.523], [8, 12.17], [12, 7.125], [16, 4.808], [20, 3.676], [24, 3.064], [28, 2.686], [32, 2.418], [36, 2.205], [40, 2.024], [44, 1.863], [48, 1.717], [52, 1.583], [56, 1.46], [60, 1.347], [64, 1.243], [68, 1.147], [72, 1.058], [76, 0.977], [80, 0.901], [84, 0.832], [88, 0.767], [92, 0.708], [96, 0.653], [100, 0.603]], "momentum": [[0, 49.5], [4, 6.048], [8, 16.162], [12, 8.363], [16, 1.884], [20, 5.408], [24, 0.063], [28, 2.018], [32, 0.734], [36, 0.416], [40, 0.69], [44, 0.053], [48, 0.292], [52, 0.059], [56, 0.057], [60, 0.065], [64, 0.003], [68, 0.037], [72, 0.006], [76, 0.011], [80, 0.008], [84, 0.001], [88, 0.004], [92, 0.0], [96, 0.001], [100, 0.001]], "adam": [[0, 49.5], [4, 37.206], [8, 26.796], [12, 18.312], [16, 11.72], [20, 6.891], [24, 3.613], [28, 1.601], [32, 0.533], [36, 0.091], [40, 0.0], [44, 0.056], [48, 0.131], [52, 0.171], [56, 0.164], [60, 0.128], [64, 0.082], [68, 0.042], [72, 0.016], [76, 0.004], [80, 0.0], [84, 0.001], [88, 0.003], [92, 0.003], [96, 0.003], [100, 0.002]]};
const clip = (d, m) => d.map(([x, y]) => [x, Math.min(y, m)]);

// gradient descent on f(w) = w^2 from w = 5 with different learning rates
const GD = (lr, n = 10) => { const out = [[0, 5]]; let w = 5; for (let i = 1; i <= n; i++) { w = w - lr * 2 * w; out.push([i, Math.round(w * 1000) / 1000]); } return out; };

export default [
  {
    id: 'p5-1-artificial-neurons', minutes: 10, level: 'Beginner',
    summary: 'An artificial neuron multiplies each input by a weight, adds a bias, and passes the sum through an activation function. Networks of these simple units learn by adjusting the weights.',
    keywords: ['artificial neuron', 'perceptron', 'weights', 'bias', 'weighted sum', 'activation', 'sigmoid', 'relu', 'unit'],
    goals: ['Compute a neuron\'s output by hand', 'Explain the role of weights and bias', 'Relate a neuron to logistic regression', 'Know the limits of a single neuron'],
    what: 'An **artificial neuron** (or **unit**) takes inputs x1 ... xn, multiplies each by a **weight**, adds a **bias** b, and applies an **activation function**: output = f(w · x + b). The weights say how much each input matters and in which direction; the bias shifts the threshold. With a sigmoid activation, a single neuron is exactly logistic regression.',
    why: 'Every neural network, from a small classifier to a large language model, is built from this one operation repeated billions of times. Understanding a single neuron makes layers, training and model size concrete instead of mysterious.',
    analogy: 'A judge scoring a dish: each criterion (taste, texture, presentation) gets its own importance weight, the judge adds a personal baseline (bias), and then decides how strongly to react (activation).',
    steps: [
      S('Inputs times weights', 'WEIGHTS', 'Three inputs, 0.5, 0.8 and 0.2, arrive with weights 0.9, -0.4 and 0.3. A positive weight pushes the output up, a negative weight pushes it down.', {
        ents: {
          x: toks(-320, 0, [{ t: '0.5', sub: 'x1' }, { t: '0.8', sub: 'x2' }, { t: '0.2', sub: 'x3' }], { title: 'inputs' }),
          w: toks(-40, 0, [{ t: '0.9', sub: 'w1', c: 'g' }, { t: '-0.4', sub: 'w2', c: 'r' }, { t: '0.3', sub: 'w3', c: 'g' }], { title: 'weights' }),
          n: blk(...xy(250, 0), { label: 'neuron', color: 'orange' }),
        },
        links: { a: ln('x', 'w'), b: ln('w', 'n') },
      }, { hud: [['Inputs', 3]], events: [pk('a', 'x'), pk('b', 'w x x')] }),
      S('Sum and add the bias', 'SUM', 'The weighted sum is 0.9 x 0.5 - 0.4 x 0.8 + 0.3 x 0.2 = 0.19. Adding the bias 0.1 gives z = 0.29.', {
        ents: {
          x: null, w: null, n: null,
          c: card(0, 0, 'weighted sum', ['0.9 x 0.5 = 0.45', '-0.4 x 0.8 = -0.32', '0.3 x 0.2 = 0.06', '+ bias 0.1', { t: 'z = 0.29', c: 'o', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['z', 0.29]] }),
      S('Apply the activation', 'ACTIVATE', 'The activation turns z into the output. A sigmoid gives 1 / (1 + e^-0.29) = 0.572, readable as a probability. A ReLU gives max(0, 0.29) = 0.29.', {
        ents: {
          c: null,
          p: plot(0, 0, { w: 480, h: 250, xr: [-4, 4], yr: [-0.1, 1.1], title: 'sigmoid(z)', items: { s: curve(fn(sig, -4, 4, 60), { c: 'b' }), v: vl(0.29, { c: 'o', dash: '4 4' }), d: pts([[0.29, 0.572, 'o']], { r: 7 }), l: label([0.5, 0.45], 'z = 0.29 -> 0.572', { c: 'o', anchor: 'start' }) } }),
        },
      }, { hud: [['Sigmoid', 0.572], ['ReLU', 0.29]] }),
      S('One neuron = a linear boundary', 'LIMIT', 'A single neuron draws one straight boundary (where w · x + b = 0). It can separate AND-like patterns but not XOR, where the classes sit in opposite corners. Stacking neurons into layers removes this limit.', {
        ents: {
          p: null,
          a: plot(-220, 0, { w: 280, h: 240, xr: [-0.5, 1.5], yr: [-0.5, 1.5], title: 'AND: one line works', items: { d: pts([[0, 0, 'b'], [0, 1, 'b'], [1, 0, 'b'], [1, 1, 'o']], { r: 8 }), l: line([0, 1.5], [1.5, 0], { c: 'g' }) } }),
          b: plot(220, 0, { w: 280, h: 240, xr: [-0.5, 1.5], yr: [-0.5, 1.5], title: 'XOR: no single line', items: { d: pts([[0, 0, 'b'], [1, 1, 'b'], [0, 1, 'o'], [1, 0, 'o']], { r: 8 }) } }),
        },
      }, { hud: [['Fix', 'add a hidden layer']] }),
    ],
    examples: [
      'The final neuron of a spam classifier outputs the probability that an email is spam.',
      'Each of the thousands of units in a transformer\'s feed-forward layer is this same weighted-sum-plus-activation operation.',
      'A single sigmoid neuron trained on two features is the logistic regression model from Phase 4.',
    ],
    code: { lang: 'python', title: 'one neuron by hand', src: `
import numpy as np

x = np.array([0.5, 0.8, 0.2])      # inputs
w = np.array([0.9, -0.4, 0.3])     # weights
b = 0.1                            # bias

z = w @ x + b                      # weighted sum
print(round(z, 2))                 # 0.29
print(round(1 / (1 + np.exp(-z)), 3), max(0.0, round(z, 2)))   # sigmoid, ReLU`, caption: 'Output: 0.29, then 0.572 0.29 for the sigmoid and ReLU outputs.' },
    details: [
      'The name comes from a loose analogy with biological neurons; artificial neurons are much simpler and should not be read as a model of the brain.',
      'The perceptron (Rosenblatt, 1958) used a step function as its activation; modern networks use differentiable activations so gradients can flow.',
      'The bias is equivalent to a weight on an input that is always 1, which is how many derivations write it.',
    ],
    myths: [
      ['"Artificial neurons work like brain cells."', 'They share a vague idea of combining signals, but real neurons are far more complex. Treat the neuron as a math function.'],
      ['"The bias is optional decoration."', 'Without a bias, every boundary must pass through the origin, which badly limits what the neuron can represent.'],
    ],
    recap: ['A neuron computes f(w · x + b).', 'Weights set importance and direction; the bias shifts the threshold.', 'One neuron draws one linear boundary; layers are needed for more.'],
    quiz: [
      Q('Inputs [1, 2], weights [0.5, -0.25], bias 0.5. What is z?', ['0.5', '0.0', '1.0', '-0.5'], 0, 'z = 0.5 x 1 - 0.25 x 2 + 0.5 = 0.5 - 0.5 + 0.5 = 0.5.'),
      Q('A single neuron with a sigmoid activation is equivalent to which model?', ['K-means', 'Logistic regression', 'A decision tree', 'PCA'], 1, 'Both compute a weighted sum plus bias and pass it through the sigmoid to get a probability.'),
      Q('Why can a single neuron not solve XOR?', ['It has no bias', 'XOR needs a non-linear boundary, and one neuron only draws a straight line', 'The inputs are binary', 'Sigmoid is too slow'], 1, 'XOR\'s classes sit in opposite corners, so no single straight line separates them.'),
    ],
    refs: ['d2l-mlp', '3b1b-nn', 'dlbook'],
  },
  {
    id: 'p5-1-layers-and-weights', minutes: 11, level: 'Beginner',
    summary: 'A layer applies many neurons to the same input at once, which is one matrix multiplication. Stacking layers builds a network, and counting the weights tells you the model\'s size.',
    keywords: ['layer', 'dense layer', 'fully connected', 'linear layer', 'weight matrix', 'parameters', 'hidden layer', 'input layer', 'output layer', 'parameter count'],
    goals: ['Express a layer as a matrix multiplication', 'Name input, hidden and output layers', 'Count parameters in a network', 'Explain why depth adds expressive power'],
    what: 'A **layer** is a group of neurons that all read the same inputs. A **dense** (fully connected, or linear) layer with n inputs and m outputs stores an m x n **weight matrix** and m biases, and computes all m neurons with one matrix multiplication. Networks have an **input layer** (the features), one or more **hidden layers**, and an **output layer**. The total number of weights and biases is the model\'s **parameter count**.',
    why: 'Parameter counts are how model size is described, from a 101,770-parameter digit classifier to models with tens of billions of parameters. They drive memory needs, training cost and inference speed. Thinking of layers as matrices also explains why GPUs, which multiply matrices quickly, power deep learning.',
    analogy: 'A panel of judges: each judge (neuron) scores the same contestant (input) with their own criteria (weights). A layer is the whole panel scoring at once, and the next panel judges the first panel\'s scores.',
    steps: [
      S('A network of layers', 'LAYERS', 'A small network for handwritten digits: 784 inputs (a 28 x 28 image), a hidden layer of 128 units, and 10 outputs, one per digit. Every unit connects to every unit in the next layer.', {
        ents: {
          n: net(0, 0, [6, 5, 3], { title: '784 -> 128 -> 10 (scaled down)', labels: ['input', 'hidden', 'output'] }),
        },
      }, { hud: [['Layers', '3']] }),
      S('A layer is a matrix', 'MATRIX', 'The hidden layer stores a 128 x 784 weight matrix W and 128 biases. For an input vector x, the layer computes W x + b in one multiplication, then applies the activation to every element.', {
        ents: {
          n: null,
          c: card(0, 0, 'hidden layer', ['W: 128 x 784 weights', 'b: 128 biases', 'h = ReLU(W x + b)', { t: 'one matrix multiply for all 128 units', c: 'g' }], { tone: 'paper' }),
        },
      }, { hud: [['W shape', '(128, 784)']] }),
      S('Count the parameters', 'COUNT', 'Hidden layer: 128 x 784 + 128 = 100,480. Output layer: 10 x 128 + 10 = 1,290. Total: 101,770 parameters, each a number learned during training.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['layer', 'weights', 'biases', 'total'], [['Linear(784, 128)', '100,352', '128', '100,480'], ['Linear(128, 10)', '1,280', '10', '1,290'], ['network', '', '', '101,770']], { title: 'parameter count', hl: { 2: 'g' } }),
        },
      }, { hud: [['Parameters', '101,770']] }),
      S('Size in memory', 'MEMORY', 'At 4 bytes per float32 parameter, 101,770 parameters take about 0.4 MB. A 7-billion-parameter language model needs about 28 GB in float32 or 14 GB in 16-bit formats, just for the weights.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: '101,770 params (fp32)', v: 0.0004, vl: '0.4 MB' }, { l: '7B params (fp16)', v: 14, vl: '14 GB', c: 'o' }, { l: '7B params (fp32)', v: 28, vl: '28 GB', c: 'r' }], { title: 'memory for weights (GB)', max: 30 }),
        },
      }, { hud: [['Bytes per fp32', 4]] }),
      S('Why stack layers', 'DEPTH', 'Each layer re-describes its input in new features. Early layers in an image model detect edges, later ones detect shapes and objects. With non-linear activations between them, stacked layers can represent boundaries no single layer can.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'pixels' }, { t: 'edges', c: 'b' }, { t: 'shapes', c: 'g' }, { t: 'digit "7"', c: 'o' }], { title: 'features build up layer by layer' }),
        },
      }, { hud: [['Depth', 'richer features']] }),
    ],
    examples: [
      'Reading "7B" in a model name as 7 billion parameters and estimating its memory needs.',
      'A classification head on top of a text encoder: one Linear(768, n_classes) layer.',
      'The feed-forward block inside each transformer layer: two dense layers with an activation between them.',
    ],
    code: { lang: 'python', title: 'count parameters in PyTorch', src: `
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 128),   # 784 x 128 weights + 128 biases
    nn.ReLU(),
    nn.Linear(128, 10),    # 128 x 10 weights + 10 biases
)
for name, p in model.named_parameters():
    print(name, tuple(p.shape), p.numel())
print(sum(p.numel() for p in model.parameters()))`, caption: 'Output: each layer\'s weight and bias shapes and counts, then 101770 in total. PyTorch stores the weight as (out_features, in_features).' },
    details: [
      'PyTorch\'s `nn.Linear(in, out)` stores `weight` with shape (out, in) and computes x @ W.T + b for a batch of row vectors.',
      'Without activations, stacked linear layers collapse into a single linear layer, because the product of matrices is another matrix.',
      'Parameter count is not the only cost: activations stored for backpropagation often use more memory than the weights during training.',
    ],
    myths: [
      ['"More parameters always means a better model."', 'Larger models can learn more, but need more data and compute, and can overfit or be too slow for the task.'],
      ['"Hidden layers are hidden because nobody knows what they do."', 'They are called hidden because they are neither inputs nor outputs. Their values can be inspected, though interpreting them is hard.'],
    ],
    recap: ['A dense layer is a weight matrix plus biases: W x + b.', 'Parameters = weights + biases in every layer.', 'Depth with non-linear activations builds richer features.'],
    quiz: [
      Q('How many parameters does Linear(100, 10) have?', ['1,000', '1,010', '110', '100'], 1, 'There are 10 x 100 = 1,000 weights plus 10 biases.'),
      Q('Roughly how much memory do 1 billion parameters need in 16-bit format?', ['1 GB', '2 GB', '4 GB', '16 GB'], 1, 'Each 16-bit parameter takes 2 bytes, so 1 billion parameters take about 2 GB.'),
    ],
    refs: ['d2l-mlp', 'pytorch-buildmodel', '3b1b-nn'],
  },
  {
    id: 'p5-1-activation-functions', minutes: 11, level: 'Beginner',
    summary: 'Activation functions add non-linearity between layers. ReLU is the default in many networks, GELU and its relatives are common in transformers, and sigmoid and softmax turn outputs into probabilities.',
    keywords: ['activation function', 'relu', 'sigmoid', 'tanh', 'gelu', 'softmax', 'non-linearity', 'vanishing gradient', 'dead relu', 'swiglu'],
    goals: ['Explain why activations must be non-linear', 'Compare ReLU, sigmoid, tanh and GELU', 'Choose output activations for each task', 'Recognise vanishing gradients and dead units'],
    what: 'An **activation function** is applied to each neuron\'s weighted sum. **ReLU** returns max(0, z). **Sigmoid** squashes to (0, 1) and **tanh** to (-1, 1). **GELU** is a smooth ReLU-like curve used in BERT and GPT-style models, and gated variants such as **SwiGLU** appear in many recent LLMs. **Softmax** turns a vector of scores into probabilities that sum to 1.',
    why: 'Without non-linear activations, any stack of layers is just one linear function, no matter how deep. The choice of activation also affects how well gradients flow during training, which decides whether deep networks learn at all.',
    analogy: 'A dimmer switch versus a light that only turns on above a certain voltage. Each activation shapes how a neuron responds as its input grows.',
    steps: [
      S('Four common curves', 'SHAPES', 'ReLU is zero for negative inputs and the identity for positive ones. Sigmoid and tanh are S-shaped and flatten at the extremes. GELU is close to ReLU but smooth, dipping slightly below zero for small negative inputs.', {
        ents: {
          p: plot(0, 0, { w: 620, h: 290, xr: [-4, 4], yr: [-1.2, 3], title: 'activation functions', items: { r: curve(fn(z => Math.max(0, z), -4, 3, 70), { c: 'o' }), g: curve(fn(gelu, -4, 3, 70), { c: 'g' }), s: curve(fn(sig, -4, 4, 70), { c: 'b' }), t: curve(fn(Math.tanh, -4, 4, 70), { c: 'p' }), lr: label([2.6, 2.95], 'ReLU', { c: 'o' }), lg: label([2.0, 1.6], 'GELU', { c: 'g' }), ls: label([3.4, 0.75], 'sigmoid', { c: 'b' }), lt: label([3.4, 1.2], 'tanh', { c: 'p' }) } }),
        },
      }, { hud: [['Purpose', 'non-linearity']] }),
      S('Values at -2, 0 and 2', 'NUMBERS', 'Computed with PyTorch: sigmoid gives 0.119, 0.5, 0.881; tanh gives -0.964, 0, 0.964; ReLU gives 0, 0, 2; GELU gives -0.046, 0, 1.954.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['function', 'z = -2', 'z = 0', 'z = 2', 'range'], [['sigmoid', '0.119', '0.5', '0.881', '(0, 1)'], ['tanh', '-0.964', '0', '0.964', '(-1, 1)'], ['ReLU', '0', '0', '2', '[0, ∞)'], ['GELU', '-0.046', '0', '1.954', 'about [-0.17, ∞)']], { title: 'activation values' }),
        },
      }, { hud: [['Checked with', 'PyTorch']] }),
      S('Vanishing gradients', 'GRADIENTS', 'Sigmoid\'s slope is at most 0.25 and near 0 at the extremes. Backpropagation multiplies slopes layer by layer, so ten sigmoid layers can shrink a gradient by 0.25 multiplied by itself ten times, roughly a millionth. ReLU\'s slope is exactly 1 for positive inputs, which keeps gradients alive.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 520, h: 240, xr: [-5, 5], yr: [0, 1.1], title: 'slope of each activation', items: { s: curve(fn(z => sig(z) * (1 - sig(z)), -5, 5, 60), { c: 'b' }), r: curve([[-5, 0], [0, 0], [0, 1], [5, 1]], { c: 'o' }), ls: label([2.2, 0.15], 'sigmoid slope (max 0.25)', { c: 'b', anchor: 'start' }), lr: label([2.5, 0.92], 'ReLU slope = 1', { c: 'o' }) } }),
        },
      }, { hud: [['Sigmoid max slope', 0.25, 'warn']] }),
      S('Dead ReLUs', 'DEAD', 'If a ReLU unit\'s input is negative for every example, its output and gradient are always zero and it stops learning. Too high a learning rate makes this more likely. Leaky ReLU (a small slope for negatives) and GELU avoid exact zeros.', {
        ents: {
          p: null,
          c: card(0, 0, 'dead unit', ['input z < 0 for all data', 'output 0, gradient 0', { t: 'weights never update', c: 'r' }, 'fixes: lower learning rate, leaky ReLU, GELU'], { tone: 'red' }),
        },
      }, { hud: [['Watch', 'share of zero activations']] }),
      S('Pick by position', 'CHOOSE', 'Hidden layers: ReLU for many networks, GELU or gated variants in transformers. Output layer: depends on the task.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['place', 'task', 'activation'], [['hidden layers', 'most MLPs and CNNs', 'ReLU'], ['hidden layers', 'transformers', 'GELU, SwiGLU'], ['output', 'binary classification', 'sigmoid'], ['output', 'multi-class (one label)', 'softmax'], ['output', 'regression', 'none (identity)']], { title: 'which activation where' }),
        },
      }, { hud: [['Default hidden', 'ReLU / GELU']] }),
    ],
    examples: [
      'The softmax at the end of a language model turning 50,000+ token scores into a probability distribution.',
      'A sigmoid output for a multi-label moderation model, where a post can be both spam and offensive.',
      'GELU inside the feed-forward blocks of BERT and GPT-2.',
    ],
    code: { lang: 'python', title: 'activations in PyTorch', src: `
import torch
import torch.nn.functional as F

z = torch.tensor([-2.0, 0.0, 2.0])
print("sigmoid", torch.sigmoid(z).numpy().round(3))
print("tanh   ", torch.tanh(z).numpy().round(3))
print("relu   ", F.relu(z).numpy().round(3))
print("gelu   ", F.gelu(z).numpy().round(3))`, caption: 'Output: the table values above, for inputs -2, 0 and 2.' },
    details: [
      'In PyTorch, classification losses such as `cross_entropy` and `binary_cross_entropy_with_logits` apply softmax or sigmoid internally, so the model should output raw scores (logits).',
      'GELU is defined as z x Φ(z), where Φ is the standard normal CDF; PyTorch also offers a faster tanh approximation.',
      'SwiGLU combines a Swish activation with a gating multiplication and appears in the feed-forward layers of several open LLM families.',
    ],
    myths: [
      ['"Deeper networks just need more layers, activations are a detail."', 'Without non-linear activations, depth adds nothing: the whole network is one linear map.'],
      ['"Softmax outputs are reliable confidence scores."', 'Softmax probabilities are often overconfident; calibration is a separate step.'],
    ],
    recap: ['Activations make networks non-linear.', 'ReLU and GELU dominate hidden layers; sigmoid and softmax produce probabilities.', 'Activation choice affects gradient flow and dead units.'],
    quiz: [
      Q('What happens if a network uses no activation functions?', ['It trains faster with equal power', 'The whole network collapses to a single linear function', 'It only works on images', 'Gradients explode'], 1, 'A composition of linear layers is itself linear, so depth adds no expressive power.'),
      Q('Which output activation suits single-label classification into 5 classes?', ['ReLU', 'Sigmoid on each class independently', 'Softmax', 'None'], 2, 'Softmax gives a probability distribution over the 5 classes that sums to 1.'),
      Q('Why do deep sigmoid networks train poorly?', ['Sigmoid is not differentiable', 'Its slope is at most 0.25, so gradients shrink layer after layer', 'It outputs negative values', 'It has no parameters'], 1, 'Multiplying many small slopes during backpropagation makes early-layer gradients vanish.'),
    ],
    refs: ['d2l-mlp', 'gelu-paper', 'pytorch-nn', 'dlbook'],
  },
  {
    id: 'p5-1-forward-propagation', minutes: 10, level: 'Beginner',
    summary: 'Forward propagation passes an input through the network layer by layer, multiplying by weights, adding biases and applying activations, until it produces a prediction.',
    keywords: ['forward propagation', 'forward pass', 'inference', 'hidden activations', 'matrix multiplication', 'batch', 'logits'],
    goals: ['Compute a forward pass by hand', 'Track shapes through layers', 'Explain batching in the forward pass', 'Know what is stored for backpropagation'],
    what: '**Forward propagation** (the **forward pass**) computes a network\'s output from an input. Each layer takes the previous layer\'s output, computes z = xW + b, applies the activation, and hands the result to the next layer. The final values are the prediction, often raw scores called **logits**. During training, the intermediate values are kept because backpropagation needs them.',
    why: 'Every prediction a neural network makes, including every token an LLM generates, is a forward pass. Its cost (mostly matrix multiplications) sets inference speed and hardware needs, and following one by hand removes the mystery from "the model computes an answer".',
    analogy: 'An assembly line: each station (layer) takes the part from the previous station, transforms it and passes it on, until the finished product (prediction) comes off the end.',
    steps: [
      S('A tiny network', 'SETUP', 'Two inputs (1.0 and 2.0), two hidden ReLU units, one output. The weights and biases are given; in practice they come from training.', {
        ents: {
          n: net(0, 0, [2, 2, 1], { title: '2 -> 2 -> 1', labels: ['x = [1.0, 2.0]', 'hidden (ReLU)', 'output'] }),
        },
      }, { hud: [['Parameters', 9]] }),
      S('Layer 1: weights, bias, ReLU', 'HIDDEN', 'z1 = x W1 + b1. Unit 1: 1.0 x 0.5 + 2.0 x (-0.3) + 0.3 = 0.2. Unit 2: 1.0 x 0.2 + 2.0 x 0.4 - 0.1 = 0.9. Both are positive, so ReLU keeps them: h = [0.2, 0.9].', {
        ents: {
          n: null,
          w: mx(-240, 0, [[0.5, 0.2], [-0.3, 0.4]], { title: 'W1', rowLabels: ['x1', 'x2'], colLabels: ['h1', 'h2'], cell: 56 }),
          c: card(160, 0, 'hidden layer', ['z1 = [0.2, 0.9]   (b1 = [0.3, -0.1])', { t: 'h = ReLU(z1) = [0.2, 0.9]', c: 'g', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['h', '[0.2, 0.9]']] }),
      S('Layer 2: the output', 'OUTPUT', 'y = h W2 + b2 = 0.2 x 0.7 + 0.9 x (-0.5) + 0.2 = -0.11. For regression this is the prediction; for classification it would be a logit fed to sigmoid or softmax.', {
        ents: {
          w: mx(-240, 0, [[0.7], [-0.5]], { title: 'W2', rowLabels: ['h1', 'h2'], cell: 56 }),
          c: card(160, 0, 'output', ['0.2 x 0.7 = 0.14', '0.9 x (-0.5) = -0.45', '+ b2 0.2', { t: 'y = -0.11', c: 'o', b: 1 }], { tone: 'amber' }),
        },
      }, { hud: [['Prediction', -0.11]] }),
      S('Batches flow together', 'BATCH', 'Real training sends a batch of rows at once: X has shape (batch, features), and each layer is one matrix multiplication for the whole batch. Shapes go (32, 2) -> (32, 2) -> (32, 1).', {
        ents: {
          w: null, c: null,
          k: toks(0, 0, [{ t: 'X (32, 2)' }, { t: 'h (32, 2)', c: 'b' }, { t: 'y (32, 1)', c: 'o' }], { title: 'shapes through the network' }),
        },
      }, { hud: [['Batch size', 32]] }),
      S('Keep values for the backward pass', 'CACHE', 'During training the forward pass stores z1, h and the output, because gradients need them. During inference nothing needs storing, which is why `torch.no_grad()` saves memory and time.', {
        ents: {
          k: null,
          a: card(-220, 0, 'training', ['forward pass stores activations', 'backward pass uses them', { t: 'more memory', c: 'r' }], { tone: 'paper' }),
          b: card(220, 0, 'inference', ['with torch.no_grad():', '    y = model(x)', { t: 'no activations kept', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Inference', 'no_grad()']] }),
    ],
    examples: [
      'Generating each token of a chatbot reply: one forward pass through every transformer layer.',
      'Scoring 10,000 support tickets by sending them through a classifier in batches of 256.',
      'Profiling a model to find that one large matrix multiplication dominates forward-pass time.',
    ],
    code: { lang: 'python', title: 'the same forward pass in NumPy', src: `
import numpy as np

x = np.array([1.0, 2.0])
W1 = np.array([[0.5, 0.2], [-0.3, 0.4]])   # 2 inputs -> 2 hidden units
b1 = np.array([0.3, -0.1])
W2 = np.array([[0.7], [-0.5]])              # 2 hidden units -> 1 output
b2 = np.array([0.2])

z1 = x @ W1 + b1
h = np.maximum(z1, 0)                       # ReLU
y_hat = h @ W2 + b2
print(z1.round(2), h.round(2), y_hat.round(2))`, caption: 'Output: [0.2 0.9] [0.2 0.9] [-0.11]: pre-activations, hidden values and the prediction.' },
    details: [
      'In PyTorch, calling `model(x)` runs the module\'s `forward` method; you do not call `forward` directly.',
      'Forward-pass cost for a dense layer is about 2 x in x out floating-point operations per example.',
      'For LLMs, a forward pass over the prompt (prefill) and one pass per generated token (decode) are the two phases of inference.',
    ],
    myths: [
      ['"The forward pass is where learning happens."', 'The forward pass only computes predictions. Learning happens in the backward pass and the optimiser step.'],
      ['"Each example must go through the network separately."', 'Batches process many examples in one matrix multiplication, which is far faster on GPUs.'],
    ],
    recap: ['Each layer computes activation(x W + b).', 'Batches move through as matrices.', 'Training stores intermediate values; inference does not need to.'],
    quiz: [
      Q('In the example, why does ReLU leave h = [0.2, 0.9] unchanged?', ['ReLU always does nothing', 'Both pre-activations are positive, and ReLU only zeroes negative values', 'The bias cancels it', 'ReLU is applied after the output'], 1, 'ReLU returns max(0, z), so positive values pass through unchanged.'),
      Q('Why use torch.no_grad() at inference time?', ['To make predictions more accurate', 'To skip storing values needed only for gradients, saving memory and time', 'To enable dropout', 'It is required to load a model'], 1, 'Without gradient tracking, PyTorch does not keep intermediate results for backpropagation.'),
    ],
    refs: ['d2l-mlp', 'pytorch-buildmodel', 'cs231n'],
  },
  {
    id: 'p5-1-backpropagation', minutes: 13, level: 'Intermediate',
    summary: 'Backpropagation computes how much each weight contributed to the loss by applying the chain rule backwards through the network. Those gradients tell the optimiser which way to move every weight.',
    keywords: ['backpropagation', 'chain rule', 'gradient', 'backward pass', 'partial derivative', 'autograd', 'computational graph', 'loss gradient'],
    goals: ['Explain backpropagation as the chain rule', 'Compute gradients for a tiny network by hand', 'Check hand gradients with PyTorch autograd', 'Describe the forward, backward, update cycle'],
    what: '**Backpropagation** computes the **gradient** of the loss with respect to every parameter. It starts at the loss and moves backwards through the network, using the **chain rule**: the gradient of a weight equals the gradient flowing into its layer\'s output times the local derivative of that layer. Frameworks such as PyTorch build a **computational graph** during the forward pass and run backpropagation automatically with `loss.backward()`.',
    why: 'Backpropagation makes training networks with millions or billions of parameters feasible: one backward pass costs roughly as much as two forward passes, regardless of the number of parameters. Understanding it explains vanishing gradients, why activations matter, and what autograd is doing for you.',
    analogy: 'Tracing blame after a failed group project: the final grade was low; how much did the last editor contribute, and through them, each writer? Blame flows backwards, split according to each person\'s influence.',
    steps: [
      S('Measure the error', 'LOSS', 'The forward pass from the previous lesson predicted -0.11, but the target is 1.0. With squared error, loss = (-0.11 - 1)² = 1.2321.', {
        ents: {
          c: card(0, 0, 'loss', ['prediction y = -0.11', 'target = 1.0', { t: 'loss = (y - target)² = 1.2321', c: 'r', b: 1 }], { tone: 'red' }),
        },
      }, { hud: [['Loss', 1.2321, 'bad']] }),
      S('Gradient at the output', 'OUTPUT', 'dLoss/dy = 2(y - target) = 2 x (-1.11) = -2.22. Negative means increasing y would reduce the loss. The output bias gets exactly this gradient: -2.22.', {
        ents: {
          c: card(0, 0, 'start of the backward pass', ['dL/dy = 2 x (y - target)', '= 2 x (-0.11 - 1.0)', { t: '= -2.22', c: 'o', b: 1 }, 'dL/db2 = -2.22'], { tone: 'amber' }),
        },
      }, { hud: [['dL/dy', -2.22]] }),
      S('Chain rule to the output weights', 'LAYER 2', 'Since y = h1 w21 + h2 w22 + b2, dL/dw = dL/dy x h. With h = [0.2, 0.9]: gradients are -2.22 x 0.2 = -0.444 and -2.22 x 0.9 = -1.998. The weight attached to the larger hidden value gets more blame.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['weight', 'h feeding it', 'gradient'], [['W2[0] (0.7)', '0.2', '-0.444'], ['W2[1] (-0.5)', '0.9', '-1.998']], { title: 'dL/dW2 = dL/dy x h', hl: { 1: 'o' } }),
        },
      }, { hud: [['dL/dW2', '[-0.444, -1.998]']] }),
      S('Back through ReLU to layer 1', 'LAYER 1', 'Gradient reaching each hidden unit = dL/dy x its outgoing weight: -2.22 x 0.7 = -1.554 and -2.22 x (-0.5) = 1.11. ReLU passes them through (both units were positive). Multiplying by the inputs 1.0 and 2.0 gives the W1 gradients.', {
        ents: {
          t: null,
          m: mx(0, 0, [[-1.554, 1.11], [-3.108, 2.22]], { title: 'dL/dW1 (rows: x1 = 1.0, x2 = 2.0)', rowLabels: ['x1', 'x2'], colLabels: ['to h1', 'to h2'], cell: 80, dp: 3 }),
        },
      }, { hud: [['Checked with', 'PyTorch autograd', 'good']] }),
      S('Then the optimiser steps', 'UPDATE', 'With learning rate 0.1, gradient descent updates each weight: w_new = w - 0.1 x gradient. W2[1] goes from -0.5 to -0.5 + 0.1998 = -0.300, nudging the prediction up towards the target. Training repeats forward, backward, update thousands of times.', {
        ents: {
          m: null,
          f: blk(...xy(-280, 0), { label: 'forward', color: 'blue' }),
          b: blk(...xy(0, 0), { label: 'backward', color: 'orange' }),
          u: blk(...xy(280, 0), { label: 'update', color: 'green' }),
        },
        links: { fb: ln('f', 'b', { label: 'loss' }), bu: ln('b', 'u', { label: 'gradients' }), uf: ln('u', 'f', { label: 'new weights', curve: 0.35 }) },
      }, { hud: [['Cycle', 'repeat']], events: [pk('fb', 'loss'), pk('bu', 'grads'), pk('uf', 'w')] }),
    ],
    examples: [
      'Every call to `loss.backward()` in a PyTorch training loop.',
      'Diagnosing a model whose early layers barely change because gradients vanish on the way back.',
      'Gradient clipping in LLM fine-tuning, which caps the size of backpropagated gradients to keep training stable.',
    ],
    code: { lang: 'python', title: 'autograd confirms the hand calculation', src: `
import torch

x = torch.tensor([1.0, 2.0])
W1 = torch.tensor([[0.5, 0.2], [-0.3, 0.4]], requires_grad=True)
b1 = torch.tensor([0.3, -0.1], requires_grad=True)
W2 = torch.tensor([[0.7], [-0.5]], requires_grad=True)
b2 = torch.tensor([0.2], requires_grad=True)
y = torch.tensor([1.0])

h = torch.relu(x @ W1 + b1)
y_hat = h @ W2 + b2
loss = ((y_hat - y) ** 2).mean()
loss.backward()                              # backpropagation

print(round(loss.item(), 4))
print(W2.grad.squeeze().numpy().round(3), b2.grad.numpy().round(3))
print(W1.grad.numpy().round(3))`, caption: 'Output: 1.2321, then [-0.444 -1.998] [-2.22] for W2 and b2, then the W1 gradient matrix [[-1.554 1.11] [-3.108 2.22]], matching the hand calculation.' },
    details: [
      'Backpropagation is reverse-mode automatic differentiation: one backward pass gives gradients for all parameters at once.',
      'Gradients accumulate in PyTorch, so training loops call `optimizer.zero_grad()` before each backward pass.',
      'Exploding gradients (very large values) are controlled with gradient clipping, careful initialisation and normalisation layers.',
      'The method was popularised for neural networks by Rumelhart, Hinton and Williams in 1986.',
    ],
    myths: [
      ['"Backpropagation is how the brain learns."', 'Whether the brain does anything like backpropagation is an open research question. In ML it is simply an efficient way to compute gradients.'],
      ['"Backpropagation updates the weights."', 'It computes gradients. The optimiser (SGD, Adam) uses them to update the weights.'],
    ],
    recap: ['Backpropagation applies the chain rule from the loss back to every weight.', 'Each weight\'s gradient = incoming gradient x local derivative.', 'Forward, backward, update: the training cycle.'],
    quiz: [
      Q('What does a negative gradient for a weight mean?', ['The weight is useless', 'Increasing that weight would decrease the loss', 'The weight must be deleted', 'The loss is negative'], 1, 'The gradient points in the direction of increasing loss, so a negative gradient means increasing the weight lowers the loss.'),
      Q('Why must training loops call optimizer.zero_grad()?', ['To reset the weights', 'Because PyTorch adds new gradients to existing ones', 'To turn off dropout', 'To free the model from memory'], 1, 'Gradients accumulate across backward calls, so they must be cleared before computing the next batch\'s gradients.'),
      Q('Which part of training actually changes the weights?', ['The forward pass', 'Backpropagation', 'The optimiser step', 'The loss function'], 2, 'Backpropagation only computes gradients; the optimiser step applies the update.'),
    ],
    refs: ['cs231n-backprop', 'd2l-autograd', 'backprop-nature', 'pytorch-autograd'],
  },
  {
    id: 'p5-1-loss-functions', minutes: 11, level: 'Beginner',
    summary: 'A loss function scores how wrong a prediction is, giving training a single number to minimise. Mean squared error suits regression, cross-entropy suits classification, and the choice shapes what the model learns.',
    keywords: ['loss function', 'cost function', 'mean squared error', 'cross-entropy', 'log loss', 'binary cross-entropy', 'logits', 'negative log likelihood'],
    goals: ['Choose a loss for regression and classification', 'Compute cross-entropy for a prediction', 'Explain why cross-entropy punishes confident mistakes', 'Pass logits correctly to PyTorch losses'],
    what: 'A **loss function** maps a prediction and its target to a number that is small when the prediction is good. Training minimises the average loss over the data. **Mean squared error (MSE)** is standard for regression. **Cross-entropy** is standard for classification: it is -log of the probability the model gave to the correct class. **Binary cross-entropy** is the two-class version. LLMs are trained with cross-entropy on the next token.',
    why: 'The loss is the only thing a network is trying to improve, so choosing it is choosing what "good" means. A mismatched loss trains a model to optimise the wrong thing; understanding cross-entropy also explains LLM training curves and the perplexity metric.',
    analogy: 'A coach\'s scoring rule. If missing the target by a lot costs much more than missing by a little, players learn to avoid big misses. The scoring rule shapes the behaviour.',
    steps: [
      S('Regression: squared error', 'MSE', 'Predictions 2.5, 0.0 and 2.0 against targets 3.0, -0.5 and 2.0. Squared errors are 0.25, 0.25 and 0, so MSE = 0.5 / 3 = 0.1667.', {
        ents: {
          t: tbl(0, 0, ['prediction', 'target', 'squared error'], [['2.5', '3.0', '0.25'], ['0.0', '-0.5', '0.25'], ['2.0', '2.0', '0.00']], { title: 'MSE = 0.1667' }),
        },
      }, { hud: [['MSE', 0.1667]] }),
      S('Classification: scores to probabilities', 'SOFTMAX', 'A three-class model outputs logits 2.0, 1.0 and 0.1. Softmax turns them into probabilities 0.659, 0.242 and 0.099.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'class 0', v: 0.659, vl: '0.659', c: 'g' }, { l: 'class 1', v: 0.242, vl: '0.242' }, { l: 'class 2', v: 0.099, vl: '0.099', c: 'r' }], { title: 'softmax([2.0, 1.0, 0.1])', max: 1 }),
        },
      }, { hud: [['Sum', '1.000']] }),
      S('Cross-entropy: -log p(correct)', 'CE', 'If the true class is 0, loss = -ln(0.659) = 0.417. If the true class is 2, loss = -ln(0.099) = 2.317. Assigning low probability to the right answer costs a lot.', {
        ents: {
          b: null,
          a: card(-220, 0, 'true class 0', ['p(correct) = 0.659', { t: 'loss = 0.417', c: 'g', b: 1 }], { tone: 'green' }),
          c: card(220, 0, 'true class 2', ['p(correct) = 0.099', { t: 'loss = 2.317', c: 'r', b: 1 }], { tone: 'red' }),
        },
      }, { hud: [['Rule', 'low p(correct) = high loss']] }),
      S('Confident mistakes cost most', 'CURVE', 'Cross-entropy is -ln(p): near 0 when p is close to 1, and climbing steeply as p approaches 0. A model that is confidently wrong gets a huge loss, which pushes it towards calibrated probabilities.', {
        ents: {
          a: null, c: null,
          p: plot(0, 0, { w: 500, h: 250, xr: [0, 1], yr: [0, 5], title: 'loss = -ln(p(correct))', items: { c: curve(fn(p => -Math.log(p), 0.007, 1, 60), { c: 'r' }), d: pts([[0.659, 0.417, 'g'], [0.099, 2.317, 'r']], { r: 7 }) } }),
        },
      }, { hud: [['At p = 1', 'loss 0']] }),
      S('Pick the loss for the task', 'CHOOSE', 'Use MSE (or Huber for outlier-heavy data) for regression, binary cross-entropy for yes/no and multi-label, and cross-entropy for single-label classes. PyTorch\'s classification losses expect raw logits and apply sigmoid or softmax internally.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['task', 'PyTorch loss', 'model outputs'], [['regression', 'MSELoss / HuberLoss', 'numbers'], ['binary or multi-label', 'BCEWithLogitsLoss', 'one logit per label'], ['single-label classes', 'CrossEntropyLoss', 'one logit per class'], ['next-token prediction', 'CrossEntropyLoss over the vocabulary', 'logits per token']], { title: 'loss by task' }),
        },
      }, { hud: [['Pass', 'logits, not probabilities']] }),
    ],
    examples: [
      'An LLM\'s training loss curve: average cross-entropy of the next token, falling over training.',
      'A multi-label content filter using binary cross-entropy so each category is predicted independently.',
      'A latency regressor using Huber loss so a few very slow requests do not dominate training.',
    ],
    code: { lang: 'python', title: 'MSE and cross-entropy in PyTorch', src: `
import torch
import torch.nn.functional as F

# regression: mean squared error
pred, target = torch.tensor([2.5, 0.0, 2.0]), torch.tensor([3.0, -0.5, 2.0])
print(round(F.mse_loss(pred, target).item(), 4))

# classification: cross-entropy takes raw scores (logits) and the true class index
logits = torch.tensor([[2.0, 1.0, 0.1]])
print(F.softmax(logits, dim=1).numpy().round(3))
for true_class in [0, 2]:
    print(true_class, round(F.cross_entropy(logits, torch.tensor([true_class])).item(), 3))`, caption: 'Output: 0.1667, then [[0.659 0.242 0.099]], then 0 0.417 and 2 2.317.' },
    details: [
      'Perplexity, a common language-model metric, is e raised to the average cross-entropy (in nats) per token.',
      'Applying softmax yourself and then using CrossEntropyLoss applies it twice and silently hurts training.',
      'Label smoothing replaces hard 0/1 targets with slightly softened ones, which can reduce overconfidence.',
    ],
    myths: [
      ['"Lower training loss always means a better model."', 'Training loss can fall while validation loss rises. Watch both.'],
      ['"Accuracy can be used as the training loss."', 'Accuracy is flat almost everywhere and gives no gradient. Cross-entropy is a smooth stand-in that gradient descent can follow.'],
    ],
    recap: ['The loss defines what the network optimises.', 'MSE for regression, cross-entropy for classification.', 'Cross-entropy = -log p(correct) and punishes confident mistakes.'],
    quiz: [
      Q('A model gives the correct class probability 0.5. What is the cross-entropy (natural log)?', ['0.5', '0.693', '1.0', '2.0'], 1, 'Cross-entropy is minus the log of the correct-class probability: -ln(0.5) = 0.693.'),
      Q('What should a PyTorch model feed to CrossEntropyLoss?', ['Softmax probabilities', 'Raw logits', 'Class labels as strings', 'Rounded predictions'], 1, 'CrossEntropyLoss applies log-softmax internally, so it expects unnormalised scores.'),
    ],
    refs: ['d2l-mlp', 'pytorch-nn', 'dlbook'],
  },
  {
    id: 'p5-1-optimization-algorithms', minutes: 12, level: 'Intermediate',
    summary: 'Optimisers turn gradients into weight updates. Plain SGD steps straight downhill, momentum builds speed along consistent directions, and Adam adapts the step size for each parameter.',
    keywords: ['optimizer', 'gradient descent', 'sgd', 'stochastic gradient descent', 'momentum', 'adam', 'adamw', 'rmsprop', 'adaptive learning rate'],
    goals: ['Write the SGD update rule', 'Explain how momentum helps on narrow valleys', 'Describe what Adam adapts', 'Choose a default optimiser'],
    what: 'An **optimiser** updates parameters using gradients. **Stochastic gradient descent (SGD)** computes the gradient on a mini-batch and steps against it: w ← w - lr x gradient. **Momentum** keeps a running average of past gradients so steps build up along consistent directions and cancel when they oscillate. **Adam** also tracks the average squared gradient per parameter and divides by its square root, giving each parameter its own effective step size. **AdamW** is Adam with decoupled weight decay.',
    why: 'The optimiser decides how fast and how reliably a network trains. Adam and AdamW are the defaults for transformers and most fine-tuning; SGD with momentum is still common for some vision models. Knowing their behaviour helps you read training curves and pick learning rates.',
    analogy: 'Walking down a foggy valley: SGD checks the slope at each step; momentum is a ball that picks up speed on long slopes; Adam is a hiker who takes small steps on steep, jumpy ground and longer strides on gentle, steady slopes.',
    steps: [
      S('The SGD update', 'SGD', 'Each step moves every weight a small amount against its gradient. The learning rate sets the step size. "Stochastic" means the gradient comes from a random mini-batch, not the whole dataset.', {
        ents: {
          c: card(0, 0, 'stochastic gradient descent', ['g = gradient of the loss on a mini-batch', { t: 'w <- w - lr x g', b: 1, c: 'b' }, 'cheap per step, noisy direction'], { tone: 'blue' }),
        },
      }, { hud: [['Rule', 'step downhill']] }),
      S('A stretched valley', 'PROBLEM', 'On the loss 0.5 w1² + 5 w2², one direction is ten times steeper than the other. Starting from (3, 3) with learning rate 0.01, SGD crawls along the shallow direction: after 100 steps the loss is still 0.603.', {
        ents: {
          c: null,
          p: plot(0, 0, { w: 560, h: 260, xr: [0, 100], yr: [0, 20], title: 'loss vs step (clipped at 20)', items: { s: curve(clip(OPT.sgd, 20), { c: 's' }), l: label([80, 2.6], 'SGD: 0.603 at step 100', { c: 's' }) } }),
        },
      }, { hud: [['SGD at 100', 0.603, 'warn']] }),
      S('Momentum and Adam', 'FASTER', 'Momentum (0.9) accumulates the consistent downhill push and reaches 0.001 by step 100, despite early oscillations. Adam (lr 0.1) scales each parameter\'s step by its own gradient history and reaches 0.002.', {
        ents: {
          p: { items: { s: curve(clip(OPT.sgd, 20), { c: 's' }), m: curve(clip(OPT.momentum, 20), { c: 'o' }), a: curve(clip(OPT.adam, 20), { c: 'g' }), l1: label([80, 2.6], 'SGD', { c: 's' }), l2: label([20, 14], 'momentum', { c: 'o', anchor: 'start' }), l3: label([24, 6.5], 'Adam', { c: 'g', anchor: 'start' }) } },
        },
      }, { hud: [['Momentum', 0.00111, 'good'], ['Adam', 0.00232, 'good']] }),
      S('What Adam keeps', 'ADAM', 'For every parameter, Adam stores a moving average of gradients (m, like momentum) and of squared gradients (v). The update is lr x m / (√v + ε), with bias correction early in training. Two extra numbers per parameter means optimiser state is twice the size of the weights.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['state', 'tracks', 'effect'], [['m', 'average gradient', 'smooth direction'], ['v', 'average squared gradient', 'per-parameter step size'], ['memory', '2 values per parameter', 'large for big models']], { title: 'Adam\'s state' }),
        },
      }, { hud: [['Default β1, β2', '0.9, 0.999']] }),
      S('Sensible defaults', 'DEFAULTS', 'For transformers and fine-tuning, start with AdamW and a learning-rate schedule. For convolutional vision models, SGD with momentum 0.9 is also common. Tune the learning rate first; it matters more than the optimiser choice.', {
        ents: {
          t: null,
          k: tbl(0, 0, ['setting', 'common starting point'], [['transformer fine-tuning', 'AdamW, lr 1e-5 to 5e-5, weight decay 0.01'], ['small MLP or CNN from scratch', 'Adam lr 1e-3, or SGD lr 0.1 + momentum 0.9'], ['always', 'learning-rate warmup and decay']], { title: 'starting points (tune for your task)' }),
        },
      }, { hud: [['Tune first', 'learning rate']] }),
    ],
    examples: [
      'Fine-tuning a sentence-embedding model with AdamW and a linear decay schedule.',
      'Training a small CNN with SGD and momentum 0.9 and a step learning-rate schedule.',
      'Estimating GPU memory for full fine-tuning: weights + gradients + Adam\'s two states.',
    ],
    code: { lang: 'python', title: 'three optimisers on the same valley', src: `
import torch

def run(opt_name, steps=100):
    torch.manual_seed(0)
    w = torch.tensor([3.0, 3.0], requires_grad=True)
    opt = {"sgd": torch.optim.SGD([w], lr=0.01),
           "momentum": torch.optim.SGD([w], lr=0.01, momentum=0.9),
           "adam": torch.optim.Adam([w], lr=0.1)}[opt_name]
    for _ in range(steps):
        loss = 0.5 * w[0] ** 2 + 5 * w[1] ** 2       # a stretched bowl
        opt.zero_grad()
        loss.backward()
        opt.step()
    return round(loss.item(), 5)

for name in ["sgd", "momentum", "adam"]:
    print(name, run(name, 30), run(name, 100))`, caption: 'Output (loss after 30 and 100 steps): sgd 2.61203 0.61515, momentum 2.16175 0.00111, adam 1.25797 0.00232.' },
    details: [
      'Mini-batch noise in SGD is not only a cost: it can help escape sharp minima and may improve generalisation.',
      'AdamW applies weight decay directly to the weights instead of through the gradient, which behaves better than L2 inside Adam (Loshchilov and Hutter).',
      'Memory-saving variants such as 8-bit Adam and Adafactor reduce optimiser state for large models.',
    ],
    myths: [
      ['"Adam always beats SGD."', 'Adam is a strong default and converges quickly, but well-tuned SGD with momentum matches or beats it on some vision tasks.'],
      ['"The optimiser choice matters more than the learning rate."', 'A badly chosen learning rate ruins any optimiser. Tune it first.'],
    ],
    recap: ['SGD: w <- w - lr x gradient on a mini-batch.', 'Momentum accumulates direction; Adam adapts per-parameter step sizes.', 'AdamW is the default for transformers; tune the learning rate first.'],
    quiz: [
      Q('Why does momentum help on a long, narrow valley?', ['It ignores gradients', 'It accumulates the consistent direction and damps oscillation across the valley', 'It increases the batch size', 'It removes the learning rate'], 1, 'Gradients across the valley flip sign and partly cancel, while the along-valley component adds up.'),
      Q('How much extra memory does Adam need per parameter?', ['None', 'One value', 'Two values (m and v)', 'Ten values'], 2, 'Adam keeps a first-moment and a second-moment estimate for every parameter.'),
    ],
    refs: ['d2l-optim', 'adam-paper', 'adamw-paper', 'pytorch-optim'],
  },
  {
    id: 'p5-1-batch-epoch-and-iteration', minutes: 9, level: 'Beginner',
    summary: 'A batch is the group of examples used for one update, an iteration is one update, and an epoch is one full pass through the training data. Their sizes set training time, memory use and gradient noise.',
    keywords: ['batch', 'mini-batch', 'batch size', 'epoch', 'iteration', 'step', 'dataloader', 'gradient accumulation', 'shuffle'],
    goals: ['Define batch, iteration and epoch', 'Compute iterations per epoch', 'Explain how batch size affects memory and noise', 'Use gradient accumulation for larger effective batches'],
    what: 'Training data is split into **mini-batches**. One **iteration** (or **step**) processes one batch: forward pass, backward pass, optimiser update. One **epoch** is one pass over the whole training set, which takes ceil(examples / batch size) iterations. Data is usually **shuffled** each epoch so batches differ. **Gradient accumulation** sums gradients over several small batches before one update, simulating a larger batch.',
    why: 'These three numbers appear in every training log and config file. They determine how long training takes, how much GPU memory you need, and how noisy each update is. LLM training is often described in steps and tokens rather than epochs, so translating between them is a daily task.',
    analogy: 'Reading a textbook: a batch is one page, an iteration is reading a page and taking notes, an epoch is finishing the whole book once. Several epochs means rereading the book.',
    steps: [
      S('Three terms', 'TERMS', '10,000 training examples, batch size 32. Each iteration uses 32 examples; one epoch takes 313 iterations (the last batch has only 16 examples).', {
        ents: {
          t: tbl(0, 0, ['term', 'meaning', 'example'], [['batch', 'examples in one update', '32'], ['iteration / step', 'one forward + backward + update', '1 batch'], ['epoch', 'one pass over all data', 'ceil(10,000 / 32) = 313 steps'], ['10 epochs', '', '3,130 steps']], { title: 'training vocabulary' }),
        },
      }, { hud: [['Steps per epoch', 313]] }),
      S('Shuffle, then slice', 'LOADER', 'A DataLoader shuffles the dataset each epoch and yields batches of shape (32, 8) for features and (32,) for labels. Shuffling stops the model from learning the order of the data.', {
        ents: {
          t: null,
          d: db(...xy(-300, 0), { label: '10,000 rows', color: 'store' }),
          l: blk(...xy(-40, 0), { label: 'DataLoader (shuffle)', color: 'blue' }),
          b: toks(260, 0, [{ t: 'X (32, 8)' }, { t: 'y (32,)', c: 'o' }], { title: 'one batch' }),
        },
        links: { a: ln('d', 'l'), c: ln('l', 'b') },
      }, { hud: [['Per epoch', 'new order']], events: [pk('a', 'rows'), pk('c', 'batch')] }),
      S('Batch size trade-offs', 'SIZE', 'Bigger batches give smoother gradients and better GPU use but need more memory and fewer updates per epoch. Smaller batches are noisier but update more often. When you change the batch size, the best learning rate usually changes too.', {
        ents: {
          d: null, l: null, b: null,
          a: card(-220, 0, 'small batch (e.g. 8)', ['less memory', 'more updates per epoch', { t: 'noisy gradients', c: 'o' }], { tone: 'amber' }),
          c: card(220, 0, 'large batch (e.g. 1,024)', ['smooth gradients', 'efficient on GPUs', { t: 'needs memory; retune lr', c: 'o' }], { tone: 'blue' }),
        },
      }, { hud: [['Retune', 'learning rate']] }),
      S('Gradient accumulation', 'ACCUMULATE', 'If only 8 examples fit in memory but you want an effective batch of 32, run 4 forward and backward passes, let gradients add up, then make one optimiser step. Common in LLM fine-tuning on a single GPU.', {
        ents: {
          a: null, c: null,
          k: toks(0, 0, [{ t: 'batch 8', sub: 'backward' }, { t: 'batch 8', sub: 'backward' }, { t: 'batch 8', sub: 'backward' }, { t: 'batch 8', sub: 'backward' }, { t: 'step', sub: 'effective 32', c: 'g' }], { title: 'accumulate 4 x 8 = 32' }),
        },
      }, { hud: [['Effective batch', 32]] }),
    ],
    examples: [
      'A fine-tuning config with per-device batch size 4, gradient accumulation 8 and 3 epochs.',
      'Reading an LLM pretraining report that counts training in tokens and steps rather than epochs.',
      'Reducing batch size after a "CUDA out of memory" error and lowering the learning rate to match.',
    ],
    code: { lang: 'python', title: 'batches and iterations with a DataLoader', src: `
import math
import torch
from torch.utils.data import DataLoader, TensorDataset

data = TensorDataset(torch.randn(10_000, 8), torch.randint(0, 2, (10_000,)))
loader = DataLoader(data, batch_size=32, shuffle=True)

print(len(loader), math.ceil(10_000 / 32))     # iterations per epoch
xb, yb = next(iter(loader))
print(tuple(xb.shape), tuple(yb.shape))         # one batch
print(10 * len(loader))                          # iterations in 10 epochs`, caption: 'Output: 313 313, then (32, 8) (32,), then 3130.' },
    details: [
      '`drop_last=True` in a DataLoader drops the final partial batch, giving 312 steps per epoch here.',
      'One heuristic, the linear scaling rule, raises the learning rate in proportion to batch size, usually with warmup; it does not hold for every setting.',
      'For very large datasets, a single epoch may be enough; LLMs are often trained for about one pass over most of their data.',
    ],
    myths: [
      ['"More epochs always help."', 'After some point the model overfits; use validation loss and early stopping to choose.'],
      ['"Batch size is only about speed."', 'It changes gradient noise and the best learning rate, and so can change final quality.'],
    ],
    recap: ['Batch = examples per update; iteration = one update; epoch = one pass over the data.', 'Steps per epoch = ceil(examples / batch size).', 'Gradient accumulation simulates larger batches.'],
    quiz: [
      Q('50,000 examples with batch size 100. How many iterations per epoch?', ['100', '500', '5,000', '50,000'], 1, 'One epoch needs 50,000 / 100 = 500 batches, so 500 iterations.'),
      Q('What does gradient accumulation achieve?', ['Faster forward passes', 'A larger effective batch without the memory of a large batch', 'Fewer parameters', 'No need for an optimiser'], 1, 'Gradients from several small batches are summed before one update, like a single larger batch.'),
    ],
    refs: ['pytorch-data', 'd2l-optim', 'pytorch-optimization'],
  },
  {
    id: 'p5-1-learning-rate', minutes: 11, level: 'Beginner',
    summary: 'The learning rate sets how big each update step is. Too small and training crawls, too large and it oscillates or diverges. Schedules with warmup and decay are standard for deep networks.',
    keywords: ['learning rate', 'step size', 'divergence', 'learning rate schedule', 'warmup', 'cosine decay', 'learning rate finder', 'nan loss'],
    goals: ['Explain the effect of learning rate on convergence', 'Recognise too-small and too-large rates from curves', 'Describe warmup and decay schedules', 'Run a quick learning-rate search'],
    what: 'The **learning rate** (lr) multiplies the gradient in each update. A rate that is too **small** makes tiny steps and slow progress. One that is too **large** overshoots the minimum, makes the loss oscillate, or makes it explode to infinity or NaN. A **schedule** changes the rate during training: **warmup** starts small and ramps up, and **decay** (linear, cosine or step) shrinks it towards the end.',
    why: 'The learning rate is the most important hyperparameter in deep learning. A good one can turn a model that never learns into one that trains in minutes. Almost every fine-tuning recipe specifies a peak rate and a schedule.',
    analogy: 'Adjusting a shower temperature: tiny turns take forever to get comfortable; big turns swing between freezing and scalding. Start with medium turns and make them finer as you get close.',
    steps: [
      S('Gradient descent on w²', 'SETUP', 'Minimise f(w) = w², starting at w = 5. The gradient is 2w, so each step is w <- w - lr x 2w = (1 - 2 lr) x w. The learning rate alone decides what happens.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 240, xr: [-6, 6], yr: [0, 36], title: 'f(w) = w²', items: { c: curve(fn(w => w * w, -6, 6, 60), { c: 'b' }), d: pts([[5, 25, 'o']], { r: 7 }), l: label([3.2, 30], 'start: w = 5', { c: 'o' }) } }),
        },
      }, { hud: [['Update', 'w x (1 - 2 lr)']] }),
      S('Too small, right, too large', 'COMPARE', 'After 10 steps: lr 0.01 reaches w = 4.085 (barely moved), lr 0.1 reaches 0.537, lr 0.9 also reaches 0.537 but by flipping sign every step, and lr 1.1 explodes to 30.959.', {
        ents: {
          p: plot(0, 0, { w: 580, h: 270, xr: [0, 10], yr: [-6, 8], title: 'w over 10 steps', items: { a: curve(GD(0.01), { c: 's' }), b: curve(GD(0.1), { c: 'g' }), c: curve(GD(0.9), { c: 'o' }), d: curve(GD(1.1).slice(0, 3), { c: 'r' }), z: hl(0, { c: 's', dash: '3 4' }), la: label([8.5, 5], 'lr 0.01', { c: 's' }), lb: label([3, 1.4], 'lr 0.1', { c: 'g' }), lc: label([5.6, -3.4], 'lr 0.9 (oscillates)', { c: 'o' }), ld: label([4.2, 7.3], 'lr 1.1 (diverges)', { c: 'r' }) } }),
        },
      }, { hud: [['Best here', 'lr 0.1 to 0.5', 'good']] }),
      S('Reading real loss curves', 'SYMPTOMS', 'A loss that falls very slowly suggests the rate is too low. A loss that jumps around or rises suggests it is too high, and NaN values usually mean it diverged. A smooth, steady fall that flattens is what you want.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['curve', 'likely cause', 'try'], [['slow, steady fall', 'lr too low', 'raise lr x3 to x10'], ['spiky, rising, NaN', 'lr too high', 'lower lr, add warmup, clip gradients'], ['fast fall, then flat', 'reasonable', 'decay lr for fine progress']], { title: 'diagnosis from the loss curve' }),
        },
      }, { hud: [['NaN loss', 'usually lr too high', 'warn']] }),
      S('Warmup and decay', 'SCHEDULE', 'Large models are usually trained with a short linear warmup (here the first 10% of steps) to a peak rate, then cosine decay towards zero. Warmup avoids unstable early updates; decay allows fine adjustments at the end.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 560, h: 240, xr: [0, 100], yr: [0, 1.1], title: 'learning rate schedule (fraction of peak)', items: { c: curve(fn(s => (s < 10 ? s / 10 : 0.5 * (1 + Math.cos(Math.PI * (s - 10) / 90))), 0, 100, 100), { c: 'p' }), w: vl(10, { c: 's', dash: '4 4' }), l1: label([5, 1.05], 'warmup'), l2: label([60, 0.75], 'cosine decay', { c: 'p' }) } }),
        },
      }, { hud: [['Schedule', 'warmup + cosine']] }),
      S('Find a good range quickly', 'SEARCH', 'Run short trainings at rates spaced by factors of about 3 (for example 1e-4, 3e-4, 1e-3, 3e-3) and pick the largest that trains stably. The learning-rate range test increases the rate during one short run and watches where the loss starts to blow up.', {
        ents: {
          p: null,
          k: toks(0, 0, [{ t: '1e-4', sub: 'slow' }, { t: '3e-4', sub: 'good', c: 'g' }, { t: '1e-3', sub: 'good', c: 'g' }, { t: '3e-3', sub: 'unstable', c: 'r' }], { title: 'short runs on a log grid (illustrative)' }),
        },
      }, { hud: [['Spacing', 'about x3']] }),
    ],
    examples: [
      'A fine-tuning run that produced NaN loss at lr 1e-3 and trained smoothly at 2e-5.',
      'Adding 500 warmup steps to stop early loss spikes when training a transformer from scratch.',
      'Comparing loss curves from four learning rates in an experiment tracker before a long run.',
    ],
    code: { lang: 'python', title: 'learning rate on f(w) = w²', src: `
def descend(lr, steps=10, w=5.0):
    for _ in range(steps):
        w = w - lr * 2 * w          # gradient of w**2 is 2w
    return round(w, 3)

for lr in [0.01, 0.1, 0.5, 0.9, 1.1]:
    print(lr, descend(lr))`, caption: 'Output (lr, w after 10 steps): 0.01 4.085, 0.1 0.537, 0.5 0.0, 0.9 0.537, 1.1 30.959.' },
    details: [
      'For f(w) = w², lr 0.5 lands exactly on the minimum in one step, and any lr above 1.0 diverges; real losses have no such clean threshold, but the same pattern holds.',
      'PyTorch provides schedulers in `torch.optim.lr_scheduler`, such as `CosineAnnealingLR`, `OneCycleLR` and `LinearLR`.',
      'Different parameter groups (for example a pretrained encoder and a new head) can use different learning rates.',
    ],
    myths: [
      ['"Use the default learning rate."', 'Defaults are starting points. The best value depends on model, batch size, optimiser and data.'],
      ['"A lower learning rate is always safer."', 'Too low wastes compute and can leave the model undertrained within your budget.'],
    ],
    recap: ['The learning rate scales each update.', 'Too low crawls, too high oscillates or diverges.', 'Use warmup and decay, and search rates on a log scale.'],
    quiz: [
      Q('Loss becomes NaN after a few hundred steps. What is the first thing to try?', ['Raise the learning rate', 'Lower the learning rate or add warmup and gradient clipping', 'Add more layers', 'Remove the optimiser'], 1, 'NaN losses usually come from updates that are too large and make values overflow.'),
      Q('What is learning-rate warmup?', ['Training at a high rate then stopping', 'Starting with a small rate and increasing it over the first steps', 'Heating the GPU', 'Using a constant rate'], 1, 'Warmup ramps the rate up gradually so early, unreliable gradients do not cause unstable updates.'),
    ],
    refs: ['d2l-optim', 'pytorch-optim', 'karpathy-recipe'],
  },
  {
    id: 'p5-1-regularization', minutes: 11, level: 'Intermediate',
    summary: 'Neural networks have enough capacity to memorise their training data. Weight decay, early stopping, data augmentation, dropout and normalisation keep them generalising to new examples.',
    keywords: ['regularization', 'neural network regularization', 'weight decay', 'adamw', 'early stopping', 'data augmentation', 'dropout', 'batch normalization', 'layer normalization', 'overfitting'],
    goals: ['Recognise overfitting in a neural network', 'Apply weight decay and early stopping', 'Use data augmentation appropriately', 'Choose regularisers for a training run'],
    what: '**Regularisation** in deep learning is any technique that reduces overfitting. **Weight decay** shrinks weights a little every step (AdamW applies it directly to the weights). **Early stopping** keeps the checkpoint with the best validation loss. **Data augmentation** trains on transformed copies of the data. **Dropout** randomly disables units during training. **Normalisation layers** (batch norm, layer norm) mainly stabilise training and can also regularise. The general idea is covered in Phase 4; this lesson focuses on networks.',
    why: 'A network with millions of parameters can fit random labels perfectly, so it needs constraints to learn patterns rather than memorise. Fine-tuning a large pretrained model on a few thousand examples is especially prone to overfitting, which makes these tools part of every recipe.',
    analogy: 'Studying for a test with practice questions in different wordings (augmentation), stopping before you start memorising exact answers (early stopping), and keeping your notes short (weight decay).',
    steps: [
      S('The overfitting signature', 'SYMPTOM', 'Training loss keeps falling while validation loss bottoms out and rises. The gap is the network memorising training-specific noise.', {
        ents: {
          p: plot(0, 0, { w: 540, h: 250, xr: [0, 30], yr: [0, 1.2], title: 'loss vs epoch (illustrative)', items: { t: curve(fn(e => 1.1 * Math.exp(-e / 6) + 0.02, 0, 30, 40), { c: 'b' }), v: curve(fn(e => 1.1 * Math.exp(-e / 6) + 0.25 + 0.012 * Math.max(0, e - 8) ** 1.3, 0, 30, 40), { c: 'o' }), s: vl(9, { c: 'g', dash: '4 4' }), l1: label([26, 0.12], 'train', { c: 'b' }), l2: label([26, 0.92], 'validation', { c: 'o' }), l3: label([9.6, 1.1], 'best checkpoint', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Gap', 'growing', 'warn']] }),
      S('Weight decay', 'DECAY', 'A small network (20 inputs, 64 hidden units) trained on only 40 examples reaches near-zero training loss either way. With AdamW weight decay 1.0, validation MSE drops from 0.82 to 0.772; at 5.0 it is too strong and rises to 0.911.', {
        ents: {
          p: null,
          b: bars(0, 0, [{ l: 'decay 0', v: 0.82, vl: '0.820', c: 's' }, { l: 'decay 1.0', v: 0.772, vl: '0.772', c: 'g', hl: 1 }, { l: 'decay 5.0', v: 0.911, vl: '0.911', c: 'r' }], { title: 'validation MSE', max: 1 }),
        },
      }, { hud: [['Sweet spot', 'tune it']] }),
      S('Early stopping', 'EARLY STOP', 'Evaluate on validation data every epoch, save the best checkpoint, and stop when validation loss has not improved for a set number of epochs (the patience). It is cheap and almost always worth doing.', {
        ents: {
          b: null,
          c: card(0, 0, 'early stopping', ['evaluate every epoch', 'save checkpoint when val loss improves', 'stop after 3 epochs without improvement', { t: 'restore the best checkpoint', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Patience', 3]] }),
      S('Data augmentation', 'AUGMENT', 'Create plausible variations of each training example. Images: flips, crops, colour shifts. Text: paraphrases, back-translation, synonym swaps, carefully checked so the label still holds. Audio: noise and speed changes.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['data', 'augmentations', 'caution'], [['images', 'flip, crop, rotate, colour jitter', 'a flipped "6" may become "9"'], ['text', 'paraphrase, back-translation', 'meaning and label must survive'], ['audio', 'noise, speed, pitch', 'keep it realistic']], { title: 'augmentation by data type' }),
        },
      }, { hud: [['Effect', 'more varied data']] }),
      S('Combine sensibly', 'RECIPE', 'A typical fine-tuning recipe uses AdamW with weight decay around 0.01, a few epochs with early stopping, and dropout already built into the pretrained model. Add augmentation when data is scarce, and change one thing at a time.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'AdamW weight decay', c: 'b' }, { t: 'early stopping', c: 'g' }, { t: 'dropout', c: 'p' }, { t: 'augmentation', c: 'o' }], { title: 'common combination' }),
        },
      }, { hud: [['Change', 'one at a time']] }),
    ],
    examples: [
      'Fine-tuning a text classifier for 3 epochs with early stopping on validation F1.',
      'Training an image model with random crops and flips to cope with only 2,000 labelled photos.',
      'Using weight decay 0.01 in AdamW, a common default in transformer fine-tuning scripts.',
    ],
    code: { lang: 'python', title: 'weight decay on a small, overfit-prone network', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
X = torch.randn(40, 20); y = X[:, :2].sum(dim=1, keepdim=True) + 0.3 * torch.randn(40, 1)
Xv = torch.randn(400, 20); yv = Xv[:, :2].sum(dim=1, keepdim=True) + 0.3 * torch.randn(400, 1)

def train(weight_decay):
    torch.manual_seed(1)
    net = nn.Sequential(nn.Linear(20, 64), nn.ReLU(), nn.Linear(64, 1))
    opt = torch.optim.AdamW(net.parameters(), lr=0.01, weight_decay=weight_decay)
    for _ in range(1000):
        opt.zero_grad()
        loss = nn.functional.mse_loss(net(X), y)
        loss.backward()
        opt.step()
    with torch.no_grad():
        return round(loss.item(), 3), round(nn.functional.mse_loss(net(Xv), yv).item(), 3)

for wd in [0.0, 1.0, 5.0]:
    print(wd, train(wd))`, caption: 'Output (weight decay, (train MSE, validation MSE)): 0.0 (0.0, 0.82), 1.0 (0.0, 0.772), 5.0 (0.004, 0.911).' },
    details: [
      'Batch normalisation normalises activations over the batch; layer normalisation normalises over features within each example and is used in transformers.',
      'In AdamW, weight decay is decoupled from the adaptive gradient scaling, which is why it is preferred over adding an L2 term to the loss with Adam.',
      'More real data is usually the strongest regulariser of all.',
    ],
    myths: [
      ['"Big pretrained models do not overfit."', 'Fine-tuning them on small datasets overfits quickly; validation monitoring is essential.'],
      ['"Use every regulariser at full strength."', 'Too much regularisation underfits. Tune strengths on validation data.'],
    ],
    recap: ['Networks can memorise; regularisation keeps them general.', 'Weight decay, early stopping and augmentation are the main tools, with dropout next.', 'Tune strengths on validation data.'],
    quiz: [
      Q('Training loss falls, validation loss rises. Which action helps directly?', ['Train for more epochs', 'Restore the checkpoint with the lowest validation loss (early stopping)', 'Raise the learning rate', 'Remove the validation set'], 1, 'Early stopping keeps the model from the point before it started memorising the training data.'),
      Q('Why must text augmentation be checked carefully?', ['Text cannot be augmented', 'A paraphrase or swap can change the meaning, making the label wrong', 'It makes training slower', 'It removes tokens'], 1, 'If the augmented text no longer matches its label, the model learns from incorrect examples.'),
    ],
    refs: ['d2l-mlp', 'adamw-paper', 'batchnorm-paper', 'dlbook'],
  },
  {
    id: 'p5-1-dropout', minutes: 9, level: 'Beginner',
    summary: 'Dropout randomly switches off a fraction of units on every training step, so the network cannot rely on any single unit. At evaluation time it is turned off.',
    keywords: ['dropout', 'dropout rate', 'inverted dropout', 'model.train', 'model.eval', 'regularization', 'co-adaptation', 'mc dropout'],
    goals: ['Explain what dropout does during training', 'Explain the 1 / (1 - p) scaling', 'Switch correctly between train and eval modes', 'Pick a dropout rate'],
    what: '**Dropout** sets each unit\'s output to zero with probability **p** during training, choosing a new random set every step. The surviving outputs are scaled by 1 / (1 - p) (**inverted dropout**) so their expected value stays the same. In evaluation mode dropout does nothing. The effect is like training many thinned networks that share weights, which reduces overfitting.',
    why: 'Dropout is simple, cheap and built into many architectures, including transformer layers. Forgetting to switch it off at inference makes predictions random and worse, a common bug, so knowing exactly how it behaves matters.',
    analogy: 'A team where random members are absent each day. Nobody can depend on one star colleague, so everyone learns to cover the essentials, and the team is stronger when everyone is present.',
    steps: [
      S('Random units switched off', 'TRAIN', 'With p = 0.5 on 8 units, a training step might zero five of them. The next step zeros a different random set.', {
        ents: {
          k: toks(0, 0, [{ t: '0', c: 'r' }, { t: '0', c: 'r' }, { t: '2', c: 'g' }, { t: '0', c: 'r' }, { t: '0', c: 'r' }, { t: '0', c: 'r' }, { t: '2', c: 'g' }, { t: '2', c: 'g' }], { title: 'Dropout(p=0.5) applied to eight 1s (training mode)' }),
        },
      }, { hud: [['p', 0.5]] }),
      S('Scale the survivors', 'SCALE', 'Survivors are multiplied by 1 / (1 - 0.5) = 2, so the expected output is still 1: half the time 0, half the time 2. Without scaling, the next layer would see smaller values in training than in evaluation.', {
        ents: {
          k: null,
          c: card(0, 0, 'inverted dropout', ['keep with probability 1 - p', 'scale kept values by 1 / (1 - p)', 'expected value: (1 - p) x 1 / (1 - p) x x = x', { t: 'p = 0.5 -> survivors x 2', c: 'g', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['Scale', '1 / (1 - p)']] }),
      S('Off at evaluation', 'EVAL', 'Calling `model.eval()` switches dropout off: all eight 1s pass through unchanged. `model.train()` switches it back on. Forgetting `eval()` at inference gives random, lower-quality predictions.', {
        ents: {
          c: null,
          a: toks(-200, 0, [{ t: '0' }, { t: '0' }, { t: '2' }, { t: '0' }, { t: '0' }, { t: '0' }, { t: '2' }, { t: '2' }], { title: 'model.train()' }),
          b: toks(220, 0, [{ t: '1', c: 'g' }, { t: '1', c: 'g' }, { t: '1', c: 'g' }, { t: '1', c: 'g' }, { t: '1', c: 'g' }, { t: '1', c: 'g' }, { t: '1', c: 'g' }, { t: '1', c: 'g' }], { title: 'model.eval()' }),
        },
      }, { hud: [['Inference', 'model.eval()', 'good']] }),
      S('Choosing the rate', 'RATE', 'Common rates are 0.1 in transformer layers and 0.2 to 0.5 in dense layers of smaller networks. Higher rates regularise more but slow learning. Many large pretraining runs use little or no dropout because they see so much data.', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['where', 'typical p'], [['transformer layers (fine-tuning)', '0.1'], ['dense layers, small data', '0.2 to 0.5'], ['input layer', '0 to 0.2'], ['very large pretraining', 'often 0']], { title: 'dropout rates (starting points)' }),
        },
      }, { hud: [['Tune on', 'validation']] }),
    ],
    examples: [
      'The `hidden_dropout_prob` and `attention_probs_dropout_prob` settings of BERT-style models, 0.1 by default in the original configuration.',
      'A bug report where predictions changed on every call because the service never called `model.eval()`.',
      'Monte Carlo dropout: keeping dropout on at inference and averaging many predictions to estimate uncertainty.',
    ],
    code: { lang: 'python', title: 'dropout in training and evaluation mode', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
drop = nn.Dropout(p=0.5)
x = torch.ones(8)

drop.train()                 # training mode: random units zeroed, survivors scaled by 1 / (1 - p)
print(drop(x))
drop.eval()                  # evaluation mode: dropout does nothing
print(drop(x))`, caption: 'Output: tensor([0., 0., 2., 0., 0., 0., 2., 2.]) in training mode (the zeroed positions depend on the random seed), then all ones in evaluation mode.' },
    details: [
      'Dropout was introduced by Srivastava, Hinton and colleagues; their 2014 JMLR paper describes it as approximately averaging an exponential number of thinned networks.',
      'Dropout interacts with batch normalisation; many CNN designs use batch norm and little dropout.',
      '`model.eval()` also switches batch normalisation to its stored running statistics, another reason to call it before inference.',
    ],
    myths: [
      ['"Dropout deletes units permanently."', 'Units are only zeroed for one training step; a new random set is chosen each time, and all units are used at evaluation.'],
      ['"Dropout makes the model smaller."', 'The parameter count is unchanged. Dropout is a training-time regulariser, not compression.'],
    ],
    recap: ['Dropout zeroes random units with probability p during training.', 'Survivors are scaled by 1 / (1 - p) to keep expected values unchanged.', 'Always call model.eval() for inference.'],
    quiz: [
      Q('With p = 0.2, what are surviving activations multiplied by during training?', ['0.2', '0.8', '1.25', '5'], 2, 'Survivors are scaled by 1 / (1 - 0.2) = 1.25.'),
      Q('Predictions change every time the same input is sent. What is the likely bug?', ['The model is too small', 'Dropout is still active because model.eval() was not called', 'The learning rate is too high', 'The input is too long'], 1, 'In training mode dropout zeroes random units on each call, making outputs random.'),
    ],
    refs: ['dropout-paper', 'd2l-mlp', 'pytorch-nn'],
  },
];
