// Builds the app and the server's Pro content from the files in source/.
//   public/index.html     the app people open (free preview content only)
//   src/pro-content.js    the paid content, served only by the licence server
// Run with:  node build.mjs   (npm run deploy runs it for you)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = f => fs.readFileSync(path.join(ROOT, 'source', f), 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s, 'utf8'); };

// How much each role gives away for free. Everything after these counts is Pro.
const FREE = { weeks: 3, projects: 1, roleQs: 2, hrQs: 5 };

function stop(msg) { console.error('\nBuild stopped: ' + msg + '\n'); process.exit(1); }

const D = vm.runInContext(read('data.js') + '\n;({ TRAITS, QUIZ, QUIZ_SCALE, COMMON_WEEKS, PHASES, ROLES, HR_QS, VERBS, WEAK, STOP, TEMPLATES, TIPS })', vm.createContext({}), { filename: 'source/data.js' });
const CONFIG = vm.runInContext(read('config.js') + '\n;CONFIG', vm.createContext({}), { filename: 'source/config.js' });

// ---- check the content is in the shape the app expects ----
const parts = s => String(s).split('|');
const ids = new Set();
D.ROLES.forEach(r => {
  if (!r.id || ids.has(r.id)) stop(`role "${r.name}" needs a unique id`); ids.add(r.id);
  if (r.weeks.length !== 6) stop(`role "${r.id}" must have exactly 6 weeks (it has ${r.weeks.length})`);
  r.weeks.forEach((w, i) => { if (parts(w).length !== 4) stop(`role "${r.id}" week ${i + 1} needs a title and 3 tasks separated by |`); });
  if (r.projects.length !== 3) stop(`role "${r.id}" must have exactly 3 projects`);
  r.projects.forEach((p, i) => { if (parts(p).length !== 3) stop(`role "${r.id}" project ${i + 1} needs title|brief|example bullet`); });
  if (r.qs.length <= FREE.roleQs) stop(`role "${r.id}" needs more than ${FREE.roleQs} questions`);
  r.qs.forEach((q, i) => { if (parts(q).length !== 2) stop(`role "${r.id}" question ${i + 1} needs question|what they listen for`); });
  if (!Array.isArray(r.w) || r.w.length !== D.TRAITS.length) stop(`role "${r.id}" needs ${D.TRAITS.length} quiz weights`);
});
if (D.COMMON_WEEKS.length !== 6) stop('COMMON_WEEKS must have exactly 6 weeks');
D.COMMON_WEEKS.forEach((w, i) => { if (parts(w).length !== 4) stop(`common week ${i + 7} needs a title and 3 tasks`); });
D.HR_QS.forEach((q, i) => { if (parts(q).length !== 2) stop(`common question ${i + 1} needs question|what they listen for`); });

// ---- split free and Pro ----
const title = s => parts(s)[0];
const freeRoles = D.ROLES.map(r => ({
  id: r.id, code: r.code, name: r.name, tag: r.tag, w: r.w, day: r.day, skills: r.skills, titles: r.titles, hire: r.hire, hubs: r.hubs,
  weeks: r.weeks.slice(0, FREE.weeks), lockW: r.weeks.slice(FREE.weeks).map(title),
  projects: r.projects.slice(0, FREE.projects), lockP: r.projects.slice(FREE.projects).map(title),
  qs: r.qs.slice(0, FREE.roleQs), qN: r.qs.length
}));
const PRO = {
  v: new Date().toISOString().slice(0, 10),
  common: D.COMMON_WEEKS,
  hr: D.HR_QS.slice(FREE.hrQs),
  roles: Object.fromEntries(D.ROLES.map(r => [r.id, { weeks: r.weeks.slice(FREE.weeks), projects: r.projects.slice(FREE.projects), qs: r.qs.slice(FREE.roleQs) }]))
};

const J = v => JSON.stringify(v).replace(/</g, '\\u003c');
const freeData = [
  ...['TRAITS', 'QUIZ', 'QUIZ_SCALE', 'PHASES', 'VERBS', 'WEAK', 'TEMPLATES', 'TIPS'].map(k => `const ${k} = ${J(D[k])};`),
  `const STOP = new Set(${J([...D.STOP])});`,
  `const ROLES = ${J(freeRoles)};`,
  `const COMMON_TITLES = ${J(D.COMMON_WEEKS.map(title))};`,
  `const HR_QS = ${J(D.HR_QS.slice(0, FREE.hrQs))};`,
  `const HR_N = ${D.HR_QS.length};`
].join('\n');

const fullTitle = CONFIG.BRAND + (CONFIG.BY ? ' by ' + CONFIG.BY : '');
const escHtml = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const html = read('index.tpl.html')
  .replace('/*__CSS__*/', () => read('style.css'))
  .replace('/*__CONFIG__*/', () => read('config.js'))
  .replace('/*__DATA__*/', () => freeData)
  .replace('/*__APP__*/', () => read('app.js'))
  .replace('__TITLE__', escHtml(fullTitle))
  .replaceAll('__BRAND__', escHtml(CONFIG.BRAND));

// ---- safety check: no Pro text may end up in the public file ----
const probes = [D.COMMON_WEEKS[0], D.HR_QS[FREE.hrQs]].concat(D.ROLES.flatMap(r => [r.weeks[FREE.weeks], r.projects[FREE.projects], r.qs[FREE.roleQs]]))
  .map(s => parts(s)[1]).filter(Boolean);
const leaked = probes.filter(p => html.includes(J(p).slice(1, -1)) || html.includes(p));
if (leaked.length) stop('Pro content found in public/index.html: ' + leaked[0].slice(0, 60));

write('public/index.html', html);

// ---- policy pages (about, pricing, terms, privacy, refunds, delivery, contact) ----
const LEGAL = vm.runInContext(read('legal.js') + '\n;LEGAL', vm.createContext({}), { filename: 'source/legal.js' });
const fill = s => s.replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (k === 'BY_LINE') return CONFIG.BY ? ' under the ' + escHtml(CONFIG.BY) + ' brand' : '';
  if (CONFIG[k] == null) stop(`source/legal.js uses {{${k}}} but source/config.js has no ${k}`);
  return escHtml(CONFIG[k]);
});
const nav = Object.entries(LEGAL).map(([f, p]) => `<a href="${f}.html">${escHtml(p.title.replace(' and conditions', '').replace('Cancellation and refund policy', 'Refunds').replace(' policy', ''))}</a>`).join('');
for (const [file, page] of Object.entries(LEGAL)) {
  write(`public/${file}.html`, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(page.title)} | ${escHtml(fullTitle)}</title>
<style>
body{margin:0;font:16px/1.65 'Segoe UI',system-ui,-apple-system,sans-serif;color:#1B1947;background:#F2F4F8}
header{background:linear-gradient(115deg,#2B276B,#225B80);color:#fff;padding:1.4rem 1rem}
header a{color:#fff;text-decoration:none;font-weight:700;font-size:1.15rem}header small{display:block;opacity:.75;font-weight:600}
main{max-width:760px;margin:0 auto;padding:1.5rem 1rem 3rem}h1{font-size:1.9rem;line-height:1.15;margin:.2rem 0 1rem}h2{font-size:1.1rem;margin:1.6rem 0 .3rem}
a{color:#2B276B}.card{background:#fff;border:1px solid #D3D8E2;border-radius:16px;padding:1.4rem 1.5rem}.upd{color:#59607E;font-size:.9rem}
nav{display:flex;flex-wrap:wrap;gap:.4rem 1rem;max-width:760px;margin:0 auto;padding:0 1rem 2rem;font-size:.92rem}.app{display:inline-block;margin-top:1.2rem;background:#0A9C9C;color:#04201F;font-weight:700;padding:.55rem 1rem;border-radius:999px;text-decoration:none}
</style></head><body>
<header><a href="./">${escHtml(CONFIG.BRAND)}${CONFIG.BY ? '<small>by ' + escHtml(CONFIG.BY) + '</small>' : ''}</a></header>
<main><div class="card"><h1>${escHtml(page.title)}</h1>${fill(page.body)}
<p class="upd">Last updated ${escHtml(CONFIG.POLICY_DATE || '')}.</p><a class="app" href="./">Open ${escHtml(CONFIG.BRAND)}</a></div></main>
<nav aria-label="Policies">${nav}</nav>
</body></html>
`);
}
const unfilled = Object.entries(CONFIG).filter(([, v]) => /^\[.*\]$/.test(String(v))).map(([k]) => k);
if (unfilled.length) console.warn('Note: fill these in source/config.js before going live (Razorpay checks the policy pages): ' + unfilled.join(', '));
write('src/pro-content.js', '// Generated by build.mjs from source/data.js. Edit source/data.js, not this file.\nexport default ' + JSON.stringify(PRO, null, 1) + ';\n');
console.log(`Built public/index.html, 7 policy pages (${Math.round(html.length / 1024)} KB, free preview) and src/pro-content.js (${Math.round(JSON.stringify(PRO).length / 1024)} KB, Pro).`);
