// Phase 4, section 1: Machine Learning Concepts
import { Q, S, area, bars, blk, bot, card, curve, db, doc, fn, gauss, heat, hl, label, line, ln, meter, mx, net, par, pk, plot, pts, pulse, que, rng, set, srv, stk, tbl, toks, usr, vl, wait, xy } from '../../engine/kit.js';

const R = rng(41);
const r2 = v => Math.round(v * 100) / 100;
const X8 = [1, 2, 3, 4, 5, 6, 7, 8], Y8 = [2.1, 3.9, 6.2, 7.8, 10.1, 12.2, 13.8, 16.1];
const YN = [3.4, 2.9, 7.3, 6.6, 11.5, 10.4, 15.6, 14.2];   // noisier data for the residuals view
const blob = (cx, cy, n, s, c, r) => Array.from({ length: n }, () => [r2(cx + gauss(r) * s), r2(cy + gauss(r) * s), c]);

export default [
  {
    id: 'p4-1-what-is-machine-learning', minutes: 12, level: 'Beginner',
    summary: 'Machine learning builds programs by learning patterns from examples instead of writing every rule by hand. A model is a function with adjustable parameters, tuned on data so it generalises to new cases.',
    keywords: ['machine learning', 'model', 'training', 'parameters', 'loss', 'generalisation', 'prediction', 'rules versus learning'],
    goals: ['Contrast rule-based programming with machine learning', 'Describe a model as a function with learned parameters', 'Explain the train, measure, adjust loop', 'Decide when ML is the right tool'],
    what: '**Machine learning (ML)** is a way of building software in which the behaviour is learned from data. Instead of writing rules, you provide **examples**, choose a **model** (a function with adjustable **parameters**), and run a **training** algorithm that adjusts the parameters to reduce a measured error, called the **loss**. The trained model then makes **predictions** on new inputs.',
    why: 'Many useful tasks have no simple rules: recognising intent in a message, ranking search results, estimating delivery time, spotting fraud. Large language models are machine learning models too. Understanding how learning from data works explains why models need good data, why they make confident mistakes and how to measure whether they work.',
    analogy: 'Teaching a child to recognise dogs: you never list rules about ears and tails. You show many examples, correct mistakes, and eventually the child recognises dogs they have never seen.',
    steps: [
      S('Rules versus learning', 'PARADIGM', 'In traditional programming, people write the rules and the computer applies them to data. In machine learning, people provide data with the desired answers, and the training process produces the rules, stored as model parameters.', {
        ents: {
          a: card(-230, 0, 'traditional program', ['rules + data -> answers', 'if "refund" in text:', '    route("billing")', { t: 'misses "money back please"', c: 'r' }], { tone: 'paper' }),
          b: card(230, 0, 'machine learning', ['data + answers -> rules', '5,000 tickets with team labels', '-> trained classifier', { t: 'handles new phrasings', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Rules written by', 'training']] }),
      S('A model is a function with parameters', 'MODEL', 'The simplest model is a straight line: prediction = w x input + b. Its two parameters, w and b, are unknown at first. Training on eight examples finds w = 2.00 and b = 0.04, so for input 10 the model predicts about 20.', {
        ents: {
          a: null, b: null,
          p: plot(0, 0, { w: 460, h: 260, xr: [0, 11], yr: [0, 23], title: 'examples and a fitted line', xl: 'input x', yl: 'target y', items: { d: pts(X8.map((x, i) => [x, Y8[i], 'b']), { r: 5 }), l: line([0, 0.04], [11, 22.01], { c: 'o' }), q: pts([[10, 20.01, 'g']], { r: 7 }), t: label([9.6, 21.8], 'x = 10 -> 20.0', { c: 'g', anchor: 'end' }) } }),
        },
      }, { hud: [['Parameters', 'w = 2.00, b = 0.04']] }),
      S('Train: predict, measure, adjust', 'TRAINING', 'Training repeats a loop: predict on examples, measure the loss (how wrong the predictions are), and nudge the parameters to reduce it. The loss falls quickly at first, then levels off as the model fits the data as well as it can.', {
        ents: {
          p: plot(-120, 0, { w: 380, h: 240, xr: [0, 50], yr: [0, 60], title: 'loss during training', xl: 'iteration', items: { c: curve(fn(t => 55 * Math.exp(-t / 7) + 0.6, 0, 50, 60), { c: 'r' }) } }),
          l: card(260, 0, 'loop', ['1. predict', '2. loss = average error', '3. adjust w, b downhill', '4. repeat'], { tone: 'paper' }),
        },
      }, { hud: [['Loss', 'falling', 'good']] }),
      S('The goal is generalisation', 'GENERALISE', 'Memorising the training examples is easy and useless. The real test is new data the model has never seen. That is why we hold back data for evaluation, and why a model that is perfect on training data can still fail in production.', {
        ents: {
          l: null,
          p: plot(0, 0, { w: 460, h: 260, xr: [0, 11], yr: [0, 23], title: 'new, unseen inputs', xl: 'input x', items: { d: pts(X8.map((x, i) => [x, Y8[i], 's']), { r: 4 }), l: line([0, 0.04], [11, 22.01], { c: 'o' }), n: pts([[1.5, 3.2, 'g'], [3.5, 7.1, 'g'], [6.5, 12.9, 'g'], [9.5, 19.2, 'g']], { r: 6 }), t: label([2, 20], 'green: new data, still close to the line', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Judged on', 'unseen data', 'good']] }),
      S('When to use ML', 'WHEN', 'Use ML when the pattern is real but hard to write as rules, examples are available, and occasional errors are acceptable. Use rules when the logic is simple and must be exact. Today, a pretrained LLM is often the first thing to try for language tasks before training your own model.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['task', 'best first approach', 'why'], [['VAT calculation', 'rules', 'exact, legally defined'], ['ticket intent routing', 'LLM prompt, then a trained classifier', 'fuzzy language, many examples'], ['delivery time estimate', 'trained regression model', 'numeric, lots of history'], ['detect a known bad IP', 'rules / lookup', 'exact match']], { title: 'rules, LLM or trained model?' }),
        },
      }, { hud: [['Decision', 'fit the tool to the task']] }),
    ],
    examples: [
      'An email client learns spam filtering from millions of messages marked as spam or not spam.',
      'A delivery app predicts arrival times from distance, traffic and past deliveries.',
      'An LLM is a very large model trained to predict the next token, then adapted to follow instructions.',
    ],
    code: { lang: 'python', title: 'learning a line from examples', src: `
import numpy as np
from sklearn.linear_model import LinearRegression

X = np.array([[1], [2], [3], [4], [5], [6], [7], [8]])
y = np.array([2.1, 3.9, 6.2, 7.8, 10.1, 12.2, 13.8, 16.1])

model = LinearRegression().fit(X, y)          # training
print(model.coef_.round(2), round(model.intercept_, 2))   # [2.] 0.04
print(model.predict([[10]]).round(1))         # [20.]: prediction for unseen input`, caption: 'fit learns the parameters; predict applies them to new inputs.' },
    details: [
      'Arthur Samuel\'s early checkers program (1950s) is often cited as a starting point for the term machine learning: programs that improve with experience.',
      'Models range from a straight line with two parameters to LLMs with billions; the training principle of reducing a loss on data is shared.',
      'A model only reflects its data. Biased, outdated or narrow examples produce biased, outdated or narrow behaviour.',
      'ML systems need ongoing monitoring because the world changes after training, a problem called drift.',
    ],
    myths: [
      ['"Machine learning understands like a person."', 'It finds statistical patterns that predict well on data like its training data. It can fail in ways a person never would when inputs differ.'],
      ['"More complex models are always better."', 'Simple models are faster, cheaper and easier to explain, and often perform just as well on structured data.'],
    ],
    recap: ['ML learns rules from examples instead of hand-written logic.', 'A model is a function with parameters tuned to minimise a loss.', 'Success means generalising to unseen data.'],
    quiz: [
      Q('In machine learning, what does training produce?', ['The dataset', 'Learned parameter values that encode the rules', 'The labels', 'The test set'], 1, 'Training adjusts parameters to reduce error on examples; those values are the learned rules.'),
      Q('A model scores 100% on its training data and 60% on new data. What is the real performance?', ['100%', 'About 60%', '80%', 'Cannot know'], 1, 'Performance on unseen data is what matters; perfect training scores often mean memorisation.'),
      Q('Which task is better solved with plain rules than ML?', ['Detecting sarcasm', 'Calculating sales tax from a legal formula', 'Ranking search results', 'Predicting churn'], 1, 'Exact, well-defined logic should be written as rules; ML adds error without benefit.'),
    ],
    refs: ['google-ml-intro', 'islp', 'sklearn-getting-started'],
  },
  {
    id: 'p4-1-types-of-machine-learning', minutes: 12, level: 'Beginner',
    summary: 'Machine learning is grouped by the kind of feedback the model gets: supervised (labelled answers), unsupervised (no labels), self-supervised (labels made from the data itself) and reinforcement learning (rewards from actions). LLMs use all of them.',
    keywords: ['supervised learning', 'unsupervised learning', 'self-supervised learning', 'reinforcement learning', 'semi-supervised', 'rlhf', 'pretraining', 'fine-tuning'],
    goals: ['Name the main types of machine learning and their feedback signals', 'Match tasks to learning types', 'Explain self-supervised next-token prediction', 'Describe how LLM training combines several types'],
    what: '**Supervised learning** learns from inputs paired with correct outputs. **Unsupervised learning** finds structure in inputs without any labels. **Self-supervised learning** creates labels automatically from the data, for example hiding a word and predicting it. **Reinforcement learning (RL)** learns which actions earn the most reward through trial and feedback. **Semi-supervised** learning mixes a few labels with many unlabelled examples.',
    why: 'The type of feedback available decides what you can build and how much it costs. Labels are expensive; raw text is plentiful. Knowing the types explains how LLMs are built: self-supervised pretraining on huge text corpora, supervised fine-tuning on curated examples, and reinforcement learning from human or AI feedback.',
    analogy: 'Supervised learning is a tutor with an answer key. Unsupervised learning is sorting a box of photos into piles without being told the categories. Self-supervised learning is covering words in a book and guessing them. Reinforcement learning is learning a video game from the score.',
    steps: [
      S('Four kinds of feedback', 'OVERVIEW', 'The main split is what signal tells the model it did well: a correct answer, no answer at all, an answer hidden inside the data, or a reward after acting.', {
        ents: {
          t: tbl(0, 0, ['type', 'feedback', 'example task'], [['supervised', 'correct label per example', 'ticket -> team'], ['unsupervised', 'none', 'group similar feedback'], ['self-supervised', 'labels made from the data', 'predict the next word'], ['reinforcement', 'reward after actions', 'learn a game or a policy']], { title: 'types of machine learning' }),
        },
      }, { hud: [['Types', 4]] }),
      S('Supervised and unsupervised', 'LABELS', 'With labels, the model learns to reproduce them: points arrive already coloured by class. Without labels, the algorithm sees only positions and must discover groups or structure itself.', {
        ents: {
          t: null,
          a: plot(-220, 0, { w: 320, h: 240, xr: [0, 10], yr: [0, 10], title: 'supervised: labels given', ticks: false, items: { d: pts([...blob(3, 3, 18, 0.9, 'b', rng(5)), ...blob(7, 7, 18, 0.9, 'o', rng(6))], { r: 4.5 }) } }),
          b: plot(220, 0, { w: 320, h: 240, xr: [0, 10], yr: [0, 10], title: 'unsupervised: no labels', ticks: false, items: { d: pts([...blob(3, 3, 18, 0.9, 's', rng(5)), ...blob(7, 7, 18, 0.9, 's', rng(6))], { r: 4.5 }) } }),
        },
      }, { hud: [['Label cost', 'high vs none']] }),
      S('Self-supervised: labels for free', 'SELF-SUPERVISED', 'Take any sentence, hide part of it, and the hidden part becomes the label. Predicting the next token over trillions of words teaches grammar, facts and reasoning patterns without anyone labelling anything. This is how LLMs are pretrained.', {
        ents: {
          a: null, b: null,
          s: toks(0, -50, [{ t: 'The' }, { t: 'invoice' }, { t: 'was' }, { t: 'sent' }, { t: 'on' }, { t: '?', c: 'o', sub: 'label: Monday' }], { title: 'input text -> next-token target', fs: 16 }),
          c: card(0, 90, 'training pair (made automatically)', ['input:  "The invoice was sent on"', 'target: " Monday"'], { tone: 'paper' }),
        },
      }, { hud: [['Human labels needed', 0, 'good']] }),
      S('Reinforcement: learn from rewards', 'REINFORCEMENT', 'An agent observes a state, takes an action, and receives a reward and a new state. It learns a **policy** that maximises total reward over time. Feedback is delayed and sparse: a move may only prove good many steps later.', {
        ents: {
          s: null, c: null,
          ag: bot(...xy(-200, 0), { label: 'agent' }),
          en: blk(...xy(200, 0), { w: 3, d: 3, h: 16, color: 'teal', label: 'environment', icon: 'globe' }),
        },
        links: { a: ln('ag', 'en', { label: 'action' }), b: ln('en', 'ag', { label: 'state, reward', curve: 0.3 }) },
      }, { hud: [['Signal', 'reward']], events: [pk('a', 'move right', { c: 'user' }), pk('b', 'reward +1', { c: 'ok' }), pk('a', 'move up', { c: 'user' }), pk('b', 'reward 0', { c: 'message' })] }),
      S('How an LLM uses all of them', 'LLM RECIPE', 'A modern chat model is built in stages: self-supervised **pretraining** on vast text, **supervised fine-tuning** on curated instruction and answer pairs, and **reinforcement learning** from human or AI preference feedback to make answers more helpful and safe.', {
        ents: {
          ag: null, en: null,
          k: stk(...xy(-120, 0), ['pretraining: next token (self-supervised)', 'instruction tuning (supervised)', 'preference tuning (RL from feedback)'], { label: 'LLM training stages', colors: ['blue', 'yellow', 'green'] }),
        },
      }, { hud: [['Stages', 3]] }),
    ],
    examples: [
      'Supervised: classifying support tickets into teams from thousands of labelled past tickets.',
      'Unsupervised: clustering embedded customer feedback to discover themes nobody had named.',
      'Reinforcement: preference tuning a chat model so it prefers answers that people rate higher.',
    ],
    code: { lang: 'python', title: 'same data, different feedback', src: `
import numpy as np
from sklearn.cluster import KMeans
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(0)
X = np.vstack([rng.normal(3, 0.9, (50, 2)), rng.normal(7, 0.9, (50, 2))])
y = np.array([0] * 50 + [1] * 50)                     # labels exist

clf = LogisticRegression().fit(X, y)                 # supervised: uses y
km = KMeans(n_clusters=2, n_init=10, random_state=0).fit(X)   # unsupervised: ignores y

print(clf.predict([[3, 3], [7, 7]]))                  # [0 1]
print(len(set(km.labels_)))                           # 2 groups found without labels`, caption: 'Supervised learning reproduces given labels; clustering discovers groups but cannot name them.' },
    details: [
      'Semi-supervised and weak supervision approaches use a few gold labels plus many cheaper, noisier ones, such as heuristics or LLM-generated labels.',
      'Self-supervised learning also powers image and audio models, for example by predicting masked image patches or matching images with their captions.',
      'Reinforcement learning in LLM training often uses a learned reward model that scores answers, trained from human preference comparisons.',
      'Many real systems combine types: an unsupervised embedding model feeding a supervised classifier is a common pattern.',
    ],
    myths: [
      ['"Unsupervised means no human involvement."', 'People still choose features, algorithms and the number of groups, and must interpret whether the discovered structure is meaningful.'],
      ['"LLMs were trained on labelled question and answer data."', 'Most of their knowledge comes from self-supervised next-token prediction on unlabelled text; labelled data shapes behaviour afterwards.'],
    ],
    recap: ['Supervised: learn from labels. Unsupervised: find structure without them.', 'Self-supervised: labels come from the data itself.', 'Reinforcement: learn actions from rewards. LLMs combine all three.'],
    quiz: [
      Q('Predicting the next word of a sentence, using the actual next word as the target, is:', ['Supervised with human labels', 'Self-supervised learning', 'Reinforcement learning', 'Clustering'], 1, 'The label is taken from the data itself, so no human annotation is needed: that is self-supervised.'),
      Q('Grouping 10,000 feedback messages into themes with no predefined categories is:', ['Supervised', 'Unsupervised', 'Reinforcement', 'Regression'], 1, 'There are no labels; the algorithm discovers groups from similarity alone.'),
      Q('Which stage of LLM training typically uses reinforcement learning?', ['Tokenisation', 'Pretraining', 'Preference tuning from human or AI feedback', 'Data cleaning'], 2, 'A reward signal derived from preferences is used to adjust the model\'s behaviour after supervised fine-tuning.'),
    ],
    refs: ['google-ml-intro', 'sutton-barto', 'instructgpt'],
  },
  {
    id: 'p4-1-supervised-learning', minutes: 13, level: 'Beginner',
    summary: 'Supervised learning trains a model on examples paired with correct answers so it can predict answers for new inputs. Classification predicts categories; regression predicts numbers.',
    keywords: ['supervised learning', 'classification', 'regression', 'labels', 'decision boundary', 'residual', 'training data', 'learning curve'],
    goals: ['Describe the supervised learning setup of inputs and labels', 'Tell classification from regression', 'Read a decision boundary and regression residuals', 'Explain how more labelled data affects performance'],
    what: 'In **supervised learning**, each training example is a pair (x, y): input features x and the correct output y, the **label**. The model learns a mapping from x to y. If y is a category (spam or not, which team) it is **classification**; if y is a number (price, minutes, score) it is **regression**.',
    why: 'Most production ML is supervised: routing, fraud detection, demand forecasting, lead scoring, content moderation. Even with LLMs, supervised models remain the cheap, fast and measurable choice for well-defined high-volume tasks, and supervised fine-tuning adapts LLMs themselves.',
    analogy: 'Supervised learning is studying with past exam papers and their marked answers, so you can answer new questions of the same kind.',
    steps: [
      S('Examples with answers', 'DATA', 'Each row has input features and the known answer. The model never sees the answer for new rows; it must predict it from the features, using what it learned from the labelled rows.', {
        ents: {
          t: tbl(0, 0, ['words', 'has_link', 'sender_known', 'label: spam?'], [['42', '1', '0', 'yes'], ['180', '0', '1', 'no'], ['15', '1', '0', 'yes'], ['96', '0', '1', 'no'], ['60', '1', '1', '?  (predict)']], { title: 'labelled emails', hl: { 4: 'o' } }),
        },
      }, { hud: [['Labelled rows', 4], ['To predict', 1]] }),
      S('Classification: pick a category', 'CLASSIFY', 'A classifier learns a **decision boundary** that separates classes in feature space. New points are labelled by which side they fall on. Points near the boundary are the uncertain ones.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 440, h: 270, xr: [0, 10], yr: [0, 10], title: 'two classes and a learned boundary', xl: 'feature 1', yl: 'feature 2', items: { d: pts([...blob(3, 3.5, 20, 1, 'b', rng(12)), ...blob(7, 6.5, 20, 1, 'o', rng(13))], { r: 4.5 }), l: line([1, 9.5], [9.5, 0.5], { c: 'k', dash: '5 4' }), n: pts([[6.5, 7.8, 'g']], { r: 7 }), t: label([6.7, 8.8], 'new point -> orange', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Output', 'a class']] }),
      S('Regression: predict a number', 'REGRESS', 'A regression model predicts a continuous value. The vertical gaps between actual values and predictions are the **residuals**; training minimises them, for example by minimising their squared sum.', {
        ents: {
          p: plot(0, 0, { w: 440, h: 270, xr: [0, 9], yr: [0, 18], title: 'resolution hours vs ticket length', xl: 'length (100 words)', yl: 'hours', items: { d: pts(X8.map((x, i) => [x, YN[i], 'b']), { r: 5 }), l: line([0, 0.78], [9, 17.2], { c: 'o' }), ...Object.fromEntries(X8.map((x, i) => ['r' + i, line([x, YN[i]], [x, r2(1.825 * x + 0.775)], { c: 'r' })])) } }),
        },
      }, { hud: [['Output', 'a number']] }),
      S('More labels usually help', 'DATA SIZE', 'Validation performance typically rises with more labelled examples, quickly at first and then with diminishing returns. A learning curve tells you whether collecting more labels is worth the cost or whether you need better features or a different model.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 260, xr: [0, 10000], yr: [0.5, 1], title: 'typical learning curve (illustrative)', xl: 'labelled examples', yl: 'validation accuracy', items: { c: curve(fn(n => 0.92 - 0.4 * Math.exp(-n / 1800), 0, 10000, 60), { c: 'g' }), a: label([6500, 0.95], 'flattening: diminishing returns', { c: 's' }) } }),
        },
      }, { hud: [['Next step', 'read the curve']] }),
      S('The supervised workflow', 'WORKFLOW', 'Collect and label data, split it, train a baseline, evaluate on held-out data, improve features or model, and monitor after deployment. Each step feeds back into the earlier ones when results disappoint.', {
        ents: {
          p: null,
          a: db(...xy(-380, 0), { label: 'label data' }),
          b: blk(...xy(-180, 0), { w: 2, d: 2, h: 12, color: 'blue', label: 'split', icon: 'layers' }),
          c: blk(...xy(0, 0), { w: 2, d: 2, h: 12, color: 'yellow', label: 'train', icon: 'brain' }),
          d: blk(...xy(180, 0), { w: 2, d: 2, h: 12, color: 'green', label: 'evaluate', icon: 'check' }),
          e: srv(...xy(370, 0), { n: 1, label: 'deploy + monitor' }),
        },
        links: { ab: ln('a', 'b'), bc: ln('b', 'c'), cd: ln('c', 'd'), de: ln('d', 'e'), back: ln('d', 'a', { style: 'dashed', curve: 0.35, label: 'improve' }) },
      }, { hud: [['Loop', 'iterate']], events: [pk('ab', '', { c: 'data' }), pk('bc', '', { c: 'data' }), pk('cd', 'model', { c: 'heavy' }), pk('de', 'ship', { c: 'ok' }), pk('back', 'errors', { c: 'fail' })] }),
    ],
    examples: [
      'Classification: predicting whether a customer conversation needs a human agent.',
      'Regression: predicting the number of tokens an answer will need, to pre-allocate budget.',
      'Classification on embeddings: training a small model on top of LLM embeddings to detect off-topic questions.',
    ],
    code: { lang: 'python', title: 'classification and regression in scikit-learn', src: `
from sklearn.datasets import make_classification, make_regression
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.model_selection import train_test_split

Xc, yc = make_classification(n_samples=1000, n_features=5, random_state=0)
Xtr, Xte, ytr, yte = train_test_split(Xc, yc, random_state=0)
clf = LogisticRegression().fit(Xtr, ytr)
print("accuracy:", round(clf.score(Xte, yte), 3))          # fraction correct

Xr, yr = make_regression(n_samples=1000, n_features=5, noise=10, random_state=0)
Xtr, Xte, ytr, yte = train_test_split(Xr, yr, random_state=0)
reg = LinearRegression().fit(Xtr, ytr)
print("R^2:", round(reg.score(Xte, yte), 3))               # variance explained`, caption: 'The fit, predict, score pattern is the same for both kinds of task.' },
    details: [
      'Many classifiers output probabilities; the class is chosen by a threshold (often 0.5) that you can tune for your costs.',
      'Some tasks predict several labels at once (multi-label) or structured outputs such as spans of text; they are still supervised.',
      'Label quality limits model quality. A model trained on inconsistent labels learns the inconsistency.',
      'Supervised models assume future data resembles training data. When users or products change, retrain and re-evaluate.',
    ],
    myths: [
      ['"Supervised learning is outdated now that we have LLMs."', 'LLMs are often used to create labels or features, but small supervised models still win on cost, latency and stability for many fixed tasks.'],
      ['"Regression means linear regression."', 'Regression is any model predicting a number: trees, boosting and neural networks all do regression.'],
    ],
    recap: ['Supervised learning maps inputs to known labels.', 'Classification predicts categories; regression predicts numbers.', 'More labels help with diminishing returns; iterate with a clear workflow.'],
    quiz: [
      Q('Predicting how many minutes a ticket will take to resolve is:', ['Classification', 'Regression', 'Clustering', 'Reinforcement learning'], 1, 'The output is a continuous number, so it is a regression problem.'),
      Q('What is a residual in regression?', ['A leftover feature', 'The difference between the actual value and the prediction', 'A type of label', 'The learning rate'], 1, 'Residuals measure the error for each example; training tries to make them small.'),
      Q('A learning curve has flattened. What does that suggest?', ['Collect many more labels', 'More data alone will help little; try better features or models', 'The model is broken', 'Delete the validation set'], 1, 'A flat curve means extra examples add little; the limit lies elsewhere.'),
    ],
    refs: ['islp', 'google-mlcc', 'sklearn-linear'],
  },
  {
    id: 'p4-1-unsupervised-learning', minutes: 12, level: 'Beginner',
    summary: 'Unsupervised learning finds structure in data without labels: groups of similar items, compact representations and unusual points. It is how teams explore embeddings, discover themes and detect anomalies.',
    keywords: ['unsupervised learning', 'clustering', 'dimensionality reduction', 'anomaly detection', 'embeddings', 'topic discovery', 'similarity'],
    goals: ['Describe what unsupervised algorithms look for', 'Explain clustering, dimensionality reduction and anomaly detection', 'Apply clustering to embeddings to discover themes', 'Recognise the evaluation challenge without labels'],
    what: '**Unsupervised learning** works on inputs alone. **Clustering** groups similar examples. **Dimensionality reduction** compresses many features into a few that keep most of the structure, often for visualisation. **Anomaly detection** flags points that do not fit the usual patterns. **Density estimation** models how likely each input is.',
    why: 'Labels are scarce, but raw data is everywhere: logs, documents, user questions. Unsupervised methods help you understand that data before you build anything: what users actually ask, which documents are near-duplicates, which requests look abnormal. In LLM applications they are often applied to embeddings.',
    analogy: 'Sorting a drawer of mixed screws and bolts with no labels: you group by size and shape, notice one odd piece that does not belong, and only then decide what to call each pile.',
    steps: [
      S('Only inputs, no answers', 'NO LABELS', 'Each point is an embedded customer message plotted in two dimensions. There is no label column. The question is what structure exists: groups, directions, outliers.', {
        ents: {
          p: plot(0, 0, { w: 440, h: 270, xr: [0, 10], yr: [0, 10], title: '90 embedded customer messages (2-D view)', ticks: false, items: { d: pts([...blob(2.5, 7, 30, 0.8, 's', rng(21)), ...blob(7, 7.5, 30, 0.8, 's', rng(22)), ...blob(5, 2.5, 30, 0.8, 's', rng(23))], { r: 4 }) } }),
        },
      }, { hud: [['Labels', 'none']] }),
      S('Clustering finds groups', 'CLUSTER', 'A clustering algorithm assigns each point to a group of nearby points. Reading a few messages from each cluster lets a person name them: here billing, login problems and feature requests.', {
        ents: {
          p: plot(-120, 0, { w: 400, h: 270, xr: [0, 10], yr: [0, 10], title: 'three clusters', ticks: false, items: { d: pts([...blob(2.5, 7, 30, 0.8, 'b', rng(21)), ...blob(7, 7.5, 30, 0.8, 'o', rng(22)), ...blob(5, 2.5, 30, 0.8, 'g', rng(23))], { r: 4 }) } }),
          c: card(290, 0, 'named by reading samples', [{ t: 'blue: billing and invoices', c: 'b' }, { t: 'orange: cannot log in', c: 'o' }, { t: 'green: feature requests', c: 'g' }], { tone: 'paper' }),
        },
      }, { hud: [['Clusters', 3]] }),
      S('Dimensionality reduction', 'REDUCE', 'Embeddings may have 768 or more dimensions. Methods such as PCA, UMAP or t-SNE project them to 2 or 3 dimensions for plotting, or to a smaller vector for faster downstream models, keeping as much structure as possible.', {
        ents: {
          p: null, c: null,
          h: heat(-230, 0, Array.from({ length: 6 }, (_, r) => Array.from({ length: 16 }, (_, c) => r2(0.2 + 0.7 * Math.abs(Math.sin(r * 1.7 + c * 0.9))))), { title: 'embeddings: 6 x 768 (part shown)', c: 'p', cell: 18 }),
          m: mx(250, 0, [[0.8, 1.2], [-0.4, 0.9], [1.1, -0.3], [-1.2, -0.6], [0.2, 0.4], [-0.5, 1.4]], { title: '6 x 2 after reduction', colLabels: ['dim 1', 'dim 2'], cell: 60 }),
        },
        links: { l: ln('h', 'm', { label: '768 -> 2' }) },
      }, { hud: [['Dimensions', '768 -> 2']] }),
      S('Anomaly detection', 'ANOMALY', 'Points far from every dense region are anomalies: a request with a strange pattern, a transaction unlike any before, a prompt that looks like an attack. Unsupervised detectors score how unusual each point is so people review the oddest first.', {
        ents: {
          h: null, m: null,
          p: plot(0, 0, { w: 440, h: 270, xr: [0, 10], yr: [0, 10], title: 'normal traffic and two outliers', ticks: false, items: { d: pts([...blob(4, 5, 60, 1, 'b', rng(31)), [9, 9.2, 'r'], [8.8, 1, 'r']], { r: 4.5 }), a: label([8.6, 8.4], 'unusual', { c: 'r', anchor: 'end' }), b: label([8.4, 1.8], 'unusual', { c: 'r', anchor: 'end' }) } }),
        },
      }, { hud: [['Flagged', 2, 'warn']] }),
      S('Judging results without labels', 'EVALUATE', 'Without ground truth there is no accuracy to compute. Use internal scores such as silhouette, check stability across random seeds, and above all inspect samples: do the clusters make sense to someone who knows the domain, and do they lead to useful decisions?', {
        ents: {
          p: null,
          c: card(0, 0, 'checks for a clustering', ['silhouette score (cohesion vs separation)', 'stable across seeds and subsets?', 'read 10 random members per cluster', 'is each cluster actionable?'], { tone: 'paper' }),
        },
      }, { hud: [['Final judge', 'domain expert']] }),
    ],
    examples: [
      'Clustering a month of chatbot questions to find the top unanswered topics and write new help articles.',
      'Projecting document embeddings to 2-D to spot a cluster of near-duplicate pages before indexing.',
      'Flagging API clients whose request patterns are unlike any normal client as possible abuse.',
    ],
    code: { lang: 'python', title: 'clustering embeddings and flagging outliers', src: `
import numpy as np
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest
from sklearn.metrics import silhouette_score

emb = np.load("message_embeddings.npy")            # shape (n_messages, 768)

km = KMeans(n_clusters=8, n_init=10, random_state=0).fit(emb)
print("silhouette:", round(silhouette_score(emb, km.labels_), 3))

xy = PCA(n_components=2).fit_transform(emb)         # for plotting
outlier = IsolationForest(random_state=0).fit_predict(emb) == -1
print(outlier.sum(), "unusual messages to review")`, caption: 'Clustering, reduction and anomaly detection all run on the same unlabelled matrix.' },
    details: [
      'The number of clusters is a choice. Try several values and judge by usefulness as well as by scores.',
      'Distances behave oddly in very high dimensions; cosine similarity on normalised embeddings usually works better than raw Euclidean distance.',
      't-SNE and UMAP plots are good for exploring but can distort global distances; do not over-read the space between clusters.',
      'Unsupervised results often become the seed for supervised work: once clusters are named, they can be labelled and a classifier trained.',
    ],
    myths: [
      ['"Clusters are natural categories waiting to be found."', 'Clusters depend on features, distance and algorithm. Different choices give different, equally valid groupings.'],
      ['"Anomalies are always errors or attacks."', 'Many are rare but legitimate. Anomaly detection prioritises review; it does not decide guilt.'],
    ],
    recap: ['Unsupervised learning finds structure without labels.', 'Cluster, reduce dimensions and detect anomalies.', 'Evaluate by inspection, stability and usefulness.'],
    quiz: [
      Q('You want to discover what themes appear in 50,000 unlabelled support messages. Which approach fits?', ['Regression', 'Clustering embeddings', 'Supervised classification', 'Reinforcement learning'], 1, 'Clustering groups similar messages without needing labels, revealing themes to name.'),
      Q('What is the main challenge in evaluating unsupervised results?', ['They are too slow', 'There is no ground truth to compare with', 'They need GPUs', 'They always overfit'], 1, 'Without labels you rely on internal scores, stability checks and expert judgement.'),
    ],
    refs: ['sklearn-clustering', 'sklearn-decomposition', 'islp'],
  },
  {
    id: 'p4-1-reinforcement-learning-fundamentals', minutes: 15, level: 'Intermediate',
    summary: 'Reinforcement learning trains an agent to choose actions that maximise long-term reward through interaction. States, actions, rewards, returns, exploration and value estimates are the core ideas, and they underpin preference tuning of LLMs.',
    keywords: ['reinforcement learning', 'agent', 'environment', 'state', 'action', 'reward', 'policy', 'return', 'discount factor', 'exploration', 'q-learning', 'rlhf'],
    goals: ['Describe the agent and environment loop', 'Compute a discounted return', 'Explain the exploration versus exploitation trade-off', 'Apply one Q-learning update by hand', 'Connect RL to preference tuning of LLMs'],
    what: 'In **reinforcement learning (RL)** an **agent** repeatedly observes a **state**, takes an **action**, and receives a **reward** and the next state from the **environment**. Its goal is a **policy** (a rule for choosing actions) that maximises the expected **return**: the sum of future rewards, usually **discounted** so sooner rewards count more.',
    why: 'RL fits problems where actions have delayed consequences and no one can label the right action directly: game playing, robotics, recommendation sequences, resource scheduling. For AI engineers its biggest impact is in LLMs: reinforcement learning from human feedback (RLHF) and related methods shape how chat models behave.',
    analogy: 'Training a dog with treats. The dog tries things, gets a treat for good behaviour, and gradually learns which actions in which situations lead to treats, even when the treat comes a few seconds after the action.',
    steps: [
      S('Agent, environment, reward', 'LOOP', 'At each time step the agent sees state s, picks action a, and the environment returns reward r and next state s\'. This loop repeats until an episode ends, for example when a goal is reached.', {
        ents: {
          ag: bot(...xy(-220, 0), { label: 'agent (policy)' }),
          en: blk(...xy(220, 0), { w: 3, d: 3, h: 16, color: 'teal', label: 'environment', icon: 'globe' }),
          c: card(0, -150, 'one time step', ['observe state s', 'choose action a', 'receive reward r and next state s\''], { tone: 'paper' }),
        },
        links: { a: ln('ag', 'en', { label: 'a' }), b: ln('en', 'ag', { label: 's\', r', curve: 0.3 }) },
      }, { hud: [['Episode step', 1]], events: [pk('a', 'action', { c: 'user' }), pk('b', 'state, reward', { c: 'ok' })] }),
      S('A small grid world', 'GRID', 'The agent starts in the bottom-left cell and can move up, down, left or right. Reaching the goal gives +1; falling in the pit gives -1; every other step gives 0. The agent must learn a path that avoids the pit.', {
        ents: {
          ag: null, en: null, c: null,
          g: mx(-130, 0, [['', '', '', 'goal +1'], ['', 'pit -1', '', ''], ['', '', '', ''], ['start', '', '', '']], { title: 'grid world', cell: 64, cellH: 48, fs: 10, hl: { '0,3': 'g', '1,1': 'r', '3,0': 'b' } }),
          k: card(250, 0, 'cells', [{ t: 'goal: reward +1, episode ends', c: 'g' }, { t: 'pit: reward -1, episode ends', c: 'r' }, { t: 'start: bottom-left', c: 'b' }, 'every other move: reward 0'], { tone: 'paper' }),
        },
      }, { hud: [['Actions', 'up, down, left, right']] }),
      S('Returns and discounting', 'RETURN', 'The return adds up future rewards, multiplying each by the discount factor gamma for every step of delay. With gamma = 0.9 and a +1 reward arriving three steps from now, its value today is 0.9 x 0.9 x 0.9 x 1 = 0.729. Shorter paths to the goal are therefore worth more.', {
        ents: {
          g: null, k: null,
          b: bars(-180, 0, [{ l: 'now', v: 0, vl: '0' }, { l: 't+1', v: 0, vl: '0' }, { l: 't+2', v: 0, vl: '0' }, { l: 't+3', v: 1, vl: '+1', c: 'g' }], { title: 'rewards along a path', max: 1 }),
          f: card(220, 0, 'discounted return', ['G = r0 + 0.9 r1 + 0.9² r2 + 0.9³ r3', '  = 0 + 0 + 0 + 0.729 x 1', { t: '  = 0.729', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Gamma', 0.9], ['Return', 0.729]] }),
      S('Explore or exploit?', 'EXPLORE', 'The agent must balance **exploiting** the action that looks best so far with **exploring** others that might be better. A simple rule, epsilon-greedy, picks a random action with probability epsilon (say 10%) and the best-known action otherwise.', {
        ents: {
          b: null, f: null,
          v: bars(-180, 0, [{ l: 'A', v: 0.42, vl: '0.42' }, { l: 'B', v: 0.61, vl: '0.61', c: 'g', hl: true }, { l: 'C', v: 0.18, vl: '0.18 (3 tries)', c: 's' }], { title: 'estimated value per action', max: 1 }),
          e: card(220, 0, 'epsilon-greedy (epsilon = 0.1)', ['90%: choose B (best so far)', '10%: choose at random', { t: 'C might be better: only 3 tries', c: 'o' }], { tone: 'paper' }),
        },
      }, { hud: [['Epsilon', '0.1']] }),
      S('Learning values: Q-learning', 'Q-LEARNING', 'Q-learning keeps an estimate Q(s, a) of the return for each action in each state, and nudges it towards reward + gamma x the best next value. With Q = 0.5, reward 0, best next value 0.8, gamma 0.9 and learning rate 0.1, the target is 0.72 and Q becomes 0.522.', {
        ents: {
          v: null, e: null,
          u: card(0, 0, 'one Q-learning update', ['target = r + gamma x max Q(s\', a\')', '       = 0 + 0.9 x 0.8 = 0.72', 'Q(s, a) <- Q + alpha x (target - Q)', '        = 0.5 + 0.1 x (0.72 - 0.5)', { t: '        = 0.522', c: 'g', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['Q(s, a)', '0.5 -> 0.522', 'good']] }),
      S('RL in LLM training', 'RLHF', 'In preference tuning, the "environment" is a prompt, the "action" is the model\'s whole answer, and the reward comes from a reward model trained on human comparisons (or from AI feedback). An RL algorithm such as PPO updates the LLM to earn higher reward while staying close to its previous behaviour.', {
        ents: {
          u: null,
          p: doc(...xy(-340, 0), { label: 'prompt', color: 'blue' }),
          l: bot(...xy(-120, 0), { label: 'LLM policy' }),
          rm: blk(...xy(120, 0), { w: 2.4, d: 2.4, h: 14, color: 'purple', label: 'reward model', icon: 'scale' }),
          h: usr(...xy(330, -40), { label: 'human preferences' }),
        },
        links: { a: ln('p', 'l'), b: ln('l', 'rm', { label: 'answer' }), c: ln('h', 'rm', { label: 'trained on', style: 'dashed' }), d: ln('rm', 'l', { label: 'reward', curve: 0.3 }) },
      }, { hud: [['Reward source', 'learned from people']], events: [pk('a', 'prompt', { c: 'data' }), pk('b', 'answer', { c: 'token' }), pk('d', 'score 0.83', { c: 'ok' })] }),
    ],
    examples: [
      'Game-playing systems that learned to play by playing against themselves, rewarded only for winning.',
      'A recommendation system that optimises long-term engagement rather than the next click.',
      'Preference tuning that makes a chat model decline harmful requests politely while staying helpful on normal ones.',
    ],
    code: { lang: 'python', title: 'tabular Q-learning on a tiny corridor', src: `
import random

n_states, goal = 5, 4                       # corridor 0..4, reward at state 4
Q = [[0.0, 0.0] for _ in range(n_states)]   # actions: 0 = left, 1 = right
alpha, gamma, eps = 0.1, 0.9, 0.1
random.seed(0)

for episode in range(500):
    s = 0
    while s != goal:
        if random.random() < eps:
            a = random.choice([0, 1])                       # explore
        else:
            a = max((0, 1), key=lambda x: Q[s][x])          # exploit
        s2 = max(0, s - 1) if a == 0 else s + 1
        r = 1.0 if s2 == goal else 0.0
        Q[s][a] += alpha * (r + gamma * max(Q[s2]) - Q[s][a])
        s = s2

print([round(q[1], 2) for q in Q[:goal]])   # values of "right": near [0.73, 0.81, 0.9, 1.0]`, caption: 'The learned values for moving right approach 0.9 to the power of the remaining steps.' },
    details: [
      'Rewards must be designed carefully. Agents exploit loopholes in reward definitions, a problem called reward hacking.',
      'Deep RL replaces the Q table with a neural network so it can handle huge state spaces such as images.',
      'Policy-gradient methods (such as PPO) adjust the policy directly; preference-based alternatives such as DPO skip the explicit reward model.',
      'Most applied AI engineers do not train RL agents, but understanding RL helps when reading about LLM alignment and agent evaluation.',
    ],
    myths: [
      ['"RL learns from labelled correct actions."', 'It learns from rewards, which only say how good an outcome was, often after a delay, not which action was right.'],
      ['"An LLM agent that uses tools is doing reinforcement learning."', 'Most agents just prompt a fixed model in a loop. RL only happens if the model\'s weights are updated from rewards.'],
    ],
    recap: ['Agent observes state, acts, gets reward and next state.', 'Returns sum discounted future rewards; explore versus exploit.', 'Q-learning updates value estimates; RLHF applies RL to LLM answers.'],
    quiz: [
      Q('With gamma = 0.9, what is a reward of +1 received two steps from now worth today?', ['0.9', '0.81', '1', '0.729'], 1, 'Each step of delay multiplies by 0.9, so two steps give 0.9 x 0.9 = 0.81.'),
      Q('Why does an agent sometimes take a random action?', ['To save compute', 'To explore actions that might be better than its current best', 'Because rewards are random', 'To end the episode'], 1, 'Without exploration an agent can lock onto a mediocre action it happened to try first.'),
      Q('In RLHF, where does the reward usually come from?', ['A fixed formula', 'A reward model trained on human preference comparisons', 'The number of tokens', 'The user\'s IP address'], 1, 'People compare answers, a reward model learns those preferences, and it scores new answers during RL.'),
    ],
    refs: ['sutton-barto', 'spinningup', 'instructgpt', 'gymnasium'],
  },
  {
    id: 'p4-1-training-validation-and-testing', minutes: 12, level: 'Beginner',
    summary: 'Data is divided into a training set to fit the model, a validation set to choose between models and settings, and a test set used once to estimate real-world performance. Keeping these roles separate is what makes reported results trustworthy.',
    keywords: ['training set', 'validation set', 'test set', 'holdout', 'model selection', 'generalisation', 'overfitting to the test set', 'data split'],
    goals: ['State the purpose of training, validation and test sets', 'Select a model with the validation set', 'Explain why the test set is used only once', 'Recognise when results are over-optimistic'],
    what: 'The **training set** is the data the model learns its parameters from. The **validation set** (or development set) is used to compare models, features and hyperparameters, and to decide when to stop training. The **test set** is held back until the end to give an unbiased estimate of performance on new data.',
    why: 'Every decision you make by looking at a dataset tunes the system to that data. If you choose a model by test score, the test score is no longer an honest estimate. Teams that blur these roles ship models that look excellent in reports and disappoint in production; the same applies to prompt tuning and LLM evaluation sets.',
    analogy: 'Homework (training), practice exams that guide what you study next (validation), and the final exam taken once (test). If you see the final exam questions while studying, your grade no longer shows what you know.',
    steps: [
      S('Three sets, three jobs', 'ROLES', 'A common split is 70% training, 15% validation and 15% test, but the right sizes depend on data volume. What matters is that each set has one job and the sets do not overlap.', {
        ents: {
          tr: card(-300, 0, 'training', ['fit parameters', 'seen every epoch'], { tone: 'blue' }),
          va: card(0, 0, 'validation', ['compare models', 'tune settings', 'early stopping'], { tone: 'amber' }),
          te: card(300, 0, 'test', ['final estimate', 'touched once'], { tone: 'green' }),
        },
      }, { hud: [['Overlap', 'none', 'good']] }),
      S('Choose with validation', 'SELECT', 'Train several candidates on the training set and compare them on the validation set. Pick the best one here; do not look at test scores while choosing.', {
        ents: {
          tr: null, va: null, te: null,
          t: tbl(0, 0, ['candidate', 'train acc', 'validation acc'], [['logistic regression', '0.86', '0.85'], ['random forest, depth 8', '0.93', '0.89'], ['random forest, no depth limit', '1.00', '0.86']], { title: 'model selection', hl: { 1: 'g' }, cellC: { '2,1': 'r' } }),
        },
      }, { hud: [['Chosen', 'random forest, depth 8', 'good']] }),
      S('Test once, report honestly', 'TEST', 'After choosing, retrain if you like on training plus validation data, then evaluate a single time on the test set. That number, with its uncertainty, is what you report. If it disappoints, you have learned something; do not keep tweaking against it.', {
        ents: {
          t: null,
          m: blk(...xy(-220, 0), { w: 2.4, d: 2.4, h: 16, color: 'green', label: 'final model', icon: 'brain' }),
          ts: db(...xy(60, 0), { label: 'test set (sealed)' }),
          r: card(300, 0, 'report', ['test accuracy 0.88', '95% CI 0.86 to 0.90', 'n = 1,500'], { tone: 'green' }),
        },
        links: { a: ln('m', 'ts'), b: ln('ts', 'r') },
      }, { hud: [['Test evaluations', 1, 'good']], events: [pk('a', 'predict', { c: 'request' }), pk('b', 'score', { c: 'ok' })] }),
      S('Reusing the test set inflates scores', 'LEAK', 'Each time you check the test set and adjust, you pick changes that happen to suit those particular examples. After many rounds, the best test score climbs even when real performance does not. The gap appears in production.', {
        ents: {
          m: null, ts: null, r: null,
          p: plot(0, 0, { w: 480, h: 260, xr: [0, 40], yr: [0.8, 0.95], title: 'best score after repeated tweaking (illustrative)', xl: 'times the test set was checked', items: { a: curve(fn(n => 0.88 + 0.05 * (1 - Math.exp(-n / 10)), 0, 40, 40), { c: 'r' }), b: hl(0.88, { c: 'g' }), la: label([30, 0.938], 'reported test score', { c: 'r' }), lb: label([30, 0.873], 'true performance', { c: 'g' }) } }),
        },
      }, { hud: [['Reported vs real', 'diverging', 'bad']] }),
      S('Small data: cross-validation', 'SMALL DATA', 'With few examples, a single validation set is noisy. K-fold cross-validation rotates which part of the training data validates, averaging the scores, while the test set still stays sealed. The lesson on cross-validation covers it in detail.', {
        ents: {
          p: null,
          f: heat(-120, 0, Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => (c === r ? 0.9 : 0.25))), { title: '5 folds: bright cell validates', c: 'o', cell: 40 }),
          s: card(230, 0, 'outside the folds', [{ t: 'test set: still sealed', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Validation estimate', 'average of 5']] }),
    ],
    examples: [
      'Choosing between three prompt templates on a 200-question validation set and reporting the winner on a separate 300-question test set.',
      'Using a validation set for early stopping when fine-tuning a classifier, so training halts before it starts overfitting.',
      'A Kaggle-style leaderboard where a private test set prevents teams from tuning to the public scores.',
    ],
    code: { lang: 'python', title: 'train, validate, then test once', src: `
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=10_000, n_features=20, random_state=0)
X_tmp, X_test, y_tmp, y_test = train_test_split(X, y, test_size=0.15, random_state=0)
X_tr, X_val, y_tr, y_val = train_test_split(X_tmp, y_tmp, test_size=0.1765, random_state=0)  # 15% of total

best, best_depth = 0, None
for depth in [4, 8, 16, None]:
    m = RandomForestClassifier(max_depth=depth, random_state=0).fit(X_tr, y_tr)
    score = m.score(X_val, y_val)                  # choose on validation
    if score > best:
        best, best_depth = score, depth

final = RandomForestClassifier(max_depth=best_depth, random_state=0).fit(X_tmp, y_tmp)
print("test accuracy:", round(final.score(X_test, y_test), 3))   # report once`, caption: '0.1765 of the remaining 85% gives a validation set of about 15% of all data.' },
    details: [
      'For very large datasets, a validation and test set of a few thousand examples each may be plenty; the rest can go to training.',
      'Splits must match how the model will be used: by time for forecasting, by group (user, document) when related records exist.',
      'In LLM work, evaluation questions used to tune prompts become a validation set. Keep a separate, untouched set for final claims.',
      'Public benchmarks can leak into model training data. Private, refreshed test sets give more trustworthy comparisons.',
    ],
    myths: [
      ['"Validation and test sets are the same thing."', 'Validation guides decisions; test estimates final performance. Using one set for both makes the estimate optimistic.'],
      ['"A bigger test set fixes test-set reuse."', 'It reduces noise but not the bias from repeatedly tuning against it.'],
    ],
    recap: ['Training fits, validation chooses, test reports.', 'Select models on validation, then test once.', 'Repeated test checks inflate scores; use cross-validation for small data.'],
    quiz: [
      Q('Which set should you use to choose the maximum tree depth?', ['Training', 'Validation', 'Test', 'Any of them'], 1, 'Hyperparameter choices are made on validation data so the test set stays an unbiased judge.'),
      Q('A team tried 40 prompt versions and reported the best test score. What is the risk?', ['None', 'The score is optimistic because choices were tuned to the test set', 'The model will be slower', 'The test set becomes larger'], 1, 'Selecting the best of many tries on the same data captures luck as well as real improvement.'),
    ],
    refs: ['google-mlcc', 'sklearn-cv', 'islp'],
  },
  {
    id: 'p4-1-features-and-labels', minutes: 11, level: 'Beginner',
    summary: 'Features are the inputs a model uses to make a prediction; the label is the answer it learns to predict. Defining both carefully, with only information available at prediction time, decides whether a model is useful.',
    keywords: ['features', 'labels', 'target', 'example', 'feature vector', 'label definition', 'label noise', 'prediction time', 'proxy label'],
    goals: ['Identify features and labels in a dataset', 'Check that features are available at prediction time', 'Write a precise label definition', 'Spot noisy or proxy labels'],
    what: 'An **example** is one row of data. Its **features** (or inputs, x) are the measurable properties the model uses: numbers, categories, text, embeddings. Its **label** (or target, y) is the value we want to predict. A model learns how features relate to labels.',
    why: 'Most failed ML projects fail at this step, not in the algorithm. A feature that secretly contains the answer makes a model look brilliant until launch. A vague label ("good answer", "churned") teaches inconsistent behaviour. The same applies to LLM fine-tuning, where the prompt is the input and the desired completion is the label.',
    analogy: 'A weather forecaster uses today\'s pressure, humidity and wind (features) to predict tomorrow\'s rain (label). Using tomorrow\'s newspaper as a feature would give perfect forecasts, and be useless.',
    steps: [
      S('Rows, features and a label', 'ANATOMY', 'Each row is a customer at a moment in time. The feature columns describe them; the label column records what happened next. The model learns from the pattern between the two.', {
        ents: {
          t: tbl(0, 0, ['tenure_m', 'plan', 'logins_30d', 'tickets_30d', 'label: churned_next_60d'], [['3', 'free', '2', '4', 'yes'], ['26', 'pro', '41', '0', 'no'], ['14', 'team', '18', '1', 'no'], ['1', 'free', '0', '0', 'yes']], { title: 'one row per customer', cellC: { '0,4': 'r', '3,4': 'r' } }),
        },
      }, { hud: [['Features', 4], ['Label', 1]] }),
      S('Only what you know at prediction time', 'AVAILABILITY', 'For every feature ask: will this value exist when the model has to predict? "Cancellation reason" is filled in after churn, so it leaks the label. "Logins in the last 30 days" is known in advance and is fair to use.', {
        ents: {
          t: null,
          g: card(-230, 0, 'available at prediction', [{ t: 'logins_30d', c: 'g' }, { t: 'plan', c: 'g' }, { t: 'tickets_30d', c: 'g' }], { tone: 'green' }),
          b: card(230, 0, 'known only afterwards', [{ t: 'cancellation_reason', c: 'r' }, { t: 'refund_issued', c: 'r' }, { t: 'final_invoice_amount', c: 'r' }], { tone: 'red' }),
        },
      }, { hud: [['Leaky features', 3, 'bad']] }),
      S('Define the label precisely', 'DEFINITION', '"Churned" can mean cancelled, stopped paying, or stopped logging in. Each definition gives a different model. Write it down exactly, including the time window, so every row is labelled the same way.', {
        ents: {
          g: null, b: null,
          d: card(0, 0, 'label definition: churned_next_60d', ['= 1 if the subscription is cancelled', '  or unpaid for 30+ days', '  within 60 days after the snapshot date', '= 0 otherwise', { t: 'trial accounts excluded', c: 'o' }], { tone: 'paper' }),
        },
      }, { hud: [['Ambiguity', 'removed', 'good']] }),
      S('Noisy and proxy labels', 'NOISE', 'Labels are often imperfect: agents pick the wrong category, or we use a **proxy** such as "thumbs down" for "bad answer". Proxies are measurable but biased: users rarely press thumbs down on a confidently wrong answer they believed.', {
        ents: {
          d: null,
          m: meter(0, 0, [{ l: 'labels agreeing with expert review', v: 0.87, vl: '87%', c: 'y' }, { l: 'thumbs-down that are truly bad answers', v: 0.7, vl: '70%', c: 'o' }, { l: 'bad answers that got a thumbs-down', v: 0.15, vl: '15%', c: 'r' }], { title: 'example label audit' }),
        },
      }, { hud: [['Proxy quality', 'check it', 'warn']] }),
      S('Features and labels for LLM tasks', 'LLM', 'In supervised fine-tuning, the input prompt plays the role of the features and the ideal response is the label. The same rules apply: inputs must look like real traffic, and target responses must follow one clear standard.', {
        ents: {
          m: null,
          x: card(-230, 0, 'input (features)', ['system: You are a billing assistant.', 'user: Why was I charged twice?'], { tone: 'blue' }),
          y: card(230, 0, 'target (label)', ['assistant: I can see two charges on', 'March 3. The second is a temporary', 'authorisation that will drop off...'], { tone: 'green' }),
        },
        links: { l: ln('x', 'y', { label: 'learn' }) },
      }, { hud: [['Format', 'prompt -> completion']] }),
    ],
    examples: [
      'A fraud model with features such as amount, merchant category and distance from home, and a label from confirmed chargebacks.',
      'A ticket router with the ticket text embedding as features and the team that finally resolved it as the label.',
      'A fine-tuning set where each example pairs a real user question (input) with an expert-written answer (label).',
    ],
    code: { lang: 'python', title: 'separating features and label', src: `
import pandas as pd

df = pd.read_parquet("customer_snapshots.parquet")

LABEL = "churned_next_60d"
LEAKY = ["cancellation_reason", "refund_issued", "final_invoice_amount"]

X = df.drop(columns=[LABEL, *LEAKY])     # features: only what is known at snapshot time
y = df[LABEL]                            # label

print(X.columns.tolist())
print(y.mean().round(3), "positive rate")`, caption: 'Make the leaky columns an explicit, reviewed list rather than dropping them ad hoc.' },
    details: [
      'Time-stamp every feature and label. Build training rows "as of" a snapshot date so features only use earlier data and labels only later data.',
      'Class balance of the label matters for metrics and thresholds; report it whenever you report results.',
      'Some labels are expensive to obtain (expert review); others arrive late (chargebacks weeks later). Plan for label delay in monitoring.',
      'Feature importance tools can reveal leakage: a single feature dominating a model deserves an audit.',
    ],
    myths: [
      ['"The more columns, the better the model."', 'Irrelevant columns add noise and leaky ones add false confidence. Each feature should be justified and available at prediction time.'],
      ['"Labels are ground truth."', 'Labels are recorded decisions and proxies with their own errors and biases. Audit them like any other data.'],
    ],
    recap: ['Features are inputs; the label is what we predict.', 'Use only information available at prediction time.', 'Define labels precisely and audit noise and proxies.'],
    quiz: [
      Q('Which is a leaky feature for predicting whether a ticket will be escalated?', ['Ticket length', 'Customer plan', 'Name of the escalation manager assigned', 'Time of day'], 2, 'An escalation manager is only assigned after escalation, so the feature contains the answer.'),
      Q('In supervised fine-tuning of an LLM, what is the label?', ['The tokenizer', 'The ideal response to each prompt', 'The model size', 'The temperature'], 1, 'The model learns to produce the target response given the input prompt.'),
    ],
    refs: ['google-mlcc', 'sklearn-pitfalls', 'leakage-paper'],
  },
  {
    id: 'p4-1-model-parameters-and-hyperparameters', minutes: 12, level: 'Beginner',
    summary: 'Parameters are the values a model learns from data, such as weights. Hyperparameters are the settings you choose before training, such as learning rate or tree depth. Tuning hyperparameters on validation data shapes how well parameters are learned.',
    keywords: ['parameters', 'weights', 'bias', 'hyperparameters', 'learning rate', 'tree depth', 'epochs', 'parameter count', 'generation settings'],
    goals: ['Distinguish parameters from hyperparameters', 'Count the parameters of a small network', 'Describe how the learning rate affects training', 'Separate training hyperparameters from LLM generation settings'],
    what: '**Parameters** are internal values learned during training: the weights and biases of a linear model or neural network, the split thresholds of a decision tree. **Hyperparameters** are external choices that control learning or model structure: learning rate, number of layers, tree depth, regularisation strength, batch size, number of epochs.',
    why: 'Model size is quoted in parameters ("a 7-billion-parameter model"), which drives memory, cost and speed. Hyperparameters decide whether training succeeds at all: a bad learning rate can make the same model fail. And for LLM apps, knowing that temperature and max tokens are inference settings, not learned parameters, avoids confusion.',
    analogy: 'Baking: the oven temperature and baking time you set are hyperparameters. How the cake\'s structure forms inside the oven is like the parameters: you do not set it directly, it results from the process.',
    steps: [
      S('Learned versus chosen', 'DEFINITIONS', 'Training changes parameters automatically. You set hyperparameters beforehand and compare choices using validation data.', {
        ents: {
          p: card(-230, 0, 'parameters (learned)', ['linear: w, b', 'tree: split features + thresholds', 'neural net: weight matrices', 'LLM: billions of weights'], { tone: 'green' }),
          h: card(230, 0, 'hyperparameters (chosen)', ['learning rate', 'max tree depth', 'number of layers, width', 'epochs, batch size, regularisation'], { tone: 'amber' }),
        },
      }, { hud: [['Set by', 'training vs you']] }),
      S('Counting parameters', 'COUNT', 'A dense layer from n inputs to m outputs has n x m weights plus m biases. A network from 784 inputs to 128 hidden units to 10 outputs has 784 x 128 + 128 = 100,480 plus 128 x 10 + 10 = 1,290, a total of 101,770 parameters.', {
        ents: {
          p: null, h: null,
          n: net(-150, 0, [6, 4, 3], { title: '784 -> 128 -> 10 (drawn smaller)', w: 300, h: 220 }),
          c: card(240, 0, 'parameter count', ['layer 1: 784 x 128 + 128 = 100,480', 'layer 2: 128 x 10 + 10  =   1,290', { t: 'total               = 101,770', b: 1, c: 'g' }], { tone: 'paper' }),
        },
      }, { hud: [['Parameters', '101,770']] }),
      S('The learning rate matters most', 'LEARNING RATE', 'The learning rate sets the size of each parameter update. Too small and training crawls; too large and the loss bounces or explodes; a good value falls steadily. It is usually the first hyperparameter to tune.', {
        ents: {
          n: null, c: null,
          p: plot(0, 0, { w: 480, h: 260, xr: [0, 50], yr: [0, 3], title: 'training loss for three learning rates (illustrative)', xl: 'step', items: { s: curve(fn(t => 2.6 - 0.016 * t, 0, 50, 40), { c: 'b' }), g: curve(fn(t => 0.25 + 2.35 * Math.exp(-t / 8), 0, 50, 50), { c: 'g' }), b: curve(fn(t => Math.min(2.95, 1.5 + 0.9 * Math.abs(Math.sin(t * 0.9)) + t * 0.012), 0, 50, 100), { c: 'r' }), l1: label([44, 2.0], 'too small', { c: 'b' }), l2: label([44, 0.55], 'good', { c: 'g' }), l3: label([9, 2.85], 'too large', { c: 'r' }) } }),
        },
      }, { hud: [['Tune first', 'learning rate']] }),
      S('Structure hyperparameters', 'CAPACITY', 'Some hyperparameters set model capacity: tree depth, number of layers, number of neighbours. Too little capacity underfits; too much overfits. Validation scores across values show the sweet spot.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 260, xr: [1, 20], yr: [0.6, 1.02], title: 'accuracy vs max tree depth (illustrative)', xl: 'max_depth', items: { t: curve(fn(d => Math.min(1, 0.7 + 0.3 * (1 - Math.exp(-d / 4))), 1, 20, 40), { c: 'b' }), v: curve(fn(d => 0.7 + 0.19 * (1 - Math.exp(-d / 2.5)) - 0.006 * Math.max(0, d - 6) * 1.2, 1, 20, 40), { c: 'o' }), m: vl(7, { c: 'g' }), a: label([16, 0.99], 'train', { c: 'b' }), b: label([16, 0.85], 'validation', { c: 'o' }), c: label([7.5, 0.64], 'best depth', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Choose by', 'validation peak']] }),
      S('LLM settings are not trained', 'LLM SETTINGS', 'For an LLM, the billions of weights are parameters, fixed after training. Temperature, top-p and max tokens are generation settings you choose per request; they change sampling, not what the model knows. Fine-tuning hyperparameters (learning rate, epochs, LoRA rank) apply only when you train.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['value', 'kind', 'when it is set'], [['7 billion weights', 'parameters', 'pretraining and fine-tuning'], ['learning rate, epochs, LoRA rank', 'training hyperparameters', 'before fine-tuning'], ['temperature, top_p, max_tokens', 'generation settings', 'on every request']], { title: 'three kinds of numbers around an LLM', hl: { 2: 'b' } }),
        },
      }, { hud: [['Temperature', 'not learned']] }),
    ],
    examples: [
      'Tuning `max_depth` and `n_estimators` of a random forest by comparing validation scores.',
      'Choosing a smaller LLM because its parameter count fits on one GPU and meets the latency budget.',
      'Lowering temperature for an extraction task to make outputs more deterministic, without changing the model.',
    ],
    code: { lang: 'python', title: 'parameters and hyperparameters in code', src: `
import torch.nn as nn
from sklearn.ensemble import RandomForestClassifier

# hyperparameters: chosen before training
rf = RandomForestClassifier(n_estimators=200, max_depth=8, random_state=0)

# parameters: learned inside .fit (the trees' splits and thresholds)
# rf.fit(X_train, y_train)

net = nn.Sequential(nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))
print(sum(p.numel() for p in net.parameters()))   # 101770 learnable parameters`, caption: 'Constructor arguments are hyperparameters; what fit or training produces are parameters.' },
    details: [
      'Parameter count roughly sets memory for weights: about 2 bytes per parameter in 16-bit precision, so 7 billion parameters need around 14 GB before any other overhead.',
      'Hyperparameters interact: a larger batch size often allows a larger learning rate.',
      'Learning rate schedules (warm-up, then decay) are hyperparameters too, and matter a lot for neural networks.',
      'Record every hyperparameter with every experiment so results can be reproduced and compared.',
    ],
    myths: [
      ['"More parameters always means a better model."', 'Bigger models can be better, but training data, training method and the task matter as much. Smaller tuned models often win on narrow tasks.'],
      ['"Temperature is a model parameter."', 'It is a sampling setting applied at generation time; it does not change any learned weight.'],
    ],
    recap: ['Parameters are learned; hyperparameters are chosen.', 'Dense layer parameters = inputs x outputs + outputs.', 'Learning rate and capacity are key hyperparameters; LLM generation settings are separate.'],
    quiz: [
      Q('How many parameters does a dense layer from 100 inputs to 20 outputs have?', ['120', '2,000', '2,020', '2,100'], 2, 'There are 100 x 20 = 2,000 weights plus 20 biases, giving 2,020 parameters.'),
      Q('Which of these is a hyperparameter?', ['A learned weight', 'The learning rate', 'A tree split threshold', 'A bias term'], 1, 'The learning rate is chosen before training; the others are learned during training.'),
      Q('Changing an LLM\'s temperature from 0.2 to 0.9 changes:', ['Its learned weights', 'How it samples tokens from its predicted distribution', 'Its parameter count', 'Its training data'], 1, 'Temperature reshapes the probability distribution at generation time; weights are untouched.'),
    ],
    refs: ['google-mlcc', 'sklearn-grid', 'd2l-gd'],
  },
];
