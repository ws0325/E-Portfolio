// Case study page for Taylor's Free Elective Guider.
//
//   sky       a small WebGL picture: a dithered gradient that goes from launch night to morning
//   squares   152 squares, one per course. Away from a [data-form] element they are stars; near one they
//             gather into its shape (a question mark, a sorted chart, a number, the sun, the horizon)
//   demo      a small working copy of the guide inside the iPhone, using the real course data
//   visits    one pixel per visitor, for every day since launch
//
// The course and visitor data is in elective-guider-data.js.
(() => {
    const { courses, visitors } = window.GUIDER;
    const root = document.documentElement;
    const $ = (selector, from = document) => from.querySelector(selector);
    const $$ = (selector, from = document) => Array.from(from.querySelectorAll(selector));
    const zh = () => root.lang.startsWith('zh');
    const say = (en, cn) => (zh() ? cn : en);
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touch = window.matchMedia('(hover: none)');
    root.classList.add('has-sky');

    const examWeight = (c) => Math.round(c.tasks.reduce((sum, [, weight, exam]) => sum + (exam ? weight : 0), 0));
    const typeName = (type) => ({
        A: say('No exams', '没有考试'), B: say('Tests only', '只有小测'), C: say('Final exam', '有期末考'), pending: say('Unverified', '待核实'),
    }[type]);
    const courseName = (c) => (zh() ? c.zh || c.en : c.en);

    let W = 0;
    let H = 0;

    // ------------------------------------------------------------------ sky
    // t: 0 launch night ... 0.3 the last dark hour ... 1 morning. Text sits on it only at 0-0.3 and 0.85-1.
    const HOURS = [
        [0, [6, 10, 20], [14, 23, 46]],
        [0.3, [11, 19, 38], [35, 51, 86]],
        [0.5, [40, 58, 94], [150, 124, 134]],
        [0.72, [126, 156, 194], [246, 203, 164]],
        [1, [228, 235, 241], [248, 244, 236]],
    ];
    const sky = (() => {
        const canvas = $('#sky');
        const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
        const colours = (t) => {
            const i = Math.max(1, HOURS.findIndex(([at]) => at >= t));
            const [a, b] = [HOURS[i - 1], HOURS[i]];
            const k = clamp((t - a[0]) / (b[0] - a[0]));
            return [1, 2].map((n) => a[n].map((v, c) => mix(v, b[n][c], k) / 255));
        };
        if (!gl) {
            canvas.remove();
            return { size() {}, draw(t) { root.style.background = `rgb(${colours(t)[0].map((v) => Math.round(v * 255))})`; } };
        }
        const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
        const program = gl.createProgram();
        gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
        gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
            precision highp float;
            uniform vec2 size; uniform vec3 high; uniform vec3 low;
            float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
            float bayer4(vec2 a){ return bayer2(.5 * a) * .25 + bayer2(a); }
            void main(){
                float y = gl_FragCoord.y / size.y;
                vec3 c = mix(low, high, smoothstep(-.05, .9, y));
                // Few colour steps, blended by an ordered pixel pattern
                gl_FragColor = vec4(floor(c * 96. + bayer4(gl_FragCoord.xy)) / 96., 1.);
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
                canvas.width = Math.ceil(W / 3);
                canvas.height = Math.ceil(H / 3);
                gl.viewport(0, 0, canvas.width, canvas.height);
                last = -1;
            },
            draw(t) {
                if (Math.abs(t - last) < 0.0005) return;
                last = t;
                const [high, low] = colours(t);
                gl.uniform2f(uSize, canvas.width, canvas.height);
                gl.uniform3fv(uHigh, high);
                gl.uniform3fv(uLow, low);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
            },
        };
    })();

    // ------------------------------------------------------------------ shapes
    // Each returns up to 152 places { x, y, s, c } inside a w x h box; squares without a place stay stars.
    const PALE = [233, 238, 246];
    const WARM = [255, 160, 102];
    const TYPE = { A: [255, 154, 92], B: [222, 214, 200], C: [98, 117, 155], pending: [233, 238, 246] };

    const DIGITS = {
        0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111',
        3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110',
        6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110',
        9: '01110100011000101111000010001001100', '%': '11000110010001000100010001001100011',
    };
    const number = (w, h, el) => {
        const text = el.dataset.text;
        const cells = [];
        let left = 0;
        for (const ch of text) {
            if (ch === ',') { cells.push([left, 6], [left, 7]); left += 2; continue; }
            const rows = DIGITS[ch];
            for (let i = 0; i < 35; i++) if (rows[i] === '1') cells.push([left + (i % 5), Math.floor(i / 5)]);
            left += 6;
        }
        const cols = left - 1;
        const cell = Math.min(w / cols, h / 7);
        const k = cells.length * 4 <= courses.length ? 2 : 1;
        const x0 = el.dataset.align === 'left' && W > 760 ? 0 : (w - cols * cell) / 2;
        const y0 = (h - 7 * cell) / 2;
        const s = cell / k;
        const places = [];
        cells.forEach(([cx, cy]) => {
            for (let i = 0; i < k * k; i++) places.push({ x: x0 + cx * cell + (i % k) * s + s / 2, y: y0 + cy * cell + Math.floor(i / k) * s + s / 2, s: s * 0.86, c: WARM });
        });
        return places;
    };

    // Any glyph, cut into as close to 152 squares as fits
    const glyph = (w, h, el) => {
        const size = 240;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.font = `600 ${size * 0.95}px "Hanken Grotesk", sans-serif`;
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(el.dataset.text, size / 2, size / 2);
        const data = x.getImageData(0, 0, size, size).data;
        const filled = (px, py) => data[(Math.min(size - 1, Math.round(py)) * size + Math.min(size - 1, Math.round(px))) * 4 + 3] > 120;
        let best = [];
        let step = 0;
        for (let s = 20; s > 5; s -= 0.25) {
            const found = [];
            for (let py = s / 2; py < size; py += s) for (let px = s / 2; px < size; px += s) if (filled(px, py)) found.push([px, py]);
            if (found.length <= courses.length && found.length > best.length) { best = found; step = s; }
        }
        const xs = best.map((p) => p[0]);
        const ys = best.map((p) => p[1]);
        const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        const scale = Math.min(w / (x2 - x1 + step), h / (y2 - y1 + step));
        return best.map(([px, py]) => ({ x: w / 2 + (px - (x1 + x2) / 2) * scale, y: h / 2 + (py - (y1 + y2) / 2) * scale, s: step * scale * 0.86, c: PALE }));
    };

    const FIELDS = [
        ['Arts, Humanities and Social Sciences', 'Arts and social sciences', '人文社科'],
        ['Business, Services and Management', 'Business and services', '商业与服务'],
        ['Science, Technology and Society', 'Science and technology', '科学与技术'],
        [null, 'Not listed', '未注明'],
    ];
    const SORTS = {
        type: { across: 8, narrow: 5, gap: 2, groups: () => ['A', 'B', 'C', 'pending'].map((t) => [typeName(t), (c) => c.type === t]) },
        weight: { across: 3, narrow: 2, gap: 0.7, groups: () => Array.from({ length: 11 }, (_, i) => [`${i * 10}%`, (c) => c.type !== 'pending' && Math.round(examWeight(c) / 10) === i]) },
        field: { across: 8, narrow: 5, gap: 2, groups: () => FIELDS.map(([key, en, cn]) => [say(en, cn), (c) => c.field === key]) },
    };
    let sort = 'type';
    const chart = (w, h, el) => {
        const { across, narrow, gap, groups } = SORTS[sort];
        const cols = W < 760 ? narrow : across;
        const list = groups().map(([label, test]) => [label, courses.map((c, i) => i).filter((i) => test(courses[i]))]);
        const rows = Math.max(...list.map(([, members]) => Math.ceil(members.length / cols)));
        const units = list.length * cols + (list.length - 1) * gap;
        const cell = Math.min(w / units, h / rows);
        const x0 = (w - units * cell) / 2;
        const places = new Array(courses.length).fill(null);
        const labels = $('.labels', el);
        labels.textContent = '';
        list.forEach(([label, members], g) => {
            const left = x0 + g * (cols + gap) * cell;
            const inset = Math.max(0, cols - members.length) / 2;
            members.forEach((index, n) => {
                places[index] = { x: left + ((n % cols) + 0.5 + inset) * cell, y: h - (Math.floor(n / cols) + 0.5) * cell, s: cell * 0.84, c: TYPE[courses[index].type], ring: courses[index].type === 'pending' };
            });
            if (!members.length) return;
            const span = document.createElement('span');
            span.style.left = `${left + (cols * cell) / 2}px`;
            if (sort === 'weight') span.textContent = label;
            else { const b = document.createElement('b'); b.textContent = members.length; span.append(b, label); span.style.width = `${(cols + gap * 0.9) * cell}px`; }
            labels.append(span);
        });
        return places;
    };

    const sun = (w, h) => {
        const cells = [];
        for (let y = -7.5; y < 8; y++) for (let x = -7.5; x < 8; x++) if (x * x + y * y < 46) cells.push([x, y]);
        const cell = Math.min(w, h) / 14.5;
        return cells.map(([x, y]) => ({ x: w / 2 + x * cell, y: h / 2 + y * cell, s: cell * 0.88, c: [mix(255, 236, clamp((y + 7) / 14)), mix(178, 98, clamp((y + 7) / 14)), mix(104, 44, clamp((y + 7) / 14))] }));
    };
    const horizon = (w, h) => courses.map((c, i) => ({ x: ((i + 0.5) * w) / courses.length, y: h / 2, s: Math.max(1.6, (w / courses.length) * 0.62), c: c.type === 'A' ? [214, 92, 34] : [138, 148, 164] }));
    const SHAPES = { number, glyph, chart, sun, horizon };

    // ------------------------------------------------------------------ squares
    const canvas = $('#squares');
    const ctx = canvas.getContext('2d');
    // Repeatable "random" numbers, so the stars are the same on every visit
    const seeded = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
    const squares = courses.map((c, i) => ({
        x: 0, y: 0, s: 2, a: 0, c: PALE.slice(),
        sx: seeded(i), sy: seeded(i + 500), size: 1.6 + seeded(i + 900) * 2.6, glow: 0.25 + seeded(i + 1300) * 0.6, order: seeded(i + 1700), speed: 3.6 + seeded(i + 2100) * 3,
    }));
    const forms = $$('[data-form]').map((el) => ({ el, shape: SHAPES[el.dataset.form], places: [], top: 0, step: el.closest('.step') }));
    const steps = $('.steps');
    const dawn = $('.dawn');
    const pointer = { x: -999, y: -999 };
    let picked = -1;
    let morning = 0;

    const layout = () => {
        W = root.clientWidth;
        H = window.innerHeight;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sky.size();
        const y = window.scrollY;
        const stepList = $$('.step');
        forms.forEach((form) => {
            const { el } = form;
            form.places = form.shape(el.clientWidth, el.clientHeight, el);
            // The scroll positions between which the squares hold this shape
            const pinned = form.step ? steps : el.closest('.dawn');
            if (form.step) {
                const box = steps.getBoundingClientRect();
                const travel = box.height - H;
                const i = stepList.indexOf(form.step);
                form.from = box.top + y + (travel * i) / stepList.length + (i ? 0 : -H * 0.12);
                form.to = box.top + y + (travel * (i + 1)) / stepList.length;
            } else if (pinned) {
                const box = pinned.getBoundingClientRect();
                form.from = box.top + y - H * 0.1;
                form.to = box.bottom + y - H * 0.75;
            } else {
                const box = el.getBoundingClientRect();
                form.from = box.bottom + y - H * 1.02;
                form.to = box.top + y - H * 0.02;
            }
        });
    };

    const progressOf = (el) => { const box = el.getBoundingClientRect(); return clamp(-box.top / Math.max(1, box.height - H)); };

    let before = 0;
    const frame = (now) => {
        const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
        before = now;
        const quiet = still.matches;
        const y = window.scrollY;

        // The hour: the night passes slowly until the dawn scene, where the sun comes up
        const dawnTop = dawn.getBoundingClientRect().top + y;
        const up = progressOf(dawn);
        morning = y < dawnTop ? 0.3 * clamp(y / dawnTop) : 0.3 + 0.7 * clamp(up / 0.62);
        sky.draw(morning);
        $('.words', dawn).classList.toggle('is-up', up > 0.56);

        const active = forms.find((f) => y >= f.from && y <= f.to);
        const box = active && active.el.getBoundingClientRect();
        let shift = 0;
        if (active) {
            // The sun climbs into place
            const lift = active.shape === sun ? (1 - clamp(up / 0.6)) ** 2 * H * 0.62 : 0;
            const top = box.top + lift;
            shift = active === frame.last ? top - active.top : 0;
            active.top = top;
        }
        const since = active === frame.last ? frame.since + dt : 0;
        frame.last = active;
        frame.since = since;

        ctx.clearRect(0, 0, W, H);
        squares.forEach((q, i) => {
            const place = active && active.places[i];
            const joined = place && (quiet || since > q.order * 0.45);
            let tx; let ty; let ts; let ta; let tc;
            if (joined) {
                tx = box.left + place.x;
                ty = active.top + place.y;
                ts = place.s;
                ta = 1;
                tc = place.c;
                q.y += shift;
                if (i === picked && active.shape === chart) { ts *= 1.35; tc = [255, 255, 255]; }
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
            if (joined && place.ring) {
                ctx.strokeStyle = colour;
                ctx.lineWidth = 1.5;
                ctx.strokeRect(q.x - q.s / 2 + 0.75, q.y - q.s / 2 + 0.75, q.s - 1.5, q.s - 1.5);
            } else {
                ctx.fillStyle = colour;
                ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s);
            }
        });
        requestAnimationFrame(frame);
    };
    window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY; } }, { passive: true });

    // Sorting the courses, and naming the one under the pointer
    const courseBox = $('.courses');
    const reading = $('.course-name');
    const hint = () => (touch.matches ? say('Tap a square to see the course.', '点一个方块，看看是哪门课。') : say('Point at a square to see the course.', '把鼠标移到方块上，看看是哪门课。'));
    const pick = (e) => {
        const box = courseBox.getBoundingClientRect();
        const { places } = forms.find((f) => f.el === courseBox);
        const [px, py] = [e.clientX - box.left, e.clientY - box.top];
        const near = places.findIndex((p) => p && Math.abs(p.x - px) <= p.s * 0.62 && Math.abs(p.y - py) <= p.s * 0.62);
        if (near === picked) return;
        picked = near;
        if (near < 0) { reading.textContent = hint(); return; }
        const c = courses[near];
        const weight = examWeight(c);
        const detail = c.type === 'pending' ? typeName('pending') : weight ? say(`exams ${weight}%`, `考试占 ${weight}%`) : say('no exams', '没有考试');
        reading.textContent = `${c.code}  ${courseName(c)}${say(', ', '，')}${detail}`;
    };
    courseBox.addEventListener('pointermove', pick);
    courseBox.addEventListener('pointerdown', pick);
    courseBox.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { picked = -1; reading.textContent = hint(); } });
    $$('.sorts button').forEach((button) => button.addEventListener('click', () => {
        sort = button.dataset.sort;
        $$('.sorts button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        picked = -1;
        reading.textContent = hint();
        layout();
    }));

    // ------------------------------------------------------------------ demo
    const demo = (() => {
        const el = $('.demo');
        const DOT = { A: '#1f9d55', B: '#c98500', C: '#d9342b', pending: '#8b92a0' };
        const ICONS = '<svg viewBox="0 0 70 13" aria-hidden="true"><path d="M0 9h3v4H0zM5 6.500h3v6.500H5zM10 4h3v9h-3zM15 1h3v12h-3z"/><path d="M32 12.500 29.600 10a3.400 3.400 0 0 1 4.800 0ZM27.400 7.800a6.500 6.500 0 0 1 9.200 0l-1.400 1.400a4.500 4.500 0 0 0-6.400 0ZM25.200 5.600a9.600 9.600 0 0 1 13.600 0l-1.400 1.400a7.600 7.600 0 0 0-10.800 0Z"/><rect x="44" y="1.500" width="21" height="10" rx="3"/><path d="M66.500 5v3a1.700 1.700 0 0 0 0-3Z"/></svg>';
        const QUESTIONS = [
            [['Any writing courses with no exam?', '有没有写作类、没有考试的课？'], (c) => /writ/i.test(c.en) && c.type === 'A'],
            [['Can I learn a language without a final?', '想学语言，有没有不用期末考的？'], (c) => /korean|language/i.test(c.en) && c.type === 'B'],
            [['No exam and no group work?', '没有考试，也没有小组作业？'], (c) => c.type === 'A' && !c.tasks.some(([task]) => /group/i.test(task))],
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
            $('.d-title', el).textContent = say('Taylor’s Free Elective Guider', 'Taylor’s 选修课指南');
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
        render();
        return {
            render,
            // The scroll sets the phone up for each step; after that it belongs to the visitor
            step(i) {
                timers.forEach(clearTimeout);
                timers = [];
                state.open = null;
                sheet();
                const view = i === 2 ? 'chat' : 'list';
                const changed = view !== state.view;
                state.view = view;
                show();
                if (i === 0) { state.type = null; list(); later(() => { state.type = 'A'; list(); }, 1000); }
                if (i === 1) later(() => { state.open = 'PSY60204'; sheet(); }, 350);
                if (i === 2 && changed) { state.question = 0; chat(); }
            },
        };
    })();
    let step = -1;
    const onScroll = () => {
        const box = steps.getBoundingClientRect();
        if (box.top > H || box.bottom < 0) return;
        const list = $$('.step');
        const next = Math.min(list.length - 1, Math.floor(progressOf(steps) * list.length));
        if (next === step) return;
        step = next;
        list.forEach((s, i) => s.classList.toggle('is-now', i === step));
        demo.step(step);
    };

    // ------------------------------------------------------------------ before / after
    $$('[data-compare]').forEach((box) => {
        const range = $('input', box);
        range.addEventListener('input', () => box.style.setProperty('--cut', `${range.value}%`));
    });

    // ------------------------------------------------------------------ visits
    const visits = (() => {
        const board = $('.chart canvas');
        const x = board.getContext('2d');
        const note = $('.day-note');
        const EVENTS = {
            '2026-11-10': ['launch night', '上线当晚'],
            '2026-11-11': ['the redesign', '界面改版'],
            '2026-11-12': ['iPhone bug fixed', '修好 iPhone 上的问题'],
            '2026-11-14': ['the community opens', '社区上线'],
            '2026-11-16': ['registration Monday', '选课的星期一'],
            '2026-11-17': ['an AI update failed and was rolled back in 27 minutes', 'AI 更新失败，27 分钟内撤回'],
            '2026-12-10': ['course sorting added', '课程列表加入排序'],
            '2026-12-20': ['reply notifications added', '加入回复提醒'],
        };
        const top = Math.max(...visitors.map(([, n]) => n));
        let started = 0;
        let on = -1;
        let col = 0;
        let running = false;
        const hintText = () => (touch.matches ? say('Each pixel is one visitor. Tap a day to see what happened.', '一个像素就是一位访客。点一天，看看发生了什么。') : say('Each pixel is one visitor. Point at a day to see what happened.', '一个像素就是一位访客。把鼠标移到某一天，看看发生了什么。'));
        const draw = (now) => {
            const w = board.clientWidth;
            const across = w > 700 ? 4 : 3;
            col = w / visitors.length;
            const cell = (col * 0.84) / across;
            const h = Math.ceil(top / across) * cell + 44;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            if (board.width !== Math.round(w * dpr) || board.height !== Math.round(h * dpr)) {
                board.style.height = `${h}px`;
                board.width = Math.round(w * dpr);
                board.height = Math.round(h * dpr);
            }
            x.setTransform(dpr, 0, 0, dpr, 0, 0);
            x.clearRect(0, 0, w, h);
            const t = started ? (still.matches ? 1e9 : now - started) : 0;
            let busy = false;
            visitors.forEach(([day, n], d) => {
                const peak = day === '2026-11-16' || day === '2026-11-23';
                x.fillStyle = d === on ? '#151b28' : peak ? '#df6420' : '#8692a6';
                for (let i = 0; i < n; i++) {
                    const line = Math.floor(i / across);
                    const p = clamp((t - d * 38 - line * 9) / 620);
                    if (p < 1) busy = true;
                    if (p <= 0) continue;
                    x.globalAlpha = p;
                    x.fillRect(d * col + col * 0.08 + (i % across) * cell, h - (line + 1) * cell - (1 - p) ** 3 * 46, cell * 0.84, cell * 0.84);
                }
                if (peak || (day === '2026-11-10' && w > 700)) {
                    const p = clamp((t - d * 38 - 700) / 600);
                    if (p < 1) busy = true;
                    x.globalAlpha = p;
                    x.fillStyle = '#151b28';
                    x.font = `500 ${w > 700 ? 24 : 17}px "Hanken Grotesk", sans-serif`;
                    x.textAlign = d ? 'center' : 'left';
                    x.fillText(n, d ? (d + 0.5) * col : 0, h - Math.ceil(n / across) * cell - 12);
                }
            });
            x.globalAlpha = 1;
            running = started > 0 && busy;
            if (running) requestAnimationFrame(draw);
        };
        const redraw = () => { if (!running) draw(performance.now()); };
        new IntersectionObserver(([entry], watch) => {
            if (!entry.isIntersecting) return;
            watch.disconnect();
            started = performance.now();
            redraw();
        }, { threshold: 0.35 }).observe(board);
        const point = (e) => {
            const d = clamp(Math.floor((e.clientX - board.getBoundingClientRect().left) / col), 0, visitors.length - 1);
            if (d === on) return;
            on = d;
            const [day, n] = visitors[d];
            const date = new Date(`${day}T00:00:00`).toLocaleDateString(say('en-GB', 'zh-CN'), { day: 'numeric', month: 'long' });
            const event = EVENTS[day] ? say(', ', '，') + say(...EVENTS[day]) : '';
            note.textContent = say(`${date}: ${n} visitor${n === 1 ? '' : 's'}${event}`, `${date}：${n} 位访客${event}`);
            redraw();
        };
        board.addEventListener('pointermove', point);
        board.addEventListener('pointerdown', point);
        const reset = () => { on = -1; note.textContent = hintText(); redraw(); };
        board.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') reset(); });
        return { reset };
    })();

    // ------------------------------------------------------------------ start
    const words = () => { picked = -1; reading.textContent = hint(); visits.reset(); demo.render(); layout(); };
    document.addEventListener('ws:language', words);
    window.addEventListener('resize', () => { layout(); visits.reset(); onScroll(); });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('load', () => { layout(); onScroll(); });
    document.fonts.ready.then(words);
    layout();
    squares.forEach((q) => { q.x = q.sx * W; q.y = q.sy * H; });
    onScroll();
    requestAnimationFrame(frame);
})();
