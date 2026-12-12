// Phase 4, section 4: Model Evaluation
import { Q, S, bars, card, curve, fn, hl, label, line, ln, mx, pk, plot, pts, tbl, toks, vl, area } from '../../engine/kit.js';

// Running example: 1,000 test tickets, 100 of which really escalated.
// TP 80, FN 20, FP 40, TN 860 (checked with scikit-learn).
const CM = [[80, 20], [40, 860]];
const CM_OPTS = { title: 'confusion matrix (1,000 tickets)', rowLabels: ['actual: escalate', 'actual: no'], colLabels: ['predicted: escalate', 'predicted: no'], cell: 96, cellH: 54, fs: 15 };

// ROC example: 10 scored tickets (1 = escalated)
const ROC = [[0, 0], [0, 0.2], [0, 0.4], [0, 0.6], [0.2, 0.6], [0.2, 0.8], [0.4, 0.8], [0.4, 1], [0.6, 1], [0.8, 1], [1, 1]];

// Regression example: hours to resolve five tickets
const ACT = [2, 4, 6, 8, 10], PRED = [3, 4, 5, 10, 6];

export default [
  {
    id: 'p4-4-confusion-matrix', minutes: 11, level: 'Beginner',
    summary: 'A confusion matrix counts a classifier\'s correct and incorrect predictions by class: true positives, false positives, false negatives and true negatives. Every classification metric is built from these four numbers.',
    keywords: ['confusion matrix', 'true positive', 'false positive', 'false negative', 'true negative', 'type i error', 'type ii error', 'multiclass confusion matrix'],
    goals: ['Read and build a binary confusion matrix', 'Name the four outcomes and their costs', 'Derive metrics from the counts', 'Read a multiclass confusion matrix for error patterns'],
    what: 'A **confusion matrix** is a table of actual classes against predicted classes. For a yes/no task it has four cells: **true positives (TP)** caught correctly, **false negatives (FN)** missed, **false positives (FP)** false alarms, and **true negatives (TN)** correctly left alone. For more classes, each row is an actual class and each column a predicted class, and off-diagonal cells show which classes get confused.',
    why: 'A single score hides what kind of mistakes a model makes, and different mistakes have different costs. Missing an urgent ticket (FN) and escalating a routine one (FP) are not equally bad. The confusion matrix shows both, and accuracy, precision, recall and F1 are all calculated from it.',
    analogy: 'A smoke alarm\'s record: fires it caught, fires it missed, false alarms from burnt toast, and quiet days with no fire. Judging the alarm needs all four counts, not just "how often was it right".',
    steps: [
      S('Four outcomes', 'CELLS', 'An escalation classifier is tested on 1,000 tickets, 100 of which really needed escalation. It caught 80 (TP), missed 20 (FN), raised 40 false alarms (FP) and correctly ignored 860 (TN).', {
        ents: {
          m: mx(-120, 0, CM, CM_OPTS),
          c: card(300, 0, 'the four cells', [{ t: 'TP 80: caught', c: 'g' }, { t: 'FN 20: missed', c: 'r' }, { t: 'FP 40: false alarm', c: 'o' }, { t: 'TN 860: correctly ignored', c: 'b' }], { tone: 'paper' }),
        },
      }, { hud: [['Test tickets', '1,000']] }),
      S('Rows are reality', 'ROWS', 'Each row sums to the true count of a class: 80 + 20 = 100 tickets that really escalated, and 40 + 860 = 900 that did not. Reading along the top row asks: of the real escalations, how many did we catch?', {
        ents: {
          m: { hl: 'r0' },
          c: card(300, 0, 'row sums', ['escalate: 80 + 20 = 100', 'no: 40 + 860 = 900', { t: 'recall reads along a row', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Actual positives', 100]] }),
      S('Columns are predictions', 'COLUMNS', 'Each column sums to how often the model predicted that class. The model said "escalate" 80 + 40 = 120 times. Reading down that column asks: when the model raised a flag, how often was it right?', {
        ents: {
          m: { hl: 'c0' },
          c: card(300, 0, 'column sums', ['predicted escalate: 80 + 40 = 120', 'predicted no: 20 + 860 = 880', { t: 'precision reads down a column', c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['Flags raised', 120]] }),
      S('Every metric comes from here', 'METRICS', 'Accuracy, precision, recall and F1 are simple ratios of the four counts. The next lessons explain each one using these same numbers.', {
        ents: {
          m: null, c: null,
          t: tbl(0, 0, ['metric', 'formula', 'value'], [['accuracy', '(TP + TN) / all', '940 / 1000 = 0.940'], ['precision', 'TP / (TP + FP)', '80 / 120 = 0.667'], ['recall', 'TP / (TP + FN)', '80 / 100 = 0.800'], ['F1', '2TP / (2TP + FP + FN)', '160 / 220 = 0.727']], { title: 'metrics from the matrix' }),
        },
      }, { hud: [['Source', 'four counts']] }),
      S('More than two classes', 'MULTICLASS', 'For ticket routing into billing, technical and account, the diagonal holds correct predictions. Here 12 account tickets were sent to billing, the largest error, which suggests the two categories overlap or their labels are inconsistent.', {
        ents: {
          t: null,
          m: mx(0, 0, [[88, 7, 5], [4, 91, 5], [12, 3, 85]], { title: 'ticket routing (rows: actual)', rowLabels: ['billing', 'technical', 'account'], colLabels: ['billing', 'technical', 'account'], hl: { '2,0': 'r', '0,0': 'g', '1,1': 'g', '2,2': 'g' }, cell: 80, cellH: 48, fs: 14 }),
        },
      }, { hud: [['Biggest confusion', 'account -> billing', 'warn']] }),
    ],
    examples: [
      'Reviewing which intents a support bot confuses most, then adding training examples for that pair.',
      'Comparing the false negative count of two content-moderation models before choosing one.',
      'Using the matrix to estimate review workload: every FP is a ticket a person checks for nothing.',
    ],
    code: { lang: 'python', title: 'confusion matrix and report', src: `
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix

# 1,000 test tickets: 100 really escalated
y_true = np.array([1] * 100 + [0] * 900)
y_pred = np.array([1] * 80 + [0] * 20 + [1] * 40 + [0] * 860)

print(confusion_matrix(y_true, y_pred))          # rows: actual 0, 1
tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
print(tp, fp, fn, tn)
print(classification_report(y_true, y_pred, digits=3))`, caption: 'Output: [[860 40] [20 80]], then 80 40 20 860, then a report with precision 0.667, recall 0.800 and F1 0.727 for class 1. Note that scikit-learn puts the negative class first.' },
    details: [
      'scikit-learn orders rows and columns by sorted label, so for 0/1 labels the top-left cell is TN, not TP. Always check the orientation.',
      '`ConfusionMatrixDisplay` plots the matrix; `normalize="true"` shows each row as rates, which helps when classes are imbalanced.',
      'False positives are also called type I errors and false negatives type II errors.',
    ],
    myths: [
      ['"Every confusion matrix has actual classes as rows."', 'Conventions differ between tools and papers. Read the axis labels every time.'],
      ['"A good diagonal means a good model."', 'With imbalanced classes the big diagonal cell may just be the majority class. Look at the rare class row.'],
    ],
    recap: ['TP, FN, FP and TN describe every prediction.', 'Rows are reality, columns are predictions (in this layout).', 'Every classification metric is a ratio of these counts.'],
    quiz: [
      Q('A model flags a ticket for escalation, but the ticket did not need it. Which cell is this?', ['True positive', 'False positive', 'False negative', 'True negative'], 1, 'The model predicted positive and the truth was negative, which is a false positive, or false alarm.'),
      Q('In the example, how many tickets did the model predict as "escalate"?', ['80', '100', '120', '940'], 2, 'The predicted-escalate column holds 80 true positives plus 40 false positives, 120 in total.'),
      Q('In scikit-learn\'s confusion_matrix for labels 0 and 1, what is the top-left cell?', ['True positives', 'True negatives', 'False positives', 'False negatives'], 1, 'Labels are sorted, so class 0 comes first and the top-left cell counts actual 0 predicted 0: true negatives.'),
    ],
    refs: ['sklearn-metrics', 'google-ml-classification'],
  },
  {
    id: 'p4-4-accuracy', minutes: 9, level: 'Beginner',
    summary: 'Accuracy is the share of predictions that are correct. It is easy to explain but misleading when classes are imbalanced, so it should be read next to a baseline and other metrics.',
    keywords: ['accuracy', 'accuracy paradox', 'balanced accuracy', 'top-k accuracy', 'imbalanced data', 'baseline accuracy'],
    goals: ['Compute accuracy from a confusion matrix', 'Explain the accuracy paradox', 'Use balanced accuracy for imbalanced data', 'Know when accuracy is the right metric'],
    what: '**Accuracy** is (TP + TN) divided by the total number of predictions: the fraction the model got right. **Balanced accuracy** averages the recall of each class, so every class counts equally regardless of size. **Top-k accuracy** counts a prediction as correct if the true class is among the model\'s k highest-scoring choices.',
    why: 'Accuracy is the number stakeholders understand first, and it is appropriate when classes are balanced and errors cost about the same. On rare-event problems it can look excellent for a useless model, so knowing its limits avoids embarrassing launches.',
    analogy: 'A weather forecaster in a desert who always says "no rain" is right 95% of the time and never helps anyone carry an umbrella on the days it matters.',
    steps: [
      S('Right answers over all answers', 'FORMULA', 'With 80 true positives and 860 true negatives out of 1,000 tickets, accuracy is 940 / 1,000 = 0.94.', {
        ents: {
          m: mx(-120, 0, CM, { ...CM_OPTS, hl: { '0,0': 'g', '1,1': 'g' } }),
          c: card(300, 0, 'accuracy', ['(TP + TN) / total', '= (80 + 860) / 1000', { t: '= 0.940', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Accuracy', 0.94, 'good']] }),
      S('The accuracy paradox', 'PARADOX', 'A model that never escalates anything scores 0.90 accuracy on the same tickets, because 900 of 1,000 did not need escalation. Our real model is only 4 points higher in accuracy, yet it catches 80 escalations instead of none.', {
        ents: {
          m: null, c: null,
          b: bars(0, 0, [{ l: 'always "no"', v: 0.9, vl: '0.900', c: 's' }, { l: 'our model', v: 0.94, vl: '0.940', c: 'g' }], { title: 'accuracy', max: 1 }),
        },
      }, { hud: [['Gap', 'only 0.04'], ['Escalations caught', '0 vs 80']] }),
      S('Balanced accuracy', 'BALANCED', 'Balanced accuracy averages recall per class: (0.800 + 0.956) / 2 = 0.878 for our model and (0 + 1) / 2 = 0.5 for "always no". The useless model is now clearly at chance level.', {
        ents: {
          b: bars(0, 0, [{ l: 'always "no"', v: 0.5, vl: '0.500', c: 's' }, { l: 'our model', v: 0.878, vl: '0.878', c: 'g', hl: 1 }], { title: 'balanced accuracy', max: 1 }),
        },
      }, { hud: [['Chance level', 0.5]] }),
      S('When accuracy is fine', 'USE', 'Use plain accuracy when classes are roughly balanced and the cost of each error type is similar, for example digit recognition or a balanced topic classifier. Always print the majority-class baseline next to it.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['situation', 'accuracy OK?'], [['balanced classes, similar error costs', 'yes'], ['rare positives (fraud, outages)', 'no: use precision, recall, PR-AUC'], ['many classes, several plausible', 'consider top-k accuracy'], ['unequal error costs', 'no: use a cost-weighted metric']], { title: 'when to rely on accuracy' }),
        },
      }, { hud: [['Always show', 'the baseline']] }),
    ],
    examples: [
      'Reporting accuracy for a language-identification model where classes are roughly balanced.',
      'Switching an escalation dashboard from accuracy to recall and precision after the accuracy paradox was spotted.',
      'Using top-5 accuracy for a product-category suggester that shows five options to the user.',
    ],
    code: { lang: 'python', title: 'accuracy versus balanced accuracy', src: `
import numpy as np
from sklearn.metrics import accuracy_score, balanced_accuracy_score

y_true = np.array([1] * 100 + [0] * 900)
model = np.array([1] * 80 + [0] * 20 + [1] * 40 + [0] * 860)
always_no = np.zeros(1000, dtype=int)

for name, p in [("model", model), ("always no", always_no)]:
    print(name, accuracy_score(y_true, p), round(balanced_accuracy_score(y_true, p), 3))`, caption: 'Output: model 0.94 0.878 and always no 0.9 0.5.' },
    details: [
      'Accuracy depends on the class mix of the test set. A model with fixed behaviour shows different accuracy when the positive rate changes.',
      'For LLM evaluation, "accuracy" usually means exact-match correctness on a benchmark; the same caution about baselines and class mix applies.',
    ],
    myths: [
      ['"95% accuracy is always good."', 'It depends on the baseline. If 95% of examples are one class, 95% accuracy is the score of doing nothing.'],
      ['"Accuracy and precision are the same thing."', 'Accuracy counts all correct predictions; precision only looks at predicted positives.'],
    ],
    recap: ['Accuracy = correct predictions / all predictions.', 'It misleads on imbalanced data; compare against the majority baseline.', 'Balanced accuracy averages per-class recall, putting chance at 0.5 for two classes.'],
    quiz: [
      Q('A dataset is 90% negative. What accuracy does "always predict negative" get?', ['0.10', '0.50', '0.90', '1.00'], 2, 'It is correct on all negatives, which are 90% of the data.'),
      Q('What is the balanced accuracy of "always predict negative" on a two-class problem?', ['0.0', '0.5', '0.9', '1.0'], 1, 'Recall is 1 for the negative class and 0 for the positive class, and their average is 0.5.'),
    ],
    refs: ['sklearn-metrics', 'google-ml-classification'],
  },
  {
    id: 'p4-4-precision', minutes: 10, level: 'Beginner',
    summary: 'Precision answers: when the model says "yes", how often is it right? It matters when false alarms are expensive, and it rises as you raise the decision threshold.',
    keywords: ['precision', 'positive predictive value', 'false positives', 'threshold', 'precision at k', 'false alarm'],
    goals: ['Compute precision from the confusion matrix', 'Explain when precision matters most', 'Show how the threshold moves precision', 'Recognise precision at k in retrieval'],
    what: '**Precision** is TP / (TP + FP): of everything the model flagged as positive, the share that really was positive. It is also called **positive predictive value**. In search and retrieval, **precision at k** is the share of relevant items among the top k results.',
    why: 'When each positive prediction triggers a costly action, such as a manual review, a blocked payment or an automated email to a customer, false alarms waste money and trust. Precision measures exactly that waste.',
    analogy: 'A fishing net: precision is the share of what you pull up that is actually fish rather than boots and weeds.',
    steps: [
      S('Read down the predicted column', 'FORMULA', 'The model flagged 120 tickets for escalation, and 80 of them really needed it. Precision is 80 / 120 = 0.667: one flag in three is a false alarm.', {
        ents: {
          m: mx(-120, 0, CM, { ...CM_OPTS, hl: { '0,0': 'g', '1,0': 'o' } }),
          c: card(300, 0, 'precision', ['TP / (TP + FP)', '= 80 / (80 + 40)', { t: '= 0.667', c: 'o', b: 1 }], { tone: 'amber' }),
        },
      }, { hud: [['Precision', 0.667]] }),
      S('The threshold moves it', 'THRESHOLD', 'For a scoring model, raising the threshold makes the model flag only its most confident cases. On a test set with the same 100 escalations, precision is 0.177 at threshold 0.3, 0.303 at 0.5 and 1.0 at 0.7.', {
        ents: {
          m: null, c: null,
          b: bars(0, 0, [{ l: 't = 0.3', v: 0.177, vl: '0.177' }, { l: 't = 0.5', v: 0.303, vl: '0.303' }, { l: 't = 0.7', v: 1, vl: '1.000', c: 'g' }], { title: 'precision by threshold', max: 1 }),
        },
      }, { hud: [['Higher threshold', 'higher precision']] }),
      S('The price: recall', 'TRADE-OFF', 'At threshold 0.7 precision is perfect, but recall drops to 0.45: more than half the real escalations are missed. Precision alone never tells the full story.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['threshold', 'precision', 'recall'], [['0.3', '0.177', '1.000'], ['0.5', '0.303', '0.760'], ['0.7', '1.000', '0.450']], { title: 'same model, three thresholds', cellC: { '2,1': 'g', '2,2': 'r' } }),
        },
      }, { hud: [['Pair it with', 'recall']] }),
      S('Precision at k', 'RETRIEVAL', 'A search for "reset API key" returns 5 documents, 3 of them relevant. Precision at 5 is 3 / 5 = 0.6. RAG systems use this to check whether the retrieved context is mostly useful.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'doc 1', sub: 'relevant', c: 'g' }, { t: 'doc 2', sub: 'relevant', c: 'g' }, { t: 'doc 3', sub: 'not', c: 'r' }, { t: 'doc 4', sub: 'relevant', c: 'g' }, { t: 'doc 5', sub: 'not', c: 'r' }], { title: 'top 5 results: precision@5 = 0.6' }),
        },
      }, { hud: [['P@5', 0.6]] }),
    ],
    examples: [
      'A spam filter tuned for high precision so that real customer emails are rarely hidden.',
      'An automated refund approver that must be right whenever it says yes.',
      'Measuring precision at 5 for the retriever in a RAG pipeline.',
    ],
    code: { lang: 'python', title: 'precision and recall across thresholds', src: `
import numpy as np
from sklearn.metrics import precision_score, recall_score

y_true = np.array([1] * 100 + [0] * 900)
scores = np.r_[np.linspace(0.99, 0.35, 100), np.linspace(0.62, 0.0, 900)]

for t in [0.3, 0.5, 0.7]:
    y_pred = (scores >= t).astype(int)
    print(t, round(precision_score(y_true, y_pred), 3), round(recall_score(y_true, y_pred), 3))`, caption: 'Output rows (threshold, precision, recall): 0.3 0.177 1.0, 0.5 0.303 0.76, 0.7 1.0 0.45.' },
    details: [
      'Precision is undefined when the model predicts no positives; scikit-learn warns and returns 0 unless you set `zero_division`.',
      'Precision depends on the base rate: the same model shows lower precision on data where positives are rarer.',
      'For multiclass problems, report per-class precision, or a macro (unweighted) or weighted average.',
    ],
    myths: [
      ['"High precision means the model finds most positives."', 'Precision says nothing about missed positives. That is recall.'],
      ['"Precision of 1.0 is always the goal."', 'Perfect precision is easy if the model flags almost nothing. The useful target balances precision with recall.'],
    ],
    recap: ['Precision = TP / (TP + FP): how trustworthy a positive prediction is.', 'Raising the threshold usually raises precision and lowers recall.', 'Use it when false alarms are costly; pair it with recall.'],
    quiz: [
      Q('A model flags 50 items; 40 are truly positive. What is precision?', ['0.4', '0.8', '0.5', '1.25'], 1, 'Precision is 40 true positives divided by 50 predicted positives, which is 0.8.'),
      Q('Which change usually increases precision?', ['Lowering the threshold', 'Raising the threshold', 'Adding more negatives to the test set', 'Removing all features'], 1, 'A higher threshold keeps only the most confident predictions, which are more often correct.'),
    ],
    refs: ['sklearn-metrics', 'google-ml-classification'],
  },
  {
    id: 'p4-4-recall', minutes: 10, level: 'Beginner',
    summary: 'Recall answers: of all the real positives, how many did the model find? It matters when missing a case is costly, and it rises as you lower the decision threshold.',
    keywords: ['recall', 'sensitivity', 'true positive rate', 'false negatives', 'recall at k', 'miss rate'],
    goals: ['Compute recall from the confusion matrix', 'Explain when recall matters most', 'Show the threshold trade-off with precision', 'Recognise recall at k in retrieval'],
    what: '**Recall** is TP / (TP + FN): of all actual positives, the share the model caught. It is also called **sensitivity** or **true positive rate**. In retrieval, **recall at k** is the share of all relevant items that appear in the top k results.',
    why: 'When a miss is dangerous or expensive, such as an undetected security incident, a missed urgent ticket or a harmful post left online, recall is the metric to watch. It is also central to RAG: if the retriever does not recall the right passage, the generator cannot use it.',
    analogy: 'A search party: recall is the share of lost hikers actually found. Finding a few false trails along the way is acceptable if nobody is left behind.',
    steps: [
      S('Read along the actual-positive row', 'FORMULA', 'There were 100 real escalations and the model caught 80. Recall is 80 / 100 = 0.8, so 20 urgent tickets were missed.', {
        ents: {
          m: mx(-120, 0, CM, { ...CM_OPTS, hl: { '0,0': 'g', '0,1': 'r' } }),
          c: card(300, 0, 'recall', ['TP / (TP + FN)', '= 80 / (80 + 20)', { t: '= 0.800', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Recall', 0.8], ['Missed', 20, 'warn']] }),
      S('Lower threshold, higher recall', 'THRESHOLD', 'Lowering the threshold flags more tickets. Recall goes from 0.45 at threshold 0.7 to 0.76 at 0.5 and 1.0 at 0.3, while precision falls from 1.0 to 0.177.', {
        ents: {
          m: null, c: null,
          p: plot(0, 0, { w: 520, h: 240, xr: [0.2, 0.8], yr: [0, 1.05], title: 'recall and precision vs threshold', items: { r: curve([[0.3, 1], [0.5, 0.76], [0.7, 0.45]], { c: 'g' }), p: curve([[0.3, 0.177], [0.5, 0.303], [0.7, 1]], { c: 'o' }), d: pts([[0.3, 1, 'g'], [0.5, 0.76, 'g'], [0.7, 0.45, 'g'], [0.3, 0.177, 'o'], [0.5, 0.303, 'o'], [0.7, 1, 'o']], { r: 5 }), lr: label([0.34, 0.9], 'recall', { c: 'g', anchor: 'start' }), lp: label([0.62, 0.92], 'precision', { c: 'o' }) } }),
        },
      }, { hud: [['Trade-off', 'precision vs recall']] }),
      S('Choose by the cost of a miss', 'COST', 'If a missed escalation costs a lost customer and a false alarm costs ten minutes of review, a high-recall threshold is worth the extra reviews. Write the costs down and pick the threshold that minimises expected cost on validation data.', {
        ents: {
          p: null,
          a: card(-220, 0, 'favour recall', ['security alerts', 'urgent ticket triage', 'harmful content screening'], { tone: 'green' }),
          b: card(220, 0, 'favour precision', ['auto-refund approval', 'auto-closing tickets', 'customer-facing actions'], { tone: 'amber' }),
        },
      }, { hud: [['Decide', 'with error costs']] }),
      S('Recall at k for retrieval', 'RAG', 'Three passages in the knowledge base answer a question. If the retriever\'s top 5 contains two of them, recall at 5 is 2 / 3 = 0.67. Low retrieval recall caps the quality of any RAG answer.', {
        ents: {
          a: null, b: null,
          k: toks(0, 0, [{ t: 'chunk A', sub: 'relevant', c: 'g' }, { t: 'chunk F', sub: 'not', c: 's' }, { t: 'chunk C', sub: 'relevant', c: 'g' }, { t: 'chunk K', sub: 'not', c: 's' }, { t: 'chunk Q', sub: 'not', c: 's' }, { t: 'chunk B', sub: 'missed', c: 'r' }], { title: 'top 5 retrieved + 1 relevant chunk missed' }),
        },
      }, { hud: [['Recall@5', '0.67']] }),
    ],
    examples: [
      'Tuning a fraud detector to catch at least 95% of known fraud cases on the validation set.',
      'Measuring recall at 10 for a document retriever before adding a reranker.',
      'Medical screening tests designed for high sensitivity, followed by a more precise confirmation test.',
    ],
    code: { lang: 'python', title: 'precision and recall across thresholds', src: `
import numpy as np
from sklearn.metrics import precision_score, recall_score

y_true = np.array([1] * 100 + [0] * 900)
scores = np.r_[np.linspace(0.99, 0.35, 100), np.linspace(0.62, 0.0, 900)]

for t in [0.3, 0.5, 0.7]:
    y_pred = (scores >= t).astype(int)
    print(t, round(precision_score(y_true, y_pred), 3), round(recall_score(y_true, y_pred), 3))`, caption: 'Output rows (threshold, precision, recall): 0.3 0.177 1.0, 0.5 0.303 0.76, 0.7 1.0 0.45.' },
    details: [
      'Recall of the negative class is called specificity: TN / (TN + FP) = 860 / 900 = 0.956 in the running example.',
      'Recall does not depend on the base rate, which makes it easier than precision to compare across datasets with different positive rates.',
      'Predicting everything as positive gives recall 1.0, so recall must always be reported with precision or false positive counts.',
    ],
    myths: [
      ['"Recall of 1.0 means a perfect model."', 'It can be achieved by flagging everything. Check precision too.'],
      ['"Sensitivity and specificity are the same."', 'Sensitivity is recall for positives; specificity is recall for negatives.'],
    ],
    recap: ['Recall = TP / (TP + FN): the share of real positives found.', 'Lowering the threshold raises recall and lowers precision.', 'Favour recall when a miss is costlier than a false alarm.'],
    quiz: [
      Q('There are 200 real positives and the model catches 150. What is recall?', ['0.25', '0.75', '0.5', '1.33'], 1, 'Recall is 150 caught divided by 200 actual positives, which is 0.75.'),
      Q('Which task usually favours recall over precision?', ['Automatically refunding customers', 'Screening for security incidents that a human will then review', 'Auto-closing tickets', 'Sending marketing emails'], 1, 'Missing an incident is costly, and human review catches the false alarms, so high recall is preferred.'),
    ],
    refs: ['sklearn-metrics', 'google-ml-classification'],
  },
  {
    id: 'p4-4-f1-score', minutes: 9, level: 'Beginner',
    summary: 'The F1-score combines precision and recall into one number using their harmonic mean. It is high only when both are high, and F-beta lets you weight recall or precision more.',
    keywords: ['f1 score', 'harmonic mean', 'f-beta', 'f2 score', 'macro f1', 'micro f1', 'weighted f1'],
    goals: ['Compute F1 from precision and recall', 'Explain why the harmonic mean is used', 'Choose F-beta when costs are unequal', 'Pick macro, micro or weighted averaging for multiclass'],
    what: 'The **F1-score** is 2 x precision x recall / (precision + recall), the **harmonic mean** of the two. Equivalently, F1 = 2TP / (2TP + FP + FN). **F-beta** generalises it: beta > 1 weights recall more (F2 is common), beta < 1 weights precision more. For several classes, **macro F1** averages per-class F1 equally, **weighted F1** weights by class size, and **micro F1** pools all counts.',
    why: 'Teams often need a single number to compare models or track over time, and on imbalanced data accuracy is the wrong choice. F1 rewards models that balance finding positives with being right about them, and is the standard summary in many classification benchmarks.',
    analogy: 'A team\'s speed is limited by its slowest member. The harmonic mean behaves the same way: one weak metric drags the score down.',
    steps: [
      S('Combine precision and recall', 'FORMULA', 'With precision 0.667 and recall 0.800, F1 = 2 x 0.667 x 0.8 / (0.667 + 0.8) = 0.727. From counts: 2 x 80 / (160 + 40 + 20) = 160 / 220 = 0.727.', {
        ents: {
          c: card(0, 0, 'F1 for the escalation model', ['2 x P x R / (P + R)', '= 2 x 0.667 x 0.800 / 1.467', { t: '= 0.727', c: 'g', b: 1 }, 'check: 2TP / (2TP + FP + FN) = 160 / 220'], { tone: 'green' }),
        },
      }, { hud: [['F1', 0.727, 'good']] }),
      S('Why the harmonic mean', 'HARMONIC', 'A model with precision 1.0 and recall 0.1 has an arithmetic mean of 0.55, which sounds acceptable. Its F1 is 2 x 1.0 x 0.1 / 1.1 = 0.18, which correctly signals that it misses 90% of positives.', {
        ents: {
          c: null,
          b: bars(0, 0, [{ l: 'precision', v: 1, vl: '1.00' }, { l: 'recall', v: 0.1, vl: '0.10', c: 'r' }, { l: 'arithmetic mean', v: 0.55, vl: '0.55', c: 's' }, { l: 'F1', v: 0.18, vl: '0.18', c: 'o', hl: 1 }], { title: 'one weak metric', max: 1 }),
        },
      }, { hud: [['F1 punishes', 'imbalance between P and R']] }),
      S('F-beta for unequal costs', 'F-BETA', 'If missing an escalation is worse than a false alarm, use F2, which weights recall more. For our model, F2 = 0.769, higher than F1 because recall (0.8) is its stronger side.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['score', 'emphasis', 'our model'], [['F0.5', 'precision', '0.690'], ['F1', 'balanced', '0.727'], ['F2', 'recall', '0.769']], { title: 'F-beta family', hl: { 2: 'g' } }),
        },
      }, { hud: [['F2', 0.769]] }),
      S('Averaging across classes', 'MULTICLASS', 'Macro F1 gives every class equal weight, so rare classes count as much as common ones. Weighted F1 follows class sizes. Micro F1 pools counts and, for single-label multiclass problems, equals accuracy.', {
        ents: {
          t: null,
          k: tbl(0, 0, ['average', 'treats classes', 'use when'], [['macro', 'equally', 'rare classes matter'], ['weighted', 'by support', 'reflect real traffic'], ['micro', 'pooled counts', 'overall correctness']], { title: 'multiclass F1' }),
        },
      }, { hud: [['Report', 'which average']] }),
    ],
    examples: [
      'Comparing named-entity extraction models by entity-level F1.',
      'Tracking macro F1 for an intent classifier so rare intents are not ignored.',
      'Using F2 to select a model for triaging urgent safety reports.',
    ],
    code: { lang: 'python', title: 'F1 by hand and with scikit-learn', src: `
from sklearn.metrics import f1_score, fbeta_score, precision_score, recall_score
import numpy as np

y_true = np.array([1] * 100 + [0] * 900)
y_pred = np.array([1] * 80 + [0] * 20 + [1] * 40 + [0] * 860)
p, r = precision_score(y_true, y_pred), recall_score(y_true, y_pred)
print(round(p, 3), round(r, 3), round(2 * p * r / (p + r), 3))
print(round(f1_score(y_true, y_pred), 3))
print(round(fbeta_score(y_true, y_pred, beta=2), 3))   # weights recall more`, caption: 'Output: 0.667 0.8 0.727, then 0.727, then 0.769 for F2.' },
    details: [
      'F1 ignores true negatives, which is why it suits problems where negatives are plentiful and uninteresting.',
      'F1 depends on the threshold. To compare models independently of the threshold, also look at PR-AUC.',
      'F0.5 for the example: (1 + 0.25) x P x R / (0.25 x P + R) = 0.690.',
    ],
    myths: [
      ['"F1 is the best single metric for every task."', 'It assumes precision and recall are equally important. When costs differ, F-beta or a cost-based metric fits better.'],
      ['"Macro and weighted F1 are interchangeable."', 'They can differ a lot when classes are imbalanced. Always say which one you report.'],
    ],
    recap: ['F1 = harmonic mean of precision and recall.', 'It is high only when both are high.', 'Use F-beta for unequal costs and state the multiclass averaging.'],
    quiz: [
      Q('Precision 0.5 and recall 0.5. What is F1?', ['0.25', '0.5', '1.0', '0.75'], 1, 'When precision and recall are equal, their harmonic mean equals that same value.'),
      Q('Which F-score should you use when missing positives is much worse than false alarms?', ['F0.5', 'F1', 'F2', 'Accuracy'], 2, 'F2 weights recall more heavily than precision, matching a situation where misses are costly.'),
    ],
    refs: ['sklearn-metrics', 'google-ml-classification'],
  },
  {
    id: 'p4-4-roc-auc', minutes: 12, level: 'Intermediate',
    summary: 'The ROC curve shows true positive rate against false positive rate across every threshold, and ROC-AUC summarises it as the probability that a random positive is scored above a random negative.',
    keywords: ['roc curve', 'auc', 'roc-auc', 'true positive rate', 'false positive rate', 'threshold', 'ranking', 'pr curve', 'average precision'],
    goals: ['Build a ROC curve from scores', 'Interpret AUC as a ranking probability', 'Compare ROC-AUC with PR-AUC on imbalanced data', 'Know that AUC does not pick a threshold'],
    what: 'A **ROC curve** (receiver operating characteristic) plots the **true positive rate** (recall) against the **false positive rate** (FP / (FP + TN)) as the decision threshold moves from high to low. The **area under the curve (AUC)** ranges from 0.5 (random ranking) to 1.0 (every positive scored above every negative). The **precision-recall (PR) curve** and its summary, **average precision**, focus on the positive class.',
    why: 'ROC-AUC evaluates a scoring model before you choose a threshold, so it is useful for comparing models and tracking quality over time. It is widely reported for risk models, rankers and detectors. Knowing its blind spot on very imbalanced data prevents over-trusting it.',
    analogy: 'Sorting job applicants by a score: AUC is the chance that, if you pick one strong and one weak applicant at random, the strong one is ranked higher.',
    steps: [
      S('Ten scored tickets', 'SCORES', 'A model scores 10 tickets; 5 really escalated (green) and 5 did not (red). Sorting by score, one negative (0.6) is ranked above two positives, and one positive (0.4) is ranked below a negative (0.5).', {
        ents: {
          k: toks(0, 0, [{ t: '0.90', c: 'g' }, { t: '0.80', c: 'g' }, { t: '0.70', c: 'g' }, { t: '0.60', c: 'r' }, { t: '0.55', c: 'g' }, { t: '0.50', c: 'r' }, { t: '0.40', c: 'g' }, { t: '0.35', c: 'r' }, { t: '0.30', c: 'r' }, { t: '0.10', c: 'r' }], { title: 'scores, highest first (green = escalated)' }),
        },
      }, { hud: [['Positives', 5], ['Negatives', 5]] }),
      S('Trace the curve', 'ROC', 'Lower the threshold one ticket at a time: each positive moves the curve up by 0.2, each negative moves it right by 0.2. The diagonal is what random scores would give.', {
        ents: {
          k: null,
          p: plot(0, 0, { w: 360, h: 300, xr: [0, 1], yr: [0, 1], title: 'ROC curve', items: { a: area(ROC, { c: 'g' }), r: curve(ROC, { c: 'g' }), d: line([0, 0], [1, 1], { c: 's', dash: '4 4' }), lx: label([0.75, 0.1], 'FPR', { c: 's' }), ly: label([0.12, 0.92], 'TPR', { c: 's' }) } }),
        },
      }, { hud: [['Steps', 10]] }),
      S('Area as a ranking probability', 'AUC', 'There are 5 x 5 = 25 positive-negative pairs. The positive is scored higher in 22 of them, so AUC = 22 / 25 = 0.88. That is exactly the area under the staircase.', {
        ents: {
          p: { at: [-200, 0] },
          c: card(220, 0, 'AUC', ['correctly ordered pairs / all pairs', '= 22 / 25', { t: '= 0.88', c: 'g', b: 1 }, '0.5 = random, 1.0 = perfect ranking'], { tone: 'green' }),
        },
      }, { hud: [['ROC-AUC', 0.88, 'good']] }),
      S('PR curves for rare positives', 'PR', 'With very rare positives, a large number of false positives is still a small FPR, so ROC-AUC can look high while precision is poor. The PR curve and average precision (0.903 for these 10 tickets) expose that; prefer them when positives are very rare.', {
        ents: {
          p: null, c: null,
          t: tbl(0, 0, ['metric', 'baseline (random)', 'sensitive to rare-class precision?'], [['ROC-AUC', '0.5', 'weakly'], ['PR-AUC / average precision', 'positive rate (e.g. 0.01)', 'yes']], { title: 'ROC versus PR' }),
        },
      }, { hud: [['Avg precision', 0.903]] }),
      S('AUC does not choose a threshold', 'THRESHOLD', 'AUC summarises all thresholds. To deploy, you still pick one operating point on the curve based on the precision or recall you need, and report the metrics at that point.', {
        ents: {
          t: null,
          p: plot(0, 0, { w: 400, h: 280, xr: [0, 1], yr: [0, 1], title: 'pick an operating point', items: { r: curve(ROC, { c: 'g' }), d: line([0, 0], [1, 1], { c: 's', dash: '4 4' }), o: pts([[0.2, 0.8, 'o']], { r: 8 }), l: label([0.25, 0.7], 'threshold 0.55: TPR 0.8, FPR 0.2', { anchor: 'start', c: 'o' }) } }),
        },
      }, { hud: [['Next', 'choose the threshold']] }),
    ],
    examples: [
      'Comparing two credit-risk models by ROC-AUC before setting the approval threshold.',
      'Tracking weekly ROC-AUC of a churn model to spot degradation.',
      'Reporting average precision for a rare-event detector where only 0.5% of events are positive.',
    ],
    code: { lang: 'python', title: 'ROC-AUC, the curve and average precision', src: `
from sklearn.metrics import average_precision_score, roc_auc_score, roc_curve

y_true = [1, 1, 1, 0, 1, 0, 1, 0, 0, 0]
scores = [0.9, 0.8, 0.7, 0.6, 0.55, 0.5, 0.4, 0.35, 0.3, 0.1]

print(roc_auc_score(y_true, scores))
fpr, tpr, thr = roc_curve(y_true, scores)
print(fpr.round(1), tpr.round(1))
print(round(average_precision_score(y_true, scores), 3))`, caption: 'Output: 0.88, then the curve points fpr [0. 0. 0. 0. 0.2 0.2 0.4 0.4 1.] and tpr [0. 0.2 0.6 0.6 0.8 0.8 1. 1.], then 0.903. scikit-learn drops points that do not change the curve\'s shape.' },
    details: [
      'AUC is threshold-independent and invariant to any monotonic rescaling of scores, so it says nothing about calibration.',
      'For multiclass problems, scikit-learn supports one-vs-rest and one-vs-one ROC-AUC averaging.',
      'An AUC below 0.5 means the ranking is inverted; flipping the scores would give 1 - AUC.',
    ],
    myths: [
      ['"A high ROC-AUC guarantees good precision."', 'On very imbalanced data, ROC-AUC can be high while precision at any useful threshold is low. Check the PR curve.'],
      ['"AUC is the accuracy at the best threshold."', 'AUC is a ranking probability across all thresholds, not an accuracy.'],
    ],
    recap: ['ROC plots TPR against FPR over all thresholds.', 'AUC = probability a random positive outranks a random negative.', 'Use PR-AUC for very rare positives and still pick a threshold for deployment.'],
    quiz: [
      Q('What ROC-AUC does a model with random scores have on average?', ['0', '0.5', '0.75', '1.0'], 1, 'Random scores rank a positive above a negative half the time, giving an area of 0.5 along the diagonal.'),
      Q('In the 10-ticket example, why is AUC 0.88?', ['88% of tickets are positive', '22 of 25 positive-negative pairs are ordered correctly', 'The threshold is 0.88', 'Accuracy is 88%'], 1, 'AUC equals the share of correctly ordered pairs, and 22 of the 25 pairs have the positive scored higher.'),
      Q('Positives are 0.5% of cases. Which summary is more informative?', ['ROC-AUC', 'PR-AUC (average precision)', 'Accuracy', 'Training loss'], 1, 'PR-AUC focuses on the positive class and reveals poor precision that ROC-AUC can hide when negatives dominate.'),
    ],
    refs: ['sklearn-metrics', 'fawcett-roc', 'saito-pr', 'google-ml-classification'],
  },
  {
    id: 'p4-4-mean-absolute-error-mae', minutes: 9, level: 'Beginner',
    summary: 'Mean absolute error is the average size of prediction errors, in the same units as the target. It is easy to explain and treats every unit of error equally.',
    keywords: ['mean absolute error', 'mae', 'regression metric', 'absolute error', 'median', 'robust to outliers', 'mape'],
    goals: ['Compute MAE by hand', 'Interpret MAE in the target\'s units', 'Explain MAE\'s robustness to outliers', 'Compare MAE with a baseline'],
    what: '**Mean absolute error (MAE)** is the average of |actual - predicted| over all examples. It is measured in the target\'s own units, such as hours or dollars. Every unit of error counts the same, so a few large errors do not dominate. The prediction that minimises MAE for a constant guess is the **median**.',
    why: 'MAE is the most intuitive regression metric to share: "our forecast is off by 1.6 hours on average". It suits problems where cost grows linearly with error and where occasional outliers should not dominate the evaluation.',
    analogy: 'Averaging how many minutes late each bus was, regardless of whether it was early or late. One very late bus adds its minutes, but does not swamp the result.',
    steps: [
      S('Five predictions', 'DATA', 'A model predicts how many hours five tickets take to resolve. Actual: 2, 4, 6, 8, 10. Predicted: 3, 4, 5, 10, 6.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 260, xr: [0, 6], yr: [0, 12], title: 'actual (blue) vs predicted (orange)', items: { a: pts(ACT.map((v, i) => [i + 1, v, 'b']), { r: 6 }), b: pts(PRED.map((v, i) => [i + 1, v, 'o']), { r: 6 }), e0: line([1, 2], [1, 3], { c: 's' }), e2: line([3, 6], [3, 5], { c: 's' }), e3: line([4, 8], [4, 10], { c: 's' }), e4: line([5, 10], [5, 6], { c: 'r' }) } }),
        },
      }, { hud: [['Tickets', 5]] }),
      S('Average the absolute errors', 'FORMULA', 'Absolute errors are 1, 0, 1, 2 and 4. Their mean is 8 / 5 = 1.6 hours.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['ticket', 'actual', 'predicted', '|error|'], [['1', '2', '3', '1'], ['2', '4', '4', '0'], ['3', '6', '5', '1'], ['4', '8', '10', '2'], ['5', '10', '6', '4']], { title: 'MAE = (1 + 0 + 1 + 2 + 4) / 5 = 1.6', hl: { 4: 'o' } }),
        },
      }, { hud: [['MAE', '1.6 h', 'good']] }),
      S('Linear in error size', 'ROBUST', 'An error of 4 counts exactly twice an error of 2. Compare two models with the same MAE of 2: one is off by 2 on every ticket, the other is perfect on four and off by 10 on one. MAE cannot tell them apart; RMSE can.', {
        ents: {
          t: null,
          a: card(-220, 0, 'model A', ['errors: 2, 2, 2, 2, 2', { t: 'MAE 2.0', b: 1 }], { tone: 'blue' }),
          b: card(220, 0, 'model B', ['errors: 0, 0, 0, 0, 10', { t: 'MAE 2.0', b: 1 }], { tone: 'amber' }),
        },
      }, { hud: [['MAE sees', 'no difference']] }),
      S('Compare with a baseline', 'BASELINE', 'Predicting the median of the actual values (6 hours) for every ticket gives errors 4, 2, 0, 2, 4 and an MAE of 2.4. The model\'s 1.6 is better, a 33% reduction.', {
        ents: {
          a: null, b: null,
          b2: bars(0, 0, [{ l: 'median baseline', v: 2.4, vl: '2.4 h', c: 's' }, { l: 'model', v: 1.6, vl: '1.6 h', c: 'g', hl: 1 }], { title: 'MAE (lower is better)', max: 3 }),
        },
      }, { hud: [['Improvement', '33%', 'good']] }),
    ],
    examples: [
      'Reporting a delivery-time model as "off by 1.6 days on average".',
      'Evaluating a token-count estimator for prompts in tokens.',
      'Comparing demand forecasts where cost grows linearly with each unit of error.',
    ],
    code: { lang: 'python', title: 'MAE, MSE and RMSE together', src: `
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, root_mean_squared_error

actual = np.array([2, 4, 6, 8, 10])       # hours to resolve
pred = np.array([3, 4, 5, 10, 6])

print(mean_absolute_error(actual, pred))
print(mean_squared_error(actual, pred))
print(round(root_mean_squared_error(actual, pred), 2))`, caption: 'Output: 1.6, 4.4 and 2.1.' },
    details: [
      'MAE is minimised by predicting the median, while MSE is minimised by predicting the mean.',
      'Mean absolute percentage error (MAPE) divides each error by the actual value; it breaks down when actual values are near zero.',
      'Report MAE next to a naive baseline, such as the median or last value, so the number has context.',
    ],
    myths: [
      ['"MAE is too simple for serious work."', 'It is often the metric closest to business cost and the easiest to explain.'],
      ['"Lower MAE always means a safer model."', 'MAE hides whether errors are spread evenly or concentrated in a few large misses.'],
    ],
    recap: ['MAE = average absolute error, in the target\'s units.', 'Every unit of error counts the same; outliers do not dominate.', 'Report it with a baseline for context.'],
    quiz: [
      Q('Errors of 1, 3 and 2. What is the MAE?', ['2', '6', '4.67', '1'], 0, 'The absolute errors sum to 6 and there are 3 of them, so MAE is 2.'),
      Q('Which constant prediction minimises MAE?', ['The mean', 'The median', 'The maximum', 'Zero'], 1, 'The median minimises the sum of absolute deviations, so it is the best constant guess under MAE.'),
    ],
    refs: ['sklearn-metrics', 'islp'],
  },
  {
    id: 'p4-4-mean-squared-error-mse', minutes: 9, level: 'Beginner',
    summary: 'Mean squared error averages squared prediction errors. Squaring punishes large errors heavily, makes the metric smooth for optimisation, and makes MSE the default training loss for regression.',
    keywords: ['mean squared error', 'mse', 'squared error', 'loss function', 'least squares', 'outliers', 'regression'],
    goals: ['Compute MSE by hand', 'Explain why squaring emphasises large errors', 'Connect MSE to least squares training', 'Know MSE\'s units and sensitivity to outliers'],
    what: '**Mean squared error (MSE)** is the average of (actual - predicted)². Squaring makes all errors positive and gives large errors much more weight: an error of 4 contributes 16, while an error of 1 contributes 1. MSE is in squared units (hours², dollars²). Ordinary least squares regression fits a model by minimising MSE, and the constant that minimises it is the **mean**.',
    why: 'MSE is the most common loss for training regression models, including neural networks, because it is smooth and easy to differentiate. As an evaluation metric it is right when large errors are disproportionately costly. Understanding it also explains why regression models get pulled by outliers.',
    analogy: 'A fine that grows with the square of the speeding: 10 km/h over costs a little, 40 km/h over costs sixteen times as much. Big violations dominate the total.',
    steps: [
      S('Square, then average', 'FORMULA', 'For the five tickets the errors are 1, 0, -1, 2 and -4. Squared: 1, 0, 1, 4, 16. MSE = 22 / 5 = 4.4 hours².', {
        ents: {
          t: tbl(0, 0, ['ticket', 'error', 'error²'], [['1', '+1', '1'], ['2', '0', '0'], ['3', '-1', '1'], ['4', '+2', '4'], ['5', '-4', '16']], { title: 'MSE = 22 / 5 = 4.4', hl: { 4: 'r' } }),
        },
      }, { hud: [['MSE', '4.4 h²']] }),
      S('Large errors dominate', 'WEIGHT', 'Ticket 5 has one fifth of the examples but 16 of the 22 squared-error units, 73% of the total. Improving that one prediction would cut MSE far more than fixing the small errors.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 't1', v: 1, vl: '1' }, { l: 't2', v: 0, vl: '0' }, { l: 't3', v: 1, vl: '1' }, { l: 't4', v: 4, vl: '4' }, { l: 't5', v: 16, vl: '16', c: 'r', hl: 1 }], { title: 'squared error per ticket', max: 18 }),
        },
      }, { hud: [['Share from t5', '73%', 'warn']] }),
      S('A smooth loss for training', 'LOSS', 'The squared error curve is smooth with a single minimum, and its gradient grows with the error, so gradient descent takes bigger steps for bigger mistakes. The absolute error curve has a sharp corner at zero.', {
        ents: {
          b: null,
          p: plot(0, 0, { w: 480, h: 250, xr: [-4, 4], yr: [0, 16], title: 'penalty vs error', items: { s: curve(fn(x => x * x, -4, 4, 40), { c: 'o' }), a: curve(fn(x => Math.abs(x), -4, 4, 40), { c: 'b' }), ls: label([2.4, 13], 'squared', { c: 'o' }), la: label([3.2, 5.5], 'absolute', { c: 'b' }) } }),
        },
      }, { hud: [['Used by', 'least squares, neural nets']] }),
      S('Outliers pull the fit', 'OUTLIERS', 'Because one large error costs so much, a model trained on MSE bends towards outliers. If outliers are data errors, clean them or use a robust loss such as Huber, which is squared for small errors and linear for large ones.', {
        ents: {
          p: null,
          c: card(0, 0, 'MSE in practice', ['training loss for most regression models', 'units are squared: hard to explain', 'report RMSE for a readable number', { t: 'sensitive to outliers', c: 'r' }], { tone: 'paper' }),
        },
      }, { hud: [['Readable version', 'RMSE']] }),
    ],
    examples: [
      'Training a latency predictor with MSE loss and early stopping on validation MSE.',
      'Choosing MSE as the evaluation metric for an energy forecast where large misses cause outages.',
      'Using Huber loss instead of MSE when sensor data contains occasional spikes.',
    ],
    code: { lang: 'python', title: 'MAE, MSE and RMSE together', src: `
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, root_mean_squared_error

actual = np.array([2, 4, 6, 8, 10])       # hours to resolve
pred = np.array([3, 4, 5, 10, 6])

print(mean_absolute_error(actual, pred))
print(mean_squared_error(actual, pred))
print(round(root_mean_squared_error(actual, pred), 2))`, caption: 'Output: 1.6, 4.4 and 2.1.' },
    details: [
      'MSE decomposes into squared bias plus variance plus irreducible noise, which links it to the bias-variance trade-off.',
      'Because units are squared, MSE values are hard to compare across targets; normalised versions such as R² help.',
      'In scikit-learn, cross-validation scorers use `neg_mean_squared_error` because they always maximise.',
    ],
    myths: [
      ['"MSE and RMSE rank models differently."', 'RMSE is the square root of MSE, so they always rank models the same way. They differ in units and readability.'],
      ['"MSE is always the right regression metric."', 'If costs grow linearly with error or outliers are noise, MAE may be a better fit.'],
    ],
    recap: ['MSE = average squared error, in squared units.', 'Large errors dominate it.', 'It is the standard regression training loss; report RMSE for readability.'],
    quiz: [
      Q('Errors of 1 and 3. What is the MSE?', ['2', '4', '5', '10'], 2, 'Squares are 1 and 9, summing to 10, and the mean of two values is 5.'),
      Q('Why does MSE react strongly to outliers?', ['It ignores small errors', 'Squaring makes large errors contribute disproportionately', 'It uses the median', 'It divides by the error'], 1, 'An error ten times larger contributes one hundred times more to MSE.'),
    ],
    refs: ['sklearn-metrics', 'islp'],
  },
  {
    id: 'p4-4-root-mean-squared-error-rmse', minutes: 9, level: 'Beginner',
    summary: 'RMSE is the square root of MSE. It brings the error back to the target\'s units while keeping MSE\'s heavy penalty on large errors, which makes it the most commonly reported regression metric.',
    keywords: ['root mean squared error', 'rmse', 'regression metric', 'mae vs rmse', 'error spread', 'units'],
    goals: ['Compute RMSE from MSE', 'Compare RMSE with MAE', 'Use the RMSE to MAE ratio to spot uneven errors', 'Report RMSE with a baseline'],
    what: '**Root mean squared error (RMSE)** is √MSE. It is in the same units as the target, like MAE, but because it squares errors before averaging, it is always at least as large as MAE and grows when errors are uneven. RMSE equals MAE only when every error has the same size.',
    why: 'RMSE is readable ("about 2.1 hours") and still reflects large misses, which is why it is the default in many forecasting and regression reports. Reading RMSE next to MAE tells you whether a model makes consistent small errors or occasional big ones.',
    analogy: 'Two archers with the same average distance from the bullseye: one is always a little off, the other hits the centre usually but sometimes misses the target entirely. RMSE scores the second archer worse.',
    steps: [
      S('Back to original units', 'FORMULA', 'For the five tickets MSE is 4.4 hours², so RMSE = √4.4 = 2.10 hours. MAE was 1.6 hours.', {
        ents: {
          c: card(0, 0, 'RMSE', ['√MSE = √4.4', { t: '= 2.10 hours', c: 'o', b: 1 }, 'MAE for comparison: 1.60 hours'], { tone: 'amber' }),
        },
      }, { hud: [['RMSE', '2.10 h'], ['MAE', '1.60 h']] }),
      S('Same MAE, different RMSE', 'SPREAD', 'Model A is off by 2 on every ticket: MAE 2.0, RMSE 2.0. Model B is perfect on four tickets and off by 10 on one: MAE 2.0, RMSE √20 = 4.47. RMSE exposes B\'s big miss.', {
        ents: {
          c: null,
          b: bars(0, 0, [{ l: 'A: MAE', v: 2, vl: '2.00' }, { l: 'A: RMSE', v: 2, vl: '2.00' }, { l: 'B: MAE', v: 2, vl: '2.00', c: 'o' }, { l: 'B: RMSE', v: 4.47, vl: '4.47', c: 'r', hl: 1 }], { title: 'same MAE, different spread', max: 5 }),
        },
      }, { hud: [['B', 'one big miss', 'warn']] }),
      S('The ratio tells a story', 'RATIO', 'RMSE / MAE is 1 when all errors are equal and grows as errors become uneven. For the five tickets it is 2.10 / 1.60 = 1.31, driven mostly by the 4-hour miss on ticket 5.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['case', 'MAE', 'RMSE', 'RMSE / MAE'], [['model A (even errors)', '2.00', '2.00', '1.00'], ['five tickets', '1.60', '2.10', '1.31'], ['model B (one big miss)', '2.00', '4.47', '2.24']], { title: 'reading RMSE with MAE', cellC: { '2,3': 'r' } }),
        },
      }, { hud: [['Rule', 'report both']] }),
      S('Report with a baseline', 'BASELINE', 'Predicting the mean (6 hours) for every ticket gives errors -4, -2, 0, 2, 4 and an RMSE of √8 = 2.83 hours. The model\'s 2.10 is a 26% improvement. Without the baseline, 2.10 has no context.', {
        ents: {
          t: null,
          b2: bars(0, 0, [{ l: 'mean baseline', v: 2.83, vl: '2.83 h', c: 's' }, { l: 'model', v: 2.1, vl: '2.10 h', c: 'g', hl: 1 }], { title: 'RMSE (lower is better)', max: 3.2 }),
        },
      }, { hud: [['Improvement', '26%', 'good']] }),
    ],
    examples: [
      'Reporting a demand forecast as "RMSE 120 units versus 180 for last week\'s value".',
      'Checking RMSE / MAE across customer segments to find where the model makes occasional large misses.',
      'Selecting a latency model by validation RMSE because rare large misses break service-level targets.',
    ],
    code: { lang: 'python', title: 'MAE, MSE and RMSE together', src: `
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, root_mean_squared_error

actual = np.array([2, 4, 6, 8, 10])       # hours to resolve
pred = np.array([3, 4, 5, 10, 6])

print(mean_absolute_error(actual, pred))
print(mean_squared_error(actual, pred))
print(round(root_mean_squared_error(actual, pred), 2))`, caption: 'Output: 1.6, 4.4 and 2.1. `root_mean_squared_error` is available in recent scikit-learn versions.' },
    details: [
      'RMSE ≥ MAE always holds, with equality only when every absolute error is the same.',
      'Compare RMSE values only on the same target and the same test set; it is scale-dependent.',
      'Normalised RMSE (divided by the mean or range of the target) allows rough comparison across datasets.',
    ],
    myths: [
      ['"RMSE is the typical error."', 'It is pulled up by large errors. The typical error is closer to MAE or the median absolute error.'],
      ['"RMSE and MAE give the same information."', 'Their ratio reveals whether errors are even or concentrated in a few big misses.'],
    ],
    recap: ['RMSE = √MSE, in the target\'s units.', 'It is at least as large as MAE and grows with uneven errors.', 'Report RMSE with MAE and a baseline.'],
    quiz: [
      Q('MSE is 9. What is RMSE?', ['81', '4.5', '3', '9'], 2, 'RMSE is the square root of MSE, and the square root of 9 is 3.'),
      Q('Two models have MAE 2.0; their RMSEs are 2.0 and 4.5. What does this tell you?', ['They are identical', 'The second has a few much larger errors', 'The first has outliers', 'RMSE is broken'], 1, 'A higher RMSE at the same MAE means the errors are uneven, with some large misses.'),
    ],
    refs: ['sklearn-metrics', 'islp'],
  },
];
