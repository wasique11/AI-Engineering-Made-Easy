// Phase 5, section 3: Deep Learning Framework (PyTorch)
import { Q, S, bars, blk, card, db, gpu, ln, mx, par, pk, plot, curve, label, stk, tbl, toks, xy, doc, srv } from '../../engine/kit.js';

export default [
  {
    id: 'p5-3-pytorch', minutes: 11, level: 'Beginner',
    summary: 'PyTorch is the most widely used framework for deep learning research and LLM work. It provides tensors that run on CPUs and GPUs, automatic differentiation, neural network layers, optimisers and data loading.',
    keywords: ['pytorch', 'torch', 'deep learning framework', 'eager execution', 'torch.nn', 'torch.optim', 'ecosystem', 'hugging face'],
    goals: ['Name the main parts of PyTorch', 'Describe the standard training workflow', 'Run a minimal model end to end', 'Know where PyTorch sits in the LLM ecosystem'],
    what: '**PyTorch** is an open-source deep learning library for Python. Its core pieces are `torch` (tensors and maths), `torch.autograd` (automatic gradients), `torch.nn` (layers and losses), `torch.optim` (optimisers) and `torch.utils.data` (datasets and loaders). It runs code **eagerly**: each line executes immediately, so models are ordinary Python you can print and debug. `torch.compile` can optimise models when speed matters.',
    why: 'Most open-weight LLMs are released with PyTorch implementations, and libraries such as Hugging Face Transformers, PEFT and many inference engines build on it. Reading and writing PyTorch is a core skill for fine-tuning, evaluation and model serving.',
    analogy: 'A well-equipped workshop: raw material (tensors), measuring tools that record every cut (autograd), ready-made parts (nn layers), and a routine for adjusting the work (optimisers).',
    steps: [
      S('The main modules', 'PARTS', 'Five modules cover most daily work. Everything else, from vision models to distributed training, builds on them.', {
        ents: {
          t: tbl(0, 0, ['module', 'provides'], [['torch', 'tensors, maths, devices'], ['torch.autograd', 'automatic gradients'], ['torch.nn', 'layers, activations, losses, nn.Module'], ['torch.optim', 'SGD, Adam, AdamW, schedulers'], ['torch.utils.data', 'Dataset, DataLoader']], { title: 'core PyTorch' }),
        },
      }, { hud: [['Style', 'eager Python']] }),
      S('The standard workflow', 'WORKFLOW', 'Every PyTorch project follows the same loop: load data in batches, run the model, compute the loss, backpropagate, and step the optimiser. Evaluation and saving wrap around it.', {
        ents: {
          t: null,
          d: db(...xy(-380, 0), { label: 'DataLoader', color: 'store' }),
          m: blk(...xy(-170, 0), { label: 'model (nn.Module)', color: 'blue' }),
          l: blk(...xy(40, 0), { label: 'loss', color: 'red' }),
          b: blk(...xy(220, 0), { label: 'backward()', color: 'orange' }),
          o: blk(...xy(390, 0), { label: 'optimizer.step()', color: 'green' }),
        },
        links: { a: ln('d', 'm', { label: 'batch' }), c: ln('m', 'l', { label: 'logits' }), e: ln('l', 'b'), f: ln('b', 'o', { label: 'grads' }) },
      }, { hud: [['Loop', 'per batch']], events: [pk('a', 'X'), pk('c', 'y_hat'), pk('e', 'loss'), pk('f', 'grad')] }),
      S('A complete tiny example', 'EXAMPLE', 'Data generated from y = 3x + 0.5 plus noise. A single Linear(1, 1) layer trained for 200 SGD steps learns weight 3.0 and bias 0.5. The same code runs on a GPU by changing the device.', {
        ents: {
          d: null, m: null, l: null, b: null, o: null,
          c: card(0, 0, 'learned parameters', ['true:    w = 3.0, b = 0.5', { t: 'learned: w = 3.0, b = 0.5', c: 'g', b: 1 }, 'device = "cuda" if available else "cpu"'], { tone: 'green' }),
        },
      }, { hud: [['Steps', 200]] }),
      S('Where PyTorch sits', 'ECOSYSTEM', 'Higher-level libraries handle common jobs, but they all pass PyTorch tensors and modules around. When something breaks, you debug at the PyTorch level.', {
        ents: {
          c: null,
          s: stk(...xy(-330, 0), ['CUDA / CPU kernels', 'PyTorch core'], { label: 'foundation', colors: ['slab', 'blue'] }),
          k: toks(230, 0, [{ t: 'Transformers', c: 'o' }, { t: 'PEFT', c: 'o' }, { t: 'Lightning', c: 'p' }, { t: 'torchvision', c: 'g' }, { t: 'inference engines', c: 'b' }], { title: 'built on top' }),
        },
      }, { hud: [['Debug at', 'PyTorch level']] }),
    ],
    examples: [
      'Loading an open-weight LLM with Hugging Face Transformers, which returns a PyTorch nn.Module.',
      'Writing a custom training loop to fine-tune a small classifier on support tickets.',
      'Profiling a slow model with the PyTorch profiler to find the expensive layer.',
    ],
    code: { lang: 'python', title: 'the whole workflow in miniature', src: `
import torch
import torch.nn as nn

print(torch.__version__)
device = "cuda" if torch.cuda.is_available() else "cpu"

# the whole PyTorch workflow in miniature: data, model, loss, optimiser, loop
torch.manual_seed(0)
X = torch.linspace(0, 1, 100).unsqueeze(1)
y = 3 * X + 0.5 + 0.05 * torch.randn_like(X)

model = nn.Linear(1, 1).to(device)
opt = torch.optim.SGD(model.parameters(), lr=0.5)
for step in range(200):
    loss = nn.functional.mse_loss(model(X.to(device)), y.to(device))
    opt.zero_grad()
    loss.backward()
    opt.step()

print(round(model.weight.item(), 2), round(model.bias.item(), 2))`, caption: 'Output on this machine: 2.15.0+cu132 (your version will differ), then 3.0 0.5.' },
    details: [
      'Install PyTorch using the selector on pytorch.org so the build matches your platform and CUDA version.',
      'TensorFlow and JAX are the other major frameworks; JAX is popular for some large-scale research, TensorFlow in some production and mobile stacks.',
      '`torch.compile(model)` traces and optimises the model for faster training and inference on supported hardware.',
    ],
    myths: [
      ['"PyTorch is only for research."', 'It is used heavily in production training and serving, including most LLM inference stacks.'],
      ['"You need a GPU to learn PyTorch."', 'Everything in this section runs on a CPU; GPUs make large models practical.'],
    ],
    recap: ['PyTorch = tensors + autograd + nn + optim + data utilities.', 'Every project follows the same data, model, loss, backward, step loop.', 'The LLM ecosystem builds on PyTorch.'],
    quiz: [
      Q('Which PyTorch module provides layers such as Linear and losses such as CrossEntropyLoss?', ['torch.optim', 'torch.nn', 'torch.utils.data', 'torch.autograd'], 1, 'torch.nn holds layers, activations, losses and the nn.Module base class.'),
      Q('What does "eager execution" mean?', ['Code is compiled before running', 'Each operation runs immediately as Python executes it', 'Training starts automatically', 'Gradients are computed in advance'], 1, 'Eager mode runs operations line by line, which makes debugging with print statements and debuggers straightforward.'),
    ],
    refs: ['pytorch-docs', 'pytorch-tutorials', 'pytorch-buildmodel'],
  },
  {
    id: 'p5-3-tensors', minutes: 11, level: 'Beginner',
    summary: 'A tensor is PyTorch\'s n-dimensional array. It has a shape, a data type and a device, supports maths and matrix products, and can track gradients.',
    keywords: ['tensor', 'shape', 'dtype', 'device', 'reshape', 'view', 'indexing', 'float32', 'bfloat16', 'numpy interop'],
    goals: ['Create tensors and read shape, dtype and device', 'Do element-wise and matrix operations', 'Reshape and index tensors', 'Move between NumPy and PyTorch safely'],
    what: 'A **tensor** is a multi-dimensional array of numbers of one **dtype** (such as float32, bfloat16 or int64), stored on one **device** (CPU or a GPU). Its **shape** lists the size of each dimension: a batch of token embeddings might be (32, 128, 768). Tensors support element-wise maths, broadcasting, matrix multiplication (`@`), reductions (`mean`, `sum`), reshaping (`view`, `reshape`, `permute`) and indexing.',
    why: 'Everything in a neural network, including inputs, weights, activations and gradients, is a tensor. Most bugs in deep learning code are shape, dtype or device mismatches, so reading tensors fluently saves hours.',
    analogy: 'A spreadsheet that can have any number of dimensions: a single cell, a column, a sheet, a workbook of sheets, a shelf of workbooks, all with the same type of number in every cell.',
    steps: [
      S('Shape, dtype, device', 'ANATOMY', 'Every tensor carries three facts. A 2 x 2 tensor created from Python floats has shape (2, 2), dtype float32 and lives on the CPU.', {
        ents: {
          m: mx(-200, 0, [[1, 2], [3, 4]], { title: 'a', cell: 56 }),
          c: card(180, 0, 'metadata', ['shape: torch.Size([2, 2])', 'dtype: torch.float32', 'device: cpu'], { tone: 'paper' }),
        },
      }, { hud: [['Rank', 2]] }),
      S('Element-wise versus matrix', 'OPS', 'a + b adds matching elements. a @ b is matrix multiplication: with b all ones, each row of the result is the row sum of a, giving [[3, 3], [7, 7]].', {
        ents: {
          m: mx(-250, 0, [[2, 3], [4, 5]], { title: 'a + ones', cell: 52 }),
          c: null,
          n: mx(0, 0, [[3, 3], [7, 7]], { title: 'a @ ones', cell: 52, hl: 'r1' }),
          k: card(260, 0, 'reductions', ['a.mean(dim=0) = [2., 3.]', 'dim=0 collapses rows', 'dim=1 collapses columns'], { tone: 'paper' }),
        },
      }, { hud: [['@', 'matrix product']] }),
      S('Shapes in deep learning', 'SHAPES', 'Conventions matter: images are (batch, channels, height, width), token sequences (batch, tokens, features). Many errors are a dimension in the wrong place.', {
        ents: {
          m: null, n: null, k: null,
          t: tbl(0, 0, ['data', 'typical shape'], [['tabular batch', '(batch, features)'], ['images', '(batch, 3, 224, 224)'], ['token ids', '(batch, tokens)'], ['token embeddings', '(batch, tokens, hidden)'], ['attention scores', '(batch, heads, tokens, tokens)']], { title: 'common tensor shapes' }),
        },
      }, { hud: [['Bug #1', 'shape mismatch', 'warn']] }),
      S('Reshape and index', 'RESHAPE', 'torch.arange(12).reshape(3, 4) makes a 3 x 4 tensor. x[:, 1] selects column 1, giving [1, 5, 9]. view(4, 3) reinterprets the same 12 numbers without copying; x.T transposes to (4, 3).', {
        ents: {
          t: null,
          x: mx(0, 0, [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]], { title: 'x = arange(12).reshape(3, 4)', cell: 48, hl: 'c1' }),
        },
      }, { hud: [['x[:, 1]', '[1, 5, 9]']] }),
      S('Dtypes and NumPy', 'DTYPES', 'float32 is the default; bfloat16 and float16 halve memory and are standard for LLMs on modern GPUs. NumPy arrays convert with torch.from_numpy, and CPU tensors convert with .numpy(); both share memory, so editing one changes the other.', {
        ents: {
          x: null,
          t: tbl(0, 0, ['dtype', 'bytes', 'typical use'], [['float32', '4', 'default training, CPU work'], ['bfloat16', '2', 'LLM training and inference'], ['float16', '2', 'inference, older mixed precision'], ['int64', '8', 'token ids, labels'], ['int8 / 4-bit', '1 / 0.5', 'quantised weights']], { title: 'dtypes' }),
        },
      }, { hud: [['Shared memory', 'numpy <-> CPU tensor']] }),
    ],
    examples: [
      'Checking that a batch of token ids has shape (batch, tokens) and dtype int64 before the embedding layer.',
      'Loading model weights in bfloat16 to halve GPU memory.',
      'Converting model outputs to NumPy for evaluation with scikit-learn metrics.',
    ],
    code: { lang: 'python', title: 'tensor basics', src: `
import numpy as np
import torch

a = torch.tensor([[1.0, 2.0], [3.0, 4.0]])
print(a.shape, a.dtype, a.device)

b = torch.ones(2, 2)
print(a + b)                 # element-wise
print(a @ b)                 # matrix multiplication
print(a.mean(dim=0))         # mean of each column

x = torch.arange(12).reshape(3, 4)
print(x[:, 1])               # column 1
print(x.view(4, 3).shape, x.T.shape)

n = a.numpy()                # shares memory with the CPU tensor
n[0, 0] = 100.0
print(a[0, 0].item())
print(torch.from_numpy(np.zeros(3)).dtype)`, caption: 'Output: shape, dtype and device; the element-wise and matrix results; [2., 3.]; [1, 5, 9]; two (4, 3) shapes; 100.0 (shared memory); torch.float64 (NumPy\'s default dtype is kept).' },
    details: [
      'torch.from_numpy keeps NumPy\'s dtype, often float64; convert with .float() before feeding most models.',
      '`view` needs contiguous memory; `reshape` copies when necessary. After `permute` or `.T`, use `reshape` or `.contiguous().view(...)`.',
      'Operations between tensors on different devices raise an error; move them with `.to(device)` first.',
    ],
    myths: [
      ['"Tensors are a physics concept, so this is advanced maths."', 'In deep learning, "tensor" just means an n-dimensional array with extra features.'],
      ['"float16 and bfloat16 are the same."', 'Both use 2 bytes, but bfloat16 keeps float32\'s exponent range, which makes training more stable.'],
    ],
    recap: ['A tensor has a shape, a dtype and a device.', 'Use @ for matrix products and dim= for reductions.', 'Most bugs are shape, dtype or device mismatches.'],
    quiz: [
      Q('What is the shape of torch.zeros(8, 3, 32, 32)[0]?', ['(8,)', '(3, 32, 32)', '(8, 3)', '(32, 32)'], 1, 'Indexing the first dimension removes it, leaving one image of shape (3, 32, 32).'),
      Q('A tensor on the GPU is added to a tensor on the CPU. What happens?', ['PyTorch moves one automatically', 'An error about tensors on different devices', 'The result is on the CPU', 'The result is zero'], 1, 'PyTorch requires operands on the same device; move them with .to(device) first.'),
    ],
    refs: ['pytorch-tensors', 'pytorch-docs', 'd2l'],
  },
  {
    id: 'p5-3-datasets-and-dataloaders', minutes: 11, level: 'Beginner',
    summary: 'A Dataset defines how to get one example; a DataLoader batches, shuffles and loads examples in parallel. Together they feed training loops efficiently.',
    keywords: ['dataset', 'dataloader', '__getitem__', '__len__', 'batch_size', 'shuffle', 'num_workers', 'collate', 'random_split', 'padding'],
    goals: ['Write a custom Dataset class', 'Configure a DataLoader', 'Split data into training and validation sets', 'Handle variable-length text with padding'],
    what: 'A **Dataset** is a class with `__len__` (how many examples) and `__getitem__` (return example i as tensors). A **DataLoader** wraps a dataset and yields **batches**, with options for `batch_size`, `shuffle`, `num_workers` (parallel loading processes) and a `collate_fn` to combine examples, for instance by padding sequences to equal length. `random_split` divides a dataset into training and validation subsets.',
    why: 'Data loading is often the hidden bottleneck: a fast GPU waiting for slow data loading is wasted money. Clean Dataset classes also make preprocessing reproducible and keep training and evaluation inputs identical.',
    analogy: 'A Dataset is a library catalogue that can fetch any single book by number; the DataLoader is the librarian who brings books to your desk in stacks, shuffled, with helpers fetching the next stack while you read.',
    steps: [
      S('A Dataset returns one example', 'DATASET', 'A ticket dataset turns each text into up to 8 token ids, pads with 0, and returns (ids, label). Example 0, "refund not received", becomes ids [17, 13, 16, 0, 0, 0, 0, 0] with label 0 (billing).', {
        ents: {
          c: card(-200, 0, 'class TicketDataset(Dataset)', ['__len__ -> 300', '__getitem__(i) -> (ids, label)'], { tone: 'paper' }),
          k: toks(220, 0, [{ t: '17' }, { t: '13' }, { t: '16' }, { t: '0', c: 's' }, { t: '0', c: 's' }, { t: '0', c: 's' }, { t: '0', c: 's' }, { t: '0', c: 's' }], { title: 'ds[0] ids (0 = padding), label 0' }),
        },
      }, { hud: [['Examples', 300]] }),
      S('Split for validation', 'SPLIT', 'random_split with a fixed seed gives 240 training and 60 validation examples. Use a seeded generator so the split is identical every run.', {
        ents: {
          c: null, k: null,
          b: bars(0, 0, [{ l: 'train', v: 240, vl: '240' }, { l: 'validation', v: 60, vl: '60', c: 'o' }], { title: 'random_split(ds, [240, 60])', max: 300 }),
        },
      }, { hud: [['Seed', 'fixed']] }),
      S('The DataLoader batches and shuffles', 'LOADER', 'With batch_size 16 and shuffle on, the 240 training examples give 15 batches per epoch. Each batch has ids of shape (16, 8) and labels of shape (16,).', {
        ents: {
          b: null,
          d: db(...xy(-320, 0), { label: 'train_ds (240)', color: 'store' }),
          l: blk(...xy(-40, 0), { label: 'DataLoader(16, shuffle)', color: 'blue' }),
          k: toks(280, 0, [{ t: 'ids (16, 8)' }, { t: 'labels (16,)', c: 'o' }], { title: 'one of 15 batches' }),
        },
        links: { a: ln('d', 'l'), b: ln('l', 'k') },
      }, { hud: [['Batches per epoch', 15]], events: [pk('a', 'items'), pk('b', 'batch')] }),
      S('Keep the GPU fed', 'SPEED', 'num_workers > 0 loads the next batches in background processes while the GPU trains on the current one. pin_memory=True speeds up copies to a CUDA GPU. Do heavy preprocessing once, ahead of time, when you can.', {
        ents: {
          d: null, l: null, k: null,
          t: tbl(0, 0, ['setting', 'effect', 'tip'], [['num_workers', 'parallel loading', 'start with 2 to 8; 0 for debugging'], ['pin_memory', 'faster host-to-GPU copy', 'True when training on CUDA'], ['collate_fn', 'custom batch assembly', 'pad to the longest in the batch'], ['shuffle', 'random order each epoch', 'True for train, False for eval']], { title: 'DataLoader settings' }),
        },
      }, { hud: [['Goal', 'GPU never waits']] }),
    ],
    examples: [
      'A Dataset that reads image paths and labels from a CSV and loads images lazily in __getitem__.',
      'A collate_fn that pads tokenised chat transcripts to the longest one in each batch.',
      'Hugging Face datasets converted to PyTorch tensors with `.with_format("torch")` and fed to a DataLoader.',
    ],
    code: { lang: 'python', title: 'a custom Dataset and DataLoader', src: `
import torch
from torch.utils.data import DataLoader, Dataset, random_split

class TicketDataset(Dataset):
    """Each item: (token ids padded to 8, label)."""
    def __init__(self, texts, labels, vocab):
        self.items = [([vocab.get(w, 1) for w in t.lower().split()][:8], l) for t, l in zip(texts, labels)]
    def __len__(self):
        return len(self.items)
    def __getitem__(self, i):
        ids, label = self.items[i]
        ids = ids + [0] * (8 - len(ids))            # pad with 0
        return torch.tensor(ids), torch.tensor(label)

texts = ["refund not received", "app crashes on login", "change billing address",
         "password reset fails", "invoice is wrong", "screen goes blank"] * 50
labels = [0, 1, 0, 1, 0, 1] * 50                     # 0 = billing, 1 = technical
vocab = {w: i + 2 for i, w in enumerate(sorted({w for t in texts for w in t.split()}))}

ds = TicketDataset(texts, labels, vocab)
train_ds, val_ds = random_split(ds, [240, 60], generator=torch.Generator().manual_seed(0))
loader = DataLoader(train_ds, batch_size=16, shuffle=True, num_workers=0)

xb, yb = next(iter(loader))
print(len(ds), len(train_ds), len(val_ds), len(loader))
print(tuple(xb.shape), tuple(yb.shape))
print(ds[0])`, caption: 'Output: 300 240 60 15, then (16, 8) (16,), then (tensor([17, 13, 16, 0, 0, 0, 0, 0]), tensor(0)).' },
    details: [
      'Padding to the longest sequence in each batch (dynamic padding) wastes less compute than padding everything to a fixed maximum.',
      'With num_workers > 0 on some platforms, Dataset objects must be picklable and the training script must be guarded by `if __name__ == "__main__":`.',
      'For datasets too large for memory, use IterableDataset or streaming datasets that read from disk or the network.',
    ],
    myths: [
      ['"The DataLoader is just a for loop."', 'It also shuffles, batches, collates and loads in parallel, which often decides training speed.'],
      ['"Shuffle the validation set too."', 'Shuffling is unnecessary for evaluation and makes results harder to compare across runs.'],
    ],
    recap: ['A Dataset returns one example; a DataLoader batches them.', 'Split with a fixed seed; shuffle training data only.', 'Use workers, pinned memory and dynamic padding to keep the GPU busy.'],
    quiz: [
      Q('Which two methods must a map-style Dataset implement?', ['fit and predict', '__len__ and __getitem__', 'forward and backward', 'load and save'], 1, 'The DataLoader asks for the length and fetches examples by index.'),
      Q('1,000 training examples, batch_size 64. How many batches per epoch (keeping the last partial batch)?', ['15', '16', '64', '1,000'], 1, '1,000 / 64 = 15.6, so there are 15 full batches and one partial batch: 16.'),
    ],
    refs: ['pytorch-data', 'pytorch-tutorials', 'hf-datasets'],
  },
  {
    id: 'p5-3-autograd', minutes: 11, level: 'Intermediate',
    summary: 'Autograd records the operations performed on tensors that require gradients and computes all gradients with one call to backward(). It is the engine behind every PyTorch training loop.',
    keywords: ['autograd', 'requires_grad', 'backward', 'grad', 'computational graph', 'grad_fn', 'no_grad', 'detach', 'gradient accumulation'],
    goals: ['Mark tensors for gradient tracking', 'Compute gradients with backward()', 'Disable tracking with no_grad and detach', 'Avoid gradient accumulation bugs'],
    what: '**Autograd** is PyTorch\'s automatic differentiation system. When a tensor has `requires_grad=True`, every operation on it is recorded in a **computational graph** (visible as `grad_fn`). Calling `.backward()` on a scalar result walks the graph backwards and stores gradients in each leaf tensor\'s `.grad`. Model parameters require gradients by default. `torch.no_grad()` and `.detach()` stop tracking.',
    why: 'Autograd means you never derive gradients by hand, even for models with billions of parameters and custom layers. Knowing what it records explains memory use during training, why inference should disable it, and why gradients must be zeroed each step.',
    analogy: 'A receipt printer attached to a calculator: every operation is logged, so afterwards you can trace exactly how each input affected the total.',
    steps: [
      S('Record, then differentiate', 'GRAPH', 'With x = 2 marked requires_grad, y = x³ + 2x = 12. Calling y.backward() computes dy/dx = 3x² + 2 = 14 and stores it in x.grad.', {
        ents: {
          x: toks(-300, 0, [{ t: 'x = 2.0', c: 'b' }], { title: 'leaf (requires_grad)' }),
          o: blk(...xy(0, 0), { label: 'x³ + 2x', color: 'purple' }),
          y: toks(300, 0, [{ t: 'y = 12.0', c: 'o' }], { title: 'output' }),
        },
        links: { a: ln('x', 'o'), b: ln('o', 'y') },
      }, { hud: [['x.grad', 14]], events: [pk('a', 'x'), pk('b', 'y')] }),
      S('Gradients flow backwards', 'BACKWARD', 'backward() traverses the recorded graph from y to x, applying the chain rule at each operation. With several inputs, every leaf gets its own gradient in one pass.', {
        ents: {},
        links: { r: ln('y', 'x', { label: 'dy/dx = 14', curve: 0.4 }) },
      }, { hud: [['One call', 'all gradients']], events: [pk('r', 'grad', { c: 'fail' })] }),
      S('A vector example', 'VECTOR', 'For w = [1, -1] and loss = (3 w1 + 4 w2)², the loss is (3 - 4)² = 1 and the gradient is 2 x (-1) x [3, 4] = [-6, -8].', {
        ents: {
          x: null, o: null, y: null,
          c: card(0, 0, 'loss = (w · [3, 4])²', ['w = [1, -1]', 'w · [3, 4] = -1, loss = 1', { t: 'w.grad = [-6, -8]', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Checked', 'by hand and autograd', 'good']] }),
      S('Turn tracking off', 'NO GRAD', 'Inside `with torch.no_grad():` nothing is recorded, so results have requires_grad False. Use it for evaluation, inference and manual weight updates. `.detach()` returns a tensor cut off from the graph.', {
        ents: {
          c: null,
          a: card(-220, 0, 'tracking on', ['y.grad_fn -> recorded', 'memory for backward kept'], { tone: 'paper' }),
          b: card(220, 0, 'with torch.no_grad()', ['z = x * 10', { t: 'z.requires_grad = False', c: 'g' }, 'faster, less memory'], { tone: 'green' }),
        },
      }, { hud: [['Use for', 'evaluation']] }),
      S('Gradients accumulate', 'ZERO', 'Each backward() adds to .grad rather than replacing it. That is useful for gradient accumulation across batches, but a training loop that forgets optimizer.zero_grad() uses ever-growing, wrong gradients.', {
        ents: {
          a: null, b: null,
          t: tbl(0, 0, ['call', 'x.grad'], [['first backward()', '14'], ['second backward() without zeroing', '28'], ['after zero_grad()', 'None or 0']], { title: 'accumulation in action (same y each time)', cellC: { '1,1': 'r' } }),
        },
      }, { hud: [['Always', 'zero_grad() each step', 'warn']] }),
    ],
    examples: [
      'Computing input gradients (saliency maps) to see which pixels or tokens most affect a prediction.',
      'Freezing a pretrained encoder by setting requires_grad=False on its parameters and training only a new head.',
      'Running evaluation under torch.no_grad() to cut memory use during validation.',
    ],
    code: { lang: 'python', title: 'autograd basics', src: `
import torch

x = torch.tensor(2.0, requires_grad=True)
y = x ** 3 + 2 * x            # PyTorch records each operation
y.backward()                  # dy/dx = 3x^2 + 2
print(y.item(), x.grad.item())

w = torch.tensor([1.0, -1.0], requires_grad=True)
loss = (w * torch.tensor([3.0, 4.0])).sum() ** 2
loss.backward()
print(loss.item(), w.grad.tolist())

with torch.no_grad():         # no graph is recorded inside this block
    z = x * 10
print(z.requires_grad, y.grad_fn is not None)`, caption: 'Output: 12.0 14.0, then 1.0 [-6.0, -8.0], then False True.' },
    details: [
      'backward() on a non-scalar tensor needs a `gradient` argument; normally you call it on the scalar loss.',
      'The graph is freed after backward() by default; pass retain_graph=True only when you really need a second backward pass.',
      '`torch.inference_mode()` is a stricter, slightly faster alternative to no_grad for pure inference.',
      'In the accumulation table, the second backward needs the graph to be rebuilt (or retained); the point is that .grad adds up.',
    ],
    myths: [
      ['"Autograd uses numerical approximations."', 'It computes exact derivatives of the recorded operations (up to floating-point rounding), not finite differences.'],
      ['"Setting requires_grad=False deletes a layer."', 'It only stops gradients for those parameters; the layer still runs in the forward pass.'],
    ],
    recap: ['requires_grad=True makes PyTorch record operations.', 'backward() fills .grad for every leaf.', 'Use no_grad for inference and zero gradients every step.'],
    quiz: [
      Q('For y = x², what is x.grad after y.backward() with x = 3?', ['3', '6', '9', '2'], 1, 'The derivative of x² is 2x, which is 6 at x = 3.'),
      Q('Why wrap validation code in torch.no_grad()?', ['To make the model more accurate', 'To avoid recording a graph, saving memory and time', 'To enable dropout', 'To reset the weights'], 1, 'Validation needs no gradients, so skipping graph recording reduces memory and speeds things up.'),
    ],
    refs: ['pytorch-autograd', 'd2l-autograd', 'pytorch-docs'],
  },
  {
    id: 'p5-3-model-building', minutes: 12, level: 'Intermediate',
    summary: 'PyTorch models are classes that subclass nn.Module: layers are created in __init__ and connected in forward. Modules nest, register their parameters automatically and move between devices together.',
    keywords: ['nn.module', 'forward', '__init__', 'nn.sequential', 'nn.embedding', 'parameters', 'submodules', 'state_dict', 'model architecture'],
    goals: ['Write a custom nn.Module', 'Use nn.Sequential for simple stacks', 'Inspect parameters and submodules', 'Design a forward pass for variable-length text'],
    what: 'A PyTorch model is a subclass of **nn.Module**. Layers are created as attributes in `__init__`, which registers their parameters, and the computation is written in `forward`. Calling `model(x)` runs forward. **nn.Sequential** chains layers when the data simply flows through in order. Modules can contain other modules, and methods such as `.parameters()`, `.to(device)`, `.train()` and `.eval()` apply to the whole tree.',
    why: 'Every model you will load, fine-tune or serve, from a two-layer classifier to an LLM, is an nn.Module tree. Writing one yourself makes it easy to add a classification head, freeze parts of a model, or understand an architecture from its source code.',
    analogy: 'Building with labelled boxes: each box (module) can hold smaller boxes, and an instruction card (forward) says the order to pass things through them. Moving the outer box moves everything inside.',
    steps: [
      S('Layers in __init__, wiring in forward', 'MODULE', 'A ticket classifier: an embedding layer turns token ids into 32-number vectors, they are averaged, passed through a hidden layer with ReLU and dropout, and an output layer produces 3 class scores (logits).', {
        ents: {
          c: card(-220, 0, '__init__', ['embed = Embedding(1000, 32)', 'hidden = Linear(32, 64)', 'drop = Dropout(0.1)', 'out = Linear(64, 3)'], { tone: 'paper' }),
          f: card(220, 0, 'forward(ids)', ['vectors = embed(ids)', 'avg = masked mean over tokens', 'h = relu(hidden(avg))', { t: 'return out(drop(h))', c: 'o' }], { tone: 'amber' }),
        },
        links: { a: ln('c', 'f', { label: 'used by' }) },
      }, { hud: [['Output', 'logits (batch, 3)']] }),
      S('Data flowing through', 'FLOW', 'A batch of 4 tickets of 12 tokens: ids (4, 12) -> embeddings (4, 12, 32) -> averaged (4, 32) -> hidden (4, 64) -> logits (4, 3). Padding tokens (id 0) are masked out of the average.', {
        ents: {
          c: null, f: null,
          k: toks(0, 0, [{ t: '(4, 12)', sub: 'ids' }, { t: '(4, 12, 32)', sub: 'embed', c: 'b' }, { t: '(4, 32)', sub: 'mean', c: 'b' }, { t: '(4, 64)', sub: 'hidden', c: 'p' }, { t: '(4, 3)', sub: 'logits', c: 'o' }], { title: 'shapes through forward()' }),
        },
      }, { hud: [['Batch', 4]] }),
      S('Parameters are registered', 'PARAMS', 'Assigning layers as attributes registers them. The model has 32,000 embedding weights, 2,112 in the hidden layer and 195 in the output layer: 34,307 in total. print(model) shows the structure.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'embed', v: 32000, vl: '32,000', c: 'b' }, { l: 'hidden', v: 2112, vl: '2,112', c: 'p' }, { l: 'out', v: 195, vl: '195', c: 'o' }], { title: 'parameters per layer (total 34,307)', max: 34000 }),
        },
      }, { hud: [['Total', '34,307']] }),
      S('Sequential for simple stacks', 'SEQUENTIAL', 'When data flows straight through, nn.Sequential(Linear, ReLU, Linear) avoids writing a class. Use a custom Module when you need masking, branches, multiple inputs or skip connections.', {
        ents: {
          b: null,
          a: card(-220, 0, 'nn.Sequential', ['simple chains', 'no custom logic', 'quick prototypes'], { tone: 'blue' }),
          d: card(220, 0, 'custom nn.Module', ['masks, branches, residuals', 'multiple inputs or outputs', 'readable named parts'], { tone: 'violet' }),
        },
      }, { hud: [['Choose by', 'data flow']] }),
      S('Reuse pretrained parts', 'REUSE', 'Modules nest, so you can put a pretrained encoder inside your own model and add a new head. Freezing the encoder\'s parameters (requires_grad=False) trains only the head, which is fast and needs little data.', {
        ents: {
          a: null, d: null,
          e: blk(...xy(-180, 0), { label: 'pretrained encoder (frozen)', color: 'slab' }),
          h: blk(...xy(160, 0), { label: 'new head (trainable)', color: 'green' }),
        },
        links: { a: ln('e', 'h', { label: 'embeddings' }) },
      }, { hud: [['Trainable', 'head only']], events: [pk('a', 'vector')] }),
    ],
    examples: [
      'Adding a Linear classification head on top of a pretrained sentence-embedding model.',
      'Reading a model\'s source on GitHub and mapping each attribute in __init__ to a block in its architecture diagram.',
      'Freezing all but the last two layers of a vision model for fine-tuning on 500 images.',
    ],
    code: { lang: 'python', title: 'a custom nn.Module', src: `
import torch
import torch.nn as nn

class TicketClassifier(nn.Module):
    def __init__(self, vocab_size, dim=32, n_classes=3):
        super().__init__()
        self.embed = nn.Embedding(vocab_size, dim, padding_idx=0)
        self.hidden = nn.Linear(dim, 64)
        self.drop = nn.Dropout(0.1)
        self.out = nn.Linear(64, n_classes)

    def forward(self, ids):                           # ids: (batch, tokens)
        mask = (ids != 0).unsqueeze(-1).float()
        avg = (self.embed(ids) * mask).sum(1) / mask.sum(1).clamp(min=1)
        return self.out(self.drop(torch.relu(self.hidden(avg))))   # logits

model = TicketClassifier(vocab_size=1000)
print(model)
print(sum(p.numel() for p in model.parameters()))
print(tuple(model(torch.randint(1, 1000, (4, 12))).shape))`, caption: 'Output: the printed module tree, then 34307 parameters, then (4, 3) logits for a random batch.' },
    details: [
      'Always call `super().__init__()` first, or registering layers fails.',
      'Layers kept in a plain Python list are not registered; use `nn.ModuleList` or `nn.ModuleDict`.',
      '`model.named_parameters()` lists every parameter with its path, handy for freezing specific parts or applying different learning rates.',
    ],
    myths: [
      ['"Call model.forward(x) to run the model."', 'Call model(x). It runs forward and also any registered hooks.'],
      ['"Embedding layers are special pretrained objects."', 'nn.Embedding is just a trainable lookup table of vectors, initialised randomly unless you load weights.'],
    ],
    recap: ['Models subclass nn.Module: layers in __init__, computation in forward.', 'Attributes register parameters automatically.', 'Modules nest, so pretrained parts can be reused and frozen.'],
    quiz: [
      Q('How many parameters does nn.Embedding(500, 16) have?', ['516', '8,000', '500', '16'], 1, 'It stores one 16-number vector for each of 500 tokens: 500 x 16 = 8,000.'),
      Q('Layers stored in a plain Python list inside a Module are...', ['registered normally', 'not registered, so their parameters are not trained or moved', 'automatically frozen', 'converted to Sequential'], 1, 'Only attributes that are Modules, or containers such as nn.ModuleList, are registered.'),
    ],
    refs: ['pytorch-buildmodel', 'pytorch-nn', 'd2l'],
  },
  {
    id: 'p5-3-training-loops', minutes: 13, level: 'Intermediate',
    summary: 'A training loop repeats: switch to training mode, run each batch through the model, compute the loss, backpropagate, step the optimiser, then evaluate on validation data. Getting each line right avoids the most common deep learning bugs.',
    keywords: ['training loop', 'epoch loop', 'model.train', 'model.eval', 'zero_grad', 'validation loop', 'early stopping', 'logging', 'mixed precision', 'gradient clipping'],
    goals: ['Write a complete training and validation loop', 'Place train(), eval(), zero_grad() and no_grad() correctly', 'Log and read training progress', 'Add common improvements: clipping, schedulers, mixed precision'],
    what: 'A **training loop** iterates over epochs. In each epoch it calls `model.train()`, then for every batch runs `zero_grad()`, the forward pass, the loss, `loss.backward()` and `optimizer.step()`. A **validation loop** then calls `model.eval()` and computes metrics under `torch.no_grad()`. Logging the loss and metrics per epoch shows whether training is working. Libraries such as Hugging Face Trainer or Lightning wrap this loop, but it is the same steps underneath.',
    why: 'Most deep learning bugs live in the loop: forgotten zero_grad, evaluation in training mode, data on the wrong device, or metrics computed with gradients on. Writing the loop yourself once makes every training framework transparent.',
    analogy: 'A practice routine: attempt the exercises (forward), check against the answers (loss), work out what went wrong (backward), adjust (step), and take a separate quiz at the end of each week (validation) without studying from it.',
    steps: [
      S('The skeleton', 'LOOP', 'Two nested loops: epochs, then batches. Five lines per batch do all the learning.', {
        ents: {
          c: card(0, 0, 'for each epoch', ['model.train()', 'for xb, yb in train_loader:', '    optimizer.zero_grad()', '    loss = loss_fn(model(xb), yb)', '    loss.backward()', '    optimizer.step()', { t: 'then validate', c: 'g' }], { tone: 'paper' }),
        },
      }, { hud: [['Per batch', '5 lines']] }),
      S('Validation without learning', 'VALIDATE', 'After each epoch: model.eval() switches dropout and batch norm to inference behaviour, and torch.no_grad() skips gradient tracking. Compute accuracy or loss on the validation set only.', {
        ents: {
          c: null,
          a: card(-220, 0, 'training phase', ['model.train()', 'gradients on', 'weights change'], { tone: 'blue' }),
          b: card(220, 0, 'validation phase', ['model.eval()', 'torch.no_grad()', { t: 'weights untouched', c: 'g' }], { tone: 'green' }),
        },
        links: { ab: ln('a', 'b', { label: 'end of epoch' }) },
      }, { hud: [['Never', 'train on validation']], events: [pk('ab', 'checkpoint')] }),
      S('Read the progress', 'LOG', 'A small MLP on a synthetic task with a multiplicative interaction: validation accuracy goes 0.83 after epoch 1, 0.93 after 5, 0.945 after 10 and stays at 0.945 at epoch 20. The plateau says more epochs will not help.', {
        ents: {
          a: null, b: null,
          p: plot(0, 0, { w: 520, h: 250, xr: [0, 21], yr: [0.8, 1], title: 'validation accuracy by epoch', items: { c: curve([[1, 0.83], [5, 0.93], [10, 0.945], [20, 0.945]], { c: 'g' }), d: { k: 'pts', d: [[1, 0.83, 'g'], [5, 0.93, 'g'], [10, 0.945, 'g'], [20, 0.945, 'g']], r: 6 }, l: label([14, 0.96], 'plateau', { c: 'g' }) } }),
        },
      }, { hud: [['Best', 0.945, 'good']] }),
      S('Common bugs', 'BUGS', 'Most broken loops have one of these problems. Checking them first saves time.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['symptom', 'likely bug'], [['loss explodes or behaves oddly', 'missing optimizer.zero_grad()'], ['validation score varies run to run', 'forgot model.eval()'], ['out of memory during validation', 'missing torch.no_grad()'], ['device error', 'batch not moved with .to(device)'], ['loss never moves', 'learning rate, or optimizer given wrong parameters']], { title: 'debugging checklist' }),
        },
      }, { hud: [['First check', 'zero_grad / eval']] }),
      S('Production-grade additions', 'EXTRAS', 'Real loops add a learning-rate scheduler, gradient clipping (`clip_grad_norm_`), mixed precision with `torch.autocast` to use 16-bit maths on GPUs, checkpointing the best model, and logging to an experiment tracker.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'scheduler.step()', c: 'p' }, { t: 'clip_grad_norm_', c: 'o' }, { t: 'autocast (bf16)', c: 'b' }, { t: 'save best', c: 'g' }, { t: 'log metrics', c: 's' }], { title: 'common extras' }),
        },
      }, { hud: [['Frameworks', 'wrap the same loop']] }),
    ],
    examples: [
      'A loop that fine-tunes a text classifier and saves the checkpoint with the best validation F1.',
      'Adding gradient clipping at norm 1.0 after seeing occasional loss spikes.',
      'Switching to Hugging Face Trainer after writing the loop by hand, and recognising each of its arguments.',
    ],
    code: { lang: 'python', title: 'a complete training and validation loop', src: `
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

torch.manual_seed(0)
X = torch.randn(1200, 10)
y = (X[:, 0] + X[:, 1] * X[:, 2] > 0).long()
train = DataLoader(TensorDataset(X[:1000], y[:1000]), batch_size=64, shuffle=True)
val = DataLoader(TensorDataset(X[1000:], y[1000:]), batch_size=256)

model = nn.Sequential(nn.Linear(10, 64), nn.ReLU(), nn.Linear(64, 2))
opt = torch.optim.AdamW(model.parameters(), lr=1e-2)
loss_fn = nn.CrossEntropyLoss()

for epoch in range(1, 21):
    model.train()
    for xb, yb in train:
        opt.zero_grad()
        loss = loss_fn(model(xb), yb)
        loss.backward()
        opt.step()
    model.eval()
    with torch.no_grad():
        correct = sum((model(xb).argmax(1) == yb).sum().item() for xb, yb in val)
    if epoch in (1, 5, 10, 20):
        print(epoch, round(loss.item(), 3), correct / 200)`, caption: 'Output rows (epoch, last batch loss, validation accuracy): 1 0.429 0.83, 5 0.159 0.93, 10 0.077 0.945, 20 0.063 0.945.' },
    details: [
      'The printed training loss is from the last batch only; averaging over the epoch gives a smoother curve.',
      'With mixed precision on float16, a GradScaler prevents small gradients from underflowing; bfloat16 usually does not need one.',
      'Set seeds (`torch.manual_seed`) and record library versions to make runs reproducible, though some GPU operations remain non-deterministic.',
    ],
    myths: [
      ['"If the training loss goes down, the loop is correct."', 'A loop can reduce training loss while evaluating wrongly or overfitting. Always check validation metrics in eval mode.'],
      ['"Frameworks remove the need to understand the loop."', 'They automate it, but debugging still needs knowing which step does what.'],
    ],
    recap: ['Per batch: zero_grad, forward, loss, backward, step.', 'Validate with model.eval() and torch.no_grad().', 'Add schedulers, clipping, mixed precision and checkpointing for real runs.'],
    quiz: [
      Q('Where should optimizer.zero_grad() be called?', ['Once before training', 'Before each backward pass, usually at the start of each batch', 'Only after validation', 'Never'], 1, 'Gradients accumulate, so they must be cleared before computing each new batch\'s gradients.'),
      Q('Validation accuracy changes when the same model is evaluated twice. What is the most likely bug?', ['The learning rate', 'The model is still in training mode, so dropout is active', 'The batch size', 'The optimiser type'], 1, 'In training mode, dropout randomly zeroes units, so predictions vary between evaluations.'),
    ],
    refs: ['pytorch-optimization', 'karpathy-recipe', 'pytorch-amp'],
  },
  {
    id: 'p5-3-model-saving-and-loading', minutes: 10, level: 'Beginner',
    summary: 'Save a model\'s state_dict, its learned tensors, rather than the whole Python object. Checkpoints that also store the optimiser state and epoch let you resume training exactly.',
    keywords: ['state_dict', 'torch.save', 'torch.load', 'checkpoint', 'weights_only', 'safetensors', 'resume training', 'model serialization'],
    goals: ['Save and load a state_dict', 'Write a resumable checkpoint', 'Load files safely', 'Know the safetensors format'],
    what: 'A model\'s **state_dict** is a dictionary mapping parameter names (such as "0.weight") to tensors. `torch.save` writes it to disk; to load, you build the same architecture in code and call `load_state_dict`. A **checkpoint** also stores the optimiser\'s state_dict, the epoch and anything else needed to resume. `torch.load(..., weights_only=True)` restricts loading to tensors and basic types. The **safetensors** format, widely used on Hugging Face, stores only tensors and cannot run code when loaded.',
    why: 'Training runs crash, get pre-empted or need to continue later, and trained models must move to servers. Saving the right things and loading them safely is the difference between resuming in seconds and retraining for days, or between a safe deploy and running untrusted code.',
    analogy: 'Saving a game: the state_dict is your character\'s stats and inventory; a checkpoint also saves the level you are on and the quest log so you can continue exactly where you stopped.',
    steps: [
      S('What a state_dict holds', 'STATE', 'For a Linear(4, 8), ReLU, Linear(8, 2) stack, the keys are 0.weight, 0.bias, 2.weight and 2.bias: names and tensors, no code.', {
        ents: {
          t: tbl(0, 0, ['key', 'shape'], [['0.weight', '(8, 4)'], ['0.bias', '(8,)'], ['2.weight', '(2, 8)'], ['2.bias', '(2,)']], { title: 'model.state_dict()' }),
        },
      }, { hud: [['Contents', 'tensors only']] }),
      S('A resumable checkpoint', 'SAVE', 'Save the model state, the optimiser state (Adam\'s moving averages) and the epoch together. Without the optimiser state, resumed training behaves differently from uninterrupted training.', {
        ents: {
          t: null,
          m: blk(...xy(-320, -40), { label: 'model', color: 'blue' }),
          o: blk(...xy(-320, 60), { label: 'optimizer', color: 'orange' }),
          f: doc(...xy(200, 0), { label: 'checkpoint.pt' }),
        },
        links: { a: ln('m', 'f', { label: 'state_dict' }), b: ln('o', 'f', { label: 'state_dict' }) },
      }, { hud: [['Also save', 'epoch, config']], events: [par(pk('a', 'weights'), pk('b', 'Adam m, v'))] }),
      S('Load into the same architecture', 'LOAD', 'Build the model class again, call load_state_dict, then eval(). The restored model gives exactly the same outputs as the original (torch.equal returns True).', {
        ents: {
          m: null, o: null,
          f: doc(...xy(-260, 0), { label: 'checkpoint.pt' }),
          r: blk(...xy(220, 0), { label: 'same architecture', color: 'green' }),
        },
        links: { c: ln('f', 'r', { label: 'load_state_dict' }) },
      }, { hud: [['Outputs equal', 'True', 'good']], events: [pk('c', 'weights')] }),
      S('Load safely', 'SAFETY', 'PyTorch .pt files use Python pickling, which can execute code when loaded. Use weights_only=True (the default in recent PyTorch versions), prefer safetensors for sharing, and only load files from sources you trust.', {
        ents: {
          f: null, r: null,
          t: tbl(0, 0, ['format', 'can run code on load?', 'use for'], [['torch.save (pickle)', 'yes, unless weights_only=True', 'your own checkpoints'], ['safetensors', 'no', 'sharing and downloading weights'], ['whole model object', 'yes', 'avoid: fragile and unsafe']], { title: 'serialisation formats' }),
        },
      }, { hud: [['Prefer', 'safetensors to share', 'good']] }),
    ],
    examples: [
      'Saving a checkpoint every epoch and keeping the one with the best validation score.',
      'Downloading LLM weights in safetensors format from a model hub and loading them with Transformers.',
      'Resuming a pre-empted cloud training job from its last checkpoint, including the optimiser and scheduler state.',
    ],
    code: { lang: 'python', title: 'save and restore a checkpoint', src: `
import torch
import torch.nn as nn

model = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)

# save weights (state_dict) plus what you need to resume training
torch.save({"model": model.state_dict(), "optimizer": opt.state_dict(), "epoch": 7}, "checkpoint.pt")

# load: build the same architecture, then load the weights
restored = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))
ckpt = torch.load("checkpoint.pt", weights_only=True)
restored.load_state_dict(ckpt["model"])
restored.eval()

x = torch.randn(3, 4)
print(torch.equal(model(x), restored(x)), ckpt["epoch"])
print(list(ckpt["model"].keys()))`, caption: 'Output: True 7, then [\'0.weight\', \'0.bias\', \'2.weight\', \'2.bias\'].' },
    details: [
      'Saving a whole model object with torch.save(model) ties the file to your exact code layout and Python classes; state_dicts are more robust.',
      'Load GPU-saved checkpoints on a CPU with `map_location="cpu"`.',
      'For deployment, models are sometimes exported to formats such as ONNX or compiled for an inference engine.',
    ],
    myths: [
      ['"A .pt file is just data, so it is safe."', 'Pickle-based files can contain code that runs on load. Treat untrusted files like untrusted programs.'],
      ['"Saving the model weights is enough to resume training."', 'Without the optimiser and scheduler state, the resumed run differs from an uninterrupted one.'],
    ],
    recap: ['Save state_dicts, not whole model objects.', 'Checkpoints add optimiser state and epoch for resuming.', 'Load with weights_only=True and share with safetensors.'],
    quiz: [
      Q('What must exist in your code before calling load_state_dict?', ['Nothing', 'An instance of the same model architecture', 'The training data', 'A GPU'], 1, 'The state_dict only holds tensors; you need a model object with matching parameter names and shapes to load them into.'),
      Q('Why is safetensors preferred for sharing weights?', ['It is always smaller', 'It stores only tensors and cannot execute code when loaded', 'It trains faster', 'It includes the optimiser'], 1, 'Unlike pickle, the safetensors format cannot carry executable code, which makes loading downloaded files safer.'),
    ],
    refs: ['pytorch-saveload', 'pytorch-docs'],
  },
  {
    id: 'p5-3-gpu-fundamentals', minutes: 12, level: 'Intermediate',
    summary: 'GPUs run thousands of simple operations in parallel, which suits the matrix multiplications at the heart of deep learning. Memory capacity and bandwidth, not just compute, decide which models fit and how fast they run.',
    keywords: ['gpu', 'parallelism', 'matrix multiplication', 'vram', 'memory bandwidth', 'tensor cores', 'flops', 'mixed precision', 'gpu memory estimate'],
    goals: ['Explain why GPUs suit deep learning', 'Estimate GPU memory for inference and training', 'Distinguish compute-bound and memory-bound work', 'Measure throughput on your own hardware'],
    what: 'A **GPU** has thousands of small cores that run the same instruction on many data elements at once, plus high-bandwidth memory (**VRAM**). Deep learning is dominated by matrix multiplications, which split naturally into independent pieces, so GPUs run them far faster than CPUs. Modern NVIDIA GPUs add **Tensor Cores** for fast 16-bit and lower-precision matrix maths. Performance depends on compute (**FLOP/s**), **memory capacity** (what fits) and **memory bandwidth** (how fast data moves).',
    why: 'GPU choice and memory planning decide whether a model fits, how fast it trains and what it costs to serve. Being able to estimate memory from a parameter count saves failed jobs and lets you pick between running a model locally, renting cloud GPUs or calling an API.',
    analogy: 'A CPU is a few expert chefs who can cook anything; a GPU is a huge kitchen of line cooks each chopping vegetables at the same time. For a mountain of identical chopping, the big kitchen wins.',
    steps: [
      S('Few strong cores versus many simple ones', 'PARALLEL', 'CPUs have a handful to a few dozen powerful cores for varied, branching work. GPUs have thousands of simpler cores for doing the same arithmetic on large arrays, which is what matrix multiplication needs.', {
        ents: {
          a: card(-220, 0, 'CPU', ['few powerful cores', 'great at branching logic', 'large caches'], { tone: 'blue' }),
          b: card(220, 0, 'GPU', ['thousands of simple cores', 'great at parallel arithmetic', { t: 'high-bandwidth VRAM', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Deep learning', 'mostly matmul']] }),
      S('Measure it yourself', 'MEASURE', 'Timing ten 2048 x 2048 matrix multiplications gives throughput in TFLOP/s (each takes 2 x 2048³ floating-point operations). This container\'s CPU managed 0.56 TFLOP/s in float32; a data-centre GPU is typically one to two orders of magnitude faster, more with 16-bit Tensor Cores.', {
        ents: {
          a: null, b: null,
          c: card(0, 0, 'benchmark on this machine (CPU)', ['10 x (2048 x 2048) @ (2048 x 2048)', '2 x 2048³ FLOPs each', { t: '0.56 TFLOP/s measured', c: 'o', b: 1 }, 'run the code on your hardware to compare'], { tone: 'amber' }),
        },
      }, { hud: [['Measured', '0.56 TFLOP/s (CPU)']] }),
      S('Will it fit? Inference memory', 'INFERENCE', 'Weights need parameters x bytes per parameter: a 7B model needs about 14 GB in 16-bit, 7 GB in 8-bit and 3.5 GB in 4-bit. Add memory for activations and the KV cache, which grows with context length and batch size.', {
        ents: {
          c: null,
          b: bars(0, 0, [{ l: 'fp32', v: 28, vl: '28 GB', c: 'r' }, { l: 'bf16', v: 14, vl: '14 GB', c: 'o' }, { l: 'int8', v: 7, vl: '7 GB', c: 'b' }, { l: '4-bit', v: 3.5, vl: '3.5 GB', c: 'g' }], { title: '7B-parameter weights by precision', max: 30 }),
        },
      }, { hud: [['Plus', 'KV cache + activations']] }),
      S('Training needs much more', 'TRAINING', 'Full training with Adam keeps weights, gradients and two optimiser values per parameter. In float32 that is about 16 bytes per parameter before activations: roughly 112 GB for 7B parameters. This is why techniques such as LoRA and QLoRA (Phase 10) exist.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['item (fp32)', 'bytes per parameter', '7B model'], [['weights', '4', '28 GB'], ['gradients', '4', '28 GB'], ['Adam m and v', '8', '56 GB'], ['total before activations', '16', '112 GB']], { title: 'full fine-tuning memory (rough)', hl: { 3: 'r' } }),
        },
      }, { hud: [['Rule of thumb', '~16 B/param + activations']] }),
      S('Compute-bound or memory-bound', 'BOTTLENECK', 'Large-batch training is usually limited by compute. Generating tokens one at a time for a single user is usually limited by memory bandwidth, because all the weights must be read for every token. That is why batching requests and quantising weights speed up LLM serving.', {
        ents: {
          t: null,
          a: card(-220, 0, 'compute-bound', ['big batches of matmuls', 'training, prompt prefill', 'more FLOP/s helps'], { tone: 'blue' }),
          b: card(220, 0, 'memory-bound', ['read all weights per token', 'single-user decoding', 'more bandwidth or smaller weights helps'], { tone: 'amber' }),
        },
      }, { hud: [['Serving trick', 'batch + quantise']] }),
    ],
    examples: [
      'Deciding a 7B model in 4-bit fits on a 24 GB consumer GPU for local experiments, while full fine-tuning would not.',
      'Choosing a cloud GPU instance by VRAM first, then by price per hour.',
      'Raising the inference batch size to improve throughput on a memory-bandwidth-bound service.',
    ],
    code: { lang: 'python', title: 'measure matrix-multiply throughput', src: `
import time
import torch

device = "cuda" if torch.cuda.is_available() else "cpu"
print("device:", device)

a = torch.randn(2048, 2048, device=device)
b = torch.randn(2048, 2048, device=device)
start = time.perf_counter()
for _ in range(10):
    c = a @ b
if device == "cuda":
    torch.cuda.synchronize()          # GPU work is asynchronous; wait before timing
seconds = time.perf_counter() - start
flops = 10 * 2 * 2048 ** 3
print(f"{flops / seconds / 1e12:.2f} TFLOP/s")   # depends entirely on your hardware`, caption: 'Output on this container: device: cpu, 0.56 TFLOP/s. On a GPU the number will be much higher; the synchronize call makes the timing honest.' },
    details: [
      'GPU kernels run asynchronously; without `torch.cuda.synchronize()` a timer measures only how long it took to queue the work.',
      'Besides NVIDIA CUDA GPUs, PyTorch supports AMD GPUs through ROCm and Apple silicon through the "mps" device.',
      'Published peak FLOP/s figures assume ideal conditions; real models usually reach a fraction of peak.',
      'Memory estimates here are rough; exact usage depends on framework overhead, sequence length, batch size and implementation.',
    ],
    myths: [
      ['"A faster GPU always makes inference faster."', 'Single-stream LLM decoding is often limited by memory bandwidth, so a GPU with more FLOP/s but similar bandwidth may not help much.'],
      ['"If the weights fit, the model fits."', 'Activations, the KV cache and framework overhead need memory too, sometimes as much as the weights.'],
    ],
    recap: ['GPUs excel at the parallel matrix maths of deep learning.', 'Inference memory ≈ parameters x bytes per parameter, plus KV cache and activations.', 'Full Adam training needs roughly 16 bytes per parameter plus activations.'],
    quiz: [
      Q('About how much memory do the weights of a 13B model need in 16-bit precision?', ['6.5 GB', '13 GB', '26 GB', '52 GB'], 2, 'Each parameter takes 2 bytes in 16-bit precision: 13 billion x 2 = 26 GB.'),
      Q('Why is single-user LLM token generation often memory-bandwidth-bound?', ['It uses no matrix multiplications', 'All weights must be read from memory for every generated token, with little computation per byte', 'GPUs cannot run transformers', 'Tokens are stored on disk'], 1, 'Each token needs a full pass over the weights but only a small amount of arithmetic per weight, so moving data is the bottleneck.'),
    ],
    refs: ['pytorch-cuda', 'cuda-guide', 'd2l'],
    status: 'evolving',
  },
  {
    id: 'p5-3-cuda-fundamentals', minutes: 11, level: 'Intermediate',
    summary: 'CUDA is NVIDIA\'s platform for running code on its GPUs. In PyTorch you mostly use it through devices: move tensors and models to "cuda", keep them there, and manage memory and synchronisation.',
    keywords: ['cuda', 'nvidia', 'device', 'to(device)', 'kernel', 'threads', 'cudnn', 'nvidia-smi', 'out of memory', 'cuda version'],
    goals: ['Select and use a CUDA device in PyTorch', 'Explain kernels, threads and blocks at a high level', 'Check GPU memory and versions', 'Fix common CUDA errors'],
    what: '**CUDA** is NVIDIA\'s parallel computing platform and programming model. GPU programs are written as **kernels**, functions that run across many **threads** grouped into **blocks**. Libraries such as **cuBLAS** (matrix maths) and **cuDNN** (neural network operations) provide fast kernels, and PyTorch calls them for you. In PyTorch you choose a **device**, move tensors and models with `.to(device)`, and query the GPU with `torch.cuda` functions.',
    why: 'Most training and serving of large models happens on NVIDIA GPUs. You rarely write CUDA kernels yourself, but you constantly deal with device placement, out-of-memory errors, driver and CUDA version mismatches, and GPU monitoring.',
    analogy: 'CUDA is the language and management system for the GPU\'s huge kitchen: it tells thousands of cooks which part of the order each one handles. PyTorch is the head chef who writes those orders for you.',
    steps: [
      S('Kernels, threads, blocks', 'MODEL', 'A kernel is launched over a grid of thread blocks. For adding two vectors of a million numbers, each thread adds one pair. Hardware schedules threads in groups of 32 (warps) across the GPU\'s streaming multiprocessors.', {
        ents: {
          t: tbl(0, 0, ['concept', 'meaning'], [['kernel', 'function that runs on the GPU'], ['thread', 'one instance of the kernel'], ['block', 'group of threads sharing fast memory'], ['grid', 'all blocks of one launch'], ['warp', '32 threads executed together']], { title: 'CUDA execution model' }),
        },
      }, { hud: [['You write', 'PyTorch, not kernels']] }),
      S('Devices in PyTorch', 'DEVICE', 'Pick the device once, move the model and every batch to it, and keep data there. Copying between CPU and GPU is slow compared with computing on the GPU, so avoid moving tensors back and forth inside the loop.', {
        ents: {
          t: null,
          c: srv(...xy(-300, 0), { label: 'CPU memory' }),
          g: gpu(...xy(200, 0), { label: 'GPU (cuda:0)' }),
        },
        links: { a: ln('c', 'g', { label: '.to("cuda")' }), b: ln('g', 'c', { label: '.cpu() / .item()', curve: 0.35 }) },
      }, { hud: [['Minimise', 'host <-> GPU copies']], events: [pk('a', 'model, batch'), pk('b', 'metrics')] }),
      S('Inspect the GPU', 'INSPECT', 'torch.cuda.is_available() checks for a usable GPU; get_device_name, mem_get_info and memory_allocated report the card and memory. nvidia-smi on the command line shows utilisation and memory for all processes.', {
        ents: {
          c: null, g: null,
          k: card(0, 0, 'useful calls', ['torch.cuda.is_available()', 'torch.cuda.get_device_name(0)', 'torch.version.cuda', 'torch.cuda.mem_get_info()', 'torch.cuda.memory_allocated()', '$ nvidia-smi'], { tone: 'paper' }),
        },
      }, { hud: [['This container', 'no GPU visible']] }),
      S('Common CUDA errors', 'ERRORS', 'Most CUDA problems fall into a few groups. Out-of-memory errors are fixed by smaller batches, shorter sequences, 16-bit precision, gradient checkpointing or quantisation.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['error', 'usual fix'], [['CUDA out of memory', 'smaller batch or sequence, bf16, gradient checkpointing'], ['tensors on different devices', 'move every input with .to(device)'], ['is_available() is False', 'driver, CUDA build of PyTorch, or container GPU access'], ['device-side assert', 'often a bad index, e.g. label >= num_classes']], { title: 'troubleshooting' }),
        },
      }, { hud: [['Top error', 'out of memory', 'warn']] }),
      S('Versions must line up', 'VERSIONS', 'The NVIDIA driver must support the CUDA version your PyTorch build uses. Containers need GPU access configured (for example the NVIDIA Container Toolkit with Docker). Install PyTorch from the official selector to get a matching build.', {
        ents: {
          t: null,
          s: stk(...xy(-120, 0), ['NVIDIA driver', 'CUDA runtime (bundled with PyTorch wheels)', 'PyTorch', 'your code'], { label: 'software stack', colors: ['slab', 'green', 'orange', 'blue'] }),
        },
      }, { hud: [['Check', 'driver supports CUDA build']] }),
    ],
    examples: [
      'Running nvidia-smi during training to confirm the GPU is busy rather than waiting for data.',
      'Fixing a "device-side assert triggered" error caused by a label value outside the classifier\'s range.',
      'Giving a Docker container GPU access with the NVIDIA Container Toolkit before running a training job.',
    ],
    code: { lang: 'python', title: 'inspect CUDA from PyTorch', src: `
import torch

print(torch.cuda.is_available())
if torch.cuda.is_available():
    print(torch.cuda.get_device_name(0))
    print(torch.version.cuda)                              # CUDA version PyTorch was built with
    free, total = torch.cuda.mem_get_info()
    print(f"{free / 1e9:.1f} GB free of {total / 1e9:.1f} GB")
    x = torch.randn(1000, 1000, device="cuda")
    print(torch.cuda.memory_allocated() // 1_000_000, "MB allocated by tensors")
else:
    print("no CUDA GPU visible; running on CPU")`, caption: 'Output on this container: False, then "no CUDA GPU visible; running on CPU". On a GPU machine it prints the device name, CUDA version and memory.' },
    details: [
      'CUDA errors are reported asynchronously and may point at a later line; setting CUDA_LAUNCH_BLOCKING=1 makes them appear at the failing operation while debugging.',
      'PyTorch caches freed GPU memory for reuse, so nvidia-smi can show more memory in use than memory_allocated() reports.',
      'Custom kernels can be written with CUDA C++, or more easily with tools such as Triton, which torch.compile also uses.',
    ],
    myths: [
      ['"You must learn CUDA C++ to train models on GPUs."', 'PyTorch calls optimised CUDA libraries for you; writing kernels is a specialist task.'],
      ['"CUDA works on any GPU."', 'CUDA is NVIDIA-specific. AMD uses ROCm, Apple uses Metal (the mps device in PyTorch).'],
    ],
    recap: ['CUDA runs kernels across thousands of GPU threads.', 'In PyTorch: choose a device, move model and data, avoid needless copies.', 'Watch memory, versions and device placement.'],
    quiz: [
      Q('Training fails with "CUDA out of memory". Which change helps first?', ['Increase the batch size', 'Reduce the batch size or sequence length, or use 16-bit precision', 'Add more layers', 'Disable the optimiser'], 1, 'Smaller batches, shorter inputs and lower precision all reduce the memory needed per step.'),
      Q('What is a CUDA kernel?', ['The Linux kernel', 'A function that runs in parallel across many GPU threads', 'A convolution filter', 'A Python package'], 1, 'In CUDA, a kernel is code launched on the GPU and executed by many threads at once.'),
    ],
    refs: ['cuda-guide', 'pytorch-cuda'],
  },
  {
    id: 'p5-3-training-and-inference', minutes: 11, level: 'Beginner',
    summary: 'Training updates weights from data; inference uses fixed weights to make predictions. They differ in mode, memory, hardware and goals, and confusing them causes subtle production bugs.',
    keywords: ['training', 'inference', 'model.eval', 'inference_mode', 'latency', 'throughput', 'batching', 'deployment', 'determinism'],
    goals: ['Contrast training and inference in code and resources', 'Prepare a model correctly for inference', 'Explain latency versus throughput', 'Know common inference optimisations'],
    what: '**Training** runs forward and backward passes and updates weights; it needs labels, gradients, optimiser state and lots of memory. **Inference** runs only the forward pass with fixed weights to produce predictions for new inputs. In PyTorch, inference means `model.eval()` (dropout off, batch norm uses stored statistics) inside `torch.inference_mode()` or `torch.no_grad()`. Inference is judged on **latency** (time per request) and **throughput** (requests per second) as well as quality.',
    why: 'Training happens occasionally; inference runs every time a user sends a request, so its cost dominates many AI budgets. Serving a model in training mode, or with gradients on, wastes memory and can produce wrong, random predictions.',
    analogy: 'Training is a chef developing a recipe through many trial dishes and adjustments; inference is cooking that finished recipe quickly and consistently for every customer.',
    steps: [
      S('Two different jobs', 'COMPARE', 'Training and inference share the forward pass but almost nothing else.', {
        ents: {
          t: tbl(0, 0, ['', 'training', 'inference'], [['passes', 'forward + backward', 'forward only'], ['weights', 'change', 'fixed'], ['memory', 'weights, grads, optimiser, activations', 'weights + activations (+ KV cache)'], ['mode', 'model.train()', 'model.eval() + inference_mode'], ['goal', 'lower validation loss', 'quality, latency, cost']], { title: 'training versus inference' }),
        },
      }, { hud: [['Runs', 'rarely vs constantly']] }),
      S('Switch the mode', 'MODE', 'In training mode, dropout makes two runs on the same input differ (torch.equal is False). After model.eval() inside inference_mode, outputs are identical, carry no gradient information, and softmax probabilities sum to 1.', {
        ents: {
          t: null,
          a: card(-220, 0, 'model.train()', ['model(x) == model(x)?', { t: 'False (dropout)', c: 'r', b: 1 }], { tone: 'red' }),
          b: card(220, 0, 'model.eval() + inference_mode()', ['model(x) == model(x)?', { t: 'True', c: 'g', b: 1 }, 'requires_grad: False'], { tone: 'green' }),
        },
      }, { hud: [['Serve with', 'eval + inference_mode', 'good']] }),
      S('Latency and throughput', 'SERVING', 'Batching several requests together raises throughput because the GPU does more work per weight read, but each request may wait longer for its batch. Serving systems tune batch size and wait time against a latency target.', {
        ents: {
          a: null, b: null,
          p: plot(0, 0, { w: 520, h: 240, xr: [1, 32], yr: [0, 1], title: 'effect of batch size (illustrative, normalised)', items: { t: curve([[1, 0.08], [2, 0.16], [4, 0.3], [8, 0.52], [16, 0.78], [32, 0.95]], { c: 'g' }), l: curve([[1, 0.12], [2, 0.13], [4, 0.15], [8, 0.2], [16, 0.32], [32, 0.55]], { c: 'o' }), a: label([26, 0.88], 'throughput', { c: 'g' }), b: label([26, 0.42], 'latency', { c: 'o' }) } }),
        },
      }, { hud: [['Trade-off', 'throughput vs latency']] }),
      S('Making inference cheaper', 'OPTIMISE', 'Common steps: use 16-bit or quantised weights, batch requests, compile the model, cache repeated work, and choose a smaller model when quality allows. Phase 10 and Phase 13 cover these in depth.', {
        ents: {
          p: null,
          k: toks(0, 0, [{ t: 'bf16 / int8 / 4-bit', c: 'b' }, { t: 'batching', c: 'g' }, { t: 'torch.compile', c: 'p' }, { t: 'caching', c: 'o' }, { t: 'smaller model', c: 's' }], { title: 'inference optimisations' }),
        },
      }, { hud: [['See', 'Phases 10 and 13']] }),
    ],
    examples: [
      'A FastAPI service that loads a classifier once at startup, calls model.eval(), and runs each request under inference_mode.',
      'Nightly batch inference over 2 million support tickets with large batches for throughput.',
      'A chat service tuning its batching window to keep the time to first token under a latency target.',
    ],
    code: { lang: 'python', title: 'training mode versus inference mode', src: `
import torch
import torch.nn as nn

torch.manual_seed(0)
model = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Dropout(0.5), nn.Linear(32, 3))
x = torch.randn(4, 16)

model.train()                                   # dropout active: outputs vary
print(torch.equal(model(x), model(x)))

model.eval()                                    # dropout off: deterministic
with torch.inference_mode():                    # no autograd bookkeeping at all
    p1, p2 = model(x), model(x)
    probs = torch.softmax(p1, dim=-1)
print(torch.equal(p1, p2), p1.requires_grad)
print(probs.sum(dim=-1))`, caption: 'Output: False (training mode, dropout active), then True False (identical outputs, no gradient tracking), then tensor([1., 1., 1., 1.]).' },
    details: [
      'Load the model once per process at startup, not per request; loading weights can take seconds to minutes.',
      'Set a fixed maximum batch size and input length in serving to keep memory predictable.',
      'GPU inference may differ in the last decimal places between hardware and library versions; exact reproducibility needs care.',
    ],
    myths: [
      ['"Inference is the cheap part."', 'Across many users and months, inference costs often exceed training costs.'],
      ['"eval() turns off gradients."', 'eval() changes layer behaviour such as dropout. Gradient tracking is turned off by no_grad or inference_mode.'],
    ],
    recap: ['Training updates weights; inference uses them.', 'Serve with model.eval() inside inference_mode().', 'Balance latency and throughput, and optimise inference cost.'],
    quiz: [
      Q('Which pair correctly prepares a PyTorch model for serving?', ['model.train() and torch.enable_grad()', 'model.eval() and torch.inference_mode()', 'optimizer.step() and model.eval()', 'loss.backward() and model.eval()'], 1, 'eval() sets inference behaviour for layers and inference_mode disables gradient tracking.'),
      Q('What usually happens to throughput when you batch more requests together?', ['It falls', 'It rises, at the cost of some extra latency per request', 'It stays the same', 'The model retrains'], 1, 'Larger batches use the hardware more efficiently, but requests may wait for a batch to fill.'),
    ],
    refs: ['pytorch-saveload', 'pytorch-docs', 'pytorch-tutorials'],
  },
];
