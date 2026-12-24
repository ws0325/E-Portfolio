// The small 3D figure on the home page. It stands in front of the works with its back to the visitor, like someone in a
// gallery: it walks in from the right when a work arrives, looks at it, and leaves with it. Its face is never shown, and
// the model has none (see README). The places where it stands are the .stand elements in index.html: the bottom centre of
// each is where its feet are, the height of each is how tall it is.
import { WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture, GLTFLoader, MeshoptDecoder } from './lib/three.min.js';

const TALL = 1.153; // height of the model
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

const canvas = Object.assign(document.createElement('canvas'), { className: 'me' });
canvas.setAttribute('aria-hidden', 'true');
const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
renderer.setClearColor(0, 0);

const scene = new Scene();
scene.add(new HemisphereLight('#ffffff', '#cfc9c1', 2.3));
const key = new DirectionalLight('#ffffff', 2.4);
key.position.set(-1.4, 2.4, 2.2);
const rim = new DirectionalLight('#ffffff', 1.6);
rim.position.set(2, 1.2, 1);
scene.add(key, rim);

// The picture is as high as 1.36 figures and a little less wide; the feet are 0.13 above its lower edge
const [HIGH, WIDE, FLOOR] = [1.36, 1.02, 0.13];
const camera = new PerspectiveCamera(16, WIDE / HIGH, 0.1, 30);
const far = (HIGH * TALL) / 2 / Math.tan((8 * Math.PI) / 180);
const middle = (HIGH / 2 - FLOOR) * TALL;
camera.position.set(0, middle + 0.28, far);
camera.lookAt(0, middle, 0);

const spot = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
const c = spot.getContext('2d');
const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
g.addColorStop(0, 'rgba(18,14,10,.42)');
g.addColorStop(1, 'rgba(18,14,10,0)');
c.fillStyle = g;
c.fillRect(0, 0, 128, 128);
const shadow = new Mesh(new PlaneGeometry(0.66, 0.5), new MeshBasicMaterial({ map: new CanvasTexture(spot), transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2;
scene.add(shadow);

const { scene: body } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('models/me.glb');
const bone = {};
body.traverse((o) => { o.frustumCulled = false; if (o.isBone) bone[o.name] = o; });
const hips = bone.hips.position.y;
scene.add(body);
document.body.append(canvas);

// ---- Places
let stands = [];
let [W, V] = [0, 0];
const measure = () => {
    [W, V] = [document.documentElement.clientWidth, window.innerHeight];
    const end = document.documentElement.scrollHeight - V;
    stands = Array.from(document.querySelectorAll('.stand')).filter((el) => el.offsetHeight).map((el) => {
        const r = el.getBoundingClientRect();
        const feet = r.bottom + scrollY;
        const there = Math.min(feet - V * 0.9, end - 8); // scrolled this far it has arrived
        return { x: r.left + r.width / 2, feet, tall: r.height, there, from: there - V * 0.32, wave: el.dataset.do === 'wave' };
    });
    // Every place gets its time before the next one calls
    stands.forEach((s, i) => { if (i) s.from = Math.min(Math.max(s.from, stands[i - 1].there + V * 0.25), s.there - V * 0.12); });
    at = -1;
};

// ---- Movement
let at = -1; // which stand
let x = 0; // where it is, in pixels to the right of the stand
let step = 0;
let pace = 0;
let way = 1; // 1 walks to the left, -1 to the right
let turn = 0;
const CHEEK = 0.6; // further round than this (radians, body and head together) its features would show
const look = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') [look.tx, look.ty] = [e.clientX, e.clientY]; }, { passive: true });

const pose = (time, s) => {
    const walk = clamp(pace);
    const swing = Math.sin(step);
    const breath = calm.matches ? 0 : Math.sin(time / 1100);
    const shift = calm.matches ? 0 : Math.sin(time / 3700) * (1 - walk); // weight from one leg to the other
    bone.hips.position.y = hips - Math.abs(swing) * 0.016 * walk;
    bone.hips.rotation.set(0.05 * walk, 0, shift * 0.012);
    bone.chest.rotation.set(0.03 * walk + breath * 0.006, -swing * 0.09 * walk, -shift * 0.02);
    [['L', 1], ['R', -1]].forEach(([side, k]) => {
        const f = swing * k;
        const lift = Math.max(0, Math.cos(step) * k); // the leg that comes forward bends its knee
        bone[`leg${side}`].rotation.set(-f * 0.42 * walk - lift * 0.16 * walk, 0, -shift * 0.012);
        bone[`shin${side}`].rotation.x = (0.08 + lift * 0.75) * walk;
        bone[`foot${side}`].rotation.x = (f > 0 ? -f * 0.16 : -f * 0.3) * walk;
        bone[`arm${side}`].rotation.set(f * 0.42 * walk, 0, -k * (0.5 + breath * 0.008));
        bone[`fore${side}`].rotation.set(-0.12 - 0.22 * walk, 0, -k * 0.1);
        bone[`hand${side}`].rotation.set(0, 0, 0);
    });
    if (s.wave) {
        const up = ease(clamp(1 - Math.abs(x) / (s.tall * 0.5))) * (1 - walk);
        const w = calm.matches ? 0 : Math.sin(time / 210) * clamp(Math.sin(time / 1900) * 3 + 1.6);
        bone.armR.rotation.z = mix(bone.armR.rotation.z, -1.5, up);
        bone.foreR.rotation.z = mix(bone.foreR.rotation.z, -0.75 + w * 0.22, up);
        bone.foreR.rotation.x = mix(bone.foreR.rotation.x, 0, up);
        bone.handR.rotation.z = up * w * 0.2;
    }
    // It looks at the work on its left, and a little to where the pointer is. Never further round than the cheek.
    const wanted = mix(0.26, 0.6 * way, walk);
    turn += (wanted - turn) * (calm.matches ? 1 : 0.08);
    body.rotation.y = Math.PI + turn;
    bone.head.rotation.y = clamp(clamp(0.16 + look.x * 0.34, -0.4, 0.42) * (1 - walk * 0.7), -CHEEK - turn, CHEEK - turn);
    bone.head.rotation.x = clamp(-0.08 + look.y * 0.16, -0.22, 0.1);
};

let shown = '';
let size = 0;
let last = 0;
const frame = (time) => {
    requestAnimationFrame(frame);
    const dt = Math.min(50, time - last);
    last = time;
    const y = scrollY;
    // The last place whose work has begun to arrive
    let n = 0;
    stands.forEach((s, i) => { if (y > s.from) n = i; });
    const s = stands[n];
    if (!s) return;
    const off = W - s.x + s.tall * 0.4;
    const goal = calm.matches ? 0 : off * (1 - ease(clamp((y - s.from) / (s.there - s.from))));
    if (n !== at) { x = at === -1 ? goal : n > at ? off : 0; at = n; pace = 0; }
    const before = x;
    const fast = (s.tall / 1000) * 1.5 * dt; // it does not run
    x += clamp((goal - x) * 0.12, -fast, fast);
    if (Math.abs(goal - x) < 0.3) x = goal;
    const moved = Math.abs(x - before) / s.tall;
    if (moved > 0.0005) way = x > before ? -1 : 1;
    step += moved * 11;
    pace += (clamp((moved / dt) * 1600) - pace) * 0.16;

    const feet = s.feet - y;
    const visible = feet > -s.tall * 0.1 && feet - s.tall * 1.15 < V && x < off - 1;
    if (shown !== visible) { shown = visible; canvas.style.visibility = visible ? 'visible' : 'hidden'; }
    if (!visible) return;
    if (size !== s.tall) {
        size = s.tall;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        renderer.setSize(Math.round(size * WIDE), Math.round(size * HIGH));
    }
    const [hx, hy] = [s.x + x, feet - s.tall * 0.88];
    if (look.tx || look.ty) {
        look.x += (clamp((hx - look.tx) / (W * 0.5), -1, 1) - look.x) * 0.06;
        look.y += (clamp((look.ty - hy) / (V * 0.5), -1, 1) - look.y) * 0.06;
    }
    canvas.style.transform = `translate(${(s.x + x - (size * WIDE) / 2).toFixed(1)}px, ${(feet - size * (HIGH - FLOOR)).toFixed(1)}px)`;
    pose(time, s);
    renderer.render(scene, camera);
};
measure();
addEventListener('resize', measure);
document.addEventListener('ws:language', () => requestAnimationFrame(measure));
new ResizeObserver(measure).observe(document.body);
requestAnimationFrame(frame);
