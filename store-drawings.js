// What the store page draws by hand, on canvases and to scale (metres): the mall where all stores look the same, the rule of the four distances, what
// was measured, and the cardboard model for the next test. figure(ctx, who, way, n, x, y, k, flip) puts somebody there (huawei-store.js), views is the
// picture of the shop front. Every drawing has lay (whenever the size changes) and go(alive): it plays as long as alive() says so.
window.wsDraw = (() => {
    'use strict';
    const K = '#161412', W = '#ffffff', P = '#f4f1ec', G = '#dcd7cf', GLOW = '255, 133, 82', ORANGE = '#ff8552';
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), upright = matchMedia('(max-width: 860px) and (orientation: portrait)');
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
    const sheet = (host) => {
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        canvas.className = 'drawn'; canvas.setAttribute('aria-hidden', 'true');
        host.append(canvas);
        const s = {
            ctx, w: 0, h: 0, dpr: 1,
            fit() { [s.w, s.h] = [host.clientWidth, host.clientHeight]; s.dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(s.w * s.dpr); canvas.height = Math.round(s.h * s.dpr); },
            wipe() { ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); ctx.clearRect(0, 0, s.w, s.h); ctx.lineJoin = ctx.lineCap = 'round'; },
        };
        return s;
    };
    const play = (alive, step) => {
        let before = performance.now();
        const next = (now) => { if (!alive()) return; const dt = Math.min(0.05, (now - before) / 1000); before = now; if (step(dt) !== false) requestAnimationFrame(next); };
        requestAnimationFrame(next);
    };
    // The hand: straight lines with the wobble of the rest of the page. to(x, y, f): where a place is on the canvas
    const pen = (ctx, to, thick = 1) => {
        const path = (points, close, f = 1) => {
            const p = new Path2D(), list = close ? [...points, points[0]] : points;
            const spot = (x, y, d) => to(x + 0.008 * Math.sin(y * 5 + x * 2.1 + 1.7), y + 0.008 * Math.sin(x * 4.7 + y * 1.7 + 0.4), d);
            p.moveTo(...spot(list[0][0], list[0][1], list[0][2] ?? f));
            for (let i = 1; i < list.length; i++) {
                const a = list[i - 1], b = list[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4));
                for (let k = 1; k <= n; k++) p.lineTo(...spot(mix(a[0], b[0], k / n), mix(a[1], b[1], k / n), mix(a[2] ?? f, b[2] ?? f, k / n)));
            }
            if (close) p.closePath();
            return p;
        };
        const ink = (p, fill, width = 2.4, colour = K) => { if (fill) { ctx.fillStyle = fill; ctx.fill(p); } if (width) { ctx.lineWidth = width * thick; ctx.strokeStyle = colour; ctx.stroke(p); } };
        const line = (points, width, colour, f) => ink(path(points, false, f), null, width, colour), area = (points, fill, width, f) => ink(path(points, true, f), fill, width);
        const rect = (x, y, w, h, fill, width, f) => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, width, f);
        const ring = (x, y, r, flat = 1, from = 0, to = Math.PI * 2) => Array.from({ length: 41 }, (_, i) => { const a = mix(from, to, i / 40); return [x + Math.cos(a) * r, y + Math.sin(a) * r * flat]; });
        return { path, ink, line, area, rect, ring };
    };
    const glow = (ctx, [x, y], r, strength, flat = 1) => {
        if (strength <= 0.01) return;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, `rgba(${GLOW}, ${strength})`); g.addColorStop(0.45, `rgba(${GLOW}, ${strength * 0.42})`); g.addColorStop(1, `rgba(${GLOW}, 0)`);
        ctx.save(); ctx.translate(x, y); ctx.scale(1, flat); ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
    };
    // One of the sixteen prisms with its phone: 0.97 m high, narrow at the foot. light and screen: 0 to 1; paper: made of cardboard, with tape
    const prism = (ctx, to, Z, { light = 0, screen = 0, paper = false, width = 1 } = {}) => {
        const p = pen(ctx, to, width);
        glow(ctx, to(0, 0.03), 0.95 * Z, light * 0.62, 0.2); glow(ctx, to(0, 0.95), 0.62 * Z, light * 0.7);
        p.area([[-0.05, 0], [0.03, 0], [0.06, 0.93], [-0.17, 0.97]], paper ? G : light > 0 ? `rgb(255, ${mix(255, 206, light)}, ${mix(255, 178, light)})` : W);
        p.area([[0.03, 0], [0.07, 0.01], [0.18, 0.97], [0.06, 0.93]], paper ? '#c9c1b4' : light > 0 ? `rgb(${mix(220, 255, light)}, ${mix(215, 160, light)}, ${mix(207, 118, light)})` : G);
        p.area([[-0.17, 0.97], [0.06, 0.93], [0.18, 0.97], [-0.02, 1.005]], paper ? '#e9e4dc' : W);
        if (light > 0.02 && !paper) { ctx.globalAlpha = light; p.line([[-0.165, 0.965], [0.06, 0.928], [0.175, 0.965]], 4.2, ORANGE); ctx.globalAlpha = 1; }
        if (paper) for (const [x, y, r] of [[-0.05, 0.62, 0.5], [0.03, 0.24, -0.4]]) { const c = Math.cos(r) * 0.075, s = Math.sin(r) * 0.075; p.area([[x - c, y - s], [x + c, y + s], [x + c - 0.014, y + s + 0.04], [x - c - 0.014, y - s + 0.04]], W, 1.5); }
        p.area([[-0.05, 1.0], [0.045, 1.0], [0.075, 1.2], [-0.02, 1.2]], paper ? W : screen > 0 ? `rgb(255, ${mix(255, 220, screen)}, ${mix(255, 196, screen)})` : K, 2.2);
        if (paper) p.line([[-0.01, 1.05], [0.03, 1.15]], 1.6);
    };

    // ---- Shop after shop. The stores are drawn; only the last one is the 3D model seen from the front, first as a drawing, then in its own light.
    // x runs along the corridor, y is the height; f says how far away something is (1: the shop fronts, smaller: inside, larger: in the corridor)
    const street = (host, figure, views) => {
        const s = sheet(host), { ctx } = s, SHOP = 8, EYE = 1.5, FRONT = 15.1, HIGH = 2.62, at = (depth) => 7 / (7 + depth);
        const front = wsLight({ clientWidth: 1510, clientHeight: 262, prepend() {} }, views); // drawn here, shown below
        let cam = 0, Z = 100, ground = 0, store = null, beat = 0;
        const he = { x: 0, f: at(-1.2), t: 0, way: 'walk', n: 4, stop: null }, other = { x: 1e6, t: 0 };
        const X = (x, f = 1) => s.w / 2 + (x - cam) * Z * f, Y = (y, f = 1) => ground - EYE * Z - (y - EYE) * Z * f, { line, area, rect } = pen(ctx, (x, y, f = 1) => [X(x, f), Y(y, f)]);
        // A store like all the others: light, tables, posters. Only the sign is a little different
        const SIGNS = [
            (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); },
            (x, y, r) => ctx.fillRect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8),
            (x, y, r) => { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 1.1, y + r * 0.85); ctx.lineTo(x - r * 1.1, y + r * 0.85); ctx.fill(); },
            (x, y, r) => { for (const k of [-0.75, 0, 0.75]) ctx.fillRect(x + k * r - r * 0.2, y - r, r * 0.4, r * 2); },
            (x, y, r) => { ctx.lineWidth = r * 0.5; ctx.strokeStyle = K; ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, 7); ctx.stroke(); },
        ];
        const shop = (x, i) => {
            const back = at(5), kind = ((i % 5) + 5) % 5, a = x + 0.14, b = x + SHOP - 0.14;
            ctx.save();
            ctx.beginPath(); ctx.rect(X(a), Y(2.75), (b - a) * Z, 2.75 * Z); ctx.clip();
            rect(x, 0, SHOP, 2.9, W, 2.2, back);
            for (const [px, wide] of [[0.9, 1.5], [3.05, 1.9], [5.6, 1.5]]) rect(x + px, 1.35, wide, 0.95, G, 1.7, back);
            line([[x + 0.5, 1.02], [x + SHOP - 0.5, 1.02]], 1.7, K, back);
            for (const px of [x, x + SHOP]) { line([[px, 0, 1], [px, 0, back]], 1.7); line([[px, 2.9, 1], [px, 2.9, back]], 1.7); }
            for (const px of [1.1, 3.4, 5.7]) area([[x + px, 2.9, at(0.7)], [x + px + 1.2, 2.9, at(0.7)], [x + px + 1.2, 2.9, at(4.4)], [x + px, 2.9, at(4.4)]], W, 1.7);
            for (const [depth, first] of [[3.3, 1.5], [1.4, 0.7]]) {
                const f = at(depth);
                for (const px of [first, first + 3.7]) {
                    line([[x + px + 0.1, 0], [x + px + 0.1, 0.86]], 3.4, K, f); line([[x + px + 2.4, 0], [x + px + 2.4, 0.86]], 3.4, K, f);
                    area([[x + px, 0.86, f], [x + px + 2.5, 0.86, f], [x + px + 2.5, 0.86, at(depth + 0.9)], [x + px, 0.86, at(depth + 0.9)]], W, 2);
                    rect(x + px, 0.8, 2.5, 0.07, W, 2, f);
                    for (const k of [0.35, 0.85, 1.35, 1.85]) area([[x + px + k, 0.88], [x + px + k + 0.16, 0.88], [x + px + k + 0.2, 1.17], [x + px + k + 0.04, 1.17]], K, 0, f);
                }
            }
            ctx.restore();
            rect(x + 0.02, 0, 0.22, 2.75, P); rect(x + SHOP - 0.24, 0, 0.22, 2.75, P);
            rect(x + 0.02, 2.75, SHOP - 0.04, 0.72, W, 2.6);
            ctx.fillStyle = K;
            SIGNS[kind](X(x + SHOP / 2 - 0.75), Y(3.11), 0.15 * Z);
            ctx.fillRect(X(x + SHOP / 2 - 0.42), Y(3.17), [1.1, 1.3, 1, 1.2, 1.15][kind] * Z, 0.12 * Z);
        };
        const huawei = (x) => {
            if (front.view?.ready) ctx.drawImage(front.canvas, X(x), Y(HIGH - 0.034), FRONT * Z, HIGH * Z);
            rect(x, 2.59, FRONT, 0.88, W, 2.8);
            rect(x - 0.42, 0, 0.42, 3.47, W, 2.8); rect(x + FRONT, 0, 0.42, 3.47, W, 2.8);
            ctx.fillStyle = K; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = `600 ${0.44 * Z}px "Hanken Grotesk", sans-serif`; ctx.letterSpacing = `${0.045 * Z}px`;
            ctx.fillText('HUAWEI', X(x + FRONT / 2), Y(3.01)); ctx.letterSpacing = '0px';
        };
        const paint = () => {
            if (!s.w) return;
            s.wipe();
            const half = s.w / 2 / Z + 0.6;
            for (let i = Math.floor((cam - half) / SHOP); i <= Math.floor((cam + half) / SHOP); i++) if (store === null || i < store || i > store + 1) shop(i * SHOP, i);
            line([[cam - half, 0], [cam + half, 0]], 2.6);
            if (store !== null) huawei(store * SHOP + 0.45);
            ctx.globalAlpha = 0.45; // the polished floor of the mall
            for (const [f, k] of [[1.16, 0], [1.42, 1.7]]) for (let i = Math.floor((cam - half) / 3.1); i <= (cam + half) / 3.1; i++) { const x = i * 3.1 + k + ((((i * 7) % 5) + 5) % 5) * 0.2; line([[x, 0], [x + 0.9 + ((((i * 3) % 4) + 4) % 4) * 0.2, 0]], 2, K, f); }
            ctx.globalAlpha = 1;
            if (Math.abs(other.x - cam) < half + 1) figure(ctx, 'lin', 'walk', Math.floor(other.t / 0.15) % 4, X(other.x, at(-0.5)), Y(0, at(-0.5)), Z * at(-0.5), true);
            figure(ctx, 'chen', he.way, he.n, X(he.x, he.f), Y(0, he.f), Z * he.f);
        };
        const wide = () => clamp((s.h * 0.76) / 3.5, 60, 190), whole = () => (upright.matches ? wide() : Math.min(wide(), s.w / 16.4));
        const lead = () => (upright.matches ? 0.5 : 1.4), start = () => store * SHOP + 0.45, door = () => start() + (upright.matches ? 6 : 8.1), centre = () => (upright.matches ? door() - 0.7 : start() + FRONT / 2);
        const step = (dt) => {
            const there = store !== null && beat === 2;
            let to = he.x + lead(), size = wide();
            if (there) {
                const left = door() - he.x;
                to = upright.matches ? Math.min(to, centre()) : centre(); size = whole();
                if (he.stop === null) {
                    he.x += Math.min(left, (left > 3 ? 2.9 : 1.8) * dt); he.t += dt * (left > 3 ? 1.5 : 1.1); he.way = 'walk'; he.n = Math.floor(he.t / 0.15) % 4;
                    if (left < 0.02) he.stop = 0;
                } else { // he looks, then he walks in
                    he.stop += dt;
                    const t = he.stop, inside = clamp((t - 1.5) / 3);
                    if (t < 1.5) { he.way = 'front'; he.n = t < 0.5 ? 0 : t < 1.1 ? 3 : 2; } else { he.way = 'back'; he.f = mix(at(-1.2), at(2.6), inside); he.n = inside < 1 ? Math.floor(t / 0.17) % 4 : 4; }
                    if (inside === 1 && Math.abs(cam - to) < 0.01 && Math.abs(Z - size) < 0.1 && front.grow === 1) { paint(); return false; }
                }
            } else {
                he.f = at(-1.2); he.stop = null;
                he.x += 1.35 * dt; he.t += dt; he.way = 'walk'; he.n = Math.floor(he.t / 0.15) % 4;
                if (beat === 1) { other.x -= 1.5 * dt; other.t += dt; }
            }
            cam += (to - cam) * (1 - Math.exp(-dt * (there ? 1.7 : 4)));
            Z += (size - Z) * (1 - Math.exp(-dt * 1.7));
            paint();
        };
        return {
            front,
            lay() { s.fit(); ground = s.h * 0.8; front.lay(); if (beat !== 2) { Z = wide(); cam = he.x + lead(); } else { Z = whole(); cam = centre(); } paint(); },
            go(alive, n) {
                const again = beat === n && n === 2;
                beat = n;
                if (n !== 2) store = null;
                if (n === 1 && Math.abs(other.x - cam) > s.w / Z) other.x = cam + s.w / 2 / Z + 1.5;
                if (n === 2 && !again) { store = Math.floor((cam + s.w / 2 / Z) / SHOP) + 1; he.stop = null; he.f = at(-1.2); front.halt(); front.grow = 0; front.paint(); }
                if (n === 2) front.load().then(() => { if (alive()) front.colour(1, 3400); });
                if (!calm.matches) return play(alive, step);
                if (n === 2) { he.x = door(); he.way = 'back'; he.n = 4; he.f = at(0.4); cam = centre(); Z = whole(); front.load().then(paint); }
                paint();
            },
        };
    };

    // ---- The rule. He walks up to a prism; on(i): which of the four distances he is at (0 to 3)
    const MARKS = [3.6, 1.2, 0.45], NEAREST = 0.4;
    const rule = (host, figure, on) => {
        const s = sheet(host), { ctx } = s, ROW = [[-2.75, 0.83], [-1.5, 0.83]]; // two more, further back
        let Z = 100, ground = 0, zero = 0, foot = 0, lane = 0;
        const me = { d: 5.2, goal: 5.2, t: 0, turned: false, still: 0 }, now = { far: 0, near: 0, hand: 0, touch: 0, row: [0, 0] };
        const zone = () => (me.d > MARKS[0] ? 0 : me.d > MARKS[1] ? 1 : me.d > MARKS[2] ? 2 : 3);
        const paint = () => {
            if (!s.w) return;
            s.wipe();
            const to = (x, y) => [zero + x * Z, ground - y * Z], { line, ring, area } = pen(ctx, to), z = zone();
            const edge = [(-zero - 20) / Z, (s.w - zero + 20) / Z];
            MARKS.forEach((r, i) => { // the distances lie on the floor
                const p = new Path2D(); p.ellipse(zero, ground, r * Z, r * Z * lane, 0, 0, Math.PI * 2);
                if (me.d <= r) { ctx.fillStyle = `rgba(${GLOW}, ${[0.1, 0.14, 0.2][i]})`; ctx.fill(p); }
                ctx.lineWidth = z === i + 1 ? 4.5 : 2.2; ctx.strokeStyle = z === i + 1 ? ORANGE : K; ctx.setLineDash(z === i + 1 ? [] : [7, 9]); ctx.stroke(p); ctx.setLineDash([]);
            });
            ROW.forEach(([x, k], i) => prism(ctx, (a, b) => [zero + x * Z + a * Z * k, ground - 0.3 * Z * lane * 5 - b * Z * k], Z * k, { light: Math.max(now.row[i], now.touch), width: 0.9 }));
            line([[edge[0], 0], [-0.09, 0]]); line([[0.1, 0], [edge[1], 0]]);
            glow(ctx, to(0, 0.9), 2.1 * Z, now.touch * 0.5);
            prism(ctx, to, Z, { light: clamp(0.16 + now.near * 0.5 + now.hand * 0.2 + now.touch), screen: now.hand });
            if (now.hand > 0.02) { // the facts, next to the phone
                const a = ease(now.hand), [x, y] = to(0.2, 1.16);
                ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(mix(0.8, 1, a) * Z, mix(0.8, 1, a) * Z);
                const q = pen(ctx, (px, py) => [px, -py], 1 / Z);
                q.area([[0, 0], [0.62, 0], [0.62, 0.52], [0, 0.52]], W, 2.6); q.line([[0.09, 0.41], [0.36, 0.41]], 4.5);
                q.line([[0.09, 0.28], [0.52, 0.28]], 2.6); q.line([[0.09, 0.19], [0.46, 0.19]], 2.6); q.line([[0.09, 0.1], [0.5, 0.1]], 2.6);
                ctx.restore();
            }
            if (now.touch > 0.05) for (let i = 0; i < 7; i++) { const a = mix(0.12, 0.88, i / 6) * Math.PI, r = [1.52, mix(1.52, 1.74, now.touch)]; if (Math.cos(a) > 0.05 && Math.cos(a) < 0.8 && now.hand > 0.5) continue; line(r.map((q) => [Math.cos(a) * q * 0.62, 0.5 + Math.sin(a) * q * 0.72]), 5, ORANGE); }
            const walking = me.still < 0.08, back = me.turned;
            figure(ctx, 'chen', walking ? 'walk' : 'front', walking ? Math.floor(me.t / 0.15) % 4 : z === 3 ? 7 : z === 2 ? 2 : 0, zero - me.d * Z, ground + 0.02 * Z, Z, back && walking);
        };
        const toward = (key, to, dt) => { const d = to - now[key]; now[key] = Math.abs(d) < 0.004 ? to : now[key] + d * (1 - Math.exp(-dt * 6)); return now[key] !== to; };
        let stops = [], run = null;
        const step = (dt) => {
            const left = me.goal - me.d, move = Math.sign(left) * Math.min(Math.abs(left), 1.55 * dt * (Math.abs(left) > 1.5 && !stops.length ? 1.7 : 1));
            if (move) { me.d += move; me.t += dt; me.turned = move > 0; me.still = 0; } else { me.still += dt; if (stops.length && me.still > stops[0][1]) { me.goal = stops[0][0]; stops.shift(); } }
            const z = zone();
            on(z);
            let busy = !!move || stops.length > 0 || me.still < 0.1;
            busy = toward('near', clamp((MARKS[0] - me.d) / 2.4), dt) || busy;
            busy = toward('hand', z >= 2 ? 1 : 0, dt) || busy; busy = toward('touch', z === 3 && me.still > 0.05 ? 1 : 0, dt) || busy;
            ROW.forEach(([x], i) => { const goal = clamp((1.5 - Math.abs(me.d + x)) / 0.9), d = goal - now.row[i]; now.row[i] = Math.abs(d) < 0.004 ? goal : now.row[i] + d * (1 - Math.exp(-dt * 6)); busy ||= d !== 0; });
            paint();
            if (!busy) { run = null; return false; }
        };
        return {
            zero: () => zero, scale: () => Z, ground: () => ground,
            // below: how much room the words need under the floor
            lay(below) {
                s.fit();
                lane = upright.matches ? 0.07 : 0.085;
                Z = Math.min(s.w / (upright.matches ? 5.1 : 7.4), (s.h - below) / (2.02 + (upright.matches ? 0.12 : 0.3)));
                foot = Math.max(12, 3.6 * Z * lane); ground = Math.min(s.h - below - foot, s.h - below - foot);
                zero = upright.matches ? s.w - 1.05 * Z : s.w / 2 + 2.4 * Z;
                paint();
            },
            go(alive) {
                Object.assign(me, { d: 5.2, goal: 4.1, t: 0, still: 0, turned: false }); Object.assign(now, { near: 0, hand: 0, touch: 0, row: [0, 0] });
                stops = [[2.3, 0.9], [0.95, 0.9], [NEAREST, 1.5]];
                if (calm.matches) { Object.assign(me, { d: NEAREST, goal: NEAREST, still: 1 }); Object.assign(now, { near: 1, hand: 1, touch: 1, row: [0, 0] }); stops = []; on(3); return paint(); }
                run = alive; play(alive, step);
            },
            send(x, alive) { // somebody points at the floor
                stops = []; me.goal = clamp((zero - x) / Z, NEAREST, Math.min(5, (zero - 20) / Z));
                if (calm.matches) { me.d = me.goal; me.still = 1; const z = zone(); Object.assign(now, { near: clamp((MARKS[0] - me.d) / 2.4), hand: z >= 2 ? 1 : 0, touch: z === 3 ? 1 : 0 }); on(z); return paint(); }
                if (!run) { run = alive; play(alive, step); }
            },
            busy: () => !!run, halt() { run = null; },
        };
    };

    // ---- What was measured, to scale: the main way, the gap between two prisms, how high the watches hang
    const measured = (host, figure) => {
        const s = sheet(host), { ctx } = s, WATCHES = [[-0.42, 0.75], [-0.26, 1.33], [-0.1, 0.92], [0.07, 1.56], [0.23, 1.08], [0.4, 0.82]];
        let Z = 100, parts = [], t = 9;
        const size = (to, a, b, y, label, k) => { // a line with a stroke at both ends, and how long it is
            if (k <= 0) return;
            const { line } = pen(ctx, to), m = (a + b) / 2, h = ((b - a) / 2) * ease(k), px = 20;
            line([[m - h, y], [m + h, y]], 4.5, ORANGE); for (const x of [m - h, m + h]) line([[x, y - 0.07], [x, y + 0.07]], 4.5, ORANGE);
            ctx.globalAlpha = clamp(k * 2 - 1); ctx.fillStyle = K; ctx.font = `500 ${px}px "Hanken Grotesk", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            const [x, q] = to(m, y); ctx.fillText(label, x, q + 13); ctx.globalAlpha = 1;
        };
        const way = (to, t) => { // between the foot of an arch and a prism
            const { line, area } = pen(ctx, to), k = clamp(t / 2.4);
            area([[0, 0], [-0.02, 0.4], [-0.1, 0.85], [-0.26, 1.28], [-0.55, 1.7], [-1.0, 2.08], [-1.6, 2.32], [-2.4, 2.42], [-2.4, 2.14], [-1.75, 2.04], [-1.25, 1.8], [-0.92, 1.45], [-0.78, 1.05], [-0.8, 0.68], [-0.95, 0.34], [-1.18, 0.1], [-0.92, 0]], '#e8b48f');
            line([[-0.12, 0.1], [-0.2, 0.8], [-0.4, 1.3], [-0.78, 1.75], [-1.3, 2.06]], 1.5); line([[-0.4, 0.1], [-0.42, 0.7], [-0.55, 1.2], [-0.85, 1.62]], 1.5);
            line([[-3, 0], [3.2, 0]]);
            prism(ctx, (x, y) => to(2.93 + x, y), Z);
            const walk = (from, end) => mix(from, end, k), n = k < 1 ? Math.floor(t / 0.15) % 4 : 4;
            figure(ctx, 'lin', 'walk', n, ...to(walk(3.4, 1.95), 0.05), Z, true); figure(ctx, 'chen', 'walk', n, ...to(walk(-0.6, 0.85), -0.03), Z);
            size(to, 0, 2.75, -0.24, '2.75 m', clamp((t - 0.5) / 0.7));
        };
        const gap = (to, t) => {
            const { line } = pen(ctx, to), k = ease(clamp(t / 1.8)), f = mix(0.62, 1, k);
            line([[-0.35, 0], [1.7, 0]]);
            if (k < 0.5) { figure(ctx, 'wheels', 'front', 0, ...to(0.625, mix(0.34, 0, k)), Z * f); }
            prism(ctx, (x, y) => to(-0.18 + x, y), Z, { light: k * 0.55 }); prism(ctx, (x, y) => to(1.43 + x, y), Z, { light: k * 0.55 });
            if (k >= 0.5) figure(ctx, 'wheels', 'front', t % 3 > 2.86 ? 1 : 0, ...to(0.625, mix(0.34, 0, k)), Z * f);
            size(to, 0, 1.25, -0.24, '1.25 m', clamp((t - 0.6) / 0.7));
        };
        const reach = (to, t) => {
            const { line, area, ring } = pen(ctx, to), COLOURS = ['#e9583f', '#f2b632', '#4f9d69', '#4a7fc1', '#8a63b8', '#ff8552'];
            line([[-1.45, 0], [1.4, 0]]); line([[-0.62, 2.2], [0.6, 2.2]], 7);
            WATCHES.forEach(([x, y], i) => {
                const on = (i === 3 && t > 1.1) || (i === 0 && t > 0.6);
                line([[x, 2.2], [x, y + 0.06]], on ? 5.5 : 3.6, COLOURS[i]);
                area(ring(x, y, 0.05), on ? ORANGE : W, 2.4);
            });
            const k = clamp((t - 0.2) / 0.5), q = clamp((t - 0.7) / 0.5);
            figure(ctx, 'wheels', 'front', k > 0.6 ? 2 : 0, ...to(-0.98, 0), Z); figure(ctx, 'lin', 'front', q > 0.6 ? 8 : 0, ...to(0.93, 0), Z, true);
            ctx.setLineDash([3, 8]); for (const y of [0.75, 1.56]) line([[-1.4, y], [1.62, y]], 1.8); ctx.setLineDash([]);
            ctx.fillStyle = K; ctx.font = '500 20px "Hanken Grotesk", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.globalAlpha = clamp((t - 0.9) / 0.4);
            for (const [y, label] of [[0.75, '0.75 m'], [1.56, '1.56 m']]) { const [x, p] = to(1.68, y); ctx.fillText(label, x, p); }
            ctx.globalAlpha = 1;
        };
        const paint = () => { if (!s.w) return; s.wipe(); parts.forEach(([draw, x, y, from]) => { const to = (a, b) => [x + a * Z, y - b * Z]; draw(to, Math.max(0, t - from)); }); };
        return {
            lay() {
                s.fit();
                if (upright.matches) {
                    Z = Math.min(s.w / 6.35, (s.h - 84) / 4.6);
                    const one = Math.max(2.2 * Z, s.h * 0.42), left = (s.w - 6.2 * Z) / 2;
                    parts = [[way, left + 0.75 * Z, one, 0], [gap, left + 4.4 * Z, one, 1.4], [reach, s.w / 2 - 0.2 * Z, Math.min(s.h - 12, one + 60 + 2.45 * Z), 2.8]];
                } else {
                    Z = Math.min(s.w / 10.6, (s.h - 62) / 2.5);
                    const left = (s.w - 10.6 * Z) / 2, y = Math.min(s.h - 0.24 * Z - 42, s.h * 0.5 + 1.25 * Z);
                    parts = [[way, left + 1.05 * Z, y, 0], [gap, left + 4.95 * Z, y, 1.4], [reach, left + 8.3 * Z, y, 2.8]];
                }
                paint();
            },
            go(alive) { if (calm.matches) { t = 9; return paint(); } t = 0; play(alive, (dt) => { t += dt; paint(); return t < 5.2; }); },
        };
    };

    // ---- What comes next: the window and two prisms made of cardboard, and somebody with an empty list
    const cardboard = (host, figure) => {
        const s = sheet(host), { ctx } = s;
        let Z = 100, zero = 0, ground = 0, t = 9;
        const paint = () => {
            if (!s.w) return;
            s.wipe();
            const to = (x, y) => [zero + x * Z, ground - y * Z], { line, area, ring, path, ink } = pen(ctx, to);
            line([[-zero / Z - 0.2, 0], [(s.w - zero) / Z + 0.2, 0]]);
            // the wall with its round hole, and paper crystals behind it
            for (const x of [-1.62, 1.35]) area([[x, 0], [x + 0.3, 0], [x + 0.15, 1.1]], '#c9c1b4', 2.2);
            const hole = ring(0, 1.42, 1.0), p = path([[-1.35, 0], [1.35, 0], [1.35, 2.72], [-1.35, 2.72]], true), h = path(hole, true); p.addPath(h);
            for (const [x, w, y] of [[-0.55, 0.13, 1.35], [-0.32, 0.12, 1.75], [0.02, 0.15, 2.18], [0.36, 0.13, 1.6], [0.6, 0.11, 1.2]]) area([[x - w, 0.45], [x + w, 0.45], [x, y]], x === 0.02 ? ORANGE : W, 2.2);
            ctx.fillStyle = G; ctx.fill(p, 'evenodd'); ink(path([[-1.35, 0], [1.35, 0], [1.35, 2.72], [-1.35, 2.72]], true), null, 2.6); ink(h, null, 2.6);
            line([[-1.35, 1.02], [-0.92, 1.02]], 1.5); line([[0.92, 1.02], [1.35, 1.02]], 1.5); line([[0, 2.42], [0, 2.72]], 1.5); line([[0, 0], [0, 0.42]], 1.5);
            for (const [x, y, r] of [[-1.2, 2.62, 0.78], [1.2, 2.62, -0.78], [0, 2.57, 0], [1.13, 1.02, 1.57], [-1.13, 1.02, 1.57]]) { const c = Math.cos(r) * 0.15, d = Math.sin(r) * 0.15, a = -Math.sin(r) * 0.045, b = Math.cos(r) * 0.045; area([[x - c - a, y - d - b], [x + c - a, y + d - b], [x + c + a, y + d + b], [x - c + a, y - d + b]], W, 1.6); }
            // Chen Yu comes along, stops and looks through; Lin Wei tries a prism
            const k = clamp(t / 2.6), x = mix(-3.2, -0.82, k);
            prism(ctx, (a, b) => to(2.1 + a, b - 0.05), Z, { paper: true });
            figure(ctx, 'lin', 'front', t > 1.2 ? 8 : 0, ...to(1.46, -0.07), Z);
            figure(ctx, 'chen', k < 1 ? 'walk' : 'front', k < 1 ? Math.floor(t / 0.15) % 4 : t < 3.4 ? 2 : t < 3.9 ? 6 : 2, ...to(x, -0.09), Z);
            if (!upright.matches) figure(ctx, 'me', 'front', 1, ...to(3.72, -0.02), Z);
        };
        return {
            lay() { s.fit(); const [a, b] = upright.matches ? [-1.7, 2.4] : [-1.7, 4.15]; Z = Math.min(s.w / (b - a), (s.h - 16) / 2.95); zero = (s.w - (b - a) * Z) / 2 - a * Z; ground = Math.min(s.h - 14, s.h / 2 + 1.5 * Z); paint(); },
            go(alive) { if (calm.matches) { t = 9; return paint(); } t = 0; play(alive, (dt) => { t += dt; paint(); return t < 4.6; }); },
        };
    };
    return { street, rule, measured, cardboard, sheet, pen, glow };
})();
