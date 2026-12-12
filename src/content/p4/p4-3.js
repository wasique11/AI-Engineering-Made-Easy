// Phase 4, section 3: Model Training
import { Q, S, area, bars, card, curve, fn, gauss, heat, hl, label, line, ln, mx, pk, plot, pts, rng, stk, tbl, toks, vl, xy, blk, db } from '../../engine/kit.js';

const r2 = v => Math.round(v * 100) / 100;

// 15 noisy points from sin(2 pi x) and polynomial fits of degree 1, 4 and 12 (computed with scikit-learn)
const OP = [[0.03, 0.29], [0.14, 0.79], [0.3, 0.89], [0.31, 0.77], [0.33, 0.83], [0.41, 0.54], [0.42, 0.41], [0.51, 0.18], [0.54, -0.04], [0.55, -0.85], [0.75, -1.38], [0.79, -1.01], [0.83, -0.97], [0.95, -0.27], [0.95, -0.26]];
const OD1 = [[0.028, 0.96], [0.058, 0.9], [0.089, 0.84], [0.12, 0.78], [0.151, 0.72], [0.181, 0.66], [0.212, 0.6], [0.243, 0.54], [0.274, 0.48], [0.304, 0.42], [0.335, 0.36], [0.366, 0.3], [0.397, 0.24], [0.427, 0.18], [0.458, 0.12], [0.489, 0.06], [0.52, -0.0], [0.551, -0.06], [0.581, -0.12], [0.612, -0.18], [0.643, -0.24], [0.674, -0.3], [0.704, -0.36], [0.735, -0.42], [0.766, -0.48], [0.797, -0.54], [0.827, -0.6], [0.858, -0.66], [0.889, -0.72], [0.92, -0.78], [0.95, -0.84]];
const OD4 = [[0.028, 0.26], [0.058, 0.47], [0.089, 0.65], [0.12, 0.78], [0.151, 0.88], [0.181, 0.94], [0.212, 0.97], [0.243, 0.96], [0.274, 0.93], [0.304, 0.86], [0.335, 0.77], [0.366, 0.66], [0.397, 0.53], [0.427, 0.38], [0.458, 0.21], [0.489, 0.04], [0.52, -0.14], [0.551, -0.32], [0.581, -0.49], [0.612, -0.66], [0.643, -0.81], [0.674, -0.94], [0.704, -1.05], [0.735, -1.13], [0.766, -1.16], [0.797, -1.16], [0.827, -1.1], [0.858, -0.99], [0.889, -0.81], [0.92, -0.56], [0.95, -0.23]];
const OD12 = [[0.028, 0.29], [0.058, 0.14], [0.089, 0.31], [0.12, 0.59], [0.151, 0.85], [0.181, 1.01], [0.212, 1.07], [0.243, 1.04], [0.274, 0.95], [0.304, 0.85], [0.335, 0.75], [0.366, 0.67], [0.397, 0.59], [0.427, 0.51], [0.458, 0.38], [0.489, 0.18], [0.52, -0.1], [0.551, -0.46], [0.581, -0.88], [0.612, -1.3], [0.643, -1.63], [0.674, -1.82], [0.704, -1.81], [0.735, -1.59], [0.766, -1.26], [0.797, -0.97], [0.827, -0.93], [0.858, -1.32], [0.889, -2.02], [0.92, -2.31], [0.95, -0.14]];

// train and validation MSE by polynomial degree for the data above (scikit-learn, 200 validation points)
const DEG = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const TRE = [0.245, 0.245, 0.038, 0.035, 0.032, 0.027, 0.027, 0.026, 0.026];
const VAE = [0.23, 0.23, 0.046, 0.048, 0.044, 0.09, 0.083, 0.078, 0.074];

// grid versus random search points in a 2-D hyperparameter space
const GR = []; for (const a of [2, 5, 8]) for (const b of [2, 5, 8]) GR.push([a, b, 's']);
const RR = rng(83); const RS = Array.from({ length: 9 }, () => [r2(0.5 + RR() * 9), r2(0.5 + RR() * 9), 'o']);

export default [
  {
    id: 'p4-3-feature-engineering', minutes: 13, level: 'Beginner',
    summary: 'Feature engineering turns raw records into numeric columns a model can learn from: dates into hours and weekdays, categories into one-hot columns, counts into ratios, and text into vectors.',
    keywords: ['feature engineering', 'one-hot encoding', 'scaling', 'standardisation', 'ratios', 'date features', 'columntransformer', 'embeddings', 'tf-idf'],
    goals: ['Turn dates, categories, numbers and text into model-ready features', 'Explain why ratios and domain features often beat raw columns', 'Build preprocessing as a reusable pipeline', 'Avoid fitting preprocessing on test data'],
    what: '**Feature engineering** is the work of turning raw data into the input columns (**features**) a model uses. Typical moves are extracting parts of timestamps, **one-hot encoding** categories, **scaling** numbers, building **ratios** and counts from domain knowledge, and turning text into vectors with **TF-IDF** or **embeddings**. In scikit-learn these steps live in a `ColumnTransformer` inside a pipeline, so the same transformations run at training and prediction time.',
    why: 'For tabular problems, good features usually matter more than the choice of algorithm. A model cannot learn "night-time tickets escalate more" from a raw timestamp string, but it can from an hour column. Engineering features well also makes simple, cheap models competitive, and keeping the steps in a pipeline prevents training and serving from drifting apart.',
    analogy: 'A chef preparing ingredients: washing, chopping and measuring before cooking. The same recipe gives a far better dish when the ingredients are prepared well, and the prep must be done the same way every time.',
    steps: [
      S('Raw rows are not features yet', 'RAW', 'A support conversation arrives as a timestamp, a plan name and two counts. A model needs numbers with consistent meaning, so each raw field has to be turned into one or more numeric columns.', {
        ents: {
          t: tbl(0, -20, ['created_at', 'plan', 'messages', 'chars'], [['2026-03-02 09:15', 'free', '3', '420'], ['2026-03-07 22:40', 'pro', '12', '2900'], ['2026-03-09 14:05', 'enterprise', '7', '1150']], { title: 'raw conversations', hl: { 1: 'o' } }),
        },
      }, { hud: [['Raw columns', 4]] }),
      S('Dates become hours and weekdays', 'DATES', 'From the timestamp we extract the hour (22) and a weekend flag (7 March 2026 is a Saturday, so 1). Patterns such as "late-night tickets need more help" become learnable. For cyclic values like hour, some teams add sine and cosine versions so 23:00 sits next to 00:00.', {
        ents: {
          t: null,
          a: toks(-250, 0, [{ t: '2026-03-07 22:40', c: 'o' }], { title: 'raw' }),
          b: toks(150, -50, [{ t: '22', sub: 'hour' }, { t: '1', sub: 'is_weekend', c: 'g' }], { title: 'engineered' }),
          c: card(150, 80, 'cyclic option', ['hour_sin = sin(2 pi x hour / 24)', 'hour_cos = cos(2 pi x hour / 24)'], { tone: 'sand' }),
        },
        links: { ab: ln('a', 'b', { label: '.dt.hour, .dt.dayofweek' }) },
      }, { hud: [['New features', 2]], events: [pk('ab', 'extract')] }),
      S('Categories become one-hot columns', 'ENCODE', 'Plan names have no order a model can use as a number, so one-hot encoding makes one 0/1 column per plan. The "pro" row becomes [0, 0, 1] across enterprise, free and pro. Unknown plans at prediction time map to all zeros with `handle_unknown="ignore"`.', {
        ents: {
          a: null, b: null, c: null,
          m: mx(0, 0, [[0, 1, 0], [0, 0, 1], [1, 0, 0]], { title: 'plan, one-hot', rowLabels: ['free', 'pro', 'enterprise'], colLabels: ['enterprise', 'free', 'pro'], hl: 'r1', cell: 54 }),
        },
      }, { hud: [['Columns per category', 1]] }),
      S('Ratios carry domain knowledge', 'RATIOS', 'Raw counts mix two things: how long a conversation is and how wordy each message is. Dividing characters by messages gives characters per message: 140, 241.7 and 164.3 for the three rows. Ratios, rates and differences like this often predict better than either raw column.', {
        ents: {
          m: null,
          b: bars(0, 0, [{ l: 'free', v: 140, vl: '140' }, { l: 'pro', v: 241.7, vl: '241.7', c: 'o', hl: 1 }, { l: 'enterprise', v: 164.3, vl: '164.3' }], { title: 'chars per message', max: 260 }),
        },
      }, { hud: [['Feature', 'chars / messages']] }),
      S('One pipeline for every step', 'PIPELINE', 'A ColumnTransformer applies one-hot encoding to the plan, standard scaling to the numeric columns and passes the weekend flag through. Fitted on training data only, it produces 7 columns and is saved with the model so serving uses identical transformations.', {
        ents: {
          b: null,
          r: db(...xy(-330, 0), { label: 'raw rows', color: 'store' }),
          ct: blk(...xy(-60, 0), { label: 'ColumnTransformer', color: 'blue' }),
          f: card(260, 0, 'output: 7 columns', ['cat__plan_enterprise', 'cat__plan_free', 'cat__plan_pro', 'num__messages', 'num__chars_per_msg', 'num__hour', 'flag__is_weekend'], { tone: 'green' }),
        },
        links: { a: ln('r', 'ct'), b: ln('ct', 'f') },
      }, { hud: [['Shape', '(3, 7)', 'good']], events: [pk('a', 'fit on train'), pk('b', 'transform')] }),
    ],
    examples: [
      'Turning ticket timestamps into hour, weekday and "days since signup" features for an escalation model.',
      'Encoding the product area and customer plan of a support request as one-hot columns.',
      'Adding a sentence embedding of the ticket text as 384 numeric features next to the tabular ones.',
    ],
    code: { lang: 'python', title: 'dates, categories and ratios in one ColumnTransformer', src: `
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.DataFrame({
    "created_at": pd.to_datetime(["2026-03-02 09:15", "2026-03-07 22:40", "2026-03-09 14:05"]),
    "plan": ["free", "pro", "enterprise"],
    "messages": [3, 12, 7],
    "chars": [420, 2900, 1150],
})
df["hour"] = df["created_at"].dt.hour
df["is_weekend"] = (df["created_at"].dt.dayofweek >= 5).astype(int)
df["chars_per_msg"] = df["chars"] / df["messages"]

prep = ColumnTransformer([
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["plan"]),
    ("num", StandardScaler(), ["messages", "chars_per_msg", "hour"]),
    ("flag", "passthrough", ["is_weekend"]),
])
X = prep.fit_transform(df)
print(X.shape)
print(list(prep.get_feature_names_out()))
print(df[["hour", "is_weekend", "chars_per_msg"]].round(1).values.tolist())`, caption: 'Output: (3, 7), the seven feature names above, and [[9.0, 0.0, 140.0], [22.0, 1.0, 241.7], [14.0, 0.0, 164.3]].' },
    details: [
      'Fit encoders and scalers on training data only. Fitting them on all the data lets test statistics leak into training.',
      'Tree-based models do not need scaling; linear models, SVMs, KNN and neural networks do.',
      'High-cardinality categories (thousands of values) can use target encoding with cross-fitting, hashing, or learned embeddings instead of one-hot columns.',
      'Every engineered feature must be computable at prediction time. A "resolution time" feature is useless for predicting escalation at ticket creation.',
    ],
    myths: [
      ['"Deep learning makes feature engineering obsolete."', 'For images and text, learned representations replaced most hand-crafted features. For tabular data, domain features still give large gains, even for boosted trees.'],
      ['"More features are always better."', 'Irrelevant features add noise, cost and leakage risk. Add features that carry real signal and remove ones that do not.'],
    ],
    recap: ['Features are the numeric columns a model learns from.', 'Extract dates, encode categories, scale numbers and build ratios from domain knowledge.', 'Put every step in a pipeline fitted on training data only.'],
    quiz: [
      Q('Why one-hot encode a "plan" column instead of mapping free=1, pro=2, enterprise=3?', ['One-hot is smaller', 'The numeric mapping invents an order and spacing the model would treat as meaningful', 'Models cannot read integers', 'It is required by pandas'], 1, 'Mapping categories to 1, 2, 3 tells a linear model that enterprise is "three times" free, which is not true.'),
      Q('Where should a StandardScaler be fitted?', ['On all data before splitting', 'On the training data only, then applied to validation and test data', 'On the test data', 'Separately on each dataset'], 1, 'Fitting on training data only keeps test statistics out of the model, which keeps the evaluation honest.'),
      Q('Which feature cannot be used to predict escalation at the moment a ticket is created?', ['Hour of creation', 'Customer plan', 'Total time until the ticket was resolved', 'Length of the first message'], 2, 'Resolution time is only known after the ticket ends, so it would not exist at prediction time and would leak the outcome.'),
    ],
    refs: ['sklearn-preprocessing', 'sklearn-pipeline', 'sklearn-feature-extraction', 'google-mlcc'],
  },
  {
    id: 'p4-3-feature-selection', minutes: 11, level: 'Intermediate',
    summary: 'Feature selection keeps the columns that carry signal and drops the rest. Fewer, better features can improve accuracy, speed and explainability, but selection must happen inside cross-validation.',
    keywords: ['feature selection', 'filter methods', 'wrapper methods', 'embedded methods', 'selectkbest', 'mutual information', 'l1', 'permutation importance', 'rfe'],
    goals: ['Name the three families of selection methods', 'Explain why irrelevant features can hurt', 'Run selection inside a pipeline', 'Read a before and after comparison honestly'],
    what: '**Feature selection** chooses a subset of features to train on. **Filter** methods score each feature on its own (correlation, ANOVA F-test, mutual information). **Wrapper** methods train models on different subsets, such as recursive feature elimination (RFE). **Embedded** methods select during training, such as L1 (Lasso) penalties that push weights to zero or tree importances.',
    why: 'With many noisy columns and few rows, models fit the noise. Removing irrelevant features can raise validation accuracy, cut training and serving cost, and make the model easier to explain. It also reduces the number of upstream data sources that can break in production.',
    analogy: 'Packing for a hike: every extra item adds weight. You keep what you will actually use and leave the rest, but you decide based on the trip, not on a single item in isolation.',
    steps: [
      S('Many columns, few useful', 'PROBLEM', 'A dataset with 300 rows and 200 features, of which only 5 carry signal. A logistic regression on all 200 has plenty of room to fit noise.', {
        ents: {
          h: heat(0, 0, Array.from({ length: 4 }, (_, r) => Array.from({ length: 20 }, (_, c) => ([2, 7, 11, 15, 18].includes(c) && r === 0 ? 0.95 : 0.12))), { title: '200 features (20 shown): bright = informative', c: 'g', cell: 20 }),
        },
      }, { hud: [['Features', 200], ['Informative', 5]] }),
      S('Filter: score each feature', 'FILTER', 'A filter method gives each feature a score against the label, for example the ANOVA F statistic, and keeps the top k. It is fast but judges features one at a time, so it can miss features that only matter together.', {
        ents: {
          h: null,
          b: bars(0, 0, [{ l: 'f2', v: 9, c: 'g' }, { l: 'f7', v: 8, c: 'g' }, { l: 'f11', v: 7, c: 'g' }, { l: 'f15', v: 6.5, c: 'g' }, { l: 'f18', v: 6, c: 'g' }, { l: 'f40', v: 2.1, c: 's' }, { l: 'f93', v: 1.6, c: 's' }, { l: 'f150', v: 1.2, c: 's' }], { title: 'F-score per feature (illustrative)', max: 10 }),
        },
      }, { hud: [['Method', 'SelectKBest']] }),
      S('Wrapper and embedded methods', 'OTHER', 'Wrapper methods such as RFE repeatedly train a model and drop the weakest features, which is accurate but slow. Embedded methods select while training: an L1 penalty sets many coefficients to exactly zero, and tree models rank features by how much they help splits.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['family', 'example', 'cost', 'sees interactions'], [['filter', 'SelectKBest(f_classif)', 'low', 'no'], ['wrapper', 'RFE, sequential selection', 'high', 'yes'], ['embedded', 'Lasso, tree importance', 'medium', 'partly']], { title: 'three families' }),
        },
      }, { hud: [['Choose by', 'data size and budget']] }),
      S('Measured result', 'RESULT', 'With 5-fold cross-validation, logistic regression on all 200 features scores 0.69 accuracy. Keeping the top 10 by F-score, chosen inside each training fold, raises it to 0.813.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'all 200', v: 0.69, vl: '0.690', c: 's' }, { l: 'top 10', v: 0.813, vl: '0.813', c: 'g', hl: 1 }], { title: '5-fold CV accuracy', max: 1 }),
        },
      }, { hud: [['Gain', '+0.123', 'good']] }),
      S('Select inside the folds', 'RULE', 'If you pick features using all rows and then cross-validate, the selection has already seen the validation labels and the score is inflated. Putting the selector inside a pipeline re-runs it on each training fold.', {
        ents: {
          b: null,
          w: card(-220, 0, 'wrong', ['select features on all rows', 'then cross-validate', { t: 'score looks better than reality', c: 'r' }], { tone: 'red' }),
          r: card(220, 0, 'right', ['pipeline(selector, model)', 'cross-validate the pipeline', { t: 'selection repeated per fold', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Leakage risk', 'avoided', 'good']] }),
    ],
    examples: [
      'Cutting a churn model from 300 logged product events to the 25 that matter, so fewer data feeds must stay healthy.',
      'Using L1-regularised logistic regression on TF-IDF features to keep a few thousand informative words.',
      'Checking permutation importance to find and remove a feature that only adds noise.',
    ],
    code: { lang: 'python', title: 'selection inside a pipeline', src: `
from sklearn.datasets import make_classification
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

X, y = make_classification(n_samples=300, n_features=200, n_informative=5,
                           n_redundant=0, random_state=0)
all_feats = make_pipeline(LogisticRegression(max_iter=2000))
top10 = make_pipeline(SelectKBest(f_classif, k=10), LogisticRegression(max_iter=2000))
print("all 200:", cross_val_score(all_feats, X, y, cv=5).mean().round(3))
print("top 10: ", cross_val_score(top10, X, y, cv=5).mean().round(3))`, caption: 'Output on this synthetic data: all 200: 0.69 and top 10: 0.813.' },
    details: [
      'Mutual information (`mutual_info_classif`) catches non-linear relationships that the F-test misses.',
      'Highly correlated features split importance between them; dropping one of a correlated pair often costs nothing.',
      'Permutation importance on a validation set measures how much the score drops when a feature is shuffled, a model-agnostic check.',
      'Tune k (the number of features) like any other hyperparameter, with cross-validation.',
    ],
    myths: [
      ['"Feature selection always improves accuracy."', 'With enough data and a regularised model, selection may change little. Its main benefits can be cost and simplicity.'],
      ['"Low importance means the feature is useless."', 'Importance can be split across correlated features, and a feature can matter only in combination with others.'],
    ],
    recap: ['Filter, wrapper and embedded methods trade speed for thoroughness.', 'Fewer noisy features can raise validation scores.', 'Always run selection inside the cross-validation loop.'],
    quiz: [
      Q('What is a weakness of filter methods?', ['They are slow', 'They judge each feature alone and can miss features that matter only together', 'They require labels to be numeric', 'They always remove all features'], 1, 'Filters score features one at a time, so interactions between features are invisible to them.'),
      Q('Why is selecting features on the full dataset before cross-validation a problem?', ['It is slower', 'The selector has seen the validation labels, so the CV score is optimistic', 'It removes too few features', 'Cross-validation forbids it'], 1, 'Selection used information from the validation folds, which leaks the labels and inflates the score.'),
    ],
    refs: ['sklearn-feature-selection', 'sklearn-inspection', 'sklearn-pipeline', 'esl'],
  },
  {
    id: 'p4-3-training-and-validation-splits', minutes: 11, level: 'Beginner',
    summary: 'Splitting data into training, validation and test sets lets you fit, tune and finally measure a model on separate examples. How you split, by row, by group or by time, decides whether the measurement is honest.',
    keywords: ['train test split', 'validation set', 'test set', 'stratified split', 'group split', 'time-based split', 'holdout', 'data split'],
    goals: ['Explain the role of each split', 'Use stratification for rare classes', 'Choose group or time splits when rows are related', 'Pick sensible split sizes'],
    what: 'A **split** divides labelled data into a **training set** to fit parameters, a **validation set** to compare models and tune settings, and a **test set** used once at the end. A **stratified** split keeps class proportions the same in each part. A **group** split keeps all rows from one user or document together. A **time** split trains on the past and tests on the future.',
    why: 'A model is only useful on data it has not seen. If near-identical rows, the same user or future information appear in both training and test sets, the test score is too optimistic and the model disappoints in production. Correct splitting is the cheapest protection against that.',
    analogy: 'A teacher with three sets of questions: homework to learn from, practice quizzes to adjust teaching, and a final exam that nobody sees until exam day.',
    steps: [
      S('Three sets, three jobs', 'ROLES', 'A common starting point is 70% training, 15% validation and 15% test. Training data fits the parameters, validation data chooses between models and settings, and the test set gives one final unbiased estimate.', {
        ents: {
          s: stk(...xy(-300, 0), ['test 15%', 'validation 15%', 'train 70%'].reverse(), { label: 'labelled data', colors: ['blue', 'yellow', 'green'] }),
          c: card(150, 0, 'what each set is for', [{ t: 'train: fit parameters', c: 'b' }, { t: 'validation: choose and tune', c: 'o' }, { t: 'test: final estimate, used once', c: 'g' }], { tone: 'paper' }),
        },
      }, { hud: [['Split', '70 / 15 / 15']] }),
      S('Stratify rare classes', 'STRATIFY', 'With 10% positives, a random split could leave the test set with too few. A stratified 80/20 split of 1,000 rows gives 800 training rows with 8.9% positives and 200 test rows with 9.0%, matching the overall rate.', {
        ents: {
          s: null, c: null,
          b: bars(0, 0, [{ l: 'train (800)', v: 8.9, vl: '8.9%' }, { l: 'test (200)', v: 9.0, vl: '9.0%', c: 'g' }], { title: 'positive rate after a stratified split', max: 12 }),
        },
      }, { hud: [['stratify', 'y', 'good']] }),
      S('Keep groups together', 'GROUPS', 'When one user contributes many rows, a random split puts the same user in training and test, and the model gets credit for memorising that user. A group split keeps each user on one side; in the example, 0 users appear in both sets.', {
        ents: {
          b: null,
          w: card(-220, 0, 'random row split', ['user 17: rows in train AND test', { t: 'test score too optimistic', c: 'r' }], { tone: 'red' }),
          g: card(220, 0, 'GroupShuffleSplit', ['user 17: all rows in train', 'user 42: all rows in test', { t: 'overlap: 0 users', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Users in both sets', 0, 'good']] }),
      S('Respect time', 'TIME', 'For forecasting, or any data that changes over time, train on earlier months and validate on later ones. A random split would let the model learn from the future, which it can never do in production.', {
        ents: {
          w: null, g: null,
          p: plot(0, 0, { w: 560, h: 200, xr: [0, 12], yr: [0, 1], title: 'time-based split', ticks: false, items: { tr: { k: 'rect', from: [0, 0.2], to: [8, 0.8], c: 'b', fo: 0.25 }, va: { k: 'rect', from: [8, 0.2], to: [10, 0.8], c: 'o', fo: 0.3 }, te: { k: 'rect', from: [10, 0.2], to: [12, 0.8], c: 'g', fo: 0.3 }, l1: label([4, 0.5], 'train: Jan to Aug'), l2: label([9, 0.5], 'val: Sep-Oct'), l3: label([11, 0.5], 'test: Nov-Dec') } }),
        },
      }, { hud: [['Rule', 'past -> future']] }),
      S('How big should each be?', 'SIZES', 'The validation and test sets need enough examples to measure differences you care about. With 100,000 rows, 5% test is 5,000 examples, plenty for accuracy to within about one percentage point. With 500 rows, use cross-validation instead of a single small validation set.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['data size', 'typical approach'], [['under ~5,000 rows', 'cross-validation + held-out test'], ['tens of thousands', '70 / 15 / 15 or 80 / 10 / 10'], ['millions', '98 / 1 / 1 is often enough']], { title: 'rules of thumb' }),
        },
      }, { hud: [['Goal', 'precise estimates']] }),
    ],
    examples: [
      'Splitting chat logs by conversation ID so that turns from one conversation never straddle train and test.',
      'Validating a demand forecast on the most recent quarter after training on the previous two years.',
      'Keeping a frozen test set of 500 labelled support tickets that is only scored at release time.',
    ],
    code: { lang: 'python', title: 'stratified and group splits', src: `
import numpy as np
from sklearn.model_selection import GroupShuffleSplit, train_test_split

rng = np.random.default_rng(0)
y = (rng.random(1000) < 0.1).astype(int)          # 10% positives
X = rng.normal(size=(1000, 3))
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=0)
print(len(y_tr), len(y_te), y_tr.mean().round(3), y_te.mean().round(3))

users = rng.integers(0, 100, size=1000)           # many rows per user
tr, te = next(GroupShuffleSplit(test_size=0.2, random_state=0).split(X, y, groups=users))
print(len(set(users[tr]) & set(users[te])))        # users in both sets`, caption: 'Output: 800 200 0.089 0.09, then 0 users in both sets.' },
    details: [
      'Set a `random_state` so splits are reproducible and comparisons between models are fair.',
      'Deduplicate before splitting: exact or near-duplicate rows across sets inflate scores, a common issue with scraped text.',
      'If the test set is reused many times for decisions, it slowly becomes a validation set. Keep a truly held-out set for final checks.',
      'For LLM evaluation sets, check that test items were not part of any fine-tuning data.',
    ],
    myths: [
      ['"A random split is always fine."', 'It is fine only when rows are independent and the future looks like the past. Groups and time need their own splits.'],
      ['"The validation set and test set are the same thing."', 'Validation is used repeatedly for decisions; the test set is used once to report the final result.'],
    ],
    recap: ['Train fits, validation chooses, test reports once.', 'Stratify rare classes and keep groups together.', 'For time-dependent data, train on the past and test on the future.'],
    quiz: [
      Q('A dataset has many rows per customer. Which split prevents optimistic scores?', ['Random row split', 'Group split by customer ID', 'Sorting by label', 'Using a larger test set'], 1, 'A group split keeps each customer in only one set, so the model cannot score well by recognising known customers.'),
      Q('What does stratification preserve?', ['Feature scales', 'The class proportions in each split', 'The time order', 'The number of features'], 1, 'Stratified splitting keeps, for example, 10% positives in both the training and test sets.'),
      Q('Why train on the past and test on the future for forecasting?', ['It is faster', 'Production predictions never have access to future data, so the evaluation should not either', 'It uses less memory', 'Random splits are not allowed in scikit-learn'], 1, 'A time-based split mimics deployment: the model only ever knows what happened before the prediction time.'),
    ],
    refs: ['sklearn-cv', 'google-ml-data', 'islp'],
  },
  {
    id: 'p4-3-cross-validation', minutes: 12, level: 'Intermediate',
    summary: 'Cross-validation trains and validates a model several times on different splits of the data and averages the scores. It gives a more reliable estimate than one validation split, especially for small datasets.',
    keywords: ['cross-validation', 'k-fold', 'stratified k-fold', 'group k-fold', 'timeseriessplit', 'nested cross-validation', 'cross_val_score', 'variance of estimate'],
    goals: ['Describe how k-fold cross-validation works', 'Report a mean and spread from fold scores', 'Pick the right variant for groups and time', 'Explain nested cross-validation for tuning'],
    what: 'In **k-fold cross-validation (CV)**, the training data is divided into k equal parts (**folds**). The model is trained k times, each time on k - 1 folds and validated on the remaining one. The k scores are averaged. **Stratified** k-fold keeps class balance in each fold, **group** k-fold keeps groups together, and **TimeSeriesSplit** always validates on later data.',
    why: 'A single validation split can be lucky or unlucky. Averaging over several folds reduces that noise and uses every row for both training and validation. The spread between folds also tells you how stable the model is, which matters when comparing two models whose scores differ by a point.',
    analogy: 'Judging a cook by five different dinners rather than one. A single great or bad night says little; the average and the variation tell you what to expect.',
    steps: [
      S('Rotate the validation fold', 'K-FOLD', 'With 5 folds, each fold takes one turn as the validation set while the other four train the model. Every row is validated exactly once.', {
        ents: {
          f: heat(-120, 0, Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => (c === r ? 0.9 : 0.25))), { title: '5 runs x 5 folds: bright = validation', c: 'o', cell: 40 }),
          c: card(220, 0, 'each run', ['train on 4 folds (80%)', 'validate on 1 fold (20%)', 'record the score'], { tone: 'paper' }),
        },
      }, { hud: [['Runs', 5]] }),
      S('Five scores, not one', 'SCORES', 'A scaled logistic regression on the breast cancer dataset gives fold accuracies of 0.956, 0.974, 0.982, 1.000 and 0.982. One split could have reported anything from 0.956 to 1.000.', {
        ents: {
          f: null, c: null,
          b: bars(0, 0, [{ l: 'fold 1', v: 0.956, vl: '0.956' }, { l: 'fold 2', v: 0.974, vl: '0.974' }, { l: 'fold 3', v: 0.982, vl: '0.982' }, { l: 'fold 4', v: 1, vl: '1.000' }, { l: 'fold 5', v: 0.982, vl: '0.982' }], { title: 'accuracy per fold', max: 1 }),
        },
      }, { hud: [['Range', '0.956 to 1.000']] }),
      S('Report mean and spread', 'REPORT', 'The mean is 0.979 and the standard deviation 0.014. If another model scores 0.982, the difference is well within the fold-to-fold noise, so it is not evidence that one model is better.', {
        ents: {
          b: null,
          c: card(0, 0, 'cross-validated accuracy', [{ t: '0.979 ± 0.014', b: 1, c: 'g' }, 'mean of 5 folds ± standard deviation', 'compare models on the same folds'], { tone: 'green' }),
        },
      }, { hud: [['Mean', 0.979, 'good'], ['Std', 0.014]] }),
      S('Choose the right variant', 'VARIANTS', 'Use stratified folds for classification, group folds when rows share a user or document, and TimeSeriesSplit for time-ordered data. The wrong variant leaks information between folds just as a wrong split does.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['situation', 'splitter'], [['classification', 'StratifiedKFold'], ['many rows per user', 'GroupKFold / StratifiedGroupKFold'], ['time-ordered data', 'TimeSeriesSplit'], ['regression, independent rows', 'KFold(shuffle=True)']], { title: 'scikit-learn splitters' }),
        },
      }, { hud: [['Default k', 5]] }),
      S('Nested CV for tuning', 'NESTED', 'If you tune hyperparameters with CV and report the same CV score, the score is optimistic because you picked the best of many. Nested CV runs the tuning inside each outer training fold, and the outer folds measure the whole procedure.', {
        ents: {
          t: null,
          o: card(-200, 0, 'outer loop (5 folds)', ['estimates final performance', 'never used for tuning'], { tone: 'blue' }),
          i: card(200, 0, 'inner loop (3 folds)', ['tunes hyperparameters', 'inside each outer training fold'], { tone: 'amber' }),
        },
        links: { oi: ln('o', 'i', { label: 'for each outer fold' }) },
      }, { hud: [['Cost', 'outer x inner fits']], events: [pk('oi', 'tune')] }),
    ],
    examples: [
      'Comparing two churn models with the same 5 stratified folds before choosing one.',
      'Estimating a ticket classifier\'s accuracy from only 800 labelled tickets, where a single 20% validation set would be noisy.',
      'Using TimeSeriesSplit to validate a weekly demand forecast on successively later weeks.',
    ],
    code: { lang: 'python', title: 'stratified 5-fold cross-validation', src: `
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
scores = cross_val_score(model, X, y, cv=cv)
print(scores.round(3))
print(scores.mean().round(3), scores.std().round(3))`, caption: 'Output: [0.956 0.974 0.982 1. 0.982], then 0.979 0.014.' },
    details: [
      'Put preprocessing in a pipeline so that each fold fits the scaler and encoder on its own training part.',
      '`cross_validate` returns several metrics and fit times at once; `cross_val_predict` returns out-of-fold predictions for error analysis.',
      'k = 5 or 10 is common. Larger k means more training data per fold but more compute and correlated estimates.',
      'For large deep learning models, a single validation split is usual because each training run is expensive.',
    ],
    myths: [
      ['"Cross-validation replaces the test set."', 'CV is used for model selection. Keep a held-out test set for the final report, or use nested CV.'],
      ['"A higher mean CV score always means a better model."', 'Differences smaller than the fold-to-fold spread may be noise.'],
    ],
    recap: ['k-fold CV trains k times, each time validating on a different fold.', 'Report the mean and the spread.', 'Match the splitter to the data: stratified, grouped or time-based.'],
    quiz: [
      Q('In 5-fold CV, how often is each row used for validation?', ['Never', 'Exactly once', 'Five times', 'It depends on the label'], 1, 'Each row belongs to one fold, and each fold is the validation fold in exactly one of the five runs.'),
      Q('Why is nested CV used when tuning hyperparameters?', ['To train faster', 'Because reporting the score of the best of many settings is optimistic; the outer loop measures the full tuning procedure', 'To use less data', 'To avoid stratification'], 1, 'Picking the maximum of many CV scores overfits to the validation folds; nested CV keeps the outer folds out of that choice.'),
    ],
    refs: ['sklearn-cv', 'sklearn-pitfalls', 'islp', 'esl'],
  },
  {
    id: 'p4-3-hyperparameter-tuning', minutes: 12, level: 'Intermediate',
    summary: 'Hyperparameters are settings chosen before training, such as tree depth or learning rate. Tuning searches for good values using validation scores, with grid search, random search or Bayesian optimisation.',
    keywords: ['hyperparameter tuning', 'grid search', 'random search', 'bayesian optimisation', 'optuna', 'gridsearchcv', 'randomizedsearchcv', 'search space', 'log scale'],
    goals: ['Separate hyperparameters from learned parameters', 'Compare grid, random and Bayesian search', 'Define a search space on the right scale', 'Keep the test set out of tuning'],
    what: '**Hyperparameters** control how a model learns: the regularisation strength C, tree depth, learning rate, number of neighbours. **Tuning** tries different values and keeps the one with the best validation or cross-validation score. **Grid search** tries every combination from a list, **random search** samples combinations, and **Bayesian optimisation** (for example with Optuna) uses past results to choose promising next trials.',
    why: 'Default settings are rarely best for your data. Reasonable tuning often gives a few points of accuracy for free. Done badly, tuning wastes compute or overfits the validation set, so knowing how to search efficiently and honestly matters.',
    analogy: 'Tuning a radio: you turn the dial in steps, listen for the clearest signal, and narrow in. Random search is like trying many dial positions quickly; Bayesian search remembers where the signal was strongest.',
    steps: [
      S('Grid versus random', 'SEARCH', 'Both searches below use 9 trials. The grid tests only 3 distinct values of each hyperparameter. Random search tests 9 distinct values of each, which helps when only one of the two really matters.', {
        ents: {
          g: plot(-220, 0, { w: 300, h: 240, xr: [0, 10], yr: [0, 10], title: 'grid: 3 x 3', ticks: false, items: { d: pts(GR, { r: 6 }) } }),
          r: plot(220, 0, { w: 300, h: 240, xr: [0, 10], yr: [0, 10], title: 'random: 9 samples', ticks: false, items: { d: pts(RS, { r: 6 }) } }),
        },
      }, { hud: [['Trials', '9 each']] }),
      S('Search on a log scale', 'SCALE', 'Values like C, learning rate and gamma matter by orders of magnitude, so sample them log-uniformly: C from 0.01 to 1,000 spends as many trials between 0.01 and 0.1 as between 100 and 1,000.', {
        ents: {
          g: null, r: null,
          t: toks(0, 0, [{ t: '0.01' }, { t: '0.1' }, { t: '1' }, { t: '10' }, { t: '100' }, { t: '1000' }], { title: 'log-uniform C: equal spacing per factor of 10' }),
        },
      }, { hud: [['Sampler', 'loguniform']] }),
      S('A real search', 'RESULT', 'A random search of 40 trials over C and gamma for an RBF SVM on the breast cancer data picked C = 1.313 and gamma = 0.0383. Its cross-validation score was 0.98 and the untouched test set gave 0.965.', {
        ents: {
          t: null,
          c: card(-200, 0, 'best trial', ['C = 1.313', 'gamma = 0.0383', 'CV accuracy 0.980'], { tone: 'green' }),
          d: card(200, 0, 'held-out test', [{ t: 'accuracy 0.965', b: 1 }, 'slightly lower: the best', 'CV score is a bit optimistic'], { tone: 'paper' }),
        },
        links: { cd: ln('c', 'd', { label: 'score once' }) },
      }, { hud: [['CV', 0.98], ['Test', 0.965]], events: [pk('cd', 'final')] }),
      S('Bayesian optimisation', 'SMARTER', 'Tools such as Optuna build a model of which regions scored well and propose the next trial there, and can stop unpromising trials early (pruning). They usually find good settings in fewer trials than random search.', {
        ents: {
          c: null, d: null,
          p: plot(0, 0, { w: 520, h: 230, xr: [0, 40], yr: [0.9, 1], title: 'best score so far vs trial (illustrative)', items: { r: curve(fn(x => 0.9 + 0.07 * (1 - Math.exp(-x / 14)), 0, 40, 40), { c: 's' }), b: curve(fn(x => 0.9 + 0.078 * (1 - Math.exp(-x / 6)), 0, 40, 40), { c: 'g' }), l1: label([30, 0.985], 'Bayesian', { c: 'g' }), l2: label([30, 0.955], 'random', { c: 's' }) } }),
        },
      }, { hud: [['Tool', 'Optuna']] }),
      S('Rules for honest tuning', 'RULES', 'Tune on validation folds only, fix the budget before starting, tune the few settings that matter most, and score the test set once at the end. Record every trial so results can be reproduced.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['model', 'tune first'], [['gradient boosting', 'learning rate, number of trees, depth'], ['random forest', 'max_features, min_samples_leaf'], ['SVM (RBF)', 'C, gamma'], ['logistic regression', 'C (regularisation)']], { title: 'high-impact hyperparameters' }),
        },
      }, { hud: [['Test set', 'used once', 'good']] }),
    ],
    examples: [
      'Random search over learning rate and depth for a gradient-boosted churn model, 50 trials with 5-fold CV.',
      'Using Optuna with pruning to tune a small text classifier\'s learning rate and dropout.',
      'Tuning the decision threshold, a post-training hyperparameter, on validation data to meet a precision target.',
    ],
    code: { lang: 'python', title: 'random search on a log scale', src: `
from scipy.stats import loguniform
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import RandomizedSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=0)
pipe = make_pipeline(StandardScaler(), SVC())
space = {"svc__C": loguniform(1e-2, 1e3), "svc__gamma": loguniform(1e-4, 1e0)}
search = RandomizedSearchCV(pipe, space, n_iter=40, cv=5, random_state=0, n_jobs=-1)
search.fit(X_tr, y_tr)
print({k: round(float(v), 4) for k, v in search.best_params_.items()})
print(round(search.best_score_, 3), round(search.score(X_te, y_te), 3))`, caption: 'Output: {\'svc__C\': 1.313, \'svc__gamma\': 0.0383}, then 0.98 0.965.' },
    details: [
      'Random search was shown by Bergstra and Bengio (2012) to be more efficient than grid search when few hyperparameters matter.',
      '`HalvingRandomSearchCV` in scikit-learn gives many candidates a small budget and keeps only the best for larger budgets.',
      'Use the same CV folds for all trials so differences come from the settings, not the split.',
      'For LLM work, prompt variants and decoding settings are tuned the same way: on a validation set, not the test set.',
    ],
    myths: [
      ['"Tuning can fix a weak model."', 'Tuning usually adds a few points. Better data and features usually matter more.'],
      ['"Grid search is the thorough option."', 'It wastes trials on unimportant dimensions. Random or Bayesian search covers the space better for the same budget.'],
    ],
    recap: ['Hyperparameters are chosen, parameters are learned.', 'Prefer random or Bayesian search on log scales.', 'Tune on validation data and score the test set once.'],
    quiz: [
      Q('Which is a hyperparameter rather than a learned parameter?', ['A linear regression coefficient', 'The maximum depth of a decision tree', 'A neural network weight', 'A split threshold learned by a tree'], 1, 'Maximum depth is set before training; the others are learned from the data during training.'),
      Q('Why sample a learning rate log-uniformly?', ['It is required by scikit-learn', 'Its effect depends on orders of magnitude, so each factor of 10 deserves similar coverage', 'To make it an integer', 'To avoid cross-validation'], 1, 'A uniform sample from 0.0001 to 1 would put almost all trials above 0.1 and barely explore small values.'),
      Q('Why was the test score (0.965) lower than the best CV score (0.98)?', ['The test set was corrupted', 'Choosing the best of 40 CV scores makes that score slightly optimistic', 'SVMs always score lower on test data', 'The scaler was wrong'], 1, 'Selecting the maximum of many noisy estimates favours lucky trials, so a fresh test set usually scores a little lower.'),
    ],
    refs: ['sklearn-grid', 'bergstra-random-search', 'optuna', 'sklearn-cv'],
  },
  {
    id: 'p4-3-baseline-models', minutes: 10, level: 'Beginner',
    summary: 'A baseline is the simplest reasonable predictor, such as always predicting the most common class. Every real model must beat it, and baselines expose misleading metrics on imbalanced data.',
    keywords: ['baseline', 'dummy classifier', 'majority class', 'mean predictor', 'heuristic baseline', 'simple model', 'benchmark'],
    goals: ['Build trivial and simple baselines', 'Use baselines to sanity-check metrics', 'Explain why a baseline comes before a complex model', 'Include rules and prompted LLMs as baselines'],
    what: 'A **baseline model** is a deliberately simple predictor used as a reference. Trivial baselines predict the majority class, the mean, or the last value seen. Simple baselines are a rule written by a domain expert, a logistic regression, or a prompted LLM with no fine-tuning. A new model is only interesting if it clearly beats the relevant baseline.',
    why: 'Without a baseline, a score has no meaning: 95% accuracy is excellent for a balanced problem but worthless if 95% of examples belong to one class. Baselines also catch bugs, show whether ML is needed at all, and set the bar that extra complexity must justify.',
    analogy: 'Before praising a new route-planning app, check it against just following the main road. If the app is only one minute faster, the complexity may not be worth it.',
    steps: [
      S('The majority baseline', 'TRIVIAL', 'On a dataset where 95% of examples are negative, a model that always predicts "negative" scores 0.95 accuracy while catching 0% of positives.', {
        ents: {
          b: bars(0, 0, [{ l: 'accuracy', v: 0.95, vl: '0.95', c: 'g' }, { l: 'recall', v: 0, vl: '0.00', c: 'r' }], { title: 'always predict the majority class', max: 1 }),
        },
      }, { hud: [['Looks', 'great'], ['Is', 'useless', 'bad']] }),
      S('A real model must beat it', 'COMPARE', 'Logistic regression on the same data reaches 0.989 accuracy and 0.806 recall. The accuracy gain over the baseline looks small; the recall gain shows the real value.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['model', 'accuracy', 'recall (positives)'], [['majority baseline', '0.950', '0.000'], ['logistic regression', '0.989', '0.806']], { title: 'same test set', hl: { 1: 'g' } }),
        },
      }, { hud: [['Recall gain', '+0.806', 'good']] }),
      S('A ladder of baselines', 'LADDER', 'Climb from trivial to complex and stop when the gain no longer justifies the cost. Each rung must clearly beat the one below.', {
        ents: {
          t: null,
          s: stk(...xy(-260, 0), ['majority / mean', 'keyword rule', 'logistic regression', 'boosted trees', 'fine-tuned model'], { label: 'baseline ladder', colors: ['slab', 'yellow', 'blue', 'green', 'purple'] }),
          c: card(200, 0, 'at each rung ask', ['how much better?', 'at what cost (latency, money)?', 'is it easier to maintain?'], { tone: 'paper' }),
        },
      }, { hud: [['Stop when', 'gains are small']] }),
      S('Prompted LLMs as baselines', 'LLM', 'For text tasks, a zero-shot or few-shot prompt is a strong and quick baseline. A fine-tuned or classical model must beat it on quality, cost or latency to be worth building.', {
        ents: {
          s: null, c: null,
          q: card(-230, 0, 'baseline A', ['zero-shot prompt', 'no training data', 'quick to set up'], { tone: 'blue' }),
          w: card(230, 0, 'candidate B', ['TF-IDF + logistic regression', 'needs labels', 'cheap and fast to serve'], { tone: 'green' }),
        },
        links: { qw: ln('q', 'w', { label: 'compare on the same eval set' }) },
      }, { hud: [['Measure', 'quality, cost, latency']], events: [pk('qw', 'eval')] }),
    ],
    examples: [
      'Comparing a churn model against "customers who did not log in for 30 days will churn".',
      'Checking a demand forecast against "next week equals this week" (the naive forecast).',
      'Measuring a prompted LLM classifier before deciding to fine-tune a smaller model.',
    ],
    code: { lang: 'python', title: 'DummyClassifier versus a real model', src: `
import numpy as np
from sklearn.datasets import make_classification
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, recall_score
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=5000, weights=[0.95], flip_y=0, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
for name, m in [("majority", DummyClassifier(strategy="most_frequent")),
                ("logistic", LogisticRegression(max_iter=1000))]:
    p = m.fit(X_tr, y_tr).predict(X_te)
    print(name, round(accuracy_score(y_te, p), 3), round(recall_score(y_te, p), 3))`, caption: 'Output: majority 0.95 0.0, then logistic 0.989 0.806.' },
    details: [
      '`DummyClassifier` supports most_frequent, stratified, uniform and constant strategies; `DummyRegressor` predicts the mean, median or a quantile.',
      'For time series, the naive forecast (repeat the last value) and the seasonal naive forecast are standard baselines.',
      'If a complex model only matches a baseline, suspect a bug or a feature pipeline problem before trying a bigger model.',
    ],
    myths: [
      ['"Baselines are a formality."', 'They often reveal that a metric is misleading or that a simple rule already solves most of the problem.'],
      ['"Beating the baseline means the model is good enough."', 'It means the model learned something. Whether it is good enough depends on the product requirement.'],
    ],
    recap: ['Always measure a trivial baseline first.', 'Baselines reveal misleading metrics on imbalanced data.', 'Climb the ladder of complexity only while the gains justify the cost.'],
    quiz: [
      Q('On data that is 95% negative, what accuracy does "always predict negative" get?', ['50%', '5%', '95%', '100%'], 2, 'It is correct on every negative example, which is 95% of the data, while missing every positive.'),
      Q('A complex model scores the same as a logistic regression baseline. What should you suspect first?', ['The baseline is wrong', 'A bug, weak features, or a problem where extra complexity does not help', 'The test set is too large', 'Nothing; ship the complex model'], 1, 'Matching a simple baseline means the extra complexity adds nothing yet, which often points to data or pipeline issues.'),
    ],
    refs: ['sklearn-dummy', 'google-ml-classification', 'google-mlcc'],
  },
  {
    id: 'p4-3-data-leakage', minutes: 12, level: 'Intermediate',
    summary: 'Data leakage happens when information that will not be available at prediction time sneaks into training or evaluation. It produces impressive test scores that collapse in production.',
    keywords: ['data leakage', 'target leakage', 'train-test contamination', 'temporal leakage', 'preprocessing leakage', 'benchmark contamination', 'pipeline'],
    goals: ['Name the main kinds of leakage', 'Spot features that leak the target', 'Demonstrate preprocessing leakage and its fix', 'Recognise contamination in LLM evaluation'],
    what: '**Data leakage** is any path by which a model sees information during training or evaluation that it will not have when making real predictions. **Target leakage** uses features that are caused by the outcome. **Train-test contamination** lets test data influence training, for example by fitting preprocessing on all rows. **Temporal leakage** uses future information. In LLM work, **benchmark contamination** means test questions appeared in training data.',
    why: 'Leakage is one of the most common reasons models fail after launch. The model looks excellent offline, the team ships it, and accuracy drops sharply. A study of leakage across scientific ML papers found it affected results in many fields, so even experienced teams get caught.',
    analogy: 'A student who saw the exam answers in advance gets full marks, but the score tells you nothing about what they learned. The real test comes when the answers are not available.',
    steps: [
      S('Target leakage', 'TARGET', 'A churn model uses "cancellation_reason" as a feature. That field is only filled in after a customer churns, so it predicts churn perfectly in training and is missing for every live prediction.', {
        ents: {
          t: tbl(0, 0, ['feature', 'known at prediction time?', 'verdict'], [['logins_30d', 'yes', 'ok'], ['plan', 'yes', 'ok'], ['cancellation_reason', 'no, filled after churn', 'LEAK'], ['refund_issued', 'no, follows churn', 'LEAK']], { title: 'churn features', hl: { 2: 'r', 3: 'r' } }),
        },
      }, { hud: [['Question', 'available at prediction time?']] }),
      S('Leakage from preprocessing', 'CONTAMINATION', 'Pure noise data: 100 rows, 5,000 random features and random labels, so the true accuracy is 50%. Selecting the 20 "best" features on all rows and then cross-validating reports 0.85. Doing the selection inside each training fold reports 0.48.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'leaky', v: 0.85, vl: '0.85', c: 'r', hl: 1 }, { l: 'honest', v: 0.48, vl: '0.48', c: 'g' }, { l: 'truth', v: 0.5, vl: '0.50', c: 's' }], { title: 'CV accuracy on random labels', max: 1 }),
        },
      }, { hud: [['Inflation', '+0.35', 'bad']] }),
      S('The fix: pipelines', 'FIX', 'Put every step that learns from data, such as scaling, imputation, encoding and feature selection, inside a pipeline. Cross-validation then fits those steps on each training fold only.', {
        ents: {
          b: null,
          d: db(...xy(-340, 0), { label: 'training fold', color: 'store' }),
          s1: blk(...xy(-120, 0), { label: 'impute + scale', color: 'blue' }),
          s2: blk(...xy(60, 0), { label: 'select k', color: 'yellow' }),
          m: blk(...xy(240, 0), { label: 'model', color: 'green' }),
        },
        links: { a: ln('d', 's1'), b: ln('s1', 's2'), c: ln('s2', 'm') },
      }, { hud: [['Fitted on', 'train fold only', 'good']], events: [pk('a', 'fit'), pk('b', 'fit'), pk('c', 'fit')] }),
      S('Time and duplicates', 'TIME', 'Other common leaks: computing "average spend" using transactions after the prediction date, random splits on time series, and near-duplicate rows (the same ticket forwarded twice) appearing in both train and test.', {
        ents: {
          d: null, s1: null, s2: null, m: null,
          c: card(0, 0, 'checklist', ['features use only data before the prediction time', 'split by time or group where needed', 'deduplicate before splitting', 'fit preprocessing inside the pipeline', { t: 'too-good-to-be-true score? investigate', c: 'r' }], { tone: 'amber' }),
        },
      }, { hud: [['Habit', 'audit every feature']] }),
      S('Contamination in LLM evaluation', 'LLM', 'Public benchmarks get copied onto the web and into training corpora. A model may then recall answers rather than reason, inflating scores. Use private or freshly written evaluation sets and check for overlap with fine-tuning data.', {
        ents: {
          c: null,
          w: card(-220, 0, 'public benchmark', ['questions online for years', { t: 'may be in pretraining data', c: 'r' }], { tone: 'red' }),
          p: card(220, 0, 'your private eval set', ['written from your own cases', { t: 'never published or trained on', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Trust', 'private evals', 'good']] }),
    ],
    examples: [
      'A diagnosis model given "treatment prescribed" as a feature, which learns the doctors\' decisions instead of the disease.',
      'A fraud model fitted with a scaler on the full dataset, showing a small but real optimistic bias.',
      'An LLM scoring unusually high on a public coding benchmark whose solutions were on public code sites.',
    ],
    code: { lang: 'python', title: 'leaky versus honest feature selection', src: `
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
X = rng.normal(size=(100, 5000))        # pure noise
y = rng.integers(0, 2, size=100)        # random labels: true accuracy is 50%

# wrong: pick features using ALL rows, then cross-validate
X_sel = SelectKBest(f_classif, k=20).fit_transform(X, y)
print("leaky:", cross_val_score(LogisticRegression(), X_sel, y, cv=5).mean().round(2))

# right: selection happens inside each training fold
pipe = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())
print("honest:", cross_val_score(pipe, X, y, cv=5).mean().round(2))`, caption: 'Output: leaky: 0.85 and honest: 0.48. With random labels, anything far above 0.5 is leakage.' },
    details: [
      'Kapoor and Narayanan surveyed leakage in ML-based science and found it across many fields, often from preprocessing on all data or missing temporal splits.',
      'A feature whose importance is far above all others deserves suspicion; check when it is recorded.',
      'In production, log the exact feature values used at prediction time and train on those logs to avoid training-serving skew.',
    ],
    myths: [
      ['"Leakage only matters for big mistakes like using the label as a feature."', 'Small leaks, like fitting a scaler on all rows, add bias too, and many small leaks add up.'],
      ['"A high test score proves the model is good."', 'It proves the model fits that test set. Leakage can make the test set easier than reality.'],
    ],
    recap: ['Leakage is information the model will not have at prediction time.', 'Fit all data-dependent steps inside a pipeline.', 'Split by time or group, deduplicate, and audit features.'],
    quiz: [
      Q('Which feature leaks the target in a model predicting whether a ticket will escalate at creation time?', ['Customer plan', 'Number of words in the first message', 'Whether a manager replied to the ticket', 'Hour the ticket was created'], 2, 'A manager reply usually happens because the ticket escalated, and it is not known when the ticket is created.'),
      Q('With random labels, cross-validation reports 0.85 accuracy. What is the most likely cause?', ['A great model', 'Leakage, such as feature selection on all rows before CV', 'Too few folds', 'A bad random seed'], 1, 'Random labels cannot be predicted, so a score far above 0.5 must come from information leaking into the evaluation.'),
      Q('How does a pipeline prevent preprocessing leakage during cross-validation?', ['It skips preprocessing', 'It refits the preprocessing on each training fold, so validation folds never influence it', 'It uses the test set', 'It makes the data smaller'], 1, 'Each fold fits the scaler, imputer and selector on its own training part only, keeping validation data unseen.'),
    ],
    refs: ['sklearn-pitfalls', 'kapoor-leakage', 'leakage-paper', 'sklearn-pipeline'],
  },
  {
    id: 'p4-3-overfitting-and-underfitting', minutes: 12, level: 'Beginner',
    summary: 'Underfitting means a model is too simple to capture the pattern; overfitting means it memorises noise. Comparing training and validation error shows which problem you have and what to do about it.',
    keywords: ['overfitting', 'underfitting', 'bias variance tradeoff', 'model complexity', 'generalisation gap', 'learning curve', 'validation curve'],
    goals: ['Recognise underfitting and overfitting from errors', 'Read a validation curve', 'Explain the bias-variance trade-off', 'Choose remedies for each case'],
    what: 'A model **underfits** when it cannot capture the real pattern: training and validation errors are both high (high **bias**). It **overfits** when it fits the training data, noise included, much better than new data: training error is low but validation error is much higher (high **variance**). The aim is the complexity that minimises validation error.',
    why: 'Every modelling decision, from tree depth to network size to the number of fine-tuning epochs, moves a model along this axis. Diagnosing which side you are on tells you whether to add capacity and features or to add data and regularisation.',
    analogy: 'Studying for an exam: underfitting is skimming the chapter titles; overfitting is memorising last year\'s answers word for word. Both fail on new questions.',
    steps: [
      S('Three fits to the same data', 'FITS', 'Fifteen noisy points drawn from a sine wave, fitted with polynomials of degree 1, 4 and 12. Degree 1 misses the curve, degree 4 follows it, degree 12 bends to chase individual points.', {
        ents: {
          p: plot(0, 0, { w: 620, h: 300, xr: [0, 1], yr: [-2.5, 1.5], title: 'polynomial fits', items: { d: pts(OP.map(([a, b]) => [a, b, 's']), { r: 5 }), c1: curve(OD1, { c: 'b' }), c4: curve(OD4, { c: 'g' }), c12: curve(OD12, { c: 'r' }), l1: label([0.05, -2.1], 'degree 1', { c: 'b', anchor: 'start' }), l4: label([0.3, -2.1], 'degree 4', { c: 'g', anchor: 'start' }), l12: label([0.55, -2.1], 'degree 12', { c: 'r', anchor: 'start' }) } }),
        },
      }, { hud: [['Degrees', '1, 4, 12']] }),
      S('Read the errors', 'ERRORS', 'Degree 1: training MSE 0.245, validation 0.23, both high, so it underfits. Degree 4: 0.035 and 0.048, both low. Degree 12: training 0.022 but validation 5.108, a huge gap, so it overfits, mostly through wild swings near the edges of the data.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['degree', 'train MSE', 'validation MSE', 'diagnosis'], [['1', '0.245', '0.230', 'underfit'], ['4', '0.035', '0.048', 'good fit'], ['12', '0.022', '5.108', 'overfit']], { title: '200 fresh validation points', hl: { 1: 'g' }, cellC: { '0,3': 'b', '2,2': 'r', '2,3': 'r' } }),
        },
      }, { hud: [['Best', 'degree 4', 'good']] }),
      S('The validation curve', 'CURVE', 'Plotting both errors against complexity: training error keeps falling, validation error falls, then rises once the model starts fitting noise (from degree 6 here). Degrees 10 to 12 reach validation errors above 4.9, off this chart.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 560, h: 260, xr: [1, 9], yr: [0, 0.26], title: 'MSE vs polynomial degree', items: { tr: curve(DEG.map((d, i) => [d, TRE[i]]), { c: 'b' }), va: curve(DEG.map((d, i) => [d, VAE[i]]), { c: 'o' }), lt: label([8.4, 0.04], 'train', { c: 'b' }), lv: label([8.4, 0.1], 'validation', { c: 'o' }), b: vl(4, { c: 'g', dash: '4 4' }), lb: label([4.2, 0.2], 'sweet spot', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Watch', 'the gap']] }),
      S('Remedies', 'REMEDY', 'Underfitting calls for more capacity: better features, a more flexible model, less regularisation, longer training. Overfitting calls for the opposite: more data, regularisation, simpler models, early stopping, or data augmentation.', {
        ents: {
          p: null,
          u: card(-230, 0, 'underfitting (high bias)', ['add informative features', 'use a more flexible model', 'reduce regularisation', 'train longer'], { tone: 'blue' }),
          o: card(230, 0, 'overfitting (high variance)', ['get more data', 'add regularisation / dropout', 'simplify or prune', 'stop training earlier'], { tone: 'red' }),
        },
      }, { hud: [['Diagnose', 'then treat']] }),
      S('Learning curves', 'MORE DATA', 'A learning curve plots errors against training set size. If the validation error is still falling as data grows, more data will help. If both curves have flattened at a high error, the model needs more capacity instead.', {
        ents: {
          u: null, o: null,
          p: plot(0, 0, { w: 520, h: 240, xr: [0, 10], yr: [0, 1], title: 'learning curves (illustrative)', items: { v: curve(fn(x => 0.25 + 0.6 * Math.exp(-x / 3), 0.5, 10, 30), { c: 'o' }), t: curve(fn(x => 0.2 - 0.15 * Math.exp(-x / 3), 0.5, 10, 30), { c: 'b' }), lv: label([8.5, 0.36], 'validation', { c: 'o' }), lt: label([8.5, 0.12], 'train', { c: 'b' }) } }),
        },
      }, { hud: [['X axis', 'training examples (thousands)']] }),
    ],
    examples: [
      'A fine-tuned text classifier whose training accuracy keeps rising while validation accuracy peaks after a few epochs; early stopping keeps the best checkpoint.',
      'A linear churn model stuck at the same high error on training and validation data, fixed by adding usage features.',
      'A gradient-boosted model whose validation loss starts rising after 400 trees.',
    ],
    code: { lang: 'python', title: 'underfit, good fit and overfit', src: `
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures

rng = np.random.default_rng(1)
x = np.sort(rng.uniform(0, 1, 15)); y = np.sin(2 * np.pi * x) + rng.normal(0, 0.2, 15)
xv = np.sort(rng.uniform(0, 1, 200)); yv = np.sin(2 * np.pi * xv) + rng.normal(0, 0.2, 200)
for d in [1, 4, 12]:
    m = make_pipeline(PolynomialFeatures(d), LinearRegression()).fit(x[:, None], y)
    tr = mean_squared_error(y, m.predict(x[:, None]))
    va = mean_squared_error(yv, m.predict(xv[:, None]))
    print(d, round(tr, 3), round(va, 3))`, caption: 'Output rows (degree, train MSE, validation MSE): 1 0.245 0.23, 4 0.035 0.048, 12 0.022 5.108.' },
    details: [
      'Bias is error from wrong assumptions; variance is error from sensitivity to the particular training sample. Total expected error also includes irreducible noise.',
      'Very large neural networks can show "double descent", where test error falls again past the interpolation point. The diagnostic habit of comparing train and validation error still applies.',
      '`validation_curve` and `learning_curve` in scikit-learn produce these plots with cross-validation.',
    ],
    myths: [
      ['"Zero training error means a great model."', 'It often means memorisation. Only validation error measures generalisation.'],
      ['"Overfitting is only a deep learning problem."', 'Any flexible model can overfit, including deep trees, high-degree polynomials and KNN with k = 1.'],
    ],
    recap: ['Underfit: both errors high. Overfit: low training error, much higher validation error.', 'Pick the complexity where validation error is lowest.', 'Add capacity for underfitting; add data or regularisation for overfitting.'],
    quiz: [
      Q('Training error 0.02, validation error 0.40. What is happening?', ['Underfitting', 'Overfitting', 'A perfect fit', 'Data leakage only'], 1, 'A large gap between low training error and high validation error is the signature of overfitting.'),
      Q('Both training and validation errors are high and similar. What helps most?', ['More regularisation', 'A more flexible model or better features', 'Fewer training examples', 'Early stopping sooner'], 1, 'Similar high errors mean the model cannot capture the pattern, so it needs more capacity or better inputs.'),
    ],
    refs: ['google-ml-overfitting', 'sklearn-learning-curve', 'islp', 'esl'],
  },
  {
    id: 'p4-3-regularization', minutes: 12, level: 'Intermediate',
    summary: 'Regularisation adds a penalty for model complexity so the model prefers simpler solutions. L2 (Ridge) shrinks all weights, L1 (Lasso) sets many to exactly zero, and dropout and early stopping play the same role in neural networks.',
    keywords: ['regularization', 'regularisation', 'l1', 'l2', 'lasso', 'ridge', 'elastic net', 'weight decay', 'dropout', 'early stopping', 'alpha', 'penalty'],
    goals: ['Write a regularised loss', 'Contrast L1 and L2 penalties', 'Choose the penalty strength with validation', 'Name regularisers used in deep learning'],
    what: '**Regularisation** changes the training objective to loss + λ x penalty(weights). **L2** (Ridge, weight decay) penalises the sum of squared weights and shrinks them all smoothly. **L1** (Lasso) penalises the sum of absolute weights and drives many to exactly zero, performing feature selection. **Elastic net** mixes both. In neural networks, **dropout**, **early stopping** and **data augmentation** also regularise.',
    why: 'Regularisation is the main tool against overfitting when you cannot get more data. It is built into almost every model you will use: the C parameter of logistic regression and SVMs, the alpha of Ridge and Lasso, weight decay in optimisers for LLM fine-tuning, and the learning rate and depth limits of boosted trees.',
    analogy: 'A budget for explanations: the model may use large weights only if they buy a big enough drop in error. L1 is a fixed fee per weight used, so unhelpful features get dropped; L2 is a fee that grows with size, so every weight stays modest.',
    steps: [
      S('Loss plus a penalty', 'OBJECTIVE', 'Training minimises the error plus λ times a measure of weight size. λ (called alpha in scikit-learn, and inversely C) controls the trade-off: λ = 0 is the plain model, and a very large λ pushes all weights towards zero.', {
        ents: {
          c: card(0, 0, 'regularised objective', ['minimise  error(w) + λ x penalty(w)', { t: 'L2: penalty = Σ w²', c: 'b' }, { t: 'L1: penalty = Σ |w|', c: 'o' }, 'λ chosen with cross-validation'], { tone: 'paper' }),
        },
      }, { hud: [['Knob', 'λ (alpha)']] }),
      S('Why L1 gives zeros', 'GEOMETRY', 'The L1 constraint region is a diamond with corners on the axes; the L2 region is a circle. The error contours usually first touch the diamond at a corner, where one weight is exactly zero. The circle has no corners, so L2 shrinks weights without zeroing them.', {
        ents: {
          c: null,
          l: plot(-220, 0, { w: 280, h: 260, xr: [-1.5, 1.5], yr: [-1.5, 1.5], title: 'L1: diamond', items: { a: line([1, 0], [0, 1], { c: 'o' }), b: line([0, 1], [-1, 0], { c: 'o' }), c: line([-1, 0], [0, -1], { c: 'o' }), d: line([0, -1], [1, 0], { c: 'o' }), h: hl(0, { c: 's' }), v: vl(0, { c: 's' }), p: pts([[0, 1, 'r']], { r: 6 }), t: label([0.15, 1.2], 'w1 = 0', { anchor: 'start', c: 'r' }) } }),
          r: plot(220, 0, { w: 280, h: 260, xr: [-1.5, 1.5], yr: [-1.5, 1.5], title: 'L2: circle', items: { u: curve(fn(x => Math.sqrt(Math.max(0, 1 - x * x)), -1, 1, 40), { c: 'b' }), w: curve(fn(x => -Math.sqrt(Math.max(0, 1 - x * x)), -1, 1, 40), { c: 'b' }), h: hl(0, { c: 's' }), v: vl(0, { c: 's' }), p: pts([[0.6, 0.8, 'g']], { r: 6 }), t: label([0.3, 1.2], 'both non-zero', { c: 'g' }) } }),
        },
      }, { hud: [['L1', 'sparse'], ['L2', 'small, dense']] }),
      S('Stronger penalty, fewer features', 'PATH', 'On a dataset with 45 features of which 5 matter, Lasso keeps 45 non-zero weights at alpha 0.01, 19 at alpha 1, 7 at alpha 3 and 5 at alpha 10.', {
        ents: {
          l: null, r: null,
          b: bars(0, 0, [{ l: '0.01', v: 45, vl: '45' }, { l: '0.1', v: 42, vl: '42' }, { l: '1', v: 19, vl: '19' }, { l: '3', v: 7, vl: '7' }, { l: '10', v: 5, vl: '5', c: 'g', hl: 1 }, { l: '30', v: 4, vl: '4', c: 'r' }], { title: 'non-zero Lasso weights by alpha', max: 50 }),
        },
      }, { hud: [['True features', 5]] }),
      S('Effect on validation score', 'RESULT', 'With 50 rows and 45 features, plain least squares overfits: 5-fold R² is 0.771. Lasso at alpha 1 reaches 0.994 by dropping 26 useless features. Ridge at alpha 1 scores 0.758 here, because Ridge keeps every weight and this data has only a few real signals.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['model', 'zero weights', 'CV R²'], [['plain least squares', '0', '0.771'], ['Ridge (alpha 1)', '0', '0.758'], ['Lasso (alpha 1)', '26', '0.994']], { title: '50 rows, 45 features, 5 informative', hl: { 2: 'g' } }),
        },
      }, { hud: [['Winner here', 'Lasso', 'good']] }),
      S('Regularisers in deep learning', 'NEURAL', 'Neural networks use weight decay (an L2-style penalty applied in the optimiser), dropout (randomly zeroing activations during training), early stopping (halt when validation loss rises), and data augmentation. LLM fine-tuning typically uses weight decay and early stopping.', {
        ents: {
          t: null,
          k: tbl(0, 0, ['regulariser', 'how it works'], [['weight decay', 'shrinks weights every update'], ['dropout', 'drops random units during training'], ['early stopping', 'stop when validation loss rises'], ['augmentation', 'train on varied copies of the data']], { title: 'deep learning toolkit' }),
        },
      }, { hud: [['Always', 'tune on validation']] }),
    ],
    examples: [
      'L2-regularised logistic regression on TF-IDF features for intent classification, with C chosen by cross-validation.',
      'Lasso on hundreds of product usage signals to find the handful that predict upgrades.',
      'Weight decay of 0.01 and early stopping when fine-tuning a small language model on support conversations.',
    ],
    code: { lang: 'python', title: 'plain, Ridge and Lasso compared', src: `
import numpy as np
from sklearn.datasets import make_regression
from sklearn.linear_model import Lasso, LinearRegression, Ridge
from sklearn.model_selection import cross_val_score

X, y = make_regression(n_samples=50, n_features=45, n_informative=5, noise=10, random_state=0)
for name, m in [("plain", LinearRegression()), ("ridge", Ridge(alpha=1)), ("lasso", Lasso(alpha=1))]:
    m.fit(X, y)
    cv = cross_val_score(m, X, y, cv=5, scoring="r2").mean()
    print(name, round(np.abs(m.coef_).sum()), int((np.abs(m.coef_) < 1e-6).sum()), round(cv, 3))`, caption: 'Output rows (model, sum of |weights|, zero weights, CV R²): plain 469 0 0.771, ridge 521 0 0.758, lasso 346 26 0.994.' },
    details: [
      'Scale features before L1 or L2 regularisation; otherwise the penalty hits features with small units harder.',
      'In scikit-learn, `alpha` grows with regularisation strength in Ridge and Lasso, while `C` in LogisticRegression and SVC is the inverse: smaller C means stronger regularisation.',
      'Ridge tends to beat Lasso when many features each carry a little signal; Lasso wins when few features matter. Elastic net hedges between them.',
      'AdamW applies decoupled weight decay and is the usual optimiser for transformer fine-tuning.',
    ],
    myths: [
      ['"Regularisation always lowers training accuracy, so it is a cost."', 'It trades a little training fit for better validation performance, which is the goal.'],
      ['"L1 and L2 do the same thing."', 'L1 produces sparse models with exact zeros; L2 shrinks all weights without removing features.'],
    ],
    recap: ['Regularisation = loss + λ x penalty on weights.', 'L1 gives sparse weights; L2 shrinks all weights.', 'Choose λ with cross-validation; scale features first.'],
    quiz: [
      Q('Which penalty tends to set weights exactly to zero?', ['L2 (Ridge)', 'L1 (Lasso)', 'Neither', 'Dropout'], 1, 'The L1 diamond has corners on the axes, so the optimum often lands where some weights are exactly zero.'),
      Q('In scikit-learn\'s LogisticRegression, what does a smaller C mean?', ['Weaker regularisation', 'Stronger regularisation', 'No regularisation', 'More features'], 1, 'C is the inverse of regularisation strength, so a smaller C applies a stronger penalty.'),
      Q('Why scale features before Ridge or Lasso?', ['To speed up plotting', 'Because the penalty depends on weight size, which depends on feature units', 'Scaling is never needed', 'To remove outliers'], 1, 'A feature measured in small units needs a large weight, so an unscaled penalty would unfairly punish it.'),
    ],
    refs: ['sklearn-linear', 'islp', 'esl', 'google-ml-overfitting'],
  },
  {
    id: 'p4-3-class-imbalance', minutes: 12, level: 'Intermediate',
    summary: 'When one class is rare, models tend to ignore it and accuracy becomes misleading. Class weights, resampling, threshold tuning and the right metrics restore attention to the minority class.',
    keywords: ['class imbalance', 'imbalanced data', 'class_weight', 'oversampling', 'undersampling', 'smote', 'threshold tuning', 'precision recall', 'rare events'],
    goals: ['Explain why imbalance misleads accuracy', 'Apply class weights and read the trade-off', 'Compare resampling options', 'Choose metrics and thresholds for rare classes'],
    what: 'A dataset is **imbalanced** when one class is much rarer than others, such as fraud, outages or escalations. A model can score high accuracy by predicting the majority class. Remedies include **class weights** (errors on the rare class cost more), **resampling** (oversample the minority, undersample the majority, or synthesise examples with SMOTE), **threshold tuning**, and metrics such as **precision, recall, F1 and PR-AUC**.',
    why: 'Many of the most valuable prediction tasks are rare-event problems: catching harmful content, abusive users, failing jobs or high-risk tickets. Handling imbalance well decides whether those systems find what matters or quietly miss it.',
    analogy: 'Looking for a few defective parts on a production line. An inspector who passes everything is right 98% of the time and useless. You pay the inspector more attention to the rare defects, even if that means a few extra false alarms.',
    steps: [
      S('A rare class', 'IMBALANCE', 'A synthetic dataset of 20,000 rows has 2.5% positives. Accuracy of always predicting negative is 97.5%, so accuracy alone cannot tell good from useless models.', {
        ents: {
          b: bars(0, 0, [{ l: 'negative', v: 97.5, vl: '97.5%', c: 's' }, { l: 'positive', v: 2.5, vl: '2.5%', c: 'r', hl: 1 }], { title: 'class share', max: 100 }),
        },
      }, { hud: [['Positives', '2.5%', 'warn']] }),
      S('Class weights shift the balance', 'WEIGHTS', 'Plain logistic regression catches 48% of positives with 92% precision. With `class_weight="balanced"`, recall rises to 82% but precision falls to 13%. Weighting moves the model along the precision-recall trade-off; the right point depends on the cost of each error.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['setting', 'recall', 'precision'], [['class_weight=None', '0.48', '0.92'], ['class_weight="balanced"', '0.82', '0.13']], { title: 'same model, same test set', cellC: { '1,1': 'g', '1,2': 'r' } }),
        },
      }, { hud: [['Trade-off', 'recall vs precision']] }),
      S('Resampling options', 'RESAMPLE', 'Oversampling repeats minority rows, undersampling drops majority rows, and SMOTE creates synthetic minority points between neighbours. Resample only the training folds, never the validation or test data.', {
        ents: {
          t: null,
          k: tbl(0, 0, ['method', 'pro', 'con'], [['class weights', 'no data change, simple', 'needs model support'], ['random oversampling', 'keeps all data', 'can overfit repeated rows'], ['random undersampling', 'faster training', 'throws data away'], ['SMOTE', 'new minority points', 'can create unrealistic points']], { title: 'ways to rebalance' }),
        },
      }, { hud: [['Apply to', 'training folds only']] }),
      S('Tune the threshold', 'THRESHOLD', 'Rather than resampling, train normally and choose the probability cut-off on validation data. A lower threshold catches more positives at the cost of more false alarms. This keeps probabilities interpretable and is often the simplest fix.', {
        ents: {
          k: null,
          p: plot(0, 0, { w: 520, h: 240, xr: [0, 1], yr: [0, 1], title: 'precision and recall vs threshold (illustrative)', items: { r: curve(fn(x => 1 - Math.pow(x, 1.6), 0.02, 0.98, 40), { c: 'g' }), p: curve(fn(x => 0.1 + 0.85 * Math.pow(x, 0.6), 0.02, 0.98, 40), { c: 'o' }), lr: label([0.12, 0.92], 'recall', { c: 'g', anchor: 'start' }), lp: label([0.75, 0.93], 'precision', { c: 'o' }), v: vl(0.3, { c: 'b', dash: '4 4' }), lv: label([0.32, 0.35], 'chosen threshold', { c: 'b', anchor: 'start' }) } }),
        },
      }, { hud: [['Choose', 'on validation data']] }),
      S('Measure the right thing', 'METRICS', 'Report precision, recall and F1 for the rare class, and PR-AUC rather than accuracy. Use stratified splits so every fold has positives, and translate errors into costs: how much does a missed fraud cost compared with a false alarm?', {
        ents: {
          p: null,
          c: card(0, 0, 'for rare classes', ['stratified splits and folds', 'precision, recall, F1 for the rare class', 'PR-AUC over ROC-AUC when positives are very rare', { t: 'pick the threshold from business costs', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Avoid', 'accuracy alone', 'bad']] }),
    ],
    examples: [
      'Flagging the 1% of chatbot conversations that need urgent human review, tuned for high recall.',
      'Detecting payment fraud where a missed case costs far more than reviewing a false alarm.',
      'Classifying rare intents in a support bot by combining class weights with more labelled examples.',
    ],
    code: { lang: 'python', title: 'class weights on a 2.5% positive class', src: `
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=20000, weights=[0.98], class_sep=1.5, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
for cw in [None, "balanced"]:
    p = LogisticRegression(class_weight=cw, max_iter=1000).fit(X_tr, y_tr).predict(X_te)
    print(cw, round(recall_score(y_te, p), 2), round(precision_score(y_te, p), 2))
print(y.mean().round(3))`, caption: 'Output: None 0.48 0.92, balanced 0.82 0.13, then 0.025 (the positive rate).' },
    details: [
      'Class weights and resampling distort predicted probabilities. If you need calibrated probabilities, recalibrate afterwards or use threshold tuning instead.',
      'The imbalanced-learn library provides SMOTE and pipelines that apply resampling only during fitting.',
      'More real minority examples, for example through active learning or targeted labelling, usually beat any resampling trick.',
      'Precision depends on the base rate: the same model shows lower precision when positives are rarer.',
    ],
    myths: [
      ['"Always balance the classes to 50/50."', 'Balancing changes the precision-recall trade-off and probabilities; it is not automatically better. Choose based on error costs.'],
      ['"SMOTE fixes imbalance."', 'It can help, but synthetic points may be unrealistic, and on many problems class weights or threshold tuning work as well.'],
    ],
    recap: ['Accuracy hides failure on rare classes.', 'Class weights, resampling and thresholds move the precision-recall trade-off.', 'Measure precision, recall and PR-AUC, and resample training data only.'],
    quiz: [
      Q('Positives are 2% of the data. Which metric is least useful on its own?', ['Recall', 'Precision', 'Accuracy', 'PR-AUC'], 2, 'Predicting all negatives already gives 98% accuracy, so accuracy says little about rare-class performance.'),
      Q('Where should oversampling be applied during cross-validation?', ['To the whole dataset before splitting', 'Only to each training fold', 'Only to the test set', 'To the validation fold'], 1, 'Oversampling before splitting puts copies of the same rows in training and validation folds, which leaks and inflates scores.'),
      Q('After setting class_weight="balanced", recall rose and precision fell. Why?', ['A bug', 'Errors on the rare class now cost more, so the model predicts positive more often', 'The dataset changed', 'The threshold rose'], 1, 'Heavier weights on positives push the model to flag more cases, catching more true positives and more false alarms.'),
    ],
    refs: ['imblearn', 'google-ml-imbalanced', 'sklearn-metrics', 'sklearn-linear'],
  },
];
