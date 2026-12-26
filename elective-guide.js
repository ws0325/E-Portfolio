// Case study page for Taylor's Free Elective Guide: what moves in its pictures. Each movement explains one thing, plays once when somebody gets
// there, and then the picture stays as it is. When that is, and where the page rests, is up to scenes.js and stops.js.
// The courses, the syllabi and the statistics are in elective-guide-data.js.
(() => {
    const { courses, syllabi } = window.GUIDE;
    const views = window.GUIDE.views.filter(([day]) => day <= '2026-11-26'); // the time around the two days of registration
    const zh = () => document.documentElement.lang.startsWith('zh'), say = (en, cn) => (zh() ? cn : en);
    const clean = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const examWeight = (c) => c.tasks.reduce((sum, [, weight, exam]) => sum + (exam ? weight : 0), 0);
    const byCode = [...courses].sort((a, b) => (a.code < b.code ? -1 : 1)), course = (code) => courses.find((c) => c.code === code);

    // ---- The guide's own signs: a circle for how much exam there is, a bar for what the grade is made of
    const RING = '<path d="M8.9 1.9C5.2 1.4 2.1 3.9 1.9 7.6c-.2 3.7 2.5 6.4 6 6.5 3.5 0 6.2-2.6 6.2-6.1 0-3.2-2.2-5.7-5.7-6.2"/>';
    const MARKS = { A: RING, B: `<path class="core" d="M8.2 1.9c3.6.1 5.9 2.8 5.9 6.1 0 3.4-2.5 6-6 6.1Z"/>${RING}`, C: `<circle class="core" cx="8" cy="8" r="6.1"/>${RING}`, pending: '<circle cx="8" cy="8" r="6.1" stroke-dasharray="2.9 1.9"/>' };
    const KINDS = { A: ['No exam', '无考试'], B: ['Quiz', '有小测'], C: ['Exam', '期末考'], pending: ['Unverified', '待核实'] };
    const mark = (type) => `<svg class="mk" viewBox="0 0 16 16" aria-hidden="true">${MARKS[type]}</svg>`;
    const split = (c) => `<div class="split">${c.tasks.map(([, weight, exam]) => `<span class="${exam ? 'exam' : ''}" style="--part:${weight}">${weight}%</span>`).join('')}</div>`;
    const row = (c) => `<b>${clean(zh() ? c.zh : c.en)}</b><em>${mark(c.type)}${say(...KINDS[c.type])}</em><span class="sub">${c.code}${zh() ? `　${clean(c.en)}` : ''}</span>${split(c)}`;

    // ---- 152 circles in a chart. Each is pulled to its place on the axis and pushed away by its neighbours until nothing overlaps
    const FIELDS = [
        ['Arts, Humanities and Social Sciences', 'Arts and social sciences', '人文社科'],
        ['Business, Services and Management', 'Business and services', '商业与服务'],
        ['Science, Technology and Society', 'Science and technology', '科学与技术'],
        [null, 'Not listed', '未注明'],
    ];
    const seeded = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; // the same "random" numbers on every visit
    const settle = (dots, h) => {
        for (let n = 0; n < 260; n++) {
            const pull = 0.09 * (1 - n / 300);
            dots.forEach((d) => { d.x += (d.tx - d.x) * pull; d.y += (h / 2 - d.y) * pull; });
            for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
                const a = dots[i], b = dots[j], dx = b.x - a.x, dy = b.y - a.y, need = a.r + b.r + 1.6, far = dx * dx + dy * dy;
                if (far >= need * need || far === 0) continue;
                const d = Math.sqrt(far), push = ((need - d) / d) * 0.5;
                a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push;
            }
            dots.forEach((d) => { d.y = Math.min(h - d.r, Math.max(d.r, d.y)); });
        }
    };

    // ---- The syllabus of the accounting course on paper: where every word stands. One unit is one px of type that is 10 px high. The words up to
    // the table with the assessments are the real ones, of all the others only the length is known
    const [SHEET, HIGH, EDGE] = [520, 736, 38], FACE = "'Inter', -apple-system, 'Helvetica Neue', Arial, sans-serif";
    const typeset = () => {
        const pen = document.createElement('canvas').getContext('2d'), lines = window.GUIDE.syllabus.map((l) => [l.slice(0, l.indexOf(' ')), l.slice(l.indexOf(' ') + 1).split('|')]);
        const last = lines.findIndex(([kind, cells]) => kind === 't' && cells[1] === 'Final Examination'), wide = SHEET - 2 * EDGE, words = [], rules = [];
        const SIZE = { h1: 1.7, h2: 1.3, h3: 1.12, h4: 1, p: 1, t: 0.94 };
        let page = 0, y = EDGE, table = null;
        const need = (h) => { if (y + h > HIGH - EDGE) { page++; y = EDGE; } };
        const parts = (text, i, f, bold) => { pen.font = `${bold ? 600 : 400} 10px ${FACE}`; return (i > last ? [...text].map((c) => [null, parseInt(c, 36) * 5.2]) : text.split(' ').map((t) => [t, pen.measureText(t).width])).map(([t, w]) => [t, w * f]); };
        const flow = (list, room, f) => { let x = 0, n = 0; const at = list.map(([t, w]) => { if (x && x + w > room) { x = 0; n++; } const place = [t, w, x, n]; x += w + 2.9 * f; return place; }); return [at, n + 1]; };
        for (let i = 0; i < lines.length; i++) {
            const [kind, cells] = lines[i], f = SIZE[kind], bold = kind[0] === 'h';
            if (kind !== 't') {
                const [at, n] = flow(parts(cells[0], i, f, bold), wide, f), step = 13.2 * f;
                if (bold) { y += y > EDGE ? 7 * f : 0; need(step * n + 40); }
                for (let k = 0; k < n; k++) { need(step); at.filter((w) => w[3] === k).forEach(([t, w, x]) => words.push({ page, x: EDGE + x, y: y + step * 0.75, w, f, t, bold })); y += step; }
                y += 5;
                continue;
            }
            // A table: its columns share the width by what is in them
            let to = i;
            while (lines[to + 1]?.[0] === 't') to++;
            const rows = lines.slice(i, to + 1).map(([, c], k) => c.map((text) => parts(text, i + k, f, !k))), natural = rows[0].map((_, c) => Math.max(...rows.map((r) => (r[c] || []).reduce((sum, [, w]) => sum + w + 2.9 * f, 0))) + 12);
            let cap = wide;
            while (natural.reduce((sum, w) => sum + Math.min(w, cap), 0) > wide && cap > 40) cap -= 4;
            const cols = natural.map((w) => Math.min(w, cap)), mine = to === last;
            rows.forEach((r, k) => {
                const flows = r.map((cell, c) => flow(cell, cols[c] - 10, f)), h = Math.max(...flows.map(([, n]) => n)) * 12 + 5;
                need(h);
                if (mine && !k) table = { page, x: EDGE, y, w: cols.reduce((a, b) => a + b, 0), h: 0 };
                const lit = mine && (k === 1 || k === rows.length - 1);
                flows.forEach(([at], c) => { const left = EDGE + cols.slice(0, c).reduce((a, b) => a + b, 0); at.forEach(([t, w, x, n]) => words.push({ page, x: left + x, y: y + 11 + n * 12, w, f, t, bold: !k, lit })); });
                y += h;
                rules.push({ page, x: EDGE, y: y - 0.5, w: cols.reduce((a, b) => a + b, 0) });
                if (mine) table.h = y - table.y;
            });
            y += 9;
            i = to;
        }
        return { words, rules, table, count: page + 1 };
    };

    const LENGTHS = syllabi.map(([v, at, many], i) => ({ i, v, at, many })).sort((a, b) => b.v - a.v), ROOM = 120; // ROOM: what there is around the papers for the magnifying glass

    const SMOOTH = (points) => { // a curve through all points that never rises above a real value
        const n = points.length, d = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
        const m = points.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
        return points.slice(1).reduce((path, [x, y], i) => { const [a, b] = points[i], k = (x - a) / 3; return `${path}C${a + k} ${b + m[i] * k} ${x - k} ${y - m[i + 1] * k} ${x} ${y}`; }, `M${points[0]}`);
    };
    const EVENTS = { '2026-11-10': ['launch', '上线'], '2026-11-11': ['first redesign', '第一次改版'], '2026-11-12': ['details fixed', '详情修复'], '2026-11-14': ['community', '社区上线'], '2026-11-16': ['registration opens', '开放选课'], '2026-11-23': ['opens again', '再次开放'] };
    const dateName = (day) => { const d = new Date(`${day}T00:00:00`); return zh() ? `${d.getMonth() + 1} 月 ${d.getDate()} 日`.replace(/ /g, '\u00a0') : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };

    const low = matchMedia('(max-height: 520px), (max-width: 860px) and (orientation: portrait) and (max-height: 740px)'); // little room: one course is enough to compare

    window.wsScenes(({ all, one, calm, upright, clamp, mix, curve, wire, after, during, show, hide, row: inTurn, size, top }) => {
        const none = { make() {}, play() {} };
        const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
        // One of several screens in a phone, and the button that belongs to it
        const turn = (s, i) => { all('.page', s.picture).forEach((el, k) => el.classList.toggle('on', k === i)); all('.beside button', s.picture).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); };
        const turns = (s) => all('.beside button', s.picture).forEach((b, i) => b.addEventListener('click', () => { s.timers.forEach(clearTimeout); s.timers.clear(); s.run++; s.done = true; s.whole?.(); turn(s, i); }));
        return {
            open: none,
            end: none,

            // The same question, again and again
            ask: {
                make() {},
                play(s) { inTurn(s, all('.bubble', s.picture), 300, 330); },
            },

            // One syllabus: somebody goes through it with a magnifying glass until there is the table. Then it is one of 152
            paper: {
                make(s) {
                    s.box = one('.papers', s.picture); s.canvas = one('canvas', s.box); s.pen = s.canvas.getContext('2d'); s.cut = one('.cut', s.picture); s.caption = one('.caption', s.picture);
                    [s.dealt, s.lit, s.all] = [0, 0, 0]; s.lens = null; s.told = false;
                    const pick = (e) => {
                        if (s.all < 1) return;
                        const b = s.box.getBoundingClientRect(), [x, y] = [e.clientX - b.left, e.clientY - b.top], near = s.strips.find((r) => x > r.x - r.w * 0.2 && x < r.x + r.w * 1.2 && y > r.y - 4 && y < r.y + r.h + 6);
                        this.name(s, near ? near.i : -1);
                    };
                    wsStops.hand(s.box, pick, pick);
                    s.box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && s.all === 1) this.name(s, -1); });
                },
                name(s, i) {
                    if (i === s.named) return;
                    this.tell(s, i);
                    this.draw(s);
                },
                tell(s, i) {
                    s.named = i;
                    const words = [say('The syllabus of Introduction to Accounting. Every small bar is a word.', '《会计学导论》的大纲，<wbr>每一小条是一个单词。'), say('One sheet for every syllabus: the longer, the more words. Blue is the table you need.', '每一张是一份大纲，<wbr>越长字越多，<wbr>蓝色是考核表格的位置。'), i < 0 ? '' : `<b>${clean(zh() ? byCode[i].zh : byCode[i].en)}</b>${say(', ', '，<wbr>')}${syllabi[i][0].toLocaleString('en')} ${say('words', '个英文单词')}`], now = i >= 0 ? 2 : Number(s.beat === 1);
                    s.caption.innerHTML = words.map((text, k) => `<span${k === now ? ' class="now"' : ''}>${text}</span>`).join('');
                },
                lay(s) {
                    s.doc ??= typeset();
                    this.tell(s, -1); // first, for the papers get the room it leaves
                    const w = s.box.clientWidth, h = s.box.clientHeight, dpr = Math.min(3, devicePixelRatio || 1), n = s.doc.count, tall = HIGH / SHEET;
                    [s.w, s.h, s.dpr] = [w, h, dpr];
                    [s.canvas.width, s.canvas.height] = [(w + 2 * ROOM) * dpr, (h + 2 * ROOM) * dpr];
                    Object.assign(s.canvas.style, { width: `${w + 2 * ROOM}px`, height: `${h + 2 * ROOM}px` });
                    // The pages as large as they fit
                    const gap = Math.max(8, Math.min(w, h) * 0.026);
                    let best = { wide: 0 };
                    for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols), wide = Math.min((w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows / tall); if (wide > best.wide) best = { wide, cols, rows }; }
                    const { wide, cols, rows } = best, [left, up] = [(w - cols * wide - (cols - 1) * gap) / 2, (h - rows * wide * tall - (rows - 1) * gap) / 2];
                    s.sheets = Array.from({ length: n }, (_, i) => ({ x: left + (i % cols) * (wide + gap), y: up + Math.floor(i / cols) * (wide * tall + gap), w: wide, h: wide * tall }));
                    s.prints = s.sheets.map((r, i) => { const c = document.createElement('canvas'); [c.width, c.height] = [Math.ceil(r.w * dpr), Math.ceil(r.h * dpr)]; const pen = c.getContext('2d'); pen.scale(dpr, dpr); this.page(s, pen, i, 0, 0, r.w); return c; });
                    // And all syllabi, the longest first: as large as they fit
                    const long = LENGTHS[0].v, rowsOf = (c) => Array.from({ length: Math.ceil(LENGTHS.length / c) }, (_, r) => (LENGTHS[r * c].v / long) * 2.3 + 0.36);
                    let cell = 0, across = 0;
                    for (let c = 8; c <= 60; c++) { const v = Math.min(w / c, h / rowsOf(c).reduce((a, b) => a + b, -0.36)); if (v > cell) [cell, across] = [v, c]; }
                    const deep = rowsOf(across), x0 = (w - (across - 0.28) * cell) / 2, y0 = (h - (deep.reduce((a, b) => a + b, 0) - 0.36) * cell) / 2;
                    s.strips = LENGTHS.map(({ i, v, at, many }, n) => { const [c, r] = [n % across, Math.floor(n / across)], high = Math.max(v / long * 2.3, 0.2) * cell; return { i, x: x0 + c * cell, y: y0 + deep.slice(0, r).reduce((a, b) => a + b, 0) * cell, w: cell * 0.72, h: high, at: (at / v) * high, many: many ? Math.max(2.2, (many / v) * high) : 0, late: Math.hypot(c / across, r / deep.length) / 1.42 }; });
                    s.own = s.strips.find((r) => byCode[r.i].code === 'ACC60104');
                    // The table that is found, and where it is shown large
                    const t = s.doc.table, sheet = s.sheets[t.page], k = sheet.w / SHEET, b = [s.box.offsetLeft, s.box.offsetTop], from = { x: b[0] + sheet.x + t.x * k, y: b[1] + sheet.y + t.y * k, w: t.w * k, h: t.h * k };
                    s.goal = [sheet.x + (t.x + t.w * 0.38) * k, sheet.y + (t.y + t.h * 0.55) * k];
                    const room = s.picture.clientWidth, large = Math.min(room - 8, 460), x = clamp(from.x + from.w / 2 - large / 2, 4, room - large - 4), y = from.y + from.h + Math.max(40, h * 0.09);
                    s.cut.style.cssText = `--x:${x}px;--y:${y}px;--wide:${large}px;--from:${from.x + from.w / 2 - x}px ${from.y + from.h / 2 - y}px`;
                    const svg = top(s);
                    all('.wires.over', s.picture).forEach((el) => el.remove());
                    svg.classList.add('over');
                    s.wires = [[[from.x, from.y + from.h], [x + 5, y]], [[from.x + from.w, from.y + from.h], [x + large - 5, y]]].map((line) => { const l = wire(svg, line); l.style.setProperty('--for', '0.45s'); return l; });
                    this.draw(s);
                },
                // A page: thin bars for words, or through the glass the words themselves
                page(s, pen, i, x, y, w, near = null) {
                    const k = w / SHEET, h = HIGH * k;
                    pen.fillStyle = '#fffdfa'; pen.fillRect(x, y, w, h);
                    pen.strokeStyle = 'rgba(22, 20, 18, 0.3)'; pen.lineWidth = near ? 1.6 : 0.8; pen.strokeRect(x + 0.4, y + 0.4, w - 0.8, h - 0.8);
                    pen.fillStyle = 'rgba(22, 20, 18, 0.16)';
                    s.doc.rules.forEach((r) => { if (r.page === i) pen.fillRect(x + r.x * k, y + r.y * k, r.w * k, Math.max(0.5, 0.7 * k)); });
                    s.doc.words.forEach((v) => {
                        if (v.page !== i) return;
                        const [a, b, c] = [x + v.x * k, y + v.y * k, v.w * k];
                        if (near && (a > near[0] + near[2] || a + c < near[0] - near[2] || b < near[1] - near[2] || b - 12 * k > near[1] + near[2])) return;
                        pen.fillStyle = v.bold ? '#161412' : near ? '#3b3733' : '#8b8680';
                        if (near && v.t) { pen.font = `${v.bold ? 600 : 400} ${10 * v.f * k}px ${FACE}`; pen.fillText(v.t, a, b); } else pen.fillRect(a, b - 5.6 * v.f * k, c, Math.max(0.7, 5 * v.f * k));
                    });
                },
                draw(s) {
                    const { pen, w, h, dpr, own } = s, t = ease(clamp(s.all)), n = s.sheets.length;
                    pen.setTransform(dpr, 0, 0, dpr, ROOM * dpr, ROOM * dpr);
                    pen.clearRect(-ROOM, -ROOM, w + 2 * ROOM, h + 2 * ROOM);
                    if (s.all < 1) s.sheets.forEach((r, i) => {
                        const come = clamp(s.dealt * (n + 3) / 3 - i / 3), rise = (1 - ease(come)) * 26;
                        if (come <= 0) return;
                        pen.globalAlpha = Math.min(1, come * 1.6);
                        pen.drawImage(s.prints[i], mix(r.x, own.x, t), mix(r.y + rise, own.y + (own.h * i) / n, t), mix(r.w, own.w, t), mix(r.h, own.h / n, t));
                    });
                    pen.globalAlpha = 1;
                    if (s.lit > 0 && s.all === 0) { // the two lines that count
                        const r = s.sheets[s.doc.table.page], k = r.w / SHEET;
                        pen.fillStyle = `rgba(31, 79, 209, ${s.lit})`;
                        s.doc.words.forEach((v) => { if (v.lit) pen.fillRect(r.x + v.x * k, r.y + (v.y - 6.2 * v.f) * k, v.w * k, Math.max(1.2, 6.2 * v.f * k)); });
                    }
                    if (s.all > 0) s.strips.forEach((r) => {
                        const come = r === own ? clamp((s.all - 0.86) / 0.14) : clamp(s.all * 2.1 - 0.35 - r.late);
                        if (come <= 0) return;
                        const up = r === own ? 0 : (1 - ease(come)) * 10, named = r.i === s.named || (r === own && s.named < 0);
                        pen.globalAlpha = come;
                        pen.fillStyle = '#fffdfa'; pen.fillRect(r.x, r.y + up, r.w, r.h);
                        pen.fillStyle = named ? 'rgba(22, 20, 18, 0.55)' : 'rgba(22, 20, 18, 0.26)';
                        for (let y = 2.6, k = 0; y < r.h - 1.6; y += 2.8, k++) if (y < r.at - 1.2 || y > r.at + r.many + 0.4) pen.fillRect(r.x + r.w * 0.12, r.y + up + y, r.w * (seeded(r.i * 31 + k) > 0.82 ? 0.42 : 0.76), 0.9);
                        if (r.many) { pen.fillStyle = '#1f4fd1'; pen.fillRect(r.x + r.w * 0.12, r.y + up + r.at, r.w * 0.76, r.many); }
                        pen.strokeStyle = named ? '#161412' : 'rgba(22, 20, 18, 0.34)'; pen.lineWidth = named ? 1.8 : 0.8; pen.strokeRect(r.x, r.y + up, r.w, r.h);
                    });
                    pen.globalAlpha = 1;
                    if (s.lens) { // the magnifying glass: what lies below it is drawn again, larger and with its words
                        const [fx, fy, show] = s.lens, r = clamp(Math.min(w, h) * 0.155, 54, 118), k = clamp(r / 68, 1.12, 1.5), much = k / (s.sheets[0].w / SHEET), cx = clamp(fx, r * 0.9, w - r * 0.9), cy = fy; // whole, also where the paper lies at the edge of the screen
                        pen.save();
                        pen.globalAlpha = show;
                        pen.lineCap = 'round';
                        const a = Math.PI * 0.27, arm = (from, to, color, line) => { pen.strokeStyle = color; pen.lineWidth = line; pen.beginPath(); pen.moveTo(cx + Math.cos(a) * from, cy + Math.sin(a) * from); pen.lineTo(cx + Math.cos(a) * to, cy + Math.sin(a) * to); pen.stroke(); };
                        arm(r, r * 1.92, '#161412', r * 0.17); arm(r * 1.3, r * 1.9, '#ff8552', r * 0.095);
                        pen.beginPath(); pen.arc(cx, cy, r, 0, Math.PI * 2); pen.clip();
                        pen.fillStyle = '#e9e4dc'; pen.fillRect(cx - r, cy - r, 2 * r, 2 * r);
                        s.sheets.forEach((p, i) => { const [x, y] = [cx + (p.x - fx) * much, cy + (p.y - fy) * much]; if (x < cx + r && x + p.w * much > cx - r && y < cy + r && y + p.h * much > cy - r) this.page(s, pen, i, x, y, p.w * much, [cx, cy, r]); });
                        pen.restore();
                        pen.globalAlpha = show;
                        pen.strokeStyle = '#161412'; pen.lineWidth = Math.max(4, r * 0.062); pen.beginPath(); pen.arc(cx, cy, r, 0, Math.PI * 2); pen.stroke();
                        pen.globalAlpha = 1;
                    }
                },
                found(s) { s.lit = 1; s.told = true; s.lens = null; this.draw(s); show(s.cut); s.wires.forEach((l) => l.classList.add('grown')); },
                play(s, beat) {
                    s.named = null;
                    this.name(s, -1);
                    if (beat === 1) {
                        hide(s.cut); s.wires.forEach((l) => l.classList.remove('grown'));
                        [s.dealt, s.told, s.lens] = [1, true, null];
                        const from = s.all;
                        if (from < 1) after(s, s.lit ? 260 : 0, () => during(s, 1700 * (1 - from), (t) => { s.all = mix(from, 1, t); this.draw(s); }));
                        return;
                    }
                    if (s.all > 0) { const from = s.all; during(s, 900 * from, (t) => { s.all = from * (1 - t); this.draw(s); }, () => { s.all = 0; this.found(s); }); return; }
                    if (s.told) { s.dealt = 1; this.found(s); return; }
                    const at = (page, x, y) => { const r = s.sheets[page]; return [r.x + r.w * x, r.y + r.h * y]; };
                    const path = curve([at(0, 0.34, 0.3), at(0, 0.66, 0.35), at(0, 0.32, 0.43), at(0, 0.68, 0.52), at(0, 0.34, 0.61), at(0, 0.8, 0.7), s.goal]), steps = path.length - 1;
                    [s.dealt, s.lit, s.lens] = [0, 0, null];
                    during(s, 900, (t) => { s.dealt = t; this.draw(s); }, () => during(s, 3600, (t) => {
                        const v = (t < 0.86 ? t / 0.86 : 1) ** 0.96 * steps, i = Math.min(steps - 1, Math.floor(v)), [a, b] = [path[i], path[i + 1]];
                        s.lens = [mix(a[0], b[0], v - i), mix(a[1], b[1], v - i), clamp(t / 0.06)];
                        this.draw(s);
                    }, () => { s.lit = 1; this.draw(s); after(s, 520, () => { this.found(s); }); }));
                },
            },

            courses: {
                make(s) {
                    s.field = one('.dots', s.picture); s.reading = one('.reading', s.picture); s.sort = 'weight'; s.picked = null;
                    s.dots = courses.map((c, i) => { const el = document.createElement('i'); el.className = c.type; s.field.append(el); return { c, el, late: seeded(i + 40) * 0.5 }; });
                    all('.sorts button', s.picture).forEach((b) => b.addEventListener('click', () => {
                        s.sort = b.dataset.sort; s.sorted = true;
                        all('.sorts button', s.picture).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
                        this.lay(s);
                    }));
                    const pick = (e) => {
                        const box = s.field.getBoundingClientRect(), [x, y] = [e.clientX - box.left, e.clientY - box.top];
                        const near = s.dots.map((d) => [Math.hypot(d.x - x, d.y - y) - d.r, d]).sort((a, b) => a[0] - b[0])[0];
                        this.tell(s, near[0] < 16 ? near[1] : null);
                    };
                    wsStops.hand(s.field, pick, pick);
                    s.field.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') this.tell(s, null); });
                },
                tell(s, dot) {
                    if (dot !== s.picked) { s.picked?.el.classList.remove('picked'); dot?.el.classList.add('picked'); }
                    s.picked = dot;
                    const c = dot?.c, exam = c && examWeight(c);
                    s.reading.innerHTML = !c ? say(`${wsStops.paged ? 'Tap' : 'Point at'} a circle to see which course it is.`, '点一个圆点，看看是哪门课。')
                        : `<b>${clean(zh() ? c.zh : c.en)}</b>${c.tasks.length ? (exam ? say(`exams ${exam}%`, `考试占 ${exam}%`) : say('no exams', '没有考试')) : say('unverified', '待核实')}${say(`, opened ${c.opens} times`, `，被点开 ${c.opens} 次`)}`;
                },
                lay(s) {
                    const w = s.field.clientWidth, h = s.field.clientHeight, small = w < 620, foot = s.sort === 'field' ? 58 : 30, room = h - foot - 6;
                    const scale = Math.min(small ? 1.22 : 2.1, Math.sqrt(w * room) / (small ? 260 : 300)), edge = small ? 72 : 140, across = (v) => edge + ((w - edge - (small ? 16 : 34)) * v) / 100;
                    s.dots.forEach((d, i) => {
                        d.r = Math.max(d.c.type === 'pending' ? 7 : small ? 2.6 : 4, scale * Math.sqrt(d.c.opens));
                        d.tx = s.sort === 'field' ? ((FIELDS.findIndex(([key]) => key === d.c.field) + 0.5) * w) / 4 : across(examWeight(d.c));
                        d.x = d.tx + (seeded(i) - 0.5) * 60; d.y = room / 2 + (seeded(i + 77) - 0.5) * 120;
                        d.heap = [12 + seeded(i + 500) * (w - 24), 12 + seeded(i + 900) * (h - 24)];
                    });
                    const apart = s.sort === 'weight' ? s.dots.filter((d) => d.c.type === 'pending') : [];
                    settle(s.dots.filter((d) => !apart.includes(d)), room);
                    apart.forEach((d) => { d.x = w - 12; d.y = 14; });
                    all('span', s.field).forEach((el) => el.remove());
                    const label = (x, html, y) => { const el = document.createElement('span'); el.style.left = `${x}px`; if (y) Object.assign(el.style, { top: y, bottom: 'auto', translate: '-100% 0' }); el.innerHTML = html; s.field.append(el); };
                    if (s.sort === 'field') FIELDS.forEach(([key, en, cn], i) => label(((i + 0.5) * w) / 4, `<b>${courses.filter((c) => c.field === key).length}</b>${small && !zh() ? en.split(' ')[0] : say(en, cn)}`));
                    else { [0, 20, 40, 60, 80, 100].forEach((v) => label(across(v), `${v}%`)); label(w - 28, say('Unverified', '待核实'), '2px'); }
                    this.put(s);
                    this.tell(s, null);
                },
                put(s) { s.field.classList.toggle('sorted', !!s.sorted); s.dots.forEach((d) => { const [x, y] = s.sorted ? [d.x, d.y] : d.heap; d.el.style.cssText = `--r:${d.r.toFixed(2)};--x:${x.toFixed(1)};--y:${y.toFixed(1)};--late:${s.sorted ? d.late.toFixed(2) : 0}s`; }); },
                play(s) { if (!s.sorted) after(s, 700, () => { s.sorted = true; this.put(s); }); },
            },

            // What the words are about rises from the phone: a course with its bar, the filters (they work, the list below them answers), a question to the AI
            steps: {
                make(s) {
                    s.phone = one('.phone', s.picture); s.list = one('.rows', s.picture); s.strip = one('.strip', s.picture); s.share = one('.share', s.picture); s.asked = one('.asked', s.picture); s.found = one('.found', s.picture);
                    s.type = null; s.rows = new Map();
                    s.strip.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && s.beat === 1) { s.tried = true; this.filter(s, s.type === b.dataset.type ? null : b.dataset.type); } });
                },
                lay(s) {
                    // On a phone what rises gets up to twice as large, so that it can be read
                    [[s.strip, 408], [s.share, 440], [s.found, 424]].forEach(([el, wide]) => el.style.setProperty('--big', upright.matches || low.matches ? Math.min(2, s.picture.clientWidth / (wide * s.phone.offsetWidth * 0.00235)).toFixed(3) : ''));
                    s.strip.innerHTML = Object.keys(KINDS).map((type) => `<button type="button" data-type="${type}">${mark(type)}${say(...KINDS[type])}</button>`).join('');
                    s.rows.forEach((el) => el.remove());
                    s.rows.clear();
                    this.filter(s, s.type);
                    s.share.innerHTML = `<div class="course">${row(course('ACC60104'))}<p><span>${say('Exams', '考试')} <b>65%</b></span><span>${say('Coursework', '其他考核')} 35%</span></p></div>`;
                    s.asked.innerHTML = `<p>${say('Any writing modules with no exam?', '有没有写作类、没有考试的课？')}</p>`;
                    s.found.innerHTML = `<ul>${['BCA61504', 'COM62004', 'LAS60704'].map(course).map((f) => `<li>${mark('A')}<s>${f.code}</s><b>${clean(zh() ? f.zh : f.en)}</b></li>`).join('')}</ul>`;
                },
                filter(s, type) {
                    s.type = type;
                    all('button', s.strip).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === type)));
                    const found = byCode.filter((c) => !type || c.type === type), shown = found.slice(0, 6);
                    if (!one('header', s.list)) s.list.innerHTML = '<header><h4></h4><span></span><span></span></header>';
                    const [title, count, sort] = one('header', s.list).children;
                    title.textContent = say('Courses', '课程列表'); count.textContent = type ? say(`${found.length} of 152`, `找到 ${found.length} 门`) : say('152 courses', '共 152 门'); sort.textContent = say('A–Z', '按代码');
                    s.rows.forEach((el, code) => { if (!shown.some((c) => c.code === code)) { el.classList.add('gone'); s.rows.delete(code); setTimeout(() => el.remove(), 400); } });
                    shown.forEach((c, i) => {
                        let el = s.rows.get(c.code);
                        if (!el) { el = document.createElement('div'); el.innerHTML = row(c); el.className = 'course gone'; el.style.setProperty('--at', i + 0.4); s.list.append(el); s.rows.set(c.code, el); void el.offsetWidth; }
                        el.classList.remove('gone');
                        el.style.setProperty('--at', i);
                    });
                },
                play(s, beat) {
                    const lifts = [[s.share], [s.strip], [s.asked, s.found]], cells = all('.exam', s.share), sum = one('p b', s.share), same = s.shown === beat, first = () => s.rows.get('ACC60104');
                    if (same && lifts[beat].every((el) => el.classList.contains('up')) && (beat || s.added)) return;
                    lifts.flat().forEach((el) => el.classList.remove('up'));
                    const wait = same ? 250 : 300; // first the other part goes back into the phone
                    after(s, wait, () => {
                        s.shown = beat;
                        all('.page', s.phone).forEach((el, i) => el.classList.toggle('on', i === Number(beat === 2)));
                        s.strip.classList.toggle('in-list', beat < 2);
                        first()?.classList.remove('away');
                        if (beat === 0 && s.type) this.filter(s, null);
                    });
                    lifts[beat].forEach((el, i) => after(s, wait + 300 + i * 450, () => { el.classList.add('up'); if (!beat) first()?.classList.add('away'); }));
                    if (beat === 0 && !s.added) { // the exams come up one after the other and are added
                        cells.forEach((el) => el.classList.remove('risen'));
                        sum.textContent = '0%';
                        cells.forEach((el, i) => after(s, 1500 + i * 700, () => { el.classList.add('risen'); sum.textContent = ['15%', '65%'][i]; s.added = i === 1; }));
                    } else if (beat === 0) cells.forEach((el) => el.classList.add('risen'));
                    if (beat === 1 && !s.tried && !s.type) {
                        const none = one('button', s.strip);
                        none.classList.remove('ring');
                        after(s, 1500, () => none.classList.add('ring'));
                        after(s, 1900, () => { if (!s.tried) this.filter(s, 'A'); });
                        after(s, 2400, () => none.classList.remove('ring'));
                    }
                },
            },

            // Somebody taps the same course twice: before the fix the list only turns grey, afterwards the details come up
            bug: {
                make(s) { s.both = all('.phone', s.picture); },
                play(s) {
                    if (s.done) return;
                    after(s, 700, () => s.both.forEach((el) => el.classList.add('tapped')));
                    after(s, 1250, () => { s.done = true; s.both.forEach((el) => el.classList.add('opened')); });
                },
            },

            talk: {
                make(s) {
                    s.phone = one('.phone', s.picture); s.turns = all('.turns button', s.picture);
                    s.turns.forEach((b, i) => b.addEventListener('click', () => { s.done = true; this.turn(s, i === 1); }));
                },
                turn(s, now) {
                    s.turns.forEach((b, i) => b.setAttribute('aria-pressed', String(now === (i === 1))));
                    if (!now) { s.phone.classList.remove('off', 'new'); return; }
                    s.phone.classList.add('off');
                    after(s, 600, () => s.phone.classList.add('new'));
                },
                play(s) {
                    if (s.done) return;
                    this.turn(s, false);
                    after(s, 1000, () => { s.done = true; this.turn(s, true); });
                },
            },

            // The evening the AI was down: the line grows as the time goes by, and the phone shows what people saw
            down: {
                make(s) {
                    s.clock = one('.clock', s.picture); s.marks = all('.clock li', s.picture);
                    s.whole = () => { s.clock.style.setProperty('--at', 1); show(s.marks); };
                    turns(s);
                },
                play(s) {
                    if (s.done) { s.whole(); return; }
                    const grow = (from, to, ms, then) => during(s, ms, (t) => s.clock.style.setProperty('--at', mix(from, to, t)), then), at = (i) => { turn(s, i); show(s.marks[i]); };
                    hide(s.marks);
                    s.clock.style.setProperty('--at', 0);
                    turn(s, 2);
                    after(s, 1000, () => { at(0); after(s, 700, () => grow(0, 0.926, 1900, () => { at(1); after(s, 1100, () => grow(0.926, 1, 260, () => { at(2); s.done = true; })); })); });
                },
            },

            // Where people tapped in six weeks: the area of a circle is how often
            used: {
                make(s) {
                    s.spots = { search: [300, 147, 3950, 128], filter: [84, 204, 1409, 247], saved: [404, 302, 188, 352], open: [196, 492, 3772, 492], asked: [217, 888, 527, 798], talk: [352, 888, 286, 893] };
                    s.hits = all('.hit', s.picture); s.rows = all('.uses li', s.picture);
                    s.hits.forEach((el) => { const [x, y, n] = s.spots[el.dataset.hit]; el.style.cssText = `--px:${x};--py:${y};--r:${(Math.sqrt(n) * 1.27).toFixed(1)}`; });
                    s.rows.forEach((el) => el.style.setProperty('--row', s.spots[el.dataset.of][3]));
                },
                lay(s) {
                    all('.wires.over', s.picture).forEach((el) => el.remove());
                    const svg = top(s), home = s.picture.getBoundingClientRect();
                    svg.classList.add('over');
                    s.lines = s.hits.map((el, i) => {
                        const a = el.getBoundingClientRect(), b = s.rows[i].getBoundingClientRect(), from = [a.left + a.width / 2 - home.left, a.top + a.height / 2 - home.top], to = [b.left - home.left - 9, b.top + b.height / 2 - home.top];
                        const way = Math.hypot(to[0] - from[0], to[1] - from[1]), k = (el.offsetWidth / 2) / way, line = wire(svg, [[mix(from[0], to[0], k), mix(from[1], to[1], k)], to]);
                        line.style.setProperty('--for', '0.35s');
                        return line;
                    });
                },
                play(s) { s.hits.forEach((el, i) => after(s, 500 + i * 330, () => { show(el); s.lines[i].classList.add('grown'); after(s, 200, () => show(s.rows[i])); })); },
            },

            // Every version on the same phone, one after the other
            versions: {
                make(s) { turns(s); },
                play(s) {
                    if (s.done) return;
                    turn(s, 0);
                    for (let i = 1; i < 8; i++) after(s, 300 + i * 900, () => { turn(s, i); s.done = i === 7; });
                },
            },

            views: {
                make(s) {
                    s.box = one('.chart', s.picture);
                    const point = (e) => { const x = e.clientX - s.box.getBoundingClientRect().left; this.read(s, s.at.reduce((best, p, i) => (Math.abs(p[0] - x) < Math.abs(s.at[best][0] - x) ? i : best), 0)); };
                    wsStops.hand(s.box, point, point);
                    s.box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') this.read(s, null); });
                    s.box.addEventListener('blur', () => this.read(s, null));
                    s.box.addEventListener('keydown', (e) => { const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (move) { e.preventDefault(); this.read(s, Math.min(views.length - 1, Math.max(0, (s.day ?? 5) + move))); } });
                },
                lay(s) {
                    const w = s.box.clientWidth, h = s.box.clientHeight, small = w < 620, n = views.length, [L, R, T, B] = small ? [38, 10, 74, 34] : [52, 60, 86, 42];
                    const x = (i) => L + ((w - L - R) * i) / (n - 1), y = (v) => T + (h - T - B) * (1 - v / 600);
                    s.at = views.map(([, v], i) => [x(i), y(v)]);
                    const line = SMOOTH(s.at), text = (px, py, words, cls = '', side = 'middle') => `<text x="${px}" y="${py}" text-anchor="${side}" class="${cls}">${words}</text>`;
                    const named = views.map(([day], i) => [day, i]).filter(([day, i]) => (i === 0 && x(6) - x(0) > 92) || new Date(`${day}T00:00:00`).getDay() === 1 || (!small && i === n - 1));
                    const peaks = views.map(([day, v], i) => [day, v, i]).filter(([, v]) => v > 300);
                    s.box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">
                        <defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff8552" stop-opacity=".42"/><stop offset="1" stop-color="#ff8552" stop-opacity=".03"/></linearGradient></defs>
                        ${[0, 200, 400, 600].map((v) => `<path class="rule${v ? '' : ' base'}" d="M${L} ${Math.round(y(v)) + 0.5}H${w - R}"/>${text(L - 10, y(v) + 5, v, '', 'end')}`).join('')}
                        ${named.map(([day, i]) => text(x(i), h - B + 26, dateName(day))).join('')}
                        <path class="wash" d="${line}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z"/><path class="line" pathLength="1" d="${line}"/>
                        ${peaks.map(([day, v, i]) => `<g class="peak" style="--late:${(0.25 + (i / n) * 2).toFixed(2)}s"><circle cx="${x(i)}" cy="${y(v)}" r="7"/>${text(x(i), y(v) - (small ? 40 : 46), v, 'big')}${text(x(i), y(v) - 20, say(...EVENTS[day]))}</g>`).join('')}
                        <g class="read"><path/><circle r="7"/><text class="big"></text><text></text></g></svg>`;
                    s.day = null;
                },
                read(s, i) {
                    s.day = i;
                    s.box.classList.toggle('reading-day', i !== null);
                    if (i === null) return;
                    const [day, v] = views[i], [x, y] = s.at[i], g = one('.read', s.box), [path, dot, big, small] = g.children, w = s.box.clientWidth, side = x < 90 ? 'start' : x > w - 90 ? 'end' : 'middle', px = side === 'middle' ? x : side === 'start' ? Math.max(6, x - 8) : Math.min(w - 4, x + 8);
                    path.setAttribute('d', `M${x} 52V${s.box.clientHeight - (w < 620 ? 34 : 42)}`);
                    dot.setAttribute('cx', x); dot.setAttribute('cy', y);
                    [[big, 22, v], [small, 42, `${dateName(day)}${EVENTS[day] ? say(', ', '，') + say(...EVENTS[day]) : ''}`]].forEach(([el, py, words]) => { el.setAttribute('x', px); el.setAttribute('y', py); el.setAttribute('text-anchor', side); el.textContent = words; });
                },
                play(s) { after(s, 450, () => s.box.classList.add('drawn')); },
            },

            // Three courses, as they were and as they are: every assessment becomes a part of the bar, as wide as it counts
            look: {
                make(s) { s.was = one('.was > div', s.picture); s.is = one('.is > div', s.picture); },
                lay(s) {
                    const LABELS = { A: ['No exams', '完全无考试'], B: ['Quizzes / tests', '有小测，无期末考'], C: ['Has exam', '有期末考'] };
                    const three = (low.matches ? ['ADV61404'] : upright.matches ? ['ADV61704', 'ADV61404'] : ['ADV61704', 'ARC60504', 'ADV61404']).map(course);
                    all('.flight', s.picture).forEach((el) => el.remove());
                    s.was.innerHTML = three.map((c) => `<div class="old"><p>${c.code}<em class="${c.type}">${say(...LABELS[c.type])}</em></p><p><b>${clean(zh() ? c.zh : c.en)}</b>${zh() ? ` <span class="sub">${clean(c.en)}</span>` : ''}</p><p class="tasks">${c.tasks.map(([name, weight, exam]) => `<span class="${exam ? 'exam' : ''}">${clean(name)} ${weight}%</span>`).join(' · ')}</p></div>`).join('');
                    s.is.innerHTML = three.map((c) => `<div class="course">${row(c)}</div>`).join('');
                    if (!s.done) all('.split span', s.is).forEach((el) => el.classList.add('empty'));
                },
                play(s) {
                    if (s.done) return;
                    const words = all('.tasks span', s.was), cells = all('.split span', s.is), home = s.picture.getBoundingClientRect();
                    words.forEach((el, i) => {
                        after(s, 700 + i * 170, () => el.classList.add('lit'));
                        after(s, 950 + i * 170, () => {
                            s.done = i === words.length - 1;
                            if (calm.matches) { cells[i].classList.remove('empty'); return; }
                            const [from, to] = [el.getClientRects()[0], cells[i].getBoundingClientRect()], fly = document.createElement('i');
                            fly.className = `flight${cells[i].classList.contains('exam') ? ' exam' : ''}`;
                            Object.assign(fly.style, { left: `${to.left - home.left}px`, top: `${to.top - home.top}px`, width: `${to.width}px`, height: `${to.height}px` });
                            s.picture.append(fly);
                            fly.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`, opacity: 0.5 }, { opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 720, easing: 'cubic-bezier(0.5, 0.05, 0.2, 1)' }).finished.then(() => { cells[i].classList.remove('empty'); fly.remove(); }, () => {});
                        });
                    });
                    after(s, 1900 + words.length * 170, () => words.forEach((el) => el.classList.remove('lit')));
                },
            },
        };
    }, { keep: '.picture' });
})();
