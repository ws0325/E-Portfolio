// The case of the library page: what it is, then (below the opening, ar-library.js) all of it, told from the start to the looking back: what it is, the process, interviews, persona, journey, ideas, drafts,
// tests, the finished app, the result.
// Every scene stays in place for a while (.hold is sticky). As soon as it is there its picture plays by itself to the end, so nothing
// ever stops halfway; a scene with several beats (data-beats) goes on to the next one with the scrolling. The texts are in ar-library.html,
// the figures come from design/figures.js (--n says which drawing), the sketches, the paper sheets and all the screens are the group's own (images/ar-library).
(() => {
    const root = document.documentElement;
    const all = (what, el = document) => [...el.querySelectorAll(what)], one = (what, el = document) => el.querySelector(what);
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), upright = matchMedia('(max-width: 860px) and (orientation: portrait)');
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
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
    const top = (s) => { const svg = s.svg.cloneNode(false); s.picture.append(svg); return svg; }; // lines that lie on the pictures
    const loop = (x, y, w, h) => Array.from({ length: 47 }, (_, i) => { const a = -2.2 + (i / 44) * Math.PI * 2, r = 1 + (i / 46) * 0.05; return [x + Math.cos(a) * w * 0.5 * r, y + Math.sin(a) * h * 0.5 * r]; });
    const shot = (name, from = 'app') => { const img = new Image(402, 874); img.loading = 'lazy'; img.decoding = 'async'; img.alt = ''; img.src = `images/ar-library/${from}/${name}.webp`; return img; };
    const phone = (...pictures) => { const el = document.createElement('span'); el.className = 'phone'; el.append(...pictures); return el; };
    const TALL = 402 / 874; // the shape of the screens
    const EMMA = { calm: [[0, 1700], [1, 130], [0, 900], [2, 900], [1, 130]], lost: [[0, 1100], [1, 130], [2, 800], [3, 210], [4, 210], [3, 210], [4, 210], [2, 600]], glad: [[5, 420], [6, 420], [5, 420], [6, 420], [5, 1300], [7, 130]] };

    // Each scene: make (once), lay (whenever the size or the language changes), play (when a beat begins)
    const plan = {
        brief: {
            make(s) { const p = one('p', s.picture); s.phones = p.dataset.screens.split(' ').map((n) => { const img = shot(n); img.loading = 'eager'; return phone(img); }); s.phones.forEach((el) => el.classList.add('in')); p.append(...s.phones); },
            lay(s) {
                const [w, h] = size(s), gutter = (s.el.clientWidth - w) / 2, from = s.picture.getBoundingClientRect().left - s.el.getBoundingClientRect().left, y = h * 0.66;
                put(s.picture, { cell: Math.min(w / 2.62, h * 0.9 * TALL, 310) });
                s.line = way(s.svg, [[upright.matches ? -gutter - 10 : -s.el.clientWidth * 0.02, y], [s.el.clientWidth - from + 10, y]]);
                s.line.forEach((l) => put(l, { for: '1.6s' }));
            },
            play(s) { s.line.forEach((l) => l.classList.add('grown')); row(s, [s.phones[1], s.phones[0], s.phones[2]], 250, 260); },
        },
        process: { // the four walk past the five steps; after the paper and after the grey version the line goes round once
            make(s) {
                s.stops = all('li', s.picture); s.again = all('.again', s.picture); s.icons = s.stops.map((li) => one('.film', li));
                s.icons.forEach((el, i) => el.style.setProperty('--n', i)); [...s.stops, ...s.again].forEach((el) => el.classList.add('in'));
                s.team = film(s, 'team-walk', 4);
            },
            lay(s) {
                const [w, h] = size(s), gutter = (s.el.clientWidth - w) / 2, tall = upright.matches, k = 740 / 480;
                const ring = (x, y, r, turn) => Array.from({ length: 49 }, (_, i) => { const a = turn + (i / 48) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
                if (tall) {
                    s.high = Math.min(h * 0.24, 190);
                    const ground = s.high * 0.96, unit = (h - ground - 14) / 5, icon = Math.min(unit * 0.76, 84), lane = icon / 2 + 2, y = s.stops.map((_, i) => ground + 14 + unit * (i + 0.5)), r = Math.min(unit * 0.15, 16);
                    put(s.picture, { icon });
                    s.stops.forEach((li, i) => put(li, { x: 0, y: y[i] }));
                    s.loops = [2, 3].map((i) => way(s.svg, ring(lane + r, (y[i] + y[i + 1]) / 2, r, Math.PI)));
                    s.again.forEach((el, i) => put(el, { x: Math.max(icon + 16, lane + 2 * r + 12), y: (y[i + 2] + y[i + 3]) / 2 }));
                    s.main = way(s.svg, corners([[w + gutter + 10, ground], [lane, ground], [lane, y[4]]], 24));
                    Object.assign(s.team.style, { height: `${s.high}px`, left: `${w - s.high * k}px`, top: '0px', translate: 'none' });
                } else {
                    const unit = w / 5, icon = clamp(h * 0.2, 54, Math.min(142, unit * 0.52)), text = s.stops[0].offsetHeight - s.icons[0].offsetHeight;
                    s.high = Math.min(h - icon - text - 34, h * 0.5, 330);
                    const line = s.high + Math.max(0, (h - s.high - icon - text - 34) / 2), x = s.stops.map((_, i) => unit * (i + 0.5)), r = Math.min(unit * 0.17, icon * 0.32);
                    put(s.picture, { icon });
                    s.stops.forEach((li, i) => put(li, { x: x[i], y: line + 24, room: unit - 12 }));
                    s.loops = [2, 3].map((i) => way(s.svg, ring((x[i] + x[i + 1]) / 2, line + r, r, -Math.PI / 2)));
                    s.again.forEach((el, i) => put(el, { x: (x[i + 2] + x[i + 3]) / 2, y: line + 2 * r + 12 }));
                    const half = (s.high * k) / 2, a = -gutter - 10, b = w + gutter + 10;
                    s.main = way(s.svg, [[a, line], [b, line]]);
                    // Where the four are: [at which time, how far], they wait where the line goes round
                    const from = a - half, to = w - half + gutter * 0.3, turn = [2, 3].map((i) => Math.min((x[i] + x[i + 1]) / 2, to));
                    const go = [turn[0] - from, turn[1] - turn[0], to - turn[1]].map((d) => (d / (to - from)) * 4400);
                    s.time = go[0] + go[1] + go[2] + 1800;
                    s.path = [[0, from], [go[0], turn[0]], [go[0] + 900, turn[0]], [go[0] + go[1] + 900, turn[1]], [go[0] + go[1] + 1800, turn[1]], [s.time, to]];
                    s.front = (at) => clamp((at + half * 0.86 - a) / (b - a)); s.seen = x.map((v) => (v - a) / (b - a)); s.whole = b - a;
                    Object.assign(s.team.style, { height: `${s.high}px`, left: '0px', top: `${line - s.high * 0.958}px`, translate: '-50% 0' });
                }
                s.loops.flat().forEach((l) => put(l, { for: '0.9s' }));
                s.main.forEach((l) => { l.style.transition = tall ? '' : 'none'; put(l, { for: '2.6s' }); });
            },
            play(s) {
                const rest = [[4, 1700], [5, 130], [4, 1100], [6, 130]], loop = (i) => { s.loops[i].forEach((l) => l.classList.add('grown')); after(s, 450, () => show(s.again[i])); };
                if (upright.matches) {
                    live(s, s.team, rest);
                    after(s, 250, () => s.main.forEach((l) => l.classList.add('grown')));
                    row(s, s.stops, 900, 330);
                    after(s, 2500, () => loop(0)); after(s, 3100, () => loop(1));
                    return;
                }
                hide(s.stops, s.again);
                const done = [];
                after(s, 200, () => during(s, s.time, (t) => {
                    const ms = t * s.time, i = Math.max(1, s.path.findIndex(([end]) => end >= ms - 0.01)), [t0, x0] = s.path[i - 1], [t1, x1] = s.path[i], at = mix(x0, x1, clamp((ms - t0) / (t1 - t0 || 1)));
                    s.team.style.left = `${at}px`;
                    s.team.style.setProperty('--n', x1 - x0 < 1 ? 4 : Math.floor((at - s.path[0][1]) / (s.high * 0.13)) % 4);
                    const front = t === 1 ? 1 : s.front(at);
                    s.main.forEach((l) => l.style.setProperty('stroke-dashoffset', 1 - front));
                    s.stops.forEach((li, k) => { if (front >= s.seen[k]) show(li); });
                    [1, 3].forEach((k, n) => { if (ms >= s.path[k][0] && !done[n]) { done[n] = true; loop(n); } });
                }, () => live(s, s.team, rest)));
            },
        },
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
        trouble: {
            make(s) { s.people = all('.film', s.picture); s.said = all('li', s.picture).map((li) => all('b, span', li)); [...s.people, ...s.said.flat()].forEach((el) => el.classList.add('in')); },
            lay(s) {
                const [w] = size(s), gutter = (s.el.clientWidth - w) / 2, foot = s.people.map((el) => { const b = box(s, el); return { ...b, y: Math.round(b.y + b.h * 0.965) }; });
                s.lines = upright.matches ? foot.map((b) => wire(s.svg, [[0, b.y], [b.x + b.w + 8, b.y]])) : [wire(s.svg, [[-gutter, foot[0].y], [w + gutter, foot[0].y]])];
            },
            play(s) {
                s.lines.forEach((l, i) => after(s, i * 700, () => l.classList.add('grown')));
                s.people.forEach((el, i) => { after(s, 250 + i * 700, () => show(el)); after(s, 520 + i * 700, () => show(s.said[i])); live(s, el, [[i * 2, 1500 + i * 230], [i * 2 + 1, 950]]); });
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
        ideas: {
            make(s) { s.slips = Array.from({ length: 32 }, (_, i) => { const el = document.createElement('i'); el.className = `slip${[0, 1, 8, 9, 10, 23, 27].includes(i) ? ' kept' : ''}`; el.style.backgroundPosition = `${((i % 8) / 7) * 100}% ${(Math.floor(i / 8) / 3) * 100}%`; s.picture.append(el); return el; }); },
            lay(s) {
                const [w, h] = size(s), cols = upright.matches ? 4 : 8, rows = 32 / cols, gap = upright.matches ? 5 : 12, k = 300 / 212;
                const wide = Math.min((w - gap * (cols - 1)) / cols, ((h - gap * (rows - 1)) / rows) * k), high = wide / k, x0 = (w - wide * cols - gap * (cols - 1)) / 2, y0 = (h - high * rows - gap * (rows - 1)) / 2;
                s.slips.forEach((el, i) => { const x = x0 + (i % cols) * (wide + gap), y = y0 + Math.floor(i / cols) * (high + gap); put(el, { x, y, w: wide, dx: w / 2 - x - wide / 2, dy: h - y + 60, r: `${((i * 37) % 50) - 25}deg` }); });
            },
            play(s, beat) {
                s.el.classList.toggle('sorted', beat === 1);
                row(s, s.slips, beat ? 0 : 150, beat ? 0 : 55);
            },
        },
        concepts: {
            make(s) { s.items = all('li', s.picture); s.items.forEach((li) => li.classList.add('in')); },
            play(s, beat) {
                s.el.classList.remove('picked');
                if (upright.matches) { s.items.forEach((li, i) => li.classList.toggle('here', i === beat)); return; }
                row(s, s.items, 200, 420);
                after(s, 2900, () => s.el.classList.add('picked'));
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
        boards: {
            make(s) {
                s.count = one('.count', s.picture);
                s.lists = all('ol', s.picture).map((ol, b) => Array.from({ length: +ol.dataset.panels }, (_, i) => { const li = document.createElement('li'), img = new Image(560, 800); img.loading = 'lazy'; img.alt = ''; img.src = `images/ar-library/story-${b + 1}-${i + 1}.webp`; li.append(img); ol.append(li); li.addEventListener('click', () => { stop(s); s.look(i, !li.classList.contains('big')); }); return li; }));
                s.look = (i, big) => { // on phones one panel at a time, else the one that is being read is larger
                    const list = s.lists[s.beat];
                    list.forEach((li, k) => { li.classList.toggle('big', k === i && big); li.classList.toggle('only', k === i); if (k <= i) show(li); });
                    all('button', s.count).forEach((b, k) => b.classList.toggle('here', k === i));
                };
            },
            lay(s) {
                const [w, h] = size(s);
                s.lists.forEach((list) => {
                    const n = list.length, k = n === 6 ? 0.69 : 0.72, high = upright.matches ? Math.min(h - 56, w / k) : Math.min(h, (w - 14 * (n - 1)) / n / k);
                    put(list[0].parentNode, { high, big: String(Math.min(1.55, Math.max(1, h / high))) });
                    list.forEach((li, i) => { li.style.transformOrigin = `${(i / (n - 1)) * 100}% 50%`; });
                });
            },
            play(s, beat) {
                s.lists.forEach((list, b) => { list[0].parentNode.classList.toggle('now', b === beat); hide(list); });
                s.count.replaceChildren(...s.lists[beat].map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.addEventListener('click', () => { stop(s); s.look(i, false); }); return b; }));
                s.lists[beat].forEach((_, i) => after(s, 250 + i * 1500, () => s.look(i, true)));
                after(s, 250 + s.lists[beat].length * 1500, () => s.look(s.lists[beat].length - 1, false));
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
        checked: {
            make(s) { s.items = all('li', s.picture); s.sheets = all('.sheet', s.picture); s.items.forEach((li) => li.classList.add('in')); s.marks = top(s); },
            lay(s) { // around what is wrong: middle, width, height in percent of the sheet
                s.marks.replaceChildren();
                s.rings = [[50, 45, 84, 46], [44, 62, 94, 54], [60, 68, 62, 42], [50, 48, 112, 88]].map(([x, y, w, h], i) => { const b = box(s, s.sheets[i]); return wire(s.marks, loop(b.x + (b.w * x) / 100, b.y + (b.h * y) / 100, (b.w * w) / 100, (b.h * h) / 100), 'way ring'); });
            },
            play(s, beat) {
                s.rings.forEach((l) => l.classList.remove('grown'));
                if (upright.matches) { s.items.forEach((li, i) => li.classList.toggle('here', i === beat)); after(s, 750, () => s.rings[beat].classList.add('grown')); return; }
                row(s, s.items, 200, 260);
                s.rings.forEach((l, i) => after(s, 1500 + i * 620, () => l.classList.add('grown')));
            },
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
        grey: {
            make(s) { s.groups = all('.group', s.picture); s.phones = s.groups.map((g) => { const p = one('p', g), list = p.dataset.screens.split(' ').map((n) => phone(shot(n, 'grey'))); list.forEach((el) => el.classList.add('in')); p.append(...list); return list; }); s.names = s.groups.map((g) => one('b', g)); s.names.forEach((b) => b.classList.add('in')); },
            lay(s) {
                const [w, h] = size(s), t = s.names[0].offsetHeight + 10;
const tall = upright.matches;
                put(s.picture, { cell: tall ? Math.min((w - 20) / 3, ((h - 2 * t - 14) / 2) * TALL, 190) : Math.min((w - 6 * 12 - 60) / 8, ((h - 2 * t - 24) / 2) * TALL), large: Math.min((w - 10) / 2, ((h - t - 12) / 2) * TALL) });
            },
            play(s, beat) {
                const on = upright.matches ? [[0], [1], [2, 3, 4]][beat] : [0, 1, 2, 3, 4];
                s.groups.forEach((g, i) => { g.classList.toggle('now', on.includes(i)); if (!on.includes(i)) hide(s.names[i], s.phones[i]); });
                let t = 200;
                for (const i of on) { after(s, t, () => show(s.names[i])); s.phones[i].forEach((el) => { after(s, t + 120, () => show(el)); t += 130; }); t += 160; }
            },
        },
        tests: {
            make(s) {
                s.who = one('.film', s.picture); s.phone = one('.phone', s.picture); s.buttons = all('.switch button', s.picture);
                // Before and after, and where to look: left, top, width, height in percent
                s.steps = [[[['first-turn']], [['turn', 4, 8.4, 92, 12.4]]], [[['first-turn']], [['guide-1', 18, 70.6, 64, 7], ['guide-2', 18, 70.6, 64, 7], ['guide-3', 12, 70.6, 76, 24]]], [[['first-there']], [['route', 24, 40, 52, 28], ['near', 17, 86.6, 66, 10.4], ['there', 17, 86.6, 66, 10.4], ['found', 4, 8, 92, 83]]]];
                s.pages = Object.fromEntries([...new Set(s.steps.flat(2).map(([n]) => n))].map((n) => { const img = shot(n, 'grey'); s.phone.append(img); return [n, img]; }));
                s.mark = document.createElement('i'); s.mark.className = 'mark'; s.phone.append(s.mark);
                s.buttons.forEach((b, i) => b.addEventListener('click', () => { stop(s); s.state(i); }));
                s.state = (now) => {
                    const person = [3, 6, 8][s.beat] * 3, list = s.steps[s.beat][now];
                    s.buttons.forEach((b, i) => { b.classList.toggle('here', i === now); b.setAttribute('aria-pressed', i === now); });
                    s.who.style.setProperty('--n', person + (now ? 2 : 1));
                    list.forEach(([name, ...at], i) => after(s, i * 1900, () => {
                        for (const [n, img] of Object.entries(s.pages)) img.classList.toggle('here', n === name);
                        hide(s.mark);
                        if (at.length) after(s, 380, () => { ['left', 'top', 'width', 'height'].forEach((k, j) => { s.mark.style[k] = `${at[j]}%`; }); show(s.mark); });
                        if (now && s.beat === 2 && i === list.length - 1) s.who.style.setProperty('--n', person);
                    }));
                };
            },
            lay(s) { const [w, h] = size(s); put(s.phone, { cell: upright.matches ? Math.min(w * 0.6, (h - 60) * TALL, 330) : Math.min(w * 0.6, (h - 60) * TALL, 360) }); },
            play(s) { s.state(0); after(s, 2000, () => s.state(1)); },
        },
        colour: {
            make(s) {
                const main = ['home', 'search', 'results', 'book', 'map', 'found'];
                s.cells = ['login', 'hello-1', 'hello-2', 'hello-3', 'home', 'search', 'results', 'book', 'map', 'guide-1', 'guide-2', 'guide-3', 'route', 'turn', 'near', 'there', 'found', 'study'].map((n) => { const el = phone(shot(n, 'grey'), shot(n)); el.classList.add('in'); if (main.includes(n)) el.classList.add('main'); s.picture.append(el); return el; });
            },
            lay(s) { const [w, h] = size(s); put(s.picture, { cell: upright.matches ? Math.min((w - 20) / 3, ((h - 14) / 2) * TALL, 230) : Math.min((w - 8 * 14) / 9, ((h - 16) / 2) * TALL) }); },
            play(s) {
                const list = upright.matches ? s.cells.filter((el) => el.classList.contains('main')) : s.cells, cols = upright.matches ? 3 : 9;
                s.cells.forEach((el) => el.classList.remove('done'));
                row(s, list, 100, upright.matches ? 90 : 35);
                list.forEach((el, i) => after(s, 1500 + (i % cols) * (upright.matches ? 260 : 170) + Math.floor(i / cols) * 330, () => el.classList.add('done')));
            },
        },
        app: {
            make(s) { s.sets = all('[data-screens]', s.picture).map((p) => { const list = p.dataset.screens.split(' ').map((n) => phone(shot(n))); list.forEach((el) => el.classList.add('in')); p.classList.toggle('four', list.length === 4); p.append(...list); return { p, list }; }); },
            lay(s) {
                const [w, h] = size(s), gutter = (s.el.clientWidth - w) / 2, tall = upright.matches;
                s.sets.forEach(({ p, list: { length: n } }) => put(p, { cell: tall ? (n === 2 ? Math.min((w - 12) / 2, h * TALL) : Math.min((w - (n === 4 ? 10 : 20)) / (n === 4 ? 2 : 3), ((h - 12) / 2) * TALL)) : Math.min((w - 4 * 26) / 5, h * TALL, 330) }));
                s.lines = (tall ? [0.27, 0.76] : [0.6]).flatMap((k) => way(s.svg, [[-gutter - 10, h * k], [w + gutter + 10, h * k]]));
                s.lines.forEach((l) => put(l, { for: '1.6s' }));
            },
            play(s, beat) {
                s.lines.forEach((l) => l.classList.add('grown'));
                s.sets.forEach(({ p, list }, i) => { p.classList.toggle('now', i === beat); hide(list); });
                row(s, s.sets[beat].list, 260, 170);
            },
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
        screens: { // the app to tap through. Every page: where it can be tapped (left, top, width, height on a screen of 402 x 874) and where that goes; the first one is the way to the book
            make(s) {
                s.phone = one('.phone', s.picture); s.hints = all('.hint span', s.picture);
                const bar = [[16, 812, 84, 60, 'home'], [112, 812, 84, 60, 'search']], button = [85, 775, 238, 54];
                s.map = {
                    home: [[25, 311, 164, 188, 'search'], [214, 311, 163, 188, 'study'], [25, 193, 290, 44, 'search'], [25, 573, 164, 236, 'away'], ...bar],
                    search: [[25, 246, 164, 293, 'results'], [25, 131, 290, 44, 'results'], ...bar],
                    results: [[25, 246, 352, 237, 'book'], ...bar],
                    book: [[25, 736, 348, 49, 'map'], [6, 106, 58, 54, 'results'], ...bar],
                    map: [[85, 752, 238, 54, 'guide-1'], [8, 134, 56, 54, 'book']],
                    'guide-1': [[28, 228, 349, 440, 'guide-2']], 'guide-2': [[28, 228, 349, 440, 'guide-3']], 'guide-3': [[83, 710, 238, 54, 'route']],
                    route: [], turn: [[...button, 'near']], near: [[...button, 'there']], there: [[...button, 'found']],
                    found: [[208, 304, 152, 37, 'home'], [318, 96, 52, 52, 'home'], ...bar], study: [[8, 134, 56, 54, 'home'], ...bar], away: [...bar],
                };
                s.pages = Object.fromEntries(Object.entries(s.map).map(([name, spots]) => {
                    const el = document.createElement('span'); el.className = 'page'; el.append(shot(name));
                    spots.forEach(([x, y, w, h, to], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', to); b.className = i ? '' : 'next'; Object.assign(b.style, { left: `${x / 4.02}%`, top: `${y / 8.74}%`, width: `${w / 4.02}%`, height: `${h / 8.74}%` }); b.addEventListener('click', () => { s.own = true; s.go(to); }); el.append(b); });
                    s.phone.append(el);
                    return [name, el];
                }));
                s.go = (name) => {
                    stop(s);
                    s.page = name;
                    for (const [n, el] of Object.entries(s.pages)) { el.classList.toggle('here', n === name); el.inert = n !== name; }
                    s.hints.forEach((el) => el.classList.toggle('here', el.dataset.page === name));
                    if (name === 'route') after(s, 1900, () => s.go('turn'));
                    else if (!s.own && !calm.matches) after(s, 2700, () => s.go(s.map[name][0][4])); // nobody taps: it goes on by itself
                };
            },
            lay(s) { const [w, h] = size(s); put(s.phone, { cell: Math.min(w * 0.86, (h - 56) * TALL, 350) }); },
            play(s) { s.go(s.page || 'home'); },
        },
        ahead: {
            make(s) { s.poster = one('figure', s.picture); s.items = all('.next-steps li', s.el); [s.poster, ...s.items].forEach((el) => el.classList.add('in')); },
            play(s) { after(s, 200, () => show(s.poster)); hide(s.items); row(s, s.items, 700, 420); },
        },
        think: {
            make(s) { s.team = one('.film', s.picture); s.team.classList.add('in'); },
            lay(s) {
                const [w, h] = size(s), gutter = (s.el.clientWidth - w) / 2, wide = Math.min(w * (upright.matches ? 1.06 : 0.8), (h - 40) * 1.96, 980), y = Math.min(h - 26, h * (upright.matches ? 0.8 : 1));
                Object.assign(s.team.style, { width: `${wide}px`, left: `${(w - wide) / 2}px`, top: `${y - (wide / 1.96) * 0.962}px` });
                s.line = way(s.svg, [[-gutter - 10, y], [w + gutter + 10, y]]);
                s.line.forEach((l) => put(l, { for: '1.8s' }));
            },
            play(s) {
                s.line.forEach((l) => l.classList.add('grown'));
                after(s, 300, () => show(s.team));
                live(s, s.team, [[0, 1300], [3, 1300], [0, 350], [2, 1200], [0, 250], [5, 1200], [1, 130], [0, 500], [4, 1300], [0, 300]]);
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

    // ---- From scrolling to scenes and beats
    const beats = (s) => +(upright.matches && s.el.dataset.tall || s.el.dataset.beats || 1);
    const lay = () => {
        for (const s of scenes) {
            stop(s);
            const n = beats(s);
            s.el.style.setProperty('--long', wsStops.paged ? (n - 1) * 100 * wsStops.STEP : n > 1 ? n * 85 : 45);
            s.svg.replaceChildren();
            plan[s.name].lay?.(s);
            if (s.beat >= 0) { s.beat = Math.min(s.beat, n - 1); plan[s.name].play(s, s.beat); }
        }
        look();
        // Where the page rests: at every beat of every scene. On touch screens a scene is as long as its beats, so a swipe turns one page
        wsStops.set([...one('.walk').stops(), ...scenes.flatMap((s) => {
            const b = s.el.getBoundingClientRect(), n = beats(s), long = b.height - one('.hold', s.el).offsetHeight;
            return Array.from({ length: n }, (_, i) => b.top + scrollY + long * (wsStops.paged ? i / Math.max(1, n - 1) : (i + 0.5) / n));
        }), ...wsStops.cover(one('.part'))].map((y) => ({ y, u: y })));
    };
    const where = one('.where'), ways = all('a', where);
    const look = () => {
        const vh = innerHeight, mid = scenes.find((s) => { const b = s.el.getBoundingClientRect(); return b.top <= vh / 2 && b.bottom > vh / 2; }), step = mid?.el.dataset.step;
        where.classList.toggle('here', !!step); where.classList.toggle('left', !!mid?.el.classList.contains('side'));
        if (step) ways.forEach((a, i) => { if (i + 1 === +step) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
        for (const s of scenes) {
            const b = s.el.getBoundingClientRect(), n = beats(s);
            if (b.bottom < 0 || b.top > vh) { // gone: next time it plays again
                if (s.beat >= 0) { stop(s); s.beat = -1; s.el.classList.remove('on'); all('.here, .grown', s.picture).forEach((el) => { if (!el.closest('.screens, .hint, .pad')) el.classList.remove('here', 'grown'); }); s.texts.forEach((t) => t.classList.remove('now')); }
                continue;
            }
            if (s.beat < 0 && (b.top > vh * 0.55 || b.bottom < vh * 0.45)) continue;
            const beat = wsStops.paged ? clamp(Math.round(-b.top / (vh * wsStops.STEP)), 0, n - 1) : Math.min(n - 1, Math.floor(clamp(-b.top / (b.height - vh)) * n));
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
