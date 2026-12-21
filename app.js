/* ЕНТ by Santix — тренажёр ЕНТ 2027 */
"use strict";
const $app = document.getElementById("app");
const LS = {
  get(k, d) { try { const v = localStorage.getItem("entry_" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("entry_" + k, JSON.stringify(v)); } catch {} }
};
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

/* ───────────── ИЛЛЮСТРАЦИИ (SVG) ───────────── */
const ART = {
  hist: `<circle cx="32" cy="34" r="17" stroke-width="3"/><path d="M15 34h34M32 17v34M20 22l24 24M44 22L20 46" stroke-width="2.2"/><circle cx="32" cy="34" r="6" fill="#fff" stroke="none"/><path d="M8 52c8-6 40-6 48 0" stroke-width="3"/>`,
  mlit: `<path d="M12 50V38M24 50V28M36 50V33M48 50V18" stroke-width="7"/><path d="M10 54h44" stroke-width="3"/><path d="M12 24l12-8 12 6 14-12" stroke-width="2.5"/><circle cx="50" cy="10" r="3" fill="#fff"/>`,
  rlit: `<path d="M32 20c-6-5-16-6-22-4v32c6-2 16-1 22 4 6-5 16-6 22-4V16c-6-2-16-1-22 4z" stroke-width="3"/><path d="M32 20v32" stroke-width="3"/><path d="M15 26h11M15 32h11M15 38h8M38 26h11M38 32h11M38 38h8" stroke-width="2"/>`,
  math: `<path d="M8 50h48M14 56V8" stroke-width="2.5"/><path d="M14 46C22 46 24 14 34 14s10 28 20 28" stroke-width="3.5"/><text x="38" y="56" font-size="15" fill="#fff" stroke="none" font-weight="800" font-family="serif">π</text>`,
  phys: `<ellipse cx="32" cy="32" rx="24" ry="9" stroke-width="2.6"/><ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(60 32 32)" stroke-width="2.6"/><ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(-60 32 32)" stroke-width="2.6"/><circle cx="32" cy="32" r="4.5" fill="#fff"/>`,
  chem: `<path d="M25 8h14M27 8v16L13 50a4 4 0 0 0 3.5 6h31a4 4 0 0 0 3.5-6L37 24V8" stroke-width="3"/><path d="M18 42h28" stroke-width="2.5"/><circle cx="27" cy="48" r="2.5" fill="#fff"/><circle cx="36" cy="46" r="1.8" fill="#fff"/><circle cx="31" cy="34" r="2" fill="#fff"/>`,
  bio: `<path d="M12 52C10 28 26 10 54 10c0 28-18 44-42 42z" stroke-width="3"/><path d="M12 52L40 24M24 40h10M30 34V24" stroke-width="2.4"/>`,
  geo: `<circle cx="32" cy="32" r="22" stroke-width="3"/><ellipse cx="32" cy="32" rx="9" ry="22" stroke-width="2.2"/><path d="M10 32h44M14 21h36M14 43h36" stroke-width="2"/>`,
  whist: `<path d="M8 22L32 8l24 14z" stroke-width="3" stroke-linejoin="round"/><path d="M12 26h40M12 52h40M8 57h48" stroke-width="3"/><path d="M17 30v18M27 30v18M37 30v18M47 30v18" stroke-width="4"/>`,
  inf: `<rect x="8" y="12" width="48" height="36" rx="6" stroke-width="3"/><path d="M24 24l-7 6 7 6M40 24l7 6-7 6M34 22l-4 16" stroke-width="3"/><path d="M22 56h20M32 48v8" stroke-width="3"/>`,
  law: `<path d="M32 8v46M20 56h24M12 18h40" stroke-width="3"/><path d="M12 18L5 36h14zM52 18l-7 18h14z" stroke-width="2.4" stroke-linejoin="round"/><path d="M5 36a7 5 0 0 0 14 0M45 36a7 5 0 0 0 14 0" stroke-width="2.4"/><circle cx="32" cy="10" r="3" fill="#fff"/>`,
  eng: `<path d="M8 12h30a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H20l-8 7v-7H8a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" stroke-width="2.6"/><text x="11" y="30" font-size="13" fill="#fff" stroke="none" font-weight="800" font-family="Manrope,sans-serif">Aa</text><path d="M46 24h10a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-2v6l-7-6H34a4 4 0 0 1-4-4v-2" stroke-width="2.6"/>`,
  mix: `<path d="M32 6l7 16 17 2-13 11 4 17-15-9-15 9 4-17L8 24l17-2z" stroke-width="3" stroke-linejoin="round"/>`,
  mist: `<circle cx="32" cy="32" r="22" stroke-width="3"/><path d="M32 18v18M32 44v2" stroke-width="5"/>`
};
function art(id, bg) {
  const inner = `<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${ART[id] || ART.mix}</g>`;
  if (!bg) return `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
  const c = SUBJECTS[id] ? SUBJECTS[id].color : ["#7c5cff", "#00d4ff"];
  const gid = "g" + id + Math.random().toString(36).slice(2, 6);
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#${gid})"/><g transform="translate(12 12) scale(.625)">${inner}</g></svg>`;
}
const HERO_ART = `<svg class="art" viewBox="0 0 360 160" aria-hidden="true">
<defs>
 <radialGradient id="moon" cx=".4" cy=".4"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffe08a"/></radialGradient>
 <linearGradient id="snow1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe3ff"/></linearGradient>
 <linearGradient id="snow2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f2ff"/><stop offset="1" stop-color="#a9c8f5"/></linearGradient>
 <linearGradient id="tree" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fbf71"/><stop offset="1" stop-color="#11734a"/></linearGradient>
 <style>.tw{animation:tw 2.4s ease-in-out infinite}.tw2{animation:tw 3.1s -1s ease-in-out infinite}.tw3{animation:tw 2s -.6s ease-in-out infinite}
 @keyframes tw{50%{opacity:.25}}.bl{animation:bl 1.6s steps(2) infinite}.bl2{animation:bl 1.6s -.8s steps(2) infinite}@keyframes bl{50%{opacity:.35}}
 .star{animation:st 3s ease-in-out infinite;transform-origin:282px 14px}@keyframes st{50%{transform:scale(1.18) rotate(10deg)}}
 .fl{animation:fl 5s ease-in-out infinite}.fl2{animation:fl 6s -2s ease-in-out infinite}@keyframes fl{50%{transform:translateY(-6px)}}</style>
</defs>
<g fill="#fff"><circle class="tw" cx="30" cy="20" r="1.6"/><circle class="tw2" cx="80" cy="12" r="1.2"/><circle class="tw3" cx="150" cy="26" r="1.4"/><circle class="tw" cx="200" cy="10" r="1.1"/><circle class="tw2" cx="330" cy="30" r="1.5"/><circle class="tw3" cx="120" cy="50" r="1"/><circle class="tw" cx="240" cy="44" r="1.2"/></g>
<circle cx="62" cy="52" r="20" fill="url(#moon)"/><circle cx="70" cy="47" r="17" fill="#2147a8" opacity=".55"/>
<path d="M0 160 L0 112 C60 92 110 98 170 112 C230 126 290 100 360 108 L360 160Z" fill="url(#snow2)"/>
<path d="M0 160 L0 134 C70 118 140 128 200 138 C260 148 310 126 360 132 L360 160Z" fill="url(#snow1)"/>
<g transform="translate(282 18)">
 <rect x="-6" y="112" width="12" height="14" rx="2" fill="#7a4a2a"/>
 <path d="M0 0 L-26 40 H-12 L-38 76 H-20 L-48 116 H48 L20 76 H38 L12 40 H26 Z" fill="url(#tree)"/>
 <path d="M-22 46 Q0 58 22 44 M-32 84 Q0 98 32 82" stroke="#ffd34d" stroke-width="2" fill="none" opacity=".9"/>
 <circle class="bl" cx="-8" cy="30" r="3.4" fill="#ff4d6d"/><circle class="bl2" cx="10" cy="56" r="3.4" fill="#4dc3ff"/><circle class="bl" cx="-18" cy="66" r="3.4" fill="#ffd34d"/>
 <circle class="bl2" cx="22" cy="96" r="3.6" fill="#ff4d6d"/><circle class="bl" cx="-26" cy="102" r="3.6" fill="#b388ff"/><circle class="bl2" cx="4" cy="104" r="3.6" fill="#ffd34d"/>
 <circle class="bl" cx="-2" cy="82" r="3.2" fill="#4dc3ff"/>
</g>
<path class="star" d="M282 4 l3.5 7 7.7 1.1-5.6 5.4 1.3 7.7-6.9-3.6-6.9 3.6 1.3-7.7-5.6-5.4 7.7-1.1z" fill="#ffd34d"/>
<g transform="translate(206 120)"><rect width="26" height="22" rx="3" fill="#ff4d6d"/><rect x="11" width="4" height="22" fill="#ffd34d"/><path d="M13 0 C6 -10 -2 -2 13 0 C28 -2 20 -10 13 0" stroke="#ffd34d" stroke-width="2.4" fill="none"/></g>
<g transform="translate(236 128)"><rect width="20" height="16" rx="3" fill="#4dc3ff"/><rect x="8" width="4" height="16" fill="#fff"/></g>
<g transform="translate(120 104)"><circle cx="0" cy="26" r="14" fill="#fff"/><circle cx="0" cy="6" r="10" fill="#fff"/><circle cx="-3" cy="4" r="1.3" fill="#1b2a4a"/><circle cx="3" cy="4" r="1.3" fill="#1b2a4a"/><path d="M0 7 l8 2-8 1z" fill="#ff8a3d"/><path d="M-10 -2 h20 v-4 h-20z M-6 -6 h12 v-10 h-12z" fill="#1b2a4a"/><path d="M-9 12 h18" stroke="#ff4d6d" stroke-width="3"/></g>
<g font-family="Unbounded,sans-serif" font-weight="800" fill="#fff">
 <text class="fl" x="160" y="40" font-size="13" opacity=".75">H₂O</text>
 <text class="fl2" x="198" y="78" font-size="12" opacity=".7">ДНК</text>
 <text class="fl" x="16" y="96" font-size="14" opacity=".6">2027</text>
</g>
</svg>`;
const HERO_CLASSIC = `<svg class="art" viewBox="0 0 360 150" aria-hidden="true">
<defs>
 <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe46b"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient>
 <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9b8ff"/><stop offset="1" stop-color="#6a4be0" stop-opacity=".2"/></linearGradient>
 <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7de2ff"/><stop offset="1" stop-color="#2a7fe0" stop-opacity=".1"/></linearGradient>
 <style>.fl{animation:fl 5s ease-in-out infinite}.fl2{animation:fl 6s -2s ease-in-out infinite}.fl3{animation:fl 7s -4s ease-in-out infinite}.cap{animation:cap 4s ease-in-out infinite;transform-origin:250px 50px}
 @keyframes fl{50%{transform:translateY(-7px)}}@keyframes cap{50%{transform:translateY(-6px) rotate(-4deg)}}.sr{animation:sr 30s linear infinite;transform-origin:110px 92px}@keyframes sr{to{transform:rotate(360deg)}}</style>
</defs>
<g class="sr" opacity=".35">${Array.from({ length: 16 }, (_, i) => `<path d="M110 92 L${110 + 70 * Math.cos(i * Math.PI / 8)} ${92 + 70 * Math.sin(i * Math.PI / 8)}" stroke="#ffe9a0" stroke-width="2"/>`).join("")}</g>
<circle cx="110" cy="92" r="30" fill="url(#sun)"/>
<path d="M0 150 L0 105 L50 70 L85 95 L140 50 L190 92 L230 66 L290 104 L330 80 L360 96 L360 150Z" fill="url(#m1)"/>
<path d="M0 150 L0 122 L60 100 L120 120 L180 95 L250 118 L310 100 L360 114 L360 150Z" fill="url(#m2)" opacity=".9"/>
<path d="M140 50 l-9 12 9-3 7 5z" fill="#fff" opacity=".85"/>
<g class="cap"><path d="M250 30 l40 16-40 16-40-16z" fill="#1a103d"/><path d="M226 52v14c0 6 48 6 48 0V52l-24 10z" fill="#251660"/><path d="M290 46v20" stroke="#ffd34d" stroke-width="3"/><circle cx="290" cy="68" r="4" fill="#ffd34d"/></g>
<g font-family="Unbounded,sans-serif" font-weight="800" fill="#fff">
 <text class="fl" x="20" y="40" font-size="18" opacity=".8">∑</text>
 <text class="fl2" x="190" y="30" font-size="14" opacity=".7">E=mc²</text>
 <text class="fl3" x="318" y="40" font-size="16" opacity=".75">π</text>
 <text class="fl2" x="40" y="70" font-size="11" opacity=".6">H₂O</text>
 <text class="fl" x="300" y="76" font-size="12" opacity=".6">1465</text>
</g>
</svg>`;
const GARLAND = `<svg class="garland" viewBox="0 0 360 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q45 22 90 6 Q135 22 180 6 Q225 22 270 6 Q315 22 360 4" stroke="#0e1a3a" stroke-width="2" fill="none" opacity=".6"/>${[["#ff4d6d", 12, 9], ["#ffd34d", 36, 15], ["#4dc3ff", 62, 15], ["#2fbf71", 102, 9], ["#ff4d6d", 126, 15], ["#b388ff", 152, 15], ["#ffd34d", 192, 9], ["#4dc3ff", 216, 15], ["#ff4d6d", 242, 15], ["#2fbf71", 282, 9], ["#ffd34d", 306, 15], ["#b388ff", 332, 15]].map((l, i) => `<ellipse class="${i % 2 ? "bl" : "bl2"}" cx="${l[1]}" cy="${l[2] + 4}" rx="4" ry="5.5" fill="${l[0]}"/>`).join("")}</svg>`;
const HAT = `<svg class="hat" viewBox="0 0 60 44" aria-hidden="true"><path d="M8 34 C10 14 26 2 44 6 C52 8 56 16 54 24 L46 20 C44 26 38 32 30 34 Z" fill="#e63946"/><rect x="2" y="30" width="40" height="11" rx="5.5" fill="#fff"/><circle cx="53" cy="26" r="6" fill="#fff"/></svg>`;
function nyPill() {
  const now = new Date(), ny = new Date(2027, 0, 1);
  if (now < ny) { const d = Math.ceil((ny - now) / 864e5); return `🎄 до 2027: ${d} ${d % 10 === 1 && d % 100 !== 11 ? "день" : [2, 3, 4].includes(d % 10) && ![12, 13, 14].includes(d % 100) ? "дня" : "дней"}`; }
  return now.getMonth() === 0 ? "🎉 С Новым 2027!" : "ЕНТ 2027";
}

/* ───────────── ГЕНЕРАТОРЫ ЗАДАЧ ───────────── */
function mk(q, ans, dist, e, unit = "") {
  const set = [ans]; for (const d of dist) if (!set.includes(d) && set.length < 4) set.push(d);
  let k = 1; while (set.length < 4) { const v = typeof ans === "number" ? ans + k * (k % 2 ? 1 : -1) * Math.max(1, Math.round(Math.abs(ans) * .1)) : ans + k; if (!set.includes(v)) set.push(v); k++; }
  return { q, o: set.map(v => (typeof v === "number" ? fmt(v) : v) + unit), a: 0, e, gen: true };
}
const GEN = {
  mlit: [
    () => { const p = rnd(4, 40) * 500, d = pick([10, 15, 20, 25, 30, 40]); const r = p * (100 - d) / 100; return mk(`Куртка стоит ${fmt(p)} ₸. Скидка ${d}%. Сколько нужно заплатить?`, r, [p * d / 100, p - d * 100, r + 500, r - 500], `${fmt(p)} · ${(100 - d) / 100} = ${fmt(r)} ₸`, " ₸"); },
    () => { const v = pick([60, 70, 75, 80, 90, 100, 120]), t = pick([2, 3, 4, 5, 6]), s = v * t; return mk(`Автомобиль проехал ${s} км со скоростью ${v} км/ч. Сколько часов он был в пути?`, t, [t + 1, t - 1, t + 2, s / 10], `t = S / v = ${s} / ${v} = ${t} ч`, " ч"); },
    () => { const a = rnd(1, 5), b = rnd(2, 7), k = rnd(2, 9) * 1000; const tot = (a + b) * k; return mk(`${fmt(tot)} ₸ разделили между братьями в отношении ${a} : ${b}. Сколько получил второй?`, b * k, [a * k, tot / 2, (b + 1) * k, (b - 1) * k], `Одна часть = ${fmt(tot)} : ${a + b} = ${fmt(k)}; второй: ${b} · ${fmt(k)} = ${fmt(b * k)} ₸`, " ₸"); },
    () => { const s = rnd(2, 20) * 50000, r = pick([10, 12, 14, 15, 16]); const inc = s * r / 100; return mk(`На депозит положили ${fmt(s)} ₸ под ${r}% годовых (простые проценты). Сколько будет на счёте через год?`, s + inc, [inc, s + inc * 2, s + inc / 2, s * 2], `${fmt(s)} + ${r}% = ${fmt(s + inc)} ₸`, " ₸"); },
    () => { const w = rnd(3, 9), l = rnd(4, 12), h = pick([2, 3]); return mk(`Аквариум ${w} дм × ${l} дм × ${h} дм. Сколько литров воды в нём помещается?`, w * l * h, [w * l, 2 * (w + l) * h, w * l * h * 10, w + l + h], `V = ${w}·${l}·${h} = ${w * l * h} дм³ = ${w * l * h} л`, " л"); },
    () => { const n = rnd(5, 12), win = rnd(1, n - 2); return mk(`В мешке ${n} шаров, из них ${win} красных. Какова вероятность достать красный?`, `${win}/${n}`, [`${n - win}/${n}`, `${win + 1}/${n}`, `1/${n}`, `${win}/${n - win}`, `${n}/${win}`], `Благоприятных ${win}, всего ${n}.`); }
  ],
  math: [
    () => { const x = rnd(-9, 12), a = pick([2, 3, 4, 5, 6, 7]), b = rnd(-15, 15); const c = a * x + b; return mk(`Решите уравнение: ${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${c}`, x, [-x, x + 1, x - 2, c - b], `${a}x = ${c - b} → x = ${x}`); },
    () => { const a1 = rnd(-5, 10), d = rnd(2, 7), n = rnd(8, 20); const an = a1 + (n - 1) * d; return mk(`Арифметическая прогрессия: a₁ = ${a1}, d = ${d}. Найдите a${sub(n)}.`, an, [a1 + n * d, an - d, a1 * n, an + 2 * d], `aₙ = a₁ + (n − 1)d = ${a1} + ${n - 1}·${d} = ${an}`); },
    () => { const a = rnd(1, 5), b = pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), x0 = rnd(-3, 4); const v = 2 * a * x0 + b; return mk(`Найдите f'(${x0}), если f(x) = ${a === 1 ? "" : a}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x + 7`, v, [a * x0 * x0 + b * x0, v + a, 2 * a + b, v - 1], `f'(x) = ${2 * a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}; f'(${x0}) = ${v}`); },
    () => { const b = pick([2, 3, 5]), n = b === 2 ? rnd(3, 9) : rnd(2, 4); const v = b ** n; return mk(`Вычислите log${sub(b)} ${fmt(v)}`, n, [n + 1, n - 1, v / b, b * n], `${b}^${n} = ${v}`); },
    () => { const b1 = rnd(1, 5), q = pick([2, 3]), n = rnd(4, 6); const bn = b1 * q ** (n - 1); return mk(`Геометрическая прогрессия: b₁ = ${b1}, q = ${q}. Найдите b${sub(n)}.`, bn, [b1 * q ** n, bn / q * (q + 1), b1 * q * n, bn + q], `bₙ = b₁·qⁿ⁻¹ = ${b1}·${q}^${n - 1} = ${bn}`); },
    () => { let x1 = rnd(-6, 6), x2 = rnd(-6, 6); while (x1 + x2 === 0) x2 = rnd(-6, 6); const s = x1 + x2, p = x1 * x2; return mk(`Сумма корней уравнения x² ${-s < 0 ? "−" : "+"} ${Math.abs(s)}x ${p < 0 ? "−" : "+"} ${Math.abs(p)} = 0 равна:`, s, [-s, p, -p, s + 1], `По теореме Виета x₁ + x₂ = −b/a = ${s}`); },
    () => { const a = rnd(2, 12), b = rnd(2, 12); return mk(`Площадь прямоугольного треугольника с катетами ${a} и ${b}:`, a * b / 2, [a * b, a + b, (a * b) / 4, a * b / 2 + 1], `S = ab/2 = ${a * b / 2}`); }
  ],
  phys: [
    () => { const m = rnd(1, 10), v = pick([2, 4, 6, 8, 10]); const E = m * v * v / 2; return mk(`Тело массой ${m} кг движется со скоростью ${v} м/с. Кинетическая энергия:`, E, [m * v, m * v * v, E * 2, E / 2], `Eк = mv²/2 = ${m}·${v * v}/2 = ${E} Дж`, " Дж"); },
    () => { const I = rnd(1, 6), R = pick([2, 4, 5, 10, 20]); return mk(`Напряжение ${I * R} В, сопротивление ${R} Ом. Сила тока:`, I, [I * R * R, R / I, I + 1, I * 2], `I = U/R = ${I * R}/${R} = ${I} А`, " А"); },
    () => { const F = rnd(2, 20) * 10, s = rnd(2, 10); return mk(`Сила ${F} Н переместила тело на ${s} м по направлению силы. Работа:`, F * s, [F + s, F / s, F * s * 2, F * s / 2], `A = F·s = ${F * s} Дж`, " Дж"); },
    () => { const m = rnd(2, 20), h = rnd(2, 15); return mk(`Потенциальная энергия тела массой ${m} кг на высоте ${h} м (g = 10 м/с²):`, m * 10 * h, [m * h, m * 10 + h, m * 10 * h / 2, m * 100 * h], `Eп = mgh = ${m * 10 * h} Дж`, " Дж"); },
    () => { const m = rnd(2, 12), a = rnd(2, 6); return mk(`На тело массой ${m} кг действует сила, сообщая ему ускорение ${a} м/с². Величина силы:`, m * a, [m + a, m / a, m * a * 2, m * a + 10], `F = ma = ${m * a} Н`, " Н"); }
  ],
  inf: [
    () => { const n = rnd(5, 60); return mk(`Переведите число ${n} в двоичную систему:`, n.toString(2), [(n + 1).toString(2), (n - 1).toString(2), (n ^ 2).toString(2), (n * 2).toString(2)], `${n}₁₀ = ${n.toString(2)}₂`); },
    () => { const n = rnd(9, 63), b = n.toString(2); return mk(`Переведите ${b}₂ в десятичную систему:`, n, [n + 1, n - 2, parseInt(b.split("").reverse().join(""), 2), n * 2], `Сумма степеней двойки = ${n}`); },
    () => { const k = rnd(2, 8) * 16, i = pick([8, 16]); return mk(`Текст из ${k} символов в кодировке ${i} бит на символ. Информационный объём:`, k * i / 8, [k * i, k / 8, k, k * i / 16], `${k}·${i} бит = ${k * i} бит = ${k * i / 8} байт`, " байт"); },
    () => { const p = pick([2, 3, 4, 5, 6, 7]); const N = 2 ** p; return mk(`Сколько бит нужно, чтобы закодировать одно из ${N} равновероятных событий?`, p, [p + 1, p - 1, N / 2, N], `2^i = ${N} → i = ${p}`, " бит"); },
    () => { const n = rnd(20, 255); return mk(`Переведите ${n} в шестнадцатеричную систему:`, n.toString(16).toUpperCase(), [(n + 1).toString(16).toUpperCase(), (n + 16).toString(16).toUpperCase(), n.toString(8)], `${n} = ${n.toString(16).toUpperCase()}₁₆`); }
  ]
};
function sub(n) { return String(n).split("").map(d => "₀₁₂₃₄₅₆₇₈₉"[d]).join(""); }
/* Анти-повтор: считаем, сколько раз вопрос уже попадался, и в первую очередь даём новые */
let SEEN = null, RGEN = null;
const seenMap = () => SEEN || (SEEN = LS.get("seen", {}));
const recentGen = () => RGEN || (RGEN = new Set(LS.get("rgen", [])));
const seenN = (sid, q) => seenMap()[sid + "|" + q.q] || 0;
function markSeen(qs) {
  const m = seenMap(), rg = recentGen();
  qs.forEach(q => { if (q.gen) rg.add(q.q); else { const k = q.s + "|" + q.q; m[k] = (m[k] || 0) + 1; } });
  LS.set("seen", m); LS.set("rgen", [...rg].slice(-600)); RGEN = new Set([...rg].slice(-600));
}
const unseenCount = sid => SUBJECTS[sid].q.filter(q => !seenN(sid, q)).length;
function genQ(sid, avoid) {
  const g = GEN[SUBJECTS[sid].gen]; if (!g) return null;
  const rg = recentGen(); let q = null;
  for (let i = 0; i < 25; i++) { q = pick(g)(); if (!rg.has(q.q) && !(avoid && avoid.has(q.q))) return q; }
  return q;
}

/* ───────────── СБОРКА СЕССИИ ───────────── */
let TEXTS = null; const textOf = t => { if (!TEXTS) { TEXTS = {}; Object.values(SUBJECTS).forEach(S => S.q.forEach(x => { if (x.text) TEXTS[x.t] = x.text; })); } return TEXTS[t]; };
function prep(sid, raw) {
  const idx = raw.o.map((_, i) => i), order = shuffle(idx);
  const o = order.map(i => raw.o[i]);
  const ansSet = Array.isArray(raw.a) ? raw.a : [raw.a];
  const a = ansSet.map(x => order.indexOf(x)).sort();
  return { s: sid, q: raw.q, o, a, multi: !!raw.multi, e: raw.e || "", t: raw.t || null, gen: !!raw.gen, raw };
}
function pickQuestions(sid, n) {
  const S = SUBJECTS[sid];
  if (sid === "rlit") {
    const groups = {}; S.q.forEach(x => (groups[x.t] = groups[x.t] || []).push(x));
    const gs = shuffle(Object.values(groups)).sort((x, y) => x.reduce((s, q) => s + seenN(sid, q), 0) / x.length - y.reduce((s, q) => s + seenN(sid, q), 0) / y.length);
    if (!n) n = Infinity; let out = []; for (const g of gs) { if (out.length >= n) break; out = out.concat(g); }
    return out.slice(0, n).map(x => prep(sid, x));
  }
  let pool = n ? shuffle(S.q).sort((x, y) => seenN(sid, x) - seenN(sid, y)) : shuffle(S.q);
  const single = pool.filter(x => !x.multi), multi = pool.filter(x => x.multi);
  let list = single.concat(multi);
  if (n && list.length > n) {
    const nm = S.required && n <= S.ent.count ? 0 : Math.min(multi.length, n >= 40 ? 5 : Math.round(n / 8));
    list = single.slice(0, n - nm).concat(multi.slice(0, nm));
  }
  if (S.gen && S.required && n && n < 1000) list = list.slice(0, n - Math.round(n * .4));
  if (S.gen && n) { const seen = new Set(list.map(x => x.q)); let guard = 0; while (list.length < n && guard++ < 400) { const g = genQ(sid, seen); if (g && !seen.has(g.q)) { seen.add(g.q); list.splice(Math.max(0, list.length - list.filter(x => x.multi).length), 0, g); } } }
  return list.map(x => prep(sid, x));
}
function maxFor(sid) { const S = SUBJECTS[sid]; return S.ent ? S.ent.count : 40; }

let S = null; // активная сессия
function startSession(opt) {
  let qs = [], sections = [];
  if (opt.mode === "full") {
    for (const sid of ["hist", "mlit", "rlit", ...opt.profiles]) {
      const part = pickQuestions(sid, maxFor(sid));
      sections.push({ s: sid, from: qs.length, to: qs.length + part.length });
      qs = qs.concat(part);
    }
  } else if (opt.mode === "mist") {
    qs = shuffle(LS.get("mist", [])).slice(0, 30).map(m => prep(m.s, m.raw));
  } else if (opt.mode === "mix") {
    const ids = opt.subs || Object.keys(SUBJECTS), total = opt.n || 15;
    for (let i = 0, guard = 0; i < total && guard++ < 500; i++) { const sid = pick(ids); const g = SUBJECTS[sid].gen && Math.random() < .25 ? genQ(sid) : null; const one = g ? prep(sid, g) : pickQuestions(sid, 3).find(x => !qs.some(y => y.q === x.q)); if (one && !qs.some(y => y.q === one.q)) qs.push(one); else i--; }
  } else if (opt.mode === "topic") {
    qs = pickTopic(opt.sid, opt.topic, opt.count || 15);
  } else if (opt.mode === "weak") {
    qs = weakQuestions(); if (!qs.length) return toast("Пока нет слабых тем — сначала потренируйся 🙂");
  } else if (opt.mode === "daily") {
    qs = dailyQuestions();
  } else {
    qs = pickQuestions(opt.sid, opt.count);
  }
  if (!qs.length) return toast("Здесь пока нет вопросов");
  const limit = opt.mode === "full" ? 240 * 60 : opt.mode === "exam" ? Math.round(qs.length * 1.6) * 60 : 0;
  markSeen(qs);
  S = { ...opt, qs, sections, ans: qs.map(() => null), checked: qs.map(() => false), cur: 0, start: Date.now(), limit, practice: ["practice", "mist", "mix", "topic", "weak", "daily"].includes(opt.mode) };
  save(); go("quiz", {}, true);
}
const save = () => LS.set("session", S);

/* ───────────── НАВИГАЦИЯ ───────────── */
let route = { name: "home", p: {} }, timerId = null;
function go(name, p = {}, replace) { route = { name, p }; replace ? history.replaceState(route, "") : history.pushState(route, ""); render(); window.scrollTo({ top: 0 }); }
window.addEventListener("popstate", e => {
  if (route.name === "quiz" && S && !S.done) { history.pushState(route, ""); return confirmExit(); }
  route = e.state || { name: "home", p: {} }; render();
});
function render() {
  clearInterval(timerId);
  const r = { home, subjects, combos, quiz, result, review, stats, about, calc, topics, theory, weak, ach, settings }[route.name] || home;
  r(route.p);
}
const topBar = (title, sub, back = "history.back()") => `<div class="top"><button class="back" onclick="${back}" aria-label="Назад">←</button><h2>${title}${sub ? `<div class="sub">${sub}</div>` : ""}</h2></div>`;

/* ───────────── ГЛАВНЫЙ ЭКРАН ───────────── */
function home() {
  const hist = LS.get("hist", []), saved = LS.get("session", null);
  const best = hist.filter(h => h.mode === "full").reduce((m, h) => Math.max(m, h.score140 || 0), 0);
  const avg = hist.length ? Math.round(hist.reduce((s, h) => s + h.pct, 0) / hist.length) : 0;
  const mist = LS.get("mist", []).length, ny = themeNow() === "ny", weakN = weakList().length, achN = Object.keys(LS.get("ach", {})).length;
  $app.innerHTML = `<div class="screen">
  <section class="hero">
    ${ny ? GARLAND : ""}<div class="brand"><div><div class="logo">${ny ? HAT : ""}<span>ЕНТ</span></div><div class="by">by Santix</div></div><div style="display:flex;gap:8px;align-items:center">${ny ? `<button class="pill" onclick="toggleSnow()" aria-label="Снег">${snowOn() ? "❄️" : "☁️"}</button>` : ""}<button class="pill" onclick="go('settings')" aria-label="Настройки">⚙️</button><div class="pill">${ny ? nyPill() : "ЕНТ 2027"}</div></div></div>
    <p class="lead">Твой тренажёр к ЕНТ: пробник по 5 предметам, тренировки как в ПДД, шпаргалки по темам и разбор ошибок.</p>
    ${ny ? HERO_ART : HERO_CLASSIC}
  </section>
  <div class="stats-row">
    <div class="stat"><b>${streak()}</b><small>🔥 дней подряд</small></div>
    <div class="stat"><b>${best || "—"}</b><small>🏆 рекорд /140</small></div>
    <div class="stat"><b>${avg ? avg + "%" : "—"}</b><small>🎯 средний</small></div>
  </div>
  ${inAppNudge()}
  ${saved && !saved.done ? `<button class="install" onclick="resume()"><span class="em">⏯️</span><span><b>Продолжить тест</b><small>${esc(saved.title)} · вопрос ${saved.cur + 1} из ${saved.qs.length}</small></span></button>` : ""}
  ${!isStandalone() ? `<button class="install" onclick="installSheet()"><span class="em">📲</span><span><b>Установить на главный экран</b><small>Работает как приложение, даже без интернета</small></span></button>` : ""}
  <div class="sec-title">Меню</div>
  <div class="menu">
    <button class="mcard big" onclick="go('combos')"><span class="tag">120 вопросов · 240 мин</span><h3>Пробное ЕНТ</h3><p>История РК, мат. и чтение + 2 профильных предмета. Как настоящее.</p><svg class="ic" viewBox="0 0 64 64"><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".95"><path d="M32 8l26 10-26 10L6 18z"/><path d="M16 22v12c0 5 32 5 32 0V22"/><path d="M58 18v14"/><circle cx="58" cy="35" r="2.5" fill="#fff"/><path d="M14 46h36M18 54h28" opacity=".6"/></g></svg></button>
    ${dailyCard()}
    <button class="mcard wide" onclick="startSession({mode:'mix',subs:['bio','chem'],n:30,title:'Упор: Биология + Химия'})" style="background:linear-gradient(120deg,rgba(86,171,47,.35),rgba(248,87,166,.3));border-color:rgba(168,224,99,.35)"><span class="ic" style="display:flex;gap:6px;width:auto">${art("bio", true)}${art("chem", true)}</span><span><h3>Упор: Био + Хим 🧬⚗️</h3><p>30 вопросов вперемешку: генетика, клетка, расчёты, органика</p></span></button>
    <button class="mcard" onclick="go('subjects')"><span class="ic">${art("math", true)}</span><h3>По предметам</h3><p>12 предметов, тренировка или экзамен</p></button>
    <button class="mcard" onclick="go('topics')"><span class="ic">${art("rlit", true).replace(/#7c5cff/g, "#ffb347").replace(/#00d4ff/g, "#ffcc33")}</span><h3>Темы и шпаргалки</h3><p>Теория по темам и тренировка по одной теме</p></button>
    <button class="mcard" onclick="go('weak')"><span class="ic">${art("mist", true).replace(/#7c5cff/g, "#f7971e").replace(/#00d4ff/g, "#ff5c7a")}</span><h3>Слабые темы</h3><p>${weakN ? weakN + " тем(ы) подтянуть" : "Где ты ошибаешься чаще"}</p></button>
    <button class="mcard" onclick="${mist ? "startSession({mode:'mist',title:'Работа над ошибками'})" : "toast('Ошибок пока нет — так держать! 💪')"}"><span class="ic">${art("mist", true).replace(/#7c5cff/g, "#ff5c7a").replace(/#00d4ff/g, "#ff9a5c")}</span><h3>Мои ошибки</h3><p>${mist ? mist + " вопросов на повтор" : "Пока пусто"}</p></button>
    <button class="mcard" onclick="startSession({mode:'mix',title:'Блиц-микс'})"><span class="ic">${art("mix", true)}</span><h3>Блиц-микс</h3><p>15 случайных вопросов из всех предметов</p></button>
    <button class="mcard" onclick="go('ach')"><span class="ic"><svg viewBox="0 0 64 64"><text x="32" y="46" font-size="40" text-anchor="middle">🏅</text></svg></span><h3>Достижения</h3><p>${achN} из ${ACH.length} открыто</p></button>
    <button class="mcard" onclick="go('stats')"><span class="ic">${art("mlit", true)}</span><h3>Статистика</h3><p>История попыток и прогресс</p></button>
    <button class="mcard" onclick="go('settings')"><span class="ic"><svg viewBox="0 0 64 64"><text x="32" y="46" font-size="40" text-anchor="middle">⚙️</text></svg></span><h3>Настройки</h3><p>Тема оформления и напоминания</p></button>
    <button class="mcard wide" onclick="go('calc')"><span class="ic">${art("law", true)}</span><span><h3>Калькулятор порогов</h3><p>Введи баллы — узнаешь, куда проходишь: 50 / 65 / 70 / 75</p></span></button>
    <button class="mcard wide" onclick="go('about')"><span class="ic">${art("rlit", true)}</span><span><h3>Что такое ЕНТ 2027</h3><p>Структура, баллы, пороги, источники</p></span></button>
  </div>
  <div class="foot">ЕНТ <b>by Santix</b> · сделано с ❤️ для Кати</div>
  </div>`;
}
function resume() { S = LS.get("session", null); if (S) go("quiz"); }
function streak() {
  const days = new Set(LS.get("days", [])); let n = 0; const d = new Date();
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while (days.has(d.toDateString())) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ───────────── ПРЕДМЕТЫ ───────────── */
function subjects() {
  const best = LS.get("best", {});
  $app.innerHTML = `<div class="screen">${topBar("Предметы", "Выбери, что будем прокачивать")}
  <div class="sec-title">Обязательные</div><div class="grid">${["hist", "mlit", "rlit"].map(card).join("")}</div>
  <div class="sec-title">Профильные</div><div class="grid">${Object.keys(SUBJECTS).filter(k => !SUBJECTS[k].required).map(card).join("")}</div></div>`;
  function card(id) {
    const s = SUBJECTS[id];
    return `<button class="scard" style="background:linear-gradient(140deg,${s.color[0]},${s.color[1]})" onclick="subjectSheet('${id}')">
      ${best[id] != null ? `<span class="best">🏅 ${best[id]}%</span>` : ""}${art(id)}<div><h3>${s.name}</h3><small>${s.q.length} вопросов${s.gen ? " + ∞ задач" : ""}<br>✨ новых: ${unseenCount(id)}</small></div></button>`;
  }
}
function subjectSheet(id) {
  const s = SUBJECTS[id], n = maxFor(id), avail = s.gen ? Infinity : s.q.length, ex = Math.min(n, avail);
  sheet(`<h3>${s.name}</h3><p class="mut">Источник: ${s.src}</p>
  <button class="opt-row" onclick="closeSheet();go('topics',{sid:'${id}'})"><span class="em">🧩</span><span><b>По темам + шпаргалки</b><small>${topicNames(id).length} тем: краткая теория и тренировка по одной теме</small></span></button>
  <button class="opt-row" onclick="closeSheet();startSession({mode:'practice',sid:'${id}',count:${Math.min(20, avail)},title:'${s.short} · тренировка'})"><span class="em">🚦</span><span><b>Тренировка как в ПДД</b><small>${Math.min(20, avail)} вопросов, ответ и пояснение сразу</small></span></button>
  <button class="opt-row" onclick="closeSheet();startSession({mode:'exam',sid:'${id}',count:${ex},title:'${s.short} · экзамен'})"><span class="em">⏱️</span><span><b>Экзамен на время</b><small>${ex} вопросов, ${Math.round(ex * 1.6)} мин, результат в конце</small></span></button>
  ${`<button class="opt-row" onclick="closeSheet();startSession({mode:'practice',sid:'${id}',count:0,title:'${s.short} · все вопросы'})"><span class="em">📚</span><span><b>Все вопросы подряд</b><small>Весь банк: ${s.q.length} вопросов</small></span></button>`}`);
}

/* ───────────── КОМБИНАЦИИ ───────────── */
let combo = null;
function combos() {
  $app.innerHTML = `<div class="screen">${topBar("Пробное ЕНТ", "Выбери 2 профильных предмета")}
  <div class="card"><p>📋 <b>Обязательно:</b> История Казахстана (20), Мат. грамотность (10), Грамотность чтения (10).<br>➕ <b>Профиль:</b> 2 предмета по 40 вопросов.<br>⏳ Время: 240 минут · максимум 140 баллов.</p></div>
  <div id="cl">${COMBOS.map((c, i) => `<button class="combo ${combo === i ? "on" : ""}" onclick="combo=${i};combos()"><span class="dots">${art(c[0], true)}${art(c[1], true)}</span><b>${SUBJECTS[c[0]].short} + ${SUBJECTS[c[1]].short}</b>${combo === i ? "✅" : ""}</button>`).join("")}</div>
  <div class="btns"><button class="btn" ${combo == null ? "disabled" : ""} onclick="startSession({mode:'full',profiles:COMBOS[combo],title:'Пробное ЕНТ: '+SUBJECTS[COMBOS[combo][0]].short+' + '+SUBJECTS[COMBOS[combo][1]].short})">🚀 Начать пробное ЕНТ</button></div></div>`;
}

/* ───────────── ТЕСТ ───────────── */
function quiz() {
  if (!S) return go("home", {}, true);
  const q = S.qs[S.cur], sec = S.sections.find(x => S.cur >= x.from && S.cur < x.to);
  const answered = S.ans.filter(a => a && a.length).length;
  const checked = S.practice && S.checked[S.cur];
  const keys = "ABCDEFGH";
  const text = q.t && textOf(q.t) ? `<div class="ptext"><b>📖 ${esc(q.t)}</b>${esc(textOf(q.t))}</div>` : "";
  const optHtml = q.o.map((o, i) => {
    const sel = (S.ans[S.cur] || []).includes(i); let cls = sel ? "sel" : "";
    if (checked) { const good = q.a.includes(i); cls = good && sel ? "ok" : sel ? "bad" : good ? "miss" : ""; }
    return `<button class="opt ${cls}" ${checked ? "disabled" : ""} onclick="answer(${i})"><span class="k">${q.multi ? (sel ? "✓" : "") : keys[i]}</span><span>${esc(o)}</span></button>`;
  }).join("");
  let expl = "";
  if (checked) { const ok = score(q, S.ans[S.cur]) === (q.multi ? 2 : 1); expl = `<div class="expl ${ok ? "ok" : "bad"}"><b>${ok ? "✅ Верно!" : "❌ Неверно"}</b>${esc(q.e)}</div>`; }
  const isLast = S.cur === S.qs.length - 1;
  const nav = S.practice
    ? (checked ? `<button class="btn" onclick="${isLast ? "finish()" : "move(1)"}">${isLast ? "🏁 Результат" : "Далее →"}</button>`
      : q.multi ? `<button class="btn" ${(S.ans[S.cur] || []).length ? "" : "disabled"} onclick="check()">Проверить</button>` : `<button class="btn ghost" onclick="skip()">Пропустить</button>`)
    : `<button class="btn ghost" ${S.cur ? "" : "disabled"} onclick="move(-1)">←</button><button class="btn" onclick="${isLast ? "askFinish()" : "move(1)"}">${isLast ? "🏁 Завершить" : "Далее →"}</button>`;
  $app.innerHTML = `<div class="screen">
  <div class="qhead"><div class="qbar"><button class="back" onclick="confirmExit()" aria-label="Выйти">✕</button>
    <div class="ttl"><b>${esc(S.title)}</b><small>Вопрос ${S.cur + 1} из ${S.qs.length} · отвечено ${answered}</small></div>
    <div class="timer" id="tm">${S.limit ? "--:--" : "⏱ 0:00"}</div>${S.practice ? "" : `<button class="back" onclick="askFinish()" aria-label="Завершить">🏁</button>`}</div>
    <div class="prog"><i style="width:${(S.practice ? S.checked.filter(Boolean).length : answered) / S.qs.length * 100}%"></i></div>
    ${S.sections.length ? `<div class="tabs">${S.sections.map(x => `<button class="tab ${x === sec ? "on" : ""}" onclick="jump(${x.from})">${SUBJECTS[x.s].short}</button>`).join("")}</div>` : ""}
  </div>
  <div class="qcard" key="${S.cur}">
    <div class="qnum"><span>${SUBJECTS[q.s].name}</span>${q.multi ? `<span class="multi">несколько ответов · 2 балла</span>` : ""}</div>
    ${text}<div class="qtext">${esc(q.q)}</div><div class="opts">${optHtml}</div>${expl}
  </div>
  <div class="qnav">${nav}</div>
  ${S.practice ? "" : `<div class="dots-nav">${(sec ? S.qs.slice(sec.from, sec.to).map((_, k) => k + sec.from) : S.qs.map((_, k) => k)).map(k => `<button class="${S.ans[k] && S.ans[k].length ? "ans" : ""} ${k === S.cur ? "cur" : ""}" onclick="jump(${k})">${sec ? k - sec.from + 1 : k + 1}</button>`).join("")}</div>`}
  </div>`;
  tick(); timerId = setInterval(tick, 1000);
}
function tick() {
  const el = document.getElementById("tm"); if (!el || !S) return;
  const el2 = Math.floor((Date.now() - S.start) / 1000);
  if (S.limit) {
    const left = S.limit - el2; if (left <= 0) { clearInterval(timerId); toast("⏰ Время вышло!"); return finish(); }
    const h = Math.floor(left / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
    el.textContent = (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0");
    el.classList.toggle("low", left < 300);
  } else el.textContent = "⏱ " + Math.floor(el2 / 60) + ":" + String(el2 % 60).padStart(2, "0");
}
function answer(i) {
  const q = S.qs[S.cur]; let a = S.ans[S.cur] || [];
  if (q.multi) a = a.includes(i) ? a.filter(x => x !== i) : [...a, i].sort(); else a = [i];
  S.ans[S.cur] = a; save();
  if (S.practice && !q.multi) return check();
  if (!S.practice && !q.multi) { quiz(); setTimeout(() => { if (S.cur < S.qs.length - 1 && route.name === "quiz") move(1); }, 350); return; }
  quiz();
}
function check() {
  const q = S.qs[S.cur]; S.checked[S.cur] = true; save();
  const ok = score(q, S.ans[S.cur]) === (q.multi ? 2 : 1);
  vib(ok ? 15 : [40, 40, 40]); trackMistake(q, ok); quiz();
}
function skip() { S.ans[S.cur] = []; S.checked[S.cur] = true; trackMistake(S.qs[S.cur], false); save(); quiz(); }
function move(d) { S.cur = Math.max(0, Math.min(S.qs.length - 1, S.cur + d)); save(); quiz(); window.scrollTo({ top: 0, behavior: "smooth" }); }
function jump(k) { S.cur = k; save(); quiz(); }
function score(q, a) {
  a = a || []; if (!q.multi) return a.length === 1 && a[0] === q.a[0] ? 1 : 0;
  const miss = q.a.filter(x => !a.includes(x)).length, extra = a.filter(x => !q.a.includes(x)).length, err = miss + extra;
  return err === 0 ? 2 : err === 1 ? 1 : 0;
}
function trackMistake(q, ok) {
  let m = LS.get("mist", []); m = m.filter(x => x.raw.q !== q.raw.q);
  if (!ok) m.unshift({ s: q.s, raw: q.raw }); LS.set("mist", m.slice(0, 200));
  try { recordAnswer(q, ok); } catch {}
}
function askFinish() {
  const left = S.ans.filter(a => !a || !a.length).length;
  sheet(`<h3>Завершить тест?</h3><p class="mut">${left ? `Без ответа осталось <b>${left}</b> вопрос(ов). Они будут засчитаны как неверные.` : "Все вопросы отвечены — можно сдавать! 💪"}</p>
  <div class="btns"><button class="btn" onclick="closeSheet();finish()">🏁 Завершить</button><button class="btn ghost" onclick="closeSheet()">Вернуться к тесту</button></div>`);
}
function confirmExit() {
  sheet(`<h3>Выйти из теста?</h3><p class="mut">Прогресс сохранится — можно будет продолжить с главного экрана.</p>
  <div class="btns"><button class="btn ghost" onclick="closeSheet()">Остаться</button><button class="btn" onclick="closeSheet();go('home',{},true)">Выйти в меню</button></div>`);
}

/* ───────────── ПОРОГОВЫЕ БАЛЛЫ ─────────────
 * Источник: Типовые правила приёма МНВО РК (данные Миннауки к ЕНТ-2026, без изменений к прошлым годам).
 */
const THRESH = [
  { n: "Сельское хозяйство и ветеринария", v: 50, e: "🌾", d: "в т.ч. в национальных вузах" },
  { n: "Остальные вузы", v: 50, e: "🏫", d: "базовый порог" },
  { n: "Национальные вузы", v: 65, e: "🏛️", d: "кроме с/х и ветеринарии" },
  { n: "Здравоохранение (медицина)", v: 70, e: "🩺", d: "область образования" },
  { n: "Педагогические науки", v: 75, e: "👩‍🏫", d: "область образования" },
  { n: "Право", v: 75, e: "⚖️", d: "направление подготовки" }
];
const MINS = { hist: 5, mlit: 3, rlit: 3, prof: 5 };
function threshHtml(total, parts) {
  const low = parts.filter(p => p.pts < p.min);
  return `<div class="card" style="text-align:left;margin-top:16px"><h3>🎯 Куда проходишь по порогу</h3>
  ${low.length ? `<div class="verdict bad" style="margin:0 0 10px">⚠️ Не набран минимум: ${low.map(p => `${SUBJECTS[p.s] ? SUBJECTS[p.s].short : p.s} (${p.pts} из нужных ${p.min})`).join(", ")}. Без минимума по каждому предмету порог не засчитывается.</div>` : `<div class="verdict ok" style="margin:0 0 10px">✅ Минимум по всем предметам набран</div>`}
  ${THRESH.map(t => { const ok = !low.length && total >= t.v; return `<div class="hist-item"><div class="p" style="background:${ok ? "rgba(46,229,157,.18);color:#2ee59d" : "rgba(255,92,122,.15);color:#ff5c7a"}">${t.v}</div><div class="d">${t.e} ${t.n}<small>${t.d}</small></div><div style="font-weight:800;font-size:13px;text-align:right">${ok ? "✅" : total >= t.v ? "❌ мин." : "−" + (t.v - total)}</div></div>`; }).join("")}
  <p style="margin-top:10px;font-size:12px;color:var(--mut)">Вузы могут ставить свои, более высокие пороги по группам программ. Грант — это конкурс: проходной балл на грант обычно выше порога.</p></div>`;
}

/* ───────────── КАЛЬКУЛЯТОР ───────────── */
function calc() {
  const v = LS.get("calc", { hist: 0, mlit: 0, rlit: 0, p1: 0, p2: 0 });
  const rows = [["hist", "История Казахстана", 20, "hist"], ["mlit", "Мат. грамотность", 10, "mlit"], ["rlit", "Грамотность чтения", 10, "rlit"], ["p1", "Профильный 1", 50, "math"], ["p2", "Профильный 2", 50, "phys"]];
  $app.innerHTML = `<div class="screen">${topBar("Калькулятор порогов", "Введи свои баллы — посчитаю, куда проходишь")}
  <div class="card">${rows.map(r => `<div class="brow" style="margin-bottom:8px">${art(r[3], true)}<div class="n"><b>${r[1]}</b><small style="color:var(--mut)">макс. ${r[2]} · мин. ${r[0][0] === "p" ? 5 : MINS[r[0]]}</small></div>
  <input type="number" inputmode="numeric" min="0" max="${r[2]}" value="${v[r[0]] || ""}" placeholder="0" data-k="${r[0]}" data-max="${r[2]}" oninput="calcUpd(this)" style="width:72px;padding:10px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.06);color:#fff;font:800 17px Unbounded,sans-serif;text-align:center"></div>`).join("")}
  <div class="score140" id="ctot" style="display:block;text-align:center;margin-top:8px"></div></div><div id="cres"></div></div>`;
  calcUpd();
}
function calcUpd(el) {
  const v = LS.get("calc", {});
  if (el) { let x = Math.max(0, Math.min(+el.dataset.max, parseInt(el.value) || 0)); if (el.value !== "" && +el.value !== x) el.value = x; v[el.dataset.k] = x; LS.set("calc", v); }
  const parts = [["hist", "hist"], ["mlit", "mlit"], ["rlit", "rlit"], ["p1", "Профильный 1"], ["p2", "Профильный 2"]].map(([k, s]) => ({ s, pts: v[k] || 0, min: k[0] === "p" ? 5 : MINS[k] }));
  const tot = parts.reduce((s, p) => s + p.pts, 0);
  document.getElementById("ctot").textContent = `🎯 Итого: ${tot} из 140`;
  document.getElementById("cres").innerHTML = threshHtml(tot, parts);
}

/* ───────────── РЕЗУЛЬТАТ ───────────── */
function finish() {
  clearInterval(timerId);
  if (!S.practice) S.qs.forEach((q, i) => trackMistake(q, score(q, S.ans[i]) === (q.multi ? 2 : 1)));
  let got = 0, max = 0; S.qs.forEach((q, i) => { got += score(q, S.ans[i]); max += q.multi ? 2 : 1; });
  const pct = max ? Math.round(got / max * 100) : 0;
  const parts = [];
  if (S.mode === "full") {
    for (const sec of S.sections) {
      let g = 0, m = 0; for (let i = sec.from; i < sec.to; i++) { g += score(S.qs[i], S.ans[i]); m += S.qs[i].multi ? 2 : 1; }
      const pts = SUBJECTS[sec.s].ent ? SUBJECTS[sec.s].ent.points : 50;
      parts.push({ s: sec.s, pts: Math.round(g / m * pts), max: pts, pct: Math.round(g / m * 100), min: { hist: 5, mlit: 3, rlit: 3 }[sec.s] || 5 });
    }
  } else {
    const by = {}; S.qs.forEach((q, i) => { const b = by[q.s] = by[q.s] || { g: 0, m: 0 }; b.g += score(q, S.ans[i]); b.m += q.multi ? 2 : 1; });
    for (const s in by) parts.push({ s, pts: by[s].g, max: by[s].m, pct: Math.round(by[s].g / by[s].m * 100) });
  }
  const score140 = S.mode === "full" ? parts.reduce((s, p) => s + p.pts, 0) : null;
  const res = { pct, got, max, parts, score140, title: S.title, mode: S.mode, time: Math.round((Date.now() - S.start) / 1000), date: Date.now() };
  S.done = true; S.res = res; LS.set("session", null);
  const hist = LS.get("hist", []); hist.unshift({ title: res.title, mode: res.mode, pct, score140, date: res.date, n: max }); LS.set("hist", hist.slice(0, 100));
  if (S.sid) { const best = LS.get("best", {}); best[S.sid] = Math.max(best[S.sid] || 0, pct); LS.set("best", best); }
  const days = new Set(LS.get("days", [])); days.add(new Date().toDateString()); LS.set("days", [...days].slice(-400));
  if (S.mode === "daily") { const dm = dailyMap(), k = dayKey(); dm[k] = Math.max(dm[k] || 0, pct); LS.set("daily", dm); }
  go("result", {}, true);
  checkAch(res); syncRemindState();
}
function result() {
  if (!S || !S.res) return go("home", {}, true);
  const r = S.res, happy = r.pct >= 50, C = 2 * Math.PI * 64;
  const msgsH = ["Красава! Так держать, грант уже близко 🎓", "Мощно! Ты реально готов(а) 🔥", "Огонь! Ещё пару тренировок — и 140 твои 😎"];
  const msgsS = ["Не грусти, ещё не вечер — повтори ошибки 📚", "Бывает. Каждая ошибка = +1 к знаниям 💪", "Отдохни 5 минут и попробуй снова 🙂"];
  $app.innerHTML = `<div class="screen result">
  <div style="position:relative"><div class="sticker ${happy ? "happy" : "sad"}"><img src="assets/${happy ? "happy" : "sad"}.jpg" alt="${happy ? "Весёлый стикер" : "Грустный стикер"}"></div><div class="badge-emo">${happy ? "🎉" : "🥲"}</div></div>
  <h1>${happy ? "Сдал(а)! 🥳" : "Пока не сдал(а)"}</h1>
  <p class="msg">${pick(happy ? msgsH : msgsS)}</p>
  <div class="ring"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="64" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="14"/><circle id="arc" cx="75" cy="75" r="64" fill="none" stroke="${happy ? "url(#rg)" : "#ff5c7a"}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#2ee59d"/><stop offset="1" stop-color="#00d4ff"/></linearGradient></defs></svg><div class="v"><div><small>результат</small>${r.pct}%</div></div></div>
  ${r.score140 != null ? `<div class="score140">🎯 ${r.score140} из 140 баллов</div>` : `<div class="score140">${r.got} из ${r.max} баллов · ${Math.floor(r.time / 60)} мин ${r.time % 60} с</div>`}

  <div class="breakdown">${r.parts.map(p => { const s = SUBJECTS[p.s]; return `<div class="brow">${art(p.s, true)}<div class="n"><b>${s.name}</b><div class="bar"><i style="width:${p.pct}%;background:linear-gradient(90deg,${s.color[0]},${s.color[1]})"></i></div></div><div class="pts">${p.pts}/${p.max}<small>${p.pct}%${p.min && p.pts < p.min ? " · ниже мин." : ""}</small></div></div>`; }).join("")}</div>
  ${r.score140 != null ? threshHtml(r.score140, r.parts) : ""}
  <div class="btns"><button class="btn" onclick="go('review')">🔍 Разбор ответов</button>
  <button class="btn ghost" onclick="again()">🔁 Пройти ещё раз</button><button class="btn ghost" onclick="go('home',{},true)">🏠 В главное меню</button></div></div>`;
  requestAnimationFrame(() => setTimeout(() => { const a = document.getElementById("arc"); if (a) a.style.strokeDashoffset = C * (1 - r.pct / 100); }, 80));
  if (happy) confetti(); else vib([60, 80, 60]);
}
function again() { const o = { mode: S.mode, sid: S.sid, count: S.count, profiles: S.profiles, subs: S.subs, n: S.n, topic: S.topic, title: S.title }; startSession(o); }
function review() {
  if (!S || !S.res) return go("home", {}, true);
  const keys = "ABCDEFGH";
  $app.innerHTML = `<div class="screen">${topBar("Разбор ответов", S.title)}
  ${S.qs.map((q, i) => { const sc = score(q, S.ans[i]), ok = sc === (q.multi ? 2 : 1); return `<div class="qcard" style="margin-bottom:12px">
    <div class="qnum"><span>${i + 1}. ${SUBJECTS[q.s].short}</span><span>${ok ? "✅" : sc ? "🟡 1 балл" : "❌"}</span></div>
    <div class="qtext" style="font-size:16px">${esc(q.q)}</div><div class="opts">${q.o.map((o, k) => { const sel = (S.ans[i] || []).includes(k), g = q.a.includes(k); return `<div class="opt ${g && sel ? "ok" : sel ? "bad" : g ? "miss" : ""}"><span class="k">${keys[k]}</span><span>${esc(o)}</span></div>`; }).join("")}</div>
    ${q.e ? `<div class="expl ${ok ? "ok" : "bad"}">💡 ${esc(q.e)}</div>` : ""}</div>`; }).join("")}
  <div class="btns"><button class="btn" onclick="go('home',{},true)">🏠 В меню</button></div></div>`;
}

/* ───────────── СТАТИСТИКА ───────────── */
function stats() {
  const hist = LS.get("hist", []), best = LS.get("best", {});
  $app.innerHTML = `<div class="screen">${topBar("Статистика", "Твой прогресс")}
  <div class="stats-row"><div class="stat"><b>${hist.length}</b><small>попыток</small></div><div class="stat"><b>${streak()}</b><small>🔥 дней подряд</small></div><div class="stat"><b>${LS.get("mist", []).length}</b><small>ошибок в банке</small></div></div>
  ${(() => { const w = weakList().slice(0, 5), c = LS.get("cnt", { a: 0, c: 0 }); return `<div class="card"><h3>🎯 Точность ответов</h3><p>Всего ответов: <b>${c.a}</b>, верных: <b>${c.c}</b>${c.a ? ` (${Math.round(c.c / c.a * 100)}%)` : ""}</p>
  ${w.length ? `<p style="margin-top:10px;color:var(--mut);font-size:13px">Слабые темы:</p>${w.map(x => `<div class="brow" style="margin-top:8px">${art(x.s, true)}<div class="n"><b>${esc(x.t)}</b><div class="bar"><i style="width:${x.pct}%;background:${pctColor(x.pct)}"></i></div></div><div class="pts">${x.pct}%<small>${x.c}/${x.n}</small></div></div>`).join("")}<button class="btn" style="margin-top:12px" onclick="startSession({mode:'weak',title:'Слабые темы'})">💪 Тренировать слабые темы</button>` : ""}
  <button class="btn ghost" style="margin-top:10px" onclick="go('ach')">🏅 Достижения: ${Object.keys(LS.get("ach", {})).length} из ${ACH.length}</button></div>`; })()}
  <div class="card"><h3>🏅 Лучшее по предметам</h3>${Object.keys(SUBJECTS).map(k => `<div class="brow" style="margin-top:8px">${art(k, true)}<div class="n"><b>${SUBJECTS[k].name}</b><div class="bar"><i style="width:${best[k] || 0}%;background:linear-gradient(90deg,${SUBJECTS[k].color[0]},${SUBJECTS[k].color[1]})"></i></div></div><div class="pts">${best[k] != null ? best[k] + "%" : "—"}</div></div>`).join("")}</div>
  <div class="card"><h3>🕓 История</h3>${hist.length ? hist.slice(0, 30).map(h => `<div class="hist-item"><div class="p" style="background:${h.pct >= 50 ? "rgba(46,229,157,.18);color:#2ee59d" : "rgba(255,92,122,.18);color:#ff5c7a"}">${h.score140 != null ? h.score140 : h.pct + "%"}</div><div class="d">${esc(h.title)}<small>${new Date(h.date).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small></div><div>${h.pct >= 50 ? "😎" : "🥲"}</div></div>`).join("") : `<div class="empty"><div class="e">📝</div>Пока нет попыток — начни первую тренировку!</div>`}</div>
  ${hist.length ? `<button class="btn ghost" onclick="resetAll()">🗑 Сбросить статистику</button>` : ""}</div>`;
}
function resetAll() {
  sheet(`<h3>Сбросить всё?</h3><p class="mut">Удалятся история, рекорды, банк ошибок, статистика по темам и достижения на этом устройстве.</p><div class="btns"><button class="btn" style="background:#ff5c7a" onclick="['hist','best','mist','days','session','seen','rgen','tstat','cnt','daily','ach','achf'].forEach(k=>localStorage.removeItem('entry_'+k));closeSheet();render();toast('Готово, всё с чистого листа ✨')">Сбросить</button><button class="btn ghost" onclick="closeSheet()">Отмена</button></div>`);
}

/* ───────────── О ЕНТ ───────────── */
function about() {
  $app.innerHTML = `<div class="screen">${topBar("ЕНТ 2027", "Структура и правила")}
  <div class="card"><h3>📋 Структура теста</h3><table class="t"><tr><th>Предмет</th><th>Вопросов</th><th>Баллов</th></tr>
  <tr><td>История Казахстана</td><td>20</td><td>20</td></tr><tr><td>Математическая грамотность</td><td>10</td><td>10</td></tr><tr><td>Грамотность чтения</td><td>10</td><td>10</td></tr>
  <tr><td>Профильный предмет 1</td><td>40</td><td>50</td></tr><tr><td>Профильный предмет 2</td><td>40</td><td>50</td></tr><tr><th>Итого</th><th>120</th><th>140</th></tr></table>
  <p style="margin-top:10px">⏳ Продолжительность — 240 минут. В профильных предметах: 30 заданий с одним ответом (1 балл), 5 заданий на основе контекста (1 балл) и 5 заданий с несколькими верными ответами (2 балла: все верно — 2, одна ошибка — 1).</p></div>
  <div class="card"><h3>🎯 Пороговые баллы (из 140)</h3><table class="t"><tr><th>Куда поступаешь</th><th>Порог</th></tr>${THRESH.map(t => `<tr><td>${t.e} ${t.n}<br><small style="color:var(--mut)">${t.d}</small></td><td><b>${t.v}</b></td></tr>`).join("")}</table>
  <p style="margin-top:10px"><b>Минимум по каждому предмету</b> (иначе порог не засчитывается): История Казахстана — 5, Мат. грамотность — 3, Грамотность чтения — 3, каждый профильный — 5.</p>
  <p style="margin-top:10px;color:var(--mut);font-size:13px">Источник: Типовые правила приёма МНВО РК; значения подтверждены Миннауки к ЕНТ-2026 и не менялись по сравнению с прошлыми годами. На 2027 год изменений пока не объявлено (новый формат ЕНТ только пилотируется с 2027 г.). Вузы вправе устанавливать свои пороги выше. Перед подачей сверяй на testcenter.kz и adilet.zan.kz.</p>
  <button class="btn" style="margin-top:12px" onclick="go('calc')">🧮 Посчитать свои баллы</button></div>
  <div class="card"><h3>📚 Откуда вопросы</h3><ul>${Object.values(SUBJECTS).map(s => `<li><b>${s.short}:</b> ${s.src}</li>`).join("")}</ul>
  <p style="margin-top:10px">Вопросы составлены по темам школьной программы РК и спецификации тестов НЦТ. Это тренировочные задания, а не утечка официального банка. Задачи по математике, физике и информатике дополнительно генерируются автоматически — их бесконечно много.</p>
  <p style="margin-top:10px">ℹ️ В пробном ЕНТ, если в банке меньше 40 вопросов по предмету, баллы пересчитываются пропорционально максимуму предмета.</p></div>
  <div class="card"><h3>🎓 Официальные ресурсы</h3><ul><li>НЦТ — testcenter.kz (спецификации, демо-версии)</li><li>Портал «Ұлттық тестілеу орталығы» — регистрация на ЕНТ</li><li>Учебники — okulyk.kz (электронные версии)</li></ul></div>
  <div class="foot">ЕНТ <b>by Santix</b> · v3.2</div></div>`;
}

/* ───────────── УТИЛИТЫ UI ───────────── */
function sheet(html) {
  closeSheet(); const d = document.createElement("div"); d.className = "sheet-bg"; d.id = "sheet";
  d.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
  d.addEventListener("click", e => { if (e.target === d) closeSheet(); }); document.body.appendChild(d);
}
function closeSheet() { const d = document.getElementById("sheet"); if (d) d.remove(); }
function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
function confetti() {
  const c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c);
  const x = c.getContext("2d"), W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  c.style.width = innerWidth + "px"; c.style.height = innerHeight + "px";
  const cols = ["#ffd34d", "#2ee59d", "#00d4ff", "#ff5c7a", "#7c5cff", "#fff"];
  const P = Array.from({ length: 160 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 26, vy: -Math.random() * 30 - 8, s: (Math.random() * 8 + 6) * devicePixelRatio / 2, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: pick(cols) }));
  let t = 0; (function f() { x.clearRect(0, 0, W, H); P.forEach(p => { p.vy += .9; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++t < 180) requestAnimationFrame(f); else c.remove(); })();
}

/* ───────────── УСТАНОВКА (PWA) ───────────── */
let deferred = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; });
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function installSheet() {
  if (isStandalone()) return toast("Приложение уже установлено ✅");
  if (deferred) { deferred.prompt(); deferred.userChoice.then(r => { if (r.outcome === "accepted") toast("Установлено! 🎉"); deferred = null; }); return; }
  sheet(isIOS()
    ? `<h3>📲 Установка на iPhone</h3><p class="mut">Открой эту страницу в <b>Safari</b> и сделай 3 шага:</p><div class="steps"><div>Нажми кнопку «Поделиться» <b>⬆︎</b> внизу экрана</div><div>Выбери «На экран „Домой“» ➕</div><div>Нажми «Добавить» — иконка ЕНТ появится на главном экране</div></div><div class="btns"><button class="btn" onclick="closeSheet()">Понятно</button></div>`
    : `<h3>📲 Установка на Android</h3><p class="mut">Открой эту страницу в <b>Chrome</b>:</p><div class="steps"><div>Нажми меню <b>⋮</b> в правом верхнем углу</div><div>Выбери «Добавить на главный экран» или «Установить приложение»</div><div>Подтверди — ЕНТ появится среди приложений</div></div><div class="btns"><button class="btn" onclick="closeSheet()">Понятно</button></div>`);
}
if ("serviceWorker" in navigator) {
  let hadCtrl = !!navigator.serviceWorker.controller, reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadCtrl && !reloaded) { reloaded = true; location.reload(); } hadCtrl = true; });
  addEventListener("load", () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => { r.update(); document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update(); }); }).catch(() => {}));
}

/* ───────────── СНЕГ ───────────── */
const snowOn = () => LS.get("snow", true);
let snowRaf = null;
function startSnow() {
  let c = document.getElementById("snow"); if (!snowOn() || themeNow() !== "ny" || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (c) c.remove(); cancelAnimationFrame(snowRaf); return; }
  if (c) return; c = document.createElement("canvas"); c.id = "snow"; document.body.appendChild(c);
  const x = c.getContext("2d"); let W, H; const dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; c.style.width = innerWidth + "px"; c.style.height = innerHeight + "px"; };
  size(); addEventListener("resize", size);
  const F = Array.from({ length: Math.min(90, Math.round(innerWidth / 6)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 2.2 + .8) * dpr, s: (Math.random() * .6 + .3) * dpr, w: Math.random() * 6.28 }));
  (function f() { x.clearRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,.85)"; for (const p of F) { p.y += p.s; p.w += .01; p.x += Math.sin(p.w) * .4 * dpr; if (p.y > H) { p.y = -5; p.x = Math.random() * W; } x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.28); x.fill(); } snowRaf = requestAnimationFrame(f); })();
}
function toggleSnow() { LS.set("snow", !snowOn()); const c = document.getElementById("snow"); if (c) c.remove(); cancelAnimationFrame(snowRaf); startSnow(); if (route.name === "home") home(); toast(snowOn() ? "❄️ Снег включён" : "Снег выключен"); }

/* ───────────── СТАРТ (после загрузки всех модулей и банков) ───────────── */
document.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  history.replaceState(route, "");
  render();
  syncRemindState();
  if (/[?&]install/.test(location.search)) setTimeout(installSheet, 600);
});
