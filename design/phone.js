// Models the phone of elective-guide.html in Three.js and renders its body: glass, metal and the shadow on the paper. Where the screen is there is a
// hole, so on the page the real screen lies behind the picture and the glass covers its edge. Everything grows out of one line, the outline of the
// screen: the black edge and the metal are that line moved outwards by the same distance all around, so they are equally wide at the sides and corners.
// To render it again:  npm i three@0.170 --no-save && node design/phone.js   (needs Playwright; writes images/elective-guide/phone.webp)
const [TILT, TURN] = [3, -20]; // rotateX and rotateY in degrees, the same as .plane in elective-guide.css
const OUT = process.env.OUT || `${__dirname}/../images/elective-guide/phone.webp`;

const scene = `<!DOCTYPE html><meta charset="utf-8"><style>html, body { margin: 0; background: transparent; }</style>
<script type="importmap">{ "imports": { "three": "/three/build/three.module.js" } }</script>
<script type="module">
import * as T from 'three';
// One unit is one px of a phone that is 300 wide. The screen has the shape of the screenshots, 440 by 956
const W = 300, RIM = 9, SW = W - 2 * RIM, SH = (SW * 956) / 440, H = SH + 2 * RIM, D = 31, FAR = W * 20, ROUND = (SW * 62) / 440, VIEW = [640, 900];
const paint = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
paint.setPixelRatio(6); paint.setSize(...VIEW); paint.setClearColor(0, 0); paint.toneMapping = T.ACESFilmicToneMapping; paint.toneMappingExposure = 1.02;
const all = new T.Scene(), eye = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(VIEW[1] / 2 / FAR)), VIEW[0] / VIEW[1], 100, 20000);
eye.position.z = FAR; // far away, like a long lens: both sides of the phone look the same

// Light: a studio with long soft lamps and dark walls between them, so the metal gets bands
const room = new T.Scene();
room.background = new T.Color(0x8f8a83);
const wall = (w, h, x, y, z, v) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(v, v * 0.985, v * 0.955), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
[[7, 16, 16, 3, 5, 7], [3, 18, 14, -1, -8, 2.4], [16, 5, 0, 15, 5, 7], [5, 16, -16, 2, 6, 4], [16, 5, 0, -15, 6, 1.5], [3, 9, 9, 0, 15, 3], [5, 18, 17, 0, -2.5, 0.05], [3, 18, -16, 0, -5, 0.05], [18, 3, 0, -16, 0, 0.05]].forEach((at) => wall(...at));
all.environment = new T.PMREMGenerator(paint).fromScene(room, 0.025).texture;

// The outline of the screen, with corners that begin softly like those of the real thing
const CORNER = [[[1.52866, 0]], [[1.08849, 0], [0.86841, 0], [0.66993, 0.0655]], [[0.65, 0.0701], [0.65, 0.0701], [0.63149, 0.07491]], [[0.37282, 0.16906], [0.16906, 0.37282], [0.07491, 0.63149]], [[0, 0.86841], [0, 1.08849], [0, 1.52866]]];
const corner = CORNER.flatMap((c, i) => { if (!i) return c; const a = CORNER[i - 1].at(-1), n = i === 2 ? 2 : 26; return Array.from({ length: n }, (_, k) => { const t = (k + 1) / n, u = 1 - t; return [0, 1].map((j) => u ** 3 * a[j] + 3 * u * u * t * c[0][j] + 3 * u * t * t * c[1][j] + t ** 3 * c[2][j]); }); }).map(([x, y]) => [x * ROUND, y * ROUND]);
const x = SW / 2, y = SH / 2, mirrored = [...corner].reverse();
const line = [...corner.map(([a, b]) => [x - a, y - b]), ...mirrored.map(([a, b]) => [x - a, b - y]), ...corner.map(([a, b]) => [a - x, b - y]), ...mirrored.map(([a, b]) => [a - x, y - b])]; // clockwise from the top right
const N = line.length, normal = line.map((_, i) => { const a = line[(i + N - 1) % N], b = line[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; });
const wider = (by) => line.map(([px, py], i) => [px + normal[i][0] * by, py + normal[i][1] * by]);

const phone = new T.Group(), flip = new T.Matrix4().makeScale(1, -1, 1), rad = T.MathUtils.degToRad; // turned like in CSS, where y points down
phone.matrixAutoUpdate = false;
phone.matrix.copy(flip).multiply(new T.Matrix4().makeRotationX(rad(${TILT}))).multiply(new T.Matrix4().makeRotationY(rad(${TURN}))).multiply(flip);
all.add(phone);
// A skin over outlines: [how much wider than the screen, how deep]
const skin = (profile, material) => {
    const rings = profile.map(([by]) => wider(by)), at = [], index = [];
    rings.forEach((ring, k) => ring.forEach(([px, py]) => at.push(px, py, profile[k][1])));
    for (let k = 1; k < rings.length; k++) for (let i = 0; i < N; i++) { const a = (k - 1) * N + i, b = (k - 1) * N + ((i + 1) % N), c = k * N + i, d = k * N + ((i + 1) % N); index.push(a, b, c, b, d, c); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setIndex(index); g.computeVertexNormals();
    phone.add(new T.Mesh(g, material));
};
const METAL = 0xb4afa7, metal = new T.MeshPhysicalMaterial({ color: METAL, metalness: 1, roughness: 0.25, side: T.DoubleSide });
const black = new T.MeshPhysicalMaterial({ color: 0x030304, metalness: 0, roughness: 0.32, clearcoat: 0.3, clearcoatRoughness: 0.15, envMapIntensity: 0.1, side: T.DoubleSide });
const GLASS = 5.6, bend = 3.4, turn = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * Math.PI / 2));
skin([[-0.01, 0], [GLASS - 0.5, 0], ...turn(5, (a) => [GLASS - 0.5 + 0.5 * Math.sin(a), -0.5 + 0.5 * Math.cos(a)]), [GLASS, -1.2]], black);
skin([[GLASS, -0.55], ...turn(14, (a) => [GLASS + (RIM - GLASS) * Math.sin(a), -0.55 - bend + bend * Math.cos(a)]), [RIM, -D / 2], ...turn(14, (a) => [GLASS + (RIM - GLASS) * Math.cos(a), -D + 0.55 + bend - bend * Math.sin(a)])], metal);
const shape = new T.Shape(line.map(([a, b]) => new T.Vector2(a, b))), hole = new T.Mesh(new T.ShapeGeometry(shape), new T.MeshBasicMaterial({ color: 0, opacity: 0, transparent: true, blending: T.NoBlending }));
hole.renderOrder = 9; phone.add(hole);
const back = new T.Mesh(new T.ShapeGeometry(new T.Shape(wider(GLASS).map(([a, b]) => new T.Vector2(a, b)))), new T.MeshBasicMaterial({ color: 0x111111, side: T.DoubleSide })); back.position.z = -D + 0.6; phone.add(back);
// The buttons: rounded bars half in the metal, with a dark gap around them
const gap = new T.MeshBasicMaterial({ color: 0x3a3630 });
const button = (side, up, h) => [[4.3, h + 1.6, 0.1, gap], [3.6, h, 0.46, metal]].forEach(([r, long, out, material]) => { const m = new T.Mesh(new T.CapsuleGeometry(r, long - 2 * r, 8, 20), material); m.scale.set(out, 1, 1); m.position.set(side * (W / 2 + 0.05), up * H, -D / 2); phone.add(m); });
button(1, 0.165, 72); button(-1, 0.3, 24); button(-1, 0.215, 44); button(-1, 0.13, 44);
// And the lines of the antennas, flush with the metal
const band = new T.MeshPhysicalMaterial({ color: 0x6f6a62, metalness: 0.2, roughness: 0.7, envMapIntensity: 0.55 });
[[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sy]) => { const m = new T.Mesh(new T.BoxGeometry(0.16, 2.6, D - 8.4), band); m.position.set(sx * (W / 2 + 0.01), sy * (H / 2 - 66), -D / 2); phone.add(m); });
all.updateMatrixWorld(true); eye.updateMatrixWorld(true);
paint.render(all, eye);

// The shadow behind it, and then the phone on top
const S = 2.4, c = Object.assign(document.createElement('canvas'), { width: VIEW[0] * S, height: VIEW[1] * S }), g = c.getContext('2d');
const trace = (points, z, dx = 0, dy = 0) => { g.beginPath(); points.forEach(([a, b], i) => { const v = new T.Vector3(a, b, z).applyMatrix4(phone.matrix).project(eye); g[i ? 'lineTo' : 'moveTo'](((v.x + 1) / 2) * VIEW[0] * S + dx * S, ((1 - v.y) / 2) * VIEW[1] * S + dy * S); }); g.closePath(); };
[[34, 30, 26, 0.2], [16, 13, 11, 0.24], [5, 5, 4, 0.2]].forEach(([dx, dy, blur, a]) => { g.filter = \`blur(\${blur * S}px)\`; g.fillStyle = \`rgba(66, 46, 26, \${a})\`; trace(wider(RIM), -D, dx, dy); g.fill(); });
g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; trace(wider(2), 0); g.fill();
g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'high'; g.drawImage(paint.domElement, 0, 0, c.width, c.height);
window.picture = c.toDataURL('image/webp', 0.86);
</script>`;

(async () => {
    const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
    const three = path.join(path.dirname(require.resolve('three')), '..');
    const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage(); page.on('pageerror', (e) => console.log(e.message)); page.on('console', (m) => m.type() === 'error' && console.log(m.text()));
    await page.route('http://phone/**', (route) => {
        const file = new URL(route.request().url()).pathname;
        if (file.startsWith('/three/')) route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(three, file.slice(7))) });
        else route.fulfill({ contentType: 'text/html', body: scene });
    });
    await page.goto('http://phone/');
    await page.waitForFunction(() => window.picture, null, { timeout: 60000 });
    fs.writeFileSync(OUT, Buffer.from((await page.evaluate(() => window.picture)).split(',')[1], 'base64'));
    console.log(OUT, fs.statSync(OUT).size);
    await browser.close();
})();
