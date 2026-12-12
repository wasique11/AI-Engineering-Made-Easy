// Phase 11, section 5: Responsible AI
import { Q, S, bars, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, lock, shield, plot, curve, pts, label, hl, vl } from '../../engine/kit.js';

export default [
  {
    id: 'p11-5-ai-bias-and-fairness', minutes: 10, level: 'Intermediate',
    summary: 'A model can be accurate overall while treating groups differently. Measure outcomes and error rates per group, choose a fairness definition that fits the decision, and fix gaps through data, model or process changes.',
    keywords: ['bias', 'fairness', 'demographic parity', 'equal opportunity', 'group metrics', 'disparate impact'],
    goals: ['Explain how bias enters AI systems', 'Compute selection rate and true positive rate per group', 'Compare common fairness definitions', 'Choose mitigations'],
    what: '**Bias** can enter through unrepresentative data, historical labels, proxies for protected attributes, or how outputs are used. **Overall accuracy** can hide large gaps between groups. Measure per group: the **selection rate** (share approved) and **error rates** such as the **true positive rate** (share of qualified people approved). **Demographic parity** asks for equal selection rates; **equal opportunity** asks for equal true positive rates. These definitions can conflict, so choose based on the decision and its harms, document the choice, and mitigate with better data, model changes, thresholds or human review.',
    why: 'Unfair AI decisions harm people, can break anti-discrimination law, and destroy trust in the product.',
    analogy: 'A height requirement for a job that does not actually need height. It looks neutral, but it screens out some groups far more than others for no good reason.',
    steps: [
      S('Accurate overall', 'OVERALL', 'The approval model is 91% accurate on 2,000 applicants with the same true qualification rate in both groups.', {
        ents: {
          b: bars(0, 0, [{ l: 'overall accuracy', v: 0.91, vl: '0.91', c: 'g' }], { title: 'headline metric', max: 1 }),
        },
      }, { hud: [['Looks', 'fine']] }),
      S('Per-group outcomes', 'GROUPS', 'Group B is approved less often (0.42 vs 0.54), and qualified people in group B are approved less often (0.80 vs 0.95).', {
        ents: {
          b: null,
          t: tbl(0, 0, ['group', 'approval rate', 'TPR (qualified approved)'], [['A', '0.54', '0.95'], ['B', '0.42', '0.80']], { title: 'by group', hl: { r: 1 } }),
        },
      }, { hud: [['TPR gap', '0.15']] }),
      S('Fairness definitions', 'DEFINITIONS', 'Different definitions measure different things and cannot always all be satisfied together.', {
        ents: {
          t: null,
          t2: tbl(0, 0, ['definition', 'asks for equal...'], [['demographic parity', 'selection rates'], ['equal opportunity', 'true positive rates'], ['equalized odds', 'true and false positive rates'], ['calibration', 'meaning of scores across groups']], { title: 'common definitions' }),
        },
      }, { hud: [['Choose by', 'decision and harm']] }),
      S('Mitigate and monitor', 'MITIGATE', 'Fixes can be made in the data, the model, the decision threshold or the process, then measured again over time.', {
        ents: {
          t2: null,
          k: toks(0, 0, [{ t: 'better, representative data', c: 'b' }, { t: 'remove proxy features', c: 'o' }, { t: 'per-group threshold review', c: 'p' }, { t: 'human review of borderline cases', c: 'g' }, { t: 'monitor gaps monthly', c: 's' }], { title: 'mitigations', maxW: 1 }),
        },
      }, { hud: [['Re-measure', 'always']] }),
    ],
    examples: [
      'A CV screening model that learned to penalize words associated with one gender.',
      'A support triage model that gives lower priority to tickets written in non-native English.',
      'A credit model reviewed for equal opportunity across age groups before launch.',
    ],
    code: { lang: 'python', title: 'selection rate and TPR per group', src: `
# Bias and fairness: compare outcomes and error rates across groups, not just overall accuracy.
import numpy as np
rng = np.random.default_rng(0)
n = 2000
group = rng.choice(["A", "B"], n)
qualified = rng.random(n) < 0.5                                  # true outcome, same base rate in both groups
score = qualified * 0.6 + rng.normal(0.2, 0.2, n) - (group == "B") * 0.15   # the model scores group B lower
approved = score > 0.5

print(f"overall accuracy: {(approved == qualified).mean():.2f}")
for g in ["A", "B"]:
    m = group == g
    sel = approved[m].mean()
    tpr = approved[m & qualified].mean()                         # share of qualified people approved
    print(f"group {g}: approval rate {sel:.2f}, approved when qualified (TPR) {tpr:.2f}")
rates = [approved[(group == g) & qualified].mean() for g in "AB"]
print(f"equal opportunity gap (TPR A - TPR B): {rates[0] - rates[1]:.2f}")`, caption: 'Output: overall accuracy 0.91; group A approval 0.54 and TPR 0.95; group B approval 0.42 and TPR 0.80; gap 0.15. Synthetic data where the score is deliberately shifted for group B to show how gaps hide behind accuracy.' },
    details: [
      'You often need group labels to measure fairness, which raises its own privacy questions; plan for this carefully.',
      'For LLMs, test outputs with paired prompts that differ only in names, dialects or demographic details.',
      'Libraries like Fairlearn compute group metrics and offer mitigation methods.',
    ],
    myths: [
      ['"Removing the protected attribute makes a model fair."', 'Other features can act as proxies, such as postcode or language.'],
      ['"High accuracy means the model is fair."', 'Accuracy can be high overall while errors fall heavily on one group.'],
    ],
    recap: ['Measure outcomes and errors per group.', 'Pick and document a fairness definition.', 'Mitigate, then monitor over time.'],
    quiz: [
      Q('Equal opportunity compares which metric across groups?', ['Selection rate', 'True positive rate', 'Model size', 'Latency'], 1, 'It asks that qualified people in each group are approved at equal rates.'),
      Q('Why can removing a sensitive attribute fail to remove bias?', ['Models ignore features', 'Other features can act as proxies for it', 'It increases accuracy too much', 'It is illegal'], 1, 'Correlated features can carry the same information.'),
    ],
    refs: ['fairlearn', 'fairml-book', 'equal-opportunity-paper', 'nist-ai-rmf'],
  },
  {
    id: 'p11-5-transparency', minutes: 8, level: 'Beginner', status: 'evolving',
    summary: 'Transparency means people know when they are dealing with AI, what it is for, how well it works and where it fails. Publish a model card or system card and label AI-generated content.',
    keywords: ['transparency', 'model card', 'disclosure', 'ai labelling', 'documentation', 'limitations'],
    goals: ['Explain what transparency covers', 'Write a short model card', 'Label AI outputs for users', 'Know that disclosure rules are evolving'],
    what: '**Transparency** answers basic questions for users and stakeholders: is this AI, what is it for, what is it **not** for, how was it evaluated, what are its known **limitations**, and who to contact. A **model card** or **system card** captures this in one place. In the product, **label** AI-generated content and suggestions so people know to check them. Some laws, such as the EU AI Act, include transparency duties for certain AI systems, and requirements are still developing.',
    why: 'People make better decisions when they know an output came from AI and how reliable it is. Hidden AI erodes trust when discovered.',
    analogy: 'A food label: what is inside, how to use it, and allergy warnings. You can still eat it, but you know what you are getting.',
    steps: [
      S('Questions to answer', 'QUESTIONS', 'Transparency documents answer the same core questions for every AI feature.', {
        ents: {
          k: toks(0, 0, [{ t: 'is this AI?', c: 'b' }, { t: 'what is it for?', c: 'g' }, { t: 'what is it not for?', c: 'r' }, { t: 'how well does it work?', c: 'o' }, { t: 'known limits?', c: 'p' }, { t: 'who to contact?', c: 's' }], { title: 'core questions', maxW: 1 }),
        },
      }, { hud: [['Audience', 'users + reviewers']] }),
      S('A model card', 'CARD', 'A short card for a ticket triage assistant states purpose, evaluation and limitations.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['field', 'value'], [['purpose', 'suggest category and priority'], ['not for', 'refund, closure or legal decisions'], ['evaluation', 'accuracy 0.91 on 1,200 tickets'], ['limitations', 'non-English accuracy 0.78'], ['oversight', 'agents can change any suggestion']], { title: 'model card (excerpt)' }),
        },
      }, { hud: [['Updated', 'each version']] }),
      S('Label outputs', 'LABEL', 'The suggestion shown to support agents is clearly marked as AI-generated and to be checked.', {
        ents: {
          t: null,
          c: card(0, 0, 'shown to agent', ['Suggested category: Billing (priority 2).', '[AI suggestion, check before acting]'], { tone: 'blue' }),
        },
      }, { hud: [['Label', 'visible']] }),
      S('Rules are developing', 'RULES', 'Laws and standards increasingly require disclosure and documentation. Track the ones that apply to your products and markets.', {
        ents: {
          c: null,
          k2: toks(0, 0, [{ t: 'EU AI Act transparency duties', c: 'b' }, { t: 'sector rules (finance, health)', c: 'o' }, { t: 'internal AI policies', c: 'g' }], { title: 'drivers', maxW: 1 }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'A chatbot that says it is an AI assistant in its first message.',
      'Model cards published alongside open-weight models.',
      'A banner on AI-drafted emails reminding staff to review them before sending.',
    ],
    code: { lang: 'python', title: 'a model card and an AI label', src: `
# Transparency: publish a short model card and label AI-generated content.
card = {
    "name": "Ticket triage assistant", "version": "2026-12-09",
    "purpose": "Suggest a category and priority for incoming support tickets.",
    "not_for": "Final decisions on refunds, account closures or legal matters.",
    "model": "Hosted LLM with a fixed prompt (see prompts/triage_v7.txt)",
    "evaluation": "Category accuracy 0.91 on 1,200 labelled tickets (Nov 2026)",
    "limitations": "Lower accuracy on non-English tickets (0.78); no access to order history.",
    "human_oversight": "Agents can change any suggestion; low-confidence tickets go to a person.",
    "contact": "ai-governance team",
}
print("\\n".join(f"{k.replace('_', ' ').title():<16} {v}" for k, v in card.items()))
reply = "Suggested category: Billing (priority 2)."
print("\\nShown to agent:", reply, "[AI suggestion, check before acting]")`, caption: 'Output: the card fields printed as a table and the suggestion with its AI label. The values describe an example system; real cards are kept with the code and updated on every release.' },
    details: [
      'Write for the reader: users need short, plain statements; auditors need evaluation details and data sources.',
      'Include limitations found in testing, not just strengths.',
      'Check current legal requirements in each market; this guidance does not replace legal advice.',
    ],
    myths: [
      ['"Disclosing AI use makes users trust it less."', 'Discovering hidden AI use damages trust far more.'],
      ['"A model card is a one-time document."', 'It must be updated when the model, data or evaluation changes.'],
    ],
    recap: ['Tell people when AI is involved.', 'Document purpose, evaluation and limits.', 'Label outputs and follow evolving rules.'],
    quiz: [
      Q('Which item belongs in a model card?', ['The API key', 'Known limitations found in evaluation', 'Employee salaries', 'Source code of the UI'], 1, 'Cards describe purpose, evaluation and limitations.'),
      Q('Why label AI-generated suggestions?', ['To slow users down', 'So people know to check them before acting', 'It is required by HTTP', 'To increase tokens'], 1, 'Labels set expectations and prompt review.'),
    ],
    refs: ['model-cards-paper', 'hf-model-cards', 'eu-ai-act', 'nist-ai-rmf'],
  },
  {
    id: 'p11-5-explainability-fundamentals', minutes: 10, level: 'Intermediate',
    summary: 'Explainability helps people understand why a model produced an output. Global methods show which inputs matter overall; local methods show what drove one prediction. Explanations are approximations and must be checked.',
    keywords: ['explainability', 'interpretability', 'feature importance', 'permutation importance', 'local explanation', 'shap'],
    goals: ['Tell global from local explanations', 'Compute permutation importance', 'Read per-feature contributions for one case', 'Know the limits of explanations'],
    what: '**Explainability** methods help people see why a model behaves as it does. **Global** explanations show which inputs matter across many cases; **permutation importance** shuffles one feature and measures how much accuracy drops. **Local** explanations show what drove a single prediction; for a linear model, each feature\'s contribution is its scaled value times its weight, and methods such as **SHAP** and **LIME** extend this idea to other models. For LLMs, cited sources and shown reasoning steps help, but a model\'s stated reasoning is not guaranteed to be its real process. Treat all explanations as **approximations**.',
    why: 'People affected by decisions, reviewers and developers need to understand and challenge outputs. Explanations also reveal bugs and spurious features.',
    analogy: 'A teacher marking an exam: the overall mark scheme shows what matters in general (global), and the comments on your paper show why you lost points (local).',
    steps: [
      S('A model to explain', 'MODEL', 'A logistic regression classifies breast tumour measurements as malignant or benign with 96% test accuracy.', {
        ents: {
          d: db(...xy(-240, 0), { label: '30 measurements', color: 'store' }),
          m: bot(...xy(60, 0), { label: 'classifier', color: 'purple' }),
        },
        links: { dm: ln('d', 'm', { label: 'features' }) },
      }, { hud: [['Accuracy', '0.96']], events: [pk('dm', 'case', { c: 'message' })] }),
      S('Global: permutation importance', 'GLOBAL', 'Shuffling "worst texture" drops accuracy the most, so the model relies on it most across the test set.', {
        ents: {
          d: null, m: null,
          b: bars(0, 0, [{ l: 'worst texture', v: 0.024, vl: '0.024', c: 'b' }, { l: 'worst concavity', v: 0.02, vl: '0.020', c: 'b' }, { l: 'mean concave points', v: 0.012, vl: '0.012', c: 'b' }], { title: 'accuracy drop when shuffled', max: 0.03 }),
        },
      }, { hud: [['Scope', 'whole test set']] }),
      S('Local: one case', 'LOCAL', 'For case 0, three features push the prediction most strongly, all toward the malignant class (encoded as 0 here).', {
        ents: {
          b: null,
          t: tbl(0, 0, ['feature', 'contribution'], [['worst concave points', '-1.35'], ['worst concavity', '-1.02'], ['worst fractal dimension', '-0.96']], { title: 'case 0 contributions' }),
        },
      }, { hud: [['Scope', 'one prediction']] }),
      S('Limits', 'LIMITS', 'Explanations can mislead: correlated features share credit, and an LLM\'s written reasoning may not reflect how it actually computed the answer.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'approximations, not proof', c: 'o' }, { t: 'correlated features split credit', c: 'y' }, { t: 'stated reasoning may not be faithful', c: 'r' }, { t: 'validate with domain experts', c: 'g' }], { title: 'cautions', maxW: 1 }),
        },
      }, { hud: [['Treat as', 'evidence']] }),
    ],
    examples: [
      'Showing a loan applicant the main factors that lowered their score.',
      'Finding that an image model relied on a watermark rather than the object.',
      'RAG answers that cite the source passages used.',
    ],
    code: { lang: 'python', title: 'global and local explanations', src: `
# Explainability: which inputs drive a model's predictions overall (global) and for one case (local)?
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split
X, y = load_breast_cancer(return_X_y=True); names = load_breast_cancer().feature_names
Xtr, Xte, ytr, yte = train_test_split(X, y, random_state=0)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)).fit(Xtr, ytr)
print(f"test accuracy {model.score(Xte, yte):.2f}")

imp = permutation_importance(model, Xte, yte, n_repeats=10, random_state=0)
print("global: top 3 by permutation importance")
for i in imp.importances_mean.argsort()[::-1][:3]:
    print(f"  {names[i]:<22} accuracy drop {imp.importances_mean[i]:.3f}")

z = model[0].transform(Xte[:1])[0]; contrib = z * model[1].coef_[0]     # local: one patient's contributions
print("local: largest contributions for case 0")
for i in np.abs(contrib).argsort()[::-1][:3]:
    print(f"  {names[i]:<22} {contrib[i]:+.2f}")`, caption: 'Output: test accuracy 0.96, the top three features by permutation importance, and the three largest contributions for one case. Uses scikit-learn\'s bundled breast cancer dataset; contributions are on standardized features.' },
    details: [
      'Permutation importance on correlated features can understate each one; consider grouping them.',
      'For LLM apps, citations are a practical form of explanation: users can check the source.',
      'Research on faithful explanations of large models is active and evolving.',
    ],
    myths: [
      ['"Explanations show exactly how the model works."', 'They approximate behaviour and can be misleading.'],
      ['"Chain-of-thought text is the model\'s real reasoning."', 'Written reasoning may not match the computation behind the answer.'],
    ],
    recap: ['Global: what matters overall.', 'Local: what drove one output.', 'Explanations are approximations; validate them.'],
    quiz: [
      Q('Permutation importance measures...', ['Model size', 'How much performance drops when one feature is shuffled', 'Training time', 'Token count'], 1, 'Shuffling breaks the feature\'s link to the target; the drop shows reliance.'),
      Q('Which is a local explanation?', ['Overall feature ranking', 'The factors behind one specific prediction', 'The model\'s accuracy', 'The training data size'], 1, 'Local explanations focus on a single case.'),
    ],
    refs: ['sklearn-permutation', 'shap-paper', 'lime-paper', 'interpretable-ml-book'],
  },
  {
    id: 'p11-5-privacy-protection', minutes: 10, level: 'Intermediate',
    summary: 'Privacy protection limits what can be learned about individuals from data and AI outputs. Minimize and mask personal data, check re-identification risk before sharing data, and add calibrated noise to published statistics.',
    keywords: ['privacy', 'k-anonymity', 'differential privacy', 're-identification', 'data minimization', 'pii'],
    goals: ['Explain re-identification through quasi-identifiers', 'Check k-anonymity of a table', 'Add Laplace noise to a count', 'Apply privacy by design'],
    what: 'Removing names is not enough: combinations of **quasi-identifiers** such as age band and postcode can single people out. **k-anonymity** requires every combination to be shared by at least k records. **Differential privacy** adds calibrated random noise to published results, so the output barely changes whether or not any one person is in the data; the **privacy budget** epsilon controls the trade-off (smaller means more noise and more privacy). In AI systems, also **minimize** what goes into prompts, logs and training data, and honour deletion and access rights.',
    why: 'AI systems collect and combine data at scale, which makes re-identification and leakage more likely, and privacy laws apply.',
    analogy: 'Describing a crowd in a stadium is safe; describing "the only 70-year-old in row 3" is not, even without a name.',
    steps: [
      S('Quasi-identifiers', 'QUASI', 'A table has no names, only age band and postcode area. Some combinations are unique.', {
        ents: {
          t: tbl(0, 0, ['age band', 'postcode', 'count'], [['30-39', 'SW1', '3'], ['40-49', 'N7', '2'], ['20-29', 'E2', '1']], { title: 'grouped records', hl: { r: 2 } }),
        },
      }, { hud: [['k', '1']] }),
      S('k-anonymity check', 'K-ANON', 'The smallest group has one person, so k = 1 and the table is unsafe to share. Generalize or suppress the small groups.', {
        ents: {
          t: null,
          c: card(0, 0, 'k-anonymity (target k >= 3)', ['k = 1 -> unsafe to share', 'risky: (40-49, N7), (20-29, E2)', 'fix: wider bands or suppress rows'], { tone: 'red' }),
        },
      }, { hud: [['Target', 'k >= 3']] }),
      S('Noisy counts', 'DP', 'A weekly count of 42 is published with Laplace noise (epsilon 1). Three releases give 42, 44 and 41: useful in aggregate, but no single person changes the result noticeably.', {
        ents: {
          c: null,
          b: bars(0, 0, [{ l: 'true', v: 42, vl: '42', c: 's' }, { l: 'release 1', v: 42, vl: '42', c: 'b' }, { l: 'release 2', v: 44, vl: '44', c: 'b' }, { l: 'release 3', v: 41, vl: '41', c: 'b' }], { title: 'published count', max: 50 }),
        },
      }, { hud: [['Epsilon', '1.0']] }),
      S('Privacy by design', 'DESIGN', 'In AI apps, privacy is mostly about what you collect and keep.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'collect less', c: 'g' }, { t: 'mask PII in prompts and logs', c: 'b' }, { t: 'short retention', c: 'o' }, { t: 'support deletion requests', c: 'p' }, { t: 'check provider data terms', c: 's' }], { title: 'practices', maxW: 1 }),
        },
      }, { hud: [['Default', 'minimize']] }),
    ],
    examples: [
      'Releasing usage statistics for an AI feature with differential privacy.',
      'Generalizing ages to 10-year bands before sharing an evaluation dataset.',
      'Deleting a user\'s chats, vectors and cached answers on request.',
    ],
    code: { lang: 'python', title: 'k-anonymity and Laplace noise', src: `
# Privacy protection: check k-anonymity before sharing a table, and add noise to published counts.
import numpy as np
from collections import Counter
rows = [("30-39", "SW1"), ("30-39", "SW1"), ("30-39", "SW1"), ("40-49", "N7"), ("40-49", "N7"), ("20-29", "E2")]
groups = Counter(rows)                      # quasi-identifiers: age band and postcode area
k = min(groups.values())
print("smallest group size k =", k, "->", "unsafe to share" if k < 3 else "ok", "| risky groups:", [g for g, c in groups.items() if c < 3])

rng = np.random.default_rng(1)
true_count = 42                             # e.g. users who asked about a medical topic this week
epsilon = 1.0                               # privacy budget: smaller = more noise, more privacy
noisy = [round(true_count + rng.laplace(0, 1 / epsilon)) for _ in range(3)]
print("published counts with Laplace noise (3 releases):", noisy)`, caption: 'Output: k = 1 with two risky groups, and noisy counts 42, 44, 41. Each release spends privacy budget; real deployments track the total epsilon used.' },
    details: [
      'Repeated noisy releases add up; the total privacy budget must be tracked.',
      'k-anonymity can still leak if everyone in a group shares the same sensitive value; extensions address this.',
      'Training with differential privacy (for example DP-SGD) limits memorization of individuals, at some cost in accuracy.',
    ],
    myths: [
      ['"Removing names anonymizes data."', 'Combinations of other fields can identify people.'],
      ['"Noise makes statistics useless."', 'Calibrated noise keeps aggregate results useful while protecting individuals.'],
    ],
    recap: ['Quasi-identifiers can re-identify people.', 'Check k-anonymity; use noise for published stats.', 'Minimize, mask, expire and delete.'],
    quiz: [
      Q('A table has a group with one record. What is k?', ['0', '1', '3', 'Infinite'], 1, 'k is the size of the smallest group of records sharing the same quasi-identifiers.'),
      Q('In differential privacy, a smaller epsilon means...', ['Less noise', 'More noise and stronger privacy', 'Faster queries', 'No privacy'], 1, 'Epsilon is the privacy budget; smaller means stronger protection.'),
    ],
    refs: ['dp-book', 'nist-privacy', 'gdpr', 'extracting-training-data-paper'],
  },
  {
    id: 'p11-5-data-governance', minutes: 9, level: 'Intermediate',
    summary: 'Data governance decides who owns each dataset, how sensitive it is, what it may be used for and how long it is kept. Checking these rules before data is used for prompts, RAG or training keeps AI projects lawful and trustworthy.',
    keywords: ['data governance', 'data catalog', 'data owner', 'classification', 'purpose limitation', 'retention'],
    goals: ['Describe a data catalog entry', 'Check purpose and retention before use', 'Classify data by sensitivity', 'Track lineage into AI systems'],
    what: '**Data governance** gives every dataset an **owner**, a **classification** (public, internal, confidential, restricted), a list of approved **purposes**, rules for **personal data**, and a **retention** period. These live in a **data catalog**. Before data is used to fine-tune a model, fill a RAG index or build an eval set, a check confirms the purpose is approved, the data is within retention, and personal data is handled correctly. **Lineage** records which models and indexes were built from which datasets, so changes and deletions can follow.',
    why: 'AI projects often reuse data collected for other purposes. Without governance, teams train on data they are not allowed to use, and cannot remove it later.',
    analogy: 'A library catalogue that also records who owns each book, who may borrow it, and when it must be returned or destroyed.',
    steps: [
      S('Catalog entry', 'CATALOG', 'Each dataset has an owner, classification, purposes, PII status and retention date.', {
        ents: {
          t: tbl(0, 0, ['field', 'support_tickets_2025'], [['owner', 'support-ops'], ['classification', 'confidential'], ['purposes', 'support, model_training'], ['PII', 'yes, masked'], ['retain until', '2027-12-31']], { title: 'catalog entry' }),
        },
      }, { hud: [['Owner', 'named']] }),
      S('Check before use', 'CHECK', 'A team wants both datasets for fine-tuning. Support tickets pass; marketing emails are not approved for training.', {
        ents: {
          t: null,
          t2: tbl(0, 0, ['dataset', 'for model_training'], [['support_tickets_2025', 'yes (owner: support-ops)'], ['marketing_emails', 'no: purpose not approved']], { title: 'policy check', hl: { r: 1 } }),
        },
      }, { hud: [['Approved', '1 of 2']] }),
      S('Lineage', 'LINEAGE', 'The catalog records that a fine-tuned model and a RAG index were built from the tickets dataset.', {
        ents: {
          t2: null,
          d: db(...xy(-260, 0), { label: 'support_tickets_2025', color: 'store' }),
          m: bot(...xy(80, -90), { label: 'triage model v3', color: 'purple' }),
          i: db(...xy(80, 100), { label: 'help RAG index', color: 'yellow' }),
        },
        links: { dm: ln('d', 'm', { label: 'trained' }), di: ln('d', 'i', { label: 'indexed' }) },
      }, { hud: [['Downstream', '2']], events: [pk('dm', 'data', { c: 'message' }), pk('di', 'data', { c: 'message' })] }),
      S('Follow changes downstream', 'FOLLOW', 'When records are deleted or retention ends, lineage shows which models and indexes must be updated.', {
        ents: {
          d: null, m: null, i: null,
          k: toks(0, 0, [{ t: 'deletion request', c: 'r' }, { t: 'find via lineage', c: 'o' }, { t: 'update index', c: 'b' }, { t: 'plan retraining', c: 'g' }], { title: 'change flow' }),
        },
      }, { hud: [['Tool', 'lineage']] }),
    ],
    examples: [
      'A data catalog field "approved for AI training" checked by the training pipeline.',
      'Dataset datasheets describing collection method, consent and known gaps.',
      'Automatically excluding expired data from nightly index rebuilds.',
    ],
    code: { lang: 'python', title: 'purpose, retention and PII checks', src: `
# Data governance: every dataset has an owner, a classification, allowed purposes and a retention period.
from datetime import date
CATALOG = {
    "support_tickets_2025": {"owner": "support-ops", "classification": "confidential",
                             "purposes": {"support", "model_training"}, "contains_pii": True, "pii_masked": True,
                             "retain_until": date(2027, 12, 31)},
    "marketing_emails":     {"owner": "marketing", "classification": "internal",
                             "purposes": {"marketing"}, "contains_pii": True, "pii_masked": False,
                             "retain_until": date(2026, 6, 30)},
}
def may_use(dataset, purpose, today=date(2026, 12, 9)):
    d = CATALOG[dataset]
    if purpose not in d["purposes"]: return "no: purpose not approved"
    if today > d["retain_until"]: return "no: past retention date"
    if d["contains_pii"] and not d["pii_masked"]: return "no: unmasked personal data"
    return f"yes (owner: {d['owner']})"
for ds in CATALOG:
    print(f"{ds:<21} for model_training -> {may_use(ds, 'model_training')}")`, caption: 'Output: support_tickets_2025 approved for model_training; marketing_emails refused because the purpose is not approved. A dictionary stands in for a data catalog service.' },
    details: [
      'Purpose limitation is a core principle in data protection laws such as the GDPR.',
      'Datasheets for datasets document how data was collected and what it should and should not be used for.',
      'Management system standards such as ISO/IEC 42001 include data governance requirements for AI.',
    ],
    myths: [
      ['"If we have the data, we can use it for AI."', 'Use is limited by consent, law, contracts and internal policy.'],
      ['"Governance slows AI down."', 'Clear rules let teams use approved data quickly and safely.'],
    ],
    recap: ['Owner, classification, purpose, retention for every dataset.', 'Check rules before AI use.', 'Track lineage to follow changes downstream.'],
    quiz: [
      Q('A dataset was collected for marketing only. Can it be used for model training by default?', ['Yes, always', 'No, unless that purpose is approved', 'Only on weekends', 'Only if encrypted'], 1, 'Data use is limited to approved purposes.'),
      Q('What does lineage help with?', ['Faster training', 'Finding which models and indexes used a dataset', 'Choosing fonts', 'Reducing tokens'], 1, 'Lineage links datasets to everything built from them.'),
    ],
    refs: ['datasheets', 'gdpr', 'iso-42001', 'nist-ai-rmf'],
  },
  {
    id: 'p11-5-human-oversight', minutes: 9, level: 'Intermediate',
    summary: 'Human oversight keeps people able to monitor, correct and override AI. Route uncertain or high-impact cases to people, give reviewers the context and authority to change outcomes, and measure what oversight catches.',
    keywords: ['human oversight', 'human in the loop', 'confidence threshold', 'review queue', 'override', 'automation bias'],
    goals: ['Explain forms of human oversight', 'Route low-confidence cases to reviewers', 'Measure the cost and benefit of review', 'Guard against automation bias'],
    what: '**Human oversight** means people can **monitor** an AI system, **intervene** in individual decisions, and **stop** it when needed. A common pattern routes cases below a **confidence threshold** to a **review queue**. Raising the threshold sends more cases to people and leaves fewer errors in the automatic path. Reviewers need context, time and real authority to **override**. Watch for **automation bias**: people tend to accept AI suggestions even when wrong, so measure how often reviewers disagree and audit their decisions.',
    why: 'AI makes mistakes. Oversight catches the costly ones and is required for some high-risk uses under laws such as the EU AI Act.',
    analogy: 'An autopilot with a pilot in the seat who watches the instruments, takes over in bad weather, and can switch the autopilot off at any time.',
    steps: [
      S('Route by confidence', 'ROUTE', 'Confident cases go straight through. Uncertain cases go to a review queue.', {
        ents: {
          m: bot(...xy(-280, 0), { label: 'model', color: 'purple' }),
          a: blk(...xy(40, -100), { label: 'automatic', color: 'green' }),
          h: usr(...xy(40, 100), { label: 'reviewer' }),
        },
        links: { ma: ln('m', 'a', { label: 'confidence >= t' }), mh: ln('m', 'h', { label: 'confidence < t' }) },
      }, { hud: [['Threshold', 't']], events: [pk('ma', 'case', { c: 'message' }), pk('mh', 'case', { c: 'request' })] }),
      S('Trade-off', 'TRADE-OFF', 'With no review, 300 errors pass automatically. A 0.75 threshold sends 52.6% of cases to people and leaves 77 errors.', {
        ents: {
          m: null, a: null, h: null,
          t: tbl(0, 0, ['threshold', 'to humans', 'errors left automatic'], [['0.00', '0.0%', '300'], ['0.60', '24.4%', '168'], ['0.75', '52.6%', '77']], { title: '1,000 cases', hl: { r: 1 } }),
        },
      }, { hud: [['Choose by', 'cost of errors']] }),
      S('Real authority', 'AUTHORITY', 'Reviewers see the input, the AI suggestion and its sources, and can change or reject the outcome.', {
        ents: {
          t: null,
          c: card(0, 0, 'review screen', ['ticket text and customer history', 'AI suggestion + confidence + sources', 'buttons: accept, edit, reject, escalate'], { tone: 'blue' }),
        },
      }, { hud: [['Override', 'one click']] }),
      S('Watch automation bias', 'BIAS', 'If reviewers almost never disagree, they may be rubber-stamping. Audit samples and track disagreement rates.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: 'track override rate', c: 'b' }, { t: 'audit accepted cases', c: 'o' }, { t: 'insert known-wrong checks', c: 'r' }, { t: 'stop button for the system', c: 'g' }], { title: 'keep oversight real', maxW: 1 }),
        },
      }, { hud: [['Risk', 'rubber-stamping']] }),
    ],
    examples: [
      'Medical coding suggestions reviewed by coders before claims are submitted.',
      'Content moderation where borderline cases go to trained staff.',
      'A kill switch that disables an AI feature within minutes if error rates spike.',
    ],
    code: { lang: 'python', title: 'confidence threshold and errors caught', src: `
# Human oversight: route low-confidence cases to a person and measure what that catches.
import numpy as np
rng = np.random.default_rng(2)
n = 1000
confidence = rng.beta(5, 2, n)                         # model confidence per case
correct = rng.random(n) < confidence                    # lower confidence -> more likely wrong (calibrated example)

for threshold in [0.0, 0.6, 0.75]:
    to_human = confidence < threshold
    auto_errors = (~correct & ~to_human).sum()
    print(f"threshold {threshold:.2f}: {to_human.mean():5.1%} to humans, errors left in automatic path: {auto_errors}")`, caption: 'Output: at thresholds 0.00, 0.60 and 0.75, the share sent to humans is 0.0%, 24.4% and 52.6%, with 300, 168 and 77 errors left. Synthetic, well-calibrated confidences; real models must be checked for calibration first.' },
    details: [
      'A confidence threshold only works if confidence is calibrated; measure this on labelled data.',
      'Give reviewers enough time per case; rushed review is little better than none.',
      'Record reviewer decisions; they are valuable labels for evaluation and retraining.',
    ],
    myths: [
      ['"A human in the loop guarantees safety."', 'Automation bias and time pressure can make review a formality.'],
      ['"Oversight means reviewing everything."', 'Targeted review of uncertain and high-impact cases is often more effective.'],
    ],
    recap: ['Route uncertain and high-impact cases to people.', 'Give reviewers context and authority.', 'Measure oversight and guard against automation bias.'],
    quiz: [
      Q('Raising the confidence threshold usually...', ['Sends fewer cases to people', 'Sends more cases to people and leaves fewer automatic errors', 'Has no effect', 'Removes the need for a model'], 1, 'More cases fall below the threshold and get reviewed.'),
      Q('What is automation bias?', ['A model\'s preference for long answers', 'People over-trusting AI suggestions', 'A type of data poisoning', 'Faster servers'], 1, 'Reviewers tend to accept AI output even when it is wrong.'),
    ],
    refs: ['eu-ai-act', 'nist-ai-rmf', 'nist-ai-600-1', 'claude-reduce-hallucinations'],
  },
  {
    id: 'p11-5-auditability', minutes: 9, level: 'Intermediate',
    summary: 'Auditability means you can reconstruct what an AI system did, when, with which model and data, and who approved it. Keep structured, tamper-evident logs that link each decision to its inputs, versions and people.',
    keywords: ['auditability', 'audit log', 'tamper-evident', 'hash chain', 'traceability', 'accountability'],
    goals: ['List what an AI audit record should contain', 'Build a tamper-evident log', 'Link decisions to model and prompt versions', 'Support investigations and reviews'],
    what: 'To audit an AI decision you need to know the **input**, the **output**, the **model and prompt versions**, the **retrieved sources** or tools used, the **human approvals**, and timestamps. Store these as structured **audit records**, with personal data handled carefully. Make the log **tamper-evident**: in a **hash chain**, each entry includes the hash of the previous one, so editing any past entry breaks every hash after it. Keep audit logs separate from application logs, with restricted write access and a defined retention period.',
    why: 'When a customer, regulator or internal reviewer asks why the system did something, you need evidence, not guesses.',
    analogy: 'A ship\'s logbook with numbered pages in ink. Tearing out or changing a page is obvious to anyone who checks.',
    steps: [
      S('What to record', 'RECORD', 'Each AI action produces a record linking inputs, versions, outputs and people.', {
        ents: {
          k: toks(0, 0, [{ t: 'timestamp', c: 's' }, { t: 'actor (model or person)', c: 'b' }, { t: 'action and parameters', c: 'o' }, { t: 'model + prompt version', c: 'p' }, { t: 'sources and tools used', c: 'g' }, { t: 'approval', c: 'y' }], { title: 'audit record fields', maxW: 1 }),
        },
      }, { hud: [['Format', 'structured']] }),
      S('A hash chain', 'CHAIN', 'Three entries: the agent suggests a refund, Lee approves it, the system sends it. Each entry stores the previous entry\'s hash.', {
        ents: {
          k: null,
          a: doc(...xy(-280, 0), { label: '10:01 suggest 80', color: 'blue' }),
          b: doc(...xy(0, 0), { label: '10:03 approve 80', color: 'green' }),
          c: doc(...xy(280, 0), { label: '10:04 sent 80', color: 'slab' }),
        },
        links: { ab: ln('a', 'b', { label: 'prev hash' }), bc: ln('b', 'c', { label: 'prev hash' }) },
      }, { hud: [['Verify', 'intact']], events: [pk('ab', 'hash', { c: 'message' }), pk('bc', 'hash', { c: 'message' })] }),
      S('Tampering shows', 'TAMPER', 'Someone changes the approved amount to 800 in entry 1. Verification recomputes hashes and fails at that entry.', {
        ents: {
          a: null, b: null, c: null,
          cd: card(0, 0, 'verification', ['before edit: intact', 'after edit:  TAMPERED at entry 1'], { tone: 'red' }),
        },
      }, { hud: [['Detected', 'yes']] }),
      S('Operate the audit log', 'OPERATE', 'Separate storage, restricted writes, retention rules and regular verification.', {
        ents: {
          cd: null,
          t: tbl(0, 0, ['practice', 'why'], [['separate from app logs', 'different access and retention'], ['append-only, restricted writes', 'prevents quiet edits'], ['periodic verification', 'detects tampering early'], ['PII minimized', 'audit logs are long-lived']], { title: 'operations' }),
        },
      }, { hud: [['Owner', 'governance']] }),
    ],
    examples: [
      'Recording the prompt version and retrieved document ids with every customer-facing answer.',
      'An append-only store (for example write-once object storage) for audit logs.',
      'Replaying an incident by looking up all records for one session id.',
    ],
    code: { lang: 'python', title: 'a hash-chained audit log', src: `
# Auditability: an append-only log where each entry includes the hash of the previous one, so edits are detectable.
import hashlib, json
def add(log, event):
    prev = log[-1]["hash"] if log else "0" * 16
    body = json.dumps({"prev": prev, **event}, sort_keys=True)
    log.append({**event, "prev": prev, "hash": hashlib.sha256(body.encode()).hexdigest()[:16]})

def verify(log):
    prev = "0" * 16
    for i, e in enumerate(log):
        event = {k: v for k, v in e.items() if k not in ("prev", "hash")}
        body = json.dumps({"prev": prev, **event}, sort_keys=True)
        if e["prev"] != prev or e["hash"] != hashlib.sha256(body.encode()).hexdigest()[:16]:
            return f"TAMPERED at entry {i}"
        prev = e["hash"]
    return "intact"

log = []
add(log, {"t": "10:01", "who": "agent", "action": "suggest_refund", "amount": 80, "model": "triage_v7"})
add(log, {"t": "10:03", "who": "lee", "action": "approve_refund", "amount": 80})
add(log, {"t": "10:04", "who": "system", "action": "refund_sent", "amount": 80})
print("log:", verify(log))
log[1]["amount"] = 800                                 # someone edits history
print("after edit:", verify(log))`, caption: 'Output: intact before the edit and TAMPERED at entry 1 after changing the amount. A hash chain detects edits but not deletion of the newest entries; production systems also anchor hashes externally or use write-once storage.' },
    details: [
      'Never log secrets; audit logs are kept long and read by many reviewers.',
      'Use the same ids across traces, audit records and tickets so investigations can join them.',
      'Some regulations require record-keeping for certain AI systems; check which apply to you.',
    ],
    myths: [
      ['"Application logs are enough for audits."', 'They are often unstructured, short-lived and editable.'],
      ['"Audit logs only matter for regulated industries."', 'Any team investigating an incident needs reliable records.'],
    ],
    recap: ['Record inputs, versions, outputs and approvals.', 'Make logs tamper-evident.', 'Separate, restrict and verify audit storage.'],
    quiz: [
      Q('How does a hash chain make edits detectable?', ['It encrypts entries', 'Each entry includes the previous hash, so a change breaks later hashes', 'It deletes old entries', 'It compresses logs'], 1, 'Any edit changes that entry\'s hash, which no longer matches the next entry.'),
      Q('Why record the prompt version with each AI decision?', ['To save space', 'To know exactly what instructions produced the output', 'It is required by JSON', 'To speed up the model'], 1, 'Outputs depend on prompts; versions make decisions reproducible.'),
    ],
    refs: ['owasp-logging-cheatsheet', 'nist-ai-rmf', 'eu-ai-act', 'iso-42001'],
  },
  {
    id: 'p11-5-ai-risk-management', minutes: 10, level: 'Intermediate', status: 'evolving',
    summary: 'AI risk management is a repeatable process to identify, measure and reduce AI risks across a system\'s life. Keep a risk register with owners, controls and residual risk, and review it regularly using a framework such as the NIST AI RMF.',
    keywords: ['ai risk management', 'risk register', 'nist ai rmf', 'residual risk', 'controls', 'governance'],
    goals: ['Describe the NIST AI RMF functions', 'Build a risk register', 'Compare risk before and after controls', 'Set review triggers'],
    what: '**AI risk management** treats risks (harmful outputs, bias, security, privacy, reliability) as an ongoing process, not a one-off review. The **NIST AI Risk Management Framework** organizes it into four functions: **Govern** (policies, roles, culture), **Map** (context and risks), **Measure** (assess and test), and **Manage** (prioritize and act). A **risk register** lists each risk with likelihood, impact, **controls**, **owner** and **residual risk** after controls. Review it on a schedule and after triggers such as incidents, model changes or new uses.',
    why: 'AI systems change and are used in new ways over time. Without a process, risks pile up unnoticed until an incident.',
    analogy: 'A building safety plan: list hazards, add sprinklers and exits, name who is responsible, and re-inspect after renovations.',
    steps: [
      S('Four functions', 'RMF', 'The NIST AI RMF groups risk work into four ongoing functions.', {
        ents: {
          t: tbl(0, 0, ['function', 'focus'], [['Govern', 'policies, roles, accountability'], ['Map', 'context, uses, risks'], ['Measure', 'test and track risks'], ['Manage', 'prioritize, treat, respond']], { title: 'NIST AI RMF' }),
        },
      }, { hud: [['Mode', 'continuous']] }),
      S('Risk register', 'REGISTER', 'Four risks for a support assistant, scored by likelihood times impact before controls.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'injection triggers refund', v: 15, vl: '15', c: 'r' }, { l: 'wrong policy answer', v: 12, vl: '12', c: 'o' }, { l: 'biased priority', v: 12, vl: '12', c: 'o' }, { l: 'customer data in logs', v: 12, vl: '12', c: 'o' }], { title: 'risk before controls', max: 25 }),
        },
      }, { hud: [['Highest', '15']] }),
      S('Residual risk', 'RESIDUAL', 'Controls lower likelihood. The bias risk stays highest after controls (8), so it gets the most attention next.', {
        ents: {
          b: null,
          t2: tbl(0, 0, ['risk', 'before', 'after', 'control'], [['injection triggers refund', '15', '5', 'limits + approval'], ['wrong policy answer', '12', '6', 'RAG + evals + citations'], ['biased priority', '12', '8', 'fairness review'], ['data in logs', '12', '4', 'redaction + retention']], { title: 'register', hl: { r: 2 } }),
        },
      }, { hud: [['Next focus', 'bias']] }),
      S('Review triggers', 'REVIEW', 'The register is reviewed quarterly and whenever something important changes.', {
        ents: {
          t2: null,
          k: toks(0, 0, [{ t: 'quarterly review', c: 'b' }, { t: 'after incidents', c: 'r' }, { t: 'model or prompt change', c: 'o' }, { t: 'new use or user group', c: 'p' }], { title: 'triggers', maxW: 1 }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'A risk review gate before any AI feature launches to customers.',
      'Mapping each risk to an eval or monitoring metric so it is measured, not assumed.',
      'Aligning internal AI policies with ISO/IEC 42001 for certification.',
    ],
    code: { lang: 'python', title: 'a risk register with residual risk', src: `
# AI risk management: a risk register with likelihood x impact, controls, and residual risk after controls.
register = [
    # risk, likelihood, impact, control, likelihood after control
    ("wrong answer about refund policy", 4, 3, "RAG over policy + eval set + citations", 2),
    ("biased triage priority by language", 3, 4, "fairness metrics per language, monthly review", 2),
    ("prompt injection triggers refund", 3, 5, "amount limits in code + human approval", 1),
    ("customer data in logs", 3, 4, "redaction + 30-day retention", 1),
]
print(f"{'risk':<38} before  after  control")
for risk, l, i, control, l2 in sorted(register, key=lambda r: -(r[1] * r[2])):
    print(f"{risk:<38} {l * i:>5}  {l2 * i:>5}  {control}")
print("owner review: quarterly, or after any incident or model change")`, caption: 'Output: four risks with scores before and after controls (15 to 5, 12 to 6, 12 to 8, 12 to 4) and the review rule. Scores are example judgements agreed by a review group.' },
    details: [
      'NIST AI 600-1 adds guidance specific to generative AI on top of the AI RMF.',
      'Regulations such as the EU AI Act classify some uses as high-risk with specific obligations.',
      'Frameworks and laws in this area are changing; check the current versions.',
    ],
    myths: [
      ['"Risk management is a one-time launch checklist."', 'Risks change with models, data and uses; review continuously.'],
      ['"Controls remove risk."', 'They reduce it; residual risk must be accepted by an owner or reduced further.'],
    ],
    recap: ['Govern, Map, Measure, Manage.', 'Register risks with controls, owners and residual risk.', 'Review regularly and on triggers.'],
    quiz: [
      Q('Which NIST AI RMF function covers testing and tracking risks?', ['Govern', 'Map', 'Measure', 'Manage'], 2, 'Measure is about assessing and monitoring risks.'),
      Q('What is residual risk?', ['Risk before any controls', 'Risk remaining after controls are applied', 'Risk from old models only', 'Risk that cannot be measured'], 1, 'Residual risk is what is left after controls.'),
    ],
    refs: ['nist-ai-rmf', 'nist-ai-600-1', 'iso-42001', 'eu-ai-act'],
  },
];
