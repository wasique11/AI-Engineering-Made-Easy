// Phase 2, section 3: Probability
import { Q, S, area, ball, bars, blk, bot, card, cld, cluster, curve, db, doc, fn, frame, gauss, gpu, heat, hl, label, laptop, line, ln, lock, meter, mx, net, note, par, phone, pk, plot, pt, pts, pulse, que, rect, rng, set, shield, srv, stk, tbl, toks, txt, usr, vec, vl, wait, wall, xy } from '../../engine/kit.js';

const normal = (m, s) => x => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
// 100 dots in a 10 x 10 grid, coloured by a predicate on the index
// latency in seconds: log-normal with median about 0.99 s
const LOGN = x => (x <= 0 ? 0 : Math.exp(-((Math.log(x) + 0.0078) ** 2) / (2 * 0.35 * 0.35)) / (x * 0.35 * Math.sqrt(2 * Math.PI)));
const grid100 = (pred, on = 'o', off = 's') => Array.from({ length: 100 }, (_, i) => [i % 10, Math.floor(i / 10), pred(i) ? on : off]);

export default [
  {
    id: 'p2-3-basic-probability', minutes: 13, level: 'Beginner',
    summary: 'Probability puts a number between 0 and 1 on how likely an event is, using a sample space of possible outcomes and a few simple rules.',
    keywords: ['probability', 'sample space', 'event', 'outcome', 'complement', 'union', 'independence', 'frequency', 'law of large numbers'],
    goals: ['Define outcomes, sample space and events', 'Compute simple probabilities by counting', 'Use the complement and addition rules', 'Connect probability to long-run frequency'],
    what: '**Probability** measures how likely an event is, on a scale from 0 (impossible) to 1 (certain). The **sample space** is the set of all possible outcomes, and an **event** is a set of outcomes we care about. When all outcomes are equally likely, P(event) = favourable outcomes / total outcomes.',
    why: 'Language models are probability machines: at each step they assign a probability to every possible next token. Classifiers output probabilities, evaluation results come with uncertainty, and A/B tests decide between prompts using probability. Reading these numbers correctly starts with the basic rules.',
    analogy: 'A probability is like a weather forecast for a single event: "70% chance of rain" means that on many days like this one, it rains on about 7 out of 10.',
    steps: [
      S('Outcomes and events', 'SAMPLE SPACE', 'Roll one fair die. The sample space is {1, 2, 3, 4, 5, 6}. The event "roll an even number" is {2, 4, 6}: 3 favourable outcomes of 6, so P(even) = 3/6 = 0.5.', {
        ents: {
          t: toks(-120, 0, [{ t: '1' }, { t: '2', c: 'o', hl: 1 }, { t: '3' }, { t: '4', c: 'o', hl: 1 }, { t: '5' }, { t: '6', c: 'o', hl: 1 }], { title: 'sample space', fs: 16 }),
          c: card(200, 0, 'P(even)', ['favourable: 2, 4, 6', 'total: 6', { t: '3 / 6 = 0.5', b: 1, c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['P(even)', '0.5']] }),
      S('The complement rule', 'COMPLEMENT', 'Either an event happens or it does not, so P(not A) = 1 - P(A). If a model answers correctly with probability 0.92, it is wrong with probability 0.08. This rule often makes "at least one" questions easy.', {
        ents: {
          t: null,
          g: plot(-120, 0, { w: 260, h: 260, xr: [-0.7, 9.7], yr: [-0.7, 9.7], grid: false, ticks: false, title: '100 answers', items: { d: pts(grid100(i => i < 92, 'g', 'r'), { r: 6 }) } }),
          c: card(180, 0, 'complement', [{ t: 'P(correct) = 0.92', c: 'g' }, { t: 'P(wrong) = 1 - 0.92 = 0.08', c: 'r' }], { tone: 'paper' }),
        },
      }, { hud: [['P(A) + P(not A)', 1]] }),
      S('Or: the addition rule', 'UNION', 'P(A or B) = P(A) + P(B) - P(A and B). Subtract the overlap so it is not counted twice. For a die, P(even or greater than 4) = 3/6 + 2/6 - 1/6 = 4/6, because 6 is in both.', {
        ents: {
          g: null,
          t: toks(-120, 0, [{ t: '1' }, { t: '2', c: 'o', hl: 1 }, { t: '3' }, { t: '4', c: 'o', hl: 1 }, { t: '5', c: 'b', hl: 1 }, { t: '6', c: 'p', hl: 1 }], { title: 'even (orange), > 4 (blue), both (violet)', fs: 16 }),
          c: card(200, 0, 'P(A or B)', ['3/6 + 2/6 - 1/6', { t: '= 4/6 = 0.67', b: 1, c: 'p' }], { tone: 'violet' }),
        },
      }, { hud: [['Overlap', '{6}']] }),
      S('And: independent events multiply', 'INDEPENDENCE', 'Two events are **independent** if one does not change the chance of the other. Then P(A and B) = P(A) × P(B). If each of three independent tool calls succeeds with probability 0.95, all three succeed with 0.95³ ≈ 0.857. Chains of steps fail more often than any single step.', {
        ents: {
          t: null,
          c: null,
          s1: blk(...xy(-260, 0), { w: 1.8, d: 1.8, h: 12, color: 'green', label: 'call 1: 0.95' }),
          s2: blk(...xy(-80, 0), { w: 1.8, d: 1.8, h: 12, color: 'green', label: 'call 2: 0.95' }),
          s3: blk(...xy(100, 0), { w: 1.8, d: 1.8, h: 12, color: 'green', label: 'call 3: 0.95' }),
          r: card(290, 0, 'all succeed', ['0.95 x 0.95 x 0.95', { t: '≈ 0.857', b: 1, c: 'o' }], { tone: 'amber' }),
        },
        links: { a: ln('s1', 's2'), b: ln('s2', 's3'), c: ln('s3', 'r') },
      }, { hud: [['Steps', 3], ['Success', '85.7%', 'warn']], events: [pk(['a', 'b', 'c'], 'task', { c: 'request' })] }),
      S('Probability as long-run frequency', 'FREQUENCY', 'Flip a fair coin many times and track the share of heads. Early on it jumps around; over thousands of flips it settles near 0.5. This **law of large numbers** is why we need enough test cases before trusting an accuracy number.', {
        ents: {
          s1: null, s2: null, s3: null, r: null,
          p: plot(0, 0, { w: 460, h: 260, xr: [0, 1000], yr: [0, 1], title: 'share of heads', xl: 'flips', items: { h: hl(0.5, { c: 's' }), c: curve((() => { const r = rng(5); let h = 0; const out = []; for (let i = 1; i <= 1000; i++) { h += r() < 0.5 ? 1 : 0; if (i < 30 || i % 10 === 0) out.push([i, Math.round((h / i) * 1000) / 1000]); } return out; })(), { c: 'o' }) } }),
        },
      }, { hud: [['After 1000 flips', 'close to 0.5']] }),
    ],
    examples: [
      'A model that is right 95% of the time per step completes a 10-step agent task without error only about 60% of the time, if steps are independent.',
      'Reporting accuracy on 20 test questions is shaky; on 2,000 it is much more stable.',
      'Sampling a language model at temperature 1 picks each next token according to its probability.',
    ],
    code: { lang: 'python', title: 'counting and simulating', src: `
import random

# exact: P(even or > 4) on a fair die
space = range(1, 7)
event = [x for x in space if x % 2 == 0 or x > 4]
print(len(event) / 6)                   # 0.666...

# simulation: success of a 10-step chain at 95% per step
trials = 100_000
ok = sum(all(random.random() < 0.95 for _ in range(10)) for _ in range(trials))
print(ok / trials, 0.95 ** 10)          # both about 0.599`, caption: 'Counting gives exact answers; simulation checks them and handles cases too messy to count.' },
    details: [
      'Probabilities of all outcomes in a sample space add up to 1. A model\'s softmax output follows this rule over its vocabulary.',
      'Independence is an assumption to check, not a default. Errors in an agent\'s steps are often correlated: one bad retrieval can spoil several later steps.',
      'There are two common interpretations: frequentist (long-run frequency) and Bayesian (degree of belief). The rules are the same.',
      'Very small probabilities are often handled as logarithms (log probabilities) to avoid numbers too small for floating point.',
    ],
    myths: [
      ['"After five heads, tails is due."', 'For independent flips the coin has no memory. Each flip is still 50/50 (the gambler\'s fallacy).'],
      ['"A 99% reliable step is good enough in any pipeline."', 'Chained steps multiply. Fifty such steps succeed together only about 60% of the time.'],
    ],
    recap: ['P(event) is between 0 and 1; equally likely outcomes allow counting.', 'Complement: 1 - P(A). Union: add, subtract overlap. Independent and: multiply.', 'Frequencies settle toward probabilities as samples grow.'],
    quiz: [
      Q('A classifier is wrong 3% of the time. What is P(correct)?', ['0.03', '0.97', '0.3', '1.03'], 1, 'By the complement rule, P(correct) = 1 - P(wrong) = 1 - 0.03 = 0.97.'),
      Q('Two independent checks each pass with probability 0.9. What is P(both pass)?', ['0.9', '0.81', '1.8', '0.99'], 1, 'For independent events, multiply: 0.9 × 0.9 = 0.81.'),
      Q('You flip a fair coin and get heads 6 times in a row. P(heads on the next flip)?', ['Less than 0.5', '0.5', 'More than 0.5', '0'], 1, 'Independent flips have no memory, so the probability is still 0.5.'),
    ],
    refs: ['seeing-theory', 'openintro-stats', 'dlbook-prob', 'd2l-prob'],
  },
  {
    id: 'p2-3-conditional-probability', minutes: 13, level: 'Beginner',
    summary: 'Conditional probability is the chance of an event given that another event happened: you restrict attention to the cases where the condition holds.',
    keywords: ['conditional probability', 'given', 'joint probability', 'marginal', 'contingency table', 'dependence', 'next-token probability'],
    goals: ['Compute P(A | B) from counts', 'Use P(A and B) = P(A | B) P(B)', 'Tell P(A | B) apart from P(B | A)', 'See language models as conditional probability'],
    what: 'The **conditional probability** P(A | B), read "probability of A given B", is the probability that A happens when we already know B happened. It is computed as `P(A | B) = P(A and B) / P(B)`: zoom into the cases where B is true, then ask what fraction of those also have A.',
    why: 'A language model computes P(next token | all previous tokens). Spam filters estimate P(spam | words). Evaluation asks P(correct | question type). Many mistakes in reading metrics come from confusing P(A | B) with P(B | A), for example mixing up precision and recall.',
    analogy: 'If you know it is raining, the chance someone is carrying an umbrella is much higher than on an average day. Knowing B shrinks your world to the rainy days, and you count umbrellas only there.',
    steps: [
      S('Start from a table of counts', 'COUNTS', 'A support bot handled 1,000 questions. Each was either about billing or not, and the answer was either rated helpful or not. The table counts every combination.', {
        ents: {
          t: tbl(0, 0, ['', 'helpful', 'not helpful', 'total'], [['billing', '240', '60', '300'], ['other', '560', '140', '700'], ['total', '800', '200', '1000']], { title: '1,000 conversations' }),
        },
      }, { hud: [['Total', '1,000']] }),
      S('Restrict to the condition', 'GIVEN', 'P(helpful | billing): look only at the 300 billing rows. 240 of them were helpful, so P(helpful | billing) = 240 / 300 = 0.8. The other 700 rows are ignored.', {
        ents: {
          t: tbl(0, 0, ['', 'helpful', 'not helpful', 'total'], [['billing', '240', '60', '300'], ['other', '560', '140', '700'], ['total', '800', '200', '1000']], { title: '1,000 conversations', hl: { 0: 'o' }, rowA: { 1: 0.3, 2: 0.3 } }),
          c: card(0, -150, 'P(helpful | billing)', ['= 240 / 300', { t: '= 0.80', b: 1, c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['World shrinks to', '300 rows']] }),
      S('The formula', 'FORMULA', 'The same answer from probabilities: P(helpful and billing) = 240/1000 = 0.24, P(billing) = 300/1000 = 0.3, and 0.24 / 0.3 = 0.8. Rearranged, P(A and B) = P(A | B) × P(B), the **multiplication rule**.', {
        ents: {
          t: null,
          c: card(-150, 0, 'P(A | B) = P(A and B) / P(B)', ['P(helpful and billing) = 0.24', 'P(billing) = 0.30', { t: '0.24 / 0.30 = 0.80', b: 1, c: 'o' }], { tone: 'paper' }),
          m: card(190, 0, 'multiplication rule', ['P(A and B) = P(A | B) x P(B)', '0.24 = 0.80 x 0.30'], { tone: 'green' }),
        },
      }, { hud: [['P(helpful | billing)', '0.80']] }),
      S('Order matters: P(A | B) is not P(B | A)', 'DIRECTION', 'P(billing | helpful) = 240 / 800 = 0.3, very different from 0.8. "Most billing answers are helpful" is not the same as "most helpful answers are about billing". Precision and recall differ in exactly this way.', {
        ents: {
          c: null, m: null,
          t: tbl(0, 20, ['', 'helpful', 'not helpful', 'total'], [['billing', '240', '60', '300'], ['other', '560', '140', '700'], ['total', '800', '200', '1000']], { title: 'condition on the column instead', cellC: { '0,1': 'b', '2,1': 'b' } }),
          a: card(-190, -150, 'P(helpful | billing)', [{ t: '240 / 300 = 0.80', c: 'o' }], { tone: 'amber' }),
          b: card(190, -150, 'P(billing | helpful)', [{ t: '240 / 800 = 0.30', c: 'b' }], { tone: 'blue' }),
        },
      }, { hud: [['Same?', 'no', 'bad']] }),
      S('Language models are conditional', 'NEXT TOKEN', 'Given "The capital of France is", a model assigns P(next token | context) to every token in its vocabulary. Change the context and every probability changes. Generation multiplies these conditionals token by token.', {
        ents: {
          a: null, b: null, t: null,
          ctx: toks(-210, -110, ['The', 'capital', 'of', 'France', 'is'], { title: 'context (the condition)' }),
          p: bars(140, 20, [{ l: 'Paris', v: 0.91, vl: '0.91', c: 'g', hl: 1 }, { l: 'a', v: 0.03, vl: '0.03' }, { l: 'the', v: 0.02, vl: '0.02' }, { l: 'Lyon', v: 0.01, vl: '0.01' }, { l: 'other', v: 0.03, vl: '0.03' }], { title: 'P(next | context)' }),
        },
        links: { c: ln('ctx', 'p') },
      }, { hud: [['Probabilities sum to', 1]], events: [pk('c', 'condition on context', { c: 'token' })] }),
    ],
    examples: [
      'Measuring P(hallucination | no relevant document retrieved) versus P(hallucination | relevant document retrieved) to show the value of retrieval.',
      'Precision is P(actually positive | predicted positive); recall is P(predicted positive | actually positive).',
      'A chat model\'s probability for a whole reply is the product of P(each token | all tokens before it).',
    ],
    code: { lang: 'python', title: 'conditional probability from data', src: `
import pandas as pd

df = pd.DataFrame({
    "topic":   ["billing"] * 300 + ["other"] * 700,
    "helpful": [True] * 240 + [False] * 60 + [True] * 560 + [False] * 140,
})
p_h_given_b = df[df.topic == "billing"].helpful.mean()        # 0.80
p_b_given_h = (df[df.helpful].topic == "billing").mean()       # 0.30
print(p_h_given_b, p_b_given_h)
print(pd.crosstab(df.topic, df.helpful, normalize="index"))    # rows sum to 1`, caption: 'Filter to the condition, then take the share. `crosstab` with normalize gives all conditionals at once.' },
    details: [
      'If P(A | B) = P(A), then B carries no information about A, and the events are independent.',
      'P(B) must be greater than 0 for P(A | B) to be defined; you cannot condition on something that never happens.',
      'Small groups give unreliable conditional estimates. A P(correct | rare topic) based on 5 examples can be far from the truth.',
      'Conditioning can reverse a trend that appears in the totals (Simpson\'s paradox), so always check results per subgroup.',
    ],
    myths: [
      ['"P(A | B) and P(B | A) are about the same."', 'They can be wildly different, as the 0.8 versus 0.3 example shows. Bayes\' theorem converts between them.'],
      ['"A language model knows facts with certainty."', 'It outputs conditional probabilities over tokens. A high probability is not a guarantee of truth.'],
    ],
    recap: ['P(A | B) = P(A and B) / P(B): restrict to cases where B holds.', 'Multiplication rule: P(A and B) = P(A | B) P(B).', 'P(A | B) ≠ P(B | A); language models compute P(next token | context).'],
    quiz: [
      Q('Of 200 retrieved chunks, 50 come from the FAQ, and 40 of those were relevant. What is P(relevant | FAQ)?', ['0.2', '0.25', '0.8', '0.4'], 2, 'Restrict to the 50 FAQ chunks: 40 of 50 were relevant, so 0.8.'),
      Q('Precision is which conditional?', ['P(predicted positive | actual positive)', 'P(actual positive | predicted positive)', 'P(actual negative)', 'P(predicted negative | actual positive)'], 1, 'Precision asks: among items predicted positive, what share are truly positive.'),
      Q('If P(A | B) = P(A), what does that mean?', ['A and B are the same', 'Knowing B tells you nothing about A; they are independent', 'B is impossible', 'A always happens'], 1, 'The condition did not change the probability, which is the definition of independence.'),
    ],
    refs: ['seeing-theory', 'openintro-stats', 'dlbook-prob'],
  },
  {
    id: 'p2-3-bayes-theorem', minutes: 15, level: 'Intermediate',
    summary: 'Bayes\' theorem updates a prior belief with new evidence to give a posterior belief, and it explains why rare events stay unlikely even after a positive test.',
    keywords: ["bayes' theorem", 'prior', 'likelihood', 'posterior', 'evidence', 'base rate', 'false positive', 'naive bayes', 'belief update'],
    goals: ['State Bayes\' theorem and name its parts', 'Work a base-rate example with counts', 'Explain why rare events produce many false alarms', 'Recognise Bayesian updating in AI systems'],
    what: '**Bayes\' theorem** turns P(evidence | hypothesis) into P(hypothesis | evidence): `P(H | E) = P(E | H) × P(H) / P(E)`. The **prior** P(H) is what you believed before; the **likelihood** P(E | H) is how expected the evidence is if H is true; the **posterior** P(H | E) is your updated belief.',
    why: 'Detectors are everywhere in AI systems: prompt injection classifiers, toxicity filters, fraud and anomaly alerts, hallucination checks. When the thing detected is rare, even an accurate detector produces mostly false alarms. Bayes\' theorem lets you predict this before you deploy, and choose thresholds sensibly.',
    analogy: 'A smoke alarm that beeps for real fires 99% of the time also beeps sometimes for burnt toast. Because toast burns far more often than houses catch fire, most beeps are toast. Bayes does that arithmetic.',
    steps: [
      S('A rare event and a good detector', 'SETUP', 'Suppose 1% of incoming prompts are injection attacks. A detector flags 95% of attacks (true positives) and wrongly flags 5% of normal prompts (false positives). A prompt is flagged. How likely is it a real attack?', {
        ents: {
          c: card(0, 0, 'what we know', ['P(attack) = 0.01        (prior)', 'P(flag | attack) = 0.95   (sensitivity)', 'P(flag | normal) = 0.05   (false positive rate)', { t: 'want: P(attack | flag) = ?', b: 1, c: 'o' }], { tone: 'paper' }),
        },
      }, { hud: [['Base rate', '1%']] }),
      S('Think in counts: 10,000 prompts', 'COUNTS', 'Of 10,000 prompts, 100 are attacks and 9,900 are normal. The detector flags 95 of the attacks. It also flags 5% of 9,900 normal prompts: 495 false alarms.', {
        ents: {
          c: null,
          a: blk(...xy(-230, -90), { w: 2, d: 2, h: 12, color: 'red', label: '100 attacks' }),
          n: blk(...xy(-230, 90), { w: 3.4, d: 3.4, h: 14, color: 'blue', label: '9,900 normal' }),
          tp: blk(...xy(120, -110), { w: 2, d: 2, h: 12, color: 'red', label: '95 flagged', icon: 'flag' }),
          fn: blk(...xy(120, -10), { w: 1.4, d: 1.4, h: 8, color: 'slab', label: '5 missed' }),
          fp: blk(...xy(120, 90), { w: 2.6, d: 2.6, h: 12, color: 'yellow', label: '495 flagged', icon: 'flag' }),
          tn: blk(...xy(300, 160), { w: 3, d: 3, h: 12, color: 'slab', label: '9,405 passed' }),
        },
        links: { a1: ln('a', 'tp'), a2: ln('a', 'fn'), n1: ln('n', 'fp'), n2: ln('n', 'tn') },
      }, { hud: [['Flagged total', 590]], events: [par(pk('a1', '95%', { c: 'attack' }), pk('n1', '5%', { c: 'request' }))] }),
      S('Most flags are false alarms', 'POSTERIOR', 'Of 590 flagged prompts, only 95 are attacks: P(attack | flag) = 95 / 590 ≈ 0.16. A 95%-accurate detector gives a flag that is right only 16% of the time, because normal prompts vastly outnumber attacks.', {
        ents: {
          a: null, n: null, fn: null, tn: null, tp: null, fp: null,
          b: bars(0, 0, [{ l: 'real attacks', v: 95, vl: '95', c: 'r' }, { l: 'false alarms', v: 495, vl: '495', c: 'y' }], { title: 'the 590 flags' }),
        },
      }, { hud: [['P(attack | flag)', '0.16', 'warn']] }),
      S('The theorem', 'FORMULA', 'The same calculation in symbols: P(attack | flag) = P(flag | attack) P(attack) / P(flag) = 0.95 × 0.01 / (0.95 × 0.01 + 0.05 × 0.99) = 0.0095 / 0.059 ≈ 0.16. The denominator P(flag) adds up every way a flag can happen.', {
        ents: {
          b: null,
          f: card(0, -40, "Bayes' theorem", ['P(H | E) = P(E | H) x P(H) / P(E)', '', 'P(E) = P(E | H) P(H) + P(E | not H) P(not H)', '     = 0.95 x 0.01 + 0.05 x 0.99 = 0.059', { t: 'P(H | E) = 0.0095 / 0.059 ≈ 0.16', b: 1, c: 'o' }], { tone: 'paper' }),
          l: toks(0, 120, [{ t: 'posterior', c: 'o' }, { t: 'likelihood', c: 'b' }, { t: 'prior', c: 'p' }, { t: 'evidence', c: 'g' }], { title: 'names' }),
        },
      }, { hud: [['Posterior', '0.16']] }),
      S('Evidence moves belief; base rates anchor it', 'UPDATE', 'Each new piece of evidence turns the posterior into the next prior. A second independent detector that also flags pushes the probability to about 0.78. The prior matters: with a 20% attack rate, a single flag would already mean about 0.83.', {
        ents: {
          f: null, l: null,
          p: plot(0, 0, { w: 440, h: 260, xr: [0, 0.5], yr: [0, 1], title: 'P(attack | flag) vs base rate', xl: 'prior P(attack)', items: { c: curve(fn(p => (0.95 * p) / (0.95 * p + 0.05 * (1 - p)), 0.001, 0.5, 80), { c: 'o' }), a: pt([0.01, 0.161], { c: 'r', l: '1%: 0.16' }), b: pt([0.2, 0.826], { c: 'g', l: '20%: 0.83' }) } }),
        },
      }, { hud: [['Two flags at 1% prior', '≈ 0.78']] }),
    ],
    examples: [
      'Estimating how many human reviews a content filter will trigger, and how many of those will be real violations, before launch.',
      'Naive Bayes spam filters compute P(spam | words) from word frequencies in spam and normal mail.',
      'Combining several weak hallucination signals, each updating the probability that an answer is unsupported.',
    ],
    code: { lang: 'python', title: 'Bayes for a detector', src: `
def posterior(prior, sensitivity, false_positive_rate):
    p_flag = sensitivity * prior + false_positive_rate * (1 - prior)
    return sensitivity * prior / p_flag

p1 = posterior(0.01, 0.95, 0.05)
print(round(p1, 3))                      # 0.161
p2 = posterior(p1, 0.95, 0.05)           # second independent detector also flags
print(round(p2, 3))                      # 0.785
print(round(posterior(0.20, 0.95, 0.05), 3))   # 0.826 with a higher base rate`, caption: 'The posterior after one test becomes the prior for the next.' },
    details: [
      'Ignoring the prior is called base-rate neglect, one of the most common reasoning errors, made by experts too.',
      'Chaining updates assumes the pieces of evidence are conditionally independent; two detectors trained on the same data often are not.',
      'Bayesian methods in machine learning treat model parameters as uncertain and update distributions over them; this lesson covers the single-event version.',
      'To reduce false alarms when events are rare, you can lower the false positive rate, raise the threshold, or add a second-stage check.',
    ],
    myths: [
      ['"A 95% accurate test means a positive result is 95% likely to be right."', 'That depends on the base rate. For rare events the posterior can be far lower.'],
      ['"Bayes\' theorem is only for statisticians."', 'Any time you combine how common something is with how good your evidence is, you are applying it.'],
    ],
    recap: ['Posterior = likelihood × prior / evidence.', 'Rare events plus imperfect detectors mean many false alarms.', 'Each posterior becomes the next prior as evidence accumulates.'],
    quiz: [
      Q('A defect occurs in 2% of outputs. A checker catches 90% of defects and wrongly flags 10% of good outputs. About what share of flags are real defects?', ['90%', '16%', '50%', '2%'], 1, 'Per 1,000 outputs: 18 real defects caught (0.9 × 20), 98 false flags (0.1 × 980). 18 / 116 ≈ 0.16.'),
      Q('In Bayes\' theorem, what is the prior?', ['P(E | H)', 'P(H) before seeing the evidence', 'P(H | E)', 'P(E)'], 1, 'The prior is the probability of the hypothesis before the new evidence is taken into account.'),
      Q('What most effectively raises P(attack | flag) for a rare attack type?', ['Ignoring false positives', 'Lowering the false positive rate', 'Flagging everything', 'Decreasing sensitivity'], 1, 'When positives are rare, false alarms dominate. Cutting the false positive rate shrinks them most.'),
    ],
    refs: ['seeing-theory', 'openintro-stats', 'dlbook-prob', 'mml-book'],
  },
  {
    id: 'p2-3-random-variables', minutes: 12, level: 'Beginner',
    summary: 'A random variable assigns a number to each outcome of a random process; it can be discrete (countable values) or continuous (any value in a range).',
    keywords: ['random variable', 'discrete', 'continuous', 'pmf', 'pdf', 'cdf', 'outcome', 'realisation', 'sampling'],
    goals: ['Define a random variable as a numeric outcome', 'Tell discrete from continuous variables', 'Read a PMF, PDF and CDF', 'Spot random variables in AI systems'],
    what: 'A **random variable** is a rule that gives a number for each outcome of something uncertain. A **discrete** random variable takes countable values (the number of retrieved documents that are relevant: 0, 1, 2, ...). A **continuous** one can take any value in a range (response latency in milliseconds). Its behaviour is described by a probability distribution.',
    why: 'Most quantities in production AI are random variables: latency, token count, cost per request, number of tool calls, a model\'s score on a test question. Describing them as random variables lets you talk about their average, spread and tails, which is how you set timeouts, budgets and service-level objectives.',
    analogy: 'A random variable is a measuring tape attached to a slot machine. The machine produces some outcome, and the tape reads off a number from it, such as the payout.',
    steps: [
      S('Outcomes become numbers', 'DEFINITION', 'Ask a model 3 questions. Each answer is right (R) or wrong (W), giving 8 possible outcomes. Define X = number correct. The outcome RWR maps to X = 2; WWW maps to X = 0.', {
        ents: {
          t: tbl(-150, 0, ['outcome', 'X'], [['WWW', '0'], ['RWW, WRW, WWR', '1'], ['RRW, RWR, WRR', '2'], ['RRR', '3']], { title: 'X = number correct', hl: { 2: 'o' } }),
          c: card(180, 0, 'random variable', ['a function:', 'outcome  ->  number', 'RWR -> 2'], { tone: 'amber' }),
        },
      }, { hud: [['Possible values', '0, 1, 2, 3']] }),
      S('Discrete: a probability per value', 'PMF', 'If each answer is right with probability 0.7 independently, X has a **probability mass function** (PMF): P(X=0)=0.027, P(X=1)=0.189, P(X=2)=0.441, P(X=3)=0.343. The bars sum to 1.', {
        ents: {
          t: null, c: null,
          b: bars(-80, 0, [{ l: 'X=0', v: 0.027, vl: '0.027' }, { l: 'X=1', v: 0.189, vl: '0.189' }, { l: 'X=2', v: 0.441, vl: '0.441', c: 'o', hl: 1 }, { l: 'X=3', v: 0.343, vl: '0.343' }], { title: 'PMF of X', w: 300 }),
          s: card(210, 0, 'check', ['0.027 + 0.189 + 0.441 + 0.343', { t: '= 1.000', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Most likely', 'X = 2']] }),
      S('Continuous: density, not probability', 'PDF', 'Latency L can be any positive number, so P(L = exactly 812.000 ms) is 0. Instead a **probability density function** (PDF) shows where values concentrate, and probability is the **area** under the curve over a range, such as P(800 < L < 1200).', {
        ents: {
          b: null, s: null,
          p: plot(0, 0, { w: 460, h: 260, xr: [0, 3], yr: [0, 1.3], title: 'latency density', xl: 'seconds', items: { c: curve(fn(LOGN, 0.01, 3, 120), { c: 'b' }), a: area(fn(LOGN, 0.8, 1.2, 40).concat([[1.2, 0], [0.8, 0]]), { c: 'o', fo: 0.5 }), l: label([1.0, 0.08], 'area = P(0.8 s < L < 1.2 s)', { c: 'o', fs: 9 }) } }),
        },
      }, { hud: [['P(800 to 1200 ms)', '≈ 0.43']] }),
      S('The CDF: probability up to a value', 'CDF', 'The **cumulative distribution function** F(x) = P(X ≤ x) rises from 0 to 1. Reading it at 2,000 ms tells you what share of requests finish within 2 seconds. Percentiles such as p95 latency are read off the CDF in reverse.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 260, xr: [0, 3], yr: [0, 1.02], title: 'latency CDF', xl: 'seconds', items: { c: curve((() => { let acc = 0; const out = []; for (let x = 0.01; x <= 3; x += 0.02) { acc += LOGN(x) * 0.02; out.push([Math.round(x * 100) / 100, Math.round(Math.min(1, acc) * 1000) / 1000]); } return out; })(), { c: 'p' }), h: hl(0.95, { c: 'r' }), v: vl(1.77, { c: 'r' }), l: label([1.82, 0.86], 'p95 ≈ 1.77 s', { c: 'r', anchor: 'start' }) } }),
        },
      }, { hud: [['p95 latency', '≈ 1.8 s']] }),
      S('Random variables everywhere', 'IN PRACTICE', 'Each request to an AI service draws a fresh value of many random variables. Treating them as distributions, not single numbers, is how you plan capacity and budgets.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['random variable', 'type', 'what you track'], [['tokens in a reply', 'discrete', 'mean, p99, max'], ['latency', 'continuous', 'p50, p95, p99'], ['cost per request', 'continuous', 'mean, monthly total'], ['tool calls per task', 'discrete', 'distribution, max'], ['next token chosen', 'discrete (categorical)', 'probabilities']], { title: 'in an AI service' }),
        },
      }, { hud: [['Single numbers', 'not enough']] }),
    ],
    examples: [
      'Setting a timeout from the p99 of the latency distribution rather than the average.',
      'Budgeting monthly spend from the distribution of tokens per request multiplied by expected traffic.',
      'The sampled next token at temperature 1 is a draw from a categorical random variable defined by the softmax output.',
    ],
    code: { lang: 'python', title: 'PMF, samples and percentiles', src: `
import numpy as np
from math import comb

p = 0.7
pmf = {k: comb(3, k) * p**k * (1 - p)**(3 - k) for k in range(4)}
print(pmf)                         # {0: 0.027, 1: 0.189, 2: 0.441, 3: 0.343}

latency = np.random.lognormal(mean=6.9, sigma=0.35, size=100_000)   # ms
print(np.percentile(latency, [50, 95, 99]).round())   # about [992, 1770, 2240]
print(np.mean((latency > 800) & (latency < 1200)))    # about 0.43`, caption: 'Simulated samples let you read probabilities and percentiles directly.' },
    details: [
      'Capital letters (X) usually name the random variable and lowercase letters (x) a particular value it takes.',
      'A density can be larger than 1; only areas under it are probabilities.',
      'Latency and cost distributions are usually right-skewed with long tails, so the mean is pulled up by rare slow or expensive requests.',
      'A categorical random variable, one draw among many labelled options, describes next-token choice and classifier outputs.',
    ],
    myths: [
      ['"A random variable is a variable that is random in the code."', 'It is a mathematical mapping from uncertain outcomes to numbers with a distribution, not a Python variable.'],
      ['"Density value is probability."', 'For continuous variables, probability is area under the density over an interval.'],
    ],
    recap: ['A random variable maps outcomes to numbers.', 'Discrete variables have a PMF; continuous ones have a PDF where area is probability.', 'The CDF gives P(X ≤ x) and percentiles.'],
    quiz: [
      Q('Which is a continuous random variable?', ['Number of retries', 'Response latency in ms', 'Number of tokens', 'Whether the answer is correct'], 1, 'Latency can take any value in a range; the others are counts or categories.'),
      Q('For a continuous variable, P(X = exactly 3.0) is:', ['The density at 3.0', '0', '1', 'Undefined'], 1, 'Any single exact point has zero area under the density, so its probability is 0.'),
      Q('The CDF at 2,000 ms is 0.97. What does that mean?', ['97% of requests take longer than 2 s', '97% of requests finish within 2 s', 'The average is 2 s', '3% of requests fail'], 1, 'The CDF gives the share at or below a value: F(2000) = P(L ≤ 2000) = 0.97, so 97% finish within 2 seconds.'),
    ],
    refs: ['seeing-theory', 'dlbook-prob', 'openintro-stats', 'd2l-prob'],
  },
  {
    id: 'p2-3-probability-distributions', minutes: 15, level: 'Intermediate',
    summary: 'A probability distribution describes all the values a random variable can take and how likely each is; a handful of standard shapes (Bernoulli, binomial, categorical, uniform, normal) cover most AI uses.',
    keywords: ['distribution', 'bernoulli', 'binomial', 'categorical', 'uniform', 'normal', 'gaussian', 'softmax', 'temperature', 'sampling'],
    goals: ['Recognise common discrete and continuous distributions', 'Match each to a situation in AI systems', 'See softmax output as a categorical distribution', 'Understand how temperature reshapes it'],
    what: 'A **probability distribution** lists the possible values of a random variable and their probabilities (or densities). Standard families have names and parameters: **Bernoulli** (one yes/no trial), **binomial** (number of successes in n trials), **categorical** (one choice among k options), **uniform** (all values in a range equally likely) and **normal** (the bell curve, set by a mean and a standard deviation).',
    why: 'Knowing the shape of a quantity tells you how to model and sample it. Weights are initialised from normal or uniform distributions; a language model\'s output at each step is a categorical distribution over tokens; pass/fail evaluation results follow a binomial. Sampling settings like temperature and top-p work by reshaping that categorical distribution.',
    analogy: 'Distributions are like stencils for randomness. Each stencil has a fixed shape and a few knobs (the parameters). Pick the right stencil and the right knob settings, and you can describe or generate realistic random data.',
    steps: [
      S('Bernoulli and binomial', 'COUNTS', 'One test question answered correctly with probability p = 0.8 is a **Bernoulli** trial. The number correct out of n = 10 independent questions is **binomial**(n=10, p=0.8): most often 8, sometimes 6 or 10.', {
        ents: {
          b1: bars(-200, 0, [{ l: 'wrong', v: 0.2, vl: '0.2', c: 'r' }, { l: 'right', v: 0.8, vl: '0.8', c: 'g' }], { title: 'Bernoulli(0.8)' }),
          b2: bars(120, 0, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => { const c = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1][k]; const v = c * 0.8 ** k * 0.2 ** (10 - k); return { l: String(k), v, vl: v > 0.05 ? v.toFixed(2) : '', c: k === 8 ? 'o' : 'b' }; }), { title: 'Binomial(10, 0.8): number right', bw: 18, gap: 6 }),
        },
      }, { hud: [['Mean', 'n p = 8']] }),
      S('Categorical: one of many', 'CATEGORICAL', 'A **categorical** distribution assigns a probability to each of k labels, summing to 1. A classifier choosing between intents, or a language model choosing the next token from a vocabulary of tens of thousands, outputs one.', {
        ents: {
          b1: null, b2: null,
          lg: mx(-220, 0, [[2.1], [0.3], [1.2], [-0.5]], { title: 'logits', rowLabels: ['refund', 'shipping', 'billing', 'other'] }),
          sm: blk(...xy(-30, 0), { w: 2, d: 2, h: 12, color: 'purple', label: 'softmax', icon: 'spark' }),
          b: bars(200, 0, [{ l: 'refund', v: 0.61, vl: '0.61', c: 'o', hl: 1 }, { l: 'shipping', v: 0.1, vl: '0.10' }, { l: 'billing', v: 0.25, vl: '0.25' }, { l: 'other', v: 0.05, vl: '0.05' }], { title: 'categorical' }),
        },
        links: { a: ln('lg', 'sm'), c: ln('sm', 'b') },
      }, { hud: [['Sum', '1.00']], events: [pk(['a', 'c'], 'exp, normalise', { c: 'token' })] }),
      S('Temperature reshapes it', 'TEMPERATURE', 'Dividing logits by a **temperature** T before softmax changes the shape. T < 1 sharpens it (more deterministic), T > 1 flattens it (more varied). T close to 0 always picks the top option. This is the temperature setting in model APIs.', {
        ents: {
          lg: null, sm: null,
          b: bars(-170, 0, [{ l: 'refund', v: 0.84, vl: '0.84', c: 'o' }, { l: 'shipping', v: 0.02, vl: '0.02' }, { l: 'billing', v: 0.14, vl: '0.14' }, { l: 'other', v: 0.005, vl: '0.00' }], { title: 'T = 0.5 (sharper)', max: 1 }),
          b2: bars(170, 0, [{ l: 'refund', v: 0.43, vl: '0.43', c: 'o' }, { l: 'shipping', v: 0.18, vl: '0.18' }, { l: 'billing', v: 0.28, vl: '0.28' }, { l: 'other', v: 0.12, vl: '0.12' }], { title: 'T = 2 (flatter)', max: 1 }),
        },
      }, { hud: [['T = 1', 'unchanged']] }),
      S('Uniform and normal', 'CONTINUOUS', 'A **uniform** distribution makes every value in a range equally likely, for example random initial weights in [-0.1, 0.1]. A **normal** (Gaussian) distribution is the bell curve set by mean μ and standard deviation σ; sums of many small effects tend toward it, and it is used for weight initialisation and noise.', {
        ents: {
          b: null, b2: null,
          u: plot(-180, 0, { w: 280, h: 220, xr: [-0.2, 0.2], yr: [0, 6], title: 'Uniform(-0.1, 0.1)', items: { a: area([[-0.1, 0], [-0.1, 5], [0.1, 5], [0.1, 0]], { c: 'p' }) } }),
          n: plot(170, 0, { w: 300, h: 220, xr: [-4, 4], yr: [0, 0.45], title: 'Normal(μ=0, σ=1)', items: { a: area(fn(normal(0, 1), -4, 4, 80), { c: 'b' }), c: curve(fn(normal(0, 1), -4, 4, 80), { c: 'b' }), m: vl(0, { c: 'o' }) } }),
        },
      }, { hud: [['Parameters', 'range; μ and σ']] }),
      S('Sampling: drawing from a distribution', 'SAMPLING', 'Generating text samples token by token: at each step the model produces a categorical distribution and one token is drawn from it. **Top-p** (nucleus) sampling keeps only the smallest set of tokens whose probabilities add to p, then renormalises.', {
        ents: {
          u: null, n: null,
          d: bars(-170, 0, [{ l: 'sunny', v: 0.45, vl: '0.45', c: 'g' }, { l: 'warm', v: 0.3, vl: '0.30', c: 'g' }, { l: 'cold', v: 0.15, vl: '0.15', c: 'g' }, { l: 'purple', v: 0.06, vl: '0.06' }, { l: 'tax', v: 0.04, vl: '0.04' }], { title: 'P(next | "The day was")' }),
          c: card(180, 0, 'top-p = 0.9', ['keep: sunny, warm, cold (0.90)', 'drop: purple, tax', 'renormalise, then draw one'], { tone: 'green' }),
        },
      }, { hud: [['Kept tokens', 3]] }),
    ],
    examples: [
      'Setting temperature 0 for a data extraction task (near-deterministic) and 0.8 for brainstorming.',
      'Modelling pass/fail counts on an evaluation set as binomial to put error bars on accuracy.',
      'Initialising layer weights from a normal distribution with a small standard deviation.',
    ],
    code: { lang: 'python', title: 'softmax, temperature and sampling', src: `
import numpy as np

def softmax(z, T=1.0):
    z = np.asarray(z) / T
    e = np.exp(z - z.max())          # subtract max for numerical stability
    return e / e.sum()

logits = [2.1, 0.3, 1.2, -0.5]
for T in (0.5, 1.0, 2.0):
    print(T, softmax(logits, T).round(2))
# 0.5 [0.84 0.02 0.14 0.  ]  1.0 [0.61 0.1  0.25 0.05]  2.0 [0.43 0.18 0.28 0.12]

rng = np.random.default_rng(0)
print(rng.choice(["refund", "shipping", "billing", "other"], p=softmax(logits), size=10))
print(rng.binomial(n=10, p=0.8, size=5))     # five simulated test runs`, caption: 'Temperature divides the logits; sampling draws according to the resulting probabilities.' },
    details: [
      'Providers define temperature ranges and defaults differently; check the API documentation for valid values.',
      'Temperature 0 is close to greedy decoding but may still vary slightly across runs because of floating point and batching effects in serving systems.',
      'Real-world quantities such as latency and token counts are often skewed (log-normal or heavy-tailed), not normal. Check before assuming a bell curve.',
      'The categorical distribution with k = 2 is the Bernoulli distribution; the multinomial counts outcomes over many categorical draws.',
    ],
    myths: [
      ['"Temperature makes the model smarter or dumber."', 'It only reshapes the output distribution. Knowledge stays the same; variety and risk of odd choices change.'],
      ['"Everything is normally distributed."', 'Many AI metrics are bounded, skewed or heavy-tailed. The normal distribution is a common approximation, not a law.'],
    ],
    recap: ['Bernoulli, binomial and categorical describe discrete outcomes.', 'Uniform and normal are the basic continuous shapes.', 'Softmax gives a categorical distribution; temperature and top-p reshape it before sampling.'],
    quiz: [
      Q('Number of correct answers out of 50 independent questions, each right with probability 0.9, follows which distribution?', ['Normal', 'Binomial(50, 0.9)', 'Uniform', 'Categorical'], 1, 'Counting successes in a fixed number of independent yes/no trials is exactly the binomial setup.'),
      Q('What does lowering temperature below 1 do?', ['Flattens the distribution', 'Sharpens it toward the most likely tokens', 'Removes tokens from the vocabulary', 'Changes the model weights'], 1, 'Dividing logits by T < 1 enlarges differences, so softmax concentrates on the top options.'),
      Q('With top-p = 0.9, which tokens are kept?', ['The 90 most likely tokens', 'The smallest set of top tokens whose probabilities sum to at least 0.9', 'Tokens with probability above 0.9', 'All tokens'], 1, 'Nucleus sampling keeps the most likely tokens until their cumulative probability reaches p.'),
    ],
    status: 'evolving',
    refs: ['dlbook-prob', 'seeing-theory', 'd2l-prob', 'scipy-stats'],
  },
  {
    id: 'p2-3-expected-value', minutes: 12, level: 'Beginner',
    summary: 'The expected value is the probability-weighted average of a random variable: the long-run average you would see over many repetitions.',
    keywords: ['expected value', 'expectation', 'mean', 'weighted average', 'linearity', 'cost estimate', 'loss as expectation'],
    goals: ['Compute an expected value from a distribution', 'Use linearity of expectation', 'Estimate expected cost and latency', 'See training loss as an expectation'],
    what: 'The **expected value** E[X] of a random variable is the sum of each possible value times its probability: `E[X] = Σ x × P(X = x)` (an integral for continuous variables). It is the long-run average over many independent repetitions, not necessarily a value X ever takes.',
    why: 'Expected value turns uncertainty into planning numbers: expected cost per request, expected number of retries, expected tokens per answer. Training itself minimises an expected loss over the data distribution. Linearity of expectation makes these estimates easy even for complicated pipelines.',
    analogy: 'If a vending machine pays out 10 coins one time in ten and nothing otherwise, you cannot get 1 coin from it on any single try, but over a thousand tries you average 1 coin per try. That average is the expected value.',
    steps: [
      S('Weighted average of outcomes', 'DEFINITION', 'An agent needs 1 tool call with probability 0.5, 2 with 0.3 and 4 with 0.2. E[calls] = 1 × 0.5 + 2 × 0.3 + 4 × 0.2 = 1.9. No single task uses 1.9 calls, but a thousand tasks use about 1,900.', {
        ents: {
          b: bars(-150, 0, [{ l: '1 call', v: 0.5, vl: '0.5' }, { l: '2 calls', v: 0.3, vl: '0.3' }, { l: '4 calls', v: 0.2, vl: '0.2' }], { title: 'P(calls)' }),
          c: card(170, 0, 'E[calls]', ['1 x 0.5 = 0.5', '2 x 0.3 = 0.6', '4 x 0.2 = 0.8', { t: 'sum = 1.9', b: 1, c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['E[calls]', 1.9]] }),
      S('The long-run average converges', 'CONVERGENCE', 'Simulate many tasks and track the running average of calls. It wanders at first, then settles near 1.9: the law of large numbers again.', {
        ents: {
          b: null, c: null,
          p: plot(0, 0, { w: 460, h: 250, xr: [0, 500], yr: [1, 3], title: 'running average of calls', xl: 'tasks', items: { h: hl(1.9, { c: 'o' }), c: curve((() => { const r = rng(17); let s = 0; const out = []; for (let i = 1; i <= 500; i++) { const u = r(); s += u < 0.5 ? 1 : u < 0.8 ? 2 : 4; if (i < 40 || i % 5 === 0) out.push([i, Math.round((s / i) * 1000) / 1000]); } return out; })(), { c: 'b' }), l: label([420, 2.05], 'E = 1.9', { c: 'o' }) } }),
        },
      }, { hud: [['After 500 tasks', '≈ 1.9']] }),
      S('Linearity: expectations add', 'LINEARITY', 'E[X + Y] = E[X] + E[Y] and E[aX] = a E[X], always, even when X and Y are dependent. Expected cost of a request = expected input cost + expected output cost + expected retrieval cost.', {
        ents: {
          p: null,
          t: tbl(-120, 0, ['component', 'expected cost'], [['input tokens', '$0.0021'], ['output tokens', '$0.0048'], ['embedding query', '$0.00002'], ['retries (E = 0.05 x call)', '$0.0003'], ['total', '$0.0072']], { title: 'per request', hl: { 4: 'o' } }),
          c: card(210, 0, 'monthly estimate', ['E[cost] x requests', '$0.0072 x 2,000,000', { t: '≈ $14,400', b: 1, c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['Monthly', '≈ $14.4k']] }),
      S('The mean hides the tail', 'LIMITS', 'Expected value says nothing about spread. Two services can both average 1 second, one always near 1 s, the other usually about 0.6 s with occasional 6 s stalls. Users feel the tail, so pair the mean with percentiles.', {
        ents: {
          t: null, c: null,
          a: plot(-170, 0, { w: 280, h: 210, xr: [0, 10], yr: [0, 1.4], title: 'service A: mean 1 s', xl: 's', items: { c: area(fn(normal(1, 0.3), 0, 10, 100), { c: 'g' }) } }),
          b: plot(170, 0, { w: 280, h: 210, xr: [0, 10], yr: [0, 1.4], title: 'service B: mean 1 s', xl: 's', items: { c: area(fn(x => 0.92 * normal(0.57, 0.25)(x) + 0.08 * normal(6, 0.5)(x), 0, 10, 160), { c: 'r' }), l: label([6, 0.25], 'rare 6 s stalls', { c: 'r' }) } }),
        },
      }, { hud: [['Same mean', 'different experience']] }),
      S('Training minimises an expectation', 'LOSS', 'The loss a model minimises is an expected value: the average loss over examples drawn from the data distribution. A mini-batch average is an estimate of that expectation, which is why it is noisy and why more data makes it more reliable.', {
        ents: {
          a: null, b: null,
          f: card(0, 0, 'expected loss', ['L(w) = E over data [ loss(model_w(x), y) ]', '≈ (1/B) Σ loss over a mini-batch of B examples', 'bigger B: less noisy estimate'], { tone: 'paper' }),
        },
      }, { hud: [['Estimate', 'mini-batch mean']] }),
    ],
    examples: [
      'Forecasting monthly model spend from expected tokens per request and traffic.',
      'Estimating the expected number of attempts for a step that succeeds 80% of the time per attempt: 1 / 0.8 = 1.25.',
      'Comparing two prompts by expected score over an evaluation set, with error bars from its spread.',
    ],
    code: { lang: 'python', title: 'expected value exactly and by simulation', src: `
import numpy as np

values = np.array([1, 2, 4])
probs = np.array([0.5, 0.3, 0.2])
print(values @ probs)                         # exact: 1.9

rng = np.random.default_rng(0)
samples = rng.choice(values, p=probs, size=100_000)
print(samples.mean())                         # about 1.9

# linearity: expected request cost
in_tok, out_tok = 700, 320                    # expected tokens per request
price_in, price_out = 3e-6, 15e-6             # illustrative prices per token
print(in_tok * price_in + out_tok * price_out)   # 0.0069`, caption: 'Prices here are illustrative; use your provider\'s current price list.' },
    details: [
      'For a continuous variable, E[X] = ∫ x p(x) dx, the balance point of the density.',
      'E[f(X)] is generally not f(E[X]). The expected square of latency is not the square of expected latency.',
      'The expected number of trials until the first success, when each trial succeeds with probability p, is 1/p.',
      'Heavy-tailed variables can have an enormous or even undefined mean; medians and percentiles are more robust summaries.',
    ],
    myths: [
      ['"The expected value is the most likely value."', 'It is the long-run average. It may not even be a possible value (1.9 tool calls).'],
      ['"Linearity only works for independent variables."', 'Expectations add for any random variables. Independence matters for variances and products, not sums of means.'],
    ],
    recap: ['E[X] = Σ value × probability, the long-run average.', 'Expectations add and scale linearly.', 'The mean hides the tail; training minimises an expected loss.'],
    quiz: [
      Q('A step costs $0.01 and succeeds 50% of the time; you retry until success. Expected cost?', ['$0.01', '$0.02', '$0.005', '$0.05'], 1, 'Expected attempts = 1 / 0.5 = 2, so expected cost = 2 × $0.01 = $0.02.'),
      Q('E[X] = 3 and E[Y] = 5, and X and Y are dependent. What is E[X + Y]?', ['8', 'Cannot be known', '15', '2'], 0, 'Linearity of expectation holds regardless of dependence: 3 + 5 = 8.'),
      Q('Why report p95 latency alongside the mean?', ['The mean is always wrong', 'The mean says nothing about how bad the slow tail is', 'Percentiles are cheaper to compute', 'p95 equals the mean'], 1, 'Two services with the same mean can have very different tails, which users feel.'),
    ],
    refs: ['seeing-theory', 'dlbook-prob', 'openintro-stats'],
  },
  {
    id: 'p2-3-variance', minutes: 12, level: 'Beginner',
    summary: 'Variance measures how far a random variable typically strays from its expected value; it is the average squared deviation from the mean.',
    keywords: ['variance', 'standard deviation', 'spread', 'squared deviation', 'independence', 'averaging', 'noise', 'stability'],
    goals: ['Compute variance from a distribution', 'Relate variance and standard deviation', 'Use how variance adds and shrinks with averaging', 'Recognise variance in model outputs and evaluation'],
    what: 'The **variance** of a random variable X is `Var(X) = E[(X - E[X])²]`, the expected squared distance from the mean. Its square root is the **standard deviation** σ, which is in the same units as X. Low variance means values cluster tightly around the mean; high variance means they spread widely.',
    why: 'Variance quantifies unreliability. A prompt with good average quality but high variance surprises users. Evaluation scores on small test sets have high variance, so differences may be noise. Averaging repeated measurements reduces variance, which is the basis for error bars, ensembling and mini-batch gradient estimates.',
    analogy: 'Two archers both centre their arrows on the bullseye on average. One groups every arrow within a hand\'s width; the other scatters them across the whole target. Same mean, very different variance.',
    steps: [
      S('Same mean, different spread', 'SPREAD', 'Two prompts both average a quality score of 7 out of 10. Prompt A scores between 6 and 8; prompt B scores anywhere from 2 to 10. Their means match; their variances do not.', {
        ents: {
          a: plot(-170, 0, { w: 280, h: 220, xr: [0, 10], yr: [0, 0.75], title: 'prompt A', xl: 'score', items: { c: area(fn(normal(7, 0.6), 0, 10, 100), { c: 'g' }), m: vl(7, { c: 'k' }) } }),
          b: plot(170, 0, { w: 280, h: 220, xr: [0, 10], yr: [0, 0.75], title: 'prompt B', xl: 'score', items: { c: area(fn(normal(7, 2.0), 0, 10, 100), { c: 'r' }), m: vl(7, { c: 'k' }) } }),
        },
      }, { hud: [['σ(A)', 0.6], ['σ(B)', 2.0, 'warn']] }),
      S('Compute it', 'FORMULA', 'For tool calls of 1, 2 or 4 with probabilities 0.5, 0.3, 0.2 and mean 1.9: squared deviations are 0.81, 0.01 and 4.41. Weighted: 0.81 × 0.5 + 0.01 × 0.3 + 4.41 × 0.2 = 1.29. The standard deviation is √1.29 ≈ 1.14 calls.', {
        ents: {
          a: null, b: null,
          t: tbl(-120, 0, ['x', 'P', '(x - 1.9)²', 'weighted'], [['1', '0.5', '0.81', '0.405'], ['2', '0.3', '0.01', '0.003'], ['4', '0.2', '4.41', '0.882'], ['', '', 'Var =', '1.290']], { title: 'variance of tool calls', hl: { 3: 'o' } }),
          c: card(210, 0, 'standard deviation', ['σ = √1.29', { t: '≈ 1.14 calls', b: 1, c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['Var', 1.29], ['σ', 1.14]] }),
      S('Averaging shrinks variance', 'AVERAGING', 'The average of n independent measurements has variance Var / n, so its standard deviation shrinks like 1 / √n. Scoring each prompt 4 times and averaging halves the noise; 100 times cuts it to a tenth.', {
        ents: {
          t: null, c: null,
          p: plot(0, 0, { w: 460, h: 250, xr: [3, 11], yr: [0, 1.5], title: 'distribution of the average of n scores (prompt B)', xl: 'average score', items: { n1: curve(fn(normal(7, 2), 3, 11, 100), { c: 'r' }), n4: curve(fn(normal(7, 1), 3, 11, 100), { c: 'o' }), n25: area(fn(normal(7, 0.4), 3, 11, 120), { c: 'g' }), a: label([9.6, 0.2], 'n = 1', { c: 'r' }), b: label([8.6, 0.42], 'n = 4', { c: 'o' }), c: label([7.9, 1.0], 'n = 25', { c: 'g' }) } }),
        },
      }, { hud: [['σ of average', 'σ / √n']] }),
      S('Variances add for independent parts', 'SUMS', 'For independent X and Y, Var(X + Y) = Var(X) + Var(Y). Standard deviations do not add; they combine as the square root of the sum of squares. End-to-end latency spread grows slower than the sum of each stage\'s spread.', {
        ents: {
          p: null,
          s1: blk(...xy(-250, 0), { w: 1.8, d: 1.8, h: 12, color: 'blue', label: 'retrieve σ=80ms' }),
          s2: blk(...xy(-40, 0), { w: 1.8, d: 1.8, h: 12, color: 'purple', label: 'generate σ=300ms' }),
          s3: blk(...xy(170, 0), { w: 1.8, d: 1.8, h: 12, color: 'green', label: 'post-process σ=20ms' }),
          c: card(0, -150, 'total spread', ['σ = √(80² + 300² + 20²)', { t: '≈ 311 ms (not 400)', b: 1, c: 'o' }], { tone: 'amber' }),
        },
        links: { a: ln('s1', 's2'), b: ln('s2', 's3') },
      }, { hud: [['Total σ', '≈ 311 ms']], events: [pk(['a', 'b'], 'request', { c: 'request' })] }),
      S('Variance in AI work', 'IN PRACTICE', 'Variance shows up as run-to-run differences in sampled outputs, noisy evaluation scores, unstable training losses and gradient noise. The standard responses: more samples, averaging, lower temperature where consistency matters, and confidence intervals on metrics.', {
        ents: {
          s1: null, s2: null, s3: null, c: null,
          t: tbl(0, 0, ['source of variance', 'typical response'], [['sampling temperature', 'lower T, or sample several and pick'], ['small eval set', 'more examples, report intervals'], ['mini-batch gradients', 'larger batches, momentum'], ['random seeds in training', 'repeat runs, report mean and spread']], { title: 'managing variance' }),
        },
      }, { hud: [['Key fact', 'σ shrinks with √n']] }),
    ],
    examples: [
      'Running each evaluation question three times at temperature 0.7 and reporting the mean and standard deviation.',
      'Comparing two models only when the score difference is larger than the noise from evaluation set size.',
      'Reducing gradient variance with a larger batch or gradient accumulation during fine-tuning.',
    ],
    code: { lang: 'python', title: 'variance and averaging', src: `
import numpy as np

x, p = np.array([1, 2, 4]), np.array([0.5, 0.3, 0.2])
mean = x @ p
var = ((x - mean) ** 2) @ p
print(mean, var, np.sqrt(var))            # 1.9 1.29 1.136

rng = np.random.default_rng(0)
scores = rng.normal(7, 2, size=(10_000, 25))   # 25 noisy scores per trial
print(scores[:, 0].std(), scores.mean(axis=1).std())   # about 2.0 and 0.4

print(np.sqrt(80**2 + 300**2 + 20**2))   # 311.1, combined latency spread`, caption: 'Averaging 25 independent scores cuts the standard deviation by a factor of 5.' },
    details: [
      'Variance is in squared units (ms²), which is why the standard deviation is usually reported.',
      'Sample variance from data divides by n - 1 instead of n to avoid underestimating the population variance (Bessel\'s correction).',
      'The 1/√n rule assumes independence. Correlated measurements, such as the same question asked repeatedly with the same seed, reduce variance less.',
      'In machine learning, "variance" also names one side of the bias-variance trade-off: how much a model changes with different training data. That idea is covered in Phase 4.',
    ],
    myths: [
      ['"Same average, same quality."', 'Users experience individual outputs. A high-variance system with a good average still produces many bad answers.'],
      ['"Standard deviations of independent parts add up."', 'Variances add. Standard deviations combine as the square root of the sum of their squares.'],
    ],
    recap: ['Var(X) = E[(X - mean)²]; σ is its square root.', 'Averaging n independent values divides variance by n.', 'Independent variances add; standard deviations do not.'],
    quiz: [
      Q('A score has standard deviation 2. What is the standard deviation of the average of 16 independent scores?', ['2', '0.5', '0.125', '32'], 1, 'The standard deviation of an average is σ / √n = 2 / 4 = 0.5.'),
      Q('Two independent stages have standard deviations 3 ms and 4 ms. What is the standard deviation of their total?', ['7 ms', '5 ms', '12 ms', '1 ms'], 1, 'Variances add: 9 + 16 = 25, and √25 = 5 ms.'),
      Q('Which setting most directly reduces run-to-run variance of a model\'s outputs?', ['Higher temperature', 'Lower temperature', 'Longer prompts', 'More tools'], 1, 'Lower temperature concentrates sampling on the most likely tokens, making outputs more consistent.'),
    ],
    refs: ['seeing-theory', 'openintro-stats', 'dlbook-prob'],
  },
];
