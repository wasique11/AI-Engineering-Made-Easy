// Curriculum lookups built from the generated syllabus. Order follows the source syllabus exactly.
import { PHASES } from './syllabus.js';

// Folder icon colours from spec section 3 (fill / stroke), one per phase.
export const PHASE_COLORS = [
  ['#d5b07a', '#a4824e'], ['#7c63d0', '#5a43a6'], ['#3fa456', '#2a7a3d'], ['#e8834d', '#b8602f'], ['#2f86ce', '#1f63a0'],
  ['#2a9d8f', '#1d7066'], ['#d9577a', '#a83a58'], ['#64728a', '#434e61'], ['#8c9a3c', '#626d26'], ['#e0a92e', '#a87a17'],
  ['#d64541', '#a2302d'], ['#2aa9c4', '#1c7d92'], ['#5562d6', '#3a449f'], ['#9b4f9a', '#713a71'],
];
export const PHASE_SHORT = ['Software', 'Maths', 'Data', 'ML', 'Deep learning', 'LLMs', 'LLM apps', 'RAG', 'Evaluation', 'Fine-tuning', 'Security', 'Agents', 'Production'];
export { PHASES };
export const TOPICS = [];
for (const p of PHASES) for (const c of p.categories) for (const t of c.topics) {
  TOPICS.push({ ...t, title: t.title.replace(/`/g, ''), phase: p, category: c, index: TOPICS.length });
}
export const TOPIC_BY_ID = new Map(TOPICS.map(t => [t.id, t]));
export const TOTAL = TOPICS.length;
export const phaseTopics = p => TOPICS.filter(t => t.phase.id === p.id);
export const prettyTitle = s => s.replace(/`/g, '');
