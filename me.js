// The small 3D figure of the game (fall.html): the model, its poses and the things it can hold. fall.js decides what it
// does and where. Hands are given as places and the elbows find themselves, so that a pose is only a few numbers; the
// pose that is shown always glides towards the one that is wanted.
import { Group, Mesh, BoxGeometry, SphereGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, MeshBasicMaterial, MeshStandardMaterial, DoubleSide, Vector3, Quaternion, GLTFLoader, MeshoptDecoder } from './lib/three.min.js';

const { sin, cos, abs, PI } = Math;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const MID = 0.58; // the middle of the body; it is 1.153 tall

// Every pose starts from this one. l and r are the wrists (x, y, z in the standing body), lp and rp where the elbows
// point; tl, tr are the thighs and kl, kr the knees; pivot is the height the whole body turns round.
export const stand = () => ({ yaw: 0, pitch: 0, roll: 0, up: 0, bend: 0, hipZ: 0, chestX: 0, chestY: 0, chestZ: 0, headX: 0, headY: 0, headZ: 0,
    lx: 0.17, ly: 0.47, lz: 0.03, lpx: 0.4, lpy: 0, lpz: -1, rx: -0.17, ry: 0.47, rz: 0.03, rpx: -0.4, rpy: 0, rpz: -1,
    tl: 0, kl: 0, tr: 0, kr: 0, wide: 0, pivot: MID, feet: 1, look: 1 });
export const hands = (q, l, r) => {
    if (l) [q.lx, q.ly, q.lz, q.lpx = q.lpx, q.lpy = q.lpy, q.lpz = q.lpz] = l;
    if (r) [q.rx, q.ry, q.rz, q.rpx = q.rpx, q.rpy = q.rpy, q.rpz = q.rpz] = r;
};
const wave = (q, t) => {
    const w = clamp(sin(t * 0.9) * 3 + 2.2) * sin(t * 7.5);
    hands(q, null, [-0.27 + w * 0.045, 1 - abs(w) * 0.008, 0.07, -1, -0.5, 0]);
    q.headZ = 0.07;
};
export const poses = {
    sit(t, bored = 0, waves = 0) { // bored: he hangs his head and hardly moves his legs (0 to 1)
        const swing = sin(t * 2.1) * 0.28 * (1 - bored * 0.85);
        const q = Object.assign(stand(), { yaw: 0.12, up: -0.4, tl: -1.42, tr: -1.42, kl: 1.3 + swing, kr: 1.3 - swing, wide: 0.07, chestX: -0.06 + bored * 0.16, headX: bored * 0.42, headZ: bored * 0.1, look: 1 - bored, feet: 0 });
        hands(q, [0.2, 0.5, -0.06], [-0.2, 0.5, -0.06]);
        if (waves) wave(q, t);
        return q;
    },
    fall(t) {
        const q = Object.assign(stand(), { feet: 0, tl: -0.55 + sin(t * 8) * 0.25, tr: -0.25 - sin(t * 8) * 0.25, kl: 0.85, kr: 0.6, headX: 0.16, wide: 0.06 });
        hands(q, [0.29 + sin(t * 13) * 0.02, 0.98 + sin(t * 11) * 0.04, 0.03, 0.6, -1, -0.3], [-0.29 + sin(t * 12) * 0.02, 0.98 - sin(t * 11) * 0.04, 0.03, -0.6, -1, -0.3]);
        return q;
    },
    float(t) {
        const q = Object.assign(stand(), { feet: 0, yaw: sin(t * 0.5) * 0.35, roll: sin(t * 0.6) * 0.16, pitch: sin(t * 0.43) * 0.14, tl: -0.5 + sin(t * 0.9) * 0.16, tr: -0.2 - sin(t * 0.8) * 0.16, kl: 0.75, kr: 0.55 + sin(t * 0.7) * 0.15, wide: 0.12 });
        hands(q, [0.33, 0.83 + sin(t * 0.9) * 0.05, 0.08, 0.3, -1, -0.3], [-0.34, 0.76 + sin(t * 0.8 + 1) * 0.05, 0.1, -0.3, -1, -0.3]);
        return q;
    },
    glide(t) {
        const q = Object.assign(stand(), { feet: 0, yaw: 0.1, roll: sin(t * 1.7) * 0.08, pivot: 1.2, tl: -0.35 + sin(t * 1.4) * 0.08, tr: -0.12 - sin(t * 1.4) * 0.08, kl: 0.6, kr: 0.35 });
        hands(q, [0.26, 0.7, 0.08], [-0.17, 1.02, 0.06, -1, 0, 0]);
        return q;
    },
    hello(t) {
        const q = Object.assign(stand(), { yaw: -0.1, hipZ: 0.02 });
        wave(q, t);
        return q;
    },
    cheer(t) {
        const q = Object.assign(stand(), { kl: 0.3, kr: 0.3, tl: -0.15, tr: -0.15 });
        hands(q, [0.24, 1.08 + sin(t * 14) * 0.02, 0.04, 1, 0, 0], [-0.24, 1.08 - sin(t * 14) * 0.02, 0.04, -1, 0, 0]);
        return q;
    },
};

export const createMe = async () => {
    const { scene: body } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('models/me.glb');
    const root = new Group();
    root.add(body);
    const bone = {};
    body.traverse((o) => { o.frustumCulled = false; if (o.isBone) bone[o.name] = o; });
    const hips = bone.hips.position.y;
    const paint = (color, more) => new MeshStandardMaterial({ color, roughness: 0.6, ...more });

    // ---- Eyes that blink and look
    const eyes = [-1, 1].map((k) => {
        const eye = new Group();
        const ball = new Mesh(new SphereGeometry(1, 20, 14), paint('#1d1410', { roughness: 0.25 }));
        ball.scale.set(0.0118, 0.0152, 0.005);
        const glint = new Mesh(new SphereGeometry(0.0034, 10, 8), new MeshBasicMaterial({ color: '#fff' }));
        glint.position.set(-0.0036, 0.0055, 0.0042);
        eye.add(ball, glint);
        eye.rotation.y = 0.24 * k;
        bone.head.add(eye);
        return [eye, 0.0375 * k];
    });

    // ---- Umbrella and helmet: they grow when they are wanted
    const umbrella = new Group();
    const roof = new Mesh(new ConeGeometry(0.42, 0.17, 8, 1, true), paint('#ff8552', { side: DoubleSide, flatShading: true }));
    const pole = new Mesh(new CylinderGeometry(0.007, 0.007, 0.72, 8), paint('#d8d4ce'));
    pole.position.y = -0.22;
    umbrella.add(roof, pole);
    umbrella.rotation.set(-0.06, 0, -0.13);
    bone.chest.add(umbrella);
    const helmet = new Group();
    const glass = new Mesh(new SphereGeometry(0.205, 32, 24), new MeshStandardMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false }));
    const shine = new Mesh(new SphereGeometry(0.2, 24, 16, 3.5, 0.55, 0.75, 0.6), new MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.5, depthWrite: false }));
    const ring = new Mesh(new TorusGeometry(0.125, 0.02, 12, 36), paint('#f4f4f6'));
    ring.rotation.x = PI / 2;
    ring.position.y = -0.165;
    helmet.add(glass, shine, ring);
    helmet.position.set(0, 0.145, 0.02);
    bone.head.add(helmet);
    const worn = { umbrella: [umbrella, 0], helmet: [helmet, 0] };

    // ---- Skeleton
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

    const now = stand();
    let blink = 2;
    // q: the wanted pose; look: where the pointer is, seen from the head (-1 to 1); wears: 'umbrella', 'helmet' or nothing
    const show = (q, dt, { look = [0, 0], wears = '', speed = 11 } = {}) => {
        q.headY += clamp(look[0] * 0.95 - q.yaw, -0.85, 0.85) * q.look;
        q.headX += clamp(look[1] * 0.45, -0.4, 0.4) * q.look;
        const rate = 1 - Math.exp(-dt * speed);
        for (const k in q) now[k] += (q[k] - now[k]) * rate;
        bone.hips.position.y = hips + now.up - 0.365 * (1 - cos(now.bend));
        bone.hips.rotation.set(0, 0, now.hipZ);
        bone.chest.rotation.set(now.chestX + now.bend * 0.3, now.chestY, now.chestZ);
        bone.head.rotation.set(now.headX, now.headY, now.headZ, 'YXZ');
        bone.legL.rotation.set(now.tl - now.bend, 0, now.wide - now.hipZ);
        bone.legR.rotation.set(now.tr - now.bend, 0, -now.wide - now.hipZ);
        bone.shinL.rotation.x = now.kl + now.bend * 2;
        bone.shinR.rotation.x = now.kr + now.bend * 2;
        bone.footL.rotation.x = clamp(-(now.tl + now.kl), -0.4, 0.3) * now.feet - now.bend;
        bone.footR.rotation.x = clamp(-(now.tr + now.kr), -0.4, 0.3) * now.feet - now.bend;
        arms.forEach((a) => reach(a, now));
        body.rotation.set(now.pitch, now.yaw, now.roll, 'ZXY');
        d.set(0, now.pivot, 0).applyEuler(body.rotation);
        body.position.set(-d.x, now.pivot - d.y, -d.z);

        blink -= dt;
        if (blink < -0.13) blink = 2 + Math.random() * 3.4;
        eyes.forEach(([eye, side]) => {
            eye.scale.y += ((blink < 0 ? 0.12 : 1) - eye.scale.y) * 0.6;
            eye.position.set(side + clamp(look[0] * 0.6 - now.yaw - now.headY, -0.5, 0.5) * 0.008, 0.1275 - clamp(look[1] - now.headX, -1, 1) * 0.003, 0.1145);
        });
        for (const name in worn) {
            const w = worn[name];
            w[1] += ((name === wears ? 1 : 0) - w[1]) * (1 - Math.exp(-dt * 11));
            w[0].visible = w[1] > 0.03;
            w[0].scale.setScalar(Math.max(0.001, w[1]));
        }
        umbrella.position.set(now.rx + 0.07, now.ry + 0.42 - 0.56, now.rz - 0.01);
    };
    return { root, show, now };
};
