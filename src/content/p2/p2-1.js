// Phase 2, section 1: Linear Algebra
import { Q, S, area, ball, bars, blk, bot, card, cld, cluster, curve, db, doc, fn, frame, gauss, gpu, heat, hl, label, laptop, line, ln, lock, meter, mx, net, note, par, phone, pk, plot, pt, pts, pulse, que, rect, rng, set, shield, srv, stk, tbl, toks, txt, usr, vec, vl, wait, wall, xy } from '../../engine/kit.js';

const R = rng(11);
const CLOUD = Array.from({ length: 60 }, () => { const a = gauss(R) * 1.6, b = gauss(R) * 0.45; return [a, b]; });
const r2 = v => Math.round(v * 100) / 100;
const P2 = (sx, sy, title, items, o = {}) => plot(sx, sy, { w: 260, h: 230, xr: [-1, 5], yr: [-1, 5], title, items, ...o });

export default [
  {
    id: 'p2-1-scalars-vectors-and-matrices', minutes: 13, level: 'Beginner',
    summary: 'Scalars are single numbers, vectors are ordered lists of numbers, matrices are grids of numbers, and tensors extend the idea to more dimensions.',
    keywords: ['scalar', 'vector', 'matrix', 'tensor', 'shape', 'dimension', 'element', 'transpose', 'numpy'],
    goals: ['Tell scalars, vectors, matrices and tensors apart', 'Read and reason about shapes', 'See how text and images become arrays', 'Index and transpose with NumPy'],
    what: 'A **scalar** is one number, such as a temperature of 0.7. A **vector** is an ordered list of numbers, such as `[0.2, -1.3, 0.8]`, which can describe a point or a direction. A **matrix** is a rectangular grid with rows and columns. A **tensor** is the general name for arrays with any number of axes; deep learning frameworks store everything as tensors.',
    why: 'Every piece of data a model sees is turned into these objects. A sentence becomes a matrix of token embeddings, a batch of sentences becomes a 3D tensor, and model weights are matrices. Most bugs in ML code are shape mismatches, so reading shapes fluently saves hours.',
    analogy: 'A scalar is one cell in a spreadsheet. A vector is one row. A matrix is a whole sheet. A tensor is a workbook with many sheets, or a stack of workbooks.',
    steps: [
      S('From one number to a grid', 'OBJECTS', 'A scalar has no axes. A vector has one axis (length 3 here). A matrix has two axes, rows and columns (2 by 3 here). Each extra axis adds one level of nesting.', {
        ents: {
          s: mx(-270, 0, [[0.7]], { title: 'scalar  shape ()' }),
          v: mx(-120, 0, [[0.2, -1.3, 0.8]], { title: 'vector  shape (3,)' }),
          m: mx(90, 0, [[1, 0, 2], [-1, 3, 1]], { title: 'matrix  shape (2, 3)' }),
          t: stk(...xy(290, 0), ['sheet 1', 'sheet 2', 'sheet 3', 'sheet 4'], { label: 'tensor (4, 2, 3)' }),
        },
      }, { hud: [['Axes', '0, 1, 2, 3']] }),
      S('A vector is a point and an arrow', 'GEOMETRY', 'The vector `[3, 2]` can be drawn as an arrow from the origin to the point (3, 2). Its numbers are coordinates along each axis. With 1,024 numbers, the same idea holds in 1,024 dimensions, even though we cannot draw it.', {
        ents: {
          s: null, v: null, m: null, t: null,
          p: P2(0, 0, 'vector [3, 2]', [vec([3, 2], { c: 'o', l: '[3, 2]' }), line([3, 0], [3, 2], { dash: '3 3', c: 's' }), line([0, 2], [3, 2], { dash: '3 3', c: 's' })], { w: 300, h: 260 }),
        },
      }, { hud: [['Dimensions', 2]] }),
      S('Element access and shape', 'INDEXING', 'Elements are addressed by position. In a matrix `A`, `A[1, 2]` is row 1, column 2 (counting from 0 in Python). The **shape** lists the size of each axis; operations require compatible shapes.', {
        ents: {
          p: null,
          a: mx(-120, 0, [[4, 7, 1], [2, 9, 5], [8, 3, 6]], { title: 'A  shape (3, 3)', hl: '1,2', rowLabels: ['row 0', 'row 1', 'row 2'], colLabels: ['col 0', 'col 1', 'col 2'] }),
          r: card(170, 0, 'indexing', ['A[1, 2]  -> 5', 'A[0]     -> [4, 7, 1]', 'A[:, 1]  -> [7, 9, 3]', 'A.shape  -> (3, 3)'], { tone: 'paper' }),
        },
      }, { hud: [['Selected', 'A[1, 2] = 5']], events: [set({ a: { hl: 'r0' } }), wait(700), set({ a: { hl: 'c1' } })] }),
      S('Transpose flips rows and columns', 'TRANSPOSE', 'The transpose `Aᵀ` turns row i into column i, so a (2, 3) matrix becomes (3, 2). It appears constantly, for example in `Q Kᵀ` inside attention.', {
        ents: {
          a: mx(-150, 0, [[1, 2, 3], [4, 5, 6]], { title: 'A  (2, 3)', hl: 'r0' }),
          r: null,
          at: mx(150, 0, [[1, 4], [2, 5], [3, 6]], { title: 'A transposed  (3, 2)', hl: 'c0' }),
        },
        links: { tr: ln('a', 'at', { label: '.T' }) },
      }, { hud: [['Shape', '(2, 3) to (3, 2)']], events: [pk('tr', 'row 0 -> col 0', { c: 'data' })] }),
      S('How data becomes tensors', 'DATA', 'A sentence of 6 tokens, each embedded as a 4-number vector, is a (6, 4) matrix. A batch of 32 such sentences is a (32, 6, 4) tensor. A colour image is height by width by 3 channels.', {
        ents: {
          a: null, at: null,
          tk: toks(-220, -120, ['The', 'cat', 'sat', 'on', 'the', 'mat'], { title: '6 tokens' }),
          em: heat(-220, 50, [[0.2, 0.8, 0.1, 0.5], [0.9, 0.3, 0.4, 0.1], [0.4, 0.6, 0.9, 0.2], [0.1, 0.2, 0.3, 0.8], [0.2, 0.7, 0.1, 0.5], [0.7, 0.1, 0.6, 0.3]], { title: 'embeddings (6, 4)', c: 'p' }),
          bt: stk(...xy(200, 0), ['sentence 1', 'sentence 2', '...', 'sentence 32'], { label: 'batch (32, 6, 4)' }),
        },
        links: { e: ln('tk', 'em'), b: ln('em', 'bt') },
      }, { hud: [['Batch shape', '(32, 6, 4)']], events: [pk('e', 'embed', { c: 'token' }), pk('b', 'stack', { c: 'data' })] }),
    ],
    examples: [
      'An embedding for a document chunk is a vector, often with several hundred to a few thousand numbers.',
      'A linear layer stores its weights as a matrix of shape (inputs, outputs).',
      'Inputs to a transformer arrive as a tensor of shape (batch, sequence length, hidden size).',
    ],
    code: { lang: 'python', title: 'shapes in NumPy', src: `
import numpy as np

s = np.float32(0.7)                       # scalar, shape ()
v = np.array([0.2, -1.3, 0.8])            # vector, shape (3,)
A = np.array([[1, 2, 3], [4, 5, 6]])      # matrix, shape (2, 3)
T = np.zeros((32, 6, 4))                  # tensor: batch, tokens, features

print(v.shape, A.shape, T.shape)          # (3,) (2, 3) (32, 6, 4)
print(A[1, 2], A[:, 0], A.T.shape)        # 6  [1 4]  (3, 2)`, caption: 'Print shapes early and often; most ML bugs are shape bugs.' },
    details: [
      'Mathematicians often write vectors as columns. NumPy\'s 1D arrays have no row or column orientation; a column vector is an explicit (n, 1) matrix.',
      'The word "dimension" is overloaded: the number of axes of an array, or the length of a vector (a 768-dimensional embedding has one axis of size 768).',
      'Frameworks such as PyTorch and JAX use tensors with the same shape rules as NumPy, plus a device (CPU or GPU) and a data type.',
      'Data types matter: float32 uses 4 bytes per number, float16 and bfloat16 use 2, which halves memory for large models.',
    ],
    myths: [
      ['"A tensor is something special and physical."', 'In machine learning a tensor is simply a multi-dimensional array of numbers.'],
      ['"High-dimensional vectors are a different kind of object."', 'They follow the same rules as 2D arrows; only drawing them is impossible.'],
    ],
    recap: ['Scalar: a number. Vector: a list. Matrix: a grid. Tensor: any number of axes.', 'Shape lists the size of each axis.', 'Text, images and weights all become tensors.'],
    quiz: [
      Q('What is the shape of a batch of 16 sentences, each 10 tokens long, with 512-number embeddings?', ['(512, 16, 10)', '(16, 10, 512)', '(10, 512)', '(16, 512)'], 1, 'By convention it is (batch, sequence length, embedding size): 16 sentences, 10 tokens, 512 numbers per token.'),
      Q('A matrix has shape (4, 7). What is the shape of its transpose?', ['(4, 7)', '(7, 4)', '(28,)', '(4, 4)'], 1, 'Transposing swaps rows and columns, so the axis sizes swap.'),
      Q('In Python, what does `A[:, 0]` select?', ['The first row', 'The first column', 'The first element', 'All rows except the first'], 1, 'The colon takes every row, and 0 picks column 0 from each, so you get the first column.'),
    ],
    refs: ['dlbook-linalg', 'd2l-linalg', 'mml-book', '3b1b-linalg'],
  },
  {
    id: 'p2-1-matrix-operations-and-multiplication', minutes: 15, level: 'Beginner',
    summary: 'Matrices add element by element, scale by a number, and multiply by combining rows with columns; matrix multiplication is the core operation of neural networks.',
    keywords: ['matrix multiplication', 'matmul', 'element-wise', 'broadcasting', 'identity matrix', 'linear transformation', 'shape rule', 'gpu'],
    goals: ['Add and scale matrices', 'Multiply matrices by hand for small cases', 'Apply the shape rule (m, n) x (n, p)', 'See a layer as a matrix multiplication'],
    what: '**Matrix addition** and **scalar multiplication** work element by element. **Matrix multiplication** `C = A B` computes each entry `C[i, j]` as the dot product of row i of A with column j of B. It is defined only when A has as many columns as B has rows, and the result has A\'s rows and B\'s columns.',
    why: 'A dense neural network layer is one matrix multiplication plus a bias. Attention is several matrix multiplications. GPUs are built to do these multiplications extremely fast, and the cost of training and running models is mostly counted in them. Understanding matmul explains model sizes, speed and memory.',
    analogy: 'Matrix multiplication is a mixing desk: each output channel takes every input channel, turns its knob to a weight, and adds the results. The matrix holds all the knob settings.',
    steps: [
      S('Element-wise operations', 'ELEMENT-WISE', 'Adding two matrices of the same shape adds matching entries. Multiplying by a scalar scales every entry. NumPy also **broadcasts**: adding a vector to each row of a matrix is how a bias is added to a whole batch.', {
        ents: {
          a: mx(-250, 0, [[1, 2], [3, 4]], { title: 'A' }),
          b: mx(-90, 0, [[10, 20], [30, 40]], { title: 'B' }),
          c: mx(90, 0, [[11, 22], [33, 44]], { title: 'A + B', hl: '0,0' }),
          d: mx(250, 0, [[2, 4], [6, 8]], { title: '2 * A' }),
        },
      }, { hud: [['Shapes must match', 'yes']], events: [set({ c: { hl: '0,1' } }), wait(500), set({ c: { hl: '1,0' } }), wait(500), set({ c: { hl: '1,1' } })] }),
      S('Row times column', 'MATMUL', 'To get `C[0, 0]`, take row 0 of A and column 0 of B, multiply pairwise and add: 1 x 5 + 2 x 7 = 19. Every entry of C is one such dot product.', {
        ents: {
          a: mx(-250, 0, [[1, 2], [3, 4]], { title: 'A  (2, 2)', hl: 'r0' }),
          b: mx(-60, 0, [[5, 6], [7, 8]], { title: 'B  (2, 2)', hl: 'c0' }),
          c: mx(140, 0, [[19, 22], [43, 50]], { title: 'C = A B', hl: '0,0' }),
          d: card(140, -140, 'C[0, 0]', ['1 x 5 + 2 x 7 = 19'], { tone: 'amber' }),
        },
      }, { hud: [['Multiplies per entry', 2]], events: [wait(900), set({ a: { hl: 'r0' }, b: { hl: 'c1' }, c: { hl: '0,1' }, d: { title: 'C[0, 1]', lines: ['1 x 6 + 2 x 8 = 22'] } }), wait(900), set({ a: { hl: 'r1' }, b: { hl: 'c0' }, c: { hl: '1,0' }, d: { title: 'C[1, 0]', lines: ['3 x 5 + 4 x 7 = 43'] } }), wait(900), set({ a: { hl: 'r1' }, b: { hl: 'c1' }, c: { hl: '1,1' }, d: { title: 'C[1, 1]', lines: ['3 x 6 + 4 x 8 = 50'] } })] }),
      S('The shape rule', 'SHAPES', '`(m, n) @ (n, p) -> (m, p)`. The inner sizes must match because each row of A is paired with each column of B. A (2, 3) matrix times a (3, 4) matrix gives (2, 4); a (2, 3) times a (2, 3) fails.', {
        ents: {
          a: mx(-240, 0, [[1, 0, 2], [0, 1, 1]], { title: '(2, 3)' }),
          b: mx(-40, 0, [[1, 2, 0, 1], [0, 1, 1, 0], [2, 0, 1, 1]], { title: '(3, 4)' }),
          c: mx(190, 0, [[5, 2, 2, 3], [2, 1, 2, 1]], { title: 'result (2, 4)' }),
          d: card(0, -150, 'shape rule', ['(2, 3) @ (3, 4)', '     inner 3 = 3  ->  (2, 4)'], { tone: 'green' }),
        },
      }, { hud: [['Inner sizes', '3 = 3', 'good']] }),
      S('Order matters', 'NOT COMMUTATIVE', 'In general `A B` is not equal to `B A`, and one of them may not even be defined. The **identity matrix** I (ones on the diagonal) is the exception that changes nothing: `A I = I A = A`.', {
        ents: {
          a: mx(-270, -70, [[1, 2], [3, 4]], { title: 'A' }),
          b: mx(-270, 70, [[5, 6], [7, 8]], { title: 'B' }),
          c: mx(-40, -70, [[19, 22], [43, 50]], { title: 'A B', hl: { '0,0': 'o', '0,1': 'o', '1,0': 'o', '1,1': 'o' } }),
          d: mx(-40, 70, [[23, 34], [31, 46]], { title: 'B A', hl: { '0,0': 'b', '0,1': 'b', '1,0': 'b', '1,1': 'b' } }),
          e: mx(210, 0, [[1, 0], [0, 1]], { title: 'identity I', hl: { '0,0': 'g', '1,1': 'g' } }),
        },
      }, { hud: [['A B = B A', 'no', 'bad']] }),
      S('A neural layer is a matmul', 'LAYER', 'A layer with 3 inputs and 2 outputs stores a (3, 2) weight matrix W. For a batch X of shape (batch, 3), the output is `X @ W + b`, shape (batch, 2). Every line in the network diagram is one number in W.', {
        ents: {
          a: null, b: null, c: null, d: null, e: null,
          n: net(-140, 0, [3, 2], { title: 'layer', w: 240, h: 170 }),
          w: mx(150, -40, [[0.2, -0.5], [0.8, 0.1], [-0.3, 0.7]], { title: 'W  (3, 2)', rowLabels: ['in 1', 'in 2', 'in 3'], colLabels: ['out 1', 'out 2'] }),
          f: card(150, 110, 'forward pass', ['Y = X @ W + b', '(batch, 3) @ (3, 2) -> (batch, 2)'], { tone: 'paper' }),
        },
      }, { hud: [['Weights', 6], ['Biases', 2]] }),
    ],
    examples: [
      'A transformer feed-forward block multiplies each token vector by a weight matrix that is several times wider than the hidden size.',
      'Projecting a 1,024-number embedding down to 256 numbers is a multiplication by a (1024, 256) matrix.',
      'Batching 64 requests into one matrix multiplication is far faster on a GPU than 64 separate vector products.',
    ],
    code: { lang: 'python', title: 'matrix operations in NumPy', src: `
import numpy as np

A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])

print(A + B)        # element-wise sum
print(A * B)        # element-wise product (NOT matrix multiplication)
print(A @ B)        # matrix product: [[19 22] [43 50]]
print(B @ A)        # different: [[23 34] [31 46]]

X = np.random.randn(64, 3)          # batch of 64 inputs
W = np.random.randn(3, 2) * 0.1     # layer weights
b = np.zeros(2)
Y = X @ W + b                       # broadcasting adds b to every row
print(Y.shape)                      # (64, 2)`, caption: 'In NumPy `*` is element-wise; `@` is matrix multiplication.' },
    details: [
      'Multiplying an (m, n) by an (n, p) matrix takes about m x n x p multiply-add operations, which is why doubling a model\'s width roughly quadruples the cost of its square weight matrices.',
      'Matrix multiplication is associative, `(A B) C = A (B C)`, but the two orders can differ hugely in cost depending on shapes.',
      'GPUs and TPUs have dedicated units (such as tensor cores) for matrix multiplication at lower precision like bfloat16.',
      'A matrix represents a linear transformation: rotating, scaling, shearing or projecting vectors.',
    ],
    myths: [
      ['"A * B multiplies matrices."', 'In NumPy and PyTorch, `*` multiplies element by element. Use `@` or `matmul` for matrix multiplication.'],
      ['"If A B works, B A works too."', 'Shapes may only fit one way, and even for square matrices the results usually differ.'],
    ],
    recap: ['Addition and scaling are element-wise.', 'C[i, j] = row i of A dot column j of B; (m, n) @ (n, p) -> (m, p).', 'Order matters, and a dense layer is X @ W + b.'],
    quiz: [
      Q('What is the shape of (5, 8) @ (8, 3)?', ['(8, 8)', '(5, 3)', '(3, 5)', 'undefined'], 1, 'The inner 8s match and disappear, leaving the outer sizes 5 and 3.'),
      Q('Compute the top-left entry of [[2, 1], [0, 3]] @ [[4, 0], [5, 1]].', ['8', '13', '9', '5'], 1, 'Row 0 is [2, 1], column 0 is [4, 5]: 2 x 4 + 1 x 5 = 13.'),
      Q('A layer maps 512 inputs to 128 outputs. What is the shape of W in `X @ W`?', ['(128, 512)', '(512, 128)', '(512, 512)', '(128,)'], 1, 'X has 512 columns, so W needs 512 rows; the 128 outputs are its columns.'),
    ],
    refs: ['dlbook-linalg', 'd2l-linalg', '3b1b-linalg', 'numpy-linalg'],
  },
  {
    id: 'p2-1-dot-product', minutes: 13, level: 'Beginner',
    summary: 'The dot product multiplies two vectors entry by entry and adds the results, giving one number that measures how much they point the same way.',
    keywords: ['dot product', 'inner product', 'projection', 'angle', 'orthogonal', 'similarity', 'weighted sum', 'attention score'],
    goals: ['Compute a dot product by hand', 'Connect it to the angle between vectors', 'Recognise it as a weighted sum', 'See where attention and retrieval use it'],
    what: 'The **dot product** of two vectors of equal length is `a · b = a1 b1 + a2 b2 + ... + an bn`. Geometrically it equals `|a| |b| cos(θ)`, where θ is the angle between them. It is positive when they point roughly the same way, zero when they are perpendicular, and negative when they point apart.',
    why: 'The dot product is everywhere in AI. Each neuron computes a dot product of inputs and weights. Attention scores are dot products between query and key vectors. Vector search ranks documents by the dot product (or cosine) between the query embedding and each chunk embedding.',
    analogy: 'Think of pushing a cart with a rope. The dot product of your pull and the cart\'s direction is how much of your effort actually moves the cart forward. Pull straight ahead and it all counts; pull sideways and none does.',
    steps: [
      S('Multiply pairs, then add', 'COMPUTE', 'For a = [2, 1, 3] and b = [4, 0, 1]: 2 x 4 + 1 x 0 + 3 x 1 = 11. The vectors must have the same length, and the result is a single number.', {
        ents: {
          a: mx(-200, -60, [[2, 1, 3]], { title: 'a', hl: 'c0' }),
          b: mx(-200, 60, [[4, 0, 1]], { title: 'b', hl: 'c0' }),
          r: card(150, 0, 'a · b', ['2 x 4 = 8', '1 x 0 = 0', '3 x 1 = 3', { t: 'sum = 11', b: 1, c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Result', 11]], events: [wait(500), set({ a: { hl: 'c1' }, b: { hl: 'c1' } }), wait(600), set({ a: { hl: 'c2' }, b: { hl: 'c2' } })] }),
      S('Same direction: large and positive', 'ANGLE', 'Fix a vector a and rotate b around it. When b points along a, the dot product is largest. It shrinks as the angle grows and reaches zero at 90 degrees.', {
        ents: {
          a: null, b: null, r: null,
          p: plot(-120, 0, { w: 280, h: 260, xr: [-3.5, 3.5], yr: [-3.5, 3.5], title: 'a fixed, b rotates', items: { a: vec([3, 0], { c: 'o', l: 'a' }), b: vec([2.6, 1.5], { c: 'b', l: 'b' }) } }),
          m: meter(190, 0, [{ l: 'a · b', v: 0.87, vl: '+7.8', c: 'g' }, { l: 'angle', v: 0.17, vl: '30°', c: 'b' }], { title: 'dot product' }),
        },
      }, { hud: [['cos θ', '0.87']], events: [set({ p: { items: { b: vec([0, 3], { c: 'b', l: 'b' }) } }, m: { items: [{ l: 'a · b', v: 0, vl: '0', c: 'y' }, { l: 'angle', v: 0.5, vl: '90°', c: 'b' }] } }, { ms: 1200 }), wait(600), set({ p: { items: { b: vec([-2.6, 1.5], { c: 'b', l: 'b' }) } }, m: { items: [{ l: 'a · b', v: 0.87, vl: '-7.8', c: 'r' }, { l: 'angle', v: 0.83, vl: '150°', c: 'b' }] } }, { ms: 1200 })] }),
      S('Perpendicular means zero', 'ORTHOGONAL', 'Vectors at 90 degrees have a dot product of exactly zero and are called **orthogonal**: knowing one tells you nothing about the other along its direction. [1, 0] · [0, 1] = 0.', {
        ents: {
          m: null,
          p: plot(0, 0, { w: 300, h: 260, xr: [-1, 4], yr: [-1, 4], title: 'orthogonal vectors', items: { a: vec([3, 0], { c: 'o', l: '[3, 0]' }), b: vec([0, 3], { c: 'b', l: '[0, 3]' }), r: rect([0, 0], [0.35, 0.35], { c: 'k', fo: 0.5 }) } }),
        },
      }, { hud: [['a · b', 0]] }),
      S('Projection: the shadow of one on another', 'PROJECTION', 'Dividing `a · b` by the length of a gives how far b reaches along a\'s direction, its **projection**. That is the "useful part" of b in the direction of a.', {
        ents: {
          p: plot(0, 0, { w: 320, h: 260, xr: [-0.5, 4.5], yr: [-0.5, 3.5], title: 'projection of b onto a', items: { a: vec([4, 0], { c: 'o', l: 'a' }), b: vec([2.5, 2.5], { c: 'b', l: 'b' }), s: line([2.5, 2.5], [2.5, 0], { dash: '3 3', c: 's' }), pr: line([0, 0], [2.5, 0], { c: 'g', w: 5 }), t: label([1.25, -0.3], 'projection = 2.5', { c: 'g' }) } }),
        },
      }, { hud: [['(a · b) / |a|', 2.5]] }),
      S('Dot products rank documents', 'IN AI', 'In retrieval, a query embedding q is compared with every chunk embedding by dot product. Higher scores mean more similar meaning, so the top scores become the context given to the model. Attention uses the same operation between queries and keys.', {
        ents: {
          p: null,
          q: mx(-260, 0, [[0.9, 0.1, 0.4]], { title: 'query q' }),
          d: mx(-20, 0, [[0.8, 0.2, 0.5], [0.1, 0.9, 0.0], [0.6, 0.0, 0.7]], { title: 'chunk embeddings', rowLabels: ['refunds', 'shipping', 'returns'] }),
          b: bars(220, 0, [{ l: 'refunds', v: 0.94, vl: '0.94', c: 'g', hl: 1 }, { l: 'shipping', v: 0.18, vl: '0.18' }, { l: 'returns', v: 0.82, vl: '0.82', c: 'g' }], { title: 'q · chunk' }),
        },
        links: { a: ln('q', 'd'), b: ln('d', 'b') },
      }, { hud: [['Top match', 'refunds', 'good']], events: [pk(['a', 'b'], 'scores', { c: 'data' })] }),
    ],
    examples: [
      'A neuron output before activation is the dot product of its weight vector with the input vector, plus a bias.',
      'Attention computes `Q Kᵀ`, a table of dot products between every query and every key.',
      'Vector databases offer "inner product" as a distance metric, which is the dot product.',
    ],
    code: { lang: 'python', title: 'dot product three ways', src: `
import numpy as np

a = np.array([2.0, 1.0, 3.0])
b = np.array([4.0, 0.0, 1.0])

print(sum(x * y for x, y in zip(a, b)))   # 11.0, by definition
print(np.dot(a, b), a @ b)                # 11.0 11.0

cos = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))
print(np.degrees(np.arccos(cos)))         # angle between them, about 48 degrees

Q = np.random.randn(5, 64); K = np.random.randn(5, 64)
scores = Q @ K.T                          # (5, 5) table of dot products`, caption: 'One function call per pair, or one matrix multiplication for all pairs at once.' },
    details: [
      'The dot product grows with vector length as well as alignment. Two long vectors can score higher than two short, perfectly aligned ones; cosine similarity removes this effect.',
      'For vectors normalised to length 1, the dot product equals the cosine of the angle, and ranking by either gives the same order.',
      'In attention the dot products are divided by the square root of the key dimension, because raw dot products grow with dimension and would make the softmax too peaked.',
      'The dot product is also called the inner product or scalar product.',
    ],
    myths: [
      ['"A dot product of zero means one vector is zero."', 'It can also mean they are perpendicular, which happens often with high-dimensional vectors.'],
      ['"A higher dot product always means more similar meaning."', 'Only after accounting for length. Unnormalised embeddings can rank long vectors high regardless of meaning.'],
    ],
    recap: ['Multiply matching entries and add: one number.', 'a · b = |a| |b| cos θ: positive aligned, zero perpendicular, negative opposed.', 'Neurons, attention and retrieval are built on dot products.'],
    quiz: [
      Q('What is [1, 2, 3] · [4, 5, 6]?', ['21', '32', '15', '90'], 1, '1 x 4 + 2 x 5 + 3 x 6 = 4 + 10 + 18 = 32.'),
      Q('The dot product of two non-zero vectors is 0. What is the angle between them?', ['0 degrees', '45 degrees', '90 degrees', '180 degrees'], 2, 'Since a · b = |a||b| cos θ and the lengths are not zero, cos θ must be 0, so θ is 90 degrees.'),
      Q('Why do retrieval systems often normalise embeddings before using the dot product?', ['To save memory', 'So scores reflect direction (meaning) and not vector length', 'Because dot products need integers', 'To make vectors orthogonal'], 1, 'With length-1 vectors the dot product equals cosine similarity, which compares direction only.'),
    ],
    refs: ['dlbook-linalg', '3b1b-linalg', 'd2l-linalg', 'mml-book'],
  },
  {
    id: 'p2-1-vector-norms', minutes: 12, level: 'Beginner',
    summary: 'A norm measures the size of a vector; the L2 norm is ordinary length, the L1 norm sums absolute values, and norms underpin distances, normalisation and regularisation.',
    keywords: ['norm', 'l2 norm', 'l1 norm', 'euclidean distance', 'manhattan distance', 'unit vector', 'normalization', 'regularization', 'max norm'],
    goals: ['Compute L1, L2 and max norms', 'Turn a norm into a distance', 'Normalise a vector to unit length', 'Recognise norms in regularisation and gradient clipping'],
    what: 'A **norm** is a function that gives the "size" of a vector. The **L2 norm** (Euclidean) is `sqrt(x1² + x2² + ...)`, the straight-line length. The **L1 norm** is `|x1| + |x2| + ...`, the distance walking along a grid. The **max norm** (L∞) is the largest absolute entry. The distance between two vectors is the norm of their difference.',
    why: 'Norms appear across AI engineering: Euclidean distance is a vector search metric, normalising embeddings to length 1 makes dot product equal cosine similarity, L1 and L2 penalties regularise models, and gradient clipping limits the norm of the gradient to keep training stable.',
    analogy: 'To get from your door to a café, the L2 norm is how a bird flies, the L1 norm is how a taxi drives along city blocks, and the max norm is the longest single stretch in either direction.',
    steps: [
      S('L2: straight-line length', 'L2', 'For v = [3, 4], the L2 norm is sqrt(9 + 16) = 5, the hypotenuse of a 3-4-5 triangle. This is what "length" means by default.', {
        ents: {
          p: plot(-90, 0, { w: 300, h: 260, xr: [-0.5, 5], yr: [-0.5, 5], title: 'v = [3, 4]', items: { v: vec([3, 4], { c: 'o', l: '|v| = 5' }), x: line([0, 0], [3, 0], { c: 's', dash: '3 3' }), y: line([3, 0], [3, 4], { c: 's', dash: '3 3' }) } }),
          c: card(200, 0, 'L2 norm', ['sqrt(3² + 4²)', '= sqrt(25)', { t: '= 5', b: 1, c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['||v||₂', 5]] }),
      S('L1: walking the grid', 'L1', 'The L1 norm adds absolute values: |3| + |4| = 7. It is larger than L2 because it cannot cut the corner.', {
        ents: {
          p: plot(-90, 0, { w: 300, h: 260, xr: [-0.5, 5], yr: [-0.5, 5], title: 'v = [3, 4]', items: { v: vec([3, 4], { c: 'o', l: 'L2 = 5' }), x: line([0, 0], [3, 0], { c: 'b', w: 3.5 }), y: line([3, 0], [3, 4], { c: 'b', w: 3.5 }), t: label([1.5, 0.35], 'L1 path = 7', { c: 'b' }) } }),
          c: card(200, 0, 'L1 norm', ['|3| + |4|', { t: '= 7', b: 1, c: 'b' }, 'max norm = 4'], { tone: 'blue' }),
        },
      }, { hud: [['||v||₁', 7], ['||v||∞', 4]] }),
      S('All points of size 1', 'UNIT BALLS', 'The set of vectors with norm 1 has a different shape for each norm: a circle for L2, a diamond for L1, a square for the max norm. That shape explains why L1 regularisation pushes weights to exactly zero: the diamond\'s corners sit on the axes.', {
        ents: {
          c: null,
          p: plot(0, 0, { w: 300, h: 280, xr: [-1.5, 1.5], yr: [-1.5, 1.5], title: 'norm = 1', items: { l2: curve(fn(t => Math.sin(t), 0, 2 * Math.PI, 64).map(([t, s]) => [Math.round(Math.cos(t) * 1000) / 1000, s]), { c: 'o' }), l1: curve([[1, 0], [0, 1], [-1, 0], [0, -1], [1, 0]], { c: 'b' }), li: curve([[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 1]], { c: 'p', dash: '4 3' }), a: label([0.95, 0.75], 'L2', { c: 'o' }), b: label([0.3, 0.45], 'L1', { c: 'b' }), m: label([1.2, 1.2], 'max', { c: 'p' }) } }),
        },
      }, { hud: [['Shapes', 'circle, diamond, square']] }),
      S('Normalise to unit length', 'NORMALIZE', 'Dividing a vector by its L2 norm keeps its direction and sets its length to 1: [3, 4] / 5 = [0.6, 0.8]. Embedding pipelines often normalise vectors so that dot product and cosine similarity give the same ranking.', {
        ents: {
          p: plot(0, 0, { w: 300, h: 260, xr: [-0.5, 4.5], yr: [-0.5, 4.5], title: 'v / ||v||', items: { v: vec([3, 4], { c: 's', l: 'v' }), u: vec([0.6, 0.8], { c: 'o', l: 'unit', w: 3.2 }) } }),
        },
      }, { hud: [['Length after', 1, 'good']] }),
      S('Norms of gradients and weights', 'IN TRAINING', 'Training uses norms to stay stable. **Gradient clipping** rescales the gradient whenever its L2 norm exceeds a limit such as 1.0. **Weight decay** adds a penalty proportional to the squared L2 norm of the weights, discouraging very large weights.', {
        ents: {
          p: null,
          b: bars(-120, 0, [{ l: 'step 1', v: 0.6 }, { l: 'step 2', v: 0.8 }, { l: 'step 3', v: 3.2, c: 'r', vl: '3.2' }, { l: 'step 4', v: 0.7 }], { title: 'gradient norm', w: 300 }),
          c: card(200, 0, 'clip_grad_norm(max=1.0)', ['step 3: 3.2 > 1.0', 'scale gradient by 1.0 / 3.2', { t: 'new norm = 1.0', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Spikes clipped', 1, 'good']], events: [set({ b: { data: [{ l: 'step 1', v: 0.6 }, { l: 'step 2', v: 0.8 }, { l: 'step 3', v: 1.0, c: 'g', vl: '1.0' }, { l: 'step 4', v: 0.7 }] } }, { ms: 1000 })] }),
    ],
    examples: [
      'Normalising embeddings to length 1 before storing them in a vector index configured for inner product.',
      'Using Euclidean (L2) distance as the metric for k-means clustering of embeddings.',
      'Clipping the gradient norm to 1.0 when fine-tuning a language model to avoid sudden loss spikes.',
    ],
    code: { lang: 'python', title: 'norms and distances', src: `
import numpy as np

v = np.array([3.0, 4.0])
print(np.linalg.norm(v))            # 5.0  (L2)
print(np.linalg.norm(v, 1))         # 7.0  (L1)
print(np.linalg.norm(v, np.inf))    # 4.0  (max)

unit = v / np.linalg.norm(v)        # [0.6, 0.8], length 1

a, b = np.array([1.0, 2.0]), np.array([4.0, 6.0])
print(np.linalg.norm(a - b))        # Euclidean distance: 5.0`, caption: 'A distance is the norm of the difference between two vectors.' },
    details: [
      'For normalised vectors, squared Euclidean distance and cosine similarity are directly related: `||a - b||² = 2 - 2 cos θ`, so they rank neighbours identically.',
      'L1 regularisation (lasso) tends to produce sparse models with many exact zeros; L2 (ridge, weight decay) shrinks weights smoothly.',
      'In very high dimensions, distances between random points become similar to each other, one aspect of the "curse of dimensionality".',
      'Normalising a zero vector divides by zero; real code adds a tiny epsilon or skips empty inputs.',
    ],
    myths: [
      ['"Normalising a vector changes its meaning."', 'It keeps the direction and only changes the length, which is why it is safe for similarity search.'],
      ['"There is one correct way to measure size."', 'Different norms suit different jobs. L2 is the default length; L1 and max norms have their own uses.'],
    ],
    recap: ['L2 is straight-line length; L1 sums absolute values; max takes the largest entry.', 'Distance is the norm of a difference.', 'Norms drive normalisation, regularisation and gradient clipping.'],
    quiz: [
      Q('What is the L2 norm of [6, 8]?', ['14', '10', '48', '8'], 1, 'Square each entry, add, and take the square root: sqrt(36 + 64) = sqrt(100) = 10.'),
      Q('What is the L1 norm of [-2, 5, 1]?', ['4', '8', '30', '5'], 1, 'The L1 norm adds absolute values, so the sign of -2 is dropped: 2 + 5 + 1 = 8.'),
      Q('Why normalise embeddings to unit length?', ['To compress them', 'So dot product equals cosine similarity and length does not affect ranking', 'To make them orthogonal', 'Because databases reject other vectors'], 1, 'With length fixed at 1, only direction matters, so the dot product is the cosine of the angle.'),
    ],
    refs: ['dlbook-linalg', 'mml-book', 'd2l-linalg', 'numpy-linalg'],
  },
  {
    id: 'p2-1-cosine-similarity', minutes: 13, level: 'Beginner',
    summary: 'Cosine similarity compares two vectors by the angle between them, ignoring length; it is the standard score for comparing embeddings.',
    keywords: ['cosine similarity', 'cosine distance', 'angle', 'embeddings', 'normalization', 'semantic search', 'threshold'],
    goals: ['Compute cosine similarity from the dot product and norms', 'Interpret values from -1 to 1', 'Explain why length is ignored', 'Use it to rank documents and set thresholds'],
    what: '**Cosine similarity** is the dot product of two vectors divided by the product of their lengths: `cos(θ) = (a · b) / (|a| |b|)`. It ranges from 1 (same direction) through 0 (perpendicular) to -1 (opposite). **Cosine distance** is usually defined as 1 minus the similarity.',
    why: 'Text embeddings place sentences with similar meaning in similar directions. Cosine similarity compares those directions without being thrown off by vector length, which can vary for reasons unrelated to meaning. It is the default metric in most embedding APIs, vector databases and semantic search tutorials.',
    analogy: 'Two people pointing at the same star from different distances have the same direction, even if one arm is longer. Cosine similarity only asks whether they point at the same star.',
    steps: [
      S('Divide out the lengths', 'FORMULA', 'Take a = [3, 1] and b = [6, 2]: b is just a doubled. Their dot product is 20, their lengths are about 3.16 and 6.32, and 20 / (3.16 x 6.32) = 1.0. Same direction, so similarity is exactly 1.', {
        ents: {
          p: plot(-120, 0, { w: 290, h: 240, xr: [-0.5, 7], yr: [-0.5, 3], title: 'same direction', items: { a: vec([3, 1], { c: 'o', l: 'a' }), b: vec([6, 2], { c: 'b', l: 'b = 2a', ly: -10 }) } }),
          c: card(190, 0, 'cosine(a, b)', ['a · b = 3x6 + 1x2 = 20', '|a| = 3.16, |b| = 6.32', { t: '20 / 20 = 1.00', b: 1, c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['cos θ', '1.00', 'good']] }),
      S('The scale from -1 to 1', 'RANGE', 'As the angle opens, the score falls: 1 at 0 degrees, about 0.71 at 45, 0 at 90 and -1 at 180. For many text embedding models, real scores between unrelated texts sit well above 0, so compare scores relative to each other rather than to 0.', {
        ents: {
          p: plot(-120, 0, { w: 300, h: 230, xr: [0, 180], yr: [-1.1, 1.1], title: 'cosine of the angle', xl: 'degrees', items: { c: curve(fn(d => Math.cos(d * Math.PI / 180), 0, 180), { c: 'o' }), z: hl(0, { c: 's' }), p1: pt([0, 1], { l: '1' }), p2: pt([90, 0], { l: '0' }), p3: pt([180, -1], { l: '-1', lx: -14 }) } }),
          c: card(190, 0, 'reading the score', [{ t: '1.0   same direction', c: 'g' }, '0.0   unrelated (orthogonal)', { t: '-1.0  opposite', c: 'r' }], { tone: 'paper' }),
        },
      }, { hud: [['Range', '-1 to 1']] }),
      S('Length does not matter', 'LENGTH', 'A short query and a long document may produce vectors of different lengths. Dot product would favour the long one; cosine compares only direction, so a short, on-topic chunk can beat a long, loosely related one.', {
        ents: {
          c: null,
          p: plot(-120, 0, { replace: true, w: 290, h: 250, xr: [-0.5, 6], yr: [-0.5, 6], title: 'query vs two chunks', items: { q: vec([2, 2], { c: 'o', l: 'query' }), a: vec([1.6, 1.4], { c: 'g', l: 'short, on topic' }), b: vec([5.5, 1.5], { c: 'r', l: 'long, off topic', ly: 12 }) } }),
          b: tbl(200, 0, ['chunk', 'dot', 'cosine'], [['short, on topic', '6.0', '0.99'], ['long, off topic', '14.0', '0.84']], { title: 'scores', cellC: { '0,2': 'g', '1,1': 'r' } }),
        },
      }, { hud: [['Winner by cosine', 'short, on topic', 'good']] }),
      S('Rank documents in semantic search', 'SEARCH', 'Embed the query, compute cosine similarity with every stored chunk, sort descending and keep the top k. With normalised vectors this is a single matrix multiplication followed by a sort.', {
        ents: {
          p: null, b: null,
          q: card(-250, 0, 'query', ['"How do I get my money back?"'], { tone: 'amber' }),
          t: tbl(60, 0, ['chunk', 'cosine'], [['Refunds are issued within 5 days...', '0.83'], ['Returns need the original receipt...', '0.71'], ['Our office hours are 9 to 5...', '0.22'], ['Shipping takes 2 to 4 days...', '0.19']], { title: 'ranked by similarity', hl: { 0: 'g', 1: 'g' } }),
        },
        links: { a: ln('q', 't', { label: 'embed + compare' }) },
      }, { hud: [['top_k', 2]], events: [pk('a', 'q vector', { c: 'data' })] }),
      S('Thresholds need calibration', 'THRESHOLD', 'A rule such as "only answer if similarity > 0.75" depends on the embedding model: score distributions differ between models. Measure the scores of known relevant and irrelevant pairs on your own data, then pick a cut-off.', {
        ents: {
          q: null, t: null,
          p: plot(0, 0, { w: 380, h: 240, xr: [0, 1], yr: [0, 4.2], title: 'score distributions on your data', xl: 'cosine', items: { r: area(fn(x => 4 * Math.exp(-((x - 0.78) ** 2) / 0.006), 0, 1, 80), { c: 'g' }), i: area(fn(x => 3.6 * Math.exp(-((x - 0.45) ** 2) / 0.012), 0, 1, 80), { c: 'r' }), t: vl(0.64, { c: 'k' }), a: label([0.8, 4.0], 'relevant', { c: 'g' }), b: label([0.4, 3.8], 'irrelevant', { c: 'r' }), c: label([0.66, 0.3], 'threshold', { anchor: 'start' }) } }),
        },
      }, { hud: [['Threshold', '0.64 (this model)']] }),
    ],
    examples: [
      'Retrieving the five chunks with the highest cosine similarity to a user question in a RAG system.',
      'Detecting near-duplicate support tickets when cosine similarity of their embeddings exceeds a calibrated threshold.',
      'A semantic cache that reuses an earlier answer only for very high query similarity.',
    ],
    code: { lang: 'python', title: 'cosine similarity for search', src: `
import numpy as np

def normalize(X):
    return X / np.linalg.norm(X, axis=-1, keepdims=True)

docs = normalize(np.array(doc_embeddings))     # (n_docs, dim)
q = normalize(np.array(query_embedding))       # (dim,)

scores = docs @ q                              # cosine similarities, shape (n_docs,)
top = np.argsort(-scores)[:5]                  # indices of the 5 best
for i in top:
    print(round(float(scores[i]), 3), texts[i][:60])`, caption: 'Normalise once, then cosine similarity is a dot product.' },
    details: [
      'Many embedding APIs return vectors already normalised to length 1. Check the model documentation; if so, dot product and cosine are identical.',
      'Vector databases may report cosine distance (1 minus similarity), where smaller is better. Read the metric definition before setting thresholds.',
      'Cosine similarity is not a probability. A score of 0.8 does not mean "80% relevant".',
      'Two texts can be similar in embedding space for the wrong reason, such as shared formatting or language. Evaluate retrieval with real queries.',
    ],
    myths: [
      ['"A cosine of 0.5 means half similar."', 'Scores are not linear in meaning and depend on the model. Interpret them relative to other scores on the same model.'],
      ['"Cosine similarity understands meaning."', 'It only compares vectors. The embedding model decides what "similar direction" means.'],
    ],
    recap: ['cos θ = a · b / (|a| |b|), from -1 to 1.', 'It ignores length and compares direction.', 'Calibrate thresholds per embedding model on your data.'],
    quiz: [
      Q('What is the cosine similarity of [1, 0] and [0, 5]?', ['1', '0', '5', '-1'], 1, 'The vectors are perpendicular, so the dot product is 0 and the cosine is 0.'),
      Q('What is the cosine similarity of [2, 2] and [4, 4]?', ['0.5', '1', '2', '0'], 1, 'One is a positive multiple of the other, so they point the same way: cosine 1.'),
      Q('You switch embedding models. Should you keep the same 0.8 relevance threshold?', ['Yes, cosine is universal', 'No, recalibrate because score distributions differ by model', 'Only if dimensions match', 'Use 0.5 instead'], 1, 'Different models spread scores differently, so a threshold must be re-measured on your own data.'),
    ],
    refs: ['sklearn-cosine', 'dlbook-linalg', 'mml-book'],
  },
  {
    id: 'p2-1-eigenvalues-and-eigenvectors-conceptual-understanding', minutes: 14, level: 'Intermediate',
    summary: 'An eigenvector of a matrix keeps its direction when the matrix is applied, only stretching by its eigenvalue; these special directions reveal what a transformation really does.',
    keywords: ['eigenvector', 'eigenvalue', 'linear transformation', 'principal component', 'covariance matrix', 'pca', 'spectral', 'decomposition'],
    goals: ['Describe a matrix as a transformation', 'Identify eigenvectors as directions that do not rotate', 'Interpret eigenvalues as stretch factors', 'Connect eigenvectors of a covariance matrix to PCA'],
    what: 'A square matrix A transforms vectors. Most vectors change direction when multiplied by A. An **eigenvector** v is a non-zero vector whose direction is unchanged: `A v = λ v`. The number λ is its **eigenvalue**, the factor by which v is stretched (or flipped, if negative).',
    why: 'Eigenvectors explain what a transformation does along its natural axes. In data work, the eigenvectors of a covariance matrix are the directions of greatest variation, which is the basis of PCA for compressing and visualising embeddings. Eigenvalues also show up in analysing training stability and in graph methods.',
    analogy: 'Stretch a rubber sheet with a drawing on it. Most arrows drawn on the sheet tilt as it stretches, but arrows along the stretch direction just get longer. Those arrows are the eigenvectors, and how much longer they get is the eigenvalue.',
    steps: [
      S('A matrix moves every vector', 'TRANSFORM', 'The matrix A = [[2, 1], [1, 2]] maps each vector to a new one. Applied to a ring of vectors, it turns the circle into an ellipse. Most vectors are rotated as well as stretched.', {
        ents: {
          p: plot(-110, 0, { w: 300, h: 290, xr: [-3.5, 3.5], yr: [-3.5, 3.5], title: 'unit circle under A', items: { c: curve(fn(t => Math.sin(t), 0, 2 * Math.PI, 64).map(([t, s]) => [Math.round(Math.cos(t) * 1000) / 1000, s]), { c: 's' }), e: curve(fn(t => t, 0, 2 * Math.PI, 64).map(([t]) => [Math.round((2 * Math.cos(t) + Math.sin(t)) * 1000) / 1000, Math.round((Math.cos(t) + 2 * Math.sin(t)) * 1000) / 1000]), { c: 'o' }), v: vec([1, 0], { c: 'b', l: 'x' }), av: vec([2, 1], { c: 'b', l: 'A x', dash: '' }) } }),
          m: mx(200, 0, [[2, 1], [1, 2]], { title: 'A' }),
        },
      }, { hud: [['x = [1, 0]', 'A x = [2, 1]: turned']] }),
      S('Some directions do not turn', 'EIGENVECTOR', 'The vector [1, 1] maps to [3, 3]: same direction, three times longer. So [1, 1] is an eigenvector with eigenvalue 3. Every multiple of it, like [2, 2], behaves the same way.', {
        ents: {
          p: plot(-110, 0, { w: 300, h: 290, xr: [-3.5, 3.5], yr: [-3.5, 3.5], title: 'eigenvector v1', items: { c: curve(fn(t => Math.sin(t), 0, 2 * Math.PI, 64).map(([t, s]) => [Math.round(Math.cos(t) * 1000) / 1000, s]), { c: 's' }), e: curve(fn(t => t, 0, 2 * Math.PI, 64).map(([t]) => [Math.round((2 * Math.cos(t) + Math.sin(t)) * 1000) / 1000, Math.round((Math.cos(t) + 2 * Math.sin(t)) * 1000) / 1000]), { c: 'o' }), av: vec([2.12, 2.12], { c: 'g', l: 'A v1 = 3 v1' }), v: vec([0.71, 0.71], { c: 'g', l: 'v1', w: 3.4 }) } }),
          m: card(200, 0, 'A v1 = λ1 v1', ['v1 = [1, 1]', 'A v1 = [3, 3]', { t: 'λ1 = 3', b: 1, c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['λ1', 3]] }),
      S('A second eigenvector', 'SECOND', 'The vector [1, -1] maps to [1, -1]: unchanged, eigenvalue 1. The two eigenvectors are perpendicular here because A is symmetric. Together they are the natural axes of this transformation: stretch by 3 along one, by 1 along the other.', {
        ents: {
          p: plot(-110, 0, { w: 300, h: 290, xr: [-3.5, 3.5], yr: [-3.5, 3.5], title: 'both eigenvectors', items: { c: curve(fn(t => Math.sin(t), 0, 2 * Math.PI, 64).map(([t, s]) => [Math.round(Math.cos(t) * 1000) / 1000, s]), { c: 's' }), e: curve(fn(t => t, 0, 2 * Math.PI, 64).map(([t]) => [Math.round((2 * Math.cos(t) + Math.sin(t)) * 1000) / 1000, Math.round((Math.cos(t) + 2 * Math.sin(t)) * 1000) / 1000]), { c: 'o' }), av: vec([2.12, 2.12], { c: 'g', l: 'λ1 = 3' }), v: vec([0.71, -0.71], { c: 'p', l: 'v2, λ2 = 1', w: 3.4 }) } }),
          m: card(200, 0, 'A v2 = λ2 v2', ['v2 = [1, -1]', 'A v2 = [1, -1]', { t: 'λ2 = 1', b: 1, c: 'p' }], { tone: 'violet' }),
        },
      }, { hud: [['λ1, λ2', '3, 1']] }),
      S('In data: directions of spread', 'COVARIANCE', 'For a cloud of data points, the **covariance matrix** describes how features vary together. Its eigenvector with the largest eigenvalue points along the direction of greatest spread; the eigenvalue is the variance in that direction.', {
        ents: {
          m: null,
          p: plot(-110, 0, { w: 320, h: 290, xr: [-4, 4], yr: [-4, 4], title: 'data cloud', items: { d: pts(CLOUD.map(([a, b]) => [r2(a * 0.8 - b * 0.6), r2(a * 0.6 + b * 0.8), 'b'])), v1: vec([2.6, 1.95], { c: 'o', l: 'PC1, large λ', w: 3 }), v2: vec([-0.6, 0.8], { c: 'p', l: 'PC2, small λ', w: 3 }) } }),
          b: bars(210, 0, [{ l: 'λ1', v: 2.6, c: 'o' }, { l: 'λ2', v: 0.2, c: 'p' }], { title: 'variance per direction' }),
        },
      }, { hud: [['Variance explained by PC1', '93%']] }),
      S('Keep the big directions: PCA', 'PCA', 'Principal Component Analysis projects data onto the top eigenvectors of the covariance matrix. Dropping directions with small eigenvalues loses little information. This is how 1,024-dimensional embeddings are squeezed to 2D for a plot.', {
        ents: {
          b: null,
          p: plot(-120, 0, { w: 320, h: 160, xr: [-4, 4], yr: [-1, 1], title: 'projected onto PC1', grid: false, items: { d: pts(CLOUD.map(([a]) => [r2(a), 0, 'b'])), a: hl(0, { c: 's' }) } }),
          c: card(210, 0, 'dimensionality reduction', ['2 features -> 1 component', 'kept variance: 93%', '1024-dim -> 2D for plotting'], { tone: 'paper' }),
        },
      }, { hud: [['Dimensions', '2 to 1']] }),
    ],
    examples: [
      'Reducing embedding vectors to two dimensions with PCA to plot clusters of documents.',
      'Checking how many principal components explain 95% of variance before compressing features.',
      'Google\'s original PageRank computed a page ranking as an eigenvector of a link matrix.',
    ],
    code: { lang: 'python', title: 'eigenvectors with NumPy', src: `
import numpy as np

A = np.array([[2.0, 1.0], [1.0, 2.0]])
vals, vecs = np.linalg.eigh(A)          # eigh: for symmetric matrices
print(vals)                             # [1. 3.]
print(vecs)                             # columns ~ [0.71, -0.71] and [0.71, 0.71]

v = vecs[:, 1]
print(A @ v, vals[1] * v)               # equal: A v = lambda v

X = np.random.randn(500, 8)             # data: 500 rows, 8 features
C = np.cov(X, rowvar=False)             # 8 x 8 covariance matrix
vals, vecs = np.linalg.eigh(C)
top2 = vecs[:, -2:]                     # largest two eigenvectors
X2 = (X - X.mean(0)) @ top2             # PCA projection to 2D`, caption: 'Use `eigh` for symmetric matrices such as covariance matrices; it returns eigenvalues in ascending order.' },
    details: [
      'Not every matrix has real eigenvectors; a pure rotation in 2D turns every direction. Symmetric matrices, like covariance matrices, always have real eigenvalues and perpendicular eigenvectors.',
      'In practice PCA is computed with the singular value decomposition (SVD), which is numerically more stable and gives the same directions.',
      'Eigenvalues near zero mean the matrix nearly collapses some direction, which signals redundant features.',
      'This lesson is conceptual. You rarely compute eigenvectors by hand; libraries do it, but the intuition helps you read PCA plots and stability discussions.',
    ],
    myths: [
      ['"Eigenvectors are a property of the data."', 'They are a property of a matrix. In PCA that matrix is the covariance of the data, which is why the link exists.'],
      ['"The first principal component is the most important feature."', 'It is a direction mixing many original features, chosen for variance, not for usefulness in a particular task.'],
    ],
    recap: ['A v = λ v: the direction stays, the length scales by λ.', 'Eigenvectors are the natural axes of a transformation.', 'Covariance eigenvectors give PCA directions; eigenvalues give their variance.'],
    quiz: [
      Q('A [2, 0] = [6, 0]. What does this say about [2, 0]?', ['It is an eigenvector with eigenvalue 6', 'It is an eigenvector with eigenvalue 3', 'It is not an eigenvector', 'A is the identity'], 1, 'The output is the input times 3, same direction, so it is an eigenvector with eigenvalue 3.'),
      Q('In PCA, what does the eigenvector with the largest eigenvalue of the covariance matrix represent?', ['The noisiest feature', 'The direction of greatest variance', 'The mean of the data', 'The smallest cluster'], 1, 'Its eigenvalue is the variance along that direction, and it is the largest of all directions.'),
      Q('Why can PCA reduce dimensions with little information loss?', ['It deletes rows', 'Directions with small eigenvalues carry little variance, so dropping them loses little', 'It rounds numbers', 'It merges duplicate columns only'], 1, 'Most of the spread lies along a few directions, so projecting onto them keeps most of the structure.'),
    ],
    refs: ['3b1b-linalg', 'dlbook-linalg', 'mml-book', 'mit-1806'],
  },
  {
    id: 'p2-1-dimensions-and-vector-spaces', minutes: 13, level: 'Beginner',
    summary: 'A vector space is a set of vectors you can add and scale; its dimension is the number of independent directions needed to describe every vector in it.',
    keywords: ['vector space', 'dimension', 'basis', 'linear independence', 'span', 'subspace', 'embedding space', 'high-dimensional', 'curse of dimensionality'],
    goals: ['Explain span, basis and linear independence', 'Define the dimension of a space', 'Interpret an embedding space', 'Know what changes in high dimensions'],
    what: 'A **vector space** is a collection of vectors closed under addition and scaling. A **basis** is a smallest set of directions from which every vector in the space can be built by adding scaled copies. The number of basis vectors is the space\'s **dimension**. Vectors are **linearly independent** if none can be built from the others.',
    why: 'Embedding models map text, images or audio into a vector space, often with hundreds or thousands of dimensions, where direction and distance carry meaning. Understanding dimension helps you reason about embedding sizes, memory cost, dimensionality reduction and why some intuitions from 2D and 3D fail.',
    analogy: 'Mixing paint: with red, yellow and blue you can mix a wide range of colours. Those three are a basis. Adding orange gives you nothing new, because orange is already a mix of red and yellow, so it is not independent.',
    steps: [
      S('Span: everything you can build', 'SPAN', 'With one vector you can reach only points on its line. Add a second vector pointing a different way and, by mixing scaled copies, you can reach every point in the plane. The set of reachable points is the **span**.', {
        ents: {
          p: plot(0, 0, { w: 330, h: 280, xr: [-1, 5], yr: [-1, 4], title: 'mixing two vectors', items: { u: vec([2, 0.5], { c: 'o', l: 'u' }), v: vec([0.5, 1.5], { c: 'b', l: 'v' }), t: vec([3, 3.5], { c: 'g', l: '1u + 2v', from: [0, 0] }), g1: line([2, 0.5], [3, 3.5], { dash: '3 3', c: 's' }) } }),
        },
      }, { hud: [['Span of u, v', 'whole plane']] }),
      S('Independent or redundant', 'INDEPENDENCE', 'If w = 2u, then w adds nothing: it lies on u\'s line. A set is **linearly independent** when no vector in it is a combination of the others. Only independent vectors add new dimensions.', {
        ents: {
          p: plot(0, 0, { w: 330, h: 280, xr: [-1, 5], yr: [-1, 4], title: 'w = 2u is redundant', items: { u: vec([2, 0.5], { c: 'o', l: 'u' }), w: vec([4, 1], { c: 'r', l: 'w = 2u', ly: 12 }), v: vec([0.5, 1.5], { c: 'b', l: 'v' }) } }),
        },
      }, { hud: [['Independent vectors', 2], ['Redundant', 1, 'warn']] }),
      S('Basis and dimension', 'BASIS', 'The standard basis of 3D space is x = [1, 0, 0], y = [0, 1, 0], z = [0, 0, 1]. Any 3D vector is a mix of these three, and no fewer will do, so the dimension is 3. An embedding model with 1,024 outputs works in a 1,024-dimensional space.', {
        ents: {
          p: null,
          b: mx(-150, 0, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], { title: 'standard basis', rowLabels: ['x', 'y', 'z'] }),
          c: card(170, 0, 'any vector', ['[2, -1, 4]', '= 2x - 1y + 4z', 'dimension = 3'], { tone: 'paper' }),
        },
      }, { hud: [['Dimension', 3]] }),
      S('Embedding spaces', 'EMBEDDINGS', 'An embedding model places each text as a point in a high-dimensional space. Texts with related meaning land near each other, and some directions loosely correspond to themes. Individual coordinates usually have no human-readable meaning on their own.', {
        ents: {
          b: null, c: null,
          p: plot(0, 0, { w: 380, h: 280, xr: [-4, 4], yr: [-3, 3], title: 'embedding space (2D view of many dims)', grid: false, items: { a: pts(cluster(-2.2, 1.2, 10, 0.4, 'o', 2)), b: pts(cluster(2, 1.5, 10, 0.4, 'b', 5)), c: pts(cluster(0.2, -1.8, 10, 0.4, 'g', 9)), la: label([-2.2, 2.2], 'billing', { c: 'o' }), lb: label([2, 2.5], 'shipping', { c: 'b' }), lc: label([0.2, -0.8], 'account login', { c: 'g' }) } }),
        },
      }, { hud: [['Typical sizes', '384 to 3072 dims']] }),
      S('High dimensions behave differently', 'HIGH-DIM', 'In many dimensions, random vectors are almost always nearly perpendicular, and distances between random points become similar. That is why similarity scores cluster in a narrow band, why good embeddings matter, and why more dimensions cost memory without always helping.', {
        ents: {
          p: plot(-120, 0, { w: 300, h: 230, xr: [-1, 1], yr: [0, 10], title: 'cosine of random pairs', xl: 'cosine', items: { d2: curve(fn(x => 1.2 / Math.sqrt(1 - x * x + 0.02), -0.98, 0.98, 60), { c: 's' }), d100: area(fn(x => 4 * Math.exp(-(x * x) / 0.02), -1, 1, 80), { c: 'b' }), d1000: area(fn(x => 9.5 * Math.exp(-(x * x) / 0.002), -1, 1, 120), { c: 'o' }), a: label([0.62, 2.4], '2 dims', { c: 's' }), b: label([0.3, 4.1], '100', { c: 'b' }), c: label([0.15, 9.2], '1000', { c: 'o' }) } }),
          m: card(200, 0, 'memory for 1M vectors', ['384 dims  x 4 bytes = 1.5 GB', '1536 dims x 4 bytes = 6.1 GB', '3072 dims x 4 bytes = 12.3 GB'], { tone: 'amber' }),
        },
      }, { hud: [['Random pairs', 'near 90°']] }),
    ],
    examples: [
      'Choosing a smaller embedding dimension (where a model supports it) to cut vector storage cost by a factor of four.',
      'Projecting 768-dimensional sentence embeddings to 2D with PCA or UMAP to inspect topic clusters.',
      'Noticing that two features in a dataset are exact multiples of each other, so one adds no information.',
    ],
    code: { lang: 'python', title: 'rank, independence and random vectors', src: `
import numpy as np

M = np.array([[1, 0], [0, 1], [2, 0]])        # third row = 2 x first row
print(np.linalg.matrix_rank(M))               # 2 independent directions

d = 1000
a, b = np.random.randn(d), np.random.randn(d)
cos = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))
print(round(float(cos), 3))                   # close to 0: nearly perpendicular

n_vectors, dims = 1_000_000, 1536
print(n_vectors * dims * 4 / 1e9, "GB")       # float32 storage: 6.144 GB`, caption: 'Matrix rank counts independent directions; random high-dimensional vectors are almost orthogonal.' },
    details: [
      'The rank of a matrix is the dimension of the space spanned by its rows (or columns). Low-rank structure is the idea behind LoRA fine-tuning, covered in Phase 10.',
      'Some embedding models are trained so that their vectors can be truncated to fewer dimensions with modest quality loss (Matryoshka representation learning).',
      'Distances and angles still work in any dimension, so all the formulas from 2D carry over unchanged.',
      'A subspace is a smaller vector space inside a larger one, such as a plane through the origin inside 3D space.',
    ],
    myths: [
      ['"Each embedding dimension stands for one concept."', 'Meaning is spread across many dimensions at once. Single coordinates are rarely interpretable.'],
      ['"More dimensions always means better embeddings."', 'Quality depends on training. Larger vectors cost more storage and compute, and gains can be small.'],
    ],
    recap: ['Span is what a set of vectors can build; independent vectors add new directions.', 'A basis is a minimal building set; its size is the dimension.', 'Embedding spaces are high-dimensional, where random vectors are nearly perpendicular.'],
    quiz: [
      Q('Vectors [1, 2] and [2, 4]: are they linearly independent?', ['Yes', 'No, [2, 4] is 2 times [1, 2]', 'Only in 3D', 'Cannot tell'], 1, 'One is a multiple of the other, so together they only span a line.'),
      Q('How many vectors are in a basis of a 768-dimensional space?', ['2', '384', '768', 'Infinitely many'], 2, 'The dimension equals the number of vectors in any basis.'),
      Q('Why do similarity scores between unrelated texts fall in a narrow band?', ['Embeddings are broken', 'In high dimensions most directions are nearly perpendicular to each other', 'Cosine is always 0.5', 'Texts are too short'], 1, 'High-dimensional geometry concentrates angles between unrelated vectors near 90 degrees.'),
    ],
    refs: ['3b1b-linalg', 'mml-book', 'dlbook-linalg', 'mit-1806'],
  },
];
