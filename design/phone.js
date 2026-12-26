// Renders the body of the phones in elective-guide.html: metal, glass and the shadow behind it, exactly as a browser shows a plane with the same
// perspective and turns (.phone and .plane in elective-guide.css). Its screen stays black, because on the page the real one lies there.
// To render it again:  npm i three@0.170 --no-save && node design/phone.js [lie|stand]   (needs Playwright; writes images/elective-guide/phone-<pose>.webp)
const POSES = { lie: [20, -24, 9], stand: [8, -24, 3] }; // rotateX, rotateY and rotateZ, in degrees

const scene = ([rx, ry, rz]) => `<!DOCTYPE html><meta charset="utf-8">
<style>html, body { margin: 0; height: 100%; overflow: hidden; background: transparent; } canvas { position: absolute; inset: 0; } .set { position: absolute; left: 50%; top: 50%; width: 300px; height: 630px; margin: -315px 0 0 -150px; } .set div { position: absolute; inset: 0; border-radius: 49px; }</style>
<script type="importmap">{ "imports": { "three": "/three/build/three.module.js", "three/addons/": "/three/examples/jsm/" } }</script>
<script type="module">
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const W = 300, H = W * 2.1005, D = 30, P = W * 6.7, [rx, ry, rz] = [${rx}, ${ry}, ${rz}]; // one unit is one px: the phone is 300 wide and 30 deep
const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.setPixelRatio(devicePixelRatio); R.setSize(innerWidth, innerHeight); R.setClearColor(0, 0); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
document.body.append(R.domElement);
const all = new T.Scene(), eye = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(innerHeight / 2 / P)), innerWidth / innerHeight, 10, 8000);
eye.position.z = P;

// Light: a bright studio with long soft lamps and a few dark walls, so the metal gets bands
const room = new T.Scene();
room.background = new T.Color(0xb9b2a8);
const wall = (w, h, x, y, z, color) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
[[6, 14, 16, 4, 6, 9], [3, 16, 14, -2, -7, 3], [14, 5, 0, 15, 4, 8], [5, 14, -16, 3, 5, 5], [16, 5, 0, -15, 6, 1.6], [3, 10, 12, 0, 14, 4]].forEach(([w, h, x, y, z, v]) => wall(w, h, x, y, z, new T.Color(v, v * 0.985, v * 0.95)));
[[5, 18, 17, 0, -3], [3, 18, -16, 0, -5], [18, 3, 0, -16, 0]].forEach((at) => wall(...at, new T.Color(0x37322c)));
all.environment = new T.PMREMGenerator(R).fromScene(room, 0.03).texture;

// The phone turns like in CSS, where y points down
const phone = new T.Group(), flip = new T.Matrix4().makeScale(1, -1, 1), rad = T.MathUtils.degToRad;
phone.matrixAutoUpdate = false;
phone.matrix.copy(flip).multiply(new T.Matrix4().makeRotationX(rad(rx))).multiply(new T.Matrix4().makeRotationY(rad(ry))).multiply(new T.Matrix4().makeRotationZ(rad(rz))).multiply(flip);
all.add(phone);
const add = (geometry, material, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geometry, material); m.position.set(x, y, z); phone.add(m); };
const outline = (w, h, r) => { // the corners of a phone are not quite circles
    const s = new T.Shape(), x = w / 2, y = h / 2, k = r * 1.28, c = k * 0.36;
    s.moveTo(-x + k, -y);
    s.lineTo(x - k, -y); s.bezierCurveTo(x - c, -y, x, -y + c, x, -y + k);
    s.lineTo(x, y - k); s.bezierCurveTo(x, y - c, x - c, y, x - k, y);
    s.lineTo(-x + k, y); s.bezierCurveTo(-x + c, y, -x, y - c, -x, y - k);
    s.lineTo(-x, -y + k); s.bezierCurveTo(-x, -y + c, -x + c, -y, -x + k, -y);
    return s;
};
const EDGE = 5.2, metal = new T.MeshPhysicalMaterial({ color: 0xb7afa3, metalness: 1, roughness: 0.24 }), band = new T.MeshPhysicalMaterial({ color: 0x8d867b, metalness: 0.5, roughness: 0.5 });
const black = new T.MeshPhysicalMaterial({ color: 0x020203, metalness: 0, roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.12, envMapIntensity: 0.12 });
add(new T.ExtrudeGeometry(outline(W - 2 * EDGE, H - 2 * EDGE, W * 0.163 - EDGE), { depth: D - 2 * EDGE, bevelEnabled: true, bevelThickness: EDGE, bevelSize: EDGE, bevelSegments: 10, curveSegments: 40 }), metal, 0, 0, -D + EDGE);
add(new T.ExtrudeGeometry(outline(W - 5.2, H - 5.2, W * 0.163 - 2.4), { depth: 0.5, bevelEnabled: true, bevelThickness: 0.9, bevelSize: 0.9, bevelSegments: 5, curveSegments: 40 }), black, 0, 0, -0.9);
[[1, 0.16, 74], [-1, 0.305, 24], [-1, 0.215, 45], [-1, 0.125, 45]].forEach(([side, y, h]) => add(new RoundedBoxGeometry(4.4, h, D * 0.3, 6, 2.1), metal, side * (W / 2 + 0.6), H * y, -D / 2)); // the buttons
[[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, y]) => add(new T.BoxGeometry(1.2, 3.4, D - 2.2 * EDGE), band, (x * W) / 2, y * (H / 2 - 66), -D / 2)); // and the lines of the antennas

// Its shadow on the paper: two soft planes behind it
const set = Object.assign(document.createElement('div'), { className: 'set' });
set.style.perspective = P + 'px';
[[-D * 1.6, 30, 40, 24, 0.3], [-D * 1.1, 8, 14, 9, 0.34]].forEach(([z, x, y, blur, a]) => {
    const el = document.createElement('div');
    el.style.cssText = \`background: rgba(66, 46, 26, \${a}); filter: blur(\${blur}px); transform: rotateX(\${rx}deg) rotateY(\${ry}deg) rotateZ(\${rz}deg) translateZ(\${z}px) translate(\${x}px, \${y}px)\`;
    set.append(el);
});
document.body.prepend(set);
R.render(all, eye);
window.ready = true;
</script>`;

(async () => {
    const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
    const three = path.join(path.dirname(require.resolve('three')), '..');
    const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage({ viewport: { width: 640, height: 900 }, deviceScaleFactor: 2.4 }); // room for the shadow
    for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(POSES)) {
        await page.unrouteAll();
        await page.route('http://phone/**', (route) => {
            const file = new URL(route.request().url()).pathname;
            if (file.startsWith('/three/')) route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(three, file.slice(7))) });
            else route.fulfill({ contentType: 'text/html', body: scene(POSES[name]) });
        });
        await page.goto('http://phone/');
        await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
        const webp = await page.evaluate(async (png) => { // the browser is also the webp encoder
            const img = await createImageBitmap(await (await fetch(png)).blob());
            const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
            c.getContext('2d').drawImage(img, 0, 0);
            return c.toDataURL('image/webp', 0.8);
        }, `data:image/png;base64,${(await page.screenshot({ omitBackground: true })).toString('base64')}`);
        fs.writeFileSync(`${__dirname}/../images/elective-guide/phone-${name}.webp`, Buffer.from(webp.split(',')[1], 'base64'));
    }
    await browser.close();
})();
