// The case studies, GM3 and QuotaWink, scene by scene (ar-library.html, huawei-store.html, elective-guide.html, gm3-design-skill.html, argus-ai-usage.html). Every scene stays in place for a while (.hold is sticky). As soon as
// it is there its picture plays by itself to the end, so nothing ever stops halfway; a scene with several beats (data-beats) goes on to the
// next one with the scrolling. On touch screens the words of the beats move with the finger, and stops.js says which beat is on. In the page: <section class="scene" data-scene="name" data-step="1" data-beats="2" data-tall="3">, with .hold,
// .words and .picture in it (data-tall: the beats on upright phones). Without the script everything is plain text.
// wsScenes(build, { before, keep }): build gets the tools below and returns for each scene make (once), lay (whenever the size or the
// language changes), play (when a beat begins) and, if it needs it, gone (nobody sees it any more); before: the stops of what stands above the scenes;
// keep: what is not reset when a scene is gone.
window.wsScenes = (build, { before = () => [], keep = '' } = {}) => {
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

    // Somebody, and what there is to know about them: .film with .note.wants, .note.stuck and .note.does. ends: where the lines from the notes end on
    // the drawing (on wide and on upright screens), wide: how wide the drawing is, moves: what the figure does meanwhile (live)
    const person = ({ wide, ends, tall, moves }) => ({
        make(s) { s.who = one('.film', s.picture); s.notes = all('.note', s.picture); [s.who, ...s.notes].forEach((el) => el.classList.add('in')); },
        lay(s) {
            const e = box(s, s.who), k = e.w / wide;
            s.lines = s.notes.map((note, i) => {
                const h = box(s, one('h3', note)), end = (upright.matches ? tall : ends)[i], left = !upright.matches && i !== 1, from = [left ? h.x + h.w + 14 : h.x - 12, h.y + h.h / 2], to = [e.x + end[0] * k, e.y + end[1] * k];
                const middle = [mix(from[0], to[0], 0.55), mix(from[1], to[1], 0.5) - (upright.matches ? 5 : 16)];
                const tip = [to[0] - from[0], to[1] - middle[1]], a = Math.atan2(to[1] - middle[1], to[0] - middle[0]), wing = (r) => [to[0] - 11 * Math.cos(a + r), to[1] - 11 * Math.sin(a + r)];
                return Math.hypot(...tip) < 6 ? [] : [wire(s.svg, curve([from, middle, to])), wire(s.svg, [wing(0.55), to, wing(-0.55)])];
            });
        },
        play(s) {
            after(s, 150, () => show(s.who));
            live(s, s.who, moves);
            s.notes.forEach((note, i) => {
                after(s, 700 + i * 800, () => show(note));
                s.lines[i].forEach((l, k) => { put(l, { for: k ? '0.2s' : '0.6s' }); after(s, 900 + i * 800 + k * 480, () => l.classList.add('grown')); });
            });
        },
    });

    // The steps of the project: somebody walks past them and draws the line; where the work went back a step, the line goes round once (loops: after
    // which steps). who: a strip with four drawings of walking, then standing; shape: width by height of one drawing; foot: where the feet are in it
    const steps = ({ who, shape, foot, loops = [], rest }) => ({
        make(s) {
            s.stops = all('li', s.picture); s.again = all('.again', s.picture); s.icons = s.stops.map((li) => one('.film', li));
            s.icons.forEach((el, i) => el.style.setProperty('--n', i)); [...s.stops, ...s.again].forEach((el) => el.classList.add('in'));
            s.team = film(s, who, 4);
        },
        lay(s) {
            const [w, h] = size(s), gutter = (s.el.clientWidth - w) / 2, tall = upright.matches;
            const ring = (x, y, r, turn) => Array.from({ length: 49 }, (_, i) => { const a = turn + (i / 48) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
            if (tall) {
                s.high = Math.min(h * 0.24, 190);
                const ground = s.high * 0.96, unit = (h - ground - 14) / 5, icon = Math.min(unit * 0.76, 84), lane = icon / 2 + 2, y = s.stops.map((_, i) => ground + 14 + unit * (i + 0.5)), r = Math.min(unit * 0.15, 16);
                put(s.picture, { icon });
                s.stops.forEach((li, i) => put(li, { x: 0, y: y[i] }));
                s.loops = loops.map((i) => way(s.svg, ring(lane + r, (y[i] + y[i + 1]) / 2, r, Math.PI)));
                s.again.forEach((el, n) => put(el, { x: Math.max(icon + 16, lane + 2 * r + 12), y: (y[loops[n]] + y[loops[n] + 1]) / 2 }));
                s.main = way(s.svg, corners([[w + gutter + 10, ground], [lane, ground], [lane, y[4]]], 24));
                Object.assign(s.team.style, { height: `${s.high}px`, left: `${w - s.high * shape}px`, top: '0px', translate: 'none' });
            } else {
                const unit = w / 5, icon = clamp(h * 0.2, 54, Math.min(142, unit * 0.52)), text = s.stops[0].offsetHeight - s.icons[0].offsetHeight;
                s.high = Math.min(h - icon - text - 34, h * 0.5, 330);
                const line = s.high + Math.max(0, (h - s.high - icon - text - 34) / 2), x = s.stops.map((_, i) => unit * (i + 0.5)), r = Math.min(unit * 0.17, icon * 0.32);
                put(s.picture, { icon });
                s.stops.forEach((li, i) => put(li, { x: x[i], y: line + 24, room: unit - 12 }));
                s.loops = loops.map((i) => way(s.svg, ring((x[i] + x[i + 1]) / 2, line + r, r, -Math.PI / 2)));
                s.again.forEach((el, n) => put(el, { x: (x[loops[n]] + x[loops[n] + 1]) / 2, y: line + 2 * r + 12 }));
                const half = (s.high * shape) / 2, a = -gutter - 10, b = w + gutter + 10;
                s.main = way(s.svg, [[a, line], [b, line]]);
                // Where they are: [at which time, how far]; they wait where the line goes round
                const from = a - half, to = w - half + gutter * 0.3;
                s.path = [[0, from]];
                [...loops.map((i) => Math.min((x[i] + x[i + 1]) / 2, to)), to].forEach((goal, n) => {
                    const [t, before] = s.path[s.path.length - 1];
                    s.path.push([t + ((goal - before) / (to - from)) * 4400, goal]);
                    if (n < loops.length) s.path.push([s.path[s.path.length - 1][0] + 900, goal]);
                });
                s.time = s.path[s.path.length - 1][0];
                s.front = (at) => clamp((at + half * 0.86 - a) / (b - a)); s.seen = x.map((v) => (v - a) / (b - a)); s.whole = b - a;
                Object.assign(s.team.style, { height: `${s.high}px`, left: '0px', top: `${line - s.high * foot}px`, translate: '-50% 0' });
            }
            s.loops.flat().forEach((l) => put(l, { for: '0.9s' }));
            s.main.forEach((l) => { l.style.transition = tall ? '' : 'none'; put(l, { for: '2.6s' }); });
        },
        play(s) {
            const round = (i) => { s.loops[i].forEach((l) => l.classList.add('grown')); after(s, 450, () => show(s.again[i])); };
            if (upright.matches) {
                live(s, s.team, rest);
                after(s, 250, () => s.main.forEach((l) => l.classList.add('grown')));
                row(s, s.stops, 900, 330);
                loops.forEach((_, n) => after(s, 2500 + n * 600, () => round(n)));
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
                loops.forEach((_, n) => { if (ms >= s.path[n * 2 + 1][0] && !done[n]) { done[n] = true; round(n); } });
            }, () => live(s, s.team, rest)));
        },
    });

    const plan = build({ all, one, calm, upright, clamp, mix, curve, corners, wire, way, after, during, live, stop, show, hide, row, film, put, size, box, top, loop, person, steps });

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
        // Where the page rests: at every beat of every scene. On touch screens a scene is as long as its beats, so a swipe turns one page
        const at = (of) => (y, i, list) => ({ y, u: y, of, k: i / Math.max(1, list.length - 1), beat: i, page: !i });
        wsStops.set([...before().map(at('before')), ...scenes.flatMap((s) => {
            const b = s.el.getBoundingClientRect(), n = beats(s), long = b.height - one('.hold', s.el).offsetHeight;
            s.rests = Array.from({ length: n }, (_, i) => b.top + wsStops.top() + long * (wsStops.paged ? i / Math.max(1, n - 1) : (i + 0.5) / n));
            return s.rests.map(at(s.name));
        }), ...all('.part, .onward').flatMap((el) => wsStops.cover(el).map(at(el.className)))]);
        look();
    };
    const where = one('.where'), ways = where ? all('a', where) : []; // not every page has steps
    // A browser asks for a lazy picture when it shows. For one that is still cut away that is too late on a slow connection, so a scene gets all of its own (in this language) a little earlier
    const whole = (el) => { // and nobody comes in slices: whoever is not there yet fades in when his drawing has arrived
        const src = /url\("?(.+?)"?\)/.exec(getComputedStyle(el).backgroundImage)?.[1], i = new Image();
        if (!src) return;
        i.onload = i.onerror = () => { if (!el.classList.contains('coming')) return; el.classList.remove('coming'); el.animate([{ opacity: 0 }, {}], 300); };
        i.src = src;
        if (!i.complete) el.classList.add('coming');
    };
    const bring = (s) => {
        if (s.got === document.documentElement.lang) return;
        s.got = document.documentElement.lang;
        all('img[loading="lazy"]', s.el).forEach((m) => { if (m.getClientRects().length) m.loading = 'eager'; });
        s.el.classList.add('near'); // and only now its drawings: those of the first scene come first
        all('.film', s.el).forEach(whole);
    };
    const look = () => {
        const vh = innerHeight, on = wsStops.paged && wsStops.turn(), mid = scenes.find((s) => { const b = s.el.getBoundingClientRect(); return b.top <= vh / 2 && b.bottom > vh / 2; }), step = mid?.el.dataset.step;
        where?.classList.toggle('here', !!step);
        if (step) ways.forEach((a, i) => { if (i + 1 === +step) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
        for (const s of scenes) {
            const b = s.el.getBoundingClientRect(), n = beats(s);
            if (b.top < vh * 2 && b.bottom > -vh) bring(s);
            if (b.bottom < 0 || b.top > vh) { // gone: next time it plays again
                if (s.beat >= 0) { stop(s); s.beat = -1; s.el.classList.remove('on'); all('.here, .grown', s.picture).forEach((el) => { if (!keep || !el.closest(keep)) el.classList.remove('here', 'grown'); }); s.texts.forEach((t) => t.classList.remove('now')); plan[s.name].gone?.(s); }
                continue;
            }
            if (on) {
                const last = s.texts.length - 1;
                s.texts.forEach((t, i) => wsStops.words(t, i ? s.rests[i] : -Infinity, i < last ? s.rests[i] : Infinity));
                if (on.of !== s.name) continue;
                // Between two beats the picture gives way a little, too, and comes back when the next one begins
                const y = wsStops.top(), give = y > s.rests[0] && y < s.rests[n - 1] ? clamp((s.rests[on.beat] - y) * 0.4, -24, 24) : 0;
                if (give !== s.give) { s.give = give; s.picture.style.translate = `0 ${give.toFixed(1)}px`; }
            } else if (s.beat < 0 && (b.top > vh * 0.55 || b.bottom < vh * 0.45)) continue;
            const beat = on ? on.beat : Math.min(n - 1, Math.floor(clamp(-b.top / (b.height - vh)) * n));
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
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; look(); }); } }, { passive: true, capture: true });
    addEventListener('resize', () => { if (matchMedia('(pointer: coarse)').matches && innerWidth === wide) return; wide = innerWidth; clearTimeout(wait); wait = setTimeout(lay, 120); });
    document.addEventListener('ws:language', lay);
    document.fonts?.ready.then(lay);
    lay();
    return { scenes, lay };
};
