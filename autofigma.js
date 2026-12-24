// Project page for AutoFigma-AppDesign: one artboard goes from blank to a finished screen.
//
//   stage    which scene is on, and how far its words have faded in (--show, --slide)
//   scenes   for each scene: where the artboard is (pose), what it shows (dress), and what is drawn around it
//   canvas   the dots of the design canvas move and zoom with the artboard, like the camera in a design tool
//
// The numbers are the ones of the example run in the skill's repository (examples/fitness-app/design).
(() => {
    const root = document.documentElement;
    const $ = (selector, from = document) => from.querySelector(selector);
    const $$ = (selector, from = document) => Array.from(from.querySelectorAll(selector));
    const [under, over] = [$('#under'), $('#over')].map((canvas) => canvas.getContext('2d'));
    if (!under || !over) return;
    root.classList.add('moving');

    const board = $('.board');
    const frameBox = $('.frame');
    const app = $('.app');
    const ai = $('.ai');
    const [BW, BH] = [393, 852]; // the artboard, in design pixels

    const zh = () => root.lang.startsWith('zh');
    const say = (en, cn) => (zh() ? cn : en);
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const ease = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };
    const part = (p, from, to) => clamp((p - from) / (to - from)); // progress between two points of a scene
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const seeded = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

    const FONT = '"Hanken Grotesk", "PingFang SC", "Microsoft YaHei UI", "Noto Sans SC", sans-serif';
    const INK = '#17181c';
    const SOFT = '#565a64';
    const BLUE = '#0a7cff';
    const RED = '#e5391b';

    let W = 0;
    let H = 0;
    let V = 0;
    let small = false;

    // ------------------------------------------------------------------ drawing
    const write = (c, text, x, y, size, { colour = INK, align = 'left', weight = 400, base = 'middle' } = {}) => {
        c.font = `${weight} ${size}px ${FONT}`;
        c.fillStyle = colour;
        c.textAlign = align;
        c.textBaseline = base;
        c.fillText(text, x, y);
    };
    const line = (c, x1, y1, x2, y2, colour, width = 1) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = colour; c.lineWidth = width; c.stroke(); };
    const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
    const cursor = (x, y, colour = BLUE) => {
        const c = over;
        c.save();
        c.translate(x, y);
        c.beginPath();
        [[0, 0], [5, 19], [9, 11.5], [17, 9]].forEach((q) => c.lineTo(...q));
        c.closePath();
        c.lineJoin = 'round';
        c.lineWidth = 5;
        c.strokeStyle = '#fff';
        c.stroke();
        c.lineWidth = 2;
        c.strokeStyle = c.fillStyle = colour;
        c.stroke();
        c.fill();
        c.restore();
    };

    // The artboard: centre, scale, and how much of it has been drawn (w, h)
    const now = { x: 0, y: 0, k: 1, w: 1, h: 1 };
    const at = (x, y) => [now.x + (x - BW / 2) * now.k, now.y + (y - BH / 2) * now.k];
    const select = (alpha, name) => {
        if (alpha <= 0) return;
        const c = over;
        const [x, y] = at(0, 0);
        const [w, h] = [BW * now.k * now.w, BH * now.k * now.h];
        c.save();
        c.globalAlpha = alpha;
        c.strokeStyle = BLUE;
        c.lineWidth = 1.5;
        c.strokeRect(x, y, w, h);
        [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([hx, hy]) => { c.fillStyle = '#fff'; c.fillRect(hx - 4, hy - 4, 8, 8); c.strokeRect(hx - 4, hy - 4, 8, 8); });
        write(c, name, x, y - 16, 14, { colour: BLUE });
        write(c, `${Math.round(BW * now.w)} × ${Math.round(BH * now.h)}`, x + w / 2, y + h + 20, 14, { colour: BLUE, align: 'center' });
        c.restore();
    };

    // ------------------------------------------------------------------ stage
    const acts = $$('.act').map((el) => ({ el, name: el.dataset.scene, stage: $('.stage', el), field: $('.field', el), from: 0, to: 0, show: -1, run: 0, f: null }));
    const act = Object.fromEntries(acts.map((a) => [a.name, a]));
    const pointer = { x: null, y: null, at: -1e9, act: '' };

    const measure = () => {
        W = under.canvas.clientWidth;
        H = under.canvas.clientHeight;
        small = W <= 860 && H > W;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        [under, over].forEach((c) => {
            c.canvas.width = Math.round(W * dpr);
            c.canvas.height = Math.round(H * dpr);
            c.setTransform(dpr, 0, 0, dpr, 0, 0);
        });
        V = acts[0].stage.offsetHeight;
        acts.forEach((a) => {
            const outer = a.el.getBoundingClientRect();
            a.from = outer.top + window.scrollY;
            a.to = a.from + outer.height - V;
            const [f, s] = [a.field.getBoundingClientRect(), a.stage.getBoundingClientRect()];
            let [top, end] = [f.top - s.top, f.bottom - s.top];
            if (small || a.name === 'pages') { // the words may need more room than the layout expects
                const words = $('.words', a.el);
                const [from, height] = [words.offsetTop, words.offsetHeight];
                if (from + height / 2 > V / 2 && small) end = Math.min(end, from - 18);
                else if (from + height + 18 > top) { const more = from + height + 18 - top; top += more; if (end > V) end += more; }
            }
            a.f = { x: f.left, y: top, w: f.width, h: end - top, cx: f.left + f.width / 2, cy: (top + end) / 2 };
        });
    };
    const fit = (f, share = 1) => Math.min(f.w / BW, f.h / BH) * share;
    const centred = (f, share) => ({ x: f.cx, y: f.cy, k: fit(f, share) });

    $$('.live').forEach((el) => {
        const name = el.closest('.act').dataset.scene;
        const set = (e) => Object.assign(pointer, { x: e.clientX, y: e.clientY, at: performance.now(), act: name });
        el.addEventListener('pointermove', set);
        el.addEventListener('pointerdown', set);
        el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pointer.at = -1e9; });
    });

    // ------------------------------------------------------------------ data
    // The 32 candidates on Behance, read on 9 November 2026: title, appreciations, views, and the name of a pick
    // or "out" if a hard filter removed the work
    const WORKS = [
        ["Fitness Mobile App Design", 1588, 27342, ""],
        ["Indore Cycling & Fitness Mobile App Design", 3201, 37372, ""],
        ["Workout & Fitness Tracker Mobile App UI UX Design", 895, 8038, ""],
        ["Bloomfit - Fitness Tracker App UI/UX Design", 295, 5818, ""],
        ["FitPulse Home Workout & Fitness App | UIUX Design", 663, 12384, ""],
        ["Fitness mobile app | UX/UI design", 439, 2584, "Femotion"],
        ["AI Habit & Fitness Tracker Mobile App | UI UX Design", 294, 5350, "NutriPal"],
        ["Home workout app for fitness", 515, 7648, ""],
        ["The Pace Club — Fitness App", 77, 1570, ""],
        ["SYRO — AI Gym Companion & Fitness App | Mobile UI/UX", 319, 1813, "out"],
        ["Fitness App | Gamification & Workouts | Mobile UX/UI", 187, 2097, ""],
        ["AI Food Calorie Tracker App UI/UX - Nutrition & Fitness", 410, 4624, ""],
        ["LGrow - Personal Coaching Fitness App | UX/UI", 939, 11412, "LGrow"],
        ["Genie Healthcare", 267, 3442, ""],
        ["AI Fitness & Health Mobile App", 200, 562, ""],
        ["AI Powered Fitness App & Web | UI/UX Design | Lockdin", 24, 275, ""],
        ["Health & Fitness App UI/UX Design", 2, 11, ""],
        ["Fitness Mobile App Design", 211, 898, ""],
        ["Fitness Coach Management — Mobile App & UI/UX Design", 217, 3490, ""],
        ["Veyra - Wellness & Fitness Mobile App Design", 144, 261, ""],
        ["Fitness App — UX Research & UI Design", 121, 551, ""],
        ["AI Fitness Mobile App Design", 87, 209, ""],
        ["YOGA — Fitness & Wellness Mobile App | UX/UI Case Study", 27, 192, ""],
        ["Fitness Mobile App Design", 78, 320, ""],
        ["Kolo: Daily Recovery Tracker", 163, 1980, "out"],
        ["Healthcare & Wellness Brand Identity System", 102, 418, "out"],
        ["PulseFit: Onboarding & Paywall Redesign", 31, 174, ""],
        ["Fitness & Workout Mobile App UI/UX Design", 7, 14, ""],
        ["FitFlow – A Fitness Mobile App Design", 1, 5, ""],
        ["Fitness App Pitch Deck — Investor Presentation Design", 10, 28, "out"],
        ["Gym Booking and Nutrition Mobile App UI/UX Design", 37, 124, ""],
        ["Redesign Kaimen | Fitness App | Website | HR Dashboard", 26, 109, "out"],
    ].map(([title, likes, views, state], i) => ({ title, likes, views, state, i }));
    const PICK = { Femotion: ['#c5ff74', INK], LGrow: ['#4b45f4', '#4b45f4'], NutriPal: ['#17181c', INK] };

    // The other screens of the example app in Dark, cut out of the overview picture: column and row in it
    const sheet = new Image();
    sheet.src = 'images/autofigma-dark.webp';
    let grey = null; // the same picture without colour
    sheet.addEventListener('load', () => {
        const canvas = Object.assign(document.createElement('canvas'), { width: sheet.naturalWidth, height: sheet.naturalHeight });
        const c = canvas.getContext('2d');
        c.drawImage(sheet, 0, 0);
        c.globalCompositeOperation = 'saturation';
        c.fillStyle = '#808080';
        c.fillRect(0, 0, canvas.width, canvas.height);
        grey = canvas;
    });
    const SCREENS = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 2], [1, 2], [2, 2], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3]];

    // ------------------------------------------------------------------ choices
    const LOOK = { accent: 'cyan', corner: '20', mode: 'light' };
    const chosen = { ...LOOK };
    let touched = false;
    const result = () => (touched ? chosen : LOOK); // the visitor's design, or the real one
    const label = () => {
        $$('.picks > div').forEach((group) => {
            const on = $('[aria-pressed="true"]', group);
            $('span', group).textContent = on ? `${zh() ? on.dataset.zh : on.dataset.en} · ${zh() ? on.dataset.fromZh : on.dataset.fromEn}` : '';
            $$('button', group).forEach((b) => b.setAttribute('aria-label', zh() ? b.dataset.zh : b.dataset.en));
        });
        split.input.setAttribute('aria-label', zh() ? split.input.dataset.zh : split.input.dataset.en);
    };
    const choose = (key, value) => {
        if (chosen[key] === value) return;
        chosen[key] = value;
        $$(`.picks [data-${key}]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[key] === value)));
        label();
    };
    $$('.picks button').forEach((b) => b.addEventListener('click', () => {
        touched = true;
        ['accent', 'corner', 'mode'].forEach((key) => { if (b.dataset[key]) choose(key, b.dataset[key]); });
    }));

    // The sentence is typed once, when the page opens
    const said = $('.say span');
    const type = (t) => {
        const whole = said.dataset.whole || (said.dataset.whole = said.textContent);
        wear('typed', Math.round(whole.length * clamp(t)), (n) => { said.textContent = whole.slice(0, n); });
    };

    // The line between the two answers, moved with the slider or on the artboard
    const split = { input: $('.split'), at: 0.5, moved: false };
    split.input.addEventListener('input', () => { split.moved = true; split.at = split.input.value / 100; });
    const again = $('.field', $("[data-scene='again']"));
    const drag = (e) => {
        if (e.pointerType === 'mouse' && !e.buttons) return;
        split.moved = true;
        split.at = clamp((e.clientX - at(0, 0)[0]) / (BW * now.k));
        split.input.value = Math.round(split.at * 100);
    };
    again.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') again.setPointerCapture(e.pointerId); drag(e); });
    again.addEventListener('pointermove', drag);

    // Only touch the page when something changes
    const worn = {};
    const wear = (key, value, how) => { if (worn[key] !== value) { worn[key] = value; how(value); } };
    const dress = ({ app: hasApp = true, wire = false, ai: hasAi = false, into = 0, fall = 0, look = LOOK, edits = null, paper = '#fff', say: hasSay = false, brief = -1, white = false, split = -1 }) => {
        wear('say', hasSay, (v) => board.classList.toggle('has-say', v));
        wear('brief', brief.toFixed(3), (v) => { board.classList.toggle('has-brief', brief >= 0); board.style.setProperty('--brief', v); });
        wear('white', white, (v) => app.classList.toggle('white', v));
        wear('split', split.toFixed(4), (v) => { board.classList.toggle('has-split', split >= 0); board.style.setProperty('--split', v); });
        wear('app', hasApp, (v) => board.classList.toggle('has-app', v));
        wear('ai', hasAi, (v) => board.classList.toggle('has-ai', v));
        wear('wire', wire, (v) => app.classList.toggle('wire', v));
        ['accent', 'corner', 'mode'].forEach((key) => wear(key, look[key], (v) => { app.dataset[key] = v; }));
        wear('into', into.toFixed(3), (v) => ai.style.setProperty('--in', v));
        wear('fall', fall.toFixed(3), (v) => ai.style.setProperty('--fall', v));
        wear('auditing', Boolean(edits), (v) => app.classList.toggle('auditing', v));
        if (edits) edits.forEach((e, i) => wear(`e${i}`, e.toFixed(3), (v) => app.style.setProperty(`--e${i + 1}`, v)));
        wear('paper', paper, (v) => { frameBox.style.background = v; });
    };

    // ------------------------------------------------------------------ scenes
    const LIKES = [0, Math.log10(4200)];
    const VIEWS = [Math.log10(4), Math.log10(52000)];
    let found = null;

    const MARKS = [
        // Values and sources from DESIGN.md: what was measured, where to look, how far the scene has to be
        { on: 0.14, y: 150, en: '16', source: 'Femotion, NutriPal' },
        { on: 0.4, y: 270, en: '≈ 20', source: 'NutriPal' },
        { on: 0.66, y: 496, en: '≈ 50', source: 'Femotion, LGrow' },
    ];
    const EDITS = [
        { from: 0.12, to: 0.24, box: [32, 273, 116, 16], y: 330 },
        { from: 0.42, to: 0.54, box: [204, 577, 74, 16], y: 600 },
        { from: 0.72, to: 0.84, box: [88, 703, 152, 13], y: 690 },
    ];

    const scenes = {
        // The frame is drawn once, when the page opens
        open: {
            select: 1,
            pose: (f) => centred(f, small ? 0.86 : 0.94),
            dress() {
                type(still.matches ? 1 : (performance.now() - born - 1500) / 1300);
                dress({ app: false, say: true });
            },
        },

        average: {
            select: 0.5,
            pose: (f) => centred(f, 1),
            dress: (p) => dress({ app: false, say: p <= 0.03, ai: p > 0.03 && p < 0.99, into: part(p, 0.03, 0.4), fall: ease(part(p, 0.7, 0.98)) }),
        },

        // The questions, and what was answered for the example app
        ask: {
            clip: 1,
            pose(f) {
                if (!small) return centred(f, 1);
                const k = Math.min(f.w / BW, f.h / 640); // only the upper part has something to read
                return { x: f.cx, y: f.y + (BH / 2) * k, k };
            },
            dress: (p) => dress({ app: false, brief: part(p, 0.02, 0.5) * 4 }),
        },

        // Every candidate at its place: views to the right, appreciations upwards
        pick: {
            pose: (f) => (small ? { x: f.x + f.w * 0.86, y: f.y + f.h * 0.72, k: fit(f, 0.42) } : { x: f.x + f.w * 0.88, y: f.cy, k: fit(f, 0.44) }),
            dress: () => dress({ app: false }),
            draw(f, p, time) {
                const c = under;
                const area = { x: f.x + (small ? 6 : 10), y: f.y + 14, w: f.w * (small ? 0.72 : 0.68), h: f.h - (small ? 40 : 60) };
                const [mw, mh] = small ? [11, 23] : [17, 36];
                write(c, say('more views →', '浏览更多 →'), area.x + area.w, area.y + area.h + 26, small ? 13 : 15, { colour: SOFT, align: 'right' });
                write(c, say('↑ more likes', '↑ 点赞更多'), area.x, area.y - 4, small ? 13 : 15, { colour: SOFT });
                const rest = ease(part(p, 0.42, 0.56)); // the others step back
                let near = null;
                const mine = pointer.act === 'pick' && time - pointer.at < 4000;
                WORKS.forEach((w) => {
                    w.x = area.x + mw + (area.w - mw * 2) * ((Math.log10(w.views) - VIEWS[0]) / (VIEWS[1] - VIEWS[0]));
                    w.y = area.y + area.h - mh / 2 - (area.h - mh * 1.6) * ((Math.log10(w.likes) - LIKES[0]) / (LIKES[1] - LIKES[0]));
                    if (mine) { const d = Math.hypot(w.x - pointer.x, w.y - pointer.y); if (d < 34 && (!near || d < near.d)) near = { w, d }; }
                });
                WORKS.forEach((w) => {
                    const into = ease(part(p, 0.02 + (w.i % 16) * 0.011, 0.12 + (w.i % 16) * 0.011));
                    if (!into) return;
                    const pick = PICK[w.state];
                    const grow = pick ? 1 + 0.55 * rest : 1;
                    const out = w.state === 'out' ? ease(part(p, 0.28, 0.42)) : 0;
                    c.save();
                    c.globalAlpha *= into * (1 - out) * (pick ? 1 : 1 - 0.62 * rest);
                    c.translate(w.x, w.y + (1 - into) * 24 + out * out * 160);
                    c.rotate(out * (seeded(w.i) - 0.5) * 2);
                    c.scale(grow, grow);
                    box(c, -mw / 2, -mh / 2, mw, mh, 3);
                    c.fillStyle = pick && rest > 0 ? pick[0] : w === near?.w ? BLUE : '#aeb2bd';
                    c.fill();
                    c.restore();
                    if (w.state === 'out' && p > 0.22 && p < 0.4) { c.save(); c.globalAlpha *= 1 - out; line(c, w.x - mw * 0.7, w.y + mh * 0.3, w.x + mw * 0.7, w.y - mh * 0.3, RED, 2); c.restore(); }
                });
                // The three picks send what they know to the artboard
                const send = part(p, 0.6, 0.9);
                WORKS.filter((w) => PICK[w.state]).forEach((w, i) => {
                    if (rest > 0) {
                        c.save();
                        c.globalAlpha *= rest;
                        const [lx, ly, align] = { Femotion: [-mw * 1.3, 0, 'right'], LGrow: [0, -mh * 0.78 - (small ? 10 : 14), 'center'], NutriPal: [-mw * 0.4, mh * 0.78 + (small ? 12 : 16), 'center'] }[w.state];
                        write(c, w.state, w.x + lx, w.y + ly, small ? 14 : 18, { align, weight: 500, colour: PICK[w.state][1] });
                        c.restore();
                    }
                    const k = ease(part(send, i * 0.16, 0.6 + i * 0.16));
                    if (!k) return;
                    const [tx, ty] = at(0, BH * (0.3 + 0.2 * i));
                    const [sx, sy] = [w.x + mw * 0.8, w.y];
                    const bend = Math.max(40, (tx - sx) * 0.5);
                    const q = (t) => { const u = 1 - t; return [u * u * u * sx + 3 * u * u * t * (sx + bend) + 3 * u * t * t * (tx - bend) + t * t * t * tx, u * u * u * sy + 3 * u * u * t * sy + 3 * u * t * t * ty + t * t * t * ty]; };
                    c.beginPath();
                    for (let t = 0; t <= k + 0.001; t += 0.025) c.lineTo(...q(Math.min(t, k)));
                    c.strokeStyle = PICK[w.state][0];
                    c.lineWidth = 3;
                    c.lineCap = 'round';
                    c.stroke();
                    if (!still.matches && k === 1) for (let n = 0; n < 2; n++) { const [dx, dy] = q((time / 1700 + n / 2 + i * 0.2) % 1); c.beginPath(); c.arc(dx, dy, 5, 0, 7); c.fillStyle = PICK[w.state][0]; c.fill(); }
                });
                if (near?.w !== found) {
                    found = near?.w;
                    const number = (n) => n.toLocaleString('en-US');
                    $('.found').textContent = found ? `${found.title} · ${say(`${number(found.likes)} likes, ${number(found.views)} views`, `${number(found.likes)} 点赞，${number(found.views)} 浏览`)}` : '';
                }
            },
        },

        // A grey first version under the grid. The camera goes from one measurement to the next.
        measure: {
            look(p) {
                let y = MARKS[0].y;
                MARKS.forEach((m, i) => { if (i) y = mix(y, m.y, ease(part(p, m.on - 0.12, m.on - 0.01))); });
                return y;
            },
            pose(f, p) {
                const k = Math.min(f.w / BW, (f.h / BH) * 2);
                const y = clamp(this.look(p), f.h / k / 2 - 30, BH - f.h / k / 2 + 40);
                return { x: f.cx, y: f.cy + (BH / 2 - y) * k, k };
            },
            clip: 1,
            dress: () => dress({ wire: true }),
            draw(f, p, time) {
                const c = over;
                const [x0, y0] = at(0, 0);
                const k = now.k;
                const into = ease(part(p, 0.02, 0.1));
                c.save();
                c.beginPath();
                const end = Math.min(y0 + BH * k, small ? f.y + f.h : H);
                c.rect(x0, Math.max(y0, 0), BW * k, end - Math.max(y0, 0));
                c.clip();
                c.globalAlpha *= into;
                // One line for every fourth pixel, a stronger one for every fortieth
                c.beginPath();
                for (let x = 0; x <= BW; x += 4) { if (x % 40) { c.moveTo(x0 + x * k, 0); c.lineTo(x0 + x * k, H); } }
                for (let y = 0; y <= BH; y += 4) { const sy = y0 + y * k; if (y % 40 && sy > 0 && sy < H) { c.moveTo(x0, sy); c.lineTo(x0 + BW * k, sy); } }
                c.strokeStyle = 'rgba(10,124,255,.09)';
                c.lineWidth = 1;
                c.stroke();
                c.beginPath();
                for (let x = 0; x <= BW; x += 40) { c.moveTo(x0 + x * k, 0); c.lineTo(x0 + x * k, H); }
                for (let y = 0; y <= BH; y += 40) { const sy = y0 + y * k; if (sy > 0 && sy < H) { c.moveTo(x0, sy); c.lineTo(x0 + BW * k, sy); } }
                c.strokeStyle = 'rgba(10,124,255,.26)';
                c.stroke();
                c.restore();

                const note = (m, x, y, align = 'left') => {
                    const size = small ? 25 : 34;
                    c.lineJoin = 'round';
                    const halo = (text, ty, s, weight) => { c.font = `${weight} ${s}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(255,255,255,.94)'; c.lineWidth = 8; c.strokeText(text, x, ty); c.fillStyle = RED; c.fillText(text, x, ty); };
                    halo(m.en, y, size, 500);
                    halo(m.source, y + size * 0.86, small ? 14 : 16, 500);
                };
                MARKS.forEach((m, i) => {
                    const g = ease(part(p, m.on, m.on + 0.07)) * (1 - (i < 2 ? ease(part(p, MARKS[i + 1].on - 0.1, MARKS[i + 1].on - 0.04)) : 0));
                    if (!g) return;
                    c.save();
                    c.globalAlpha *= g;
                    c.lineCap = 'round';
                    if (i === 0) {
                        [[0, 16], [377, 393]].forEach(([a, b]) => {
                            const [ax, ay] = at(a, 146);
                            const [bx, by] = at(b, 234);
                            c.fillStyle = 'rgba(229,57,27,.2)';
                            c.fillRect(ax, ay, (bx - ax), (by - ay) * g);
                            line(c, ax, (ay + by) / 2, mix(ax, bx, g), (ay + by) / 2, RED, 2.5);
                        });
                        note(m, ...at(30, 190));
                    } else if (i === 1) {
                        const [cx, cy] = at(36, 278);
                        c.beginPath();
                        c.arc(cx, cy, 20 * k, PI2 / 2, PI2 / 2 + (PI2 / 4) * g);
                        c.strokeStyle = RED;
                        c.lineWidth = 3.5;
                        c.stroke();
                        c.setLineDash([3, 5]);
                        line(c, cx, cy, cx - 20 * k * Math.SQRT1_2, cy - 20 * k * Math.SQRT1_2, RED, 2);
                        c.setLineDash([]);
                        note(m, cx + 14 * k, cy + 3 * k);
                    } else {
                        const [ax, ay] = at(196, 470);
                        const [, by] = at(196, 522);
                        const middle = (ay + by) / 2;
                        line(c, ax, mix(middle, ay, g), ax, mix(middle, by, g), RED, 2.5);
                        [ay, by].forEach((y) => line(c, ax - 9, mix(middle, y, g), ax + 9, mix(middle, y, g), RED, 2.5));
                        note(m, ax + 16, middle - (small ? 8 : 12));
                    }
                    c.restore();
                });

                if (pointer.act === 'measure' && time - pointer.at < 3500) {
                    const [px, py] = [(pointer.x - x0) / k, (pointer.y - y0) / k];
                    if (px >= 0 && py >= 0 && px <= BW && py <= BH) {
                        c.save();
                        line(c, x0, pointer.y, x0 + BW * k, pointer.y, BLUE, 1);
                        line(c, pointer.x, Math.max(0, y0), pointer.x, Math.min(small ? f.y + f.h : H, y0 + BH * k), BLUE, 1);
                        const left = px > BW * 0.62;
                        c.font = `500 15px ${FONT}`;
                        c.textAlign = left ? 'right' : 'left';
                        c.textBaseline = 'middle';
                        const [tx, ty] = [pointer.x + (left ? -14 : 14), pointer.y - 18];
                        const text = `x ${Math.round(px)}  y ${Math.round(py)}`;
                        c.lineJoin = 'round';
                        c.strokeStyle = 'rgba(255,255,255,.94)';
                        c.lineWidth = 7;
                        c.strokeText(text, tx, ty);
                        c.fillStyle = BLUE;
                        c.fillText(text, tx, ty);
                        c.restore();
                    }
                }
            },
        },

        // What happened, until the visitor takes over: all black, cyan with white text, cyan with dark text
        choose: {
            select: 0,
            pose: (f) => centred(f, small ? 0.96 : 1),
            dress(p) {
                if (!touched) choose('accent', p < 0.3 ? 'ink' : 'cyan');
                dress({ wire: p < 0.045, look: chosen, white: !touched && p >= 0.3 && p < 0.58 });
            },
            draw(f, p) {
                if (touched) return;
                [[0.36, 0.54, '1.81:1', RED, say('white text', '白字')], [0.62, 2, '10.31:1', '#0d8a44', say('dark text', '深色字')]].forEach(([from, to, ratio, colour, what]) => {
                    const g = ease(part(p, from, from + 0.05)) * (1 - ease(part(p, to, to + 0.04)));
                    if (!g) return;
                    const [x, y] = at(0, 496);
                    over.save();
                    over.globalAlpha *= g;
                    write(over, ratio, x - (small ? 10 : 26), y - (small ? 6 : 10), small ? 19 : 34, { colour, align: 'right', weight: 500 });
                    write(over, what, x - (small ? 10 : 26), y + (small ? 13 : 20), small ? 13 : 17, { colour, align: 'right' });
                    over.restore();
                });
            },
        },

        // The artboard takes its place among the others
        pages: {
            // Two rows of eight. The artboard is the fourth in the first row; on phones the rows slide by.
            place(f, p) {
                const h = small ? f.h * 0.47 : Math.min(f.h * 0.47, (f.w / 8.9) * (BH / BW));
                const w = (h * BW) / BH;
                const [sx, sy] = [w * 1.16, h * 1.08];
                const slide = small ? mix(2.6, -1.3, ease(part(p, 0.1, 0.95))) * sx : 0;
                return { w, h, spot: (n) => ({ x: f.cx + ((n % 8) - 3.5) * sx + slide * 0.9, y: f.cy + (Math.floor(n / 8) - 0.5) * sy }) };
            },
            pose(f, p) {
                const { h, spot } = this.place(f, p);
                return { ...spot(3), k: h / BH };
            },
            dress: () => dress({ look: { ...result(), mode: 'dark' }, paper: '#000' }),
            draw(f, p) {
                if (!sheet.complete || !sheet.naturalWidth) return;
                const c = under;
                const { w, h, spot } = this.place(f, p);
                const from = spot(3);
                let other = 0;
                for (let n = 0; n < 16; n++) {
                    if (n === 3) continue;
                    if (other === 2) other++; // Today is the artboard itself
                    const [column, row] = SCREENS[other++];
                    const to = spot(n);
                    const far = Math.hypot((to.x - from.x) / w, (to.y - from.y) / h);
                    const k = still.matches ? 1 : ease(part(p, 0.04 + far * 0.035, 0.22 + far * 0.035));
                    if (!k) continue;
                    c.save();
                    c.globalAlpha *= clamp(k * 2);
                    // The colour spreads from the artboard to the others
                    const tint = grey ? ease(part(p, 0.46 + far * 0.035, 0.56 + far * 0.035)) : 1;
                    const place = [column * 274 + 0.5, row * 587 + 0.5, 227, 492, mix(from.x, to.x, k) - w / 2, mix(from.y, to.y, k) - h / 2, w, h];
                    if (tint < 1) c.drawImage(grey, ...place);
                    if (tint) { c.globalAlpha *= tint; c.drawImage(sheet, ...place); }
                    c.restore();
                }
            },
        },

        // Three of the fixes happened on this very screen
        audit: {
            clip: 1,
            look(p) {
                let y = EDITS[0].y;
                EDITS.forEach((e, i) => { if (i) y = mix(y, e.y, ease(part(p, e.from - 0.16, e.from - 0.05))); });
                return y;
            },
            pose(f, p) {
                const k = Math.min(f.w / BW, (f.h / BH) * 1.9);
                const y = clamp(this.look(p), f.h / k / 2 - 20, BH - f.h / k / 2 + 20);
                return { x: f.cx, y: f.cy + (BH / 2 - y) * k, k };
            },
            dress: (p) => dress({ look: { ...result(), mode: 'light' }, edits: EDITS.map((e) => ease(part(p, e.from, e.to))) }),
            draw(f, p) {
                const c = over;
                let mouse = null;
                EDITS.forEach((e, i) => {
                    const seen = ease(part(p, e.from - 0.08, e.from - 0.03)) * (1 - (i < 2 ? ease(part(p, EDITS[i + 1].from - 0.18, EDITS[i + 1].from - 0.12)) : 0));
                    if (!seen) return;
                    const done = part(p, e.to, e.to + 0.03);
                    const [x, y] = at(e.box[0] - 5, e.box[1] - 4);
                    const target = $(`[data-edit='${i + 1}']`).offsetWidth;
                    const [w, h] = [(target + 10) * now.k, (e.box[3] + 8) * now.k];
                    c.save();
                    c.globalAlpha *= seen;
                    c.strokeStyle = done === 1 ? '#12a150' : BLUE;
                    c.lineWidth = 2;
                    box(c, x, y, w, h, 3);
                    c.stroke();
                    if (done > 0) {
                        c.beginPath();
                        c.arc(x + w + 18, y + h / 2, 11 * ease(done), 0, 7);
                        c.fillStyle = '#12a150';
                        c.fill();
                        c.beginPath();
                        [[-4.5, 0.2], [-1.2, 3.6], [4.8, -3.4]].forEach(([a, b]) => c.lineTo(x + w + 18 + a * done, y + h / 2 + b * done));
                        c.strokeStyle = '#fff';
                        c.lineCap = c.lineJoin = 'round';
                        c.stroke();
                    }
                    c.restore();
                    if (done < 1) mouse = [x + w + 4, y + h - 4, seen];
                });
                if (mouse) { over.save(); over.globalAlpha *= mouse[2]; cursor(mouse[0], mouse[1]); over.restore(); }
            },
        },

        // Both answers to the sentence on one artboard. The line between them can be moved.
        again: {
            select: 0,
            pose: (f) => centred(f, small ? 0.96 : 1),
            where: (p) => (split.moved ? split.at : mix(1, 0.5, ease(part(p, 0.12, 0.5)))),
            dress(p) {
                const v = this.where(p);
                if (!split.moved) split.input.value = Math.round(v * 100);
                dress({ look: result(), ai: true, into: 1, split: v });
            },
            draw(f, p) {
                const x = at(BW * this.where(p), 0)[0];
                const [top, end] = [at(0, 0)[1], Math.min(at(0, BH)[1], H)];
                const middle = Math.min((top + end) / 2, V - 60);
                line(over, x, top - 8, x, end + 8, INK, 2);
                over.beginPath();
                over.arc(x, middle, 17, 0, 7);
                over.fillStyle = INK;
                over.fill();
                [-1, 1].forEach((d) => {
                    over.beginPath();
                    [[4, -4.5], [8.5, 0], [4, 4.5]].forEach(([a, b]) => over.lineTo(x + a * d, middle + b));
                    over.strokeStyle = '#fff';
                    over.lineWidth = 2;
                    over.stroke();
                });
            },
        },

        end: {
            select: 1,
            pose: (f) => centred(f, small ? 0.9 : 0.94),
            dress: () => dress({ look: result() }),
        },
    };
    const PI2 = Math.PI * 2;

    // ------------------------------------------------------------------ one loop
    const born = performance.now();
    const items = $$('.states li');

    const frame = (time) => {
        const y = window.scrollY;
        const calm = still.matches;
        acts.forEach((a, i) => {
            const enter = i ? clamp((y - a.from - V * 0.1) / (V * 0.2)) : 1;
            const leave = i < acts.length - 1 ? clamp((y - a.to + V * 0.3) / (V * 0.2)) : 0;
            a.run = clamp((y - a.from) / (a.to - a.from));
            const show = calm ? Number(enter > 0.5 && leave < 0.5) : ease(enter) * (1 - ease(leave));
            if (show !== a.show) {
                a.show = show;
                a.el.style.setProperty('--show', show.toFixed(3));
                a.el.style.setProperty('--slide', calm ? 0 : (1 - ease(enter) - ease(leave)).toFixed(3));
                a.el.classList.toggle('is-live', show > 0.6);
            }
        });

        // Where the artboard is: in one scene, or on its way to the next
        const leaves = (i) => (i < acts.length - 1 ? acts[i].to - V * 0.24 : Infinity);
        let i = acts.findIndex((a, n) => y <= leaves(n));
        if (i < 0) i = acts.length - 1;
        const poseOf = (n) => scenes[acts[n].name].pose(acts[n].f, acts[n].run);
        const arrive = acts[i].from + V * 0.2;
        const raw = i && y < arrive ? clamp((y - leaves(i - 1)) / (arrive - leaves(i - 1))) : 1;
        const k = calm ? Math.round(raw) : ease(raw);
        const pose = poseOf(i);
        let tilt = 0;
        if (k < 1) {
            const a = poseOf(i - 1);
            pose.x = mix(a.x, pose.x, k);
            pose.y = mix(a.y, pose.y, k);
            pose.k = Math.exp(mix(Math.log(a.k), Math.log(pose.k), k)); // even zoom
            tilt = calm ? 0 : Math.sin(Math.PI * k) * (i % 2 ? -5 : 5);
        }
        Object.assign(now, pose);
        const gone = Math.max(0, y - acts[acts.length - 1].to);
        now.y -= gone;

        // Opening: the frame is dragged out with the pointer of a design tool
        const drawn = calm ? 1 : ease((time - born - 350) / 1300);
        now.w = Math.max(0.004, drawn);
        now.h = Math.max(0.004, drawn ** 1.25);
        // On phones a zoomed artboard ends where the words begin
        const floorOf = (n) => (small && scenes[acts[n].name].clip ? acts[n].f.y + acts[n].f.h : small && n === acts.length - 1 ? V : H + 60);
        const floor = (k < 1 ? mix(floorOf(i - 1), floorOf(i), k) : floorOf(i)) - gone;
        const [bx, by] = at(0, 0);
        const cut = Math.max(0, 1 - (floor - by) / (BH * now.k));
        const turn = (tilt * Math.PI) / 180;
        // The tilt goes round the centre of the artboard
        const [hw, hh] = [(BW * now.k) / 2, (BH * now.k) / 2];
        const tx = now.x - (hw * Math.cos(turn) - hh * Math.sin(turn));
        const ty = now.y - (hw * Math.sin(turn) + hh * Math.cos(turn));
        board.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg) scale(${now.k.toFixed(4)})`;
        wear('cut', drawn < 1 || cut > 0 ? `inset(0 ${((1 - now.w) * 100).toFixed(2)}% ${(Math.max(1 - now.h, cut) * 100).toFixed(2)}% 0)` : '', (v) => { board.style.clipPath = v; });
        // The look changes halfway between two scenes
        const wearing = k < 0.5 ? i - 1 : i;
        scenes[acts[wearing].name].dress(k < 0.5 || y > acts[i].from ? acts[wearing].run : 0);

        [under, over].forEach((c) => c.clearRect(0, 0, W, H));
        // Dots of the canvas, tied to the artboard; they thin out when the camera is far away
        let gap = 40 * now.k;
        while (gap < 26) gap *= 2;
        while (gap > 58) gap /= 2;
        under.fillStyle = 'rgba(23,24,28,.13)';
        const [ox, oy] = [((bx % gap) + gap) % gap, ((by % gap) + gap) % gap];
        for (let dx = ox; dx < W; dx += gap) for (let dy = oy; dy < H; dy += gap) under.fillRect(dx - 0.9, dy - 0.9, 1.8, 1.8);
        if (!tilt) {
            // A soft edge, so that the white artboard stands out from the canvas
            under.save();
            under.shadowColor = 'rgba(23,24,40,.16)';
            under.shadowBlur = 46;
            under.shadowOffsetY = 18 * Math.min(1, now.k + 0.3);
            under.fillStyle = '#fff';
            under.globalAlpha = drawn;
            under.fillRect(bx, by, BW * now.k * now.w, BH * now.k * Math.min(now.h, 1 - cut));
            under.restore();
        }

        acts.forEach((a) => {
            const scene = scenes[a.name];
            const near = a === acts[i] ? ease((k - 0.75) / 0.25) : 0;
            if (scene.select && near) {
                over.save();
                over.beginPath();
                over.rect(0, 0, W, Math.min(floor, H));
                over.clip();
                select(scene.select * near * (a.name === 'average' ? 1 - part(a.run, 0.02, 0.1) : 1), a.name === 'end' ? 'Today' : 'Frame 1');
                over.restore();
            }
            if (a.show <= 0 || !scene.draw || (a !== acts[i] && a !== acts[i - 1])) return;
            [under, over].forEach((c) => { c.save(); c.globalAlpha = a.show; });
            scene.draw(a.f, a.run, time);
            [under, over].forEach((c) => c.restore());
        });
        if (i === 0 && !calm && time - born < 2600) {
            const [cx, cy] = at(BW * now.w, BH * now.h);
            over.save();
            over.globalAlpha = 1 - ease((time - born - 2000) / 500);
            cursor(cx + 3, cy + 3);
            over.restore();
        }

        const fix = EDITS.filter((e) => act.audit.run >= e.from - 0.1).length - 1;
        items.forEach((li, n) => li.classList.toggle('is-now', n === fix));
        requestAnimationFrame(frame);
    };

    const copy = $('.copy');
    copy.addEventListener('click', () => {
        const done = () => {
            const before = copy.innerHTML;
            copy.textContent = zh() ? copy.dataset.doneZh : copy.dataset.doneEn;
            setTimeout(() => { copy.innerHTML = before; }, 1800);
        };
        navigator.clipboard?.writeText($('pre').textContent.trim()).then(done, () => window.getSelection().selectAllChildren($('pre')));
    });

    // The bars of a phone browser come and go while scrolling; only a new width needs a new layout there
    let wide = window.innerWidth;
    const touch = window.matchMedia('(hover: none)');
    window.addEventListener('resize', () => { if (touch.matches && window.innerWidth === wide) return; wide = window.innerWidth; measure(); });
    window.addEventListener('load', measure);
    document.addEventListener('ws:language', () => {
        delete said.dataset.whole; // app.js has just put the whole sentence there
        delete worn.typed;
        measure();
        label();
    });
    document.fonts.ready.then(measure);
    label();
    measure();
    requestAnimationFrame(frame);
})();
