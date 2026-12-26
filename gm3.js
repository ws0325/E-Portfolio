// Project page for GM3 Design Skill: what moves in its pictures; scenes.js says when. One example goes through all of them, half a sentence in a
// plant journal while the phone is being unfolded. The journal is the one from the skill's README, and the box holds its 155 notes in their real order.
(() => {
    const root = document.documentElement;
    const zh = () => root.lang.startsWith('zh'), say = (en, cn) => (zh() ? cn : en);

    // ---- The journal
    const PLANTS = [['ficus', 'Ficus', '榕树'], ['aloe', 'Aloe', '芦荟'], ['monstera', 'Monstera', '龟背竹'], ['pilea', 'Pilea', '镜面草']], OPEN = 'monstera';
    const draft = (parts) => say(['', 'A new leaf today,', 'A new leaf today, slowly unfolding.'], ['', '今天长出一片新叶，', '今天长出一片新叶，正慢慢展开。'])[parts];
    const BACK = '<svg class="back" viewBox="0 0 24 24"><path d="M20 12H4m6.5-6.5L4 12l6.5 6.5"/></svg>', MORE = '<svg viewBox="0 0 24 24"><path d="M12 5v.01M12 12v.01M12 19v.01"/></svg>', TICK = '<svg class="tick" viewBox="0 0 24 24"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg>';
    const entry = (alone) => `<div class="entry"><div class="tools">${alone ? BACK : '<i></i>'}${MORE}</div><div class="sky"><svg viewBox="-122 -122 244 212"><use href="#plant" x="-122" y="-122" width="244" height="212"/></svg></div><h4>${say('Monstera', '龟背竹')}</h4><small>12.08 · 08:30</small><div class="field"><span class="typed"></span><i class="caret"></i><span class="hint">${say('Write something…', '写点什么…')}</span></div></div>`;
    const list = () => `<div class="list"><h4>${say('Plant journal', '植物日记')}</h4><ul>${PLANTS.map(([id, ...name]) => `<li${id === OPEN ? ' class="on"' : ''}><svg viewBox="0 0 46 46"><use href="#${id}"/></svg><b>${say(...name)}</b>${id === OPEN ? TICK : ''}</li>`).join('')}</ul></div>`;
    // Closed, one sees the cover. It turns over to the left like that of a book; its inside is the left half, and what lay below it the right one
    const phone = () => `<div class="half base"><div><div class="glass">${entry()}</div></div></div><div class="half front"><div class="cover"><div class="glass">${entry(true)}</div></div><div class="inside"><div class="glass">${list()}</div></div></div>`;
    const write = (s, text) => [...s.picture.querySelectorAll('.typed')].forEach((el) => { el.textContent = text; el.parentNode.classList.toggle('empty', !text); });
    const shut = (s) => { s.fold.classList.add('still'); s.fold.classList.remove('here'); void s.fold.offsetWidth; s.fold.classList.remove('still'); };

    // ---- The box with the notes, drawn with a pen. (0, 0) is its corner on the floor, up is minus; next to it stands somebody who is TALL
    const [PAGES, NOTES, TALL] = [266, 155, 290], STARTS = [0, 1, 73, 111, 150]; // at which card a group begins: first steps, foundations, styles, components, platforms
    const [INK, SOFT, WHITE, SHADE, ORANGE] = ['#161412', '#b9b2a8', '#fff', '#e3dcd2', '#ff8552'], [FRONT, CARD, DEEP] = [[160, 72], [148, 108], [260, -190]];
    const card = (j, up = 0) => { const t = j / (NOTES - 1), [x, y] = [6 + t * DEEP[0], -5 + t * DEEP[1] - up]; return [[x, y], [x + CARD[0], y], [x + CARD[0], y - CARD[1]], [x, y - CARD[1]]]; };
    const seeded = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; // the same "random" numbers on every visit
    const shape = (pen, points, fill, width, line = INK) => { pen.beginPath(); points.forEach(([x, y], i) => pen[i ? 'lineTo' : 'moveTo'](x, y)); pen.closePath(); if (fill) { pen.fillStyle = fill; pen.fill(); } if (width) { pen.strokeStyle = line; pen.lineWidth = width; pen.stroke(); } };
    const lines = (pen, [a, b, c, d], at, width, color = INK) => at.forEach(([down, from, to]) => { // the text on a card or a page: how far down, from where to where
        const on = (across) => [0, 1].map((i) => { const [top, low] = [d[i] + (c[i] - d[i]) * across, a[i] + (b[i] - a[i]) * across]; return top + (low - top) * down; });
        pen.beginPath(); pen.moveTo(...on(from)); pen.lineTo(...on(to)); pen.strokeStyle = color; pen.lineWidth = width; pen.stroke();
    });
    const cards = (pen, from, to, up = [], tabs = 0) => { // the ones in it, counted from the back; up: which of them stand out and how far
        for (let j = NOTES - 1 - from; j >= NOTES - to; j--) {
            const out = up.find((u) => u.j === j), at = card(j, out ? out.up : 0), group = STARTS.indexOf(j), [x, y] = at[3];
            if (group >= 0 && tabs) shape(pen, [[x + 10 + group * 27, y + 4], [x + 13 + group * 27, y - 13 * tabs], [x + 33 + group * 27, y - 13 * tabs], [x + 36 + group * 27, y + 4]], WHITE, 1.8);
            shape(pen, at, out?.up ? ORANGE : WHITE, out?.up ? 2.6 : j ? 0.6 : 2.2);
            if (out?.up) lines(pen, at, [[0.13, 0.1, 0.62], [0.27, 0.1, 0.42]], 3);
            if (!j) lines(pen, at, [[0.13, 0.1, 0.5]], 3, SOFT);
        }
    };
    const cabinet = (pen, { inside, up, tabs = 1, name = 1 }) => { // tabs and name: 0 to 1, inside: what is in it when it is not all the cards
        const [w, h] = FRONT, [dx, dy] = DEEP;
        shape(pen, [[0, -h], [dx, dy - h], [dx, dy], [0, 0]], SHADE, 2.4);
        shape(pen, [[dx, dy - h], [dx + w, dy - h], [dx + w, dy], [dx, dy]], WHITE, 2.4);
        if (inside) inside(); else cards(pen, 0, NOTES, up, tabs);
        shape(pen, [[w, -h], [w + dx, dy - h], [w + dx, dy], [w, 0]], SHADE, 3);
        shape(pen, [[0, -h], [w, -h], [w, 0], [0, 0]], WHITE, 3);
        if (!name) return;
        pen.globalAlpha = name;
        pen.fillStyle = INK; pen.font = `600 30px 'Hanken Grotesk', 'PingFang SC', 'Microsoft YaHei UI', 'Noto Sans SC', sans-serif`; pen.textAlign = 'center'; pen.textBaseline = 'middle';
        pen.fillText(say(`${NOTES} notes`, `${NOTES} 篇`), w / 2, -h / 2 + 1);
        pen.globalAlpha = 1;
    };
    // The pages: a pile behind the box
    const [PILE, FLAT] = [[190, -200], [126, 44, -32]]; // where, and how wide and deep
    const flat = (y, lean = 0) => { const [x, [w, dx, dy]] = [PILE[0] + lean, FLAT]; return [[x, y], [x + w, y], [x + w + dx, y + dy], [x + dx, y + dy]]; };
    const lean = (i) => (seeded(i) - 0.5) * 7;
    const pile = (pen, thick) => {
        for (let i = 0; i < PAGES; i++) {
            const y = PILE[1] - i * thick, [a, b, c] = flat(y, lean(i));
            shape(pen, [a, b, c, [c[0], c[1] - thick], [b[0], b[1] - thick], [a[0], a[1] - thick]], WHITE, Math.min(1.1, thick * 0.55));
        }
    };

    // ---- Three questions. What the notes say is what they really say; j: where they are in the box
    const QUESTIONS = [
        [['What stays when a phone unfolds?', '手机展开时，要留住什么？'], [
            [60, ['Compact windows', '紧凑窗口'], ['The work in progress.', '还没写完的内容，要留住。']],
            [62, ['Expanded windows', '展开窗口'], ['Two panes, from 840 dp on.', '从 840 dp 起，两栏并排放。']],
            [67, ['List-detail layout', '列表详情布局'], ['Folded again, the same view.', '收回去时，留住正在看的那一页。']]]],
        [['How big should a button be?', '按钮多大，才好点中？'], [
            [4, ['Target sizes', '点击范围'], ['48 × 48 dp around a small icon.', '能点的范围，至少 48 × 48 dp。']],
            [33, ['XR accessibility', 'XR 无障碍'], ['56 × 56 dp in a headset.', '戴上头显，要 56 × 56 dp。']],
            [120, ['Icon buttons', '图标按钮'], ['Looks smaller? Still 48 × 48 dp.', '看着再小，也留 48 × 48 dp。']]]],
        [['What goes first on a watch?', '手表上，先放什么？'], [
            [26, ['Design for watches', '为手表设计'], ['What is read at a glance.', '关键的字，抬手一眼就要看清。']],
            [27, ['Watch foundations', '手表设计基础'], ['One or two quick tasks, no more.', '只管一两件马上能做完的事。']],
            [29, ['Watch layout', '手表布局'], ['What matters most, near the top.', '最要紧的信息，放在最上面。']]]],
    ].map(([q, notes]) => [q, notes.map(([j, ...words]) => [j + 1, ...words])]); // the first card is the one from "Get started"

    // What has no words on the page has a name in both languages
    const names = () => document.querySelectorAll('[data-zh]').forEach((el) => { el.dataset.en ??= el.getAttribute('aria-label'); el.setAttribute('aria-label', say(el.dataset.en, el.dataset.zh)); });
    document.addEventListener('ws:language', names);
    names();

    window.wsScenes(({ all, one, calm, upright, clamp, mix, wire, after, during, live, stop, show, hide, row, put, size, box }) => {
        const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
        const ground = (s, y) => { const x = -s.picture.getBoundingClientRect().left; wire(s.svg, [[x - 20, y], [x + s.el.clientWidth + 20, y]], '', false); }; // from edge to edge of the page
        const stand = (s) => { s.set = one('.set', s.picture); const b = box(s, s.set); s.u = b.w / 200; s.low = s.u * getComputedStyle(s.set).getPropertyValue('--ground'); ground(s, b.y + b.h - s.low); };
        const book = (s, el, start, then) => { // a flip book: first these drawings, each for so many milliseconds, then those for ever
            let at = 0;
            start.forEach(([n, ms]) => { after(s, at, () => el.style.setProperty('--n', n)); at += ms; });
            after(s, at, () => live(s, el, then));
        };
        const pour = (many) => Array.from({ length: many }, (_, i) => [1 + (i % 2), 170]);
        const type = (s, from, to) => during(s, (to.length - from.length) * say(58, 105), (t) => write(s, to.slice(0, from.length + Math.round(t * (to.length - from.length)))));
        // A desk with the box on it and somebody beside it: k is how large everything is, (x, floor) where the corner of the box is. head: what has to fit in above
        const desk = (s, head, low = 1) => {
            s.desk = one('.desk', s.picture); s.canvas = one('canvas', s.desk); s.pen = s.canvas.getContext('2d'); s.who = one('.clerk', s.desk);
            const [w, h] = [s.desk.clientWidth, s.desk.clientHeight], dpr = Math.min(3, devicePixelRatio || 1), at = box(s, s.desk);
            s.k = Math.min(1.2, w / 556, (h - head) / 300); s.floor = h - 4 - (h - head - 300 * s.k) * (1 - low); s.x = (w - 556 * s.k) / 2 + 135 * s.k; s.size = [w, h, dpr];
            Object.assign(s.canvas, { width: w * dpr, height: h * dpr }); Object.assign(s.canvas.style, { width: `${w}px`, height: `${h}px` });
            Object.assign(s.who.style, { height: `${TALL * s.k}px`, left: `${s.x - 135 * s.k}px`, top: `${s.floor - (465 / 480) * TALL * s.k}px` });
            ground(s, at.y + s.floor);
        };
        const paint = (s, fn, pen = s.pen) => { const [w, h, dpr] = s.size; pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, w, h); pen.setTransform(dpr * s.k, 0, 0, dpr * s.k, dpr * s.x, dpr * s.floor); pen.lineJoin = pen.lineCap = 'round'; fn(pen); };
        const sheet = (s) => Object.assign(document.createElement('canvas'), { width: s.canvas.width, height: s.canvas.height }).getContext('2d'); // to draw on once, and then only to copy: old phones could not draw hundreds of pages in every frame
        const copy = (pen, from) => { pen.save(); pen.resetTransform(); pen.drawImage(from.canvas, 0, 0); pen.restore(); };

        return {
            // The phone is unfolded in the middle of the sentence, at the same moment as the new leaf
            open: {
                make(s) { s.fold = one('.fold', s.picture); s.who = one('.water', s.picture); },
                lay(s) { stand(s); s.fold.innerHTML = phone(); this.gone(s); },
                gone(s) { shut(s); write(s, ''); s.who.style.setProperty('--n', 0); },
                play(s) {
                    if (root.classList.contains('arriving')) { const { run } = s; document.addEventListener('ws:shown', () => { if (s.run === run) this.play(s); }, { once: true }); return; }
                    this.gone(s);
                    book(s, s.who, [[0, 700], ...pour(12), [3, 900]], [[4, 2900], [5, 150], [4, 1700], [5, 150]]);
                    after(s, 500, () => type(s, '', draft(1)));
                    after(s, 2200, () => show(s.fold));
                    after(s, 4600, () => type(s, draft(1), draft(2)));
                },
            },

            // The same without a thought for the draft: it falls out
            lost: {
                make(s) { s.fold = one('.fold', s.picture); s.who = one('.gone', s.picture); },
                lay(s) { stand(s); s.fold.innerHTML = phone(); this.gone(s); },
                gone(s) { all('.fell', s.set).forEach((el) => el.remove()); shut(s); write(s, draft(1)); s.who.style.setProperty('--n', 0); },
                play(s) {
                    this.gone(s);
                    book(s, s.who, [[0, 500], ...pour(8)], [[3, 1500], [4, 700], [3, 900], [5, 150]]);
                    after(s, 800, () => show(s.fold));
                    after(s, 1750, () => this.fall(s));
                },
                fall(s) {
                    const typed = one('.base .typed', s.fold), text = typed.firstChild, set = s.set.getBoundingClientRect(), em = parseFloat(getComputedStyle(typed).fontSize), floor = s.set.offsetHeight - s.low + 1.6 * s.u; // a little in front of the phone
                    const letters = [...text.data].map((c, i) => { const r = document.createRange(); r.setStart(text, i); r.setEnd(text, i + 1); return [c, r.getBoundingClientRect()]; }).filter(([c]) => c.trim());
                    s.set.append(...letters.map(([c, r], i) => {
                        const el = Object.assign(document.createElement('span'), { className: 'fell', textContent: c }), x = r.left - set.left, y = r.top - set.top + (r.height - em) / 2;
                        const turn = (seeded(i + 3) - 0.5) * 110, a = (turn / 180) * Math.PI, high = Math.abs(Math.cos(a)) * em * 0.84 + Math.abs(Math.sin(a)) * r.width; // how high it is when it lies like that
                        Object.assign(el.style, { left: `${x}px`, top: `${y}px`, fontSize: `${em}px` });
                        put(el, { dx: mix(103, 195, (i + 0.5) / letters.length) * s.u - x - r.width / 2, dy: floor + high / 2 - y - em / 2, turn: `${turn.toFixed()}deg`, late: `${(seeded(i + 40) * 420).toFixed()}ms` });
                        return el;
                    }));
                    write(s, '');
                },
            },

            // The pages flow into the box, and what comes out is a lot less
            pages: {
                make() {},
                lay(s) {
                    desk(s, 40);
                    s.thick = Math.min(620, (s.floor - 34 * s.k - 8) / s.k + PILE[1] + FLAT[2]) / PAGES;
                    [s.all, s.in] = [sheet(s), sheet(s)]; // the whole pile, and the cards that are in the box by now
                    paint(s, (pen) => pile(pen, s.thick), s.all);
                    s.have = NOTES;
                    this.gone(s);
                },
                gone(s) { this.draw(s, calm.matches ? 1 : 0); s.who.style.setProperty('--n', calm.matches ? 1 : 2); },
                draw(s, t, done = t) { // how far the pages are, and how far the box is with its tabs and its name
                    const FLIGHT = 0.17, left = (i) => (i / PAGES) * (1 - FLIGHT), gone = Math.min(PAGES, Math.ceil((t / (1 - FLIGHT)) * PAGES)), landed = clamp(Math.floor(((t - FLIGHT) / (1 - FLIGHT)) * PAGES + 1e-6), 0, PAGES), have = Math.floor((landed * NOTES) / PAGES);
                    if (have < s.have) { paint(s, () => {}, s.in); s.have = 0; }
                    cards(s.in, s.have, have);
                    s.have = have;
                    paint(s, (pen) => {
                        if (gone < PAGES) { // what is left of the pile, and the page on top
                            const y = PILE[1] - (PAGES - gone) * s.thick, [, b, c] = flat(y), top = flat(y, lean(PAGES - gone - 1));
                            pen.save(); pen.beginPath(); [[-999, y], b, c, [999, c[1]], [999, 999], [-999, 999]].forEach((at) => pen.lineTo(...at)); pen.clip(); copy(pen, s.all); pen.restore();
                            shape(pen, top, WHITE, 2.2); lines(pen, top, [[0.24, 0.1, 0.62], [0.5, 0.1, 0.86], [0.74, 0.1, 0.8]], 2, SOFT);
                        }
                        if (t < 0.12) {
                            pen.globalAlpha = 1 - t / 0.12; pen.fillStyle = INK; pen.textAlign = 'center'; pen.textBaseline = 'alphabetic'; pen.font = `600 28px 'Hanken Grotesk', 'PingFang SC', 'Microsoft YaHei UI', 'Noto Sans SC', sans-serif`;
                            pen.fillText(say(`${PAGES} pages`, `${PAGES} 页`), PILE[0] + (FLAT[0] + FLAT[1]) / 2, PILE[1] - PAGES * s.thick + FLAT[2] - 14); pen.globalAlpha = 1;
                        }
                        cabinet(pen, { tabs: done, name: done, inside: !done && (() => {
                            copy(pen, s.in);
                            for (let i = landed - (landed % 3); i < gone; i += 3) { // every third page is enough to see
                                const p = clamp((t - left(i)) / FLIGHT);
                                if (p <= 0 || p >= 1) continue;
                                const from = flat(PILE[1] - (PAGES - i) * s.thick), to = card(NOTES - 1 - Math.floor((i * NOTES) / PAGES)), q = ease(p), out = Math.sin(p * Math.PI);
                                const at = from.map(([x, y], n) => [mix(x, to[n][0], q) - out * (46 + 50 * seeded(i)), mix(y, to[n][1], p * p) - out * (30 + 40 * seeded(i + 9))]);
                                shape(pen, at, WHITE, 1.8);
                                lines(pen, at, [[0.25, 0.12, 0.6], [0.5, 0.12, 0.86]], 1.8, SOFT);
                            }
                        }) });
                    });
                },
                play(s) {
                    this.gone(s);
                    book(s, s.who, [[2, 1500], [0, 4600]], [[1, 1e6]]);
                    after(s, 1300, () => during(s, 4600, (t) => this.draw(s, ease(t), 0), () => during(s, 420, (t) => this.draw(s, 1, t))));
                },
            },

            // A question is asked, three cards stand out, and here they are to read
            ask: {
                make(s) {
                    s.q = 0; s.desk = one('.desk', s.picture); s.bubble = one('.asked', s.picture); s.asked = one('p', s.bubble); s.other = one('button', s.bubble); s.found = one('.found', s.picture);
                    s.other.addEventListener('click', () => { stop(s); s.turns = (s.turns || 0) + 1; s.other.style.setProperty('--turn', `${s.turns}turn`); s.q = (s.q + 1) % QUESTIONS.length; this.play(s); });
                },
                lay(s) {
                    s.asked.style.width = s.bubble.style.fontSize = ''; // the bubble is as wide as the longest question, so its button stays where it is
                    s.asked.style.width = `${Math.ceil(Math.max(...QUESTIONS.map(([q]) => { s.asked.textContent = say(...q); return s.asked.getBoundingClientRect().width; })))}px`;
                    const over = s.bubble.offsetWidth / s.desk.clientWidth;
                    if (over > 1) { s.asked.style.width = `${s.asked.offsetWidth / over}px`; s.bubble.style.fontSize = `${parseFloat(getComputedStyle(s.bubble).fontSize) / over}px`; }
                    const room = s.bubble.offsetHeight;
                    s.found.innerHTML = this.cards(s); // first, for on a phone the desk gets what they leave
                    desk(s, room + 20, upright.matches ? 1 : 0.42);
                    const from = s.floor - 0.925 * TALL * s.k - room - 18;
                    put(s.picture, { from, room: s.floor - from });
                    put(s.bubble, { tail: s.x - 57 * s.k + 6 });
                    this.gone(s);
                },
                gone(s) { s.up = 0; hide(all('li', s.found)); s.asked.textContent = calm.matches ? say(...QUESTIONS[s.q][0]) : ''; this.draw(s); s.who.style.setProperty('--n', 3); },
                cards: (s) => QUESTIONS[s.q][1].map(([, name, text]) => `<li><b>${say(...name)}</b><span>${say(...text)}</span></li>`).join(''),
                draw(s) { const notes = QUESTIONS[s.q][1]; paint(s, (pen) => cabinet(pen, { up: notes.map(([j], i) => ({ j, up: s.up * (30 + i * 15) })) })); },
                play(s) {
                    const [question, notes] = QUESTIONS[s.q], words = say(...question);
                    this.gone(s);
                    s.found.innerHTML = this.cards(s);
                    const desk = box(s, s.desk), cards = all('li', s.found);
                    cards.forEach((li, i) => { const b = box(s, li), [a, , c] = card(notes[i][0], 45); put(li, { fx: desk.x + s.x + ((a[0] + c[0]) / 2) * s.k - b.x - b.w / 2, fy: desk.y + s.floor + ((a[1] + c[1]) / 2 - 20) * s.k - b.y - b.h / 2 }); });
                    const long = words.length * say(34, 75);
                    book(s, s.who, [[3, 900], [6, 150], [3, Math.max(100, long - 300)]], [[4, 1e6]]);
                    after(s, 300, () => during(s, long, (t) => { s.asked.textContent = words.slice(0, Math.round(t * words.length)); }));
                    after(s, long + 750, () => during(s, 480, (t) => { s.up = 1 - (1 - t) ** 3; this.draw(s); }));
                    row(s, cards, long + 1250, 330);
                },
            },

            // A window to pull wider and narrower. The list comes when there is room for it, the draft never goes
            window: {
                make(s) {
                    s.pull = one('.pull', s.picture); s.win = one('.win', s.pull); s.grip = one('.grip', s.pull); s.who = one('.edge', s.pull); s.out = one('output', s.pull); s.marks = all('.marks li', s.pull);
                    const at = (e) => (e.clientX - s.pull.getBoundingClientRect().left - s.left - s.off) / s.k;
                    const take = (e) => { stop(s); s.held = true; s.grip.classList.add('held'); try { s.grip.setPointerCapture(e.pointerId); } catch { /* it has gone again */ } };
                    const leave = () => { s.held = false; s.grip.classList.remove('held'); };
                    s.grip.addEventListener('pointerdown', (e) => { stop(s); s.off = e.clientX - s.pull.getBoundingClientRect().left - s.left - s.dp * s.k; }); // from here on the edge stays under the finger
                    wsStops.hand(s.grip, take, (e) => { if (e.pointerType !== 'mouse' && !s.held) take(e); if (s.held) this.set(s, at(e)); });
                    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => s.grip.addEventListener(name, leave));
                    s.grip.addEventListener('keydown', (e) => {
                        const to = { ArrowLeft: s.dp - 30, ArrowDown: s.dp - 30, ArrowRight: s.dp + 30, ArrowUp: s.dp + 30, Home: 393, End: 870 }[e.key];
                        if (to === undefined) return;
                        e.preventDefault(); stop(s); this.set(s, to);
                    });
                },
                lay(s) {
                    const [w, h] = size(s), tall = upright.matches, high = tall ? Math.min(h * 0.34, 210) : Math.min(h * 0.64, TALL), beyond = tall ? 0 : high * 0.56, floor = h - 34, top = tall ? 32 : 40;
                    s.k = tall ? w / 870 : Math.min(1.06, (w - beyond - 8) / 870); s.left = tall ? 0 : (w - 870 * s.k - beyond) / 2; s.high = high; s.mirrored = tall;
                    const bottom = tall ? floor - high * 0.98 : floor;
                    put(s.pull, { k: `${s.k}px`, u: Math.min(tall ? w / 252 : 2.5, (bottom - top) / 116), top, left: s.left, tall: bottom - top, floor, hold: tall ? (bottom - top) / 2 : high / 2, post: tall ? high * 0.48 : 0 });
                    Object.assign(s.who.style, { height: `${high}px`, top: `${floor - (465 / 480) * high}px`, scale: tall ? '-1 1' : '' });
                    s.marks.forEach((li, i) => { const x = s.left + [600, 840][i] * s.k; put(li, { at: x }); wire(s.svg, [[x, floor], [x, floor + 9]], '', false); });
                    ground(s, floor);
                    s.win.innerHTML = `${list()}<div class="paper">${entry(true)}</div>`;
                    write(s, draft(2));
                    this.gone(s);
                },
                gone(s) { this.set(s, s.beat >= 0 && s.dp || (calm.matches ? 870 : 393)); s.who.style.setProperty('--n', 0); },
                set(s, dp) {
                    dp = clamp(dp, 393, 870);
                    const by = (dp - (s.dp ?? dp)) * s.k, right = by > 0;
                    s.dp = dp;
                    s.walked = (s.walked || 0) + Math.abs(by);
                    put(s.pull, { w: dp * s.k });
                    s.who.style.left = `${s.left + dp * s.k - (s.mirrored ? 278 : 82) / 480 * s.high}px`;
                    s.win.classList.toggle('two', dp >= 840);
                    s.marks.forEach((li, i) => li.classList.toggle('past', dp >= [600, 840][i]));
                    s.out.textContent = `${Math.round(dp)} dp`;
                    s.grip.setAttribute('aria-valuenow', Math.round(dp)); s.grip.setAttribute('aria-valuetext', s.out.textContent);
                    if (!by) return;
                    s.who.style.setProperty('--n', (right === !s.mirrored ? 1 : 5) + (Math.floor(s.walked / (s.high * 0.12)) % 4));
                    clearTimeout(s.rest);
                    s.rest = setTimeout(() => s.who.style.setProperty('--n', 0), 170);
                },
                play(s) {
                    s.dp = undefined;
                    this.gone(s);
                    let at = 700;
                    [[393, 870, 2700], [870, 560, 1900], [560, 870, 1900]].forEach(([from, to, ms]) => { after(s, at, () => during(s, ms, (t) => this.set(s, mix(from, to, ease(t))))); at += ms + 1200; });
                },
            },

            // The same message measured with two numbers
            differ: {
                make(s) { s.sheets = all('.page', s.picture); s.toast = one('.toast', s.picture); s.who = one('.tape', s.picture); [...s.sheets, s.toast].forEach((el) => el.classList.add('in')); },
                lay(s) { stand(s); this.gone(s); },
                gone(s) { s.who.style.setProperty('--n', 0); hide(s.set); },
                play(s) {
                    this.gone(s);
                    after(s, 200, () => show(s.toast));
                    after(s, 900, () => show(s.sheets[0]));
                    after(s, 2300, () => { show(s.set); s.who.style.setProperty('--n', 1); });
                    after(s, 2700, () => show(s.sheets[1]));
                    after(s, 4100, () => live(s, s.who, [[2, 2400], [3, 150], [2, 3100], [3, 150]]));
                },
            },

            end: { make() {}, lay(s) { stand(s); }, play() {} },
        };
    });
})();
