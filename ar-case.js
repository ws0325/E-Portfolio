// The case below the opening of the library page: who it is for, where it goes wrong, the drafts, the tests, the result.
// Every scene stays in place for a while (.hold is sticky). As soon as it is there its picture plays by itself to the end, so nothing
// ever stops halfway; a scene with several beats (data-beats) goes on to the next one with the scrolling. The texts are in ar-library.html,
// the figures come from design/figures.js (--n says which drawing), the sheets of the paper prototype are photos of the real ones.
(() => {
    const root = document.documentElement;
    const all = (what, el = document) => [...el.querySelectorAll(what)], one = (what, el = document) => el.querySelector(what);
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), upright = matchMedia('(max-width: 860px) and (orientation: portrait)');
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t);
    const K = '#161412', O = '#ff8552', W = '#ffffff', G = '#dcd7cf', SHADE = '#ebe6de';
    root.classList.add('told');

    // ---- Lines by hand: the same wobble as everywhere on the page
    const shake = ([x, y]) => [x + 0.9 * Math.sin(y * 0.05 + x * 0.021 + 1.7) + 0.5 * Math.sin(y * 0.113 + 2), y + 0.9 * Math.sin(x * 0.047 + y * 0.017 + 0.4) + 0.5 * Math.sin(x * 0.131)];
    const dense = (points) => points.flatMap((b, i) => {
        if (!i) return [b];
        const a = points[i - 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14));
        return Array.from({ length: n }, (_, k) => [mix(a[0], b[0], (k + 1) / n), mix(a[1], b[1], (k + 1) / n)]);
    });
    const curve = (points) => points.slice(1).flatMap((c, i) => { // goes smoothly through all points
        const b = points[i], a = points[i - 1] || b, d = points[i + 2] || c;
        return Array.from({ length: 16 }, (_, k) => {
            const t = (k + (i ? 1 : 0)) / (i ? 16 : 15);
            return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3));
        });
    });
    const corners = (points, r) => points.flatMap((p, i) => { // straight, with round corners
        if (!i || i === points.length - 1) return [p];
        const to = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, l / 2) / l; return [mix(p[0], q[0], k), mix(p[1], q[1], k)]; };
        const a = to(points[i - 1]), b = to(points[i + 1]);
        return Array.from({ length: 7 }, (_, k) => { const t = k / 6; return [0, 1].map((j) => mix(mix(a[j], p[j], t), mix(p[j], b[j], t), t)); });
    });
    const wire = (svg, points, cls = '', grow = true) => {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', `M${dense(points).map((q) => shake(q).map((v) => v.toFixed(1)).join(' ')).join('L')}`);
        if (grow) p.setAttribute('pathLength', 1);
        p.setAttribute('class', `${cls}${grow ? ' grow' : ''}`);
        svg.append(p);
        return p;
    };
    const way = (svg, points, cls = '') => [wire(svg, points, `edge ${cls}`), wire(svg, points, `way ${cls}`)]; // the orange line

    // ---- The scenes and their clock
    const scenes = all('.scene').map((el) => {
        const picture = one('.picture', el), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'wires'); svg.setAttribute('aria-hidden', 'true');
        picture.prepend(svg);
        return { el, picture, svg, name: el.dataset.scene, texts: all('.words', el), timers: new Set(), beat: -1, run: 0 };
    });
    const after = (s, ms, fn) => {
        if (calm.matches) return fn();
        const t = setTimeout(() => { s.timers.delete(t); fn(); }, ms);
        s.timers.add(t);
    };
    const during = (s, ms, fn, done = () => {}) => { // fn gets 0 to 1
        if (calm.matches) { fn(1); return done(); }
        const run = s.run, start = performance.now();
        const step = (t) => { if (s.run !== run) return; const k = clamp((t - start) / ms); fn(k); if (k < 1) requestAnimationFrame(step); else done(); };
        requestAnimationFrame(step);
    };
    const live = (s, el, list) => { // a flip book: [drawing, milliseconds]
        const run = s.run;
        let i = 0;
        const next = () => { if (s.run !== run || !el.isConnected) return; const [n, ms] = list[i++ % list.length]; el.style.setProperty('--n', n); if (!calm.matches && list.length > 1) after(s, ms, next); };
        next();
    };
    const stop = (s) => { s.timers.forEach(clearTimeout); s.timers.clear(); s.run++; };
    const show = (...els) => els.flat().forEach((el) => el.classList.add('here')), hide = (...els) => els.flat().forEach((el) => el.classList.remove('here'));
    const row = (s, els, from, step) => els.forEach((el, i) => after(s, from + i * step, () => show(el)));
    const film = (s, name, n = 0) => { const el = document.createElement('i'); el.className = `film ${name}`; el.style.setProperty('--n', n); s.picture.append(el); return el; };
    const put = (el, vars) => { for (const [k, v] of Object.entries(vars)) el.style.setProperty(`--${k}`, typeof v === 'number' ? `${v.toFixed(1)}px` : v); };
    const size = (s) => [s.picture.clientWidth, s.picture.clientHeight];
    const box = (s, el) => { // where something is in the picture, without what moves it
        let x = 0, y = 0, at = el;
        while (at && at !== s.picture) { x += at.offsetLeft; y += at.offsetTop; at = at.offsetParent; }
        return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    };
    const EMMA = { calm: [[0, 1700], [1, 130], [0, 900], [2, 900], [1, 130]], lost: [[0, 1100], [1, 130], [2, 800], [3, 210], [4, 210], [3, 210], [4, 210], [2, 600]], glad: [[5, 420], [6, 420], [5, 420], [6, 420], [5, 1300], [7, 130]] };

    // Each scene: make (once), lay (whenever the size or the language changes), play (when a beat begins)
    const plan = {
        asked: {
            make(s) { s.people = all('.film', s.picture); s.said = all('li > :not(.film)', s.picture); [...s.people, ...s.said].forEach((el) => el.classList.add('in')); },
            lay(s) {
                const [w] = size(s), gutter = (s.el.clientWidth - w) / 2;
                const lines = [...new Set(s.people.map((el) => { const b = box(s, el); return Math.round(b.y + b.h * 0.972); }))];
                s.lines = lines.map((y) => wire(s.svg, [[upright.matches ? 0 : -gutter, y], [upright.matches ? w : w + gutter, y]]));
            },
            play(s) {
                s.lines.forEach((l) => l.classList.add('grown'));
                s.people.forEach((el, i) => { after(s, 250 + i * 420, () => show(el)); live(s, el, [[i * 2, 1500 + i * 260], [i * 2 + 1, 1000]]); });
                all('li', s.picture).forEach((li, i) => after(s, 480 + i * 420, () => show(all('.in', li))));
            },
        },
        persona: {
            make(s) { s.emma = one('.film', s.picture); s.notes = all('.note', s.picture); [s.emma, ...s.notes].forEach((el) => el.classList.add('in')); },
            lay(s) {
                const e = box(s, s.emma), k = e.w / 330, tall = upright.matches;
                // Her head, the phone in her hand, her rucksack
                const ends = tall ? [[212, 96], [284, 214], [222, 300]] : [[80, 96], [284, 214], [62, 268]];
                s.lines = s.notes.map((note, i) => {
                    const h = box(s, one('h3', note)), left = !tall && i !== 1, from = [left ? h.x + h.w + 14 : h.x - 12, h.y + h.h / 2], to = [e.x + ends[i][0] * k, e.y + ends[i][1] * k];
                    const middle = [mix(from[0], to[0], 0.55), mix(from[1], to[1], 0.5) - (tall ? 5 : 16)];
                    const tip = [to[0] - from[0], to[1] - middle[1]], a = Math.atan2(to[1] - middle[1], to[0] - middle[0]), wing = (r) => [to[0] - 11 * Math.cos(a + r), to[1] - 11 * Math.sin(a + r)];
                    return Math.hypot(...tip) < 6 ? [] : [wire(s.svg, curve([from, middle, to])), wire(s.svg, [wing(0.55), to, wing(-0.55)])];
                });
            },
            play(s) {
                after(s, 150, () => show(s.emma));
                live(s, s.emma, EMMA.lost);
                s.notes.forEach((note, i) => {
                    after(s, 700 + i * 800, () => show(note));
                    s.lines[i].forEach((l, k) => { put(l, { for: k ? '0.2s' : '0.6s' }); after(s, 900 + i * 800 + k * 480, () => l.classList.add('grown')); });
                });
            },
        },
        journey: {
            make(s) {
                s.steps = all('li', s.picture).map((li, i) => { const face = one('.film', li); put(face, { n: String(i) }); face.classList.add('pop'); const words = all('b, span, q, em', li); words.forEach((el) => el.classList.add('in')); return { li, face, words }; });
                s.book = film(s, 'stops pop', 5);
            },
            lay(s) {
                const [w, h] = size(s), mood = [0, 0.46, 0.62, 1, 0.84], tall = upright.matches, gutter = (s.el.clientWidth - w) / 2;
                let at, end, face;
                if (tall) { // from top to bottom; the further left, the worse
                    const step = (h - 62) / 5;
                    face = Math.min(62, step * 0.8);
                    at = mood.map((m, i) => [34 + (1 - m) * 46, step * (i + 0.5)]);
                    end = [at[0][0] + 14, h - 30];
                } else {
                    face = clamp(h * 0.2, 54, 112);
                    const flat = h < 340, top = (flat ? 24 : 34) + face / 2, low = h - (flat ? 50 : 108) - face * 0.55;
                    at = mood.map((m, i) => [(w / 5) * (i + 0.5), mix(top, low, m)]);
                    end = [w - 34, top];
                }
                s.steps.forEach(({ li }, i) => put(li, { x: at[i][0], y: at[i][1], tx: 126, face }));
                s.down = wire(s.svg, curve(at), 'down');
                s.line = way(s.svg, tall ? [at[0], [at[0][0] + 14, at[0][1] + 40], end] : [at[0], end]);
                s.line.forEach((l) => put(l, { for: '1.3s' }));
                put(s.book, { x: end[0], y: end[1] });
                Object.assign(s.book.style, { left: `${end[0]}px`, top: `${end[1]}px`, width: `${tall ? 66 : clamp(face, 70, 100)}px`, translate: '-50% -50%' });
            },
            play(s, beat) {
                s.el.classList.toggle('solved', beat === 1);
                if (!beat) {
                    hide(s.book); s.line.forEach((l) => l.classList.remove('grown'));
                    after(s, 500, () => s.down.classList.add('grown'));
                    s.steps.forEach(({ face, words }, i) => { after(s, 300 + i * 640, () => show(face)); after(s, 460 + i * 640, () => show(words)); });
                } else {
                    s.down.classList.add('grown'); s.steps.forEach(({ face, words }) => show(face, words));
                    after(s, 450, () => s.line.forEach((l) => l.classList.add('grown')));
                    after(s, 1550, () => show(s.book));
                }
            },
        },
        flow: {
            make(s) {
                const li = all('li', s.picture);
                s.other = { li: li[3], icon: film(s, 'stops pop', 6) };
                s.stops = li.filter((el) => el !== li[3]).map((el, i) => ({ li: el, icon: film(s, 'stops pop', i) }));
                li.forEach((el) => el.classList.add('in'));
                s.walker = film(s, 'emma-walk'); s.emma = film(s, 'emma', 5); s.emma.classList.add('in');
            },
            lay(s) {
                const [w, h] = size(s), gutter = (s.el.clientWidth - w) / 2, gaps = [0, 1, 1, 1.9, 1, 1], tall = upright.matches;
                const place = (el, x, y, c) => Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${c}px`, translate: '-50% -50%' });
                let sum = 0;
                if (tall) {
                    const lane = 30, icon = 50, unit = (h - icon - 4) / 5.9;
                    const y = gaps.map((g) => icon / 2 + (sum += g) * unit), mid = (y[2] + y[3]) / 2, out = 92;
                    s.stops.forEach(({ li, icon: el }, i) => { place(el, lane, y[i], icon); put(li, { x: 72, y: y[i] }); });
                    place(s.other.icon, out, mid, 50); put(s.other.li, { x: out + 36, y: mid });
                    s.points = [[lane, y[0]], [lane, y[5]]];
                    s.round = way(s.svg, corners([[lane, y[2] + 26], [out, y[2] + 40], [out, y[3] - 40], [lane, y[3] - 26]], 22));
                    s.at = y.map((v) => (v - y[0]) / (y[5] - y[0]));
                    s.tall = Math.min(170, h * 0.36);
                    Object.assign(s.emma.style, { left: 'auto', right: '0px', top: `${h - s.tall}px`, height: `${s.tall}px` });
                } else {
                    const icon = clamp(h * 0.19, 50, 122), label = 64;
                    s.tall = Math.min(h * 0.46, 340);
                    const rest = h - s.tall - 20 - icon - 24 - label, line = s.tall + clamp(rest / 2, 0, 90), under = line + 20 + icon / 2, low = line + 20 + icon + 2;
                    const inset = Math.max(icon * 0.6, 62), unit = (w - 2 * inset) / 5.9, x = gaps.map((g) => inset + (sum += g) * unit), mid = (x[2] + x[3]) / 2, half = Math.min(unit * 0.62, 118);
                    s.stops.forEach(({ li, icon: el }, i) => { place(el, x[i], under + 6, icon); put(li, { x: x[i], y: line + 20 + icon + 16 }); });
                    place(s.other.icon, mid, under - 1, icon * 0.94); put(s.other.li, { x: mid, y: low + 14, room: 1.9 * unit - Math.max(96, unit * 0.62) });
                    s.points = [[-gutter - 10, line], [x[5], line]];
                    s.round = way(s.svg, corners([[mid - half - 26, line], [mid - half, line], [mid - half, low], [mid + half, low], [mid + half, line], [mid + half + 26, line]], 26));
                    s.at = x.map((v) => (v + gutter + 10) / (x[5] + gutter + 10));
                    Object.assign(s.emma.style, { left: `${x[5] - (s.tall * 330) / 490 * 0.55}px`, right: 'auto', top: `${line - s.tall * 0.97}px`, height: `${s.tall}px` });
                    Object.assign(s.walker.style, { left: '0px', top: `${line - s.tall * 0.958}px`, height: `${s.tall}px`, translate: '-50% 0' });
                }
                s.round.forEach((l) => put(l, { for: '1.2s' }));
                s.main = way(s.svg, s.points);
                s.main.forEach((l) => { l.style.transition = 'none'; });
                s.walker.style.display = tall ? 'none' : '';
            },
            play(s) {
                const [a, b] = s.points, whole = Math.hypot(b[0] - a[0], b[1] - a[1]), tall = upright.matches;
                hide(s.emma); s.walker.style.opacity = 1;
                after(s, 250, () => during(s, tall ? 2600 : 4600, (t) => {
                    s.main.forEach((l) => l.style.setProperty('stroke-dashoffset', 1 - t));
                    s.walker.style.left = `${mix(a[0], b[0], t)}px`;
                    s.walker.style.setProperty('--n', Math.floor((t * whole) / (s.tall * 0.13)) % 4);
                    s.stops.forEach(({ li, icon }, i) => { if (t >= s.at[i] - 0.01) show(li, icon); });
                }, () => {
                    s.walker.style.opacity = 0; show(s.emma); live(s, s.emma, EMMA.glad);
                    after(s, 500, () => s.round.forEach((l) => l.classList.add('grown')));
                    after(s, 1150, () => show(s.other.icon, s.other.li));
                }));
            },
        },
        paper: {
            make(s) {
                s.hints = all('.hint span', s.picture);
                // Where a tap goes on: Find a Book, the search field, the first result, GO NOW, OPEN AR CAM, the book
                s.pad = pad(one('.pad', s.picture), [[19, 24], [45, 9], [45, 33], [48, 59], [50, 80], [46, 48]], (i) => s.hints.forEach((el, k) => el.classList.toggle('here', k === i)));
                s.pad.el.addEventListener('click', () => { stop(s); s.pad.turn(); });
            },
            play(s) { const on = () => { s.pad.turn(); after(s, s.pad.last() ? 3200 : 2100, on); }; s.pad.reset(); if (!calm.matches) after(s, 2300, on); },
        },
        changes: {
            make(s) { s.items = all('li', s.picture); s.pads = s.items.map((li) => pad(one('.pad', li))); s.pads.forEach((p) => p.el.addEventListener('click', () => { stop(s); p.turn(); })); },
            play(s, beat) {
                if (upright.matches) s.items.forEach((li, i) => li.classList.toggle('here', i === beat));
                s.pads.forEach((p, i) => {
                    if (upright.matches && i !== beat) return;
                    p.reset();
                    const from = 1300 + (upright.matches ? 0 : i * 650);
                    for (let k = 1; k < p.count; k++) after(s, from + (k - 1) * 1700, p.turn);
                });
            },
        },
        tests: {
            make(s) {
                const d = one('.device', s.picture), q = (what) => one(what, d);
                Object.assign(s, { who: one('.film', s.picture), view: aisle(q('canvas')), card: q('.card'), turn: q('.turn'), guide: q('.guide'), steps: all('.guide p', d), far: q('.far'), done: q('.done'), buttons: all('.switch button', s.picture) });
                s.buttons.forEach((b, i) => b.addEventListener('click', () => { stop(s); s.state(i); }));
                s.state = (now) => {
                    const { beat } = s, person = [3, 6, 8][beat] * 3;
                    s.buttons.forEach((b, i) => { b.classList.toggle('here', i === now); b.setAttribute('aria-pressed', i === now); });
                    s.who.style.setProperty('--n', now ? person + 2 : person + 1);
                    hide(s.card, s.turn, s.guide, s.steps, s.far, s.done);
                    s.turn.classList.toggle('up', beat === 0 && !now);
                    if (beat || now) show(s.card);
                    if (beat !== 1 && !(beat === 2 && now)) show(s.turn);
                    s.view.draw({ line: beat === 1 ? 0 : 1 });
                    if (beat === 1 && now) { show(s.guide); row(s, s.steps, 250, 650); }
                    if (beat === 2 && now) {
                        show(s.far);
                        during(s, 4200, (t) => { s.view.draw({ line: 1, walk: soft(t) }); one('b', s.far).textContent = Math.round(12 * (1 - soft(t))); }, () => { hide(s.far); show(s.done); s.who.style.setProperty('--n', person); });
                    }
                };
            },
            lay(s) { s.view.size(); if (s.beat >= 0) s.view.draw({ line: s.beat === 1 ? 0 : 1 }); },
            play(s) { s.state(0); after(s, 2000, () => s.state(1)); },
        },
        result: {
            make(s) {
                s.scores = [72.5, 72.5, 77.5, 57.5, 60, 95, 42.5, 82.5, 67.5, 80]; // from the group's report, person by person
                s.ten = s.scores.map((_, i) => film(s, 'ten in', i * 3));
                s.tasks = all('.task', s.picture); s.mean = one('.mean', s.picture);
                s.ticks = [40, 50, 60, 70, 80, 90, 100].map((v) => { const el = document.createElement('p'); el.className = 'tick'; el.textContent = v; s.picture.append(el); return { v, el }; });
            },
            lay(s) {
                const [w, h] = size(s), gutter = (s.el.clientWidth - w) / 2, tall = upright.matches, base = h - 34, top = s.tasks[0].offsetHeight + 14;
                // First they stand in a row, or in two like in a group photo
                const wide = tall ? Math.min(w / 5.3, (base - top) / 3.15) : Math.min(w / 10.2, (base - top) / 2, 150), high = wide * 2, step = tall ? w / 5 : Math.min(w / 10, wide * 1.12);
                s.wide = wide;
                s.first = s.ten.map((_, i) => tall ? { x: step * ((i % 5) + (i < 5 ? 0.62 : 0.38)) - wide / 2 + (i < 5 ? -4 : 4), y: base - high * 0.97 - (i < 5 ? high * 0.52 : 0), z: i < 5 ? 1 : 2 } : { x: w / 2 + (i - 4.5) * step - wide / 2, y: base - high * 0.97, z: 1 });
                // Then on their score, on each other's shoulders where it gets narrow
                const side = tall ? 16 : wide * 0.5, x = (v) => mix(side, w - side, (v - 40) / 60);
                const order = s.scores.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), room = base - (tall ? 46 : 56);
                let scale = 1.15, levels;
                do {
                    scale -= 0.03; levels = [];
                    s.second = [];
                    for (const [v, i] of order) {
                        let l = 0;
                        while (levels[l] !== undefined && x(v) - levels[l] < wide * scale * 0.6) l++;
                        levels[l] = x(v);
                        s.second[i] = { x: x(v) - wide / 2, y: base - high * 0.97 - (high * 0.03) * (scale - 1) - l * high * scale * 0.6, z: 5 - l, s: scale };
                    }
                } while (high * scale * (0.6 * (levels.length - 1) + 0.94) > room && scale > 0.3);
                s.ticks.forEach(({ v, el }) => { put(el, { x: x(v) }); el.style.top = `${base + 9}px`; });
                s.line = way(s.svg, [[-gutter - 10, base], [w + gutter + 10, base]]);
                s.line.forEach((l) => put(l, { for: '1.4s' }));
                s.marks = s.ticks.map(({ v }) => wire(s.svg, [[x(v), base + 2], [x(v), base + 11]]));
                const m = x(70.75);
                put(s.mean, { x: m }); s.mean.style.top = `${tall ? 36 : 40}px`;
                s.marks.push(wire(s.svg, [[m, tall ? 42 : 48], [m, base - 5]]));
            },
            stand(s, places, pose) {
                s.ten.forEach((el, i) => { const p = places[i]; put(el, { w: s.wide, x: p.x, y: p.y, wait: `${(i % 5) * 0.06}s`, n: String(i * 3 + pose) }); el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.s || 1})`; el.style.transformOrigin = '50% 97%'; el.style.zIndex = p.z; });
            },
            play(s, beat) {
                s.line.forEach((l) => l.classList.add('grown'));
                if (!beat) {
                    hide(s.ticks.map((t) => t.el), s.mean, s.tasks); s.marks.forEach((l) => l.classList.remove('grown'));
                    plan.result.stand(s, s.first, 0);
                    row(s, s.ten, 300, 110);
                    after(s, 1500, () => show(s.tasks[0]));
                    after(s, 3100, () => { show(s.tasks[1]); s.ten.forEach((el, i) => after(s, i * 90, () => el.style.setProperty('--n', i * 3 + 1))); });
                } else {
                    hide(s.tasks); show(s.ten);
                    plan.result.stand(s, s.second, 2);
                    after(s, 900, () => { show(s.ticks.map((t) => t.el), s.mean); s.marks.forEach((l) => l.classList.add('grown')); });
                }
            },
        },
        screens: {
            make(s) {
                s.pages = Object.fromEntries(all('.screen', s.picture).map((el) => [el.dataset.name, el]));
                s.ar = aisle(one('canvas', s.pages.ar)); s.found = aisle(one('canvas', s.pages.found));
                s.book = '1';
                // What to tap first on every page: a ring shows it
                for (const [page, what] of [['home', '.search'], ['list', '.out i'], ['loan', '.book[data-to]'], ['book', '.go'], ['map', '.go'], ['ar', '.go'], ['found', '.go']]) (one(what, s.pages[page]).closest('button') || one(what, s.pages[page])).classList.add('next');
                s.go = (name) => {
                    stop(s);
                    s.page = name;
                    for (const [n, el] of Object.entries(s.pages)) { el.classList.toggle('here', n === name); el.inert = n !== name; }
                    if (name === 'ar') {
                        const far = one('.far', s.pages.ar), done = one('.done', s.pages.ar), steps = all('.step span', s.pages.ar);
                        hide(far, done, steps); one('b', far).textContent = 18;
                        s.ar.draw({ line: 0 });
                        after(s, 250, () => show(steps[0]));
                        during(s, 1500, (t) => s.ar.draw({ line: 0, yaw: Math.sin(t * Math.PI * 2) * 0.3 }), () => {
                            hide(steps[0]); show(steps[1]);
                            during(s, 800, (t) => s.ar.draw({ line: soft(t) }), () => after(s, 500, () => {
                                hide(steps[1]); show(far);
                                during(s, 4600, (t) => { s.ar.draw({ line: 1, walk: soft(t) }); one('b', far).textContent = Math.round(18 * (1 - soft(t))); }, () => { hide(far); show(done); });
                            }));
                        });
                    }
                    if (name === 'found') s.found.draw({ line: 1, walk: 1.12 });
                };
                s.picture.addEventListener('click', (e) => {
                    const b = e.target.closest('[data-to]');
                    if (!b) return;
                    if (b.dataset.book) { s.book = b.dataset.book; s.entitle(); }
                    s.go(b.dataset.to);
                });
                s.entitle = () => { const from = one(`.book[data-book="${s.book}"] b`, s.picture); all('.title', s.picture).forEach((el) => { el.innerHTML = from.innerHTML; }); };
            },
            lay(s) {
                s.entitle(); s.ar.size(); s.found.size();
                // The map of floor 3: shelves, the lift, the line to the book
                const map = one('.plan', s.picture), w = map.clientWidth, h = map.clientHeight;
                map.replaceChildren();
                map.setAttribute('viewBox', `0 0 ${w} ${h}`);
                map.classList.add('wires'); map.style.position = 'static';
                const shelf = (x, y, a, b) => wire(map, [[x, y], [x + a, y], [x + a, y + b], [x, y + b], [x, y]], '', false);
                shelf(3, 3, w - 6, h - 6);
                const u = w / 10, v = h / 10;
                for (const [x, y] of [[1, 1.1], [1, 3], [1, 4.9], [5.9, 1.1], [5.9, 3], [5.9, 4.9]]) shelf(x * u, y * v, 3 * u, 1.05 * v);
                shelf(1 * u, 7.3 * v, 1.9 * u, 1.7 * v); wire(map, [[1.95 * u, 7.3 * v], [1.95 * u, 9 * v]], '', false);
                const line = corners([[2.9 * u, 8.2 * v], [5 * u, 8.2 * v], [5 * u, 3.52 * v], [5.9 * u, 3.52 * v]], 10);
                wire(map, line, 'edge', false); wire(map, line, 'way', false);
                const book = shelf(5.9 * u, 3.15 * v, 0.55 * u, 0.75 * v); book.style.fill = O;
                if (s.page === 'found') s.found.draw({ line: 1, walk: 1.12 });
                else if (s.page === 'ar') s.ar.draw({ line: 1, walk: one('.done.here', s.pages.ar) ? 1 : 0 });
            },
            play(s) { s.go(s.page || 'home'); },
        },
        last: {
            make(s) { s.walker = one('.film', s.picture); s.emma = film(s, 'emma', 5); },
            lay(s) {
                const [w, h] = size(s), gutter = (s.el.clientWidth - w) / 2, y = h - parseFloat(getComputedStyle(s.walker).bottom) - 2;
                s.line = way(s.svg, [[-gutter - 10, y], [w + gutter + 10, y]]);
                s.line.forEach((l) => put(l, { for: '2.2s' }));
                s.from = -gutter - s.walker.offsetWidth; s.to = w * (upright.matches ? 0.5 : 0.72) - s.walker.offsetWidth / 2; s.high = s.walker.offsetHeight;
                for (const el of [s.walker, s.emma]) el.style.marginBottom = `${-0.035 * s.high}px`;
                put(s.emma, { x: s.to });
            },
            play(s) {
                s.line.forEach((l) => l.classList.add('grown'));
                s.emma.style.opacity = 0; s.walker.style.opacity = 1;
                during(s, 900 + (s.to - s.from) * 3.4, (t) => {
                    put(s.walker, { x: mix(s.from, s.to, t), n: String(Math.floor((t * (s.to - s.from)) / (s.high * 0.13)) % 4) });
                }, () => { s.walker.style.opacity = 0; s.emma.style.opacity = 1; live(s, s.emma, EMMA.glad); });
            },
        },
    };

    // ---- A pad of paper in a cardboard phone: the sheet on top goes over, below it is the next one
    const pad = (el, spots, changed = () => {}) => {
        const names = el.dataset.sheets.split(' ');
        const sheets = names.map((name, i) => { const img = new Image(420, 860); img.loading = 'lazy'; img.decoding = 'async'; img.alt = ''; img.src = `images/ar-library/${name}.webp`; img.style.zIndex = names.length - i; el.append(img); return img; });
        const rings = (spots || []).map(([x, y]) => { const r = document.createElement('span'); r.className = 'ring'; Object.assign(r.style, { left: `${5.2 + x * 0.896}%`, top: `${6.6 + y * 0.898}%`, zIndex: 20 }); el.append(r); return r; });
        let i = 0;
        const set = () => { sheets.forEach((img, k) => img.classList.toggle('over', k < i)); rings.forEach((r, k) => r.classList.toggle('here', k === i)); changed(i); };
        set();
        return { el, count: names.length, last: () => i === names.length - 1, turn: () => { i = (i + 1) % names.length; set(); }, reset: () => { i = 0; set(); } };
    };

    // ---- What the camera sees: an aisle between two rows of shelves, the line on the floor and the book it leads to.
    // Everything lies in a room: x to the right, y down, z ahead; the eye is at 0 0 0. walk: how far she has gone (1 is there)
    const aisle = (canvas) => {
        const ctx = canvas.getContext('2d');
        let seed = 11;
        const random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
        const LONG = 1.5, GAP = 0.6, TOP = -1.02, FLOOR = 0.98, ROWS = 5, GOAL = 3, names = ['LB', 'NA', 'PN', 'QA 76', 'QH', 'TK'];
        const start = (i) => 0.25 + i * (LONG + GAP), target = start(GOAL) + LONG * 0.5, tall = (FLOOR - TOP) / ROWS;
        const books = Array.from({ length: 12 }, () => Array.from({ length: ROWS }, () => { const list = []; for (let z = 0.05; z < LONG - 0.12;) { const d = 0.055 + random() * 0.06; list.push([z, z + d, tall * (0.58 + random() * 0.28), random()]); z += d + (random() > 0.93 ? 0.09 : 0.004); } return list; }));
        let w = 0, h = 0;
        const size = () => { const k = Math.min(devicePixelRatio || 1, 2); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); ctx.setTransform(k, 0, 0, k, 0, 0); };
        const draw = ({ line = 1, walk = 0, yaw = 0 }) => {
            if (!w) size();
            if (!w) return;
            const turn = yaw + soft(clamp((walk - 0.62) / 0.38)) * 0.72, at = (target - 1.15) * Math.min(1, walk) + Math.max(0, walk - 1) * 1.6, [cos, sin] = [Math.cos(turn), Math.sin(turn)], f = Math.max(w * 0.98, h * 0.5), eye = h * 0.45;
            const near = (x, z) => Math.max(z, at + (0.32 - x * sin) / cos); // not behind the eye
            const p = (x, y, z) => { const a = z - at, d = x * sin + a * cos; return [w / 2 + (f * (x * cos - a * sin)) / d, eye + (f * y) / d]; };
            const quad = (points, fill, width) => { ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (width) { ctx.lineWidth = width; ctx.stroke(); } };
            ctx.clearRect(0, 0, w, h);
            ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = K;
            const back = start(6) + 0.3;
            quad([p(-3, -1.7, back), p(3, -1.7, back), p(3, FLOOR, back), p(-3, FLOOR, back)], '#f4f1ec', 1.6);
            // The line lies on the floor, so the shelves come after it
            if (line > 0) {
                const from = near(0, at), to = mix(from, target, clamp(line * 1.25)), side = mix(0.075, 1, clamp(line * 5 - 4)), t = 0.075;
                const strip = side > 0.08 ? [[-t, from], [-t, to + t], [side, to + t], [side, to - t], [t, to - t], [t, from]] : [[-t, from], [-t, to], [t, to], [t, from]];
                if (to > from) quad(strip.map(([x, z]) => p(x, FLOOR, z)), O, 3);
            }
            for (let i = 5; i >= 0; i--) for (const side of [-1, 1]) {
                const z0 = near(side, start(i)), z1 = start(i) + LONG;
                if (z1 - z0 < 0.05) continue;
                const thin = clamp(1.9 / Math.max(0.6, z0 - at), 0.5, 1.8);
                quad([p(side, TOP, z0), p(side, TOP, z1), p(side, FLOOR, z1), p(side, FLOOR, z0)], SHADE, thin * 1.2);
                for (let r = 0; r < ROWS; r++) {
                    const y = TOP + tall * (r + 1) - 0.03;
                    for (const [a, b, high, kind] of books[i * 2 + (side > 0 ? 1 : 0)][r]) {
                        const za = start(i) + a, zb = start(i) + b;
                        if (za < z0) continue;
                        const goal = side > 0 && i === GOAL && r === 2 && za <= target && zb + 0.004 > target;
                        quad([p(side, y - high, za), p(side, y - high, zb), p(side, y, zb), p(side, y, za)], goal ? O : kind < 0.1 ? K : kind < 0.3 ? G : W, thin * 0.7);
                    }
                    quad([p(side, y, z0), p(side, y, z1)], null, thin);
                }
                if (start(i) >= z0) {
                    quad([p(side, TOP, z0), p(side * 1.8, TOP, z0), p(side * 1.8, FLOOR, z0), p(side, FLOOR, z0)], W, thin * 1.3);
                    const [x, y] = p(side * 1.4, -0.5, z0), s = f / (z0 - at);
                    if (s < f * 0.9) { ctx.fillStyle = K; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 ${s * 0.17}px "Hanken Grotesk", sans-serif`; ctx.fillText(names[i], x, y); }
                }
            }
            // The ring around the book, as soon as she is near
            if (walk > 0.75) {
                const y = TOP + tall * 3 - 0.03, list = books[GOAL * 2 + 1][2], [a, b, high] = list.find(([a, b]) => a <= LONG / 2 && b + 0.004 > LONG / 2), m = 0.055, z = start(GOAL);
                ctx.strokeStyle = O; quad([p(1, y - high - m, z + a - m), p(1, y - high - m, z + b + m), p(1, y + m * 0.6, z + b + m), p(1, y + m * 0.6, z + a - m)], null, 5); ctx.strokeStyle = K;
            }
        };
        return { size, draw };
    };

    // ---- From scrolling to scenes and beats
    const beats = (s) => +(upright.matches && s.el.dataset.tall || s.el.dataset.beats || 1);
    const lay = () => {
        for (const s of scenes) {
            stop(s);
            const n = beats(s);
            s.el.style.setProperty('--long', n > 1 ? n * 85 : 45);
            s.svg.replaceChildren();
            plan[s.name].lay?.(s);
            if (s.beat >= 0) { s.beat = Math.min(s.beat, n - 1); plan[s.name].play(s, s.beat); }
        }
        look();
    };
    const look = () => {
        const vh = innerHeight;
        for (const s of scenes) {
            const b = s.el.getBoundingClientRect(), n = beats(s);
            if (b.bottom < 0 || b.top > vh) { // gone: next time it plays again
                if (s.beat >= 0) { stop(s); s.beat = -1; s.el.classList.remove('on'); all('.here, .grown', s.picture).forEach((el) => { if (!el.closest('.screens, .hint, .pad')) el.classList.remove('here', 'grown'); }); s.texts.forEach((t) => t.classList.remove('now')); }
                continue;
            }
            if (s.beat < 0 && (b.top > vh * 0.55 || b.bottom < vh * 0.45)) continue;
            const beat = Math.min(n - 1, Math.floor(clamp(-b.top / (b.height - vh)) * n));
            if (beat === s.beat) continue;
            stop(s);
            s.beat = beat;
            s.el.classList.add('on');
            s.texts.forEach((t, i) => t.classList.toggle('now', i === Math.min(beat, s.texts.length - 1)));
            plan[s.name].play(s, beat);
        }
    };
    for (const s of scenes) plan[s.name].make(s);
    let queued = false, wide = innerWidth, wait;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; look(); }); } }, { passive: true });
    addEventListener('resize', () => { if (matchMedia('(pointer: coarse)').matches && innerWidth === wide) return; wide = innerWidth; clearTimeout(wait); wait = setTimeout(lay, 120); });
    document.addEventListener('ws:language', lay);
    document.fonts?.ready.then(lay);
    lay();
})();
