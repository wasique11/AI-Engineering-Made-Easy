// Phase 2, section 4: Statistics
import { Q, S, area, ball, bars, blk, bot, card, cld, cluster, curve, db, doc, fn, frame, gauss, gpu, heat, hl, label, laptop, line, ln, lock, meter, mx, net, note, par, phone, pk, plot, pt, pts, pulse, que, rect, rng, set, shield, srv, stk, tbl, toks, txt, usr, vec, vl, wait, wall, xy } from '../../engine/kit.js';

const normal = (m, s) => x => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const r2 = v => Math.round(v * 100) / 100;
const R = rng(23);
const LAT = [0.42, 0.45, 0.48, 0.5, 0.51, 0.53, 0.55, 0.58, 0.61, 0.66, 0.72, 4.8];   // seconds, one slow outlier
const scatter = (n, rho, seed) => { const r = rng(seed); return Array.from({ length: n }, () => { const a = gauss(r), b = gauss(r); return [r2(a), r2(rho * a + Math.sqrt(1 - rho * rho) * b)]; }); };

export default [
  {
    id: 'p2-4-mean-median-and-mode', minutes: 12, level: 'Beginner',
    summary: 'Mean, median and mode summarise the centre of a dataset in different ways; the median resists outliers, which matters for skewed data like latency.',
    keywords: ['mean', 'median', 'mode', 'average', 'central tendency', 'outlier', 'skew', 'percentile', 'robust'],
    goals: ['Compute mean, median and mode', 'See how an outlier moves the mean but not the median', 'Choose the right summary for skewed data', 'Report centre together with spread'],
    what: 'The **mean** is the sum of values divided by their count. The **median** is the middle value once the data is sorted (the 50th percentile). The **mode** is the most frequent value. All three describe the "centre" of a dataset, but they react differently to extreme values and skewed shapes.',
    why: 'AI dashboards are full of averages: latency, tokens per request, scores, cost. Latency and cost are usually skewed by a few slow or expensive requests, so the mean can mislead. Choosing the right summary avoids wrong conclusions, such as believing a service got slower when only one request did.',
    analogy: 'Ten people are in a café and a billionaire walks in. The mean wealth in the room jumps to billions; the median barely moves. The median describes the typical person, the mean describes the total shared out evenly.',
    steps: [
      S('Twelve latencies', 'DATA', 'Twelve requests took between 0.42 and 0.72 seconds, except one that took 4.8 seconds while the model provider was slow.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 200, xr: [0, 5.2], yr: [-0.5, 1], title: 'latency of 12 requests (s)', xl: 'seconds', ticks: true, gy: 5, items: { d: pts(LAT.map(v => [v, 0, v > 2 ? 'r' : 'b']), { r: 6 }) } }),
        },
      }, { hud: [['Requests', 12]] }),
      S('Mean: the balance point', 'MEAN', 'Add all values and divide by 12: 11.81 / 12 ≈ 0.98 seconds. The single 4.8 s request drags the mean above every other request. No typical user waited 0.98 s.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 200, xr: [0, 5.2], yr: [-0.5, 1], title: 'latency of 12 requests (s)', xl: 'seconds', gy: 5, items: { d: pts(LAT.map(v => [v, 0, v > 2 ? 'r' : 'b']), { r: 6 }), m: vl(0.98, { c: 'o', dash: '' }), l: label([1.05, 0.7], 'mean 0.98', { c: 'o', anchor: 'start' }) } }),
        },
      }, { hud: [['Mean', '0.98 s', 'warn']] }),
      S('Median: the middle value', 'MEDIAN', 'Sort the 12 values; the median is the average of the 6th and 7th: (0.53 + 0.55) / 2 = 0.54 s. Replacing 4.8 with 48 would not change it at all. The median is **robust** to outliers.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 200, xr: [0, 5.2], yr: [-0.5, 1], title: 'latency of 12 requests (s)', xl: 'seconds', gy: 5, items: { d: pts(LAT.map(v => [v, 0, v > 2 ? 'r' : 'b']), { r: 6 }), m: vl(0.98, { c: 'o', dash: '' }), md: vl(0.54, { c: 'g', dash: '' }), l: label([1.05, 0.7], 'mean 0.98', { c: 'o', anchor: 'start' }), l2: label([0.5, 0.85], 'median 0.54', { c: 'g', anchor: 'end' }) } }),
        },
      }, { hud: [['Median', '0.54 s', 'good']] }),
      S('Mode: the most common value', 'MODE', 'The mode suits categories and discrete counts. Of 500 user feedback labels, "helpful" is the mode. For continuous data such as latency, exact repeats are rare, so the mode is read from the peak of a histogram instead.', {
        ents: {
          p: null,
          b: bars(0, 0, [{ l: 'helpful', v: 310, vl: '310', c: 'g', hl: 1 }, { l: 'partly', v: 120, vl: '120' }, { l: 'wrong', v: 50, vl: '50' }, { l: 'refused', v: 20, vl: '20' }], { title: 'feedback labels (mode = helpful)' }),
        },
      }, { hud: [['Mode', 'helpful']] }),
      S('Skew decides which to use', 'SKEW', 'In symmetric data, mean, median and mode coincide. In right-skewed data (a long tail of large values) the mean sits right of the median. Latency, cost and token counts are right-skewed, so report the median and high percentiles such as p95.', {
        ents: {
          b: null,
          p: plot(0, 0, { w: 480, h: 250, xr: [0, 6], yr: [0, 0.65], title: 'right-skewed distribution', xl: 'value', items: { a: area(fn(x => (x <= 0 ? 0 : Math.exp(-((Math.log(x) - 0.3) ** 2) / (2 * 0.6 * 0.6)) / (x * 0.6 * Math.sqrt(2 * Math.PI))), 0.01, 6, 120), { c: 'b' }), mo: vl(0.94, { c: 'p' }), md: vl(1.35, { c: 'g' }), mn: vl(1.62, { c: 'o' }), la: label([0.9, 0.6], 'mode', { c: 'p', anchor: 'end' }), lb: label([1.4, 0.55], 'median', { c: 'g', anchor: 'start' }), lc: label([1.7, 0.48], 'mean', { c: 'o', anchor: 'start' }) } }),
        },
      }, { hud: [['Order', 'mode < median < mean']] }),
    ],
    examples: [
      'Reporting median and p95 latency on a dashboard instead of a single average.',
      'Using the median tokens per answer to set a sensible default `max_tokens`, and a high percentile to check truncation risk.',
      'The mode of predicted labels on unlabeled traffic reveals which intent the classifier favours.',
    ],
    code: { lang: 'python', title: 'centre of skewed data', src: `
import statistics as st

lat = [0.42, 0.45, 0.48, 0.5, 0.51, 0.53, 0.55, 0.58, 0.61, 0.66, 0.72, 4.8]
print(round(st.mean(lat), 2))     # 0.98
print(st.median(lat))             # 0.54
labels = ["helpful"] * 310 + ["partly"] * 120 + ["wrong"] * 50 + ["refused"] * 20
print(st.mode(labels))            # helpful

import numpy as np
print(np.percentile(lat, [50, 95]))   # median and p95`, caption: 'One slow request nearly doubles the mean; the median stays at the typical value.' },
    details: [
      'A trimmed mean drops a small percentage of extreme values from each end before averaging, a compromise between mean and median.',
      'Means are still useful for totals: total cost = mean cost × number of requests. Medians cannot be added up this way.',
      'Averages of averages mislead when groups differ in size. Weight by group size, or compute from the raw data.',
      'Percentiles from monitoring tools are often approximations computed from histograms or sketches.',
    ],
    myths: [
      ['"The average is the typical value."', 'In skewed data, the mean can be far from what most cases look like. The median is closer to typical.'],
      ['"Outliers should always be removed."', 'Slow requests are real user experiences. Summarise them with percentiles rather than deleting them.'],
    ],
    recap: ['Mean: sum / count, pulled by outliers.', 'Median: middle value, robust. Mode: most frequent.', 'For skewed data, report median and high percentiles.'],
    quiz: [
      Q('Token counts: 100, 120, 110, 130, 5,000. Which summary best describes a typical answer?', ['Mean', 'Median', 'Maximum', 'Sum'], 1, 'The median (120) ignores the single extreme value; the mean (1,092) is dominated by it.'),
      Q('In a right-skewed distribution, how do mean and median usually compare?', ['Mean < median', 'Mean > median', 'They are equal', 'No relation'], 1, 'The long right tail pulls the mean upward past the median.'),
      Q('Which summary suits "most common user intent"?', ['Mean', 'Median', 'Mode', 'Standard deviation'], 2, 'Intents are categories, and the mode is the most frequent category.'),
    ],
    refs: ['openintro-stats', 'nist-handbook', 'seeing-theory'],
  },
  {
    id: 'p2-4-variance-and-standard-deviation', minutes: 12, level: 'Beginner',
    summary: 'For a dataset, variance and standard deviation measure how spread out the values are around their mean; they are the main tools for describing consistency and setting thresholds.',
    keywords: ['sample variance', 'standard deviation', 'spread', 'bessel correction', 'z-score', 'iqr', 'outlier detection', 'consistency'],
    goals: ['Compute sample variance and standard deviation from data', 'Explain the n - 1 divisor', 'Standardise values with z-scores', 'Use spread to flag unusual values'],
    what: 'For data x1 to xn with mean x̄, the **sample variance** is `s² = Σ (xi - x̄)² / (n - 1)` and the **standard deviation** is `s = √s²`, in the same units as the data. A **z-score** `(x - x̄) / s` says how many standard deviations a value lies from the mean.',
    why: 'Spread tells you how consistent something is: response length, evaluation scores across runs, daily token usage. Z-scores and spread-based thresholds are a simple, effective way to flag anomalies such as a sudden spike in cost or a drop in retrieval scores. Feature standardisation before training also uses the mean and standard deviation.',
    analogy: 'Two bus routes both average 20 minutes. On one, the bus always takes 19 to 21 minutes; on the other, anything from 5 to 40. The standard deviation is the number that tells commuters which route they can plan around.',
    steps: [
      S('Deviations from the mean', 'DEVIATIONS', 'Daily evaluation scores: 78, 82, 80, 76, 84. The mean is 80. Each day\'s deviation is its distance from 80: -2, +2, 0, -4, +4. Deviations always sum to zero, so we square them before averaging.', {
        ents: {
          p: plot(-60, 0, { w: 420, h: 240, xr: [0.5, 5.5], yr: [72, 88], title: 'daily score', xl: 'day', items: { m: hl(80, { c: 'o', dash: '' }), d: pts([[1, 78, 'b'], [2, 82, 'b'], [3, 80, 'b'], [4, 76, 'b'], [5, 84, 'b']], { r: 5 }), l1: line([1, 80], [1, 78], { c: 'p', w: 2.5 }), l2: line([2, 80], [2, 82], { c: 'p', w: 2.5 }), l4: line([4, 80], [4, 76], { c: 'p', w: 2.5 }), l5: line([5, 80], [5, 84], { c: 'p', w: 2.5 }) } }),
          t: tbl(250, 0, ['x', 'x - 80', 'squared'], [['78', '-2', '4'], ['82', '+2', '4'], ['80', '0', '0'], ['76', '-4', '16'], ['84', '+4', '16']], { title: 'deviations' }),
        },
      }, { hud: [['Mean', 80]] }),
      S('Average the squares, take the root', 'FORMULA', 'Sum of squares = 40. Divide by n - 1 = 4 to get the sample variance 10, then take the square root: s ≈ 3.16 points. Most days fall within about one standard deviation of the mean.', {
        ents: {
          t: null,
          p: plot(-60, 0, { w: 420, h: 240, xr: [0.5, 5.5], yr: [72, 88], title: 'mean ± 1 standard deviation', xl: 'day', items: { b: rect([0.5, 76.84], [5.5, 83.16], { c: 'o', fo: 0.15 }), m: hl(80, { c: 'o', dash: '' }), d: pts([[1, 78, 'b'], [2, 82, 'b'], [3, 80, 'b'], [4, 76, 'b'], [5, 84, 'b']], { r: 5 }) } }),
          c: card(250, 0, 'sample statistics', ['sum of squares = 40', 's² = 40 / (5 - 1) = 10', { t: 's = √10 ≈ 3.16', b: 1, c: 'o' }], { tone: 'amber' }),
        },
      }, { hud: [['s', 3.16]] }),
      S('Why n - 1?', 'BESSEL', 'Deviations are measured from the sample mean, which is itself fitted to the data, so they come out slightly too small. Dividing by n - 1 instead of n corrects this bias. For large n the difference vanishes. NumPy\'s `std` uses n by default; pass `ddof=1` for the sample version.', {
        ents: {
          p: null, c: null,
          b: bars(-120, 0, [{ l: 'divide by n', v: 8, vl: '8.0' }, { l: 'divide by n - 1', v: 10, vl: '10.0', c: 'g' }], { title: 'variance estimate (n = 5)' }),
          k: card(190, 0, 'in code', ['np.var(x)          -> 8.0', 'np.var(x, ddof=1)  -> 10.0', 'statistics.variance -> 10.0'], { tone: 'paper' }),
        },
      }, { hud: [['ddof', '1 for samples']] }),
      S('Z-scores flag the unusual', 'Z-SCORE', 'Over 30 days, daily model spend averaged $410 with s = $35. Today it is $540: z = (540 - 410) / 35 ≈ 3.7. Values beyond about 3 standard deviations are rare in roughly normal data, so this deserves an alert.', {
        ents: {
          b: null, k: null,
          p: plot(0, 0, { w: 480, h: 250, xr: [0, 31], yr: [300, 580], title: 'daily spend ($)', xl: 'day', items: { band: rect([0, 305], [31, 515], { c: 'g', fo: 0.12 }), m: hl(410, { c: 'g', dash: '' }), c: curve(Array.from({ length: 30 }, (_, i) => [i + 1, r2(410 + 35 * gauss(R))]), { c: 'b' }), x: pt([31, 540], { c: 'r', l: 'z = 3.7', anchor: 'end', lx: -8 }), l: label([3, 525], 'mean ± 3s', { c: 'g', anchor: 'start' }) } }),
        },
      }, { hud: [['Today', '$540'], ['z', '3.7', 'bad']] }),
      S('When outliers distort s', 'ROBUST SPREAD', 'Like the mean, the standard deviation is pulled by extreme values. For skewed data the **interquartile range** (IQR, the spread of the middle 50%) is more robust. A common rule flags values beyond 1.5 × IQR outside the quartiles, the rule behind box plot whiskers.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 200, xr: [0, 5.2], yr: [-1, 1], title: 'latencies with quartiles', xl: 'seconds', gy: 5, items: { box: rect([0.495, -0.35], [0.625, 0.35], { c: 'b', fo: 0.35 }), md: vl(0.54, { c: 'g', dash: '' }), w1: line([0.42, 0], [0.495, 0], { c: 'k' }), w2: line([0.625, 0], [0.72, 0], { c: 'k' }), d: pts(LAT.map(v => [v, 0.6, v > 2 ? 'r' : 'b']), { r: 4.5 }), l: label([4.8, 0.2], 'outlier', { c: 'r' }) } }),
          c: card(0, -150, 'IQR rule', ['Q1 = 0.495, Q3 = 0.623, IQR = 0.128', 'flag if > Q3 + 1.5 x IQR = 0.81 s'], { tone: 'paper' }),
        },
      }, { hud: [['Flagged', '1 request']] }),
    ],
    examples: [
      'Alerting when daily token usage is more than three standard deviations above its 30-day mean.',
      'Standardising numeric features (subtract mean, divide by standard deviation) before training a linear model.',
      'Reporting evaluation results as mean ± standard deviation across five runs with different seeds.',
    ],
    code: { lang: 'python', title: 'spread and anomaly flags', src: `
import numpy as np

scores = np.array([78, 82, 80, 76, 84])
print(scores.mean(), scores.var(ddof=1), scores.std(ddof=1))   # 80.0 10.0 3.16

spend = np.random.default_rng(1).normal(410, 35, size=30)
today = 540
z = (today - spend.mean()) / spend.std(ddof=1)
print(round(z, 1), "ALERT" if abs(z) > 3 else "ok")

lat = np.array([0.42, 0.45, 0.48, 0.5, 0.51, 0.53, 0.55, 0.58, 0.61, 0.66, 0.72, 4.8])
q1, q3 = np.percentile(lat, [25, 75])
print(lat[lat > q3 + 1.5 * (q3 - q1)])                       # [4.8]`, caption: 'Use ddof=1 for sample statistics; use IQR when data is skewed.' },
    details: [
      'About 68%, 95% and 99.7% of values fall within 1, 2 and 3 standard deviations of the mean, but only for roughly normal data.',
      'Z-score alerts work best on metrics with stable behaviour. Strong daily or weekly patterns need seasonal baselines.',
      'The coefficient of variation (s divided by the mean) compares spread across metrics with different scales.',
      'Rolling windows (for example, the last 7 or 30 days) keep the baseline current as usage grows.',
    ],
    myths: [
      ['"Three standard deviations always means a real anomaly."', 'With heavy tails or many metrics checked at once, large z-scores happen by chance. Tune thresholds on history.'],
      ['"Standard deviation is the average distance from the mean."', 'It is the square root of the average squared distance, which weights large deviations more heavily.'],
    ],
    recap: ['s² = Σ(x - mean)² / (n - 1); s is its square root.', 'Z-scores express distance from the mean in standard deviations.', 'Use IQR-based rules when data is skewed.'],
    quiz: [
      Q('Data 2, 4, 6. What is the sample variance?', ['2.67', '4', '2', '8'], 1, 'Mean 4, squared deviations 4, 0, 4, sum 8, divided by n - 1 = 2 gives 4.'),
      Q('A metric has mean 200 and standard deviation 20. Today it is 150. What is the z-score?', ['-2.5', '2.5', '-50', '0.75'], 0, '(150 - 200) / 20 = -2.5, so it is 2.5 standard deviations below the mean.'),
      Q('Why prefer the IQR for latency data?', ['It is faster to compute', 'It is not dragged around by a few extreme values', 'It is always smaller', 'It equals the mean'], 1, 'The IQR depends only on the middle half of the data, so tail outliers barely affect it.'),
    ],
    refs: ['openintro-stats', 'nist-handbook', 'scipy-stats'],
  },
  {
    id: 'p2-4-correlation-and-covariance', minutes: 13, level: 'Beginner',
    summary: 'Covariance and correlation measure whether two variables move together; correlation rescales it to between -1 and 1, but neither proves that one causes the other.',
    keywords: ['covariance', 'correlation', 'pearson', 'spearman', 'scatter plot', 'linear relationship', 'causation', 'confounder'],
    goals: ['Read scatter plots for positive, negative and no correlation', 'Compute and interpret Pearson correlation', 'Know when to use rank correlation', 'Avoid confusing correlation with causation'],
    what: '**Covariance** measures how two variables vary together: positive if they tend to rise together, negative if one rises as the other falls. Its size depends on units, so we usually use the **correlation coefficient** r (Pearson), which divides covariance by both standard deviations and always lies between -1 and +1.',
    why: 'Engineers constantly ask whether two things are related: does longer context reduce answer quality, do retrieval scores predict user ratings, does an automated judge agree with human graders? Correlation answers "how strongly do these move together" in one number, and also how much an automatic metric can be trusted as a stand-in for human judgment.',
    analogy: 'Ice cream sales and sunburns rise and fall together, strongly correlated. Ice cream does not cause sunburn; sunny weather drives both. Correlation spots the pattern; it cannot tell you why.',
    steps: [
      S('Patterns in scatter plots', 'SCATTER', 'Each dot is one item with two measurements. A cloud sloping up shows positive correlation, sloping down negative, and a shapeless blob shows little or no linear correlation.', {
        ents: {
          a: plot(-260, 0, { w: 190, h: 190, xr: [-3, 3], yr: [-3, 3], title: 'r = +0.9', ticks: false, items: { d: pts(scatter(60, 0.9, 3).map(([x, y]) => [x, y, 'g']), { r: 2.8 }) } }),
          b: plot(0, 0, { w: 190, h: 190, xr: [-3, 3], yr: [-3, 3], title: 'r = 0', ticks: false, items: { d: pts(scatter(60, 0, 5).map(([x, y]) => [x, y, 's']), { r: 2.8 }) } }),
          c: plot(260, 0, { w: 190, h: 190, xr: [-3, 3], yr: [-3, 3], title: 'r = -0.7', ticks: false, items: { d: pts(scatter(60, -0.7, 7).map(([x, y]) => [x, y, 'r']), { r: 2.8 }) } }),
        },
      }, { hud: [['Range of r', '-1 to +1']] }),
      S('Covariance: products of deviations', 'COVARIANCE', 'For each item, multiply its deviation from the mean in x by its deviation in y. Points in the upper-right and lower-left quadrants give positive products; the others give negative ones. Covariance is the average product.', {
        ents: {
          a: null, c: null,
          b: plot(-90, 0, { w: 320, h: 280, xr: [-3, 3], yr: [-3, 3], title: 'quadrants around the means', items: { q1: rect([0, 0], [3, 3], { c: 'g', fo: 0.12 }), q3: rect([-3, -3], [0, 0], { c: 'g', fo: 0.12 }), q2: rect([-3, 0], [0, 3], { c: 'r', fo: 0.1 }), q4: rect([0, -3], [3, 0], { c: 'r', fo: 0.1 }), d: pts(scatter(60, 0.7, 9).filter(([x, y]) => Math.abs(x) < 2.9 && Math.abs(y) < 2.9).map(([x, y]) => [x, y, x * y > 0 ? 'g' : 'r']), { r: 3.2 }) } }),
          k: card(230, 0, 'covariance', ['cov = Σ (x - x̄)(y - ȳ) / (n - 1)', 'green: product > 0', 'red: product < 0', 'more green -> positive'], { tone: 'paper' }),
        },
      }, { hud: [['Sign', 'positive']] }),
      S('Correlation: unit-free strength', 'PEARSON', '`r = cov(x, y) / (sx sy)`. Dividing by both standard deviations removes units, so r is comparable across any pair of variables. r = 1 means a perfect increasing straight line; r near 0 means no straight-line relationship.', {
        ents: {
          b: null, k: null,
          p: plot(-90, 0, { w: 330, h: 270, xr: [0, 10], yr: [0, 10], title: 'LLM judge vs human score', xl: 'human', yl: 'judge', items: { d: pts(Array.from({ length: 40 }, () => { const h = 1 + 8 * R(); return [r2(h), r2(Math.min(9.8, Math.max(0.2, h + gauss(R) * 1.1))), 'b']; }), { r: 3.4 }), l: line([0.5, 0.5], [9.5, 9.5], { c: 'o', dash: '4 3' }) } }),
          c: card(230, 0, 'agreement', ['Pearson r = 0.94', 'judge tracks human scores', 'but check bias and outliers'], { tone: 'green' }),
        },
      }, { hud: [['r', 0.94, 'good']] }),
      S('Rank correlation for curved or ordinal data', 'SPEARMAN', 'Pearson measures straight-line association. If the relationship is curved but always increasing, or the data are ranks (ratings 1 to 5), **Spearman** correlation, computed on ranks, captures it better and resists outliers.', {
        ents: {
          c: null,
          p: plot(-90, 0, { w: 330, h: 270, xr: [0, 10], yr: [0, 1.05], title: 'monotonic but curved', xl: 'context docs', yl: 'recall', items: { c: curve(fn(x => 1 - Math.exp(-x / 2), 0, 10), { c: 's' }), d: pts([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => [x, r2(1 - Math.exp(-x / 2) + (R() - 0.5) * 0.03), 'p']), { r: 4 }) } }),
          k: card(230, 0, 'two coefficients', ['Pearson r  = 0.86', { t: 'Spearman ρ = 0.98', c: 'p', b: 1 }, 'ranks capture the steady rise'], { tone: 'violet' }),
        },
      }, { hud: [['Use Spearman for', 'ranks, curves']] }),
      S('Correlation is not causation', 'CAUSATION', 'Longer user questions correlate with lower answer ratings. Does length cause bad answers? Perhaps hard topics produce both long questions and poor answers. A hidden third variable, a **confounder**, can create correlation. Only controlled experiments, such as A/B tests, establish cause.', {
        ents: {
          p: null, k: null,
          z: blk(...xy(0, -110), { w: 2.2, d: 2.2, h: 14, color: 'purple', label: 'topic difficulty (hidden)', icon: 'eye' }),
          x: blk(...xy(-200, 70), { w: 2, d: 2, h: 12, color: 'blue', label: 'question length' }),
          y: blk(...xy(200, 70), { w: 2, d: 2, h: 12, color: 'orange', label: 'answer rating' }),
        },
        links: { a: ln('z', 'x', { label: 'causes' }), b: ln('z', 'y', { label: 'causes' }), c: ln('x', 'y', { style: 'dashed', label: 'correlated only' }) },
      }, { hud: [['Proves cause?', 'no', 'bad']], events: [par(pk('a', 'hard', { c: 'mine' }), pk('b', 'hard', { c: 'mine' }))] }),
    ],
    examples: [
      'Validating an LLM-as-judge metric by its correlation with human ratings on a labelled sample.',
      'Checking whether retrieval similarity scores correlate with answer correctness before using them as a confidence signal.',
      'Spotting redundant features: two inputs with r ≈ 0.99 carry almost the same information.',
    ],
    code: { lang: 'python', title: 'covariance and correlations', src: `
import numpy as np
from scipy import stats

human = np.array([2, 3, 5, 6, 7, 8, 9, 4, 6, 8])
judge = np.array([3, 3, 4, 6, 8, 7, 9, 5, 5, 9])

print(np.cov(human, judge)[0, 1])          # covariance (units: score x score)
print(np.corrcoef(human, judge)[0, 1])     # Pearson r, unit-free
print(stats.spearmanr(human, judge).statistic)   # rank correlation`, caption: 'Report the coefficient with a scatter plot; a single number can hide clusters and outliers.' },
    details: [
      'r² (the square of Pearson r) is the share of variance in one variable explained by a straight-line fit on the other.',
      'Very different datasets can share the same correlation (Anscombe\'s quartet), so always plot the data.',
      'Correlations computed on small samples are unstable; report a confidence interval or at least the sample size.',
      'A covariance matrix collects the covariances between every pair of features and is the input to PCA.',
    ],
    myths: [
      ['"r = 0 means no relationship."', 'It means no linear relationship. A U-shaped pattern can have r near 0 and a strong dependence.'],
      ['"A strong correlation proves one thing causes the other."', 'Confounders, reverse causation and coincidence all create correlation. Experiments are needed for cause.'],
    ],
    recap: ['Covariance: average product of deviations; sign shows direction.', 'Pearson r scales it to -1..1; Spearman uses ranks.', 'Correlation does not establish causation.'],
    quiz: [
      Q('r = -0.8 between response length and user rating means:', ['Longer responses cause lower ratings', 'Longer responses tend to come with lower ratings', 'No relationship', 'Ratings cause length'], 1, 'A strong negative correlation describes a tendency to move in opposite directions, not a cause.'),
      Q('Why use correlation instead of covariance to compare relationships?', ['Correlation is always positive', 'Correlation is unit-free and bounded, so values are comparable', 'Covariance cannot be negative', 'Correlation needs fewer data points'], 1, 'Covariance depends on the units of both variables; r is standardised to -1..1.'),
      Q('Ratings on a 1 to 5 scale versus rank position in search results. Which coefficient fits better?', ['Pearson', 'Spearman', 'Covariance', 'Mode'], 1, 'For ordinal or ranked data, Spearman rank correlation is the appropriate choice.'),
    ],
    refs: ['openintro-stats', 'scipy-stats', 'seeing-theory'],
  },
  {
    id: 'p2-4-sampling', minutes: 13, level: 'Beginner',
    summary: 'Sampling selects a subset of a population to study; random, representative samples let you estimate population values, while biased samples mislead no matter how large.',
    keywords: ['sample', 'population', 'random sampling', 'stratified sampling', 'sampling bias', 'sampling error', 'sample size', 'representative'],
    goals: ['Distinguish population, sample and statistic', 'Compare simple random and stratified sampling', 'Recognise sources of sampling bias', 'Understand how sample size affects estimates'],
    what: 'A **population** is the full set you care about (all user conversations this month). A **sample** is the subset you actually examine. A **statistic** computed from the sample (such as the share of wrong answers) estimates the matching population value. Good estimates need samples that are **representative**, usually achieved by random selection.',
    why: 'You rarely review every conversation, label every document or evaluate on all possible inputs. Evaluation sets, human review queues, labelled training data and production audits are all samples. A biased sample, such as reviewing only conversations users complained about, gives confident but wrong numbers.',
    analogy: 'A chef tastes a spoonful to judge the whole pot of soup. It works if the pot is stirred first. Taste only from the top and you might miss the salt that sank to the bottom.',
    steps: [
      S('Population and sample', 'TERMS', 'This month: 50,000 conversations, the population. You can afford to review 400, the sample. The share of incorrect answers in those 400 estimates the share in all 50,000.', {
        ents: {
          pop: plot(-170, 0, { w: 300, h: 260, xr: [0, 50], yr: [0, 40], grid: false, ticks: false, title: 'population: 50,000', items: { d: pts(Array.from({ length: 600 }, () => [r2(R() * 50), r2(R() * 40), R() < 0.08 ? 'r' : 's']), { r: 2.2 }) } }),
          smp: plot(200, 0, { w: 200, h: 180, xr: [0, 20], yr: [0, 20], grid: false, ticks: false, title: 'random sample: 400', items: { d: pts(Array.from({ length: 80 }, () => [r2(R() * 20), r2(R() * 20), R() < 0.08 ? 'r' : 'b']), { r: 3 }) } }),
        },
        links: { s: ln('pop', 'smp', { label: 'random draw' }) },
      }, { hud: [['Estimate', '7.8% wrong']], events: [pk('s', '400 picked', { c: 'data' })] }),
      S('Random sampling', 'RANDOM', 'In a **simple random sample**, every conversation has the same chance of selection. That removes systematic favouritism: no selection rule can quietly prefer easy or recent cases. Use a seeded random generator so the sample can be reproduced.', {
        ents: {
          c: card(200, -150, 'reproducible', ["df.sample(n=400, random_state=42)"], { tone: 'paper' }),
        },
      }, { hud: [['Selection bias', 'removed']] }),
      S('Stratified sampling', 'STRATIFIED', 'If 5% of traffic is in Spanish, a random 400 holds about 20 Spanish conversations, too few to judge them. **Stratified sampling** splits the population into groups and samples each, for example 200 English and 200 Spanish, then weights results by each group\'s true share.', {
        ents: {
          pop: null, smp: null, c: null,
          b1: bars(-170, 0, [{ l: 'English', v: 380, vl: '380' }, { l: 'Spanish', v: 20, vl: '20', c: 'r' }], { title: 'simple random (400)' }),
          b2: bars(170, 0, [{ l: 'English', v: 200, vl: '200' }, { l: 'Spanish', v: 200, vl: '200', c: 'g' }], { title: 'stratified (400)' }),
        },
      }, { hud: [['Spanish examples', '20 to 200', 'good']] }),
      S('Bias beats size', 'BIAS', 'Sampling only conversations with a thumbs-down, or only the first week, or only from one customer, gives a **biased** sample. Its estimate is wrong in a consistent direction, and collecting more data the same way just makes the wrong answer more confident.', {
        ents: {
          b1: null, b2: null,
          p: plot(0, 0, { w: 460, h: 250, xr: [0, 0.4], yr: [0, 40], title: 'estimates of the error rate', xl: 'estimated share wrong', items: { r: area(fn(normal(0.08, 0.013), 0, 0.4, 120).map(([x, y]) => [x, r2(y)]), { c: 'g' }), b: area(fn(normal(0.3, 0.023), 0, 0.4, 160).map(([x, y]) => [x, r2(y)]), { c: 'r' }), t: vl(0.08, { c: 'k' }), la: label([0.08, 33], 'random sample', { c: 'g' }), lb: label([0.3, 21], 'thumbs-down only (biased)', { c: 'r' }), lt: label([0.085, 2], 'truth 8%', { anchor: 'start' }) } }),
        },
      }, { hud: [['Biased estimate', '30% (truth 8%)', 'bad']] }),
      S('Bigger samples, tighter estimates', 'SIZE', 'For a random sample, the uncertainty of a proportion shrinks like 1 / √n. Going from 100 to 400 reviews halves the error; going to 1,600 halves it again. Returns diminish, so pick n from the precision you need.', {
        ents: {
          p: null,
          b: bars(0, 0, [{ l: 'n = 100', v: 5.3, vl: '±5.3%' }, { l: 'n = 400', v: 2.7, vl: '±2.7%' }, { l: 'n = 1,600', v: 1.3, vl: '±1.3%' }, { l: 'n = 6,400', v: 0.66, vl: '±0.7%', c: 'g' }], { title: '95% margin for an 8% error rate' }),
        },
      }, { hud: [['Rule', 'error ∝ 1 / √n']] }),
    ],
    examples: [
      'Drawing a stratified evaluation set so that every product line and language has enough examples.',
      'Randomly sampling 1% of production traffic each day for human quality review.',
      'Holding out a random test split before any model or prompt tuning, so the test set stays unbiased.',
    ],
    code: { lang: 'python', title: 'random and stratified samples with pandas', src: `
import pandas as pd

convs = pd.read_parquet("conversations.parquet")          # the population

simple = convs.sample(n=400, random_state=42)

strat = (convs.groupby("language", group_keys=False)
              .apply(lambda g: g.sample(n=min(200, len(g)), random_state=42)))

# weight stratified results by each language's true share
share = convs.language.value_counts(normalize=True)
rate = strat.groupby("language").is_wrong.mean()
print((rate * share).sum())                               # population estimate`, caption: 'Seed the sampler; when you oversample small groups, reweight to the population.' },
    details: [
      'Sampling error is the random difference between sample and population; bias is a systematic difference. More data reduces the first, not the second.',
      'Time matters: a sample from last month may not represent this month after a product change (distribution shift).',
      'Sampling data for training and sampling tokens from a model are different uses of the word "sampling".',
      'For rare events (0.1% of traffic), random samples contain almost none. Use targeted collection plus careful reweighting.',
    ],
    myths: [
      ['"A huge dataset is automatically representative."', 'If it is collected in a biased way, size only adds confidence to a wrong answer.'],
      ['"Random means haphazard."', 'Random sampling uses a defined process where each item has a known chance of selection; picking "whatever looks typical" is not random.'],
    ],
    recap: ['A sample estimates a population; randomness avoids systematic bias.', 'Stratify to cover small groups, then reweight.', 'Precision grows like √n; bias does not shrink with n.'],
    quiz: [
      Q('You evaluate a chatbot only on conversations users flagged as bad. What is wrong?', ['The sample is too small', 'The sample is biased toward failures', 'Nothing', 'It needs stratification by length'], 1, 'Flagged conversations are not representative; the error rate will be badly overestimated.'),
      Q('To halve the margin of error of an estimated proportion, you need roughly:', ['Twice the sample size', 'Four times the sample size', 'Half the sample size', 'The same size'], 1, 'Error shrinks like 1 / √n, so halving it requires 4 times as many samples.'),
      Q('Why use stratified sampling?', ['It is faster', 'To guarantee enough examples from small but important groups', 'To avoid randomness', 'To remove the need for labels'], 1, 'Stratification controls how many items each group contributes, so rare groups can be evaluated reliably.'),
    ],
    refs: ['openintro-stats', 'seeing-theory', 'nist-handbook'],
  },
  {
    id: 'p2-4-probability-distributions', minutes: 14, level: 'Intermediate',
    summary: 'In statistics, distributions describe the shape of observed data; checking that shape (normal, skewed, heavy-tailed, multimodal) decides which summaries and tests are valid.',
    keywords: ['empirical distribution', 'histogram', 'normal distribution', 'skewness', 'heavy tail', 'log transform', 'q-q plot', 'central limit theorem', 'multimodal'],
    goals: ['Build and read histograms of real data', 'Recognise normal, skewed, heavy-tailed and multimodal shapes', 'Use the 68-95-99.7 rule only when appropriate', 'Apply the central limit theorem to averages'],
    what: 'The probability lesson introduced named distributions. Here the question is practical: **what shape does my data have?** An **empirical distribution** is the shape of observed values, usually seen through a histogram. Comparing it with standard shapes tells you whether averages, standard deviations and normal-based tests are meaningful.',
    why: 'Many statistical tools assume roughly normal data. AI metrics often are not: latency and cost are right-skewed with heavy tails, scores pile up at the edges of their range, and mixed traffic produces several peaks. Checking shape first prevents misleading error bars and alerts.',
    analogy: 'Before choosing shoes for a group, you look at the actual spread of foot sizes. If half are children and half adults, "average size" fits nobody. A distribution\'s shape tells you what kind of summary makes sense.',
    steps: [
      S('Histograms show shape', 'HISTOGRAM', 'Group values into bins and count each bin. Here, 1,000 evaluation scores form a roughly symmetric bell around 72. For this shape, mean and standard deviation summarise the data well.', {
        ents: {
          b: bars(0, 0, [52, 57, 62, 67, 72, 77, 82, 87, 92].map(c => { const v = Math.round(1000 * 5 * normal(72, 8)(c)); return { l: String(c), v, vl: String(v), c: c === 72 ? 'o' : 'b' }; }), { title: 'evaluation scores (1,000 items)', bw: 24, gap: 6 }),
        },
      }, { hud: [['Shape', 'roughly normal']] }),
      S('The normal shape and the 68-95-99.7 rule', 'NORMAL', 'For normal data, about 68% of values fall within one standard deviation of the mean, 95% within two and 99.7% within three. This is what makes "mean ± 2σ" a sensible range, but only for data that is actually close to normal.', {
        ents: {
          b: null,
          p: plot(0, 0, { w: 480, h: 260, xr: [-4, 4], yr: [0, 0.45], title: 'normal distribution', xl: 'standard deviations from the mean', items: { s3: area(fn(normal(0, 1), -3, 3, 80).concat([[3, 0], [-3, 0]]), { c: 'b', fo: 0.12 }), s2: area(fn(normal(0, 1), -2, 2, 80).concat([[2, 0], [-2, 0]]), { c: 'b', fo: 0.18 }), s1: area(fn(normal(0, 1), -1, 1, 60).concat([[1, 0], [-1, 0]]), { c: 'b', fo: 0.3 }), c: curve(fn(normal(0, 1), -4, 4, 80), { c: 'b' }), a: label([0, 0.15], '68%', { c: 'k' }), b2: label([1.5, 0.06], '95%', { c: 'k' }), c3: label([2.5, 0.025], '99.7%', { c: 'k' }) } }),
        },
      }, { hud: [['Within 2σ', '95%']] }),
      S('Skewed and heavy-tailed data', 'SKEW', 'Response latency has a long right tail: most requests are fast, a few are very slow. The 68-95-99.7 rule fails badly here. Taking the logarithm often turns such data into a near-normal shape, which is why latency charts often use a log scale.', {
        ents: {
          p: plot(-170, 0, { w: 300, h: 230, xr: [0, 6], yr: [0, 0.7], title: 'latency (s)', xl: 'seconds', items: { a: area(fn(x => (x <= 0 ? 0 : Math.exp(-((Math.log(x) - 0.1) ** 2) / (2 * 0.55 * 0.55)) / (x * 0.55 * Math.sqrt(2 * Math.PI))), 0.02, 6, 120), { c: 'o' }) } }),
          q: plot(180, 0, { w: 300, h: 230, xr: [-2, 2.2], yr: [0, 0.8], title: 'log(latency)', xl: 'log seconds', items: { a: area(fn(normal(0.1, 0.55), -2, 2.2, 80), { c: 'g' }) } }),
        },
        links: { t: ln('p', 'q', { label: 'log' }) },
      }, { hud: [['After log', 'near normal', 'good']] }),
      S('Several peaks: mixed populations', 'MULTIMODAL', 'A histogram of answer lengths with two peaks suggests two kinds of request mixed together, such as quick factual questions and long drafting tasks. Summarise each group separately; one overall mean describes neither.', {
        ents: {
          p: null, q: null,
          b: plot(0, 0, { w: 480, h: 250, xr: [0, 1200], yr: [0, 0.55], title: 'answer length (share per 100 tokens)', xl: 'tokens', items: { a: area(fn(x => 100 * (0.55 * normal(120, 45)(x) + 0.45 * normal(700, 140)(x)), 0, 1200, 200), { c: 'p' }), m: vl(380, { c: 'r' }), l: label([390, 0.5], 'overall mean 380: fits neither group', { c: 'r', anchor: 'start' }) } }),
        },
      }, { hud: [['Peaks', 2, 'warn']] }),
      S('Averages tend toward normal', 'CLT', 'The **central limit theorem**: averages of many independent values are approximately normal, even if the values are not. Mean latency per hour (an average of thousands of requests) is far more bell-shaped than single latencies. This is why confidence intervals for averages work on skewed data with enough samples.', {
        ents: {
          b: null,
          p: plot(-170, 0, { w: 300, h: 230, xr: [0, 6], yr: [0, 0.7], title: 'single requests', xl: 'seconds', items: { a: area(fn(x => (x <= 0 ? 0 : Math.exp(-((Math.log(x) - 0.1) ** 2) / (2 * 0.55 * 0.55)) / (x * 0.55 * Math.sqrt(2 * Math.PI))), 0.02, 6, 120), { c: 'o' }) } }),
          q: plot(180, 0, { w: 300, h: 230, xr: [0.9, 1.6], yr: [0, 9], title: 'hourly averages (n = 1,000)', xl: 'seconds', items: { a: area(fn(normal(1.28, 0.045), 0.9, 1.6, 100), { c: 'g' }) } }),
        },
        links: { t: ln('p', 'q', { label: 'average many' }) },
      }, { hud: [['Averages', 'near normal', 'good']] }),
    ],
    examples: [
      'Plotting a histogram of retrieval similarity scores before choosing a cut-off threshold.',
      'Viewing latency on a log axis so the tail and the typical range are both visible.',
      'Splitting a two-peaked token-length distribution by task type before setting per-task `max_tokens`.',
    ],
    code: { lang: 'python', title: 'check the shape before summarising', src: `
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
lat = rng.lognormal(mean=0.1, sigma=0.55, size=5000)

print(stats.skew(lat))                   # strongly positive: right-skewed
print(stats.skew(np.log(lat)))           # near 0 after the log transform
counts, edges = np.histogram(lat, bins=30)

hourly = lat.reshape(5, 1000).mean(axis=1)   # averages of 1,000 requests
print(hourly.round(2))                   # tightly grouped, close to normal`, caption: 'Skewness near 0 suggests symmetry; transform or summarise with percentiles when it is large.' },
    details: [
      'A Q-Q plot compares data quantiles with normal quantiles; points along a straight line indicate approximate normality.',
      'Bounded metrics such as accuracy near 100% or scores capped at 10 cannot be normal near the bound.',
      'Heavy tails mean extreme values are more common than a normal distribution predicts, which matters for capacity and cost planning.',
      'The central limit theorem needs enough independent values; heavily correlated requests or extreme tails slow the convergence.',
    ],
    myths: [
      ['"Real data is usually normal."', 'Much AI data is skewed, bounded or mixed. Normality is something to check, not assume.'],
      ['"The central limit theorem makes the data normal."', 'It makes averages of the data approximately normal. Individual values keep their shape.'],
    ],
    recap: ['Look at the histogram before summarising.', 'The 68-95-99.7 rule holds only for near-normal data; logs help skewed data.', 'Averages of many values are approximately normal (CLT).'],
    quiz: [
      Q('A histogram of answer lengths has two clear peaks. What should you do?', ['Report the overall mean', 'Investigate and summarise the two groups separately', 'Delete one peak', 'Assume a normal distribution'], 1, 'Two peaks usually mean two populations. A single mean would fall between them and describe neither.'),
      Q('Why plot latency on a log scale?', ['It hides outliers', 'It makes right-skewed data easier to read across its whole range', 'It lowers latency', 'It is required by statistics'], 1, 'The log compresses the long tail so both typical and extreme values are visible.'),
      Q('What does the central limit theorem say?', ['All data is normal', 'Averages of many independent values are approximately normal', 'Variance is always 1', 'Medians equal means'], 1, 'Regardless of the original shape, averages of enough independent values follow a near-normal distribution.'),
    ],
    refs: ['nist-handbook', 'openintro-stats', 'scipy-stats', 'seeing-theory'],
  },
  {
    id: 'p2-4-hypothesis-testing', minutes: 15, level: 'Intermediate',
    summary: 'A hypothesis test asks whether an observed difference, such as one prompt scoring higher than another, is larger than random noise would plausibly produce.',
    keywords: ['hypothesis testing', 'null hypothesis', 'alternative hypothesis', 'p-value', 'significance level', 'test statistic', 'a/b test', 'type i error', 'type ii error', 'permutation test'],
    goals: ['State a null and an alternative hypothesis', 'Compute and read a p-value', 'Run a permutation test on evaluation results', 'Know false positive and false negative errors'],
    what: 'A **hypothesis test** starts from a **null hypothesis** H0, usually "there is no real difference", and asks how surprising the observed data would be if H0 were true. That surprise is measured by the **p-value**: the probability, assuming H0, of a result at least as extreme as the one observed. A small p-value is evidence against H0.',
    why: 'Prompt and model changes are judged on evaluation sets and A/B tests with noisy outcomes. A new prompt scoring 2 points higher on 100 questions may be pure luck. Hypothesis testing gives a principled way to decide whether to believe the improvement before shipping it, and helps avoid chasing noise.',
    analogy: 'In a courtroom the defendant is presumed innocent (the null hypothesis). The prosecution must show the evidence would be very unlikely if they were innocent. Failing to convict does not prove innocence; it means the evidence was not strong enough.',
    steps: [
      S('Two prompts, one question', 'SETUP', 'Prompt A answers 70 of 100 test questions correctly; prompt B answers 78 of 100. B looks 8 points better. H0: both prompts have the same true accuracy and the gap is chance. H1: their true accuracies differ.', {
        ents: {
          b: bars(-160, 0, [{ l: 'prompt A', v: 70, vl: '70%' }, { l: 'prompt B', v: 78, vl: '78%', c: 'g' }], { title: 'accuracy on 100 questions', max: 100 }),
          h: card(180, 0, 'hypotheses', ['H0: accuracy A = accuracy B', 'H1: accuracy A ≠ accuracy B', 'observed gap: 8 points'], { tone: 'paper' }),
        },
      }, { hud: [['Gap', '8 points']] }),
      S('Simulate a world where H0 is true', 'PERMUTATION', 'If the prompts were equally good, the labels A and B would be arbitrary. A **permutation test** pools all 200 results, shuffles the labels many times, and records the gap each shuffle produces. That gives the spread of gaps chance alone creates.', {
        ents: {
          b: null, h: null,
          pool: que(...xy(-230, 0), { n: 6, label: '200 pooled results' }),
          sh: blk(...xy(0, 0), { w: 2, d: 2, h: 12, color: 'purple', label: 'shuffle labels', icon: 'replay' }),
          g: bars(230, 0, [{ l: 'shuffle 1', v: 2, vl: '+2' }, { l: 'shuffle 2', v: 4, vl: '-4', c: 'r' }, { l: 'shuffle 3', v: 6, vl: '+6' }], { title: 'gap under H0' }),
        },
        links: { a: ln('pool', 'sh'), b: ln('sh', 'g') },
      }, { hud: [['Shuffles', '10,000']], events: [pk(['a', 'b'], 'shuffle', { c: 'data' }), pk(['a', 'b'], 'shuffle', { c: 'data' })] }),
      S('The p-value', 'P-VALUE', 'The shuffled gaps form a bell around 0 with spread about 6 points. Gaps of 8 or more in either direction happen in about 26% of shuffles: p ≈ 0.26. A gap this large is quite ordinary under H0, so the data does not show that B is better.', {
        ents: {
          pool: null, sh: null, g: null,
          p: plot(0, 0, { w: 480, h: 260, xr: [-20, 20], yr: [0, 0.075], title: 'gaps from 10,000 shuffles (points)', xl: 'gap B - A', items: { a: area(fn(normal(0, 6.3), -20, 20, 100).map(([x, y]) => [x, Math.round(y * 1e5) / 1e5]), { c: 's' }), r: area(fn(normal(0, 6.3), 8, 20, 30).map(([x, y]) => [x, Math.round(y * 1e5) / 1e5]), { c: 'r', fo: 0.6 }), l2: area(fn(normal(0, 6.3), -20, -8, 30).map(([x, y]) => [x, Math.round(y * 1e5) / 1e5]), { c: 'r', fo: 0.6 }), o: vl(8, { c: 'o', dash: '' }), lo: label([8.5, 0.068], 'observed +8', { c: 'o', anchor: 'start' }), lp: label([14, 0.012], 'p ≈ 0.26', { c: 'r' }) } }),
        },
      }, { hud: [['p-value', '0.26'], ['Significant at 0.05', 'no', 'warn']] }),
      S('More data, same gap', 'POWER', 'Run the same comparison on 1,000 questions and observe the same 8-point gap. Chance gaps now spread only about 2 points, so a gap of 8 is extremely rare under H0: p < 0.001. Larger tests can detect smaller real differences; this is called **statistical power**.', {
        ents: {
          p: plot(0, 0, { w: 480, h: 260, xr: [-20, 20], yr: [0, 0.22], title: 'gaps under H0 with 1,000 questions', xl: 'gap B - A', items: { a: area(fn(normal(0, 2), -20, 20, 160).map(([x, y]) => [x, Math.round(y * 1e5) / 1e5]), { c: 's' }), o: vl(8, { c: 'o', dash: '' }), lo: label([8.5, 0.2], 'observed +8', { c: 'o', anchor: 'start' }), lp: label([13, 0.05], 'p < 0.001', { c: 'g' }) } }),
        },
      }, { hud: [['p-value', '< 0.001', 'good']] }),
      S('Two kinds of mistake', 'ERRORS', 'Rejecting H0 when it is true is a **Type I error** (false positive: shipping a prompt that is not better). Failing to reject H0 when it is false is a **Type II error** (missing a real improvement). The **significance level** α, often 0.05, caps the Type I rate; sample size controls the Type II rate.', {
        ents: {
          p: null,
          m: mx(0, 0, [['correct', 'Type II (miss)'], ['Type I (false alarm)', 'correct']], { title: 'decision vs truth', rowLabels: ['truth: real difference', 'truth: no difference'], colLabels: ['reject H0', 'keep H0'], cell: 130, cellH: 34, fs: 10 }),
        },
      }, { hud: [['α', 0.05]] }),
    ],
    examples: [
      'Testing whether a new retrieval setting improves answer accuracy on a 500-question evaluation set before rollout.',
      'An A/B test comparing thumbs-up rates between two model versions on live traffic.',
      'A paired test on the same questions answered by two prompts, which removes question difficulty from the comparison.',
    ],
    code: { lang: 'python', title: 'permutation test for two prompts', src: `
import numpy as np

rng = np.random.default_rng(0)
a = np.array([1] * 70 + [0] * 30)          # prompt A: 70 of 100 correct
b = np.array([1] * 78 + [0] * 22)          # prompt B: 78 of 100 correct
observed = b.mean() - a.mean()             # 0.08

pooled = np.concatenate([a, b])
gaps = []
for _ in range(10_000):
    rng.shuffle(pooled)
    gaps.append(pooled[100:].sum() - pooled[:100].sum())   # gap in questions
gaps = np.array(gaps)
p = np.mean(np.abs(gaps) >= 8)              # integer counts avoid float ties
print(round(observed, 2), round(p, 2))      # 0.08, about 0.26`, caption: 'Shuffling labels simulates "no difference" without assuming any distribution.' },
    details: [
      'When both prompts answer the same questions, use a paired test (for example a paired permutation test or McNemar\'s test), which is more sensitive.',
      'Testing many variants and reporting only the best inflates false positives. Correct for multiple comparisons or confirm on a fresh test set.',
      'Stopping an A/B test as soon as p dips below 0.05 ("peeking") inflates false positives. Fix the sample size in advance or use sequential methods.',
      'A non-significant result is not proof of no difference; the test may simply lack power.',
    ],
    myths: [
      ['"p = 0.03 means a 3% chance that H0 is true."', 'It is the probability of data this extreme if H0 were true, not the probability that H0 is true.'],
      ['"Not significant means the prompts are equal."', 'It means the data could not distinguish them. A larger test might.'],
    ],
    recap: ['H0 assumes no difference; the p-value measures how surprising the data is under H0.', 'Permutation tests simulate H0 by shuffling labels.', 'Type I and Type II errors trade off; sample size gives power.'],
    quiz: [
      Q('What does a p-value of 0.40 suggest about an observed improvement?', ['It is definitely real', 'Chance alone could easily produce it', 'The prompts are identical', 'The test is broken'], 1, 'Results at least this extreme would happen 40% of the time even with no real difference.'),
      Q('Shipping a change that is not actually better because the test said it was is a:', ['Type I error', 'Type II error', 'Sampling frame', 'Power'], 0, 'Rejecting a true null hypothesis is a false positive, a Type I error.'),
      Q('Why does the same 8-point gap become significant with 1,000 questions?', ['The gap is larger', 'Chance gaps become much smaller with more data', 'p-values ignore sample size', 'Accuracy goes up'], 1, 'The spread of gaps under H0 shrinks with sample size, so the same observed gap becomes unusual.'),
    ],
    refs: ['openintro-stats', 'asa-pvalues', 'scipy-stats', 'seeing-theory'],
  },
  {
    id: 'p2-4-confidence-intervals', minutes: 13, level: 'Intermediate',
    summary: 'A confidence interval gives a range of plausible values for an unknown quantity, such as true accuracy, showing how precise an estimate from a sample is.',
    keywords: ['confidence interval', 'margin of error', 'standard error', '95% confidence', 'bootstrap', 'precision', 'error bars', 'wilson interval'],
    goals: ['Read a confidence interval correctly', 'Compute one for a proportion and a mean', 'Use the bootstrap for any metric', 'Put error bars on evaluation results'],
    what: 'A **confidence interval** (CI) is a range computed from sample data that is likely to contain the true population value. A 95% CI is built by a method that, over many repeated samples, captures the true value 95% of the time. Its width shows precision: narrow means precise, wide means uncertain.',
    why: '"Accuracy 84%" on a 50-question test could plausibly mean anything from about 71% to 92%. Reporting intervals stops teams from over-reading small differences between prompts or models, and from celebrating improvements that are within noise. Leaderboards and model cards increasingly include them.',
    analogy: 'A fisherman casting a net: the fish (the true value) does not move, the net does. A 95% method means that if you cast the net many times from different samples, about 95 of every 100 casts would catch the fish.',
    steps: [
      S('A point estimate is not enough', 'ESTIMATE', 'A prompt answers 42 of 50 questions correctly: 84%. Run it on a different 50 questions from the same pool and you might get 78% or 90%. The single number hides that uncertainty.', {
        ents: {
          b: bars(0, 0, [{ l: 'sample 1', v: 84, vl: '84%' }, { l: 'sample 2', v: 78, vl: '78%' }, { l: 'sample 3', v: 90, vl: '90%' }, { l: 'sample 4', v: 82, vl: '82%' }], { title: 'same prompt, different 50-question samples', max: 100 }),
        },
      }, { hud: [['Spread', '78% to 90%']] }),
      S('Standard error and the interval', 'FORMULA', 'For a proportion p from n items, the **standard error** is about √(p(1 - p) / n) = √(0.84 × 0.16 / 50) ≈ 0.052. A 95% interval is roughly p ± 1.96 × SE = 84% ± 10%, so about 74% to 94%. For small n or p near 0 or 1, the Wilson interval is more accurate: about 71% to 92%.', {
        ents: {
          b: null,
          p: plot(0, 0, { w: 480, h: 200, xr: [60, 100], yr: [-1, 1], title: '95% confidence interval for accuracy', xl: 'accuracy %', gy: 5, items: { ci: line([71, 0], [92, 0], { c: 'o', w: 5 }), e: pt([84, 0], { c: 'o', l: '84%', ly: -12 }), a: label([71, -0.5], '71%', { c: 'o' }), b: label([92, -0.5], '92%', { c: 'o' }) } }),
          c: card(0, -150, 'n = 50, 42 correct', ['SE ≈ 0.052', 'Wilson 95% CI ≈ [71%, 92%]'], { tone: 'amber' }),
        },
      }, { hud: [['Width', '21 points', 'warn']] }),
      S('More data, narrower interval', 'SAMPLE SIZE', 'Interval width shrinks like 1 / √n. With 500 questions and the same 84%, the interval is about 80.5% to 87%. With 5,000 it is about ±1 point.', {
        ents: {
          c: null,
          p: plot(0, 0, { w: 480, h: 230, xr: [60, 100], yr: [0, 4], title: '95% CI at 84% accuracy', xl: 'accuracy %', gy: 1, items: { a: line([71, 3], [92, 3], { c: 'r', w: 5 }), b: line([80.5, 2], [87.1, 2], { c: 'o', w: 5 }), c: line([82.9, 1], [85, 1], { c: 'g', w: 5 }), la: label([94, 3.1], 'n = 50', { anchor: 'start' }), lb: label([89, 2.1], 'n = 500', { anchor: 'start' }), lc: label([87, 1.1], 'n = 5,000', { anchor: 'start' }), m: vl(84, { c: 'k' }) } }),
        },
      }, { hud: [['n = 5,000', '±1 point', 'good']] }),
      S('Bootstrap: an interval for any metric', 'BOOTSTRAP', 'For metrics without a simple formula (F1, median latency, a judge score), the **bootstrap** resamples the evaluation set with replacement thousands of times, recomputes the metric each time, and takes the middle 95% of results as the interval.', {
        ents: {
          p: null,
          ev: stk(...xy(-250, 0), ['q1', 'q2', 'q3', '...', 'q500'], { label: 'evaluation set' }),
          rs: blk(...xy(-30, 0), { w: 2, d: 2, h: 12, color: 'purple', label: 'resample 2,000x', icon: 'replay' }),
          h: plot(220, 0, { w: 260, h: 200, xr: [0.6, 0.8], yr: [0, 26], title: 'F1 across resamples', items: { a: area(fn(normal(0.71, 0.018), 0.6, 0.8, 80), { c: 'b' }), l: vl(0.675, { c: 'o' }), r: vl(0.745, { c: 'o' }) } }),
        },
        links: { a: ln('ev', 'rs'), b: ln('rs', 'h') },
      }, { hud: [['F1 95% CI', '[0.675, 0.745]']], events: [pk(['a', 'b'], 'resample', { c: 'data' }), pk(['a', 'b'], 'resample', { c: 'data' })] }),
      S('Compare with intervals', 'COMPARE', 'Model A scores 84% [80, 87] and model B 86% [83, 89] on 500 questions. The intervals overlap heavily, so the 2-point gap is not convincing. For a proper comparison, compute an interval for the difference itself, ideally paired on the same questions.', {
        ents: {
          ev: null, rs: null, h: null,
          p: plot(0, 0, { w: 480, h: 220, xr: [76, 92], yr: [0, 3], title: 'two models on 500 questions', xl: 'accuracy %', gy: 1, items: { a: line([80.5, 2], [87.1, 2], { c: 'b', w: 5 }), b: line([82.7, 1], [88.9, 1], { c: 'g', w: 5 }), pa: pt([84, 2], { c: 'b', l: 'A 84%', ly: -12 }), pb: pt([86, 1], { c: 'g', l: 'B 86%', ly: -12 }) } }),
        },
      }, { hud: [['Clear winner', 'no', 'warn']] }),
    ],
    examples: [
      'Reporting "faithfulness 0.91 (95% CI 0.88 to 0.94, n = 400)" in an evaluation report.',
      'Bootstrapping median latency to see whether a new serving configuration really improved it.',
      'Choosing an evaluation set size large enough that the interval is narrower than the improvement you care about.',
    ],
    code: { lang: 'python', title: 'Wilson interval and bootstrap', src: `
import numpy as np
from statsmodels.stats.proportion import proportion_confint

print(proportion_confint(42, 50, alpha=0.05, method="wilson"))   # about (0.715, 0.917)

rng = np.random.default_rng(0)
correct = rng.random(500) < 0.84                   # per-question results
boot = [rng.choice(correct, size=len(correct), replace=True).mean()
        for _ in range(2000)]
print(np.percentile(boot, [2.5, 97.5]))            # about [0.81, 0.87]`, caption: 'Use a formula for simple proportions and the bootstrap for everything else.' },
    details: [
      'A 95% interval does not mean a 95% probability that the true value lies inside this particular interval; the true value is fixed. The 95% describes the method\'s long-run success rate.',
      'Overlapping intervals do not always mean "no significant difference", and non-overlap is a stricter test than needed. Compute the interval of the difference.',
      'The bootstrap assumes the evaluation items are a representative sample. It cannot fix a biased test set.',
      'When results are grouped (several questions from the same document), resample whole groups to avoid overly narrow intervals.',
    ],
    myths: [
      ['"A single accuracy number is precise enough."', 'With small test sets, the plausible range can span 20 points.'],
      ['"95% confidence means 95% of the data falls in the interval."', 'The interval is about the population value, not about individual data points.'],
    ],
    recap: ['A CI is a plausible range for the true value; width shows precision.', 'Width shrinks like 1 / √n.', 'Bootstrap any metric; compare models with an interval on the difference.'],
    quiz: [
      Q('A model gets 90% on 20 questions. What is most accurate?', ['The true accuracy is 90%', 'The true accuracy is uncertain, plausibly roughly 70% to 97%', 'The model is perfect', 'The test is invalid'], 1, 'With only 20 items, a 95% interval is very wide; one result cannot pin down the true accuracy.'),
      Q('To halve the width of a confidence interval you need about:', ['Twice the data', 'Four times the data', 'Half the data', 'A higher confidence level'], 1, 'Width scales with 1 / √n, so halving it needs four times as many samples.'),
      Q('When is the bootstrap especially useful?', ['For metrics without a simple formula, such as F1 or median latency', 'When there is no data', 'Only for proportions', 'To remove bias from the sample'], 0, 'Resampling the data and recomputing works for almost any metric, which is its main advantage.'),
    ],
    refs: ['openintro-stats', 'nist-handbook', 'seeing-theory'],
  },
  {
    id: 'p2-4-statistical-significance', minutes: 13, level: 'Intermediate',
    summary: 'A result is statistically significant when it would be unlikely under pure chance; significance is not the same as importance, and it is easily faked by testing many things.',
    keywords: ['statistical significance', 'alpha', 'p-value', 'effect size', 'practical significance', 'multiple comparisons', 'p-hacking', 'bonferroni', 'power analysis'],
    goals: ['Interpret "significant at α = 0.05" correctly', 'Separate statistical from practical significance', 'Avoid multiple-comparison and peeking traps', 'Plan sample size with a power analysis'],
    what: 'A result is **statistically significant** at level α (commonly 0.05) when its p-value is below α: data this extreme would occur less than 5% of the time if there were no real effect. It says the effect is probably not zero. It does not say the effect is large, useful or certain.',
    why: 'Engineering decisions such as "ship prompt v4" or "switch embedding model" increasingly cite significance. Misusing it leads to shipping noise, ignoring meaningful wins, or reporting the one lucky result out of twenty tries. Good practice pairs significance with effect size and confidence intervals, and plans tests before running them.',
    analogy: 'A smoke detector that rarely gives false alarms is useful, but a beep does not tell you whether the fire is a candle or the whole kitchen. Significance is the beep; effect size tells you how big the fire is.',
    steps: [
      S('Significant means "unlikely under chance"', 'DEFINITION', 'Set α = 0.05 before the test. If p < 0.05, call the result significant. By construction, when there is truly no effect, about 1 test in 20 still comes out significant. That is the false positive rate you agreed to accept.', {
        ents: {
          g: plot(0, 0, { w: 300, h: 220, xr: [-0.7, 9.7], yr: [-0.7, 1.7], grid: false, ticks: false, title: '20 tests where nothing changed', items: { d: pts(Array.from({ length: 20 }, (_, i) => [i % 10, i < 10 ? 1 : 0, i === 13 ? 'r' : 's']), { r: 8 }) } }),
          c: card(0, -150, 'expected', ['1 of 20 "significant" by chance', 'that is what α = 0.05 means'], { tone: 'paper' }),
        },
      }, { hud: [['False positives', '≈ 5%']] }),
      S('Significant is not important', 'EFFECT SIZE', 'With 200,000 users per arm, a thumbs-up rate rising from 71.0% to 71.3% can be highly significant (p < 0.05) yet too small to matter. With 80 users, a jump from 70% to 80% may not be significant yet would matter a lot if real. Always report the **effect size** with its interval.', {
        ents: {
          g: null, c: null,
          a: plot(-170, 0, { w: 290, h: 200, xr: [-1, 2], yr: [0, 2], title: 'huge n, tiny effect', xl: 'change (points)', gy: 1, items: { ci: line([0.02, 1], [0.58, 1], { c: 'g', w: 5 }), e: pt([0.3, 1], { c: 'g', l: '+0.3, p = 0.03' }), z: vl(0, { c: 'k' }) } }),
          b: plot(170, 0, { w: 290, h: 200, xr: [-10, 25], yr: [0, 2], title: 'small n, big effect', xl: 'change (points)', gy: 1, items: { ci: line([-3.5, 1], [23.5, 1], { c: 'o', w: 5 }), e: pt([10, 1], { c: 'o', l: '+10, p = 0.15' }), z: vl(0, { c: 'k' }) } }),
        },
      }, { hud: [['Report', 'effect + interval']] }),
      S('Many tests, some will "win"', 'MULTIPLE TESTS', 'Try 20 prompt variants against a baseline; even if none is better, the chance at least one is significant at 0.05 is 1 - 0.95²⁰ ≈ 64%. Fixes: a corrected threshold (Bonferroni: α / 20 = 0.0025), or confirm the winner on a fresh held-out set.', {
        ents: {
          a: null, b: null,
          p: plot(0, 0, { w: 460, h: 250, xr: [0, 40], yr: [0, 1], title: 'P(at least one false positive)', xl: 'number of tests', items: { c: curve(fn(k => 1 - 0.95 ** k, 0, 40, 40), { c: 'r' }), m: pt([20, 0.64], { c: 'r', l: '20 tests: 64%' }), h: hl(0.05, { c: 'g' }), l: label([30, 0.1], 'single test: 5%', { c: 'g' }) } }),
        },
      }, { hud: [['20 variants', '64% false win risk', 'bad']] }),
      S('Peeking and p-hacking', 'P-HACKING', 'Checking an A/B test every hour and stopping the moment p < 0.05, or trying metrics and subsets until one is significant, makes false positives far more likely than 5%. Decide the metric, sample size and stopping rule in advance and write them down.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 250, xr: [0, 48], yr: [0, 0.6], title: 'p-value checked every hour (no real effect)', xl: 'hours', items: { c: curve([[1, 0.42], [4, 0.3], [8, 0.18], [12, 0.09], [15, 0.041], [18, 0.12], [24, 0.33], [30, 0.27], [36, 0.45], [42, 0.38], [48, 0.51]], { c: 'b' }), h: hl(0.05, { c: 'r' }), s: pt([15, 0.041], { c: 'r', l: 'stop here = false win' }) } }),
        },
      }, { hud: [['Plan', 'fixed in advance']] }),
      S('Plan the test size first', 'POWER', 'A **power analysis** picks the sample size that gives a good chance (often 80%) of detecting the smallest effect worth acting on. To detect a 5-point accuracy gain from 80% with α = 0.05 and 80% power, you need roughly 450 questions per variant when the variants are scored on different question samples; paired designs need fewer.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['smallest effect that matters', 'questions per variant (approx.)'], [['10 points (80% -> 90%)', '100'], ['5 points (80% -> 85%)', '450'], ['2 points (80% -> 82%)', '3,000']], { title: 'power 80%, α = 0.05, unpaired', hl: { 1: 'o' } }),
        },
      }, { hud: [['Power target', '80%']] }),
    ],
    examples: [
      'An evaluation report stating "v4 improves accuracy by 3.1 points (95% CI 1.2 to 5.0, p = 0.002, n = 1,200 paired questions)".',
      'Holding back a fresh test set to confirm the best of 15 prompt variants found on a development set.',
      'Pre-registering the primary metric and duration of an A/B test before launch.',
    ],
    code: { lang: 'python', title: 'multiple comparisons and sample size', src: `
from statsmodels.stats.multitest import multipletests
from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

pvals = [0.03, 0.20, 0.004, 0.41, 0.049, 0.12]     # one per prompt variant
reject, adjusted, _, _ = multipletests(pvals, alpha=0.05, method="bonferroni")
print(reject)            # only the 0.004 result survives correction

h = proportion_effectsize(0.85, 0.80)               # 5-point gain from 80%
n = NormalIndPower().solve_power(effect_size=h, alpha=0.05, power=0.8)
print(round(n))          # about 451 per variant (unpaired)`, caption: 'Correct for many comparisons, and size the test from the smallest effect you care about.' },
    details: [
      'The American Statistical Association warns against using p < 0.05 as a bright line and recommends reporting effect sizes and intervals alongside p-values.',
      'The Benjamini-Hochberg procedure controls the false discovery rate and is less strict than Bonferroni when many tests are run.',
      'Non-significant results are still informative: the confidence interval shows which effect sizes remain plausible.',
      'LLM evaluations add extra variance from sampling temperature and judge models; fix seeds or repeat runs and include that variance.',
    ],
    myths: [
      ['"Significant means large and important."', 'With enough data, tiny and useless differences become significant. Look at the effect size.'],
      ['"p = 0.051 means no effect, p = 0.049 means a real effect."', 'These are nearly identical evidence. Treat the threshold as a guide, not a cliff.'],
    ],
    recap: ['Significant: p < α, unlikely under chance alone.', 'Report effect size and interval; significance is not importance.', 'Correct for many tests, avoid peeking, and plan sample size in advance.'],
    quiz: [
      Q('You test 10 prompt variants; one is significant at p = 0.04. What should you do?', ['Ship it', 'Confirm on a fresh test set or apply a multiple-comparison correction', 'Lower α to 0.1', 'Ignore the result entirely'], 1, 'With 10 tries, a p of 0.04 by chance is likely. Correction or a fresh confirmation guards against a false win.'),
      Q('A change is significant with p = 0.001 but improves accuracy by 0.1 points. Best reading?', ['A major improvement', 'Probably real but too small to matter', 'A false positive', 'Proof the test is wrong'], 1, 'Statistical significance only says the effect is probably not zero; its size decides practical value.'),
      Q('What does a power analysis decide?', ['The p-value', 'The sample size needed to detect a chosen effect reliably', 'Which variant wins', 'The effect size observed'], 1, 'It works backward from the smallest effect worth detecting to the data needed for a good chance of detecting it.'),
    ],
    refs: ['asa-pvalues', 'openintro-stats', 'scipy-stats'],
  },
];
