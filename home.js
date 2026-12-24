// Home page: one set of cubes. It starts as the photo and rebuilds itself into what every project is about.
//
//   things   what the cubes build in each scene, as lists of [x, y, z, colour, how it moves]
//   scenes   colours, light, weather, and which part of the world has to fit into the scene's .field
//   frame    finds out between which two scenes the page is, and mixes everything
//
// World units: things are about 3 high and stand on y = 0.
import * as T from './lib/three.min.js';

const root = document.documentElement;
const $ = (selector, from = document) => from.querySelector(selector);
const canvas = $('#world');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };
const seeded = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const zh = () => root.lang.startsWith('zh');
const still = window.matchMedia('(prefers-reduced-motion: reduce)');
const { PI } = Math;

// ------------------------------------------------------------------ things made of cubes
const things = {
    // The photo as a mosaic
    hello() {
        const photo = $('#hello img');
        const across = 86;
        const down = Math.round((across * photo.naturalHeight) / photo.naturalWidth);
        const small = document.createElement('canvas');
        [small.width, small.height] = [across, down];
        const c = small.getContext('2d', { willReadFrequently: true });
        c.imageSmoothingQuality = 'high';
        c.drawImage(photo, 0, 0, across, down);
        const { data } = c.getImageData(0, 0, across, down);
        const s = PHOTO / across;
        const out = [];
        for (let y = 0; y < down; y++) for (let x = 0; x < across; x++) {
            const at = (y * across + x) * 4;
            if (data[at + 3] > 110) out.push([(x - (across - 1) / 2) * s, (down - 0.5 - y) * s, 0, `rgb(${data[at]},${data[at + 1]},${data[at + 2]})`]);
        }
        return { s, out };
    },

    // The course list on a phone: a line of text and its share of exams per row
    guider() {
        const s = 0.088;
        const out = [];
        const [w, h] = [17, 35];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const corner = (x < 1 || x > w - 2) && (y < 1 || y > h - 2);
            if (corner) continue;
            const frame = x === 0 || x === w - 1 || y === 0 || y === h - 1;
            let colour = frame ? '#2a2f3a' : '#ffffff';
            let lift = 0;
            const top = h - 1 - y;
            if (!frame) {
                if (top === 2 && x > 5 && x < 11) colour = '#2a2f3a';
                if (top > 3 && top < 6 && x > 1 && x < w - 2) colour = '#e3e8f2';
                if (top === 7 && x > 1 && x < 6) { colour = '#2f6bff'; lift = 0.6; }
                if (top === 7 && x > 6 && x < 11) colour = '#dfe5f0';
                const row = Math.floor((top - 9) / 4);
                const line = (top - 9) % 4;
                if (top >= 9 && row < 6) {
                    const none = [1, 0, 1, 1, 0, 1][row];
                    if (line === 0 && x > 1 && x < 7 + ((row * 3) % 4)) colour = '#39415a';
                    if (line === 1 && x > 1 && x < 6 + ((row * 5) % 3)) colour = '#c6cede';
                    if (line < 2 && x > 12 && x < 15) { colour = none ? '#2fc27c' : '#ffb347'; lift = none ? 0.8 : 0.2; }
                }
            }
            out.push([(x - (w - 1) / 2) * s, (y + 0.5) * s, lift * s, colour]);
            if (frame) out.push([(x - (w - 1) / 2) * s, (y + 0.5) * s, -s, '#2a2f3a']);
        }
        return { s, out, at: [0, 0, 0], turn: 0.45 };
    },

    // A screen on the artboard; the cursor brings the main button to its place
    figma() {
        const s = 0.1;
        const out = [];
        const [w, h] = [17, 30];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const top = h - 1 - y;
            const card = x > 0 && x < w - 1;
            let colour = '#f6f6f8';
            let lift = 0;
            if (card && ((top > 5 && top < 9) || (top > 9 && top < 20) || (top > 20 && top < 25))) { colour = '#ffffff'; lift = 0.35; }
            if (top === 2 && x > 0 && x < 6) colour = '#18181b';
            if (top === 3 && x > 0 && x < 8) colour = '#b9bac2';
            if (top === 7 && x % 2 === 0 && card) { colour = [2, 6].includes(x) ? '#22d3ee' : '#dcdde2'; lift = 0.7; }
            if ([11, 13, 15].includes(top) && x > 1 && x < 8 + (top % 4)) colour = '#55565e';
            if ([13, 15].includes(top) && x > 12 && x < 15) colour = '#c4c5cc';
            if (top > 16 && top < 19 && x > 1 && x < w - 2) { colour = '#e2e4ea'; lift = 0.1; } // the gap for the button
            if (top === 23 && x > 1 && x < w - 2) { colour = x < 11 ? '#22d3ee' : '#dcdde2'; lift = 0.7; }
            if (top > 25 && top < 29 && card) { colour = x > 0 && x < 5 ? '#22d3ee' : '#18181b'; lift = 0.5; }
            out.push([(x - (w - 1) / 2) * s, (y + 0.5) * s, lift * s, colour]);
        }
        for (let x = 0; x < 13; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) out.push([(x - 6) * s, (h - 18.5 + y) * s, (0.6 + z) * s, '#22d3ee', 'held']);
        ['#......', '##.....', '###....', '####...', '#####..', '######.', '####...', '#..##..', '....#..'].forEach((line, y) => [...line].forEach((c, x) => {
            if (c === '#') for (let z = 0; z < 2; z++) out.push([(5.4 + x * 0.8) * s, (h - 18.6 - y * 0.8) * s, (2.9 + z * 0.8) * s, '#0a7cff', 'held']);
        }));
        // the frame and handles of a selection
        const [l, r, b, t] = [-1.02, 0.93, -0.12, 3.03];
        [[l, b], [r, b], [l, t], [r, t]].forEach(([x, y]) => { for (let i = 0; i < 4; i++) out.push([x + (i % 2) * s * 0.9, y + Math.floor(i / 2) * s * 0.9, 0.05, '#0a7cff']); });
        return { s, out, turn: -0.42 };
    },

    // The rocket and the moon
    moon() {
        const s = 0.115;
        const out = [];
        for (let x = -11; x <= 12; x++) {
            const r = x < 5 ? 2.9 - Math.max(0, -7 - x) * 0.25 : 2.9 * Math.sqrt(Math.max(0, 1 - ((x - 4) / 8.6) ** 2));
            for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) {
                const d = Math.hypot(y, z);
                if (d > r || d < r - 1.25) continue;
                out.push([x * s, y * s, z * s, x > 6 ? '#ff7a3d' : x === 3 || x === 2 ? '#3f8cff' : '#ffffff', 'ship']);
            }
        }
        for (let i = 0; i < 5; i++) for (let k = 0; k < 5 - i; k++) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => out.push([(-11 + k) * s, a * (3 + i) * s, b * (3 + i) * s, '#ff7a3d', 'ship']));
        for (let i = 0; i < 90; i++) out.push([(-12.2 - seeded(i) * 7) * s, (seeded(i + 100) - 0.5) * 0.42, (seeded(i + 200) - 0.5) * 0.42, ['#ffd34d', '#ff9a3d', '#ff5a2b'][i % 3], 'flame']);
        const [R, q] = [9, s];
        for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -1; z <= R; z++) {
            const d = Math.hypot(x, y, z);
            if (d > R || d < R - 1) continue;
            const crater = [[-4, 4, 7, 3], [4, 1, 8, 2.6], [-2, -4, 8, 2.4], [4, 6.5, 4, 2.2], [5, -5, 5, 2]].some(([a, b, c, e]) => Math.hypot(x - a, y - b, z - c) < e);
            out.push([x * q + 0.85, y * q + 2.45, z * q - 2.2, crater ? '#8d97b8' : '#e6e9f2']);
        }
        return { s, out };
    },

    // The glass room: floor, posts, a lit roof edge, a wooden wall, a desk with a screen
    room() {
        const s = 0.118;
        const out = [];
        const [w, d, h] = [23, 12, 21];
        const put = (x, y, z, c, how) => out.push([(x - (w - 1) / 2) * s, (y + 0.5) * s, (z - (d - 1) / 2) * s, c, how]);
        for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) {
            const edge = x === 0 || z === 0 || x === w - 1 || z === d - 1;
            put(x, 0, z, edge ? '#eceae4' : (x + z) % 2 ? '#b98a5e' : '#c79a6d');
            put(x, h, z, edge ? '#f4f2ec' : '#dcd9d0');
            if (edge) put(x, h - 1, z, '#b8ff5a');
        }
        for (let y = 1; y < h - 1; y++) {
            [[0, 0], [w - 1, 0], [0, d - 1], [w - 1, d - 1], [8, d - 1]].forEach(([x, z]) => put(x, y, z, '#f4f2ec'));
            for (let x = 1; x < w - 1; x++) if (y > 1 && x % 2) put(x, y, 0, y % 6 === 0 ? '#a87446' : '#c98d56');
            put(1, y, d - 1, '#b8ff5a');
            put(7, y, d - 1, '#b8ff5a');
        }
        for (let x = 11; x < 21; x++) for (let z = 3; z < 7; z++) put(x, 6, z, '#e6b27c');
        [[11, 3], [20, 3], [11, 6], [20, 6]].forEach(([x, z]) => { for (let y = 1; y < 6; y++) put(x, y, z, '#8a6a4c'); });
        for (let x = 12; x < 20; x++) for (let y = 9; y < 14; y++) put(x, y, 1, x === 12 || x === 19 || y === 9 || y === 13 ? '#20262b' : '#7fe0ff');
        for (let y = 0; y < 9; y++) put(27, y, 9, '#6b4a33'); // the tree on the corner
        for (let x = -5; x <= 5; x++) for (let y = -4; y <= 5; y++) for (let z = -4; z <= 4; z++) {
            const far = Math.hypot(x, y * 1.05, z) + seeded(x * 7 + y * 13 + z * 29) * 0.9;
            if (far < 5 && far > 3.6) put(27 + x, 12 + y, 9 + z, far > 4.5 ? '#3f8f4d' : '#5fb56b');
        }
        return { s, out, at: [-0.3, 0, 0], turn: 0.42 };
    },

    // A speech bubble with a voice in it
    beyond() {
        const s = 0.125;
        const out = [];
        for (let x = 0; x < 21; x++) for (let y = 0; y < 11; y++) for (let z = 0; z < 5; z++) {
            const cx = Math.min(x, 20 - x);
            const cy = Math.min(y, 10 - y);
            if (cx + cy < 2) continue;
            if (cx > 0 && cy > 0 && z > 0 && z < 4 && cx + cy > 2) continue;
            const wave = [1, 3, 5, 2, 4, 6, 3, 5, 2, 4, 1][(x - 5) >> 0] || 0;
            const mark = z === 4 && x > 4 && x < 16 && x % 2 && Math.abs(y - 5) < wave / 2 + 0.6; // a voice
            out.push([(x - 10) * s, (y + 2.4) * s, (z - 2) * s, mark ? '#ff7a3d' : '#ffffff', mark ? 'voice' : '']);
        }
        for (let x = 0; x < 10; x++) for (let y = 0; y < 6; y++) for (let z = 0; z < 3; z++) { // and an answer
            const c = Math.min(x, 9 - x) + Math.min(y, 5 - y);
            if (c < 1) continue;
            out.push([(x + 5) * s, (y + 15) * s, (z - 6) * s, z === 2 && y === 2 && [2, 4, 6].includes(x + (x > 4 ? 0 : 0)) ? '#10222b' : '#ffd9b0']);
        }
        [[15, 1], [16, 1], [17, 1], [16, 0], [17, 0], [17, -1]].forEach(([x, y]) => { for (let z = 0; z < 5; z++) out.push([(x - 10) * s, (y + 0.4) * s + s, (z - 2) * s, '#ffffff']); });
        return { s, out, turn: 0.32 };
    },

    // An envelope
    contact() {
        const s = 0.135;
        const out = [];
        for (let x = 0; x < 25; x++) for (let y = 0; y < 17; y++) {
            const flap = y - (4.4 + Math.abs(x - 12) * 0.94);
            const edge = x === 0 || x === 24 || y === 0 || y === 16 || Math.abs(flap) < 0.66;
            out.push([(x - 12) * s, (y + 2.5) * s, edge ? s * 0.6 : 0, edge ? '#1a1210' : '#ffffff', 'float']);
            if (x === 0 || x === 24 || y === 0 || y === 16) out.push([(x - 12) * s, (y + 2.5) * s, -s * 0.4, '#1a1210', 'float']);
        }
        return { s, out, turn: -0.32 };
    },
    // The envelope after the address has been copied
    done() {
        const base = things.contact();
        const tick = ['..............##', '.............###', '............###.', '...........###..', '##........###...', '###......###....', '.###....###.....', '..###..###......', '...######.......', '....####........', '.....##.........'];
        const spots = [];
        tick.forEach((line, y) => [...line].forEach((c, x) => { if (c === '#') spots.push([x, y]); }));
        base.out = base.out.map((c, i) => {
            const [x, y] = spots[i % spots.length];
            return [(x - 7.5) * base.s, (5 - y) * base.s + 1.45, (Math.floor(i / spots.length) % 5) * 0.12 - 0.2, '#1a1210', 'float'];
        });
        return base;
    },
};

// ------------------------------------------------------------------ scenes
// view: [middle x, middle y, width, height] of the part that has to be seen
const PHOTO = 3.4; // width of the photo in world units
const scenes = {
    hello: { ground: '#ff8552', ink: '#1a1210', view: [0, (PHOTO * 1060) / 2400, PHOTO, (PHOTO * 1060) / 1200], rim: '#ffd9b8', shade: 0 },
    guider: { ground: '#131c3d', ink: '#f4f5fb', view: [0, 1.52, 2.7, 3.5], rim: '#7ea0ff', shade: 0.3, stars: 0.5, orbit: 1 },
    figma: { ground: '#e6e9ee', ink: '#17181c', view: [0, 1.52, 2.8, 3.6], rim: '#ffffff', shade: 0.16, orbit: 1 },
    moon: { ground: '#14248a', ink: '#f4f5fb', view: [0.05, 1.75, 4, 3.9], rim: '#a9c0ff', shade: 0, stars: 1, orbit: 1, sway: (t) => [-0.05, 1.15 + Math.sin(t * 1.3) * 0.09, 0.42 + Math.sin(t * 0.9) * 0.05] },
    room: { ground: '#13241f', ink: '#f4f5fb', view: [0.12, 1.3, 4, 3.2], rim: '#c8ff8a', shade: 0.35, rain: 1, orbit: 1 },
    beyond: { ground: '#a9d8ea', ink: '#10222b', view: [0.1, 1.4, 3.6, 3.2], rim: '#ffffff', shade: 0.14, bubbles: 1, orbit: 1 },
    contact: { ground: '#ff8552', ink: '#1a1210', view: [0, 1.45, 3.9, 3], rim: '#ffd9b8', shade: 0.25, orbit: 1 },
};

const start = () => {
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; } // the pictures stay
    root.classList.add('moving');
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const world = new T.Scene();
    const camera = new T.PerspectiveCamera(22, 1, 0.5, 60);
    const studio = new T.PMREMGenerator(renderer);
    world.environment = studio.fromScene(new T.RoomEnvironment(), 0.05).texture;
    world.environmentIntensity = 0.62;
    const key = new T.DirectionalLight(0xfff4e6, 2.3);
    key.position.set(2.2, 7, 4.2);
    key.target.position.set(0, 1, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(1536, 1536);
    Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -2.6, near: 1, far: 14 });
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.025;
    key.shadow.radius = 4;
    const rim = new T.DirectionalLight(0xffffff, 2.4);
    rim.position.set(-4, 4, -5);
    const rim2 = new T.DirectionalLight(0xffffff, 1.2);
    rim2.position.set(5, 3, -4);
    world.add(key, key.target, rim, rim2, new T.HemisphereLight(0xffffff, 0xb9b4b0, 0.75));

    const floor = new T.Mesh(new T.PlaneGeometry(14, 10), new T.ShadowMaterial({ opacity: 0.2 }));
    floor.rotation.x = -PI / 2;
    floor.receiveShadow = true;
    world.add(floor);

    // ---- the cubes
    const built = {};
    Object.keys(things).forEach((name) => {
        const { s, out, at = [0, 0, 0], turn = 0 } = things[name]();
        const [c, d] = [Math.cos(turn), Math.sin(turn)];
        built[name] = {
            s,
            n: out.length,
            pos: Float32Array.from(out.flatMap(([x, y, z]) => [x * c + z * d + at[0], y + at[1], z * c - x * d + at[2]])),
            col: Float32Array.from(out.flatMap((o) => new T.Color(o[3]).toArray())),
            how: out.map((o) => o[4] || ''),
            turn,
        };
    });
    const N = Math.max(...Object.values(built).map((b) => b.n));
    // Which cube takes which place: shuffled, so that a thing falls apart everywhere at once
    Object.values(built).forEach((b, k) => {
        const order = Array.from({ length: N }, (_, i) => i).sort((p, q) => seeded(p * 1.7 + k * 13) - seeded(q * 1.7 + k * 13));
        b.place = new Int32Array(N);
        order.forEach((cube, i) => { b.place[cube] = i; }); // places from n on stay empty
    });
    const cubes = new T.InstancedMesh(new T.RoundedBoxGeometry(1, 1, 1, 1, 0.09), new T.MeshStandardMaterial({ roughness: 0.55 }), N);
    cubes.instanceMatrix.setUsage(T.DynamicDrawUsage);
    cubes.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3);
    cubes.castShadow = cubes.receiveShadow = true;
    cubes.frustumCulled = false;
    world.add(cubes);
    const dice = Array.from({ length: N }, (_, i) => [seeded(i), seeded(i + 0.37), seeded(i + 0.71), seeded(i + 0.13)]);

    // ---- weather: stars that turn into rain, and bubbles
    const DROPS = 260;
    const drops = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }), DROPS);
    drops.frustumCulled = false;
    world.add(drops);
    const bubbles = new T.Group();
    const film = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.26, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.35, depthWrite: false });
    for (let i = 0; i < 15; i++) bubbles.add(new T.Mesh(new T.SphereGeometry(0.1 + seeded(i) * 0.2, 28, 20), film));
    world.add(bubbles);

    // ------------------------------------------------------------------ page
    const photo = $('#hello img');
    const acts = Array.from(document.querySelectorAll('.act')).map((el) => ({ el, name: el.id, stage: $('.stage', el), field: $('.field', el), words: $('.words', el), show: -1 }));
    let [W, H, V] = [0, 0, 0];
    let phone = false; // upright screen
    const measure = () => {
        [W, H] = [canvas.clientWidth, canvas.clientHeight];
        V = acts[0].stage.offsetHeight;
        const small = (phone = W <= 860 && H > W);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75));
        renderer.setSize(W, H, false);
        acts.forEach((a) => {
            const outer = a.el.getBoundingClientRect();
            a.from = outer.top + window.scrollY;
            a.to = a.from + outer.height - V;
            const [f, s] = [a.field.getBoundingClientRect(), a.stage.getBoundingClientRect()];
            let top = f.top - s.top;
            const end = f.bottom - s.top;
            if (small) top = Math.max(top, a.words.offsetTop + a.words.offsetHeight + 10); // room for the words first
            const t = a.words.getBoundingClientRect();
            a.box = [t.left - 24, t.top - s.top - 24, t.right + 24, t.bottom - s.top + 40];
            const [x, y, w, h] = scenes[a.name].view;
            const scale = Math.min(f.width / w, (end - top) / h);
            a.view = { x, y, scale, cx: f.left + f.width / 2, cy: small || a.name === 'hello' ? end - (h * scale) / 2 : (top + end) / 2 };
            if (a.name === 'hello') Object.assign(photo.style, { left: `${a.view.cx - f.left - (w * scale) / 2}px`, top: `${end - (f.top - s.top) - h * scale}px`, width: `${w * scale}px`, height: `${h * scale}px` });
        });
        dirty = true;
    };
    let dirty = true;

    // ---- pointer: things turn with it, the cubes make room for it
    const pointer = { x: 0, y: 0, on: 0, seen: -1e9 };
    const eye = { x: 0, y: 0 };
    window.addEventListener('pointermove', (e) => { Object.assign(pointer, { x: e.clientX, y: e.clientY, seen: performance.now() }); }, { passive: true });
    document.addEventListener('mouseleave', () => { pointer.seen = -1e9; });
    let blast = -1e9;
    let overPhoto = -1e9;
    let cover = 0;
    window.addEventListener('pointerdown', (e) => { // a click throws the cubes apart for a moment
        Object.assign(pointer, { x: e.clientX, y: e.clientY, seen: performance.now() });
        if (!e.target.closest('a, button')) blast = performance.now();
    });

    const colour = (name, key2) => (scenes[name][`_${key2}`] ||= new T.Color(scenes[name][key2]));
    const [m, q, e3, p3, s3] = [new T.Matrix4(), new T.Quaternion(), new T.Euler(), new T.Vector3(), new T.Vector3()];
    const [c1, ray] = [new T.Color(), new T.Raycaster()];
    const reach = new T.Vector3(99, 99, 0);
    const css = (a, b, t) => `#${c1.copy(a).lerpColors(a, b, t).getHexString()}`;
    let copied = 0; // 0 = envelope, 1 = tick
    let copiedAt = -1e9;
    const born = performance.now();

    // Where a cube is when its thing is complete
    const spot = (b, i, sway, time, out) => {
        const at = b.place[i];
        if (at >= b.n) { const k = (at % b.n) * 3; out.set(b.pos[k], b.pos[k + 1], b.pos[k + 2]); return 0; }
        out.set(b.pos[at * 3], b.pos[at * 3 + 1], b.pos[at * 3 + 2]);
        let size = b.s * 0.97;
        const how = b.how[at];
        if (how === 'float') out.y += Math.sin(time * 1.4) * 0.05;
        if (how === 'held') { // dragged in, dropped, and again
            const away = ease(Math.sin(time * 0.9) * 1.3 + 0.35);
            out.x += away * 0.42;
            out.y += away * 0.3;
            out.z += away * 0.55;
        }
        if (how === 'voice') out.z += (0.5 + 0.5 * Math.sin(time * 5 + b.pos[at * 3] * 9)) * 0.14;
        if (how === 'flame') {
            const run = (time * (1.6 + dice[i][0]) + dice[i][1]) % 1;
            out.x -= run * 0.85;
            size *= 1.1 - run;
        }
        if (sway && (how === 'ship' || how === 'flame')) {
            const [c, d] = [Math.cos(sway[2]), Math.sin(sway[2])];
            const [x, y] = [out.x, out.y];
            out.x = x * c - y * d + sway[0];
            out.y = x * d + y * c + sway[1];
        }
        return size;
    };

    const cloud = new T.Vector3();
    const [pa, pb] = [new T.Vector3(), new T.Vector3()];

    const frame = (now) => {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        const calm = still.matches;
        const y = window.scrollY;
        if (calm && !dirty && y === frame.y) return;
        frame.y = y;
        dirty = false;
        const time = calm ? 0 : now / 1000;

        // ---- which scenes
        acts.forEach((a, i) => {
            const enter = i ? clamp((y - a.from - V * 0.12) / (V * 0.2)) : 1;
            const leave = i < acts.length - 1 ? clamp((y - a.to + V * 0.3) / (V * 0.2)) : 0;
            const show = calm ? Number(enter > 0.5 && leave < 0.5) : ease(enter) * (1 - ease(leave));
            if (show === a.show) return;
            a.show = show;
            a.el.style.setProperty('--show', show.toFixed(3));
            a.el.style.setProperty('--slide', calm ? 0 : (1 - ease(enter) - ease(leave)).toFixed(3));
            a.el.classList.toggle('is-here', show > 0);
            a.el.classList.toggle('is-live', show > 0.6);
        });
        const leaves = (i) => (i < acts.length - 1 ? acts[i].to - V * 0.24 : Infinity);
        let i = acts.findIndex((a, n) => y <= leaves(n));
        if (i < 0) i = acts.length - 1;
        const arrive = acts[i].from + V * 0.26;
        const raw = i && y < arrive ? clamp((y - leaves(i - 1)) / (arrive - leaves(i - 1))) : 1;
        const run = calm ? Math.round(raw) : raw;
        const [A, B] = [acts[Math.max(0, i - 1)], acts[i]];
        const [from, to] = [scenes[A.name], scenes[B.name]];
        const k = ease(run);
        const air = Math.sin(PI * run);
        const amount = (key2) => mix(from[key2] || 0, to[key2] || 0, k);

        // ---- colours
        const ground = css(colour(A.name, 'ground'), colour(B.name, 'ground'), k);
        if (ground !== frame.ground) {
            frame.ground = ground;
            root.style.setProperty('--ground', ground);
            root.style.setProperty('--ink', scenes[k < 0.5 ? A.name : B.name].ink);
        }
        rim.color.lerpColors(colour(A.name, 'rim'), colour(B.name, 'rim'), k);
        rim2.color.copy(rim.color);
        floor.material.opacity = amount('shade') * (1 - air * 0.6);

        // ---- camera: the scene's view fits into its field
        const view = {};
        ['x', 'y', 'cx', 'cy'].forEach((key2) => { view[key2] = mix(A.view[key2], B.view[key2], k); });
        view.scale = Math.exp(mix(Math.log(A.view.scale), Math.log(B.view.scale), k)) * (1 - air * 0.12);
        const far = H / view.scale / 2 / Math.tan((camera.fov * PI) / 360);
        camera.aspect = W / H;
        const orbit = amount('orbit');
        camera.position.set(view.x + eye.x * orbit * far * 0.22, view.y + (0.09 - eye.y * 0.07) * orbit * far, far);
        camera.lookAt(view.x, view.y, 0);
        camera.setViewOffset(W, H, W / 2 - view.cx, H / 2 - view.cy, W, H);

        // ---- pointer
        const fresh = !calm && now - pointer.seen < 2600;
        const idle = [Math.sin(time * 0.5) * 0.55, Math.sin(time * 0.33 + 1) * 0.3];
        const wish = fresh ? [clamp((pointer.x - view.cx) / (W * 0.5), -1, 1), clamp((pointer.y - view.cy) / (H * 0.5), -1, 1)] : idle;
        eye.x = calm ? 0 : mix(eye.x, wish[0], 0.09);
        eye.y = calm ? 0 : mix(eye.y, wish[1], 0.09);
        pointer.on = mix(pointer.on, fresh ? 1 : 0, 0.1);
        if (pointer.on > 0.02) {
            camera.updateMatrixWorld();
            p3.set((pointer.x / W) * 2 - 1, 1 - (pointer.y / H) * 2, 0.5);
            ray.setFromCamera(p3, camera);
            const { origin, direction } = ray.ray;
            reach.copy(direction).multiplyScalar((0.2 - origin.z) / direction.z).add(origin);
        }

        // ---- the sharp photo lies over its mosaic when that is complete and nobody touches it
        const flying = calm ? 1 : clamp((now - born) / 1700);
        const [half, high2] = [(PHOTO * view.scale) / 2, PHOTO * view.scale * 0.883];
        if (i === 0 && fresh && now - pointer.seen < 500 && Math.abs(pointer.x - view.cx) < half && Math.abs(pointer.y - view.cy) < high2 / 2) overPhoto = now;
        const sharp = i === 0 && y < V * 0.04 && flying === 1 && now - overPhoto > 900;
        if (sharp !== frame.sharp) { frame.sharp = sharp; root.classList.toggle('sharp', sharp); }
        cover = calm ? Number(sharp) : clamp(cover + (sharp ? 0.045 : -0.16)); // the mosaic hides behind the photo
        const spin = i % 2 ? -1 : 1;
        const sway = [from.sway?.(time), to.sway?.(time)];

        // ---- the cubes
        const swap = calm ? copied : copied ? ease((now - copiedAt) / 900) : 1 - ease((now - copiedAt) / 900);
        const thing = (a) => (a.name === 'contact' && swap === 1 ? built.done : built[a.name]);
        let [one, two, t] = [thing(A), thing(B), run];
        if (B.name === 'contact' && run === 1 && swap > 0 && swap < 1) [one, two, t] = [built.contact, built.done, swap];
        const rain = flying; // the opening: they fly into place
        const boom = calm ? 0 : Math.sin(PI * Math.sqrt(clamp((now - blast) / 1000)));
        const grid = cubes.instanceMatrix.array;
        const tint = cubes.instanceColor.array;
        for (let n = 0; n < N; n++) {
            const [r0, r1, r2, r3] = dice[n];
            const own = t === 1 ? 1 : clamp((t - r3 * 0.42) / 0.58);
            let size;
            let turn = 0;
            const last = own === 1;
            if (own <= 0) size = spot(one, n, sway[0], time, p3);
            else if (last) size = spot(two, n, sway[1], time, p3);
            else {
                const sa = spot(one, n, sway[0], time, pa);
                const sb = spot(two, n, sway[1], time, pb);
                const g = ease(own);
                const a = r0 * PI * 2 + own * 2.6 * spin; // a turning ball of loose cubes
                const [high, wide] = [r2 * 2 - 1, 0.75 + Math.cbrt(r1) * 1.05];
                const ring = Math.sqrt(1 - high * high) * wide;
                cloud.set(Math.cos(a) * ring, 1.65 + high * wide, Math.sin(a) * ring);
                p3.lerpVectors(pa, pb, g).lerp(cloud, Math.sin(PI * g) ** 1.4 * 0.86);
                size = Math.max(mix(sa, sb, g), Math.sin(PI * g) * 0.07 * (r1 > 0.5 ? 1 : 0));
                turn = own * (r2 - 0.5) * 9;
            }
            if (rain < 1) {
                const g = ease(clamp((rain - r3 * 0.5) / 0.5));
                p3.y += (1 - g) * (3 + r0 * 4) * (phone ? -1 : 1); // on phones from below, the words are above
                turn += (1 - g) * 5 * (r1 - 0.5);
            }
            if (pointer.on > 0.02) {
                const [dx, dy] = [p3.x - reach.x, p3.y - reach.y];
                const d = Math.hypot(dx, dy);
                if (i === 0 && run === 1 && y < V * 0.3) { // never make a hole in a face: the pixels only rise a little
                    if (d < 0.8) { const f = (0.5 + 0.5 * Math.cos((PI * d) / 0.8)) * pointer.on; p3.z += f * (0.05 + r1 * 0.24); }
                } else if (d < 0.55) { const f = ((1 - d / 0.55) ** 2) * 0.34 * pointer.on; p3.x += (dx / (d + 0.02)) * f; p3.y += (dy / (d + 0.02)) * f; p3.z += f * (0.8 + r1); turn += f * (r2 - 0.5) * 6; }
            }
            if (boom > 0.001) {
                const [dx, dy] = [p3.x - reach.x, p3.y - reach.y];
                const d = Math.hypot(dx, dy) + 0.02;
                const f = boom * Math.max(0, 1 - d / 1.7) * (0.5 + r1) * 1.1;
                p3.x += (dx / d) * f; p3.y += (dy / d) * f; p3.z += f * (0.4 + r2); turn += f * (r0 - 0.5) * 8;
            }
            if (cover > 0.6 && i === 0) size *= 1 - (cover - 0.6) / 0.4;
            const o = n * 16;
            const base = (last ? two : one).turn;
            if (turn || base) {
                q.setFromEuler(e3.set(turn, turn * 0.7 + base, turn * 0.4));
                m.compose(p3, q, s3.setScalar(size));
                m.toArray(grid, o);
            } else {
                grid.fill(0, o, o + 15);
                grid[o] = grid[o + 5] = grid[o + 10] = size;
                grid[o + 12] = p3.x; grid[o + 13] = p3.y; grid[o + 14] = p3.z; grid[o + 15] = 1;
            }
            const ca = (one.place[n] % one.n) * 3;
            const cb = (two.place[n] % two.n) * 3; // surplus cubes hide inside others
            for (let c = 0; c < 3; c++) tint[n * 3 + c] = mix(one.col[ca + c], two.col[cb + c], own);
        }
        cubes.instanceMatrix.needsUpdate = cubes.instanceColor.needsUpdate = true;

        // ---- weather
        const [stars, wet, soap] = [amount('stars'), amount('rain'), amount('bubbles')];
        drops.visible = stars + wet > 0.01;
        if (drops.visible) {
            const wide = (W / view.scale) * 1.25;
            const high = (H / view.scale) * 1.3;
            const [mx, my] = [view.x + (W / 2 - view.cx) / view.scale, view.y - (H / 2 - view.cy) / view.scale];
            const text = B.box; // nothing falls through the words
            for (let n = 0; n < DROPS; n++) {
                const [r0, r1, r2, r3] = [seeded(n + 500), seeded(n + 900), seeded(n + 1300), seeded(n + 1700)];
                const fall = (r1 + time * (0.75 + r2 * 0.5) * (wet > 0.01 ? 1 : 0)) % 1;
                const twinkle = 0.55 + 0.45 * Math.sin(time * (0.6 + r3 * 1.6) + n);
                const star = stars * twinkle * (0.014 + r3 * r3 * 0.032) * (r2 < stars ? 1 : 0);
                p3.set(mx + (r0 - 0.5) * wide, my + (0.5 - (wet > 0.01 ? fall : r1)) * high, wet > 0.01 ? -2.5 + r3 * 4.5 : -3.6);
                const near = far / (far - p3.z);
                const [sx, sy] = [view.cx + (p3.x - view.x) * view.scale * near, view.cy - (p3.y - view.y) * view.scale * near];
                const free = B.show > 0.02 && sx > text[0] && sx < text[2] && sy > text[1] && sy < text[3] ? 1 - B.show : 1;
                m.makeScale(star + wet * 0.007, star + wet * (0.16 + r3 * 0.2), star + wet * 0.007).scale(s3.setScalar(free)).setPosition(p3);
                m.toArray(drops.instanceMatrix.array, n * 16);
            }
            drops.material.opacity = mix(0.95, 0.42, wet);
            drops.instanceMatrix.needsUpdate = true;
        }
        bubbles.visible = soap > 0.01;
        if (bubbles.visible) bubbles.children.forEach((b, n) => {
            const rise = (seeded(n + 3) + time * (0.035 + seeded(n + 8) * 0.04)) % 1;
            const side = (seeded(n + 5) - 0.5) * 3.5;
            b.position.set(side + Math.sin(time * 0.7 + n) * 0.12, rise * 5.2 - 0.6, -1.1 + seeded(n + 6) * 2.1 - (Math.abs(side) < 0.7 ? 1.2 : 0));
            b.scale.setScalar(soap * Math.min(1, rise * 6, (1 - rise) * 9));
        });

        renderer.render(world, camera);
        if (!frame.ready) { frame.ready = true; root.classList.add('alive'); }
    };

    // ---- copy the address: the envelope becomes a tick
    const copy = $('#copyMail');
    copy.addEventListener('click', () => {
        const address = $('.mail a').textContent;
        const done = () => {
            const before = zh() ? '复制邮箱' : 'Copy the address';
            copy.textContent = zh() ? copy.dataset.doneZh : copy.dataset.doneEn;
            [copied, copiedAt, dirty] = [1, performance.now(), true];
            setTimeout(() => { copy.textContent = before; [copied, copiedAt, dirty] = [0, performance.now(), true]; }, 3200);
        };
        navigator.clipboard?.writeText(address).then(done, () => window.getSelection().selectAllChildren($('.mail')));
    });

    // Links to a scene go to the moment when it is complete
    const jumpTo = (id, how) => {
        const a = acts.find((x) => x.name === (id === 'projects' ? 'guider' : id));
        if (!a) return false;
        window.scrollTo({ top: a === acts[0] ? 0 : mix(a.from + V * 0.36, a.to, 0.25), behavior: how });
        return true;
    };
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (link && jumpTo(link.hash.slice(1), still.matches ? 'auto' : 'smooth')) e.preventDefault();
    });
    // With the keyboard: a scene comes on when one of its links gets the focus
    acts.forEach((a) => a.el.addEventListener('focusin', () => { if (!a.el.classList.contains('is-live')) jumpTo(a.name, 'auto'); }));

    // The bars of a phone browser come and go while scrolling; only a new width needs a new layout there
    let wide = window.innerWidth;
    const touch = window.matchMedia('(hover: none)');
    window.addEventListener('resize', () => { if (touch.matches && window.innerWidth === wide) return; wide = window.innerWidth; measure(); });
    window.addEventListener('load', measure);
    document.addEventListener('ws:language', measure);
    document.fonts.ready.then(measure);
    measure();
    if (location.hash) requestAnimationFrame(() => jumpTo(location.hash.slice(1), 'auto'));
    requestAnimationFrame(frame);
};
// The photo has to be there before it can be taken apart
$('#hello img').decode().catch(() => {}).then(start);
