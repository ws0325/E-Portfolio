// Project page for Fly Me To The Moon: one rocket flies from the first scene to the last.
//
//   stage    which scene is on, and how far its words have faded in (--show, --slide)
//   scenes   for each scene: where the rocket is (pose) and what is around it (draw)
//   rocket   moves from one scene's pose to the next while no words are on screen
//
// The rules shown here are the ones in the game's own code (projects/lighting-design):
// thrust when index finger and thumb are more than 40 px apart, top speed = health but never below half,
// meteorite -15, laser -10, exploding orb -30, one laser every 4 seconds, 50% energy per orb.
(() => {
    const root = document.documentElement;
    const $ = (selector, from = document) => from.querySelector(selector);
    const $$ = (selector, from = document) => Array.from(from.querySelectorAll(selector));
    const canvas = $('#space');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    root.classList.add('flying');

    const { PI } = Math;
    const say = (en, cn) => (root.lang.startsWith('zh') ? cn : en);
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const ease = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };
    const spring = (t) => (t <= 0 ? 0 : t >= 1.4 ? 1 : 1 - Math.exp(-5.5 * t) * Math.cos(9 * t));
    // The short way round from one angle to another
    const turn = (a, b, t) => a + (((((b - a) % (2 * PI)) + 3 * PI) % (2 * PI)) - PI) * t;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const slim = window.matchMedia('(max-width: 860px) and (orientation: portrait)'); // the words are above the sky
    const seeded = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

    const FONT = '"Hanken Grotesk", "PingFang SC", "Microsoft YaHei UI", "Noto Sans SC", sans-serif';
    const INK = '#eef1fb';
    const SOFT = '#b3bcdc';
    const FLAME = '#ffa63d';
    // Colours of the game
    const TRAIL = '70,205,255';
    const ORB = '80,240,130';
    const LASER = '255,82,82';

    let W = 0; // canvas
    let H = 0;
    let V = 0; // height of the stage, which is smaller than H while a phone browser shows its bars
    let L = 60; // length of the rocket

    const write = (text, x, y, size, { colour = INK, align = 'left', weight = 400, base = 'alphabetic' } = {}) => {
        ctx.font = `${weight} ${size}px ${FONT}`;
        ctx.fillStyle = colour;
        ctx.textAlign = align;
        ctx.textBaseline = base;
        ctx.fillText(text, x, y);
    };
    const dot = (x, y, r, colour) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 2 * PI); ctx.fillStyle = colour; ctx.fill(); };
    const ring = (x, y, r, colour, width, from = 0, to = 2 * PI) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), from, to); ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke(); };
    const line = (x1, y1, x2, y2, colour, width) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke(); };

    const picture = (name) => { const img = new Image(); img.src = `projects/lighting-design/image/${name}.png`; return img; };
    const earth = picture('earth');
    const moon = picture('moon');
    // Both drawings fill about 92% of their square
    const globe = (img, x, y, r, angle = 0) => {
        if (!img.complete || !img.naturalWidth) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.drawImage(img, -r * 1.09, -r * 1.09, r * 2.18, r * 2.18);
        ctx.restore();
    };
    const halo = (x, y, r, colour, a) => {
        const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.55);
        g.addColorStop(0, `rgba(${colour},${a})`);
        g.addColorStop(1, `rgba(${colour},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
    };

    // ------------------------------------------------------------------ things of the game
    const drawRocket = (x, y, angle, size, thrust, now) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.scale(size / 52, size / 52);
        const flicker = still.matches ? 1 : 0.86 + 0.14 * Math.sin(now * 0.045) * Math.sin(now * 0.027);
        const flame = (8 + 30 * thrust) * flicker;
        const g = ctx.createLinearGradient(0, 8, 0, 12 + flame);
        g.addColorStop(0, '#fff3cf');
        g.addColorStop(0.35, FLAME);
        g.addColorStop(1, 'rgba(255,120,30,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-7, 11);
        ctx.quadraticCurveTo(-6, 12 + flame * 0.6, 0, 12 + flame);
        ctx.quadraticCurveTo(6, 12 + flame * 0.6, 7, 11);
        ctx.fill();
        // The game's rocket is a plain triangle; this is the same one with softer edges
        const hull = (side) => { ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(side * 10, -12, side * 16, 16); ctx.quadraticCurveTo(side * 7, 10, 0, 10); ctx.closePath(); };
        ctx.fillStyle = '#f6f7fc';
        hull(-1);
        ctx.fill();
        ctx.fillStyle = '#c9d0ea';
        hull(1);
        ctx.fill();
        dot(0, -6, 5.2, '#0d86f0');
        dot(-1.6, -7.6, 1.5, 'rgba(255,255,255,.85)');
        ctx.restore();
    };
    const drawOrb = (x, y, r, now) => {
        const glow = still.matches ? 0.8 : 0.65 + 0.35 * Math.sin(now * 0.004 + x * 0.02);
        dot(x, y, r * 1.9, `rgba(${ORB},${0.16 * glow})`);
        dot(x, y, r, `rgba(${ORB},${0.5 + 0.4 * glow})`);
        dot(x, y, r * 0.42, '#fff');
    };
    const drawRock = (x, y, r) => {
        const g = ctx.createLinearGradient(x, y, x + r * 6, y);
        g.addColorStop(0, 'rgba(150,156,180,.45)');
        g.addColorStop(1, 'rgba(150,156,180,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x, y - r * 0.8);
        ctx.lineTo(x + r * 6, y);
        ctx.lineTo(x, y + r * 0.8);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.82, 0, 0, 2 * PI);
        ctx.fillStyle = '#8d93a9';
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x - r * 0.15, y + r * 0.18, r * 0.42, r * 0.3, 0, 0, 2 * PI);
        ctx.fillStyle = '#676d84';
        ctx.fill();
    };
    const drawLaser = (x, y, long) => {
        ctx.lineCap = 'round';
        line(x, y, x + long, y, `rgba(${LASER},.35)`, 11);
        line(x, y, x + long, y, `rgb(${LASER})`, 4);
    };
    const drawUfo = (x, y, s) => {
        ctx.beginPath();
        ctx.arc(x, y - s * 0.08, s * 0.42, PI, 0);
        ctx.fillStyle = 'rgba(205,250,255,.85)';
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x, y, s * 0.72, s * 0.25, 0, 0, 2 * PI);
        ctx.fillStyle = '#96f79b';
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x, y + s * 0.05, s * 0.72, s * 0.2, 0, 0, PI);
        ctx.fillStyle = 'rgba(30,140,80,.35)';
        ctx.fill();
    };

    // Sparks and numbers that fly off a hit
    const sparks = [];
    const notes = [];
    let shake = 0;
    const burst = (x, y, colour, n = 24, power = 1) => {
        if (still.matches) return;
        for (let i = 0; i < n; i++) {
            const [a, v] = [Math.random() * 2 * PI, (60 + Math.random() * 240) * power];
            sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 0.4 + Math.random() * 0.5, r: 1 + Math.random() * 2.4, colour });
        }
    };

    // ------------------------------------------------------------------ stage
    const acts = $$('.act').map((el) => ({ el, name: el.dataset.scene, stage: $('.stage', el), field: $('.field', el), from: 0, to: 0, show: -1, run: 0, f: null }));
    // How much of the game's blue there is in each scene
    const BLUE = { open: 0, steer: 0.45, hits: 0.7, ufo: 0.85, moon: 0.5, made: 0.12, land: 0 };
    const stars = Array.from({ length: 190 }, (_, i) => ({ x: seeded(i), y: seeded(i + 400), z: 0.25 + 0.75 * seeded(i + 800), blink: seeded(i + 1200) * 6.3 }));

    const measure = () => {
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        V = acts[0].stage.offsetHeight;
        L = clamp(Math.min(W * 0.16, V * 0.105), 50, 92);
        wsStops.acts(acts, V);
        acts.forEach((a) => {
            const words = $('.words', a.el);
            if (slim.matches) a.el.style.setProperty('--under', words.offsetTop + words.offsetHeight + 14);
            const [f, s] = [a.field.getBoundingClientRect(), a.stage.getBoundingClientRect()];
            a.f = { x: f.left, y: f.top - s.top, w: f.width, h: f.height, cx: f.left + f.width / 2, cy: f.top - s.top + f.height / 2, m: Math.min(f.width, f.height) };
        });
    };

    // Where the visitor points inside a scene that can be played
    const play = {};
    $$('.live').forEach((el) => {
        const me = { x: null, y: null, down: false, at: -1e9, tap: false };
        play[el.closest('.act').dataset.scene] = me;
        const set = (e) => { me.x = e.clientX; me.y = e.clientY; me.at = performance.now(); };
        wsStops.hand(el, (e) => { set(e); me.down = true; me.tap = true; }, set);
        window.addEventListener('pointerup', () => { me.down = false; });
        window.addEventListener('pointercancel', () => { me.down = false; });
        el.addEventListener('contextmenu', (e) => { if (e.pointerType !== 'mouse') e.preventDefault(); });
    });

    // ------------------------------------------------------------------ scenes
    // pose(f, p, now) gives the rocket: x, y, a (0 = up), s (size), v (0-1, how fast it is), far (trail length at full speed)
    const HEALTH = [100, 85, 75, 45];
    const topSpeed = (health) => Math.max(0.5, health / 100);
    const HITS = [0.2, 0.46, 0.72];

    // Seen from the wrist, the 21 points the game gets for a hand: open, and with thumb and index finger together
    const OPEN = [[0, 0], [0.22, -0.12], [0.4, -0.3], [0.54, -0.46], [0.66, -0.6], [0.2, -0.55], [0.27, -0.8], [0.3, -0.96], [0.32, -1.1], [0.04, -0.58], [0.05, -0.87], [0.06, -1.05], [0.06, -1.2], [-0.11, -0.54], [-0.14, -0.8], [-0.15, -0.96], [-0.16, -1.1], [-0.25, -0.46], [-0.31, -0.65], [-0.34, -0.78], [-0.36, -0.9]];
    const PINCH = OPEN.map((q, i) => ({ 2: [0.38, -0.32], 3: [0.44, -0.52], 4: [0.43, -0.7], 6: [0.34, -0.8], 7: [0.42, -0.85], 8: [0.45, -0.74] }[i] || q));
    const BONES = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17], [9, 10, 11, 12], [13, 14, 15, 16], [0, 17, 18, 19, 20]];
    const hand = { x: 0, y: -100, open: 1, speed: 0.6 };

    const duel = { y: 0, wait: 2.4, shots: [], orbs: [{ x: 0.55, y: -0.18 }, { x: 0.95, y: 0.2 }], blast: null, last: 0 };

    const STEPS = [['One hand', '一只手'], ['An opponent', '对手'], ['Moon and energy', '月球和能量'], ['On a wall', '投影到墙上']];
    const ACROSS = [[-0.04, 0.98], [0.1, 0.74], [0.35, 0.58], [0.6, 0.35], [0.87, 0.5], [1.04, 0.86]];
    const UPWARDS = [[-0.08, 1.02], [0.22, 0.8], [0.76, 0.66], [0.24, 0.36], [0.76, 0.14], [1.12, -0.12]]; // on phones
    // There the rocket also ends inside the picture, as a whole
    const [UPWARDS_IN, ACROSS_IN] = [[...UPWARDS.slice(0, -1), [1, 0.62]], [...ACROSS.slice(0, -1), [0.98, 0.8]]];
    const stops = (f) => (slim.matches ? (f.w < 480 ? UPWARDS_IN : ACROSS_IN) : f.w < 480 ? UPWARDS : ACROSS);
    // A smooth way through all stops; t counts them
    const flight = (f, t) => {
        const STOPS = stops(f);
        const i = clamp(Math.floor(t), 0, STOPS.length - 2);
        const k = t - i;
        const at = (n) => STOPS[clamp(n, 0, STOPS.length - 1)];
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        const axis = (n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * k + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * k * k + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * k ** 3);
        return [f.x + f.w * axis(0), f.y + f.h * axis(1)];
    };

    // The hand as the game sees it
    const bones = (points, big) => {
        ctx.lineJoin = 'round';
        BONES.forEach((bone) => {
            ctx.beginPath();
            bone.forEach((n) => ctx.lineTo(...points[n]));
            ctx.strokeStyle = 'rgba(238,241,251,.62)';
            ctx.lineWidth = 2;
            ctx.stroke();
        });
        points.forEach(([x, y], i) => dot(x, y, i === 4 || i === 8 ? big : big * 0.53, i === 4 || i === 8 ? FLAME : INK));
        line(...points[4], ...points[8], FLAME, 2.5);
    };

    const scenes = {
        // It stands on the earth until the hand opens, then it takes off
        open: {
            pose(f, p, now) {
                const air = { x: f.cx + f.m * 0.02, y: f.y + f.h * 0.3 - p * f.h * 0.1 + (still.matches ? 0 : Math.sin(now / 1300) * 6), a: 0.42, s: L * 1.25, v: 0.35 + 0.5 * p, far: L * 1.6 };
                const t = still.matches ? 1 : clamp((now - born - 1900) / 1700), k = ease(t);
                return t === 1 ? air : { ...air, x: mix(f.cx - f.m * 0.1, air.x, k), y: mix(f.y + f.h * 0.5 - L * 0.34, air.y, k * k), a: air.a * k, v: t ? mix(1, air.v, k) : 0, far: air.far * Math.min(1, t * 3) };
            },
            draw(f, p, now) {
                const r = f.m * 0.4;
                const [x, y] = [f.cx - f.m * 0.1, f.y + f.h * 0.5 + r];
                halo(x, y, r, '90,150,255', 0.35);
                globe(earth, x, y, r, still.matches ? 0 : now * 0.00003);
                globe(moon, f.x + f.w * 0.9, f.y + f.h * 0.08, f.m * 0.06);
                const t = (now - born) / 1000, seen = still.matches ? 0 : ease((t - 0.6) / 0.5) * (1 - ease((t - 3.6) / 0.7));
                if (seen <= 0) return;
                const open = ease((t - 1.5) / 0.35), size = f.m * 0.2, [hx, hy] = [f.x + f.w * 0.2, f.y + f.h * 0.42];
                ctx.globalAlpha *= seen;
                bones(OPEN.map((q, i) => [hx + mix(PINCH[i][0], q[0], open) * size, hy + mix(PINCH[i][1], q[1], open) * size]), Math.max(4, size * 0.045));
            },
        },

        // Steering, with the game's own physics
        steer: {
            // On phones the hand must fit in at the top of its circle too
            place(f) {
                if (!slim.matches) return { x: f.cx, y: f.cy, reach: f.m * 0.33, size: clamp(f.m * 0.3, 84, 170) };
                const reach = Math.min((f.h - 34) / 2.9, f.w * 0.33);
                return { x: f.cx, y: f.y + f.h / 2 + reach * 0.45 + 12, reach, size: reach * 0.75 };
            },
            pose(f) {
                const c = this.place(f);
                return { x: c.x, y: c.y, a: Math.atan2(hand.y, hand.x) + PI / 2, s: L * 1.15, v: hand.speed, far: slim.matches ? c.reach : f.m * 0.42 };
            },
            draw(f, p, now, dt) {
                const me = play.steer;
                const { x: cx, y: cy, reach, size } = this.place(f);
                const mine = now - me.at < 2600;
                let [tx, ty, open] = [0, 0, 1];
                if (mine) {
                    [tx, ty] = [me.x - cx, me.y - cy];
                    const far = Math.hypot(tx, ty) || 1;
                    const top = Math.min(far, reach * (slim.matches ? 1 : 1.25));
                    [tx, ty] = [(tx / far) * top, (ty / far) * top];
                    open = me.down ? 0 : 1;
                } else {
                    // Nobody is touching: the hand shows how it works
                    const a = -PI / 2 + Math.sin(now / 2300) * 1.75;
                    [tx, ty] = [Math.cos(a) * reach, Math.sin(a) * reach];
                    open = Math.sin(now / 1500) > -0.55 ? 1 : 0;
                }
                if (still.matches) [tx, ty, open] = mine ? [tx, ty, open] : [reach * 0.8, -reach * 0.6, 1];
                const k = still.matches ? 1 : 1 - Math.exp(-dt * 7);
                hand.x += (tx - hand.x) * k;
                hand.y += (ty - hand.y) * k;
                hand.open += (open - hand.open) * k;
                const [hx, hy] = [cx + hand.x, cy + hand.y];
                const points = OPEN.map((q, i) => [hx + mix(PINCH[i][0], q[0], hand.open) * size, hy + mix(PINCH[i][1], q[1], hand.open) * size]);
                const gap = Math.hypot(points[4][0] - points[8][0], points[4][1] - points[8][1]) * (190 / size);
                const thrust = gap > 40 ? clamp((gap - 40) / 70, 0.15, 1) : 0;
                hand.speed += (thrust - hand.speed) * (still.matches ? 1 : 1 - Math.exp(-dt * (thrust > hand.speed ? 3.2 : 1.5)));

                ctx.setLineDash([2, 9]);
                ctx.lineCap = 'round';
                ring(cx, cy, reach, 'rgba(179,188,220,.4)', 2);
                line(cx, cy, hx, hy, 'rgba(179,188,220,.55)', 2);
                ctx.setLineDash([]);
                bones(points, 6);
                const [mx, my] = [(points[4][0] + points[8][0]) / 2, (points[4][1] + points[8][1]) / 2];
                if (slim.matches) write(thrust ? say('thrust', '加速') : say('drift', '滑行'), hx, hy - size * 1.2 - 14, 17, { colour: FLAME, align: 'center', weight: 500 });
                else write(thrust ? say('thrust', '加速') : say('drift', '滑行'), Math.min(mx + size * 0.16, W - 58), my, 15, { colour: FLAME, base: 'middle', weight: 500 });
            },
        },

        // Health and top speed: the trail is as long as the rocket is fast
        hits: {
            health(p) { return HEALTH[HITS.filter((h) => p >= h).length]; },
            spot: (f) => [f.x + f.w * 0.66, f.y + f.h * 0.3],
            pose(f, p, now) {
                const [x, y] = this.spot(f);
                return { x, y: y + (still.matches ? 0 : Math.sin(now / 700) * 3), a: PI / 2, s: L, v: topSpeed(this.health(p)), far: f.w * 0.52 };
            },
            draw(f, p) {
                const [x, y] = this.spot(f);
                const far = f.w * 0.52;
                const tail = x - L * 0.3;
                const [edge, nose] = [f.x + f.w + 70, x + L * 0.75];
                const near = (i) => clamp((p - (HITS[i] - 0.15)) / 0.15);
                const come = (i) => edge + (nose - edge) * near(i);
                if (near(0) > 0 && p < HITS[0]) drawRock(come(0), y, L * 0.27);
                if (near(1) > 0 && p < HITS[1]) drawLaser(come(1), y, L * 0.8);
                if (near(2) > 0) {
                    const [ox, oy] = [x + L * 0.7, y - L * 0.8];
                    const after = clamp((p - HITS[2]) / 0.08);
                    if (p < HITS[2]) {
                        drawOrb(mix(edge, ox, clamp(near(2) * 1.6)), oy, L * 0.24, performance.now());
                        if (near(2) > 0.6) drawLaser(mix(edge, ox, (near(2) - 0.6) / 0.4), oy, L * 0.8);
                    } else if (after < 1) ring(ox, oy, L * 0.3 + L * 2 * after, `rgba(255,235,120,${1 - after})`, 3);
                }
                const done = HITS.filter((h) => p >= h).length;
                if (this.done !== undefined && done > this.done) {
                    burst(nose - L * 0.2, y, ['255,170,90', LASER, '255,235,120'][done - 1], 34);
                    notes.push({ x, y: y - L * 0.8, text: `−${HEALTH[done - 1] - HEALTH[done]}`, age: 0 });
                    shake = still.matches ? 0 : 9;
                }
                this.done = done;

                // What is left after each hit stays below as a line of the same length
                const small = f.w < 480;
                const top = y + L * 1.05;
                const gap = Math.min((f.y + f.h - top) / 4.2, 92);
                const size = slim.matches ? 16 : small ? 15 : 19;
                HEALTH.forEach((health, i) => {
                    const on = i <= done ? 1 : 0;
                    const start = i ? HITS[i - 1] : -1;
                    const grow = ease((p - start) / 0.05);
                    if (!on) return;
                    const ly = top + gap * (i + 0.6);
                    const long = far * topSpeed(health) * grow;
                    const now = i === done;
                    ctx.lineCap = 'round';
                    line(tail, ly, tail - long, ly, now ? `rgb(${TRAIL})` : `rgba(${TRAIL},.38)`, now ? 5 : 3);
                    write(say(`health ${health}`, `血量 ${health}`), tail + 16, ly, size, { base: 'middle', colour: now ? INK : SOFT });
                    if (grow > 0.9) write(`${Math.round(topSpeed(health) * 100)}%`, tail - long, ly - 12, size, { colour: now ? INK : SOFT, weight: now ? 500 : 400 });
                });
            },
        },

        // Player two. Tap: the UFO goes there and fires, if four seconds have passed.
        ufo: {
            pose: (f, p, now) => ({ x: f.x + f.w * 0.14, y: f.cy + (still.matches ? 0 : Math.sin(now / 1100) * f.h * 0.2), a: PI / 2, s: L * 0.95, v: 0.7, far: f.w * 0.16 }),
            draw(f, p, now, dt, rocket) {
                const me = play.ufo;
                const s = clamp(f.m * 0.2, 60, 104);
                const x = f.x + f.w - s * 0.95;
                const mine = now - me.at < 5000;
                const most = slim.matches ? f.h / 2 - s * 0.92 - 30 : f.h * 0.4;
                const goal = mine ? clamp(me.y - f.cy, -most, most) : Math.sin(now / 1700) * Math.min(f.h * 0.3, most);
                duel.y += (goal - duel.y) * (still.matches ? 0 : 1 - Math.exp(-dt * 7));
                const y = f.cy + duel.y;
                duel.wait = Math.max(0, duel.wait - (still.matches ? 0 : dt));
                const fire = me.tap || (!mine && duel.wait === 0 && duel.last > 0.5);
                duel.last = duel.wait === 0 ? duel.last + dt : 0;
                if (fire && duel.wait === 0 && Math.abs(goal - duel.y) < 14) { duel.shots.push({ x: x - s * 0.7, y }); duel.wait = 4; me.tap = false; }
                if (now - me.at > 1500) me.tap = false;

                duel.orbs.forEach((o, i) => {
                    if (!still.matches) o.x -= dt * 0.075;
                    if (o.x < 0.02) { o.x = 0.86; o.y = Math.random() * 0.6 - 0.3; }
                    o.px = f.x + f.w * o.x;
                    o.py = f.cy + f.h * o.y + (still.matches ? 0 : Math.sin(now / 420 + i * 2) * 9);
                    ctx.save();
                    ctx.globalAlpha *= clamp((0.86 - o.x) / 0.08) * clamp((o.x - 0.02) / 0.06);
                    drawOrb(o.px, o.py, L * 0.25, now);
                    ctx.restore();
                });
                const blast = f.w * 0.23;
                duel.shots = duel.shots.filter((shot) => {
                    shot.x -= dt * Math.max(420, f.w * 0.9);
                    drawLaser(shot.x, shot.y, L * 0.75);
                    const orb = duel.orbs.find((o) => o.x < 0.8 && Math.hypot(o.px - shot.x, o.py - shot.y) < L * 0.5);
                    if (orb) {
                        duel.blast = { x: orb.px, y: orb.py, age: 0 };
                        burst(orb.px, orb.py, '255,235,120', 44, 1.3);
                        if (Math.hypot(orb.px - rocket.x, orb.py - rocket.y) < blast) notes.push({ x: rocket.x, y: rocket.y - L * 0.7, text: '−30', age: 0 });
                        shake = 8;
                        orb.x = 0.86;
                        orb.y = Math.random() * 0.6 - 0.3;
                        return false;
                    }
                    if (Math.hypot(rocket.x - shot.x, rocket.y - shot.y) < L * 0.55) {
                        burst(shot.x, shot.y, LASER, 20);
                        notes.push({ x: rocket.x, y: rocket.y - L * 0.7, text: '−10', age: 0 });
                        shake = 5;
                        return false;
                    }
                    return shot.x > f.x - 80;
                });
                if (duel.blast) {
                    const b = duel.blast;
                    b.age += dt;
                    if (b.age < 0.7) ring(b.x, b.y, blast * ease(b.age / 0.45), `rgba(255,235,120,${1 - b.age / 0.7})`, 3);
                    else duel.blast = null;
                }
                // The wait, as a ring that closes round the UFO
                const ready = 1 - duel.wait / 4;
                ring(x, y, s * 0.92, 'rgba(238,241,251,.16)', 3);
                ctx.lineCap = 'round';
                ring(x, y, s * 0.92, ready === 1 ? '#96f79b' : INK, 3, -PI / 2, -PI / 2 + 2 * PI * ready);
                drawUfo(x, y, s);
                write(ready === 1 ? say('ready', '可以开火') : say(`${Math.ceil(duel.wait)} s`, `${Math.ceil(duel.wait)} 秒`), x, y + s * 0.92 + 24, slim.matches ? 17 : 15, { align: 'center', colour: ready === 1 ? '#96f79b' : SOFT, weight: 500 });
            },
        },

        // Two orbs, then once round the moon
        moon: {
            ORBS: [0.13, 0.27],
            place: (f) => ({ x: f.cx, y: f.cy, r: f.m * 0.27, far: f.m * 0.27 + L * 0.85 }),
            lap: (p) => ease((p - 0.48) / 0.4),
            pose(f, p) {
                const m = this.place(f);
                const a = PI + 2 * PI * this.lap(p);
                const round = { x: m.x + Math.cos(a) * m.far, y: m.y + Math.sin(a) * m.far, a: a + PI };
                const k = ease((p - 0.33) / 0.13);
                return { x: mix(f.x + f.w * 0.42, round.x, k), y: mix(f.cy - L * 0.6, round.y, k), a: turn(PI / 2, round.a, k), s: L, v: 0.8, far: L * 2 };
            },
            draw(f, p, now, dt, rocket) {
                const m = this.place(f);
                const energy = this.ORBS.filter((o) => p >= o).length;
                const first = 1 - ease((p - 0.33) / 0.08);
                this.ORBS.forEach((o, i) => {
                    const k = clamp((p - (o - 0.16)) / 0.16);
                    if (p < o && k > 0) drawOrb(mix(f.x + f.w + 40, rocket.x + L * 0.5, k), rocket.y + Math.sin(k * 9 + i * 2) * f.m * 0.1 * (1 - k), L * 0.27, now);
                });
                if (this.energy !== undefined && energy > this.energy) burst(rocket.x + L * 0.4, rocket.y, ORB, 30);
                this.energy = energy;
                if (first > 0) {
                    const shown = this.ORBS.reduce((sum, o) => sum + 0.5 * ease((p - o) / 0.05), 0);
                    ctx.save();
                    ctx.globalAlpha *= first;
                    ring(rocket.x, rocket.y, L * 1.15, 'rgba(238,241,251,.16)', 4);
                    ctx.lineCap = 'round';
                    if (shown > 0) ring(rocket.x, rocket.y, L * 1.15, `rgb(${ORB})`, 4, -PI / 2, -PI / 2 + 2 * PI * shown);
                    const size = clamp(f.m * 0.18, 54, 100);
                    write(`${Math.round(shown * 100)}%`, rocket.x, rocket.y + L * 1.35 + size * 0.85, size, { align: 'center', weight: 300 });
                    ctx.restore();
                }
                const rise = ease((p - 0.33) / 0.12);
                if (rise > 0) {
                    ctx.save();
                    ctx.globalAlpha *= rise;
                    const x = mix(f.x + f.w + m.r, m.x, rise);
                    halo(x, m.y, m.r, '200,210,255', 0.22);
                    globe(moon, x, m.y, m.r);
                    const lap = this.lap(p);
                    ring(m.x, m.y, m.far, 'rgba(238,241,251,.12)', 2);
                    ctx.lineCap = 'round';
                    if (lap > 0) ring(m.x, m.y, m.far, `rgba(${TRAIL},.75)`, 4, PI, PI + 2 * PI * lap);
                    write(String(Math.round(mix(45, 100, lap))), x, m.y + m.r * 0.1, m.r * 0.7, { align: 'center', colour: '#10173a', weight: 400 });
                    write(say('health', '血量'), x, m.y + m.r * 0.38, clamp(m.r * 0.17, 13, 22), { align: 'center', colour: '#10173a', weight: 500 });
                    ctx.restore();
                }
            },
        },

        // How the game grew: at each stop of the flight something new joins it
        made: {
            run: (p) => clamp((p - 0.06) / 0.76) * 4.65,
            pose(f, p) {
                const t = this.run(p);
                const [x, y] = flight(f, t);
                const [x2, y2] = flight(f, t + 0.03);
                return { x, y, a: Math.atan2(y2 - y, x2 - x) + PI / 2, s: L * 0.72, v: 0.6, far: L * 1.4 };
            },
            draw(f, p, now) {
                const t = this.run(p);
                ctx.beginPath();
                for (let k = 0; k <= t; k += 0.05) ctx.lineTo(...flight(f, k));
                ctx.strokeStyle = `rgba(${TRAIL},.3)`;
                ctx.lineWidth = 2;
                ctx.stroke();
                const small = f.w < 480;
                const r = small ? Math.min(f.w * 0.15, f.h * 0.13) : Math.min(f.w * 0.075, f.h * 0.17, 104);
                const done = Math.floor(t + 0.0001);
                STEPS.forEach(([en, cn], i) => {
                    const k = spring((t - i - 1) / 0.42);
                    if (k <= 0) return;
                    const [x, y] = flight(f, i + 1);
                    if (this.done !== undefined && this.done < i + 1 && done >= i + 1) burst(x, y, i === 2 ? ORB : '255,190,110', 26);
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.scale(k, k);
                    this.things[i](r, now);
                    ctx.restore();
                    ctx.save();
                    ctx.globalAlpha *= clamp(k);
                    write(say(en, cn), x, y + r * [1, 0.45, 1.05, 1][i] + (small ? 22 : 38), slim.matches ? 16 : small ? 14 : 18, { align: 'center' });
                    ctx.restore();
                });
                this.done = done;
            },
            things: [
                (r) => {
                    const at = (n) => [OPEN[n][0] * r * 1.45, OPEN[n][1] * r * 1.45 + r * 0.9];
                    ctx.lineJoin = 'round';
                    BONES.forEach((bone) => { ctx.beginPath(); bone.forEach((n) => ctx.lineTo(...at(n))); ctx.strokeStyle = 'rgba(238,241,251,.6)'; ctx.lineWidth = 2; ctx.stroke(); });
                    OPEN.forEach((q, n) => dot(...at(n), n === 4 || n === 8 ? 5 : 3, n === 4 || n === 8 ? FLAME : INK));
                },
                (r) => drawUfo(0, 0, r * 1.5),
                (r, now) => {
                    halo(0, 0, r * 0.95, '200,210,255', 0.25);
                    globe(moon, 0, 0, r * 0.95);
                    const a = still.matches ? 0.6 : now / 1100;
                    drawOrb(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.5, r * 0.15, now);
                    drawOrb(-Math.cos(a) * r * 1.4, -Math.sin(a) * r * 0.5, r * 0.15, now);
                },
                (r) => {
                    // A wall seen from the side, lit by a projector
                    const wall = [[-0.35, -1], [1.15, -0.72], [1.15, 0.72], [-0.35, 1]].map(([x, y]) => [x * r, y * r]);
                    const lamp = [-1.35 * r, 0.95 * r];
                    ctx.beginPath();
                    [lamp, wall[0], wall[3]].forEach((q) => ctx.lineTo(...q));
                    ctx.fillStyle = 'rgba(120,170,255,.16)';
                    ctx.fill();
                    ctx.beginPath();
                    wall.forEach((q) => ctx.lineTo(...q));
                    ctx.closePath();
                    const g = ctx.createLinearGradient(0, -r, 0, r);
                    g.addColorStop(0, '#1a2a9c');
                    g.addColorStop(1, '#5b7cf2');
                    ctx.fillStyle = g;
                    ctx.fill();
                    for (let n = 0; n < 12; n++) dot(mix(-0.25, 1.05, seeded(n)) * r, mix(-0.62, 0.62, seeded(n + 50)) * r, 1.2, 'rgba(255,255,255,.8)');
                    globe(moon, r * 0.85, -r * 0.3, r * 0.17);
                    drawRocket(r * 0.3, r * 0.12, 1.1, r * 0.55, 0.5, 0);
                    dot(...lamp, r * 0.1, INK);
                },
            ],
        },

        // Back on Earth, standing on its tail
        land: {
            globe(f) {
                if (!slim.matches) { const r = f.m * 0.42; return { x: f.cx, r, y: f.y + f.h * 0.46 + r }; }
                const over = L * 1.5; // room for the rocket on top
                const r = Math.min((f.h - over) / 2, f.w * 0.36);
                return { x: f.cx, r, y: f.y + over + (f.h - over) / 2 };
            },
            pose(f, p) {
                const g = this.globe(f);
                const k = ease((p - 0.05) / 0.5);
                return { x: mix(f.x + f.w * 0.75, g.x, k), y: mix(f.y + f.h * 0.06, g.y - g.r - L * 0.32, k), a: turn(-2.5, 0, ease((p - 0.05) / 0.38)), s: L * 1.1, v: 0.75 * (1 - k), far: L * 1.8 };
            },
            draw(f, p, now, dt, rocket) {
                const g = this.globe(f);
                halo(g.x, g.y, g.r, '90,150,255', 0.4);
                globe(earth, g.x, g.y, g.r, still.matches ? 0 : now * 0.00003);
                const down = p > 0.55;
                ctx.lineCap = 'round';
                ring(rocket.x, rocket.y - L * 0.08, L * 1.02, `rgb(${ORB})`, 4);
                const size = clamp(f.m * 0.09, 26, 46);
                write('100%', Math.min(rocket.x + L * 1.25, W - size * 2.4), rocket.y - L * 0.08, size, { base: 'middle', weight: 300 });
                if (down && this.down === false) { burst(rocket.x, rocket.y, ORB, 46, 1.3); burst(rocket.x, rocket.y, '255,166,61', 30, 1.1); }
                this.down = down;
            },
        },
    };

    // ------------------------------------------------------------------ one loop
    const trail = [];
    let before = 0;
    let lastY = wsStops.top();
    let born = $('.ws-sheet') ? Infinity : performance.now(); // not behind the sheet between two pages
    document.addEventListener('ws:shown', () => { born = performance.now(); }, { once: true });

    const frame = (now) => {
        const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
        before = now;
        const y = wsStops.view(now);
        const calm = still.matches;

        // Words
        let blue = 0;
        acts.forEach((a, i) => {
            const enter = i ? clamp((y - a.from - V * 0.1) / (V * 0.2)) : 1;
            const leave = i < acts.length - 1 ? clamp((y - a.to + V * 0.3) / (V * 0.2)) : 0;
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

        // Which two scenes is the rocket between?
        const leaves = (i) => (i < acts.length - 1 ? acts[i].to - V * 0.24 : Infinity);
        let i = acts.findIndex((a, n) => y <= leaves(n));
        if (i < 0) i = acts.length - 1;
        const poseOf = (n) => scenes[acts[n].name].pose(acts[n].f, acts[n].run, now);
        const arrive = acts[i].from + V * 0.2;
        const raw = i && y < arrive ? clamp((y - leaves(i - 1)) / (arrive - leaves(i - 1))) : 1;
        const k = calm ? Math.round(raw) : ease(raw);
        const rocket = poseOf(i);
        if (k < 1) {
            const a = poseOf(i - 1);
            const half = Math.sin(PI * k);
            const [dx, dy] = [rocket.x - a.x, rocket.y - a.y];
            // It flies a bow, nose first
            const bow = (i % 2 ? 1 : -1) * 0.16 * half;
            const heading = Math.atan2(dy, dx) + PI / 2;
            const b = { ...rocket };
            rocket.x = a.x + dx * k - dy * bow;
            rocket.y = a.y + dy * k + dx * bow;
            rocket.a = turn(turn(a.a, b.a, k), heading, half * 0.85);
            rocket.s = mix(a.s, b.s, k) * (1 + 0.12 * half);
            rocket.v = Math.max(mix(a.v, b.v, k), half);
            rocket.far = mix(a.far, b.far, k);
        }
        blue = i && k < 1 ? mix(BLUE[acts[i - 1].name], BLUE[acts[i].name], k) : BLUE[acts[i].name];
        root.style.setProperty('--blue', blue.toFixed(3));

        const hits = $$('.states li');
        const done = scenes.hits.health(acts[2].run);
        hits.forEach((li, n) => li.classList.toggle('is-now', HEALTH[n + 1] === done));
        const second = acts[4].run > 0.4;
        $$('.steps > div').forEach((div, n) => div.classList.toggle('is-now', (n === 1) === second));

        // Sky: the stars stream past as fast as the rocket flies
        ctx.clearRect(0, 0, W, H);
        ctx.save();
        shake *= Math.exp(-dt * 7);
        if (shake > 0.2) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        const [bx, by] = [-Math.sin(rocket.a), Math.cos(rocket.a)]; // backwards, seen from the rocket
        const scrolled = clamp(y - lastY, -80, 80);
        lastY = y;
        const many = clamp(Math.round((W * H) / 6200), 46, stars.length);
        stars.forEach((s, n) => {
            if (n >= many) return;
            if (!calm) {
                s.x = (s.x + (bx * rocket.v * 120 * s.z * dt) / W + 1) % 1;
                s.y = (s.y + (by * rocket.v * 120 * s.z * dt - scrolled * 0.16 * s.z) / H + 1) % 1;
            }
            const [sx, sy] = [s.x * W, s.y * H];
            const a = (0.25 + 0.6 * s.z) * (calm ? 0.8 : 0.72 + 0.28 * Math.sin(now * 0.0014 + s.blink));
            const long = calm ? 0 : rocket.v * s.z * 7;
            ctx.lineCap = 'round';
            line(sx, sy, sx + bx * long, sy + by * long + 0.01, `rgba(226,232,255,${a.toFixed(2)})`, 0.8 + s.z * 1.5);
        });

        // The last scene scrolls away in the normal way, and everything on the canvas with it
        const gone = wsStops.gone();
        ctx.translate(0, -gone);

        acts.forEach((a) => {
            if (a.show <= 0) return;
            ctx.save();
            ctx.globalAlpha = a.show;
            scenes[a.name].draw(a.f, a.run, now, dt, rocket);
            ctx.restore();
        });

        // The trail: light that is left behind and carried backwards at the rocket's speed
        const LIFE = 0.9;
        const speed = (rocket.far * rocket.v) / LIFE;
        const tail = [rocket.x + bx * rocket.s * 0.3, rocket.y + by * rocket.s * 0.3];
        if (calm) {
            trail.length = 0;
            for (let n = 0; n <= 12; n++) trail.push({ x: tail[0] + (bx * rocket.far * rocket.v * n) / 12, y: tail[1] + (by * rocket.far * rocket.v * n) / 12, age: (LIFE * n) / 12 });
        } else {
            // After a jump (End key, a dragged scroll bar) the old trail would hang across the screen
            if (trail.length && Math.hypot(trail[0].x - tail[0], trail[0].y - tail[1]) > V * 0.22) trail.length = 0;
            trail.forEach((q) => { q.x += bx * speed * dt; q.y += by * speed * dt; q.age += dt; });
            while (trail.length && trail[trail.length - 1].age > LIFE) trail.pop();
            trail.unshift({ x: tail[0], y: tail[1], age: 0 });
        }
        ctx.lineCap = 'round';
        for (let n = 1; n < trail.length; n++) {
            const [a, b] = [trail[n - 1], trail[n]];
            const left = 1 - b.age / LIFE;
            line(a.x, a.y, b.x, b.y, `rgba(${TRAIL},${(0.12 + 0.62 * left).toFixed(2)})`, (rocket.s / 52) * (1 + 6 * left));
        }
        drawRocket(rocket.x, rocket.y, rocket.a, rocket.s, rocket.v, now);

        for (let n = sparks.length - 1; n >= 0; n--) {
            const s = sparks[n];
            s.age += dt;
            if (s.age > s.life) { sparks.splice(n, 1); continue; }
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vx *= 0.97;
            s.vy *= 0.97;
            dot(s.x, s.y, s.r, `rgba(${s.colour},${(1 - s.age / s.life).toFixed(2)})`);
        }
        for (let n = notes.length - 1; n >= 0; n--) {
            const note = notes[n];
            note.age += dt;
            if (note.age > 1.3) { notes.splice(n, 1); continue; }
            ctx.globalAlpha = clamp((1.3 - note.age) / 0.5);
            write(note.text, note.x, note.y - 34 * ease(note.age / 0.8), L * 0.5, { align: 'center', colour: '#ff8a7a', weight: 500 });
            ctx.globalAlpha = 1;
        }
        ctx.restore();
        requestAnimationFrame(frame);
    };

    // The bars of a phone browser come and go while scrolling; only a new width needs a new layout there
    let wide = window.innerWidth;
    const touch = window.matchMedia('(hover: none)');
    window.addEventListener('resize', () => { if (touch.matches && window.innerWidth === wide) return; wide = window.innerWidth; measure(); if (touch.matches) setTimeout(measure, 350); }); // a turned device reports its new width and height one after the other
    window.addEventListener('load', measure);
    document.addEventListener('ws:language', measure);
    document.fonts.ready.then(measure);
    measure();
    requestAnimationFrame(frame);
})();
