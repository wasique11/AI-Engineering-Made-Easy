// Lesson content registry. Each category file exports an array of lessons; files load on demand.
const loaders = import.meta.glob('./p*/*.js');
const byCategory = new Map(Object.entries(loaders).map(([path, fn]) => [path.match(/\/(p\d+-\d+)\.js$/)[1], fn]));
const cache = new Map();
export const hasCategory = catId => byCategory.has(catId);
export async function loadCategory(catId) {
  if (cache.has(catId)) return cache.get(catId);
  const fn = byCategory.get(catId);
  if (!fn) { cache.set(catId, []); return []; }
  const mod = await fn();
  const list = mod.default || [];
  cache.set(catId, list);
  return list;
}
export async function loadLesson(topic) {
  const list = await loadCategory(topic.category.id);
  return list.find(l => l.id === topic.id) || null;
}
export async function loadAll(onEach) {
  for (const id of byCategory.keys()) { const list = await loadCategory(id); onEach?.(id, list); }
}
