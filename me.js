// The small 3D figure on the home page. It travels down the page with the visitor and does something else at every work:
// it sits on the first cover, reads its phone, pushes a screen into place, floats in space, stands in the rain, thinks and
// builds, and says hello at the end. It can be poked, picked up and thrown. The places where it stops are the .stand
// elements in index.html: the bottom centre of each is the ground, the height is how tall the figure is, and data-do is
// what it does there. The page is complete without this file.
import { WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Group, Mesh, PlaneGeometry, BoxGeometry, SphereGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, MeshBasicMaterial, MeshStandardMaterial, CanvasTexture, Texture, SRGBColorSpace, DoubleSide, Vector3, Quaternion, GLTFLoader, MeshoptDecoder } from './lib/three.min.js';

const TALL = 1.153; // height of the model
const MID = 0.58; // the middle of the body, which is also the middle of the picture
const SPACE = 1.9; // the picture is this many figures wide and high, so that arms and umbrella fit in
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const { sin, cos, abs, PI, hypot } = Math;

// ---------------------------------------------------------------- Scene
const canvas = Object.assign(document.createElement('canvas'), { className: 'me' });
canvas.setAttribute('aria-hidden', 'true');
const hit = Object.assign(document.createElement('div'), { className: 'me-hit' }); // what can be poked and picked up
hit.setAttribute('aria-hidden', 'true');
const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
renderer.setClearColor(0, 0);
const scene = new Scene();
scene.add(new HemisphereLight('#ffffff', '#d8d0c8', 2.5));
const key = new DirectionalLight('#ffffff', 2.1);
key.position.set(-1.2, 2, 2.6);
const rim = new DirectionalLight('#ffffff', 1.2);
rim.position.set(2, 1.4, -1);
scene.add(key, rim);
const camera = new PerspectiveCamera(16, 1, 0.1, 30);
camera.position.set(0, MID + 0.3, (SPACE * TALL) / 2 / Math.tan((8 * PI) / 180));
camera.lookAt(0, MID, 0);

const spot = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
const c = spot.getContext('2d');
const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
g.addColorStop(0, 'rgba(18,14,10,.42)');
g.addColorStop(1, 'rgba(18,14,10,0)');
c.fillStyle = g;
c.fillRect(0, 0, 128, 128);
const shadow = new Mesh(new PlaneGeometry(0.66, 0.5), new MeshBasicMaterial({ map: new CanvasTexture(spot), transparent: true, depthWrite: false }));
shadow.rotation.x = -PI / 2;
scene.add(shadow);

const { scene: body } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('models/me.glb');
const bone = {};
body.traverse((o) => { o.frustumCulled = false; if (o.isBone) bone[o.name] = o; });
const HIPS = bone.hips.position.y;
scene.add(body);

// ---------------------------------------------------------------- Eyes and things to hold
const paint = (color, more) => new MeshStandardMaterial({ color, roughness: 0.6, ...more });
const box = (w, h, d, color, more) => new Mesh(new BoxGeometry(w, h, d), paint(color, more));
const eyes = [-1, 1].map((k) => {
    const eye = new Group();
    const ball = new Mesh(new SphereGeometry(1, 20, 14), paint('#1d1410', { roughness: 0.25 }));
    ball.scale.set(0.0118, 0.0152, 0.005);
    const glint = new Mesh(new SphereGeometry(0.0034, 10, 8), new MeshBasicMaterial({ color: '#fff' }));
    glint.position.set(-0.0036, 0.0055, 0.0042);
    eye.add(ball, glint);
    eye.userData.x = 0.0375 * k;
    eye.rotation.y = 0.24 * k;
    bone.head.add(eye);
    return eye;
});

// A picture that is already on the page
const picture = (selector) => {
    const img = document.querySelector(selector);
    const t = new Texture(img);
    t.colorSpace = SRGBColorSpace;
    const ready = () => { t.needsUpdate = true; };
    if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready, { once: true });
    return new MeshBasicMaterial({ map: t, transparent: true });
};
const props = {};
const prop = (name, ...parts) => {
    const it = new Group();
    it.add(...parts);
    it.scale.setScalar(0.001);
    it.visible = false;
    props[name] = it;
    bone.chest.add(it);
    return it;
};
const front = (selector, w, h) => {
    const face = new Mesh(new PlaneGeometry(w, h), picture(selector));
    face.position.z = 0.0065;
    return face;
};
prop('phone', box(0.088, 0.184, 0.012, '#15151a'), front('#guider .phone', 0.092, 0.19));
prop('cardL', box(0.09, 0.196, 0.008, '#ffffff'), front('#figma .cover img:nth-child(2)', 0.092, 0.2));
prop('cardR', box(0.09, 0.196, 0.008, '#16171a'), front('#figma .cover img:nth-child(3)', 0.092, 0.2));
{
    const lid = box(0.3, 0.2, 0.008, '#d9d9de', { roughness: 0.4 });
    lid.position.set(0, 0.1, 0.1);
    lid.rotation.x = 0.32;
    const sign = new Mesh(new CylinderGeometry(0.016, 0.016, 0.002, 20), paint('#ff8552'));
    sign.rotation.x = PI / 2 + 0.32;
    sign.position.set(0, 0.104, 0.107);
    prop('laptop', box(0.3, 0.012, 0.2, '#c9c9cf', { roughness: 0.4 }), lid, sign);
}
{
    const roof = new Mesh(new ConeGeometry(0.42, 0.17, 8, 1, true), paint('#ff8552', { side: DoubleSide, flatShading: true }));
    const pole = new Mesh(new CylinderGeometry(0.007, 0.007, 0.72, 8), paint('#2a2622'));
    pole.position.y = -0.22;
    prop('umbrella', roof, pole);
}
const helmet = new Group();
{
    const glass = new Mesh(new SphereGeometry(0.205, 32, 24), new MeshStandardMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false }));
    const shine = new Mesh(new SphereGeometry(0.2, 24, 16, 3.5, 0.55, 0.75, 0.6), new MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.5, depthWrite: false }));
    const ring = new Mesh(new TorusGeometry(0.125, 0.02, 12, 36), paint('#f4f4f6'));
    ring.rotation.x = PI / 2;
    ring.position.y = -0.165;
    helmet.add(glass, shine, ring);
    helmet.position.set(0, 0.145, 0.02);
    helmet.visible = false;
    bone.head.add(helmet);
}
document.body.append(canvas, hit);

// ---------------------------------------------------------------- Places
let stops = [];
let [W, V] = [0, 0];
let size = 0;
const mover = document.querySelector('#figma .cover');
const steps = [...document.querySelectorAll('.how li')];
const measure = () => {
    [W, V] = [document.documentElement.clientWidth, innerHeight];
    const end = document.documentElement.scrollHeight - V;
    stops = [...document.querySelectorAll('.stand')].filter((el) => el.offsetHeight).map((el) => {
        const r = el.getBoundingClientRect();
        const area = (el.closest('article')?.querySelector('.cover') || el).getBoundingClientRect();
        const feet = r.bottom + scrollY;
        return { does: el.dataset.do, x: r.left + r.width / 2, feet, tall: r.height, there: feet - V * 0.9, area: [area.left, area.top + scrollY, area.right, area.bottom + scrollY] };
    });
    if (!stops.length) return;
    // Every place gets its time: in order, with room to travel between them, and the last one before the page ends
    stops.forEach((s, i) => { s.there = i ? Math.max(s.there, stops[i - 1].there + V * 0.45) : Math.max(0, s.there); });
    for (let i = stops.length - 1, last = end - V * 0.12; i >= 0; i--) { stops[i].there = Math.min(stops[i].there, last); last = stops[i].there - V * 0.3; }
    stops.forEach((s, i) => { const next = stops[i + 1]; s.leave = next ? next.there - Math.min(V * 0.38, (next.there - s.there) * 0.6) : Infinity; });
    const tallest = Math.max(...stops.map((s) => s.tall));
    if (abs(size - tallest * SPACE) > 1) {
        size = tallest * SPACE;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, 1500 / size));
        renderer.setSize(Math.round(size), Math.round(size));
    }
};

// ---------------------------------------------------------------- Poses
// Hands are given as places (x, y, z of the wrist in the standing body), and the elbow finds itself. The second three
// numbers are where the elbow points. Everything else is an angle.
const base = () => ({ yaw: 0, pitch: 0, roll: 0, up: 0, bend: 0, hipZ: 0, chestX: 0, chestY: 0, chestZ: 0, headX: 0, headY: 0, headZ: 0,
    lx: 0.17, ly: 0.47, lz: 0.03, lpx: 0.4, lpy: 0, lpz: -1, rx: -0.17, ry: 0.47, rz: 0.03, rpx: -0.4, rpy: 0, rpz: -1,
    tl: 0, kl: 0, tr: 0, kr: 0, wide: 0, pivot: MID, shade: 1, turned: 0, look: 1 });
const hands = (q, l, r) => { if (l) [q.lx, q.ly, q.lz, q.lpx = q.lpx, q.lpy = q.lpy, q.lpz = q.lpz] = l; if (r) [q.rx, q.ry, q.rz, q.rpx = q.rpx, q.rpy = q.rpy, q.rpz = q.rpz] = r; };

const act = {
    sit(q, t, s) {
        const k = s.poked ? 2.6 : 1;
        Object.assign(q, { yaw: 0.12, up: -0.4, tl: -1.42, tr: -1.42, kl: 1.3 + sin(t * 2.1 * k) * 0.28, kr: 1.3 - sin(t * 2.1 * k) * 0.28, wide: 0.07, chestX: -0.06, shade: 0 });
        hands(q, [0.2, 0.5, -0.06], [-0.2, 0.5, -0.06]);
        if (s.poked) wave(q, t);
    },
    read(q, t, s) {
        Object.assign(q, { yaw: -0.45, headX: 0.36 + sin(t * 0.9) * 0.03, headY: -0.05, hipZ: 0.03, chestZ: -0.03, look: 0.25, turned: 0 });
        hands(q, [0.155, 0.5, 0.07], [-0.055, 0.7 + sin(t * 2.4) * 0.003, 0.2, -1, -0.5, -0.2]);
        s.holds = { phone: [0.008, 0.075, 0.035, -0.5] };
        if (s.poked) { Object.assign(q, { yaw: -0.05, headX: 0, turned: 1, look: 1 }); hands(q, null, [-0.15, 0.82, 0.25, -1, -0.6, 0]); s.holds.phone = [0, 0.09, 0.03, 0]; }
    },
    push(q, t, s) {
        const w = s.effort;
        Object.assign(q, { yaw: -1.32, chestX: mix(0.06, 0.26, w), headY: mix(0.75, 0.2, w), look: 1 - w });
        hands(q, [0.1, 0.72, 0.285, 1, -0.6, 0], [-0.1, 0.72, 0.285, -1, -0.6, 0]);
        walk(q, s.step, w);
        if (!w && !s.poked) hands(q, [0.1, 0.72, 0.285, 1, -0.6, 0], [-0.16, 0.5, -0.02]); // done: leans on it with one hand
        if (s.poked) { q.chestX = 0.3; q.tl = -0.3; q.kl = 0.35; q.tr = 0.35; q.kr = 0.1; }
    },
    float(q, t, s) {
        Object.assign(q, { yaw: sin(t * 0.33) * 0.55, roll: sin(t * 0.41) * 0.3 + s.spin, pitch: sin(t * 0.29) * 0.16, up: sin(t * 0.8) * 0.02, shade: 0, tl: -0.5 + sin(t * 0.9) * 0.16, tr: -0.2 - sin(t * 0.8) * 0.16, kl: 0.75, kr: 0.55 + sin(t * 0.7) * 0.15, wide: 0.12, headX: -0.08 });
        hands(q, [0.33, 0.83 + sin(t * 0.9) * 0.05, 0.08, 0.3, -1, -0.3], [-0.34, 0.76 + sin(t * 0.8 + 1) * 0.05, 0.1, -0.3, -1, -0.3]);
    },
    rain(q, t, s) {
        Object.assign(q, { yaw: 0.28, headX: -0.1 + sin(t * 0.5) * 0.08, headY: 0.1, hipZ: -0.02 });
        hands(q, [0.27, 0.72 + sin(t * 1.3) * 0.006, 0.17, 0.3, -1, -0.2], [-0.17, 0.72, 0.13, -1, -0.6, 0]);
        s.holds = { umbrella: [0.07, 0.56, -0.03, 0] };
        if (s.poked) hands(q, [0.17, 0.5, 0.06]);
    },
    how(q, t, s) {
        const n = s.now;
        if (n === 0) {
            Object.assign(q, { yaw: 0.2, headX: -0.14, headZ: 0.13 + sin(t * 0.8) * 0.04, headY: -0.1, look: 0.4, hipZ: 0.03 });
            hands(q, [-0.05, 0.675, 0.125, 0.8, -0.8, 0.2], [-0.035, 0.825, 0.145, -0.6, -1, 0.1]);
        } else if (n === 1) {
            const side = sin(t * 1.15);
            Object.assign(q, { yaw: -0.12, headY: clamp(side * 2.4, -1, 1) * 0.42, headX: 0.12, look: 0 });
            hands(q, [0.17, 0.74 + side * 0.035, 0.22, 1, -0.6, -0.2], [-0.17, 0.74 - side * 0.035, 0.22, -1, -0.6, -0.2]);
            s.holds = { cardL: [0.02, 0.1, 0.03, 0], cardR: [-0.02, 0.1, 0.03, 0] };
        } else {
            Object.assign(q, { yaw: 0.62, headX: 0.3, look: 0.2, chestX: 0.04 });
            hands(q, [0.085, 0.685 + abs(sin(t * 9)) * 0.012, 0.19, 1, -0.7, -0.2], [-0.085, 0.685 + abs(cos(t * 11)) * 0.012, 0.19, -1, -0.7, -0.2]);
            s.holds = { laptop: [0.085, -0.02, 0.08, 0] };
        }
    },
    hello(q, t) {
        Object.assign(q, { yaw: -0.2, hipZ: 0.02 });
        wave(q, t);
    },
};
const wave = (q, t) => {
    const w = clamp(sin(t * 0.9) * 3 + 2.2) * sin(t * 7.5);
    hands(q, null, [-0.27 + w * 0.045, 1.0 - abs(w) * 0.008, 0.07, -1, -0.5, 0]);
    q.headZ = 0.07;
};
const walk = (q, step, w) => {
    const f = sin(step);
    const lift = cos(step);
    q.tl += (-f * 0.46 - Math.max(0, lift) * 0.16) * w;
    q.tr += (f * 0.46 - Math.max(0, -lift) * 0.16) * w;
    q.kl += (0.08 + Math.max(0, lift) * 0.8) * w;
    q.kr += (0.08 + Math.max(0, -lift) * 0.8) * w;
    q.up -= abs(f) * 0.016 * w;
};
const stroll = (q, step) => {
    walk(q, step, 1);
    const f = sin(step);
    hands(q, [0.17, 0.49 + abs(f) * 0.02, 0.03 - f * 0.13], [-0.17, 0.49 + abs(f) * 0.02, 0.03 + f * 0.13]);
};

// ---------------------------------------------------------------- The skeleton
const v = (x, y, z) => new Vector3(x, y, z);
const arms = [['L', 'l', 1], ['R', 'r', -1]].map(([side, k, m]) => {
    const [a, b, h] = [v(0.118 * m, 0.795, -0.02), v(0.222 * m, 0.64, -0.018), v(0.302 * m, 0.51, 0)];
    return { k, a, one: a.distanceTo(b), two: b.distanceTo(h), r1: b.clone().sub(a).normalize(), r2: h.clone().sub(b).normalize(), arm: bone[`arm${side}`], fore: bone[`fore${side}`] };
});
const [d, p, e, h1, qa, qb] = [v(), v(), v(), v(), new Quaternion(), new Quaternion()];
const reach = ({ k, a, one, two, r1, r2, arm, fore }, q) => {
    d.set(q[`${k}x`], q[`${k}y`], q[`${k}z`]).sub(a);
    const l = clamp(d.length(), 0.08, one + two - 0.002);
    d.normalize();
    p.set(q[`${k}px`], q[`${k}py`], q[`${k}pz`]);
    p.addScaledVector(d, -p.dot(d)).normalize();
    const f = Math.acos(clamp((one * one + l * l - two * two) / (2 * one * l), -1, 1));
    e.copy(d).multiplyScalar(cos(f)).addScaledVector(p, sin(f));
    h1.copy(d).multiplyScalar(l).addScaledVector(e, -one).normalize();
    qa.setFromUnitVectors(r1, e);
    qb.setFromUnitVectors(r2, h1);
    arm.quaternion.copy(qa);
    fore.quaternion.copy(qa.invert().multiply(qb));
};
const apply = (q) => {
    bone.hips.position.y = HIPS + q.up - 0.365 * (1 - cos(q.bend));
    bone.hips.rotation.set(0, 0, q.hipZ);
    bone.chest.rotation.set(q.chestX + q.bend * 0.3, q.chestY, q.chestZ);
    bone.head.rotation.set(q.headX, q.headY, q.headZ, 'YXZ');
    bone.legL.rotation.set(q.tl - q.bend, 0, q.wide - q.hipZ);
    bone.legR.rotation.set(q.tr - q.bend, 0, -q.wide - q.hipZ);
    bone.shinL.rotation.x = q.kl + q.bend * 2;
    bone.shinR.rotation.x = q.kr + q.bend * 2;
    bone.footL.rotation.x = clamp(-(q.tl + q.kl), -0.4, 0.3) * q.shade - q.bend;
    bone.footR.rotation.x = clamp(-(q.tr + q.kr), -0.4, 0.3) * q.shade - q.bend;
    arms.forEach((a) => reach(a, q));
    // The whole body turns round the point it hangs from
    body.rotation.set(q.pitch, q.yaw, q.roll, 'ZXY');
    d.set(0, q.pivot, 0).applyEuler(body.rotation);
    body.position.set(-d.x, q.pivot - d.y, -d.z);
};

// ---------------------------------------------------------------- Pointer
const mouse = { x: 0, y: 0, on: false };
const held = { is: false, id: null, gx: 0, gy: 0, x0: 0, y0: 0 };
const off = { x: 0, y: 0, vx: 0, vy: 0, mode: 'home', from: null, t: 0 }; // away from its place, in pixels
const s = { poked: 0, spin: 0, spinTo: 0, effort: 0, step: 0, now: 0, squash: 0, jump: 0, holds: {} };
let order = 0;
let place = { x: 0, y: 0 };
let does = '';

addEventListener('pointermove', (ev) => {
    [mouse.x, mouse.y, mouse.on] = [ev.clientX, ev.clientY, true];
    if (held.id !== ev.pointerId || held.is) return;
    const [mx, my] = [abs(ev.clientX - held.x0), abs(ev.clientY - held.y0)];
    // a finger that moves up or down scrolls the page instead
    if (hypot(mx, my) > 7 && (ev.pointerType === 'mouse' || mx > my)) { held.is = true; off.mode = 'held'; hit.classList.add('held'); }
}, { passive: true });
hit.addEventListener('pointerdown', (ev) => {
    if (ev.button) return;
    ev.preventDefault();
    hit.setPointerCapture(ev.pointerId);
    [mouse.x, mouse.y, mouse.on] = [ev.clientX, ev.clientY, true];
    Object.assign(held, { id: ev.pointerId, is: false, x0: ev.clientX, y0: ev.clientY, gx: ev.clientX - place.x, gy: ev.clientY - place.y });
});
const poke = () => {
    s.poked = 2.6;
    if (calm.matches) return;
    if (does === 'float') s.spinTo += PI * 2;
    else if (does === 'push') { order = (order + 1) % 3; mover.dataset.order = order; }
    else if (does === 'how') { s.chosen = (s.now + 1) % 3; s.until = performance.now() + 5000; }
    else if (does === 'rain') { s.twirl = 1; s.jump = 1; }
    else if (does === 'hello') s.jump = 1;
};
const drop = (ev) => {
    if (held.id !== ev.pointerId) return;
    if (held.is) { off.mode = 'loose'; off.t = 0; } else if (ev.type === 'pointerup') poke();
    Object.assign(held, { id: null, is: false });
    hit.classList.remove('held');
};
hit.addEventListener('pointerup', drop);
hit.addEventListener('pointercancel', drop);
document.getElementById('copyMail').addEventListener('click', () => { if (does === 'hello') { s.poked = 1.5; s.jump = calm.matches ? 0 : 1; } });
steps.forEach((li, i) => {
    li.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') { s.chosen = i; s.until = Infinity; } });
    li.addEventListener('pointerleave', () => { if (s.until === Infinity) s.until = 0; });
});

// ---------------------------------------------------------------- Every frame
const now = base(); // the pose as it is shown; it always moves towards the pose it should have
let at = null; // 2.4 = on the way from the third place to the fourth
let speed = 0;
let last = 0;
let shown = null;
let blink = 2;
let [gazeX, gazeY] = [0, 0];

const aim = (y) => {
    for (let i = stops.length - 1; i > 0; i--) {
        if (y >= stops[i].there) return i;
        if (y > stops[i - 1].leave) return i - 1 + (y - stops[i - 1].leave) / (stops[i].there - stops[i - 1].leave);
    }
    return 0;
};

// Where it is while nobody holds it: thrown, falling, walking or jumping home
const wander = (dt, here, moving) => {
    const floor = here.does !== 'float' && here.does !== 'sit' && here.does !== 'push';
    if (off.mode === 'held') {
        const [x, y] = [mouse.x - held.gx - place.bx, mouse.y - held.gy - place.by];
        const [px, py] = [off.x, off.y];
        off.x += (x - off.x) * (1 - Math.exp(-dt * 22));
        off.y += (y - off.y) * (1 - Math.exp(-dt * 22));
        off.vx = mix(off.vx, (off.x - px) / dt, 0.3);
        off.vy = mix(off.vy, (off.y - py) / dt, 0.3);
        return;
    }
    if (off.mode === 'home') return;
    if (moving && off.mode !== 'back') off.mode = 'back', off.from = null;
    if (off.mode === 'loose' && here.does === 'float') { // no gravity up there
        off.t += dt;
        const pull = clamp((off.t - 2.5) / 3) * 1.6;
        off.vx += (-off.x * pull - off.vx * 0.25) * dt;
        off.vy += (-off.y * pull - off.vy * 0.25) * dt;
        if (pull) { off.vx *= 1 - dt * pull; off.vy *= 1 - dt * pull; }
        off.x += off.vx * dt;
        off.y += off.vy * dt;
        s.spin += clamp(off.vx / here.tall, -3, 3) * dt * 0.8;
        s.spinTo = Math.round(s.spin / (PI * 2)) * PI * 2;
        const [l, t, r, b] = here.area;
        const [x, y, m] = [here.x + off.x, here.feet + off.y - here.tall / 2, here.tall * 0.36];
        if ((x < l + m && off.vx < 0) || (x > r - m && off.vx > 0)) off.vx *= -0.7;
        if ((y < t + m && off.vy < 0) || (y > b - m && off.vy > 0)) off.vy *= -0.7;
        if (off.t > 3 && hypot(off.x, off.y) < 3 && hypot(off.vx, off.vy) < 12) Object.assign(off, { mode: 'home', x: 0, y: 0 });
        return;
    }
    if (off.mode === 'loose' && floor && off.y < 0) {
        off.vy += here.tall * 6.5 * dt;
        off.vx *= 1 - dt * 0.6;
        off.x += off.vx * dt;
        off.y += off.vy * dt;
        const [l, r] = [here.tall * 0.2 - here.x, W - here.tall * 0.2 - here.x];
        if ((off.x < l && off.vx < 0) || (off.x > r && off.vx > 0)) off.vx *= -0.5;
        if (off.y >= 0) {
            off.y = 0;
            s.squash = clamp(off.vy / here.tall / 3, 0.25, 0.85);
            Object.assign(off, { mode: 'walk', t: 0 });
        }
        return;
    }
    if (off.mode === 'walk') {
        off.t += dt;
        if (off.t < 0.45) return; // gets its breath back
        const go = here.tall * 0.62 * dt * clamp(abs(off.x) / (here.tall * 0.12), 0.35, 1);
        s.step += (go / here.tall) * 11;
        off.x = abs(off.x) <= go ? 0 : off.x - Math.sign(off.x) * go;
        if (!off.x) off.mode = 'home';
        return;
    }
    // Back in one jump: to the edge it sat on, or when the visitor has scrolled on
    if (off.mode !== 'back' || !off.from) Object.assign(off, { mode: 'back', from: [off.x, off.y], t: 0 });
    off.t += dt / 0.75;
    const f = clamp(off.t);
    off.x = off.from[0] * (1 - ease(f));
    off.y = off.from[1] * (1 - f) - sin(f * PI) * here.tall * 0.4;
    if (f === 1) { Object.assign(off, { mode: 'home', x: 0, y: 0, from: null }); s.squash = 0.3; }
};

const frame = (ms) => {
    requestAnimationFrame(frame);
    if (!stops.length) return;
    const dt = clamp((ms - last) / 1000, 0.001, 0.05);
    last = ms;
    const t = calm.matches ? 0.6 : ms / 1000;
    const y = scrollY;

    // ---- Along the page
    const goal = calm.matches ? Math.round(aim(y)) : aim(y);
    if (at === null || calm.matches) at = goal;
    if (abs(goal - at) > 1.3) at = goal - Math.sign(goal - at) * 1.3;
    const before = at;
    const most = 3.2 * dt;
    at += clamp((goal - at) * (1 - Math.exp(-dt * 9)), -most, most);
    if (abs(goal - at) < 0.002) at = goal;
    speed += ((at - before) / dt - speed) * 0.2;
    const i = Math.min(stops.length - 1, Math.floor(at + 0.0001));
    const f = clamp(at - i);
    const [a, b] = [stops[i], stops[i + 1] || stops[i]];
    const here = f < 0.5 ? a : b;
    const moving = f > 0.03 && f < 0.97;
    const tall = mix(a.tall, b.tall, ease(f));
    let x = mix(a.x, b.x, ease(f));
    let feet = mix(a.feet, b.feet, f) - y - sin(clamp(f * 2.5) * PI) * tall * 0.16;
    if (does !== here.does) { does = here.does; s.poked = 0; s.jump = 0; s.spin = s.spinTo = 0; }

    // ---- The screen it pushes into place
    if (mover) {
        const n = stops.findIndex((o) => o.does === 'push');
        const o = stops[n];
        const done = calm.matches ? 1 : ease(clamp((y - o.there) / Math.min(V * 0.32, (o.leave - o.there) * 0.8)));
        s.push = s.push === undefined ? done : s.push + (done - s.push) * (1 - Math.exp(-dt * 10));
        const moved = abs((s.last ?? s.push) - s.push);
        s.last = s.push;
        s.effort += (clamp((moved / dt) * 6) - s.effort) * 0.14;
        if (s.effort < 0.02) s.effort = 0;
        const far = (1 - s.push) * 0.12 * (o.area[2] - o.area[0]);
        if (n === i || n === i + 1) mover.style.setProperty('--push', (1 - s.push).toFixed(4));
        if (n === i) x += far * (1 - ease(f));
        if (n === i + 1) x += far * ease(f);
        if (does === 'push') s.step += (moved * 0.12 * (o.area[2] - o.area[0]) / tall) * 13;
    }

    // ---- Picked up, thrown, jumping
    Object.assign(place, { bx: x, by: feet });
    wander(dt, here, moving);
    let hop = 0;
    if (s.jump) {
        s.jump = Math.max(0, s.jump - dt / 0.62);
        hop = sin(s.jump * PI) * tall * 0.2;
        if (!s.jump) s.squash = 0.32;
    }
    x += off.x;
    feet += off.y - hop;
    Object.assign(place, { x, y: feet });
    s.poked = Math.max(0, s.poked - dt);
    s.squash = Math.max(0, s.squash - dt * 2.2);
    s.twirl = Math.max(0, (s.twirl || 0) - dt / 1.1);
    s.spin += (s.spinTo - s.spin) * (1 - Math.exp(-dt * 3.4));

    const visible = feet > -tall * 0.4 && feet - tall * 1.35 < V;
    if (shown !== visible) { shown = visible; canvas.style.visibility = hit.style.visibility = visible ? 'visible' : 'hidden'; }
    if (!visible) return;

    // ---- What it does
    const q = base();
    s.holds = {};
    if (does === 'how') {
        const stay = stops[stops.findIndex((o) => o.does === 'how')];
        s.now = (s.until || 0) > ms ? s.chosen : Math.min(2, Math.floor(clamp((y - stay.there) / Math.max(1, stay.leave - stay.there)) * 3));
    }
    const airborne = off.mode === 'held' || off.mode === 'back' || (off.mode === 'loose' && does !== 'float');
    const glide = moving && b.does === 'rain' && speed >= -0.05;
    if (off.mode === 'held') {
        const swing = clamp(off.vx / tall, -3, 3);
        Object.assign(q, { yaw: 0.15, pivot: 0.86, roll: clamp(-swing * 0.3, -0.8, 0.8), shade: 0.2, tl: -0.35 + sin(t * 9) * 0.3, tr: -0.35 - sin(t * 9) * 0.3, kl: 0.6 + sin(t * 9 + 1) * 0.3, kr: 0.6 - sin(t * 9 + 1) * 0.3, headX: 0.1 });
        hands(q, [0.27, 0.6 + sin(t * 8) * 0.05, 0.1, 0.6, 0.4, -0.6], [-0.27, 0.6 - sin(t * 8) * 0.05, 0.1, -0.6, 0.4, -0.6]);
    } else if (glide) {
        Object.assign(q, { yaw: 0.1, roll: sin(t * 1.7) * 0.12, pivot: 1.2, shade: 0, tl: -0.35, tr: -0.12, kl: 0.6, kr: 0.35 });
        hands(q, [0.26, 0.7, 0.08], [-0.17, 1.02, 0.06, -1, 0, 0]);
        s.holds = { umbrella: [0.07, 0.42, -0.02, 0] };
    } else if (moving && speed < -0.15) { // back up: like a hero
        Object.assign(q, { yaw: 0.25, roll: -0.12, shade: 0, tl: 0.1, tr: 0.25, kl: 0.15, kr: 0.5, headX: -0.3 });
        hands(q, [0.19, 0.5, 0], [-0.13, 1.13, 0.05]);
    } else if (moving || airborne) {
        Object.assign(q, { yaw: sin(at * 5) * 0.4, roll: clamp((b.x - a.x) / W, -0.4, 0.4) * -0.5, shade: 0.4, tl: -0.55 + sin(t * 8) * 0.25, tr: -0.25 - sin(t * 8) * 0.25, kl: 0.85, kr: 0.6, headX: 0.12 });
        hands(q, [0.29 + sin(t * 13) * 0.02, 0.98 + sin(t * 11) * 0.04, 0.03, 0.6, -1, -0.3], [-0.29 + sin(t * 12) * 0.02, 0.98 - sin(t * 11) * 0.04, 0.03, -0.6, -1, -0.3]);
    } else if (off.mode === 'walk' && off.t >= 0.45) {
        q.yaw = off.x > 0 ? -1.15 : 1.15;
        stroll(q, s.step);
    } else if (off.mode === 'walk') {
        q.headZ = sin(t * 14) * 0.08; // shakes its head
    } else {
        (act[does] || act.hello)(q, t, s);
        if (s.jump) { hands(q, does === 'rain' ? null : [0.24, 1.08, 0.04, 1, 0, 0], does === 'rain' ? null : [-0.24, 1.08, 0.04, -1, 0, 0]); q.kl += 0.5; q.kr += 0.5; q.tl -= 0.25; q.tr -= 0.25; }
    }
    q.bend += s.squash;
    q.chestX += sin(t * 1.9) * 0.008;

    // ---- Looks at the pointer
    if (mouse.on && off.mode !== 'walk') {
        const [ux, uy] = [clamp((mouse.x - x) / (V * 0.7), -1, 1), clamp((mouse.y - (feet - tall * 0.86)) / (V * 0.7), -1, 1)];
        gazeX += (ux - gazeX) * (1 - Math.exp(-dt * 7));
        gazeY += (uy - gazeY) * (1 - Math.exp(-dt * 7));
        q.headY = mix(q.headY, clamp(gazeX * 0.95 - q.yaw, -0.85, 0.85), q.look);
        q.headX = mix(q.headX, clamp(gazeY * 0.45, -0.4, 0.4), q.look);
    }
    const rate = calm.matches ? 1 : 1 - Math.exp(-dt * (off.mode === 'held' ? 16 : 11));
    for (const k in q) now[k] += (q[k] - now[k]) * rate;
    if (does === 'float' && !moving) now.roll = q.roll + (now.roll - q.roll) * 0.9; // a whole turn stays a whole turn
    apply(now);

    blink -= dt;
    if (blink < -0.13) blink = 2 + Math.random() * 3.4;
    const open = blink < 0 && !calm.matches ? 0.12 : 1;
    eyes.forEach((eye) => {
        eye.scale.y += (open - eye.scale.y) * 0.6;
        eye.position.set(eye.userData.x + clamp(gazeX * 0.6 - now.yaw - now.headY, -0.5, 0.5) * 0.008, 0.1275 - clamp(gazeY - now.headX, -1, 1) * 0.003, 0.1145);
    });

    // ---- What it holds
    for (const name in props) {
        const it = props[name];
        const to = s.holds[name];
        const k = it.scale.x + ((to ? 1 : 0) - it.scale.x) * (calm.matches ? 1 : 1 - Math.exp(-dt * 12));
        it.visible = k > 0.03;
        it.scale.setScalar(Math.max(0.001, k));
        if (!to) continue;
        const left = name === 'cardL';
        const [hx, hy, hz] = left ? [now.lx, now.ly, now.lz] : [now.rx, now.ry, now.rz];
        it.position.set(hx + to[0], hy + to[1] - 0.56, hz + to[2] + 0.01);
        it.rotation.set(to[3], 0, 0);
        if (name === 'phone') it.rotation.set(mix(-0.75, 0, now.turned), mix(PI, 0, now.turned), 0, 'YXZ');
        if (name === 'umbrella') it.rotation.set(-0.06, ease(s.twirl) * PI * 4, -0.13, 'ZXY');
        if (name === 'laptop') it.position.x = 0;
    }
    const space = does === 'float' && f < 0.35 || (moving && b.does === 'float' && f > 0.6);
    const hs = helmet.scale.x + ((space ? 1 : 0.001) - helmet.scale.x) * (1 - Math.exp(-dt * 10));
    helmet.scale.setScalar(hs);
    helmet.visible = hs > 0.05;

    // ---- On the page
    camera.zoom = (tall * SPACE) / size;
    camera.updateProjectionMatrix();
    const air = moving ? 1 : Math.max(0, (hop - off.y) / tall);
    shadow.position.y = -air * TALL;
    shadow.material.opacity = clamp(now.shade * (1 - air * 1.6));
    canvas.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(feet - (MID / TALL) * tall - size / 2).toFixed(1)}px)`;
    const low = does === 'sit' && !airborne ? 0.36 : 0; // it sits lower than it stands
    hit.style.transform = `translate(${(x - tall * 0.17).toFixed(1)}px, ${(feet - tall * (1 - low)).toFixed(1)}px)`;
    hit.style.width = `${(tall * 0.34).toFixed(0)}px`;
    hit.style.height = `${(tall * (does === 'sit' ? 0.86 : 1)).toFixed(0)}px`;
    renderer.render(scene, camera);
};

measure();
addEventListener('resize', measure);
document.addEventListener('ws:language', () => requestAnimationFrame(measure));
new ResizeObserver(measure).observe(document.body);
requestAnimationFrame(frame);
