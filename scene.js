// The world behind every page: a planet seen from orbit, and the glass in front of it.
//
// Drawn with WebGL in two passes. Pass 1 paints space (planet, sun, stars) into a texture. Pass 2 puts
// that texture on screen and, wherever the page has a .glass element, bends, splits and blurs it.
// The page itself only lays the elements out; this file reads their boxes on every frame.
//
// The camera has one shot per [data-shot] section and glides between them as you scroll.
// window.Orbit.onFrame(fn) runs fn(time) just before each frame is drawn, so boxes that home.js
// moves and the glass drawn behind them never drift apart.
window.Orbit = (() => {
    const canvas = document.createElement('canvas');
    canvas.id = 'orbit';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hooks = [];
    const ripples = []; // clicks send a ring through space

    // One shot per section: planet centre x, y and radius (the screen is 2 units high, 0 in the middle),
    // direction of the sun x, y, z (z < 0: behind the planet), sun brightness, planet rotation.
    // `wide` is for landscape windows, `tall` for phones held upright.
    const SHOTS = {
        hero: { wide: [0.25, -2.92, 2.6, 0.41, 0.91, -0.45, 1, 0], tall: [0.12, -2.8, 2.6, 0.05, 1, -0.5, 1, 0] },
        about: { wide: [-2.3, -1.75, 2.2, 0.8, 0.6, -0.9, 0.7, 0.25], tall: [-1.6, -2.3, 1.9, 0.6, 0.8, -0.9, 0.6, 0.25] },
        skills: { wide: [1.55, -0.05, 1.12, -0.75, 0.55, 0.3, 0, 0.7], tall: [0.75, -0.1, 0.72, -0.75, 0.55, 0.3, 0, 0.7] },
        works: { wide: [0, -3.93, 3.1, -0.42, 0.9, -1, 0.7, 1.1], tall: [0, -4.08, 3.1, -0.1, 1, -1, 0.6, 1.1] },
        blog: { wide: [0.98, 0.02, 0.6, -0.7, 0.5, 0.55, 0, 1.9], tall: [0.2, 0.52, 0.3, -0.7, 0.5, 0.55, 0, 1.9] },
        contact: { wide: [0.98, 0.04, 0.46, 0, 0, -1, 1, 2.3], tall: [0.27, 0.7, 0.13, 0, 0, -1, 1, 2.3] },
        page: { wide: [0.5, -3.55, 2.9, 0.5, 0.86, -1, 0.55, 0.5], tall: [0.1, -3.5, 2.9, 0.1, 1, -1, 0.5, 0.5] }
    };

    const VERTEX = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0, 1); }`;

    const SPACE = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 uRes;
uniform vec3 uPlanet;   // centre x, y, radius
uniform vec4 uSun;      // direction, brightness
uniform float uSpin, uTime, uSpeed;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + 1.), f.x), f.y), f.z);
}
float fbm(vec3 p, int n) { float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = p * 2.07 + 3.1; a *= .5; } return s; }

vec3 ground(vec3 n, vec3 sun) {
  float c = cos(uSpin), s = sin(uSpin);
  vec3 g = vec3(c * n.x + s * n.z, n.y, -s * n.x + c * n.z);
  g.yz = mat2(.92, .39, -.39, .92) * g.yz;
  float land = smoothstep(.47, .56, fbm(g * 2.3 + 7., 6));
  float cloud = smoothstep(.46, .78, fbm(g * 3.4 + fbm(g * 5. + uTime * .004, 3) * 1.3 + 2., 6));
  float day = smoothstep(-.12, .55, dot(n, sun));
  vec3 col = mix(vec3(.015, .07, .14), vec3(.10, .13, .13), land) * (.05 + day * 1.1);
  float town = pow(noise(g * 95.), 7.) * smoothstep(.42, .7, noise(g * 13.)) * land;
  col += vec3(1., .84, .6) * town * 5. * (1. - smoothstep(.0, .25, day)) * (1. - cloud * .7);
  col = mix(col, vec3(.72, .84, .93) * (.03 + day), cloud * .85);
  col += vec3(.9, .97, 1.) * pow(max(dot(reflect(-sun, n), vec3(0, 0, 1)), 0.), 24.) * (1. - land) * (1. - cloud) * day * .4;
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2. - uRes) / uRes.y;
  vec2 q = uv - uPlanet.xy;
  float R = uPlanet.z, len = length(q), d = len - R;
  vec2 dir = q / max(len, 1e-4);
  vec3 sun = normalize(uSun.xyz);
  float behind = smoothstep(.1, -.2, sun.z);
  float eclipse = 1. - smoothstep(.0, .6, length(uSun.xy));       // sun exactly behind the planet
  float px = 2. / uRes.y;

  // Stars, stretched into short streaks while the page is moving
  vec3 col = vec3(.006, .012, .022);
  for (int k = 0; k < 2; k++) {
    vec2 g = (uv - uPlanet.xy * (k == 0 ? .05 : .025)) * (k == 0 ? 24. : 46.);
    vec2 i = floor(g); float r = hash(i + float(k) * 31.), r2 = hash(i + 7.7);
    vec2 o = fract(g) - .3 - .4 * vec2(r2, hash(i + 2.2));
    o.y /= 1. + uSpeed * 5.;
    col += smoothstep(.055, 0., length(o)) * step(.72, r) * (.25 + .75 * r2) * vec3(.8, .92, 1.);
  }
  col += vec3(.05, .09, .14) * pow(fbm(vec3(uv * 1.4 - uPlanet.xy * .06, 4.), 5), 3.) * 1.6;

  float facing = mix(pow(max(dot(dir, normalize(uSun.xy + 1e-4)), 0.), 20. * behind + 1.2), 1., eclipse);
  float glow = uSun.w * behind;
  // The sun sits on the edge of the planet, or right behind it
  vec2 toSun = uv - (uPlanet.xy + uSun.xy * R * 1.004);
  float sd = length(toSun);
  vec3 light = vec3(1., .97, .9) * .0022 / (sd * sd + .0012) + vec3(.5, .75, .95) * .07 / (sd + .12);
  light += vec3(.7, .88, 1.) * exp(-abs(toSun.y) * 70. - abs(toSun.x) * 1.6) * .22;
  col += light * glow * (1. - eclipse);
  // Corona during the eclipse, with faint rays
  float rays = .75 + .5 * noise(vec3(dir * 4., uTime * .06)) * noise(vec3(dir * 11., 3.));
  col += vec3(.75, .9, 1.) * eclipse * glow * (exp(-max(d, 0.) * 9.) * .55 + .035 / (max(d, 0.) + .05)) * rays;
  col += vec3(1., .98, .94) * eclipse * glow * .0035 / (dot(uv - uPlanet.xy - R * vec2(.72, .69), uv - uPlanet.xy - R * vec2(.72, .69)) + .0016);

  if (d < px) {
    vec3 n = vec3(q / R, sqrt(max(0., 1. - len * len / (R * R))));
    vec3 surface = ground(n, sun);
    float haze = pow(1. - n.z, 3.);
    float day = smoothstep(-.25, .5, dot(n, sun));
    surface += vec3(.16, .42, .66) * haze * (.12 + day * 1.1 * (1. - behind) + facing * glow * 1.5);
    surface += light * glow * (1. - eclipse) * exp(d * 9.) * .7;
    col = mix(col, surface, smoothstep(px, -px, d));
  }
  // Air along the edge
  float air = d > 0. ? exp(-d * 20. / sqrt(R / 2.6)) : exp(d * 70.);
  float sideLit = smoothstep(-.4, .8, dot(vec3(dir, 0.), sun)) * (1. - behind);
  col += mix(vec3(.10, .34, .55), vec3(.75, .93, 1.), facing * behind) * air * (.14 + facing * glow * 1.5 + sideLit * .75);

  col = pow(1. - exp(-col * 1.5), vec3(.82));
  color = vec4(col + (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .012, 1);
}`;

    const GLASS = `#version 300 es
precision highp float;
out vec4 color;
uniform sampler2D uTex;
uniform vec2 uRes, uMouse;
uniform float uDpr;
uniform int uCount;
uniform vec4 uBox[10];     // left, top, width, height
uniform float uRadius[10];
uniform vec3 uRipple[4];   // x, y, age in seconds

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// Distance to a rounded box, and the direction of its nearest edge
float box(vec2 p, vec2 b, float r, out vec2 n) {
  vec2 q = abs(p) - b + r, s = vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.);
  n = q.x > 0. && q.y > 0. ? normalize(q) * s : q.x > q.y ? vec2(s.x, 0) : vec2(0, s.y);
  return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - r;
}
vec3 at(vec2 p, float lod) { vec2 u = p / uRes; return textureLod(uTex, vec2(u.x, 1. - u.y), lod).rgb; }
vec3 frost(vec2 p, vec2 off, float split, float spread) {
  vec3 s = vec3(0); float a = hash(p) * 6.283, lod = log2(spread * .35 + 1.);
  for (int i = 0; i < 14; i++) {
    float fi = float(i), t = a + fi * 2.39996; vec2 q = p + vec2(cos(t), sin(t)) * sqrt((fi + .5) / 14.) * spread;
    s += vec3(at(q + off * (1. - split), lod).r, at(q + off, lod).g, at(q + off * (1. + split), lod).b);
  }
  return s / 14.;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 sky = p; float ring = 0.;
  for (int i = 0; i < 4; i++) {
    float age = uRipple[i].z; if (age > 1.6) continue;
    vec2 v = p - uRipple[i].xy; float l = length(v), w = (l - age * 620.) / 46., f = exp(-w * w) * pow(1. - age / 1.6, 1.5);
    sky -= v / max(l, 1.) * f * 34.; ring += f * .05;
  }
  vec3 c = at(sky, 0.);
  // The pointer carries a lens
  vec2 m = p - uMouse; float l = length(m), LR = 70.;
  if (l < LR) {
    float k = l / LR; vec2 off = -m * (1. - sqrt(1. - k * k)) * 1.5;
    c = vec3(at(sky + off * .86, 0.).r, at(sky + off, 0.).g, at(sky + off * 1.14, 0.).b) * 1.05 + .008;
    c += smoothstep(LR - 2.2, LR - .6, l) * smoothstep(LR, LR - .8, l) * (.1 + .35 * abs(dot(m / max(l, 1.), vec2(-.55, -.84))));
  }
  c += ring;

  for (int i = 0; i < uCount; i++) {
    vec4 B = uBox[i]; vec2 h = B.zw * .5, q = p - B.xy - h, n, n2;
    float r = min(uRadius[i], min(h.x, h.y)), d = box(q, h, r, n);
    if (d > 44.) continue;
    if (d > 0.) { c *= 1. - .36 * exp(-max(box(q - vec2(0, 14.), h, r, n2), 0.) / 15.) * smoothstep(44., 10., d); continue; }
    // Highlights follow the pointer, as if it were a lamp
    vec2 lamp = normalize(vec2(-.55, -.84) + (uMouse.x > -900. ? clamp((uMouse - B.xy - h) / 500., -1.6, 1.6) : vec2(0)));
    float k = clamp(1. + d / min(32., min(h.x, h.y) * .8), 0., 1.), bend = 1. - sqrt(1. - k * k * .985);
    vec3 g = frost(sky, -n * bend * 68., .16, mix(24., 2.5, k * k));   // frosted middle, clear bent rim
    g /= 1. + 1.7 * max(g.g - .15, 0.) * (1. - k * k);                 // keep text readable over bright sky
    g = mix(g * .9 + vec3(.040, .060, .080), g * 1.14, k * k) + ring * .6;
    float a = dot(n, lamp);
    g += smoothstep(-1.7, -.5, d) * .46 * (.16 + pow(max(a, 0.), 2.) + .5 * pow(max(-a, 0.), 3.));
    g += pow(k, 3.) * max(a, 0.) * .07;
    if (uMouse.x > -900.) g += vec3(.10, .15, .19) * exp(-dot(p - uMouse, p - uMouse) / 42000.);
    c = mix(c, g, smoothstep(0., -1., d));
  }
  color = vec4(c + (hash(p + .5) - .5) * .008, 1);
}`;

    // ------------------------------------------------------------------ Page state shared by both passes
    const pointer = { x: -999, y: -999, toX: -999, toY: -999, leanX: 0, leanY: 0, movedAt: -9999 };
    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        if (pointer.toX < -900) {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
        }
        pointer.toX = e.clientX;
        pointer.toY = e.clientY;
        pointer.movedAt = performance.now();
    }, { passive: true });
    document.addEventListener('mouseleave', () => { pointer.x = pointer.y = pointer.toX = pointer.toY = -999; });

    const ripple = (x, y) => {
        if (reducedMotion.matches) return;
        ripples.push({ x, y, at: performance.now() });
        if (ripples.length > 4) ripples.shift();
    };
    window.addEventListener('pointerdown', (e) => { if (e.button === 0) ripple(e.clientX, e.clientY); }, { passive: true });

    let W = 1;
    let H = 1;
    let stops = [];
    let panes = [];
    const measure = () => {
        W = canvas.clientWidth || window.innerWidth;
        H = canvas.clientHeight || window.innerHeight;
        const top = (el) => el.getBoundingClientRect().top + window.scrollY;
        stops = Array.from(document.querySelectorAll('[data-shot]')).map(el => {
            const a = top(el);
            const b = a + el.offsetHeight;
            // The shot holds while the middle of the window is well inside the section
            const pad = Math.min(H * 0.42, el.offsetHeight * 0.45);
            return { shot: SHOTS[el.dataset.shot], from: a + pad, to: b - pad };
        });
        if (stops.length) {
            stops[0].from = -Infinity;
            stops[stops.length - 1].to = Infinity;
            stops[0].to = Math.min(stops[0].to, H * 0.55);
            // The last shot must be reached before the page runs out
            const end = document.documentElement.scrollHeight - H / 2;
            stops[stops.length - 1].from = Math.min(stops[stops.length - 1].from, end - 40);
        }
        panes = Array.from(document.querySelectorAll('.glass')).map(el => ({ el, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 }));
    };

    const shotAt = (y) => {
        const wide = Math.min(1, Math.max(0, (W / H - 0.62) / 0.7));
        const read = (shot) => shot.wide.map((v, i) => shot.tall[i] + (v - shot.tall[i]) * wide);
        if (!stops.length) return read(SHOTS.page);
        const mid = y + H / 2;
        let i = 0;
        while (i < stops.length - 1 && mid > stops[i].to) i++;
        const now = read(stops[i].shot);
        if (i === 0 || mid >= stops[i].from) return now;
        const before = read(stops[i - 1].shot);
        const t = Math.min(1, Math.max(0, (mid - stops[i - 1].to) / Math.max(1, stops[i].from - stops[i - 1].to)));
        const e = t * t * (3 - 2 * t);
        return now.map((v, k) => before[k] + (v - before[k]) * e);
    };

    // ------------------------------------------------------------------ WebGL
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    // Without WebGL the glass falls back to the browser's own blur over a still gradient (see styles.css)
    const giveUp = () => {
        document.documentElement.classList.add('no-webgl');
        canvas.remove();
    };
    let draw = null;

    if (gl) {
        const program = (fragment) => {
            const p = gl.createProgram();
            [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
                const s = gl.createShader(type);
                gl.shaderSource(s, source);
                gl.compileShader(s);
                gl.attachShader(p, s);
            });
            gl.linkProgram(p);
            if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
                gl.getAttachedShaders(p).forEach(s => console.error(gl.getShaderInfoLog(s)));
                return null;
            }
            const places = {};
            return { p, at: (name) => places[name] ?? (places[name] = gl.getUniformLocation(p, name)) };
        };
        const space = program(SPACE);
        const glass = program(GLASS);
        if (space && glass) {
            const texture = gl.createTexture();
            const buffer = gl.createFramebuffer();
            gl.bindVertexArray(gl.createVertexArray());

            // Quality steps: [pixel density, share of it used for space]. Slow graphics cards move down the list.
            const QUALITY = [[1.5, 0.8], [1.25, 0.7], [1, 0.65], [1, 0.45], [0.75, 0.4]];
            let quality = 0;
            try { quality = Math.min(QUALITY.length - 1, Number(sessionStorage.getItem('ws-orbit-quality')) || 0); } catch (e) { /* storage blocked */ }
            let tw = 1;
            let th = 1;
            const resize = () => {
                const [density, share] = QUALITY[quality];
                const dpr = Math.min(window.devicePixelRatio || 1, density);
                canvas.width = Math.round(W * dpr);
                canvas.height = Math.round(H * dpr);
                tw = Math.max(1, Math.round(canvas.width * share));
                th = Math.max(1, Math.round(canvas.height * share));
                gl.bindTexture(gl.TEXTURE_2D, texture);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
                gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
            };

            const boxes = new Float32Array(40);
            const radii = new Float32Array(10);
            const rings = new Float32Array(12);
            let average = 16;
            let settled = 0;
            draw = (now, gap, y, speed) => {
                const calm = reducedMotion.matches;
                if (gap > 0 && gap < 1000 && ++settled > 20) {
                    average = average * 0.93 + Math.min(gap, 120) * 0.07;
                    if (average > 25 && quality < QUALITY.length - 1) {
                        quality++;
                        average = 16;
                        settled = 0;
                        try { sessionStorage.setItem('ws-orbit-quality', quality); } catch (e) { /* storage blocked */ }
                        resize();
                    }
                }
                const s = shotAt(y);
                const time = calm ? 12 : now / 1000 + 12;

                gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
                gl.viewport(0, 0, tw, th);
                gl.useProgram(space.p);
                gl.uniform2f(space.at('uRes'), tw, th);
                gl.uniform3f(space.at('uPlanet'), s[0] - pointer.leanX * 0.03, s[1] - pointer.leanY * 0.03, s[2]);
                gl.uniform4f(space.at('uSun'), s[3], s[4], s[5], s[6]);
                gl.uniform1f(space.at('uSpin'), s[7] + (calm ? 0 : y / H * 0.05 + now * 0.000006));
                gl.uniform1f(space.at('uTime'), time);
                gl.uniform1f(space.at('uSpeed'), calm ? 0 : Math.min(1, Math.abs(speed) / 60));
                gl.drawArrays(gl.TRIANGLES, 0, 3);
                gl.generateMipmap(gl.TEXTURE_2D);

                const origin = canvas.getBoundingClientRect();
                let count = 0;
                for (const pane of panes) {
                    if (count === 10) break;
                    const r = pane.el.getBoundingClientRect();
                    if (!r.width || r.bottom < -60 || r.top > H + 60 || r.right < -60 || r.left > W + 60) continue;
                    boxes.set([r.left - origin.left, r.top - origin.top, r.width, r.height], count * 4);
                    radii[count++] = pane.r;
                }
                for (let i = 0; i < 4; i++) {
                    const k = ripples[i];
                    rings.set(k ? [k.x, k.y, (now - k.at) / 1000] : [0, 0, 9], i * 3);
                }
                gl.bindFramebuffer(gl.FRAMEBUFFER, null);
                gl.viewport(0, 0, canvas.width, canvas.height);
                gl.useProgram(glass.p);
                gl.uniform2f(glass.at('uRes'), W, H);
                gl.uniform1f(glass.at('uDpr'), canvas.height / H);
                gl.uniform2f(glass.at('uMouse'), pointer.x, pointer.y);
                gl.uniform1i(glass.at('uCount'), count);
                gl.uniform4fv(glass.at('uBox[0]'), boxes);
                gl.uniform1fv(glass.at('uRadius[0]'), radii);
                gl.uniform3fv(glass.at('uRipple[0]'), rings);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
            };
            draw.resize = resize;
            canvas.addEventListener('webglcontextlost', () => {
                draw = null;
                giveUp();
            });
        }
    }
    if (!draw) giveUp();

    const relayout = () => {
        const w = W;
        const h = H;
        measure();
        if (draw && (w !== W || h !== H)) draw.resize();
    };
    window.addEventListener('resize', relayout);
    window.addEventListener('load', relayout);
    new ResizeObserver(relayout).observe(document.body);
    measure();
    if (draw) draw.resize();

    let last = 0;
    let shown = window.scrollY; // eased scroll position, so the camera glides
    const loop = (now) => {
        requestAnimationFrame(loop);
        hooks.forEach(fn => fn(now));
        pointer.x += (pointer.toX - pointer.x) * 0.2;
        pointer.y += (pointer.toY - pointer.y) * 0.2;
        const over = pointer.toX > -900 && !reducedMotion.matches;
        pointer.leanX += ((over ? pointer.toX / W * 2 - 1 : 0) - pointer.leanX) * 0.05;
        pointer.leanY += ((over ? 1 - pointer.toY / H * 2 : 0) - pointer.leanY) * 0.05;
        const step = reducedMotion.matches ? window.scrollY - shown : (window.scrollY - shown) * 0.13;
        shown += Math.abs(step) < 0.05 ? window.scrollY - shown : step;
        while (ripples.length && now - ripples[0].at > 1700) ripples.shift();
        if (draw) draw(now, last ? now - last : 0, shown, step);
        last = now;
    };
    requestAnimationFrame(loop);

    return { onFrame: (fn) => hooks.push(fn), ripple, relayout, pointer };
})();
