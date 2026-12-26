// Case study page for Taylor's Free Elective Guide: what moves in its pictures. Each movement explains one thing, plays once when somebody gets
// there, and then the picture stays as it is. When that is, and where the page rests, is up to scenes.js and stops.js.
// The course list and the statistics are in elective-guide-data.js.
(() => {
    const { courses } = window.GUIDE;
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

    const SMOOTH = (points) => { // a curve through all points that never rises above a real value
        const n = points.length, d = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
        const m = points.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
        return points.slice(1).reduce((path, [x, y], i) => { const [a, b] = points[i], k = (x - a) / 3; return `${path}C${a + k} ${b + m[i] * k} ${x - k} ${y - m[i + 1] * k} ${x} ${y}`; }, `M${points[0]}`);
    };
    const EVENTS = { '2026-11-10': ['launch', '上线'], '2026-11-11': ['first redesign', '第一次改版'], '2026-11-12': ['details fixed', '详情修复'], '2026-11-14': ['community', '社区上线'], '2026-11-16': ['registration opens', '开放选课'], '2026-11-23': ['opens again', '再次开放'] };
    const dateName = (day) => new Date(`${day}T00:00:00`).toLocaleDateString(say('en-GB', 'zh-CN'), { day: 'numeric', month: say('short', 'long') });

    const low = matchMedia('(max-height: 520px), (max-width: 860px) and (orientation: portrait) and (max-height: 740px)'); // little room: one course is enough to compare

    window.wsScenes(({ all, one, calm, upright, after, row: inTurn }) => {
        const none = { make() {}, play() {} };
        return {
            open: none,
            end: none,

            // The same question, again and again
            ask: {
                make() {},
                play(s) { inTurn(s, all('.bubble', s.picture), 300, 330); },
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

            // What the words are about rises from the phone. The first one is a real filter: the list below it answers
            steps: {
                make(s) {
                    s.phone = one('.phone', s.picture); s.list = one('.rows', s.picture); s.strip = one('.strip', s.picture); s.share = one('.share', s.picture); s.asked = one('.asked', s.picture); s.found = one('.found', s.picture);
                    s.type = null; s.rows = new Map();
                    s.strip.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { s.tried = true; this.filter(s, s.type === b.dataset.type ? null : b.dataset.type); } });
                },
                lay(s) {
                    // On a phone what rises gets up to twice as large, so that it can be read
                    [[s.strip, 408], [s.share, 436], [s.found, 424]].forEach(([el, wide]) => el.style.setProperty('--big', upright.matches || low.matches ? Math.min(2, s.picture.clientWidth / (wide * s.phone.offsetWidth * 0.00235)).toFixed(3) : ''));
                    s.strip.innerHTML = Object.keys(KINDS).map((type) => `<button type="button" data-type="${type}">${mark(type)}${say(...KINDS[type])}</button>`).join('');
                    s.rows.forEach((el) => el.remove());
                    s.rows.clear();
                    this.filter(s, s.type);
                    const c = course('ACC60104');
                    s.share.innerHTML = `<div>${split(c)}<p><span>${say('Exams', '考试')} <b>65%</b></span><span>${say('Coursework', '其他考核')} 35%</span></p></div>`;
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
                    const lifts = [[s.strip], [s.share], [s.asked, s.found]], cells = all('.exam', s.share), sum = one('p b', s.share);
                    if (s.phone.dataset.beat === String(beat) && lifts[beat].every((el) => el.classList.contains('up'))) return;
                    lifts.flat().forEach((el) => el.classList.remove('up'));
                    const wait = s.phone.dataset.beat === String(beat) ? 250 : 300; // first the other part goes back into the phone
                    after(s, wait, () => { s.phone.dataset.beat = beat; });
                    lifts[beat].forEach((el, i) => after(s, wait + 300 + i * 450, () => el.classList.add('up')));
                    if (beat === 0 && !s.tried && !s.type) {
                        const first = one('button', s.strip);
                        first.classList.remove('ring');
                        after(s, 1500, () => first.classList.add('ring'));
                        after(s, 1900, () => { if (!s.tried) this.filter(s, 'A'); });
                        after(s, 2400, () => first.classList.remove('ring'));
                    }
                    if (beat === 1 && !s.added) { // the exams come up one after the other and are added
                        cells.forEach((el) => el.classList.remove('risen'));
                        sum.textContent = '0%';
                        cells.forEach((el, i) => after(s, 1500 + i * 700, () => { el.classList.add('risen'); sum.textContent = ['15%', '65%'][i]; s.added = i === 1; }));
                    } else if (beat === 1) cells.forEach((el) => el.classList.add('risen'));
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
                        ${named.map(([day, i]) => text(x(i), h - B + 26, dateName(day), '', i === 0 ? 'start' : 'middle')).join('')}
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
