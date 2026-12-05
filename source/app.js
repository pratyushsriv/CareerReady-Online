/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const plusDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const nice = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return +d + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m - 1]; };
const uid = () => Math.random().toString(36).slice(2, 9);
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[ri(0, a.length - 1)];
const inr = n => '₹' + Number(n).toLocaleString('en-IN');
const split = s => s.split('|');

/* ---------- state ---------- */
const STORE = 'careerready.v1';
const blank = () => ({
  v: 1, onboarded: false, name: '', degree: '', role: null, quiz: Array(QUIZ.length).fill(null),
  tasks: {}, proj: {},
  resume: { name: '', headline: '', phone: '', email: '', city: '', linkedin: '', portfolio: '', summary: '', skills: '',
    edu: [{ deg: '', inst: '', year: '', score: '' }], projects: [{ title: '', tech: '', link: '', bullets: '' }], exp: [], extras: '' },
  jd: '', apps: [], iv: {}, stories: [], apt: [], xp: 0, log: {}, theme: 'light', lic: null, proCache: null, device: '', once: {}
});
let S = blank();
function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) { const o = JSON.parse(raw); S = Object.assign(blank(), o); S.resume = Object.assign(blank().resume, o.resume || {}); }
  } catch (e) { /* storage unavailable: run in memory */ }
}
let saveT = null;
function saveNow() { clearTimeout(saveT); saveT = null; try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 150); }
window.addEventListener('pagehide', () => { if (saveT) saveNow(); });

/* ---------- licence and Pro content (checked by the licence server) ---------- */
// The Pro roadmap weeks, projects and questions are NOT in this file. The server sends them
// only after it has checked the buyer's licence, and they are cached on this device.
let PRO = null;
const pro = () => !!PRO;
const DAY = 864e5;
function apiBase() { const b = (CONFIG.API_URL || '').replace(/\/+$/, ''); return b || (location.protocol === 'file:' ? '' : location.origin); }
const canPay = () => !!apiBase();
async function api(path, body) {
  const base = apiBase(); if (!base) throw new Error('Open the app from its web address to buy or restore Pro.');
  let r;
  try { r = await fetch(base + '/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch (e) { const er = new Error('No internet connection. Connect and try again.'); er.offline = true; throw er; }
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const er = new Error(j.error || 'Something went wrong. Please try again.'); er.status = r.status; er.info = j; throw er; }
  return j;
}
function grant(res) { S.lic = { key: res.key, email: res.email, max: res.maxDevices || 3 }; S.proCache = { data: res.content, at: Date.now() }; PRO = res.content; saveNow(); }
function dropLicence(msg) { S.lic = null; S.proCache = null; PRO = null; saveNow(); if (msg) toast(msg); }
async function refreshLicence(force) {
  if (!S.lic) return;
  if (S.proCache && S.proCache.data) PRO = S.proCache.data;
  if (!force && S.proCache && Date.now() - S.proCache.at < DAY) return;
  try { grant(await api('content', { key: S.lic.key, device: S.device })); render(); }
  catch (e) {
    if (e.status === 403 || e.status === 404) { dropLicence(e.message); render(); }
    else if (!S.proCache || Date.now() - S.proCache.at > 45 * DAY) { PRO = null; render(); if (S.proCache) toast('Connect to the internet once to keep Pro active on this device.'); }
  }
}
let rzpLoading = null;
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  return rzpLoading = rzpLoading || new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = 'https://checkout.razorpay.com/v1/checkout.js';
    sc.onload = () => res(); sc.onerror = () => { rzpLoading = null; rej(new Error('Could not load the payment window. Check your internet connection and try again.')); };
    document.head.appendChild(sc);
  });
}
function celebrate() { closeModal(); render(); toast('Pro unlocked. Everything is open.'); confetti(); }

/* ---------- progress maths ---------- */
const role = () => ROLES.find(r => r.id === S.role);
const proRole = r => (PRO && PRO.roles && PRO.roles[r.id]) || { weeks: [], projects: [], qs: [] };
const weeksFor = r => (PRO ? r.weeks.concat(proRole(r).weeks, PRO.common || []) : r.weeks.concat(r.lockW, COMMON_TITLES)).map(w => { const [t, ...k] = split(w); return { t, k }; });
const projectsFor = r => PRO ? r.projects.concat(proRole(r).projects) : r.projects.concat(r.lockP);
const roleQs = r => PRO ? r.qs.concat(proRole(r).qs) : r.qs;
const hrQs = () => PRO ? HR_QS.concat(PRO.hr || []) : HR_QS;
const tid = (r, w, j) => r.id + ':' + w + ':' + j;
function roadStats() {
  const r = role(); if (!r) return { d: 0, n: 1, pct: 0 };
  const ws = weeksFor(r), n = ws.length * 3; let d = 0; ws.forEach((w, i) => [0, 1, 2].forEach(j => { if (S.tasks[tid(r, i, j)]) d++; }));
  return { d, n, pct: d / n };
}
function nextTask() {
  const r = role(); if (!r) return null; const ws = weeksFor(r);
  for (let i = 0; i < ws.length; i++) for (let j = 0; j < ws[i].k.length; j++) if (!S.tasks[tid(r, i, j)]) return { w: i, j, text: ws[i].k[j] };
  return null;
}
const projDone = () => { const r = role(); return r ? [0, 1, 2].filter(i => (S.proj[r.id + ':' + i] || {}).st === 'done').length : 0; };
const practised = () => Object.values(S.iv).filter(x => x.r).length;
const aptBest = () => S.apt.reduce((m, a) => Math.max(m, a.s), 0);
const LIVE = ['Applied', 'Assessment', 'Interview'];
const isDue = a => a.fu && a.fu <= today() && LIVE.includes(a.st);

function resumeText() {
  const r = S.resume;
  return [r.headline, r.summary, r.skills, ...r.projects.map(p => p.title + ' ' + p.tech + ' ' + p.bullets), ...r.exp.map(x => x.role + ' ' + x.org + ' ' + x.bullets), ...r.edu.map(e => e.deg + ' ' + e.inst), r.extras].join(' \n ');
}
const linesOf = t => String(t || '').split('\n').map(s => s.replace(/^[\s•\-*]+/, '').trim()).filter(Boolean);
const bullets = () => S.resume.projects.concat(S.resume.exp).flatMap(x => linesOf(x.bullets));
function resumeScore() {
  const r = S.resume, b = bullets(), txt = resumeText(), words = txt.split(/\s+/).filter(Boolean).length, checks = [];
  const add = (ok, pts, good, bad) => checks.push({ ok: !!ok, pts, msg: ok ? good : bad });
  add(r.name && r.email && r.phone, 10, 'Name, email and phone are present', 'Add your name, email and phone');
  add(r.linkedin || r.portfolio, 5, 'Profile link added', 'Add a LinkedIn or portfolio link');
  add(r.headline, 5, 'Headline names your target role', 'Add a headline with your target role');
  const sw = r.summary.split(/\s+/).filter(Boolean).length;
  add(sw >= 25 && sw <= 70, 10, 'Summary is a good length', sw ? 'Keep the summary between 25 and 70 words (now ' + sw + ')' : 'Write a 2 to 3 line summary');
  const sk = r.skills.split(',').map(s => s.trim()).filter(Boolean);
  add(sk.length >= 8, 10, sk.length + ' skills listed', 'List at least 8 skills (now ' + sk.length + ')');
  add(r.edu.some(e => e.deg && e.inst), 5, 'Education added', 'Add your education');
  const pj = r.projects.filter(p => p.title && p.bullets.trim()).length;
  add(pj >= 2, 15, pj + ' projects with bullet points', 'Add at least 2 projects with bullet points (now ' + pj + ')');
  add(b.length >= 6, 10, b.length + ' bullet points in total', 'Write at least 6 bullet points across projects and experience (now ' + b.length + ')');
  const verb = b.filter(x => VERBS.includes(x.split(/\s+/)[0].toLowerCase())).length;
  add(b.length && verb / b.length >= 0.7, 10, 'Bullets start with action verbs', b.length ? (b.length - verb) + ' bullets do not start with an action verb such as Built, Analysed or Led' : 'Start each bullet with an action verb');
  const num = b.filter(x => /\d/.test(x)).length;
  add(b.length && num / b.length >= 0.5, 10, 'Bullets carry numbers', 'Put a number in at least half your bullets (now ' + num + ' of ' + b.length + ')');
  const weak = WEAK.filter(w => txt.toLowerCase().includes(w));
  add(words > 0 && !weak.length, 5, 'No filler phrases', weak.length ? 'Replace filler phrases: ' + weak.slice(0, 3).join(', ') : 'Start writing to check for filler phrases');
  add(words >= 180 && words <= 550, 5, 'Fits one page (' + words + ' words)', words < 180 ? 'Too thin for a page (' + words + ' words). Aim for 180 to 550' : 'Too long for one page (' + words + ' words)');
  return { total: checks.reduce((s, c) => s + (c.ok ? c.pts : 0), 0), checks, words };
}
const LEX = [...new Set(ROLES.flatMap(r => r.skills.split(',').map(s => s.trim().toLowerCase())).concat('communication,teamwork,leadership,agile,scrum,machine learning,node.js,mongodb,mysql,postgresql,gcp,c++,c#,.net,django,flask,angular,vue,kotlin,swift,android,ios,ms office,powerpoint,google sheets,sap,salesforce,hubspot,photoshop,illustrator,adobe xd,analytics,reporting,forecasting,automation,api,testing,security,cloud,devops,javascript,html,css,react,java,python,sql,excel,git,docker,jira,figma,canva,seo,tally,gst'.split(',')))];
const hasWord = (t, k) => new RegExp('(^|[^a-z0-9+#.])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9+#])').test(t);
function jdMatch() {
  const jd = S.jd.toLowerCase(), res = resumeText().toLowerCase();
  if (jd.trim().split(/\s+/).length < 15) return null;
  const kws = new Map(); LEX.forEach(k => { if (hasWord(jd, k)) kws.set(k, 5); });
  const freq = {};
  jd.replace(/[^a-z0-9+#.\- ]/g, ' ').split(/\s+/).forEach(w => { w = w.replace(/^[.\-]+|[.\-]+$/g, ''); if (w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w)) freq[w] = (freq[w] || 0) + 1; });
  Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([w, c]) => { if (c >= 2 && ![...kws.keys()].some(k => k.split(' ').includes(w))) kws.set(w, Math.min(c, 4)); });
  const list = [...kws.entries()].sort((a, b) => b[1] - a[1]).slice(0, 24); if (!list.length) return null;
  let got = 0, all = 0; const hit = [], miss = [];
  list.forEach(([k, w]) => { all += w; if (hasWord(res, k)) { got += w; hit.push(k); } else miss.push(k); });
  return { pct: Math.round(got / all * 100), hit, miss };
}
function readiness() {
  return Math.round((S.role ? 10 : 0) + roadStats().pct * 30 + Math.min(projDone(), 2) / 2 * 15 + resumeScore().total / 100 * 20 +
    Math.min(S.apps.length, 20) / 20 * 10 + Math.min(practised(), 20) / 20 * 10 + (aptBest() >= 70 ? 5 : 0));
}
const STN = [
  { id: 'compass', name: 'Compass', sub: () => S.role ? role().name : 'Find your direction', done: () => !!S.role, cta: 'Pick the role you will aim for.' },
  { id: 'roadmap', name: 'Roadmap', sub: () => Math.round(roadStats().pct * 100) + '% of 12 weeks', done: () => roadStats().pct >= 0.5, cta: 'Work through this week\'s three tasks.' },
  { id: 'proof', name: 'Proof of work', sub: () => projDone() + ' of 3 projects done', done: () => projDone() >= 1, cta: 'Finish one project you can show a recruiter.' },
  { id: 'resume', name: 'Resume lab', sub: () => 'Score ' + resumeScore().total + ' of 100', done: () => resumeScore().total >= 75, cta: 'Get your resume score to 75 or more.' },
  { id: 'apply', name: 'Applications', sub: () => S.apps.length + ' tracked', done: () => S.apps.length >= 5, cta: 'Track your first five applications.' },
  { id: 'interview', name: 'Interview gym', sub: () => practised() + (practised() === 1 ? ' answer' : ' answers') + ' practised', done: () => practised() >= 10, cta: 'Practise ten answers aloud.' }
];
const nextStop = () => STN.find(s => !s.done());

/* ---------- XP, levels, streak ---------- */
const LEVELS = ['Explorer', 'Learner', 'Builder', 'Applicant', 'Contender', 'Finalist', 'Offer-ready'];
const level = () => Math.floor(S.xp / 150) + 1;
const levelName = () => LEVELS[Math.min(level(), LEVELS.length) - 1];
function streak() {
  let n = 0; const d = new Date();
  if (!S.log[iso(d)]) d.setDate(d.getDate() - 1);
  while (S.log[iso(d)] > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function addXP(n, why) {
  const before = level(); S.xp = Math.max(0, S.xp + n); const d = today(); S.log[d] = Math.max(0, (S.log[d] || 0) + n); save();
  if (n > 0) { if (level() > before) { toast('Level ' + level() + ' reached: ' + levelName()); confetti(); } else if (why) toast('+' + n + ' XP. ' + why); }
  drawRail();
}
function once(key, n, why) { if (S.once[key]) return; S.once[key] = 1; addXP(n, why); }

/* ---------- UI plumbing ---------- */
let view = 'today';
const ui = { week: null, cmpTab: 'quiz', openRole: null, ivTab: 'hr', hints: new Set(), apt: null, confirm: null, rail: false };
let tmr = null, toastT = null;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hide'), 2600); }
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = $('#confetti'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#2B276B', '#0A9C9C', '#225B80', '#C8CCD2', '#22C5C5'];
  const ps = Array.from({ length: 90 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 16, vy: Math.random() * -14 - 3, s: ri(5, 10), c: pick(cols), r: Math.random() * 6 }));
  let f = 0; (function tick() {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.45; p.r += 0.2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); x.restore(); });
    if (++f < 110) requestAnimationFrame(tick); else x.clearRect(0, 0, c.width, c.height);
  })();
}
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (_) {} t.remove(); }
  toast(msg || 'Copied');
}
function modal(html) { const m = $('#modal'); m.innerHTML = '<div role="dialog" aria-modal="true">' + html + '</div>'; m.classList.remove('hide'); const f = m.querySelector('input,button'); if (f) f.focus(); }
function closeModal() { $('#modal').classList.add('hide'); $('#modal').innerHTML = ''; }
function go(v) { if (location.hash === '#' + v) render(); else location.hash = v; }
const lockBox = what => `<div class="lock"><div style="flex:1;min-width:200px"><h3>${esc(what)}</h3><p class="small mute" style="margin:.3rem 0 0">Included in ${esc(CONFIG.BRAND)} Pro: ${esc(CONFIG.PRICE)}, ${esc(CONFIG.PRICE_NOTE)}.</p></div><button class="btn sig" data-a="unlock">Unlock Pro</button></div>`;

function drawRail() {
  const rd = readiness();
  $('#route').innerHTML = STN.map(s => `<li><button class="stn ${s.done() ? 'done' : ''}" data-a="go" data-v="${s.id}" ${view === s.id ? 'aria-current="page"' : ''}><span class="dot"></span><span><b>${s.name}</b><span class="sub">${esc(s.sub())}</span></span></button></li>`).join('') +
    `<li><div class="stn term"><span class="dot"></span><span><b>First offer</b><span class="sub">Readiness ${rd} of 100</span></span></div></li>`;
  document.querySelectorAll('[data-nav]').forEach(b => b.dataset.nav === view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const into = S.xp % 150;
  $('#railfoot').innerHTML = `<div class="row small"><b>Level ${level()}: ${levelName()}</b><span class="right mute">${S.xp} XP</span></div><div class="xpbar"><i style="width:${into / 150 * 100}%"></i></div><div class="small mute">${streak()} day streak</div>` +
    (pro() ? '' : `<button class="btn sig sm" style="margin-top:.7rem;width:100%;justify-content:center" data-a="unlock">Unlock Pro</button>`);
  $('#topxp').textContent = S.xp + ' XP';
}
function render() {
  document.documentElement.dataset.theme = S.theme;
  if (!S.onboarded) { $('#shell').classList.add('hide'); $('#welcome').classList.remove('hide'); $('#welcome').innerHTML = V.welcome(); return; }
  $('#welcome').classList.add('hide'); $('#shell').classList.remove('hide');
  if (!V[view]) view = 'today';
  $('#view').innerHTML = V[view]();
  drawRail(); $('#rail').classList.remove('open');
}

const real = v => v && !/^\[.*\]$/.test(String(v));
const policyLinks = () => `<nav class="small row" style="gap:.3rem 1rem" aria-label="Policies">${[['pricing', 'Pricing'], ['terms', 'Terms'], ['privacy', 'Privacy'], ['refunds', 'Refunds'], ['delivery', 'Delivery'], ['contact', 'Contact'], ['about', 'About']].map(([f, t]) => `<a href="${f}.html" target="_blank" rel="noopener">${t}</a>`).join('')}</nav>`;
/* ---------- views ---------- */
const V = {};
V.welcome = () => `<div class="in stack">
  <div class="brand" style="padding:0"><span class="roundel"></span><span class="brandname">${esc(CONFIG.BRAND)}${CONFIG.BY ? '<small>by ' + esc(CONFIG.BY) + '</small>' : ''}</span></div>
  <h1>Your route to a first job offer.</h1>
  <p style="font-size:1.15rem">Six stops: pick a direction, learn the skills, build proof, write a resume that gets shortlisted, apply with a system, and walk into interviews prepared. Everything you enter stays on this device.</p>
  <div class="grid g2"><label class="f">Your first name<input id="w-name" autocomplete="given-name" placeholder="Aarav"></label>
  <label class="f">Degree or course<input id="w-deg" placeholder="B.Com, B.Tech CSE, BA English"></label></div>
  <div class="row"><button class="btn pri" data-a="start" data-to="quiz">Find my direction (3 minutes)</button><button class="btn" data-a="start" data-to="roles">I already know my target role</button></div>
  <div style="margin-top:2rem">${policyLinks()}</div>
</div>`;

V.today = () => {
  const ns = nextStop(), rd = readiness(), h = new Date().getHours(), hi = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const idx = ns ? STN.indexOf(ns) : STN.length, td = S.log[today()] || 0, due = S.apps.filter(isDue);
  const ms = missions();
  return `<section class="hero">
    <div class="kicker">${hi}${S.name ? ', ' + esc(S.name) : ''}</div>
    <h1>${ns ? 'Next stop: ' + ns.name : 'You are offer-ready.'}</h1>
    <p style="margin:.8rem 0 1.1rem;opacity:.9">${ns ? ns.cta : 'Keep applying and practising until the letter arrives.'}</p>
    <button class="btn sig" data-a="go" data-v="${ns ? ns.id : 'apply'}">${ns ? 'Go to ' + ns.name : 'Open Applications'}</button>
    <div class="linemap"><span class="fill" style="width:${Math.min(idx, 6) / 6 * 86}%"></span>
      ${STN.map((s, i) => `<button class="lm ${s.done() ? 'done' : ''} ${i === idx ? 'here' : ''}" data-a="go" data-v="${s.id}"><i></i><b>${s.name}</b><span>${esc(s.sub())}</span></button>`).join('')}
      <div class="lm term ${idx >= 6 ? 'here' : ''}"><i></i><b>First offer</b><span>${rd} of 100 ready</span></div>
    </div>
  </section>
  <div class="grid g3 keep" style="margin:1.25rem 0">
    <div class="card stat"><b>${rd}<span class="mute" style="font-size:1rem"> / 100</span></b><div class="small mute">Job readiness</div><div class="meter" style="margin-top:.6rem"><i style="width:${rd}%"></i></div></div>
    <div class="card stat"><b>${streak()}</b><div class="small mute">Day streak</div><div class="small" style="margin-top:.6rem">${td >= 30 ? 'Today\'s goal met' : td + ' of 30 XP today'}</div></div>
    <div class="card stat"><b>${S.apps.filter(a => a.st !== 'Wishlist').length}</b><div class="small mute">Applications sent</div><div class="small" style="margin-top:.6rem">${S.apps.filter(a => a.st === 'Interview' || a.st === 'Offer').length} reached interview</div></div>
  </div>
  <div class="grid g2">
    <div class="card"><h3>Today's three moves</h3>
      ${ms.map((m, i) => `<div class="mission"><span class="n">${i + 1}</span><span style="flex:1">${esc(m[0])}</span><button class="btn sm" data-a="go" data-v="${m[1]}">Open</button></div>`).join('')}</div>
    <div class="stack">
      ${due.length ? `<div class="card" style="border-color:var(--sig)"><h3>Follow-ups due</h3>${due.slice(0, 3).map(a => `<div class="mission"><span style="flex:1"><b>${esc(a.co)}</b><br><span class="small mute">${esc(a.role)}, applied ${nice(a.on)}</span></span><button class="btn sm" data-a="msg" data-id="${a.id}">Write message</button></div>`).join('')}</div>` : ''}
      <div class="card"><h3>Worth remembering</h3><p style="margin:.6rem 0 0">${TIPS[new Date().getDate() % TIPS.length]}</p></div>
      ${pro() ? '' : lockBox('Unlock the full route')}
    </div>
  </div>`;
};
function missions() {
  const m = [], r = role(), rs = resumeScore();
  if (!r) m.push(['Take the Compass quiz and pick a route', 'compass']);
  else { const nt = nextTask(); if (nt) m.push(['Week ' + (nt.w + 1) + ': ' + nt.text, 'roadmap']); }
  const due = S.apps.filter(isDue); if (due.length) m.push(['Follow up with ' + due[0].co, 'apply']);
  if (rs.total < 80) m.push(['Resume: ' + rs.checks.find(c => !c.ok).msg, 'resume']);
  if (r && projDone() < 2) m.push(['Move one project forward in Proof of work', 'proof']);
  if (rs.total >= 60) m.push(['Find one opening and save it in Applications', 'apply']);
  m.push(['Practise one interview answer aloud', 'interview'], ['Run a 10-question aptitude sprint', 'interview']);
  return m.slice(0, 3);
}

V.compass = () => {
  const answered = S.quiz.filter(x => x != null).length, full = answered === QUIZ.length;
  const tabs = `<div class="tabs" role="tablist">${[['quiz', 'Quiz'], ['roles', 'All 12 roles']].map(t => `<button role="tab" aria-selected="${ui.cmpTab === t[0]}" data-a="cmptab" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>`;
  let body;
  if (ui.cmpTab === 'quiz' && !full) {
    body = `<p>How much would you enjoy each of these? Go with your first instinct.</p>` +
      QUIZ.map((q, i) => `<div class="q"><b>${i + 1}. ${q[0]}</b><div class="scale">${QUIZ_SCALE.map((s, v) => `<button aria-pressed="${S.quiz[i] === v}" data-a="quiz" data-q="${i}" data-val="${v}">${s}</button>`).join('')}</div></div>`).join('') +
      `<p class="mute" style="margin-top:1rem">${answered} of ${QUIZ.length} answered. Your matches appear when you finish.</p>`;
  } else {
    const list = ui.cmpTab === 'quiz' ? ranked() : ROLES.map(r => ({ r, pct: null }));
    body = (ui.cmpTab === 'quiz' ? `<div class="row" style="margin-bottom:.5rem"><p style="margin:0">Ranked by how well each role fits your answers. A match is a starting point, not a verdict.</p><button class="btn sm right" data-a="requiz">Retake quiz</button></div>` : '') +
      list.map(({ r, pct }) => roleRow(r, pct)).join('');
  }
  return `<div class="head"><div><h2>Compass</h2><p class="mute">Most people know of a handful of careers. Here are twelve that hire freshers.</p></div></div>${tabs}${body}`;
};
function ranked() {
  const u = TRAITS.map(t => QUIZ.reduce((s, q, i) => s + (q[1] === t ? (S.quiz[i] || 0) : 0), 0));
  const mag = v => Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return ROLES.map(r => ({ r, pct: Math.round(r.w.reduce((s, x, i) => s + x * u[i], 0) / (mag(r.w) * mag(u)) * 100) })).sort((a, b) => b.pct - a.pct);
}
function roleRow(r, pct) {
  const open = ui.openRole === r.id, mine = S.role === r.id;
  return `<div class="match"><span class="code">${r.code}</span>
    <div><b style="font-family:var(--display);font-size:1.1rem">${r.name}</b> ${mine ? '<span class="chip go">Your route</span>' : ''}<div class="small mute">${r.tag}</div></div>
    <div class="row">${pct != null ? `<span class="pct">${pct}%</span>` : ''}<button class="btn sm" data-a="openrole" data-r="${r.id}">${open ? 'Hide' : 'Details'}</button></div>
    ${open ? `<div style="grid-column:1/-1" class="card flat stack">
      <div><h4>A normal day</h4><ul style="margin:.4rem 0 0;padding-left:1.2rem">${split(r.day).map(d => `<li>${d}</li>`).join('')}</ul></div>
      <div><h4>Skills employers ask for</h4><div class="row" style="gap:.35rem;margin-top:.4rem">${r.skills.split(',').map(s => `<span class="chip">${s.trim()}</span>`).join('')}</div></div>
      <div class="grid g2"><div><h4>Job titles to search</h4><p class="small" style="margin:.3rem 0 0">${r.titles}</p></div><div><h4>Who hires</h4><p class="small" style="margin:.3rem 0 0">${r.hire}</p></div></div>
      <div><button class="btn pri" data-a="choose" data-r="${r.id}">${mine ? 'Open my roadmap' : 'Choose this route'}</button></div></div>` : ''}
  </div>`;
}

V.roadmap = () => {
  const r = role(); if (!r) return needRole('Roadmap');
  const ws = weeksFor(r), st = roadStats(), nt = nextTask(), openW = ui.week == null ? (nt ? nt.w : 0) : ui.week, isPro = pro();
  const hubs = split(r.hubs); let hubHtml = ''; for (let i = 0; i < hubs.length; i += 2) hubHtml += `<a class="chip" href="${hubs[i + 1]}" target="_blank" rel="noopener">${hubs[i]}</a>`;
  let html = `<div class="head"><div class="row"><span class="code lg">${r.code}</span><div><h2>${r.name} roadmap</h2><p class="mute">Twelve weeks at 8 to 10 hours a week gets you interview-ready on the basics. Mastery comes on the job.</p></div></div></div>
  <div class="card flat"><div class="row"><b>${st.d} of ${st.n} tasks done</b><span class="right mute small">${Math.round(st.pct * 100)}%</span></div><div class="meter" style="margin-top:.5rem"><i style="width:${st.pct * 100}%"></i></div>
  <div class="row small" style="margin-top:.9rem;gap:.4rem"><span class="mute">Free places to learn:</span>${hubHtml}</div></div>`;
  ws.forEach((w, i) => {
    if (i % 3 === 0) html += `<div class="phase">${PHASES[i / 3]} <span class="mute small" style="font-weight:400">weeks ${i + 1} to ${i + 3}</span></div>`;
    const done = w.k.filter((_, j) => S.tasks[tid(r, i, j)]).length, locked = !isPro && i >= r.weeks.length;
    html += `<div class="week"><button class="stn" style="border-radius:0" data-a="week" data-w="${i}" aria-expanded="${openW === i}"><span class="wk">Week ${i + 1}</span><span style="flex:1"><b>${w.t}</b></span>${locked ? '<span class="chip sig">Pro</span>' : `<span class="chip ${done === 3 ? 'go' : ''}">${done}/3</span>`}</button>`;
    if (openW === i) html += `<div class="body">${locked ? lockBox('Weeks 4 to 12') : w.k.map((k, j) => `<label class="task ${S.tasks[tid(r, i, j)] ? 'on' : ''}"><input type="checkbox" data-c="task" data-w="${i}" data-j="${j}" ${S.tasks[tid(r, i, j)] ? 'checked' : ''}><span style="flex:1"><span class="t">${k}</span>${i < 9 ? `<br><a class="small" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(k + ' tutorial for beginners')}">Find a free tutorial</a>` : ''}</span></label>`).join('')}</div>`;
    html += `</div>`;
  });
  return html;
};
const needRole = name => `<div class="head"><h2>${name}</h2></div><div class="empty"><h3>Pick a route first</h3><p class="mute" style="margin:.5rem auto 1rem">${name} is built around your target role.</p><button class="btn pri" data-a="go" data-v="compass">Open Compass</button></div>`;

V.proof = () => {
  const r = role(); if (!r) return needRole('Proof of work');
  const lv = ['Starter', 'Intermediate', 'Standout'], isPro = pro();
  return `<div class="head"><div><h2>Proof of work</h2><p class="mute">Most entry-level ads ask for experience. Finished projects are how a fresher answers that. Build these three for ${r.name}.</p></div></div>` +
    projectsFor(r).map((p, i) => {
      const [t, brief, bul] = split(p), k = r.id + ':' + i, st = S.proj[k] || { st: 'todo', link: '' };
      if (!isPro && i >= r.projects.length) return `<div class="card" style="margin-bottom:1rem"><div class="row"><span class="chip">${lv[i]}</span><span class="chip sig">Pro</span></div><h3 style="margin:.6rem 0">${t}</h3>${lockBox('Intermediate and standout projects')}</div>`;
      return `<div class="card stack" style="margin-bottom:1rem"><div class="row"><span class="chip">${lv[i]}</span>${st.st === 'done' ? '<span class="chip go">Done</span>' : ''}</div>
        <div><h3>${t}</h3><p style="margin:.4rem 0 0">${brief}</p></div>
        <div class="hint" style="margin:0"><b>Example resume bullet</b> (replace the numbers with your own)<br>${bul}<div class="row" style="margin-top:.5rem"><button class="btn sm" data-a="copybul" data-i="${i}">Copy</button><button class="btn sm" data-a="toresume" data-i="${i}">Add project to resume</button></div></div>
        <div class="grid g2"><label class="f" style="margin:0">Status<select data-c="pst" data-i="${i}"><option value="todo" ${st.st === 'todo' ? 'selected' : ''}>Not started</option><option value="doing" ${st.st === 'doing' ? 'selected' : ''}>In progress</option><option value="done" ${st.st === 'done' ? 'selected' : ''}>Done and published</option></select></label>
        <label class="f" style="margin:0">Public link<input data-i="plink" data-n="${i}" value="${esc(st.link)}" placeholder="https://github.com/you/project"></label></div></div>`;
    }).join('');
};

V.resume = () => {
  const r = S.resume, f = (k, label, ph, type) => `<label class="f">${label}<input data-i="r" data-k="${k}" value="${esc(r[k])}" placeholder="${esc(ph || '')}" ${type ? 'type="' + type + '"' : ''}></label>`;
  const li = (list, x, k, label, ph, area) => `<label class="f">${label}${area ? `<textarea data-i="rl" data-l="${list}" data-x="${x}" data-k="${k}" placeholder="${esc(ph)}" rows="4">${esc(r[list][x][k])}</textarea>` : `<input data-i="rl" data-l="${list}" data-x="${x}" data-k="${k}" value="${esc(r[list][x][k])}" placeholder="${esc(ph || '')}">`}</label>`;
  const rl = role(), have = r.skills.toLowerCase(), sugg = rl ? rl.skills.split(',').map(s => s.trim()).filter(s => !have.includes(s.toLowerCase())) : [];
  return `<div class="head"><div><h2>Resume lab</h2><p class="mute">A single-column, text-first resume that screening software can read and a recruiter can skim.</p></div></div>
  <div class="rlayout"><div>
    <h3 style="margin-bottom:.8rem">Contact</h3>
    <div class="grid g2">${f('name', 'Full name', 'Aarav Sharma')}${f('headline', 'Headline (target role)', rl ? rl.name + ' | ' + rl.skills.split(',').slice(0, 3).join(' |') : 'Data Analyst | SQL | Power BI')}${f('email', 'Email', 'you@example.com', 'email')}${f('phone', 'Phone', '+91 98xxxxxx10', 'tel')}${f('city', 'City', 'Pune, Maharashtra')}${f('linkedin', 'LinkedIn URL', 'linkedin.com/in/yourname')}</div>
    ${f('portfolio', 'Portfolio or GitHub URL', 'github.com/yourname')}
    <label class="f">Summary (2 to 3 lines)<textarea data-i="r" data-k="summary" rows="3" placeholder="Final-year B.Com student targeting data analyst roles. Built 2 dashboards and a churn study using SQL, Excel and Power BI. Looking for an entry-level role where I can turn data into decisions.">${esc(r.summary)}</textarea></label>
    <label class="f">Skills (comma separated)<input data-i="r" data-k="skills" value="${esc(r.skills)}" placeholder="SQL, Excel, Power BI, Python"></label>
    ${sugg.length ? `<div class="row small" style="gap:.35rem;margin:-.3rem 0 1rem"><span class="mute">Add only what you can defend in an interview:</span>${sugg.map(s => `<button class="chip" data-a="addskill" data-s="${esc(s)}">+ ${s}</button>`).join('')}</div>` : ''}
    <hr><div class="row"><h3>Projects</h3><button class="btn sm right" data-a="radd" data-l="projects">Add project</button></div>
    ${r.projects.map((p, x) => `<div class="rep" style="margin-top:.75rem"><div class="grid g2">${li('projects', x, 'title', 'Project title', 'Customer churn study')}${li('projects', x, 'tech', 'Tools used', 'Python, pandas, Power BI')}</div>${li('projects', x, 'link', 'Link', 'github.com/you/churn')}${li('projects', x, 'bullets', 'Bullet points (one per line: action verb, what you did, tool, result)', 'Analysed 7,000 customer records with pandas to find 3 churn drivers\nBuilt a Power BI dashboard used by 4 teammates', true)}<button class="btn ghost sm" data-a="rdel" data-l="projects" data-x="${x}">Remove project</button></div>`).join('')}
    <hr><div class="row"><h3>Internships and experience</h3><button class="btn sm right" data-a="radd" data-l="exp">Add experience</button></div>
    ${r.exp.length ? '' : '<p class="small mute" style="margin-top:.5rem">None yet? That is normal for a fresher. Strong projects cover this. Count freelance work, volunteering and college-club roles too.</p>'}
    ${r.exp.map((p, x) => `<div class="rep" style="margin-top:.75rem"><div class="grid g2">${li('exp', x, 'role', 'Role', 'Marketing Intern')}${li('exp', x, 'org', 'Organisation', 'Acme Foods, Jaipur')}</div>${li('exp', x, 'dates', 'Dates', 'May 2026 to Jul 2026')}${li('exp', x, 'bullets', 'Bullet points (one per line)', 'Wrote 12 product posts that reached 18,000 people', true)}<button class="btn ghost sm" data-a="rdel" data-l="exp" data-x="${x}">Remove experience</button></div>`).join('')}
    <hr><div class="row"><h3>Education</h3><button class="btn sm right" data-a="radd" data-l="edu">Add education</button></div>
    ${r.edu.map((p, x) => `<div class="rep" style="margin-top:.75rem"><div class="grid g2">${li('edu', x, 'deg', 'Degree', 'B.Com (Hons)')}${li('edu', x, 'inst', 'College and university', 'XYZ College, Pune University')}${li('edu', x, 'year', 'Year', '2023 to 2026')}${li('edu', x, 'score', 'Score', '8.1 CGPA')}</div>${r.edu.length > 1 ? `<button class="btn ghost sm" data-a="rdel" data-l="edu" data-x="${x}">Remove education</button>` : ''}</div>`).join('')}
    <hr><label class="f">Certifications and achievements (one per line)<textarea data-i="r" data-k="extras" rows="3" placeholder="Google Data Analytics Certificate, 2026\nWinner, college hackathon among 40 teams">${esc(r.extras)}</textarea></label>
    <hr><h3>Job description to match</h3><p class="small mute" style="margin:.3rem 0 .6rem">Paste the full text of a job you want. JD match shows which of its keywords your resume is missing.</p>
    <textarea class="inp" data-i="jd" rows="6" placeholder="Paste the job description here">${esc(S.jd)}</textarea>
  </div><div id="rside">${rside()}</div></div>`;
};
function rside() {
  const rs = resumeScore(), jm = jdMatch(), isPro = pro(), bad = rs.checks.filter(c => !c.ok), good = rs.checks.filter(c => c.ok);
  return `<div class="card stack">
    <div class="row"><div><div class="score" style="color:${rs.total >= 75 ? 'var(--go)' : rs.total >= 50 ? 'var(--ink)' : 'var(--stop)'}">${rs.total}</div><div class="small mute">Resume score out of 100</div></div>
    <div class="right" style="text-align:right">${isPro ? '<button class="btn pri" data-a="print">Save as PDF</button>' : '<button class="btn sig" data-a="unlock">Save as PDF (Pro)</button>'}<br><button class="btn ghost sm" data-a="copyres">Copy as plain text</button></div></div>
    <div>${bad.map(c => `<div class="chk bad"><i></i><span>${esc(c.msg)} <span class="mute">(+${c.pts})</span></span></div>`).join('')}${good.map(c => `<div class="chk"><i></i><span class="mute">${esc(c.msg)}</span></div>`).join('')}</div>
  </div>
  <div class="card stack" style="margin-top:1rem"><h3>JD match</h3>${!isPro ? lockBox('Match your resume to any job description') : !jm ? '<p class="small mute" style="margin:0">Paste a job description on the left to see your keyword match.</p>' :
    `<div class="row"><div class="score" style="font-size:2.4rem">${jm.pct}%</div><div class="small mute">of the important keywords in this job description appear in your resume. Aim for 70% or more.</div></div>
     ${jm.miss.length ? `<div><b class="small">Missing</b><div class="row" style="gap:.35rem;margin-top:.3rem">${jm.miss.map(k => `<span class="chip stop">${esc(k)}</span>`).join('')}</div></div>` : ''}
     <div><b class="small">Found</b><div class="row" style="gap:.35rem;margin-top:.3rem">${jm.hit.map(k => `<span class="chip go">${esc(k)}</span>`).join('') || '<span class="small mute">None yet</span>'}</div></div>
     <p class="small mute" style="margin:0">Work a missing keyword into a bullet only if it is true for you.</p>`}</div>
  <h3 style="margin:1.25rem 0 .6rem">Preview</h3>${sheet()}`;
}
function sheet() {
  const r = S.resume, ct = [r.email, r.phone, r.city, r.linkedin, r.portfolio].filter(Boolean).map(esc).join(' | ');
  const ul = t => { const l = linesOf(t); return l.length ? '<ul>' + l.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : ''; };
  const pj = r.projects.filter(p => p.title), ex = r.exp.filter(p => p.role || p.org), ed = r.edu.filter(e => e.deg || e.inst), xt = linesOf(r.extras);
  return `<div class="sheet"><h1>${esc(r.name) || 'Your name'}</h1>${r.headline ? `<div class="hl">${esc(r.headline)}</div>` : ''}<div class="ct">${ct || 'Email | Phone | City | LinkedIn'}</div>
    ${r.summary ? `<h2>Summary</h2><p>${esc(r.summary)}</p>` : ''}
    ${r.skills ? `<h2>Skills</h2><p>${esc(r.skills)}</p>` : ''}
    ${pj.length ? '<h2>Projects</h2>' + pj.map(p => `<div class="rr">${esc(p.title)}${p.tech ? ' (' + esc(p.tech) + ')' : ''}<span>${esc(p.link)}</span></div>${ul(p.bullets)}`).join('') : ''}
    ${ex.length ? '<h2>Experience</h2>' + ex.map(p => `<div class="rr">${esc(p.role)}${p.org ? ', ' + esc(p.org) : ''}<span>${esc(p.dates)}</span></div>${ul(p.bullets)}`).join('') : ''}
    ${ed.length ? '<h2>Education</h2>' + ed.map(e => `<div class="rr">${esc(e.deg)}${e.inst ? ', ' + esc(e.inst) : ''}<span>${[e.year, e.score].filter(Boolean).map(esc).join(' | ')}</span></div>`).join('') : ''}
    ${xt.length ? '<h2>Certifications and achievements</h2><ul>' + xt.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : ''}</div>`;
}
function resumePlain() {
  const r = S.resume, out = [r.name, r.headline, [r.email, r.phone, r.city, r.linkedin, r.portfolio].filter(Boolean).join(' | ')];
  if (r.summary) out.push('', 'SUMMARY', r.summary);
  if (r.skills) out.push('', 'SKILLS', r.skills);
  const blk = (title, arr, head) => { if (arr.length) { out.push('', title); arr.forEach(p => { out.push(head(p)); linesOf(p.bullets).forEach(b => out.push('- ' + b)); }); } };
  blk('PROJECTS', r.projects.filter(p => p.title), p => p.title + (p.tech ? ' (' + p.tech + ')' : '') + (p.link ? ' ' + p.link : ''));
  blk('EXPERIENCE', r.exp.filter(p => p.role || p.org), p => [p.role, p.org, p.dates].filter(Boolean).join(', '));
  const ed = r.edu.filter(e => e.deg || e.inst); if (ed.length) { out.push('', 'EDUCATION'); ed.forEach(e => out.push([e.deg, e.inst, e.year, e.score].filter(Boolean).join(', '))); }
  const xt = linesOf(r.extras); if (xt.length) { out.push('', 'CERTIFICATIONS AND ACHIEVEMENTS'); xt.forEach(x => out.push('- ' + x)); }
  return out.filter(x => x != null).join('\n');
}

const STAGES = ['Wishlist', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
V.apply = () => {
  const sent = S.apps.filter(a => a.st !== 'Wishlist'), heard = sent.filter(a => a.st !== 'Applied').length, limit = !pro() && S.apps.length >= 5;
  return `<div class="head"><div><h2>Applications</h2><p class="mute">Most applications never get a reply. Track every one, follow up after a week, and the numbers start to move.</p></div></div>
  <div class="grid g3 keep" style="margin-bottom:1rem"><div class="card stat flat"><b>${sent.length}</b><span class="small mute">Sent</span></div><div class="card stat flat"><b>${sent.length ? Math.round(heard / sent.length * 100) : 0}%</b><span class="small mute">Got a response</span></div><div class="card stat flat"><b>${S.apps.filter(isDue).length}</b><span class="small mute">Follow-ups due</span></div></div>
  ${limit ? lockBox('Track more than 5 applications') : `<form class="card flat row" data-f="addapp" style="align-items:flex-end"><label class="f" style="flex:1;min-width:150px;margin:0">Company<input name="co" required placeholder="Company name"></label><label class="f" style="flex:1;min-width:150px;margin:0">Role<input name="role" required placeholder="${role() ? esc(role().titles.split(',')[0]) : 'Job title'}"></label><label class="f" style="flex:1;min-width:150px;margin:0">Job link<input name="link" placeholder="https://"></label><button class="btn pri">Save opening</button></form>`}
  ${S.apps.length ? `<div class="board" style="margin-top:1.25rem">${STAGES.map(st => { const list = S.apps.filter(a => a.st === st); return `<div class="col ${st === 'Offer' ? 'offer' : st === 'Rejected' ? 'rej' : ''} ${list.length ? '' : 'none'}"><h4>${st}<span class="mute">${list.length}</span></h4>${list.map(appCard).join('')}</div>`; }).join('')}</div>` :
    `<div class="empty" style="margin-top:1.25rem"><h3>No openings saved yet</h3><p class="mute" style="margin:.5rem auto 0">Save the first job you want. Search the titles from your Compass role on LinkedIn, Naukri, Internshala or company career pages.</p></div>`}`;
};
const appCard = a => `<div class="app ${isDue(a) ? 'due' : ''}"><b>${esc(a.co)}</b>${esc(a.role)}
  <div class="small mute" style="margin-top:.3rem">${a.on ? 'Applied ' + nice(a.on) : 'Not applied yet'}${a.fu && LIVE.includes(a.st) ? '. Follow up ' + nice(a.fu) : ''}</div>
  ${isDue(a) ? '<span class="chip sig" style="margin-top:.4rem">Follow-up due</span>' : ''}
  <select data-c="stage" data-id="${a.id}" aria-label="Stage for ${esc(a.co)}">${STAGES.map(s => `<option ${s === a.st ? 'selected' : ''}>${s}</option>`).join('')}</select>
  <div class="row" style="margin-top:.5rem;gap:.3rem"><button class="btn sm" data-a="msg" data-id="${a.id}">Message</button>${a.link ? `<a class="btn sm" href="${esc(/^https?:\/\//.test(a.link) ? a.link : 'https://' + a.link)}" target="_blank" rel="noopener">Open</a>` : ''}<button class="btn ghost sm" data-a="delapp" data-id="${a.id}">${ui.confirm === a.id ? 'Confirm remove' : 'Remove'}</button></div></div>`;
function msgModal(id, ti) {
  const a = S.apps.find(x => x.id === id) || { co: '[company]', role: '[role]' }, r = role(), t = TEMPLATES[ti || 0];
  const proofLine = (S.resume.projects.find(p => p.title) || {}).title;
  const fill = t[1].replace(/{company}/g, a.co).replace(/{role}/g, a.role).replace(/{me}/g, S.resume.name || S.name || '[your name]').replace(/{degree}/g, S.degree || '[your degree]')
    .replace(/{target}/g, r ? r.name : '[target role]').replace(/{date}/g, a.on ? nice(a.on) : '[date]').replace(/{skills}/g, S.resume.skills.split(',').slice(0, 4).join(',').trim() || '[top skills]')
    .replace(/{proof}/g, proofLine ? 'built "' + proofLine + '"' : '[one line of proof, such as a project you built]').replace(/{person}/g, '[name]');
  modal(`<h3>Message for ${esc(a.co)}</h3><label class="f" style="margin-top:.8rem">Template<select data-c="tpl" data-id="${id}">${TEMPLATES.map((x, i) => `<option value="${i}" ${i === (ti || 0) ? 'selected' : ''}>${x[0]}</option>`).join('')}</select></label>
    <textarea class="inp" id="msgtext" rows="11">${esc(fill)}</textarea><p class="small mute" style="margin:.5rem 0">Replace anything in [brackets] before you send it.</p>
    <div class="row"><button class="btn pri" data-a="copymsg">Copy message</button><button class="btn" data-a="close">Close</button></div>`);
}

V.interview = () => {
  const r = role(), isPro = pro(), tabs = [['hr', 'Common questions'], ['role', r ? r.name + ' questions' : 'Role questions'], ['star', 'STAR stories'], ['apt', 'Aptitude sprint']];
  let body = '';
  if (ui.ivTab === 'hr') body = hrQs().map((q, i) => qCard('hr:' + i, q)).join('') + (isPro ? '' : lockBox((HR_N - HR_QS.length) + ' more common questions'));
  else if (ui.ivTab === 'role') body = !r ? needRole('Role questions') : roleQs(r).map((q, i) => qCard(r.id + ':' + i, q)).join('') + (isPro ? '' : lockBox('All ' + r.qN + ' ' + r.name + ' questions'));
  else if (ui.ivTab === 'star') body = isPro ? starView() : lockBox('STAR story builder');
  else body = aptView();
  return `<div class="head"><div><h2>Interview gym</h2><p class="mute">Answer aloud against the clock, then compare with what the interviewer is listening for.</p></div><span class="chip">${practised()} practised</span></div>
  <div class="tabs" role="tablist">${tabs.map(t => `<button role="tab" aria-selected="${ui.ivTab === t[0]}" data-a="ivtab" data-t="${t[0]}">${esc(t[1])}</button>`).join('')}</div>${body}`;
};
function qCard(id, q) {
  const [text, hint] = split(q), st = S.iv[id] || {}, running = tmr && tmr.q === id;
  return `<div class="qa"><div class="row" style="align-items:flex-start"><h4 style="flex:1">${text}</h4>${st.r ? `<span class="chip go">Rated ${st.r}/5</span>` : ''}</div>
    <div class="row" style="margin-top:.7rem"><button class="btn sm ${running ? 'sig' : ''}" data-a="timer" data-q="${id}">${running ? 'Stop' : 'Start 2-minute timer'}</button><span class="timer" data-q="${id}">${running ? fmt(tmr.left) : ''}</span>
    ${'speechSynthesis' in window ? `<button class="btn ghost sm" data-a="say" data-t="${esc(text)}">Hear it asked</button>` : ''}<button class="btn ghost sm" data-a="hint" data-q="${id}">${ui.hints.has(id) ? 'Hide' : 'Show'} what they listen for</button></div>
    ${ui.hints.has(id) ? `<div class="hint">${hint}</div>` : ''}
    <textarea class="inp" style="margin-top:.7rem" rows="2" data-i="ivn" data-q="${id}" placeholder="Key points of your answer (optional)">${esc(st.n)}</textarea>
    <div class="row rate" style="margin-top:.6rem"><span class="small mute">After answering aloud, rate yourself:</span>${[1, 2, 3, 4, 5].map(n => `<button aria-pressed="${st.r === n}" aria-label="Rate ${n} of 5" data-a="rate" data-q="${id}" data-n="${n}">${n}</button>`).join('')}</div></div>`;
}
const fmt = s => Math.floor(s / 60) + ':' + pad(s % 60);
function starView() {
  return `<p>Interviewers ask "tell me about a time when…". Prepare four stories and you can answer most of them.</p>
  <form class="card stack" data-f="star"><label class="f" style="margin:0">Story title<input name="title" required placeholder="Led the college fest sponsorship team"></label>
  <div class="grid g2"><label class="f" style="margin:0">Situation: where and when<textarea name="s" rows="2" required></textarea></label><label class="f" style="margin:0">Task: what you had to achieve<textarea name="t" rows="2" required></textarea></label>
  <label class="f" style="margin:0">Action: what you personally did<textarea name="a" rows="3" required></textarea></label><label class="f" style="margin:0">Result: what changed, with a number<textarea name="r" rows="3" required></textarea></label></div>
  <div><button class="btn pri">Save story</button></div></form>
  ${S.stories.map(s => `<div class="qa" style="margin-top:.75rem"><div class="row"><h4 style="flex:1">${esc(s.title)}</h4><button class="btn sm" data-a="copystory" data-id="${s.id}">Copy</button><button class="btn ghost sm" data-a="delstory" data-id="${s.id}">Remove</button></div><p style="margin:.6rem 0 0">${esc([s.s, s.t, s.a, s.r].join(' '))}</p></div>`).join('')}`;
}

/* ---------- aptitude ---------- */
function mk(q, ans, wrong, unit, why) {
  const out = [ans];
  wrong.concat([ans + 1, ans - 1, ans + 2, ans * 2, ans + 5, ans + 10]).forEach(x => { x = Math.round(x * 100) / 100; if (out.length < 4 && x > 0 && !out.includes(x)) out.push(x); });
  out.sort(() => Math.random() - 0.5);
  const f = x => unit === '₹' ? inr(x) : x + (unit || '');
  return { q, opts: out.map(f), a: out.indexOf(ans), why };
}
const GEN = [
  () => { const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), n = ri(4, 40) * 20, a = p * n / 100; return mk(`What is ${p}% of ${n}?`, a, [a + n / 20, a - n / 20, a * 2], '', `${p}% of ${n} = ${p} ÷ 100 × ${n} = ${a}.`); },
  () => { const a = ri(2, 20) * 50, p = pick([10, 20, 30, 40, 50]), b = a * (100 + p) / 100; return mk(`A price rises from ${inr(a)} to ${inr(b)}. What is the percentage increase?`, p, [p + 5, p - 5, Math.round((b - a) / b * 100)], '%', `Increase = ${inr(b - a)}. ${b - a} ÷ ${a} × 100 = ${p}%.`); },
  () => { const c = ri(2, 30) * 100, p = pick([5, 10, 12, 15, 20, 25]), s = c * (100 + p) / 100; return mk(`An item bought for ${inr(c)} is sold for ${inr(s)}. What is the profit percentage?`, p, [p + 5, p - 2, Math.round((s - c) / s * 100)], '%', `Profit = ${inr(s - c)}. ${s - c} ÷ ${c} × 100 = ${p}%.`); },
  () => { let a = ri(1, 5), b = ri(1, 5); if (a === b) b = a + 1; const m = ri(2, 20) * 50, T = (a + b) * m; return mk(`${inr(T)} is shared between Asha and Ravi in the ratio ${a}:${b}. How much does Asha get?`, a * m, [b * m, T / 2, a * m + m], '₹', `One part = ${inr(T)} ÷ ${a + b} = ${inr(m)}. Asha gets ${a} parts = ${inr(a * m)}.`); },
  () => { const [a, b, c] = pick([[3, 6, 2], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [4, 12, 3], [15, 30, 10], [6, 30, 5], [12, 36, 9], [8, 24, 6]]); return mk(`A can finish a job in ${a} days and B in ${b} days. Working together, how many days will they take?`, c, [(a + b) / 2, a + b, c + 1], ' days', `In one day they finish 1/${a} + 1/${b} = 1/${c} of the job, so ${c} days.`); },
  () => { const s = ri(4, 9) * 10, t = ri(2, 5); let T = ri(2, 8); if (T === t) T++; return mk(`A train covers ${s * t} km in ${t} hours. At the same speed, how many hours will it take to cover ${s * T} km?`, T, [T + 1, T - 1, t + T], ' hours', `Speed = ${s * t} ÷ ${t} = ${s} km/h. Time = ${s * T} ÷ ${s} = ${T} hours.`); },
  () => { const P = ri(2, 20) * 1000, r = pick([5, 6, 8, 10, 12]), t = ri(2, 5), a = P * r * t / 100; return mk(`What is the simple interest on ${inr(P)} at ${r}% per year for ${t} years?`, a, [P * r / 100, a + P * r / 100, a + P], '₹', `Interest = P × R × T ÷ 100 = ${P} × ${r} × ${t} ÷ 100 = ${inr(a)}.`); },
  () => { const n = ri(4, 8), A = ri(20, 60), B = A + ri(1, 5), x = (n + 1) * B - n * A; return mk(`The average of ${n} numbers is ${A}. When one more number is added, the average becomes ${B}. What is the new number?`, x, [B, A + B, x - n, x + n], '', `New total = ${n + 1} × ${B} = ${(n + 1) * B}. Old total = ${n} × ${A} = ${n * A}. Difference = ${x}.`); },
  () => {
    const k = ri(0, 3); let t, nx, why;
    if (k === 0) { const a = ri(2, 20), d = ri(3, 9); t = [0, 1, 2, 3].map(i => a + i * d); nx = a + 4 * d; why = `Each term adds ${d}.`; }
    else if (k === 1) { const a = ri(2, 5), r = pick([2, 3]); t = [0, 1, 2, 3].map(i => a * Math.pow(r, i)); nx = a * Math.pow(r, 4); why = `Each term is multiplied by ${r}.`; }
    else if (k === 2) { const s = ri(2, 7); t = [0, 1, 2, 3].map(i => (s + i) * (s + i)); nx = (s + 4) * (s + 4); why = `These are the squares of ${s}, ${s + 1}, ${s + 2}, ${s + 3}; next is ${s + 4} squared.`; }
    else { const a = ri(1, 10); t = [a, a + 2, a + 6, a + 12]; nx = a + 20; why = 'The gaps grow by 2 each time: +2, +4, +6, then +8.'; }
    return mk(`What comes next? ${t.join(', ')}, …`, nx, [nx + 2, nx - 2, nx + t[1] - t[0]], '', why + ` Answer: ${nx}.`);
  }
];
function aptView() {
  const a = ui.apt, used = S.apt.length, locked = !pro() && used >= 3;
  if (!a) return `<div class="card stack"><h3>Ten questions, eight minutes</h3><p>Percentages, ratios, time and work, interest, averages and series: the kinds of question that open most fresher hiring tests. Every sprint is freshly generated.</p>
    <div class="row">${locked ? '' : '<button class="btn pri" data-a="aptstart">Start sprint</button>'}${used ? `<span class="mute small">Best ${aptBest()}%. Sprints completed: ${used}</span>` : ''}</div>${locked ? lockBox('Unlimited aptitude sprints') : ''}</div>`;
  if (a.i >= a.qs.length) { const pct = Math.round(a.right / a.qs.length * 100); return `<div class="card stack"><div class="score">${pct}%</div><p>${a.right} of ${a.qs.length} correct in ${fmt(Math.round((a.end - a.start) / 1000))}. ${pct >= 70 ? 'That clears the usual cut-off range. Keep the speed.' : 'Review the working for the ones you missed, then go again.'}</p><div><button class="btn pri" data-a="aptstart">New sprint</button> <button class="btn" data-a="aptquit">Done</button></div></div>`; }
  const q = a.qs[a.i];
  return `<div class="card stack"><div class="row"><span class="chip">Question ${a.i + 1} of ${a.qs.length}</span><span class="right mute small">${a.right} correct</span></div><h3 style="line-height:1.35">${q.q}</h3>
    <div>${q.opts.map((o, i) => `<button class="opt ${a.picked != null ? (i === q.a ? 'ok' : i === a.picked ? 'no' : '') : ''}" data-a="aptpick" data-n="${i}" ${a.picked != null ? 'disabled' : ''}>${o}</button>`).join('')}</div>
    ${a.picked != null ? `<div class="hint" style="margin:0"><b>${a.picked === q.a ? 'Correct.' : 'Not quite.'}</b> ${q.why}</div><div><button class="btn pri" data-a="aptnext">${a.i === a.qs.length - 1 ? 'See result' : 'Next question'}</button></div>` : ''}</div>`;
}

/* ---------- AI coach ---------- */
function prompts() {
  const r = role(), rn = r ? r.name : '[your target role]', sk = r ? r.skills : '[key skills]', nt = nextTask();
  const res = resumeScore().words > 30 ? resumePlain() : '[paste your resume here]', jd = S.jd.trim() || '[paste the job description here]';
  const pl = r ? projectsFor(r) : [], pj = r ? split(pl[Math.min(projDone(), pl.length - 1)]) : []; pj[0] = pj[0] || '[project name]'; pj[1] = pj[1] || '[what the project is]';
  return [
    ['Mock interviewer', 'A full practice interview with feedback after every answer.', `Act as a senior interviewer hiring a fresher for a ${rn} role in India. Interview me one question at a time: 2 introduction questions, 4 technical questions on ${sk}, and 2 scenario questions. Wait for my answer after each question. After each answer, score it out of 10, say what was missing, and show a stronger answer in under 120 words. At the end give an overall verdict and the top 3 things I should fix.\n\nMy resume:\n${res}`],
    ['Concept tutor', 'Learn the next task on your roadmap with an exercise and a quiz.', `Teach me "${nt ? nt.text : '[topic]'}" as a beginner preparing for a ${rn} job. Explain it in simple words with one everyday example, then give me a 20-minute hands-on exercise, then ask me 5 questions one at a time to check I understood. Correct me when I am wrong.`],
    ['Resume critic', 'A recruiter-style review of the resume you built here.', `You screen fresher resumes for ${rn} roles. Review my resume below. Give: (1) a score out of 100, (2) the 5 biggest problems in order, (3) a rewrite of every weak bullet using "action verb + what I did + tool + measurable result". Do not invent facts; ask me for any number you need. Keep it to one page.\n\nResume:\n${res}`],
    ['Tailor to a job', 'Line your resume up with one specific job description.', `Compare my resume with this job description. List: (1) the 10 most important keywords in the JD, (2) which my resume already shows, (3) which are missing, (4) honest ways to reflect the missing ones using only what I have actually done, (5) a rewritten 3-line summary for this job. Do not invent experience.\n\nJob description:\n${jd}\n\nResume:\n${res}`],
    ['Project mentor', 'Break your next portfolio project into small steps.', `I am building this portfolio project for a ${rn} role: "${pj[0]}: ${pj[1]}". Break it into 8 steps of 1 to 2 hours each, list the free tools I need, warn me about the 3 most common mistakes, and tell me how to present the result to a recruiter in 3 lines.`],
    ['Recruiter note', 'A short, specific message for a job you are applying to.', `Write a 120-word message I can send to a recruiter for the job below. Use only facts from my resume. Sound like a confident fresher, not a template. Avoid words like "passionate" and "hardworking". End with a clear ask for a short call.\n\nJob description:\n${jd}\n\nResume:\n${res}`]
  ];
}
V.coach = () => `<div class="head"><div><h2>AI coach</h2><p class="mute">Each prompt is filled in with your role, resume and roadmap. Copy it into any AI chatbot you already use, such as ChatGPT, Gemini, Claude or Copilot.</p></div></div>` +
  prompts().map((p, i) => !pro() && i >= 2 ? '' : `<div class="card" style="margin-bottom:1rem"><div class="row"><div style="flex:1;min-width:200px"><h3>${p[0]}</h3><p class="small mute" style="margin:.2rem 0 0">${p[1]}</p></div><button class="btn pri" data-a="copyprompt" data-i="${i}">Copy prompt</button></div><pre class="prompt">${esc(p[2])}</pre></div>`).join('') + (pro() ? '' : lockBox('Four more coach prompts'));

V.settings = () => `<div class="head"><h2>Settings</h2></div><div class="grid g2">
  <div class="card stack"><h3>You</h3><label class="f">First name<input data-i="me" data-k="name" value="${esc(S.name)}"></label><label class="f">Degree or course<input data-i="me" data-k="degree" value="${esc(S.degree)}"></label>
    <div><button class="btn" data-a="theme">Switch to ${S.theme === 'dark' ? 'light' : 'dark'} mode</button></div></div>
  <div class="card stack"><h3>Licence</h3>${pro() && S.lic ? `<p><span class="chip go">Pro active</span></p><p class="small" style="margin:0">Licensed to ${esc(S.lic.email)}<br>Licence key: <b>${esc(S.lic.key)}</b></p>
    <p class="small mute">To use Pro on another phone or laptop, choose Unlock Pro there, then Restore purchase with this email and key. It works on up to ${esc(S.lic.max || 3)} devices.</p>
    <div class="row"><button class="btn sm" data-a="copykey">Copy key</button><button class="btn ghost sm" data-a="release">${ui.confirm === 'release' ? 'Confirm: remove Pro from this device' : 'Remove Pro from this device'}</button></div>`
    : S.lic ? `<p>Pro is saved on this device but needs a quick check online.</p><div><button class="btn pri" data-a="recheck">Check again</button></div>`
    : `<p>You are on the free preview.</p><div><button class="btn sig" data-a="unlock">Unlock Pro</button></div>`}</div>
  <div class="card stack"><h3>Your data</h3><p class="small mute">Everything is stored in this browser on this device. Nothing is uploaded. Download a backup before you clear browser data or switch devices.</p>
    <div class="row"><button class="btn" data-a="export">Download backup</button><label class="btn">Restore backup<input type="file" accept=".json,application/json" data-c="import" style="display:none"></label></div>
    <div><button class="btn ghost" data-a="reset">${ui.confirm === 'reset' ? 'Confirm: erase everything' : 'Erase all my data'}</button></div></div>
  <div class="card stack"><h3>About</h3><p class="small mute">${esc(CONFIG.BRAND)} is a self-paced preparation tool. It does not guarantee a job or an interview, and the resume score is a guide, not the verdict of any employer's software.</p>${real(CONFIG.SUPPORT) ? `<p class="small">Help: ${esc(CONFIG.SUPPORT)}</p>` : ''}${policyLinks()}</div></div>`;

function unlockModal(o) {
  o = o || {};
  modal(`<h2>${esc(CONFIG.BRAND)} Pro</h2><p style="margin:.6rem 0">All 12 weeks of every roadmap, every project brief, JD match, PDF export, unlimited application tracking, the full question bank, STAR builder, unlimited aptitude sprints and all coach prompts.</p>
  <p><b style="font-family:var(--display);font-size:1.6rem">${esc(CONFIG.PRICE)}</b> <span class="mute">${esc(CONFIG.PRICE_NOTE)}</span></p>
  ${o.err ? `<p class="small" role="alert" style="color:var(--stop)">${esc(o.err)}</p>` : ''}
  ${!canPay() ? `<p class="hint">Buying and restoring work when the app is opened from its web address, not from a file on your computer.</p>` : `
  <label class="f">Email for your licence<input id="buy-email" type="email" autocomplete="email" value="${esc(o.email != null ? o.email : S.resume.email)}" placeholder="you@example.com"></label>
  <button class="btn sig" data-a="buy" ${o.busy ? 'disabled' : ''}>${o.busy ? 'Opening secure payment…' : 'Pay ' + esc(CONFIG.PRICE) + ' with Razorpay'}</button>
  <p class="small mute" style="margin-top:.5rem">UPI, cards, net banking and wallets. Razorpay handles the payment; this app never sees your card or bank details. By paying you agree to the <a href="terms.html" target="_blank" rel="noopener">terms</a> and <a href="refunds.html" target="_blank" rel="noopener">refund policy</a>.</p>
  <hr><h4>Already bought?</h4>
  <label class="f" style="margin-top:.6rem">Email you paid with<input id="rs-email" type="email" autocomplete="email" value="${esc(o.rEmail || '')}"></label>
  <label class="f">Payment ID or licence key<input id="rs-code" placeholder="pay_… or CR-XXXX-XXXX-XXXX" value="${esc(o.rCode || '')}" autocapitalize="off" spellcheck="false"></label>
  <p class="small mute" style="margin-top:-.4rem">Your payment ID starts with pay_ and is in the receipt email from Razorpay.</p>
  <button class="btn pri" data-a="restore" ${o.busy ? 'disabled' : ''}>Restore purchase</button>`}
  <div class="row" style="margin-top:1rem"><button class="btn" data-a="close">Close</button></div>`);
}

/* ---------- actions ---------- */
const A = {
  go: el => { ui.confirm = null; go(el.dataset.v); },
  menu: () => $('#rail').classList.toggle('open'),
  start: el => { S.name = $('#w-name').value.trim(); S.degree = $('#w-deg').value.trim(); S.onboarded = true; ui.cmpTab = el.dataset.to; save(); view = 'compass'; if (location.hash !== '#compass') location.hash = 'compass'; render(); },
  cmptab: el => { ui.cmpTab = el.dataset.t; render(); },
  quiz: el => { S.quiz[+el.dataset.q] = +el.dataset.val; save(); const done = S.quiz.every(x => x != null); if (done) { once('quiz', 30, 'Quiz complete'); render(); scrollTo(0, 0); } else { el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); const p = $('#view p.mute:last-child'); if (p) p.textContent = S.quiz.filter(x => x != null).length + ' of ' + QUIZ.length + ' answered. Your matches appear when you finish.'; } },
  requiz: () => { S.quiz = Array(QUIZ.length).fill(null); save(); render(); },
  openrole: el => { ui.openRole = ui.openRole === el.dataset.r ? null : el.dataset.r; render(); },
  choose: el => { S.role = el.dataset.r; ui.week = null; save(); once('role', 30, 'Route chosen'); go('roadmap'); },
  week: el => { const w = +el.dataset.w; ui.week = ui.week === w ? -1 : w; render(); },
  copybul: el => copy(split(projectsFor(role())[+el.dataset.i])[2], 'Bullet copied'),
  toresume: el => { const [t, , b] = split(projectsFor(role())[+el.dataset.i]); const ps = S.resume.projects; if (ps.length === 1 && !ps[0].title && !ps[0].bullets) ps.pop(); ps.push({ title: t, tech: '', link: (S.proj[role().id + ':' + el.dataset.i] || {}).link || '', bullets: b }); save(); toast('Added to your resume. Replace the example numbers with your own.'); drawRail(); },
  addskill: el => { const r = S.resume; r.skills = (r.skills.trim() ? r.skills.trim().replace(/,\s*$/, '') + ', ' : '') + el.dataset.s; save(); render(); },
  radd: el => { const l = el.dataset.l; S.resume[l].push(l === 'projects' ? { title: '', tech: '', link: '', bullets: '' } : l === 'exp' ? { role: '', org: '', dates: '', bullets: '' } : { deg: '', inst: '', year: '', score: '' }); save(); render(); },
  rdel: el => { S.resume[el.dataset.l].splice(+el.dataset.x, 1); save(); render(); },
  print: () => { $('#print-root').innerHTML = sheet(); once('pdf', 20, 'Resume exported'); setTimeout(() => window.print(), 50); },
  copyres: () => copy(resumePlain(), 'Resume copied as plain text'),
  msg: el => msgModal(el.dataset.id, 0),
  copymsg: () => copy($('#msgtext').value, 'Message copied'),
  delapp: el => { if (ui.confirm !== el.dataset.id) { ui.confirm = el.dataset.id; render(); return; } S.apps = S.apps.filter(a => a.id !== el.dataset.id); ui.confirm = null; save(); render(); },
  ivtab: el => { ui.ivTab = el.dataset.t; render(); },
  hint: el => { const q = el.dataset.q; ui.hints.has(q) ? ui.hints.delete(q) : ui.hints.add(q); render(); },
  say: el => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(el.dataset.t); u.rate = 0.95; u.lang = 'en-IN'; speechSynthesis.speak(u); } catch (e) {} },
  timer: el => {
    const q = el.dataset.q, same = tmr && tmr.q === q; if (tmr) { clearInterval(tmr.h); tmr = null; } if (same) { render(); return; }
    tmr = { q, left: 120, h: setInterval(() => { if (!tmr) return; tmr.left--; const t = document.querySelector('.timer[data-q="' + q + '"]'); if (t) t.textContent = fmt(Math.max(tmr.left, 0)); if (tmr.left <= 0) { clearInterval(tmr.h); tmr = null; toast('Two minutes. Wrap up your answer.'); } }, 1000) }; render();
  },
  rate: el => { const q = el.dataset.q, first = !(S.iv[q] && S.iv[q].r); S.iv[q] = Object.assign({}, S.iv[q], { r: +el.dataset.n }); save(); render(); if (first) addXP(20, 'Answer practised'); },
  copystory: el => { const s = S.stories.find(x => x.id === el.dataset.id); copy([s.s, s.t, s.a, s.r].join(' '), 'Story copied'); },
  delstory: el => { S.stories = S.stories.filter(x => x.id !== el.dataset.id); save(); render(); },
  aptstart: () => { ui.apt = { qs: Array.from({ length: 10 }, (_, i) => GEN[i % GEN.length]()).sort(() => Math.random() - 0.5), i: 0, right: 0, picked: null, start: Date.now() }; render(); },
  aptpick: el => { const a = ui.apt; if (a.picked != null) return; a.picked = +el.dataset.n; if (a.picked === a.qs[a.i].a) a.right++; render(); },
  aptnext: () => { const a = ui.apt; a.i++; a.picked = null; if (a.i >= a.qs.length) { a.end = Date.now(); const pct = Math.round(a.right / a.qs.length * 100); S.apt.push({ d: today(), s: pct }); save(); render(); addXP(a.right * 4, 'Sprint finished'); } else render(); },
  aptquit: () => { ui.apt = null; render(); },
  copyprompt: el => { copy(prompts()[+el.dataset.i][2], 'Prompt copied. Paste it into your AI chatbot.'); once('prompt' + el.dataset.i, 5); },
  theme: () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); render(); },
  unlock: () => unlockModal(),
  close: closeModal,
  buy: async () => {
    const email = ($('#buy-email').value || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return unlockModal({ err: 'Enter a valid email. Your licence is tied to it.', email });
    unlockModal({ busy: true, email });
    try {
      const o = await api('order', { email });
      await loadRazorpay();
      closeModal();
      const rz = new window.Razorpay({
        key: o.keyId, amount: o.amount, currency: o.currency, order_id: o.orderId,
        name: CONFIG.BRAND, description: CONFIG.BRAND + ' Pro licence', prefill: { email }, theme: { color: '#2B276B' },
        handler: async resp => {
          toast('Payment received. Activating Pro…');
          try { grant(await api('verify', Object.assign({ device: S.device }, resp))); celebrate(); }
          catch (e) { unlockModal({ err: e.message + ' If money was deducted, use Restore purchase below with this payment ID.', email, rEmail: email, rCode: resp.razorpay_payment_id || '' }); }
        },
        modal: { ondismiss: () => toast('Payment window closed.') }
      });
      rz.on('payment.failed', r => toast('That payment did not go through' + (r && r.error && r.error.description ? ': ' + r.error.description : '') + '. You can try again in the payment window.'));
      rz.open();
    } catch (e) {
      unlockModal(e.info && e.info.owned ? { err: e.message, email, rEmail: email } : { err: e.message, email });
    }
  },
  restore: async () => {
    const email = ($('#rs-email').value || '').trim().toLowerCase(), code = ($('#rs-code').value || '').trim();
    if (!email || !code) return unlockModal({ err: 'Enter your email and your payment ID or licence key.', rEmail: email, rCode: code });
    unlockModal({ busy: true, rEmail: email, rCode: code });
    try { grant(await api('restore', { email, code, device: S.device })); celebrate(); }
    catch (e) { unlockModal({ err: e.message, rEmail: email, rCode: code }); }
  },
  copykey: () => copy(S.lic.key, 'Licence key copied'),
  recheck: async () => { await refreshLicence(true); render(); toast(pro() ? 'Pro is active.' : 'Still could not confirm Pro. Check your connection.'); },
  release: async () => {
    if (ui.confirm !== 'release') { ui.confirm = 'release'; render(); return; }
    ui.confirm = null; try { await api('release', { key: S.lic.key, device: S.device }); } catch (e) {}
    dropLicence('Pro removed from this device. Your licence still works on your other devices.'); render();
  },
  export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = CONFIG.BRAND.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-backup-' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove(); toast('Backup downloaded'); },
  reset: () => { if (ui.confirm !== 'reset') { ui.confirm = 'reset'; render(); return; } const keep = { lic: S.lic, proCache: S.proCache, device: S.device }; S = Object.assign(blank(), keep); ui.confirm = null; save(); view = 'today'; render(); }
};
document.addEventListener('click', e => {
  if (e.target.id === 'modal') return closeModal();
  const el = e.target.closest('[data-a]'); if (!el) { if (!e.target.closest('#rail')) $('#rail').classList.remove('open'); return; }
  if (el.tagName === 'A') return; e.preventDefault(); A[el.dataset.a](el, e);
});
document.addEventListener('input', e => {
  const el = e.target, i = el.dataset.i; if (!i) return;
  if (i === 'r') S.resume[el.dataset.k] = el.value;
  else if (i === 'rl') S.resume[el.dataset.l][+el.dataset.x][el.dataset.k] = el.value;
  else if (i === 'jd') S.jd = el.value;
  else if (i === 'ivn') { S.iv[el.dataset.q] = Object.assign({}, S.iv[el.dataset.q], { n: el.value }); save(); return; }
  else if (i === 'me') { S[el.dataset.k] = el.value; save(); return; }
  else if (i === 'plink') { const k = role().id + ':' + el.dataset.n; S.proj[k] = Object.assign({ st: 'todo', link: '' }, S.proj[k], { link: el.value }); save(); return; }
  save(); const side = $('#rside'); if (side) side.innerHTML = rside();
  if (resumeScore().total >= 80) once('resume80', 50, 'Resume score reached 80');
});
document.addEventListener('change', e => {
  const el = e.target, c = el.dataset.c; if (!c) return;
  if (c === 'task') { const r = role(), k = tid(r, +el.dataset.w, +el.dataset.j); if (el.checked) S.tasks[k] = 1; else delete S.tasks[k]; ui.week = +el.dataset.w; save(); render(); addXP(el.checked ? 10 : -10, 'Task done'); }
  else if (c === 'pst') { const k = role().id + ':' + el.dataset.i; S.proj[k] = Object.assign({ st: 'todo', link: '' }, S.proj[k], { st: el.value }); save(); render(); if (el.value === 'done') once('proj' + k, 60, 'Project finished'); }
  else if (c === 'stage') { const a = S.apps.find(x => x.id === el.dataset.id), to = el.value; a.st = to; if (to !== 'Wishlist' && !a.on) { a.on = today(); a.fu = plusDays(7); } if (LIVE.includes(to) && to !== 'Applied') a.fu = plusDays(5); save(); render();
    if (to === 'Applied') once('ap' + a.id, 15, 'Application sent'); else if (to === 'Interview') once('in' + a.id, 30, 'Interview stage'); else if (to === 'Offer') { once('of' + a.id, 100, 'Offer'); confetti(); toast('An offer. Congratulations.'); } else if (to === 'Rejected') once('rj' + a.id, 10, 'Logged. On to the next one.'); }
  else if (c === 'tpl') msgModal(el.dataset.id, +el.value);
  else if (c === 'import') { const f = el.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const o = JSON.parse(rd.result); if (!o || o.v !== 1) throw 0; const dev = S.device; S = Object.assign(blank(), o); S.resume = Object.assign(blank().resume, o.resume || {}); S.device = dev; S.proCache = null; PRO = null; save(); render(); toast('Backup restored'); refreshLicence(true); } catch (x) { toast('That file is not a valid backup'); } }; rd.readAsText(f); }
});
document.addEventListener('submit', e => {
  const f = e.target.dataset.f; if (!f) return; e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
  if (f === 'addapp') { S.apps.push({ id: uid(), co: d.co.trim(), role: d.role.trim(), link: d.link.trim(), st: 'Wishlist', on: '', fu: '' }); save(); render(); addXP(5, 'Opening saved'); }
  else if (f === 'star') { S.stories.push({ id: uid(), title: d.title.trim(), s: d.s.trim(), t: d.t.trim(), a: d.a.trim(), r: d.r.trim() }); save(); render(); addXP(25, 'Story saved'); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
window.addEventListener('hashchange', () => { view = location.hash.slice(1) || 'today'; ui.confirm = null; render(); scrollTo(0, 0); });

load();
const brandHtml = () => esc(CONFIG.BRAND) + (CONFIG.BY ? '<small>by ' + esc(CONFIG.BY) + '</small>' : '');
document.title = CONFIG.BRAND + (CONFIG.BY ? ' by ' + CONFIG.BY : '') + ': ' + CONFIG.TAGLINE;
document.querySelectorAll('.brandname').forEach(n => n.innerHTML = brandHtml());
if (!S.device) { S.device = uid() + uid() + uid(); save(); }
if (S.lic && S.proCache && S.proCache.data) PRO = S.proCache.data;
view = location.hash.slice(1) || 'today';
render();
refreshLicence();
