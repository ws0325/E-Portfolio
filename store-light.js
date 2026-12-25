// The pictures of the store (images/huawei-store). One camera took each of them several times: as an ink drawing (-ink), with the lamps at rest (-off)
// and with all lamps on (-on). -map says how far every place is from where somebody comes in, and which share of the light comes from which lamp.
// WebGL mixes them, so a drawing can turn into a lit room around somebody who walks in, and every lamp can answer on its own.
// wsLight(host, view): puts a canvas into host. view = { l, u } for wide and for upright screens: the numbers of store-views.js, look: [x, y] (which part
// stays when the picture is cut), whole (not cut), line (how much of the drawing stays in the lit room).
window.wsLight = (() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), upright = matchMedia('(max-width: 860px) and (orientation: portrait)');
    const PAPER = [244 / 255, 241 / 255, 236 / 255], INK = [22 / 255, 20 / 255, 18 / 255], MOST = 24;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

    // ---- One WebGL canvas for all pictures; what it has drawn is copied to where it is seen
    let gl = null, at = {}, sheet = null;
    const shaders = [`attribute vec2 p; uniform vec4 part; varying vec2 v; void main() { v = part.xy + (p * vec2(.5, -.5) + .5) * part.zw; gl_Position = vec4(p, 0., 1.); }`, `
        precision highp float;
        varying vec2 v;
        uniform sampler2D ink, off, on, map;
        uniform float grow, line, lamps[${MOST}];
        uniform int count;
        uniform vec4 grid; // columns, rows, half a pixel of a small picture
        uniform vec3 paper, black;
        float small(int i) { // one of the small grey pictures
            float n = float(i), c = mod(n, grid.x), r = floor(n / grid.x + .001);
            return texture2D(map, (vec2(c, r) + clamp(v, grid.zw, 1. - grid.zw)) / grid.xy).r;
        }
        float hash(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 4357.5); }
        float cloud(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
        void main() {
            float light = 0.;
            for (int i = 0; i < ${MOST}; i++) { if (i >= count) break; light += lamps[i] * small(i + 1); }
            if (count == 0) light = 1.;
            vec4 a = texture2D(off, v, -.7), b = texture2D(on, v, -.7), room = mix(a, b, clamp(light, 0., 1.));
            float stroke = min(1., texture2D(ink, v, -.5).r * 1.15);
            vec3 drawing = mix(paper, black, stroke);
            vec3 real = mix(room.rgb + paper * (1. - room.a), black, stroke * line);
            // colour comes in as if it ran into wet paper
            float here = small(0) * .8 + cloud(v * vec2(9., 6.)) * .13 + cloud(v * vec2(31., 21.)) * .05;
            gl_FragColor = vec4(mix(drawing, real, smoothstep(here - .02, here + .1, grow * 1.12)), 1.);
        }`];
    const start = () => {
        sheet = document.createElement('canvas');
        const how = { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'low-power' };
        gl = sheet.getContext('webgl2', how) || sheet.getContext('webgl', how);
        if (!gl) return false;
        const program = gl.createProgram();
        shaders.forEach((source, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s); });
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return (gl = null, false);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'p');
        gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
        at = Object.fromEntries(['part', 'ink', 'off', 'on', 'map', 'grow', 'line', 'lamps', 'count', 'grid', 'paper', 'black'].map((n) => [n, gl.getUniformLocation(program, n)]));
        ['ink', 'off', 'on', 'map'].forEach((n, i) => gl.uniform1i(at[n], i));
        gl.uniform3fv(at.paper, PAPER); gl.uniform3fv(at.black, INK);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        sheet.addEventListener('webglcontextlost', () => { kept.splice(0).forEach((set) => { set.list = null; }); gl = null; }); // the next picture starts a new one
        return true;
    };
    // ---- The pictures of a view: fetched once, decoded beside the page's own work and then put on the graphics card, so that nothing on the page has to
    // wait for it. The last few views stay there
    const PARTS = ['ink', 'off', 'on', 'map'], sets = {}, kept = [];
    const decode = async (blob) => {
        try { return await createImageBitmap(blob, { premultiplyAlpha: 'premultiply' }); } catch { // an old browser
            const img = new Image(), url = URL.createObjectURL(blob); img.src = url; await img.decode(); URL.revokeObjectURL(url); return img;
        }
    };
    const texture = (picture, small) => {
        const t = gl.createTexture(), fine = small && !!gl.createVertexArray; // smaller versions of it, so that thin lines do not break up (not with the old WebGL)
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
        if (fine) gl.generateMipmap(gl.TEXTURE_2D);
        for (const [name, v] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', fine ? 'LINEAR_MIPMAP_LINEAR' : 'LINEAR'], ['MAG_FILTER', 'LINEAR']]) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${name}`], gl[v]);
        return t;
    };
    const dress = async (set) => {
        if (!set.parts.on) return;
        if (!gl && gl !== false && !start()) gl = false;
        if (!gl) { set.plain = await decode(set.parts.on); return; } // without WebGL: the finished picture
        const pictures = await Promise.all(PARTS.map((n) => set.parts[n] && decode(set.parts[n])));
        if (!gl && !start()) return;
        const lit = texture(pictures[2], true);
        set.list = pictures.map((q, i) => (i === 2 || !q ? lit : texture(q, i < 3)));
        pictures.forEach((q) => q?.close?.());
        kept.unshift(set);
        while (kept.length > 6) { const old = kept.pop(); old.list.forEach((t) => gl.deleteTexture(t)); old.list = null; }
    };
    const load = (view) => {
        const set = (sets[view.name] ??= { parts: {}, list: null });
        set.fetched ??= Promise.all(PARTS.filter((n) => n !== 'off' || view.lamps).map(async (n) => {
            try { const r = await fetch(`images/huawei-store/${view.name}-${n}.webp`); if (r.ok) set.parts[n] = await r.blob(); } catch { /* goes without it */ }
        }));
        return set.fetched.then(() => set.list || set.plain || (set.coming ??= dress(set).finally(() => { set.coming = null; })));
    };
    const bind = (set) => {
        kept.splice(kept.indexOf(set), 1); kept.unshift(set);
        set.list.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    };

    // ---- Where something in the store is in the picture, and the other way round. Metres; the floor is at 0.47
    const FLOOR = 0.47;
    const camera = ({ size: [w, h], cam: [a, b, angle] }) => {
        const minus = (p, q) => p.map((v, i) => v - q[i]), cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0), one = (p) => { const l = Math.hypot(...p); return p.map((v) => v / l); };
        const f = one(minus(b, a)), r = one(cross(f, [0, 0, 1])), u = cross(r, f), k = w / 2 / Math.tan((angle * Math.PI) / 360);
        return {
            spot: ([x, y, z = FLOOR]) => { const p = minus([x, y, z], a), d = dot(p, f); return { x: w / 2 + (dot(p, r) / d) * k, y: h / 2 - (dot(p, u) / d) * k, k: k / d, d }; },
            floor: (x, y) => { const p = [(x - w / 2) / k, -(y - h / 2) / k], way = f.map((v, i) => v + r[i] * p[0] + u[i] * p[1]), t = (FLOOR - a[2]) / way[2]; return t > 0 && t < 40 ? [a[0] + way[0] * t, a[1] + way[1] * t] : null; },
        };
    };

    const shown = (view) => !!(sets[view.name]?.list || sets[view.name]?.plain);
    // What nobody sees is not painted: a light that goes on somewhere above must not slow down the scrolling. Once the room is back it is painted as it is by then
    const seen = new IntersectionObserver((list) => list.forEach((e) => { const { room } = e.target; room.away = !e.isIntersecting; if (!room.away && room.missed) { room.missed = false; room.paint(); } }), { root: wsStops.paged ? document.body : null, rootMargin: '-1px 0px' });
    return (host, views, place = host) => { // place: where the picture can be seen, if that is not the host itself
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        canvas.className = 'room'; canvas.setAttribute('aria-hidden', 'true');
        host.prepend(canvas);
        const room = {
            canvas, ctx, view: null, grow: 0, lamps: new Float32Array(MOST), over: () => {}, box: null,
            // Fits the picture into the place it has, like background-size: cover; look says which part must not be cut off
            lay() {
                const view = views[upright.matches ? 'u' : 'l'] || views.l || views.u, [w, h] = [host.clientWidth, host.clientHeight];
                if (view !== room.view) { room.view = view; room.cam = view.cam && camera(view); }
                if (!w || !h) return;
                const [pw, ph] = view.size, s = (view.whole ? Math.min(w / pw, h / ph) : Math.max(w / pw, h / ph)), [lx, ly] = view.look || [0.5, 0.5];
                room.box = { w, h, s, x: (w - pw * s) * lx, y: (h - ph * s) * ly };
                const dpr = Math.min(devicePixelRatio || 1, 2, Math.max(1, 1.3 / s));
                room.dpr = dpr;
                if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
                room.paint();
            },
            load() { room.view || room.lay(); const v = room.view; return load(v).then(() => { if (v === room.view && shown(v)) room.paint(); }); },
            spot(p) { const q = room.cam.spot(p), b = room.box; return { x: b.x + q.x * b.s, y: b.y + q.y * b.s, k: q.k * b.s, d: q.d }; },
            floor(x, y) { const b = room.box; return room.cam.floor((x - b.x) / b.s, (y - b.y) / b.s); },
            place([x, y]) { const b = room.box; return [b.x + x * b.s, b.y + y * b.s]; },
            // Lays the room again over somebody: what stands in front of them. shapes: x, y, x, y … in pixels of the picture
            again(shapes) {
                const p = new Path2D(), q = room.dpr;
                let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
                for (const shape of shapes) for (let i = 0; i < shape.length; i += 2) {
                    const [x, y] = room.place([shape[i], shape[i + 1]]);
                    p[i ? 'lineTo' : 'moveTo'](x, y);
                    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
                }
                [x0, y0] = [Math.max(0, Math.floor(x0 * q)), Math.max(0, Math.floor(y0 * q))]; [x1, y1] = [Math.min(canvas.width, Math.ceil(x1 * q)), Math.min(canvas.height, Math.ceil(y1 * q))];
                if (x1 <= x0 || y1 <= y0) return;
                ctx.save(); ctx.clip(p); ctx.drawImage(room.source, x0, y0, x1 - x0, y1 - y0, x0 / q, y0 / q, (x1 - x0) / q, (y1 - y0) / q); ctx.restore();
            },
            copy() { ctx.drawImage(room.source, 0, 0, canvas.width, canvas.height, 0, 0, room.box.w, room.box.h); },
            paint() {
                const { view, box } = room, set = view && sets[view.name];
                if (!set || !box) return;
                if (!shown(view)) { if (!room.waits) { room.waits = true; room.load().then(() => { room.waits = false; }); } return; } // it had to make room for others
                ctx.setTransform(room.dpr, 0, 0, room.dpr, 0, 0);
                if (set.list) {
                    const W = canvas.width, H = canvas.height, [pw, ph] = view.size, [gx, gy, tw, th] = view.grid || [1, 1, 500, 250];
                    if (sheet.width < W || sheet.height < H) { sheet.width = Math.max(sheet.width, W); sheet.height = Math.max(sheet.height, H); }
                    gl.viewport(0, sheet.height - H, W, H);
                    bind(set);
                    gl.uniform4f(at.part, -box.x / (pw * box.s), -box.y / (ph * box.s), box.w / (pw * box.s), box.h / (ph * box.s));
                    gl.uniform4f(at.grid, gx, gy, 0.5 / tw, 0.5 / th);
                    gl.uniform1f(at.grow, set.parts.ink && set.parts.map ? room.grow : 2);
                    gl.uniform1f(at.line, view.line || 0);
                    gl.uniform1i(at.count, set.parts.map ? view.lamps || 0 : 0);
                    gl.uniform1fv(at.lamps, room.lamps);
                    gl.drawArrays(gl.TRIANGLES, 0, 3);
                    room.source = sheet;
                    room.copy();
                } else { room.source = canvas; ctx.fillStyle = '#f4f1ec'; ctx.fillRect(0, 0, box.w, box.h); ctx.drawImage(set.plain, box.x, box.y, view.size[0] * box.s, view.size[1] * box.s); }
                room.over(ctx, room);
                room.painted = true;
            },
        };
        // What changes by itself (the light that follows, somebody who walks) runs only as long as it changes
        const tasks = new Set();
        let last = 0, running = false;
        const frame = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
            last = now;
            for (const t of [...tasks]) if (t(dt) === false) tasks.delete(t);
            if (room.away) room.missed = true; else room.paint();
            if (tasks.size) requestAnimationFrame(frame); else running = false;
        };
        room.run = (task) => { tasks.add(task); if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } return () => tasks.delete(task); };
        room.halt = () => tasks.clear();
        place.room = room; seen.observe(place);
        room.busy = () => running;
        const goals = new Float32Array(MOST);
        let slow = 1;
        const lampTask = (dt) => { let moving = false; for (let i = 0; i < MOST; i++) { const d = goals[i] - room.lamps[i]; if (Math.abs(d) < 0.004) room.lamps[i] = goals[i]; else { room.lamps[i] += d * (1 - Math.exp((-dt * (d > 0 ? 7 : 2.6)) / slow)); moving = true; } } return moving; };
        room.light = (list, k = 1) => { list.forEach((v, i) => { goals[i] = clamp(v); }); slow = k; if (calm.matches) { goals.forEach((v, i) => { room.lamps[i] = v; }); room.paint(); } else room.run(lampTask); };
        let growTo = 0, growBy = 1;
        const growTask = (dt) => { room.grow = growBy > 0 ? Math.min(growTo, room.grow + growBy * dt) : Math.max(growTo, room.grow + growBy * dt); return room.grow !== growTo; };
        room.colour = (to, ms = 1800) => { growTo = to; if (calm.matches || !ms) { room.grow = to; room.paint(); return; } growBy = ((to - room.grow) / ms) * 1000 || 1; if (growTo !== room.grow) room.run(growTask); };
        return room;
    };
})();
