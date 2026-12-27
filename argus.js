// Project page for Argus AI Usage: what its pictures do and what the notch says meanwhile (notch.js); scenes.js says when. The page is a Mac's screen for
// one day of work: Codex on the left and Claude Code on the right, everywhere. The figures are strips of drawings (design/figures.js).
(() => {
    const root = document.documentElement, one = (what) => document.querySelector(what), notch = window.wsNotch;
    const zh = () => root.lang.startsWith('zh'), say = (en, cn) => (zh() ? cn : en);
    notch.hang(one('.bar'));

    // What has no words on the page has a name in both languages
    const names = () => document.querySelectorAll('[data-zh]').forEach((el) => { el.dataset.en ??= el.getAttribute('aria-label'); el.setAttribute('aria-label', say(el.dataset.en, el.dataset.zh)); });
    document.addEventListener('ws:language', names);
    names();

    // ---- The main window: the app itself in a frame, with its own sample data (argus-app/). On phones it is a picture of that window, as wide as on a computer
    const win = one('.win'), shelf = win.querySelector('div'), still = matchMedia('(max-width: 619px) and (orientation: portrait), (max-height: 520px) and (orientation: landscape)');
    let frame = null, awake = false, asked = null; // awake: somebody works in it, so a wheel moves what is in it. asked: the page that the notch wants there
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
            if (asked !== null) inner.argusGo(asked);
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

    // ---- One entry of a log: what is struck out stays where it is, the rest flies into the notch
    const LOGS = [['06:05:31', 'claude-sonnet-5-6', 'Bigger login button', '把登录按钮做大一点', 2810, 96210, 1153], ['06:06:04', 'claude-haiku-5-5', 'Why does this fail?', '这个测试为什么没通过', 1940, 88470, 864], ['06:06:47', 'gpt-6.1-sol', 'One page of settings', '把设置合并到一页', 7360, 74120, 1532]];
    const entry = ([time, model, en, cn, input, read, output]) => `{
  "timestamp": <ins data-fly="${new Date(Date.parse(`2026-12-26T${time}Z`) + 288e5).toISOString().slice(11, 16)}">"2026-12-26T${time}Z"</ins>,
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

    const night = (on) => { root.classList.toggle('night', on); one('meta[name="theme-color"]').content = on ? '#000000' : '#f4f1ec'; };

    const { scenes } = window.wsScenes(({ all, one, calm, upright, clamp, mix, curve, wire, after, during, live, stop, show, hide, row, put, size, box }) => {
        const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
        const ground = (s, y) => { const x = -s.picture.getBoundingClientRect().left; wire(s.svg, [[x - 20, y], [x + s.el.clientWidth + 20, y]], '', false); };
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
        // Somebody stands there: x and floor are where his feet are, u is how many pixels one unit of the drawing has
        const CELLS = { codex: [590, 200, 575], claude: [590, 200, 575], giver: [460, 165, 445], pointer: [480, 130, 465], coffee: [510, 130, 495], bed: [470, 170, 455], desks: [480, 210, 465], folder: [210, 120, 195], job: [110, 65, 55] };
        const stand = (el, name, x, floor, u) => { const [h, fx, fy] = CELLS[name]; Object.assign(el.style, { height: `${h * u}px`, left: `${x - fx * u}px`, top: `${floor - fy * u}px` }); };

        // ---- How large the notch is: as large as the bar leaves room for. edge: where the screen begins that it hangs from, on upright phones below the bar
        let look;
        const bar = document.querySelector('.bar'), sides = [one('.btn-back', bar), one('#langToggle', bar)];
        const view = () => {
            const [W, H] = [root.clientWidth, innerHeight], [a, b] = sides.map((el) => el.getBoundingClientRect()), free = 2 * Math.min(W / 2 - a.right, b.left - W / 2) - 36;
            if (!notch.small.matches) {
                const small = clamp(W / 1150, 1, 1.35);
                return { edge: 0, big: clamp(Math.min(free / 425, H / 330), 1, 2.6), ks: { bare: small, idle: small, hover: clamp(Math.min(free / 553, H / 480), 0.8, 1.6), open: clamp(Math.min(free / 640, (H * 0.43) / 304), 0.75, 1.35) } };
            }
            const flat = W > H, room = flat ? free : W - 18, tablet = !flat && W >= 620, small = tablet ? 1.3 : 1;
            return { edge: flat ? 0 : bar.offsetHeight + 4, big: Math.min(flat ? 1.3 : tablet ? 2.4 : 1.6, room / 280), ks: { bare: small, idle: small, hover: Math.min(tablet ? 1.6 : 1.1, room / 372), open: flat || tablet ? Math.min(1.25, Math.max(0.7, room / 640), flat ? (H - 92) / 304 : 9) : 1 } };
        };
        let stage = null;
        const pose = (s, phase, more = {}) => s === stage && notch.pose(phase, { ks: { ...look.ks, ...(more.big && { bare: look.big, idle: look.big }) }, keep: more.keep, sudden: more.sudden });
        const reach = (phase, big) => look.edge + notch.outline(phase, 2).h * (big ? look.big : look.ks[phase]); // how far down it comes
        const begin = (s, phase, more) => { stage = s; night(false); notch.reset(); pose(s, phase, more); }, tell = (s, what) => s === stage && notch.set(what), dark = (s) => s === stage && night(true);

        const most = () => clamp(innerHeight / 980, 0.76, 1.25); // on a large screen people are large as well, but they never fill it

        // ---- The three of the opening and of the end
        const crew = {
            make(s) { s.they = { codex: one('.codex', s.picture), claude: one('.claude', s.picture) }; s.he = one('.giver', s.picture); s.job = one('.job', s.picture); s.who = all('.who', s.picture); },
            lay(s, tired) {
                const [w, h] = size(s), high = h - s.who[0].offsetHeight - 12, small = notch.small.matches;
                const [[a, b], [c, d]] = ['codex', 'claude'].map((id) => (id === tired ? [84, 148] : [178, 134])), all = a + b + c + d + 200; // how far each of them comes to the outer and to the inner side; he needs 200
                const u = small ? Math.min(high / 575, (w + 14) / (all + 34), 0.8) : Math.min(high / 570, w / 1150, most()), gap = small ? Math.min((w + 14 - all * u) / 2, 60) : 0, x = (w - all * u) / 2 - gap, away = Math.min(w * 0.31, 620 * u);
                const at = small ? [x + a * u, x + (a + b + 100) * u + gap, x + (a + b + 200 + d) * u + 2 * gap] : [w / 2 - away, w / 2, w / 2 + away];
                s.at = Object.fromEntries(['codex', 'giver', 'claude'].map((id, i) => [id, [at[i], high, u]]));
                for (const [id, el] of [...Object.entries(s.they), ['giver', s.he]]) stand(el, id, ...s.at[id]);
                s.who.forEach((el, i) => put(el, { x: clamp(at[i * 2], el.offsetWidth / 2, w - el.offsetWidth / 2), floor: high }));
                ground(s, high);
                s.job.style.visibility = 'hidden';
            },
            toss(s, to) { // he throws it to one of them
                const [gx, y, u] = s.at.giver, [x] = s.at[to], side = to === 'claude' ? 1 : -1, el = s.they[to];
                const from = [gx + 88 * side * u, y - 352 * u], at = [x - 124 * side * u, y - 288 * u], hold = [x - 34 * side * u, y - 206 * u], over = 130 * u;
                const place = ([px, py], turn = 0) => { stand(s.job, 'job', px, py, u); s.job.style.rotate = `${turn}deg`; };
                book(s, s.he, [[side > 0 ? 6 : 3, 760]], side > 0 ? [[7, 2400], [8, 140], [7, 1500], [8, 140]] : [[4, 2400], [5, 140], [4, 1500], [5, 140]]);
                book(s, el, [[0, 260], [4, 2000]]);
                place(from);
                s.job.style.visibility = 'visible';
                during(s, 760, (t) => place([mix(from[0], at[0], t), mix(from[1], at[1], t) - 4 * over * t * (1 - t)], 360 * side * t), () => during(s, 150, (t) => place(at.map((v, i) => mix(v, hold[i], t))), () => {
                    s.job.style.visibility = 'hidden';
                    book(s, el, [], [[5, 1900], [6, 140], [5, 2600], [6, 140]]);
                }));
            },
            // One of them is worn out, the other one has room. t: when the notch opens
            play(s, { tired, fresh, wait }) {
                const [out, up] = [s.they[tired], s.they[fresh]];
                s.job.style.visibility = 'hidden';
                book(s, s.he, [...times(2, [0, wait / 4], [1, wait / 4]), [2, 2400], [fresh === 'claude' ? 1 : 0, 900]]);
                book(s, out, [], [[7, 900], [8, 900]]);
                book(s, up, [], [[0, 2300], [1, 140]]);
                after(s, wait, () => { pose(s, 'idle', { keep: true }); if (s === stage) notch.bump(); });
                after(s, wait + 700, () => pose(s, 'hover', { keep: true }));
                after(s, wait + 1300, () => book(s, out, times(3, [9, 220], [10, 220]), [[7, 900], [8, 900]]));
                after(s, wait + 1900, () => book(s, up, times(3, [2, 220], [3, 220]), [[0, 2300], [1, 140]]));
                after(s, wait + 3300, () => this.toss(s, fresh));
                after(s, wait + 7200, () => pose(s, 'idle', { keep: true }));
            },
        };
        const room = (s, ...how) => s.el.style.setProperty('--reach', `${(reach(...how)).toFixed(1)}px`); // the words begin below it
        const middle = (s) => root.clientWidth / 2 - s.picture.getBoundingClientRect().left; // where the notch is, for the picture

        const plan = {
            // Who gets the next big job? He looks up, and it is clear
            open: {
                ...crew,
                lay(s) { notch.measure(); look = view(); room(s, 'hover'); crew.lay(s, 'codex'); },
                play(s) {
                    if (root.classList.contains('arriving')) { const { run } = s; pose(s, 'bare'); document.addEventListener('ws:shown', () => { if (s.run === run) this.play(s); }, { once: true }); return; }
                    begin(s, 'bare');
                    crew.play.call(this, s, { tired: 'codex', fresh: 'claude', wait: 3000 });
                },
            },

            // How it was before: in the middle of the work the quota is used up
            stuck: {
                make(s) { s.he = one('.stuck', s.picture); s.rows = all('.term p', s.picture); s.typed = one('[data-type]', s.picture); },
                lay(s) { room(s, 'bare'); const b = box(s, s.he); ground(s, b.y + b.h * 0.97); },
                play(s) {
                    begin(s, 'bare');
                    hide(s.rows);
                    row(s, s.rows, 200, 1500);
                    const n = s.typed.textContent.length;
                    s.typed.style.clipPath = 'inset(-4px 100% -4px 0)';
                    after(s, 400, () => during(s, 1000, (t) => { s.typed.style.clipPath = t < 1 ? `inset(-4px ${100 - (Math.floor(n * t) / n) * 100}% -4px 0)` : ''; }));
                    book(s, s.he, [...times(3, [0, 210], [1, 210]), [0, 420], [2, 130], ...times(2, [0, 210], [1, 210]), [0, 380], ...times(3, [3, 170], [4, 170], [3, 170], [5, 170])], [[3, 1500], [6, 130], [3, 900], [4, 170], [3, 170], [5, 170]]);
                },
            },

            // One look: the rings fill, orange and then red. And later: he has given the work away and drinks his coffee, and up there he sees who is at it and who is done
            look: {
                make(s) { s.he = one('.coffee', s.picture); s.marks = all('.mark', s.picture); s.says = s.marks.map((el) => one('b', el)); },
                lay(s) {
                    const low = reach('idle', true), small = notch.small.matches, gap = small ? 22 : 34;
                    s.el.style.setProperty('--reach', `${low + gap + s.marks[0].offsetHeight - (small ? 4 : 18)}px`);
                    const [w, h] = size(s), up = s.picture.offsetTop, x = middle(s), off = (small ? 52 : 134) * look.big, half = root.clientWidth / 2 - 10;
                    this.words(s, [say('Completed', '已完成'), say('Streaming', '生成中')]); // the longest, for their place
                    s.lines = s.marks.map((el, i) => {
                        const side = i ? 1 : -1, at = x + side * off, to = x + side * Math.min(off + (small ? 26 : 0), half - el.offsetWidth / 2);
                        put(el, { x: to, y: low + gap - up });
                        return wire(s.svg, curve([[to, low + gap - 3 - up], [mix(to, at, 0.4), low + gap * 0.55 - up], [at, low + 6 - up]]));
                    });
                    const u = Math.min(h / 520, w / 380, most()), floor = h - 5;
                    stand(s.he, 'coffee', w / 2 + 28 * u, floor, u);
                    ground(s, floor);
                },
                words(s, what) { s.says.forEach((el, i) => { el.textContent = what[i]; }); },
                play(s, beat) {
                    const seen = [[3, 1300], [0, 1100], [1, 500], [2, 900], [0, 700], [1, 500], [3, 1800], [4, 140]], sips = [[0, 520], [1, 520], [0, 520], [2, 1100], [0, 620], [1, 520]];
                    begin(s, beat ? 'idle' : 'bare', { big: true });
                    if (!beat) {
                        let far = 0;
                        const fill = (t) => {
                            const used = [86, 46].map((v) => v * ease(t));
                            tell(s, { used: { codex: [used[0], 21], claude: [used[1], 42], gemini: [26, 54] } });
                            this.words(s, used.map((v) => `${Math.round(v)}%`));
                            if (used[0] >= 85 && !far) { far = 1; book(s, s.he, times(2, [5, 420], [6, 420]), seen); }
                        };
                        hide(s.marks);
                        book(s, s.he, [], [[0, 520], [1, 520]]);
                        after(s, 500, () => { fill(0); pose(s, 'idle', { big: true, keep: true }); });
                        after(s, 750, () => { s.lines.forEach((l) => { put(l, { for: '0.4s' }); l.classList.add('grown'); }); show(s.marks); });
                        after(s, 1000, () => { book(s, s.he, [[3, 6000]]); during(s, 2100, fill); });
                        return;
                    }
                    // Codex has a small job and Claude Code a big one
                    const WORDS = { thinking: ['Thinking', '思考中'], streaming: ['Streaming', '生成中'], completed: ['Completed', '已完成'] }, codex = { tool: 'codex', model: 'gpt-6.1-sol', state: 'thinking', since: 4, tokens: 1840 }, claude = { tool: 'claude', model: 'claude-sonnet-5-6', state: 'thinking', since: 2, tokens: 9200 };
                    const go = (...more) => { [codex, claude].forEach((c, i) => Object.assign(c, more[i])); tell(s, { used: { codex: [12, 24], claude: [46, 42], gemini: [26, 54] }, reset: { codex: [262, 3000], claude: [85, 5040], gemini: [225, 7560] }, sessions: [codex, claude] }); this.words(s, [codex, claude].map((c) => say(...WORDS[c.state]))); };
                    s.lines.forEach((l) => l.classList.add('grown')); show(s.marks);
                    book(s, s.he, [], sips);
                    if (calm.matches) { go({ state: 'completed', rate: 83 }, { state: 'streaming', rate: 48 }); return; }
                    go();
                    after(s, 1500, () => go({ state: 'streaming', rate: 76 }));
                    after(s, 2500, () => go({}, { state: 'streaming', rate: 41 }));
                    [[79, 46], [85, 52], [83, 48]].forEach(([a, b], i) => after(s, 3300 + i * 900, () => go({ rate: a, tokens: 3400 + i * 1900 }, { rate: b, tokens: 11800 + i * 2300 })));
                    after(s, 6000, () => { go({ state: 'completed' }); if (s === stage) notch.bump(); });
                    after(s, 6400, () => book(s, s.he, times(3, [7, 420], [8, 420]), [[3, 1200], ...sips]));
                    [50, 47, 49, 48].forEach((b, i) => after(s, 7000 + i * 1100, () => go({}, { rate: b })));
                },
            },

            // He points at it with a very long pointer, and it says when Codex is back. The clock runs ahead to that moment, and back again. Then he clicks
            point: {
                make(s) { s.he = one('.pointer', s.picture); s.pole = one('.pole', s.picture); s.mate = one('.codex', s.picture); s.clock = one('.clock', s.picture); },
                lay(s) {
                    room(s, 'hover');
                    const open = reach('open'), hover = reach('hover');
                    s.el.style.setProperty('--open', `${open.toFixed(1)}px`);
                    const [w, h] = size(s), up = s.picture.offsetTop, tall = upright.matches, small = notch.small.matches, x = middle(s), half = (notch.outline('hover', 2).w * look.ks.hover) / 2, floor = h - 5;
                    const left = innerHeight - open - (small ? s.texts[1].offsetHeight + 60 : 62); // what is left of the page below the panel and, on upright screens, its words
                    s.el.classList.toggle('alone', small && (!tall || left < 300)); // the panel has the page for itself
                    const u = tall ? Math.min(w / 610, (h - 60) / 700, s.el.matches('.alone') ? 9 : left / 590) : Math.min(0.8 * most(), w / 640, small ? (h - 70) / 600 : left / 590), pole = tall ? w - 12 : clamp(x + half * 0.62, 150 * u, w * 0.46);
                    const mate = tall ? w * 0.29 : mix(pole, w, 0.6), wide = clamp(Math.min(h - 610 * u, h * 0.19) - 8, 54, 138), top = floor - 465 * u;
                    stand(s.he, 'pointer', pole - 67.6 * u, floor, u);
                    stand(s.mate, 'codex', mate, floor, u);
                    put(s.pole, { x: pole, end: top + 2, thick: 10 * u, arrow: clamp(74 * u, 34, 58) });
                    const head = 0.36 * clamp(74 * u, 34, 58); // as much of the cursor is above the end of the pole
                    s.tips = { low: hover + clamp(h * 0.12, 26, 80) + head - up, hover: hover - 8 + head - up, open: open + 7 + head - up };
                    put(s.clock, { x: mate - wide / 2 + 6 * u, y: floor - 590 * u - wide - 6, wide });
                    ground(s, floor);
                },
                turn(s, passed) { // the clock and the notch at so many minutes after 11:33
                    one('.h', s.clock).style.rotate = `${346.5 + passed / 2}deg`; one('.m', s.clock).style.rotate = `${198 + passed * 6}deg`;
                    if (Math.round(passed) !== s.passed) { s.passed = Math.round(passed); tell(s, { passed: s.passed }); }
                },
                play(s, beat) {
                    const sleep = () => book(s, s.mate, [], [[11, 900], [12, 900]]), look = [[0, 2600], [1, 140], [0, 1700], [1, 140]];
                    begin(s, beat ? 'hover' : 'idle', { keep: beat && s.passed !== undefined });
                    s.passed = 0; this.turn(s, 0); sleep();
                    s.picture.classList.toggle('away', !!beat && s.el.matches('.alone'));
                    if (beat) {
                        hide(s.clock);
                        put(s.pole, { tip: s.tips.hover });
                        book(s, s.he, [[0, 380], [2, 220]], look);
                        tell(s, { sessions: [{ tool: 'claude', model: 'claude-sonnet-5-6', state: 'streaming', rate: 48, since: 36, tokens: 21100 }, { tool: 'gemini', model: 'gemini-3-pro', state: 'thinking', since: 3, tokens: 1280 }, { tool: 'codex', model: 'gpt-6.1-sol', state: 'completed', rate: 83, since: 42, tokens: 7350 }] });
                        after(s, 520, () => { pose(s, 'open', { keep: true }); put(s.pole, { tip: s.tips.open }); });
                        return;
                    }
                    put(s.pole, { tip: s.tips.low });
                    book(s, s.he, [[3, 700]], look);
                    after(s, 700, () => put(s.pole, { tip: s.tips.hover }));
                    after(s, 860, () => pose(s, 'hover', { keep: true }));
                    after(s, 1100, () => show(s.clock));
                    if (calm.matches) return;
                    after(s, 2600, () => during(s, 4400, (t) => this.turn(s, 144 * ease(t)), () => {
                        book(s, s.mate, [[13, 1100], ...times(3, [16, 220], [17, 220]), [14, 2600]]);
                        after(s, 3600, () => { sleep(); during(s, 1100, (t) => this.turn(s, 144 * (1 - ease(t)))); });
                    }));
                },
                gone(s) { s.passed = undefined; },
            },

            window: {
                make(s) { win.classList.add('in'); s.shot = one('.shot', s.picture); s.sums = one('.sums', s.picture); },
                lay(s) {
                    room(s, 'idle');
                    const [w, h] = size(s);
                    if (still.matches) { // the two sums that answer the question come out of it, so large that they can be read
                        const low = s.sums.offsetHeight, wide = Math.min(w, (h - low * 0.72) / 0.65), k = wide / 1380;
                        put(s.shot, { wide, y: Math.max(0, (h - wide * 0.65 - low * 0.72) / 2) });
                        put(s.sums, { fx: (861 - 690) * k, fy: -(wide * 0.65 + low * 0.22 - 482 * k), fk: String((640 * k) / s.sums.offsetWidth) }); // where they are in the picture
                    } else { put(win, { wide: upright.matches ? w : Math.min(w, h * 1.78) }); fit(); }
                },
                play(s) {
                    begin(s, 'idle');
                    if (still.matches) { hide(s.sums); show(s.shot); after(s, 1100, () => show(s.sums)); return; }
                    load(); after(s, 150, () => show(win));
                },
                gone() { awake = false; win.classList.remove('is-on'); },
            },

            // By day at the Mac, in the evening at the other computer. What was used flies into the same folder, and what both have seen counts once
            both: {
                make(s) { s.desks = all('.desks', s.picture); s.folder = one('.folder', s.picture); s.sky = [one('.sun', s.picture), one('.moon', s.picture)]; s.tally = all('.tally', s.picture); s.bar = one('.taskbar', s.picture); s.canvas = one('canvas', s.picture); s.pen = s.canvas.getContext('2d'); },
                lay(s) {
                    room(s, 'idle');
                    const [w, h] = size(s), tall = upright.matches, small = notch.small.matches, k = small && Math.min(w, innerHeight) < 600 ? 0.82 : 1.1, over = 44 * k + (small ? 12 : 18), name = s.tally[0].offsetHeight + 12 + over, dpr = Math.min(3, devicePixelRatio || 1), floor = h - name; // over: the names stand above the bar
                    const here = s.picture.getBoundingClientRect(), hold = s.el.querySelector('.hold').getBoundingClientRect();
                    put(s.bar, { x: (small ? 14 : 22) - here.left, y: here.bottom - hold.bottom + (small ? 10 : 20), k: String(k) });
                    const u = tall ? Math.min(w / 880, (h * 0.42) / 480) : Math.min((h - name) / 560, w / 1330, most()), v = tall ? Math.min(w / 420, (h * 0.34) / 210) : u * 1.05, x = tall ? [215 * u, w - 215 * u] : [w / 2 - Math.min(w * 0.35, 520 * u), w / 2 + Math.min(w * 0.35, 520 * u)];
                    const base = tall ? 210 * v + 34 : floor;
                    s.desks.forEach((el, i) => { stand(el, 'desks', x[i], floor, u); put(s.tally[i], { x: x[i], floor }); });
                    stand(s.folder, 'folder', w / 2, base, v);
                    put(s.tally[2], { x: w / 2, floor: base });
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
                    begin(s, 'idle');
                    const [MAC, PC, ALL] = [336, 84, 420], count = (...n) => s.tally.forEach((el, i) => { one('b', el).textContent = i < 2 ? n[i] : n[0] + n[1]; }), fly = 900;
                    const stream = (desk, many, ms, upto, done) => during(s, ms + fly, (t) => { // many sheets one after the other
                        const at = t * (ms + fly), all = Array.from({ length: many }, (_, i) => (at - (ms * i) / (many - 1)) / fly);
                        this.sheets(s, all.filter((k) => k > 0 && k < 1).map((k) => [desk, ease(k)]));
                        upto(all.filter((k) => k >= 1).length / many);
                    }, done);
                    hide(s.sky, s.bar); draw(s.folder, 0); this.sheets(s, []); count(0, 0);
                    if (calm.matches) { count(MAC, PC); draw(s.folder, 5); draw(s.desks[0], 0); draw(s.desks[1], 4); show(s.sky, s.bar); return; }
                    const types = (el, k) => book(s, el, [], [...times(5, [k, 200], [k + 1, 200]), [k, 500], [k + 2, 130]]);
                    types(s.desks[0], 0); draw(s.desks[1], 7);
                    after(s, 250, () => show(s.sky[0]));
                    after(s, 900, () => stream(0, 14, 2300, (k) => { count(Math.round((MAC - 1) * k), 0); draw(s.folder, Math.round(3 * k)); }, () => {
                        hide(s.sky[0]); book(s, s.desks[0], [[3, 1]]);
                        after(s, 350, () => pose(s, 'gone', { keep: true })); // the Mac is asleep, and the page is the screen of the other computer
                        after(s, 500, () => { show(s.sky[1]); types(s.desks[1], 4); });
                        after(s, 900, () => show(s.bar));
                        after(s, 1200, () => stream(1, 7, 1500, (k) => { count(MAC - 1, Math.round(PC * k)); draw(s.folder, 3 + Math.round(k)); }, () => {
                            after(s, 700, () => during(s, 1500, (t) => this.sheets(s, t < 1 ? [[0, ease(t), true], [1, ease(t), true]] : []), () => { count(MAC, PC); draw(s.folder, 5); s.tally[2].animate({ scale: [1, 1.24, 1] }, 420); }));
                        }));
                    }));
                },
            },

            // What it takes from a log, one entry after the other
            private: {
                make(s) { s.log = one('.log', s.picture); s.turn = 0; },
                lay(s) { room(s, 'idle'); s.log.innerHTML = entry(LOGS[s.turn % LOGS.length]); },
                gone(s) { document.querySelectorAll('.fly').forEach((el) => el.remove()); s.turn = 0; },
                play(s) { this.gone(s); begin(s, 'idle'); this.next(s); },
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
                        const from = el.getBoundingClientRect(), chip = Object.assign(document.createElement('i'), { className: 'fly', textContent: el.dataset.fly || el.textContent });
                        document.body.append(chip);
                        const [x, y] = [from.left - 9, from.top - 3], [dx, dy] = [goal[0] - chip.offsetWidth / 2 - x, goal[1] - chip.offsetHeight / 2 - y];
                        Object.assign(chip.style, { left: `${x}px`, top: `${y}px` });
                        chip.animate([{ transform: 'none', easing: 'cubic-bezier(0.3, 0, 0.7, 1)' }, { transform: `translate(${dx * 0.55}px, ${dy * 0.62}px) scale(0.95)`, offset: 0.6, easing: 'cubic-bezier(0.4, 0, 1, 1)' }, { transform: `translate(${dx}px, ${dy}px) scale(0.2)` }], { duration: 820, delay: i * 110, fill: 'both' }).finished.then(() => chip.remove(), () => chip.remove());
                    });
                },
            },

            // A reset for everybody is announced for eight o'clock. He turns off the light and sleeps, the dial counts on in the dark, and when it is through it is morning
            reset: {
                make(s) {
                    s.lamp = one('.lamp', s.picture); s.he = one('.bed', s.picture); s.dial = one('.notice', s.picture); s.says = ['small', 'b'].map((what) => one(what, s.dial));
                    one('svg', s.dial).innerHTML = Array.from({ length: 72 }, (_, i) => `<line x1="120" y1="25" x2="120" y2="9" transform="rotate(${i * 5} 120 120)"/>`).join('');
                    s.ticks = all('line', s.dial);
                },
                lay(s) {
                    room(s, 'idle');
                    const [w, h] = size(s), small = notch.small.matches, u = Math.min(h / 768, w / (small ? 700 : 730), 0.92 * most()), floor = h - 5, x = w / 2 - 350 * u, bed = x + 312 * u, wide = 330 * u;
                    put(s.lamp, { x, y: floor - 752 * u, wide: 360 * u, high: 760 * u });
                    stand(s.he, 'bed', bed, floor, u);
                    put(s.dial, { x: bed + 226 * u - wide / 2, y: floor - 700 * u, wide, high: wide });
                    wire(s.svg, [[x + 250 * u, floor - 606 * u], [x + 250 * u, floor - 454 * u]], '', false);
                    ground(s, floor);
                },
                turn(s, sec) { // so many seconds are left
                    const lit = sec ? Math.max(1, Math.round((sec / 82080) * 72)) : 72, two = (n) => String(Math.floor(n)).padStart(2, '0');
                    s.dial.classList.toggle('done', !sec);
                    s.ticks.forEach((l, i) => { l.setAttribute('class', i >= lit ? '' : sec && i === lit - 1 ? 'lit tip' : 'lit'); l.style.setProperty('--a', sec ? (0.42 + (0.58 * (i + 1)) / lit).toFixed(2) : 1); });
                    s.says[0].textContent = sec ? say('Until deadline', '距预告截止') : say('At 8:00 am', '早上 8 点');
                    s.says[1].textContent = sec ? [sec / 3600, (sec / 60) % 60, sec % 60].map(two).join(':') : say('Reset complete', '已经重置');
                    const passed = Math.floor(1227 - sec / 60); // it is 23:12 when he goes to bed
                    if (passed !== s.passed) { s.passed = passed; tell(s, { passed, used: { codex: sec ? [71, 64] : [0, 0], claude: sec ? [33, 55] : [0, 55], gemini: [12, 58] }, reset: { codex: sec ? [1300, 2600] : [1527, 11300], claude: [1400, 5040], gemini: [1450, 7560] } }); }
                },
                play(s) {
                    const LEFT = 8 * 3600 + 47 * 60 + 12, wake = () => { s.lamp.classList.add('off'); book(s, s.he, times(3, [7, 520], [8, 520]), [[9, 2400], [10, 140]]); };
                    begin(s, 'idle');
                    s.passed = undefined; s.lamp.classList.remove('off');
                    if (calm.matches) { this.turn(s, 0); wake(); return; }
                    this.turn(s, LEFT);
                    [1, 2].forEach((n) => after(s, n * 1000, () => this.turn(s, LEFT - n)));
                    book(s, s.he, [[4, 1000], [0, 420], [1, 300], [2, 120], [3, 420], [2, 160], [4, 700]], [[5, 900], [6, 900]]);
                    after(s, 1960, () => dark(s));
                    after(s, 3900, () => during(s, 5200, (t) => this.turn(s, Math.round((LEFT - 3) * (1 - ease(t)))), () => {
                        if (s !== stage) return;
                        night(false); notch.bump(); wake();
                        s.dial.animate({ scale: [1, 1.08, 1] }, { duration: 520, easing: 'ease-out' });
                    }));
                },
                gone(s) { if (s === stage) night(false); },
            },

            // The next job, and it is the other way round
            end: {
                ...crew,
                lay(s) { room(s, 'hover'); crew.lay(s, 'claude'); },
                play(s) {
                    begin(s, 'bare');
                    // It is the next morning, 10:21: Codex has everything back, and Claude Code has done the work
                    tell(s, { passed: 1368, used: { codex: [6, 3], claude: [91, 58], gemini: [4, 59] }, reset: { codex: [1560, 11300], claude: [1451, 5040], gemini: [1590, 7560] }, seen: { codex: [[0, 0, 1, 1, 3, 4, 4, 6], [0, 0, 1, 1, 2, 2, 2, 3]], claude: [[38, 46, 55, 63, 72, 80, 86, 91], [50, 51, 52, 53, 54, 56, 57, 58]], gemini: [[0, 0, 1, 2, 2, 3, 4, 4], [58, 58, 58, 58, 59, 59, 59, 59]] }, sums: { codex: [[46500, 0.06], [4748400, 7.15], [16497200, 23.78]], claude: [[810200, 1.97], [6068600, 14.5], [18399700, 43.64]], zcode: [[0, 0], [2931400, 4.11], [9539000, 13.43]] }, all: [856700, 2.03] });
                    crew.play.call(this, s, { tired: 'claude', fresh: 'codex', wait: 1600 });
                },
            },
        };

        // Whoever turns round before a scene is out of sight comes back to one that has played: it begins again, so that the notch belongs to it
        let queued = false;
        addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => {
            queued = false;
            const on = wsStops.paged && wsStops.turn(), s = scenes.find((c) => { if (on) return on.of === c.name; const b = c.el.getBoundingClientRect(); return b.top <= innerHeight * 0.4 && b.bottom >= innerHeight * 0.6; });
            if (s && stage && s !== stage && s.beat >= 0) { stop(s); plan[s.name].play(s, s.beat); }
        }); }, { passive: true, capture: true });
        return plan;
    });
    notch.hear((to, route) => { // “Dashboard” in the panel, or something else of the window
        if (to !== 'window') return;
        asked = route; frame?.contentWindow.argusGo?.(route);
        wsStops.to(scenes.find((s) => s.name === 'window').rests[0]);
    });
})();
