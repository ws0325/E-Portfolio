// Project page for QuotaWink, formerly Argus AI Usage: what its pictures do and what the notch says meanwhile (notch.js, light.js); scenes.js says when. The page is
// the screen of a Mac, and everything happens in one evening, 28 December 2026: Claude Code has been waiting for four minutes, Codex runs a command and Gemini
// thinks, the same as in the main window (argus-app/demo.js). The figures are strips of drawings (design/figures.js).
(() => {
    const root = document.documentElement, one = (what) => document.querySelector(what), notch = window.wsNotch, light = window.wsLight;
    const zh = () => root.lang.startsWith('zh'), say = (en, cn) => (zh() ? cn : en);
    notch.hang(one('.bar'));
    const menu = one('.menu');

    // What has no words on the page has a name in both languages
    const names = () => document.querySelectorAll('[data-zh]').forEach((el) => { el.dataset.en ??= el.getAttribute('aria-label'); el.setAttribute('aria-label', say(el.dataset.en, el.dataset.zh)); });
    document.addEventListener('ws:language', names);
    names();

    // ---- The main window: the app itself in a frame, with its own sample data (argus-app/). On phones there is a picture of it
    const win = one('.win'), shelf = win.querySelector('div'), still = matchMedia('(max-width: 619px) and (orientation: portrait), (max-height: 520px) and (orientation: landscape)');
    let frame = null, awake = false, asked = null, later = null; // awake: somebody works in it, so a wheel moves what is in it. asked: the page that the notch wants there. later: what to do as soon as it is loaded
    const inside = (fn) => { if (frame?.matches('.ready')) fn(frame.contentWindow); else later = fn; };
    const fit = () => {
        const [w, h] = [win.offsetWidth, win.offsetHeight], z = Math.min(0.92, Math.max(0.5, w / (notch.small.matches ? 860 : 1380)));
        if (frame) Object.assign(frame.style, { width: `${w / z}px`, height: `${h / z}px`, transform: `scale(${z})` });
    };
    const load = () => {
        if (frame || still.matches) return;
        frame = Object.assign(document.createElement('iframe'), { src: `argus-app/index.html${zh() ? '?zh' : ''}`, title: win.getAttribute('aria-label') });
        frame.addEventListener('load', () => {
            frame.classList.add('ready');
            const inner = frame.contentWindow;
            let busy = -1e9;
            inner.addEventListener('pointerdown', () => { awake = true; });
            later?.(inner); later = null;
            inner.addEventListener('wheel', (e) => { // the page goes on when somebody only passes by
                const d = e.deltaY, room = (el) => el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(inner.getComputedStyle(el).overflowY) && (d > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0);
                let el = e.target;
                while (awake && el && el.nodeType === 1 && !room(el)) el = el.parentElement;
                if (awake && el?.nodeType === 1) { busy = e.timeStamp; return; }
                e.preventDefault();
                if (e.timeStamp - busy < 500) { busy = e.timeStamp; return; } // the rest of a push that began in the window
                dispatchEvent(new WheelEvent('wheel', { deltaX: e.deltaX, deltaY: d, deltaMode: e.deltaMode, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, metaKey: e.metaKey, cancelable: true }));
            }, { passive: false, capture: true });
        });
        fit();
        shelf.append(frame);
    };
    win.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') awake = false; });
    win.querySelector('button').addEventListener('click', () => win.classList.add('is-on'));
    document.addEventListener('ws:language', () => { if (!frame) return; frame.title = win.getAttribute('aria-label'); frame.contentWindow.argusLanguage?.(zh()); });

    // ---- What the pictures show
    // One entry of a log: what is struck out stays where it is, the rest flies into the notch
    const LOGS = [['14:58:31', 'claude-opus-4-6', 'Bigger login button', '把登录按钮做大一点', 2810, 96210, 1153], ['15:06:04', 'claude-sonnet-4-6', 'Why does this fail?', '这个测试为什么没通过', 1940, 88470, 864], ['15:09:47', 'gpt-5.4', 'One page of settings', '把设置合并到一页', 7360, 74120, 1532]];
    const entry = ([time, model, en, cn, input, read, output]) => `{
  "timestamp": <ins data-fly="${new Date(Date.parse(`2026-12-28T${time}Z`) + 288e5).toISOString().slice(11, 16)}">"2026-12-28T${time}Z"</ins>,
  "cwd": <del>"~/projects/my-app"</del>,
  "message": {
    "content": <del>"${say(en, cn)}"</del>,
    "model": <ins data-fly="${model}">"${model}"</ins>,
    "usage": {
      "input_tokens": <ins>${input}</ins>,
      "cache_read_input_tokens": <ins>${read}</ins>,
      "output_tokens": <ins>${output}</ins>
    }
  }
}`.split('\n').map((l) => `<span>${l}</span>`).join('');
    // Three terminals, and only one of them asks for something
    const TERMS = [
        ['claude', 'Claude Code', '›', ['Refactor the auth module', '重构登录模块'], 'Update(src/auth/session.ts)', '<u>Make this edit?</u> 1. Yes  2. No'],
        ['codex', 'Codex', '›', ['Write tests for billing', '给账单模块补测试'], 'Ran npm test -- billing', 'Working (5m 12s)'],
        ['gemini', 'Gemini', '›', ['Update the API docs', '更新接口文档'], 'ReadFile docs/api.md', 'Thinking … (41s)'],
    ];
    // What one has in front of oneself, for the scene about the eyes
    const CODE = [[0, 'export async function refresh(session) {'], [1, 'const token = await read(session.id);'], [1, 'if (!token) return signIn(session);'], [0, ''], [1, 'const next = await renew(token, {'], [2, 'scope: session.scope,'], [2, 'timeout: 5000,'], [1, '});'], [0, ''], [1, 'await save(session.id, next);'], [1, 'return { ...session, token: next };'], [0, '}']];
    // The sidebar of 1.8, and where every page of it went in 2.0
    const TABS = [['Overview', '总览', 0], ['One Reset', 'One Reset', 1], ['Live Sessions', '实时会话', 2], ['Usage Analysis', '用量分析', 0], ['Bills & budgets', '账单与预算', 3], ['Prices & rates', '价格与汇率', 3], ['Account', '账号', 4], ['Data Sources', '数据来源', 5], ['Device sync', '设备同步', 5], ['Import & Backup', '导入与备份', 5], ['Island & menu bar', '灵动岛与菜单栏', 6], ['General', '通用', 6], ['Privacy', '隐私', 6]];
    const VIEWS = [['Overview', '总览'], ['One Reset', 'One Reset'], ['Live Sessions', '实时会话'], ['Spending', '花费'], ['Account', '账号'], ['Data', '数据'], ['Settings', '设置']];
    // How much was done on every day of the 53 weeks, 0 to 4: the same year as in the main window
    const YEAR = '11111000111100111111011011111111110111110011111101101000000101010000101121110121110000212112222100221121022212111222211222220122222102222210233221132222123233201323222131333223233320330331133233223332300333222233333233232220332342133333023343312333442234343324433432344342244344334444302444443244444334444303444443034344334444403234443244444444444444444444444444444';

    const MODEL = { claude: 'claude-opus-4-6', codex: 'gpt-5.4', gemini: 'gemini-3-pro' };
    const at = (tool, state, more) => ({ tool, state, model: MODEL[tool], since: 41, tokens: 9280, ...more });
    const waits = () => at('claude', 'awaiting', { since: 240, tokens: 21100 }), runs = () => at('codex', 'executing', { rate: 48, since: 312, tokens: 34700 }), thinks = () => at('gemini', 'thinking');

    const night = (on) => { root.classList.toggle('night', on); one('meta[name="theme-color"]').content = on ? '#000000' : '#f4f1ec'; };

    let stageNow = () => null;
    const { scenes } = window.wsScenes(({ all, one, calm, upright, clamp, mix, curve, wire, after, during, stop, show, hide, row, put, size, box }) => {
        const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
        const ground = (s, y, a, b) => { const x = -s.picture.getBoundingClientRect().left; wire(s.svg, [[a ?? x - 20, y], [b ?? x + s.el.clientWidth + 20, y]], '', false); };
        const draw = (el, n) => el.style.setProperty('--n', n);
        const book = (s, el, start, then = []) => { // a flip book: first these drawings, each for so many milliseconds, then those for ever. A new book ends the old one
            const { run } = s, mine = el.book = {};
            let i = 0;
            if (calm.matches) { draw(el, (then[0] || start[start.length - 1])[0]); return; }
            const next = () => {
                if (s.run !== run || el.book !== mine) return;
                const page = start[i] || then[(i - start.length) % then.length];
                i++;
                if (page) { draw(el, page[0]); after(s, page[1], next); }
            };
            next();
        };
        const times = (n, ...pages) => Array.from({ length: n }, () => pages).flat();
        // What the figures do. TYPES: with a pause and a blink, STARES: looks at the screen, ASKS: a hand up, for as long as it takes
        const TYPES = [...times(5, [0, 190], [1, 190]), [0, 520], [2, 130], ...times(3, [0, 190], [1, 190]), [0, 900]], ASKS = [[3, 620], [4, 520], [3, 900], [5, 160], [4, 520]], RESTS = [[7, 2600], [8, 140], [7, 1700], [8, 140]], LOOKS = [[3, 2300], [4, 140], [3, 1500], [4, 140]];
        // Somebody stands or sits there: x and floor are where his feet are, u is how many pixels one unit of the drawing has
        const CELLS = { codex: [440, 82, 425], gemini: [440, 82, 425], claude: [440, 188, 425], maker: [500, 210, 485], bed: [470, 170, 455], desks: [480, 210, 465], folder: [210, 120, 195] };
        const stand = (el, name, x, floor, u) => { const [h, fx, fy] = CELLS[name]; Object.assign(el.style, { height: `${h * u}px`, left: `${x - fx * u}px`, top: `${floor - fy * u}px` }); };
        const cast = (s, beat) => all('[data-on]', s.picture).forEach((el) => el.classList.toggle('out', !el.dataset.on.split(' ').includes(String(beat)))); // who is there at this beat
        const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

        // ---- How large the notch is: as large as the bar leaves room for. edge: where the screen begins that it hangs from, on upright phones below the bar
        const HIGH = { bare: 32, idle: 32, old: 36, hover: 86 };
        let look;
        const bar = document.querySelector('.bar'), sides = [one('.btn-back', bar), one('#langToggle', bar)];
        const view = () => {
            const [W, H] = [root.clientWidth, innerHeight], [a, b] = sides.map((el) => el.getBoundingClientRect()), free = 2 * Math.min(W / 2 - a.right, b.left - W / 2) - 36;
            menu.style.setProperty('--tongue', `${W - b.left + 14}px`);
            if (!notch.small.matches) {
                const small = clamp(W / 1150, 1, 1.35);
                return { edge: 0, big: clamp(Math.min(free / 425, H / 330), 1, 2.4), ks: { bare: small, idle: small, hover: clamp(Math.min(free / 440, H / 480), 0.8, 1.7), open: clamp(Math.min(free / 640, (H * 0.43) / 304), 0.75, 1.35) } };
            }
            const flat = W > H, room = flat ? free : W - 18, tablet = !flat && W >= 620, small = tablet ? 1.3 : 1;
            return { edge: flat ? 0 : bar.offsetHeight + 4, big: Math.min(flat ? 1.3 : tablet ? 2.2 : 1.5, room / 280), ks: { bare: small, idle: small, hover: Math.min(tablet ? 1.6 : 1.2, room / 280), open: flat || tablet ? Math.min(1.25, Math.max(0.7, room / 640), flat ? Math.max(0.62, (H - 84) / notch.outline('open').h) : 9) : 1 } };
        };
        let stage = null;
        stageNow = () => stage;
        const pose = (s, phase, more = {}) => s === stage && notch.pose(phase, { ks: { ...look.ks, ...(more.big && { bare: look.big, idle: look.big }) }, keep: more.keep, sudden: more.sudden });
        const reach = (phase, big) => look.edge + (phase === 'open' ? notch.outline('open').h : HIGH[phase]) * (big ? look.big : look.ks[phase] || look.ks.idle); // how far down it comes
        const begin = (s, phase, what = {}, more) => { stage = s; night(false); menu.style.setProperty('--k', look.big); notch.reset(what); pose(s, phase, more); }, tell = (s, what) => s === stage && notch.set(what), dark = (s) => s === stage && night(true);
        const room = (s, ...how) => s.el.style.setProperty('--reach', `${(reach(...how)).toFixed(1)}px`); // the words begin below it

        const most = () => clamp(innerHeight / 980, 0.76, 1.25); // on a large screen people are large as well, but they never fill it

        const tall = (words) => { const all = [...words.children].filter((el) => el.offsetHeight).map((el) => el.getBoundingClientRect()); return all[all.length - 1].bottom - all[0].top; };
        const lift = (s, beat) => (upright.matches ? Math.max(0, Math.max(...s.texts.map(tall)) - tall(s.texts[beat])) : 0); // on phones a picture may use the room above it, where its words are shorter than the longest ones
        const fitted = (el, high) => { el.style.removeProperty('--fit'); const all = [...el.children], need = all[all.length - 1].getBoundingClientRect().bottom - all[0].getBoundingClientRect().top; put(el, { fit: String(Math.min(1, high / need).toFixed(3)) }); };

        // A row of buttons that change something: the first one is on until somebody touches it
        const chips = (s, key, fn) => { const list = all(`[data-${key}]`, s.el); list.forEach((b) => b.addEventListener('click', () => { s.held = true; fn(b.dataset[key]); })); return (value) => list.forEach((b) => b.setAttribute('aria-pressed', b.dataset[key] === value)); };

        // ---- The three at work and the one they work for, at the beginning and at the end
        const crew = {
            make(s) { s.they = ['codex', 'gemini', 'claude'].map((id) => one(`.${id}`, s.picture)); s.he = one('.maker', s.picture); s.tags = all('.tag:not(.count)', s.picture); s.count = one('.count', s.picture); },
            lay(s) {
                const [w, h] = size(s), low = s.tags[0].offsetHeight + 19, head = s.count ? 30 : 0, two = Math.min((h - low - head - 8) / 925, w / 830, 1), one = Math.min((h - low - head) / 490, w / 1300), tall = upright.matches && two > 0.25; // three and one, or on a short phone all in one row
                let u, x, floors;
                if (tall) { // three in a row, and he sits below them
                    u = two; const first = head + 428 * u;
                    x = [95, 370, 735].map((v) => w / 2 + (v - 415) * u); floors = [first, first, first, first + low + 487 * u, first];
                    ground(s, first, w / 2 - 440 * u, w / 2 + 440 * u); ground(s, floors[3]);
                } else {
                    u = Math.min(one, w / (upright.matches ? 1300 : 1400), most()); const f = h - low, out = clamp(w / u, 1250, 1500) / 2;
                    x = [-out + 90, -out + 385, out - 190].map((v) => w / 2 + v * u); floors = [f, f, f, f];
                    ground(s, f);
                }
                ['codex', 'gemini', 'claude'].forEach((id, i) => { stand(s.they[i], id, x[i], floors[i], u); put(s.tags[i], { x: x[i] + (i < 2 ? 20 : -20) * u, y: floors[i] + 15 }); });
                stand(s.he, 'maker', w / 2 + (tall ? 0 : 40 * u), floors[3], u);
                if (s.count) put(s.count, { x: x[2] - 45 * u, y: floors[2] - 404 * u - s.count.offsetHeight });
            },
        };

        const plan = {
            // Three of them write code, one has a hand up, and he does not look. Then the notch says it, he looks up and answers
            open: {
                ...crew,
                lay(s) { notch.measure(); look = view(); room(s, 'idle', true); s.count.textContent = '4:00'; crew.lay(s); },
                play(s, beat) {
                    if (root.classList.contains('arriving')) { const { run } = s; pose(s, 'bare'); document.addEventListener('ws:shown', () => { if (s.run === run) this.play(s, beat); }, { once: true }); return; }
                    const [codex, gemini, claude] = s.they, wait = (from) => { const step = (n) => { s.count.textContent = clock(n); if (!calm.matches) after(s, 1000, () => step(n + 1)); }; step(calm.matches ? 240 : from); };
                    book(s, codex, [], TYPES); book(s, gemini, [[0, 700], [2, 130]], TYPES); book(s, claude, [], ASKS); show(s.count);
                    if (!beat) { begin(s, 'bare', {}, { big: true }); wait(236); book(s, s.he, [[1, 160]], TYPES); return; }
                    begin(s, 'bare', { sessions: [waits(), runs(), thinks()] }, { big: true, keep: true });
                    wait(240);
                    book(s, s.he, [[0, 1300], [2, 130], [3, 1500], [4, 140], [3, 500], [11, 1300]], [...TYPES, ...TYPES, [3, 1300], [4, 130]]);
                    after(s, 500, () => pose(s, 'idle', { big: true, keep: true }));
                    after(s, 4000, () => { hide(s.count); book(s, claude, [[2, 200]], TYPES); tell(s, { sessions: [at('claude', 'streaming', { rate: 41, since: 246, tokens: 21400 }), runs(), thinks()] }); });
                },
            },

            // Why version 1 failed. 0: thirty times an hour from window to window. 1: a week with rings and numbers in the notch. 2: what the eye can read up there.
            // 3: it pops in and out like a fly. 4: thinking and waiting look the same
            first: {
                make(s) {
                    s.he = one('.maker', s.picture); s.terms = one('.terms', s.picture); s.week = one('.week', s.picture); s.fly = one('.fly', s.picture); s.gaze = one('.gaze', s.picture);
                    s.two = ['codex', 'claude'].map((id) => one(`.${id}`, s.picture)); s.same = all('.same', s.picture); s.tags = all('.tag:not(.count)', s.picture); s.count = one('.count', s.picture);
                    s.same.forEach((el, i) => { el.innerHTML = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><circle cx="12" cy="12" r="11" pathLength="100" stroke-dasharray="46 100"/></svg><img src="images/meter/${i ? 'claude' : 'codex'}.svg" alt="">`; });
                    const lines = `<pre>${CODE.map(([n, t]) => `${'  '.repeat(n)}${t}`).join('\n')}</pre><p><i></i><b><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><circle cx="12" cy="12" r="11" pathLength="100" stroke-dasharray="46 100"/></svg>46%</b><i class="lamp"></i></p>`;
                    s.gaze.innerHTML = `<div class="blur">${lines}</div><div class="clear">${lines}</div><span class="eye"><small></small></span>`;
                    const see = (e) => { const b = s.gaze.getBoundingClientRect(); s.led = true; this.look(s, clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)); };
                    s.gaze.addEventListener('pointermove', see); s.gaze.addEventListener('pointerdown', see);
                },
                look(s, x, y) { s.seen = [x, y]; s.gaze.style.setProperty('--x', `${(x * 100).toFixed(2)}%`); s.gaze.style.setProperty('--y', `${(y * 100).toFixed(2)}%`); },
                lay(s) {
                    room(s, 'old', true);
                    const [w, h] = size(s), tall = upright.matches, floor = h - 5, u = Math.min((h * (tall ? 0.46 : 0.5)) / 490, (w * 0.56) / 420, most()), x = tall ? w * 0.3 : w * 0.36;
                    s.at = [x, floor, u];
                    stand(s.he, 'maker', x, floor, u);
                    s.terms.innerHTML = TERMS.map(([id, name, mark, asks, did, does]) => `<div class="term"><p><img src="images/meter/${id}.svg" alt="">${name}</p><p><b>${mark}</b>${say(...asks)}</p><p><i></i>${did}</p><p>${does}</p></div>`).join('');
                    const free = floor - 485 * u - 12, tw = Math.min(w * 0.76, 470, free * 2.1);
                    put(s.terms, { wide: tw, high: free, x: (w - tw * 1.2) / 2, line: (tw - 36) / 17.8 }); // the longest line has 29 signs
                    s.cards = all('.term', s.terms); s.terms.classList.toggle('few', free < 175); s.terms.classList.toggle('one', free < 118);
                    // Thirty strokes, five by five, beside him: how often in an hour
                    const tw2 = w - (x + 205 * u) - 8, step = Math.min(tw2 / 19, 17, (floor - free - 24) / 7.6), size1 = step * 3.1, tx = w - 4 - step * 17.2, ty = Math.max(free + 14, floor - 150 * u - size1 * 2.6); // below the terminals
                    s.marks = Array.from({ length: 30 }, (_, i) => { const g = Math.floor(i / 5), n = i % 5, gx = tx + (g % 3) * step * 6, gy = ty + Math.floor(g / 3) * size1 * 1.45, l = wire(s.svg, n < 4 ? [[gx + n * step * 1.05, gy], [gx + n * step * 1.05 + 1.5, gy + size1]] : [[gx - step * 0.7, gy + size1 * 0.78], [gx + step * 3.9, gy + size1 * 0.2]], 'stroke'); put(l, { for: '0.14s' }); return l; });
                    ground(s, floor);
                    s.week.innerHTML = [['Mon', '一'], ['Tue', '二'], ['Wed', '三'], ['Thu', '四'], ['Fri', '五'], ['Sat', '六'], ['Sun', '日']].map((d) => `<p>${say(...d)}<svg viewBox="0 0 40 40"><path pathLength="1" d="M7 9C15 16 25 26 33 32"/><path pathLength="1" d="M33 8C26 15 14 25 8 33"/></svg></p>`).join('');
                    put(s.week, { y: Math.max(10, free * 0.42) }); s.days = all('p', s.week);
                    const up = lift(s, 2), gw = Math.min(w, (h + up) * 1.45, 760); put(s.gaze, { wide: gw, u: gw / 100, y: (h - up * 0.8) / 2 }); one('small', s.gaze).textContent = say('you are looking here', '你正看着这里');
                    const low = s.tags[0].offsetHeight + 19, u2 = Math.min((h + lift(s, 4) * 0.8 - low) / 660, w / 600, most()), dial = 132 * u2, f2 = h - low, off = Math.max((tall ? 148 : 165) * u2, s.tags[0].offsetWidth / 2 + s.tags[1].offsetWidth / 2 - 30);
                    s.two.forEach((el, i) => { const cx = w / 2 + (i ? 1 : -1) * off; stand(el, i ? 'claude' : 'codex', cx + (i ? 20 : -20) * u2, f2, u2); put(s.tags[i], { x: cx, y: f2 + 15 }); put(s.same[i], { x: cx - dial / 2, y: f2 - 455 * u2 - dial, wide: dial }); });
                    s.count.textContent = '5:00'; put(s.count, { x: w / 2, y: f2 - 455 * u2 - dial / 2 - s.count.offsetHeight / 2 });
                    this.low = f2;
                },
                turn(s, top) { s.cards.forEach((el, i) => put(el, { n: String((i - top + 3) % 3) })); },
                play(s, beat) {
                    const { run } = s, still = calm.matches;
                    cast(s, beat); s.svg.classList.toggle('plain', beat > 0);
                    if (beat === 0) {
                        begin(s, 'bare');
                        const eyes = [5, 3, 6];
                        let n = 0;
                        this.turn(s, 0);
                        s.marks.forEach((l) => l.classList.remove('grown'));
                        if (still) { s.marks.forEach((l) => l.classList.add('grown')); draw(s.he, 0); return; }
                        const go = () => { // ever faster, then on and on
                            n++; this.turn(s, n % 3); draw(s.he, eyes[n % 3]); s.marks[n - 1]?.classList.add('grown');
                            after(s, n < 30 ? Math.max(150, 760 - n * 40) : n % 3 ? 520 : 1500, go);
                        };
                        draw(s.he, 5); after(s, 900, go);
                        return;
                    }
                    if (beat === 1) {
                        begin(s, still ? 'idle' : 'bare', { old: true }, { big: true });
                        hide(s.days);
                        if (still) { show(s.days); draw(s.he, 9); return; }
                        after(s, 500, () => pose(s, 'idle', { big: true, keep: true }));
                        book(s, s.he, [[0, 700], [3, 1500], [4, 130], [3, 300], ...times(2, [0, 170], [1, 170]), [3, 420], ...times(2, [0, 170], [1, 170]), [3, 420], [0, 170], [1, 170], [3, 380], [0, 170], [3, 340], ...times(4, [7, 200], [8, 200])], [...times(4, [9, 210], [10, 210]), [9, 1500], ...times(3, [7, 220], [8, 220])]);
                        row(s, s.days, 1500, 620);
                        return;
                    }
                    if (beat === 2) {
                        begin(s, 'bare');
                        s.led = false; s.gaze.classList.remove('lit');
                        // The eyes read line by line. Up there somebody asks for them, twice; then they go up and see it
                        const path = [[0, 0.2, 0.34], [1500, 0.56, 0.34], [1800, 0.2, 0.42], [3000, 0.6, 0.42], [3300, 0.22, 0.5], [4800, 0.62, 0.5], [5400, 0.62, 0.5], [6000, 0.5, 0.07], [8600, 0.5, 0.07], [9300, 0.2, 0.6], [10800, 0.6, 0.6]], all = 10800;
                        this.look(s, 0.2, 0.34);
                        if (still) { s.gaze.classList.add('lit'); return; }
                        const read = () => { if (s.run !== run) return; s.gaze.classList.remove('lit'); after(s, 3400, () => s.gaze.classList.add('lit')); during(s, all, (t) => { if (s.led) return; const ms = t * all, i = Math.max(1, path.findIndex(([end]) => end >= ms - 0.01)), [t0, x0, y0] = path[i - 1], [t1, x1, y1] = path[i], k = ease(clamp((ms - t0) / (t1 - t0))); this.look(s, mix(x0, x1, k), mix(y0, y1, k)); }, () => after(s, 300, read)); };
                        after(s, 300, read);
                        return;
                    }
                    if (beat === 3) {
                        const [x, floor, u] = s.at;
                        begin(s, 'idle', { old: true }, { big: true });
                        book(s, s.he, [[0, 200], [1, 200], [3, 600]], [...times(3, [7, 230], [8, 230]), [3, 500], ...times(2, [7, 230], [8, 230]), [0, 200], [1, 200], [3, 420]]);
                        const way = (t) => { const a = t * Math.PI * 2; put(s.fly, { x: x + (96 + 62 * Math.sin(a * 3)) * u, y: floor - (392 + 62 * Math.sin(a * 2 + 1)) * u, turn: `${(40 * Math.cos(a * 3)).toFixed(1)}deg` }); };
                        way(0.1);
                        if (still) return;
                        const on = () => { if (s.run === run) during(s, 5200, way, on); }; on();
                        let there = true; // whenever a tool stops, it was gone; whenever one went on, it was back
                        const snap = () => { there = !there; pose(s, there ? 'idle' : 'bare', { big: true, keep: true }); after(s, there ? 900 : 480, snap); };
                        after(s, 1100, snap);
                        return;
                    }
                    begin(s, 'idle', { old: true, used: { claude: [46, 38], codex: [46, 72], gemini: [18, 31] } }, { big: true });
                    book(s, s.two[0], [], TYPES); book(s, s.two[1], [], ASKS);
                    during(s, 4200, (t) => { s.count.textContent = clock(300 * t); });
                },
            },

            // The ring with the numbers falls off, and what is left is a light. Then its five rhythms: large, as a curve, and at the top of the page
            light: {
                make(s) {
                    s.zoom = one('.zoom', s.picture); s.word = one('b', s.zoom); s.mark = one('.mark', s.zoom); s.ring = one('.ring', s.zoom); s.beat1 = one('.beat', s.picture); s.says = all('.says li', s.el); s.list = all('[data-state]', s.el).map((b) => b.dataset.state);
                    s.press = chips(s, 'state', (state) => this.shine(s, state));
                },
                lay(s) {
                    room(s, 'idle', true);
                    const [w, h] = size(s), short = h < 175, high = Math.min(short ? h : h * 0.6, 330, w * 0.52), mark = high * 0.56, low = short ? 0 : Math.min(h - high - 24, 150);
                    s.wide = Math.min(w, high * 2.1); s.low = low || 100; s.beat1.classList.toggle('out', short);
                    put(s.zoom, { wide: s.wide, high, mark, y: Math.max(0, (h - high - low - 24) / 2) });
                    put(s.beat1, { wide: s.wide, high: s.low, y: Math.max(0, (h - high - low - 24) / 2) + high + 24 }); s.beat1.setAttribute('viewBox', `0 0 ${s.wide} ${s.low}`);
                },
                halo(s, state, first) { // the large one
                    const old = one('.halo:not(.gone)', s.mark);
                    if (old) { old.classList.add('off', 'gone'); setTimeout(() => old.remove(), calm.matches ? 0 : 460); }
                    s.mark.classList.toggle('dim', state === 'stopped');
                    if (state) s.mark.prepend(light.make(state, { density: 14, steady: first }));
                },
                shine(s, state) {
                    stop(s);
                    const { run } = s, SHOWN = 6.8, seconds = light.STATES[state].for, once = light.STATES[state].once, w = s.wide - 20, top = 12, base = s.low - 40, y = (t) => base - (base - top) * light.at(state, once ? Math.min(1, t / seconds) : t / (seconds || 1)) * (state === 'stopped' ? 0.5 : 1);
                    const pts = Array.from({ length: 181 }, (_, i) => { const t = (i / 180) * SHOWN; return `${(10 + (t / SHOWN) * w).toFixed(1)} ${y(t).toFixed(1)}`; }).join('L'), end = 10 + ((seconds || 0) / SHOWN) * w;
                    s.beat1.innerHTML = `<path d="M${pts}"/>${seconds ? `<path class="span" d="M10 ${base + 14}V${base + 22}H${end.toFixed(1)}V${base + 14}"/><text x="${((10 + end) / 2).toFixed(1)}" y="${base + 38}">${say(`${seconds} s`, `${seconds} 秒`)}</text>` : ''}<circle r="8"/>`;
                    const dot = one('circle', s.beat1), place = (t) => { dot.setAttribute('cx', (10 + t * w).toFixed(1)); dot.setAttribute('cy', y(t * SHOWN).toFixed(1)); };
                    s.press(state); s.says.forEach((li, i) => li.classList.toggle('now', s.list[i] === state));
                    s.word.textContent = say(...notch.STATES[state]); s.word.style.color = /awaiting|stopped/.test(state) ? notch.STATES[state][2] : '';
                    this.halo(s, state); tell(s, { sessions: [at('claude', state, { rate: state === 'streaming' ? 48 : undefined })] });
                    place(0);
                    if (calm.matches) return;
                    during(s, SHOWN * 1000, place, () => after(s, 200, () => { if (s.run === run) this.shine(s, s.held ? state : s.list[(s.list.indexOf(state) + 1) % s.list.length]); }));
                },
                play(s, beat) {
                    const big = { big: true };
                    s.zoom.classList.toggle('told', !!beat);
                    if (beat) { begin(s, 'idle', { sessions: [at('claude', 'thinking')] }, big); s.zoom.classList.remove('old', 'falls'); s.held = false; show(s.beat1); this.shine(s, 'thinking'); return; }
                    hide(s.beat1); this.halo(s, null);
                    s.zoom.classList.remove('falls'); s.zoom.classList.add('old'); s.word.textContent = '46%'; s.word.style.color = '#22c55e';
                    begin(s, 'idle', { old: true }, big);
                    after(s, 1700, () => s.zoom.classList.add('falls'));
                    after(s, 2300, () => { this.halo(s, 'thinking'); s.word.textContent = ''; s.zoom.classList.remove('old'); if (s === stage) { notch.reset({ sessions: [at('claude', 'thinking')] }); pose(s, 'idle', { ...big, keep: true }); } });
                },
                gone(s) { this.halo(s, null); },
            },

            // Who sits where. Codex comes first and sits on the left, Claude Code comes second and needs the other side. When Codex is done, it stays for eight seconds, and then its seat is free
            seats: {
                make(s) { s.two = ['codex', 'claude'].map((id) => one(`.${id}`, s.picture)); s.tags = all('.tag:not(.count)', s.picture); s.count = one('.count', s.picture); },
                lay(s) {
                    room(s, 'idle', true);
                    const [w, h] = size(s), low = s.tags[0].offsetHeight + 19, f = h - low, u = Math.min(f / 440, w / 640, most()), off = Math.min(w * 0.3, 300 * u);
                    s.two.forEach((el, i) => { const x = w / 2 + (i ? 1 : -1) * off; stand(el, i ? 'claude' : 'codex', x, f, u); put(s.tags[i], { x: x + (i ? -20 : 20) * u, y: f + 15 }); });
                    s.count.textContent = say('8 s', '8 秒'); put(s.count, { x: w / 2 - off + 20 * u + 118 * u, y: f - 330 * u });
                    ground(s, f);
                },
                play(s) {
                    const [codex, claude] = s.two, how = { big: true, keep: true }, bar = { bar: true }, C = (state, more) => at('codex', state, more), A = (state) => at('claude', state);
                    hide(s.count);
                    begin(s, 'idle', bar, { big: true });
                    book(s, codex, [], RESTS); book(s, claude, [], RESTS);
                    if (calm.matches) { tell(s, { sessions: [A('streaming')] }); draw(claude, 0); return; }
                    after(s, 900, () => { book(s, codex, [], TYPES); tell(s, { sessions: [C('executing')] }); pose(s, 'idle', how); });
                    after(s, 4300, () => { book(s, claude, [], TYPES); tell(s, { sessions: [C('executing'), A('thinking')] }); });
                    after(s, 6300, () => tell(s, { sessions: [C('executing'), A('streaming')] }));
                    after(s, 7800, () => {
                        tell(s, { sessions: [C('completed'), A('streaming')] }); book(s, codex, [[6, 1700]], RESTS); show(s.count);
                        for (let n = 0; n < 8; n++) after(s, n * 1000, () => { s.count.textContent = say(`${8 - n} s`, `${8 - n} 秒`); });
                        after(s, 8000, () => { hide(s.count); tell(s, { sessions: [C('completed', { gone: true }), A('streaming')] }); });
                        after(s, 14000, () => this.play(s));
                    });
                },
            },

            // How much of it one sees: with a word, only the sign, or nothing before the pointer is there. Then opened and pinned while he goes on typing. Then on a screen without a camera
            style: {
                make(s) {
                    s.he = one('.maker', s.picture); s.cursor = one('.cursor', s.picture); document.body.append(s.cursor); // above the notch
                    s.style = chips(s, 'style', (v) => this.choose(s, v)); s.screen = chips(s, 'screen', (v) => this.plug(s, v));
                },
                lay(s) {
                    room(s, 'hover');
                    const open = reach('open'), [w, h] = size(s), floor = h - 5;
                    s.el.style.setProperty('--open', `${open.toFixed(1)}px`);
                    const left = innerHeight - open - tall(s.texts[1]) - (notch.small.matches ? 40 : 70), alone = left < 150; // what is left below the panel and the words
                    s.el.classList.toggle('alone', alone);
                    const u = Math.min((alone ? h : Math.min(h, left)) / 490, w / 440, most());
                    stand(s.he, 'maker', w / 2, floor, u); ground(s, floor);
                    put(s.cursor, { x: root.clientWidth / 2 + (notch.small.matches ? 26 : 44) });
                },
                point(s, there) { put(s.cursor, { y: reach('bare') + (there ? -8 : 130) }); s.cursor.classList.toggle('here', there); },
                gone(s) { s.cursor.classList.remove('here'); },
                choose(s, style) { // by hand, or one after the other
                    stop(s);
                    const { run } = s, next = { status: 'icon', icon: 'pure', pure: 'status' }[style], how = { keep: true, big: style !== 'pure' };
                    s.style(style); s.stylish = style; this.point(s, false);
                    book(s, s.he, [], [...TYPES, [3, 900], [4, 130]]);
                    tell(s, { style, sessions: [runs(), waits()] }); pose(s, 'idle', how);
                    if (calm.matches) return;
                    if (style === 'pure') { after(s, 1500, () => this.point(s, true)); after(s, 2100, () => pose(s, 'hover', { keep: true })); after(s, 5200, () => { this.point(s, false); pose(s, 'idle', { keep: true }); }); }
                    after(s, style === 'pure' ? 6600 : 4200, () => { if (s.run === run) this.choose(s, s.held ? style : next); });
                },
                plug(s, screen) {
                    s.screen(screen); tell(s, { screen, bar: true, sessions: [runs(), waits()] }); pose(s, 'idle', { keep: true, big: true });
                    if (calm.matches || s.held) return;
                    after(s, 4600, () => !s.held && this.plug(s, screen === 'pill' ? 'eyes' : 'pill'));
                },
                play(s, beat) {
                    s.held = false; this.point(s, false);
                    s.picture.classList.toggle('away', beat === 1 && s.el.matches('.alone'));
                    if (beat === 0) { begin(s, 'idle', { sessions: [runs(), waits()] }, { big: true }); this.choose(s, 'status'); return; }
                    if (beat === 1) {
                        begin(s, 'idle', { sessions: [waits(), runs(), thinks()] }, { keep: true });
                        book(s, s.he, [[3, 1100], [4, 130], [3, 500]], TYPES);
                        after(s, 700, () => pose(s, 'open', { keep: true }));
                        after(s, 1900, () => s === stage && notch.pin(true));
                        return;
                    }
                    book(s, s.he, [], [...times(6, [12, 190], [13, 190]), [12, 900]]);
                    begin(s, 'idle', { sessions: [runs(), waits()], screen: 'pill', bar: true }, { big: true }); this.plug(s, 'pill');
                },
            },

            // A reset for everybody is announced for eight o'clock. He has looked for it on X. He turns off the light and sleeps, and the dial counts on in the dark. When it is through, one
            // notice says all of it. And: a switch that asks for permission only now, and how early it should be
            reset: {
                make(s) {
                    s.lamp = one('.lamp', s.picture); s.he = one('.bed', s.picture); s.dial = one('.dial', s.picture); s.says = ['small', 'b'].map((what) => one(what, s.dial)); s.alert = one('.alert', s.picture);
                    one('svg', s.dial).innerHTML = Array.from({ length: 72 }, (_, i) => `<line x1="120" y1="25" x2="120" y2="9" transform="rotate(${i * 5} 120 120)"/>`).join('');
                    s.ticks = all('line', s.dial);
                    s.asks = one('.asks', s.picture); s.turned = one('[role="switch"]', s.asks); s.range = one('input', s.asks); s.early = one('.early b', s.asks);
                    s.turned.addEventListener('click', () => { s.held = true; stop(s); this.allow(s, s.turned.getAttribute('aria-checked') !== 'true'); });
                    s.range.addEventListener('input', () => { s.held = true; this.warn(s, +s.range.value); });
                },
                warn(s, min) { s.range.value = min; put(s.asks, { t: String((60 - min) / 60) }); s.early.textContent = say(`${Math.round(min)} min before`, `提前 ${Math.round(min)} 分钟`); s.range.setAttribute('aria-valuetext', s.early.textContent); },
                allow(s, on, then) { // the system asks once, and only when the switch goes on
                    s.turned.setAttribute('aria-checked', on);
                    s.asks.classList.toggle('on', on && !!s.granted); s.asks.classList.toggle('ask', on && !s.granted);
                    if (!on || s.granted) return;
                    after(s, calm.matches ? 0 : 2300, () => { s.granted = true; s.asks.classList.add('yes'); after(s, 260, () => { s.asks.classList.remove('ask', 'yes'); s.asks.classList.add('on'); then?.(); }); });
                },
                lay(s) {
                    room(s, 'idle');
                    const [w, h] = size(s), small = notch.small.matches, u = Math.min(h / 768, w / (small ? 700 : 730), 0.92 * most()), floor = h - 5, x = w / 2 - 350 * u, bed = x + 312 * u, wide = 330 * u;
                    put(s.lamp, { x, y: floor - 752 * u, wide: 360 * u, high: 760 * u });
                    stand(s.he, 'bed', bed, floor, u);
                    put(s.dial, { x: bed + 226 * u - wide / 2, y: floor - 700 * u, wide, high: wide });
                    s.svg.replaceChildren(); wire(s.svg, [[x + 250 * u, floor - 606 * u], [x + 250 * u, floor - 454 * u]], '', false);
                    ground(s, floor);
const beside = w - (bed + 150 * u) > 330, up = lift(s, 1), alone = !beside && h < s.alert.offsetHeight + 360 * u; // the notice does not hide who gets up: it stands beside the bed, above it, or alone
                    s.alert.classList.toggle('beside', beside); s.alert.classList.toggle('alone', alone);
                    put(s.alert, beside ? { x: bed + 150 * u, y: floor - s.alert.offsetHeight - 22 * u } : { y: alone ? Math.max(0, (h - up - s.alert.offsetHeight) / 2) : Math.max(0, h - 370 * u - s.alert.offsetHeight) });
                    this.warn(s, 60); put(s.asks, { y: (h - lift(s, 2) * 0.8) * (upright.matches ? 0.5 : 0.42) });
                },
                turn(s, sec) { // so many seconds are left
                    const lit = sec ? Math.max(1, Math.round((sec / 82080) * 72)) : 72, two = (n) => String(Math.floor(n)).padStart(2, '0');
                    s.dial.classList.toggle('done', !sec);
                    s.ticks.forEach((l, i) => { l.setAttribute('class', i >= lit ? '' : sec && i === lit - 1 ? 'lit tip' : 'lit'); l.style.setProperty('--a', sec ? (0.42 + (0.58 * (i + 1)) / lit).toFixed(2) : 1); });
                    s.says[0].textContent = sec ? say('Until deadline', '距预告截止') : say('At 8:00 am', '早上 8 点');
                    s.says[1].textContent = sec ? [sec / 3600, (sec / 60) % 60, sec % 60].map(two).join(':') : say('Reset complete', '已经重置');
                },
                play(s, beat) {
                    const LEFT = 8 * 3600 + 47 * 60 + 12;
                    cast(s, beat); s.svg.classList.toggle('plain', beat > 1); hide(s.alert); s.lamp.classList.remove('off'); s.held = false;
                    if (beat === 2) {
                        begin(s, 'bare'); s.granted = false; s.asks.classList.remove('on', 'ask', 'yes'); s.turned.setAttribute('aria-checked', false); this.warn(s, 60);
                        after(s, 1100, () => this.allow(s, true, () => after(s, 500, () => during(s, 1700, (t) => { if (!s.held) this.warn(s, mix(60, 15, ease(t))); }))));
                        return;
                    }
                    begin(s, 'bare');
                    if (beat === 0) { // is there any news? He looks again and again, and it gets later
                        const go = (n) => { this.turn(s, LEFT - n); if (!calm.matches) after(s, 1000, () => go(n + 1)); };
                        go(0); book(s, s.he, [], [[11, 380], [12, 380], [11, 380], [12, 380], [11, 1500], [10, 140], [9, 700]]);
                        return;
                    }
                    const wake = () => { s.lamp.classList.add('off'); book(s, s.he, times(3, [7, 520], [8, 520]), [[9, 2400], [10, 140]]); show(s.alert); };
                    if (calm.matches) { this.turn(s, 0); wake(); return; }
                    this.turn(s, LEFT);
                    book(s, s.he, [[4, 500], [0, 420], [1, 300], [2, 120], [3, 420], [2, 160], [4, 700]], [[5, 900], [6, 900]]);
                    after(s, 1460, () => dark(s));
                    after(s, 3300, () => during(s, 5000, (t) => this.turn(s, Math.round((LEFT - 3) * (1 - ease(t)))), () => {
                        if (s !== stage) return;
                        night(false); wake();
                        s.dial.animate({ scale: [1, 1.08, 1] }, { duration: 520, easing: 'ease-out' });
                    }));
                },
                gone(s) { if (s === stage) night(false); },
            },

            // Thirteen entries become seven, and then the window is there. For every highlight it shows its page. On phones each one has a picture of its own
            window: {
                make(s) {
                    s.merge = one('.merge', s.picture); s.shot = one('.shot', s.picture); s.slots = one('.slots', s.picture); s.worth = one('.worth', s.picture); s.year = one('.year', s.picture); win.classList.add('in');
s.shut = () => frame?.contentWindow.document.querySelector('.m-share')?.closest('dialog')?.querySelector('header button, button')?.click(); // the share card
                    s.five = one('.five', s.el);
                },
                even(els, w, y0, lane) { // as narrow as it gets with the same number of rows, so nothing stands alone in the last one
                    const high = this.flow(els, w, y0, lane); let best = w;
                    for (let k = w - 12; k > w / 2 && this.flow(els, k, y0, lane) === high; k -= 12) best = k;
                    this.flow(els, best, y0, lane); return [high, best];
                },
                flow(els, w, y0, lane) { // where they are, row by row, in the middle
                    const lines = [[]];
                    let x = 0;
                    els.forEach((el) => { const l = el.offsetWidth; if (x && x + l > w) { lines.push([]); x = 0; } lines[lines.length - 1].push([el, l]); x += l + 8; });
                    lines.forEach((line, r) => { let at = (w - line.reduce((n, [, l]) => n + l + 8, -8)) / 2; line.forEach(([el, l]) => { el.at = [at + l / 2, y0 + r * lane]; at += l + 8; }); });
                    return lines.length * lane;
                },
                lay(s) {
                    room(s, 'idle');
                    s.five.innerHTML = notch.gauges(46, 78).map(([svg, name]) => `<span>${svg}${name}</span>`).join('');
                    const [w, h] = size(s), phone = still.matches;
                    s.merge.innerHTML = `${TABS.map((t) => `<span>${say(...t)}</span>`).join('')}${VIEWS.map((v) => `<b>${say(...v)}</b>`).join('')}`;
                    s.old = all('span', s.merge); s.now = all('b', s.merge);
                    const lane = s.now[0].offsetHeight + 8, half = s.now[0].offsetHeight / 2;
                    const [high, wn] = this.even(s.now, Math.min(w, 1100), half, lane), [first, wo] = this.even(s.old, Math.min(w, 760), half, lane), top = phone ? 0 : Math.max(0, (h - first) / 2 - 20);
                    if (phone) {
                        const wide = Math.min(w, (h - high - 14) / 0.65);
                        put(s.shot, { wide, y: high + 6 + Math.max(0, (h - high - 6 - wide * 0.65) / 2) });
                        s.slots.innerHTML = `${['claude', 'codex', 'gemini'].map((id, i) => `<p><img src="images/meter/${id}.svg" alt=""><b>${['Pro', 'Plus', 'AI Pro'][i]}<small>$20</small></b>${i === 1 ? '<b>Free<small>$0</small></b>' : '<i>+</i>'}<i>+</i></p>`).join('')}<p class="sum"><span>${say('3 plans', '3 个订阅')}</span><b>$60${say('/mo', '/月')}</b></p>`;
                        s.worth.innerHTML = `<p style="--w: 29.4%"><span>${say('Plans', '订阅月费')}</span><i></i><b>$60</b></p><p style="--w: 100%"><span>${say('The same at API prices', '同量 Token 的 API 价')}</span><i></i><b>$204</b></p><p class="times">3.4×</p>`;
                        const cell = Math.min(w / 53, 9), g = one('svg', s.year), ink = [0.07, 0.24, 0.46, 0.7, 1];
                        g.setAttribute('viewBox', `0 0 ${53 * cell} ${7 * cell}`); g.innerHTML = [...YEAR].map((n, i) => `<rect x="${(Math.floor(i / 7) * cell).toFixed(1)}" y="${((i % 7) * cell).toFixed(1)}" width="${(cell - 1.2).toFixed(1)}" height="${(cell - 1.2).toFixed(1)}" rx="1.4" fill="${+n ? '#e0662f' : '#161412'}" opacity="${ink[n]}"/>`).join('');
                        const above = [1, 2, 3].map((i) => lift(s, i) * 0.7);
                        [s.slots, s.worth, s.year].forEach((el, i) => put(el, { up: above[i] }));
                        put(s.year, { wide: 53 * cell, card: Math.min(w, (h + above[2] - 7 * cell - 16) / 0.563) }); fitted(s.slots, h + above[0]); fitted(s.worth, h + above[1]);
                    } else { put(win, { wide: upright.matches ? w : Math.min(w, h * 1.78) }); fit(); }
                    s.old.forEach((el, i) => { const [x, y] = el.at, k = s.now[TABS[i][2]].at; put(el, { x: x + (w - wo) / 2, y: y + top, tx: k[0] + (w - wn) / 2, ty: k[1] + top, turn: `${[-3, 2, -1.5, 3, -2.5, 1.5, 2.5, -2, 1, -3, 2, -1, 3][i]}deg` }); });
                    s.now.forEach((el) => put(el, { x: el.at[0] + (w - wn) / 2, y: el.at[1] + top }));
                },
                count(s, then) { // thirteen come one after the other, look for their place, and seven are left
                    s.merge.classList.remove('done'); hide(s.old, s.now);
                    row(s, s.old, 100, 70);
                    after(s, 1900, () => s.merge.classList.add('done'));
                    after(s, 2350, () => show(s.now));
                    after(s, 4300, then);
                },
                play(s, beat) {
                    begin(s, 'bare', { sessions: [waits(), runs(), thinks()] }); cast(s, beat);
                    const come = !s.been; s.been = true;
                    if (still.matches) {
                        s.merge.classList.toggle('out', beat > 0);
                        if (!beat) { hide(s.shot); this.count(s, () => show(s.shot)); }
                        [s.slots, s.worth, s.year].forEach((el, i) => { hide(el); if (beat === i + 1) after(s, 250, () => show(el)); });
                        return;
                    }
                    load();
                    if (!beat && come) { hide(win); s.merge.classList.remove('out'); this.count(s, () => { s.merge.classList.add('out'); show(win); }); } else { s.merge.classList.add('out'); after(s, 150, () => show(win)); }
                    const { run } = s, route = asked ?? ['0', 'accounts', '0', '0'][beat], own = asked === null; // or somebody came from the notch
                    asked = null;
                    inside((inner) => {
                        if (s.run !== run) return;
                        s.shut(); inner.argusGo(route);
                        const doc = inner.document, slide = (what) => { // only what is in the window moves, not the page around it
                            const el = doc.querySelector(what);
                            let box = el?.parentElement;
                            while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(inner.getComputedStyle(box).overflowY))) box = box.parentElement;
                            const [a, b] = [el, box].map((e) => e?.getBoundingClientRect());
                            if (b) box.scrollTo({ top: box.scrollTop + a.top - b.top - Math.max(0, (box.clientHeight - a.height) / 2), behavior: calm.matches ? 'auto' : 'smooth' });
                        };
                        if (!own || beat < 2) return;
                        const seek = (what, then, tries = 40) => { // the app may still be putting its page together
                            if (s.run !== run || awake) return;
                            const el = what();
                            if (el) then(el); else if (tries) setTimeout(seek, 120, what, then, tries - 1);
                        };
                        const part = beat === 2 ? '.m-stats' : '.m-rhythm', month = () => [...doc.querySelectorAll('.m-share button')].find((el) => /^(This month|本月)$/.test(el.textContent));
                        after(s, 500, () => seek(() => doc.querySelector(part), () => slide(part)));
                        if (beat === 3) after(s, 3000, () => seek(() => doc.querySelector('.m-rhythm button'), (el) => { el.click(); seek(month, (b) => b.click()); }));
                    });
                },
                gone(s) { awake = false; s.been = false; s.shut(); win.classList.remove('is-on'); },
            },

            // The short cut that it does not take: the proxy falls out of the line. Then what it takes from a log, one entry after the other
            private: {
                make(s) { s.posts = all('.post', s.picture); s.log = one('.log', s.picture); s.turn = 0; },
                lay(s) {
                    room(s, 'idle');
                    const [w, h] = size(s), tall = upright.matches, wide = Math.min(w * (tall ? 0.22 : 0.27), 150), y = tall ? h * 0.3 : h * 0.34, xs = [wide / 2 + 4, w / 2, w - wide / 2 - 4], d = Math.min(wide, h * 0.24), low = Math.min(h * (tall ? 0.8 : 0.74), h - d / 2 - 32);
                    s.posts.forEach((el, i) => put(el, { x: i < 3 ? xs[i] : w / 2, y: i < 3 ? y : low, wide: d }));
                    const r = d / 2 + 12, lift = h * 0.1, bend = (a, b, m) => curve([a, m, b]);
                    s.straight = wire(s.svg, bend([xs[0] + r, y], [xs[2] - r, y], [w / 2, y - 1])); put(s.straight, { for: '0.9s' });
                    s.through = [wire(s.svg, [[xs[0] + r, y], [xs[1] - r, y]]), wire(s.svg, [[xs[1] + r, y], [xs[2] - r, y]])];
                    s.reads = [-1, 1].map((k) => wire(s.svg, curve([[w / 2 + k * r, low - 4], [mix(w / 2, xs[k < 0 ? 0 : 2], 0.72), low - lift * 0.4], [xs[k < 0 ? 0 : 2], y + r + (tall ? 26 : 34)]]), 'dots', false));
                    s.cross = [wire(s.svg, [[w / 2 - d * 0.62, y - d * 0.5], [w / 2 + d * 0.62, y + d * 0.5]], 'no'), wire(s.svg, [[w / 2 + d * 0.62, y - d * 0.5], [w / 2 - d * 0.62, y + d * 0.5]], 'no')];
                    s.cross.forEach((l) => put(l, { for: '0.22s' }));
                    s.log.innerHTML = entry(LOGS[s.turn % LOGS.length]);
                },
                gone(s) { document.querySelectorAll('.fly-in').forEach((el) => el.remove()); s.turn = 0; },
                play(s, beat) {
                    this.gone(s); cast(s, beat); s.svg.classList.toggle('plain', !!beat);
                    const grow = (...l) => l.forEach((p) => p.classList.add('grown')), none = (...l) => l.forEach((p) => p.classList.remove('grown'));
                    begin(s, 'idle', { sessions: [runs()] });
                    if (beat) { this.next(s); return; }
                    s.picture.classList.remove('free'); none(s.straight, ...s.through, ...s.cross); s.reads.forEach((l) => l.classList.remove('here'));
                    hide(s.posts); row(s, s.posts.slice(0, 3), 150, 220);
                    after(s, 900, () => grow(...s.through));
                    after(s, 2300, () => grow(s.cross[0])); after(s, 2560, () => grow(s.cross[1]));
                    after(s, 3300, () => { s.picture.classList.add('free'); none(...s.cross, ...s.through); grow(s.straight); });
                    after(s, 4300, () => { show(s.posts[3]); s.reads.forEach((l) => l.classList.add('here')); });
                },
                next(s) {
                    s.log.className = 'log'; s.log.innerHTML = entry(LOGS[s.turn++ % LOGS.length]);
                    const lines = all('span', s.log);
                    row(s, lines, 100, 50);
                    after(s, 1500, () => s.log.classList.add('hidden'));
                    after(s, 2200, () => s.log.classList.add('kept'));
                    if (calm.matches) return;
                    after(s, 2900, () => this.fly(s));
                    after(s, 3750, () => s === stage && notch.bump());
                    after(s, 6400, () => hide(lines));
                    after(s, 6750, () => this.next(s));
                },
                fly(s) {
                    const goal = [root.clientWidth / 2, look.edge + 14];
                    all('ins', s.log).forEach((el, i) => {
                        const from = el.getBoundingClientRect(), chip = Object.assign(document.createElement('i'), { className: 'fly-in', textContent: el.dataset.fly || el.textContent });
                        document.body.append(chip);
                        const [x, y] = [from.left - 9, from.top - 3], [dx, dy] = [goal[0] - chip.offsetWidth / 2 - x, goal[1] - chip.offsetHeight / 2 - y];
                        Object.assign(chip.style, { left: `${x}px`, top: `${y}px` });
                        chip.animate([{ transform: 'none', easing: 'cubic-bezier(0.3, 0, 0.7, 1)' }, { transform: `translate(${dx * 0.55}px, ${dy * 0.62}px) scale(0.95)`, offset: 0.6, easing: 'cubic-bezier(0.4, 0, 1, 1)' }, { transform: `translate(${dx}px, ${dy}px) scale(0.2)` }], { duration: 820, delay: i * 110, fill: 'both' }).finished.then(() => chip.remove(), () => chip.remove());
                    });
                },
            },

            // By day at the Mac, in the evening at the other computer. What was used flies into the same folder, and what both have seen counts once
            both: {
                make(s) { s.desks = all('.desks', s.picture); s.folder = one('.folder', s.picture); s.sky = [one('.sun', s.picture), one('.moon', s.picture)]; s.tally = all('.tag', s.picture); s.canvas = one('canvas', s.picture); s.pen = s.canvas.getContext('2d'); },
                lay(s) {
                    room(s, 'idle');
                    const [w, h] = size(s), tall = upright.matches, name = s.tally[0].offsetHeight + 15, dpr = Math.min(3, devicePixelRatio || 1), floor = h - name;
                    const u = tall ? Math.min(w / 880, (h * 0.42) / 480) : Math.min((h - name) / 560, w / 1330, most()), v = tall ? Math.min(w / 420, (h * 0.34) / 210) : u * 1.05, x = tall ? [215 * u, w - 215 * u] : [w / 2 - Math.min(w * 0.35, 520 * u), w / 2 + Math.min(w * 0.35, 520 * u)];
                    const base = tall ? 210 * v + 34 : floor;
                    s.desks.forEach((el, i) => { stand(el, 'desks', x[i], floor, u); put(s.tally[i], { x: x[i], y: floor + 10 }); });
                    stand(s.folder, 'folder', w / 2, base, v);
                    put(s.tally[2], { x: w / 2, y: base + 10 });
                    const wide = clamp(96 * u, 44, 84);
                    s.sky.forEach((el, i) => put(el, { x: x[i] + (i ? 1 : -1) * 150 * u, y: floor - (tall ? 440 : 520) * u, wide }));
                    Object.assign(s.canvas, { width: w * dpr, height: h * dpr }); Object.assign(s.canvas.style, { width: `${w}px`, height: `${h}px` });
                    s.from = x.map((at) => [at, floor - 268 * u]); s.into = [w / 2, base - 132 * v]; s.v = Math.max(0.62, v); s.dpr = dpr;
                    ground(s, floor);
                    if (tall) ground(s, base);
                },
                sheets(s, list) { // where each one is now: [from which desk, 0 to 1, orange, how far the two have come together]
                    const { pen } = s, [tx, ty] = s.into;
                    pen.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); pen.clearRect(0, 0, s.canvas.width, s.canvas.height);
                    list.forEach(([i, t, orange]) => {
                        const [x, y] = s.from[i], over = Math.min(y, ty) - 92 * s.v, a = [mix(x, tx, 0.42), over], q = (p0, p1, p2) => (1 - t) ** 2 * p0 + 2 * t * (1 - t) * p1 + t * t * p2, k = s.v * mix(0.5, 1, Math.min(1, t * 4));
                        pen.save(); pen.translate(q(x, a[0], tx), q(y, a[1], ty)); pen.rotate((i ? -1 : 1) * 0.5 * (t - 0.6)); pen.scale(k, k);
                        pen.lineJoin = pen.lineCap = 'round'; pen.lineWidth = 3.4; pen.strokeStyle = '#161412'; pen.fillStyle = orange ? '#ff8552' : '#fff';
                        pen.beginPath(); pen.rect(-15, -19, 30, 38); pen.fill(); pen.stroke();
                        pen.beginPath(); pen.moveTo(-7, -8); pen.lineTo(7, -8); pen.moveTo(-7, 1); pen.lineTo(3, 1); pen.stroke();
                        pen.restore();
                    });
                },
                play(s) {
                    begin(s, 'bare');
                    const [MAC, PC, ALL] = [336, 84, 420], count = (...n) => s.tally.forEach((el, i) => { one('b', el).textContent = i < 2 ? n[i] : n[0] + n[1]; }), fly = 900;
                    const stream = (desk, many, ms, upto, done) => during(s, ms + fly, (t) => { // many sheets one after the other
                        const at = t * (ms + fly), all = Array.from({ length: many }, (_, i) => (at - (ms * i) / (many - 1)) / fly);
                        this.sheets(s, all.filter((k) => k > 0 && k < 1).map((k) => [desk, ease(k)]));
                        upto(all.filter((k) => k >= 1).length / many);
                    }, done);
                    hide(s.sky); draw(s.folder, 0); this.sheets(s, []); count(0, 0);
                    if (calm.matches) { count(MAC, PC); draw(s.folder, 5); draw(s.desks[0], 0); draw(s.desks[1], 4); show(s.sky); return; }
                    const types = (el, k) => book(s, el, [], [...times(5, [k, 200], [k + 1, 200]), [k, 500], [k + 2, 130]]);
                    types(s.desks[0], 0); draw(s.desks[1], 7);
                    after(s, 250, () => show(s.sky[0]));
                    after(s, 900, () => stream(0, 14, 2300, (k) => { count(Math.round((MAC - 1) * k), 0); draw(s.folder, Math.round(3 * k)); }, () => {
                        hide(s.sky[0]); book(s, s.desks[0], [[3, 1]]);
                        after(s, 500, () => { show(s.sky[1]); types(s.desks[1], 4); });
                        after(s, 1200, () => stream(1, 7, 1500, (k) => { count(MAC - 1, Math.round(PC * k)); draw(s.folder, 3 + Math.round(k)); }, () => {
                            after(s, 700, () => during(s, 1500, (t) => this.sheets(s, t < 1 ? [[0, ease(t), true], [1, ease(t), true]] : []), () => { count(MAC, PC); draw(s.folder, 5); s.tally[2].animate({ scale: [1, 1.24, 1] }, 420); }));
                        }));
                    }));
                },
            },

            // How little 0.0416 per cent is: one of 2,404 dots
            quiet: {
                make(s) { s.canvas = one('canvas', s.picture); s.pen = s.canvas.getContext('2d'); s.facts = all('dl > div', s.picture); s.list = one('dl', s.picture); s.facts.forEach((el) => el.classList.add('in')); },
                lay(s) {
                    room(s, 'idle');
                    const [w, h] = size(s), parts = +(upright.matches && s.el.dataset.tall) > 1, low = parts ? 0 : s.list.offsetHeight + 26, dpr = Math.min(3, devicePixelRatio || 1), high = Math.max(40, h - low), N = 2404, top = parts ? 16 : 0;
                    const wide = Math.min(w, 1080), cell = Math.sqrt((wide * (high - top)) / N) * 0.985, cols = Math.floor(wide / cell), rows = Math.ceil(N / cols), y = Math.max(top, (high - rows * cell) / 2);
                    s.parts = parts; s.field = { w, high, cell, cols, dpr, N, x: (w - cols * cell) / 2, y, me: Math.floor(rows * 0.44) * cols + Math.floor(cols * 0.62) };
                    Object.assign(s.canvas, { width: w * dpr, height: high * dpr }); Object.assign(s.canvas.style, { width: `${w}px`, height: `${high}px` });
                    put(s.list, { y: parts ? 0 : high + 26 });
                },
                dots(s, t) { // they come from the one that is lit
                    const { pen, field: { cell, cols, dpr, N, x, y, me } } = s, r = cell * 0.2, mx = me % cols, my = Math.floor(me / cols), far = Math.hypot(cols, N / cols) * 0.75;
                    pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, s.canvas.width, s.canvas.height);
                    for (let i = 0; i < N; i++) {
                        const cx = i % cols, cy = Math.floor(i / cols), k = clamp((t * 1.25 - Math.hypot(cx - mx, cy - my) / far) * 6);
                        if (i === me || !k) continue;
                        pen.globalAlpha = 0.26 * k; pen.fillStyle = '#161412'; pen.beginPath(); pen.arc(x + (cx + 0.5) * cell, y + (cy + 0.5) * cell, r, 0, 7); pen.fill();
                    }
                    pen.globalAlpha = 1; pen.fillStyle = '#ff8552'; pen.beginPath(); pen.arc(x + (mx + 0.5) * cell, y + (my + 0.5) * cell, Math.max(4.5, cell * 0.46), 0, 7); pen.fill();
                },
                play(s, beat) {
                    begin(s, 'bare');
                    s.picture.classList.toggle('second', s.parts && beat > 0); s.picture.classList.toggle('parts', !!s.parts);
                    if (!beat) { this.dots(s, 0); after(s, 500, () => during(s, 1700, (t) => this.dots(s, ease(t)))); }
                    if (!s.parts || beat) row(s, s.facts, s.parts ? 200 : 900, 160);
                },
            },

            // All three are done, he has seen it, and the page ends where it began
            end: {
                ...crew,
                lay(s) { room(s, 'idle', true); crew.lay(s); },
                play(s) {
                    begin(s, 'idle', { sessions: [at('claude', 'streaming'), at('codex', 'executing')] }, { big: true });
                    s.they.forEach((el, i) => book(s, el, [], i === 1 ? TYPES : [...TYPES]));
                    book(s, s.he, [], TYPES);
                    const done = [[6, 1600]], [codex, gemini, claude] = s.they, both = (a, b) => tell(s, { sessions: [at('claude', a), at('codex', b)] });
                    if (calm.matches) { both('completed', 'completed'); s.they.forEach((el) => draw(el, 6)); draw(s.he, 11); return; }
                    after(s, 1800, () => { both('streaming', 'completed'); book(s, codex, done, RESTS); });
                    after(s, 2700, () => { both('completed', 'completed'); book(s, claude, done, RESTS); });
                    after(s, 3300, () => { book(s, gemini, done, RESTS); book(s, s.he, [[3, 900], ...times(2, [11, 380], [3, 260]), [11, 1100]], LOOKS); });
                },
            },
        };

        // Whoever turns round before a scene is out of sight comes back to one that has played: it begins again, so that the notch belongs to it. And where the next project
        // is on the page, the notch makes room for it
        const next = document.querySelector('.onward');
        let queued = false, away = false;
        const clear = () => {
            const over = next.getBoundingClientRect().top < innerHeight * 0.55;
            if (over !== away && stage) { away = over; if (over) { stop(stage); notch.pose('gone', { ks: look.ks }); menu.classList.add('gone'); } else { menu.classList.remove('gone'); if (stage.beat >= 0) plan[stage.name].play(stage, stage.beat); } }
        };
        addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => {
            queued = false;
            clear();
            const on = wsStops.paged && wsStops.turn(), s = scenes.find((c) => { if (on) return on.of === c.name; const b = c.el.getBoundingClientRect(); return b.top <= innerHeight * 0.4 && b.bottom >= innerHeight * 0.6; });
            if (!away && s && stage && s !== stage && s.beat >= 0) { stop(s); plan[s.name].play(s, s.beat); }
        }); }, { passive: true, capture: true });
        return plan;
    });
    notch.hear((to, route) => { // “Dashboard” in the panel, or something else of the window
        if (to !== 'window') return;
        asked = route;
        const s = scenes.find((c) => c.name === 'window');
        if (s === stageNow()) { inside((inner) => inner.argusGo(route)); asked = null; } else wsStops.to(s.rests[0]);
    });
})();
