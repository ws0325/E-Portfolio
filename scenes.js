// The case studies, scene by scene (ar-library.html, huawei-store.html). Every scene stays in place for a while (.hold is sticky). As soon as
// it is there its picture plays by itself to the end, so nothing ever stops halfway; a scene with several beats (data-beats) goes on to the
// next one with the scrolling. In the page: <section class="scene" data-scene="name" data-step="1" data-beats="2" data-tall="3">, with .hold,
// .words and .picture in it (data-tall: the beats on upright phones). Without the script everything is plain text.
// wsScenes(build, { before, keep }): build gets the tools below and returns for each scene make (once), lay (whenever the size or the
// language changes) and play (when a beat begins); before: the stops of what stands above the scenes; keep: what is not reset when a scene is gone.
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

    const plan = build({ all, one, calm, upright, clamp, mix, curve, corners, wire, way, after, during, live, stop, show, hide, row, film, put, size, box, top, loop, person });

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
        wsStops.set([...before(), ...scenes.flatMap((s) => {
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
                if (s.beat >= 0) { stop(s); s.beat = -1; s.el.classList.remove('on'); all('.here, .grown', s.picture).forEach((el) => { if (!keep || !el.closest(keep)) el.classList.remove('here', 'grown'); }); s.texts.forEach((t) => t.classList.remove('now')); }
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
    return { scenes, lay };
};
