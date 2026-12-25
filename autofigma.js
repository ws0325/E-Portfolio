// Project page for AutoFigma-AppDesign: words or a conversation on the left, and the artboard that changes with them.
//
//   stage    which scene is on, and how far its words have faded in (--show, --slide)
//   chat     the window of the conversation. Only the scenes with data-chat use it; it leaves in between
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
    const INK = '#161412';
    const SOFT = '#6a6661';
    const ORANGE = '#ff8552'; // lines and shapes
    const DEEP = '#b23c0e'; // the orange for text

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
    const cursor = (x, y, colour = ORANGE) => {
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
        c.strokeStyle = ORANGE;
        c.lineWidth = 1.5;
        c.strokeRect(x, y, w, h);
        [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([hx, hy]) => { c.fillStyle = '#fff'; c.fillRect(hx - 4, hy - 4, 8, 8); c.strokeRect(hx - 4, hy - 4, 8, 8); });
        write(c, name, x, y - 16, 14, { colour: DEEP });
        write(c, `${Math.round(BW * now.w)} × ${Math.round(BH * now.h)}`, x + w / 2, y + h + 20, 14, { colour: DEEP, align: 'center' });
        c.restore();
    };

    // ------------------------------------------------------------------ stage
    const acts = $$('.act').map((el) => ({ el, name: el.dataset.scene, stage: $('.stage', el), field: $('.field', el), from: 0, to: 0, show: -1, run: 0, f: null }));
    const act = Object.fromEntries(acts.map((a) => [a.name, a]));
    const pointer = { x: null, y: null, at: -1e9, act: '' };

    let settled = () => {}; // set once the chat is there
    // Upright screens: the same picture as on a computer, from top to bottom: the words, the window of the conversation in its wide
    // shape, the artboard. A figure stands to the left of the artboard. Everything is shown as a whole.
    const EDGE = 18;
    const stand = (a) => {
        const set = (key, v) => a.el.style.setProperty(key, String(Math.round(v * 10) / 10));
        const words = $('.words', a.el);
        const top = $('.bar').offsetHeight + (a.name === 'open' ? 26 : 8);
        ['--size', '--gap'].forEach((key) => set(key, 0));
        set('--top', top);
        if ('chat' in a.el.dataset) {
            const from = Math.max(...$$('[data-chat] .words').map((el) => el.offsetHeight)) + top + 16;
            const high = Math.round(clamp(V * 0.36, 200, (W - 2 * EDGE) * 0.78)); // the window is wide, as on a computer
            chat.style.setProperty('--at', from);
            chat.style.setProperty('--high', high);
            const y = from + high + 20;
            return { x: EDGE, y, w: W - 2 * EDGE, h: V - EDGE - y };
        }
        if ($('.beside', a.el)) {
            const room = V - top - words.offsetHeight - 16 - 20;
            const size = Math.min(W * 0.5, (room * BW) / BH);
            const spare = room - (size * BH) / BW;
            const gap = 16 + spare * 0.2;
            const y = top + spare * 0.36 + words.offsetHeight + gap;
            set('--top', top + spare * 0.36);
            set('--gap', gap);
            set('--size', size);
            return { x: W - EDGE - size, y, w: size, h: (size * BH) / BW };
        }
        const label = scenes[a.name].select ? 20 : 0; // room for its name and its size
        const y = top + words.offsetHeight + 18 + label;
        return { x: EDGE, y, w: W - 2 * EDGE, h: V - 20 - label - y };
    };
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
        wsStops.acts(acts, V);
        acts.forEach((a) => {
            const [f, s] = [a.field.getBoundingClientRect(), a.stage.getBoundingClientRect()];
            const [top, end] = [f.top - s.top, f.bottom - s.top];
            a.f = small ? stand(a) : { x: f.left, y: top, w: f.width, h: end - top };
            a.f.cx = a.f.x + a.f.w / 2;
            a.f.cy = a.f.y + a.f.h / 2;
            const film = $('.beside .film', a.el);
            if (film && !small) film.style.width = '';
            else if (film) { // it stands on the height of the lower edge of the artboard, in the room that the lines above it leave
                film.style.width = '0';
                const box = film.parentElement;
                const above = film.previousElementSibling;
                const [wide, high] = getComputedStyle(film).aspectRatio.split('/').map(Number);
                const room = box.clientHeight - (above ? above.offsetTop + above.offsetHeight - box.offsetTop + 14 : 0);
                film.style.width = `${Math.floor(Math.min(box.clientWidth, (room * wide) / high, (a.f.w * 1.05 * wide) / high))}px`;
            } else if (small && a.name === 'pages') { // two of the eighteen places are free
                const { w, h, spot } = scenes.pages.place(a.f);
                const words = $('.words', a.el);
                a.el.style.setProperty('--x', Math.round((spot(16).x + spot(17).x) / 2 - words.offsetLeft));
                a.el.style.setProperty('--y', Math.round(spot(16).y - h / 2 - words.offsetTop));
                a.el.style.setProperty('--high', Math.round(Math.min(h, (w * 2.2 * 480) / 280)));
            }
            const who = $('.who', a.el);
            if (who) { // he stands to the right of the artboard, on the height of its lower edge
                const { x, y, k } = scenes[a.name].pose(a.f, 0);
                const right = x + (BW * k) / 2 - s.left;
                const film = who.firstElementChild.classList.contains('draw') ? { wide: 0.9, over: 0.1 } : { wide: 1, over: -0.04 };
                const tall = Math.min(BH * k * 0.6, (s.width - right - (small ? 4 : 24)) / (film.wide - film.over));
                who.style.setProperty('--right', Math.round(right - film.over * tall));
                who.style.setProperty('--foot', Math.round(y + (BH * k) / 2));
                who.style.setProperty('--tall', Math.round(tall));
            }
        });
        settled();
    };
    const fit = (f, share = 1) => Math.min(f.w / BW, f.h / BH) * share;
    const centred = (f, share) => ({ x: f.cx, y: f.cy, k: fit(f, share) });

    $$('.live').forEach((el) => {
        const name = el.closest('.act').dataset.scene;
        const set = (e) => Object.assign(pointer, { x: e.clientX, y: e.clientY, at: performance.now(), act: name });
        wsStops.hand(el, set, set);
        el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pointer.at = -1e9; });
    });

    // ------------------------------------------------------------------ data
    // Place in the ranking by popularity (0 = removed before), and Light or Dark for those that were looked at
    const RANK = [6, 1, 3, 16, 8, 7, 13, 4, 25, 0, 18, 5, 2, 14, 9, 24, 26, 10, 20, 12, 19, 17, 23, 11, 0, 0, 21, 22, 27, 0, 15, 0];
    const TONE = 'LDDLLLLD---LDxL--D-L---L------x-';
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
    ].map(([title, likes, views, state], i) => ({ title, likes, views, state, i, rank: RANK[i], tone: TONE[i] }));
    const PICK = { Femotion: ['#c5ff74', 'Light', '浅色'], LGrow: ['#4b45f4', 'Dark', '深色'], NutriPal: ['#17181c', 'Black and white', '黑白'] };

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
    wsStops.hand(again, (e) => { if (e.pointerType === 'mouse') again.setPointerCapture(e.pointerId); drag(e); }, drag);

    // Only touch the page when something changes
    const worn = {};
    const wear = (key, value, how) => { if (worn[key] !== value) { worn[key] = value; how(value); } };
    const dress = ({ app: hasApp = true, wire = false, ai: hasAi = false, into = 0, fall = 0, look = LOOK, edits = null, paper = '#fff', white = false, split = -1 }) => {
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
    const APPS = [['Fitness', '健身'], ['Recipes', '菜谱'], ['Budget', '记账'], ['Travel', '旅行'], ['Sleep', '睡眠'], ['Reading', '阅读'], ['Plants', '养花'], ['Pets', '宠物']];
    const template = new Image(); // the same template filled in for each of them
    template.src = 'images/autofigma-template.webp';
    const TREE = [['Today', 'Preview', 'Workout', 'Summary'], ['Library', 'Exercise'], ['Progress', 'Session'], ['Profile', 'Plan', 'Reminders', 'Account']];
    // Miniatures that stand for the works. The real pictures belong to their authors and are not shown.
    const LOOKS = {
        grey: { paper: '#dcd7cf', block: '#c8c1b7', accent: '#b8afa3' },
        x: { paper: '#e8e4dd', block: '#d5cfc6', accent: '#c2bab0' },
        L: { paper: '#ffffff', block: '#e9e5df', accent: '#cbc4ba' },
        D: { paper: '#1c1917', block: '#403a35', accent: '#766e65' },
    };
    const miniature = (c, w, h, { paper, block, accent }, n) => {
        const piece = (x, y, pw, ph, colour, round = 0.03) => { box(c, (x - 0.5) * w, y * h - h / 2, pw * w, ph * h, round * h); c.fillStyle = colour; c.fill(); };
        box(c, -w / 2, -h / 2, w, h, w * 0.15);
        c.fillStyle = paper;
        c.fill();
        const kind = n % 4;
        piece(0.1, 0.07, 0.42, 0.035, block, 0.01);
        if (kind === 0) { piece(0.1, 0.15, 0.8, 0.3, accent); [0.5, 0.62, 0.74].forEach((y) => piece(0.1, y, 0.8, 0.09, block, 0.02)); }
        if (kind === 1) { piece(0.1, 0.15, 0.37, 0.18, block); piece(0.53, 0.15, 0.37, 0.18, accent); piece(0.1, 0.37, 0.8, 0.27, block); piece(0.1, 0.69, 0.8, 0.14, block); }
        if (kind === 2) { c.beginPath(); c.arc(0, -h * 0.18, w * 0.3, 0, 7); c.strokeStyle = accent; c.lineWidth = w * 0.1; c.stroke(); piece(0.1, 0.55, 0.8, 0.12, block); piece(0.1, 0.71, 0.8, 0.12, block); }
        if (kind === 3) { piece(0.1, 0.15, 0.8, 0.12, block); [0.13, 0.24, 0.35, 0.46, 0.57, 0.68, 0.79].forEach((x, i) => { const tall = 0.08 + seeded(n * 7 + i) * 0.2; piece(x, 0.6 - tall, 0.07, tall, i === 4 ? accent : block, 0.01); }); piece(0.1, 0.66, 0.8, 0.17, block); }
        piece(0.22, 0.89, 0.56, 0.055, kind === 0 || kind === 2 ? accent : block, 0.028);
    };

    const MARKS = [
        // Values and sources from DESIGN.md: what was measured, where to look, how far the scene has to be
        { on: 0.14, y: 150, en: '16', source: 'Femotion, NutriPal' },
        { on: 0.4, y: 270, en: '≈ 20', source: 'NutriPal' },
        { on: 0.66, y: 496, en: '≈ 50', source: 'Femotion, LGrow' },
    ];
    const EDITS = [
        { from: 0.12, to: 0.24, box: [32, 273, 116, 16], y: 302 },
        { from: 0.42, to: 0.54, box: [204, 577, 74, 16], y: 600 },
        { from: 0.72, to: 0.84, box: [88, 703, 152, 13], y: 690 },
    ];

    // At the opening and at the end the artboard leaves room for the figure; upright it is never wider than its three fifths
    const beside = (f, share) => { const at = centred(f, share); return { ...at, x: at.x - f.w * 0.2, k: small ? Math.min(at.k, (f.w * 0.6) / BW) : at.k }; };
    const scenes = {
        // The frame is drawn once, when the page opens
        open: {
            select: 1,
            pose: (f) => beside(f, small ? 1 : 0.94),
            // The finished design comes first: what this is about can be seen at once
            dress() {
                const t = still.matches ? 9999 : performance.now() - born;
                dress({ app: t > 1500, wire: t < 2600 });
            },
        },

        average: {
            // One template, eight apps: the artboard is the first of them, the others are stamped next to it
            place(f) {
                const [cw, ch] = [f.w / 4, f.h / 2];
                const h = Math.min(ch - (small ? 22 : 40), ((cw * 0.88) * BH) / BW);
                return { h, w: (h * BW) / BH, spot: (n) => ({ x: f.x + cw * ((n % 4) + 0.5), y: f.y + ch * (Math.floor(n / 4) + 0.5) - (small ? 8 : 12) }) };
            },
            pose(f, p) {
                const { h, spot } = this.place(f);
                const [a, b, t] = [centred(f, 1), spot(0), ease(part(p, 0.4, 0.5))];
                return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), k: Math.exp(mix(Math.log(a.k), Math.log(h / BH), t)) };
            },
            dress: (p) => dress({ app: false, ai: p > 0.17 && p < 0.99, into: part(p, 0.19, 0.38), fall: ease(part(p, 0.83, 0.985)) }),
            draw(f, p) {
                const c = under;
                const { w, h, spot } = this.place(f);
                APPS.forEach((names, n) => {
                    const g = part(p, 0.48 + n * 0.018, 0.52 + n * 0.018);
                    const fall = part(p, 0.82 + ((n * 3) % 8) * 0.008, 0.97);
                    if (!g || fall === 1) return;
                    const { x, y } = spot(n);
                    if (n && template.complete && template.naturalWidth) {
                        const cut = template.naturalWidth / APPS.length;
                        c.save();
                        c.globalAlpha *= clamp(g * 3) * (1 - part(fall, 0.7, 1));
                        c.translate(x, y + fall * fall * V * 0.8);
                        c.rotate((seeded(n) - 0.5) * 1.3 * fall);
                        const k = 1 + (1 - ease(g)) * 0.35; // stamped from above
                        c.shadowColor = 'rgba(60,44,28,.16)';
                        c.shadowBlur = 16 + (k - 1) * 60;
                        c.shadowOffsetY = 6;
                        c.drawImage(template, cut * n, 0, cut, template.naturalHeight, (-w / 2) * k, (-h / 2) * k, w * k, h * k);
                        c.restore();
                    }
                    c.save();
                    c.globalAlpha *= g * (1 - part(p, 0.81, 0.85));
                    write(c, say(...names), x, y + h / 2 + (small ? 12 : 20), small ? 14 : 16, { align: 'center', colour: SOFT });
                    c.restore();
                });
            },
        },

        // The answers become a list of screens: one row for each tab, the artboard is the first of them
        ask: {
            place(f) {
                if (small) { // one small pile for each tab
                    const h = Math.min(f.h * 0.72, ((f.w / 4 - 28) * BH) / BW);
                    return { w: (h * BW) / BH, h, spot: (row, n) => ({ x: f.x + (f.w * (row + 0.5)) / 4 - 8 + n * 7, y: f.cy - 2 - n * 7 }) };
                }
                const [w, h] = [(f.h * (V < 520 ? 0.15 : 0.185) * BW) / BH, f.h * (V < 520 ? 0.15 : 0.185)];
                return { w, h, spot: (row, n) => ({ x: f.x + (f.w * (n + 0.5)) / 4, y: f.y + (f.h * (row + 0.5)) / 4 - 12 }) };
            },
            pose(f, p) {
                const { h, spot } = this.place(f);
                const [a, b, t] = [centred(f, 0.94), spot(0, 0), ease(part(p, 0.4, 0.54))];
                return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), k: Math.exp(mix(Math.log(a.k), Math.log(h / BH), t)) };
            },
            dress: () => dress({ app: false }),
            draw(f, p) {
                const c = under;
                const { w, h, spot } = this.place(f);
                TREE.forEach((names, row) => {
                    for (let n = names.length - 1; n >= 0; n--) {
                        const g = ease(part(p, 0.5 + row * 0.05 + n * 0.04, 0.6 + row * 0.05 + n * 0.04));
                        if (!g) continue;
                        const { x, y } = spot(row, n);
                        c.save();
                        c.globalAlpha *= g;
                        if (n && !small) { const from = spot(row, n - 1).x + w / 2; line(c, from + 8, y, mix(from + 8, x - w / 2 - 8, g), y, '#b3aba0', 2); }
                        if (row || n) {
                            c.shadowColor = 'rgba(60,44,28,.13)';
                            c.shadowBlur = 14;
                            c.shadowOffsetY = 5;
                            c.fillStyle = '#fff';
                            c.fillRect(x - (w * g) / 2, y - (h * g) / 2, w * g, h * g);
                            c.shadowColor = 'transparent';
                            c.strokeStyle = 'rgba(22,20,18,.12)';
                            c.strokeRect(x - (w * g) / 2, y - (h * g) / 2, w * g, h * g);
                        }
                        if (!n || !small) write(c, names[n], x, y + h / 2 + (V < 520 ? 11 : 20), V < 520 ? 12 : small ? 15 : 16, { align: 'center', colour: n ? SOFT : INK, weight: n ? 400 : 500 });
                        c.restore();
                    }
                });
            },
        },

        // A whole wall of candidates: they fly in, five drop out, the rest line up by popularity, sixteen are
        // looked at, three come to the front and turn into the artboard
        pick: {
            pose: (f) => centred(f, small ? 0.9 : 0.8),
            hide: (p) => p > 0.02 && p < 0.955,
            dress: (p) => dress({ app: p > 0.9, wire: p > 0.9 }),
            draw(f, p, time) {
                const c = under;
                const calm = still.matches;
                const low = small || V < 520;
                const head = low ? 40 : 104;
                const [cw, ch] = [f.w / 8, (f.h - head) / 4];
                const mh = Math.min(ch * 0.88, ((cw * 0.8) * BH) / BW);
                const mw = (mh * BW) / BH;
                const slot = (n) => [f.x + cw * ((n % 8) + 0.5), f.y + head + ch * (Math.floor(n / 8) + 0.5)];
                const front = ease(part(p, 0.72, 0.83));
                const join = ease(part(p, 0.89, 0.97));
                const mine = pointer.act === 'pick' && time - pointer.at < 4000 && p > 0.16 && front < 0.4;
                let near = null;
                const list = WORKS.map((w) => {
                    const [ax, ay] = slot((w.i * 13 + 5) % 32); // no order at first
                    const [bx, by] = slot(Math.max(0, w.rank - 1));
                    const sort = w.rank ? ease(part(p, 0.4 + w.rank * 0.0022, 0.47 + w.rank * 0.0022)) : 0;
                    let [x, y, k, turn, alpha] = [mix(ax, bx, sort), mix(ay, by, sort) - Math.sin(Math.PI * sort) * 10, 1, Math.sin(Math.PI * sort) * (seeded(w.i) - 0.5) * 0.5, 1];
                    // Out of the depth, past the camera
                    const start = seeded(w.i + 50) * 0.13;
                    const near0 = calm ? 1 : 1 - (1 - part(p, start, start + 0.13)) ** 3;
                    alpha = clamp(part(p, start, start + 0.05));
                    // not across the words: they are on the left, on phones above
                    x = mix(f.cx + (x - f.cx) * (small ? 2.6 : 1.1) + (small ? 0 : f.w * 0.22), x, near0);
                    y = mix(small ? f.cy + f.h * 0.3 + (y - f.y) * 0.9 : f.cy + (y - f.cy) * 2.6 + 80, y, near0);
                    k = mix(small ? 2.4 : 3, 1, near0);
                    turn += (1 - near0) * (seeded(w.i + 9) - 0.5) * 1.6;
                    const out = w.rank ? 0 : part(p, 0.3, 0.41);
                    if (!w.rank) { const fall = ease((out - 0.35) / 0.65); y += fall * fall * f.h * 0.5; turn += fall * (seeded(w.i) - 0.5) * 2.4; alpha *= 1 - fall; }
                    const look = 0.5 + w.rank * 0.0105;
                    const lit = w.rank && w.rank <= 16 ? ease(part(p, look, look + 0.02)) : 0;
                    const bump = w.rank && w.rank <= 16 ? Math.sin(Math.PI * part(p, look - 0.012, look + 0.035)) : 0;
                    k *= 1 + bump * 0.22;
                    const pick = PICK[w.state];
                    if (pick) {
                        const j = ['Femotion', 'LGrow', 'NutriPal'].indexOf(w.state);
                        const big = Math.min((f.w * 0.27) / mw, (f.h * 0.56) / mh);
                        x = mix(x, f.cx + (j - 1) * f.w * 0.325, front);
                        y = mix(y, f.cy + (small ? 4 : 6), front);
                        k = mix(k, big, front);
                        x = mix(x, now.x, join);
                        y = mix(y, now.y, join);
                        k = mix(k, (BH * now.k) / mh, join);
                        turn += Math.sin(Math.PI * join) * (j - 1) * 0.12;
                        alpha *= 1 - ease(part(p, 0.955, 0.995));
                    } else { k *= 1 - front * 0.16; alpha *= 1 - front * 0.87; alpha *= 1 - join; }
                    if (mine && !pick && w.rank + 1) { const d = Math.hypot((x - pointer.x) / cw, (y - pointer.y) / ch); if (d < 0.62 && (!near || d < near.d)) near = { w, d, x, y }; }
                    if (mine && pick) { const d = Math.hypot((x - pointer.x) / cw, (y - pointer.y) / ch); if (d < 0.62 && (!near || d < near.d)) near = { w, d, x, y }; }
                    return { w, x, y, k, turn, alpha, lit, bump, out, pick };
                });
                list.sort((a, b) => a.k - b.k || (a.pick ? 1 : 0) - (b.pick ? 1 : 0)).forEach((t) => {
                    if (t.alpha <= 0.01) return;
                    c.save();
                    c.globalAlpha *= t.alpha;
                    c.translate(t.x, t.y);
                    c.rotate(t.turn);
                    c.scale(t.k, t.k);
                    const grown = t.pick ? front : 0;
                    if (t.k > 1.05 || grown) { c.shadowColor = 'rgba(60,44,28,.22)'; c.shadowBlur = 26; c.shadowOffsetY = 10; }
                    miniature(c, mw, mh, LOOKS.grey, t.w.i);
                    c.shadowColor = 'transparent';
                    if (t.lit) {
                        c.save();
                        c.globalAlpha *= t.lit;
                        miniature(c, mw, mh, LOOKS[t.w.tone] || LOOKS.x, t.w.i);
                        if (grown) { c.globalAlpha *= grown; miniature(c, mw, mh, { ...LOOKS[t.w.tone], accent: t.pick[0] }, t.w.i); }
                        c.restore();
                    }
                    const ring = t.out ? DEEP : t.w === near?.w || t.bump > 0.05 ? ORANGE : '';
                    if (ring) {
                        c.globalAlpha *= t.out ? part(t.out, 0, 0.2) : t.w === near?.w ? 1 : t.bump;
                        box(c, -mw / 2 - 2, -mh / 2 - 2, mw + 4, mh + 4, mw * 0.17);
                        c.strokeStyle = ring;
                        c.lineWidth = small ? 1.5 : 2.5;
                        c.stroke();
                        if (t.out) [[-1, 1], [1, 1]].forEach(([a, b]) => line(c, -mw * 0.26 * a, -mw * 0.26 * b, mw * 0.26 * a, mw * 0.26 * b, DEEP, small ? 2 : 3.5));
                    }
                    c.restore();
                });
                // How many are left
                const left = Math.round(32 * part(p, 0.02, 0.19) - 5 * part(p, 0.32, 0.4) - 24 * part(p, 0.72, 0.82));
                if (left > 0) {
                    const size = low ? 36 : 86;
                    c.save();
                    c.globalAlpha *= 1 - join;
                    const [nx, ny] = [f.x + (cw - mw) / 2, f.y + (low ? 16 : 40)];
                    write(c, String(left), nx, ny, size, { weight: 500 });
                    const wide = c.measureText(String(left)).width;
                    write(c, left <= 3 ? say('picked', '个入选') : p < 0.3 ? say('candidates', '个候选') : say('left, by popularity', '个保留，按热度排序'), nx + wide + (low ? 8 : 16), ny + size * 0.2, low ? 15 : 21, { colour: SOFT });
                    c.restore();
                }
                if (front > 0.5) {
                    c.save();
                    c.globalAlpha *= part(front, small ? 0.94 : 0.5, 1) * (1 - part(join, 0, 0.3)); // on phones only when they stand side by side
                    list.filter((t) => t.pick).forEach((t) => {
                        const y = t.y + (mh * t.k) / 2 + (small ? 16 : 30);
                        write(c, t.w.state, t.x, y, small ? 15 : 22, { align: 'center', weight: 500 });
                        write(c, say(t.pick[1], t.pick[2]), t.x, y + (small ? 17 : 27), small ? 13 : 16, { align: 'center', colour: SOFT });
                    });
                    c.restore();
                }
                if (near) {
                    const number = (n) => n.toLocaleString('en-US');
                    const text = [near.w.title, say(`${number(near.w.likes)} likes, ${number(near.w.views)} views`, `${number(near.w.likes)} 次点赞，${number(near.w.views)} 次浏览`)];
                    const o = over;
                    o.font = `500 15px ${FONT}`;
                    const half = Math.max(...text.map((t) => o.measureText(t).width)) / 2;
                    const x = clamp(near.x, f.x + half, Math.max(f.x + half, f.x + f.w - half));
                    const y = near.y + mh / 2 + 16;
                    text.forEach((t, n) => {
                        o.textAlign = 'center';
                        o.textBaseline = 'middle';
                        o.lineJoin = 'round';
                        o.strokeStyle = 'rgba(244,241,236,.96)';
                        o.lineWidth = 9;
                        o.strokeText(t, x, y + n * 21);
                    });
                    text.forEach((t, n) => write(o, t, x, y + n * 21, 15, { align: 'center', weight: 500, colour: n ? SOFT : INK }));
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
                if (small) return centred(f, 1);
                const k = Math.min(f.w / BW, (f.h / BH) * 2);
                const y = clamp(this.look(p), f.h / k / 2 - 30, BH - f.h / k / 2 + 40);
                return { x: f.cx, y: f.cy + (BH / 2 - y) * k, k };
            },
            dress: () => dress({ wire: true }),
            draw(f, p, time) {
                const c = over;
                const [x0, y0] = at(0, 0);
                const k = now.k;
                const into = ease(part(p, 0.02, 0.1));
                c.save();
                c.beginPath();
                const end = Math.min(y0 + BH * k, H);
                const top = Math.max(y0, 0);
                c.rect(x0, top, BW * k, end - top);
                c.clip();
                c.globalAlpha *= into;
                // One line for every fourth pixel, a stronger one for every fortieth
                c.beginPath();
                const fine = small && 4 * k < 3 ? 8 : 4; // on a phone every eighth
                for (let x = 0; x <= BW; x += fine) { if (x % 40) { c.moveTo(x0 + x * k, 0); c.lineTo(x0 + x * k, H); } }
                for (let y = 0; y <= BH; y += fine) { const sy = y0 + y * k; if (y % 40 && sy > 0 && sy < H) { c.moveTo(x0, sy); c.lineTo(x0 + BW * k, sy); } }
                c.strokeStyle = 'rgba(255,133,82,.16)';
                c.lineWidth = 1;
                c.stroke();
                c.beginPath();
                for (let x = 0; x <= BW; x += 40) { c.moveTo(x0 + x * k, 0); c.lineTo(x0 + x * k, H); }
                for (let y = 0; y <= BH; y += 40) { const sy = y0 + y * k; if (sy > 0 && sy < H) { c.moveTo(x0, sy); c.lineTo(x0 + BW * k, sy); } }
                c.strokeStyle = 'rgba(255,133,82,.42)';
                c.stroke();
                c.restore();

                const note = (m, x, y, align = 'left') => {
                    const size = small ? 25 : 34;
                    c.lineJoin = 'round';
                    const halo = (text, ty, s, weight) => { c.font = `${weight} ${s}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(255,255,255,.94)'; c.lineWidth = 8; c.strokeText(text, x, ty); c.fillStyle = DEEP; c.fillText(text, x, ty); };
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
                            c.fillStyle = 'rgba(255,133,82,.3)';
                            c.fillRect(ax, ay, (bx - ax), (by - ay) * g);
                            line(c, ax, (ay + by) / 2, mix(ax, bx, g), (ay + by) / 2, DEEP, 2.5);
                        });
                        note(m, ...at(30, 190));
                    } else if (i === 1) {
                        const [cx, cy] = at(36, 278);
                        c.beginPath();
                        c.arc(cx, cy, 20 * k, PI2 / 2, PI2 / 2 + (PI2 / 4) * g);
                        c.strokeStyle = DEEP;
                        c.lineWidth = 3.5;
                        c.stroke();
                        c.setLineDash([3, 5]);
                        line(c, cx, cy, cx - 20 * k * Math.SQRT1_2, cy - 20 * k * Math.SQRT1_2, DEEP, 2);
                        c.setLineDash([]);
                        note(m, cx + 14 * k, cy + 3 * k);
                    } else {
                        const [ax, ay] = at(small ? 56 : 196, 470);
                        const [, by] = at(196, 522);
                        const middle = (ay + by) / 2;
                        line(c, ax, mix(middle, ay, g), ax, mix(middle, by, g), DEEP, 2.5);
                        [ay, by].forEach((y) => line(c, ax - 9, mix(middle, y, g), ax + 9, mix(middle, y, g), DEEP, 2.5));
                        note(m, ax + 16, middle - (small ? 8 : 12));
                    }
                    c.restore();
                });

                if (pointer.act === 'measure' && time - pointer.at < 3500) {
                    const [px, py] = [(pointer.x - x0) / k, (pointer.y - y0) / k];
                    if (px >= 0 && py >= 0 && px <= BW && py <= BH) {
                        c.save();
                        line(c, x0, pointer.y, x0 + BW * k, pointer.y, ORANGE, 1);
                        line(c, pointer.x, Math.max(0, y0), pointer.x, Math.min(H, y0 + BH * k), ORANGE, 1);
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
                        c.fillStyle = ORANGE;
                        c.fillText(text, tx, ty);
                        c.restore();
                    }
                }
            },
        },

        // What happened, until the visitor takes over: all black, cyan with white text, cyan with dark text
        choose: {
            // The ratio stands on the left of the artboard: beside a wide window of the conversation it needs 150 px
            pose(f) {
                const at = centred(f, 1);
                if (small) return { ...at, x: at.x + 18 };
                const left = f.x - W * 0.035 + 150;
                const k = Math.min(at.k, (f.x + f.w - left) / BW);
                return { x: Math.max(at.x, left + (BW * k) / 2), y: at.y, k };
            },
            dress(p) {
                if (!touched) choose('accent', p < 0.44 ? 'ink' : 'cyan');
                dress({ wire: !touched && p < 0.2, look: chosen, white: !touched && p >= 0.44 && p < 0.62 });
            },
            draw(f, p) {
                if (touched) return;
                [[0.47, 0.59, '1.81:1', DEEP, say('white text', '白字')], [0.65, 2, '10.31:1', INK, say('dark text', '深色字')]].forEach(([from, to, ratio, colour, what]) => {
                    const g = ease(part(p, from, from + 0.04)) * (1 - ease(part(p, to, to + 0.03)));
                    if (!g) return;
                    const [x, y] = at(0, 496);
                    over.save();
                    over.globalAlpha *= g;
                    write(over, ratio, x - (small ? 14 : 24), y - (small ? 6 : 10), small ? 24 : 32, { colour, align: 'right', weight: 500 });
                    write(over, what, x - (small ? 14 : 24), y + (small ? 17 : 20), small ? 16 : 17, { colour, align: 'right' });
                    over.restore();
                });
            },
        },

        // The artboard takes its place among the others
        pages: {
            // Six in a row
            place(f) {
                const [across, rows] = [6, 3];
                const h = Math.min((f.h / rows) * 0.92, (f.w / across / 1.14) * (BH / BW));
                const w = (h * BW) / BH;
                const [sx, sy] = [w * 1.14, h * 1.08];
                return { w, h, spot: (n) => ({ x: f.cx + ((n % across) - (across - 1) / 2) * sx, y: f.cy + (Math.floor(n / across) - (rows - 1) / 2) * sy }) };
            },
            pose(f) {
                const { h, spot } = this.place(f);
                return { ...spot(3), k: h / BH };
            },
            dress: () => dress({ look: { ...result(), mode: 'dark' }, paper: '#000' }),
            draw(f, p) {
                if (!sheet.complete || !sheet.naturalWidth) return;
                const c = under;
                const { w, h, spot } = this.place(f);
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
            look(p) {
                let y = EDITS[0].y;
                EDITS.forEach((e, i) => { if (i) y = mix(y, e.y, ease(part(p, e.from - 0.16, e.from - 0.05))); });
                return y;
            },
            pose(f, p) {
                if (small) return centred(f, 1);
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
                    c.strokeStyle = done === 1 ? ORANGE : ORANGE;
                    c.lineWidth = 2;
                    box(c, x, y, w, h, 3);
                    c.stroke();
                    if (done > 0) {
                        c.beginPath();
                        const r = small ? 0.72 : 1;
                        c.arc(x + w + 18 * r, y + h / 2, 11 * r * ease(done), 0, 7);
                        c.fillStyle = ORANGE;
                        c.fill();
                        c.beginPath();
                        [[-4.5, 0.2], [-1.2, 3.6], [4.8, -3.4]].forEach(([a, b]) => c.lineTo(x + w + 18 * r + a * r * done, y + h / 2 + b * r * done));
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
            pose: (f) => centred(f, 1),
            // The first answer slides in over the finished design, covers it, and slides out again. A line that the
            // visitor has moved stays where it is and goes home before the scene ends.
            where: (p) => (split.moved ? split.at * ease(part(p, 0.02, 0.1)) * (1 - ease(part(p, 0.86, 0.98))) : ease(part(p, 0.18, 0.44)) * (1 - ease(part(p, 0.58, 0.9)))),
            dress(p) {
                const v = this.where(p);
                if (!split.moved) split.input.value = Math.round(v * 100);
                dress({ look: result(), ai: v > 0, into: 1, split: v });
            },
            draw(f, p) {
                const x = at(BW * this.where(p), 0)[0];
                const seen = clamp(Math.min(this.where(p), 1 - this.where(p)) * 30);
                if (!seen) return;
                const [top, end] = [at(0, 0)[1], at(0, BH)[1]];
                const middle = (top + end) / 2;
                over.globalAlpha *= seen;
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
            pose: (f) => beside(f, small ? 1 : 0.94),
            dress: () => dress({ look: result() }),
        },
    };
    const PI2 = Math.PI * 2;

    // ------------------------------------------------------------------ chat
    const chat = $('.chat');
    const thread = $('.thread', chat);
    const list = $('ol', thread);
    const typed = $('.typed', chat);
    const messages = acts.flatMap((a) => $$('.talk > li', a.el).map((el) => ({ el, a, at: Number(el.dataset.at), me: el.matches('.me'), on: false })));
    messages.forEach((m) => list.append(m.el));
    acts.forEach((a) => { a.chat = 'chat' in a.el.dataset; });
    $$('.talk').forEach((el) => el.remove());
    const LEAD = 0.13; // how long before it is sent a message is being typed, as a part of its scene
    let lines = 0; // number of the last message on show
    let height = 0;

    // What the AI says appears word by word, in Chinese sign by sign
    const cutUp = () => {
        messages.forEach((m) => {
            if (m.me) { m.text = m.el.textContent.trim(); return; }
            const p = m.el.matches('.it') ? $('p', m.el) : null;
            if (!p) return;
            const text = p.textContent;
            p.replaceChildren(...(text.match(zh() ? /[A-Za-z0-9.:“‘]+|[^]/gu : /\S+\s*/g) || []).map((bit, n) => { const i = document.createElement('i'); i.textContent = bit; i.style.setProperty('--n', n); return i; }));
        });
    };
    const settle = () => {
        height = thread.clientHeight;
        messages.forEach((m) => { m.end = m.el.offsetTop + m.el.offsetHeight; });
        lines = -1;
    };
    new ResizeObserver(() => { height = thread.clientHeight; lines = -1; }).observe(thread); // a long message makes the input taller
    const talk = () => {
        let last = 0;
        let writing = '';
        messages.forEach((m, n) => {
            const on = m.a.run > m.at;
            if (on !== m.on) { m.on = on; m.el.classList.toggle('on', on); }
            if (on) last = n + 1;
            else if (m.me && !writing) {
                const t = m.a.run > 0 ? (m.a.run - m.at + LEAD) / LEAD : 0;
                if (t > 0) writing = m.text.slice(0, Math.ceil(m.text.length * t));
            }
        });
        wear('typed', writing, (v) => { typed.textContent = v; chat.classList.toggle('writing', Boolean(v)); });
        // It comes with the first scene that needs it and leaves after the last one in a row
        let seen = 0;
        acts.forEach((a, i) => {
            if (!a.chat) return;
            let [from, to] = [i, i];
            while (acts[from - 1]?.chat) from--;
            while (acts[to + 1]?.chat) to++;
            seen = Math.max(seen, ease(acts[from].enter) * (1 - ease(acts[to].leave)));
        });
        if (still.matches) seen = Math.round(seen);
        wear('seen', seen.toFixed(3), (v) => { chat.style.setProperty('--seen', v); chat.classList.toggle('is-off', seen < 0.01); });
        wear('chosen', act.choose.run > 0.17, (v) => chat.classList.toggle('chosen', v));
        if (last !== lines) {
            lines = last;
            const end = last ? messages[last - 1].end + 18 : 0;
            list.style.transform = `translateY(${Math.min(0, height - end)}px)`;
        }
    };

    // ------------------------------------------------------------------ one loop
    // The first line is typed first, then the frame is drawn; none of it behind the sheet between two pages
    let born = $('.ws-sheet') ? Infinity : performance.now() + 1300;
    document.addEventListener('ws:shown', () => { born = performance.now() + 1300; }, { once: true });
    let there = 1; // the artboard steps aside for the wall of candidates
    const items = $$('.states li');

    const frame = (time) => {
        const y = wsStops.view(time);
        const calm = still.matches;
        acts.forEach((a, i) => {
            const enter = i ? clamp((y - a.from - V * 0.1) / (V * 0.2)) : 1;
            const leave = i < acts.length - 1 ? clamp((y - a.to + V * 0.3) / (V * 0.2)) : 0;
            Object.assign(a, { enter, leave });
            a.run = clamp((y - a.from) / (a.to - a.from));
            const show = calm ? Number(enter > 0.5 && leave < 0.5) : ease(enter) * (1 - ease(leave));
            if (show !== a.show) {
                a.show = show;
                if (!wsStops.paged) {
                    a.el.style.setProperty('--show', show.toFixed(3));
                    a.el.style.setProperty('--slide', calm ? 0 : (1 - ease(enter) - ease(leave)).toFixed(3));
                }
            }
            const live = (wsStops.paged ? wsStops.words(a.el, ...a.stay) : show) > 0.6; // on touch screens the words go with the finger
            if (live !== a.live) { a.live = live; a.el.classList.toggle('is-live', live); }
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
            tilt = calm ? 0 : Math.sin(Math.PI * k) * (i % 2 ? -1 : 1) * (small ? 2.5 : 5);
        }
        Object.assign(now, pose);
        const gone = wsStops.gone();
        now.y -= gone;

        // Opening: the frame is dragged out with the pointer of a design tool
        const drawn = calm ? 1 : ease((time - born - 350) / 1300);
        now.w = Math.max(0.004, drawn);
        now.h = Math.max(0.004, drawn ** 1.25);
        const [bx, by] = at(0, 0);
        // What is far above or below the screen is not drawn
        const lid = Math.max(0, (-60 - gone - by) / (BH * now.k));
        const cut = Math.max(0, 1 - (H + 60 - gone - by) / (BH * now.k));
        const turn = (tilt * Math.PI) / 180;
        // The tilt goes round the centre of the artboard
        const [hw, hh] = [(BW * now.k) / 2, (BH * now.k) / 2];
        const tx = now.x - (hw * Math.cos(turn) - hh * Math.sin(turn));
        const ty = now.y - (hw * Math.sin(turn) + hh * Math.cos(turn));
        board.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg) scale(${now.k.toFixed(4)})`;
        wear('cut', drawn < 1 || cut > 0 || lid > 0 ? `inset(${(lid * 100).toFixed(2)}% ${((1 - now.w) * 100).toFixed(2)}% ${(Math.max(1 - now.h, cut) * 100).toFixed(2)}% 0)` : '', (v) => { board.style.clipPath = v; });
        // The look changes halfway between two scenes
        const wearing = k < 0.5 ? i - 1 : i;
        scenes[acts[wearing].name].dress(k < 0.5 || y > acts[i].from ? acts[wearing].run : 0);

        const away = scenes[acts[wearing].name].hide?.(acts[wearing].run) ? 0 : 1;
        there = calm ? away : there + clamp(away - there, -0.12, 0.12);
        wear('there', there.toFixed(2), (v) => { board.style.opacity = v; });

        [under, over].forEach((c) => c.clearRect(0, 0, W, H));
        // Dots of the canvas, tied to the artboard; they thin out when the camera is far away
        let gap = 40 * now.k;
        while (gap < 26) gap *= 2;
        while (gap > 58) gap /= 2;
        under.fillStyle = 'rgba(22,20,18,.13)';
        const [ox, oy] = [((bx % gap) + gap) % gap, ((by % gap) + gap) % gap];
        for (let dx = ox; dx < W; dx += gap) for (let dy = oy; dy < H; dy += gap) under.fillRect(dx - 0.9, dy - 0.9, 1.8, 1.8);
        if (!tilt) {
            // A soft edge, so that the white artboard stands out from the canvas
            under.save();
            under.shadowColor = 'rgba(60,44,28,.16)';
            under.shadowBlur = 46;
            under.shadowOffsetY = 18 * Math.min(1, now.k + 0.3);
            under.fillStyle = '#fff';
            under.globalAlpha = drawn * there;
            under.fillRect(bx, by + BH * now.k * lid, BW * now.k * now.w, BH * now.k * Math.max(0, Math.min(now.h, 1 - cut) - lid));
            under.restore();
        }

        acts.forEach((a) => {
            const scene = scenes[a.name];
            const near = a === acts[i] ? ease((k - 0.75) / 0.25) : 0;
            if (scene.select && near) select(scene.select * near, 'Today');
            if (a.show <= 0 || !scene.draw || (a !== acts[i] && a !== acts[i - 1])) return;
            [under, over].forEach((c) => { c.save(); c.globalAlpha = a.show; });
            scene.draw(a.f, a.run, time);
            [under, over].forEach((c) => c.restore());
        });
        if (i === 0 && !calm && time > born && time - born < 2600) {
            const [cx, cy] = at(BW * now.w, BH * now.h);
            over.save();
            over.globalAlpha = 1 - ease((time - born - 2000) / 500);
            cursor(cx + 3, cy + 3);
            over.restore();
        }

        talk();

        const fix = EDITS.filter((e) => act.audit.run >= e.from - 0.1).length - 1;
        items.forEach((li, n) => { li.classList.toggle('is-now', n === fix); li.classList.toggle('is-done', act.audit.run >= EDITS[n].to); });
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
    window.addEventListener('resize', () => { if (touch.matches && window.innerWidth === wide) return; wide = window.innerWidth; measure(); if (touch.matches) setTimeout(measure, 350); }); // a turned device reports its new width and height one after the other
    window.addEventListener('load', measure);
    document.addEventListener('ws:language', () => {
        cutUp();
        measure();
        label();
    });
    document.fonts.ready.then(measure);
    settled = settle;
    cutUp();
    label();
    measure();
    requestAnimationFrame(frame);
})();
