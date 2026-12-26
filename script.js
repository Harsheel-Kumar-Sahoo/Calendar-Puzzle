const $ = s => document.querySelector(s), el = (tag, html = '', cls = '') => { const e = document.createElement(tag); e.innerHTML = html; e.className = cls; return e };
const norm = c => { const a = Math.min(...c.map(p => p[0])), b = Math.min(...c.map(p => p[1])); return c.map(([r, x]) => [r - a, x - b]).sort((p, q) => p[0] - q[0] || p[1] - q[1]) };
const turn = c => norm(c.map(([r, x]) => [x, -r])), flip = c => norm(c.map(([r, x]) => [r, -x])), key = c => JSON.stringify(c);
const orients = c => { const m = new Map; for (let s of [c, flip(c)]) for (let i = 0; i < 4; i++) { s = turn(s); m.set(key(s), s) } return [...m.values()] };
const parse = s => s.split(' ').map(p => [+p[0], +p[1]]);
const P = { Orange: ['#FFAB55', '00 10 20 21 31'], Blue: ['#79B4FA', '00 10 11 12 22'], Pink: ['#FA92AF', '00 01 02 12 22'], Green: ['#A6D869', '00 01 10 20 21'], Purple: ['#BA91EA', '00 01 10 11 21'], Yellow: ['#FFDD50', '00 01 11 21 31'], Teal: ['#33B9AA', '00 10 20 21 30'] };
const names = Object.keys(P), shape = n => parse(P[n][1]), ALL = Object.fromEntries(names.map(n => [n, new Set(orients(shape(n)).map(key))]));
function edges(c, u = 1) { const s = new Set(c.map(String)), o = []; for (const [r, x] of c) [[-1, 0, 0, 0, 1, 0], [0, 1, 1, 0, 1, 1], [1, 0, 1, 1, 0, 1], [0, -1, 0, 1, 0, 0]].forEach(([a, b, x1, y1, x2, y2]) => { if (!s.has(String([r + a, x + b]))) o.push([(x + x1) * u, (r + y1) * u, (x + x2) * u, (r + y2) * u]) }); return o }
const line = ([a, b, c, d], w = 4, col = '#1F3F52') => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const blocks = (c, col, u, extra = '') => c.map(([r, x]) => `<rect x="${x * u}" y="${r * u}" width="${u}" height="${u}" fill="${col}" stroke="#718b94" ${extra}/>`).join('') + edges(c, u).map(e => line(e)).join('');
function pic(n, c = shape(n), nums) {
    const u = 50, w = (Math.max(...c.map(p => p[1])) + 1) * u, h = (Math.max(...c.map(p => p[0])) + 1) * u; let t = '';
    if (nums) {
        const left = edges(c, u), loop = [left.shift()]; while (left.length) { const z = loop[loop.length - 1]; loop.push(left.splice(left.findIndex(e => e[0] == z[2] && e[1] == z[3]), 1)[0]) }
        t = loop.map(([a, b, x, y], i) => `<text class="pop" style="animation-delay:${i * .2}s" x="${(a + x) / 2 + (y - b) / u * 14}" y="${(b + y) / 2 - (x - a) / u * 14 + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#1B6B87">${i + 1}</text>`).join('')
    }
    return `<svg width="${w + 56}" viewBox="-28 -28 ${w + 56} ${h + 56}" role="img" aria-label="${n} piece">${blocks(c, P[n] ? P[n][0] : '#3A9BB8', u)}${t}</svg>`
}
/* second puzzle: month + day + weekday, 3 four-square and 7 five-square pieces */
const WEEK = { Red: ['#F47C7C', '00 01 02 03'], Brown: ['#C9A27E', '00 01 02 12'], Grey: ['#B8C4CC', '00 01 11 12'], Lime: ['#D7E34F', '02 03 10 11 12'], Coral: ['#FF8A65', '00 01 10 20 30'], Sky: ['#8FDBF0', '00 01 10 11 20'], Indigo: ['#96A0EC', '00 10 11 12 22'], Gold: ['#E0B030', '00 01 02 12 22'], Mint: ['#A8E6C1', '00 01 02 11 21'], Plum: ['#D88BC8', '00 01 02 10 12'] };
Object.assign(P, WEEK, { Slate: ['#9FB3C8', '00 01 10 11 20 21'] });
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' '), nums = [...Array(31)].map((_, i) => String(i + 1));
/* each list is the board read row by row; null is a blocked square */
const MODES = {
    day: { rows: 5, names, labels: nums },
    /* third puzzle: date + weekday, six date pieces (not Blue) and a 2 by 3 rectangle */
    mid: { rows: 6, names: [...names.filter(n => n != 'Blue'), 'Slate'], labels: [...nums, ...DAYS.slice(0, 4), null, null, null, null, ...DAYS.slice(4)] },
    week: { rows: 8, names: Object.keys(WEEK), labels: [...MONTHS.slice(0, 6), null, ...MONTHS.slice(6), null, ...nums, ...DAYS.slice(0, 4), null, null, null, null, ...DAYS.slice(4)] }
};
let M = MODES.day;
const cellsAt = (s, r, c) => s.map(([a, b]) => [a + r, b + c]), idx = ([r, c]) => r * 7 + c, valid = ([r, c]) => r >= 0 && c >= 0 && c < 7 && M.labels[idx([r, c])] != null;
/* occupied squares as two numbers, because the big board has more than 32 */
const mask = c => c.reduce((m, p) => { const i = idx(p); if (i < 28) m[0] |= 1 << i; else m[1] |= 1 << i - 28; return m }, [0, 0]);
const has = (m, i) => i < 28 ? m[0] >> i & 1 : m[1] >> i - 28 & 1, hits = (a, b) => a[0] & b[0] || a[1] & b[1], join = (a, b) => [a[0] | b[0], a[1] | b[1]];
const blocked = () => mask([...Array(M.rows * 7).keys()].filter(i => M.labels[i] == null).map(i => [i / 7 | 0, i % 7]));
/* board drawing: placed is {name:cells} */
function calendar(date, placed = {}, ghost, bad = [], anim) {
    let s = '<svg viewBox="-4 -4 708 508" role="img" aria-label="Calendar, date ' + date + ' left showing">';
    for (let i = 0; i < 31; i++) { const x = i % 7 * 100, y = (i / 7 | 0) * 100; s += `<rect x="${x}" y="${y}" width="100" height="100" fill="${i + 1 == date ? '#FFF0B5' : bad.includes(i) ? '#FFD3C2' : '#fff'}" stroke="#718b94" stroke-width="2"/><text x="${x + 50}" y="${y + 62}" text-anchor="middle" font-size="34" font-weight="700" fill="#1F3F52">${i + 1}</text>` }
    Object.entries(placed).forEach(([n, c], i) => s += `<g ${anim ? `class="pop" style="animation-delay:${i * .35}s"` : ''}>${blocks(c, P[n][0], 100)}</g>`);
    if (ghost) s += `<g opacity=".55">${blocks(ghost.cells.filter(valid), ghost.ok ? P[ghost.n][0] : '#B3411A', 100)}</g>`; return s + '</svg>'
}
const EXAMPLE = { Yellow: '00 10 20 30 31', Purple: '01 02 11 12 22', Pink: '03 04 05 13 23', Teal: '06 16 26 25 36', Green: '14 15 24 34 35', Orange: '32 33 40 41 42' };
const example = list => Object.fromEntries(list.map(n => [n, parse(EXAMPLE[n])]));
function weekCalendar(shown, placed = {}, ghost, bad = []) {
    const L = M.labels; let s = `<svg viewBox="-4 -4 708 ${M.rows * 100 + 8}" role="img" aria-label="Calendar, ${shown.map(i => L[i]).join(' ')} left showing">`;
    L.forEach((t, i) => { if (t == null) return; const x = i % 7 * 100, y = (i / 7 | 0) * 100; s += `<rect x="${x}" y="${y}" width="100" height="100" fill="${shown.includes(i) ? '#FFF0B5' : bad.includes(i) ? '#FFD3C2' : '#fff'}" stroke="#718b94" stroke-width="2"/><text x="${x + 50}" y="${y + 62}" text-anchor="middle" font-size="32" font-weight="700" fill="#1F3F52">${t}</text>` });
    Object.entries(placed).forEach(([n, c]) => s += `<g>${blocks(c, P[n][0], 100)}</g>`);
    if (ghost) s += `<g opacity=".55">${blocks(ghost.cells.filter(valid), ghost.ok ? P[ghost.n][0] : '#B3411A', 100)}</g>`; return s + '</svg>'
}
/* lab */
let date = 16, placed = {}, sel = null, shapes = {}, hist = [], cur = [0, 0], ghost = null, goal = null, drag = null, solved = new Set;
Object.keys(P).forEach(n => shapes[n] = shape(n));
let wk = [0, 1, 0]; /* month, day, weekday */
const shownCells = () => M == MODES.day ? [date - 1] : [...(M == MODES.week ? [MONTHS[wk[0]]] : []), String(wk[1]), DAYS[wk[2]]].map(t => M.labels.indexOf(t));
const draw = (g, bad) => M == MODES.day ? calendar(date, placed, g, bad) : weekCalendar(shownCells(), placed, g, bad);
const free = () => M.names.filter(n => !placed[n]), occ = () => [...Object.values(placed).map(mask), mask(shownCells().map(i => [i / 7 | 0, i % 7]))].reduce(join, blocked());
const fits = c => c.every(valid) && !hits(mask(c), occ());
Object.values(MODES).forEach(mode => { M = mode; const SPOTS = M.spots = {}; M.names.forEach(n => { SPOTS[n] = []; for (const o of orients(shape(n))) for (let r = 0; r < M.rows; r++)for (let c = -4; c < 7; c++) { const k = cellsAt(o, r, c); if (k.every(valid)) SPOTS[n].push({ m: mask(k), c: k, first: Math.min(...k.map(idx)) }) } }) }); M = MODES.day;
/* fill the first empty square each time; only try placements that start there */
function solve(o, left) {
    let i = 0; while (i < M.rows * 7 && has(o, i)) i++; if (i == M.rows * 7) return [];
    for (const n of left) for (const p of M.spots[n]) if (p.first == i && !hits(p.m, o)) { const rest = solve(join(o, p.m), left.filter(x => x != n)); if (rest) return [[n, p.c], ...rest] }
    return null
}
function gaps() {
    const seen = new Set, o = occ(), bad = [], sums = free().reduce((set, n) => { for (const v of [...set]) set.add(v + shape(n).length); return set }, new Set([0]));
    for (let i = 0; i < M.rows * 7; i++) {
        if (has(o, i) || seen.has(i)) continue; const g = [], q = [i]; seen.add(i); while (q.length) { const j = q.pop(); g.push(j); const r = j / 7 | 0, c = j % 7; for (const p of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (valid(p) && !has(o, idx(p)) && !seen.has(idx(p))) { seen.add(idx(p)); q.push(idx(p)) } }
        const m = mask(g.map(j => [j / 7 | 0, j % 7])); if (!sums.has(g.length) || g.length <= 5 && !free().some(n => M.spots[n].some(p => p.m[0] == m[0] && p.m[1] == m[1]))) bad.push(...g)
    } return bad
}
const say = t => $('#msg').textContent = t;
const left = () => M.labels.filter(t => t != null).length - shownCells().length - Object.values(placed).reduce((a, c) => a + c.length, 0);
function render() {
    const bad = gaps(); $('#board').innerHTML = draw(ghost, bad); $('#left').textContent = 'Left to cover: ' + left();
    $('#tray').replaceChildren(...free().map(n => { const b = el('button', pic(n, shapes[n]), 'piece'); b.dataset.n = n; b.setAttribute('aria-label', n + ' piece'); b.setAttribute('aria-pressed', sel == n); b.onclick = () => { sel = n; render(); say(n + ' picked. Tap a date.') }; b.onpointerdown = e => { sel = n; drag = { n, off: shapes[n][2], x: e.clientX, y: e.clientY } }; return b })); return bad
}
function save() { hist.push(JSON.stringify(placed)) }
function after() {
    const bad = render(); if (!left()) {
        const day = M == MODES.day, out = free()[0], what = day ? `Date ${date}` : `${M == MODES.week ? MONTHS[wk[0]] + ' ' : 'Date '}${wk[1]}, ${DAYS[wk[2]]}`, k = (day ? date : mode + wk) + key(Object.entries(placed).sort());
        say(`Solved! ${what} is showing${day ? ` and ${out} is left out` : ''}. What changed when you moved your last piece? Tell your partner, then clear and find a different way.`);
        if (!solved.has(k)) { solved.add(k); const d = el('figure', draw() + `<figcaption>${what}${day ? `, ${out} unused` : ''}</figcaption>`); d.style.width = '170px'; $('#saved').append(d) } if (goal) { done(goal); goal = null } G.solved(k)
    }
    else say(bad.length ? '' : 'Good. Pick the next piece.')
}
function put(n, at, off) { const s = shapes[n]; for (const o of off ? [off] : s) { const c = cellsAt(s, at[0] - o[0], at[1] - o[1]); if (fits(c)) { save(); placed[n] = c; sel = null; ghost = null; G.t0 ||= Date.now(); G.beep(300 + 80 * Object.keys(placed).length); after(); return true } } say('It does not fit there. Turn or flip it, or try another spot.'); ghost = null; render(); return false }
const spot = e => { const r = $('#board svg').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 708 - 4, y = (e.clientY - r.top) / r.height * (M.rows * 100 + 8) - 4; return x >= 0 && y >= 0 && x < 700 && y < M.rows * 100 ? [y / 100 | 0, x / 100 | 0] : null };
const owner = p => Object.keys(placed).find(n => placed[n].some(c => String(c) == String(p)));
function lift(p) { const n = owner(p); if (!n) return; const c = placed[n]; save(); delete placed[n]; sel = n; shapes[n] = norm(c); const a = Math.min(...c.map(q => q[0])), b = Math.min(...c.map(q => q[1])); after(); say(n + ' lifted.'); return { n, off: [p[0] - a, p[1] - b] } }
$('#board').onpointerdown = e => { const p = spot(e); if (!p || !valid(p)) return; e.preventDefault(); cur = p; if (owner(p)) { const l = lift(p); drag = { ...l, x: e.clientX, y: e.clientY } } else if (sel) put(sel, p) };
addEventListener('pointermove', e => {
    if (!drag) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (!drag.on) { drag.on = 1; const f = el('div', pic(drag.n, shapes[drag.n])); f.id = 'float'; document.body.append(f) }
    $('#float').style.left = e.clientX + 'px'; $('#float').style.top = e.clientY + 'px'; const p = spot(e); ghost = null; if (p) { const c = cellsAt(shapes[drag.n], p[0] - drag.off[0], p[1] - drag.off[1]); ghost = { n: drag.n, cells: c, ok: fits(c) } } $('#board').innerHTML = draw(ghost)
});
const drop = e => { if (!drag) return; const d = drag; drag = null; $('#float')?.remove(); if (!d.on) return; const p = e.type == 'pointerup' && spot(e); ghost = null; if (p) put(d.n, p, d.off); else render() };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
function change(f) { const n = sel || free()[0]; if (!n) return; sel = n; shapes[n] = f(shapes[n]); if (ghost) keyGhost(); render() }
function keyGhost() { const n = sel || free()[0]; if (!n) { ghost = null; return } sel = n; const c = cellsAt(shapes[n], cur[0] - shapes[n][0][0], cur[1] - shapes[n][0][1]); ghost = { n, cells: c, ok: fits(c) } }
$('#board').onkeydown = e => {
    const m = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key], k = e.key.toLowerCase();
    if (m) { const p = [cur[0] + m[0], cur[1] + m[1]]; if (valid(p)) cur = p; keyGhost(); render(); say('Cursor on ' + M.labels[idx(cur)]) }
    else if (k == 'r') change(turn); else if (k == 'f') change(flip); else if (k == 'enter' && sel) put(sel, cur, shapes[sel][0]); else if (k == 'delete' || k == 'backspace') lift(cur); else return; e.preventDefault()
};
$('#turn').onclick = () => change(turn); $('#flip').onclick = () => change(flip);
$('#undo').onclick = () => { if (hist.length) { placed = JSON.parse(hist.pop()); sel = ghost = null; after() } };
function reset(d, start = {}) { date = d; $('#date').value = d; placed = start; G.fresh(Object.keys(start).length); hist = []; sel = ghost = null; render(); say('Pick a piece to start.') }
$('#clear').onclick = () => { save(); placed = {}; G.fresh(0); sel = ghost = null; after() };
$('#hint').onclick = () => { const s = solve(occ(), free()); if (!s) { say('No way to finish from here. Lift one or two pieces and try again.'); return } if (!s.length) return; const [n, c] = s[0]; ghost = { n, cells: c, ok: true }; G.hints++; render(); say(`Try ${n} where you see it. Turn or flip it to match.`); ghost = null };
for (let i = 1; i < 32; i++)$('#date').append(new Option(i, i)); $('#date').onchange = e => { goal = null; reset(+e.target.value) }; $('#today').onclick = () => { goal = null; M == MODES.day ? reset(new Date().getDate()) : todayWeek() };
/* switching between the two puzzles keeps each board as you left it */
const stash = {}; let mode = 'day';
const intro = () => mode == 'day' ? 'Pick a piece to start.' : `Keep the ${mode == 'week' ? 'month, day' : 'date'} and weekday showing. Use all ${M.names.length} pieces.`;
const syncPicks = () => ['wm', 'wd', 'ww'].forEach((id, i) => $('#' + id).value = wk[i]);
function setMode(name) {
    if (mode == name) return; stash[mode] = { placed, hist, wk, preset: G.preset, hints: G.hints, t0: G.t0 };
    mode = name; M = MODES[name]; const t = new Date(), v = stash[name] || { placed: {}, hist: [], wk: [t.getMonth(), t.getDate(), t.getDay()], preset: 0, hints: 0, t0: 0 }; ({ placed, hist, wk } = v); Object.assign(G, { preset: v.preset, hints: v.hints, t0: v.t0 });
    sel = ghost = goal = null; cur = [0, 0]; const day = name == 'day'; syncPicks();
    for (const [id, m] of [['modeDay', 'day'], ['modeMid', 'mid'], ['modeWeek', 'week']]) $('#' + id).setAttribute('aria-pressed', m == name);
    $('#dayPick').hidden = !day; $('#weekPick').hidden = day; $('#wm').parentElement.hidden = name != 'week'; $('#logic').hidden = !day; $('#hint').hidden = day; $('#board').classList.toggle('week', name == 'week');
    render(); say(intro())
}
function resetWeek(m, d, w) { wk = [m, d, w]; syncPicks(); placed = {}; hist = []; G.fresh(0); sel = ghost = null; render(); say(intro()) }
const todayWeek = () => { const t = new Date(); resetWeek(t.getMonth(), t.getDate(), t.getDay()) };
MONTHS.forEach((t, i) => $('#wm').append(new Option(t, i))); nums.forEach(t => $('#wd').append(new Option(t, t))); DAYS.forEach((t, i) => $('#ww').append(new Option(t, i)));
['wm', 'wd', 'ww'].forEach(id => $('#' + id).onchange = () => resetWeek(+$('#wm').value, +$('#wd').value, +$('#ww').value));
$('#modeDay').onclick = () => setMode('day'); $('#modeMid').onclick = () => setMode('mid'); $('#modeWeek').onclick = () => setMode('week');
/* shared question */
function ask(box, q, opts, ans, tip, onRight, onTry) {
    const d = el('div', `<p><b>${q}</b></p>`), r = el('div', '', 'row'), f = el('p', '', 'fb'); f.setAttribute('aria-live', 'polite'); let tried = false;
    opts.forEach((o, i) => { const b = el('button', o, 'btn'); b.onclick = () => { const ok = i == ans; f.textContent = ok ? 'Yes, that is right!' : 'Not yet. ' + tip; if (onTry && !tried) onTry(ok); tried = true; if (ok) { r.querySelectorAll('button').forEach(x => x.disabled = true); b.setAttribute('aria-pressed', true); onRight && onRight() } }; r.append(b) }); d.append(r, f); box.append(d); return d
}
/* game: stars, timer, sound */
const G = {
    hints: 0, t0: 0, preset: 0, data: { got: {}, sols: 0, best: 0, mute: false },
    fresh(n) { this.hints = 0; this.t0 = 0; this.preset = n },
    store() { try { localStorage.setItem('calpuz', JSON.stringify(this.data)) } catch { } this.hud() },
    mark(id) { if (this.data.got[id]) return false; this.data.got[id] = 1; this.store(); return true },
    hud() { $('#mute').textContent = this.data.mute ? 'Sound off' : 'Sound on' },
    beep(f) { if (this.data.mute) return; try { const a = this.ac ||= new AudioContext, o = a.createOscillator(), v = a.createGain(); o.frequency.value = f; v.gain.setValueAtTime(.08, a.currentTime); v.gain.exponentialRampToValueAtTime(.001, a.currentTime + .18); o.connect(v).connect(a.destination); o.start(); o.stop(a.currentTime + .2) } catch { } },
    party() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.beep(f), i * 110)); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const box = $('#pop').open ? $('#pop') : document.body; for (let i = 0; i < 30; i++) { const c = el('i', '', 'confetti'); c.style.cssText = `left:${Math.random() * 100}vw;background:${P[names[i % 7]][0]};animation-delay:${Math.random() * .5}s`; box.append(c); setTimeout(() => c.remove(), 2600) } },
    pop(title, text) { $('#popT').textContent = title; $('#pop p').textContent = text; if (!$('#pop').open) $('#pop').showModal(); this.party() },
    solved(key) {
        if (this.preset) return this.party();
        const secs = this.t0 ? Math.round((Date.now() - this.t0) / 1000) : 0, stars = Math.max(1, 3 - this.hints), d = this.data;
        const fresh = this.mark('sol:' + key); if (fresh) d.sols++;
        const b = { day: 'best', mid: 'bestMid', week: 'bestWeek' }[mode]; if (secs && (!d[b] || secs < d[b])) d[b] = secs;
        this.store();
        this.pop('★'.repeat(stars) + ' Solved', `Time ${secs} seconds (best ${d[b]}). ${fresh ? 'A new solution.' : 'You found this one before. Try a different way.'}`); this.t0 = 0
    }
};
try { Object.assign(G.data, JSON.parse(localStorage.getItem('calpuz'))) } catch { }
let fromLab = false;
G.hud();
$('#mute').onclick = () => { G.data.mute = !G.data.mute; G.store() };
$('#try').onclick = () => { fromLab = false; location.hash = 'lab' };
$('#logic').onclick = () => { fromLab = true; k = 2; step(); location.hash = 'learn' };
/* learn */
const L = [['Keep one date showing', () => '<p>Cover every date except one. On the 16th, keep 16 in view.</p><div class="pic">' + calendar(16, example(Object.keys(EXAMPLE)), 0, [], true) + '</div>'],
['Slide, turn or flip', () => '<p>Each square must sit on a date box. Stay inside the grid. No overlaps. Try it:</p><div class="fit sq" id="demo">' + pic('Orange') + '</div><div class="row"><button class="btn" data-t="turn">Turn</button><button class="btn" data-t="flip">Flip</button></div>'],
['Why is one piece left?', () => '<p>31 − 1 = 30 dates to cover. Each piece covers 5, and 6 × 5 = 30. So one piece is left. In this example it is blue. Start at the bottom: 29, 30, 31, then follow orange up.</p><div class="pic">' + calendar(16, example('Orange Yellow Purple Pink Green Teal'.split(' ')), 0, [], true) + '</div>'],
['Pentominoes', () => '<p>Equal squares joined edge to edge make a <b>polyomino</b>. With five squares it is a <b>pentomino</b>. A gap of four squares is too small for any of these pieces.</p><div class="many">' + names.map(n => pic(n)).join('') + '</div>'],
['Area and perimeter', () => '<p><b>Area</b>: count the squares inside. Green has 5 square units.<br><b>Perimeter</b>: count the edges around the outside, not the lines between squares. Green has 12 units.</p><div class="fit">' + pic('Green', shape('Green'), true) + '</div>'],
['Squares on the calendar', () => '<p>Area of a square = side × side. Perimeter = 4 × side.</p><div class="trio">' + [2, 3, 4].map(s => { const c = []; for (let r = 0; r < s; r++)for (let x = 0; x < s; x++)c.push([r, x]); return `<figure class="pop">${pic('Square', c)}<figcaption>${s} by ${s}<br>Area ${s * s}<br>Perimeter ${4 * s}</figcaption></figure>` }).join('') + '</div>'],
['Think like a computer', () => [['Decomposition', 'Start small, like the short bottom row.'], ['Pattern recognition', 'A cut-off gap must be a multiple of five.'], ['Algorithmic thinking', 'Try a piece, check the gaps, undo if stuck.'], ['Abstraction', 'Colour does not change area or perimeter.'], ['Evaluation', 'Test it: can any piece fill a straight row of five?']].map(([a, b], i) => `<p class="pop" style="animation-delay:${i * .2}s"><b>${a}:</b> ${b}</p>`).join('')]];
let k = 0; function step() { $('#step').innerHTML = `<h3>${L[k][0]}</h3>` + L[k][1](); $('#count').textContent = `${k + 1} of ${L.length}`; $('#back').disabled = !k; $('#next').textContent = k == L.length - 1 ? 'Try it' : 'Next'; if (k != 2 && k != 1) fromLab = false; $('#try').hidden = !(k == 1 || k == 2 && fromLab); $('#try').textContent = k == 1 ? 'Try the puzzle' : 'Back to my puzzle' }
let demo = shape('Orange'); $('#step').onclick = e => { const t = e.target.dataset.t; if (t) { demo = (t == 'turn' ? turn : flip)(demo); $('#demo').innerHTML = pic('Orange', demo) } };
$('#back').onclick = () => { k--; step() }; $('#next').onclick = () => { if (k == L.length - 1) location.hash = 'lab'; else { k++; step() } };
/* missions */
const card = (list, title, text) => { const d = el('div', `<h3>${title}</h3><p>${text}</p>`, 'panel'); $(list).append(d); return d };
const solvedPop = () => G.pop('Solved!', 'Well done.');
const done = m => { const h = m.querySelector('h3'); if (!h.dataset.d) { h.dataset.d = 1; G.mark('task:' + h.textContent); h.textContent += ' (done)'; if (m.closest('#puzzles')) solvedPop() } };
const button = (box, t, f) => { const b = el('button', t, 'btn alt'); b.onclick = f; box.append(b); return b };
const play = (m, d, start) => { location.hash = 'lab'; setMode('day'); reset(d, start); goal = m };
const m1 = card('#mlist', '1. Finish the board', 'Keep 16 showing. Only two pieces are left to place.'); button(m1, 'Play', () => play(m1, 16, example(['Yellow', 'Purple', 'Pink', 'Orange'])));
const m2 = card('#mlist', '2. What is the same?', 'Look at the Green and Purple pieces.'); m2.append(el('div', pic('Green') + pic('Purple'), 'row')); let got = 0; const two = () => { if (++got == 2) done(m2) }, O = ['Yes', 'No', 'Sometimes', 'Cannot be determined'];
ask(m2, 'Do all seven pieces have the same area?', O, 0, 'Count the small squares in two different pieces.', two); ask(m2, 'Do all seven pieces have the same perimeter?', O, 1, 'Trace the outside of Green, then Purple, and compare.', two);
const m3 = card('#mlist', '3. Follow the boundary', 'Tap every outside edge of the Purple piece. Then type its area and perimeter.');
const pe = edges(shape('Purple'), 60), hit = new Set; const s3 = el('div', `<svg width="190" viewBox="-20 -20 160 220">${blocks(shape('Purple'), '#BA91EA', 60)}${pe.map((e, i) => `<g class="edge" tabindex="0" role="button" aria-label="Outside edge" data-i="${i}">${line(e, 7, 'transparent')}${line(e, 22, 'transparent')}</g>`).join('')}</svg>`, 'pic'); m3.append(s3);
const mark = g => { if (!g || hit.has(g.dataset.i)) return; hit.add(g.dataset.i); const e = pe[g.dataset.i]; g.innerHTML = line(e, 7, '#1B6B87') + `<text x="${(e[0] + e[2]) / 2}" y="${(e[1] + e[3]) / 2 + 6}" text-anchor="middle" font-weight="700" fill="#fff" stroke="#1F3F52" stroke-width="4" paint-order="stroke">${hit.size}</text>` };
s3.onclick = e => mark(e.target.closest('.edge')); s3.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); mark(e.target.closest('.edge')) } };
const f3 = el('div', '<label>Area <input type="number" id="a3"></label> <label>Perimeter <input type="number" id="p3"></label> ', 'row'), o3 = el('p', '', 'fb'); m3.append(f3, o3);
button(f3, 'Check', () => { const ok = $('#a3').value == 5 && $('#p3').value == 10; o3.textContent = ok ? 'Yes! Area 5, perimeter 10. Green has the same area but perimeter 12.' : 'Not yet. Count squares for area. For perimeter, tap each outside edge once and skip the inside lines.'; if (ok) done(m3) });
const m4 = card('#mlist', '4. Measure all seven pieces', 'Fill in the table. Green is done for you.');
m4.append(el('table', '<tr><th>Piece</th><th>Area</th><th>Perimeter</th></tr>' + names.map(n => `<tr data-n="${n}"><td>${pic(n).replace(/width="\d+"/, 'width="70"')}<br>${n}</td>${[5, n == 'Purple' ? 10 : 12].map((v, i) => `<td><input type="number" aria-label="${n} ${i ? 'perimeter' : 'area'}" data-v="${v}" ${n == 'Green' ? `value="${v}" disabled` : ''}></td>`).join('')}</tr>`).join('')));
const o4 = el('p', '', 'fb'); button(m4, 'Check table', () => { const w = [...m4.querySelectorAll('tr[data-n]')].filter(r => [...r.querySelectorAll('input')].some(i => i.value != i.dataset.v)).map(r => r.dataset.n); o4.textContent = w.length ? 'Count again for: ' + w.join(', ') + '. Trace each outside edge once.' : 'All correct! Purple is 10. The other six are 12. Turning a piece over changes neither area nor perimeter.'; if (!w.length) done(m4) }); m4.append(o4);
const m5 = card('#mlist', '5. Leave today’s date showing', 'Start with an empty board. Bonus: pick a birthday from the date list and solve that too.'); button(m5, 'Play', () => play(m5, new Date().getDate(), {}));
/* puzzles */
function grid(box, fn) {
    const g = el('div', '', 'grid'), on = new Set, out = el('p', '', 'hand'); for (let i = 0; i < 40; i++) { const b = el('button'); b.setAttribute('aria-label', `Row ${(i >> 3) + 1} column ${i % 8 + 1}`); b.setAttribute('aria-pressed', false); b.onclick = () => { on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); show() }; g.append(b) }
    const cells = () => [...on].map(i => [i >> 3, i % 8]), show = () => { const c = cells(); out.textContent = `Area ${c.length}, perimeter ${edges(c).length}`; fn && fn(c) }; box.append(g, out); show(); return cells
}
const joined = c => { if (!c.length) return false; const left = new Set(c.map(String)), q = [c[0]]; left.delete(String(c[0])); while (q.length) { const [r, x] = q.pop(); for (const p of [[r + 1, x], [r - 1, x], [r, x + 1], [r, x - 1]]) if (left.delete(String(p))) q.push(p) } return !left.size };
const check = (box, fn) => { const f = el('p', '', 'fb'); button(box, 'Check', () => { const [ok, t] = fn(); f.textContent = t; if (ok) done(box) }); box.append(f) };
const q1 = card('#plist', '1. Smallest perimeter', 'Which piece has the smallest perimeter? Then compare it with a longer one.'); q1.append(el('div', names.map(n => pic(n)).join(''), 'row')); ask(q1, 'Choose a colour.', names, 4, 'Check your table from Mission 4.', () => { q1.append(el('div', pic('Purple', shape('Purple'), true) + pic('Teal', shape('Teal'), true), 'row')); done(q1) });
const q2 = card('#plist', '2. Invent an eighth piece', 'Join five squares edge to edge to make a shape that is not in the kit.'), c2 = grid(q2);
check(q2, () => { const c = c2(); if (c.length != 5 || !joined(c)) return [0, 'Use exactly 5 squares, joined side to side.']; const n = names.find(n => ALL[n].has(key(norm(c)))); return n ? [0, `This is the ${n} piece after a turn or flip. Move one square.`] : [1, 'A new piece! No turn or flip makes it match the kit.'] });
const q3 = card('#plist', '3. Same area, different perimeter', 'Draw one shape on each grid.'), a3 = grid(q3), b3 = grid(q3);
check(q3, () => { const a = a3(), b = b3(); if (!joined(a) || !joined(b)) return [0, 'Make each shape one joined piece.']; if (a.length != b.length) return [0, 'Use the same number of squares in both.']; return edges(a).length == edges(b).length ? [0, 'The perimeters match. Move a square so it touches more or fewer sides.'] : [1, 'Yes! Same area, different perimeters.'] });
const q4 = card('#plist', '4. Join two squares', 'Shade two separate squares and read the perimeter. Then move one so they share a full side.'), c4 = grid(q4);
ask(q4, 'How many outside edges after joining?', ['8', '7', '6', '4'], 2, 'Shade two squares side by side and read the count.', () => done(q4));
const q5 = card('#plist', '5. A straight row of five', 'A partner says a gap of five squares always fits a piece. Which piece fills this row?'); q5.append(el('div', pic('Row', parse('00 01 02 03 04')), 'pic')); ask(q5, 'Choose one.', [...names, 'None of them'], 7, 'Turn and flip that piece in your head. Is it ever one straight line?', () => done(q5));
const q6 = card('#plist', '6. Join two pieces', 'Shade two kit pieces (repeats allowed) so they share at least one full side. Find perimeter 14, then 22.'), c6 = grid(q6), best = new Set;
const two6 = c => { if (c.length != 10 || !joined(c)) return false; const s = new Set(c.map(String)); return names.some(n => orients(shape(n)).some(o => c.some(([r, x]) => { const a = cellsAt(o, r - o[0][0], x - o[0][1]); if (!a.every(p => s.has(String(p)))) return false; const used = new Set(a.map(String)), rest = key(norm(c.filter(p => !used.has(String(p))))); return names.some(m => ALL[m].has(rest)) }))) };
check(q6, () => { const c = c6(), p = edges(c).length; if (!two6(c)) return [0, 'These 10 squares are not two kit pieces joined together. Draw one piece, then add the second beside it.']; if (p == 14 || p == 22) best.add(p); return [best.size == 2, `Area 10, perimeter ${p}. ` + (best.size == 2 ? 'You found both the smallest and the largest!' : p == 14 ? 'That is the smallest. Now try to share only one side.' : p == 22 ? 'That is the largest. Now try to share as many sides as you can.' : 'Share more sides to shrink it, or fewer to stretch it.')] });
ask(q6, 'Can a shape made of these squares have an odd perimeter?', ['Yes', 'No'], 1, 'Each shared side removes 2 outside edges. Start with an even number and keep taking 2 away.');
/* practice */
const Q = [['How many small squares are in each piece?', ['3', '4', '5', '6'], 2, 'Tap your finger on each square of one piece.'],
['How many pieces are left out when you solve it?', ['None', '1', '2', '3'], 1, '6 pieces cover 30 dates.'],
['One date stays showing. How many dates must you cover?', ['29', '30', '31', '35'], 1, 'Start with 31 date boxes and take away 1.'],
['What is a shape of five equal squares joined edge to edge called?', ['Triomino', 'Pentomino', 'Hexagon', 'Square'], 1, 'Think of the word for five.'],
['Do all seven pieces have the same area?', ['Yes', 'No', 'Sometimes', 'Cannot be determined'], 0, 'Count the squares in each piece.'],
['What does perimeter measure?', ['Squares inside', 'Distance around the outside', 'Number of pieces', 'Number of dates'], 1, 'Trace a shape with your finger.'],
['You turn a piece over. What changes?', ['Area only', 'Perimeter only', 'Both', 'Neither'], 3, 'Count the squares and edges before and after.'],
['Two unit squares share one full side. How many outside edges?', ['4', '6', '7', '8'], 1, 'Start with 8. The shared side hides 2.'],
['A square has side 5 cm. What is its area?', ['20 cm²', '25 cm²', '10 cm²', '50 cm²'], 1, 'Area = side × side.'],
['What is the perimeter of a 3 by 3 square?', ['9 units', '6 units', '12 units', '16 units'], 2, 'Perimeter = 4 × side.']];
function quiz(i = 0, score = 0) {
    const box = $('#quiz'); box.innerHTML = ''; if (i == Q.length) { box.innerHTML = `<h3>You got ${score} out of 10 on the first try</h3><p>${score > 7 ? 'Great counting!' : 'Try again and count squares and edges slowly.'}</p>`; button(box, 'Play again', () => quiz()); return }
    const [q, o, a, tip] = Q[i]; box.append(el('p', `Question ${i + 1} of 10`, 'hand')); let s = score; const next = el('button', 'Next', 'btn alt'); next.disabled = true; next.onclick = () => quiz(i + 1, s);
    ask(box, q, o, a, tip, () => { next.disabled = false; G.mark('quiz:' + i); solvedPop() }, ok => { if (ok) s++ }); const h = el('button', 'Hint', 'btn'); h.onclick = () => h.textContent = tip; box.append(h, ' ', next)
}
/* start */
const today = new Date().getDate(), show = solve(mask([[(today - 1) / 7 | 0, (today - 1) % 7]]).map((v, i) => v | blocked()[i]), names), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let h = still ? 6 : 0;
function hero() { $('#hero').innerHTML = calendar(today, Object.fromEntries(show.slice(0, Math.min(h, 6)))); if (h && h <= 6 && !still) $('#hero g:last-of-type')?.classList.add('pop') }
hero(); if (!still) setInterval(() => { if ($('#home.on')) { h = (h + 1) % 10; hero() } }, 900);
$('#spin').innerHTML = names.map((n, i) => pic(n).replace('<svg ', `<svg style="animation-delay:-${i}s" `)).join('');
const swap = q => { $('#plist').hidden = q; $('#practice').hidden = !q; $('#tabP').setAttribute('aria-pressed', !q); $('#tabQ').setAttribute('aria-pressed', q) }; $('#tabP').onclick = () => swap(false); $('#tabQ').onclick = () => swap(true); $('#kit').innerHTML = names.map(n => `<figure>${pic(n)}<figcaption>${n}</figcaption></figure>`).join('');
function route() { const v = location.hash.slice(1) || 'home'; document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id == v)); document.querySelectorAll('nav a').forEach(a => a.hash == '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo(0, 0) }
addEventListener('hashchange', route); resetWeek(new Date().getMonth(), today, new Date().getDay()); reset(today); step(); quiz(); route();
const menu = v => { $('#nav').classList.toggle('open', v); $('#menu').setAttribute('aria-expanded', v) };
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
addEventListener('click', e => { if (!e.target.closest('#menu')) menu(false) });
addEventListener('keydown', e => { if (e.key == 'Escape' && $('#nav').classList.contains('open')) { menu(false); $('#menu').focus() } });