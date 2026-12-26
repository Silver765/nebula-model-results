import test from 'node:test'; import assert from 'node:assert'; import { read, combine } from '../scripts/collect.mjs';
const body = (o = {}) => '```json\n' + JSON.stringify({ version: 1, key: 'qwen38b', name: 'Qwen3 8B', jobs: { code: { s: 0.7, n: 6 } }, ...o }) + '\n```';
const issue = (user, b, o = {}) => ({ user: { id: user, type: 'User' }, created_at: `2026-12-${String(o.day || 1).padStart(2, '0')}T00:00:00Z`, body: b, ...o });
const code = (s) => ({ jobs: { code: { s, n: 6 } } });
test('three people are needed, and one person counts once with the newest result', () => {
  assert.deepStrictEqual(combine([issue(1, body()), issue(2, body())]).models, {});
  assert.deepStrictEqual(combine([1, 1, 1, 1].map((u, i) => issue(u, body(), { day: i + 1 }))).models, {});
  assert.deepStrictEqual(combine([issue(1, body(code(0)), { day: 1 }), issue(1, body(code(0.8)), { day: 5 }), issue(2, body(code(0.7))), issue(3, body(code(0.9)))]).models.qwen38b, { name: 'Qwen3 8B', people: 3, jobs: { code: { s: 0.8, n: 18 } } });
});
test('one wild result does not move the score', () => { const s = combine([0.7, 0.72, 0.71, 0].map((s, i) => issue(i + 1, body(code(s))))).models.qwen38b.jobs.code.s; assert.ok(s >= 0.7 && s <= 0.71, String(s)); });
test('nonsense is refused', () => {
  for (const b of ['', null, 'hello', '```json\n{\n```', body({ key: '__proto__' }), body({ key: '../../x' }), body({ version: 9 }), body({ jobs: { code: { s: 7, n: 6 } } }), body({ jobs: { code: { s: '1', n: 6 } } }), body({ jobs: null })]) assert.strictEqual(read(b), null);
  assert.strictEqual(read(body({ name: '<img onerror=x>|`Q`', extra: 1 })).name, 'img onerrorxQ'); assert.deepStrictEqual(combine([1, 2, 3].map((u) => issue(u, body(), { labels: [{ name: 'invalid' }] }))).models, {});
});
