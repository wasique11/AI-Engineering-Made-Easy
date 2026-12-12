// Phase 4, section 2: Essential ML Algorithms
import { Q, S, area, bars, blk, card, curve, fn, gauss, heat, hl, label, line, ln, meter, mx, net, par, pk, plot, pt, pts, pulse, rng, set, stk, tbl, toks, vec, vl, xy } from '../../engine/kit.js';

const r2 = v => Math.round(v * 100) / 100;
const blob = (cx, cy, n, s, c, r) => Array.from({ length: n }, () => [r2(cx + gauss(r) * s), r2(cy + gauss(r) * s), c]);

// latency (s) vs prompt size (thousand tokens)
const LX = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4], LY = [0.9, 1.4, 1.8, 2.5, 2.8, 3.4, 3.9, 4.3];
const sig = z => 1 / (1 + Math.exp(-z));

// K-means: one real assignment and update step on three blobs
const KM = [...blob(2, 7, 14, 0.7, 's', rng(51)), ...blob(7.5, 7.5, 14, 0.7, 's', rng(52)), ...blob(5, 2.5, 14, 0.7, 's', rng(53))];
const C0 = [[2.5, 3.5], [4, 8.5], [8.5, 4]];
const nearest = (p, C) => C.reduce((bi, c, i) => ((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 < (p[0] - C[bi][0]) ** 2 + (p[1] - C[bi][1]) ** 2 ? i : bi), 0);
const assign = C => KM.map(p => nearest(p, C));
const update = (A) => [0, 1, 2].map(k => { const m = KM.filter((_, i) => A[i] === k); return [r2(m.reduce((s, p) => s + p[0], 0) / m.length), r2(m.reduce((s, p) => s + p[1], 0) / m.length)]; });
const A0 = assign(C0), C1 = update(A0), A1 = assign(C1), C2 = update(A1), A2 = assign(C2), C3 = update(A2);
const KC = ['b', 'o', 'g'];

// PCA on a correlated 2-D cloud, computed here so the numbers in the text match the picture
const PR = rng(61);
const PC = Array.from({ length: 70 }, () => { const a = gauss(PR) * 1.6, b = gauss(PR) * 0.45; return [r2(a * 0.8 - b * 0.6), r2(a * 0.6 + b * 0.8)]; });
const pmx = PC.reduce((s, p) => s + p[0], 0) / PC.length, pmy = PC.reduce((s, p) => s + p[1], 0) / PC.length;
const sxx = PC.reduce((s, p) => s + (p[0] - pmx) ** 2, 0) / (PC.length - 1), syy = PC.reduce((s, p) => s + (p[1] - pmy) ** 2, 0) / (PC.length - 1), sxy = PC.reduce((s, p) => s + (p[0] - pmx) * (p[1] - pmy), 0) / (PC.length - 1);
const tr = sxx + syy, det = sxx * syy - sxy * sxy, l1 = tr / 2 + Math.sqrt(tr * tr / 4 - det), l2 = tr / 2 - Math.sqrt(tr * tr / 4 - det);
const ev = (() => { const vx = sxy, vy = l1 - sxx, n = Math.hypot(vx, vy); return [vx / n, vy / n]; })();
const EVR1 = Math.round((l1 / (l1 + l2)) * 1000) / 10, EVR2 = Math.round((l2 / (l1 + l2)) * 1000) / 10;
const proj = PC.map(p => { const t = (p[0] - pmx) * ev[0] + (p[1] - pmy) * ev[1]; return [r2(pmx + t * ev[0]), r2(pmy + t * ev[1])]; });

export default [
  {
    id: 'p4-2-linear-regression', minutes: 13, level: 'Beginner',
    summary: 'Linear regression predicts a number as a weighted sum of input features plus a constant. It is fast, interpretable and a strong baseline for any numeric prediction.',
    keywords: ['linear regression', 'least squares', 'coefficients', 'intercept', 'residuals', 'mse', 'r squared', 'multiple regression', 'outliers'],
    goals: ['Write the linear regression equation', 'Explain least squares fitting', 'Interpret coefficients with several features', 'Recognise the effect of outliers and non-linearity'],
    what: '**Linear regression** models a target as y ≈ w1 x1 + w2 x2 + ... + b. The **coefficients** w say how much y changes per unit of each feature, and the **intercept** b is the prediction when all features are zero. **Ordinary least squares** picks the coefficients that minimise the mean squared error between predictions and actual values.',
    why: 'It is the first model to try for any numeric prediction: cost, latency, demand, time to resolve. It trains in milliseconds, its coefficients can be explained to non-specialists, and it is the yardstick that fancier models must beat. Many evaluation analyses, such as how answer length relates to rating, also use it.',
    analogy: 'A taxi fare: a fixed starting charge (intercept) plus a price per kilometre (coefficient). Linear regression works out both from past receipts.',
    steps: [
      S('Fit a line to the data', 'FIT', 'Eight requests to a model API: prompt size in thousands of tokens against latency in seconds. Least squares finds latency ≈ 0.99 x thousand tokens + 0.41, so a 5,000-token prompt is predicted to take about 5.3 seconds.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 270, xr: [0, 5.5], yr: [0, 6], title: 'latency vs prompt size', xl: 'thousand tokens', yl: 'seconds', items: { d: pts(LX.map((x, i) => [x, LY[i], 'b']), { r: 5 }), l: line([0, 0.41], [5.5, 5.83], { c: 'o' }), q: pts([[5, 5.34, 'g']], { r: 7 }), t: label([4.9, 5.75], '5k tokens -> 5.3 s', { c: 'g', anchor: 'end' }) } }),
        },
      }, { hud: [['w', 0.99], ['b', 0.41]] }),
      S('Least squares minimises squared residuals', 'LOSS', 'Each residual is actual minus predicted. Squaring makes them positive and penalises big misses more. Here the mean squared error is 0.004 and R² is 0.997: the line explains almost all the variation.', {
        ents: {
          p: plot(-120, 0, { w: 400, h: 260, xr: [0, 4.5], yr: [0, 5], title: 'residuals (vertical gaps)', xl: 'thousand tokens', items: { d: pts(LX.map((x, i) => [x, LY[i], 'b']), { r: 5 }), l: line([0, 0.41], [4.5, 4.85], { c: 'o' }), ...Object.fromEntries(LX.map((x, i) => ['r' + i, line([x, LY[i]], [x, r2(0.9857 * x + 0.4071)], { c: 'r' })])) } }),
          c: card(270, 0, 'fit quality', ['MSE = mean((y - pred)²) = 0.004', 'R² = 0.997', 'closed form or gradient descent'], { tone: 'paper' }),
        },
      }, { hud: [['MSE', '0.004', 'good']] }),
      S('Several features at once', 'MULTIPLE', 'With more features, each coefficient is the effect of that feature while the others are held fixed. Scale features first if you want to compare coefficient sizes, and remember a coefficient describes association in this data, not necessarily cause.', {
        ents: {
          p: null, c: null,
          t: tbl(0, 0, ['feature', 'coefficient', 'meaning'], [['prompt_k_tokens', '+0.95 s', 'per extra thousand prompt tokens'], ['output_k_tokens', '+18.0 s', 'per extra thousand generated tokens'], ['uses_tools', '+1.20 s', 'if a tool call happens'], ['intercept', '0.35 s', 'baseline overhead']], { title: 'example: latency model with 3 features', hl: { 1: 'o' } }),
        },
      }, { hud: [['Biggest driver', 'output tokens', 'warn']] }),
      S('Outliers pull the line', 'OUTLIERS', 'Squared error makes one extreme point very influential. A single 8-second request caused by a network retry tilts the slope from 0.99 to 1.27. Investigate outliers, and consider robust losses (Huber) or modelling the logarithm of the target.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 480, h: 270, xr: [0, 4.5], yr: [0, 9], title: 'one outlier changes the fit', xl: 'thousand tokens', items: { d: pts([...LX.map((x, i) => [x, LY[i], 'b']), [3, 8, 'r']], { r: 5 }), a: line([0, 0.41], [4.5, 4.85], { c: 'g', dash: '5 4' }), b: line([0, 0.27], [4.5, 5.97], { c: 'r' }), la: label([4.4, 4.4], 'without outlier', { c: 'g', anchor: 'end' }), lb: label([4.4, 6.5], 'with outlier', { c: 'r', anchor: 'end' }) } }),
        },
      }, { hud: [['Slope', '0.99 -> 1.27', 'bad']] }),
      S('When a line is not enough', 'LIMITS', 'Linear regression assumes the relationship is roughly linear. Curves can still be captured by adding transformed features such as x² or log(x); interactions and thresholds are better handled by trees or boosting. Always plot residuals: a pattern in them means the model is missing structure.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 260, xr: [0, 10], yr: [-3, 3], title: 'residuals with a curved pattern = missing structure', xl: 'prediction', items: { d: pts(Array.from({ length: 24 }, (_, i) => { const x = 0.4 + i * 0.4; return [r2(x), r2(0.12 * (x - 5) ** 2 - 1.2 + Math.sin(i * 2.1) * 0.25), 'p']; }), { r: 4.5 }), z: hl(0, { c: 'k' }) } }),
        },
      }, { hud: [['Fix', 'add features or use a non-linear model']] }),
    ],
    examples: [
      'Estimating the monthly LLM bill from expected users, messages per user and average tokens per message.',
      'Modelling evaluation score against context length to see how much quality drops per extra thousand tokens.',
      'A baseline delivery-time predictor that a gradient boosting model must clearly beat before replacing it.',
    ],
    code: { lang: 'python', title: 'fitting and reading a linear model', src: `
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score

X = np.array([[0.5], [1], [1.5], [2], [2.5], [3], [3.5], [4]])   # thousand tokens
y = np.array([0.9, 1.4, 1.8, 2.5, 2.8, 3.4, 3.9, 4.3])          # seconds

m = LinearRegression().fit(X, y)
print(round(m.coef_[0], 2), round(m.intercept_, 2))   # 0.99 0.41
pred = m.predict(X)
print(round(mean_squared_error(y, pred), 4), round(r2_score(y, pred), 3))   # 0.0041 0.997
print(m.predict([[5]]).round(2))                      # [5.34]`, caption: 'Report the error on held-out data too; here the fit is shown on training points for clarity.' },
    details: [
      'Ridge and Lasso add regularisation to linear regression to handle many or correlated features (see the regularisation lesson).',
      'Coefficients of correlated features become unstable: the model can trade weight between them with little change in error.',
      'Extrapolating far beyond the training range is risky; the line keeps going even where the real relationship changes.',
      'statsmodels reports standard errors and confidence intervals for coefficients when you need inference rather than prediction.',
    ],
    myths: [
      ['"A big coefficient means an important feature."', 'Coefficient size depends on feature units. Compare standardised coefficients or use validation-based importance.'],
      ['"Linear regression can only fit straight lines."', 'It is linear in its coefficients. With transformed features such as x² or log(x) it fits curves.'],
    ],
    recap: ['Prediction = weighted sum of features + intercept.', 'Least squares minimises squared residuals.', 'Watch outliers, plot residuals and use it as a baseline.'],
    quiz: [
      Q('A model is latency = 0.99 x k_tokens + 0.41. What is the prediction for 2,000 tokens?', ['2.39 s', '1.40 s', '2.00 s', '0.99 s'], 0, '0.99 x 2 + 0.41 = 2.39 seconds: the slope times the input plus the intercept.'),
      Q('Why can one outlier change a least-squares fit a lot?', ['It adds a feature', 'Squaring makes large residuals dominate the loss', 'It changes the units', 'It removes the intercept'], 1, 'A residual of 4 contributes 16 to the squared loss, so the line moves to reduce it.'),
    ],
    refs: ['sklearn-linear', 'islp', 'google-mlcc'],
  },
  {
    id: 'p4-2-logistic-regression', minutes: 13, level: 'Beginner',
    summary: 'Logistic regression predicts the probability of a class by passing a weighted sum of features through the sigmoid function. It is the standard, interpretable baseline for classification.',
    keywords: ['logistic regression', 'sigmoid', 'probability', 'log odds', 'decision threshold', 'log loss', 'cross-entropy', 'softmax', 'classification'],
    goals: ['Compute a probability with the sigmoid function', 'Explain the decision threshold', 'Read log loss for right and wrong predictions', 'Extend to many classes with softmax'],
    what: '**Logistic regression** computes a score z = w·x + b, then converts it to a probability with the **sigmoid** σ(z) = 1 / (1 + e^-z). The output is the probability of the positive class. Training minimises **log loss** (binary cross-entropy). For several classes, the **softmax** function generalises the sigmoid.',
    why: 'Many AI product decisions are yes or no: escalate this conversation, flag this message, show this answer. Logistic regression gives calibrated-ish probabilities you can threshold, trains instantly, and its weights explain which features push towards each class. A logistic regression on top of embeddings is a strong, cheap text classifier.',
    analogy: 'A dimmer switch rather than an on/off switch: evidence turns the brightness up or down smoothly between 0 and 1, and you decide what level counts as "on".',
    steps: [
      S('From score to probability', 'SIGMOID', 'The sigmoid squashes any score into the range 0 to 1. A score of 0 gives 0.5; large positive scores approach 1; large negative ones approach 0.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 260, xr: [-6, 6], yr: [0, 1], title: 'sigmoid(z) = 1 / (1 + e^-z)', xl: 'score z', yl: 'probability', items: { c: curve(fn(sig, -6, 6, 80), { c: 'b' }), h: hl(0.5, { c: 's' }), m: pts([[0, 0.5, 'o']], { r: 6 }), a: label([0.3, 0.42], 'z = 0 -> 0.5', { c: 'o', anchor: 'start' }) } }),
        },
      }, { hud: [['Output range', '0 to 1']] }),
      S('A worked example', 'EXAMPLE', 'A spam model uses one feature, the number of links: z = -2 + 1.2 x links. An email with 3 links scores z = 1.6, and sigmoid(1.6) = 0.83, so the model says 83% spam.', {
        ents: {
          p: plot(-120, 0, { w: 380, h: 250, xr: [0, 6], yr: [0, 1], title: 'P(spam) vs number of links', xl: 'links', items: { c: curve(fn(x => sig(-2 + 1.2 * x), 0, 6, 60), { c: 'b' }), q: pts([[3, 0.83, 'o']], { r: 7 }), a: label([3.2, 0.74], '3 links -> 0.83', { c: 'o', anchor: 'start' }) } }),
          c: card(270, 0, 'calculation', ['z = -2 + 1.2 x 3 = 1.6', 'p = 1 / (1 + e^-1.6)', { t: '  = 0.83', c: 'o', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['P(spam)', 0.83]] }),
      S('Threshold into a decision', 'THRESHOLD', 'To act, compare the probability with a threshold. At 0.5 the boundary is where z = 0: links = 2/1.2 ≈ 1.67, so 2 or more links means spam. Raising the threshold flags fewer emails with more confidence; lowering it catches more spam but more false alarms.', {
        ents: {
          c: null,
          p: plot(0, 0, { w: 480, h: 260, xr: [0, 6], yr: [0, 1], title: 'two thresholds', xl: 'links', items: { c: curve(fn(x => sig(-2 + 1.2 * x), 0, 6, 60), { c: 'b' }), t1: hl(0.5, { c: 'g' }), t2: hl(0.9, { c: 'r' }), b1: vl(1.67, { c: 'g' }), b2: vl(3.5, { c: 'r' }), a: label([0.2, 0.55], 'threshold 0.5 -> boundary at 1.67 links', { c: 'g', anchor: 'start' }), b: label([0.2, 0.95], 'threshold 0.9 -> boundary at 3.5 links', { c: 'r', anchor: 'start' }) } }),
        },
      }, { hud: [['Threshold', 'a business choice']] }),
      S('Log loss rewards confident correct answers', 'LOG LOSS', 'Log loss for a positive example is -ln(p). Predicting 0.83 for a real spam email costs 0.18. Predicting 0.05 for it costs 3.0. Confident wrong predictions are punished hardest, which pushes the model towards honest probabilities.', {
        ents: {
          p: plot(-120, 0, { w: 380, h: 250, xr: [0.01, 1], yr: [0, 4.6], title: 'loss when the true label is 1', xl: 'predicted p', items: { c: curve(fn(p => -Math.log(p), 0.01, 1, 80), { c: 'r' }), a: pts([[0.83, 0.18, 'g'], [0.05, 3, 'r']], { r: 6 }), la: label([0.8, 0.6], 'p = 0.83: 0.18', { c: 'g', anchor: 'end' }), lb: label([0.1, 3.3], 'p = 0.05: 3.0', { c: 'r', anchor: 'start' }) } }),
          c: card(270, 0, 'binary cross-entropy', ['loss = -[y ln p + (1 - y) ln(1 - p)]', 'averaged over examples'], { tone: 'paper' }),
        },
      }, { hud: [['Penalty', 'grows sharply when wrong', 'warn']] }),
      S('More than two classes: softmax', 'SOFTMAX', 'For several classes, compute one score per class and apply softmax, which turns scores into probabilities that sum to 1. Scores 2.0, 1.0 and 0.1 for billing, technical and account become 0.66, 0.24 and 0.10.', {
        ents: {
          p: null, c: null,
          s: bars(-180, 0, [{ l: 'billing', v: 2, vl: '2.0' }, { l: 'technical', v: 1, vl: '1.0' }, { l: 'account', v: 0.1, vl: '0.1' }], { title: 'scores', max: 2.2 }),
          q: bars(200, 0, [{ l: 'billing', v: 0.66, vl: '0.66', c: 'g', hl: true }, { l: 'technical', v: 0.24, vl: '0.24' }, { l: 'account', v: 0.1, vl: '0.10' }], { title: 'softmax probabilities', max: 1 }),
        },
        links: { l: ln('s', 'q', { label: 'softmax' }) },
      }, { hud: [['Sum', '1.00']] }),
    ],
    examples: [
      'Predicting whether a chatbot conversation will need a human, using features such as sentiment, turn count and intent.',
      'A logistic regression on sentence embeddings that flags off-topic questions for a customer support bot.',
      'Estimating the probability that a lead converts, then contacting those above a threshold chosen for team capacity.',
    ],
    code: { lang: 'python', title: 'probabilities, thresholds and log loss', src: `
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss

X = np.array([[0], [1], [1], [2], [3], [3], [4], [5]])      # number of links
y = np.array([0, 0, 1, 0, 1, 1, 1, 1])                       # spam?

clf = LogisticRegression().fit(X, y)
p = clf.predict_proba([[3]])[0, 1]
print(round(p, 2))                                          # probability of spam for 3 links

preds = (clf.predict_proba(X)[:, 1] >= 0.7).astype(int)     # custom threshold
print(preds, round(log_loss(y, clf.predict_proba(X)), 3))

z = np.array([2.0, 1.0, 0.1])
print((np.exp(z) / np.exp(z).sum()).round(2))              # [0.66 0.24 0.1 ]`, caption: 'predict uses a 0.5 threshold; use predict_proba to choose your own.' },
    details: [
      'Coefficients are in log-odds: a weight of 1.2 means each extra link multiplies the odds of spam by e^1.2, about 3.3.',
      'scikit-learn applies L2 regularisation by default (parameter C); smaller C means stronger regularisation.',
      'Logistic regression draws a linear boundary. Non-linear patterns need feature engineering, kernels or tree models.',
      'Check calibration with a reliability plot if you use the probabilities directly, for example to decide when to defer to a human.',
    ],
    myths: [
      ['"Logistic regression is a regression model, so it predicts numbers."', 'Despite the name it is a classifier; it predicts a probability of class membership.'],
      ['"0.5 is the correct threshold."', 'It is only a default. The right threshold depends on the costs of false positives and false negatives.'],
    ],
    recap: ['Score = weighted sum; sigmoid turns it into a probability.', 'A threshold turns probability into a decision.', 'Log loss trains honest probabilities; softmax handles many classes.'],
    quiz: [
      Q('What probability does the sigmoid give for a score of 0?', ['0', '0.5', '1', '0.73'], 1, 'sigmoid(0) = 1 / (1 + e^0) = 1/2, the point of maximum uncertainty.'),
      Q('Lowering the threshold from 0.5 to 0.3 for flagging fraud will usually:', ['Flag fewer cases', 'Flag more cases, catching more fraud but with more false alarms', 'Change the model weights', 'Have no effect'], 1, 'More examples clear the lower bar, increasing recall at the cost of precision.'),
      Q('Which prediction for a true positive has the highest log loss?', ['p = 0.95', 'p = 0.6', 'p = 0.5', 'p = 0.02'], 3, 'Loss is -ln(p), which grows sharply as p approaches 0 for a true positive.'),
    ],
    refs: ['sklearn-linear', 'google-ml-classification', 'islp'],
  },
  {
    id: 'p4-2-decision-trees', minutes: 13, level: 'Beginner',
    summary: 'A decision tree predicts by asking a sequence of yes or no questions about features, splitting data to make each group as pure as possible. Trees are easy to read but overfit when grown too deep.',
    keywords: ['decision tree', 'split', 'gini impurity', 'entropy', 'information gain', 'leaf', 'max depth', 'pruning', 'interpretability'],
    goals: ['Trace a prediction through a tree', 'Compute Gini impurity and the gain of a split', 'Explain how depth controls overfitting', 'Read a tree as human rules'],
    what: 'A **decision tree** is a flowchart of feature tests. Each internal **node** splits the data on one feature and threshold; each **leaf** holds a prediction (the majority class or the average value). Training chooses, at each node, the split that most reduces **impurity**, commonly measured with **Gini impurity** or **entropy**.',
    why: 'Trees handle mixed feature types, need no scaling, capture interactions and thresholds naturally, and can be printed as rules that business people can check. They are also the building blocks of random forests and gradient boosting, the strongest classic models for tabular data.',
    analogy: 'The game "twenty questions": each question is chosen to split the remaining possibilities as cleanly as possible, until the answer is clear.',
    steps: [
      S('A tree is a series of questions', 'STRUCTURE', 'To decide whether a ticket needs escalation, the tree first asks about the customer plan. Enterprise tickets all escalated in the training data, so that branch is already a leaf. Other tickets get a second question about sentiment: a non-enterprise ticket with negative sentiment follows the branches to the "escalate" leaf.', {
        ents: {
          r: card(0, -150, 'plan = enterprise?', ['10 tickets: 6 escalate, 4 not'], { tone: 'paper' }),
          a: card(-240, 0, 'yes: leaf', ['5 tickets: 5 escalate, 0 not', { t: 'predict: escalate', b: 1 }], { tone: 'red' }),
          b: card(220, 0, 'no: sentiment < -0.3?', ['5 tickets: 1 escalate, 4 not'], { tone: 'amber' }),
          a1: card(110, 140, 'leaf: 1 ticket', [{ t: 'escalate', c: 'r', b: 1 }], { tone: 'red' }),
          a2: card(330, 140, 'leaf: 4 tickets', [{ t: 'no escalation', b: 1 }], { tone: 'blue' }),
        },
        links: { ra: ln('r', 'a', { label: 'yes' }), rb: ln('r', 'b', { label: 'no' }), x1: ln('b', 'a1', { label: 'yes' }), x2: ln('b', 'a2', { label: 'no' }) },
      }, { hud: [['Depth', 2]], events: [pk('rb', 'self-serve', { c: 'request' }), pk('x1', 'negative', { c: 'fail' })] }),
      S('Measuring purity: Gini', 'GINI', 'Gini impurity is 1 minus the sum of squared class shares. The root has 6 escalations out of 10: 1 - (0.6² + 0.4²) = 0.48. A pure node, all one class, scores 0.', {
        ents: {
          r: null, a: null, b: null, a1: null, a2: null,
          g: bars(-200, 0, [{ l: 'escalate', v: 6, vl: '6' }, { l: 'not', v: 4, vl: '4', c: 's' }], { title: 'root node: 10 tickets', max: 10 }),
          c: card(220, 0, 'Gini impurity', ['1 - (0.6² + 0.4²)', '= 1 - (0.36 + 0.16)', { t: '= 0.48', c: 'o', b: 1 }, 'pure node -> 0', 'two classes, 50/50 -> 0.5'], { tone: 'paper' }),
        },
      }, { hud: [['Root Gini', 0.48]] }),
      S('Choose the split with most gain', 'GAIN', 'Splitting on plan gives a left node of 5 escalations (Gini 0) and a right node of 1 escalation and 4 not (Gini 1 - (0.2² + 0.8²) = 0.32). The weighted impurity is 0.5 x 0 + 0.5 x 0.32 = 0.16, a gain of 0.48 - 0.16 = 0.32. The tree tries every feature and threshold and keeps the best.', {
        ents: {
          g: null, c: null,
          l: bars(-260, 0, [{ l: 'esc', v: 5, vl: '5' }, { l: 'not', v: 0, vl: '0', c: 's' }], { title: 'left: Gini 0', max: 5 }),
          rr: bars(0, 0, [{ l: 'esc', v: 1, vl: '1' }, { l: 'not', v: 4, vl: '4', c: 's' }], { title: 'right: Gini 0.32', max: 5 }),
          k: card(270, 0, 'gain of this split', ['weighted = 0.5 x 0 + 0.5 x 0.32', '         = 0.16', { t: 'gain = 0.48 - 0.16 = 0.32', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Gain', 0.32, 'good']] }),
      S('Depth controls overfitting', 'DEPTH', 'Grown without limits, a tree keeps splitting until every leaf is pure, carving out boxes around individual noisy examples. Limiting depth or requiring a minimum number of samples per leaf keeps the boundary simpler and generalises better.', {
        ents: {
          l: null, rr: null, k: null,
          a: plot(-220, 0, { w: 320, h: 240, xr: [0, 10], yr: [0, 10], title: 'depth 2: simple boxes', ticks: false, items: { r1: { k: 'rect', from: [0, 0], to: [5, 10], c: 'b', fo: 0.12 }, r2: { k: 'rect', from: [5, 0], to: [10, 4.5], c: 'b', fo: 0.12 }, r3: { k: 'rect', from: [5, 4.5], to: [10, 10], c: 'o', fo: 0.15 }, d: pts([...blob(2.5, 5, 14, 1.4, 'b', rng(71)), ...blob(7.5, 7.5, 12, 1.1, 'o', rng(72)), [3, 8, 'o'], [8, 2, 'o']], { r: 4 }) } }),
          b: plot(220, 0, { w: 320, h: 240, xr: [0, 10], yr: [0, 10], title: 'unlimited depth: boxes around noise', ticks: false, items: { r1: { k: 'rect', from: [0, 0], to: [5, 10], c: 'b', fo: 0.12 }, r2: { k: 'rect', from: [5, 0], to: [10, 4.5], c: 'b', fo: 0.12 }, r3: { k: 'rect', from: [5, 4.5], to: [10, 10], c: 'o', fo: 0.15 }, n1: { k: 'rect', from: [2.6, 7.6], to: [3.4, 8.4], c: 'o', fo: 0.5 }, n2: { k: 'rect', from: [7.6, 1.6], to: [8.4, 2.4], c: 'o', fo: 0.5 }, d: pts([...blob(2.5, 5, 14, 1.4, 'b', rng(71)), ...blob(7.5, 7.5, 12, 1.1, 'o', rng(72)), [3, 8, 'o'], [8, 2, 'o']], { r: 4 }) } }),
        },
      }, { hud: [['Remedy', 'max_depth, min_samples_leaf']] }),
      S('Trees as readable rules', 'RULES', 'A shallow tree can be exported as plain rules and reviewed by domain experts, which is valuable where decisions must be explained. Deep trees lose that benefit, and single trees are unstable: small data changes can produce a quite different tree.', {
        ents: {
          a: null, b: null,
          c: card(0, 0, 'export_text(tree)', ['|--- plan_enterprise <= 0.5', '|   |--- sentiment <= -0.3', '|   |   |--- class: escalate', '|   |--- sentiment >  -0.3', '|   |   |--- class: no_escalation', '|--- plan_enterprise >  0.5', '|   |--- class: escalate'], { tone: 'paper' }),
        },
      }, { hud: [['Explainable', 'when shallow', 'good']] }),
    ],
    examples: [
      'A shallow tree that routes support tickets with rules the operations team can audit.',
      'Discovering that churn risk jumps for customers with fewer than 3 logins in their first week.',
      'Using a tree as a quick, readable baseline before training a gradient boosting model.',
    ],
    code: { lang: 'python', title: 'train and print a decision tree', src: `
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text

X, y = load_iris(return_X_y=True, as_frame=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, random_state=0)

for depth in [2, None]:
    t = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(Xtr, ytr)
    print(depth, t.get_depth(), round(t.score(Xtr, ytr), 3), round(t.score(Xte, yte), 3))

small = DecisionTreeClassifier(max_depth=2, random_state=0).fit(Xtr, ytr)
print(export_text(small, feature_names=list(X.columns)))`, caption: 'Compare training and test accuracy for a limited and an unlimited tree.' },
    details: [
      'Entropy (information gain) and Gini usually choose very similar splits; Gini is slightly cheaper to compute.',
      'Regression trees use variance reduction (or squared error) instead of Gini and predict the mean of each leaf.',
      'Trees split on one feature at a time, so diagonal boundaries need many small steps.',
      'Cost-complexity pruning (`ccp_alpha` in scikit-learn) grows a full tree and then removes branches that add little.',
    ],
    myths: [
      ['"Decision trees need scaled features."', 'They only compare a feature with thresholds, so scaling does not change the splits.'],
      ['"A tree\'s first split is the most important cause."', 'It is the split that reduced impurity most in this sample; with correlated features the choice can be arbitrary.'],
    ],
    recap: ['Trees predict by following feature tests to a leaf.', 'Splits minimise impurity such as Gini.', 'Limit depth to avoid overfitting; shallow trees read as rules.'],
    quiz: [
      Q('What is the Gini impurity of a node with 5 examples of one class and 5 of another?', ['0', '0.25', '0.5', '1'], 2, '1 - (0.5² + 0.5²) = 1 - 0.5 = 0.5, the maximum for two classes.'),
      Q('A tree reaches 100% training accuracy and 70% test accuracy. What helps most?', ['Deeper tree', 'Limiting depth or minimum samples per leaf', 'Scaling features', 'More classes'], 1, 'The tree has memorised noise; constraining its growth improves generalisation.'),
    ],
    refs: ['sklearn-tree', 'islp', 'esl'],
  },
  {
    id: 'p4-2-random-forests', minutes: 12, level: 'Intermediate',
    summary: 'A random forest trains many decision trees on random samples of rows and features and averages their votes. Averaging many unstable trees gives a stable, accurate model that needs little tuning.',
    keywords: ['random forest', 'ensemble', 'bagging', 'bootstrap', 'feature subsampling', 'majority vote', 'out-of-bag', 'feature importance', 'variance reduction'],
    goals: ['Explain bagging and bootstrap samples', 'Describe why feature subsampling decorrelates trees', 'Compute a majority vote', 'Use out-of-bag error and importance carefully'],
    what: 'A **random forest** is an **ensemble** of decision trees. Each tree is trained on a **bootstrap sample** (rows drawn with replacement) and considers only a random subset of features at each split. For classification the forest takes a **majority vote**; for regression it averages predictions.',
    why: 'Single trees overfit and change a lot with small data changes. Averaging many diverse trees cancels much of that noise. Random forests are robust defaults for tabular problems such as risk scoring, routing and quality prediction, work well with little tuning and provide built-in validation through out-of-bag samples.',
    analogy: 'Asking a large crowd to estimate the number of sweets in a jar. Individual guesses are noisy, but the average is often remarkably close, especially if people judged independently.',
    steps: [
      S('Bootstrap samples', 'BAGGING', 'Each tree gets its own random sample of the training rows, drawn with replacement and the same size as the original. On average each sample contains about 63% of the distinct rows; the rest are "out of bag" for that tree.', {
        ents: {
          d: stk(...xy(-320, 0), ['', '', '', '', ''], { label: 'training data: 10,000 rows', colors: ['blue', 'blue', 'blue', 'blue', 'blue'] }),
          s1: stk(...xy(20, -120), ['', '', ''], { label: 'sample 1', colors: ['yellow', 'yellow', 'yellow'] }),
          s2: stk(...xy(20, 0), ['', '', ''], { label: 'sample 2', colors: ['green', 'green', 'green'] }),
          s3: stk(...xy(20, 120), ['', '', ''], { label: 'sample 3', colors: ['purple', 'purple', 'purple'] }),
        },
        links: { a: ln('d', 's1'), b: ln('d', 's2'), c: ln('d', 's3') },
      }, { hud: [['Distinct rows per sample', '~63%']], events: [par(pk('a', 'draw', { c: 'data' }), pk('b', 'draw', { c: 'data' }), pk('c', 'draw', { c: 'data' }))] }),
      S('Random features at each split', 'DECORRELATE', 'If every tree could use every feature, they would all split on the same strong feature first and make similar mistakes. Considering only a random subset (often the square root of the feature count for classification) forces trees to differ, and averaging different errors cancels them.', {
        ents: {
          d: null, s1: null, s2: null, s3: null,
          f: mx(0, 0, [['plan', 'logins', '-', '-', 'tenure', '-'], ['-', 'logins', 'tickets', '-', '-', 'region'], ['plan', '-', '-', 'seats', '-', 'region']], { title: 'features considered at one split', rowLabels: ['tree 1', 'tree 2', 'tree 3'], cell: 70, cellH: 34, fs: 10, hl: { '0,0': 'b', '0,1': 'b', '0,4': 'b', '1,1': 'g', '1,2': 'g', '1,5': 'g', '2,0': 'p', '2,3': 'p', '2,5': 'p' } }),
        },
      }, { hud: [['Features per split', '3 of 6']] }),
      S('Vote or average', 'VOTE', 'For a new customer, five trees vote: churn, stay, churn, churn, stay. The forest predicts churn with 3 of 5 votes, and the vote share (0.6) serves as a probability-like score.', {
        ents: {
          f: null,
          t: tbl(-150, 0, ['tree', 'vote'], [['1', 'churn'], ['2', 'stay'], ['3', 'churn'], ['4', 'churn'], ['5', 'stay']], { title: 'votes', cellC: { '0,1': 'r', '2,1': 'r', '3,1': 'r' } }),
          r: card(220, 0, 'forest output', [{ t: 'churn: 3 / 5 = 0.6', c: 'r', b: 1 }, 'stay:  2 / 5 = 0.4', 'prediction: churn'], { tone: 'paper' }),
        },
      }, { hud: [['Prediction', 'churn (0.6)']] }),
      S('More trees, steadier results', 'TREES', 'Test error drops quickly as trees are added and then levels off. Extra trees never cause overfitting by themselves; they only cost more time and memory. A few hundred trees is a common choice.', {
        ents: {
          t: null, r: null,
          p: plot(0, 0, { w: 480, h: 260, xr: [1, 300], yr: [0.1, 0.32], title: 'test error vs number of trees (illustrative)', xl: 'trees', items: { c: curve(fn(n => 0.13 + 0.17 / Math.sqrt(n), 1, 300, 80), { c: 'g' }), s: pts([[1, 0.3, 'r']], { r: 6 }), a: label([12, 0.29], 'one tree', { c: 'r', anchor: 'start' }) } }),
        },
      }, { hud: [['Typical', '200 to 500 trees']] }),
      S('Out-of-bag error and importance', 'OOB', 'Each row is out of bag for about a third of the trees, so those trees can predict it as if it were unseen. Averaging gives an **out-of-bag** estimate of error without a separate validation set. Impurity-based feature importance is quick but biased towards many-valued features; permutation importance on validation data is more reliable.', {
        ents: {
          p: null,
          b: bars(0, 0, [{ l: 'logins_30d', v: 0.34, vl: '0.34', c: 'g' }, { l: 'tenure', v: 0.22, vl: '0.22' }, { l: 'tickets_30d', v: 0.18, vl: '0.18' }, { l: 'plan', v: 0.09, vl: '0.09' }, { l: 'user_id', v: 0.17, vl: '0.17 (suspicious)', c: 'r' }], { title: 'impurity importance (example)', max: 0.4 }),
        },
      }, { hud: [['OOB score', 'free validation'], ['user_id importance', 'red flag', 'warn']] }),
    ],
    examples: [
      'Scoring which support conversations are likely to receive a low satisfaction rating, using conversation features.',
      'A fraud baseline that combines transaction amount, merchant type, time and device features with little tuning.',
      'Ranking which documents are likely outdated, using age, edit frequency and link structure as features.',
    ],
    code: { lang: 'python', title: 'random forest with out-of-bag score', src: `
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=5000, n_features=12, n_informative=5, random_state=0)
Xtr, Xte, ytr, yte = train_test_split(X, y, random_state=0)

rf = RandomForestClassifier(n_estimators=300, max_features="sqrt",
                            oob_score=True, n_jobs=-1, random_state=0).fit(Xtr, ytr)
print("OOB accuracy:", round(rf.oob_score_, 3))
print("test accuracy:", round(rf.score(Xte, yte), 3))

imp = permutation_importance(rf, Xte, yte, n_repeats=5, random_state=0)
print(imp.importances_mean.round(3))`, caption: 'The OOB score and the test score should be close; a big gap deserves investigation.' },
    details: [
      'The probability that a given row is never drawn in n draws with replacement is (1 - 1/n)^n, which approaches 1/e ≈ 0.37 for large n.',
      'Random forests rarely need more than tuning `max_features`, `min_samples_leaf` and the number of trees.',
      'Forests cannot extrapolate beyond the range of the training targets in regression; predictions stay within seen values.',
      'They are slower and larger than single trees at inference; for strict latency budgets, consider fewer, shallower trees or boosting.',
    ],
    myths: [
      ['"Adding more trees causes overfitting."', 'More trees only reduce variance of the average; overfitting is controlled by tree depth and leaf size.'],
      ['"Feature importance shows causes."', 'It shows what the model used. Correlated and ID-like features can look important without any causal role.'],
    ],
    recap: ['Bagging trains trees on bootstrap samples.', 'Random feature subsets make trees diverse; votes are averaged.', 'Use OOB error for free validation and permutation importance for insight.'],
    quiz: [
      Q('Seven trees vote: 4 say "fraud", 3 say "legit". What does the forest predict?', ['legit', 'fraud', 'undecided', 'both'], 1, 'The majority of votes (4 of 7) wins, with a vote share of about 0.57.'),
      Q('Why does a random forest consider only a subset of features at each split?', ['To save memory', 'To make trees less correlated so averaging cancels more errors', 'Because trees cannot use all features', 'To speed up prediction only'], 1, 'Diverse trees make different mistakes, and averaging diverse mistakes reduces error.'),
    ],
    refs: ['sklearn-ensemble', 'breiman-rf', 'sklearn-inspection'],
  },
  {
    id: 'p4-2-gradient-boosting', minutes: 14, level: 'Intermediate',
    summary: 'Gradient boosting builds an ensemble of small trees one after another, each correcting the remaining errors of the ones before. Libraries such as XGBoost, LightGBM and CatBoost make it the strongest default for tabular data.',
    keywords: ['gradient boosting', 'boosting', 'residuals', 'weak learners', 'learning rate', 'shrinkage', 'early stopping', 'xgboost', 'lightgbm', 'catboost'],
    goals: ['Explain how boosting fits residuals step by step', 'Work through two boosting rounds by hand', 'Tune learning rate, number of trees and depth with early stopping', 'Choose boosting versus forests versus neural networks for tabular data'],
    what: '**Boosting** combines many **weak learners**, usually shallow trees, sequentially. **Gradient boosting** starts with a simple prediction, computes the errors (for squared loss, the **residuals**), fits a small tree to them, and adds a scaled version of that tree to the model. Each round moves predictions a little further in the direction that reduces the loss: the negative **gradient**.',
    why: 'On structured, tabular data such as transactions, customer records and usage logs, gradient boosted trees usually match or beat neural networks with far less tuning and compute. In AI systems they power risk scores, ranking features, routing decisions and quality predictors that sit next to LLMs.',
    analogy: 'Golf: the first shot gets you near the hole; each following putt corrects the remaining distance. Many small corrections land the ball, as long as no single putt overshoots.',
    steps: [
      S('Start simple, then fix the errors', 'IDEA', 'Two training examples have targets 10 and 4. The first prediction is their mean, 7, leaving residuals +3 and -3. The next tree is trained to predict those residuals, not the original targets.', {
        ents: {
          t: tbl(0, 0, ['example', 'target', 'prediction', 'residual'], [['A', '10', '7', '+3'], ['B', '4', '7', '-3']], { title: 'round 0: predict the mean', cellC: { '0,3': 'g', '1,3': 'r' } }),
        },
      }, { hud: [['Round', 0], ['Prediction', 'mean = 7']] }),
      S('Add a shrunken tree', 'ROUND 1', 'Tree 1 predicts +3 for A and -3 for B. With a learning rate of 0.5, we add half of that: A becomes 7 + 1.5 = 8.5 and B becomes 7 - 1.5 = 5.5. The new residuals are +1.5 and -1.5.', {
        ents: {
          t: tbl(0, 0, ['example', 'target', 'prediction', 'residual'], [['A', '10', '7 + 0.5 x 3 = 8.5', '+1.5'], ['B', '4', '7 - 0.5 x 3 = 5.5', '-1.5']], { title: 'round 1 (learning rate 0.5)', cellC: { '0,3': 'g', '1,3': 'r' } }),
        },
      }, { hud: [['Round', 1], ['Error left', '50%']] }),
      S('Repeat: errors shrink', 'ROUNDS', 'Tree 2 fits the new residuals and the predictions move to 9.25 and 4.75. Each round halves the remaining error here. Real problems have thousands of examples and the trees capture patterns shared across them.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 480, h: 260, xr: [0, 6], yr: [3, 11], title: 'predictions approach the targets', xl: 'boosting round', items: { ta: hl(10, { c: 'g' }), tb: hl(4, { c: 'r' }), a: curve([[0, 7], [1, 8.5], [2, 9.25], [3, 9.63], [4, 9.81], [5, 9.91], [6, 9.95]], { c: 'g' }), b: curve([[0, 7], [1, 5.5], [2, 4.75], [3, 4.38], [4, 4.19], [5, 4.09], [6, 4.05]], { c: 'r' }), pa: pts([[0, 7, 'g'], [1, 8.5, 'g'], [2, 9.25, 'g'], [0, 7, 'r'], [1, 5.5, 'r'], [2, 4.75, 'r']], { r: 5 }), la: label([5.9, 10.4], 'target A = 10', { c: 'g', anchor: 'end' }), lb: label([5.9, 3.5], 'target B = 4', { c: 'r', anchor: 'end' }) } }),
        },
      }, { hud: [['Round 2', '9.25 and 4.75']] }),
      S('Stop before it overfits', 'EARLY STOP', 'Training error keeps falling as trees are added, but validation error eventually turns up. **Early stopping** watches the validation score and stops when it has not improved for a set number of rounds. A smaller learning rate needs more trees but usually generalises better.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 260, xr: [0, 1000], yr: [0, 0.5], title: 'loss vs number of trees (illustrative)', xl: 'trees', items: { a: curve(fn(n => 0.05 + 0.4 * Math.exp(-n / 150), 0, 1000, 60), { c: 'b' }), b: curve(fn(n => 0.18 + 0.27 * Math.exp(-n / 140) + 0.00012 * Math.max(0, n - 420), 0, 1000, 60), { c: 'o' }), s: vl(420, { c: 'g' }), la: label([900, 0.08], 'train', { c: 'b' }), lb: label([900, 0.27], 'validation', { c: 'o' }), lc: label([440, 0.45], 'stop here', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Best trees', '~420']] }),
      S('The tabular workhorse', 'LIBRARIES', 'XGBoost, LightGBM and CatBoost add regularisation, fast histogram-based splits, missing value handling and categorical support. Key settings are learning rate, number of trees (with early stopping), tree depth or leaves, and row and column subsampling.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['setting', 'typical start', 'effect'], [['learning_rate', '0.05', 'smaller = more trees, smoother'], ['n_estimators', '2,000 + early stopping', 'stop on validation'], ['max_depth / num_leaves', '6 / 31', 'tree complexity'], ['subsample, colsample', '0.8', 'randomness, less overfitting']], { title: 'common boosting settings' }),
        },
      }, { hud: [['Default for tabular data', 'boosted trees', 'good']] }),
    ],
    examples: [
      'Predicting the probability that an LLM answer will receive negative feedback from features such as retrieval score, answer length and topic.',
      'Learning-to-rank models that reorder search results before passing the top ones to an LLM.',
      'Credit risk and fraud models in finance, where boosted trees are a long-standing standard.',
    ],
    code: { lang: 'python', title: 'gradient boosting with early stopping', src: `
from sklearn.datasets import make_classification
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=20_000, n_features=20, n_informative=8, random_state=0)
Xtr, Xte, ytr, yte = train_test_split(X, y, random_state=0)

gb = HistGradientBoostingClassifier(
    learning_rate=0.05, max_iter=2000, max_leaf_nodes=31,
    early_stopping=True, validation_fraction=0.1, n_iter_no_change=50,
    random_state=0,
).fit(Xtr, ytr)

print("trees used:", gb.n_iter_)
print("test accuracy:", round(gb.score(Xte, yte), 3))`, caption: 'scikit-learn\'s histogram boosting follows the same ideas as LightGBM; XGBoost and LightGBM offer similar parameters.' },
    details: [
      'For losses other than squared error, each tree fits the negative gradient of the loss (pseudo-residuals); that is where the name comes from.',
      'Boosting reduces bias by adding capacity step by step, whereas random forests mainly reduce variance by averaging.',
      'Boosted models are sensitive to label noise and leakage because later trees chase every remaining error.',
      'SHAP values are widely used to explain individual predictions of tree ensembles.',
    ],
    myths: [
      ['"Deep learning beats boosting on every dataset."', 'On typical tabular business data, tuned boosted trees remain very hard to beat and are far cheaper to train.'],
      ['"A bigger learning rate just trains faster."', 'It also overshoots and overfits sooner. Small learning rates with early stopping usually generalise better.'],
    ],
    recap: ['Boosting adds small trees sequentially, each fitting remaining errors.', 'Learning rate shrinks each step; early stopping picks the number of trees.', 'Boosted trees are the default strong model for tabular data.'],
    quiz: [
      Q('Target 10, current prediction 8, learning rate 0.1, and the new tree predicts the residual exactly. What is the new prediction?', ['10', '8.2', '8.1', '9'], 1, 'The residual is 2; adding 0.1 x 2 = 0.2 gives 8.2.'),
      Q('Validation loss starts rising while training loss keeps falling. What should you do?', ['Add more trees', 'Stop at the validation minimum (early stopping)', 'Raise the learning rate', 'Remove the validation set'], 1, 'The model has started to overfit; keep the number of trees where validation loss was lowest.'),
    ],
    refs: ['sklearn-ensemble', 'xgboost-docs', 'lightgbm-docs', 'friedman-gbm'],
  },
  {
    id: 'p4-2-k-nearest-neighbors-knn', minutes: 12, level: 'Beginner',
    summary: 'K-nearest neighbours predicts by finding the k most similar training examples and taking their majority label or average value. It has no training step, depends on a good distance measure, and is the idea behind vector search.',
    keywords: ['k-nearest neighbors', 'knn', 'distance', 'euclidean', 'cosine', 'majority vote', 'choice of k', 'feature scaling', 'vector search'],
    goals: ['Classify a point by hand with KNN', 'Explain how k changes the result', 'Explain why scaling and distance choice matter', 'Connect KNN to embedding search in RAG'],
    what: '**K-nearest neighbours (KNN)** stores the training data. To predict for a new point, it computes the **distance** to every stored example, picks the **k** closest, and returns their majority class (classification) or mean value (regression). It is a **lazy** learner: all the work happens at prediction time.',
    why: 'KNN is simple, works with any similarity measure, and adapts instantly when you add examples. Its core operation, finding the nearest vectors to a query, is exactly what vector databases do in retrieval-augmented generation, and few-shot example selection for prompts often uses KNN over embeddings.',
    analogy: 'To guess the price of a flat, look at the few most similar flats that sold recently and take their average price.',
    steps: [
      S('Measure distances', 'DISTANCE', 'A query point at (2, 3) is compared with five labelled points. Euclidean distances: B (3, 3) is 1.00 away, A (1, 2) 1.41, C (2, 5) 2.00, D (4, 4) 2.24 and E (0, 0) 3.61.', {
        ents: {
          p: plot(-120, 0, { w: 380, h: 280, xr: [-0.5, 5], yr: [-0.5, 5.5], title: 'query and labelled points', items: { d: pts([[1, 2, 'b'], [3, 3, 'b'], [2, 5, 'o'], [4, 4, 'o'], [0, 0, 'o']], { r: 6 }), q: pts([[2, 3, 'g']], { r: 8 }), la: label([0.8, 1.6], 'A'), lb: label([3.2, 2.6], 'B'), lc: label([2.3, 5.1], 'C'), ld: label([4.2, 3.6], 'D'), le: label([0.3, 0.1], 'E'), lq: label([2.15, 3.35], 'query', { c: 'g', anchor: 'start' }) } }),
          t: tbl(270, 0, ['point', 'class', 'distance'], [['B', 'blue', '1.00'], ['A', 'blue', '1.41'], ['C', 'orange', '2.00'], ['D', 'orange', '2.24'], ['E', 'orange', '3.61']], { title: 'sorted by distance' }),
        },
      }, { hud: [['Metric', 'Euclidean']] }),
      S('Vote among the k nearest', 'VOTE', 'With k = 3 the nearest are B, A and C: two blue, one orange, so the prediction is blue. The neighbours do all the work; nothing was learned in advance.', {
        ents: {
          t: tbl(270, 0, ['point', 'class', 'distance'], [['B', 'blue', '1.00'], ['A', 'blue', '1.41'], ['C', 'orange', '2.00'], ['D', 'orange', '2.24'], ['E', 'orange', '3.61']], { title: 'k = 3', hl: { 0: 'b', 1: 'b', 2: 'o' }, rowA: { 3: 0.35, 4: 0.35 } }),
        },
      }, { hud: [['k = 3', 'blue (2 vs 1)', 'good']] }),
      S('k changes the answer', 'CHOOSE K', 'With k = 5 every point votes: two blue, three orange, so the prediction flips to orange. Small k follows local detail and noise; large k smooths towards the overall majority. Choose k with validation data, and use an odd k for two classes to avoid ties.', {
        ents: {
          t: tbl(270, 0, ['point', 'class', 'distance'], [['B', 'blue', '1.00'], ['A', 'blue', '1.41'], ['C', 'orange', '2.00'], ['D', 'orange', '2.24'], ['E', 'orange', '3.61']], { title: 'k = 5', hl: { 0: 'b', 1: 'b', 2: 'o', 3: 'o', 4: 'o' } }),
        },
      }, { hud: [['k = 5', 'orange (3 vs 2)', 'warn']] }),
      S('Scale features first', 'SCALE', 'Distances add up differences across features. If income is in dollars and age in years, income differences swamp everything else and the "nearest" neighbours are just people with similar income. Standardise features, or use embeddings designed for a similarity measure.', {
        ents: {
          p: null, t: null,
          a: card(-230, 0, 'unscaled distance', ['income diff 5,000, age diff 30', 'sqrt(5000² + 30²) = 5000.1', { t: 'age has no influence', c: 'r' }], { tone: 'red' }),
          b: card(230, 0, 'standardised distance', ['income diff 0.2 sd, age diff 2.0 sd', 'sqrt(0.2² + 2.0²) = 2.01', { t: 'age now dominates, as it should', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Scaling', 'required', 'warn']] }),
      S('KNN over embeddings is vector search', 'RAG', 'Embed documents once; embed each question; return the k chunks with the highest cosine similarity. That is KNN. Vector databases use approximate nearest-neighbour indexes (such as HNSW) so search stays fast across millions of vectors.', {
        ents: {
          a: null, b: null,
          q: card(-300, 0, 'question', ['"How do I rotate an API key?"'], { tone: 'blue' }),
          i: blk(...xy(-30, 0), { w: 2.6, d: 2.6, h: 16, color: 'purple', label: 'ANN index (HNSW)', icon: 'search' }),
          r: tbl(280, 0, ['chunk', 'cosine'], [['keys/rotate.md #2', '0.89'], ['keys/create.md #1', '0.81'], ['security/faq.md #4', '0.77']], { title: 'top k = 3' }),
        },
        links: { a: ln('q', 'i', { label: 'embed' }), b: ln('i', 'r') },
      }, { hud: [['k', 3], ['Search', 'approximate, fast']], events: [pk('a', 'vector', { c: 'token' }), pk('b', 'top 3', { c: 'ok' })] }),
    ],
    examples: [
      'Retrieving the five most similar past tickets with their resolutions to show an agent.',
      'Choosing few-shot examples for a prompt by picking the labelled examples nearest to the new input.',
      'Recommending products similar to the one a customer is viewing using embedding neighbours.',
    ],
    code: { lang: 'python', title: 'KNN by hand and with scikit-learn', src: `
import numpy as np
from sklearn.neighbors import KNeighborsClassifier

X = np.array([[1, 2], [3, 3], [2, 5], [4, 4], [0, 0]])
y = np.array(["blue", "blue", "orange", "orange", "orange"])
q = np.array([2, 3])

d = np.linalg.norm(X - q, axis=1)
print(d.round(2))                      # [1.41 1.   2.   2.24 3.61]

for k in (3, 5):
    knn = KNeighborsClassifier(n_neighbors=k).fit(X, y)
    print(k, knn.predict([q])[0])       # 3 blue, 5 orange`, caption: 'Always wrap KNN with a scaler in a pipeline when features have different units.' },
    details: [
      'Prediction cost grows with the size of the training set, which is why large-scale systems use approximate indexes.',
      'Weighted KNN gives closer neighbours more say, for example weighting by 1/distance.',
      'In very high dimensions, distances between random points become similar, so meaningful embeddings matter more than raw features.',
      'Cosine similarity on normalised vectors ranks neighbours the same way as Euclidean distance on those normalised vectors.',
    ],
    myths: [
      ['"KNN has no hyperparameters."', 'k, the distance metric, weighting and feature scaling all strongly affect results.'],
      ['"KNN is too simple to be useful."', 'Nearest-neighbour search over good embeddings is at the heart of semantic search and RAG.'],
    ],
    recap: ['KNN predicts from the k closest stored examples.', 'k and the distance measure change results; scale features.', 'Vector search is KNN over embeddings, made fast by ANN indexes.'],
    quiz: [
      Q('With k = 3, neighbours are labelled spam, not spam, spam. What is the prediction?', ['not spam', 'spam', 'tie', 'none'], 1, 'Two of the three nearest neighbours are spam, so the majority vote is spam.'),
      Q('Why must features be scaled for KNN?', ['To save memory', 'Features with large units would dominate the distance', 'KNN requires integers', 'For faster training'], 1, 'Distances add raw differences, so a feature measured in thousands drowns one measured in single digits.'),
      Q('Which component of a RAG system performs nearest-neighbour search?', ['The tokenizer', 'The vector index used for retrieval', 'The LLM sampler', 'The prompt template'], 1, 'Retrieval finds the stored chunk vectors closest to the query vector, which is KNN.'),
    ],
    refs: ['sklearn-neighbors', 'islp', 'pgvector'],
  },
  {
    id: 'p4-2-support-vector-machines-svm', minutes: 13, level: 'Intermediate',
    summary: 'A support vector machine finds the boundary that separates classes with the widest possible margin. Soft margins tolerate some errors, and kernels let it draw curved boundaries.',
    keywords: ['support vector machine', 'svm', 'margin', 'support vectors', 'hinge loss', 'soft margin', 'c parameter', 'kernel trick', 'rbf kernel'],
    goals: ['Explain the maximum-margin idea', 'Identify support vectors', 'Describe how C trades margin width for training errors', 'Explain how a kernel makes non-linear data separable'],
    what: 'A **support vector machine (SVM)** is a classifier that chooses the separating boundary (a hyperplane) with the largest **margin**: the distance to the nearest training points of each class. Those nearest points are the **support vectors**; only they define the boundary. A **soft margin**, controlled by the parameter **C**, allows some points inside the margin. **Kernels** compute similarities as if the data were mapped into a higher-dimensional space, giving curved boundaries.',
    why: 'SVMs were a leading method for text classification and other high-dimensional problems before deep learning, and linear SVMs on TF-IDF or embedding features remain fast, strong baselines. The margin and kernel ideas also appear throughout machine learning, including in how we think about robustness and similarity.',
    analogy: 'Drawing a road between two villages so that it is as far as possible from the nearest house on each side. Only the houses closest to the road matter for where it goes.',
    steps: [
      S('Many lines separate, one is widest', 'MARGIN', 'Several lines split these two classes perfectly. The SVM picks the one with the widest empty corridor between the classes, because a wide margin tends to generalise better to new points.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 280, xr: [0, 10], yr: [0, 10], title: 'maximum-margin boundary', items: { d: pts([[2, 2, 'b'], [3, 4, 'b'], [1.2, 3.2, 'b'], [4.5, 2.5, 'b'], [1.5, 5, 'b'], [6, 7, 'o'], [6, 9, 'o'], [7.5, 5.5, 'o'], [7.5, 8.5, 'o'], [8.5, 7.8, 'o']], { r: 5.5 }), b: line([0, 10], [10, 0], { c: 'k' }), m1: line([0, 7], [7, 0], { c: 's', dash: '4 4' }), m2: line([3, 10], [10, 3], { c: 's', dash: '4 4' }), x1: line([2, 10], [9, 0], { c: 'r', dash: '2 4' }) } }),
        },
      }, { hud: [['Margin', 'maximised', 'good']] }),
      S('Support vectors define it', 'SUPPORT VECTORS', 'Only the points touching the margin edges, the support vectors, determine the boundary. Moving any other point (without crossing the margin) changes nothing. That makes the model compact: it stores only the support vectors.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 280, xr: [0, 10], yr: [0, 10], title: 'circled: support vectors', items: { d: pts([[2, 2, 'b'], [3, 4, 'b'], [1.2, 3.2, 'b'], [4.5, 2.5, 'b'], [1.5, 5, 'b'], [6, 7, 'o'], [6, 9, 'o'], [7.5, 5.5, 'o'], [7.5, 8.5, 'o'], [8.5, 7.8, 'o']], { r: 5.5 }), sv: pts([[3, 4, 'g'], [4.5, 2.5, 'g'], [6, 7, 'g'], [7.5, 5.5, 'g']], { r: 9 }), b: line([0, 10], [10, 0], { c: 'k' }), m1: line([0, 7], [7, 0], { c: 's', dash: '4 4' }), m2: line([3, 10], [10, 3], { c: 's', dash: '4 4' }) } }),
        },
      }, { hud: [['Points that matter', 4]] }),
      S('Soft margin and C', 'SOFT MARGIN', 'Real data overlaps. The soft margin lets some points violate the margin at a cost. A large C punishes violations heavily, giving a narrow margin that bends around noisy points; a small C accepts some errors for a wider, more robust margin.', {
        ents: {
          p: null,
          a: card(-230, 0, 'small C (e.g. 0.1)', ['wide margin', 'some training points misclassified', { t: 'often generalises better', c: 'g' }], { tone: 'green' }),
          b: card(230, 0, 'large C (e.g. 100)', ['narrow margin', 'fits training points tightly', { t: 'risk of overfitting noise', c: 'r' }], { tone: 'red' }),
        },
      }, { hud: [['Tune C', 'on validation']] }),
      S('The kernel trick', 'KERNEL', 'On a line, class A sits in the middle (-1, 0, 1) and class B on both sides (±2.5, ±3). No single cut separates them. Adding the feature x² lifts the points: now A has x² ≤ 1 and B has x² ≥ 6.25, and a flat line at x² = 3 separates them. Kernels achieve this kind of mapping implicitly.', {
        ents: {
          a: null, b: null,
          l: plot(-220, 0, { w: 320, h: 220, xr: [-3.5, 3.5], yr: [-1, 1], title: '1-D: not separable', ticks: true, gy: 2, items: { d: pts([[-1, 0, 'b'], [0, 0, 'b'], [1, 0, 'b'], [-3, 0, 'o'], [-2.5, 0, 'o'], [2.5, 0, 'o'], [3, 0, 'o']], { r: 6 }) } }),
          r: plot(220, 0, { w: 320, h: 220, xr: [-3.5, 3.5], yr: [-0.5, 10], title: 'add x²: separable', items: { c: curve(fn(x => x * x, -3.2, 3.2, 40), { c: 's' }), d: pts([[-1, 1, 'b'], [0, 0, 'b'], [1, 1, 'b'], [-3, 9, 'o'], [-2.5, 6.25, 'o'], [2.5, 6.25, 'o'], [3, 9, 'o']], { r: 6 }), b: hl(3, { c: 'g' }) } }),
        },
        links: { m: ln('l', 'r', { label: 'x -> (x, x²)' }) },
      }, { hud: [['Kernel', 'implicit feature map']] }),
      S('Using SVMs today', 'PRACTICE', 'Linear SVMs are fast on large sparse text features. Kernel SVMs (such as RBF) work well on small and medium datasets but scale poorly beyond tens of thousands of examples. Always scale features, and tune C and the kernel width (gamma) with cross-validation.', {
        ents: {
          l: null, r: null,
          t: tbl(0, 0, ['variant', 'good for', 'watch out'], [['LinearSVC', 'text, embeddings, many features', 'no probabilities by default'], ['SVC(kernel="rbf")', 'small/medium non-linear data', 'training time grows fast with n'], ['both', '', 'scale features; tune C (and gamma)']], { title: 'choosing an SVM' }),
        },
      }, { hud: [['Scale features', 'always', 'warn']] }),
    ],
    examples: [
      'A linear SVM on TF-IDF features as a quick, strong baseline for classifying support tickets.',
      'An RBF-kernel SVM for a small dataset of sensor readings with a curved class boundary.',
      'One-class SVMs for anomaly detection when only normal examples are available.',
    ],
    code: { lang: 'python', title: 'linear and RBF SVMs', src: `
from sklearn.datasets import make_moons
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = make_moons(n_samples=600, noise=0.25, random_state=0)   # curved classes

for kernel in ["linear", "rbf"]:
    model = make_pipeline(StandardScaler(), SVC(kernel=kernel, C=1.0))
    print(kernel, cross_val_score(model, X, y, cv=5).mean().round(3))
# the RBF kernel fits the curved boundary much better than a straight line`, caption: 'Wrap the SVM with a scaler so every fold is scaled using its own training data.' },
    details: [
      'SVMs minimise hinge loss plus a penalty on weight size; logistic regression minimises log loss. Their linear boundaries are often similar.',
      'Use `SVC(probability=True)` or calibration wrappers if you need probabilities; raw SVM scores are distances, not probabilities.',
      'The RBF kernel similarity is exp(-gamma x distance²). Large gamma makes the boundary wiggle around individual points.',
      'For very large datasets, linear models trained with stochastic gradient descent (`SGDClassifier` with hinge loss) approximate a linear SVM efficiently.',
    ],
    myths: [
      ['"SVMs are obsolete."', 'They are less fashionable, but linear SVMs remain competitive on sparse, high-dimensional features and are cheap to run.'],
      ['"The kernel trick computes the high-dimensional features."', 'It never builds them; it only computes the similarities those features would produce, which is what makes it efficient.'],
    ],
    recap: ['SVMs maximise the margin between classes.', 'Support vectors alone define the boundary; C controls how soft the margin is.', 'Kernels give non-linear boundaries; scale features and tune C.'],
    quiz: [
      Q('Which points determine an SVM\'s boundary?', ['All training points equally', 'The support vectors closest to the margin', 'Only misclassified points', 'The class means'], 1, 'Points on or inside the margin are the support vectors; the rest do not affect the boundary.'),
      Q('Increasing C usually:', ['Widens the margin', 'Narrows the margin and fits training points more tightly', 'Removes the kernel', 'Scales the features'], 1, 'High C makes margin violations expensive, so the boundary bends to classify training points correctly.'),
    ],
    refs: ['sklearn-svm', 'islp', 'esl'],
  },
  {
    id: 'p4-2-k-means-clustering', minutes: 13, level: 'Beginner',
    summary: 'K-means splits data into k clusters by alternating two steps: assign each point to its nearest centroid, then move each centroid to the mean of its points. It is fast, simple and widely used on embeddings.',
    keywords: ['k-means', 'clustering', 'centroid', 'assignment step', 'update step', 'inertia', 'elbow method', 'silhouette', 'k-means++'],
    goals: ['Run the assignment and update steps', 'Explain convergence and the effect of initialisation', 'Choose k with inertia and silhouette', 'Know the shapes k-means handles badly'],
    what: '**K-means** looks for k **centroids** (cluster centres). It repeats two steps until nothing changes: **assignment**, where each point joins the cluster of its nearest centroid, and **update**, where each centroid moves to the average of its assigned points. The objective it reduces is **inertia**: the sum of squared distances from points to their centroids.',
    why: 'K-means is the go-to first clustering method: grouping customer feedback embeddings into themes, segmenting users, deduplicating near-identical prompts or picking diverse examples for an evaluation set. It scales to millions of points and its output, a set of centroids, is easy to use downstream.',
    analogy: 'Placing k post offices in a town: each household uses the nearest office, then each office moves to the centre of the households it serves, and you repeat until the offices stop moving.',
    steps: [
      S('Start with k centroids', 'INITIALISE', 'Choose k = 3 and place three starting centroids (crosses). Here they start in poor positions, far from the true groups, to show how the algorithm recovers.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 290, xr: [0, 10], yr: [0, 10], title: '42 points, 3 starting centroids', ticks: false, items: { d: pts(KM, { r: 4 }), c: pts(C0.map((c, i) => [c[0], c[1], KC[i]]), { r: 10 }) } }),
        },
      }, { hud: [['k', 3], ['Iteration', 0]] }),
      S('Assign to the nearest centroid', 'ASSIGN', 'Each point takes the colour of its closest centroid. With these bad starting positions, the groups cut across the real clusters.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 290, xr: [0, 10], yr: [0, 10], title: 'assignment step', ticks: false, items: { d: pts(KM.map((p, i) => [p[0], p[1], KC[A0[i]]]), { r: 4 }), c: pts(C0.map((c, i) => [c[0], c[1], KC[i]]), { r: 10 }) } }),
        },
      }, { hud: [['Iteration', 1], ['Step', 'assign']] }),
      S('Move centroids to the mean', 'UPDATE', 'Each centroid moves to the average position of the points assigned to it. Arrows show the moves. Then assignment runs again with the new centroids.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 290, xr: [0, 10], yr: [0, 10], title: 'update step', ticks: false, items: { d: pts(KM.map((p, i) => [p[0], p[1], KC[A0[i]]]), { r: 4 }), c: pts(C1.map((c, i) => [c[0], c[1], KC[i]]), { r: 10 }), ...Object.fromEntries(C0.map((c, i) => ['m' + i, vec(C1[i], { from: c, c: KC[i] })])) } }),
        },
      }, { hud: [['Iteration', 1], ['Step', 'update']] }),
      S('Repeat until stable', 'CONVERGE', 'After a few rounds of assign and update, the centroids settle in the middle of the three groups and assignments stop changing. K-means always converges, but to a local optimum that depends on the start, so libraries run several starts (k-means++ initialisation) and keep the best.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 290, xr: [0, 10], yr: [0, 10], title: 'after three iterations', ticks: false, items: { d: pts(KM.map((p, i) => [p[0], p[1], KC[assign(C3)[i]]]), { r: 4 }), c: pts(C3.map((c, i) => [c[0], c[1], KC[i]]), { r: 10 }) } }),
        },
      }, { hud: [['Iteration', 3], ['Changes', 'none', 'good']] }),
      S('Choosing k', 'CHOOSE K', 'Inertia always falls as k grows, so look for the "elbow" where extra clusters stop helping much, and check the silhouette score, which peaks when clusters are compact and well separated. Domain usefulness decides in the end.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 260, xr: [1, 8], yr: [0, 600], title: 'inertia vs k (illustrative)', xl: 'k', items: { c: curve([[1, 560], [2, 300], [3, 75], [4, 62], [5, 52], [6, 45], [7, 39], [8, 34]], { c: 'b' }), e: pts([[3, 75, 'g']], { r: 8 }), a: label([3.3, 160], 'elbow at k = 3', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Chosen k', 3]] }),
    ],
    examples: [
      'Clustering 20,000 embedded user questions into 30 groups to find what users ask most.',
      'Selecting one representative example from each cluster to build a diverse evaluation set.',
      'Compressing embeddings by replacing each vector with its nearest centroid (vector quantisation).',
    ],
    code: { lang: 'python', title: 'k-means with k selection', src: `
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.metrics import silhouette_score

X, _ = make_blobs(n_samples=600, centers=3, cluster_std=0.8, random_state=0)

for k in range(2, 7):
    km = KMeans(n_clusters=k, init="k-means++", n_init=10, random_state=0).fit(X)
    print(k, round(km.inertia_, 1), round(silhouette_score(X, km.labels_), 3))
# inertia keeps falling; silhouette is highest at k = 3 for this data`, caption: 'n_init runs several initialisations and keeps the lowest-inertia result.' },
    details: [
      'K-means assumes roughly spherical clusters of similar size. Elongated, nested or very uneven clusters need other methods such as DBSCAN, HDBSCAN or Gaussian mixtures.',
      'Scale features first, and for text embeddings normalise vectors so Euclidean k-means behaves like cosine similarity.',
      'Mini-batch k-means updates centroids from small random batches, making it practical for very large datasets.',
      'Every point is forced into a cluster, including outliers; inspect points far from their centroid.',
    ],
    myths: [
      ['"K-means finds the true number of groups."', 'You choose k. Diagnostics help, but the data may support several reasonable values.'],
      ['"K-means always finds the best clustering."', 'It finds a local optimum that depends on the starting centroids, which is why multiple restarts are used.'],
    ],
    recap: ['Alternate assignment to nearest centroid and update to the mean.', 'Use k-means++ and several restarts; it converges to a local optimum.', 'Choose k with the elbow, silhouette and usefulness.'],
    quiz: [
      Q('In the update step, where does each centroid move?', ['To a random point', 'To the mean of the points assigned to it', 'To the origin', 'To the farthest point'], 1, 'The mean minimises the squared distances of the cluster\'s points to the centre.'),
      Q('Why run k-means several times with different initialisations?', ['To change k', 'Because results depend on the start and can get stuck in poor local optima', 'To scale features', 'To compute silhouette'], 1, 'Different starts can converge to different solutions; keeping the lowest inertia avoids bad ones.'),
    ],
    refs: ['sklearn-clustering', 'islp'],
  },
  {
    id: 'p4-2-principal-component-analysis-pca', minutes: 13, level: 'Intermediate',
    summary: 'Principal component analysis finds the directions of greatest variance in data and re-expresses the data along them. Keeping the first few components compresses data while preserving most of its structure.',
    keywords: ['pca', 'principal components', 'variance', 'explained variance ratio', 'dimensionality reduction', 'eigenvectors', 'projection', 'whitening', 'embeddings'],
    goals: ['Explain principal components as directions of maximum variance', 'Read an explained variance ratio', 'Project data onto fewer components', 'Use PCA to visualise or compress embeddings'],
    what: '**Principal component analysis (PCA)** centres the data and finds new axes, the **principal components**, ordered by how much variance they capture. The first component points along the direction where the data spreads most; each next one is perpendicular to the previous ones and captures the most remaining variance. Keeping the first k components gives a lower-dimensional version of the data.',
    why: 'High-dimensional data is hard to plot, slow to process and full of redundancy. PCA compresses features, removes noise, speeds up later models and makes 2-D plots of embeddings possible. It is also the standard way to check how many directions in an embedding space actually carry information.',
    analogy: 'Photographing a long, thin object such as a pencil: one angle shows almost everything, because the object mainly extends in one direction. PCA finds the best camera angles for your data.',
    steps: [
      S('Correlated features spread along a direction', 'DATA', `Two features that rise together form an elongated cloud of points. Most of the variation lies along one diagonal direction, not along either original axis.`, {
        ents: {
          p: plot(0, 0, { w: 440, h: 300, xr: [-4.5, 4.5], yr: [-4, 4], title: '70 points, two correlated features', xl: 'feature 1', yl: 'feature 2', items: { d: pts(PC.map(p => [p[0], p[1], 'b']), { r: 4 }) } }),
        },
      }, { hud: [['Features', 2]] }),
      S('Principal components', 'COMPONENTS', `PCA finds the direction of greatest spread (PC1) and the perpendicular one (PC2). For this data PC1 captures ${EVR1}% of the variance and PC2 only ${EVR2}%.`, {
        ents: {
          p: plot(0, 0, { w: 440, h: 300, xr: [-4.5, 4.5], yr: [-4, 4], title: 'PC1 and PC2', xl: 'feature 1', yl: 'feature 2', items: { d: pts(PC.map(p => [p[0], p[1], 's']), { r: 4 }), a: vec([r2(pmx + ev[0] * 3.2), r2(pmy + ev[1] * 3.2)], { from: [r2(pmx), r2(pmy)], c: 'o', l: 'PC1', w: 3 }), b: vec([r2(pmx - ev[1] * 1.2), r2(pmy + ev[0] * 1.2)], { from: [r2(pmx), r2(pmy)], c: 'g', l: 'PC2', w: 3 }) } }),
        },
      }, { hud: [['PC1 variance', `${EVR1}%`], ['PC2 variance', `${EVR2}%`]] }),
      S('Project onto fewer components', 'PROJECT', `Keeping only PC1 replaces each point by its position along that line. Two numbers per point become one, while ${EVR1}% of the variance is kept. The small sideways differences are discarded.`, {
        ents: {
          p: plot(0, 0, { w: 440, h: 300, xr: [-4.5, 4.5], yr: [-4, 4], title: 'projection onto PC1', xl: 'feature 1', yl: 'feature 2', items: { d: pts(PC.map(p => [p[0], p[1], 's']), { r: 3 }), q: pts(proj.map(p => [p[0], p[1], 'o']), { r: 4 }), l: line([r2(pmx - ev[0] * 4.5), r2(pmy - ev[1] * 4.5)], [r2(pmx + ev[0] * 4.5), r2(pmy + ev[1] * 4.5)], { c: 'o' }) } }),
        },
      }, { hud: [['Dimensions', '2 -> 1'], ['Variance kept', `${EVR1}%`, 'good']] }),
      S('How many components?', 'SCREE', 'For real data with many features, plot the cumulative explained variance and keep enough components to reach a target such as 90 or 95%. Embedding models often show that a few hundred directions hold most of the variance of a larger vector.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 260, xr: [0, 100], yr: [0, 1], title: 'cumulative explained variance (illustrative embedding set)', xl: 'components', items: { c: curve(fn(k => 1 - Math.exp(-k / 22), 0, 100, 60), { c: 'p' }), t: hl(0.95, { c: 'g' }), v: vl(66, { c: 'g' }), a: label([68, 0.85], '95% at about 66 components', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Rule of thumb', 'keep 90 to 95% variance']] }),
      S('Uses and limits', 'USES', 'PCA is linear: it finds straight-line directions. It is great for compression, de-noising and quick 2-D views, but curved structure needs methods such as UMAP or t-SNE for visualisation. Fit PCA on training data only, and scale features first if their units differ.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['use', 'how'], [['visualise embeddings', 'keep 2 components and plot'], ['speed up a model', 'keep components for 95% variance'], ['compress vectors for storage', 'project 1,536 -> 256 dims, check retrieval quality'], ['remove noise', 'drop the smallest components']], { title: 'where PCA helps' }),
        },
      }, { hud: [['Type', 'linear, unsupervised']] }),
    ],
    examples: [
      'Plotting 10,000 document embeddings in 2-D to look for clusters and outliers before building an index.',
      'Reducing 1,536-dimensional embeddings to 256 dimensions to cut vector storage, after checking that retrieval quality holds.',
      'Removing noisy, low-variance directions from sensor features before training a classifier.',
    ],
    code: { lang: 'python', title: 'PCA with explained variance', src: `
import numpy as np
from sklearn.decomposition import PCA

rng = np.random.default_rng(0)
a = rng.normal(0, 1.6, 500)
b = rng.normal(0, 0.45, 500)
X = np.c_[0.8 * a - 0.6 * b, 0.6 * a + 0.8 * b]   # correlated 2-D data

pca = PCA(n_components=2).fit(X)
print(pca.explained_variance_ratio_.round(3))   # [0.937 0.063]
X1 = PCA(n_components=1).fit_transform(X)        # 2 numbers per point -> 1
print(X1.shape)                                  # (500, 1)

# for many features: keep enough components for 95% of the variance
# PCA(n_components=0.95).fit(embeddings)`, caption: 'Passing a fraction as n_components keeps the smallest number of components reaching that variance.' },
    details: [
      'Mathematically, principal components are the eigenvectors of the covariance matrix, and their eigenvalues are the variances along them; SVD computes them stably.',
      'PCA is sensitive to feature scale, so standardise features measured in different units.',
      'Components are combinations of all original features, which makes them harder to interpret than the originals.',
      'Some embedding models support truncated dimensions directly (Matryoshka-style training), an alternative to PCA for shrinking vectors.',
    ],
    myths: [
      ['"PCA picks the most important original features."', 'It creates new combined features; it does not select a subset of the original ones.'],
      ['"High variance always means useful for prediction."', 'PCA ignores labels. A low-variance direction can be the one that separates classes.'],
    ],
    recap: ['PCA finds perpendicular directions of maximum variance.', 'Explained variance ratio says how much each component keeps.', 'Project onto the first few components to compress or visualise.'],
    quiz: [
      Q('PC1 explains 93% of the variance in 2-D data. Keeping only PC1 retains:', ['7% of the variance', '93% of the variance', '50%', '100%'], 1, 'The explained variance ratio of the kept components is the share of total variance preserved.'),
      Q('Why standardise features before PCA when units differ?', ['PCA requires integers', 'Otherwise the feature with the largest numeric scale dominates the components', 'It speeds up plotting', 'To remove the mean only'], 1, 'Variance depends on units, so unscaled large-unit features would capture the first components.'),
    ],
    refs: ['sklearn-decomposition', 'islp', 'mml-book'],
  },
];
