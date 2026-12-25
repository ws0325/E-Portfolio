// Case study page for Taylor's Free Elective Guide.
//
//   sky        a small WebGL picture: the paper of the page, which warms up on registration morning
//   lights     152 small squares, one per course. They float over the paper, gather into a chart of all courses,
//              become the rising sun on registration morning
//   pictures   one drawing for each number from the site's statistics, each in the form that explains it
//   demo       a small working copy of the guide, using the real course data
//   traveller  the one iPhone on the page. It moves from .dock to .dock and changes its screen on the way
//
// The course list and the statistics are in elective-guide-data.js.
(() => {
    const { courses, stats } = window.GUIDE;
    // The chart shows the time around the two openings of course registration; the data file goes on to 23 December
    const views = window.GUIDE.views.filter(([day]) => day <= '2026-11-26');
    const root = document.documentElement;
    const $ = (selector, from = document) => from.querySelector(selector);
    const $$ = (selector, from = document) => Array.from(from.querySelectorAll(selector));
    const zh = () => root.lang.startsWith('zh');
    const say = (en, cn) => (zh() ? cn : en);
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touch = window.matchMedia('(hover: none)');
    const slim = window.matchMedia('(max-width: 860px) and (orientation: portrait)');
    root.classList.add('has-sky');

    const examWeight = (c) => Math.round(c.tasks.reduce((sum, [, weight, exam]) => sum + (exam ? weight : 0), 0));
    const typeName = (type) => ({
        A: say('No exams', '没有考试'), B: say('Tests only', '只有小测'), C: say('Final exam', '有期末考'), pending: say('Unverified', '待核实'),
    }[type]);
    const courseName = (c) => (zh() ? c.zh || c.en : c.en);

    const dateName = (day) => new Date(`${day}T00:00:00`).toLocaleDateString(say('en-GB', 'zh-CN'), { day: 'numeric', month: say('short', 'long') });
    // Repeatable "random" numbers, so the stars are the same on every visit
    const seeded = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

    let W = 0;
    let H = 0;

    // ------------------------------------------------------------------ sky
    // t: 0 launch day ... 0.3 the evening before ... 1 registration morning
    const HOURS = [
        [0, [244, 241, 236], [244, 241, 236]],
        [0.3, [244, 241, 236], [244, 241, 236]],
        [0.62, [250, 232, 218], [255, 196, 166]],
        [1, [244, 241, 236], [244, 241, 236]],
    ];
    const sky = (() => {
        const canvas = $('#sky');
        // See-through: Safari now and then drops a picture that is drawn only once, then the paper of the page is seen, not black
        const gl = canvas.getContext('webgl', { antialias: false });
        const colours = (t) => {
            const i = Math.max(1, HOURS.findIndex(([at]) => at >= t));
            const [a, b] = [HOURS[i - 1], HOURS[i]];
            const k = clamp((t - a[0]) / (b[0] - a[0]));
            return [1, 2].map((n) => a[n].map((v, c) => mix(v, b[n][c], k) / 255));
        };
        const top = (t) => { const c = `rgb(${colours(t)[0].map((v) => Math.round(v * 255))})`; root.style.setProperty('--sheet', c); return c; }; // the bar is as light as the sky behind it
        if (!gl) {
            canvas.remove();
            return { size() {}, draw(t) { root.style.background = top(t); } };
        }
        const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
        const program = gl.createProgram();
        gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
        gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
            precision highp float;
            uniform vec2 size; uniform vec3 high; uniform vec3 low;
            float grain(vec2 a){ return fract(sin(dot(a, vec2(12.9898, 78.233))) * 43758.5453); }
            void main(){
                float y = gl_FragCoord.y / size.y;
                vec3 c = mix(low, high, smoothstep(-.05, .9, y));
                // A little grain hides the steps between so many light tones
                gl_FragColor = vec4(c + (grain(gl_FragCoord.xy) - .5) / 160., 1.);
            }`));
        gl.linkProgram(program);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.bindAttribLocation(program, 0, 'p');
        gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
        const u = (name) => gl.getUniformLocation(program, name);
        const [uSize, uHigh, uLow] = [u('size'), u('high'), u('low')];
        let last = -1;
        return {
            size() {
                canvas.width = W;
                canvas.height = H;
                gl.viewport(0, 0, canvas.width, canvas.height);
                last = -1;
            },
            draw(t) {
                if (Math.abs(t - last) < 0.0005) return;
                last = t;
                top(t);
                const [high, low] = colours(t);
                gl.uniform2f(uSize, canvas.width, canvas.height);
                gl.uniform3fv(uHigh, high);
                gl.uniform3fv(uLow, low);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
            },
        };
    })();

    // ------------------------------------------------------------------ shapes
    // Each returns a place { x, y, s, c } for every dot inside a w x h box.
    const PALE = [150, 142, 131];
    const TYPE = { A: [255, 133, 82], B: [184, 175, 163], C: [22, 20, 18], pending: [22, 20, 18] };

    const FIELDS = [
        ['Arts, Humanities and Social Sciences', 'Arts and social sciences', '人文社科'],
        ['Business, Services and Management', 'Business and services', '商业与服务'],
        ['Science, Technology and Society', 'Science and technology', '科学与技术'],
        [null, 'Not listed', '未注明'],
    ];
    // Every course is pulled to its place on the axis and pushed away by its neighbours until nothing overlaps
    const settle = (dots, h) => {
        for (let n = 0; n < 260; n++) {
            const pull = 0.09 * (1 - n / 300);
            dots.forEach((d) => { d.x += (d.tx - d.x) * pull; d.y += (d.ty - d.y) * pull; });
            for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
                const [a, b] = [dots[i], dots[j]];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const need = a.r + b.r + 1.6;
                const far = dx * dx + dy * dy;
                if (far >= need * need || far === 0) continue;
                const d = Math.sqrt(far);
                const push = ((need - d) / d) * 0.5;
                a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push;
            }
            dots.forEach((d) => { d.y = clamp(d.y, d.r, h - d.r); });
        }
    };
    let sort = 'weight';
    const chart = (w, h, el) => {
        const small = slim.matches;
        const scale = small ? 0.86 : 1.5;
        const edge = small ? 56 : 100;
        const across = (v) => edge + ((w - edge - (small ? 14 : 30)) * v) / 100;
        const dots = courses.map((c, i) => {
            const r = Math.max(small ? 1.8 : 2.8, scale * Math.sqrt(c.opens));
            const group = FIELDS.findIndex(([key]) => key === c.field);
            const tx = sort === 'field' ? ((group + 0.5) * w) / FIELDS.length : across(examWeight(c));
            return { r, tx, ty: h / 2, x: tx + (seeded(i) - 0.5) * 60, y: h / 2 + (seeded(i + 77) - 0.5) * 120, c: TYPE[c.type], ring: c.type === 'pending' };
        });
        const loose = sort === 'weight' ? dots.filter((d) => d.ring) : [];
        settle(dots.filter((d) => !loose.includes(d)), h);
        loose.forEach((d) => { d.x = w - 8; d.y = 12; });
        const labels = $('.labels', el);
        labels.textContent = '';
        const label = (x, text, bold) => {
            const span = document.createElement('span');
            span.style.left = `${x}px`;
            if (bold) { const b = document.createElement('b'); b.textContent = bold; span.append(b); }
            span.append(text);
            labels.append(span);
            return span;
        };
        if (sort === 'weight') {
            [0, 20, 40, 60, 80, 100].forEach((v) => label(across(v), `${v}%`));
            label(w - 24, typeName('pending')).className = 'loose';
        } else FIELDS.forEach(([key, en, cn], g) => { label(((g + 0.5) * w) / FIELDS.length, say(en, cn), courses.filter((c) => c.field === key).length).style.width = `${w / FIELDS.length - 8}px`; });
        el.dataset.sort = sort;
        return dots.map((d) => ({ x: d.x, y: d.y, s: d.r * 2, c: d.c, ring: d.ring }));
    };

    // The seeds of a sunflower: each dot a golden angle further than the one before
    const sun = (w, h) => {
        const r = Math.min(w, h) / 2;
        return courses.map((c, i) => {
            const k = (i + 0.5) / courses.length;
            return { x: w / 2, y: h / 2, far: r * Math.sqrt(k), turn: i * 2.399963, s: r * mix(0.09, 0.128, k), c: [255, mix(196, 112, k), mix(110, 48, k)] };
        });
    };
    const SHAPES = { chart, sun };

    // ------------------------------------------------------------------ lights
    const canvas = $('#lights');
    const ctx = canvas.getContext('2d');
    const lights = courses.map((c, i) => ({
        x: 0, y: 0, s: 2, a: 0, c: PALE.slice(),
        sx: seeded(i), sy: seeded(i + 500), size: 1.6 + seeded(i + 900) * 2.6, glow: 0.25 + seeded(i + 1300) * 0.6, order: seeded(i + 1700), speed: 3.6 + seeded(i + 2100) * 3,
    }));
    const forms = $$('[data-form]').map((el) => ({ el, shape: SHAPES[el.dataset.form], places: [], top: 0 }));
    const dawn = $('.dawn');
    const bar = $('.bar');
    const pointer = { x: -999, y: -999 };
    let picked = -1;
    let morning = 0;

    // On an upright phone the page is one stage. Every scene (.act) lies in the same place, the words take turns
    // there, and the phone never leaves the screen. from/to: the scroll positions between which an act is on; beats: what there
    // is to see, one after the other (measureActs).
    const acts = $$('.act').map((el) => ({ el, stage: el.matches('.hold') ? el.firstElementChild : $('.stage, .dawn-stage', el), from: 0, to: 0, show: -1 }));
    const actOf = (el) => acts.find((a) => a.el === el.closest('.act'));
    let beats = [];
    let V = 0;

    const layout = () => {
        W = root.clientWidth;
        // The canvas is as tall as the screen without the browser's bars, so nothing jumps when those slide away
        H = slim.matches ? canvas.clientHeight : window.innerHeight;
        V = slim.matches ? acts[0].stage.offsetHeight : H;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sky.size();
        measure();
        const y = wsStops.top();
        forms.forEach((form) => {
            const { el } = form;
            form.places = form.shape(el.clientWidth, el.clientHeight, el);
            // The scroll positions between which the lights hold this shape
            const pinned = el.closest('.dawn');
            if (pinned) {
                const box = pinned.getBoundingClientRect();
                form.from = box.top + y - H * 0.1;
                form.to = box.bottom + y - H * 0.75;
            } else {
                const box = el.getBoundingClientRect();
                form.from = box.bottom + y - H * 1.02;
                form.to = box.top + y - H * 0.02;
            }
        });
        stops();
    };

    // Where the page rests (stops.js): on an upright phone at every beat, otherwise at every scene, and in the pinned ones at every part
    const PARTS = { steps: 3, bug: 2, talk: 3 };
    const stops = () => {
        const y = wsStops.top();
        const at = (el) => (top, i, all) => ({ y: top, u: top, of: actOf(el).el.dataset.act, k: i / Math.max(1, all.length - 1) });
        wsStops.set(slim.matches
            ? beats.map((b, i) => ({ y: b.y, u: b.y, of: b.act.el.dataset.act, k: b.k, beat: i }))
            : $$('main .duo:not(.stage), main .desk, main .scene:not(.stage), main .pin, main .dawn').flatMap((el) => {
                const box = el.getBoundingClientRect();
                const n = el === dawn ? 1 : PARTS[el.dataset.act];
                if (wsStops.paged && el.matches('.wide')) return [box.top + y, box.bottom + y - V].map(at(el)); // first the words, then the chart
                return (n ? Array.from({ length: n }, (_, k) => box.top + y + (el === dawn ? (wsStops.paged ? 0.4 : 0.72) : (k + 0.5) / n) * (box.height - V)) : wsStops.cover(el)).map(at(el));
            }));
    };
    if (wsStops.paged) Object.entries(PARTS).forEach(([name, n]) => $(`[data-act='${name}']`).style.setProperty('--long', 100 + n * 100 * wsStops.STEP));

    const progressOf = (el) => { const box = el.getBoundingClientRect(); return clamp(-box.top / Math.max(1, box.height - V)); };

    // On touch screens what a scene draws with the scrolling elsewhere runs by itself as soon as the scene is there, to its end
    const clocks = {};
    const plays = (name, where, dt, seconds) => {
        clocks[name] = still.matches ? Number(where >= 0) : where < 0 ? 0 : where > 0 ? 1 : clamp((clocks[name] || 0) + dt / seconds);
        return clocks[name];
    };

    let before = 0;
    const frame = (now) => {
        const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
        before = now;
        const quiet = still.matches;
        const y = wsStops.top();
        const at = slim.matches && where(y);
        const beat = at && at.on;

        // The hour: nothing happens until registration day, when the paper warms up and the sun rises
        const dawnTop = dawn.getBoundingClientRect().top + y;
        const up = wsStops.paged ? plays('dawn', beat ? Math.sign(acts.indexOf(beat.act) - acts.indexOf(actOf(dawn))) : y < dawnTop - H * 0.35 ? -1 : 0, dt, 2.6) : progressOf(dawn);
        morning = y < dawnTop && !(wsStops.paged && up) ? 0.3 * clamp(y / dawnTop) : 0.3 + 0.7 * clamp(up / 0.62);
        sky.draw(morning);
        $('.words', dawn).classList.toggle('is-up', up > (wsStops.paged ? 0.3 : 0.56));

        if (at) direct(y, now, dt, at);
        const active = forms.find((f) => (beat ? beat.act === actOf(f.el) && !(beat.phone && f.shape === chart) : y >= f.from && y <= f.to));
        const box = active && active.el.getBoundingClientRect();
        let shift = 0;
        if (active) {
            // The sun climbs into place
            const lift = active.shape === sun ? (1 - clamp(up / 0.6)) ** 2 * H * 0.7 : 0;
            const top = box.top + lift;
            shift = active === frame.last ? top - active.top : 0;
            active.top = top;
        }
        const since = active === frame.last ? frame.since + dt : 0;
        frame.last = active;
        frame.since = since;
        bar.classList.toggle('clear', active?.shape === sun); // its light reaches the upper edge of the screen

        ctx.clearRect(0, 0, W, H);
        if (active && active.shape === sun) {
            const [cx, cy, r] = [box.left + box.width / 2, active.top + box.height / 2, box.height * 1.5];
            const glow = ctx.createRadialGradient(cx, cy, box.height * 0.2, cx, cy, r);
            const a = quiet ? 1 : clamp(since / 1.4);
            glow.addColorStop(0, `rgba(255,190,120,${0.6 * a})`);
            glow.addColorStop(1, 'rgba(255,190,120,0)');
            ctx.fillStyle = glow;
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        }
        lights.forEach((q, i) => {
            const place = active && active.places[i];
            const joined = place && (quiet || since > q.order * 0.45);
            let tx; let ty; let ts; let ta; let tc;
            if (joined) {
                tx = box.left + place.x;
                ty = active.top + place.y;
                if (place.far) {
                    const a = place.turn + (quiet ? 0 : now * 0.00007);
                    tx += Math.cos(a) * place.far;
                    ty += Math.sin(a) * place.far;
                }
                ts = place.s;
                ta = 1;
                tc = place.c;
                q.y += shift;
                if (i === picked && active.shape === chart) { ts = ts * 1.12 + 3; tc = [201, 82, 34]; }
            } else {
                tx = ((q.sx * W + (quiet ? 0 : now * 0.0016 * (0.4 + q.order))) % (W + 20)) - 10;
                ty = q.sy * H;
                ts = q.size;
                ta = quiet && active ? 0 : q.glow * (quiet ? 1 : 0.72 + 0.28 * Math.sin(now * 0.0009 + i)) * clamp(1 - morning * 1.5);
                tc = PALE;
                const dx = tx - pointer.x;
                const dy = ty - pointer.y;
                const d = Math.hypot(dx, dy);
                if (d < 130 && d > 0 && !quiet) { const f = (1 - d / 130) ** 2 * 60; tx += (dx / d) * f; ty += (dy / d) * f; }
            }
            const k = quiet ? 1 : 1 - Math.exp(-dt * (joined ? q.speed * 1.25 : q.speed * 0.55));
            q.x += (tx - q.x) * k;
            q.y += (ty - q.y) * k;
            q.s += (ts - q.s) * k;
            q.a += (ta - q.a) * k;
            for (let n = 0; n < 3; n++) q.c[n] += (tc[n] - q.c[n]) * k;
            if (q.a < 0.01 || q.y < -40 || q.y > H + 40) return;
            const colour = `rgba(${q.c[0] | 0},${q.c[1] | 0},${q.c[2] | 0},${q.a.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(q.x, q.y, Math.max(0.4, q.s / 2 - (joined && place.ring ? 0.75 : 0)), 0, 7);
            if (joined && place.ring) {
                ctx.strokeStyle = colour;
                ctx.lineWidth = 1.5;
                ctx.stroke();
            } else {
                ctx.fillStyle = colour;
                ctx.fill();
            }
        });
        travel(y, dt, now, at);
        pictures.forEach((p) => {
            const host = p.step || p.layer;
            if (host ? host.classList.contains(p.step ? 'is-now' : 'is-on') : p.seen && !(slim.matches && p.act.show <= 0)) p.draw(now);
        });
        requestAnimationFrame(frame);
    };
    window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY; } }, { passive: true });

    // Sorting the courses, and naming the one under the pointer
    const courseBox = $('.courses');
    const reading = $('.course-name');
    const hint = () => (touch.matches ? say('Tap a circle to open that course on the phone.', '点击圆点，在手机上查看那门课。') : say('Click a circle to open that course on the phone.', '点击圆点，在手机上查看那门课。'));
    const pick = (e) => {
        const box = courseBox.getBoundingClientRect();
        const { places } = forms.find((f) => f.el === courseBox);
        const [px, py] = [e.clientX - box.left, e.clientY - box.top];
        let near = -1;
        let best = touch.matches ? 16 : 7;
        places.forEach((p, i) => { const d = Math.hypot(p.x - px, p.y - py) - p.s / 2; if (d < best) { best = d; near = i; } });
        if (near === picked) return;
        picked = near;
        if (near < 0) { reading.textContent = hint(); return; }
        const c = courses[near];
        const weight = examWeight(c);
        const detail = c.type === 'pending' ? typeName('pending') : weight ? say(`exams ${weight}%`, `考试占 ${weight}%`) : say('no exams', '没有考试');
        reading.textContent = `${c.code}  ${courseName(c)}${say(', ', '，')}${detail}${say(`, opened ${c.opens} times`, `，被打开 ${c.opens} 次`)}`;
    };
    wsStops.hand(courseBox, (e) => { pick(e); if (picked >= 0 && !slim.matches) demo.open(courses[picked].code); }, pick);
    // On an upright phone the tap brings the phone
    courseBox.addEventListener('click', () => { if (picked >= 0 && slim.matches) { demo.open(courses[picked].code); wsStops.next(); } });
    courseBox.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { picked = -1; reading.textContent = hint(); } });
    $$('.sorts button').forEach((button) => button.addEventListener('click', () => {
        sort = button.dataset.sort;
        $$('.sorts button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        picked = -1;
        reading.textContent = hint();
        layout();
    }));

    // ------------------------------------------------------------------ data pictures
    // Every number gets the picture that explains it, drawn on its own canvas. draw(x, w, h, t) gets the seconds
    // since the picture came into view; with "reduce motion" on, t is always late enough to show the end state.
    const FONT = '"Hanken Grotesk", "PingFang SC", "Microsoft YaHei UI", "Noto Sans SC", sans-serif';
    const INK = '#161412';
    const SOFT = '#6a6661';
    const AMBER = '#ff8552';
    const SLATE = '#a69e93';
    const CREAM = '#cfc8bd';
    const out = (t) => 1 - (1 - clamp(t)) ** 3;
    const inOut = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };
    const spring = (t) => (t <= 0 ? 0 : t >= 1.4 ? 1 : 1 - Math.exp(-5.5 * t) * Math.cos(9 * t));
    const write = (x, text, px, py, size, colour, { align = 'left', weight = 400, base = 'alphabetic' } = {}) => {
        x.font = `${weight} ${size}px ${FONT}`;
        x.fillStyle = colour;
        x.textAlign = align;
        x.textBaseline = base;
        x.fillText(text, px, py);
    };
    const count = (n) => Math.round(n).toLocaleString('en-US');
    const low = matchMedia('(max-height: 520px) and (orientation: landscape)');
    const LEAST = { filters: 185, share: 165, tidy: 150, voices: 290 }; // a phone on its side leaves less height than that: then the whole drawing gets smaller
    const pictures = [];
    const picture = (name, make) => {
        const canvas = $(`[data-picture="${name}"]`);
        const x = canvas.getContext('2d');
        const me = { canvas, name, act: actOf(canvas), start: null, seen: false, step: canvas.closest('.step'), layer: canvas.closest('.layer'), at: null, scale: 1 };
        const draw = make(me);
        me.draw = (now) => {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            const dpr = Math.min(2, window.devicePixelRatio || 1) * (me.layer ? 1.25 : 1);
            if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
                canvas.width = Math.round(w * dpr);
                canvas.height = Math.round(h * dpr);
            }
            const k = me.scale = low.matches ? Math.min(1, h / (LEAST[name] || 1)) : 1;
            x.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
            x.clearRect(0, 0, w / k, h / k);
            if (me.start === null) return;
            draw(x, w / k, h / k, still.matches ? 60 : (now - me.start) / 1000);
            x.globalAlpha = 1;
        };
        new IntersectionObserver(([entry]) => {
            me.seen = entry.isIntersecting;
            if (me.start === null && !slim.matches && !me.step && !me.layer && entry.intersectionRatio >= 0.45) me.start = performance.now();
        }, { threshold: [0, 0.45] }).observe(canvas);
        // offsetX also holds when the phone is turned
        const point = (e) => { me.at = { x: e.offsetX / me.scale, y: e.offsetY / me.scale }; };
        wsStops.hand(canvas, point, point);
        canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') me.at = null; });
        pictures.push(me);
        return me;
    };

    // Filter taps: one stream that splits in four, as wide as the number of taps
    picture('filters', (me) => {
        const total = stats.filters.reduce((sum, [, n]) => sum + n, 0);
        const drops = Array.from({ length: 150 }, (_, i) => ({ k: seeded(i + 40), lane: seeded(i + 300), off: seeded(i + 700), speed: 0.16 + seeded(i + 900) * 0.1 }));
        return (x, w, h, t) => {
            const small = w < 420;
            const right = w - (small ? 132 : 150);
            const body = h * 0.6;
            const gap = (h - body - 6) / (stats.filters.length - 1);
            const grown = inOut(t / 1.5);
            let from = (h - body) / 2;
            let to = 3;
            const lanes = stats.filters.map(([type, n], i) => {
                const size = (body * n) / total;
                const lane = { type, n, size, y0: from, y1: to, main: i === 0 };
                from += size;
                to += size + gap;
                return lane;
            });
            const over = me.at ? lanes.find((l) => me.at.y >= l.y1 - gap / 2 && me.at.y <= l.y1 + l.size + gap / 2 && me.at.x > right * 0.45) : null;
            const bend = (a, b, k) => a + (b - a) * inOut(clamp((k - 0.12) / 0.76));
            write(x, say(`${count(total)} taps`, `${count(total)} 次点击`), 0, (h - body) / 2 - 12, 16, SOFT);
            lanes.forEach((l) => {
                x.beginPath();
                const n = 44;
                for (let i = 0; i <= n; i++) x.lineTo(right * grown * (i / n), bend(l.y0, l.y1, (i / n) * grown));
                for (let i = n; i >= 0; i--) x.lineTo(right * grown * (i / n), bend(l.y0, l.y1, (i / n) * grown) + l.size - 1.5);
                const paint = x.createLinearGradient(0, 0, right, 0);
                paint.addColorStop(0, l.main ? 'rgba(255,133,82,.35)' : 'rgba(166,158,147,.25)');
                paint.addColorStop(1, l.main ? '#ff8552' : 'rgba(166,158,147,.8)');
                x.globalAlpha = over && over !== l ? 0.4 : 1;
                x.fillStyle = paint;
                x.fill();
            });
            let edge = 0;
            const owner = drops.map((d) => { edge = 0; return lanes.find((l) => { edge += l.n / total; return d.k <= edge; }) || lanes[0]; });
            drops.forEach((d, i) => {
                const l = owner[i];
                const k = (d.off + t * d.speed) % 1;
                if (k > grown || still.matches) return;
                x.globalAlpha = Math.sin(Math.PI * k) * (over && over !== l ? 0.2 : 0.85);
                x.fillStyle = '#fff';
                x.beginPath();
                x.arc(right * k, bend(l.y0, l.y1, k) + 3 + d.lane * Math.max(0, l.size - 7), small ? 1.1 : 1.6, 0, 7);
                x.fill();
            });
            lanes.forEach((l, i) => {
                x.globalAlpha = out((t - 1.1 - i * 0.12) / 0.5) * (over && over !== l ? 0.45 : 1);
                const mid = l.y1 + l.size / 2;
                const value = over === l ? count(l.n) : `${Math.round((100 * l.n) / total)}%`;
                if (l.main) {
                    const base = me.scale < 1 ? Math.max(mid, 34) : mid;
                    write(x, value, right + 14, base + 6, small ? 34 : 52, INK, { weight: 500 });
                    write(x, typeName(l.type), right + 15, base + (small ? 27 : 32), 16, SOFT);
                } else {
                    write(x, value, right + 14, mid, small ? 17 : 18, INK, { weight: 500, base: 'middle' });
                    write(x, typeName(l.type), right + (small ? 57 : 62), mid, small ? 15 : 15, SOFT, { base: 'middle' });
                }
            });
        };
    });

    // A third of the courses, two thirds of the opens: the band opens like a fan
    picture('share', () => {
        const groups = ['A', 'B', 'C', 'pending'].map((type) => {
            const members = courses.filter((c) => c.type === type);
            return { type, a: members.length / courses.length, b: members.reduce((sum, c) => sum + c.opens, 0) / stats.opens };
        });
        const PAINT = { A: AMBER, B: CREAM, C: SLATE, pending: '#8d867c' };
        return (x, w, h, t) => {
            const small = w < 420;
            const top = small ? 26 : 34;
            const body = h - top - 4;
            const left = small ? 60 : 92;
            const right = w - (small ? 128 : 158);
            const open = inOut((t - 0.7) / 1.5);
            const shown = out(t / 0.6);
            let y0 = top;
            let y1 = top;
            write(x, say('Of all courses', '占全部课程'), 0, small ? 14 : 16, 15, SOFT);
            x.globalAlpha = out((t - 0.7) / 0.6);
            write(x, say('Of all opens', '占全部点击'), w, small ? 14 : 16, 15, SOFT, { align: 'right' });
            groups.forEach((g) => {
                const s0 = body * g.a;
                const s1 = body * mix(g.a, g.b, open);
                const mid = (left + right) / 2;
                x.globalAlpha = shown * (g.type === 'A' ? 1 : 0.62);
                x.fillStyle = PAINT[g.type];
                x.beginPath();
                x.moveTo(left, y0);
                x.bezierCurveTo(mid, y0, mid, y1, right, y1);
                x.lineTo(right, y1 + Math.max(0.6, s1 - 2));
                x.bezierCurveTo(mid, y1 + s1 - 2, mid, y0 + s0 - 2, left, y0 + Math.max(0.6, s0 - 2));
                x.fill();
                if (g.type !== 'pending') {
                    x.globalAlpha = shown;
                    const main = g.type === 'A';
                    const size = main ? (small ? 24 : 34) : 17;
                    write(x, `${Math.round(100 * g.a)}%`, left - 12, y0 + s0 / 2, main ? (small ? 22 : 26) : size, INK, { align: 'right', base: 'middle', weight: main ? 500 : 400 });
                    write(x, `${Math.round(100 * mix(g.a, g.b, open))}%${g.type === 'B' ? `  ${typeName('B')}` : ''}`, right + 12, y1 + s1 / 2, main ? (small ? 38 : 50) : size, INK, { base: 'middle', weight: main ? 500 : 400 });
                    const inside = mix(y0, y1, 0.5) + mix(s0, s1, 0.5) / 2;
                    if (g.type !== 'B') write(x, typeName(g.type), mid, inside, 16, INK, { align: 'center', base: 'middle', weight: 500 });
                }
                y0 += s0;
                y1 += s1;
            });
        };
    });

    // What people asked: speech bubbles, as large as the number of questions
    picture('questions', (me) => {
        const TOPICS = { course: ['one course', '具体课程'], content: ['course content', '课程内容'], other: ['other', '其他'], exam: ['exams', '考试'], workload: ['workload', '工作量'], group: ['group work', '小组作业'] };
        const least = () => (low.matches ? 8.4 : 9.5); // smaller type than that does not go into a bubble, but below it
        let bubbles = [];
        let size = '';
        const pack = (w, h) => {
            size = `${w}x${h}`;
            const edge = low.matches ? w - 74 : w; // there the smallest one has no room above the others, but next to them
            const sum = stats.topics.reduce((s, [, n]) => s + n, 0);
            const row = stats.topics.reduce((s, [key, n]) => (key === 'group' ? s : s + Math.sqrt(n)), 0);
            const k = Math.min(Math.sqrt((0.5 * w * h) / (Math.PI * sum)), (h - 14) / 2 / Math.sqrt(Math.max(...stats.topics.map(([, n]) => n))), low.matches ? (edge - 50) / 2 / row : 1e9);
            bubbles = stats.topics.map(([key, n], i) => ({ key, n, r: k * Math.sqrt(n), x: low.matches && key === 'group' ? w - 37 : w * (0.2 + 0.6 * seeded(i + 3)), y: h * (0.3 + 0.4 * seeded(i + 9)), grow: 1 }));
            for (let i = 0; i < 700; i++) {
                bubbles.forEach((a) => {
                    const small = a.key === 'group';
                    a.x += ((small ? w * 0.93 : w / 2) - a.x) * (small ? 0.05 : 0.008);
                    a.y += ((small ? h * 0.18 : h / 2) - a.y) * 0.03;
                    bubbles.forEach((b) => {
                        if (a === b) return;
                        const dx = a.x - b.x || 0.1;
                        const dy = a.y - b.y || 0.1;
                        const d = Math.hypot(dx, dy);
                        const over = a.r + b.r + 9 - d;
                        if (over > 0) { a.x += (dx / d) * over * 0.4; a.y += (dy / d) * over * 0.4; }
                    });
                    a.x = clamp(a.x, a.r + 2, (small ? w : edge) - a.r - 2);
                    a.y = clamp(a.y, a.r + 2, h - a.r - 10);
                });
            }
        };
        return (x, w, h, t) => {
            if (size !== `${w}x${h}`) pack(w, h);
            const over = me.at && bubbles.find((b) => Math.hypot(b.x - me.at.x, b.y - me.at.y) < b.r);
            bubbles.forEach((b, i) => {
                const pop = spring(t - 0.35 - i * 0.16);
                if (pop <= 0) return;
                b.grow += ((over === b ? 1.08 : 1) - b.grow) * 0.14;
                const r = Math.max(0, b.r * pop * b.grow);
                const drift = still.matches ? 0 : 1;
                const px = b.x + Math.sin(t * 0.7 + i * 2) * 2.4 * drift;
                const py = b.y + Math.cos(t * 0.6 + i * 1.7) * 2.8 * drift;
                const side = b.x < w / 2 ? -1 : 1;
                x.fillStyle = b.key === 'exam' ? AMBER : over === b ? '#cfc8bd' : '#dfd9d0';
                x.beginPath();
                x.arc(px, py, r, 0, 7);
                x.fill();
                x.beginPath();
                x.moveTo(px + side * r * 0.28, py + r * 0.9);
                x.quadraticCurveTo(px + side * r * 0.6, py + r * 1.02, px + side * r * 0.88, py + r * 1.06);
                x.quadraticCurveTo(px + side * r * 0.76, py + r * 0.85, px + side * r * 0.8, py + r * 0.5);
                x.fill();
                x.globalAlpha = clamp(pop);
                const ink = INK;
                const label = say(...TOPICS[b.key]);
                const big = Math.min(38, r * 0.56);
                x.font = `400 ${15}px ${FONT}`;
                const fits = Math.min(15, (15 * r * 1.6) / x.measureText(label).width);
                if (fits >= least()) {
                    write(x, b.n, px, py + big * 0.12, big, ink, { align: 'center', weight: 500 });
                    write(x, label, px, py + big * 0.12 + fits * 1.35, fits, ink, { align: 'center' });
                } else write(x, b.n, px, py, Math.max(11, big), ink, { align: 'center', base: 'middle' });
                x.globalAlpha = 1;
            });
            const lost = bubbles.filter((b) => { x.font = `400 15px ${FONT}`; return (15 * b.r * 1.6) / x.measureText(say(...TOPICS[b.key])).width < least(); });
            lost.forEach((b) => { x.globalAlpha = out((t - 1.6) / 0.5); x.font = `400 14px ${FONT}`; const half = slim.matches ? x.measureText(say(...TOPICS[b.key])).width / 2 + 2 : 30; write(x, say(...TOPICS[b.key]), clamp(b.x, half, w - half), b.y + b.r + 20, slim.matches ? 14 : 11, SOFT, { align: 'center' }); x.globalAlpha = 1; });
        };
    });

    // The redesign, counted: five corners slide together into two, four weights into two
    picture('tidy', (me) => {
        const box = (x, cx, cy, w, h, r) => { x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, Math.min(r, h / 2)); x.stroke(); };
        return (x, w, h, time) => {
            // It plays once; pointing at it plays it again
            if (me.at && !me.again && time > 5) { me.again = true; me.start = performance.now(); }
            if (!me.at) me.again = false;
            const t = time - 0.3;
            const small = w < 560;
            const join = inOut((t - 1.5) / 1.2);
            const place = (i, n, home, homes, own) => mix(own / 2 + (i / (n - 1)) * (w - own), ((home + 0.5) / homes) * w, join); // from edge to edge of the text above, then in halves
            const corners = [[5, 0], [8, 0], [12, 0], [18, 1], [999, 1]];
            const bw = Math.min(150, w / 5 - (small ? 12 : 34), h * 0.45);
            const bh = bw * 0.5;
            corners.forEach(([r, home], i) => {
                const target = home ? 999 : 12;
                const last = i === 2 || i === 4;
                x.globalAlpha = out((t - i * 0.1) / 0.6) * (last ? 1 : 1 - inOut((t - 2.4) / 0.5));
                x.lineWidth = 2.4;
                x.strokeStyle = last && join > 0 ? `rgb(${[0, 1, 2].map((n) => Math.round(mix([106, 102, 97][n], [255, 133, 82][n], join))).join()})` : SOFT;
                const scale = mix(1, 1.25, join);
                box(x, place(i, 5, home, 2, bw + 2), h * 0.26, bw * scale, bh * scale, mix(Math.min(r, bh / 2) * (bw / 110), Math.min(target, bh / 2) * scale, join));
            });
            [[400, 0], [500, 0], [600, 1], [700, 1]].forEach(([weight, home], i) => {
                const last = weight === 400 || weight === 600;
                x.globalAlpha = out((t - 0.5 - i * 0.1) / 0.6) * (last ? 1 : 1 - inOut((t - 2.2) / 0.5));
                const size = Math.min(small ? 38 : 60, h * 0.32);
                write(x, 'Aa', place(i, 4, home, 2, size * 1.2), h * 0.72, size * mix(1, 1.2, join), INK, { align: 'center', base: 'middle', weight });
            });
            const swap = inOut((t - 2) / 0.6);
            [['5', '2', say('corner sizes', '种圆角'), h * 0.49], ['4', '2', say('font weights', '种字重'), h * 0.95]].forEach(([a, b, label, y]) => {
                x.globalAlpha = out(t / 0.6);
                x.font = `400 ${small ? 15 : 18}px ${FONT}`;
                write(x, `${swap < 0.5 ? a : b} ${label}`, w / 2, y, small ? 16 : 18, SOFT, { align: 'center' });
            });
        };
    });

    // 87% of the views, as water in the phone, and the 13% from computers in a laptop. Moving the pointer makes waves.
    const vessel = (me) => {
        let wave = 0;
        let last = null;
        return (x, px, py, w, h, level, [back, front], t, calm) => {
            if (me.at && last) wave = Math.min(16, wave + Math.abs(me.at.x - last.x) * 0.14);
            last = me.at;
            wave *= 0.975;
            const swell = (still.matches ? 0 : calm + wave + Math.max(0, 1 - t / 3.4) * calm * 4);
            const surface = py + h * (1 - level * out((t - 0.2) / 2.6));
            [[back, 0.9, 1.3, swell * 1.3], [front, 0, 1, swell]].forEach(([colour, shift, speed, a]) => {
                x.fillStyle = colour;
                x.beginPath();
                x.moveTo(px, py + h);
                for (let i = 0; i <= w + 3; i += 3) x.lineTo(px + i, surface + Math.sin((i / w) * 6.6 + t * 1.7 * speed + shift * 3) * a + Math.sin((i / w) * 11 - t * 1.1) * a * 0.35);
                x.lineTo(px + w + 3, py + h);
                x.fill();
            });
        };
    };
    const allViews = stats.devices.phone + stats.devices.computer + stats.devices.tablet;
    picture('water', (me) => {
        const fill = vessel(me);
        const share = stats.devices.phone / allViews;
        return (x, w, h, t) => {
            fill(x, 0, 0, w, h, share, ['rgba(255,133,82,.45)', '#ff8552'], t, 5);
            const shown = share * out((t - 0.2) / 2.6);
            const ink = INK;
            write(x, `${Math.round(100 * shown)}%`, w / 2, h * 0.53, w * 0.37, ink, { align: 'center', weight: 500 });
            write(x, say('on a phone', '来自手机'), w / 2, h * 0.53 + w * 0.13, w * 0.062, ink, { align: 'center' });
        };
    });
    picture('laptop', (me) => {
        const fill = vessel(me);
        const share = stats.devices.computer / allViews;
        return (x, w, h, t) => {
            const lw = Math.min(w * 0.8, (h - 26) / 0.64, 400);
            const lh = lw * 0.64;
            const above = w < 240; // beside the phone the laptop is small, so its number stands above it
            const lx = lw * 0.1 + 2;
            if (above) x.translate(0, h - lh - 18);
            x.lineWidth = 3;
            x.strokeStyle = INK;
            x.beginPath();
            x.roundRect(lx, 2, lw, lh, 12);
            x.stroke();
            x.save();
            x.beginPath();
            x.roundRect(lx + 7, 9, lw - 14, lh - 14, 6);
            x.clip();
            fill(x, lx + 7, 9, lw - 14, lh - 14, share, ['rgba(207,200,189,.6)', '#cfc8bd'], t, 1.6);
            x.restore();
            x.beginPath();
            x.lineCap = 'round';
            x.lineWidth = 4;
            x.moveTo(lx - lw * 0.09, lh + 14);
            x.lineTo(lx + lw * 1.09, lh + 14);
            x.stroke();
            if (above) {
                write(x, `${Math.round(100 * share * out((t - 0.2) / 2.6))}%`, lx + lw / 2, -40, 44, INK, { align: 'center', weight: 500 });
                write(x, say('on a computer', '来自电脑'), lx + lw / 2, -15, 16, SOFT, { align: 'center' });
                return;
            }
            write(x, `${Math.round(100 * share * out((t - 0.2) / 2.6))}%`, lx + lw / 2, lh * 0.5, lw * 0.15, INK, { align: 'center', weight: 500 });
            write(x, say('on a computer', '来自电脑'), lx + lw / 2, lh * 0.5 + lw * 0.075, Math.max(13, lw * 0.045), SOFT, { align: 'center' });
        };
    });

    // The community as sound: one short line for every time it was opened, one long line for every post
    picture('voices', (me) => {
        const lines = [];
        stats.community.forEach(([day, opens, posts]) => {
            for (let i = 0; i < opens; i++) lines.push({ day, post: posts > 0 && Array.from({ length: posts }, (_, n) => Math.floor(((n + 0.5) * opens) / posts)).includes(i) });
        });
        const days = new Map(stats.community.map(([day, opens, posts]) => [day, { opens, posts }]));
        const posts = lines.filter((l) => l.post).length;
        const reach = lines.map(() => 0);
        return (x, w, h, t) => {
            const cx = w / 2;
            const cy = h / 2;
            const r = Math.min(w, h) * 0.31;
            const sweep = inOut(t / 2.8);
            let over = null;
            if (me.at) {
                const d = Math.hypot(me.at.x - cx, me.at.y - cy);
                if (d > r * 0.55 && d < r * 1.75) over = lines[Math.floor((((Math.atan2(me.at.y - cy, me.at.x - cx) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2)) * lines.length)]?.day;
            }
            x.lineCap = 'round';
            lines.forEach((l, i) => {
                const k = i / lines.length;
                if (k > sweep) return;
                const a = k * Math.PI * 2 - Math.PI / 2;
                const age = (sweep - k) * 2.8;
                const breath = still.matches ? 0 : Math.sin(t * 1.4 - k * Math.PI * 12) * 1.6;
                const long = r * 0.52 * spring(age * 1.6) + Math.sin(t * 2.2 + i) * (still.matches ? 0 : 2.5);
                const goal = (l.post ? long : r * 0.075 + breath) * (over === l.day && !l.post ? 1.9 : 1);
                reach[i] += (goal - reach[i]) * (still.matches ? 1 : 0.16);
                const flash = sweep < 1 ? Math.max(0, 1 - (sweep - k) * 14) : 0;
                x.globalAlpha = over && over !== l.day ? 0.35 : 1;
                x.strokeStyle = l.post ? AMBER : over === l.day || flash > 0.4 ? INK : '#8d867c';
                x.lineWidth = l.post ? 3 : Math.max(1, Math.min(1.7, (r * 6.28) / lines.length * 0.5));
                x.beginPath();
                x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
                x.lineTo(cx + Math.cos(a) * (r + reach[i]), cy + Math.sin(a) * (r + reach[i]));
                x.stroke();
            });
            x.globalAlpha = 1;
            const small = w < 480;
            const size = small ? 54 : 88;
            const line = small ? 14 : 18;
            if (over) {
                const { opens, posts: n } = days.get(over);
                write(x, opens, cx, cy + size * 0.16, size, INK, { align: 'center', weight: 500 });
                write(x, dateName(over), cx, cy - size * 0.72, line, SOFT, { align: 'center' });
                write(x, n ? say(`opens, ${n} ${n === 1 ? 'post' : 'posts'}`, `次打开，${n} 条帖子`) : say(opens === 1 ? 'open' : 'opens', '次打开'), cx, cy + size * 0.16 + line * 1.8, line, SOFT, { align: 'center' });
            } else {
                write(x, count(lines.length * sweep), cx, cy + size * 0.16, size, INK, { align: 'center', weight: 500 });
                write(x, say(`opens, ${posts} posts`, `次打开，${posts} 条帖子`), cx, cy + size * 0.16 + line * 1.8, line, SOFT, { align: 'center' });
            }
        };
    });

    // Page views for every day. The line is drawn by a small sun, which then follows the pointer.
    const EVENTS = {
        '2026-11-10': ['launch night', '上线当晚'],
        '2026-11-11': ['the redesign', '界面改版'],
        '2026-11-12': ['iPhone bug fixed', '修复 iPhone 上的问题'],
        '2026-11-14': ['the community opens', '社区上线'],
        '2026-11-16': ['registration opens', '开放选课'],
        '2026-11-17': ['an AI update failed and was rolled back in 27 minutes', 'AI 更新失败，27 分钟内回滚'],
        '2026-11-23': ['registration opens again', '再次开放选课'],
    };
    picture('views', (me) => {
        const n = views.length;
        const last = { x: null, y: null };
        me.key = null;
        me.canvas.addEventListener('keydown', (e) => {
            const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!move) return;
            e.preventDefault();
            me.key = clamp((me.key ?? 5) + move, 0, n - 1);
        });
        me.canvas.addEventListener('blur', () => { me.key = null; });
        return (x, w, h, t) => {
            const small = w < 600;
            const big = slim.matches; // the phone is shown smaller there, so its text has to be larger
            // Room for the Dynamic Island: at the top when the phone is upright, on the left when it is turned
            const [L, R, T, B] = small ? [48, 22, h * 0.3, h * 0.2] : big ? [128, 46, 128, 62] : [92, 34, 92, 44];
            const px = (i) => L + ((w - L - R) * i) / (n - 1);
            const py = (v) => T + (h - T - B) * (1 - v / 600);
            const pts = views.map(([, v], i) => [px(i), py(v)]);
            // Monotone slopes: the curve is smooth but never rises above a real value
            const d = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / (p[0] - pts[i][0]));
            const m = pts.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
            const at = (f) => {
                const i = Math.min(n - 2, Math.floor(f));
                const s = f - i;
                const dx = pts[i + 1][0] - pts[i][0];
                return [pts[i][0] + dx * s, (2 * s ** 3 - 3 * s ** 2 + 1) * pts[i][1] + (s ** 3 - 2 * s ** 2 + s) * dx * m[i] + (3 * s ** 2 - 2 * s ** 3) * pts[i + 1][1] + (s ** 3 - s ** 2) * dx * m[i + 1]];
            };
            x.lineWidth = 1;
            [0, 200, 400, 600].forEach((v) => {
                x.strokeStyle = v ? 'rgba(22,20,18,.09)' : 'rgba(22,20,18,.5)';
                x.beginPath();
                x.moveTo(L, Math.round(py(v)) + 0.5);
                x.lineTo(w - R, Math.round(py(v)) + 0.5);
                x.stroke();
                write(x, v, L - 10, py(v), big ? 30 : small ? 12 : 14, SOFT, { align: 'right', base: 'middle' });
            });
            views.forEach(([day], i) => {
                if (i && i < n - 1 && new Date(`${day}T00:00:00`).getDay() !== 1) return;
                if ((small || big) && i === n - 1) return;
                write(x, dateName(day), px(i), h - B + (big ? 42 : 24), big ? 30 : small ? 12 : 14, SOFT, { align: i === n - 1 ? 'right' : i ? 'center' : 'left' });
            });
            const reached = (slim.matches && !still.matches ? lineAt() : inOut(t / 3.4)) * (n - 1);
            const trace = () => { for (let f = 0; f <= reached; f += 0.08) x.lineTo(...at(f)); x.lineTo(...at(reached)); };
            const wash = x.createLinearGradient(0, T, 0, h - B);
            wash.addColorStop(0, 'rgba(255,133,82,.4)');
            wash.addColorStop(1, 'rgba(255,133,82,.04)');
            x.beginPath();
            x.moveTo(px(0), py(0));
            trace();
            x.lineTo(at(reached)[0], py(0));
            x.fillStyle = wash;
            x.fill();
            x.beginPath();
            trace();
            x.lineWidth = 2.4;
            x.lineJoin = 'round';
            x.strokeStyle = INK;
            x.stroke();
            const chosen = me.at ? clamp(Math.round(((me.at.x - L) / (w - L - R)) * (n - 1)), 0, n - 1) : me.key;
            const label = (i, value, text, a, lead) => {
                const [cx, cy] = pts[i];
                const align = cx < 110 ? 'left' : cx > w - 110 ? 'right' : 'center';
                const tx = align === 'left' ? Math.max(L, cx - 6) : cx;
                x.globalAlpha = a;
                const y = lead ? T - (small ? 74 : big ? 66 : 54) : cy - (big ? 58 : small ? 32 : 40);
                write(x, count(value), tx, y, big ? 62 : small ? 26 : 36, INK, { align, weight: 500 });
                write(x, text, tx, y + (big ? 38 : small ? 17 : 22), big ? 31 : small ? 12 : 15, SOFT, { align });
                if (lead) { x.strokeStyle = 'rgba(22,20,18,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx, y + 34); x.lineTo(cx, py(0)); x.stroke(); }
                x.globalAlpha = 1;
            };
            let sunAt;
            if (chosen !== null && reached >= n - 1) {
                const [day, v] = views[chosen];
                label(chosen, v, `${dateName(day)}${EVENTS[day] ? say(', ', '，') + say(...EVENTS[day]) : ''}`, 1, true);
                sunAt = pts[chosen];
            } else {
                views.forEach(([day, v], i) => {
                    if (day === '2026-11-16' || day === '2026-11-23') label(i, v, big && day === '2026-11-23' ? say('opens again', '再次开放') : say(...EVENTS[day]), out((reached - i) / 1.5));
                });
                sunAt = at(reached);
            }
            if (last.x === null || still.matches || reached < n - 1) [last.x, last.y] = sunAt;
            last.x += (sunAt[0] - last.x) * 0.2;
            last.y += (sunAt[1] - last.y) * 0.2;
            const glow = x.createRadialGradient(last.x, last.y, 2, last.x, last.y, 26);
            glow.addColorStop(0, 'rgba(255,133,82,.55)');
            glow.addColorStop(1, 'rgba(255,133,82,0)');
            x.fillStyle = glow;
            x.fillRect(last.x - 26, last.y - 26, 52, 52);
            x.fillStyle = AMBER;
            x.beginPath();
            x.arc(last.x, last.y, 7, 0, 7);
            x.fill();
            x.lineWidth = 2;
            x.strokeStyle = INK;
            x.stroke();
        };
    });

    // ------------------------------------------------------------------ demo
    const demo = (() => {
        const el = $('.demo');
        const DOT = { A: '#1f9d55', B: '#c98500', C: '#d9342b', pending: '#8b92a0' };
        const ICONS = '<svg viewBox="0 0 70 13" aria-hidden="true"><path d="M0 9h3v4H0zM5 6.500h3v6.500H5zM10 4h3v9h-3zM15 1h3v12h-3z"/><path d="M32 12.500 29.600 10a3.400 3.400 0 0 1 4.800 0ZM27.400 7.800a6.500 6.500 0 0 1 9.200 0l-1.400 1.400a4.500 4.500 0 0 0-6.400 0ZM25.200 5.600a9.600 9.600 0 0 1 13.600 0l-1.400 1.400a7.600 7.600 0 0 0-10.800 0Z"/><rect x="44" y="1.500" width="21" height="10" rx="3"/><path d="M66.500 5v3a1.700 1.700 0 0 0 0-3Z"/></svg>';
        const QUESTIONS = [
            [['Any writing courses with no exam?', '有没有不用考试的写作课？'], (c) => /writ/i.test(c.en) && c.type === 'A'],
            [['Can I learn a language without a final?', '有没有不用期末考的语言课？'], (c) => /korean|language/i.test(c.en) && c.type === 'B'],
            [['No exam and no group work?', '哪些课没有考试和小组作业？'], (c) => c.type === 'A' && !c.tasks.some(([task]) => /group/i.test(task))],
        ];
        const state = { view: 'list', type: null, open: null, question: 0 };
        let timers = [];
        const later = (fn, ms) => timers.push(setTimeout(fn, ms));
        const clean = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        const row = (c, i) => `<button type="button" class="d-row" style="--i:${i}" data-code="${c.code}"><span>${c.code}<span class="d-tag ${c.type}">${typeName(c.type)}</span></span><b>${clean(courseName(c))}</b><small>${clean(c.tasks.map(([task, weight]) => `${task} ${weight}%`).join(' · ') || say('No information published', '暂无公开信息'))}</small></button>`;

        el.innerHTML = `
            <div class="d-bar"><span>9:41</span>${ICONS}</div>
            <div class="d-head"><i>FE</i><b class="d-title"></b></div>
            <div class="d-view d-courses"><div class="d-chips"></div><p class="d-count" aria-live="polite"></p><div class="d-list"></div></div>
            <div class="d-view d-chat" hidden><div class="d-me"></div><div class="d-answer" aria-live="polite"></div><div class="d-try"></div></div>
            <div class="d-tabs"><button type="button" data-view="list"></button><button type="button" data-view="chat"></button></div>
            <button type="button" class="d-shade" tabindex="-1" aria-hidden="true"></button>
            <div class="d-sheet" role="group"></div>
            <span class="d-home"></span>`;

        const list = () => {
            const found = courses.filter((c) => !state.type || c.type === state.type);
            $('.d-chips', el).innerHTML = [['A', 'No exam', '无考试'], ['B', 'Tests', '有小测'], ['C', 'Exam', '期末考'], ['pending', 'Unverified', '待核实']]
                .map(([type, en, cn]) => `<button type="button" data-type="${type}" style="--dot:${DOT[type]}" aria-pressed="${state.type === type}">${say(en, cn)}</button>`).join('');
            $('.d-count', el).innerHTML = `${say('Courses', '课程列表')}<span>${state.type ? say(`${found.length} of 152`, `${found.length} / 152 门`) : say('152 courses', '共 152 门')}</span>`;
            $('.d-list', el).innerHTML = found.slice(0, 6).map(row).join('');
        };
        const sheet = () => {
            el.classList.toggle('is-open', Boolean(state.open));
            if (!state.open) return;
            const c = courses.find((x) => x.code === state.open);
            const weight = examWeight(c);
            $('.d-sheet', el).innerHTML = `<button type="button" class="d-close" aria-label="${say('Close', '关闭')}">✕</button><small>${c.code}</small><h3>${clean(courseName(c))}</h3><span class="d-tag ${c.type}">${typeName(c.type)}</span>
                <div class="d-weight">${c.tasks.map(([, w, exam]) => `<i class="${exam ? 'exam' : ''}" style="--w:${w}%"></i>`).join('')}</div>
                <p class="d-sum">${c.tasks.length ? say(`Exams ${weight}%, coursework ${100 - weight}%`, `考试 ${weight}%，其他考核 ${100 - weight}%`) : say('No assessment information published', '没有公开的考核信息')}</p>
                <div class="d-table">${c.tasks.map(([task, w]) => `<div><span>${clean(task)}</span><b>${w}%</b></div>`).join('')}</div>`;
        };
        const chat = () => {
            timers.forEach(clearTimeout);
            timers = [];
            const [text, test] = QUESTIONS[state.question];
            const found = courses.filter(test);
            const answer = $('.d-answer', el);
            const me = $('.d-me', el);
            me.textContent = say(...text);
            me.style.animation = 'none';
            void me.offsetWidth;
            me.style.animation = '';
            answer.innerHTML = '<div class="d-think"><i></i><i></i><i></i></div>';
            $('.d-try', el).innerHTML = QUESTIONS.map(([q], i) => (i === state.question ? '' : `<button type="button" data-question="${i}">${say(...q)}</button>`)).join('');
            later(() => {
                answer.innerHTML = `<p>${found.length > 3 ? say(`${found.length} courses fit. Three of them:`, `有 ${found.length} 门符合，先看这 3 门：`) : say(`${found.length} ${found.length === 1 ? 'course fits' : 'courses fit'}:`, `有 ${found.length} 门符合：`)}</p><div class="d-list">${found.slice(0, 3).map((c, i) => row(c, i + 1)).join('')}</div>`;
            }, still.matches ? 0 : 1100);
        };
        const show = () => {
            const isList = state.view === 'list';
            $('.d-courses', el).hidden = !isList;
            $('.d-chat', el).hidden = isList;
            $$('.d-tabs button', el).forEach((b) => {
                b.setAttribute('aria-pressed', String(b.dataset.view === state.view));
                b.textContent = b.dataset.view === 'list' ? say('Courses', '选课指南') : say('Ask AI', '问 AI');
            });
            $('.d-title', el).textContent = say('Taylor’s Free Elective Guide', 'Taylor’s 选修课指南');
        };
        el.addEventListener('click', (e) => {
            const b = e.target.closest('button');
            if (!b) return;
            const { type, code, view, question } = b.dataset;
            if (type) { state.type = state.type === type ? null : type; list(); $(`[data-type="${type}"]`, el).focus({ preventScroll: true }); }
            else if (code) { state.open = code; sheet(); }
            else if (view) { if (view === state.view) return; state.view = view; show(); if (view === 'chat') chat(); }
            else if (question) { state.question = Number(question); chat(); }
            else { state.open = null; sheet(); }
        });
        const render = () => { show(); list(); sheet(); if (state.view === 'chat') chat(); };
        const go = (view, type, open) => {
            timers.forEach(clearTimeout);
            timers = [];
            const typed = type !== state.type;
            Object.assign(state, { view, type, open });
            show();
            if (typed) list();
            sheet();
        };
        render();
        return {
            render,
            open(code) { go('list', state.type, code); },
            // The scroll sets the phone up for each scene; after that it belongs to the visitor
            home() { go('list', 'A', null); },
            course() { go('list', null, null); },
            step(i) {
                if (i === 0) { go('list', null, null); later(() => { state.type = 'A'; list(); }, 1000); }
                if (i === 1) { go('list', 'A', null); later(() => { state.open = 'PSY60204'; sheet(); }, 350); }
                if (i === 2) { state.question = 0; go('chat', state.type, null); chat(); }
            },
        };
    })();
    // ------------------------------------------------------------------ traveller
    // The group chat before the guide: the same question, again and again
    const chat = (() => {
        const el = $('.chat');
        const COLOURS = ['#ff8552', '#161412', '#b8afa3', '#ffc2a6', '#8d867c'];
        let timer = 0;
        let sent = 0;
        const send = () => {
            const row = document.createElement('div');
            row.style.setProperty('--who', COLOURS[sent % COLOURS.length]);
            const text = document.createElement('span');
            text.textContent = say('Is there an exam?', '有没有考试？');
            row.append(document.createElement('i'), text);
            const list = $('.chat-list', el);
            list.append(row);
            if (list.children.length > 11) list.firstChild.remove();
            sent++;
        };
        return {
            on() {
                clearInterval(timer);
                sent = 0;
                el.innerHTML = '<div class="d-bar"><span>9:41</span></div><h4></h4><div class="chat-list"></div>';
                $('h4', el).textContent = say('Electives group', '选修课交流群');
                for (let i = 0; i < (still.matches ? 9 : 4); i++) send();
                if (!still.matches) timer = setInterval(send, 1100);
            },
            off() { clearInterval(timer); },
        };
    })();

    const phone = $('.traveller');
    const BASE = 400;
    const TALL = 2.105;
    const docks = $$('.dock').map((el) => ({ el, screen: el.dataset.screen, turn: Number(el.dataset.turn || 0), tilt: Number(el.dataset.tilt || 0), pin: el.closest('.pin, .dawn') }));
    // Upright phones: where the acts begin and end, and where the phone stands in each of them
    // The words come first; the phone gets what is left of the screen, always as a whole. What remains goes above and below.
    // The scenes in DOUBLE have a wide chart or a phone with a lot to read on it. They are shown one after the other instead:
    // first the words with the chart or the figure, then the phone.
    const DOUBLE = ['courses', 'steps', 'look', 'bug', 'talk', 'voices'];
    const BEATS = { courses: 2, steps: 6, bug: 3, talk: 4 }; // steps: words, phone, words, phone, words, phone; the others: words, then the phone
    const ratioOf = (film) => { const [wide, high] = getComputedStyle(film).aspectRatio.split('/').map(Number); return wide / high; };
    const giveRoom = () => acts.forEach(({ el }) => {
        const name = el.dataset.act, hat = bar.offsetHeight + 8; // everything stands below the bar
        if (name === 'dawn') return;
        const set = (key, v) => el.style.setProperty(key, String(Math.round(v * 10) / 10));
        const place = (top, words, size, tall) => {
            const spare = Math.max(0, V - top - words - tall - 20);
            set('--top', top + spare * 0.36);
            set('--at', top + spare * 0.56 + words);
            set('--size', size);
        };
        set('--size', 0);
        if (name === 'views') { place(hat, $('.reveal', el).offsetHeight + 26, 0, (W * 0.94) / 2.105 + 120); return; }
        if (name === 'desk') { // the phone stands in front of the lower corner of the Mac
            const mac = $('.mac', el).offsetHeight * 0.86;
            const size = Math.min(W * 0.47, (V - hat - 20 - mac) / TALL);
            place(hat, mac, size, size * TALL);
            return;
        }
        if (DOUBLE.includes(name)) {
            const words = $('.words', el);
            const film = $('.film', words);
            if (film) film.style.width = '0';
            set('--chart', 0);
            const chart = clamp(V - hat - 20 - words.offsetHeight, 120, W * (name === 'voices' ? 0.9 : 0.68)); // the ring is not wide but round
            set('--chart', chart);
            if (film) film.style.width = `${Math.round(chart * ratioOf(film))}px`;
            const top = hat + Math.max(0, V - hat - 20 - words.offsetHeight) * 0.4;
            const list = $('.states', words);
            const title = list ? list.offsetHeight : Math.max(0, ...$$('h2', words).map((h) => h.offsetHeight)); // what stays above the phone
            const size = Math.min(W * 0.76, (V - hat - title - 18 - 20) / TALL);
            const spare = V - hat - title - 18 - 20 - size * TALL;
            set('--top', top);
            set('--at', hat + title + 18 + spare * 0.5);
            // The title, or the list of what the phone shows, goes up when the phone comes
            set('--lift', top - hat - spare * 0.3 + (list ? list.parentElement.offsetTop : 0));
            set('--size', size);
            return;
        }
        const [top, gap, most] = { open: [hat + 18, 18, (W - 24) / 2.82], end: [hat, 18, (W - 36) / 2.46] }[name] || [hat, 0, W * 0.5];
        const fits = () => (V - top - $('.words', el).offsetHeight - gap - 20) / TALL;
        if (name === 'open') {
            root.classList.remove('is-tight');
            root.classList.toggle('is-tight', fits() < most * 0.78);
        }
        const size = clamp(fits(), W * 0.17, most);
        place(top, $('.words', el).offsetHeight + gap, size, size * TALL);
        const film = $('.beside .film', el);
        if (film) { // the figure stands on the same ground as the phone and gets the room that the lines above it leave
            film.style.width = '0';
            const box = film.parentElement;
            const above = film.previousElementSibling;
            const ratio = ratioOf(film);
            const room = box.clientHeight - (above ? above.offsetTop + above.offsetHeight - box.offsetTop + 14 : 0);
            film.style.width = `${Math.floor(Math.min(box.clientWidth, room * ratio, size * 1.05 * ratio))}px`;
        }
    });
    const measureActs = (y) => {
        giveRoom();
        const final = acts.length - 1;
        if (wsStops.paged) acts.forEach(({ el }, i) => el.style.setProperty('--for', ((BEATS[el.dataset.act] || 1) - (i && i < final ? 0 : 0.5)) * 100 * wsStops.STEP));
        beats = [];
        acts.forEach((a, i) => {
            const box = a.el.getBoundingClientRect();
            const name = a.el.dataset.act;
            const n = BEATS[name] || 1;
            a.from = box.top + y;
            a.to = a.from + box.height - V;
            const d = docks.find((dock) => dock.el.closest('.act') === a.el);
            const [place, stage] = [d.el.getBoundingClientRect(), a.stage.getBoundingClientRect()];
            const land = place.width > place.height;
            d.act = a;
            d.pin = a.el;
            d.spot = { x: place.left + place.width / 2, y: place.top - stage.top + place.height / 2, w: land ? place.height : place.width, turn: land ? d.turn : 0, tilt: d.tilt };
            a.beats = Array.from({ length: n }, (_, k) => {
                const at = !i ? 0 : wsStops.paged && i === final ? a.to : mix(a.from, a.to, (k + 0.5) / n); // where the page rests for it
                // from, to: where nothing moves. On touch screens everything goes with the finger, so that is only this one place
                const [from, to] = wsStops.paged ? [at, at] : [mix(a.from, a.to, k / n) + V * 0.15, mix(a.from, a.to, (k + 1) / n) - V * 0.15];
                // step: which of the three steps, or which state of the phone
                return { act: a, k: k / Math.max(1, n - 1), y: at, from, to, dock: d, phone: name === 'steps' ? k % 2 === 1 : n > 1 ? k > 0 : !DOUBLE.includes(name), step: name === 'steps' ? k >> 1 : Math.max(0, k - 1) };
            });
            beats.push(...a.beats);
        });
    };
    const measure = () => {
        const y = wsStops.top();
        if (slim.matches) { measureActs(y); return; }
        $$('.beside .film').forEach((film) => { film.style.width = ''; }); // set there, if the device was upright before
        docks.forEach((d) => {
            d.pin = d.el.closest('.pin, .dawn'); // on upright phones every act is pinned
            const area = d.pin || (getComputedStyle(d.el).position === 'sticky' ? d.el.parentElement : d.el);
            const box = area.getBoundingClientRect();
            const [top, bottom] = [box.top + y, box.bottom + y - H];
            const middle = (top + bottom) / 2;
            const hold = d.pin ? H * 0.02 : H * 0.1;
            // Between these two scroll positions the phone rests in this dock
            d.from = Math.min(top, bottom, middle) - hold;
            d.to = Math.max(top, bottom, middle) + hold;
            // The morning phone rides up with its words before it turns for the chart
            if (d.screen === 'lock') d.to += H * 0.5;
            if (area === d.el) { d.from = middle - H * 0.12; d.to = middle + H * 0.12; }
        });
        docks[0].from = -Infinity;
        docks.forEach((d, i) => { const next = docks[i + 1]; if (next && next.from < d.to + H * 0.3) { const m = (d.to + next.from) / 2; d.to = m - H * 0.15; next.from = m + H * 0.15; } });
    };
    const spot = (d) => {
        if (slim.matches) {
            // The last act scrolls away in the normal way, and the phone goes with it
            const gone = d.act === acts[acts.length - 1] ? Math.max(0, wsStops.top() - d.act.to) : 0;
            return { ...d.spot, y: d.spot.y - gone };
        }
        const box = d.el.getBoundingClientRect();
        const land = box.width > box.height;
        return { x: box.left + box.width / 2, y: box.top + box.height / 2, w: land ? box.height : box.width, turn: land ? d.turn : 0, tilt: d.tilt };
    };
    // How far the page-view line has got
    const lineAt = () => clamp(((wsStops.paged ? clocks.views || 0 : progressOf($('[data-act="views"]'))) - 0.12) / 0.7);
    // Upright phones: between which two beats the page is (a, b), how far (t), and which one is on. The words and the phone go
    // with the finger; the pictures begin as soon as it is clear where it goes, and always play to their end.
    // They take turns, so that the phone never lies over the words: first the words go (up to OUT), then it flies, then the next ones come (from IN)
    const [OUT, IN] = [0.28, 0.72];
    const tally = $('.tally');
    const total = views.map(([, n]) => n);
    const where = (y) => {
        let i = beats.length - 1;
        while (i && y < beats[i].from) i--;
        const [a, b] = [beats[i], beats[i + 1] || beats[i]];
        const t = a === b ? 0 : clamp((y - a.to) / (b.from - a.to));
        const flight = still.matches ? Number(t >= 0.5) : clamp((t - OUT - 0.04) / (IN - OUT - 0.04));
        return { a, b, t, flight, on: wsStops.paged ? beats[wsStops.turn().beat] || beats[beats.length - 1] : t < 0.5 ? a : b };
    };
    const direct = (y, now, dt, { on }) => {
        const start = (p) => { if (p && p.start === null) p.start = now; };
        const between = (first, second) => { const t = clamp((y - first.to) / (second.from - first.to)); return t < OUT ? (t / OUT) * 0.46 : 0.46 + 0.54 * clamp((t - OUT) / 0.2); };
        const near = (last, next) => (last && next ? (next.from - last.to) * OUT : Infinity); // the way that the words have to come and to go
        acts.forEach((a, i) => {
            const name = a.el.dataset.act;
            const mine = on.act === a;
            const [first, final] = [a.beats[0], a.beats[a.beats.length - 1]];
            a.show = wsStops.words(a.el, i ? first.from : -Infinity, i < acts.length - 1 ? final.to : Infinity, Math.min(near(acts[i - 1]?.beats.at(-1), first), near(final, acts[i + 1]?.beats[0])));
            a.el.classList.toggle('is-live', mine && a.show > 0.6);
            a.el.classList.toggle('is-phone', mine && on.phone && DOUBLE.includes(name));
            if (mine && a.show > 0.3) pictures.forEach((p) => { if (p.act === a && !p.step && !p.layer) start(p); });
            if (name === 'steps') {
                $$('.step', a.el).forEach((el, n, all) => {
                    const [first, second] = a.beats.slice(n * 2);
                    const show = wsStops.words(el, n ? first.from : -Infinity, n < all.length - 1 ? second.to : Infinity, near(a.beats[0], a.beats[1]));
                    el.style.setProperty('--away', between(first, second).toFixed(3));
                    el.classList.toggle('is-now', a.show * show > 0);
                    if (mine && on.step === n && show > 0.3) start(pictures.find((p) => p.step === el));
                });
            } else if (a.beats.length > 1) a.el.style.setProperty('--away', between(a.beats[0], a.beats[1]).toFixed(3)); // how far the phone has pushed the words away
        });
        const side = (name) => Math.sign(acts.indexOf(on.act) - acts.findIndex((a) => a.el.dataset.act === name));
        const desk = wsStops.paged ? plays('desk', side('desk'), dt, 3.2) : progressOf($('[data-act="desk"]'));
        if (wsStops.paged) plays('views', side('views'), dt, 4.4);
        if (!wiped && desk > 0 && desk < 1) wipe(100 - 100 * inOut((desk - 0.24) / 0.42));
        if (acts.some((a) => a.el.dataset.act === 'views' && a.show > 0)) {
            const reached = lineAt() * (total.length - 1);
            const whole = Math.floor(reached);
            $('b', tally).textContent = count(total.slice(0, whole + 1).reduce((x, v) => x + v, 0) + (total[whole + 1] || 0) * (reached - whole));
            $('span', tally).textContent = dateName(views[Math.round(reached)][0]);
        }
    };
    let wiped = false;
    const wipe = (v) => {
        $('.compare').style.setProperty('--cut', `${v}%`);
        $('.compare input').value = v;
        $$('.compare-names span').forEach((el, i) => el.classList.toggle('is-now', (v > 50) === (i === 0)));
    };

    const layers = $$('.layer');
    let shown = '';
    let scene = null;
    let step = -1;
    let speed = 0;
    let lastY = 0;
    // What each dock shows. Scenes that stay in place change with the scroll.
    const screenOf = (d, beat) => {
        const part = (n) => (beat ? beat.step : Math.min(n - 1, Math.floor(progressOf(d.pin) * n)));
        const mark = (i) => $$('.states li', d.pin).forEach((li, n) => li.classList.toggle('is-now', n === i));
        if (d.screen === 'bug') { const i = part(2); mark(i); return ['broken', 'detail'][i]; }
        if (d.screen === 'talk') { const i = part(3); mark(i); return `community-${i + 1}`; }
        return { home: 'demo', course: 'demo', steps: 'demo', quiet: 'community-3' }[d.screen] || d.screen;
    };
    // Upright phones: from one beat to the next the phone comes in from the right, goes on to the left, or swings to its next place
    let born = 0;
    const fly = (now, { a, b, flight: t, on }) => {
        born ||= now;
        const beside = (side) => ({ x: W / 2 + side * W * 0.95, y: V * 0.56, w: W * 0.6, turn: 0, tilt: side * 40 });
        const beat = on.phone ? on : a.phone ? a : b; // whose picture is on it
        const seen = a.phone || b.phone;
        const [from, to] = [a.phone ? spot(a.dock) : beside(1), b.phone ? spot(b.dock) : beside(-1)];
        const half = still.matches ? 0 : Math.sin(Math.PI * t);
        const swing = !a.phone || !b.phone ? 0 : a.act === b.act ? 9 : acts.indexOf(b.act) % 2 ? 40 : -40;
        const p = Object.fromEntries(Object.keys(from).map((key) => [key, mix(from[key], to[key], t)]));
        p.w *= 1 - 0.08 * half * (Math.abs(swing) / 40);
        p.tilt += swing * half;
        if (!still.matches) p.y += V * 1.2 * (1 - out((now - born) / 1500)); // at the beginning it comes from below
        return { p, seen, beat, still: t < 0.02 || t > 0.98 };
    };
    const travel = (y, dt, now, at) => {
        const flown = at && fly(now, at);
        let i = docks.findIndex((d) => y <= d.to);
        if (i < 0) i = docks.length - 1;
        const to = docks[i];
        const from = docks[i - 1];
        const raw = from && y < to.from ? clamp((y - from.to) / (to.from - from.to)) : 1;
        const k = flown ? Number(flown.still) : still.matches ? Math.round(raw) : inOut(inOut(raw));
        const b = flown ? flown.p : spot(to);
        let p = b;
        if (k < 1 && !flown) {
            const a = spot(from);
            p = { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), turn: mix(a.turn, b.turn, k), tilt: mix(a.tilt, b.tilt, k) };
            // While it changes sides the phone draws back a little, so it passes between two texts and not over them
            const half = Math.sin(Math.PI * k);
            const arc = Number(to.el.dataset.arc || 0);
            if (arc || Math.abs(a.x - b.x) > W * 0.2) {
                p.w *= 1 - 0.4 * half;
                p.x += arc * W * half;
                p.y = mix(p.y, H * 0.42, half * 0.8);
            }
        }
        speed += (clamp((y - lastY) / Math.max(1, dt * 60), -60, 60) - speed) * 0.12;
        lastY = y;
        const lean = still.matches ? 0 : clamp(speed * 0.09, -5, 5);
        const float = still.matches || p.tilt === 0 ? 0 : Math.sin(performance.now() / 1500) * 5;
        const show = p.y - (p.w * TALL) / 2 < H + 40 && p.y + (p.w * TALL) / 2 > -40 && (!flown || flown.seen);
        phone.style.transform = `translate3d(${p.x - BASE / 2}px, ${p.y - (BASE * TALL) / 2 + float}px, 0) perspective(1800px) scale(${p.w / BASE}) rotateX(${lean}deg) rotateY(${p.tilt}deg) rotateZ(${p.turn}deg)`;
        phone.style.opacity = show ? 1 : 0;
        phone.classList.toggle('is-docked', k === 1);
        const d = flown ? flown.beat.dock : k >= 0.5 ? to : from;
        phone.classList.toggle('is-turned', spot(d).turn !== 0);
        const screen = screenOf(d, flown && flown.beat);
        if (d !== scene) {
            scene = d;
            step = -1;
            if (d.screen === 'home') demo.home();
            if (d.screen === 'course') demo.course();
        }
        if (d.screen === 'steps' && flown) { // the demonstration starts when the phone comes
            const next = at.on === flown.beat ? flown.beat.step : -1;
            if (next !== step && next >= 0) demo.step(next);
            step = next;
        } else if (d.screen === 'steps') {
            const list = $$('.step');
            const next = Math.min(list.length - 1, Math.floor(progressOf(d.pin) * list.length));
            if (next !== step) {
                step = next;
                list.forEach((s, n) => s.classList.toggle('is-now', n === step));
                demo.step(step);
                pictures.find((v) => v.step === list[step]).start = performance.now();
            }
        }
        if (screen !== shown) {
            if (shown === 'chat') chat.off();
            shown = screen;
            layers.forEach((l) => l.classList.toggle('is-on', l.dataset.layer === shown));
            if (shown === 'chat') chat.on();
            const inside = pictures.find((v) => v.name === shown);
            if (inside) inside.start = performance.now() + 250;
        }
    };

    // ------------------------------------------------------------------ before / after
    $$('[data-compare]').forEach((box) => {
        const range = $('input', box);
        range.addEventListener('input', () => { wiped = true; wipe(Number(range.value)); });
    });

    // ------------------------------------------------------------------ start
    const words = () => { picked = -1; reading.textContent = hint(); demo.render(); if (shown === 'chat') chat.on(); $('.lock p').textContent = say('Monday, 16 November', '11月16日 星期一'); layout(); };
    document.addEventListener('ws:language', words);
    // The bars of a phone browser come and go while scrolling; only a new width or a turned phone needs a new layout
    let wide = window.innerWidth;
    window.addEventListener('resize', () => { if (slim.matches && window.innerWidth === wide) return; wide = window.innerWidth; layout(); if (touch.matches) setTimeout(layout, 350); }); // a turned device reports its new width and height one after the other
    window.addEventListener('load', () => { layout(); });
    document.fonts.ready.then(words);
    layout();
    lights.forEach((q) => { q.x = q.sx * W; q.y = q.sy * H; });
    requestAnimationFrame(frame);
})();
