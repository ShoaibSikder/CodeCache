// Memory Map + sessionStorage with a 5-minute TTL and stale revalidation (FR31).
const mem = new Map();
const TTL = 5 * 60 * 1000;
const pending = new Map();

function refresh(key, fetcher) {
  if (pending.has(key)) return pending.get(key);
  const request = Promise.resolve().then(fetcher).then(value => {
    if (pending.get(key) === request) store(key, value);
    return value;
  }).finally(() => {
    if (pending.get(key) === request) pending.delete(key);
  });
  pending.set(key, request);
  return request;
}
export async function cached(key, fetcher, ttl = TTL) {
  let hit = mem.get(key);
  if (!hit) { try { hit = JSON.parse(sessionStorage.getItem('cc:' + key)); } catch { /* ignore */ } }
  if (hit) {
    mem.set(key, hit);
    if (Date.now() - hit.t >= ttl) refresh(key, fetcher).catch(() => {});
    return hit.v;
  }
  return refresh(key, fetcher);
}
function store(key, v) {
  const rec = { v, t: Date.now() };
  mem.set(key, rec);
  try { sessionStorage.setItem('cc:' + key, JSON.stringify(rec)); } catch { /* quota */ }
}
export function invalidate(prefix = '') {
  for (const key of pending.keys()) if (key.startsWith(prefix)) pending.delete(key);
  [...mem.keys()].filter(k => k.startsWith(prefix)).forEach(k => mem.delete(k));
  Object.keys(sessionStorage).filter(k => k.startsWith('cc:' + prefix)).forEach(k => sessionStorage.removeItem(k));
}
