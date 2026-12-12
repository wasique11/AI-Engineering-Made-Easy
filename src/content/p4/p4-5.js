// Phase 4, section 5: ML Libraries (angled on model building; data handling basics are in Phase 3)
import { Q, S, bars, blk, card, curve, db, fn, heat, label, ln, mx, pk, plot, pts, tbl, toks, xy, doc } from '../../engine/kit.js';

export default [
  {
    id: 'p4-5-scikit-learn', minutes: 13, level: 'Beginner',
    summary: 'scikit-learn is the standard Python library for classical machine learning. Every model shares the same fit, predict and transform interface, and pipelines, cross-validation and metrics plug together around it.',
    keywords: ['scikit-learn', 'sklearn', 'estimator', 'fit', 'predict', 'transform', 'pipeline', 'columntransformer', 'joblib', 'model persistence'],
    goals: ['Use the estimator interface: fit, predict, transform', 'Combine preprocessing and a model in a pipeline', 'Find the right module for a task', 'Save and load a trained pipeline'],
    what: '**scikit-learn** provides classical ML algorithms (linear models, trees, ensembles, SVMs, clustering, PCA) behind one consistent API. An **estimator** learns from data with `fit`. **Predictors** add `predict` (and often `predict_proba`), and **transformers** add `transform`. A **Pipeline** chains transformers and a final model so the whole thing behaves like one estimator, which works with `cross_val_score`, `GridSearchCV` and saving to disk.',
    why: 'Most tabular ML in industry, and most baselines for LLM projects, are built with scikit-learn. Its consistent interface means you can swap a logistic regression for a gradient-boosted model in one line, and its pipelines are the simplest protection against data leakage.',
    analogy: 'A set of power tools that all use the same battery and the same trigger. Once you know how to use one, you can pick up any other and it works the same way.',
    steps: [
      S('One interface for every model', 'API', 'Every estimator learns with `fit(X, y)`. Models then `predict` new rows; transformers such as scalers `transform` them. X is a 2-D table of features, y the target.', {
        ents: {
          t: tbl(0, 0, ['method', 'who has it', 'returns'], [['fit(X, y)', 'every estimator', 'the fitted estimator'], ['predict(X)', 'models', 'labels or numbers'], ['predict_proba(X)', 'most classifiers', 'class probabilities'], ['transform(X)', 'scalers, encoders, PCA', 'new feature table'], ['score(X, y)', 'models', 'default metric']], { title: 'the estimator API' }),
        },
      }, { hud: [['Learn once', 'use everywhere']] }),
      S('Pipelines bundle the steps', 'PIPELINE', 'A pipeline of StandardScaler and LogisticRegression fits the scaler on training data, transforms it, then fits the model. At prediction time the same scaler is applied automatically.', {
        ents: {
          t: null,
          d: db(...xy(-340, 0), { label: 'X_train, y_train', color: 'store' }),
          s: blk(...xy(-100, 0), { label: 'StandardScaler', color: 'blue' }),
          m: blk(...xy(120, 0), { label: 'LogisticRegression', color: 'green' }),
          o: doc(...xy(320, 0), { label: 'fitted pipeline' }),
        },
        links: { a: ln('d', 's', { label: 'fit + transform' }), b: ln('s', 'm', { label: 'fit' }), c: ln('m', 'o') },
      }, { hud: [['Leakage', 'prevented', 'good']], events: [pk('a', 'X'), pk('b', 'scaled X'), pk('c', 'model')] }),
      S('Where things live', 'MODULES', 'The library is organised by task. Knowing the main modules makes the documentation easy to navigate.', {
        ents: {
          d: null, s: null, m: null, o: null,
          k: tbl(0, 0, ['module', 'contains'], [['linear_model', 'LinearRegression, LogisticRegression, Ridge'], ['ensemble', 'RandomForest, HistGradientBoosting'], ['preprocessing / compose', 'scalers, encoders, ColumnTransformer'], ['model_selection', 'train_test_split, cross_val_score, GridSearchCV'], ['metrics', 'accuracy, f1, roc_auc, MAE, RMSE'], ['cluster / decomposition', 'KMeans, PCA']], { title: 'main modules' }),
        },
      }, { hud: [['Docs', 'User Guide + API']] }),
      S('Train, evaluate, save', 'RESULT', 'On the breast cancer dataset the pipeline scores 0.958 test accuracy. Saving with joblib stores the scaler and model together, and the reloaded pipeline gives the same 0.958.', {
        ents: {
          k: null,
          a: card(-220, 0, 'evaluate', ['accuracy on 143 test rows', { t: '0.958', b: 1, c: 'g' }, 'first 3 probabilities: 0.996, 0, 0'], { tone: 'green' }),
          b: card(220, 0, 'persist', ['joblib.dump(model, "model.joblib")', 'joblib.load(...) -> same pipeline', { t: 'reloaded score: 0.958', c: 'g' }], { tone: 'paper' }),
        },
        links: { ab: ln('a', 'b', { label: 'save' }) },
      }, { hud: [['Test accuracy', 0.958, 'good']], events: [pk('ab', 'model.joblib')] }),
      S('Swap models in one line', 'SWAP', 'Because the interface is shared, replacing LogisticRegression with HistGradientBoostingClassifier changes one line; cross-validation, metrics and saving stay the same. This makes fair model comparisons cheap.', {
        ents: {
          a: null, b: null,
          c: card(0, 0, 'same code, different model', ['make_pipeline(StandardScaler(), LogisticRegression())', 'make_pipeline(HistGradientBoostingClassifier())', { t: 'cross_val_score(...) unchanged', c: 'g' }], { tone: 'blue' }),
        },
      }, { hud: [['Comparisons', 'cheap']] }),
    ],
    examples: [
      'A TF-IDF plus logistic regression pipeline as the baseline for an LLM-based ticket classifier.',
      'A ColumnTransformer and gradient-boosting pipeline for churn prediction, saved with joblib and loaded in a FastAPI service.',
      'Using KMeans and PCA from scikit-learn to explore clusters of support-ticket embeddings.',
    ],
    code: { lang: 'python', title: 'fit, predict, save and reload', src: `
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
import joblib

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)

model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
model.fit(X_tr, y_tr)                       # every estimator: fit
pred = model.predict(X_te)                  # predictors: predict
proba = model.predict_proba(X_te)[:3, 1]    # classifiers: predict_proba
print(round(accuracy_score(y_te, pred), 3), proba.round(3))

joblib.dump(model, "model.joblib")          # save scaler + model together
print(round(joblib.load("model.joblib").score(X_te, y_te), 3))`, caption: 'Output: 0.958 [0.996 0. 0.], then 0.958 after reloading.' },
    details: [
      'Only load joblib or pickle files you trust: loading can execute arbitrary code. The scikit-learn docs also describe the skops format as a safer option.',
      'Saved models should be loaded with the same scikit-learn version that trained them; record versions alongside the file.',
      'Use `set_output(transform="pandas")` to keep DataFrame column names through transformers.',
      'For deep learning, use PyTorch or similar; scikit-learn focuses on classical methods that run on CPU.',
    ],
    myths: [
      ['"scikit-learn is only for teaching."', 'It powers many production tabular models and is the usual tool for strong baselines.'],
      ['"Preprocessing can be done separately before the pipeline."', 'It can, but then cross-validation and serving can silently diverge. Pipelines keep them identical.'],
    ],
    recap: ['All estimators share fit, and models add predict; transformers add transform.', 'Pipelines bundle preprocessing and models and prevent leakage.', 'Save the whole pipeline, and only load files you trust.'],
    quiz: [
      Q('Which method does every scikit-learn estimator have?', ['predict', 'transform', 'fit', 'predict_proba'], 2, 'Every estimator learns from data with fit; predict and transform depend on the kind of estimator.'),
      Q('Why save the whole pipeline rather than just the model?', ['It is smaller', 'The scaler and encoders fitted during training must be applied identically at prediction time', 'joblib requires it', 'Models cannot be saved alone'], 1, 'Saving the pipeline keeps the fitted preprocessing with the model, so serving transforms data exactly as in training.'),
    ],
    refs: ['sklearn-getting-started', 'sklearn-guide', 'sklearn-pipeline'],
  },
  {
    id: 'p4-5-numpy', minutes: 11, level: 'Beginner',
    summary: 'NumPy arrays are the numeric foundation of Python ML. Models see data as arrays, and vectorised operations such as matrix products let you write a training step in one line.',
    keywords: ['numpy', 'ndarray', 'vectorization', 'matrix multiplication', 'broadcasting', 'linalg', 'lstsq', 'gradient descent', 'shape'],
    goals: ['Represent a dataset as a 2-D array', 'Write vectorised predictions and gradients', 'Solve least squares with numpy.linalg', 'Check shapes to avoid silent bugs'],
    what: '**NumPy** provides the `ndarray`, a fast n-dimensional array of one data type. ML code uses a 2-D array X of shape (rows, features) and a 1-D target y. **Vectorised** expressions such as `X @ w` compute predictions for every row at once, and `numpy.linalg` solves linear algebra problems such as least squares. scikit-learn, pandas and PyTorch all exchange data as NumPy arrays or compatible tensors.',
    why: 'Understanding arrays and shapes lets you read model code, debug "shapes not aligned" errors, and implement algorithms from papers directly. Vectorised NumPy is also tens to hundreds of times faster than Python loops for numeric work.',
    analogy: 'A spreadsheet where you can apply one formula to an entire column or multiply two whole tables in a single step, instead of filling in cells one by one.',
    steps: [
      S('Data as a matrix', 'SHAPE', 'A dataset with 1,000 rows and 3 features is an array X of shape (1000, 3). A weight vector w has shape (3,). Every row\'s prediction is one dot product.', {
        ents: {
          x: mx(-220, 0, [[0.13, -0.13, 0.64], [0.1, -0.54, 0.36], [1.3, 0.95, -0.7], ['...', '...', '...']], { title: 'X: (1000, 3)', colLabels: ['f1', 'f2', 'f3'], cell: 56 }),
          w: mx(120, 0, [[2.0], [-1.0], [0.5]], { title: 'w: (3,)', cell: 56 }),
          c: card(340, 0, 'predictions', ['X @ w + b', 'shape (1000,)', 'one line, no loop'], { tone: 'green' }),
        },
      }, { hud: [['X', '(1000, 3)'], ['w', '(3,)']] }),
      S('Least squares in one call', 'LINALG', 'Data generated with weights 2.0, -1.0, 0.5 and bias 0.3 plus noise. Adding a column of ones for the bias and calling `np.linalg.lstsq` recovers 1.99, -0.99, 0.50 and 0.30.', {
        ents: {
          x: null, w: null, c: null,
          b: bars(0, 0, [{ l: 'w1 true 2.0', v: 1.99, vl: '1.99' }, { l: 'w2 true -1.0', v: 0.99, vl: '-0.99', c: 'o' }, { l: 'w3 true 0.5', v: 0.5, vl: '0.50' }, { l: 'b true 0.3', v: 0.3, vl: '0.30', c: 'g' }], { title: 'recovered weights (bar height = size)', max: 2.2 }),
        },
      }, { hud: [['Fit', 'closed form']] }),
      S('Gradient descent, vectorised', 'GRADIENT', 'The gradient of mean squared error for all weights at once is 2/n x Xᵀ(Xw - y). Five hundred updates with learning rate 0.1 reach the same weights as lstsq.', {
        ents: {
          b: null,
          c: card(0, 0, 'one training step', ['residual = Xb @ w - y', 'grad = 2 / n * Xb.T @ residual', 'w -= 0.1 * grad', { t: 'after 500 steps: [1.99, -0.99, 0.50, 0.30]', c: 'g', b: 1 }], { tone: 'paper' }),
        },
      }, { hud: [['Loop over', 'steps, not rows']] }),
      S('Broadcasting', 'BROADCAST', 'Operations between arrays of different shapes stretch the smaller one when dimensions are compatible. Subtracting a (3,) vector of column means from a (1000, 3) array centres every column at once.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['expression', 'shapes', 'result'], [['X - X.mean(axis=0)', '(1000, 3) - (3,)', '(1000, 3) centred'], ['X / X.std(axis=0)', '(1000, 3) / (3,)', '(1000, 3) scaled'], ['X @ w', '(1000, 3) @ (3,)', '(1000,)'], ['X + y', '(1000, 3) + (1000,)', 'error: shapes differ']], { title: 'shape rules in practice', cellC: { '3,2': 'r' } }),
        },
      }, { hud: [['Check', 'shapes first']] }),
      S('Why vectorise', 'SPEED', 'NumPy runs these operations in compiled code over contiguous memory. A Python loop over a million rows calls the interpreter a million times; one vectorised expression does not.', {
        ents: {
          t: null,
          a: card(-220, 0, 'Python loop', ['for i in range(n):', '    pred[i] = sum(X[i, j] * w[j] ...)', { t: 'slow for large n', c: 'r' }], { tone: 'red' }),
          b: card(220, 0, 'vectorised', ['pred = X @ w', { t: 'compiled, fast', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Prefer', 'array operations', 'good']] }),
    ],
    examples: [
      'Computing cosine similarity between a query embedding and 10,000 document embeddings with one matrix product.',
      'Implementing logistic regression from scratch to check understanding before using scikit-learn.',
      'Debugging a model input that arrived with shape (n,) instead of (n, 1).',
    ],
    code: { lang: 'python', title: 'least squares and gradient descent with arrays', src: `
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(1000, 3))              # 1,000 rows, 3 features
true_w = np.array([2.0, -1.0, 0.5])
y = X @ true_w + 0.3 + rng.normal(0, 0.1, 1000)

Xb = np.c_[X, np.ones(len(X))]              # add a column of ones for the bias
w, *_ = np.linalg.lstsq(Xb, y, rcond=None)  # least squares in one call
print(w.round(2))

# vectorised gradient descent on the same problem
w_gd = np.zeros(4)
for _ in range(500):
    grad = 2 / len(y) * Xb.T @ (Xb @ w_gd - y)
    w_gd -= 0.1 * grad
print(w_gd.round(2))`, caption: 'Output: [ 1.99 -0.99 0.5 0.3 ] twice: the closed-form solution and gradient descent agree.' },
    details: [
      'Use `np.random.default_rng(seed)` for reproducible random numbers; it replaces the older global `np.random.seed`.',
      'Prefer `np.linalg.lstsq` or `solve` over computing a matrix inverse explicitly; they are more numerically stable.',
      'Array dtype matters: float32 halves memory compared with float64 and is standard for embeddings and GPU work.',
      'Shape and broadcasting basics are covered in the Phase 3 NumPy lesson; this lesson focuses on model code.',
    ],
    myths: [
      ['"NumPy is just a faster list."', 'Arrays have a fixed type and shape and support linear algebra and broadcasting; they behave very differently from lists.'],
      ['"Broadcasting errors always raise an exception."', 'Some shape mistakes broadcast silently into the wrong result, such as (n,) minus (n, 1) giving an (n, n) array. Check shapes.'],
    ],
    recap: ['Datasets are 2-D arrays; predictions are matrix products.', 'numpy.linalg solves least squares directly.', 'Vectorise over rows and check shapes to avoid silent bugs.'],
    quiz: [
      Q('X has shape (500, 4) and w has shape (4,). What is the shape of X @ w?', ['(4,)', '(500,)', '(500, 4)', '(4, 500)'], 1, 'Each of the 500 rows is dotted with the 4 weights, producing one number per row.'),
      Q('What does subtracting X.mean(axis=0) from X do?', ['Removes rows', 'Centres every column to mean zero via broadcasting', 'Sorts the data', 'Raises an error'], 1, 'The column means have shape (features,) and broadcast across all rows, centring each column.'),
    ],
    refs: ['numpy-quickstart', 'numpy-broadcasting', 'mml-book'],
  },
  {
    id: 'p4-5-pandas', minutes: 11, level: 'Beginner',
    summary: 'pandas is where ML data is loaded, explored and shaped into features before it becomes a model input. This lesson focuses on the hand-off from a DataFrame to a model and back to readable results.',
    keywords: ['pandas', 'dataframe', 'groupby', 'get_dummies', 'feature table', 'predictions', 'assign', 'model input', 'ml workflow'],
    goals: ['Explore a target with groupby before modelling', 'Build a numeric feature table from a DataFrame', 'Pass DataFrames to scikit-learn and keep column names', 'Join predictions back for review'],
    what: '**pandas** provides the **DataFrame**, a table with named, typed columns. In ML work it is used to load data, check how the target varies with features (`groupby`), create features, encode categories (`get_dummies` or scikit-learn encoders), and finally attach predictions back to the original rows so people can review them. scikit-learn accepts DataFrames directly and records the feature names it was trained on.',
    why: 'Most model problems are found in the data, and pandas is where you look. Building features in a DataFrame keeps names attached, which makes coefficients, importances and errors readable. Joining predictions back lets you sort the riskiest cases and inspect mistakes.',
    analogy: 'A workbench: raw parts arrive, you sort and measure them, shape them into components, and after testing you label each finished piece with its result.',
    steps: [
      S('Look before you model', 'EXPLORE', 'A synthetic churn table of 1,000 customers. Grouping by plan shows churn rates of 0.43 for free, 0.25 for pro and 0.10 for enterprise, so plan should be a feature.', {
        ents: {
          b: bars(0, 0, [{ l: 'free', v: 0.43, vl: '0.43', c: 'r' }, { l: 'pro', v: 0.25, vl: '0.25', c: 'o' }, { l: 'enterprise', v: 0.1, vl: '0.10', c: 'g' }], { title: 'df.groupby("plan")["churned"].mean()', max: 0.5 }),
        },
      }, { hud: [['Rows', '1,000']] }),
      S('From columns to features', 'FEATURES', '`pd.get_dummies` turns the plan into three 0/1 columns next to the numeric ones. The result has named numeric columns ready for a model.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'logins_30d' }, { t: 'tickets_30d' }, { t: 'plan_enterprise', c: 'b' }, { t: 'plan_free', c: 'b' }, { t: 'plan_pro', c: 'b' }], { title: 'X.columns after get_dummies' }),
        },
      }, { hud: [['Features', 5]] }),
      S('DataFrame in, model out', 'FIT', 'scikit-learn fits directly on the DataFrame and stores `feature_names_in_`. If a later DataFrame arrives with columns in another order or missing, it raises a clear error instead of silently mixing them up.', {
        ents: {
          k: null,
          d: db(...xy(-300, 0), { label: 'X_train (DataFrame)', color: 'store' }),
          m: blk(...xy(0, 0), { label: 'LogisticRegression', color: 'green' }),
          c: card(280, 0, 'model remembers', ['feature_names_in_ =', '[logins_30d, tickets_30d,', ' plan_enterprise, plan_free, plan_pro]'], { tone: 'paper' }),
        },
        links: { a: ln('d', 'm', { label: 'fit' }), b: ln('m', 'c') },
      }, { hud: [['Names', 'kept', 'good']], events: [pk('a', 'X, y')] }),
      S('Predictions back into the table', 'REVIEW', 'Adding predicted probabilities as a column with `assign` and sorting shows the riskiest customers first. The top three are free-plan customers with few logins and several tickets, which matches the exploration.', {
        ents: {
          d: null, m: null, c: null,
          t: tbl(0, 0, ['logins_30d', 'tickets_30d', 'plan', 'actual', 'p_churn'], [['9', '8', 'free', '1', '0.91'], ['9', '6', 'free', '1', '0.83'], ['7', '4', 'free', '1', '0.75']], { title: 'out.sort_values("p_churn").head(3)', hl: { 0: 'r' } }),
        },
      }, { hud: [['Use', 'error review, outreach lists']] }),
    ],
    examples: [
      'Exploring escalation rates by product area with groupby before training a classifier.',
      'Joining model scores back to customer IDs to produce a ranked list for the success team.',
      'Filtering a DataFrame of wrong predictions to read the 50 most confident mistakes.',
    ],
    code: { lang: 'python', title: 'explore, encode, fit and review', src: `
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
n = 1000
df = pd.DataFrame({
    "plan": rng.choice(["free", "pro", "enterprise"], size=n, p=[0.6, 0.3, 0.1]),
    "logins_30d": rng.poisson(12, size=n),
    "tickets_30d": rng.poisson(1.5, size=n),
})
z = -0.15 * df["logins_30d"] + 0.4 * df["tickets_30d"] + df["plan"].map({"free": 0.8, "pro": 0.0, "enterprise": -1.0})
df["churned"] = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)

print(df.groupby("plan")["churned"].mean().round(2).to_dict())   # churn rate per plan

X = pd.get_dummies(df.drop(columns="churned"), columns=["plan"], dtype=int)
y = df["churned"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
clf = LogisticRegression(max_iter=1000).fit(X_tr, y_tr)

print(list(X.columns))
out = X_te.assign(actual=y_te, p_churn=clf.predict_proba(X_te)[:, 1].round(2))
print(out.sort_values("p_churn", ascending=False).head(3).to_string())`, caption: 'Output: churn rates {enterprise: 0.1, free: 0.43, pro: 0.25}, the five feature names, and the three highest-risk test customers with probabilities 0.91, 0.83 and 0.75.' },
    details: [
      '`get_dummies` is convenient for exploration, but in production prefer OneHotEncoder inside a pipeline so unseen categories are handled consistently.',
      'pandas 3 uses Copy-on-Write by default, so modifying a filtered subset never changes the original table; assign new columns explicitly.',
      'For data larger than memory, Polars, DuckDB or Spark can prepare features before handing a sample to pandas.',
      'Data cleaning and general DataFrame operations are covered in Phase 3; this lesson focuses on the model hand-off.',
    ],
    myths: [
      ['"Models need NumPy arrays, so convert DataFrames first."', 'scikit-learn accepts DataFrames and keeps their column names, which helps catch mistakes.'],
      ['"Predictions are the end of the workflow."', 'Joining predictions back to the data for review is where most model problems are discovered.'],
    ],
    recap: ['Explore the target with groupby before modelling.', 'Build named numeric features; scikit-learn keeps the names.', 'Join predictions back to rows to review and act on them.'],
    quiz: [
      Q('What does scikit-learn store when fitted on a DataFrame?', ['The whole DataFrame', 'The feature names, in feature_names_in_', 'The index only', 'Nothing extra'], 1, 'It records the column names so later inputs can be checked for missing or reordered columns.'),
      Q('Why prefer OneHotEncoder in a pipeline over get_dummies for production?', ['It is faster to type', 'It remembers the training categories and handles unseen ones consistently at prediction time', 'get_dummies is deprecated', 'It creates fewer columns always'], 1, 'get_dummies on new data can produce different columns; a fitted encoder always produces the training layout.'),
    ],
    refs: ['pandas-10min', 'pandas-groupby', 'sklearn-preprocessing'],
  },
  {
    id: 'p4-5-matplotlib-basic-model-visualization', minutes: 11, level: 'Beginner',
    summary: 'A handful of standard plots explain most models: predicted versus actual, residuals, confusion matrices, ROC curves and learning curves. Matplotlib and scikit-learn\'s display helpers draw them in a few lines.',
    keywords: ['matplotlib', 'model visualization', 'confusion matrix plot', 'roc curve plot', 'residual plot', 'learning curve', 'confusionmatrixdisplay', 'roccurvedisplay', 'savefig'],
    goals: ['Choose the right plot for a model question', 'Draw evaluation plots with scikit-learn display helpers', 'Build figures with subplots and save them', 'Read residual and learning-curve plots'],
    what: '**Matplotlib** is Python\'s core plotting library: a **Figure** holds one or more **Axes**, and each Axes holds lines, points and labels. scikit-learn adds **display** classes such as `ConfusionMatrixDisplay`, `RocCurveDisplay`, `PrecisionRecallDisplay` and `PredictionErrorDisplay` that draw standard evaluation plots onto Matplotlib axes from a fitted model.',
    why: 'A single score hides how a model fails. A residual plot shows curved structure a linear model missed; a confusion matrix shows which classes get swapped; a learning curve shows whether more data would help. These plots also communicate results to people who will never read a metrics table.',
    analogy: 'A doctor\'s scans: the summary number (temperature) says something is off, the images show where and why.',
    steps: [
      S('Match the plot to the question', 'CHOOSE', 'Each common question about a model has a standard plot. Decide what you want to learn first, then draw the one chart that answers it, rather than producing every chart available.', {
        ents: {
          t: tbl(0, 0, ['question', 'plot'], [['which classes get confused?', 'confusion matrix'], ['how good is the ranking?', 'ROC or precision-recall curve'], ['are regression errors patterned?', 'residuals vs predicted'], ['would more data help?', 'learning curve'], ['which features matter?', 'importance bar chart']], { title: 'model questions and plots' }),
        },
      }, { hud: [['Rule', 'question first']] }),
      S('Figures and axes', 'ANATOMY', '`fig, axes = plt.subplots(1, 2)` creates a figure with two axes side by side. Draw on each axes, set titles and labels, then `fig.savefig` writes an image file. In scripts and servers, the Agg backend draws without opening a window.', {
        ents: {
          t: null,
          a: plot(-200, 0, { w: 300, h: 220, xr: [0, 1], yr: [0, 1], title: 'axes[0]', ticks: false, items: {} }),
          b: plot(200, 0, { w: 300, h: 220, xr: [0, 1], yr: [0, 1], title: 'axes[1]', ticks: false, items: {} }),
        },
      }, { hud: [['Layout', '1 row x 2 axes']] }),
      S('Evaluation plots in two lines', 'DISPLAYS', '`ConfusionMatrixDisplay.from_estimator` and `RocCurveDisplay.from_estimator` take a fitted model and test data and draw onto the given axes. The example saves both as evaluation.png.', {
        ents: {
          a: { title: 'confusion matrix (test set)', items: { h: { k: 'rect', from: [0.05, 0.55], to: [0.48, 0.95], c: 'g', fo: 0.5 }, h2: { k: 'rect', from: [0.52, 0.05], to: [0.95, 0.45], c: 'g', fo: 0.5 }, h3: { k: 'rect', from: [0.52, 0.55], to: [0.95, 0.95], c: 'r', fo: 0.15 }, h4: { k: 'rect', from: [0.05, 0.05], to: [0.48, 0.45], c: 'r', fo: 0.15 } } },
          b: { title: 'ROC curve (test set)', items: { r: curve(fn(x => Math.pow(x, 0.12), 0, 1, 40), { c: 'o' }), d: { k: 'line', from: [0, 0], to: [1, 1], c: 's', dash: '4 4' } } },
        },
      }, { hud: [['Output', 'evaluation.png']] }),
      S('Residuals reveal missed structure', 'RESIDUALS', 'For regression, plot residuals (actual minus predicted) against predictions. Random scatter around zero is good. A curve means the model missed a non-linear pattern; a funnel means error grows with the prediction.', {
        ents: {
          a: plot(-200, 0, { w: 300, h: 220, xr: [0, 10], yr: [-3, 3], title: 'good: random scatter', items: { z: { k: 'hline', v: 0, c: 's', dash: '4 4' }, d: pts([[1, 0.8, 'b'], [2, -0.6, 'b'], [3, 0.3, 'b'], [4, -1.1, 'b'], [5, 0.9, 'b'], [6, -0.2, 'b'], [7, 0.5, 'b'], [8, -0.8, 'b'], [9, 0.4, 'b'], [1.5, -0.3, 'b'], [5.5, -0.7, 'b'], [8.5, 1, 'b']], { r: 4 }) } }),
          b: plot(200, 0, { w: 300, h: 220, xr: [0, 10], yr: [-3, 3], title: 'bad: curved pattern', items: { z: { k: 'hline', v: 0, c: 's', dash: '4 4' }, d: pts([[1, 2.2, 'r'], [2, 1, 'r'], [3, 0, 'r'], [4, -0.8, 'r'], [5, -1.2, 'r'], [6, -1, 'r'], [7, -0.4, 'r'], [8, 0.6, 'r'], [9, 1.9, 'r'], [1.5, 1.6, 'r'], [5.5, -1.3, 'r'], [8.5, 1.2, 'r']], { r: 4 }) } }),
        },
      }, { hud: [['Look for', 'patterns']] }),
      S('Learning curves guide the next step', 'NEXT', 'A learning curve plots training and validation scores against training set size. A large gap that is still closing says "collect more data"; two low, flat curves say "the model or features need more capacity".', {
        ents: {
          a: null, b: null,
          p: plot(0, 0, { w: 500, h: 240, xr: [0, 10], yr: [0.5, 1], title: 'learning curve (illustrative)', items: { t: curve(fn(x => 0.99 - 0.03 * x / 10, 0.5, 10, 30), { c: 'b' }), v: curve(fn(x => 0.94 - 0.36 * Math.exp(-x / 2.5), 0.5, 10, 30), { c: 'o' }), lt: label([8.5, 0.99], 'training score', { c: 'b' }), lv: label([8.5, 0.89], 'validation score', { c: 'o' }) } }),
        },
      }, { hud: [['Gap closing', 'more data helps']] }),
    ],
    examples: [
      'A weekly report image with a confusion matrix and PR curve for the ticket router, saved with savefig.',
      'A residual plot that revealed a latency model under-predicts very long prompts.',
      'A learning curve used to decide whether to label 2,000 more examples.',
    ],
    code: { lang: 'python', title: 'confusion matrix and ROC curve side by side', src: `
import matplotlib
matplotlib.use("Agg")                       # draw to files, no window
import matplotlib.pyplot as plt
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import ConfusionMatrixDisplay, RocCurveDisplay
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
ConfusionMatrixDisplay.from_estimator(model, X_te, y_te, ax=axes[0])
RocCurveDisplay.from_estimator(model, X_te, y_te, ax=axes[1])
axes[0].set_title("Confusion matrix (test set)")
axes[1].set_title("ROC curve (test set)")
fig.tight_layout()
fig.savefig("evaluation.png", dpi=150)
print("saved evaluation.png")`, caption: 'Output: saved evaluation.png with two panels. No window opens because of the Agg backend.' },
    details: [
      'Use the object-oriented API (`fig, ax = plt.subplots()` and `ax.plot`) in scripts; it is clearer than the global `plt.plot` state when there are several axes.',
      'Always label axes and units and state which data split the plot shows.',
      '`PredictionErrorDisplay` draws actual versus predicted or residual plots for regression models.',
      'General chart design and exploratory plotting are covered in Phase 3; this lesson focuses on model diagnostics.',
    ],
    myths: [
      ['"Plots are for presentations, not for debugging."', 'Residual plots, confusion matrices and learning curves often find problems that a single metric hides.'],
      ['"A nice-looking ROC curve means the model is ready."', 'It shows ranking quality only. Check calibration, the chosen threshold and per-segment errors too.'],
    ],
    recap: ['Pick the plot that answers the question you have.', 'scikit-learn display helpers draw standard evaluation plots onto Matplotlib axes.', 'Residual plots and learning curves tell you what to fix next.'],
    quiz: [
      Q('Residuals form a U shape against predictions. What does it suggest?', ['The model is perfect', 'A non-linear pattern the model did not capture', 'Too much data', 'The test set is too small'], 1, 'A systematic curve in residuals means errors depend on the input in a way a straight-line model missed.'),
      Q('Why use the Agg backend in a training script on a server?', ['It draws faster charts', 'It renders to files without needing a display or window', 'It is required for ROC curves', 'It adds colours'], 1, 'Agg is a non-interactive backend that writes image files, which suits servers without a screen.'),
    ],
    refs: ['matplotlib-quickstart', 'sklearn-visualizations', 'sklearn-learning-curve', 'matplotlib-docs'],
  },
];
