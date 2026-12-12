// Phase 13, section 3: MLOps
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, db, doc, blk, shield, gpu, que, meter } from '../../engine/kit.js';

export default [
  {
    id: 'p13-3-mlops-fundamentals', minutes: 10, level: 'Beginner',
    summary: 'MLOps is the set of practices that take a model from a notebook to a reliable production system and keep it working: versioned data and code, automated pipelines, validation, deployment and monitoring.',
    keywords: ['MLOps', 'ML lifecycle', 'technical debt', 'maturity levels', 'monitoring', 'retraining'],
    goals: ['Describe the ML lifecycle from data to monitoring', 'Explain why ML systems need more than DevOps', 'Name the MLOps maturity levels', 'See why a model trained once slowly gets worse'],
    what: '**MLOps** applies DevOps ideas (automation, testing, version control, monitoring) to machine learning. An ML system is more than its model: it includes **data collection**, **feature code**, **training**, **validation**, **serving** and **monitoring**. Unlike normal software, its behaviour depends on **data**, and data changes over time, so a model that was good at launch can quietly get worse. Google\'s MLOps guide describes three maturity levels: **level 0**, a manual, notebook-driven process with rare releases; **level 1**, an automated training pipeline that supports **continuous training**; and **level 2**, a full **CI/CD** system that builds, tests and deploys the pipeline itself.',
    why: 'Most of the work in real ML systems is around the model, not in it. Without MLOps, teams cannot reproduce a model, cannot tell when it degrades and cannot safely ship a fix, so models silently lose accuracy and trust.',
    analogy: 'A restaurant kitchen: a great recipe (the model) is not enough. You also need reliable suppliers (data), written recipes with versions, tasting before serving (validation), and someone who notices when customers stop finishing their plates (monitoring).',
    steps: [
      S('The lifecycle', 'LIFECYCLE', 'Data flows into training, a validated model is deployed, and monitoring feeds back into the next round of data and training. It is a loop, not a straight line.', {
        ents: {
          d: db(...xy(-380, 0), { label: 'data', color: 'blue' }),
          t: gpu(...xy(-130, 0), { label: 'train', color: 'purple' }),
          v: shield(...xy(110, 0), { label: 'validate', color: 'green' }),
          s: srv(...xy(360, 0), { label: 'serve', color: 'dark' }),
        },
        links: { dt: ln('d', 't'), tv: ln('t', 'v'), vs: ln('v', 's') },
      }, { hud: [['Stages', '4 + monitor']], events: [pk('dt', 'dataset v1', { c: 'request' }), pk('tv', 'model', { c: 'request' }), pk('vs', 'approved', { c: 'request' })] }),
      S('The world changes', 'DRIFT', 'After launch, the incoming data slowly shifts. A model trained once keeps the patterns of its training week and its accuracy falls week after week.', {
        ents: {
          d: null, t: null, v: null, s: null,
          b: bars(0, 0, [{ l: 'week 1', v: 0.934, vl: '0.934', c: 'g' }, { l: 'week 2', v: 0.856, vl: '0.856', c: 'b' }, { l: 'week 3', v: 0.787, vl: '0.787', c: 'o' }, { l: 'week 4', v: 0.735, vl: '0.735', c: 'r' }, { l: 'week 6', v: 0.641, vl: '0.641', c: 'r' }], { title: 'train-once accuracy (sample output)', max: 1 }),
        },
      }, { hud: [['Week 6', '0.641']] }),
      S('Monitor and retrain', 'LOOP', 'With monitoring, an alert fires when accuracy drops below 0.90, the model is retrained on fresh data, and accuracy recovers.', {
        ents: {
          b: null,
          m: shield(...xy(-200, -150), { label: 'monitor: acc < 0.90', color: 'red' }),
          t: gpu(...xy(200, -150), { label: 'retrain', color: 'purple' }),
          s: srv(...xy(0, 150), { label: 'serving model', color: 'dark' }),
        },
        links: { sm: ln('s', 'm'), mt: ln('m', 't'), ts: ln('t', 's') },
      }, { hud: [['Week 6', '0.917']], events: [pk('sm', 'live metrics', { c: 'message' }), pk('mt', 'alert', { c: 'request' }), pk('ts', 'new model', { c: 'request' })] }),
      S('Maturity levels', 'LEVELS', 'Teams usually move from manual work to automated training pipelines and then to automated delivery of the pipelines themselves.', {
        ents: {
          m: null, t: null, s: null,
          k: tbl(0, 0, ['level', 'how it works', 'release pace'], [['0: manual', 'notebooks and scripts, hand-off to engineers', 'a few times a year'], ['1: pipeline automation', 'automated training pipeline, continuous training', 'whenever data changes'], ['2: CI/CD automation', 'pipeline code is built, tested and deployed automatically', 'many times a week']], { title: 'MLOps maturity (Google Cloud guide)' }),
        },
      }, { hud: [['Levels', '0, 1, 2']] }),
      S('What MLOps adds', 'PRACTICES', 'Each later lesson in this section covers one of these practices in detail, with runnable code.', {
        ents: {
          k: null,
          c: card(0, 0, 'MLOps practices', ['track every experiment', 'version data, code and models', 'register models with aliases', 'automate pipelines', 'validate before release', 'CI, CD and continuous training'], { tone: 'dark' }),
        },
      }, { hud: [['Practices', '6']] }),
    ],
    examples: [
      'A fraud model whose accuracy drops after a new payment method launches, caught by monitoring within a day.',
      'A team that can answer "which data and code produced the model in production?" in one minute.',
      'A support ticket classifier retrained weekly by a scheduled pipeline.',
    ],
    code: { lang: 'python', title: 'train once versus monitor and retrain', src: `
# MLOps fundamentals: one loop of train, validate, deploy, monitor, retrain.
# The data slowly changes each week; a model trained once gets worse.
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

rng = np.random.default_rng(0)

def week_data(week, n=2000):
    shift = 0.25 * week                       # the world drifts a little each week
    X = rng.normal(0, 1, (n, 2))
    y = (X[:, 0] + X[:, 1] > shift).astype(int)
    return X, y

X, y = week_data(0)
model = LogisticRegression().fit(X, y)       # train once (no MLOps)
retrained = model
for week in range(1, 7):
    Xw, yw = week_data(week)
    frozen = accuracy_score(yw, model.predict(Xw))
    live = accuracy_score(yw, retrained.predict(Xw))
    action = ""
    if live < 0.90:                          # monitoring alert
        retrained = LogisticRegression().fit(Xw, yw)   # retrain on fresh data
        action = "  -> alert, retrain on this week's data"
    print(f"week {week}: train-once {frozen:.3f}   with monitoring {live:.3f}{action}")`, caption: 'Output: the train-once model falls from 0.934 to 0.641 over six simulated weeks; with monitoring, an alert at 0.90 triggers retraining and accuracy recovers (0.938, 0.962, 0.917 after retrains). The drift is simulated. Tested with scikit-learn 1.9.1.' },
    details: [
      'The paper "Hidden Technical Debt in Machine Learning Systems" shows that the model code is a small part of a real ML system; data, configuration and serving code dominate.',
      'MLOps is a set of practices, not a single tool. MLflow, DVC, Kubeflow and cloud platforms each cover parts of it.',
      'For LLM applications the same ideas apply to prompts, retrieval data and evaluation sets; the next section covers LLMOps.',
    ],
    myths: [
      ['"Once a model is deployed, the work is done."', 'Data changes, so production models need monitoring and periodic retraining.'],
      ['"MLOps means buying a platform."', 'It starts with habits: versioning, automated tests and monitoring. Tools help but do not replace them.'],
    ],
    recap: ['ML systems depend on data that changes.', 'The lifecycle is a loop with monitoring.', 'Levels 0, 1 and 2 describe growing automation.'],
    quiz: [
      Q('Why can a model that was accurate at launch get worse without any code change?', ['The model file decays', 'The real-world data it sees drifts away from its training data', 'Python updates change predictions', 'Servers get slower'], 1, 'The model keeps its training patterns while the incoming data changes, so accuracy falls.'),
      Q('What characterises MLOps level 0?', ['Fully automated CI/CD', 'Manual, notebook-driven training with rare releases', 'Continuous training', 'No models at all'], 1, 'Level 0 is manual and script-driven, with hand-offs and infrequent releases.'),
      Q('Which part of an ML system is usually the smallest?', ['The model training code', 'Data collection and checks', 'Serving infrastructure', 'Monitoring'], 0, 'The surrounding data, configuration, serving and monitoring code is usually much larger than the model code.'),
    ],
    refs: ['google-mlops-cd', 'ml-tech-debt', 'ml-test-score'],
  },
  {
    id: 'p13-3-experiment-tracking', minutes: 9, level: 'Beginner',
    summary: 'Experiment tracking records every training run with its parameters, metrics, data version and output files, so you can compare runs and reproduce the best one.',
    keywords: ['experiment tracking', 'runs', 'parameters', 'metrics', 'artifacts', 'MLflow'],
    goals: ['Define runs, experiments, parameters, metrics and artifacts', 'Log runs automatically from training code', 'Compare runs to pick the best', 'Record enough to reproduce a run'],
    what: 'Each time you train a model is a **run**. A run has **parameters** (inputs you chose, such as learning rate or C), **metrics** (numbers you measured, such as validation F1), and **artifacts** (output files such as the model or plots). Runs for the same task are grouped into an **experiment**. **Experiment tracking** means logging all of this automatically from the training code, along with the **data version**, **code commit** and **random seed**. Tools such as **MLflow Tracking** provide `log_param`, `log_metric` and artifact storage plus a UI to compare runs. The idea works the same with a simple JSON-lines file.',
    why: 'Without tracking, results live in notebook outputs and memory, and the question "which settings gave that 0.98?" has no answer. Tracking makes comparison honest and lets anyone reproduce or audit a model later.',
    analogy: 'A lab notebook: every experiment gets a dated entry with what you mixed, how much, and what happened, so a result can be checked and repeated.',
    steps: [
      S('A run', 'RUN', 'The training script trains one model and logs its parameters, metrics and artifact names as one run record.', {
        ents: {
          c: doc(...xy(-300, 0), { label: 'train.py', color: 'blue' }),
          l: db(...xy(260, 0), { label: 'run log', color: 'teal' }),
        },
        links: { cl: ln('c', 'l') },
      }, { hud: [['Run', '1']], events: [pk('cl', 'params: C=0.01', { c: 'request' }), pk('cl', 'metrics: f1=0.952', { c: 'message' })] }),
      S('Many runs', 'SWEEP', 'A small sweep over C logs four runs into the same experiment, each with its own id.', {
        ents: {
          c: null, l: null,
          t: tbl(0, 0, ['run', 'C', 'val_acc', 'val_f1'], [['run 1', '0.01', '0.937', '0.952'], ['run 2', '0.1', '0.979', '0.983'], ['run 3', '1.0', '0.986', '0.989'], ['run 4', '10.0', '0.972', '0.978']], { title: 'experiment cancer-clf', hl: { r: 2 } }),
        },
      }, { hud: [['Runs', '4']] }),
      S('Compare', 'COMPARE', 'Sorting by validation F1 shows run 3 with C = 1.0 is best. Too little regularisation (C = 10) and too much (C = 0.01) both score lower.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'C=0.01', v: 0.952, vl: '0.952', c: 'o' }, { l: 'C=0.1', v: 0.983, vl: '0.983', c: 'b' }, { l: 'C=1.0', v: 0.989, vl: '0.989', c: 'g' }, { l: 'C=10', v: 0.978, vl: '0.978', c: 'b' }], { title: 'validation F1 by run', max: 1 }),
        },
      }, { hud: [['Best', 'C = 1.0']] }),
      S('What to record', 'RECORD', 'A run is reproducible only if it records everything that changed the result, not just the scores.', {
        ents: {
          b: null,
          k: card(0, 0, 'A complete run record', ['parameters and random seed', 'data version (hash or tag)', 'code commit', 'metrics on a fixed validation set', 'artifacts: model file, plots', 'library versions'], { tone: 'dark' }),
        },
      }, { hud: [['Reproducible', 'yes']] }),
    ],
    examples: [
      'Comparing 30 fine-tuning runs by validation loss in the MLflow UI.',
      'Finding which data version a three-month-old model was trained on.',
      'Logging a confusion matrix image as an artifact for each run.',
    ],
    code: { lang: 'python', title: 'a minimal experiment tracker', src: `
# Experiment tracking: log every run's parameters, metrics and artifacts to a JSON-lines file.
import json, time, uuid, tempfile, os
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, f1_score

LOG = os.path.join(tempfile.mkdtemp(), "runs.jsonl")

def log_run(experiment, params, metrics, artifacts):
    run = {"run_id": uuid.uuid4().hex[:8], "experiment": experiment, "time": time.time(),
           "params": params, "metrics": metrics, "artifacts": artifacts}
    with open(LOG, "a") as f:
        f.write(json.dumps(run) + "\\n")
    return run["run_id"]

X, y = load_breast_cancer(return_X_y=True)
Xtr, Xva, ytr, yva = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

for C in (0.01, 0.1, 1.0, 10.0):
    model = make_pipeline(StandardScaler(), LogisticRegression(C=C, max_iter=2000)).fit(Xtr, ytr)
    pred = model.predict(Xva)
    log_run("cancer-clf", {"model": "logreg", "C": C, "seed": 42, "data": "breast_cancer v1"},
            {"val_accuracy": round(accuracy_score(yva, pred), 4), "val_f1": round(f1_score(yva, pred), 4)},
            [f"model-C{C}.pkl"])

runs = [json.loads(line) for line in open(LOG)]
print(f"{'run':8}  {'C':>5}  {'val_acc':>7}  {'val_f1':>6}")
for r in runs:
    print(f"{r['run_id']}  {r['params']['C']:>5}  {r['metrics']['val_accuracy']:>7}  {r['metrics']['val_f1']:>6}")
best = max(runs, key=lambda r: r["metrics"]["val_f1"])
print("best run:", best["run_id"], "C =", best["params"]["C"], "f1 =", best["metrics"]["val_f1"])`, caption: 'Output: four runs with validation accuracy and F1; the best is C = 1.0 with F1 0.9889. Run ids are random, so they differ on each run. Tested with scikit-learn 1.9.1. MLflow offers the same ideas with log_param, log_metric and a comparison UI.' },
    details: [
      'Compare runs on the same validation set; scores on different splits are not comparable.',
      'Track failed and bad runs too. They show what was tried and stop others repeating it.',
      'For large sweeps, log metrics per step (for example loss per epoch) so you can stop poor runs early.',
    ],
    myths: [
      ['"I will remember which settings worked."', 'After a few dozen runs nobody does. Log automatically from code.'],
      ['"Only the final model matters."', 'Parameters, data version and code commit are what let you rebuild or explain it.'],
    ],
    recap: ['Runs have params, metrics and artifacts.', 'Experiments group runs for one task.', 'Record data version, code commit and seed too.'],
    quiz: [
      Q('Which of these is a metric rather than a parameter?', ['Learning rate', 'Validation F1', 'Number of trees', 'Random seed'], 1, 'Parameters are chosen before training; metrics such as validation F1 are measured after.'),
      Q('Why log the data version with each run?', ['To make files smaller', 'Because the same code on different data gives a different model', 'It is required by Python', 'To speed up training'], 1, 'Data is an input to the model just like code and parameters, so reproducing a run needs the exact data.'),
    ],
    refs: ['mlflow-tracking', 'sklearn-cv', 'google-mlops-cd'],
  },
  {
    id: 'p13-3-model-versioning', minutes: 9, level: 'Intermediate',
    summary: 'Model versioning gives every trained model a unique, immutable version with a content hash and the metadata needed to reproduce it, so you can compare, deploy and roll back with confidence.',
    keywords: ['model versioning', 'hash', 'metadata', 'lineage', 'reproducibility', 'rollback'],
    goals: ['Give each model an immutable version number', 'Verify model files with a content hash', 'Store lineage: data version, code commit, parameters', 'Load an older version for rollback'],
    what: 'A **model version** is one trained model file plus its **metadata**. Versions are **immutable**: once saved, version 1 never changes; a new training run creates version 2. Good metadata records **lineage**: the **data version**, **code commit**, **parameters** and **metrics** that produced the model. A **content hash** (for example SHA-256 of the file) proves the file you load is the file you saved. With this in place, rollback is just loading an earlier version. Be careful with formats: Python **pickle** files can run code when loaded, so only load pickles you created and trust.',
    why: 'When a production model misbehaves, you need to know exactly which model is running, how it was made, and how to switch back. Overwriting a single model.pkl file makes all three impossible.',
    analogy: 'Editions of a book: each printing has an edition number and you never change a printed edition; corrections go into the next one.',
    steps: [
      S('Save version 1', 'SAVE', 'Training a depth-2 tree saves iris-tree v1: the file, its hash, and the data version and code commit that made it.', {
        ents: {
          t: gpu(...xy(-300, 0), { label: 'train depth=2', color: 'purple' }),
          v: doc(...xy(240, 0), { label: 'iris-tree v1', color: 'blue' }),
        },
        links: { tv: ln('t', 'v') },
      }, { hud: [['v1 hash', 'ee2abeda']], events: [pk('tv', 'model + metadata', { c: 'request' })] }),
      S('Save version 2', 'NEXT', 'A depth-4 tree becomes v2. Version 1 is untouched, so both can be compared or deployed.', {
        ents: {
          t: gpu(...xy(-300, 150), { label: 'train depth=4', color: 'purple' }),
          w: doc(...xy(240, 150), { label: 'iris-tree v2', color: 'orange' }),
        },
        links: { tv: null, tw: ln('t', 'w') },
      }, { hud: [['v2 hash', '9bb8f74a']], events: [pk('tw', 'model + metadata', { c: 'request' })] }),
      S('Metadata', 'LINEAGE', 'Each version stores its lineage, so anyone can see what it was trained on and rebuild it.', {
        ents: {
          t: null, v: null, w: null,
          k: tbl(0, 0, ['field', 'v1', 'v2'], [['params', 'max_depth 2', 'max_depth 4'], ['data_version', 'iris@a1b2c3', 'iris@a1b2c3'], ['code_commit', '9f3e1d0', '9f3e1d0'], ['train_accuracy', '0.96', '0.993'], ['sha256', 'ee2abeda3007', '9bb8f74a7bb8']], { title: 'model metadata' }),
        },
      }, { hud: [['Fields', '5']] }),
      S('Load and verify', 'ROLLBACK', 'Loading v1 recomputes the hash and refuses to continue if the file was changed. Rollback is just serving an earlier version.', {
        ents: {
          k: null,
          v: doc(...xy(-260, 0), { label: 'iris-tree v1', color: 'blue' }),
          s: shield(...xy(240, 0), { label: 'hash verified', color: 'green' }),
        },
        links: { vs: ln('v', 's') },
      }, { hud: [['Loaded', 'v1']], events: [pk('vs', 'sha256 check', { c: 'request' })] }),
    ],
    examples: [
      'Rolling back a recommendation model to the previous version after a bad release.',
      'Answering an auditor\'s question about which data trained the model used in March.',
      'Storing fine-tuned LLM adapters with the base model name and dataset version.',
    ],
    code: { lang: 'python', title: 'versioned model store with hashes and lineage', src: `
# Model versioning: save each trained model with a content hash and the facts needed to reproduce it.
import hashlib, json, pickle, tempfile, os
from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier

STORE = tempfile.mkdtemp()

def save_version(name, model, meta):
    blob = pickle.dumps(model)
    digest = hashlib.sha256(blob).hexdigest()[:12]
    versions = sorted(int(f.split("-v")[1].split(".")[0]) for f in os.listdir(STORE) if f.endswith(".json"))
    v = (versions[-1] + 1) if versions else 1
    with open(f"{STORE}/{name}-v{v}.pkl", "wb") as f:
        f.write(blob)
    meta = {"name": name, "version": v, "sha256": digest, **meta}
    with open(f"{STORE}/{name}-v{v}.json", "w") as f:
        json.dump(meta, f)
    return meta

def load_version(name, v):
    meta = json.load(open(f"{STORE}/{name}-v{v}.json"))
    blob = open(f"{STORE}/{name}-v{v}.pkl", "rb").read()
    assert hashlib.sha256(blob).hexdigest()[:12] == meta["sha256"], "file changed!"
    return pickle.loads(blob), meta

X, y = load_iris(return_X_y=True)
for depth in (2, 4):
    m = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X, y)
    meta = save_version("iris-tree", m, {"params": {"max_depth": depth}, "data_version": "iris@a1b2c3",
                                         "code_commit": "9f3e1d0", "train_accuracy": round(m.score(X, y), 3)})
    print(meta)

model, meta = load_version("iris-tree", 1)
print("loaded v1, verified hash", meta["sha256"], "-> predicts", model.predict(X[:3]).tolist())`, caption: 'Output: metadata for v1 and v2 and a verified load of v1. The data version and commit values are example strings. Pickle can execute code when loading, so this pattern is only for files you produced yourself. Tested with scikit-learn 1.9.1.' },
    details: [
      'Prefer safer formats where they exist (for example safetensors for neural network weights or ONNX for portable inference) when files may be shared.',
      'Pin library versions in the metadata: a pickled scikit-learn model may not load correctly in a different version.',
      'Semantic labels like "v2" are for people; hashes are for machines. Keep both.',
    ],
    myths: [
      ['"Git is enough for models."', 'Large binary files bloat Git. Store models in an artifact store and keep pointers and metadata in Git.'],
      ['"Retraining with the same code gives the same model."', 'Only if data, seeds and library versions are the same too, which is why lineage is recorded.'],
    ],
    recap: ['Versions are immutable.', 'Hashes verify files; metadata records lineage.', 'Rollback means loading an earlier version.'],
    quiz: [
      Q('What does a content hash of the model file let you do?', ['Train faster', 'Check that the file loaded is exactly the file saved', 'Compress the model', 'Encrypt predictions'], 1, 'Any change to the file changes the hash, so a mismatch reveals corruption or tampering.'),
      Q('Why is loading an untrusted pickle file dangerous?', ['It is slow', 'Unpickling can execute arbitrary code', 'It uses too much memory', 'It changes the model'], 1, 'The Python documentation warns that pickle is not secure against malicious data.'),
    ],
    refs: ['mlflow-registry', 'py-pickle', 'py-hashlib', 'model-cards-paper'],
  },
  {
    id: 'p13-3-dataset-versioning', minutes: 9, level: 'Intermediate',
    summary: 'Dataset versioning stores each version of your data by content hash and keeps a small pointer file in Git, so any model can be traced to, and retrained on, the exact data it used.',
    keywords: ['dataset versioning', 'DVC', 'content addressing', 'hash', 'pointer file', 'reproducibility'],
    goals: ['Explain content-addressed storage', 'Version data with small pointer files in Git', 'Restore an earlier dataset exactly', 'Know what DVC adds on top'],
    what: 'Datasets are too large for Git, but they change and need history like code. The common approach is **content addressing**: compute a **hash** of the data, store the file in a **cache** under that hash, and commit a tiny **pointer file** (path, hash, size) to Git. Identical content is stored once. To go back in time, check out an old pointer and copy the matching file from the cache. **DVC** works this way: `dvc add data.csv` writes `data.csv.dvc` (with an MD5 hash), `dvc push` uploads the data to remote storage such as S3, and `git checkout` plus `dvc checkout` restore any earlier version.',
    why: 'If you cannot say exactly which rows trained a model, you cannot reproduce it, debug it, or prove what it learned from. Data changes far more often than code, so it needs versioning just as much.',
    analogy: 'A coat check: you keep a small ticket (the pointer) and the coat (the data) is stored safely; the ticket always gets you back the exact same coat.',
    steps: [
      S('Add version 1', 'ADD', 'The data file is hashed and copied into the cache. Only the small pointer file goes into Git.', {
        ents: {
          f: doc(...xy(-340, 0), { label: 'data.csv (2 rows)', color: 'blue' }),
          c: db(...xy(0, -150), { label: 'cache: 68020c5e...', color: 'teal' }),
          g: doc(...xy(300, 150), { label: 'pointer in Git', color: 'yellow' }),
        },
        links: { fc: ln('f', 'c'), fg: ln('f', 'g') },
      }, { hud: [['v1 md5', '68020c5e']], events: [pk('fc', 'copy by hash', { c: 'request' }), pk('fg', '{path, md5, size}', { c: 'message' })] }),
      S('New rows arrive', 'CHANGE', 'Two new rows change the content, so the hash changes. Version 2 is stored next to version 1.', {
        ents: {
          f: doc(...xy(-340, 0), { label: 'data.csv (4 rows)', color: 'orange' }),
          d: db(...xy(0, 150), { label: 'cache: 34cc352d...', color: 'teal' }),
        },
        links: { fc: null, fd: ln('f', 'd') },
      }, { hud: [['v2 md5', '34cc352d']], events: [pk('fd', 'copy by hash', { c: 'request' })] }),
      S('Go back in time', 'CHECKOUT', 'Checking out the v1 pointer restores the 2-row file exactly, so last month\'s training set can be rebuilt.', {
        ents: {
          f: doc(...xy(-340, 0), { label: 'data.csv (2 rows again)', color: 'blue' }),
        },
        links: { fd: null, fg: null, cf: ln('c', 'f') },
      }, { hud: [['Restored', 'v1']], events: [pk('cf', 'restore v1', { c: 'request' })] }),
      S('The DVC workflow', 'DVC', 'DVC automates the same pattern and adds remote storage and pipeline tracking.', {
        ents: {
          f: null, c: null, d: null, g: null,
          k: tbl(0, 0, ['command', 'what it does'], [['dvc add data.csv', 'hash, cache, write data.csv.dvc'], ['git add data.csv.dvc', 'commit the pointer'], ['dvc push', 'upload data to remote storage'], ['git checkout <rev> data.csv.dvc', 'pick an old pointer'], ['dvc checkout', 'restore the matching data']], { title: 'DVC data versioning' }),
        },
      }, { hud: [['Tool', 'DVC']] }),
    ],
    examples: [
      'Restoring the exact labelled set a model was trained on to investigate a complaint.',
      'Tagging a dataset version "eval-2026-11" and using it for every model comparison.',
      'Keeping a RAG document snapshot versioned alongside its embedding index.',
    ],
    code: { lang: 'python', title: 'content-addressed dataset versions', src: `
# Dataset versioning, the idea behind DVC: store data by content hash, keep a tiny pointer file in Git.
import hashlib, json, os, shutil, tempfile

root = tempfile.mkdtemp()
cache, data = f"{root}/cache", f"{root}/data.csv"
os.makedirs(cache)

def add(path):                       # like "dvc add": copy into cache, write a pointer
    digest = hashlib.md5(open(path, "rb").read()).hexdigest()
    shutil.copy(path, f"{cache}/{digest}")
    pointer = {"path": os.path.basename(path), "md5": digest, "size": os.path.getsize(path)}
    json.dump(pointer, open(path + ".ptr", "w"))
    return pointer                   # this small file is what you commit to Git

def checkout(pointer, path):          # like "dvc checkout": restore the version the pointer names
    shutil.copy(f"{cache}/{pointer['md5']}", path)

open(data, "w").write("text,label\\ngreat product,pos\\nbroken on arrival,neg\\n")
v1 = add(data)
print("v1 pointer:", v1)

open(data, "a").write("works fine,pos\\nnever again,neg\\n")   # new rows arrive
v2 = add(data)
print("v2 pointer:", v2)
print("rows now:", len(open(data).read().splitlines()) - 1)

checkout(v1, data)                    # reproduce last month's training set exactly
print("after checkout v1, rows:", len(open(data).read().splitlines()) - 1)
print("cache holds", len(os.listdir(cache)), "versions; each stored once")`, caption: 'Output: two pointer files with different hashes, then a restore of version 1 (2 rows). This is the idea behind DVC, written in plain Python; DVC also handles directories, remotes and pipelines. MD5 is used here only as a content fingerprint, as DVC does, not for security.' },
    details: [
      'Never edit a published dataset version in place; create a new version instead.',
      'Version label files and data splits too: a changed test split makes old and new metrics incomparable.',
      'Personal data needs care: versioning keeps old copies, so deletion requests must also reach old versions.',
    ],
    myths: [
      ['"Just put the CSV in Git."', 'Large or frequently changing data makes Git slow and huge; store data outside and commit pointers.'],
      ['"A folder named data_final_v2 is versioning."', 'Without hashes and links to models, nobody can prove which folder trained what.'],
    ],
    recap: ['Hash the data, store by hash, commit a pointer.', 'Old pointers restore old data exactly.', 'DVC automates this with remotes.'],
    quiz: [
      Q('What is committed to Git in DVC-style data versioning?', ['The full dataset', 'A small pointer file with the hash', 'Nothing', 'A zip of the data'], 1, 'Git holds the small pointer; the data itself lives in the cache and remote storage.'),
      Q('Why does the hash change when rows are added?', ['Hashes change daily', 'The hash is computed from the content, so new content gives a new hash', 'Because the file name changed', 'Because of Git'], 1, 'Content addressing means any change in bytes produces a different hash and therefore a new version.'),
    ],
    refs: ['dvc-docs', 'datasheets', 'py-hashlib'],
  },
  {
    id: 'p13-3-model-registry', minutes: 9, level: 'Intermediate',
    summary: 'A model registry is the central catalogue of models: each name has numbered versions, tags and movable aliases such as champion, so serving code can ask for "the champion" and promotion or rollback is a single change.',
    keywords: ['model registry', 'versions', 'aliases', 'champion', 'challenger', 'tags', 'promotion'],
    goals: ['Explain registered models, versions, tags and aliases', 'Promote a model by moving an alias', 'Roll back in one step', 'Keep an audit trail of changes'],
    what: 'A **model registry** stores **registered models** by name. Each training run that is worth keeping is registered as a new **version** (1, 2, 3...). **Tags** add labels such as `validation_status: approved`. **Aliases** are movable names that point to one version, for example **champion** for the model in production and **challenger** for the one being tested. Serving code loads by alias (in MLflow, `models:/support-router@champion`), so **promotion** is moving the alias to a new version and **rollback** is moving it back. Every move is logged, which gives an **audit trail**. Older MLflow versions used fixed stages (Staging, Production); current MLflow docs present aliases as the way to manage deployments.',
    why: 'Without a registry, "which model is in production?" is answered by checking server files by hand. A registry gives one source of truth, safe promotion and instant rollback.',
    analogy: 'A team sheet in sport: players (versions) stay on the squad, and the captain\'s armband (alias) can be moved from one player to another at any time.',
    steps: [
      S('Register v1', 'REGISTER', 'The first model is registered as version 1, tagged approved, and given the champion alias. Serving loads support-router@champion.', {
        ents: {
          r: db(...xy(0, 0), { label: 'registry', color: 'teal' }),
          a: doc(...xy(-320, -150), { label: 'v1 (f1 0.91)', color: 'blue' }),
          s: srv(...xy(320, 150), { label: 'serving: @champion', color: 'dark' }),
        },
        links: { ar: ln('a', 'r'), rs: ln('r', 's') },
      }, { hud: [['champion', 'v1']], events: [pk('ar', 'register', { c: 'request' }), pk('rs', 'v1', { c: 'message' })] }),
      S('Add a challenger', 'CHALLENGER', 'Version 2 scores better offline. It is registered and given the challenger alias for testing; production is unchanged.', {
        ents: {
          b: doc(...xy(-320, 150), { label: 'v2 (f1 0.94)', color: 'orange' }),
        },
        links: { br: ln('b', 'r') },
      }, { hud: [['champion', 'v1'], ['challenger', 'v2']], events: [pk('br', 'register + alias', { c: 'request' })] }),
      S('Promote', 'PROMOTE', 'Moving the champion alias to v2 switches production with no code change and no redeploy of the service.', {
        ents: {},
      }, { hud: [['champion', 'v2']], events: [pk('rs', 'v2', { c: 'message' })] }),
      S('Roll back', 'ROLLBACK', 'An incident appears. Moving champion back to v1 restores the old model in one step, and the history shows every change.', {
        ents: {
          a: null, b: null, s: null, r: null,
          k: tbl(0, 0, ['change', 'from', 'to'], [['champion', 'none', 'v1'], ['challenger', 'none', 'v2'], ['champion', 'v1', 'v2'], ['champion', 'v2', 'v1']], { title: 'alias history (audit trail)', hl: { r: 3 } }),
        },
      }, { hud: [['champion', 'v1']] }),
    ],
    examples: [
      'An LLM router model registered with tags for the evaluation set it passed.',
      'Two regions serving different aliases of the same registered model during a rollout.',
      'A compliance review reading the alias history to see when each model went live.',
    ],
    code: { lang: 'python', title: 'a small registry with aliases and history', src: `
# Model registry: named models, numbered versions, tags and movable aliases (champion, challenger).
class Registry:
    def __init__(self):
        self.versions, self.aliases, self.history = {}, {}, []

    def register(self, name, source, metrics):
        vs = self.versions.setdefault(name, [])
        vs.append({"version": len(vs) + 1, "source": source, "metrics": metrics, "tags": {}})
        return len(vs)

    def tag(self, name, v, key, value):
        self.versions[name][v - 1]["tags"][key] = value

    def set_alias(self, name, alias, v):
        old = self.aliases.get((name, alias))
        self.aliases[(name, alias)] = v
        self.history.append(f"{alias}: v{old} -> v{v}")

    def get(self, name, alias):        # what serving code calls: models:/name@champion
        return self.versions[name][self.aliases[(name, alias)] - 1]

reg = Registry()
v1 = reg.register("support-router", "runs/638652ec/model", {"f1": 0.91})
reg.tag("support-router", v1, "validation_status", "approved")
reg.set_alias("support-router", "champion", v1)

v2 = reg.register("support-router", "runs/74716d6a/model", {"f1": 0.94})
reg.tag("support-router", v2, "validation_status", "approved")
reg.set_alias("support-router", "challenger", v2)
print("serving:", reg.get("support-router", "champion"))

reg.set_alias("support-router", "champion", v2)      # promote: no code change, no redeploy
print("serving:", reg.get("support-router", "champion")["version"])

reg.set_alias("support-router", "champion", v1)      # incident: roll back in one step
print("serving:", reg.get("support-router", "champion")["version"])
print("alias history:", reg.history)`, caption: 'Output: serving resolves champion to v1, then v2 after promotion, then v1 after rollback, and the alias history lists all four changes. MLflow\'s registry provides the same concepts (versions, tags, aliases) with storage, permissions and a UI.' },
    details: [
      'Restrict who can move the champion alias, and require an approved validation tag first.',
      'Serving code should cache the resolved version and log it with every prediction, so incidents can be traced to a version.',
      'Keep old versions available for as long as you might need to roll back or audit them.',
    ],
    myths: [
      ['"Promotion requires redeploying the service."', 'With alias-based loading, the service picks up the new version without a code change.'],
      ['"The registry trains models."', 'It only catalogues and labels them; training happens in pipelines that register their results.'],
    ],
    recap: ['Names, versions, tags, aliases.', 'Serve by alias; promote and roll back by moving it.', 'Alias history is the audit trail.'],
    quiz: [
      Q('In a registry, what is an alias such as champion?', ['A copy of the model', 'A movable name that points to one version', 'A training parameter', 'A database table'], 1, 'Aliases point to a version and can be reassigned, which makes promotion and rollback simple.'),
      Q('How do you roll back production to the previous model?', ['Retrain it', 'Move the champion alias back to the earlier version', 'Delete the registry', 'Edit the model file'], 1, 'Because old versions are immutable and kept, pointing the alias back restores them instantly.'),
    ],
    refs: ['mlflow-registry', 'google-mlops-cd'],
  },
  {
    id: 'p13-3-ml-pipelines', minutes: 10, level: 'Intermediate',
    summary: 'An ML pipeline turns training into a repeatable graph of steps (ingest, validate, features, train, evaluate). Steps run in dependency order and unchanged steps are reused from cache.',
    keywords: ['ML pipeline', 'DAG', 'steps', 'caching', 'orchestration', 'reproducibility'],
    goals: ['Describe a pipeline as a DAG of steps', 'Run steps in dependency order', 'Skip unchanged steps with input-hash caching', 'Know common pipeline tools'],
    what: 'An **ML pipeline** splits training into **steps** with clear inputs and outputs: **ingest** data, **validate** it, build **features**, **train**, **evaluate**, and often **register** the model. The steps and their dependencies form a **DAG** (directed acyclic graph), so an orchestrator can run them in a valid order, in parallel where possible, and retry failures. **Caching** makes pipelines fast: each step\'s result is stored under a hash of its inputs and settings, so if nothing upstream changed, the step is skipped. Tools such as **DVC pipelines**, **Kubeflow Pipelines**, **Airflow** and cloud ML services implement these ideas at scale.',
    why: 'Manual notebook steps are run in the wrong order, skipped, or forgotten. A pipeline makes training reproducible, testable and automatable, which is the basis for continuous training.',
    analogy: 'A factory assembly line: each station does one job, parts move in a fixed order, and a station whose input has not changed does not need to rebuild its part.',
    steps: [
      S('Steps as a DAG', 'DAG', 'Five steps, each depending on the one before. The orchestrator works out the order from the dependencies.', {
        ents: {
          k: toks(0, 0, [{ t: 'ingest', c: 'b' }, { t: 'validate', c: 'g' }, { t: 'features', c: 'o' }, { t: 'train', c: 'p' }, { t: 'evaluate', c: 'k' }], { title: 'pipeline steps in topological order' }),
        },
      }, { hud: [['Steps', '5']] }),
      S('First run', 'RUN', 'The first run has no cache, so every step runs and stores its output under a hash of its inputs.', {
        ents: {
          k: null,
          i: db(...xy(-380, 0), { label: 'ingest', color: 'blue' }),
          f: blk(...xy(-120, 0), { label: 'features', color: 'orange' }),
          t: gpu(...xy(140, 0), { label: 'train', color: 'purple' }),
          e: shield(...xy(390, 0), { label: 'evaluate', color: 'green' }),
        },
        links: { if: ln('i', 'f'), ft: ln('f', 't'), te: ln('t', 'e') },
      }, { hud: [['Ran', '5 of 5']], events: [pk('if', 'rows', { c: 'request' }), pk('ft', 'features', { c: 'request' }), pk('te', 'model', { c: 'request' })] }),
      S('Change one setting', 'CACHE', 'Only the learning rate changed. Ingest, validate and features are reused from cache; only train and evaluate run again.', {
        ents: {
          i: db(...xy(-380, 0), { label: 'ingest (cached)', color: 'slab' }),
          f: blk(...xy(-120, 0), { label: 'features (cached)', color: 'slab' }),
          t: gpu(...xy(140, 0), { label: 'train (lr 0.2)', color: 'purple' }),
        },
      }, { hud: [['Ran', '2 of 5']], events: [pk('te', 'new model', { c: 'request' })] }),
      S('Run log', 'LOG', 'Each pipeline run reports which steps actually executed. A repeated run with identical settings executes nothing.', {
        ents: {
          i: null, f: null, t: null, e: null,
          k: tbl(0, 0, ['config', 'score', 'steps run'], [['rows 8, lr 0.1', '0.775', 'all 5'], ['rows 8, lr 0.1', '0.775', 'none (cached)'], ['rows 8, lr 0.2', '1.55', 'train, evaluate'], ['rows 6, lr 0.2', '1.533', 'all 5']], { title: 'pipeline runs (sample output)', hl: { r: 2 } }),
        },
      }, { hud: [['Cache hits', 'yes']] }),
    ],
    examples: [
      'A nightly pipeline that pulls new tickets, validates them, retrains a classifier and registers it.',
      'A RAG indexing pipeline: fetch documents, chunk, embed, and rebuild only changed chunks.',
      'A DVC pipeline (dvc.yaml) whose stages rerun only when their dependencies change.',
    ],
    code: { lang: 'python', title: 'a cached DAG pipeline with graphlib', src: `
# ML pipeline: steps form a DAG; each step is cached by the hash of its inputs, so unchanged steps are skipped.
import hashlib, json
from graphlib import TopologicalSorter

cache, ran = {}, []

def h(*parts):
    return hashlib.sha256(json.dumps(parts, sort_keys=True).encode()).hexdigest()[:8]

def ingest(cfg):          return [3, 1, 4, 1, 5, 9, 2, 6][: cfg["rows"]]
def validate(rows):       assert all(isinstance(r, int) for r in rows); return rows
def features(rows):       return [r * 2 for r in rows]
def train(feats, cfg):    return {"weight": sum(feats) / len(feats) * cfg["lr"]}
def evaluate(model):      return {"score": round(model["weight"], 3)}

DAG = {"validate": {"ingest"}, "features": {"validate"}, "train": {"features"}, "evaluate": {"train"}}
STEPS = {"ingest": lambda o, c: ingest(c), "validate": lambda o, c: validate(o["ingest"]),
         "features": lambda o, c: features(o["validate"]), "train": lambda o, c: train(o["features"], c),
         "evaluate": lambda o, c: evaluate(o["train"])}
USES_CFG = {"ingest": "rows", "train": "lr"}       # which config key each step reads

def run(cfg):
    out, keys = {}, {}
    for step in TopologicalSorter(DAG).static_order():
        parents = sorted(DAG.get(step, ()))
        key = h(step, [keys[p] for p in parents], cfg.get(USES_CFG.get(step)))
        if key not in cache:
            cache[key] = STEPS[step](out, cfg); ran.append(step)
        out[step], keys[step] = cache[key], key
    return out["evaluate"]

for cfg in ({"rows": 8, "lr": 0.1}, {"rows": 8, "lr": 0.1}, {"rows": 8, "lr": 0.2}, {"rows": 6, "lr": 0.2}):
    ran.clear()
    result = run(cfg)
    print(f"{cfg}: {result}  ran: {ran or 'nothing (all cached)'}")`, caption: 'Output: the first run executes all five steps, an identical run executes none, changing lr reruns only train and evaluate, and changing rows reruns everything. The steps are toy functions so the caching logic is easy to follow. Uses only the standard library.' },
    details: [
      'Cache keys must include everything that affects a step: inputs, settings and the step\'s own code version.',
      'Make steps idempotent: running a step twice with the same inputs should give the same output and no side effects.',
      'Pass artifacts between steps through storage (files, object store), not shared memory, so steps can run on different machines.',
    ],
    myths: [
      ['"A pipeline is just a long script."', 'A script reruns everything and hides dependencies; a pipeline knows its graph and can cache and retry steps.'],
      ['"Caching risks stale results."', 'Only when the cache key misses an input. Hash every input and the step code.'],
    ],
    recap: ['Steps with clear inputs and outputs.', 'A DAG gives the run order.', 'Input-hash caching skips unchanged work.'],
    quiz: [
      Q('Only the training learning rate changed. Which steps must run again?', ['All of them', 'Train and the steps after it', 'Only ingest', 'None'], 1, 'Upstream steps have unchanged inputs and come from cache; train and everything downstream must rerun.'),
      Q('What does DAG stand for?', ['Data Access Gateway', 'Directed acyclic graph', 'Dynamic allocation group', 'Deployment approval gate'], 1, 'Steps and dependencies form a directed graph with no cycles, so a valid run order always exists.'),
    ],
    refs: ['py-graphlib', 'dvc-docs', 'google-mlops-cd', 'sklearn-pipeline'],
  },
  {
    id: 'p13-3-model-validation', minutes: 10, level: 'Intermediate',
    summary: 'Model validation is an automatic set of gates a candidate model must pass before release: input schema, overall quality against the current champion, critical metrics, data slices and latency.',
    keywords: ['model validation', 'quality gates', 'champion', 'challenger', 'slices', 'recall', 'latency'],
    goals: ['Define release gates for a model', 'Compare a candidate with the production champion', 'Check important slices, not just averages', 'Block release when any gate fails'],
    what: '**Model validation** decides whether a new **candidate** model may replace the **champion** in production. It runs **gates**, each a clear pass or fail rule: the input **schema** is as expected; overall accuracy is **not worse** than the champion (within a small tolerance); a **critical metric** meets its target (for example recall on the class you must not miss); no important **data slice** falls below a floor; and **latency** fits the budget. All gates must pass. Gates run on a fixed, versioned test set. A candidate with a higher average can still fail, which is the point: averages hide the errors that matter.',
    why: 'Shipping a model because its headline accuracy went up is how teams release models that are worse for important users or cases. Automatic gates make release decisions consistent and explainable.',
    analogy: 'A driving test: driving well on average is not enough; you fail if you miss a single stop sign. Each gate is a separate thing you must not get wrong.',
    steps: [
      S('Two models', 'CANDIDATE', 'The champion is a logistic regression. The candidate is a random forest trained on the same data. Both are scored on the same held-out test set.', {
        ents: {
          c: doc(...xy(-300, -100), { label: 'champion: logreg', color: 'blue' }),
          n: doc(...xy(-300, 150), { label: 'candidate: forest', color: 'orange' }),
          g: shield(...xy(260, 0), { label: 'validation gates', color: 'green' }),
        },
        links: { cg: ln('c', 'g'), ng: ln('n', 'g') },
      }, { hud: [['Test rows', '171']], events: [pk('cg', 'metrics', { c: 'message' }), pk('ng', 'metrics', { c: 'message' })] }),
      S('Compare metrics', 'METRICS', 'The candidate improves malignant recall but has slightly lower accuracy. Both score the same on the large-radius slice.', {
        ents: {
          c: null, n: null, g: null,
          k: tbl(0, 0, ['metric', 'champion', 'candidate'], [['accuracy', '0.959', '0.953'], ['malignant recall', '0.922', '0.938'], ['slice accuracy', '0.927', '0.927']], { title: 'held-out results (sample output)', hl: { r: 1 } }),
        },
      }, { hud: [['Recall', '0.938']] }),
      S('Run the gates', 'GATES', 'Four gates pass, but malignant recall must be at least 0.95 and the candidate reaches 0.938, so the gate fails.', {
        ents: {
          k: null,
          m: meter(0, 0, [{ l: 'schema: 30 numeric features', v: 1, vl: 'PASS', c: 'g' }, { l: 'accuracy >= champion - 0.01', v: 1, vl: 'PASS', c: 'g' }, { l: 'malignant recall >= 0.95', v: 0.938, vl: 'FAIL 0.938', c: 'r' }, { l: 'no slice below 0.90', v: 1, vl: 'PASS', c: 'g' }, { l: 'latency < 1 ms per row', v: 1, vl: 'PASS', c: 'g' }], { title: 'release gates', w: 380 }),
        },
      }, { hud: [['Failed', '1 of 5']] }),
      S('Decision', 'DECISION', 'One failed gate is enough: the champion stays in production and the report explains exactly why.', {
        ents: {
          m: null,
          c: doc(...xy(-200, 0), { label: 'champion stays', color: 'blue' }),
          n: doc(...xy(220, 0), { label: 'candidate rejected', color: 'red' }),
        },
      }, { hud: [['Decision', 'keep champion']] }),
    ],
    examples: [
      'A loan model that must not lower approval accuracy for any region slice.',
      'An LLM-based classifier that must keep refusal accuracy above a floor on a safety test set.',
      'A speech model gated on word error rate for each accent group, not only the average.',
    ],
    code: { lang: 'python', title: 'champion versus candidate with release gates', src: `
# Model validation: a candidate must pass every gate before it can replace the champion.
import time
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import recall_score, accuracy_score

X, y = load_breast_cancer(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=1, stratify=y)
slice_big = Xte[:, 0] > np.median(X[:, 0])          # a data slice: larger mean radius

champion = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)).fit(Xtr, ytr)
candidate = RandomForestClassifier(n_estimators=200, random_state=0).fit(Xtr, ytr)

def report(m):
    t = time.perf_counter(); p = m.predict(Xte); ms = (time.perf_counter() - t) / len(Xte) * 1000
    return {"accuracy": accuracy_score(yte, p), "recall_malignant": recall_score(yte, p, pos_label=0),
            "slice_accuracy": accuracy_score(yte[slice_big], p[slice_big]), "ms_per_row": ms}

c, n = report(champion), report(candidate)
gates = [
    ("schema: 30 numeric features", Xte.shape[1] == 30 and np.isfinite(Xte).all()),
    ("accuracy >= champion - 0.01", n["accuracy"] >= c["accuracy"] - 0.01),
    ("malignant recall >= 0.95", n["recall_malignant"] >= 0.95),
    ("no slice below 0.90", n["slice_accuracy"] >= 0.90),
    ("latency < 1 ms per row", n["ms_per_row"] < 1.0),
]
print("champion :", {k: round(v, 3) for k, v in c.items() if k != "ms_per_row"})
print("candidate:", {k: round(v, 3) for k, v in n.items() if k != "ms_per_row"})
for name, ok in gates:
    print(("PASS " if ok else "FAIL ") + name)
print("decision:", "promote candidate" if all(ok for _, ok in gates) else "keep champion")`, caption: 'Output: metrics for both models, five gate results with one failure (malignant recall 0.938, target 0.95), and the decision to keep the champion. Thresholds are examples a team would set for its own use case. Latency depends on the machine. Tested with scikit-learn 1.9.1.' },
    details: [
      'Choose thresholds before looking at candidate results, or the gates will bend to fit.',
      'Keep a fixed, versioned validation set and add hard cases from production incidents to it over time.',
      'The ML Test Score paper lists many more tests, such as checking that model quality does not regress and that training and serving give the same predictions.',
    ],
    myths: [
      ['"Higher average accuracy means a better model."', 'It can still be worse on critical classes or slices; that is why gates check them separately.'],
      ['"Validation is a one-time step before launch."', 'It runs for every candidate, every time, inside the pipeline.'],
    ],
    recap: ['Gates are pass or fail rules.', 'Compare against the champion on a fixed test set.', 'Check critical metrics, slices and latency.'],
    quiz: [
      Q('The candidate has higher accuracy but fails the slice gate. What happens?', ['Ship it anyway', 'The champion stays; all gates must pass', 'Average the gates', 'Delete the slice'], 1, 'Every gate is required. A single failure blocks the release.'),
      Q('Why check data slices separately?', ['They are faster', 'An overall average can hide poor results for an important group', 'Slices replace the test set', 'To reduce memory'], 1, 'Errors concentrated in a small group barely move the average but matter a lot to that group.'),
    ],
    refs: ['ml-test-score', 'sklearn-metrics', 'sklearn-ensemble', 'google-mlops-cd'],
  },
  {
    id: 'p13-3-continuous-integration', minutes: 9, level: 'Intermediate',
    summary: 'Continuous integration for ML runs fast automatic tests on every change: data schema checks, feature code unit tests and small training smoke tests, so broken code or data never reaches the pipeline.',
    keywords: ['continuous integration', 'CI', 'unit tests', 'data tests', 'smoke test', 'unittest', 'pytest'],
    goals: ['List what CI tests in an ML project', 'Write data, feature and training smoke tests', 'Keep CI fast with small fixtures', 'Run the tests automatically on every commit'],
    what: '**Continuous integration (CI)** means every change is merged often and checked automatically. In ML, CI tests more than code. **Data tests** check the **schema** (expected columns and types) and basic rules (no empty text, labels in range). **Feature tests** are unit tests for feature functions such as text cleaning. **Training smoke tests** train on a tiny dataset for a few seconds to prove the training code runs and can learn a simple pattern. **Output tests** check prediction shapes and types. CI uses small **fixtures** so it finishes in minutes; full training and evaluation belong in the pipeline, not in CI. A CI service such as GitHub Actions runs the suite on every push.',
    why: 'Most ML bugs are ordinary bugs: a renamed column, a feature function that changed case handling, a training call with a wrong argument. Catching them in minutes on each commit is far cheaper than finding them after a day-long training run.',
    analogy: 'A spell checker and quick read-through before you send a document: it does not judge the whole argument, but it catches the obvious mistakes every single time.',
    steps: [
      S('A commit triggers CI', 'TRIGGER', 'Pushing a change starts the CI job, which installs dependencies and runs the test suite.', {
        ents: {
          d: usr(...xy(-360, 0), { label: 'developer', color: 'blue' }),
          c: srv(...xy(0, 0), { label: 'CI runner', color: 'dark' }),
          r: shield(...xy(340, 0), { label: 'test report', color: 'green' }),
        },
        links: { dc: ln('d', 'c'), cr: ln('c', 'r') },
      }, { hud: [['Trigger', 'push']], events: [pk('dc', 'git push', { c: 'request' }), pk('cr', 'run tests', { c: 'request' })] }),
      S('What is tested', 'TESTS', 'Three groups of fast tests cover data, features and training. Each runs in well under a second.', {
        ents: {
          d: null, c: null, r: null,
          k: tbl(0, 0, ['group', 'test', 'checks']
            , [['data', 'test_schema', 'columns are text and label; label is 0 or 1'], ['data', 'test_no_empty_text', 'no blank inputs'], ['features', 'test_clean_text', 'lowercase and spacing rules'], ['training', 'test_model_learns_simple_pattern', 'tiny model reaches > 0.95'], ['training', 'test_output_shape', 'probabilities have shape (1, 2)']], { title: 'CI test suite' }),
        },
      }, { hud: [['Tests', '5']] }),
      S('Results', 'RESULT', 'All five tests pass, so the change can merge. A single failure would block the merge and show which test broke.', {
        ents: {
          k: null,
          m: meter(0, 0, [{ l: 'DataTests', v: 1, vl: '2 ok', c: 'g' }, { l: 'FeatureTests', v: 1, vl: '1 ok', c: 'g' }, { l: 'TrainingTests', v: 1, vl: '2 ok', c: 'g' }], { title: 'unittest results (sample output)', w: 340 }),
        },
      }, { hud: [['Status', 'OK']] }),
      S('CI versus pipeline', 'SCOPE', 'CI checks that code and data contracts are correct. The training pipeline and validation gates decide whether a model is good.', {
        ents: {
          m: null,
          c: card(0, 0, 'Keep CI fast', ['tiny fixture data, not the full set', 'smoke-train for seconds, not hours', 'fixed seeds for repeatable results', 'full training and evaluation run in the pipeline', 'fail fast, with a clear message'], { tone: 'dark' }),
        },
      }, { hud: [['Target', 'minutes']] }),
    ],
    examples: [
      'A test that fails when an upstream team renames a column in the source table.',
      'A unit test for a prompt template function that checks required variables are filled.',
      'A GitHub Actions job that runs the ML test suite on every pull request.',
    ],
    code: { lang: 'python', title: 'data, feature and training tests with unittest', src: `
# Continuous integration for ML: fast tests for data, features and training that run on every commit.
import unittest
import numpy as np
from sklearn.linear_model import LogisticRegression

def clean_text(s: str) -> str:                       # feature code under test
    return " ".join(s.lower().split())

def load_batch():                                    # stands in for reading a small fixture file
    return [{"text": "Great Product ", "label": 1}, {"text": "broken  on arrival", "label": 0},
            {"text": "works fine", "label": 1}, {"text": "never again", "label": 0}]

class DataTests(unittest.TestCase):
    def test_schema(self):
        for row in load_batch():
            self.assertEqual(set(row), {"text", "label"})
            self.assertIn(row["label"], (0, 1))
    def test_no_empty_text(self):
        self.assertTrue(all(row["text"].strip() for row in load_batch()))

class FeatureTests(unittest.TestCase):
    def test_clean_text(self):
        self.assertEqual(clean_text("  Hello   WORLD "), "hello world")

class TrainingTests(unittest.TestCase):
    def test_model_learns_simple_pattern(self):      # smoke test: tiny data, seconds to run
        rng = np.random.default_rng(0)
        X = rng.normal(size=(200, 2)); y = (X[:, 0] > 0).astype(int)
        acc = LogisticRegression().fit(X, y).score(X, y)
        self.assertGreater(acc, 0.95)
    def test_output_shape(self):
        m = LogisticRegression().fit([[0], [1]], [0, 1])
        self.assertEqual(m.predict_proba([[0.5]]).shape, (1, 2))

if __name__ == "__main__":
    unittest.main(verbosity=2)`, caption: 'Output: five tests, all ok. pytest can run the same tests and is common in CI. Timing is removed from the shown output. Tested with Python 3 unittest and scikit-learn 1.9.1.' },
    details: [
      'Google\'s MLOps guide extends CI to "testing and validating data, data schemas, and models", not just code.',
      'Make tests deterministic with fixed seeds; flaky tests teach people to ignore CI.',
      'Lint and type-check feature code too; many data bugs are type bugs.',
    ],
    myths: [
      ['"ML code cannot be unit tested."', 'Feature functions, data contracts and training entry points are ordinary code and test well.'],
      ['"CI should train the real model."', 'That is slow and belongs in the pipeline. CI uses tiny smoke tests.'],
    ],
    recap: ['Test data, features and training on every change.', 'Use tiny fixtures and fixed seeds.', 'CI checks correctness; pipelines judge quality.'],
    quiz: [
      Q('What is a training smoke test?', ['Training the full model in CI', 'Training on tiny data for seconds to prove the code runs and can learn', 'A load test', 'A test for fire alarms'], 1, 'It is a quick check that training works at all, not a measure of final quality.'),
      Q('Which belongs in CI rather than the training pipeline?', ['Hyperparameter search on all data', 'A schema test on a small fixture file', 'Full evaluation on the test set', 'Registering the model'], 1, 'Fast contract checks fit CI; slow full-data work belongs in the pipeline.'),
    ],
    refs: ['py-unittest', 'pytest', 'gh-actions', 'google-mlops-cd', 'ml-test-score'],
  },
  {
    id: 'p13-3-continuous-deployment', minutes: 10, level: 'Intermediate',
    summary: 'Continuous deployment releases validated models automatically and safely: first in shadow mode, then to a growing canary share of traffic, with automatic rollback when live metrics get worse.',
    keywords: ['continuous deployment', 'CD', 'shadow deployment', 'canary', 'rollback', 'p95 latency'],
    goals: ['Explain shadow and canary releases for models', 'Define health checks for each rollout step', 'Roll back automatically on bad metrics', 'Separate CD for models from CD for code'],
    what: '**Continuous deployment (CD)** releases changes to production automatically once they pass checks. For models, safe CD has stages. In **shadow mode**, the candidate receives copies of real requests but its answers are not shown to users; its outputs are compared with the champion. Then a **canary** release sends a small share of traffic (for example 5%) to the candidate, then 25%, 50% and 100%. At each step, **health checks** compare live metrics such as accuracy (when labels arrive) and **p95 latency** with the champion. If a check fails, traffic returns to the champion automatically: an **automatic rollback**. In ML, Google\'s guide notes that CD often delivers a whole **training pipeline** that then deploys models, not just one model file.',
    why: 'Offline tests cannot predict every production surprise: different traffic, slower hardware, new input types. Gradual exposure limits how many users see a bad model, and automatic rollback limits how long they see it.',
    analogy: 'Opening a new bridge: first watch it carry test loads alongside the old one (shadow), then open one lane (canary), then all lanes, closing it again at the first sign of trouble.',
    steps: [
      S('Shadow', 'SHADOW', 'The candidate sees real inputs but users still get the champion\'s answers. v2 scores 0.943 against the champion\'s 0.900.', {
        ents: {
          u: usr(...xy(-400, 0), { label: 'users', color: 'blue' }),
          a: srv(...xy(0, -150), { label: 'champion v1', color: 'dark' }),
          b: srv(...xy(0, 150), { label: 'candidate (shadow)', color: 'slab' }),
        },
        links: { ua: ln('u', 'a'), ub: ln('u', 'b') },
      }, { hud: [['Users see', 'v1 only']], events: [pk('ua', 'request', { c: 'request' }), pk('ub', 'copy', { c: 'message' })] }),
      S('Canary steps', 'CANARY', 'v2 receives 5%, then 25%, 50% and 100% of traffic. Each step checks accuracy and p95 latency against the champion before moving on.', {
        ents: {
          u: null, a: null, b: null,
          k: bars(0, 0, [{ l: '5%', v: 5, vl: 'ok 0.920', c: 'g' }, { l: '25%', v: 25, vl: 'ok 0.922', c: 'g' }, { l: '50%', v: 50, vl: 'ok 0.936', c: 'g' }, { l: '100%', v: 100, vl: 'ok 0.931', c: 'g' }], { title: 'v2 traffic share and live accuracy', max: 100 }),
        },
      }, { hud: [['v2', '100%']] }),
      S('Stopped at shadow', 'BLOCKED', 'v3 scores only 0.817 in shadow, more than 0.02 below the champion, so it never receives user traffic.', {
        ents: {
          k: null,
          a: srv(...xy(-200, 0), { label: 'champion keeps 100%', color: 'dark' }),
          b: srv(...xy(220, 0), { label: 'v3: 0.817 in shadow', color: 'red' }),
        },
      }, { hud: [['v3', '0%']] }),
      S('Automatic rollback', 'ROLLBACK', 'v4 is accurate but slow. At 5% its p95 latency is 202 ms, above the limit of 1.25 times the champion, so traffic returns to v1 automatically.', {
        ents: {
          a: null, b: null,
          m: meter(0, 0, [{ l: 'v4 accuracy at 5%', v: 0.912, vl: '0.912 ok', c: 'g' }, { l: 'v4 p95 latency at 5%', v: 0.95, vl: '202 ms ROLLBACK', c: 'r' }], { title: 'canary health check', w: 360 }),
        },
      }, { hud: [['v4', 'rolled back']] }),
    ],
    examples: [
      'A search ranking model shadowed for a week before a 1% canary.',
      'An LLM prompt change rolled out to 10% of users with automatic rollback on a rise in complaints.',
      'A pipeline that deploys a model to staging, runs load tests, then promotes to production.',
    ],
    code: { lang: 'python', title: 'shadow, canary steps and automatic rollback', src: `
# Continuous deployment for a model: shadow first, then canary steps, with automatic rollback.
import random

def serve(model, rng):                     # returns (correct?, latency ms) for one request
    quality, latency = {"v1": (0.90, 120), "v2": (0.93, 135), "v3": (0.80, 110), "v4": (0.92, 175)}[model]
    return rng.random() < quality, rng.gauss(latency, 15)

def observe(model, n, rng):
    results = [serve(model, rng) for _ in range(n)]
    acc = sum(ok for ok, _ in results) / n
    p95 = sorted(ms for _, ms in results)[int(n * 0.95)]
    return acc, p95

def deploy(candidate, champion="v1", seed=0):
    rng = random.Random(seed)
    base_acc, base_p95 = observe(champion, 4000, rng)
    acc, _ = observe(candidate, 2000, rng)                # shadow: real inputs, answers not shown
    print(f"  shadow  {candidate}: acc {acc:.3f} vs {base_acc:.3f}")
    if acc < base_acc - 0.02:
        return print(f"  stop at shadow, {champion} keeps 100%")
    for share in (5, 25, 50, 100):                         # canary steps
        acc, p95 = observe(candidate, 400 * share // 5, rng)
        healthy = acc >= base_acc - 0.02 and p95 <= base_p95 * 1.25
        print(f"  canary {share:>3}%: acc {acc:.3f}  p95 {p95:.0f} ms  {'ok' if healthy else 'ROLLBACK'}")
        if not healthy:
            return print(f"  rolled back, {champion} keeps 100%")
    print(f"  {candidate} now serves 100%")

for cand in ("v2", "v3", "v4"):
    print(f"deploy {cand}:")
    deploy(cand)`, caption: 'Output: v2 passes shadow and all canary steps; v3 is stopped at shadow (0.817 versus 0.900); v4 is rolled back at 5% because p95 latency reached 202 ms. Model quality and latency are simulated with a fixed random seed.' },
    details: [
      'Shadow accuracy needs labels, which often arrive later (for example when a user resolves a ticket); until then compare agreement with the champion and error rates.',
      'Use sticky assignment so one user consistently gets the same model during a canary.',
      'Deploy with the registry: the CD system moves an alias, and rollback moves it back.',
    ],
    myths: [
      ['"Continuous deployment means shipping without checks."', 'It means shipping automatically after checks, in stages, with automatic rollback.'],
      ['"A model that passed offline validation cannot fail in production."', 'Traffic, hardware and inputs differ; staged rollouts catch what offline tests miss.'],
    ],
    recap: ['Shadow first, then canary steps.', 'Health checks at every step.', 'Automatic rollback on bad metrics.'],
    quiz: [
      Q('In shadow mode, who sees the candidate\'s answers?', ['All users', 'No users; answers are only logged and compared', '5% of users', 'Only administrators'], 1, 'Shadow mode tests on real traffic without affecting users.'),
      Q('A canary at 5% shows latency far above the limit. What should CD do?', ['Increase to 25%', 'Roll back to the champion automatically', 'Ignore latency', 'Retrain immediately'], 1, 'A failed health check returns traffic to the champion before more users are affected.'),
    ],
    refs: ['google-mlops-cd', 'mlflow-registry', 'sre-monitoring'],
  },
  {
    id: 'p13-3-continuous-training-fundamentals', minutes: 10, level: 'Intermediate',
    summary: 'Continuous training retrains models automatically when a trigger fires (new data, a schedule, data drift or a drop in performance) and only replaces the old model when the new one validates better.',
    keywords: ['continuous training', 'CT', 'retraining triggers', 'data drift', 'PSI', 'schedule'],
    goals: ['Name the common retraining triggers', 'Measure input drift with the population stability index', 'Retrain and validate automatically', 'Avoid retraining loops that make things worse'],
    what: '**Continuous training (CT)** is, in Google\'s words, a property unique to ML systems: automatically retraining and serving models. A **trigger** starts the training pipeline. Common triggers are **on demand**, a **schedule** (daily, weekly), **new labelled data** arriving, a **performance drop** in monitoring, or **data drift**, a change in the input distribution. Drift on a numeric feature can be measured with the **population stability index (PSI)**, which compares how the feature is spread across bins now versus at training time; values above about **0.2** are a common signal of a meaningful shift. After retraining, the new model must still pass **validation** against the current one on a holdout before it is swapped in.',
    why: 'Manual retraining happens too late or not at all, while retraining on every tiny change wastes compute and can push bad data into production. CT with clear triggers and validation keeps models fresh and safe.',
    analogy: 'A thermostat: it does not heat all the time or never; it switches on when the measured temperature crosses a threshold, and switches off when the room is right again.',
    steps: [
      S('Watch the inputs', 'MONITOR', 'Each week, PSI compares the new inputs with the training data. Weeks 1 to 3 stay below 0.2, so no retraining happens.', {
        ents: {
          k: bars(0, 0, [{ l: 'week 1', v: 0.00, vl: '0.00', c: 'g' }, { l: 'week 2', v: 0.01, vl: '0.01', c: 'g' }, { l: 'week 3', v: 0.09, vl: '0.09', c: 'b' }, { l: 'week 4', v: 0.33, vl: '0.33', c: 'r' }], { title: 'PSI of feature 1 versus training data', max: 0.5 }),
        },
      }, { hud: [['Threshold', 'PSI 0.2']] }),
      S('Trigger fires', 'TRIGGER', 'In week 4 the PSI reaches 0.33 and accuracy has fallen to 0.799. The drift trigger starts the training pipeline.', {
        ents: {
          k: null,
          m: shield(...xy(-300, 0), { label: 'drift: PSI 0.33', color: 'red' }),
          p: gpu(...xy(0, 0), { label: 'training pipeline', color: 'purple' }),
          v: shield(...xy(300, 0), { label: 'validate on holdout', color: 'green' }),
        },
        links: { mp: ln('m', 'p'), pv: ln('p', 'v') },
      }, { hud: [['Accuracy', '0.799']], events: [pk('mp', 'trigger', { c: 'request' }), pk('pv', 'new model', { c: 'request' })] }),
      S('Validate and swap', 'SWAP', 'The new model scores 0.999 on the holdout, better than the old one, so it replaces it and the drift baseline resets to the new data.', {
        ents: {
          s: srv(...xy(300, 200), { label: 'serving: new model', color: 'dark' }),
        },
        links: { vs: ln('v', 's') },
      }, { hud: [['Holdout', '0.999']], events: [pk('vs', 'promote', { c: 'request' })] }),
      S('Weeks of CT', 'HISTORY', 'Over eight weeks, three drift triggers retrain the model, and accuracy recovers each time.', {
        ents: {
          m: null, p: null, v: null, s: null,
          t: tbl(0, 0, ['week', 'PSI', 'accuracy', 'action'], [['3', '0.09', '0.900', 'none'], ['4', '0.33', '0.799', 'drift trigger, retrained'], ['5', '0.07', '0.906', 'none'], ['6', '0.40', '0.793', 'drift trigger, retrained'], ['8', '0.31', '0.810', 'drift trigger, retrained']], { title: 'continuous training log (sample output)', hl: { r: 1 } }),
        },
      }, { hud: [['Retrains', '3']] }),
      S('Trigger types', 'TRIGGERS', 'Teams combine triggers. A schedule guarantees freshness; drift and performance triggers react to change between schedules.', {
        ents: {
          t: null,
          c: card(0, 0, 'Retraining triggers', ['on demand: a person starts it', 'schedule: daily, weekly, monthly', 'new labelled data available', 'performance drop in monitoring', 'data drift (for example PSI > 0.2)'], { tone: 'dark' }),
        },
      }, { hud: [['Triggers', '5']] }),
    ],
    examples: [
      'A demand forecast retrained every night with the latest sales data.',
      'A spam filter retrained when the share of reported spam rises sharply.',
      'An embedding index refreshed when enough new documents arrive.',
    ],
    code: { lang: 'python', title: 'drift-triggered retraining with validation', src: `
# Continuous training: retrain when a trigger fires (drift, schedule, or a performance drop),
# then validate the new model before it replaces the old one.
import numpy as np
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(3)

def batch(week, n=3000):
    X = rng.normal(0.3 * max(0, week - 2), 1, (n, 2))         # inputs start drifting after week 2
    y = (X[:, 0] - 0.5 * X[:, 1] > 0.3 * max(0, week - 2)).astype(int)
    return X, y

def psi(expected, actual, bins=10):                           # population stability index
    edges = np.quantile(expected, np.linspace(0, 1, bins + 1)); edges[0], edges[-1] = -np.inf, np.inf
    e = np.histogram(expected, edges)[0] / len(expected) + 1e-6
    a = np.histogram(actual, edges)[0] / len(actual) + 1e-6
    return float(np.sum((a - e) * np.log(a / e)))

Xref, yref = batch(0)
model, trained_week = LogisticRegression().fit(Xref, yref), 0
for week in range(1, 9):
    X, y = batch(week)
    drift = psi(Xref[:, 0], X[:, 0])
    acc = model.score(X, y)
    trigger = "drift" if drift > 0.2 else "schedule" if week - trained_week >= 4 else "accuracy" if acc < 0.9 else None
    line = f"week {week}: PSI {drift:.2f}  accuracy {acc:.3f}"
    if trigger:
        Xtr, ytr, Xho, yho = X[:2000], y[:2000], X[2000:], y[2000:]
        new = LogisticRegression().fit(Xtr, ytr)
        if new.score(Xho, yho) >= model.score(Xho, yho):          # validate before swapping
            model, Xref, trained_week = new, X, week
            line += f"  -> {trigger} trigger, retrained, new holdout acc {new.score(Xho, yho):.3f}"
        else:
            line += f"  -> {trigger} trigger, new model not better, kept old"
    print(line)`, caption: 'Output: eight simulated weeks; drift triggers fire in weeks 4, 6 and 8 (PSI 0.33, 0.40, 0.31), each retrain is validated on a holdout before replacing the model. The drift is simulated; the PSI threshold of 0.2 is a common rule of thumb, not a universal standard. The schedule trigger (every 4 weeks) never fires here because drift retrains first.' },
    details: [
      'Drift in inputs does not always hurt accuracy; combine drift signals with performance metrics when labels are available.',
      'Protect CT from bad data: validate incoming data before training, or a broken feed will train a broken model automatically.',
      'Log every automatic retrain to the experiment tracker and registry, just like manual runs.',
    ],
    myths: [
      ['"More retraining is always better."', 'Retraining costs compute and can absorb bad data; trigger it for a reason and validate the result.'],
      ['"If accuracy is fine, drift does not matter."', 'Labels often arrive late; drift can warn you before accuracy data is available.'],
    ],
    recap: ['Triggers: demand, schedule, new data, performance, drift.', 'PSI measures input drift.', 'Validate before swapping models.'],
    quiz: [
      Q('Which is a common retraining trigger?', ['A new office opening', 'Significant data drift in model inputs', 'A change of logo', 'Server reboot'], 1, 'Drift, schedules, new data and performance drops are the usual triggers.'),
      Q('After CT trains a new model, what must happen before it serves traffic?', ['Nothing', 'It must pass validation against the current model', 'It must be printed', 'Its PSI must be zero'], 1, 'Automatic training can still produce a worse model, so validation gates the swap.'),
    ],
    refs: ['google-mlops-cd', 'ml-test-score', 'mlflow-registry'],
  },
];
