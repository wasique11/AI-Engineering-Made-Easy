// Phase 2, section 2: Calculus
import { Q, S, area, ball, bars, blk, bot, card, cld, cluster, curve, db, doc, fn, frame, gauss, gpu, heat, hl, label, laptop, line, ln, lock, meter, mx, net, note, par, phone, pk, plot, pt, pts, pulse, que, rect, rng, set, shield, srv, stk, tbl, toks, txt, usr, vec, vl, wait, wall, xy } from '../../engine/kit.js';

const f2 = x => 0.5 * x * x;               // a simple bowl
const r3 = v => Math.round(v * 1000) / 1000;
const tangent = (f, df, x0, half = 1.2) => line([r3(x0 - half), r3(f(x0) - df(x0) * half)], [r3(x0 + half), r3(f(x0) + df(x0) * half)], { c: 'o', w: 2.2 });
// contour rings of the loss surface L(w1, w2) = (w1 - 2)^2 / 4 + (w2 - 1)^2
const ring = k => fn(t => t, 0, 2 * Math.PI, 56).map(([t]) => [r3(2 + 2 * k * Math.cos(t)), r3(1 + k * Math.sin(t))]);
const RINGS = { r1: curve(ring(0.5), { c: 's' }), r2: curve(ring(1), { c: 's' }), r3: curve(ring(1.5), { c: 's' }), r4: curve(ring(2), { c: 's' }), m: pt([2, 1], { c: 'g', l: 'minimum' }) };
// gradient descent path on f(x) = 0.5 x^2 with a given learning rate
const gdPath = (x0, lr, n) => { const out = [[x0, f2(x0)]]; let x = x0; for (let i = 0; i < n; i++) { x = x - lr * x; out.push([r3(x), r3(f2(x))]); } return out; };

export default [
  {
    id: 'p2-2-functions-and-derivatives', minutes: 14, level: 'Beginner',
    summary: 'A function maps inputs to outputs; its derivative measures how fast the output changes when the input changes slightly, which is the slope of the curve.',
    keywords: ['function', 'derivative', 'slope', 'rate of change', 'tangent', 'power rule', 'limit', 'loss function'],
    goals: ['Read a function as an input-output rule', 'Interpret a derivative as a slope', 'Use simple derivative rules', 'Link derivatives to improving a model'],
    what: 'A **function** f takes an input x and returns an output f(x). The **derivative** f\'(x) tells you how much f(x) changes per unit change in x at that point, in the limit of very small changes. Graphically, it is the slope of the **tangent line** touching the curve at x.',
    why: 'Training a model means changing its parameters to make a loss function smaller. The derivative of the loss with respect to a parameter says which direction to change that parameter and how sensitive the loss is to it. Every optimiser, from basic gradient descent to Adam, is built on derivatives.',
    analogy: 'Driving on a hilly road, the derivative is the steepness under your wheels right now. Positive means you are going uphill, negative means downhill, and zero means you are on a flat spot, maybe the bottom of a valley.',
    steps: [
      S('A function maps inputs to outputs', 'FUNCTION', 'f(x) = 0.5 x² turns each input into an output: f(2) = 2, f(-2) = 2, f(0) = 0. Plotting every input and output gives a curve. In machine learning, a loss function turns model parameters into one number measuring how wrong the model is.', {
        ents: {
          p: plot(-110, 0, { w: 320, h: 260, xr: [-3, 3], yr: [-0.5, 4.5], title: 'f(x) = 0.5 x²', items: { c: curve(fn(f2, -3, 3), { c: 'b' }), a: pt([2, 2], { c: 'o', l: 'f(2) = 2' }), b: pt([-2, 2], { c: 'o', l: 'f(-2) = 2', anchor: 'end', lx: -7 }) } }),
          t: tbl(210, 0, ['x', 'f(x)'], [['-2', '2'], ['-1', '0.5'], ['0', '0'], ['1', '0.5'], ['2', '2']], { title: 'input, output' }),
        },
      }, { hud: [['Minimum', 'f(0) = 0']] }),
      S('Slope between two points', 'SECANT', 'Average rate of change between x = 1 and x = 2: (f(2) - f(1)) / (2 - 1) = (2 - 0.5) / 1 = 1.5. That is the slope of the straight line joining the two points.', {
        ents: {
          t: null,
          p: plot(-60, 0, { w: 360, h: 270, xr: [-1, 3], yr: [-0.5, 4.5], title: 'average slope from 1 to 2', items: { c: curve(fn(f2, -1, 3), { c: 'b' }), s: line([0, -1], [3, 3.5], { c: 'p', dash: '5 3' }), a: pt([1, 0.5], { c: 'p', l: '(1, 0.5)' }), b: pt([2, 2], { c: 'p', l: '(2, 2)' }) } }),
          c: card(250, 0, 'average slope', ['(2 - 0.5) / (2 - 1)', { t: '= 1.5', b: 1, c: 'p' }], { tone: 'violet' }),
        },
      }, { hud: [['Gap h', 1]] }),
      S('Shrink the gap: the derivative', 'LIMIT', 'Move the second point closer: gaps of 0.5, 0.1, 0.01 give slopes 1.25, 1.05, 1.005. As the gap goes to zero the slope approaches 1. That limit is the derivative f\'(1) = 1, the slope of the tangent line at x = 1.', {
        ents: {
          p: plot(-60, 0, { w: 360, h: 270, xr: [-1, 3], yr: [-0.5, 4.5], title: 'tangent at x = 1', items: { c: curve(fn(f2, -1, 3), { c: 'b' }), s: tangent(f2, x => x, 1, 1.6), a: pt([1, 0.5], { c: 'o', l: 'slope = 1' }) } }),
          c: tbl(250, 0, ['gap h', 'slope'], [['1', '1.5'], ['0.5', '1.25'], ['0.1', '1.05'], ['0.01', '1.005'], ['-> 0', '1']], { title: 'approaching f\'(1)', hl: { 4: 'o' } }),
        },
      }, { hud: [["f'(1)", 1]] }),
      S('Rules instead of limits', 'RULES', 'You rarely compute limits by hand. Rules give derivatives directly: the **power rule** says the derivative of x^n is n x^(n-1), so the derivative of 0.5 x² is x. Constants vanish, sums split, and constant factors stay.', {
        ents: {
          p: null,
          c: tbl(0, 0, ['function', 'derivative'], [['c (constant)', '0'], ['x', '1'], ['x^n', 'n x^(n-1)'], ['0.5 x²', 'x'], ['e^x', 'e^x'], ['ln x', '1 / x'], ['f + g', "f' + g'"]], { title: 'common derivative rules', hl: { 3: 'o' } }),
        },
      }, { hud: [['Rules', 7]] }),
      S('Slope tells you where to go', 'DIRECTION', 'At x = 2 the slope is +2: increasing x raises f. At x = -1.5 the slope is -1.5: increasing x lowers f. To make f smaller, move x against the sign of the slope. At the minimum the slope is 0. This single idea drives model training.', {
        ents: {
          c: null,
          p: plot(0, 0, { w: 400, h: 280, xr: [-3, 3], yr: [-0.5, 4.5], title: 'slope sign shows the downhill direction', items: { c: curve(fn(f2, -3, 3), { c: 'b' }), t1: tangent(f2, x => x, 2, 0.8), t2: tangent(f2, x => x, -1.5, 0.8), a: pt([2, 2], { c: 'o', l: "f' = +2: go left" }), b: pt([-1.5, 1.125], { c: 'o', l: "f' = -1.5: go right", anchor: 'end', lx: -8 }), m: pt([0, 0], { c: 'g', l: "f' = 0", ly: 16 }) } }),
        },
      }, { hud: [['Downhill', 'opposite the slope']] }),
    ],
    examples: [
      'The derivative of mean squared error with respect to a prediction tells how much to adjust that prediction.',
      'An activation function such as the sigmoid needs a derivative so that errors can flow backward through the network.',
      'Learning-rate warmup and decay are functions of the training step, plotted as curves in training dashboards.',
    ],
    code: { lang: 'python', title: 'numeric and analytic derivatives', src: `
def f(x):
    return 0.5 * x ** 2

def numeric_derivative(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)   # central difference

def analytic_derivative(x):
    return x                                 # power rule: d/dx 0.5 x^2 = x

for x in [-1.5, 1.0, 2.0]:
    print(x, numeric_derivative(f, x), analytic_derivative(x))
# -1.5 -1.5 -1.5   1.0 1.0 1.0   2.0 2.0 2.0`, caption: 'A finite difference approximates the derivative; rules give the exact value.' },
    details: [
      'A derivative exists where the curve is smooth. ReLU, max(0, x), has a kink at 0; frameworks simply pick a value there (usually 0) and training works fine.',
      'Numeric derivatives (finite differences) are slow and slightly inaccurate, but they are used to check that hand-written gradients are correct ("gradient checking").',
      'Deep learning frameworks compute exact derivatives automatically with automatic differentiation, covered in the chain rule lesson.',
      'Notation varies: f\'(x), df/dx and d/dx f(x) all mean the derivative.',
    ],
    myths: [
      ['"You need to compute derivatives by hand to train models."', 'Frameworks do it automatically. You need the idea, not the manual algebra.'],
      ['"A derivative of zero means the global minimum."', 'It can also be a maximum, a saddle point or a local minimum.'],
    ],
    recap: ['A function maps inputs to outputs; a loss maps parameters to error.', 'The derivative is the instantaneous slope.', 'Move against the slope to decrease the function.'],
    quiz: [
      Q('What is the derivative of f(x) = 3x²?', ['3x', '6x', 'x³', '6'], 1, 'By the power rule, x² has derivative 2x, and the constant factor 3 stays: 3 x 2x = 6x.'),
      Q('At some x, f\'(x) = -4. To decrease f, should x go up or down?', ['Down', 'Up', 'Stay the same', 'It cannot be decreased'], 1, 'A negative slope means f falls as x rises, so increasing x lowers f.'),
      Q('What does a derivative of 0 at a point tell you?', ['The function is zero there', 'The curve is flat there: a minimum, maximum or saddle', 'The function is undefined', 'The function is linear everywhere'], 1, 'Zero slope means a flat tangent. It is a candidate minimum but not guaranteed to be one.'),
    ],
    refs: ['3b1b-calculus', 'd2l-calculus', 'mml-book'],
  },
  {
    id: 'p2-2-partial-derivatives', minutes: 13, level: 'Beginner',
    summary: 'When a function has several inputs, a partial derivative measures how the output changes when one input moves and all the others stay fixed.',
    keywords: ['partial derivative', 'multivariable function', 'surface', 'contour', 'sensitivity', 'holding constant', 'loss surface'],
    goals: ['Picture a function of two inputs as a surface', 'Compute a partial derivative by holding other inputs fixed', 'Read partial derivatives as sensitivities', 'Connect them to model weights'],
    what: 'A model\'s loss depends on many parameters at once: L(w1, w2, ..., wn). The **partial derivative** ∂L/∂w1 is the ordinary derivative of L with respect to w1 while treating every other parameter as a constant. It answers: "if I nudge only this one weight, how much does the loss change?"',
    why: 'Neural networks have millions or billions of weights. Training needs, for each weight separately, the direction and size of its effect on the loss. Those numbers are exactly the partial derivatives, and collecting them all gives the gradient used by every training step.',
    analogy: 'A sound mixing desk has many sliders. A partial derivative is what you learn by moving one slider a hair while leaving all others untouched and listening to how much the volume changes.',
    steps: [
      S('A function of two inputs', 'SURFACE', 'Take L(w1, w2) = (w1 - 2)²/4 + (w2 - 1)². Each pair of weights gives one loss value. Drawn from above, lines of equal loss form rings around the minimum at (2, 1), like contour lines on a hiking map.', {
        ents: {
          p: plot(-80, 0, { w: 380, h: 280, xr: [-2.5, 6.5], yr: [-1.8, 4.6], title: 'contours of L(w1, w2)', xl: 'w1', yl: 'w2', items: { ...RINGS, here: pt([4, 2], { c: 'o', l: '(4, 2): L = 2' }) } }),
          c: card(250, 0, 'loss', ['L = (w1 - 2)² / 4', '  + (w2 - 1)²', 'at (4, 2): 1 + 1 = 2'], { tone: 'paper' }),
        },
      }, { hud: [['Inputs', 2]] }),
      S('Hold w2 fixed, move w1', 'PARTIAL W1', 'Freeze w2 = 2 and treat L as a function of w1 alone. Differentiating gives ∂L/∂w1 = (w1 - 2)/2. At w1 = 4 that is 1: nudging w1 up by a small amount raises the loss by about that amount times 1.', {
        ents: {
          p: plot(-80, 0, { w: 380, h: 280, xr: [-2.5, 6.5], yr: [-1.8, 4.6], title: 'slice at w2 = 2', xl: 'w1', yl: 'w2', items: { ...RINGS, sl: hl(2, { c: 'o', dash: '' }), here: pt([4, 2], { c: 'o', l: 'dL/dw1 = 1' }), d: vec([5, 2], { from: [4, 2], c: 'o' }) } }),
          c: card(250, 0, '∂L/∂w1', ['treat w2 as constant', '= 2 (w1 - 2) / 4', '= (4 - 2) / 2', { t: '= 1', b: 1, c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['∂L/∂w1', 1]] }),
      S('Hold w1 fixed, move w2', 'PARTIAL W2', 'Now freeze w1 = 4. ∂L/∂w2 = 2 (w2 - 1) = 2 at w2 = 2. The loss is twice as sensitive to w2 here as to w1, because the bowl is steeper in that direction.', {
        ents: {
          p: plot(-80, 0, { w: 380, h: 280, xr: [-2.5, 6.5], yr: [-1.8, 4.6], title: 'slice at w1 = 4', xl: 'w1', yl: 'w2', items: { ...RINGS, sl: vl(4, { c: 'b', dash: '' }), here: pt([4, 2], { c: 'b', l: 'dL/dw2 = 2' }), d: vec([4, 3], { from: [4, 2], c: 'b' }) } }),
          c: card(250, 0, '∂L/∂w2', ['treat w1 as constant', '= 2 (w2 - 1)', '= 2 (2 - 1)', { t: '= 2', b: 1, c: 'b' }], { tone: 'blue' }),
        },
      }, { hud: [['∂L/∂w2', 2]] }),
      S('Partial derivatives are sensitivities', 'SENSITIVITY', 'Comparing them shows which weights matter most at this point. A large absolute value means the loss reacts strongly; near zero means that weight barely matters right now. The sign says which way to move.', {
        ents: {
          p: null,
          c: bars(-120, 0, [{ l: '∂L/∂w1', v: 1, vl: '1.0', c: 'o' }, { l: '∂L/∂w2', v: 2, vl: '2.0', c: 'b', hl: 1 }], { title: 'sensitivity at (4, 2)', w: 240 }),
          d: card(170, 0, 'reading the numbers', ['both positive: decrease both', 'w2 more sensitive than w1', 'zero would mean: no effect here'], { tone: 'paper' }),
        },
      }, { hud: [['Most sensitive', 'w2']] }),
      S('Every weight gets one', 'IN NETWORKS', 'For a network, each weight on each connection has its own partial derivative of the loss. A layer with a (512, 512) weight matrix has 262,144 partial derivatives, one per entry, computed in one backward pass.', {
        ents: {
          c: null, d: null,
          n: net(-120, 0, [4, 5, 3], { title: 'each line: one weight', w: 300, h: 220, edgeHL: [[0, 1, 2]] }),
          m: card(200, 0, 'one weight, one partial', ['∂L/∂w for the highlighted line:', '"how much would the loss change', ' if only this weight moved?"'], { tone: 'amber' }),
        },
      }, { hud: [['Partials in this net', 35]] }),
    ],
    examples: [
      'Checking which input feature a simple linear model is most sensitive to by comparing partial derivatives of its output.',
      'Saliency maps for images, which show the partial derivative of a class score with respect to each pixel.',
      'Every optimiser step in PyTorch reads `param.grad`, which holds the partial derivatives for that parameter tensor.',
    ],
    code: { lang: 'python', title: 'partial derivatives numerically', src: `
def L(w1, w2):
    return (w1 - 2) ** 2 / 4 + (w2 - 1) ** 2

h = 1e-5
w1, w2 = 4.0, 2.0
dL_dw1 = (L(w1 + h, w2) - L(w1 - h, w2)) / (2 * h)   # move w1 only
dL_dw2 = (L(w1, w2 + h) - L(w1, w2 - h)) / (2 * h)   # move w2 only
print(round(dL_dw1, 4), round(dL_dw2, 4))           # 1.0 2.0`, caption: 'Nudge one input at a time and keep the other fixed.' },
    details: [
      'The symbol ∂ (a curly d) signals a partial derivative, to distinguish it from the ordinary derivative of a one-input function.',
      'Partial derivatives describe sensitivity at one point only. After a training step moves the weights, they change.',
      'Interactions between parameters show up as second derivatives (the Hessian matrix); most training methods avoid computing it because it is enormous.',
      'Computing every partial derivative numerically would need two loss evaluations per weight. Backpropagation gets them all for about the cost of one extra pass.',
    ],
    myths: [
      ['"A partial derivative ignores the other variables completely."', 'It holds them fixed at their current values. Different fixed values usually give a different partial derivative.'],
      ['"A large partial derivative means an important feature overall."', 'It means sensitivity at the current point. Importance in general needs more careful analysis.'],
    ],
    recap: ['A partial derivative changes one input and holds the rest fixed.', 'It measures the local sensitivity of the output to that input.', 'Training needs one partial derivative per weight.'],
    quiz: [
      Q('For L = 3a + b², what is ∂L/∂a?', ['3', '2b', '3 + 2b', 'a'], 0, 'Holding b fixed, b² is a constant whose derivative is 0, and the derivative of 3a is 3.'),
      Q('For L = 3a + b², what is ∂L/∂b at b = 4?', ['3', '4', '8', '16'], 2, 'Holding a fixed, the derivative of b² is 2b, which is 8 at b = 4.'),
      Q('∂L/∂w is close to zero for a weight. What does that mean right now?', ['The weight is zero', 'Small changes to that weight barely change the loss', 'The model has converged', 'The weight should be deleted'], 1, 'The partial derivative measures sensitivity; near zero means local changes have little effect on the loss.'),
    ],
    refs: ['d2l-calculus', 'mml-book', '3b1b-calculus'],
  },
  {
    id: 'p2-2-gradients', minutes: 13, level: 'Beginner',
    summary: 'The gradient collects all partial derivatives into one vector that points in the direction of steepest increase; its negative points steepest downhill.',
    keywords: ['gradient', 'nabla', 'steepest ascent', 'steepest descent', 'gradient vector', 'magnitude', 'contour', 'vanishing gradient', 'exploding gradient'],
    goals: ['Build the gradient vector from partial derivatives', 'Interpret its direction and length', 'See why the negative gradient goes downhill', 'Recognise vanishing and exploding gradients'],
    what: 'The **gradient** of a function L of many variables, written ∇L, is the vector of all its partial derivatives: `∇L = [∂L/∂w1, ∂L/∂w2, ..., ∂L/∂wn]`. At any point it points in the direction where L increases fastest, and its length tells how steep that increase is. The opposite direction, -∇L, is the direction of steepest decrease.',
    why: 'A model\'s gradient has one entry per parameter, often billions of entries, and every training step uses it. Monitoring gradient size also diagnoses training: gradients near zero (vanishing) stop learning, and huge gradients (exploding) make loss jump or become NaN.',
    analogy: 'Standing on a foggy hillside, you feel the ground with your feet. The gradient is the arrow pointing straight up the steepest slope from where you stand. To get down fastest, you walk the opposite way.',
    steps: [
      S('Stack the partials into a vector', 'VECTOR', 'At (4, 2) the partials were ∂L/∂w1 = 1 and ∂L/∂w2 = 2. The gradient is the vector [1, 2], drawn as an arrow starting at the current point.', {
        ents: {
          p: plot(-80, 0, { w: 380, h: 280, xr: [-2.5, 6.5], yr: [-1.8, 4.6], title: 'gradient at (4, 2)', xl: 'w1', yl: 'w2', items: { ...RINGS, g: vec([5, 4], { from: [4, 2], c: 'r', l: '∇L = [1, 2]' }), here: pt([4, 2], { c: 'o' }) } }),
          c: mx(260, 0, [[1], [2]], { title: '∇L(4, 2)', rowLabels: ['∂L/∂w1', '∂L/∂w2'] }),
        },
      }, { hud: [['|∇L|', '2.24']] }),
      S('It is perpendicular to the contours', 'DIRECTION', 'The gradient always crosses contour lines at right angles, because moving along a contour does not change L at all. The steepest way up is straight across the rings.', {
        ents: {
          c: null,
          p: plot(-40, 0, { w: 420, h: 290, xr: [-2.5, 6.5], yr: [-1.8, 4.6], title: 'gradients at several points', xl: 'w1', yl: 'w2', items: { ...RINGS, g1: vec([5, 4], { from: [4, 2], c: 'r' }), g2: vec([-0.6, 1], { from: [0, 1], c: 'r' }), g3: vec([2, -0.4], { from: [2, 0.2], c: 'r' }), g4: vec([3.6, 2.9], { from: [3, 2.2], c: 'r' }) } }),
        },
      }, { hud: [['Angle to contour', '90°']] }),
      S('Downhill is minus the gradient', 'DESCENT', 'Flip the arrow: -∇L = [-1, -2] points toward lower loss. Taking a small step that way from (4, 2) lowers the loss. Repeating the step is gradient descent.', {
        ents: {
          p: plot(-40, 0, { w: 420, h: 290, xr: [-2.5, 6.5], yr: [-1.8, 4.6], title: 'step against the gradient', xl: 'w1', yl: 'w2', items: { ...RINGS, g: vec([5, 4], { from: [4, 2], c: 's', l: '∇L' }), d: vec([3, 0], { from: [4, 2], c: 'g', l: '-∇L' }), s: pt([3.7, 1.4], { c: 'g', l: 'after a small step' }), here: pt([4, 2], { c: 'o' }) } }),
        },
      }, { hud: [['Loss before', '2.0'], ['After step', '0.88', 'good']] }),
      S('Length means steepness', 'MAGNITUDE', 'Far from the minimum the bowl is steep and gradients are long. Near the minimum they shrink toward zero. That is why training steps naturally get smaller as the model approaches a good solution.', {
        ents: {
          p: plot(-40, 0, { w: 420, h: 290, xr: [-2.5, 6.5], yr: [-1.8, 4.6], title: 'gradient length shrinks near the minimum', xl: 'w1', yl: 'w2', items: { ...RINGS, g1: vec([6.2, 4.4], { from: [5.5, 2.8], c: 'r', l: 'long' }), g2: vec([3.4, 2.1], { from: [3, 1.5], c: 'r' }), g3: vec([2.3, 1.25], { from: [2.2, 1.1], c: 'r', l: 'short' }) } }),
        },
      }, { hud: [['At minimum', '∇L = 0']] }),
      S('When gradients misbehave', 'HEALTH', 'In deep networks, gradients can shrink layer after layer until early layers barely learn (**vanishing**), or grow until updates blow up (**exploding**). Remedies include ReLU-style activations, residual connections, normalisation layers, careful initialisation and gradient clipping.', {
        ents: {
          p: null,
          a: bars(-170, 0, [{ l: 'layer 1', v: 0.002, vl: '0.002', c: 'r' }, { l: 'layer 4', v: 0.03 }, { l: 'layer 8', v: 0.2 }, { l: 'layer 12', v: 0.9 }], { title: 'vanishing: grad norm by layer', max: 1 }),
          b: plot(180, 0, { w: 260, h: 200, xr: [0, 100], yr: [0, 10], title: 'exploding: loss spikes', xl: 'step', items: { c: curve([[0, 8], [20, 5], [40, 3.6], [55, 3], [60, 9.6], [62, 2.9], [80, 2.4], [100, 2.1]], { c: 'r' }) } }),
        },
      }, { hud: [['Fixes', 'residuals, norm layers, clipping']] }),
    ],
    examples: [
      'Logging the global gradient norm during fine-tuning to spot instability before the loss diverges.',
      'Residual connections in transformers keep gradients flowing to early layers.',
      'Gradient clipping with a maximum norm of 1.0 is a common default in language model training scripts.',
    ],
    code: { lang: 'python', title: 'gradient and one descent step', src: `
import numpy as np

def loss(w):
    return (w[0] - 2) ** 2 / 4 + (w[1] - 1) ** 2

def grad(w):
    return np.array([(w[0] - 2) / 2, 2 * (w[1] - 1)])

w = np.array([4.0, 2.0])
g = grad(w)
print(g, np.linalg.norm(g))          # [1. 2.] 2.236
w_new = w - 0.3 * g                  # step against the gradient
print(loss(w), loss(w_new))          # 2.0 -> 0.8825`, caption: 'Subtracting a small multiple of the gradient lowers the loss.' },
    details: [
      'The gradient of a scalar loss with respect to a weight matrix has the same shape as the matrix, which is how frameworks store it next to each parameter.',
      'The gradient is only local information: it points steepest downhill from here, not toward the global minimum.',
      'For non-smooth points, frameworks use subgradients; in practice this is invisible to you.',
      '"Gradient" in deep learning almost always means the gradient of the loss with respect to the parameters, not the inputs.',
    ],
    myths: [
      ['"The negative gradient points straight to the minimum."', 'It points steepest downhill locally. On stretched bowls it zigzags, which is why optimisers add momentum and adaptive scaling.'],
      ['"A zero gradient means training succeeded."', 'It can also mean a saddle point, a dead activation or a bug that disconnected the parameters.'],
    ],
    recap: ['∇L lists every partial derivative.', 'It points steepest uphill; -∇L points steepest downhill.', 'Its length shows steepness, and its health shows whether training is stable.'],
    quiz: [
      Q('A function has ∂L/∂a = 3 and ∂L/∂b = -4. What is the gradient?', ['[3, 4]', '[3, -4]', '[-3, 4]', '7'], 1, 'The gradient lists the partial derivatives in order, keeping their signs.'),
      Q('In which direction should parameters move to reduce the loss fastest?', ['Along the gradient', 'Opposite the gradient', 'Perpendicular to it', 'At random'], 1, 'The gradient points toward steepest increase, so the negative gradient is steepest decrease.'),
      Q('Early layers of a deep network barely change during training. What is the likely issue?', ['Exploding gradients', 'Vanishing gradients', 'Too much data', 'Learning rate too high'], 1, 'If gradients shrink as they flow backward, the earliest layers receive almost no update.'),
    ],
    refs: ['d2l-calculus', 'dlbook-numerical', 'mml-book', '3b1b-calculus'],
  },
  {
    id: 'p2-2-chain-rule', minutes: 15, level: 'Intermediate',
    summary: 'The chain rule finds the derivative of functions nested inside each other by multiplying the derivatives of each step; backpropagation applies it through a whole network.',
    keywords: ['chain rule', 'composition', 'backpropagation', 'computational graph', 'autograd', 'local gradient', 'upstream gradient', 'automatic differentiation'],
    goals: ['Apply the chain rule to a composed function', 'Trace a computation graph forward and backward', 'Explain backpropagation as repeated chain rule', 'Use autograd to get gradients automatically'],
    what: 'If y depends on u, and u depends on x, then the **chain rule** says `dy/dx = dy/du × du/dx`. Each step contributes its own local derivative, and you multiply them along the path. A neural network is a long chain of such steps, and **backpropagation** applies the chain rule from the loss backward through every layer.',
    why: 'Without the chain rule there is no efficient way to get gradients for millions of parameters in a deep network. Automatic differentiation tools such as PyTorch autograd and JAX implement it for you, but knowing how it works explains vanishing gradients, why some operations break gradient flow, and how to read errors about tensors that do not require gradients.',
    analogy: 'Gears connected in a row: if gear B turns 3 times for every turn of gear A, and gear C turns 2 times for every turn of B, then C turns 6 times per turn of A. Rates multiply along the chain.',
    steps: [
      S('A composed function', 'COMPOSITION', 'Take x = 2, u = 3x + 1, y = u². The forward pass computes u = 7 and y = 49. We want dy/dx: how much y changes when x changes.', {
        ents: {
          x: blk(...xy(-260, 0), { w: 1.8, d: 1.8, h: 12, color: 'blue', label: 'x = 2' }),
          u: blk(...xy(-20, 0), { w: 1.8, d: 1.8, h: 12, color: 'yellow', label: 'u = 3x + 1 = 7' }),
          y: blk(...xy(230, 0), { w: 1.8, d: 1.8, h: 12, color: 'orange', label: 'y = u² = 49' }),
        },
        links: { a: ln('x', 'u', { label: '3x + 1' }), b: ln('u', 'y', { label: 'square' }) },
      }, { hud: [['Forward', 'x to u to y']], events: [pk('a', '2', { c: 'data' }), pk('b', '7', { c: 'data' })] }),
      S('Local derivatives', 'LOCAL', 'Each step only knows its own derivative. For u = 3x + 1, du/dx = 3. For y = u², dy/du = 2u = 14 at u = 7. These are the **local gradients**.', {
        ents: {
          l1: card(-140, -130, 'local: du/dx', ['= 3'], { tone: 'amber' }),
          l2: card(110, -130, 'local: dy/du', ['= 2u = 14'], { tone: 'amber' }),
        },
      }, { hud: [['du/dx', 3], ['dy/du', 14]] }),
      S('Multiply backward', 'BACKWARD', 'Start at y with dy/dy = 1. Passing back through the square multiplies by 14; passing back through 3x + 1 multiplies by 3. So dy/dx = 14 × 3 = 42. Check: y = (3x + 1)², so a tiny change of 0.001 in x changes y by about 0.042.', {
        ents: {
          r: card(-260, -130, 'dy/dx', ['= 1 x 14 x 3', { t: '= 42', b: 1, c: 'r' }], { tone: 'red' }),
        },
      }, { hud: [['dy/dx', 42]], events: [pk('b', '1 x 14', { c: 'fail', back: true }), pk('a', '14 x 3 = 42', { c: 'fail', back: true })] }),
      S('A network is a long chain', 'BACKPROP', 'In a network, input flows forward through layers to a loss. Backpropagation then sends the gradient backward: each layer receives the upstream gradient, multiplies by its local derivatives, keeps what it needs for its own weights, and passes the rest on. One backward pass gives every weight\'s gradient.', {
        ents: {
          x: null, u: null, y: null, l1: null, l2: null, r: null,
          i: blk(...xy(-320, 0), { w: 1.6, d: 1.6, h: 10, color: 'blue', label: 'input' }),
          h1: blk(...xy(-160, 0), { w: 1.8, d: 1.8, h: 14, color: 'purple', label: 'layer 1' }),
          h2: blk(...xy(0, 0), { w: 1.8, d: 1.8, h: 14, color: 'purple', label: 'layer 2' }),
          o: blk(...xy(160, 0), { w: 1.8, d: 1.8, h: 14, color: 'purple', label: 'output' }),
          l: blk(...xy(310, 0), { w: 1.6, d: 1.6, h: 10, color: 'red', label: 'loss' }),
        },
        links: { a: ln('i', 'h1'), b: ln('h1', 'h2'), c: ln('h2', 'o'), d: ln('o', 'l') },
      }, { hud: [['Passes per step', '1 forward + 1 backward']], events: [pk(['a', 'b', 'c', 'd'], 'forward', { c: 'data' }), pk(['a', 'b', 'c', 'd'], 'gradient', { c: 'fail', back: true })] }),
      S('Autograd does the bookkeeping', 'AUTOGRAD', 'Frameworks record every operation in a **computation graph** during the forward pass. Calling `loss.backward()` walks the graph in reverse applying the chain rule, and stores each parameter\'s gradient in `.grad`. You write the forward pass; gradients come for free.', {
        ents: {
          i: null, h1: null, h2: null, o: null, l: null,
          c: card(-150, 0, 'PyTorch', ['x = torch.tensor(2.0, requires_grad=True)', 'u = 3 * x + 1', 'y = u ** 2', 'y.backward()', { t: 'x.grad  ->  tensor(42.)', c: 'g', b: 1 }], { tone: 'paper' }),
          g: tbl(220, 0, ['node', 'grad'], [['y', '1'], ['u', '14'], ['x', '42']], { title: 'stored gradients', hl: { 2: 'g' } }),
        },
      }, { hud: [['Manual derivatives', 0, 'good']] }),
    ],
    examples: [
      'Every call to `loss.backward()` in PyTorch runs the chain rule through the whole model.',
      'Vanishing gradients happen because many local derivatives smaller than 1 are multiplied together along a long chain.',
      'Freezing layers during fine-tuning means telling autograd not to compute gradients for those parameters.',
    ],
    code: { lang: 'python', title: 'chain rule by hand and with autograd', src: `
import torch

# by hand
x = 2.0
u = 3 * x + 1            # 7
dy_du = 2 * u            # 14
du_dx = 3
print(dy_du * du_dx)     # 42.0

# with autograd
x = torch.tensor(2.0, requires_grad=True)
y = (3 * x + 1) ** 2
y.backward()
print(x.grad)            # tensor(42.)`, caption: 'Multiply local derivatives along the path, or let autograd do it.' },
    details: [
      'When a value feeds into several later operations, the gradients from each path are added together. This is the multivariable chain rule.',
      'Reverse-mode automatic differentiation (backpropagation) is efficient when there are many inputs (weights) and one output (the loss), which is exactly the training situation.',
      'Operations that are not differentiable or that convert tensors to plain Python numbers break the chain; gradients stop flowing past them.',
      'The forward pass must keep intermediate values in memory for the backward pass, which is why training uses much more memory than inference.',
    ],
    myths: [
      ['"Backpropagation is a different algorithm from calculus."', 'It is the chain rule applied systematically in reverse order, with clever reuse of intermediate results.'],
      ['"Autograd approximates gradients numerically."', 'It computes exact derivatives of the operations you used, up to floating point precision.'],
    ],
    recap: ['dy/dx = dy/du × du/dx: multiply local derivatives along the chain.', 'Backpropagation sends gradients from the loss back through every layer.', 'Autograd records the forward graph and applies the chain rule for you.'],
    quiz: [
      Q('If y = (2x)³, what is dy/dx at x = 1?', ['6', '12', '24', '8'], 2, 'Let u = 2x so y = u³. dy/du = 3u² = 12 at u = 2, du/dx = 2, so dy/dx = 24.'),
      Q('Why does training need more memory than inference?', ['Training uses bigger models', 'Intermediate values from the forward pass are kept for the backward pass', 'Gradients are strings', 'Inference skips the first layer'], 1, 'The chain rule needs the forward values at each step, so they are stored until the backward pass uses them.'),
      Q('Multiplying many local derivatives of about 0.5 together through 30 layers gives what?', ['A large number', 'A number close to zero', 'Exactly 0.5', 'Exactly 1'], 1, '0.5 to the power 30 is about one billionth, which is the vanishing gradient problem.'),
    ],
    refs: ['d2l-autograd', 'dlbook-numerical', '3b1b-calculus', 'mml-book'],
  },
  {
    id: 'p2-2-gradient-descent', minutes: 15, level: 'Beginner',
    summary: 'Gradient descent improves a model by repeatedly stepping its parameters a little in the direction that lowers the loss, using the gradient computed on data.',
    keywords: ['gradient descent', 'optimization', 'loss', 'update rule', 'stochastic gradient descent', 'mini-batch', 'convergence', 'local minimum', 'epoch'],
    goals: ['State the gradient descent update rule', 'Follow several steps on a simple loss', 'Compare full-batch, stochastic and mini-batch versions', 'Know the limits: local minima, saddle points, noise'],
    what: '**Gradient descent** is an iterative optimisation method. Starting from some parameters w, it repeats: compute the gradient of the loss, then update `w ← w - η ∇L(w)`, where η is the **learning rate**. Each step moves downhill a little. When the gradient is computed on a small random batch of data instead of all of it, the method is called **stochastic** or **mini-batch** gradient descent (SGD).',
    why: 'Almost every modern model, from linear regression to large language models, is trained with gradient descent or a variant such as Adam. Fine-tuning a model, training a classifier on embeddings, and learning rate tuning all depend on understanding what each step does.',
    analogy: 'Walking down a hill in thick fog: you cannot see the valley, but you can feel the slope under your feet. You take a step downhill, feel again, take another step. Eventually you reach low ground.',
    steps: [
      S('Start somewhere', 'START', 'Training begins with parameters set randomly or from a pretrained model. Here we start at x = 2.6 on the loss f(x) = 0.5 x², where the loss is 3.4 and the gradient is 2.6.', {
        ents: {
          p: plot(-60, 0, { w: 420, h: 290, xr: [-3, 3], yr: [-0.3, 4.2], title: 'loss f(x) = 0.5 x²', xl: 'parameter', items: { c: curve(fn(f2, -3, 3), { c: 'b' }), s: pt([2.6, 3.38], { c: 'o', l: 'start: loss 3.38' }) } }),
          r: card(260, 0, 'update rule', ['x_new = x - η * gradient', 'η (learning rate) = 0.3'], { tone: 'paper' }),
        },
      }, { hud: [['Step', 0], ['Loss', '3.38']] }),
      S('Step, recompute, repeat', 'ITERATE', 'Step 1: gradient 2.6, so x becomes 2.6 - 0.3 × 2.6 = 1.82. Step 2 starts from there with a smaller gradient. Each step lowers the loss, and steps shrink as the slope flattens.', {
        ents: {
          p: plot(-60, 0, { w: 420, h: 290, xr: [-3, 3], yr: [-0.3, 4.2], title: 'gradient descent, η = 0.3', xl: 'parameter', items: { c: curve(fn(f2, -3, 3), { c: 'b' }), path: curve(gdPath(2.6, 0.3, 1), { c: 'o', w: 1.4, dash: '3 2' }), d: pts(gdPath(2.6, 0.3, 1).map(([x, y]) => [x, y, 'o'])) } }),
        },
      }, { hud: [['Step', 1], ['Loss', '1.66']], events: [set({ p: { items: { c: curve(fn(f2, -3, 3), { c: 'b' }), path: curve(gdPath(2.6, 0.3, 4), { c: 'o', w: 1.4, dash: '3 2' }), d: pts(gdPath(2.6, 0.3, 4).map(([x, y]) => [x, y, 'o'])) } } }, { ms: 1200 }), set({ p: { items: { c: curve(fn(f2, -3, 3), { c: 'b' }), path: curve(gdPath(2.6, 0.3, 10), { c: 'o', w: 1.4, dash: '3 2' }), d: pts(gdPath(2.6, 0.3, 10).map(([x, y]) => [x, y, 'o'])) } } }, { ms: 1200 })] }),
      S('The loss curve', 'LOSS CURVE', 'Plotting loss against step number gives the familiar training curve: a fast drop at first, then a slow approach to a floor. Watching this curve is the first health check of any training run.', {
        ents: {
          r: null,
          p: plot(0, 0, { w: 440, h: 270, xr: [0, 10], yr: [0, 3.6], title: 'loss per step', xl: 'step', items: { c: curve(gdPath(2.6, 0.3, 10).map(([, y], i) => [i, y]), { c: 'o' }), d: pts(gdPath(2.6, 0.3, 10).map(([, y], i) => [i, y, 'o'])) } }),
        },
      }, { hud: [['Loss after 10 steps', '0.003', 'good']] }),
      S('Mini-batches: cheaper, noisier steps', 'SGD', 'With millions of training examples, computing the exact gradient on all of them for every step is too slow. **Mini-batch SGD** estimates the gradient from, say, 32 random examples. Each step is cheaper but noisier, so the path wobbles while still heading downhill. One full pass over the data is an **epoch**.', {
        ents: {
          p: plot(-140, 0, { w: 380, h: 280, xr: [-2.5, 6.5], yr: [-1.8, 4.6], title: 'full batch vs mini-batch', xl: 'w1', yl: 'w2', items: { ...RINGS, fb: curve([[5.5, 3.2], [4.6, 2.3], [3.8, 1.7], [3.1, 1.35], [2.6, 1.15], [2.2, 1.05]], { c: 'b', w: 2.2 }), mb: curve([[5.5, 3.2], [4.9, 2.1], [4.1, 2.4], [3.6, 1.3], [3.2, 1.7], [2.6, 0.8], [2.4, 1.3], [2.1, 0.9]], { c: 'o', w: 2.2 }), la: label([4.9, 3.0], 'full batch', { c: 'b' }), lb: label([4.4, 1.6], 'mini-batch', { c: 'o' }) } }),
          r: tbl(250, 0, ['variant', 'gradient from', 'per step'], [['batch GD', 'all data', 'slow, exact'], ['SGD', '1 example', 'fast, noisy'], ['mini-batch', '16 to 1024', 'the usual choice']], { title: 'variants', hl: { 2: 'g' } }),
        },
      }, { hud: [['Batch size', 32]] }),
      S('Where it can get stuck', 'LIMITS', 'On curvy losses, gradient descent may settle in a **local minimum** or slow down on a flat **saddle point**. In very high-dimensional networks, poor local minima turn out to be less of a problem than expected, while flat regions and badly chosen learning rates are common issues. Optimisers like momentum and Adam help.', {
        ents: {
          r: null,
          p: plot(0, 0, { w: 440, h: 280, xr: [-3, 3], yr: [-1.6, 2.6], title: 'a bumpy loss', xl: 'parameter', items: { c: curve(fn(x => 0.25 * x ** 4 - 1.2 * x ** 2 + 0.35 * x + 0.6, -2.7, 2.6, 80), { c: 'b' }), lm: pt([1.47, -0.31], { c: 'y', l: 'local minimum' }), gm: pt([-1.62, -1.39], { c: 'g', l: 'global minimum', anchor: 'end', lx: -8 }), s: pt([2.1, 0.91], { c: 'o', l: 'start here: ends at local' }) } }),
        },
      }, { hud: [['Guarantee', 'downhill, not best']] }),
    ],
    examples: [
      'Training logistic regression on embedding features with SGD in scikit-learn (`SGDClassifier`).',
      'Fine-tuning a language model with AdamW, a gradient descent variant with adaptive step sizes and weight decay.',
      'Plotting training and validation loss per step to decide when to stop training.',
    ],
    code: { lang: 'python', title: 'mini-batch gradient descent for linear regression', src: `
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(1000, 3))
true_w = np.array([2.0, -1.0, 0.5])
y = X @ true_w + rng.normal(scale=0.1, size=1000)

w, lr, batch = np.zeros(3), 0.1, 32
for epoch in range(5):
    idx = rng.permutation(len(X))
    for start in range(0, len(X), batch):
        b = idx[start:start + batch]
        err = X[b] @ w - y[b]
        grad = 2 * X[b].T @ err / len(b)     # gradient of mean squared error
        w -= lr * grad                       # the update rule
    print(epoch, np.round(w, 3))             # approaches [2, -1, 0.5]`, caption: 'Shuffle, take a batch, compute the gradient, step. Repeat.' },
    details: [
      'Momentum keeps a running average of past gradients, which smooths zigzags and speeds progress along gentle valleys.',
      'Adam and AdamW scale each parameter\'s step by an estimate of its gradient size, which makes them less sensitive to the learning rate. They are the default for transformers.',
      'Mini-batch noise is not only a cost: it can help escape sharp minima and may improve generalisation.',
      'Larger batches give less noisy gradients and better hardware use, but usually need a learning rate adjustment.',
    ],
    myths: [
      ['"Gradient descent finds the best possible model."', 'It finds a point where the loss stops decreasing. That may not be the global minimum, and the lowest training loss can still generalise poorly.'],
      ['"More steps always help."', 'After a point the model can overfit the training data. Validation loss tells you when to stop.'],
    ],
    recap: ['Update: w ← w - η ∇L(w), repeated many times.', 'Mini-batches make each step cheaper but noisier.', 'It goes downhill locally; optimisers like Adam improve it.'],
    quiz: [
      Q('w = 5, gradient = 4, learning rate = 0.5. What is the new w?', ['7', '3', '4.5', '1'], 1, 'Apply the update rule w - η × gradient: 5 - 0.5 × 4 = 5 - 2 = 3.'),
      Q('Why use mini-batches instead of the full dataset for each step?', ['They give exact gradients', 'Each step is much cheaper, so you can take many more steps', 'They avoid needing a loss', 'They remove the learning rate'], 1, 'A small batch gives a good enough gradient estimate at a fraction of the cost.'),
      Q('What is one epoch?', ['One gradient step', 'One full pass over the training data', 'One minute of training', 'One layer of the network'], 1, 'An epoch means every training example has been used once.'),
    ],
    refs: ['d2l-gd', 'dlbook-numerical', 'mml-book'],
  },
  {
    id: 'p2-2-learning-rate', minutes: 13, level: 'Beginner',
    summary: 'The learning rate sets the size of each gradient descent step: too small and training crawls, too large and it overshoots or diverges.',
    keywords: ['learning rate', 'step size', 'eta', 'divergence', 'oscillation', 'convergence', 'learning rate schedule', 'warmup', 'decay'],
    goals: ['Explain what the learning rate multiplies', 'Recognise too-small, good and too-large rates', 'Read loss curves to diagnose the rate', 'Know why schedules lower the rate over time'],
    what: 'The **learning rate**, written η (eta), is the number that multiplies the gradient in the update `w ← w - η ∇L`. It does not change the direction of a step, only its length. It is a **hyperparameter**: you choose it, the model does not learn it.',
    why: 'The learning rate is usually the single most important training setting. A bad value wastes GPU time or ruins a fine-tuning run in minutes. Knowing the signs of each failure lets you fix it quickly. This lesson covers the mathematical effect; Phase 5 covers schedules, warmup and practical tuning for deep networks.',
    analogy: 'Walking down into a valley blindfolded: tiny steps are safe but take forever, sensible steps get you down, and giant leaps fling you over the valley onto the opposite slope, possibly higher than where you started.',
    steps: [
      S('Too small: slow progress', 'TOO SMALL', 'With η = 0.05 on f(x) = 0.5 x², each step moves only 5% of the way toward the minimum. After 10 steps the parameter is still far from 0 and the loss has barely dropped.', {
        ents: {
          p: plot(-60, 0, { w: 420, h: 290, xr: [-3, 3], yr: [-0.3, 4.2], title: 'η = 0.05', xl: 'parameter', items: { c: curve(fn(f2, -3, 3), { c: 'b' }), path: curve(gdPath(2.6, 0.05, 10), { c: 'y', w: 1.4, dash: '3 2' }), d: pts(gdPath(2.6, 0.05, 10).map(([x, y]) => [x, y, 'y'])) } }),
          m: meter(260, 0, [{ l: 'loss after 10 steps', v: 0.36, vl: '1.21', c: 'y' }], { title: 'progress' }),
        },
      }, { hud: [['Verdict', 'too slow', 'warn']] }),
      S('About right: steady descent', 'GOOD', 'With η = 0.5, each step halves the distance to the minimum. The loss falls fast and smoothly and settles near zero within a few steps.', {
        ents: {
          p: plot(-60, 0, { w: 420, h: 290, xr: [-3, 3], yr: [-0.3, 4.2], title: 'η = 0.5', xl: 'parameter', items: { c: curve(fn(f2, -3, 3), { c: 'b' }), path: curve(gdPath(2.6, 0.5, 10), { c: 'g', w: 1.4, dash: '3 2' }), d: pts(gdPath(2.6, 0.5, 10).map(([x, y]) => [x, y, 'g'])) } }),
          m: meter(260, 0, [{ l: 'loss after 10 steps', v: 0.02, vl: '0.000003', c: 'g' }], { title: 'progress' }),
        },
      }, { hud: [['Verdict', 'good', 'good']] }),
      S('Too large: overshoot and bounce', 'OSCILLATE', 'With η = 1.8, each step jumps past the minimum to the other side. The parameter bounces back and forth, shrinking only slowly.', {
        ents: {
          p: plot(-60, 0, { w: 420, h: 290, xr: [-3, 3], yr: [-0.3, 4.2], title: 'η = 1.8', xl: 'parameter', items: { c: curve(fn(f2, -3, 3), { c: 'b' }), path: curve(gdPath(2.6, 1.8, 8), { c: 'o', w: 1.4 }), d: pts(gdPath(2.6, 1.8, 8).map(([x, y]) => [x, y, 'o'])) } }),
          m: meter(260, 0, [{ l: 'loss after 8 steps', v: 0.1, vl: '0.095', c: 'o' }], { title: 'progress' }),
        },
      }, { hud: [['Verdict', 'oscillating', 'warn']] }),
      S('Far too large: divergence', 'DIVERGE', 'With η = 2.2, each jump lands higher than the last, and the loss grows without limit. In real training this shows up as a loss that shoots up and turns into NaN (not a number).', {
        ents: {
          p: plot(-60, 0, { w: 420, h: 290, xr: [-6, 6], yr: [-0.5, 16], title: 'η = 2.2', xl: 'parameter', items: { c: curve(fn(f2, -6, 6), { c: 'b' }), path: curve(gdPath(2.6, 2.2, 4), { c: 'r', w: 1.4 }), d: pts(gdPath(2.6, 2.2, 4).map(([x, y]) => [x, y, 'r'])) } }),
          m: meter(260, 0, [{ l: 'loss after 4 steps', v: 1, vl: '14.5 and rising', c: 'r' }], { title: 'progress' }),
        },
      }, { hud: [['Verdict', 'diverging', 'bad']] }),
      S('Read the loss curve, then schedule', 'DIAGNOSE', 'The shape of the loss curve tells you which case you are in. In practice the rate is often changed during training: a short **warmup** from a small value, then **decay** to small steps for fine adjustment near the end.', {
        ents: {
          m: null,
          p: plot(-120, 0, { w: 340, h: 260, xr: [0, 50], yr: [0, 4], title: 'loss curves', xl: 'step', items: { s: curve(fn(t => 3.4 * Math.exp(-t / 60) + 0.2, 0, 50), { c: 'y' }), g: curve(fn(t => 3.2 * Math.exp(-t / 6) + 0.15, 0, 50), { c: 'g' }), o: curve(fn(t => 0.9 + 0.7 * Math.abs(Math.sin(t * 1.3)) * Math.exp(-t / 40), 0, 50, 100), { c: 'o' }), d: curve(fn(t => Math.min(3.9, 1 + 0.004 * t * t), 0, 50), { c: 'r' }), a: label([38, 2.55], 'too small', { c: 'y' }), b: label([38, 0.45], 'good', { c: 'g' }), c: label([10, 1.85], 'too large', { c: 'o' }), e: label([44, 3.7], 'diverges', { c: 'r' }) } }),
          sch: plot(200, 0, { w: 260, h: 200, xr: [0, 100], yr: [0, 1.05], title: 'warmup then cosine decay', xl: 'step', items: { c: curve(fn(t => (t < 10 ? t / 10 : 0.5 * (1 + Math.cos(Math.PI * (t - 10) / 90))), 0, 100, 80), { c: 'p' }) } }),
        },
      }, { hud: [['Typical fine-tuning LR', 'about 1e-5 to 1e-4 (Adam)']] }),
    ],
    examples: [
      'A fine-tuning run whose loss becomes NaN after a few hundred steps: lower the learning rate or add warmup.',
      'A learning rate range test: increase the rate each step and pick a value just below where the loss starts to rise.',
      'Using a smaller learning rate when fine-tuning a pretrained model than when training from scratch, to avoid wiping out what it already knows.',
    ],
    code: { lang: 'python', title: 'the same problem, four learning rates', src: `
def run(lr, x=2.6, steps=10):
    for _ in range(steps):
        x = x - lr * x            # gradient of 0.5 x^2 is x
    return 0.5 * x * x            # final loss

for lr in [0.05, 0.5, 1.8, 2.2]:
    print(lr, round(run(lr), 6))
# 0.05 -> 1.212   (slow)
# 0.5  -> 3e-06   (good)
# 1.8  -> 0.039   (bounced side to side on the way)
# 2.2  -> 129.6   (diverged)`, caption: 'On this bowl, any η above 2 diverges, because each step multiplies the distance by |1 - η|.' },
    details: [
      'For f(x) = 0.5 a x², gradient descent converges only if η < 2 / a. Steeper bowls (larger a) need smaller learning rates, which is why badly scaled features make training hard.',
      'Different parameter groups can have different learning rates, for example a higher rate for a newly added classification head than for the pretrained body.',
      'Typical starting points depend on the optimiser: plain SGD often uses values around 0.01 to 0.1, while Adam-style optimisers for transformers commonly use 1e-5 to 1e-3. Treat these as starting points to tune, not rules.',
      'Learning rate interacts with batch size: larger batches often tolerate or require larger rates.',
    ],
    myths: [
      ['"The best learning rate is a fixed universal number."', 'It depends on the model, optimiser, batch size and data. It must be tuned or taken from a well-tested recipe.'],
      ['"A NaN loss means the code is broken."', 'Often it means the learning rate is too high or there is no warmup; lowering it is the first thing to try.'],
    ],
    recap: ['η scales the step length, not its direction.', 'Too small crawls, too large bounces or diverges.', 'Read the loss curve and use warmup and decay schedules.'],
    quiz: [
      Q('The training loss jumps up and becomes NaN after a few steps. What do you try first?', ['Increase the learning rate', 'Lower the learning rate or add warmup', 'Add more layers', 'Remove the validation set'], 1, 'Exploding loss is the classic sign of steps that are too large.'),
      Q('The loss decreases very slowly but steadily for hours. What might help?', ['A larger learning rate', 'A smaller learning rate', 'Removing the optimiser', 'Shuffling less'], 0, 'Smooth but slow progress suggests the steps are small; a moderately larger rate may speed training.'),
      Q('Does the learning rate change the direction of the update?', ['Yes', 'No, only its length', 'Only for Adam', 'Only when negative'], 1, 'The direction comes from the gradient. η is a positive scalar that scales it.'),
    ],
    refs: ['d2l-gd', 'dlbook-numerical', 'mml-book'],
  },
];
