// Home page: a story in six chapters, told by one set of pixels.
//
// Every chapter has something to do ("ask") and a result ("tell"). The same few thousand
// particles draw all of it: they are noise, a portrait, a rocket, a room, an app and a chart in turn.
// The words live in index.html (English) and app.js (Chinese), the colours at the top of story.css.
(() => {
    const $ = (sel, root = document) => root.querySelector(sel);
    const body = document.body;
    const canvas = $('#pixels');
    const ctx = canvas.getContext('2d');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const pick = (list) => list[Math.floor(Math.random() * list.length)];

    const ORDER = ['start', 'about', 'moon', 'room', 'figma', 'journey'];
    // Old links to sections of the previous home page still land somewhere sensible
    const ALIAS = { projects: 'moon', skills: 'about', blog: 'journey', contact: 'journey', hero: 'start' };
    const INKS = ['#1f3bff', '#c7bfff', '#b8ff5a', '#ff9fd0', '#e6ff4d', '#ffffff', '#23a98c'];

    // --- Words this script writes itself ---
    const WORDS = {
        en: {
            skip: 'Skip', next: 'Next',
            names: { start: 'One pixel', about: 'About', moon: 'Moon', room: 'Room', figma: 'App', journey: 'Your journey' },
            sec: (s) => `${s}s`, skipped: 'skipped', unseen: 'not opened', ref: (n) => `Reference ${n}`,
            notes: {
                start: () => 'woke it up', about: (s) => `${s.moved} sorted`,
                moon: (s) => (s.tries === 1 ? 'first try' : `${s.tries} launches`),
                room: () => 'door open', figma: () => '3 picked'
            },
            summary: (sec, solved) => `You spent ${sec} seconds here and solved ${solved === 5 ? 'all 5' : `${solved} of 5`} chapters.`,
            empty: 'You came straight here, so your map is still empty. Start again to draw it.',
            copied: 'Copied', failed: 'Copy did not work. The address is wangsai0325@gmail.com'
        },
        zh: {
            skip: '跳过', next: '继续',
            names: { start: '一个像素', about: '关于我', moon: '月球', room: '房间', figma: 'App', journey: '你的旅程' },
            sec: (s) => `${s}秒`, skipped: '跳过了', unseen: '没打开', ref: (n) => `参考 ${n}`,
            notes: {
                start: () => '叫醒了它', about: (s) => `归位 ${s.moved} 个`,
                moon: (s) => (s.tries === 1 ? '一次命中' : `发射 ${s.tries} 次`),
                room: () => '门开了', figma: () => '选了 3 个'
            },
            summary: (sec, solved) => `你在这里待了 ${sec} 秒，${solved === 5 ? '完成了全部 5 章' : `5 章里完成了 ${solved} 章`}。`,
            empty: '你直接来到了这里，所以旅程图还是空的。再来一次，把它画出来。',
            copied: '已复制', failed: '复制没有成功，邮箱是 wangsai0325@gmail.com'
        }
    };
    const words = () => WORDS[document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'];

    // --- What the visitor did (kept for this tab only, so coming back from a project works) ---
    const KEY = 'ws-story';
    let log = {};
    try { log = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { /* storage blocked */ }
    const of = (id) => (log[id] = log[id] || { ms: 0, tries: 0, moved: 0, done: false, skipped: false });
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(log)); } catch (e) { /* not critical */ } };

    // --- Particles ---
    let W = 0, H = 0, P = [], perm = [], fx = [], wipe = null, dirty = true;
    let bg = '#0c0c12', current = null, frame = 0;
    const pointer = { x: -999, y: -999, down: false };

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.round(clamp((W * H) / 420, 2300, 3000));
        while (P.length < count) P.push({ x: W / 2, y: H / 2, vx: 0, vy: 0, s: 0, c: '#fff', tx: W / 2, ty: H / 2, ts: 0, g: null, k: 0.05, wait: 0, next: null });
        P.length = count;
        perm = P.map((_, i) => i);
        dirty = true;
    };
    const shuffle = () => {
        for (let i = perm.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [perm[i], perm[j]] = [perm[j], perm[i]];
        }
    };
    // The particle that draws item i of the current list
    const at = (i) => P[perm[i]];
    const aim = (p, t, wait = 0) => {
        if (wait > 0) { p.next = t; p.wait = wait; return; }
        p.next = null;
        p.wait = 0;
        p.tx = t.x; p.ty = t.y; p.ts = t.s;
        p.c = t.c;
        p.g = t.g || null;
        p.k = t.k || 0.05;
    };
    // Give every particle a place in `list` ({ x, y, size, colour, group }). Spare ones shrink away.
    const assign = (list, stagger = 28) => {
        for (let i = 0; i < P.length; i++) {
            const p = at(i);
            const t = list[i] || { x: p.tx, y: p.ty, s: 0, c: p.c };
            if (!list[i] && p.g) { t.x = p.x; t.y = p.y; }
            aim(p, t, calm.matches ? 0 : Math.floor(Math.random() * stagger));
        }
        dirty = true;
    };
    // Loose pixels and rain stay off the words
    let text = null;
    const onText = (x, y) => text && x > text.x - 12 && x < text.x + text.w + 12 && y > text.y - 12 && y < text.y + text.h + 12;
    const dust = (n, colors) => Array.from({ length: n }, () => {
        let x, y, tries = 0;
        do { x = rand(0, W); y = rand(0, H); } while (tries++ < 20 && (onText(x, y) || y < 70 || y > H - 70));
        return { x, y, s: pick([3, 3, 6]), c: pick(colors), k: 0.012 };
    });

    const step = () => {
        let moving = false;
        const told = current && of(current).done;
        for (const p of P) {
            if (p.wait > 0) {
                moving = true;
                if (--p.wait === 0 && p.next) aim(p, p.next);
            }
            let tx = p.tx, ty = p.ty;
            if (p.g) {
                const cos = Math.cos(p.g.a || 0), sin = Math.sin(p.g.a || 0);
                tx = p.g.x + p.tx * cos - p.ty * sin;
                ty = p.g.y + p.tx * sin + p.ty * cos;
            }
            if (calm.matches) {
                if (p.x !== tx || p.y !== ty || p.s !== p.ts) moving = true;
                p.x = tx; p.y = ty; p.s = p.ts;
                continue;
            }
            p.vx = (p.vx + (tx - p.x) * p.k) * (p.k > 0.3 ? 0.4 : 0.8);
            p.vy = (p.vy + (ty - p.y) * p.k) * (p.k > 0.3 ? 0.4 : 0.8);
            if (told) { // finished pictures still give way to the pointer
                const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < 4900) {
                    const push = (1 - Math.sqrt(d2) / 70) * 2.4 / (Math.sqrt(d2) + 1);
                    p.vx += dx * push; p.vy += dy * push;
                }
            }
            p.x += p.vx; p.y += p.vy;
            p.s += (p.ts - p.s) * 0.16;
            if (Math.abs(p.vx) + Math.abs(p.vy) > 0.06 || Math.abs(p.ts - p.s) > 0.1) moving = true;
        }
        for (const f of fx) {
            f.life--;
            if (f.to) { f.x += (f.to.x - f.x) * 0.14; f.y += (f.to.y - f.y) * 0.14; } else { f.x += f.vx; f.y += f.vy; f.vy += f.g || 0; }
        }
        if (fx.length) { fx = fx.filter(f => f.life > 0); moving = true; }
        if (wipe && (wipe.t += 1 / 42) >= 1) { wipe = null; moving = true; }
        return moving || !!wipe;
    };

    const draw = () => {
        ctx.fillStyle = wipe ? wipe.from : bg;
        ctx.fillRect(0, 0, W, H);
        if (wipe) { // the new colour spreads in blocks from where the visitor last acted
            const b = 40, far = Math.hypot(Math.max(wipe.x, W - wipe.x), Math.max(wipe.y, H - wipe.y));
            ctx.fillStyle = bg;
            for (let y = 0, r = 0; y < H; y += b, r++) {
                for (let x = 0, c = 0; x < W; x += b, c++) {
                    const noise = ((c * 73 + r * 151) % 17) / 17;
                    if (Math.hypot(x + 20 - wipe.x, y + 20 - wipe.y) / far + noise * 0.16 < wipe.t * 1.18) ctx.fillRect(x, y, b, b);
                }
            }
        }
        const scene = SCENES[current];
        if (scene && scene.under) scene.under();
        let last = '';
        for (let i = 0; i < P.length; i++) {
            const p = at(i);
            if (p.s < 0.8) continue;
            if (p.c !== last) ctx.fillStyle = last = p.c;
            const s = Math.ceil(p.s);
            ctx.fillRect(Math.round(p.x - p.s / 2), Math.round(p.y - p.s / 2), s, s);
        }
        for (const f of fx) { ctx.fillStyle = f.c; ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s); }
        if (scene && scene.over) scene.over();
    };

    const burst = (x, y, n, colors, speed = 9) => {
        if (calm.matches) return;
        for (let i = 0; i < n; i++) {
            const a = rand(0, Math.PI * 2), v = rand(2, speed);
            fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.12, life: rand(20, 55), s: pick([4, 6, 9]), c: pick(colors) });
        }
    };

    // --- Turning drawings and pictures into lists of pixels ---
    const boxOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
    const figure = () => boxOf($('.figure', $('#' + current)));
    const small = document.createElement('canvas');
    const sampler = small.getContext('2d', { willReadFrequently: true });

    const picture = (img, max) => {
        const r = boxOf(img);
        let cell = Math.max(4, Math.floor(Math.sqrt((r.w * r.h) / (max * 1.8))));
        for (;; cell++) {
            const cols = Math.max(1, Math.round(r.w / cell)), rows = Math.max(1, Math.round(r.h / cell));
            small.width = cols;
            small.height = rows;
            sampler.imageSmoothingQuality = 'high';
            sampler.drawImage(img, 0, 0, cols, rows);
            const d = sampler.getImageData(0, 0, cols, rows).data;
            const list = [];
            for (let i = 0; i < cols * rows; i++) {
                if (d[i * 4 + 3] < 128) continue;
                const hex = [0, 1, 2].map(n => Math.min(15, Math.round(d[i * 4 + n] / 17)).toString(16)).join('');
                list.push({ x: r.x + ((i % cols) + 0.5) * (r.w / cols), y: r.y + (Math.floor(i / cols) + 0.5) * (r.h / rows), s: cell + 0.4, c: '#' + hex });
            }
            if (list.length <= max) return list;
        }
    };
    const sprite = (rows, colors, u, g) => {
        const list = [];
        rows.forEach((row, y) => [...row].forEach((ch, x) => {
            if (colors[ch]) list.push({ x: (x - row.length / 2 + 0.5) * u, y: (y - rows.length / 2 + 0.5) * u, s: u + 0.6, c: colors[ch], g, k: 0.45 });
        }));
        return list;
    };

    // Timers belong to the chapter that set them and stop when the visitor leaves it
    let timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, calm.matches ? Math.min(ms, 50) : ms));

    // The result of a chapter: pixels gather into the picture, then the real picture takes over
    const reveal = async (dustColors, wait) => {
        const id = current;
        const img = $('.figure img', $('#' + id));
        try { await img.decode(); } catch (e) { /* shown as it is below */ }
        if (current !== id) return;
        later(() => {
            try {
                shuffle();
                assign(picture(img, P.length - 60), 40);
            } catch (e) { /* the browser will not let us read the picture (opened as a file) */ }
            later(() => img.classList.add('shown'), 1300);
            later(() => assign(dust(70, dustColors), 60), 1900);
        }, wait);
    };

    // --- Chapters ---
    // enter(): draw the "ask"; result(fresh): draw the "tell"; tick(): every frame while asking;
    // down/move/up: pointer; under/over: extra drawing on the canvas
    const SCENES = {
        start: {
            enter() {
                this.hold = 0;
                this.x = W / 2;
                this.y = H * 0.4;
                assign([{ x: this.x, y: this.y, s: 18, c: '#ffffff', k: 0.4 }], 1);
            },
            down() { this.holding = true; },
            up() { this.holding = false; },
            tick() {
                this.hold = clamp(this.hold + (this.holding ? 1 / 75 : -1 / 40), 0, 1);
                const p = at(0), h = this.hold;
                p.ts = 18 + (h === 0 ? (Math.floor(frame / 30) % 2) * 6 : h * h * 130);
                if (!calm.matches && h > 0) {
                    p.x = this.x + rand(-9, 9) * h;
                    p.y = this.y + rand(-9, 9) * h;
                }
                if (h >= 1) finish();
                return true;
            },
            result(fresh) {
                this.holding = false;
                shuffle();
                assign(Array.from(P, () => ({ x: rand(0, W), y: rand(0, H), s: pick([3, 6, 6, 9, 12]), c: pick(INKS), k: 0.006 })), 1);
                P.forEach(p => {
                    const a = rand(0, Math.PI * 2), v = rand(4, 46);
                    p.x = this.x; p.y = this.y;
                    p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v;
                });
                if (fresh && !calm.matches) later(() => go('about'), 2600);
            }
        },

        about: {
            colors: ['#8fa0ff', '#5a70ff', '#ffffff'],
            async enter() {
                this.cells = null;
                const img = $('#about img');
                try { await img.decode(); this.cells = current === 'about' && !of('about').done ? picture(img, P.length - 60) : null; } catch (e) { return; }
                if (!this.cells) return;
                const f = figure();
                this.r = Math.max(46, f.w * 0.09);
                this.left = this.cells.length;
                this.sorted = new Uint8Array(this.cells.length);
                shuffle();
                assign(this.cells.map(c => ({ x: rand(f.x, f.x + f.w), y: rand(f.y, f.y + f.h), s: c.s, c: pick(this.colors), k: 0.05 })));
            },
            move() {
                if (!this.cells) return;
                const s = of('about');
                this.cells.forEach((c, i) => {
                    if (this.sorted[i] || Math.hypot(c.x - pointer.x, c.y - pointer.y) > this.r) return;
                    this.sorted[i] = 1;
                    this.left--;
                    s.moved++;
                    aim(at(i), { ...c, k: 0.09 });
                });
                dirty = true;
                if (this.left < this.cells.length * 0.22) finish();
            },
            tick() {
                if (!this.cells || calm.matches || frame % 4) return false;
                for (let n = 0; n < 120; n++) { // static
                    const i = Math.floor(Math.random() * this.cells.length);
                    if (!this.sorted[i]) at(i).c = pick(this.colors);
                }
                return true;
            },
            result(fresh) {
                if (fresh && this.cells) { // keep the sorted pixels where they are, bring in the rest
                    this.cells.forEach((c, i) => { if (!this.sorted[i]) aim(at(i), c, calm.matches ? 0 : Math.floor(rand(1, 40))); });
                    later(() => $('#about img').classList.add('shown'), 1500);
                    later(() => assign(dust(70, this.colors), 60), 2100);
                } else reveal(this.colors, 0);
            }
        },

        moon: {
            colors: ['#ffffff', '#a598f5', '#17103d'],
            enter() {
                const f = figure();
                const u = clamp(Math.round(Math.min(f.w, f.h) / 95), 3, 7);
                this.R = Math.min(f.w, f.h) * 0.22;
                this.moon = { x: f.x + f.w * 0.76, y: f.y + this.R + f.h * 0.04 };
                this.rest = { x: f.x + f.w * (W < 700 ? 0.32 : 0.2), y: f.y + f.h * 0.76 };
                this.dist = Math.hypot(this.moon.x - this.rest.x, this.moon.y - this.rest.y);
                this.max = Math.min(150, this.dist * 0.4);
                this.speed = this.dist / 34;
                this.rocket = { x: this.rest.x, y: this.rest.y, a: 0.7 };
                this.ufo = { x: 0, y: 0, a: 0 };
                this.state = 'ready';
                of('moon').tries = 0;
                const list = [];
                let m = 5;
                while ((Math.PI * this.R * this.R) / (m * m) > P.length * 0.6) m++;
                const craters = [[-0.35, -0.3, 0.24], [0.3, 0.1, 0.3], [-0.2, 0.45, 0.17], [0.35, -0.5, 0.14], [-0.62, 0.15, 0.12]];
                for (let y = -this.R; y <= this.R; y += m) {
                    for (let x = -this.R; x <= this.R; x += m) {
                        if (Math.hypot(x, y) > this.R) continue;
                        const inCrater = craters.some(([cx, cy, cr]) => Math.hypot(x / this.R - cx, y / this.R - cy) < cr);
                        const shade = (x - y * 0.3) / this.R < -0.62;
                        list.push({ x: this.moon.x + x, y: this.moon.y + y, s: m + 0.4, c: inCrater ? '#ddd6ff' : shade ? '#efeaff' : '#ffffff' });
                    }
                }
                list.push(...sprite(['....ggggg....', '...ggwwwgg...', '..ggggggggg..', 'ddddddddddddd', '.dd.dd.dd.dd.', '...ddddddd...'], { g: '#23a98c', w: '#e6ff4d', d: '#17103d' }, u, this.ufo));
                list.push(...sprite(['.....d.....', '....ddd....', '...ddddd...', '...dwwwd...', '...dwwwd...', '...ddddd...', '...ddddd...', '...ddddd...', '..pdddddp..', '.ppdddddpp.', '.pp.ddd.pp.', '.p..bbb..p.', '....bbb....', '.....b.....'], { d: '#17103d', w: '#ffffff', p: '#ff5fae', b: '#1f3bff' }, u, this.rocket));
                list.unshift(...dust(60, ['#ffffff', '#a598f5']));
                shuffle();
                assign(list);
                this.moveUfo();
            },
            moveUfo() {
                const t = 0.52, sway = calm.matches ? 0.3 : Math.sin(frame / 48) * 0.24;
                const dx = this.moon.x - this.rest.x, dy = this.moon.y - this.rest.y;
                this.ufo.x = this.rest.x + dx * t - dy * sway;
                this.ufo.y = this.rest.y + dy * t + dx * sway - (of('moon').tries >= 2 ? (this.gone = Math.min(H * 1.4, (this.gone || 0) + 9)) : (this.gone = 0));
            },
            pull() {
                const dx = this.rest.x - pointer.x, dy = this.rest.y - pointer.y, d = Math.hypot(dx, dy) || 1;
                const len = Math.min(d, this.max);
                return { x: (dx / d) * len, y: (dy / d) * len, len };
            },
            down() {
                if (this.state === 'ready' && Math.hypot(pointer.x - this.rocket.x, pointer.y - this.rocket.y) < 90) this.state = 'aiming';
            },
            up() {
                if (this.state !== 'aiming') return;
                const pull = this.pull();
                if (pull.len < 24) { this.state = 'ready'; Object.assign(this.rocket, this.rest); return; }
                this.launch(pull);
            },
            launch(pull) {
                this.state = 'flying';
                this.age = 0;
                this.vx = (pull.x / this.max) * this.speed;
                this.vy = (pull.y / this.max) * this.speed;
            },
            // Space bar: a straight shot at the moon
            key() {
                if (this.state !== 'ready') return;
                const dx = this.moon.x - this.rest.x, dy = this.moon.y - this.rest.y - this.dist * 0.1, d = Math.hypot(dx, dy);
                this.launch({ x: (dx / d) * this.max, y: (dy / d) * this.max });
            },
            tick() {
                const r = this.rocket, s = of('moon');
                this.moveUfo();
                if (this.state === 'aiming') {
                    const pull = this.pull();
                    r.x = this.rest.x - pull.x;
                    r.y = this.rest.y - pull.y;
                    if (pull.len > 6) r.a = Math.atan2(pull.y, pull.x) + Math.PI / 2;
                } else if (this.state === 'flying' || this.state === 'hit') {
                    this.age++;
                    r.x += this.vx;
                    r.y += this.vy;
                    this.vy += this.speed * 0.005;
                    if (this.state === 'flying') {
                        const mx = this.moon.x - r.x, my = this.moon.y - r.y, d = Math.hypot(mx, my) || 1;
                        if (s.tries >= 2) { // after two misses the moon helps a little
                            this.vx += ((mx / d) * this.speed - this.vx) * 0.08;
                            this.vy += ((my / d) * this.speed - this.vy) * 0.08;
                        }
                        r.a = Math.atan2(this.vy, this.vx) + Math.PI / 2;
                        if (!calm.matches) fx.push({ x: r.x - this.vx * 2 + rand(-6, 6), y: r.y - this.vy * 2 + rand(-6, 6), vx: -this.vx * 0.1, vy: -this.vy * 0.1, life: 26, s: pick([4, 6, 8]), c: pick(['#ff5fae', '#ffffff', '#1f3bff']) });
                        if (d < this.R + 8) {
                            s.tries++;
                            burst(r.x, r.y, 70, ['#ffffff', '#ff5fae', '#17103d'], 12);
                            finish();
                            return true;
                        }
                        if (s.tries < 2 && Math.hypot(this.ufo.x - r.x, this.ufo.y - r.y) < 34) {
                            this.state = 'hit';
                            this.vx *= -0.4;
                            this.vy = -3;
                            burst(r.x, r.y, 26, ['#23a98c', '#e6ff4d', '#17103d']);
                        }
                    } else { r.a += 0.3; this.vy += 0.4; }
                    if (this.age > 260 || r.x > W + 60 || r.x < -60 || r.y > H + 60 || r.y < -H) {
                        s.tries++;
                        this.state = 'ready';
                        Object.assign(r, { x: this.rest.x, y: this.rest.y, a: 0.7 });
                    }
                }
                return true;
            },
            over() { // where the rocket would go
                if (this.state !== 'aiming') return;
                const pull = this.pull();
                let x = this.rocket.x, y = this.rocket.y, vx = (pull.x / this.max) * this.speed, vy = (pull.y / this.max) * this.speed;
                ctx.fillStyle = '#17103d';
                for (let i = 1; i < 28; i++) {
                    x += vx; y += vy; vy += this.speed * 0.005;
                    if (i > 3 && i % 2) ctx.fillRect(Math.round(x), Math.round(y), 6, 6);
                }
            },
            result(fresh) { reveal(this.colors, fresh ? 500 : 0); }
        },

        room: {
            colors: ['#23a98c', '#b8ff5a', '#7fd6bd'],
            enter() {
                const f = figure();
                const u = Math.max(3, Math.floor(Math.min(f.w / 66, f.h / 44)));
                const X = f.x + (f.w - 66 * u) / 2, Y = f.y + (f.h - 44 * u) / 2;
                this.u = u;
                this.roof = { x0: X + 20 * u, x1: X + 66 * u, y: Y + 7 * u };
                this.person = { x: 0, y: 0 };
                this.door = { x: 0, y: 0 };
                this.lamp = [];
                const cells = new Map();
                const add = (x, y, w, h, c, g) => {
                    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
                        const id = (g ? (g === this.door ? 'd' : 'p') : '') + i + ',' + j;
                        cells.set(id, { x: X + (i + 0.5) * u, y: Y + (j + 0.5) * u, s: u + 0.5, c, g, k: g ? 0.4 : 0.05, col: i });
                    }
                };
                add(0, 41, 66, 2, '#f2fff5');                                       // pavement
                add(23, 11, 40, 30, '#125c4f');                                     // inside
                add(20, 7, 46, 4, '#f2fff5');                                       // roof
                [23, 36, 49, 62].forEach(x => add(x, 11, 1, 30, '#f2fff5'));        // frame
                add(23, 39, 40, 2, '#f2fff5');
                add(42, 30, 16, 1, '#ff9fd0'); add(43, 31, 1, 8, '#ff9fd0'); add(56, 31, 1, 8, '#ff9fd0'); // desk
                add(47, 24, 8, 5, '#0a2f29'); add(48, 25, 6, 3, '#c7bfff'); add(46, 29, 10, 1, '#0a2f29');   // laptop
                add(59, 33, 2, 6, '#1f3bff'); add(58, 27, 3, 6, '#23a98c');         // plant
                add(25, 13, 10, 26, '#7fd6bd', this.door);                          // door
                add(32, 25, 1, 5, '#0a2f29', this.door);
                add(5, 20, 13, 2, '#ff9fd0', this.person); add(7, 18, 9, 2, '#ff9fd0', this.person); add(9, 17, 5, 1, '#ff9fd0', this.person); // umbrella
                add(11, 22, 1, 8, '#f2fff5', this.person);
                add(12, 23, 4, 4, '#ffd9c2', this.person); add(12, 22, 4, 2, '#0a2f29', this.person);
                add(11, 27, 6, 8, '#e6ff4d', this.person); add(12, 35, 2, 6, '#0a2f29', this.person); add(15, 35, 2, 6, '#0a2f29', this.person);
                // Flat pictures first, then what moves in front of them
                const list = [...cells.values()].sort((a, b) => (a.g ? (a.g === this.door ? 1 : 2) : 0) - (b.g ? (b.g === this.door ? 1 : 2) : 0));
                list.forEach((c, i) => {
                    if (c.g) return;
                    if (c.c === '#125c4f') this.lamp.push({ i, col: c.col });
                });
                shuffle();
                assign(list.slice(0, P.length));
                this.drops = Array.from({ length: Math.round(W / 13) }, () => ({ x: rand(0, W), y: rand(-H, H), v: rand(9, 17) }));
                this.slider = $('#unlock');
                this.slider.value = 0;
                this.lit = 0;
                this.goal = 0;
            },
            set(v) {
                this.goal = v / 100;
                if (v >= 97 && !this.opening) {
                    this.opening = true;
                    this.slider.disabled = true;
                    later(finish, 1100);
                }
            },
            release() { if (!this.opening) this.slider.value = this.goal = 0; },
            tick() {
                const v = this.lit = calm.matches ? this.goal : this.lit + (this.goal - this.lit) * 0.25;
                this.door.x = v * 11 * this.u;
                if (this.opening) this.person.x = Math.min(this.person.x + this.u * 0.36, 18 * this.u);
                for (const l of this.lamp) { // light follows the door
                    const p = at(l.i), on = (l.col - 23) / 39 < v;
                    if (p) (p.next || p).c = on ? '#d9ff9a' : '#125c4f';
                }
                return true;
            },
            under() {
                if (!this.drops || of('room').done || calm.matches) return;
                ctx.fillStyle = '#2f8f7b';
                for (const d of this.drops) {
                    d.y += d.v;
                    const floor = d.x > this.roof.x0 && d.x < this.roof.x1 ? this.roof.y : H;
                    if (d.y > floor) {
                        if (floor < H) fx.push({ x: d.x, y: floor - 4, vx: rand(-1.4, 1.4), vy: rand(-2.4, -1), g: 0.2, life: 12, s: 3, c: '#7fd6bd' });
                        d.y = rand(-H * 0.4, 0);
                        d.x = rand(0, W);
                    }
                    if (!onText(d.x, d.y)) ctx.fillRect(Math.round(d.x), Math.round(d.y), 3, 15);
                }
            },
            result(fresh) {
                this.opening = false;
                $('#unlock').disabled = false;
                reveal(this.colors, fresh ? 300 : 0);
            }
        },

        figma: {
            colors: ['#ffffff', '#1f3bff', '#ffd2ea'],
            enter() {
                this.chosen = [];
                document.querySelectorAll('#picks button').forEach(b => b.setAttribute('aria-pressed', 'false'));
                $('#picks').inert = false;
                this.count();
                const f = figure();
                const u = Math.floor(Math.min((f.w * 0.36) / 20, f.h / 36));
                this.phone = { x: f.x + f.w / 2 - 9 * u, y: f.y + f.h / 2 - 16 * u, u };
                shuffle();
                this.paint(28);
            },
            count() { $('#pickCount').textContent = `${this.chosen.length}/3`; },
            paint(stagger) {
                const { x, y, u } = this.phone, list = [];
                for (let j = -1; j <= 32; j++) for (let i = -1; i <= 18; i++) {
                    if (i < 0 || j < 0 || i > 17 || j > 31) list.push({ x: x + (i + 0.5) * u, y: y + (j + 0.5) * u, s: u + 0.5, c: '#2a0620' });
                }
                for (let j = 0; j < 32; j++) {
                    const ref = this.chosen[j < 11 ? 0 : j < 23 ? 1 : 2];
                    const from = ref === undefined ? AVERAGE : REFS[ref];
                    for (let i = 0; i < 18; i++) list.push({ x: x + (i + 0.5) * u, y: y + (j + 0.5) * u, s: u + 0.5, c: from[j][i] });
                }
                list.unshift(...dust(50, ['#ffffff', '#ffd2ea'])); // first, so it stays behind the phone
                assign(list, stagger);
            },
            choose(n, button) {
                if (this.chosen.length === 3 || of('figma').done) return;
                const had = this.chosen.indexOf(n);
                if (had >= 0) this.chosen.splice(had, 1); else this.chosen.push(n);
                button.setAttribute('aria-pressed', String(had < 0));
                this.count();
                const b = boxOf(button), { x, y, u } = this.phone;
                if (had < 0 && !calm.matches) {
                    for (let i = 0; i < 60; i++) {
                        fx.push({ x: rand(b.x, b.x + b.w), y: rand(b.y, b.y + b.h), life: rand(18, 34), s: 6, c: REFS[n][Math.floor(rand(0, 32))][Math.floor(rand(0, 18))], to: { x: rand(x, x + 18 * u), y: y + rand(0, 10) * u + (this.chosen.length - 1) * 11 * u } });
                    }
                }
                this.paint(30);
                if (this.chosen.length === 3) {
                    $('#picks').inert = true;
                    later(finish, 1300);
                }
            },
            result(fresh) { reveal(this.colors, fresh ? 200 : 0); }
        },

        journey: {
            enter() { this.result(); },
            result() {
                const w = words(), ids = ORDER.slice(0, 5);
                const sec = (id) => Math.round(of(id).ms / 1000);
                const seen = (id) => sec(id) > 0 && (of(id).done || of(id).ms > 1500);
                const most = Math.max(1, ...ids.map(sec));
                const total = ids.reduce((n, id) => n + sec(id), 0);
                const solved = ids.filter(id => of(id).done && !of(id).skipped).length;
                const any = ids.some(seen);
                $('#summary').textContent = any ? w.summary(total, solved) : w.empty;
                $('[data-i18n="s5_text"]').hidden = !any;
                $('#bars').replaceChildren(...ids.map(id => {
                    const li = document.createElement('li');
                    const note = !seen(id) ? w.unseen : of(id).done && !of(id).skipped ? w.notes[id](of(id)) : w.skipped;
                    li.innerHTML = '<span class="plot"><span class="value"></span></span><span class="name"></span><span class="note"></span>';
                    $('.value', li).textContent = seen(id) ? w.sec(sec(id)) : '';
                    $('.name', li).textContent = w.names[id];
                    $('.note', li).textContent = note;
                    return li;
                }));
                const list = [];
                document.querySelectorAll('#bars .plot').forEach((plot, n) => {
                    if (!seen(ids[n])) return;
                    const r = boxOf(plot), u = r.w > 80 ? 12 : 8;
                    const cols = Math.max(3, Math.min(6, Math.floor(r.w / u))), rows = Math.max(1, Math.round(((sec(ids[n]) / most) * (r.h - 44)) / u));
                    plot.style.setProperty('--h', rows * u);
                    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
                        list.push({ x: r.x + r.w / 2 + (i - (cols - 1) / 2) * u, y: r.y + r.h - 3 - (j + 0.5) * u, s: u - 2, c: '#1f3bff', k: 0.04 });
                    }
                });
                const chart = figure(); // nothing loose near the bars, where it could pass for data
                list.push(...dust(60, ['#ffffff', '#b9d400']).filter(d => d.y < chart.y - 10 || d.y > chart.y + chart.h || d.x < chart.x - 10));
                shuffle();
                assign(list.slice(0, P.length), 50);
            }
        }
    };

    // Six invented app screens to choose from, 18 x 32 pixels each, and the bland one nobody asked for
    const screen = (base, paint) => {
        const m = Array.from({ length: 32 }, () => Array(18).fill(base));
        paint((x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && i >= 0 && i < 18) m[j][i] = c; });
        return m;
    };
    const AVERAGE = screen('#f1edf0', (r) => {
        r(2, 2, 8, 2, '#c9c0c6');
        [6, 13, 20].forEach(y => { r(2, y, 14, 5, '#ddd5da'); r(3, y + 1, 3, 3, '#c9c0c6'); r(7, y + 1, 7, 1, '#c9c0c6'); });
        r(0, 28, 18, 4, '#ddd5da'); [3, 8, 13].forEach(x => r(x, 29, 2, 2, '#c9c0c6'));
    });
    const REFS = [
        screen('#e6ff4d', (r) => { r(2, 3, 13, 3, '#14180a'); r(2, 7, 9, 3, '#14180a'); r(2, 13, 14, 9, '#14180a'); r(4, 15, 5, 5, '#e6ff4d'); r(2, 24, 6, 1, '#14180a'); r(2, 27, 14, 3, '#1f3bff'); }),
        screen('#14142b', (r) => { r(2, 2, 6, 2, '#ffffff'); r(2, 6, 10, 3, '#b8ff5a'); [4, 7, 5, 10, 8].forEach((h, i) => r(2 + i * 3, 22 - h, 2, h, i === 3 ? '#b8ff5a' : '#5a5a8f')); r(2, 24, 14, 1, '#5a5a8f'); r(6, 27, 6, 3, '#ffffff'); }),
        screen('#6db7ff', (r) => { r(11, 3, 4, 4, '#ffffff'); r(0, 11, 18, 4, '#2f7de0'); r(3, 9, 8, 6, '#2f7de0'); r(0, 15, 18, 17, '#ffffff'); r(2, 17, 9, 2, '#123a7a'); r(2, 20, 13, 1, '#a9c8ee'); r(2, 26, 14, 3, '#123a7a'); }),
        screen('#ffffff', (r) => { r(2, 2, 10, 2, '#17103d'); ['#ff5fae', '#1f3bff', '#23a98c', '#e6ff4d'].forEach((c, i) => { r(2, 7 + i * 5, 4, 4, c); r(7, 8 + i * 5, 8, 1, '#17103d'); r(7, 10 + i * 5, 5, 1, '#c7bfff'); }); r(0, 28, 18, 4, '#17103d'); r(8, 29, 2, 2, '#ffffff'); }),
        screen('#bff0dc', (r) => { r(2, 2, 7, 2, '#0b4a40'); r(1, 6, 8, 8, '#0b4a40'); r(10, 6, 7, 5, '#23a98c'); r(10, 12, 7, 9, '#ff9fd0'); r(1, 15, 8, 6, '#ffffff'); r(1, 22, 16, 5, '#e6ff4d'); r(2, 29, 14, 1, '#0b4a40'); }),
        screen('#3a1d8a', (r) => { r(4, 4, 10, 10, '#ff9fd0'); r(3, 6, 12, 6, '#ff9fd0'); r(8, 8, 2, 2, '#3a1d8a'); r(3, 17, 12, 2, '#ffffff'); r(3, 21, 12, 1, '#7a5fd0'); r(3, 21, 7, 1, '#ff9fd0'); r(7, 25, 4, 4, '#ffffff'); r(3, 26, 2, 2, '#c7bfff'); r(13, 26, 2, 2, '#c7bfff'); })
    ];

    // --- Moving through the story ---
    const nextBtn = $('#next');
    const isAsking = () => current && !of(current).done;

    const refresh = () => {
        const w = words(), done = of(current).done;
        const el = $('#' + current);
        text = boxOf($(done ? '.tell' : '.ask', el) || $('.tell', el));
        el.classList.toggle('is-done', done);
        const ask = $('.ask', el);
        if (ask) ask.inert = done;
        $('.tell', el).inert = !done;
        body.classList.toggle('is-told', done);
        $('#nextText').textContent = done ? w.next : w.skip;
        nextBtn.style.visibility = current === 'journey' ? 'hidden' : '';
        [...$('#track').children].forEach((b, i) => {
            const id = ORDER[i];
            b.setAttribute('aria-label', w.names[id]);
            b.classList.toggle('is-done', of(id).done);
            if (id === current) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        });
    };
    const announce = () => {
        const el = $('#' + current);
        $('#announce').textContent = $(of(current).done ? '.tell h2' : '.ask h1, .ask h2', el).textContent;
    };

    const finish = (skipped = false) => {
        const s = of(current);
        if (s.done) return;
        s.done = true;
        s.skipped = skipped === true;
        save();
        timers.forEach(clearTimeout);
        timers = [];
        refresh();
        announce();
        SCENES[current].result(true);
    };

    const go = (id, { done = false, push = true } = {}) => {
        if (!SCENES[id]) id = 'start';
        timers.forEach(clearTimeout);
        timers = [];
        fx = [];
        const old = current && $('#' + current);
        if (old) {
            old.classList.remove('is-active');
            old.inert = true;
            const img = $('.figure img', old);
            if (img) img.classList.remove('shown');
        }
        const from = bg;
        current = id;
        const s = of(id);
        if (id === 'start') s.done = false;
        if (id === 'journey') s.done = true;
        if (done && !s.done) { s.done = true; s.skipped = true; }
        body.dataset.scene = id;
        bg = getComputedStyle(body).getPropertyValue('--bg').trim();
        if (from !== bg && !calm.matches && old) {
            const inside = pointer.x >= 0 && pointer.x <= W;
            wipe = { from, x: inside ? pointer.x : W / 2, y: inside ? pointer.y : H / 2, t: 0 };
        }
        const el = $('#' + id);
        el.inert = false;
        el.classList.add('is-active');
        refresh();
        announce();
        save();
        if (push) history.pushState(null, '', '#' + id);
        if (s.done) SCENES[id].result(false); else SCENES[id].enter();
        dirty = true;
    };

    const forward = () => {
        if (isAsking()) finish(true);
        else if (current !== 'journey') go(ORDER[ORDER.indexOf(current) + 1]);
    };
    const back = () => { const i = ORDER.indexOf(current); if (i > 0) go(ORDER[i - 1]); };
    // Scrolling cannot skip a chapter: it points at what to do instead
    const nudge = () => {
        const p = $('.prompt', $('#' + current));
        if (!p) return;
        p.classList.remove('is-nudged');
        void p.offsetWidth;
        p.classList.add('is-nudged');
    };

    ORDER.forEach(id => {
        $('#' + id).inert = true;
        const b = document.createElement('button');
        b.type = 'button';
        b.addEventListener('click', () => go(id));
        $('#track').append(b);
    });
    nextBtn.addEventListener('click', forward);

    // --- Pointer, wheel and keys ---
    const onControl = (e) => e.target.closest && e.target.closest('a, button, input, label, nav');
    const call = (name) => { const s = SCENES[current]; if (isAsking() && s[name]) s[name](); };
    let from = null;
    const track = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; dirty = true; };
    window.addEventListener('pointerdown', (e) => {
        track(e);
        if (onControl(e) || indexOpen()) return;
        from = { x: e.clientX, y: e.clientY };
        call('down');
        call('move');
    });
    window.addEventListener('pointermove', (e) => { track(e); if (!indexOpen()) call('move'); });
    window.addEventListener('pointerup', (e) => {
        track(e);
        const asking = isAsking();
        call('up');
        if (from && !asking && e.pointerType !== 'mouse') { // swipe between chapters once one is finished
            const dx = e.clientX - from.x;
            if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.5) (dx < 0 ? forward : back)();
        }
        from = null;
        if (e.pointerType !== 'mouse') pointer.x = pointer.y = -999;
    });
    window.addEventListener('pointercancel', () => { call('up'); from = null; });
    window.addEventListener('blur', () => { if (current === 'start') SCENES.start.up(); });
    window.addEventListener('contextmenu', (e) => { if (isAsking() && !onControl(e)) e.preventDefault(); });

    let wheelAt = 0;
    window.addEventListener('wheel', (e) => {
        if (indexOpen() || e.ctrlKey || Math.abs(e.deltaY) < 8) return;
        const now = performance.now(), quiet = now - wheelAt > 260;
        wheelAt = now; // one long flick counts once
        if (!quiet) return;
        if (e.deltaY < 0) back(); else if (isAsking()) nudge(); else forward();
    }, { passive: true });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && indexOpen()) { setIndex(false); $('#indexToggle').focus(); return; }
        if (indexOpen() || e.target.matches('input') || e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === 'ArrowRight' || e.key === 'PageDown') forward();
        else if (e.key === 'ArrowLeft' || e.key === 'PageUp') back();
        else if (e.key === ' ' && !onControl(e)) { e.preventDefault(); if (!e.repeat) call(current === 'start' ? 'down' : 'key'); }
    });
    window.addEventListener('keyup', (e) => { if (e.key === ' ' && current === 'start') SCENES.start.up(); });

    // --- Controls inside chapters ---
    const slider = $('#unlock');
    slider.addEventListener('input', () => SCENES.room.set(Number(slider.value)));
    ['pointerup', 'pointercancel'].forEach(n => slider.addEventListener(n, () => SCENES.room.release()));

    REFS.forEach((ref, n) => {
        const b = document.createElement('button');
        const c = document.createElement('canvas');
        b.type = 'button';
        c.width = 18;
        c.height = 32;
        const g = c.getContext('2d');
        ref.forEach((row, y) => row.forEach((color, x) => { g.fillStyle = color; g.fillRect(x, y, 1, 1); }));
        b.append(c);
        b.addEventListener('click', () => SCENES.figma.choose(n, b));
        $('#picks').append(b);
    });

    let copyTimer = 0;
    $('#copyMail').addEventListener('click', async (e) => {
        const b = e.currentTarget, mail = 'wangsai0325@gmail.com', r = boxOf(b);
        clearTimeout(copyTimer);
        try {
            await navigator.clipboard.writeText(mail);
            b.textContent = $('#copyStatus').textContent = words().copied;
            burst(r.x + r.w / 2, r.y, 40, ['#1f3bff', '#ffffff', '#14180a']);
        } catch (err) { b.textContent = $('#copyStatus').textContent = words().failed; }
        copyTimer = setTimeout(() => { b.textContent = mail; $('#copyStatus').textContent = ''; }, 2200);
    });
    $('#restart').addEventListener('click', () => { log = {}; go('start'); });

    // --- Index ---
    const index = $('#index');
    const indexOpen = () => !index.hidden;
    const setIndex = (open) => {
        index.hidden = !open;
        body.classList.toggle('index-open', open);
        $('#stage').inert = open;
        $('#indexToggle').setAttribute('aria-expanded', String(open));
        if (open) $('a', index).focus({ preventScroll: true });
    };
    $('#indexToggle').addEventListener('click', () => setIndex(!indexOpen()));
    document.querySelectorAll('.index a, .logo').forEach(a => a.addEventListener('click', (e) => {
        e.preventDefault();
        setIndex(false);
        const id = a.getAttribute('href').slice(1);
        go(id, { done: id !== 'start' });
    }));

    // --- Loop: fixed 60 steps a second, and nothing is drawn while nothing moves ---
    let before = 0, owed = 0;
    const loop = (now) => {
        const dt = Math.min(100, now - before);
        before = now;
        owed = Math.min(owed + dt, 50);
        if (current !== 'journey') of(current).ms += dt;
        let changed = dirty;
        while (owed >= 16) {
            owed -= 16.67;
            frame++;
            const s = SCENES[current];
            if (isAsking() && s.tick && s.tick()) changed = true;
            if (step()) changed = true;
        }
        if (changed) { dirty = false; draw(); }
        requestAnimationFrame(loop);
    };

    const place = () => { const id = location.hash.slice(1); return ALIAS[id] || id; };
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (window.innerWidth === W && Math.abs(window.innerHeight - H) < 1) return;
            resize();
            go(current, { push: false, done: of(current).done });
        }, 150);
    });
    window.addEventListener('popstate', () => { setIndex(false); go(place() || 'start', { push: false }); });
    window.addEventListener('pagehide', save);
    document.addEventListener('ws:language', () => {
        if (!current) return;
        refresh();
        document.querySelectorAll('#picks button').forEach((b, i) => b.setAttribute('aria-label', words().ref(i + 1)));
        if (current === 'journey') SCENES.journey.result();
    });

    resize();
    document.querySelectorAll('#picks button').forEach((b, i) => b.setAttribute('aria-label', words().ref(i + 1)));
    // A link to a chapter shows its result; the plain address starts the story
    const first = place();
    go(first || 'start', { push: false, done: !!first && first !== 'start' });
    requestAnimationFrame((now) => { before = now; loop(now); });
})();
