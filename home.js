// Home page only: the scroll-driven scenes and the pixel swarm.
// app.js holds what every page shares (cursor, navbar, background sparks, reveal, language).
//
// The page is one story told by a single set of orange pixels. They start as the photo in the hero,
// break apart as you scroll, and rebuild themselves inside each [data-shape] box they reach.
document.addEventListener('DOMContentLoaded', () => {

    const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const smooth = (t) => t * t * (3 - 2 * t);
    const $ = (id) => document.getElementById(id);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const roomToPin = window.matchMedia('(min-width: 1025px) and (min-height: 620px)');
    const isZh = () => document.documentElement.lang.startsWith('zh');

    const pointer = { x: -9999, y: -9999, movedAt: -9999 };
    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.movedAt = performance.now();
    }, { passive: true });
    document.addEventListener('mouseleave', () => { pointer.x = pointer.y = -9999; });

    // ------------------------------------------------------------------ Split text
    // data-split="words" wraps words; "letters" and "rise" also wrap every letter.
    // Chinese has no spaces, so there each character (with any punctuation after it) counts as a word.
    const splitText = (el) => {
        const text = el.textContent.trim();
        const letters = el.dataset.split !== 'words';
        const pieces = text.match(/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef][，。！？、；：）]*|[^\s\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+|\s+/g) || [];
        let i = 0;
        el.textContent = '';
        if (letters) el.setAttribute('aria-label', text); // read as one phrase, not letter by letter
        pieces.forEach(piece => {
            if (!piece.trim()) {
                el.append(' ');
                return;
            }
            const word = document.createElement('span');
            word.className = 'word';
            if (letters) {
                word.setAttribute('aria-hidden', 'true');
                [...piece].forEach(ch => {
                    const c = document.createElement('span');
                    c.className = 'char';
                    c.style.setProperty('--i', i++);
                    c.textContent = ch;
                    word.append(c);
                });
            } else {
                word.textContent = piece;
            }
            el.append(word);
        });
    };

    const splitEls = Array.from(document.querySelectorAll('[data-split]'));
    const heroTitle = document.querySelector('.hero-title');
    const lead = document.querySelector('.about-lead');
    const blogTitle = document.querySelector('.blog-link h3');
    let heroChars = [];
    let leadWords = [];
    let blogWords = [];
    const splitAll = () => {
        splitEls.forEach(splitText);
        heroChars = Array.from(heroTitle.querySelectorAll('.char'));
        leadWords = Array.from(lead.querySelectorAll('.word'));
        blogWords = Array.from(blogTitle.querySelectorAll('.word'));
    };
    splitAll();

    const riseObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('is-in'); });
    }, { threshold: 0.4 });
    splitEls.filter(el => el.dataset.split === 'rise').forEach(el => riseObserver.observe(el));

    // ------------------------------------------------------------------ Pixel swarm
    const swarm = (() => {
        const canvas = $('pixel-swarm');
        const ctx = canvas.getContext('2d');
        const avatar = document.querySelector('.hero-avatar');
        const photo = avatar.querySelector('img');
        const GRID = window.innerWidth < 769 ? 40 : 52; // the photo is this many pixels across
        const ORANGES = [[255, 106, 43], [217, 119, 87], [255, 143, 77], [255, 122, 58]];
        const ORANGE_CSS = ORANGES.map(c => `rgb(${c})`);

        // 5x7 pixel letters, joined up into words such as "JS" or "01"
        const FONT = {
            J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
            S: '.#### #.... #.... .###. ....# ....# ####.',
            '<': '...# ..#. .#.. #... .#.. ..#. ...#',
            '>': '#... .#.. ..#. ...# ..#. .#.. #...',
            '/': '....# ....# ...#. ..#.. .#... #.... #....',
            '{': '..## .#.. .#.. #... .#.. .#.. ..##',
            '}': '##.. ..#. ..#. ...# ..#. ..#. ##..',
            0: '.###. #...# #..## #.#.# ##..# #...# .###.',
            1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
            2: '.###. #...# ....# ...#. ..#.. .#... #####',
            3: '####. ....# ....# .###. ....# ....# ####.',
            4: '#...# #...# #...# ##### ....# ....# ....#',
            5: '##### #.... #.... ####. ....# ....# ####.',
            6: '.###. #.... #.... ####. #...# #...# .###.',
            7: '##### ....# ...#. ..#.. ..#.. ..#.. ..#..',
            8: '.###. #...# #...# .###. #...# #...# .###.',
            9: '.###. #...# #...# .#### ....# ....# .###.'
        };
        const word = (chars, gap = '.') => {
            const glyphs = [...chars].map(ch => FONT[ch].split(' '));
            return glyphs[0].map((_, row) => glyphs.map(g => g[row]).join(gap));
        };
        const DRAWINGS = {
            js: word('JS'),
            html: word('</>'),
            css: word('{}', '...'),
            spark: [
                '.....#.....', '.#...#...#.', '..#..#..#..', '...#.#.#...', '....###....', '###########',
                '....###....', '...#.#.#...', '..#..#..#..', '.#...#...#.', '.....#.....'
            ],
            book: [
                '.######...######.', '#......#.#......#', '#.####..#..####.#', '#.......#.......#',
                '#.####..#..####.#', '#.......#.......#', '#.####..#..####.#', '#.......#.......#',
                '#######.#.#######', '.......###.......'
            ],
            mail: [
                '#################', '##.............##', '#.#...........#.#', '#..#.........#..#',
                '#...#.......#...#', '#....#.....#....#', '#.....#...#.....#', '#......###......#',
                '#...............#', '#...............#', '#################'
            ],
            check: [
                '..........#', '.........##', '........##.', '.......##..', '##....##...', '.##..##....', '..####.....', '...##......'
            ]
        };

        // One number per project: 01, 02, 03 ...
        document.querySelectorAll('.slide').forEach((_, i) => {
            const number = String(i + 1).padStart(2, '0');
            DRAWINGS[number] = word(number);
        });

        let N = 0;                 // number of pixels in the swarm: as many as the photo needs
        let photoRgb = null;       // photo colour of each pixel (null if the picture cannot be read)
        const shapes = {};
        let order, rx, ry, depth, tone, ox, oy, vx, vy; // per-pixel data

        // Sample the photo into a round mosaic; every tile becomes one pixel of the swarm
        const buildPhoto = () => {
            const xs = [];
            const ys = [];
            const rgb = [];
            let data = null;
            try {
                const small = document.createElement('canvas');
                small.width = small.height = GRID;
                const sctx = small.getContext('2d', { willReadFrequently: true });
                const side = Math.min(photo.naturalWidth, photo.naturalHeight);
                sctx.imageSmoothingQuality = 'high';
                sctx.drawImage(photo, (photo.naturalWidth - side) / 2, (photo.naturalHeight - side) / 2, side, side, 0, 0, GRID, GRID);
                data = sctx.getImageData(0, 0, GRID, GRID).data;
            } catch (e) { /* e.g. opened straight from disk: the swarm is then orange from the start */ }
            const mid = (GRID - 1) / 2;
            for (let y = 0; y < GRID; y++) {
                for (let x = 0; x < GRID; x++) {
                    if (Math.hypot(x - mid, y - mid) > GRID / 2 - 0.3) continue;
                    xs.push(x + 0.5);
                    ys.push(y + 0.5);
                    if (data) {
                        const at = (y * GRID + x) * 4;
                        rgb.push([data[at], data[at + 1], data[at + 2]]);
                    }
                }
            }
            N = xs.length;
            photoRgb = data ? rgb : null;
            shapes.photo = { xs, ys, n: N, w: GRID, h: GRID, tile: 1.06 };
        };

        // Split every block of a drawing into k x k smaller pixels, so all drawings use up the whole swarm
        const buildDrawing = (rows) => {
            const on = [];
            rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') on.push([x, y]); }));
            const k = Math.max(1, Math.floor(Math.sqrt(N / on.length)));
            const xs = [];
            const ys = [];
            on.forEach(([x, y]) => {
                for (let a = 0; a < k; a++) {
                    for (let b = 0; b < k; b++) {
                        xs.push(x + (a + 0.5) / k);
                        ys.push(y + (b + 0.5) / k);
                    }
                }
            });
            return { xs, ys, n: xs.length, w: rows[0].length, h: rows.length, tile: 0.8 / k };
        };

        // One stop per [data-shape] box. From `start` to `end` (scroll positions) the drawing is complete;
        // between one stop's end and the next one's start the pixels are on their way.
        const stops = Array.from(document.querySelectorAll('[data-shape]')).map(el => ({
            el, hold: el.closest('[data-hold]') || el, shape: el.dataset.shape, prev: el.dataset.shape, morphAt: -9999, start: 0, end: 0
        }));

        let W = 0;
        let H = 0;
        const layout = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
                canvas.width = Math.round(w * dpr);
                canvas.height = Math.round(h * dpr);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            W = w;
            H = h;
            const bottom = document.documentElement.scrollHeight - H;
            stops.forEach((s, i) => {
                const r = s.hold.getBoundingClientRect();
                const top = r.top + window.scrollY;
                s.start = i === 0 ? -Infinity : top - H * 0.35;
                s.end = i === 0 ? H * 0.05 : top + r.height - H * 0.65;
            });
            const last = stops[stops.length - 1];
            last.start = Math.min(last.start, bottom - 20);
            last.end = Infinity;
            // Leave the pixels enough scroll to travel in
            for (let i = 1; i < stops.length; i++) {
                stops[i - 1].end = Math.min(stops[i - 1].end, stops[i].start - H * 0.35);
            }
            dirty = true;
        };

        let dirty = true;
        let shown = window.scrollY;   // eased scroll position
        let introAt = -1;             // time the opening assembly started
        let photoPixelsUntil = 0;     // tapping the photo shows its pixel version for a moment
        let energy = 0;               // is anything still springing back?
        let debris = [];              // loose pixels thrown out by a click
        let lastStep = 0;
        let lastGlimmer = 0;
        const INTRO = 1500;

        // Where a stop's drawing sits on screen right now
        const place = (stop, name) => {
            const r = stop.rect;
            const shape = shapes[name];
            const scale = Math.min(r.width / shape.w, r.height / shape.h);
            return {
                shape, scale,
                x: r.left + (r.width - shape.w * scale) / 2,
                y: r.top + (r.height - shape.h * scale) / 2,
                size: shape.tile * scale,
                spin: name === 'spark' && !reducedMotion.matches
            };
        };
        const out = { x: 0, y: 0 };
        const pointAt = (p, n, angle) => {
            const j = p.shape === shapes.photo ? n : order[n] % p.shape.n;
            let x = p.shape.xs[j];
            let y = p.shape.ys[j];
            if (p.spin) {
                const cx = p.shape.w / 2;
                const cy = p.shape.h / 2;
                const c = Math.cos(angle);
                const s = Math.sin(angle);
                const dx = x - cx;
                const dy = y - cy;
                x = cx + (dx * c - dy * s) * 0.92;
                y = cy + (dx * s + dy * c) * 0.92;
            }
            out.x = p.x + x * p.scale;
            out.y = p.y + y * p.scale;
            return out;
        };

        const setShape = (el, name) => {
            const stop = stops.find(s => s.el === el);
            if (!stop || stop.shape === name) return;
            stop.prev = stop.shape;
            stop.shape = name;
            stop.morphAt = performance.now();
            dirty = true;
        };

        // Throw pixels outwards from a point
        const burst = (x, y, { radius = 160, power = 16, loose = 14 } = {}) => {
            if (!N || reducedMotion.matches) return;
            for (let n = 0; n < N; n++) {
                const dx = px[n] - x;
                const dy = py[n] - y;
                const d = Math.hypot(dx, dy) || 1;
                if (d > radius) continue;
                const f = (1 - d / radius) * power * (0.5 + rx[n]);
                vx[n] += (dx / d) * f;
                vy[n] += (dy / d) * f;
            }
            for (let i = 0; i < loose; i++) {
                const a = Math.random() * Math.PI * 2;
                const v = 2 + Math.random() * 6;
                debris.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1, size: 3 + Math.floor(Math.random() * 3) * 2, c: ORANGE_CSS[i % 4] });
            }
            energy = 1;
        };

        let px, py; // where each pixel was last drawn

        const frame = (now) => {
            if (!N) return;
            const calm = reducedMotion.matches;
            const target = window.scrollY;
            const before = shown;
            shown = calm || Math.abs(target - shown) < 0.5 ? target : mix(shown, target, 0.16);
            if (shown !== before) dirty = true;

            // Which two stops are we between, and how far along?
            let i = 0;
            while (i < stops.length - 1 && shown > stops[i].end) i++;
            let from = stops[i];
            let to = from;
            let t = 0;
            if (i > 0 && shown < stops[i].start) {
                from = stops[i - 1];
                t = (shown - from.end) / (stops[i].start - from.end);
            }
            if (calm) {
                if (t >= 0.5) from = to;
                t = 0;
            }

            const intro = introAt < 0 || calm ? 1 : clamp((now - introAt) / INTRO);
            const pointerFresh = !calm && now - pointer.movedAt < 400;
            const morphing = !calm && (now - from.morphAt < 900 || now - to.morphAt < 900);
            from.rect = from.el.getBoundingClientRect();
            to.rect = to.el.getBoundingClientRect();
            const settled = t === 0 && from.shape !== 'photo';
            const onScreen = t > 0 || (from.rect.bottom > -40 && from.rect.top < H + 40);
            const spinning = !calm && onScreen && to.shape === 'spark' && t !== 0 || (!calm && settled && onScreen && from.shape === 'spark');
            const glimmer = !calm && settled && onScreen && now - lastGlimmer > 140;

            // The sharp photo covers its pixel copy whenever that copy is complete and at rest
            const r0 = stops[0].rect || from.rect;
            const overPhoto = from === stops[0] && Math.hypot(pointer.x - (r0.left + r0.width / 2), pointer.y - (r0.top + r0.height / 2)) < r0.width / 2;
            avatar.classList.toggle('is-pixels', !calm && (from !== stops[0] || t > 0 || intro < 1 || overPhoto || now < photoPixelsUntil));

            if (!(dirty || pointerFresh || morphing || spinning || glimmer || intro < 1 || energy > 0.02 || debris.length)) {
                lastStep = now;
                return;
            }
            dirty = false;
            if (glimmer) lastGlimmer = now;

            ctx.clearRect(0, 0, W, H);
            if (!onScreen && !debris.length) return;

            const steps = clamp(Math.floor((now - lastStep) / 16), 0, 3); // springs run at a fixed rate on any display
            if (steps > 0) lastStep = now;

            const a = place(from, from.shape);
            const b = to === from ? a : place(to, to.shape);
            const morphOf = (s) => (calm ? 1 : clamp((now - s.morphAt) / 850));
            const main = t > 0.5 ? to : from;
            const morph = morphOf(main);
            const old = morph < 1 ? place(main, main.prev) : null;
            const angle = Math.floor(now / 90) * (Math.PI / 60);
            const glimmerSeed = Math.floor(now / 140);
            const useSpring = !calm && (energy > 0.02 || pointerFresh);
            const R = 95;
            let moved = 0;

            for (let n = 0; n < N; n++) {
                let x;
                let y;
                let size;
                let orange = from.shape === 'photo' ? 0 : 1; // 0 = photo colour, 1 = orange
                let alpha = 1;

                if (intro < 1) {
                    // Opening: pixels rain in from all over and settle into the photo
                    const e = smooth(clamp((intro - depth[n] * 0.35) / 0.65));
                    pointAt(a, n, angle);
                    x = mix(rx[n] * W, out.x, e);
                    y = mix(ry[n] * H - H * 0.3, out.y, e);
                    size = mix(4, a.size, e);
                    orange = 1 - e;
                    alpha = mix(0.15, 1, e);
                } else if (t > 0) {
                    // Travelling: out of the first drawing into a loose cloud, then into the next.
                    // Each pixel leaves and lands at its own moment.
                    const own = clamp((t - depth[n] * 0.3) / 0.7);
                    const cloudX = rx[n] * W;
                    const cloudY = ry[n] * H * 1.1 + (0.5 - own) * H * (0.3 + depth[n]);
                    if (own < 0.5) {
                        const e = smooth(own * 2);
                        pointAt(a, n, angle);
                        x = mix(out.x, cloudX, e);
                        y = mix(out.y, cloudY, e);
                        size = mix(a.size, 2.5 + depth[n] * 3, e);
                        alpha = mix(1, 0.25, e);
                        if (orange === 0) orange = clamp(e * 1.6);
                    } else {
                        const e = smooth(own * 2 - 1);
                        pointAt(b, n, angle);
                        x = mix(cloudX, out.x, e);
                        y = mix(cloudY, out.y, e);
                        size = mix(2.5 + depth[n] * 3, b.size, e);
                        alpha = mix(0.25, 1, e);
                        orange = 1;
                    }
                } else {
                    pointAt(a, n, angle);
                    x = out.x;
                    y = out.y;
                    size = a.size;
                    if (old) {
                        // Swapping drawings in place, with a small swirl on the way
                        const e = smooth(clamp((morph - depth[n] * 0.4) / 0.6));
                        const swell = Math.sin(e * Math.PI) * a.scale * 1.2;
                        const nx = x;
                        const ny = y;
                        pointAt(old, n, angle);
                        x = mix(out.x, nx, e) + (rx[n] - 0.5) * swell * 2;
                        y = mix(out.y, ny, e) + (ry[n] - 0.5) * swell * 2;
                        size = mix(old.size, a.size, e);
                    }
                }

                if (useSpring) {
                    if (steps > 0 && pointerFresh) {
                        const dx = x + ox[n] - pointer.x;
                        const dy = y + oy[n] - pointer.y;
                        const d = Math.hypot(dx, dy);
                        if (d < R && d > 0.01) {
                            const f = (1 - d / R) * 2.6;
                            vx[n] += (dx / d) * f;
                            vy[n] += (dy / d) * f;
                        }
                    }
                    for (let s = 0; s < steps; s++) {
                        vx[n] = (vx[n] - ox[n] * 0.045) * 0.86;
                        vy[n] = (vy[n] - oy[n] * 0.045) * 0.86;
                        ox[n] += vx[n];
                        oy[n] += vy[n];
                    }
                    const e = Math.abs(ox[n]) + Math.abs(oy[n]) + Math.abs(vx[n]) + Math.abs(vy[n]);
                    if (e > moved) moved = e;
                    x += ox[n];
                    y += oy[n];
                }

                px[n] = x;
                py[n] = y;
                if (x < -10 || y < -10 || x > W + 10 || y > H + 10) continue;

                const c = ORANGES[tone[n]];
                if (orange >= 1 || !photoRgb) {
                    // A few pixels flash pale at any moment, so a finished drawing still feels alive
                    ctx.fillStyle = settled && !calm && (n * 7919 + glimmerSeed * 104729) % 53 === 0 ? '#ffd9c2' : ORANGE_CSS[tone[n]];
                } else {
                    const q = photoRgb[n];
                    ctx.fillStyle = orange <= 0 ? `rgb(${q[0]},${q[1]},${q[2]})`
                        : `rgb(${mix(q[0], c[0], orange) | 0},${mix(q[1], c[1], orange) | 0},${mix(q[2], c[2], orange) | 0})`;
                }
                ctx.globalAlpha = alpha;
                ctx.fillRect(x - size / 2, y - size / 2, size, size);
            }
            if (useSpring && steps > 0) {
                energy = moved;
                if (moved <= 0.02) [ox, oy, vx, vy].forEach(list => list.fill(0));
            }

            debris = debris.filter(d => d.life > 0);
            debris.forEach(d => {
                for (let s = 0; s < steps; s++) {
                    d.vy += 0.22;
                    d.vx *= 0.98;
                    d.x += d.vx;
                    d.y += d.vy;
                    d.life -= 0.022;
                }
                ctx.globalAlpha = Math.ceil(clamp(d.life) * 4) / 4;
                ctx.fillStyle = d.c;
                ctx.fillRect(Math.round(d.x / 2) * 2, Math.round(d.y / 2) * 2, d.size, d.size);
            });
            ctx.globalAlpha = 1;
        };

        const start = () => {
            buildPhoto();
            Object.entries(DRAWINGS).forEach(([name, rows]) => { shapes[name] = buildDrawing(rows); });
            const list = (fill) => Float32Array.from({ length: N }, fill);
            rx = list(Math.random);
            ry = list(Math.random);
            depth = list(Math.random);
            tone = Uint8Array.from({ length: N }, () => Math.floor(Math.random() * ORANGES.length));
            [ox, oy, vx, vy, px, py] = Array.from({ length: 6 }, () => new Float32Array(N));
            order = Array.from({ length: N }, (_, n) => n);
            for (let n = N - 1; n > 0; n--) {
                const m = Math.floor(Math.random() * (n + 1));
                [order[n], order[m]] = [order[m], order[n]];
            }
            layout();
            if (window.scrollY < H * 0.3) introAt = performance.now();
        };
        if (photo.complete && photo.naturalWidth) start();
        else {
            photo.addEventListener('load', start, { once: true });
        }

        avatar.addEventListener('click', () => { photoPixelsUntil = performance.now() + 1500; });
        // Clicking anywhere knocks some pixels loose
        window.addEventListener('pointerdown', (e) => {
            if (e.button === 0) burst(e.clientX, e.clientY);
        }, { passive: true });

        return { frame, layout: () => { if (N) layout(); }, setShape, burst };
    })();

    // ------------------------------------------------------------------ Hero
    const hero = $('hero');
    const heroText = hero.querySelector('.hero-text');
    const heroAvatar = hero.querySelector('.hero-avatar');
    const heroCue = hero.querySelector('.scroll-cue');
    const stackedHero = window.matchMedia('(max-width: 1024px)');

    // The letters of the name drift apart as you leave, and lean away from the pointer while you are there
    const updateHero = (y) => {
        if (y > hero.offsetHeight * 1.1) return;
        const progress = clamp(y / hero.offsetHeight);
        const mid = (heroChars.length - 1) / 2;
        const boxes = pointer.x > -1000 && y < 200 ? heroChars.map(c => c.parentNode.getBoundingClientRect().left + c.offsetLeft - c.parentNode.offsetLeft) : null;
        heroChars.forEach((c, i) => {
            let x = (i - mid) * progress * 0.22;
            let lift = (i % 2 ? -1 : -0.35) * progress * 0.9;
            let near = 0;
            if (boxes) {
                const row = heroTitle.getBoundingClientRect();
                const dx = pointer.x - (boxes[i] + c.offsetWidth / 2);
                const dy = pointer.y - (row.top + row.height / 2);
                near = clamp(1 - Math.hypot(dx, dy * 0.8) / (row.height * 1.1));
                lift -= near * 0.12;
            }
            c.style.translate = `${x.toFixed(3)}em ${lift.toFixed(3)}em`;
            c.style.color = near > 0.45 ? 'var(--accent-primary)' : '';
        });
        heroText.style.opacity = (1 - clamp((progress - 0.35) / 0.5)).toFixed(3);
        heroAvatar.style.translate = stackedHero.matches ? '' : `0 ${(y * 0.14).toFixed(1)}px`;
        heroCue.style.opacity = (1 - clamp(progress * 6)).toFixed(3);
    };

    // ------------------------------------------------------------------ About
    const updateLead = (vh) => {
        const r = lead.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3));
        const reach = p * (leadWords.length + 5);
        leadWords.forEach((w, i) => { w.style.opacity = mix(0.14, 1, clamp((reach - i) / 5)).toFixed(2); });
    };

    const skillsFigure = $('skillsFigure');
    const skills = Array.from(document.querySelectorAll('.skills-list li'));
    let hoveredSkill = null;
    const activateSkill = (li) => {
        if (li.classList.contains('is-active')) return;
        skills.forEach(other => other.classList.toggle('is-active', other === li));
        swarm.setShape(skillsFigure, li.dataset.glyph);
    };
    skills.forEach(li => {
        li.addEventListener('pointerenter', (e) => {
            if (e.pointerType !== 'mouse') return;
            hoveredSkill = li;
            activateSkill(li);
        });
        li.addEventListener('pointerleave', () => { hoveredSkill = null; });
    });
    const updateSkills = (vh) => {
        if (hoveredSkill) return;
        let best = skills[0];
        let bestDistance = Infinity;
        skills.forEach(li => {
            const r = li.getBoundingClientRect();
            const d = Math.abs(r.top + r.height / 2 - vh * 0.5);
            if (d < bestDistance) {
                bestDistance = d;
                best = li;
            }
        });
        activateSkill(best);
    };

    // ------------------------------------------------------------------ Marquee
    const marquee = $('marquee');
    const rows = Array.from(marquee.querySelectorAll('.marquee-row')).map((el, i) => {
        const items = Array.from(el.children);
        // Enough copies to fill any screen while one set scrolls out of view
        for (let copy = 0; copy < 3; copy++) items.forEach(item => el.append(item.cloneNode(true)));
        return { el, x: 0, dir: i % 2 ? 1 : -1 };
    });
    let speed = 0;
    const updateMarquee = (dt, dy, vh) => {
        speed = mix(speed, clamp(dy * 0.9, -60, 60), 0.12);
        const r = marquee.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        rows.forEach(row => {
            const set = row.el.scrollWidth / 4;
            row.x += row.dir * (dt * 0.05 + speed);
            row.x = ((row.x % set) - set) % set; // stay within one set to the left
            row.el.style.transform = `translate3d(${row.x.toFixed(1)}px,0,0) skewX(${(-row.dir * speed * 0.25).toFixed(2)}deg)`;
        });
    };

    // ------------------------------------------------------------------ Projects
    // Desktop: the stage pins and scrolling moves the projects sideways.
    // Phones, short windows and reduced motion: a strip to swipe.
    // The arrows, dots, keyboard arrows and mouse drag work in both.
    const works = (() => {
        const section = $('projects');
        const carousel = $('projCarousel');
        const track = $('projTrack');
        const number = $('worksNumber');
        const prevBtn = $('projPrev');
        const nextBtn = $('projNext');
        const countEl = $('projCount');
        const dotsEl = $('projDots');
        const slides = Array.from(carousel.querySelectorAll('.slide'));
        const last = slides.length - 1;
        const pad = (n) => String(n).padStart(2, '0');
        let pinned = false;
        let current = -1;
        let aim = null; // the project an arrow or dot is heading for, while the page is still moving
        let aimTimer;

        section.style.setProperty('--steps', last);

        const dots = slides.map((slide, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'carousel-dot';
            dot.setAttribute('aria-label', `Project ${i + 1}`);
            dot.addEventListener('click', () => goTo(i));
            dotsEl.appendChild(dot);
            return dot;
        });

        const setCurrent = (i) => {
            if (i === current) return;
            current = i;
            slides.forEach((slide, k) => slide.classList.toggle('is-active', k === i));
            dots.forEach((dot, k) => {
                dot.classList.toggle('is-active', k === i);
                dot.setAttribute('aria-current', k === i ? 'true' : 'false');
            });
            countEl.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
            prevBtn.disabled = i === 0;
            nextBtn.disabled = i === last;
            swarm.setShape(number, pad(i + 1));
        };

        // Pictures lose resolution the further they are from the middle: 12 pixels across at worst, sharp at rest
        const LEVELS = [180, 110, 64, 38, 22, 12];
        const mosaics = slides.map(slide => {
            const media = slide.querySelector('.slide-media');
            const canvas = document.createElement('canvas');
            canvas.style.display = 'none';
            media.append(canvas);
            const img = media.querySelector('img');
            img.loading = 'eager'; // needed before the picture itself is on screen
            const m = { img, canvas, level: -1 };
            img.addEventListener('load', () => { m.level = -1; update(); });
            return m;
        });
        const drawMosaic = (m, distance) => {
            const level = reducedMotion.matches || distance < 0.05 ? -2 : Math.min(LEVELS.length - 1, Math.floor((distance - 0.05) * 8));
            if (level === m.level || !m.img.naturalWidth) return;
            m.level = level;
            m.canvas.style.display = level === -2 ? 'none' : 'block';
            if (level === -2) return;
            const box = m.img.getBoundingClientRect();
            const ratio = m.img.offsetHeight / m.img.offsetWidth || box.height / box.width;
            const w = LEVELS[level];
            const h = Math.max(1, Math.round(w * ratio));
            m.canvas.width = w;
            m.canvas.height = h;
            // Same crop as object-fit: cover
            const s = Math.min(m.img.naturalWidth / w, m.img.naturalHeight / h);
            const mctx = m.canvas.getContext('2d');
            mctx.imageSmoothingQuality = 'high';
            mctx.drawImage(m.img, (m.img.naturalWidth - w * s) / 2, (m.img.naturalHeight - h * s) / 2, w * s, h * s, 0, 0, w, h);
        };

        const stride = () => slides[1].offsetLeft - slides[0].offsetLeft;
        const travel = () => section.offsetHeight - window.innerHeight; // scroll length while pinned

        const update = () => {
            let u; // position in the strip: 0 = first project, 1 = second ...
            if (pinned) {
                const raw = clamp(-section.getBoundingClientRect().top / travel()) * last;
                const i = Math.min(last - 1, Math.floor(raw));
                u = i + smooth(clamp((raw - i - 0.22) / 0.56)); // each project rests before the next slides in
                track.style.transform = `translate3d(${(-u * stride()).toFixed(1)}px,0,0)`;
            } else {
                u = carousel.scrollLeft / stride();
            }
            setCurrent(clamp(Math.round(u), 0, last));
            mosaics.forEach((m, i) => drawMosaic(m, Math.abs(u - i)));
        };

        function goTo(i) {
            const to = clamp(i, 0, last);
            const behavior = reducedMotion.matches ? 'instant' : 'smooth';
            aim = to;
            clearTimeout(aimTimer);
            aimTimer = setTimeout(() => { aim = null; }, 1200);
            if (pinned) {
                window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY + (to / last) * travel(), behavior });
            } else {
                carousel.scrollTo({ left: to * stride(), behavior });
            }
        }
        const step = (d) => goTo((aim === null ? current : aim) + d);
        prevBtn.addEventListener('click', () => step(-1));
        nextBtn.addEventListener('click', () => step(1));
        carousel.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            e.preventDefault();
            step(e.key === 'ArrowRight' ? 1 : -1);
        });
        // Tabbing to a link in another project brings that project in
        slides.forEach((slide, i) => slide.addEventListener('focusin', (e) => {
            if (pinned && i !== current && e.target.matches(':focus-visible')) goTo(i);
        }));
        carousel.addEventListener('scroll', () => { if (!pinned) update(); }, { passive: true });

        // Drag with the mouse (touch already scrolls by itself)
        const drag = { active: false, moved: false, x: 0, from: 0, slide: 0 };
        carousel.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            Object.assign(drag, { active: true, moved: false, x: e.clientX, from: pinned ? window.scrollY : carousel.scrollLeft, slide: current });
        });
        window.addEventListener('pointermove', (e) => {
            if (!drag.active) return;
            const dx = e.clientX - drag.x;
            if (!drag.moved && Math.abs(dx) > 5) {
                drag.moved = true;
                carousel.classList.add('is-dragging');
            }
            if (!drag.moved) return;
            if (pinned) {
                const top = section.getBoundingClientRect().top + window.scrollY;
                const y = drag.from - dx * (travel() / last / (window.innerWidth * 0.6));
                window.scrollTo({ top: clamp(y, top, top + travel()), behavior: 'instant' });
            } else {
                carousel.scrollLeft = drag.from - dx;
            }
        });
        const endDrag = (e) => {
            if (!drag.active) return;
            drag.active = false;
            if (!drag.moved) return;
            const dx = e.clientX - drag.x;
            // A decisive pull moves one project on; a small one settles back
            const to = dx < -70 ? drag.slide + 1 : dx > 70 ? drag.slide - 1 : drag.slide;
            requestAnimationFrame(() => {
                goTo(to);
                setTimeout(() => carousel.classList.remove('is-dragging'), pinned ? 0 : 500);
            });
            setTimeout(() => { drag.moved = false; }, 0); // after the click that follows a drag
        };
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);
        carousel.addEventListener('click', (e) => {
            if (!drag.moved) return;
            e.preventDefault(); // a drag that ends over a link must not open it
            e.stopPropagation();
        }, true);

        // Pictures tilt towards the pointer
        slides.forEach(slide => {
            const media = slide.querySelector('.slide-media');
            media.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse' || reducedMotion.matches) return;
                const r = media.getBoundingClientRect();
                media.style.setProperty('--tilt-y', `${(((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2)}deg`);
                media.style.setProperty('--tilt-x', `${(((e.clientY - r.top) / r.height - 0.5) * -7).toFixed(2)}deg`);
            });
            media.addEventListener('pointerleave', () => {
                media.style.removeProperty('--tilt-x');
                media.style.removeProperty('--tilt-y');
            });
        });

        const setMode = () => {
            pinned = roomToPin.matches && !reducedMotion.matches;
            section.classList.toggle('is-pinned', pinned);
            if (pinned) carousel.scrollLeft = 0;
            else track.style.transform = '';
            mosaics.forEach(m => { m.level = -1; });
            update();
        };
        setMode();
        return { update, setMode };
    })();

    // ------------------------------------------------------------------ Blog
    // The words of the title slide in from alternate sides and meet as the section reaches the middle.
    // Chinese characters all come from the right, spread out, so they never pass through each other.
    const updateBlog = (vh) => {
        const r = blogTitle.getBoundingClientRect();
        if (r.top > vh + 100 || r.bottom < -100) return;
        const away = 1 - smooth(clamp((vh * 1.02 - r.top) / (vh * 0.5)));
        const zh = isZh();
        blogWords.forEach((w, i) => {
            const from = zh ? (i + 1) * 9 : (i % 2 ? 22 : -22);
            w.style.translate = `${(away * from).toFixed(2)}vw 0`;
        });
    };

    // ------------------------------------------------------------------ Contact
    const MAIL = 'wangsai0325@gmail.com';
    const mailFigure = $('mailFigure');
    const copyText = $('copyMailText');
    const burstMail = () => {
        const r = mailFigure.getBoundingClientRect();
        swarm.burst(r.left + r.width / 2, r.top + r.height / 2, { radius: 420, power: 34, loose: 24 });
    };
    const writeClipboard = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (e) {
            // Older browsers and plain-http previews
            const box = document.createElement('textarea');
            box.value = text;
            box.style.cssText = 'position:fixed;opacity:0';
            document.body.append(box);
            box.select();
            const ok = document.execCommand('copy');
            box.remove();
            return ok;
        }
    };
    let copyTimer;
    let copyLabel = null;
    $('copyMail').addEventListener('click', async () => {
        const ok = await writeClipboard(MAIL);
        if (copyLabel === null) copyLabel = copyText.textContent;
        copyText.textContent = ok ? (isZh() ? '已复制' : 'Copied') : MAIL;
        $('copyStatus').textContent = copyText.textContent;
        if (ok) {
            swarm.setShape(mailFigure, 'check');
            burstMail();
        }
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
            copyText.textContent = copyLabel;
            copyLabel = null;
            $('copyStatus').textContent = '';
            swarm.setShape(mailFigure, 'mail');
        }, 2200);
    });
    $('emailMeBtn').addEventListener('click', burstMail);

    // ------------------------------------------------------------------ Pointer extras
    if (finePointer.matches) {
        // Buttons lean towards the pointer
        document.querySelectorAll('[data-magnet]').forEach(el => {
            el.addEventListener('pointermove', (e) => {
                if (reducedMotion.matches) return;
                const r = el.getBoundingClientRect();
                el.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px`;
            });
            el.addEventListener('pointerleave', () => { el.style.translate = ''; });
        });

        // The cursor frame carries a word over pictures and the blog link
        const LABELS = { view: ['View', '查看'], read: ['Read', '阅读'] };
        const ring = $('cursorRing');
        const dot = $('cursorDot');
        document.querySelectorAll('[data-cursor]').forEach(el => {
            el.addEventListener('pointerenter', () => {
                ring.dataset.label = LABELS[el.dataset.cursor][isZh() ? 1 : 0];
                ring.classList.add('has-label');
                dot.classList.add('has-label');
            });
            el.addEventListener('pointerleave', () => {
                ring.classList.remove('has-label');
                dot.classList.remove('has-label');
            });
        });
    }

    // ------------------------------------------------------------------ One loop drives everything
    let lastY = -1;
    let lastTime = performance.now();
    let refresh = true;
    const tick = (now) => {
        const y = Math.max(0, window.scrollY);
        const vh = window.innerHeight;
        const dt = Math.min(50, now - lastTime);
        const dy = lastY < 0 ? 0 : y - lastY;
        lastTime = now;
        if (dy !== 0 || refresh) {
            if (dy !== 0) hoveredSkill = null;
            works.update();
            updateSkills(vh);
            if (!reducedMotion.matches) {
                updateLead(vh);
                updateBlog(vh);
            }
        }
        if (!reducedMotion.matches) {
            if (dy !== 0 || refresh || now - pointer.movedAt < 100) updateHero(y);
            updateMarquee(dt, dy, vh);
        }
        refresh = false;
        lastY = y;
        swarm.frame(now);
        requestAnimationFrame(tick);
    };

    const relayout = () => {
        swarm.layout();
        refresh = true;
    };
    const changeMode = () => {
        // Drop whatever the animations left on the elements, then start again in the new mode
        [...heroChars, ...leadWords, ...blogWords, heroText, heroAvatar, heroCue].forEach(el => {
            el.style.translate = el.style.opacity = '';
        });
        works.setMode();
        relayout();
    };
    window.addEventListener('resize', relayout);
    roomToPin.addEventListener('change', changeMode);
    reducedMotion.addEventListener('change', changeMode);
    new ResizeObserver(relayout).observe(document.body);
    document.addEventListener('ws:language', () => {
        splitAll();
        copyLabel = null;
        relayout();
    });

    // The pinned stage makes the page longer than it was when the browser jumped to #projects and the like
    window.addEventListener('load', () => {
        relayout();
        const nav = performance.getEntriesByType('navigation')[0];
        const section = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
        if (section && (!nav || nav.type === 'navigate')) section.scrollIntoView({ behavior: 'instant' });
    });
    requestAnimationFrame(tick);

    // --- The way into story mode ---
    // The pixel flies to where story.html starts (middle, 40% down) while black spreads around it in
    // blocks, so the two pages read as one move.
    const door = $('storyDoor');
    door.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        e.preventDefault();
        if (document.querySelector('.door-wipe')) return;
        const box = door.querySelector('i').getBoundingClientRect();
        const from = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        const cover = document.createElement('canvas');
        const w = cover.width = window.innerWidth;
        const h = cover.height = window.innerHeight;
        cover.className = 'door-wipe';
        document.body.append(cover);
        const pen = cover.getContext('2d');
        const far = Math.hypot(Math.max(from.x, w - from.x), Math.max(from.y, h - from.y));
        const started = performance.now();
        const spread = (now) => {
            const t = Math.min(1, Math.max(0, now - started) / 850);
            const ease = t * t * (3 - 2 * t);
            pen.fillStyle = '#0c0c12';
            for (let y = 0, r = 0; y < h; y += 40, r++) {
                for (let x = 0, c = 0; x < w; x += 40, c++) {
                    const noise = ((c * 73 + r * 151) % 17) / 17;
                    if (Math.hypot(x + 20 - from.x, y + 20 - from.y) / far + noise * 0.16 < t * 1.18) pen.fillRect(x, y, 40, 40);
                }
            }
            const size = 18 + Math.sin(t * Math.PI) * 26;
            pen.fillStyle = '#ffffff';
            pen.fillRect(Math.round(from.x + (w / 2 - from.x) * ease - size / 2), Math.round(from.y + (h * 0.4 - from.y) * ease - size / 2), size, size);
            if (t < 1) requestAnimationFrame(spread); else location.href = door.href;
        };
        requestAnimationFrame(spread);
    });
    // Coming back with the browser's back button can show this page exactly as it was left
    window.addEventListener('pageshow', () => document.querySelector('.door-wipe')?.remove());
});
