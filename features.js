/* ЕНТ by Santix — v3.0: темы и шпаргалки, слабые темы, задача дня, достижения, напоминания, темы оформления */
"use strict";

/* ───────────── СТАТИСТИКА ПО ТЕМАМ ───────────── */
function recordAnswer(q, ok) {
  const st = LS.get("tstat", {}), k = q.s + "|" + topicOf(q.s, q.raw || q);
  const v = st[k] || [0, 0]; v[1]++; if (ok) v[0]++; st[k] = v; LS.set("tstat", st);
  const c = LS.get("cnt", { a: 0, c: 0 }); c.a++; if (ok) c.c++; LS.set("cnt", c);
}
function topicStats(sid) {
  const st = LS.get("tstat", {}), out = [];
  for (const k in st) { const [s, t] = k.split("|"); if (sid && s !== sid) continue; const [c, n] = st[k]; out.push({ s, t, c, n, pct: Math.round(c / n * 100) }); }
  return out;
}
const weakList = () => topicStats().filter(x => x.n >= 3 && x.pct < 80).sort((a, b) => a.pct - b.pct || b.n - a.n);
const pctColor = p => p >= 80 ? "#2ee59d" : p >= 50 ? "#ffc83d" : "#ff5c7a";

/* ───────────── ВОПРОСЫ ПО ТЕМЕ ───────────── */
function topicPool(sid, topic) { return SUBJECTS[sid].q.filter(q => topicOf(sid, q) === topic); }
function pickTopic(sid, topic, n) {
  const pool = shuffle(topicPool(sid, topic)).sort((x, y) => seenN(sid, x) - seenN(sid, y));
  const single = pool.filter(x => !x.multi), multi = pool.filter(x => x.multi);
  const nm = Math.min(multi.length, Math.max(1, Math.round(n / 8)));
  let list = single.slice(0, n - nm).concat(multi.slice(0, nm));
  if (list.length < n) list = list.concat(single.slice(n - nm)).slice(0, n);
  const g = GEN[SUBJECTS[sid].gen];
  if (g && list.length < n) {
    const seen = new Set(list.map(x => x.q)), rg = recentGen();
    for (let i = 0; i < 300 && list.length < n; i++) { const q = pick(g)(); if (!seen.has(q.q) && (i > 150 || !rg.has(q.q)) && topicOf(sid, q) === topic) { seen.add(q.q); list.splice(list.length - list.filter(x => x.multi).length, 0, q); } }
  }
  // контекстные задания тянут за собой свой текст — держим их рядом
  return list.map(x => prep(sid, x));
}
const genHasTopic = (sid, topic) => { const g = GEN[SUBJECTS[sid].gen]; if (!g) return false; for (let i = 0; i < 40; i++) if (topicOf(sid, g[i % g.length]()) === topic) return true; return false; };
function weakQuestions() {
  const w = weakList().slice(0, 4); if (!w.length) return [];
  const per = Math.ceil(20 / w.length); let qs = [];
  w.forEach(x => { qs = qs.concat(pickTopic(x.s, x.t, per)); });
  return shuffle(qs).slice(0, 20);
}

/* ───────────── ЭКРАН: ТЕМЫ И ШПАРГАЛКИ ───────────── */
function topics(p) {
  if (!p.sid) {
    $app.innerHTML = `<div class="screen">${topBar("Темы и шпаргалки", "Выбери предмет")}
    <div class="card"><p>📖 По каждой теме — краткая теория (шпаргалка) и тренировка только по этой теме. Точность по темам копится автоматически.</p></div>
    <div class="grid">${Object.keys(SUBJECTS).map(id => { const s = SUBJECTS[id], n = topicNames(id).length; return `<button class="scard" style="background:linear-gradient(140deg,${s.color[0]},${s.color[1]})" onclick="go('topics',{sid:'${id}'})">${art(id)}<div><h3>${s.name}</h3><small>${n} ${n === 1 ? "тема" : n < 5 ? "темы" : "тем"}</small></div></button>`; }).join("")}</div></div>`;
    return;
  }
  const sid = p.sid, s = SUBJECTS[sid], st = {}; topicStats(sid).forEach(x => st[x.t] = x);
  const rows = topicNames(sid).map((t, i) => {
    const n = topicPool(sid, t).length, gen = genHasTopic(sid, t), x = st[t];
    return `<div class="trow"><div class="tn"><b>${esc(t)}</b><small>${n} вопр.${gen ? " + ∞ задач" : ""}${x ? ` · точность <span style="color:${pctColor(x.pct)}">${x.pct}%</span> (${x.c}/${x.n})` : ""}</small>
    ${x ? `<div class="bar"><i style="width:${x.pct}%;background:${pctColor(x.pct)}"></i></div>` : ""}</div>
    <div class="tb"><button class="chip" onclick="go('theory',{sid:'${sid}',i:${i}})">📖</button>${n || gen ? `<button class="chip go" onclick="startTopic('${sid}',${i})">▶</button>` : ""}</div></div>`;
  }).join("");
  $app.innerHTML = `<div class="screen">${topBar(s.name, "Темы: 📖 шпаргалка · ▶ тренировка")}
  <div class="card tlist">${rows}</div>
  <div class="btns"><button class="btn ghost" onclick="subjectSheet('${sid}')">Другие режимы по предмету</button></div></div>`;
}
function startTopic(sid, i) {
  const t = topicNames(sid)[i], n = Math.min(15, topicPool(sid, t).length + (genHasTopic(sid, t) ? 15 : 0));
  if (!n) return toast("В этой теме пока нет вопросов");
  startSession({ mode: "topic", sid, topic: t, count: n, title: SUBJECTS[sid].short + " · " + t });
}
function theory(p) {
  const sid = p.sid, names = topicNames(sid), i = +p.i || 0, t = names[i], lines = (THEORY[sid] || {})[t] || [];
  const x = topicStats(sid).find(y => y.t === t);
  $app.innerHTML = `<div class="screen">${topBar("📖 " + esc(t), SUBJECTS[sid].name)}
  <div class="card cheat">${art(sid, true)}<ul>${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul></div>
  ${x ? `<div class="card"><p>Твоя точность по теме: <b style="color:${pctColor(x.pct)}">${x.pct}%</b> (${x.c} из ${x.n})</p></div>` : ""}
  <div class="btns"><button class="btn" onclick="startTopic('${sid}',${i})">▶ Тренировать эту тему</button>
  <div style="display:flex;gap:10px">${i > 0 ? `<button class="btn ghost" onclick="go('theory',{sid:'${sid}',i:${i - 1}},true)">← Пред.</button>` : ""}${i < names.length - 1 ? `<button class="btn ghost" onclick="go('theory',{sid:'${sid}',i:${i + 1}},true)">След. →</button>` : ""}</div></div></div>`;
}

/* ───────────── ЭКРАН: СЛАБЫЕ ТЕМЫ ───────────── */
function weak() {
  const w = weakList(), all = topicStats().filter(x => x.n >= 3).sort((a, b) => b.pct - a.pct);
  $app.innerHTML = `<div class="screen">${topBar("Слабые темы", "Где ошибаешься чаще всего")}
  ${w.length ? `<div class="card"><h3>🎯 Подтянуть в первую очередь</h3>${w.slice(0, 8).map(x => `<div class="trow"><div class="tn"><b>${SUBJECTS[x.s].short} · ${esc(x.t)}</b><small>верно ${x.c} из ${x.n}</small><div class="bar"><i style="width:${x.pct}%;background:${pctColor(x.pct)}"></i></div></div><div class="tb"><span class="pp" style="color:${pctColor(x.pct)}">${x.pct}%</span><button class="chip" onclick="go('theory',{sid:'${x.s}',i:${topicNames(x.s).indexOf(x.t)}})">📖</button></div></div>`).join("")}</div>
  <div class="btns"><button class="btn" onclick="startSession({mode:'weak',title:'Слабые темы'})">💪 Тренировать слабые темы (20)</button></div>`
    : `<div class="empty"><div class="e">🎯</div>${all.length ? "Слабых тем нет — по всем темам точность 80%+. Красава!" : "Пока мало данных. Реши пару тренировок — и здесь появятся темы, где ты ошибаешься чаще всего."}</div>`}
  ${all.length ? `<div class="card" style="margin-top:12px"><h3>✅ Сильные темы</h3>${all.filter(x => x.pct >= 80).slice(0, 8).map(x => `<div class="hist-item"><div class="p" style="background:rgba(46,229,157,.18);color:#2ee59d">${x.pct}%</div><div class="d">${esc(x.t)}<small>${SUBJECTS[x.s].name}</small></div></div>`).join("") || `<p class="mut">Пока ни одной темы на 80%+ — всё впереди!</p>`}</div>` : ""}</div>`;
}

/* ───────────── ЗАДАЧА ДНЯ ───────────── */
const dayKey = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
function dailyQuestions() {
  const r = seeded("ent-daily-" + dayKey()), plan = [["hist", 2], ["mlit", 1], ["chem", 3], ["bio", 3], [pickR(["math", "phys", "geo", "whist", "inf", "law", "eng"]), 1]];
  function pickR(a) { return a[Math.floor(r() * a.length)]; }
  let qs = [];
  for (const [sid, k] of plan) {
    const pool = SUBJECTS[sid].q.filter(q => !q.multi && !q.t), used = new Set();
    for (let i = 0; i < k; i++) { let j; do j = Math.floor(r() * pool.length); while (used.has(j)); used.add(j); qs.push(prep(sid, pool[j])); }
  }
  return qs;
}
const dailyMap = () => LS.get("daily", {});
function dailyStreak() {
  const m = dailyMap(), d = new Date(); let n = 0;
  if (m[dayKey(d)] == null) d.setDate(d.getDate() - 1);
  while (m[dayKey(d)] != null) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function dailyCard() {
  const m = dailyMap(), today = m[dayKey()], ds = dailyStreak();
  return `<button class="mcard daily ${today != null ? "done" : ""}" onclick="startSession({mode:'daily',title:'Задача дня'})">
  <span class="dic">${today != null ? "✅" : "🌟"}</span><span><h3>Задача дня</h3><p>${today != null ? `Сегодня: ${today}% · можно пройти ещё раз` : "10 вопросов на 5 минут: история, мат. грамотность, химия, биология"}</p></span>
  <span class="dst"><b>${ds}</b><small>🔥 серия</small></span></button>`;
}

/* ───────────── ДОСТИЖЕНИЯ ───────────── */
const ACH = [
  { id: "first", e: "🐣", n: "Первый шаг", d: "Пройди первый тест", c: ["#7c5cff", "#00d4ff"], t: s => s.tests >= 1 },
  { id: "ten", e: "🔥", n: "Разогрев", d: "Пройди 10 тестов", c: ["#ff7b54", "#ffb86b"], t: s => s.tests >= 10 },
  { id: "fifty", e: "🏃", n: "Марафонец", d: "Пройди 50 тестов", c: ["#ff4d6d", "#ff9a5c"], t: s => s.tests >= 50 },
  { id: "full", e: "🎓", n: "Как настоящее", d: "Пройди пробное ЕНТ целиком", c: ["#c1121f", "#f4a261"], t: s => s.full >= 1 },
  { id: "s100", e: "💯", n: "Сотка", d: "Набери 100+ баллов в пробном ЕНТ", c: ["#2fbf71", "#a8e063"], t: s => s.best140 >= 100 },
  { id: "s120", e: "👑", n: "Грант мой", d: "Набери 120+ баллов в пробном ЕНТ", c: ["#ffd34d", "#ff9a1f"], photo: true, t: s => s.best140 >= 120 },
  { id: "perfect", e: "🎯", n: "Снайпер", d: "100% в тесте от 10 вопросов", c: ["#00d4ff", "#2ee59d"], t: (s, r) => s.perfect || (r && r.pct === 100 && r.max >= 10) },
  { id: "streak7", e: "📅", n: "Неделя без пропусков", d: "Занимайся 7 дней подряд", c: ["#b388ff", "#7c5cff"], t: s => s.streak >= 7 },
  { id: "daily7", e: "🌟", n: "Задача дня ×7", d: "Реши 7 задач дня", c: ["#ffd34d", "#ffe08a"], t: s => s.dailies >= 7 },
  { id: "ans500", e: "🧠", n: "500 ответов", d: "Ответь на 500 вопросов", c: ["#f857a6", "#ff5858"], t: s => s.answers >= 500 },
  { id: "ans2000", e: "🚀", n: "2000 ответов", d: "Ответь на 2000 вопросов", c: ["#4776e6", "#8e54e9"], t: s => s.answers >= 2000 },
  { id: "chem90", e: "⚗️", n: "Юный химик", d: "90%+ по химии в тренировке или экзамене", c: ["#f857a6", "#ff9a8b"], t: s => (s.best.chem || 0) >= 90 },
  { id: "bio90", e: "🧬", n: "Юный биолог", d: "90%+ по биологии в тренировке или экзамене", c: ["#56ab2f", "#a8e063"], t: s => (s.best.bio || 0) >= 90 },
  { id: "allsubj", e: "🌍", n: "Эрудит", d: "Позанимайся по всем 12 предметам", c: ["#11998e", "#38ef7d"], t: s => Object.keys(SUBJECTS).every(k => s.best[k] != null) },
  { id: "topic", e: "🧩", n: "Тематик", d: "Пройди тренировку по теме", c: ["#06beb6", "#48b1bf"], t: (s, r) => s.flags.topic || (r && r.mode === "topic") },
  { id: "mistfix", e: "🛠️", n: "Работа над ошибками", d: "80%+ в режиме «Мои ошибки»", c: ["#ff5c7a", "#ff9a5c"], t: (s, r) => s.flags.mistfix || (r && r.mode === "mist" && r.pct >= 80 && r.max >= 5) },
  { id: "owl", e: "🦉", n: "Ночная сова", d: "Закончи тест между 00:00 и 05:00", c: ["#232526", "#414345"], t: (s, r) => s.flags.owl || (r && new Date(r.date).getHours() < 5) },
  { id: "ny", e: "🎄", n: "Новогодний", d: "Позанимайся 31 декабря или 1 января", c: ["#e63946", "#2fbf71"], t: (s, r) => s.flags.ny || (r && (d => (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() === 1))(new Date(r.date))) }
];
function achStats() {
  const hist = LS.get("hist", []);
  return { tests: hist.length, full: hist.filter(h => h.mode === "full").length, best140: hist.reduce((m, h) => Math.max(m, h.score140 || 0), 0),
    perfect: hist.some(h => h.pct === 100 && (h.n || 0) >= 10), streak: streak(), dailies: Object.keys(dailyMap()).length,
    answers: LS.get("cnt", { a: 0 }).a, best: LS.get("best", {}), flags: LS.get("achf", {}) };
}
function checkAch(res) {
  const got = LS.get("ach", {}), st = achStats(), fresh = [];
  if (res) { const f = st.flags; if (res.mode === "topic") f.topic = 1; if (res.mode === "mist" && res.pct >= 80 && res.max >= 5) f.mistfix = 1; if (new Date(res.date).getHours() < 5) f.owl = 1; const d = new Date(res.date); if ((d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() === 1)) f.ny = 1; LS.set("achf", f); }
  for (const a of ACH) if (!got[a.id] && a.t(st, res)) { got[a.id] = Date.now(); fresh.push(a); }
  if (fresh.length) { LS.set("ach", got); setTimeout(() => showAch(fresh), 1400); }
}
function medal(a, locked) {
  const id = "m" + a.id + Math.random().toString(36).slice(2, 5);
  const face = a.photo && !locked ? `<clipPath id="c${id}"><circle cx="50" cy="56" r="27"/></clipPath><image href="assets/happy.jpg" x="23" y="29" width="54" height="54" clip-path="url(#c${id})" preserveAspectRatio="xMidYMid slice"/><text x="50" y="30" font-size="18" text-anchor="middle">👑</text>`
    : `<text x="50" y="66" font-size="30" text-anchor="middle">${locked ? "🔒" : a.e}</text>`;
  return `<svg class="medal ${locked ? "locked" : ""}" viewBox="0 0 100 110" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a.c[0]}"/><stop offset="1" stop-color="${a.c[1]}"/></linearGradient></defs>
  <path d="M30 2h14l8 26H38zM70 2H56l-8 26h14z" fill="${locked ? "#555" : a.c[0]}" opacity=".85"/>
  <circle cx="50" cy="56" r="38" fill="url(#${id})"/><circle cx="50" cy="56" r="31" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-dasharray="4 4"/>${face}</svg>`;
}
function showAch(list) {
  if (route.name === "quiz") return;
  sheet(`<div class="ach-pop">${list.map(a => `<div>${medal(a)}<h3>${a.n}</h3><p class="mut">${a.d}</p></div>`).join("")}</div>
  <p class="mut" style="text-align:center">${list.length > 1 ? "Новые достижения!" : "Новое достижение!"} 🎉</p>
  <div class="btns"><button class="btn" onclick="closeSheet()">Круто!</button><button class="btn ghost" onclick="closeSheet();go('ach')">Все достижения</button></div>`);
  confetti(); vib([30, 50, 30]);
}
function ach() {
  const got = LS.get("ach", {}), n = ACH.filter(a => got[a.id]).length;
  $app.innerHTML = `<div class="screen">${topBar("Достижения", `Открыто ${n} из ${ACH.length}`)}
  <div class="prog" style="margin:-6px 0 16px"><i style="width:${n / ACH.length * 100}%"></i></div>
  <div class="ach-grid">${ACH.map(a => `<div class="ach ${got[a.id] ? "" : "off"}">${medal(a, !got[a.id])}<b>${a.n}</b><small>${a.d}</small>${got[a.id] ? `<small class="dt">${new Date(got[a.id]).toLocaleDateString("ru-RU")}</small>` : ""}</div>`).join("")}</div></div>`;
}

/* ───────────── ОФОРМЛЕНИЕ ───────────── */
const THEMES = { ny: { n: "🎄 Новогодняя", c: "#0b1d51" }, dark: { n: "🌙 Тёмная", c: "#0b0b1a" }, light: { n: "☀️ Светлая", c: "#f4f5fb" } };
const themeNow = () => THEMES[LS.get("theme", "ny")] ? LS.get("theme", "ny") : "ny";
function applyTheme() {
  const t = themeNow(); document.body.classList.remove("ny", "dark", "light"); document.body.classList.add(t);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", THEMES[t].c);
  startSnow();
}
function setTheme(t) { LS.set("theme", t); applyTheme(); render(); toast(THEMES[t].n + " тема"); }

/* ───────────── НАПОМИНАНИЯ ───────────── */
const remind = () => LS.get("remind", { on: false, h: 19 });
async function syncRemindState() {
  try { const c = await caches.open("entry-state"); const r = remind(); await c.put("/__entry_state", new Response(JSON.stringify({ on: r.on, h: r.h, last: LS.get("days", []).slice(-1)[0] || "", today: new Date().toDateString() }), { headers: { "content-type": "application/json" } })); } catch {}
}
async function enableNotify() {
  if (!("Notification" in window)) return toast("Этот браузер не умеет уведомления — используй календарь 📅");
  const p = await Notification.requestPermission();
  if (p !== "granted") return toast("Уведомления не разрешены");
  const r = remind(); r.on = true; LS.set("remind", r); await syncRemindState();
  let periodic = false;
  try { const reg = await navigator.serviceWorker.ready; if ("periodicSync" in reg) { await reg.periodicSync.register("entry-remind", { minInterval: 6 * 3600 * 1000 }); periodic = true; } } catch {}
  toast(periodic ? "🔔 Уведомления включены" : "🔔 Включено. Фоновые напоминания этот браузер не поддерживает — добавь календарь 📅");
  settings();
}
function disableNotify() { const r = remind(); r.on = false; LS.set("remind", r); syncRemindState(); navigator.serviceWorker && navigator.serviceWorker.ready.then(reg => reg.periodicSync && reg.periodicSync.unregister("entry-remind")).catch(() => {}); settings(); }
function setRemindHour(h) { const r = remind(); r.h = +h; LS.set("remind", r); syncRemindState(); settings(); }
function addCalendar() { location.href = `ics/remind-${String(remind().h).padStart(2, "0")}.ics`; }
/* Напоминание при открытии: если включено, время прошло, а сегодня ещё не занимались */
function inAppNudge() {
  const r = remind(); if (!r.on) return "";
  const days = new Set(LS.get("days", [])); if (days.has(new Date().toDateString()) || new Date().getHours() < r.h) return "";
  return `<button class="install nudge" onclick="startSession({mode:'daily',title:'Задача дня'})"><span class="em">⏰</span><span><b>Сегодня ещё не занимались!</b><small>Задача дня — 10 вопросов, 5 минут. Серия не должна прерваться 🔥</small></span></button>`;
}

/* ───────────── ЭКРАН: НАСТРОЙКИ ───────────── */
function settings() {
  const t = themeNow(), r = remind(), ios = isIOS(), perm = "Notification" in window ? Notification.permission : "unsupported";
  $app.innerHTML = `<div class="screen">${topBar("Настройки", "Оформление и напоминания")}
  <div class="card"><h3>🎨 Оформление</h3><div class="seg">${Object.keys(THEMES).map(k => `<button class="${k === t ? "on" : ""}" onclick="setTheme('${k}')">${THEMES[k].n}</button>`).join("")}</div>
  ${t === "ny" ? `<button class="opt-row" style="margin-top:12px" onclick="toggleSnow();settings()"><span class="em">${snowOn() ? "❄️" : "☁️"}</span><span><b>Снегопад</b><small>${snowOn() ? "Включён — нажми, чтобы выключить" : "Выключен — нажми, чтобы включить"}</small></span></button>` : ""}</div>
  <div class="card"><h3>⏰ Напоминания</h3>
  <p style="margin-bottom:10px">Во сколько напоминать о тренировке?</p>
  <select class="sel" onchange="setRemindHour(this.value)">${Array.from({ length: 16 }, (_, i) => i + 7).map(h => `<option value="${h}" ${h === r.h ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("")}</select>
  <button class="opt-row" style="margin-top:12px" onclick="addCalendar()"><span class="em">📅</span><span><b>Добавить в календарь</b><small>Ежедневное событие в ${String(r.h).padStart(2, "0")}:00 со звуковым напоминанием. Работает везде — самый надёжный способ</small></span></button>
  <button class="opt-row" onclick="${r.on ? "disableNotify()" : "enableNotify()"}"><span class="em">${r.on ? "🔔" : "🔕"}</span><span><b>${r.on ? "Уведомления включены" : "Уведомления от приложения"}</b><small>${r.on ? "Нажми, чтобы выключить" : perm === "denied" ? "Запрещены в настройках браузера" : "Напомним, если сегодня ещё не занимался(-ась)"}</small></span></button>
  <p style="font-size:12.5px;color:var(--mut);margin-top:6px">${ios ? "На iPhone уведомления от сайтов работают только у установленного на экран «Домой» приложения (iOS 16.4+), и приходят, когда приложение открыто. Для ежедневного напоминания надёжнее календарь 📅." : "На Android фоновое напоминание работает в установленном приложении (Chrome), но браузер сам решает, как часто проверять. Календарь 📅 сработает точно в срок."}</p></div>
  <div class="card"><h3>💾 Данные</h3><p>Весь прогресс хранится только на этом устройстве.</p><button class="btn ghost" style="margin-top:10px" onclick="resetAll()">🗑 Сбросить статистику</button></div>
  <div class="foot">ЕНТ <b>by Santix</b> · v3.0</div></div>`;
}
