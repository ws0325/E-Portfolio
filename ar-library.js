// The page about the library app. One picture (a canvas) goes on while the visitor scrolls: he has found a book on his phone,
// the library grows around him, a line shows him the way, he follows it and takes the book.
// Everything in the picture has a place in the world: 1 is about the width of a pencil line, floor 1 lies at y = 0, up is minus.
// `now` is the time in the story, from 0 to END; the words in ar-library.html have the same times.
(() => {
    const root = document.documentElement;
    const walk = document.querySelector('.walk'), stage = walk.querySelector('.stage'), canvas = stage.querySelector('canvas'), says = stage.querySelector('.says');
    let ctx = canvas.getContext('2d'); // for a moment also that of a stored picture (`into`)
    if (!ctx) return;
    root.classList.add('moving');

    const K = '#161412', O = '#ff8552', W = '#ffffff', P = '#f4f1ec', G = '#dcd7cf', SHADE = '#ebe6de';
    const END = 6.2;
    const RESTS = [0, 1.9, 3.15, END], SETS = [0.37, 2.15, 3.15]; // where the story stands still on a phone, and where there is something to see again
    const T = { pull: [0.4, 1.5], frame: [2.25, 2.65], route: [2.6, 3.1], dive: [3.2, 3.7], walk: [3.45, 5.6], close: [5.2, 5.8], found: 5.72 };
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), upright = matchMedia('(max-width: 860px) and (orientation: portrait)'), touch = matchMedia('(pointer: coarse)');
    const zh = () => root.lang.startsWith('zh');

    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const span = ([a, b], t = now) => clamp((t - a) / (b - a));
    const soft = (t) => t * t * (3 - 2 * t);
    const spring = (t) => (t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2);

    // ---- The hand: no line is quite straight. Same wobble as in design/covers.js
    const shake = (x, y) => [x + 0.9 * Math.sin(y * 0.05 + x * 0.021 + 1.7) + 0.5 * Math.sin(y * 0.113 + 2), y + 0.9 * Math.sin(x * 0.047 + y * 0.017 + 0.4) + 0.5 * Math.sin(x * 0.131)];
    const poly = (path, points, close) => {
        const all = close ? [...points, points[0]] : points;
        path.moveTo(...shake(...all[0]));
        for (let i = 1; i < all.length; i++) {
            const [a, b] = [all[i - 1], all[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 18);
            for (let k = 1; k <= n; k++) path.lineTo(...shake(mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)));
        }
        if (close) path.closePath();
        return path;
    };
    const rect = (path, x, y, w, h) => poly(path, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true);
    const ink = (path, width = 2.2, fill) => {
        if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
        ctx.lineWidth = width; ctx.strokeStyle = K; ctx.stroke(path);
    };
    const round = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };

    // ---- The library. It is built for the shape of the screen: three floors, and as many shelves as there is room for
    const FLOOR = 300, SHELF = 236, ROW = 45, S = 0.4; // S: how large he is, 430 high in design/covers.js
    let lib;
    const build = (aspect) => {
        let seed = 7;
        const random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
        const high = 3 * FLOOR + 40, wide = clamp(high * aspect, 640, 3600), far = wide > 1300;
        const lift = wide * (far ? 0.64 : 0.8), start = far ? wide * 0.2 : 100;
        const at = (f) => -f * FLOOR;
        const shelves = [], extras = [];
        const goal = { floor: 2, x: far ? wide * 0.4 : wide * 0.36 };
        const fill = (f, a, b) => {
            const n = Math.floor((b - a) / 178);
            if (!n) { if (b - a > 60) extras.push([(a + b) / 2, at(f)]); return; }
            const step = (b - a) / n;
            for (let i = 0; i < n; i++) shelves.push({ x: a + i * step + 6, y: at(f), w: step - 12, f });
        };
        fill(0, 14, start - 74); fill(0, start + 74, lift - 72); fill(0, lift + 72, wide - 14);
        for (const f of [1, 2]) { fill(f, 14, lift - 72); fill(f, lift + 72, wide - 14); }
        const there = shelves.filter((s) => s.f === goal.floor && s.x < lift).sort((a, b) => Math.abs(a.x + a.w / 2 - goal.x) - Math.abs(b.x + b.w / 2 - goal.x))[0];
        // The signs run from A to Z, as in a real library
        const from = shelves.indexOf(there), sign = (list, i, n) => { const t = (i / n) * list.length; return `${list[Math.floor(t)]} ${Math.floor((t % 1) * 84) + 6}`; };
        shelves.forEach((s, i) => { s.name = i < from ? sign(['BF', 'GV', 'HD', 'HF', 'LB', 'NA', 'ND', 'PN', 'PS'], i, from) : i > from ? sign(['QH', 'RC', 'TK', 'TR'], i - from - 1, shelves.length - from - 1) : 'QA 76'; });
        for (const s of shelves) {
            const p = { body: new Path2D(), white: new Path2D(), grey: new Path2D(), black: new Path2D(), boards: new Path2D(), bands: new Path2D() };
            rect(p.body, s.x, s.y - SHELF, s.w, SHELF);
            for (let r = 0; r < 5; r++) {
                const y = s.y - 9 - r * ROW;
                poly(p.boards, [[s.x, y], [s.x + s.w, y]]);
                let x = s.x + 6;
                const mid = s === there && r === 3 ? s.x + s.w * 0.5 : Infinity, end = s.x + s.w - 7;
                while (true) {
                    if (x > mid - 12 && goal.y === undefined && mid !== Infinity) { Object.assign(goal, { x: x + 7, y: y - 18.5 }); x += 14.5; continue; }
                    const w = 6.5 + random() * 8.5, h = 25 + random() * 13, kind = random();
                    if (x + w > end) break;
                    if (kind > 0.94) { x += 6 + random() * 10; continue; } // somebody has borrowed it
                    const book = kind < 0.09 ? p.black : kind < 0.27 ? p.grey : p.white;
                    const [bx, by] = shake(x, y), lean = (random() - 0.5) * 0.8;
                    book.moveTo(bx, by); book.lineTo(bx + lean, by - h); book.lineTo(bx + w + lean, by - h); book.lineTo(bx + w, by); book.closePath();
                    if (book === p.white && w > 9) { p.bands.moveTo(bx + 2.6, by - h * 0.72); p.bands.lineTo(bx + w - 2.4, by - h * 0.72); }
                    x += w + 0.6;
                }
            }
            s.p = p;
        }
        const route = [[start, 0], [lift, 0], [lift, at(2)], [goal.x + 42, at(2)]];
        const legs = route.slice(1).map(([x, y], i) => Math.hypot(x - route[i][0], y - route[i][1]));
        lib = { high, wide, lift, start, shelves, extras, goal, there, route, legs, length: legs.reduce((a, b) => a + b), at };
    };
    const along = (d) => { // a place on the way, d from the start
        let i = 0;
        while (i < 2 && d > lib.legs[i]) d -= lib.legs[i++];
        const t = clamp(d / lib.legs[i]), [a, b] = [lib.route[i], lib.route[i + 1]];
        return { x: mix(a[0], b[0], t), y: mix(a[1], b[1], t), leg: i, d };
    };

    // ---- He (design/figures.js draws the strips)
    const strip = (name, w, h, foot, n) => { const img = new Image(); img.src = `images/figures/${name}.webp`; img.onload = () => { last = ''; }; return { img, w, h, foot, n }; };
    const seek = strip('seek', 400, 500, [200, 480], 8), follow = strip('follow', 320, 480, [160, 460], 4);
    const film = ({ img, w, h, foot, n }, i, x, y, flip) => {
        if (!img.complete || !img.naturalWidth) return;
        ctx.save();
        ctx.translate(x, y); ctx.scale(flip ? -S : S, S);
        ctx.drawImage(img, (img.naturalWidth / n) * i, 0, img.naturalWidth / n, img.naturalHeight, -foot[0], -foot[1], w, h);
        ctx.restore();
    };
    const play = (list, ms) => { const whole = list.reduce((s, [, t]) => s + t, 0); let t = calm.matches ? 0 : ms % whole; return list.find(([, d]) => (t -= d) < 0)[0]; };
    const HOME = [[0, 1700], [1, 130], [0, 900], [2, 900], [1, 130]], LOST = [[2, 700], [3, 210], [4, 210], [3, 210], [4, 210], [2, 500], [0, 900], [1, 130], [0, 400]], HAPPY = [[5, 420], [6, 420], [5, 420], [6, 420], [5, 900], [7, 130]];

    // ---- The big phone of the opening. It shrinks into his hand while the picture opens
    const face = '"Hanken Grotesk", "PingFang SC", "Microsoft YaHei UI", "Noto Sans SC", system-ui, sans-serif';
    const phone = (x, y, s, r) => {
        ctx.save();
        ctx.translate(x, y); ctx.rotate((r * Math.PI) / 180); ctx.scale(s, s); ctx.translate(0, 235);
        ctx.fillStyle = K; ctx.fill(round(-130, -472, 260, 474, 42));
        ctx.fillStyle = W; ctx.fill(round(-115, -457, 230, 444, 29));
        ctx.fillStyle = K; ctx.fill(round(-33, -446, 66, 17, 9));
        ctx.fillStyle = P; ctx.fill(round(-98, -408, 196, 46, 23));
        ctx.lineWidth = 4.4; ctx.strokeStyle = K; ctx.beginPath(); ctx.arc(-73, -387, 8, 0, 7); ctx.moveTo(-67, -381); ctx.lineTo(-61, -375); ctx.stroke();
        ctx.fillStyle = K; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.font = `500 ${zh() ? 20 : 16}px ${face}`; ctx.fillText(zh() ? '交互设计' : 'Interaction design', -50, -384);
        ink(rect(new Path2D(), -96, -334, 82, 116), 5, O);
        ink(poly(new Path2D(), [[-80, -334], [-80, -218]]), 4);
        ink(poly(new Path2D(), [[-62, -308], [-30, -308]]), 5); ink(poly(new Path2D(), [[-62, -290], [-42, -290]]), 4);
        ctx.fillStyle = K; ctx.font = `600 ${zh() ? 25 : 23}px ${face}`; ctx.fillText(zh() ? '找到 1 本' : '1 result', 4, -312);
        ctx.fillStyle = '#6a6661'; ctx.font = `500 ${zh() ? 19 : 17.5}px ${face}`; ctx.fillText(zh() ? '在架，可借' : 'On the shelf', 4, -280);
        ctx.fillStyle = O; ctx.beginPath(); ctx.arc(16, -242, 13, 0, 7); ctx.fill();
        ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(10, -242); ctx.lineTo(15, -237); ctx.lineTo(23, -247); ctx.stroke();
        ink(rect(new Path2D(), -96, -192, 192, 154), 5, W);
        ctx.fillStyle = K; ctx.font = `700 45px ${face}`;
        ['QA76.9', '.H85'].forEach((t, i) => ctx.fillText(t, -78, -145 + i * 58));
        ctx.restore();
    };
    const mark = (x, y, s, r) => { // a question
        if (s <= 0) return;
        ctx.save();
        ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s);
        ctx.lineWidth = 9; ctx.strokeStyle = K;
        ctx.beginPath(); ctx.moveTo(-15, -16); ctx.bezierCurveTo(-16, -42, 20, -42, 18, -16); ctx.bezierCurveTo(17, 0, 1, -2, 1, 16); ctx.stroke();
        ctx.fillStyle = K; ctx.beginPath(); ctx.arc(1, 33, 6, 0, 7); ctx.fill();
        ctx.restore();
    };

    // ---- Where the camera is: what of the world lies in which part of the screen
    let vw, vh, dpr, view, cams;
    const words = [...stage.querySelectorAll('.words')].map((el) => ({ el, from: +el.dataset.from, to: +el.dataset.to }));
    const fit = (x, y, w, h, box) => ({ z: Math.min(box.w / w, box.h / h), x: x + w / 2, y: y + h / 2, sx: box.x + box.w / 2, sy: box.y + box.h / 2 });
    const measure = () => {
        vw = stage.clientWidth; vh = stage.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
        const tall = upright.matches, gutter = parseFloat(getComputedStyle(words[0].el).left);
        const low = (el) => el.offsetTop + el.offsetHeight;
        const top = Math.max(...words.slice(1).map(({ el }) => low(el))) + (tall ? 18 : clamp(vh * 0.035, 12, 34)), foot = tall ? 16 : clamp(vh * 0.04, 10, 40);
        view = { x: tall ? 12 : Math.min(gutter, vw * 0.055), y: top, h: vh - top - foot };
        view.w = vw - 2 * view.x;
        const edge = tall ? 14 : 26, inner = { x: view.x + edge, y: view.y + edge, w: view.w - 2 * edge, h: view.h - 2 * edge };
        build((inner.w - 10) / inner.h);
        const { start, wide, high, goal } = lib, bar = vh < 520 ? 44 : 66, notch = tall ? 24 : 0, above = { ...view, y: view.y + notch, h: view.h - bar - notch }; // bar: where the app says something
        const first = tall ? { x: gutter, y: low(words[0].el) + 14, w: vw - 2 * gutter } : { x: vw * 0.52, y: vh * 0.14, w: vw * 0.42 };
        first.h = tall ? vh - first.y - 24 : vh * 0.74;
        cams = {
            first: fit(start - 172, -200, 238, 210, first),
            whole: fit(-5, -high + 10, wide + 10, high, inner),
            middle: { sx: above.x + above.w / 2, sy: above.y + above.h / 2 },
            near: Math.min(above.h / 330, above.w / 350),
            last: fit(goal.x - 115, lib.at(2) - 262, 270, 272, above),
        };
        says.style.setProperty('--foot', view.y + view.h);
        last = ''; kept = {};
    };
    const between = (a, b, t) => { // so that the picture grows evenly, wherever it goes
        if (t <= 0) return a;
        if (t >= 1) return b;
        const z = a.z * (b.z / a.z) ** t, u = Math.abs(a.z - b.z) < 1e-3 ? t : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
        return { z, x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), sx: mix(a.sx, b.sx, t), sy: mix(a.sy, b.sy, t) };
    };

    const shelf = (s, bands, name) => {
        ink(s.p.body, 2.2, SHADE);
        ink(s.p.white, 1.7, W); ink(s.p.grey, 1.7, G); ink(s.p.black, 1.7, K); ink(s.p.boards, 2.2);
        if (bands) ink(s.p.bands, 1.3);
        ink(rect(new Path2D(), s.x + s.w / 2 - 30, s.y - SHELF - 19, 60, 22), 2, W);
        if (name) { ctx.fillStyle = K; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 13px ${face}`; ctx.fillText(s.name, s.x + s.w / 2, s.y - SHELF - 7.5); }
    };
    // Draws something once and keeps it as a picture
    const into = (w, h, scale, draw) => {
        const kept = document.createElement('canvas'), page = ctx;
        kept.width = Math.ceil(w * scale); kept.height = Math.ceil(h * scale);
        ctx = kept.getContext('2d');
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.scale(scale, scale);
        draw();
        ctx = page;
        return kept;
    };

    // ---- One picture
    let now = 0, last = '', kept = {};
    const picture = (ms) => {
        let moving = true;
        const pull = span(T.pull), grown = soft(pull), d = span(T.walk) * lib.length, he = along(d);
        const near = { z: cams.near, x: he.x + (he.leg === 0 ? 40 : he.leg === 2 ? -40 : 0), y: he.y - 148, ...cams.middle };
        const half = view.w / 2 / near.z;
        near.x = lib.wide + 60 < 2 * half ? lib.wide / 2 : clamp(near.x, half - 30, lib.wide + 30 - half);
        let cam = between(cams.first, cams.whole, grown);
        cam = between(cam, near, soft(span(T.dive)));
        cam = between(cam, cams.last, soft(span(T.close)));

        const found = now > T.found, still = d <= 0 || d >= lib.length || he.leg === 1;
        const pose = found ? play(HAPPY, ms) : d >= lib.length || he.leg === 1 ? 0 : now < 1.2 ? play(HOME, ms) : now < T.frame[1] ? play(LOST, ms) : 0;
        const step = still ? -1 : Math.floor(d / 21) % 4;
        const beat = calm.matches ? 0 : Math.floor(ms / 90) % 12;
        const glow = now > T.route[1] - 0.1 && !found;
        const sign = `${now.toFixed(4)}|${pose}|${step}|${glow ? beat : ''}|${root.lang}`;
        if (sign === last && (kept.picture || !kept.place)) return;
        last = sign;

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.scale(dpr, dpr);
        ctx.lineCap = ctx.lineJoin = 'round';
        const framed = soft(span(T.frame));
        const radius = upright.matches ? 26 : 36, drop = (1 - framed) * (vh - view.y + 30);
        const glass = round(view.x, view.y + drop, view.w, view.h, radius);
        if (framed > 0) { ctx.fillStyle = '#fbf9f6'; ctx.fill(glass); }
        ctx.save();
        if (framed === 1) ctx.clip(glass);
        ctx.translate(cam.sx, cam.sy); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
        const see = { l: cam.x - cam.sx / cam.z - 20, r: cam.x + (vw - cam.sx) / cam.z + 20, t: cam.y - cam.sy / cam.z - 20, b: cam.y + (vh - cam.sy) / cam.z + 20 };

        // The ground goes on to both sides as long as the picture has no frame
        const [ga, gb] = [mix(see.l - 10, -5, framed), mix(see.r + 10, lib.wide + 5, framed)];
        const { start, wide, lift, at, goal } = lib;
        const grow = (x, f, wait = 0) => spring(clamp((pull * 1.75 - (Math.abs(x - start) / wide) * 0.6 - f * 0.12 - wait) / 0.4));

        const shaft = soft(clamp((pull * 1.75 - 0.3) / 0.8)), up = 3 * FLOOR * shaft;
        const house = () => {
            // Floors and the shaft of the lift
            for (const f of [1, 2, 3]) {
                const g = soft(clamp((pull * 1.75 - f * 0.12) / 0.7));
                if (g > 0) ink(rect(new Path2D(), mix(start, 0, g), at(f), (wide) * g, 13), 2.2, W);
            }
            if (shaft > 0) {
                ctx.fillStyle = framed === 1 ? '#fbf9f6' : P; ctx.fillRect(lift - 56, -up + 13, 112, up - 13);
                ink(poly(new Path2D(), [[lift - 56, 0], [lift - 56, -up]])); ink(poly(new Path2D(), [[lift + 56, 0], [lift + 56, -up]]));
            }

            const shown = lib.shelves.map((s) => [s, grow(s.x + s.w / 2, s.f, 0.12)]).filter(([s, g]) => g > 0 && s.x < see.r && s.x + s.w > see.l && s.y > see.t && s.y - SHELF - 24 < see.b);
            const quick = shown.length > 8 && moving; // many shelves while the camera moves: their stored pictures do
            for (const [s, g] of shown) {
                ctx.save();
                ctx.translate(0, s.y); ctx.scale(1, g); ctx.translate(0, -s.y);
                if (quick) { s.sprite ??= into(s.w + 12, SHELF + 28, cams.whole.z * dpr * 1.3, () => { ctx.translate(6 - s.x, SHELF + 22 - s.y); shelf(s, true, true); }); ctx.drawImage(s.sprite, s.x - 6, s.y - SHELF - 22, s.w + 12, SHELF + 28); }
                else shelf(s, cam.z > 0.95, cam.z > 0.5);
                ctx.restore();
            }
            for (const [x, y] of lib.extras) { // a plant where no shelf fits
                const g = grow(x, -y / FLOOR, 0.2);
                if (g <= 0) continue;
                ctx.save(); ctx.translate(x, y); ctx.scale(g, g);
                const leaf = (a, b, c, e) => { const p = new Path2D(`M0-34 Q${a} ${b} ${c} ${e} Q${a * 0.2} ${b * 0.9} 0-34Z`); ink(p, 2, W); };
                leaf(-34, -64, -30, -98); leaf(34, -60, 32, -88); leaf(-8, -86, 6, -122);
                ink(new Path2D('M-18-34 H18 L13 0 H-13Z'), 2.2, G);
                ctx.restore();
            }
        };
        // While the camera stands still, the house is drawn once and kept
        const place = [cam.z, cam.x, cam.y, cam.sx, pull, framed === 1, root.lang].join();
        if (place !== kept.place) { kept = { place }; house(); }
        else {
            kept.picture ??= into(vw, vh, dpr, () => { ctx.translate(cam.sx, cam.sy); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); moving = false; house(); });
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(kept.picture, 0, 0); ctx.restore();
        }

        // The lift waits below, takes him up and lets him out
        if (shaft > 0) {
            const y = he.leg === 1 ? he.y : he.leg === 2 ? at(2) : 0;
            const g = grow(lift, 0, 0.2);
            if (g > 0) {
                ink(poly(new Path2D(), [[lift, -up], [lift, y - 214 * g]]), 2);
                ink(rect(new Path2D(), lift - 48, y - 214 * g, 96, 214 * g), 3, W);
                ink(poly(new Path2D(), [[lift - 48, y - 194 * g], [lift + 48, y - 194 * g]]), 2);
            }
        }
        ink(poly(new Path2D(), [[ga, 0], [gb, 0]]), 2.4);

        // The line on the floor
        const drawn = soft(span(T.route)) * lib.length;
        if (drawn > 0) {
            const p = new Path2D(), tip = along(drawn);
            p.moveTo(start, -3);
            for (let i = 1; i <= tip.leg; i++) p.lineTo(lib.route[i][0], lib.route[i][1] - 3);
            p.lineTo(tip.x, tip.y - 3);
            const thick = mix(1.35, 1, clamp((cam.z - 0.6) / 0.6));
            ctx.strokeStyle = K; ctx.lineWidth = 13 * thick; ctx.stroke(p);
            ctx.strokeStyle = O; ctx.lineWidth = 8.4 * thick; ctx.stroke(p);
        }

        for (const f of [0, 1, 2]) {
            const n = grow(lift, f, 0.34);
            if (n <= 0) continue;
            ctx.save(); ctx.translate(lift, at(f) - 250); ctx.scale(n, n);
            ctx.fillStyle = K; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
            ctx.fillStyle = W; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 18px ${face}`; ctx.fillText(f + 1, 0, 1);
            ctx.restore();
        }

        // The book it leads to
        if (grow(goal.x, 2, 0.12) >= 1) {
            const lit = drawn >= lib.length - 1;
            if (!found) ink(round(goal.x - 7, goal.y - 18.5, 14, 37, 1.5), 2, lit ? O : W);
            if (lit && !found) {
                const r = 1 + Math.sin((beat / 12) * Math.PI * 2) * 0.12, far = clamp(1.6 - cam.z, 0, 1);
                ctx.save(); ctx.translate(goal.x, goal.y); ctx.scale(r, r);
                ctx.strokeStyle = O; ctx.lineWidth = 4 + far * 4;
                ctx.stroke(round(-17 - far * 10, -28 - far * 10, 34 + far * 20, 56 + far * 20, 9));
                ctx.restore();
            }
        }

        // He himself, on the line
        const feet = he.y - 1;
        const large = 1 - soft(clamp(pull / 0.62));
        if (found) film(seek, pose, he.x, feet, true);
        else if (step >= 0) film(follow, step, he.x, feet, he.leg === 2);
        else film(seek, pose, he.x, feet, false);
        if (large > 0) phone(mix(he.x - 39.5, he.x - 116, large), mix(feet - 101, -94, large), mix(0.055, S, large), mix(-12, -3, large));

        // What he does not know
        [[-34, -196, 0.4, -0.24], [2, -214, 0.5, 0.05], [38, -194, 0.36, 0.28]].forEach(([x, y, s, r], i) => {
            const t = Math.min(clamp((now - 1.3 - i * 0.13) / 0.16), clamp((T.frame[0] + 0.1 - now) / 0.12));
            if (t > 0) mark(start + x, y, spring(t) * s * clamp(1.5 / cam.z ** 0.4, 1, 1.9), r);
        });
        ctx.restore();

        if (framed > 0) { // the phone, held sideways: the line can only be seen in it
            ctx.strokeStyle = K; ctx.lineWidth = upright.matches ? 8 : 11; ctx.stroke(glass);
            ctx.fillStyle = K;
            ctx.fill(upright.matches ? round(vw / 2 - 28, view.y + drop + 12, 56, 13, 7) : round(view.x + 15, view.y + drop + view.h / 2 - 34, 14, 68, 7));
        }
        says.style.setProperty('--show', now > T.dive[0] + 0.1 ? 1 : 0);
        const line = d >= lib.length ? 3 : he.leg;
        [...says.children].forEach((el, i) => el.classList.toggle('on', i === line));
    };

    // ---- From scrolling to the time in the story
    let speed = 0, before = 0, rests;
    const frame = (ms) => {
        const dt = Math.min(0.05, (ms - before) / 1000 || 0.016);
        before = ms;
        requestAnimationFrame(frame);
        const box = walk.getBoundingClientRect();
        if (box.bottom < -50) return;
        const f = clamp(-box.top / (box.height - vh));
        if (calm.matches || upright.matches || wsStops.paged) {
            // On a touch screen the picture goes with the finger. It never stops halfway: when that lets go, it runs on to the next place to rest in its own time
            const s = f * 3, i = Math.min(2, Math.floor(s)), to = wsStops.paged && !calm.matches ? (s - i < 0.002 ? RESTS[i] : mix(SETS[i], RESTS[i + 1], s - i)) : RESTS[Math.min(3, Math.floor(s + 0.72))];
            if (calm.matches) now = to;
            else if (wsStops.held()) {
                speed = clamp((to - now) * (1 - Math.exp(-dt * 26)) / dt, -5, 5);
                now += speed * dt;
            } else {
                const way = to - now, most = way < 0 ? 3.4 : now < 1.9 ? 1.25 : now < 3.15 ? 1.05 : now < T.walk[0] ? 0.9 : 0.62;
                const want = Math.sign(way) * Math.min(most * (f > 0.99 || way > 1.3 && now < 3.15 ? 1.5 : 1), Math.abs(way) * 5 + 0.02);
                speed += (want - speed) * Math.min(1, dt * 9);
                now = Math.abs(way) < 0.002 ? to : now + speed * dt;
                if ((to - now) * way < 0) { now = to; speed = 0; }
            }
        } else {
            const to = f * END;
            now = Math.abs(to - now) < 0.0004 ? to : now + (to - now) * (1 - Math.exp(-dt * 9));
        }
        words.forEach((w, i) => {
            if (wsStops.paged) { // there the words go with the finger, too
                rests ??= walk.stops();
                w.el.classList.toggle('on', wsStops.words(w.el, i ? rests[i] : -Infinity, i < 3 ? rests[i] : Infinity) > 0);
                const clear = i < 3 ? clamp((now - w.from) / 0.22) : 1; // not before the picture has made room for them
                if (clear !== w.was) { w.was = clear; w.el.style.setProperty('--clear', clear.toFixed(3)); }
                return;
            }
            const inside = Math.min(clamp((now - w.from) / 0.22), clamp((w.to + 0.2 - now) / 0.2));
            if (inside === w.was) return;
            w.was = inside;
            w.el.classList.toggle('on', inside > 0);
            w.el.style.setProperty('--show', inside.toFixed(3));
            w.el.style.setProperty('--slide', (now > (w.from + w.to) / 2 ? inside - 1 : 1 - inside).toFixed(3));
        });
        picture(ms);
    };

    let wide = innerWidth;
    // The places where it is complete; ar-case.js hands them to stops.js with all the others
    walk.stops = () => { const b = walk.getBoundingClientRect(); return rests = RESTS.map((t, i) => b.top + wsStops.top() + (wsStops.paged || upright.matches ? i / 3 : t / END) * (b.height - vh)); };
    addEventListener('resize', () => { if (touch.matches && innerWidth === wide) return; wide = innerWidth; measure(); if (touch.matches) setTimeout(measure, 350); });
    document.addEventListener('ws:language', measure);
    document.fonts?.ready.then(measure);
    measure();
    requestAnimationFrame(frame);
})();
