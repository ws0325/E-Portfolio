// All the Way Down: a small 3D Wang Sai jumps off his name and falls through four works. In every work there is something
// to catch and something to avoid, taken from the work itself. Nothing ends the fall early: a bump only costs the
// catches it makes you miss. One unit is about one metre, he is 1.15 tall. He stays on the screen and the world moves up.
import { WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Group, Mesh, InstancedMesh, Object3D, Color, PlaneGeometry, BoxGeometry, SphereGeometry, CylinderGeometry, CircleGeometry, IcosahedronGeometry, MeshBasicMaterial, MeshStandardMaterial, CanvasTexture, TextureLoader, SRGBColorSpace, DoubleSide, Plane } from './lib/three.min.js';
import { createMe, poses, hands, MID } from './me.js';

const { sin, cos, abs, sign, min, max, PI, random, hypot } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const towards = (dt, k) => 1 - Math.exp(-dt * k);
const between = (a, b) => a + random() * (b - a);
const $ = (id) => document.getElementById(id);
const page = document.body;
const zh = () => document.documentElement.lang.startsWith('zh');
const say = (o) => o[zh() ? 'zh' : 'en'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------- Words
const WORKS = [
    { name: { en: 'Taylor’s Free Elective Guide', zh: 'Taylor’s 选修课指南' }, task: { en: 'Catch the courses with no exam. Mind the exams.', zh: '接住没有考试的课，躲开考卷' },
        got: { en: (n, m) => `${n} of ${m} courses with no exam`, zh: (n, m) => `接住 ${n} / ${m} 门没有考试的课` } },
    { name: { en: 'AutoFigma', zh: 'AutoFigma' }, task: { en: 'Catch the real designs. Avoid the templates that all look the same.', zh: '接住真正的设计，躲开千篇一律的模板' },
        got: { en: (n, m) => `${n} of ${m} real designs`, zh: (n, m) => `接住 ${n} / ${m} 个真正的设计` } },
    { name: { en: 'Fly Me To The Moon', zh: '带我飞向月球' }, task: { en: 'No gravity here. Catch the energy orbs, avoid the rocks.', zh: '进入失重区，接住能量球，躲开陨石' },
        got: { en: (n, m) => `${n} of ${m} energy orbs`, zh: (n, m) => `接住 ${n} / ${m} 个能量球` } },
    { name: { en: 'ChoraNomad', zh: 'ChoraNomad' }, task: { en: 'Catch the entry codes, then land on the mat at the door.', zh: '接住入场码，最后落在门口的垫子上' },
        got: { en: (n, m) => `${n} of ${m} entry codes`, zh: (n, m) => `接住 ${n} / ${m} 个入场码` } },
];
const TEXT = {
    mat: { en: 'Right at the door!', zh: '稳稳落在门口！' },
    near: { en: 'Landed!', zh: '落地！' },
    free: { en: 'No exam', zh: '没有考试' },
    exam: { en: 'FINAL EXAM', zh: '期末考试' },
    name: { en: 'Wang Sai', zh: '汪塞' },
    code: { en: 'ENTRY CODE', zh: '入场码' },
    sign: { en: 'OPEN', zh: '营业中' },
    best: { en: (n) => `Your best so far: ${n}`, zh: (n) => `最高纪录：${n}` },
    record: { en: (n) => `A new best: ${n}`, zh: (n) => `新纪录：${n}` },
    on: { en: 'Sound on', zh: '声音：开' },
    off: { en: 'Sound off', zh: '声音：关' },
};

// speed: how fast the world comes up; gap: seconds between two things; items: what comes, + to catch and - to avoid
const LEVELS = [
    { sky: '#2944b4', dark: true, speed: 3.1, gap: 0.66, items: '++-+-++-+-+-++-+-+' },
    { sky: '#e4e6ea', dark: false, speed: 3.5, gap: 0.62, items: '+-++-+-+-++-+-+-++' },
    { sky: '#0b1238', dark: true, speed: 1.7, gap: 0.98, items: '++-+-++-+-+-++-+' },
    { sky: '#171d2b', dark: true, speed: 2.1, gap: 0.92, items: '+-+-++-+-+-++' },
];

// ---------------------------------------------------------------- Stage
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
renderer.setClearColor(0, 0);
renderer.localClippingEnabled = true;
const scene = new Scene();
const sun = new HemisphereLight('#ffffff', '#d8d0c8', 2.5);
const key = new DirectionalLight('#ffffff', 2.1);
key.position.set(-1.2, 2, 2.6);
scene.add(sun, key);
const camera = new PerspectiveCamera(30, 1, 0.1, 60);
const me = await createMe();
scene.add(me.root);
await Promise.all([document.fonts?.load('600 40px "Hanken Grotesk"')]).catch(() => {});
page.prepend(canvas);

let [W, V, high, wide, side, tall] = [0, 0, 0, 0, 0, false];
const measure = () => {
    [W, V] = [innerWidth, innerHeight];
    tall = W / V < 1 || W <= 760 && W < V; // held upright
    high = tall ? 6.5 : 5.5;
    wide = (high * W) / V;
    side = min(wide / 2 - 0.42, 3.2); // how far he can go to each side
    renderer.setPixelRatio(min(devicePixelRatio || 1, 2, 2200 / max(W, V)));
    renderer.setSize(W, V, false);
    camera.aspect = W / V;
    camera.position.z = high / 2 / Math.tan((15 * PI) / 180);
    camera.updateProjectionMatrix();
};
measure();
addEventListener('resize', measure);
// Something further away has to be wider spread to fill the screen
const span = (z) => (wide / 2) * (1 - z / camera.position.z);
const reach = (z) => (high / 2) * (1 - z / camera.position.z);

// ---------------------------------------------------------------- Pictures on things
const FONT = '"Hanken Grotesk", "PingFang SC", "Microsoft YaHei UI", "Noto Sans SC", sans-serif';
const draw = (w, h, fn) => {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    fn(c.getContext('2d'));
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
};
const rounded = (c, x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
const lines = (c, text, width) => { // breaks a text into lines
    const out = [''];
    for (const word of zh() ? [...text] : text.split(/(?<= )/)) {
        if (c.measureText(out.at(-1) + word).width > width && out.at(-1)) out.push(word);
        else out[out.length - 1] += word;
    }
    return out;
};
const flat = (map, w, h, more) => new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: true, side: DoubleSide, ...more }));
const loader = new TextureLoader();
const load = (url) => { const t = loader.load(url); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
const images = { designs: ['blue', 'light', 'dark'].map((n) => load(`images/fall/autofigma-${n}.webp`)), moon: load('images/fall/moon.webp') };
images.templates = [...Array(8)].map((_, i) => { const t = load('images/autofigma-template.webp'); t.repeat.set(1 / 8, 1); t.offset.set(i / 8, 0); return t; });

const free = (window.GUIDE?.courses || []).filter((o) => o.type === 'A').sort((a, b) => b.opens - a.opens).slice(0, 30);
const course = () => {
    const o = free[Math.floor(random() * free.length)] || { en: 'Narrative Writing', zh: '叙事写作' };
    return draw(480, 264, (c) => {
        rounded(c, 4, 4, 472, 256, 34, '#ffffff');
        c.fillStyle = '#161412';
        c.font = `600 ${zh() ? 60 : 48}px ${FONT}`;
        lines(c, say(o), 420).slice(0, 3).forEach((l, i) => c.fillText(l, 32, (zh() ? 78 : 62) + i * (zh() ? 66 : 50)));
        c.fillStyle = '#17914f';
        c.beginPath(); c.arc(46, 220, 12, 0, 7); c.fill();
        c.font = `600 38px ${FONT}`;
        c.fillText(say(TEXT.free), 72, 233);
    });
};
const paper = () => draw(320, 420, (c) => {
    rounded(c, 4, 4, 312, 412, 10, '#ee4b3a');
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.font = `700 ${zh() ? 58 : 44}px ${FONT}`;
    c.fillText(say(TEXT.exam), 160, 88);
    c.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 5; i++) { c.fillRect(38, 142 + i * 50, 22, 22); c.fillRect(76, 148 + i * 50, between(120, 205), 10); }
});
const code = () => draw(300, 360, (c) => {
    rounded(c, 4, 4, 292, 352, 30, '#ffffff');
    c.fillStyle = '#12151c';
    const [n, u] = [17, 14];
    const corner = (x, y) => (x < 6 && y < 6) || (x > 10 && y < 6) || (x < 6 && y > 10);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!corner(x, y) && random() > 0.52) c.fillRect(31 + x * u, 28 + y * u, u, u);
    for (const [x, y] of [[0, 0], [12, 0], [0, 12]]) { c.fillRect(31 + x * u, 28 + y * u, 5 * u, 5 * u); c.clearRect(31 + (x + 1) * u, 28 + (y + 1) * u, 3 * u, 3 * u); c.fillStyle = '#fff'; c.fillRect(31 + (x + 1) * u, 28 + (y + 1) * u, 3 * u, 3 * u); c.fillStyle = '#12b45a'; c.fillRect(31 + (x + 1.5) * u, 28 + (y + 1.5) * u, 2 * u, 2 * u); c.fillStyle = '#12151c'; }
    c.textAlign = 'center';
    c.font = `600 30px ${FONT}`;
    c.fillText(say(TEXT.code), 150, 322);
});

// ---------------------------------------------------------------- Things that come up from below
const matte = (color, more) => new MeshStandardMaterial({ color, roughness: 0.85, ...more });
const rock = (() => {
    const g = new IcosahedronGeometry(0.36, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        const k = 1 + sin(x * 11 + y * 7) * 0.09 + sin(y * 13 - z * 9) * 0.08 + sin(z * 17 + x * 5) * 0.05;
        p.setXYZ(i, x * k, y * k * 0.88, z * k);
    }
    g.computeVertexNormals();
    return g;
})();
const make = [
    { '+': () => ({ it: flat(course(), 1.24, 0.682), w: 0.5, h: 0.28, colour: '#ffffff', sway: 0.1 }), '-': () => ({ it: flat(paper(), 0.64, 0.84), w: 0.26, h: 0.34, colour: '#ee4b3a', sway: 0.28 }) },
    { '+': (n) => ({ it: flat(images.designs[n % 3], 0.5, 1.085), w: 0.22, h: 0.46, colour: ['#4d49f5', '#22d3ee', '#c6ff5e'][n % 3], sway: 0.06, keep: true }), '-': (n) => ({ it: flat(images.templates[n % 8], 0.5, 1.083), w: 0.2, h: 0.44, colour: '#8b5cf6', sway: 0.06, keep: true }) },
    {
        '+': () => {
            const it = new Group();
            it.add(new Mesh(new SphereGeometry(0.15, 24, 16), new MeshBasicMaterial({ color: '#5dff9b' })), new Mesh(new SphereGeometry(0.27, 24, 16), new MeshBasicMaterial({ color: '#3cff8a', transparent: true, opacity: 0.22, depthWrite: false })));
            return { it, w: 0.18, h: 0.18, colour: '#5dff9b', sway: 0, bob: 0.12 };
        },
        '-': (n) => {
            const it = new Mesh(rock, matte('#8d8798', { flatShading: true }));
            const k = between(0.95, 1.3);
            it.scale.setScalar(k);
            return { it, w: 0.26 * k, h: 0.22 * k, colour: '#8d8798', spin: between(-1.2, 1.2), drift: n % 3 ? 0 : 0.35, keep: true };
        },
    },
    {
        '+': () => ({ it: flat(code(), 0.52, 0.624), w: 0.22, h: 0.26, colour: '#12b45a', sway: 0.12 }),
        '-': (n, x) => { // a neon sign that sticks out from the house on its side
            const long = side * 0.95 + (wide / 2 - side);
            const colour = ['#ff5a7a', '#ffb02e', '#4cc9ff'][n % 3];
            const it = new Group();
            const board = new Mesh(new BoxGeometry(long, 0.42, 0.1), matte('#10141f'));
            const px = Math.round(long * 230);
            const light = flat(draw(px, 96, (c) => {
                c.strokeStyle = c.fillStyle = c.shadowColor = colour;
                c.shadowBlur = 12;
                c.lineWidth = 5;
                c.beginPath(); c.roundRect(11, 11, px - 22, 74, 16); c.stroke();
                c.font = `600 44px ${FONT}`;
                const word = say(TEXT.sign);
                const step = c.measureText(word).width + 54;
                const many = max(1, Math.floor((px - 50) / step));
                for (let i = 0; i < many; i++) c.fillText(word, (px - many * step + 54) / 2 + i * step, 63);
            }), long, 0.4);
            light.position.z = 0.06;
            it.add(board, light);
            return { it, w: long / 2, h: 0.18, colour, at: sign(x) * (wide / 2 - long / 2 + 0.05), sway: 0, wall: true };
        },
    },
];
let things = [];
const add = (level, kind, n, x) => {
    const o = make[level][kind](n, x);
    o.good = kind === '+';
    o.level = level;
    o.x = o.at ?? x;
    o.y = -high / 2 - 0.8;
    o.a = random() * 7;
    o.it.position.set(o.x, o.y, 0);
    scene.add(o.it);
    things.push(o);
};
const remove = (o) => {
    scene.remove(o.it);
    o.it.traverse((m) => { if (!m.isMesh) return; if (m.geometry !== rock) m.geometry.dispose(); if (!o.keep) m.material.map?.dispose(); m.material.dispose(); });
};

// ---------------------------------------------------------------- What is far away in every work
// While a new work comes up, two planes through the eye keep each picture on its own side of the edge
let far = [];
const [above, below] = [new Plane(), new Plane()];
const parts = (o) => (Array.isArray(o.it.material) ? o.it.material : [o.it.material]);
const behind = (it, x, y, z, more = {}) => {
    it.position.set(x, y, z);
    scene.add(it);
    const o = { it, z, level: game.level, ...more };
    parts(o).forEach((m) => { m.clippingPlanes = [below]; });
    far.push(o);
};
const cut = (line) => {
    if (line === null) return [above, below].forEach((p) => { p.normal.set(0, 0, 0); p.constant = 1; });
    const { y, z } = camera.position;
    const long = hypot(z, line - y);
    above.normal.set(0, z / long, (line - y) / long);
    above.constant = (-line * z) / long;
    below.copy(above).negate();
};
const sheet = new PlaneGeometry(1, 1);
const scenery = [
    () => { // pages of a syllabus
        const t = draw(200, 280, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 200, 280); c.fillStyle = '#2944b4'; c.fillRect(24, 28, 100, 14); for (let i = 0; i < 10; i++) c.fillRect(24, 64 + i * 19, 90 + ((i * 53) % 64), 6); });
        for (let i = 0; i < (tall ? 16 : 26); i++) {
            const z = -2.5 - (i % 13) * 0.75;
            const it = new Mesh(sheet, new MeshBasicMaterial({ map: t, transparent: true, opacity: 0.2 - (-z) * 0.012, side: DoubleSide, depthWrite: false }));
            it.scale.set(0.75, 1.05, 1);
            it.rotation.set(between(-0.6, 0.6), between(-0.7, 0.7), between(-1, 1));
            behind(it, between(-1, 1) * span(z), -reach(z) * between(0.6, 3), z, { loop: true, turn: between(-0.3, 0.3) });
        }
    },
    () => { // wireframes on artboards
        const t = draw(172, 360, (c) => { rounded(c, 1, 1, 170, 358, 18, '#ffffff'); for (const [x, y, w, h] of [[16, 26, 74, 14], [16, 56, 140, 84], [16, 154, 66, 66], [90, 154, 66, 66], [16, 236, 140, 12], [16, 258, 104, 12], [16, 300, 140, 34]]) rounded(c, x, y, w, h, 7, '#dde0e6'); });
        for (let i = 0; i < (tall ? 10 : 15); i++) {
            const z = -3 - (i % 10) * 0.9;
            const it = new Mesh(sheet, new MeshBasicMaterial({ map: t, transparent: true, opacity: 0.8 + z * 0.045, depthWrite: false }));
            it.scale.set(0.86, 1.8, 1);
            behind(it, between(-1, 1) * span(z), -reach(z) * between(0.6, 3), z, { loop: true });
        }
    },
    () => { // stars and the moon
        const o = new Object3D();
        const stars = new InstancedMesh(sheet, new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }), 150);
        const z = -14;
        for (let i = 0; i < 150; i++) { o.position.set(between(-1, 1) * span(z), -between(0, 3.4) * reach(z), 0); o.scale.setScalar(between(0.02, 0.075)); o.updateMatrix(); stars.setMatrixAt(i, o.matrix); }
        behind(stars, 0, -reach(z) * 0.7, z, { slow: 0.55, long: reach(z) * 3.4 });
        const moon = flat(images.moon, 7, 7, { depthWrite: false, color: '#8389a8' });
        behind(moon, tall ? span(-9) * 0.55 : span(-9) * 0.62, -reach(-9) - 4.2, -9, { slow: 0.42, long: 5, keep: true, turn: 0.03 });
    },
    () => { // two rows of houses and the rain
        const t = draw(256, 1024, (c) => {
            c.fillStyle = '#222a3c'; c.fillRect(0, 0, 256, 1024);
            for (let y = 0; y < 20; y++) for (let x = 0; x < 4; x++) { c.fillStyle = random() < 0.4 ? ['#ffcf87', '#ffe0ad', '#f6b86a'][Math.floor(random() * 3)] : '#2c3650'; c.fillRect(22 + x * 58, 16 + y * 51, 36, 29); }
        });
        for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
            const z = -1.2 - (i % 4) * 2.1;
            const it = new Mesh(new BoxGeometry(2.4, 9.6, 1.6), [0, 1, 2, 3, 4, 5].map((f) => new MeshBasicMaterial({ map: t, color: f < 4 ? '#8d93a8' : '#ffffff' })));
            behind(it, s * (span(z) * (0.98 - (i % 4) * 0.09) + 0.75), -reach(z) - 4.6 - Math.floor(i / 4) * 9.7, z, { house: true, long: 5 });
        }
    },
];
const clear = (o) => { scene.remove(o.it); parts(o).forEach((m) => { if (!o.keep) m.map?.dispose(); m.dispose(); }); if (o.it.geometry && o.it.geometry !== sheet) o.it.geometry.dispose(); };

const helper = new Object3D();
const RAIN = 220;
const rain = new InstancedMesh(new PlaneGeometry(0.012, 0.5), new MeshBasicMaterial({ color: '#b9c8ea', transparent: true, opacity: 0.42, depthWrite: false }), RAIN);
rain.frustumCulled = false;
rain.material.clippingPlanes = [below];
rain.visible = false;
const drops = [...Array(RAIN)].map(() => ({ x: between(-1, 1), y: between(-1, 1), z: between(-7, 1.2), v: between(5.5, 8.5) }));
scene.add(rain);

// Small squares fly when something is caught or a new work begins: the pixels of this portfolio
const BITS = 260;
const bits = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ color: '#ffffff' }), BITS);
bits.frustumCulled = false;
scene.add(bits);
const bit = [...Array(BITS)].map(() => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, life: 0 }));
let nextBit = 0;
const tint = new Color();
const burst = (x, y, n, colour, power = 1, spread = 0) => {
    for (let i = 0; i < n; i++) {
        const a = random() * PI * 2;
        const v = between(0.7, 2.8) * power;
        Object.assign(bit[nextBit], { x: x + between(-spread, spread), y, z: between(-0.2, 0.4), vx: cos(a) * v, vy: sin(a) * v + 0.7, vz: between(-0.6, 0.9), s: between(0.03, 0.075), life: between(0.45, 0.9) });
        bits.setColorAt(nextBit, tint.set(colour));
        nextBit = (nextBit + 1) % BITS;
    }
    bits.instanceColor.needsUpdate = true;
};

// ---------------------------------------------------------------- The name he sits on, and the room he lands at
const letters = flat(null, 1, 1, { depthWrite: false });
scene.add(letters);
const SEAT = -0.35;
const write = () => {
    const text = say(TEXT.name);
    const size = 300;
    const c = document.createElement('canvas').getContext('2d');
    c.font = `500 ${size}px ${FONT}`;
    const m = c.measureText(text);
    const [w, h] = [Math.ceil(m.width) + 20, Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + 4];
    letters.material.map?.dispose();
    letters.material.map = draw(w, h, (d) => { d.font = c.font; d.fillStyle = '#161412'; d.fillText(text, 10, m.actualBoundingBoxAscent + 2); });
    letters.material.needsUpdate = true;
    const width = min(zh() ? 2.5 : 3.7, wide * 0.86);
    letters.scale.set(width, (width * h) / w, 1);
    letters.userData = { x: zh() ? width * 0.24 : width * 0.04, h: (width * h) / w };
};

const street = new Group();
{
    const ground = new Mesh(new PlaneGeometry(60, 26), new MeshBasicMaterial({ color: '#232b3e' }));
    ground.rotation.x = -PI / 2;
    ground.position.z = -7;
    const room = new Group();
    const frame = matte('#e9e6df');
    const bar = (w, h, d, x, y, z, m = frame) => { const b = new Mesh(new BoxGeometry(w, h, d), m); b.position.set(x, y, z); room.add(b); return b; };
    bar(2.9, 0.16, 2, 0, 2.02, 0);
    bar(2.7, 0.08, 1.8, 0, 0.04, 0, matte('#9a7650'));
    for (const x of [-1.32, 1.32]) for (const z of [-0.86, 0.86]) bar(0.09, 2, 0.09, x, 1, z);
    const glass = new MeshStandardMaterial({ color: '#bfe0ff', transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false });
    bar(0.02, 1.9, 1.7, -1.32, 1, 0, glass);
    bar(0.02, 1.9, 1.7, 1.32, 1, 0, glass);
    bar(1.7, 1.9, 0.02, -0.45, 1, 0.87, glass);
    bar(2.6, 1.9, 0.03, 0, 1, -0.87, matte('#6d5138'));
    bar(1.1, 0.05, 0.5, -0.5, 0.75, -0.4, matte('#c79a66'));
    bar(0.5, 0.32, 0.03, -0.5, 0.98, -0.5, new MeshBasicMaterial({ color: '#9fd0ff' }));
    const green = new MeshBasicMaterial({ color: '#3cff7e' });
    bar(0.03, 1.8, 0.03, 0.46, 0.96, 0.9, green);
    bar(0.03, 1.8, 0.03, 1.24, 0.96, 0.9, green);
    bar(0.81, 0.03, 0.03, 0.85, 1.87, 0.9, green);
    const inside = new Mesh(new PlaneGeometry(2.6, 1.85), new MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.32, depthWrite: false }));
    inside.position.set(0, 1, -0.8);
    room.add(inside);
    room.position.set(-0.85, 0, -2.1); // the door stands right behind the mat
    const mat = new Mesh(new BoxGeometry(1, 0.03, 0.62), matte('#ff8552'));
    mat.position.set(0, 0.015, 0);
    const glow = new Mesh(new CircleGeometry(1.5, 40), new MeshBasicMaterial({ color: '#3cff7e', transparent: true, opacity: 0.09, depthWrite: false }));
    glow.rotation.x = -PI / 2;
    glow.position.set(0, 0.01, -0.4);
    const beam = new Mesh(new CylinderGeometry(0.48, 0.48, 7, 32, 1, true), new MeshBasicMaterial({ color: '#ffb48f', transparent: true, opacity: 0.13, side: DoubleSide, depthWrite: false }));
    beam.position.y = 3.5;
    street.add(ground, room, mat, glow, beam);
    street.userData.beam = beam;
    street.visible = false;
    scene.add(street);
}
const shade = new Mesh(new CircleGeometry(0.34, 32), new MeshBasicMaterial({ color: '#05070d', transparent: true, opacity: 0, depthWrite: false }));
shade.rotation.x = -PI / 2;
scene.add(shade);

// ---------------------------------------------------------------- Sound: a few soft tones, off until it is asked for
const sound = { on: false, ctx: null };
const tone = (from, to, long, loud = 0.07, type = 'sine') => {
    if (!sound.on) return;
    const { ctx } = sound;
    const [o, g] = [ctx.createOscillator(), ctx.createGain()];
    o.type = type;
    o.frequency.setValueAtTime(from, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + long);
    g.gain.setValueAtTime(loud, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + long);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + long);
};
const button = $('sound');
const label = () => { button.textContent = say(sound.on ? TEXT.on : TEXT.off); button.setAttribute('aria-pressed', sound.on); };
button.hidden = false;
button.addEventListener('click', () => {
    sound.on = !sound.on;
    sound.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (sound.on) sound.ctx.resume();
    label();
    tone(520, 780, 0.18);
});

// ---------------------------------------------------------------- Steering
const steer = { x: 0, y: 0, px: 0, py: 0, id: null, keys: new Set() };
const pointer = [0, 0];
const aimAt = (ev) => {
    pointer[0] = (ev.clientX / W) * 2 - 1;
    pointer[1] = (ev.clientY / V) * 2 - 1;
    if (ev.pointerType === 'mouse') { steer.x = clamp((ev.clientX / W - 0.5) * wide, -side, side); steer.y = clamp((0.42 - ev.clientY / V) * 1.7, -0.75, 0.75); return; }
    if (steer.id !== ev.pointerId) return;
    // A finger moves him by as much as it moves itself, so that it never has to cover him
    steer.x = clamp(steer.x + ((ev.clientX - steer.px) / W) * wide * 1.3, -side, side);
    steer.y = clamp(steer.y - ((ev.clientY - steer.py) / V) * high * 1.1, -0.75, 0.75);
    [steer.px, steer.py] = [ev.clientX, ev.clientY];
};
addEventListener('pointerdown', (ev) => { if (steer.id === null || ev.pointerType === 'mouse') { steer.id = ev.pointerId; [steer.px, steer.py] = [ev.clientX, ev.clientY]; } });
addEventListener('pointermove', aimAt, { passive: true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (ev) => { if (steer.id === ev.pointerId) steer.id = null; });
const KEYS = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
addEventListener('keydown', (ev) => { if (KEYS[ev.key] && !ev.metaKey && !ev.ctrlKey && !ev.altKey) { steer.keys.add(KEYS[ev.key]); if (game.is === 'fall') ev.preventDefault(); } });
addEventListener('keyup', (ev) => steer.keys.delete(KEYS[ev.key]));
addEventListener('blur', () => steer.keys.clear());

// ---------------------------------------------------------------- The course of the game
const game = { is: 'start', level: -1, t: 0, speed: 0, plan: [], line: null, caught: [0, 0, 0, 0], total: [0, 0, 0, 0], row: 0, landed: 0, mat: false, wind: 0 };
const he = { x: 0, y: 0, vx: 0, vy: 0, hurt: 0, spin: 0, glad: 0, gladTo: 1, squash: 0, jump: 0 };
const [sky, next] = document.querySelectorAll('.sky');
const now = document.querySelector('.now');
const count = document.querySelector('.count');
const AIR = 0.5; // the height of his feet while he falls
const view = { x: 0, y: 0 };
let shown = document.querySelector('.ws-sheet') ? Infinity : performance.now(); // not behind the sheet between two pages
document.addEventListener('ws:shown', () => { shown = performance.now(); }, { once: true });

const sitting = () => { he.x = letters.userData.x; he.y = SEAT; };
const words = () => {
    if (game.level >= 0) { $('name').textContent = say(WORKS[game.level].name); $('task').textContent = say(WORKS[game.level].task); }
    label();
    if (game.is === 'end') result();
    if (game.is === 'start') { write(); sitting(); }
};
const plan = (level) => { // where everything will be: the way through is a line that wanders, and trouble stays off it
    const { items, gap } = LEVELS[level];
    let x = clamp(he.x, -side, side) * 0.5;
    let s = random() < 0.5 ? -1 : 1;
    game.plan = [...items].map((kind, i) => {
        const o = { kind, n: i, at: 2.1 + i * gap };
        if (kind === '+') {
            if (items[i - 1] === '-') x = level === 3 ? -s * side * between(0.45, 0.85) : clamp(x + between(-0.4, 0.4) * side, -side, side);
            else x = clamp(x + between(-0.75, 0.75) * side, -side, side);
            o.x = x;
        } else {
            s = level === 3 ? -s : x > 0 ? -1 : 1;
            o.x = level === 3 ? s : clamp(x + s * between(1, 1.5) * max(1, side * 0.55), -side - 0.2, side + 0.2);
        }
        return o;
    });
    game.total[level] = game.plan.filter((o) => o.kind === '+').length;
};
const enter = (level) => {
    game.level = level;
    game.t = 0;
    game.over = 0;
    game.line = -high / 2 - 0.3;
    next.style.background = LEVELS[level].sky;
    plan(level);
    far.forEach((o) => parts(o).forEach((m) => { m.clippingPlanes = [above]; }));
    cut(game.line);
    scenery[level]();
    now.classList.remove('on');
    game.told = false;
};
const reset = () => {
    things.forEach(remove);
    far.forEach(clear);
    [things, far] = [[], []];
    Object.assign(game, { caught: [0, 0, 0, 0], total: [0, 0, 0, 0], row: 0, landed: 0, mat: false, line: null, speed: 0, wind: 0 });
    Object.assign(he, { hurt: 0, spin: 0, glad: 0, squash: 0, vx: 0, vy: 0 });
    street.visible = rain.visible = false;
    now.classList.remove('on');
    cut(null);
    $('count').textContent = 0;
};
const jump = () => {
    if (game.is === 'fall') return;
    const again = game.is === 'end';
    if (again) { reset(); sky.style.background = '#fff'; next.style.transform = 'translateY(100%)'; write(); letters.position.y = SEAT - letters.userData.h / 2; letters.visible = true; sitting(); page.classList.remove('dark'); }
    page.dataset.is = game.is = 'fall';
    count.hidden = false;
    he.jump = 1;
    steer.x = he.x * 0.4;
    steer.y = 0;
    document.activeElement?.blur();
    tone(300, 620, 0.3);
    enter(0);
};
const result = () => {
    $('landed').textContent = say(game.mat ? TEXT.mat : TEXT.near);
    document.querySelectorAll('.end li span').forEach((el, i) => { el.textContent = say(WORKS[i].got)(game.caught[i], game.total[i]); });
    $('best').textContent = say(game.record ? TEXT.record : TEXT.best)(game.best);
};
const finish = () => {
    page.dataset.is = game.is = 'end';
    const sum = game.caught.reduce((a, b) => a + b, 0);
    let best = 0;
    try { best = Number(localStorage.getItem('ws-fall-best')) || 0; } catch { /* storage can be blocked */ }
    game.record = sum > best;
    game.best = max(best, sum);
    try { localStorage.setItem('ws-fall-best', game.best); } catch { /* not critical */ }
    result();
    setTimeout(() => $('landed').focus({ preventScroll: true }), 500);
};
$('go').addEventListener('click', jump);
$('again').addEventListener('click', jump);
document.addEventListener('ws:language', words);

const touch = (o, middle) => {
    const [dx, dy] = [abs(o.it.position.x - he.x), abs(o.it.position.y - middle)];
    if (o.good) {
        if (dx > o.w + 0.3 || dy > o.h + 0.52) return false;
        game.caught[o.level]++;
        game.row++;
        he.glad = 0.32;
        he.gladTo = sign(o.it.position.x - he.x) || 1;
        $('count').textContent = game.caught.reduce((a, b) => a + b, 0);
        count.classList.remove('up');
        void count.offsetWidth;
        count.classList.add('up');
        burst(o.it.position.x, o.it.position.y, 14, o.colour);
        const f = 440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][min(7, game.row - 1)] / 12);
        tone(f, f * 1.5, 0.22);
        return true;
    }
    if (he.hurt > 0 || o.done || dx > o.w + 0.15 || dy > o.h + 0.4) return false;
    o.done = true;
    he.hurt = 0.85;
    he.spin = (o.wall ? -sign(o.x) : sign(he.x - o.it.position.x) || 1) * PI * 2;
    he.vx += sign(he.spin) * 2.6;
    game.row = 0;
    burst(he.x, middle, 18, o.colour, 1.3);
    tone(190, 70, 0.3, 0.12, 'triangle');
    return !o.wall;
};

// ---------------------------------------------------------------- Every frame
cut(null);
let last = 0;
const frame = (ms) => {
    requestAnimationFrame(frame);
    const dt = clamp((ms - last) / 1000, 0.001, 0.04);
    last = ms;
    const t = ms / 1000;
    const falling = game.is === 'fall';
    const level = LEVELS[game.level];
    const landing = game.landed > 0;

    // ---- The world comes up
    if (falling) {
        game.t += dt;
        const slow = game.over ? clamp(1 - (game.over - 0.4) * 0.25, 0.75, 1) : 1;
        if (!landing) game.speed += (level.speed * slow - game.speed) * towards(dt, game.level ? 1.6 : 2.2);
        while (!landing && game.plan.length && game.plan[0].at < game.t) { const o = game.plan.shift(); add(game.level, o.kind, o.n, o.x); }
        if (!game.plan.length && !landing) {
            const left = things.some((o) => o.level === game.level && o.it.position.y < he.y);
            if (!left) game.over += dt;
            if (game.level < 3) { if (game.over > 0.25) enter(game.level + 1); } else if (!street.visible && game.over > 0) { street.visible = true; street.position.set(0, -high / 2 - 3.2, 0); }
        }
    }
    const rise = game.speed * dt;
    if (game.line !== null) {
        game.line += rise;
        const y = clamp(0.5 - game.line / high, 0, 1);
        next.style.transform = `translateY(${(y * 100).toFixed(2)}%)`;
        cut(game.line);
        if (y < 0.12) page.classList.toggle('dark', level.dark);
        if (y < 0.5 && !game.told) { game.told = true; game.hush = 2.7; page.classList.toggle('front', game.level === 3); // the houses would hide the words
             words(); now.classList.toggle('dark', level.dark); now.classList.add('on'); }
        if (!game.through && game.line > he.y) { game.through = true; burst(he.x, he.y + 0.2, 30, level.sky, 1.5, 0.3); tone(150, 320, 0.35, 0.05); }
        if (y === 0) { sky.style.background = level.sky; next.style.transform = 'translateY(100%)'; game.line = null; game.through = false; cut(null); far = far.filter((o) => o.level === game.level || clear(o)); }
    }
    if (letters.visible && falling) { letters.position.y += rise; if (letters.position.y > high) letters.visible = false; }

    if (game.hush > 0) { game.hush -= dt; if (game.hush <= 0) now.classList.remove('on'); }

    // ---- He
    const space = game.level === 2 && falling;
    const wet = game.level === 3;
    if (falling && !landing) {
        const k = steer.keys;
        if (k.size) {
            steer.x = clamp(steer.x + ((k.has('r') ? 1 : 0) - (k.has('l') ? 1 : 0)) * dt * 5.2, -side, side);
            steer.y = clamp(steer.y + ((k.has('u') ? 1 : 0) - (k.has('d') ? 1 : 0)) * dt * 2.6, -0.75, 0.75);
        }
        game.wind = wet ? sin(game.t * 0.9) * 0.55 * clamp(game.t / 3) : 0;
        const [tx, ty] = [steer.x, street.visible ? -high * 0.27 : AIR + steer.y];
        // Up there he only drifts; with the umbrella he is slower than in free fall
        const [pull, drag] = space ? [7, 3.1] : wet ? [26, 9] : [90, 16];
        he.vx += ((tx - he.x) * pull - he.vx * drag + game.wind * (wet ? 7 : 0)) * dt;
        he.vy += ((ty - he.y) * pull * 0.6 - he.vy * drag) * dt;
        he.x = clamp(he.x + he.vx * dt, -side - 0.15, side + 0.15);
        he.y += he.vy * dt;
        he.jump = max(0, he.jump - dt / 0.7);
    }

    // ---- The street
    if (street.visible) {
        if (!landing) {
            street.position.y += rise;
            const gap = he.y - street.position.y;
            if (gap <= 0) {
                game.landed = 0.001;
                game.speed = 0;
                he.squash = 0.7;
                he.vx = he.vy = 0;
                game.mat = abs(he.x) < 0.62;
                burst(he.x, street.position.y + 0.05, game.mat ? 44 : 16, game.mat ? '#ff8552' : '#b9c8ea', 1.2, 0.2);
                tone(game.mat ? 520 : 200, game.mat ? 1040 : 90, 0.4, 0.09);
            }
        } else {
            game.landed += dt;
            if (falling && game.landed > 1.5) finish();
        }
        if (landing) he.y = street.position.y;
        street.userData.beam.material.opacity = landing ? street.userData.beam.material.opacity * (1 - dt * 4) : 0.13 + sin(t * 4) * 0.03;
    }
    if (game.is === 'end') far.forEach((o) => { if (o.house) parts(o).forEach((m) => m.color.lerp(tint.set('#30364a'), towards(dt, 2))); });
    shade.visible = street.visible;
    shade.position.set(he.x, street.position.y + 0.035, 0.05);
    shade.material.opacity = street.visible ? clamp(1 - (he.y - street.position.y) / 1.6) * 0.45 : 0;

    // ---- Things to catch and to avoid
    const middle = he.y + MID;
    things = things.filter((o) => {
        const p = o.it.position;
        o.y += rise;
        p.y = o.y + (o.bob ? sin(t * 2 + o.a) * o.bob : 0);
        if (o.drift) p.x = o.x + sin(t * 0.8 + o.a) * o.drift;
        if (o.sway) { o.it.rotation.z = sin(t * 1.7 + o.a) * o.sway; o.it.rotation.y = sin(t * 1.2 + o.a) * o.sway * 2; }
        if (o.spin) { o.it.rotation.x += o.spin * dt; o.it.rotation.y += o.spin * 0.7 * dt; }
        if ((falling && !landing && touch(o, middle)) || p.y > high / 2 + 0.9) { remove(o); return false; }
        return true;
    });
    far = far.filter((o) => {
        const p = o.it.position;
        p.y += rise * (o.slow || 1);
        if (o.turn) o.it.rotation.z += o.turn * dt;
        const top = reach(o.z) + (o.long || 1);
        if (p.y < top) return true;
        if (o.loop && o.level === game.level && !game.over) { p.y -= reach(o.z) * 2 + 2; p.x = between(-1, 1) * span(o.z); return true; }
        if (o.house && !landing && o.level === game.level) { p.y -= 19.4; return true; }
        clear(o);
        return false;
    });

    // ---- Rain and pixels
    rain.visible = wet;
    if (wet) {
        const thick = game.is === 'end' ? 1 : clamp(game.t / 1.6);
        drops.forEach((d, i) => {
            d.y -= ((d.v - game.speed) / reach(d.z)) * dt;
            if (d.y < -1.1) { d.y = 1.1; d.x = between(-1, 1); }
            helper.position.set(d.x * span(d.z) * 1.1, d.y * reach(d.z), d.z);
            helper.rotation.z = -game.wind * 0.22;
            helper.scale.setScalar(i / RAIN < thick ? 1 : 0.0001);
            helper.updateMatrix();
            rain.setMatrixAt(i, helper.matrix);
        });
        rain.instanceMatrix.needsUpdate = true;
        helper.rotation.z = 0;
    }
    bit.forEach((b, i) => {
        if (b.life > 0) { b.life -= dt; b.vy -= (space ? 0 : 2.4) * dt; b.x += b.vx * dt; b.y += b.vy * dt + rise * 0.6; b.z += b.vz * dt; }
        helper.position.set(b.x, b.y, b.z);
        helper.scale.setScalar(b.life > 0 ? b.s * min(1, b.life * 4) : 0.0001);
        helper.updateMatrix();
        bits.setMatrixAt(i, helper.matrix);
    });
    bits.instanceMatrix.needsUpdate = true;

    // ---- His pose
    he.hurt = max(0, he.hurt - dt);
    he.glad = max(0, he.glad - dt);
    he.squash = max(0, he.squash - dt * 1.6);
    let q;
    let wears = '';
    if (game.is === 'start') { // bored, until the second line has come; then he looks up and waves
        const since = calm.matches ? 9 : (ms - shown) / 1000;
        q = poses.sit(t, 1 - ease(clamp((since - 2.6) / 0.5)), since > 3 && since < 5.2 ? 1 : 0);
    }
    else if (landing) { q = game.mat && game.landed < 1.6 && game.landed > 0.5 ? poses.cheer(t) : poses.hello(t); if (game.landed < 0.5) q = poses.glide(t); q.bend = he.squash; q.feet = 1; if (game.landed < 0.5) { q.tl = q.tr = q.kl = q.kr = q.roll = 0; wears = 'umbrella'; } } else if (space) { q = poses.float(t); wears = 'helmet'; } else if (wet && game.t > 0.5) { q = poses.glide(t); wears = 'umbrella'; } else q = poses.fall(t);
    if (falling && !landing) {
        q.roll += clamp(-he.vx * (space ? 0.16 : 0.11), -0.6, 0.6);
        q.yaw += clamp(he.vx * 0.16, -0.7, 0.7);
        if (he.glad && !he.hurt) hands(q, he.gladTo > 0 ? [0.42, 0.8, 0.12, 0.2, -1, 0] : null, he.gladTo < 0 && !wet ? [-0.42, 0.8, 0.12, -0.2, -1, 0] : null);
        if (he.hurt) { q.kl += 0.6; q.kr += 0.6; q.tl -= 0.6; q.tr -= 0.6; q.headX += 0.2; }
    }
    const look = falling && !landing ? [clamp(he.vx * 0.2, -0.5, 0.5), 0.5] : [clamp(pointer[0] * 1.2 - (tall ? 0 : 0.5), -1, 1), clamp(pointer[1] - 0.1, -1, 1)];
    me.show(q, dt, { look, wears });
    const hop = sin(he.jump * PI) * 0.42 * (falling ? 1 : 0);
    me.root.position.set(he.x, he.y + hop, 0);
    // A bump turns him once round himself
    const whirl = calm.matches ? 0 : he.spin * (1 - ease(1 - he.hurt / 0.85));
    me.root.rotation.z = -whirl;
    if (whirl) { me.root.position.x += sin(-whirl) * MID; me.root.position.y += MID - cos(whirl) * MID; }

    // ---- The camera gives the words their room at the start and at the end
    const aside = game.is === 'fall' ? 0 : 1;
    const low = V < 520 ? 0.2 : 0.23;
    const [cx, cy] = tall ? [0, aside * high * (game.is === 'end' ? 0.18 : 0.21)] : [-aside * wide * low, 0];
    const follow = towards(dt, 2.6);
    view.x += (cx - view.x) * follow;
    view.y += (cy - view.y) * follow;
    const shake = he.hurt > 0.6 && !calm.matches ? (he.hurt - 0.6) * 0.16 : 0;
    camera.position.x = view.x + sin(ms * 0.09) * shake;
    camera.position.y = view.y + cos(ms * 0.11) * shake;
    renderer.render(scene, camera);
};

write();
sitting();
letters.position.set(0, SEAT - letters.userData.h / 2, -0.12);
view.x = tall ? 0 : -wide * 0.23;
view.y = tall ? high * 0.21 : 0;
addEventListener('resize', () => { if (game.is === 'start') { write(); sitting(); letters.position.y = SEAT - letters.userData.h / 2; } });
label();
$('go').disabled = false;
document.documentElement.classList.add('ready');
requestAnimationFrame(frame);
