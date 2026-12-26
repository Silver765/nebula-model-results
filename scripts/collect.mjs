// Combines the results people shared (one GitHub issue each) into results.json.
// Issues are written by strangers: everything is checked, nothing from them is ever run, and unknown fields are dropped.
import fs from 'node:fs';
export const MIN_PEOPLE = 3, VERSION = 1;
const JOBS = { code: 6, check: 6, analyse: 4, lead: 1, write: 2 }; // tasks per job in the thorough test
const num = (x, lo, hi) => (typeof x === 'number' && Number.isFinite(x) && x >= lo && x <= hi ? x : null);
const text = (x, max) => (typeof x === 'string' ? x.replace(/[^\p{L}\p{N} .,+()\/_:-]/gu, '').trim().slice(0, max) : '');
const median = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function read(body) {
  const m = String(body || '').slice(0, 20000).match(/```json\s*\n([\s\S]*?)\n```/); if (!m) return null;
  let d; try { d = JSON.parse(m[1]); } catch { return null; }
  if (!d || typeof d !== 'object' || d.version !== VERSION || typeof d.key !== 'string' || !/^[a-z0-9.]{3,80}$/.test(d.key)) return null;
  const jobs = {}; for (const [j, max] of Object.entries(JOBS)) { const s = num(d.jobs?.[j]?.s, 0, 1), n = num(d.jobs?.[j]?.n, 1, max); if (s !== null && n !== null) jobs[j] = { s, n: Math.floor(n) }; }
  if (!Object.keys(jobs).length) return null;
  return { key: d.key, name: text(d.name, 80) || d.key, sizeGB: num(d.sizeGB, 0.1, 2000), jobs };
}
export function combine(issues) {
  const latest = new Map(); // one vote per person and model: the newest one
  for (const i of [...issues].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))) {
    if (i.pull_request || !i.user?.id || i.user.type === 'Bot' || (i.labels || []).some((l) => (l.name || l) === 'invalid')) continue;
    const r = read(i.body); if (r) latest.set(`${i.user.id}|${r.key}`, r);
  }
  const by = new Map(); for (const r of latest.values()) by.set(r.key, [...(by.get(r.key) || []), r]);
  const models = {};
  for (const [key, list] of [...by].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (list.length < MIN_PEOPLE) continue; const jobs = {};
    for (const j of Object.keys(JOBS)) { const g = list.filter((r) => r.jobs[j]); if (g.length >= MIN_PEOPLE) jobs[j] = { s: +median(g.map((r) => r.jobs[j].s)).toFixed(2), n: Math.min(30, g.reduce((a, r) => a + r.jobs[j].n, 0)) }; }
    if (Object.keys(jobs).length) models[key] = { name: list[0].name, people: list.length, jobs };
  }
  return { version: VERSION, models };
}
async function all(repo, token) {
  const out = []; for (let p = 1; p <= 100; p++) {
    const r = await fetch(`https://api.github.com/repos/${repo}/issues?state=all&per_page=100&page=${p}`, { headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(`GitHub answered ${r.status}`); const l = await r.json(); out.push(...l); if (l.length < 100) break;
  } return out;
}
if (process.argv[2] === 'run') { const d = combine(await all(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN)); fs.writeFileSync('results.json', JSON.stringify(d, null, 1) + '\n'); console.log(`${Object.keys(d.models).length} models`); }
