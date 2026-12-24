// Project page for the Huawei store: what the scenes of huawei-store.html draw. The scenes themselves are in scenes.js, the pictures of the store and
// their light in store-light.js, what is drawn by hand in store-drawings.js. Everything plays by itself first; then the visitor can go on: send Chen Yu
// through the room, pick up two phones, run along the cords, take a hand off the crystals. Metres are those of the 3D model (store-views.js).
wsScenes(({ all, one, calm, upright, clamp, mix, curve, corners, wire, way, after, during, live, show, hide, row, put, size, loop, person, steps }) => {
    const V = wsStore, view = (name, more = {}) => ({ l: { ...V[`${name}-l`], ...more, ...more.l }, u: { ...V[`${name}-u`], ...more, ...more.u } }), same = (name, more) => ({ l: { ...V[name], ...more }, u: { ...V[name], ...more } });
    const smooth = (from, to, v) => { const t = clamp((v - from) / (to - from)); return t * t * (3 - 2 * t); };

    // ---- The people. A strip has several drawings next to each other (design/figures.js); 246 of its units are one metre
    const strip = (name, w, count, foot, h = 490, base = 475) => { const img = new Image(); img.fetchPriority = 'low'; img.src = `images/figures/${name}.webp`; return { img, w, count, foot, h, base }; };
    const CAST = {
        chen: { front: strip('chen', 320, 8, 160), walk: strip('chen-walk', 320, 6, 160), back: strip('chen-back', 320, 8, 160) },
        lin: { front: strip('lin', 330, 9, 165), walk: strip('lin-walk', 320, 6, 160), back: strip('lin-back', 320, 8, 160) },
        wheels: { front: strip('wheels', 330, 3, 150, 440, 425) },
        me: { front: strip('check', 400, 7, 312, 470, 455) },
    };
    const figure = (ctx, who, how, n, x, y, k, flip) => {
        const f = CAST[who][how], z = k / 246, w = f.img.naturalWidth / f.count;
        if (!w) return;
        ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -z : z, z);
        ctx.drawImage(f.img, n * w, 0, w, f.img.naturalHeight, -f.foot, -f.base, f.w, f.h);
        ctx.restore();
    };

    // Somebody in a room: walks to where they are sent, and around what stands there (blocks: x, y, radius)
    const BODY = 0.33;
    const guest = (room, who, blocks = []) => {
        const g = { who, x: 0, y: 0, how: 'front', n: 0, flip: false, here: false, path: [], t: 0, turn: 0 };
        const ways = () => { const [a, b] = room.view.cam, l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { f, r: [f[1], -f[0]] }; };
        g.set = (x, y, how = 'front', n = 0, flip = false) => Object.assign(g, { x, y, how, n, flip, here: true, path: [] });
        g.stand = (how, n = 0, flip = false) => Object.assign(g, { how, n, flip });
        g.free = ([x, y]) => { for (const [bx, by, r] of blocks) { const d = Math.hypot(x - bx, y - by), least = r + BODY + 0.04; if (d < least) { const a = d > 0.02 ? [(x - bx) / d, (y - by) / d] : [0, 1]; x = bx + a[0] * least; y = by + a[1] * least; } } return [x, y]; };
        g.step = (dt) => { // false: stands
            const goal = g.path[0];
            if (!goal) return false;
            if (typeof goal === 'function') { g.path.shift(); goal(); return true; }
            const dx = goal[0] - g.x, dy = goal[1] - g.y, d = Math.hypot(dx, dy), far = (goal[2] || 1.45) * dt;
            if (d <= far || calm.matches) { [g.x, g.y] = goal; g.path.shift(); return true; }
            let vx = dx / d, vy = dy / d;
            for (const [bx, by, r] of blocks) {
                const ax = g.x - bx, ay = g.y - by, a = Math.hypot(ax, ay) || 0.01, least = r + BODY, nx = ax / a, ny = ay / a;
                if (a > least + 0.3) continue;
                const into = vx * nx + vy * ny;
                if (into < 0) { // along the edge instead
                    const k = clamp((least + 0.3 - a) / 0.3);
                    vx -= nx * into * k; vy -= ny * into * k;
                    const l = Math.hypot(vx, vy);
                    if (l < 0.3) [vx, vy] = [-ny, nx]; else { vx /= l; vy /= l; }
                }
                if (a < least) { g.x += nx * (least - a); g.y += ny * (least - a); }
            }
            g.x += vx * far; g.y += vy * far; g.t += dt;
            const { f, r } = ways(), ahead = vx * f[0] + vy * f[1], side = vx * r[0] + vy * r[1], how = ahead > 0.3 && ahead > Math.abs(side) * 1.1 ? 'back' : 'walk';
            g.turn = how === g.how && (how === 'back' || Math.abs(side) < 0.15 || g.flip === side < 0) ? 0 : g.turn + dt;
            if (g.turn > 0.09 || g.how === 'front') { g.how = how; if (Math.abs(side) > 0.05) g.flip = how === 'walk' && side < 0; else if (how === 'back') g.flip = false; g.turn = 0; }
            g.n = Math.floor(g.t / 0.15) % 4;
            return true;
        };
        return g;
    };
    // Draws them into the room: whoever is further away first, and after each the things that stand in front of them
    const people = (list) => (ctx, room) => {
        const deep = (x, y) => room.spot([x, y]).d;
        for (const g of list.filter((q) => q.here).sort((a, b) => deep(b.x, b.y) - deep(a.x, a.y))) {
            const p = room.spot([g.x, g.y]), flat = clamp((room.view.cam[0][2] - 0.47) / p.d, 0.12, 0.6), r = 0.34 * p.k;
            const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
            shade.addColorStop(0, 'rgba(30, 20, 12, .42)'); shade.addColorStop(1, 'rgba(30, 20, 12, 0)');
            ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, flat); ctx.fillStyle = shade; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
            figure(ctx, g.who, g.how, g.n, p.x, p.y, p.k, g.flip);
            for (const [x, y, ...shapes] of room.view.front || []) if (shapes.length && deep(x, y) < p.d - 0.02) room.again(shapes);
            g.at = p;
        }
    };
    // They walk and the lamps answer (answer gives how much each of them does), as long as this beat lasts; then they look around now and then
    const LOOKS = { chen: [[0, 2100], [1, 130], [0, 900], [2, 1300], [0, 700], [3, 1200], [1, 130]], lin: [[0, 1900], [1, 130], [0, 1200], [3, 1300], [0, 600], [2, 1200], [1, 130]] };
    const alive = (s) => { const run = s.run; return () => s.run === run; };
    const walk = (s, room, list, answer, then = () => {}) => {
        const on = alive(s);
        if (calm.matches) { for (let i = 0; i < 99 && list.map((g) => g.step(9)).some(Boolean); i++); room.light(answer()); room.paint(); return then(); }
        room.run((dt) => {
            if (!on()) return false;
            const busy = list.map((g) => g.step(dt)).some(Boolean);
            room.light(answer());
            if (!busy) then();
            return busy;
        });
    };
    const idle = (s, room, g, looks = LOOKS[g.who]) => {
        if (calm.matches) return;
        const on = alive(s), mine = (g.idle = {});
        let i = 0;
        const next = () => { if (!on() || g.idle !== mine || g.path.length) return; const [n, ms] = looks[i++ % looks.length]; g.how = 'front'; g.n = n; room.paint(); after(s, ms, next); };
        next();
    };
    // A room begins as a drawing; the colour runs in from where people come in
    const enter = (s, room, ms, then) => {
        const on = alive(s);
        room.halt(); room.grow = 0; room.lamps.fill(0); room.light([...room.lamps].map(() => 0)); room.paint();
        room.load().then(() => { if (!on()) return; after(s, 250, () => { room.colour(1, ms); then?.(); }); });
    };
    // Where somebody points in a room
    const pointed = (s, fn, move) => {
        const at = (e) => { const b = s.picture.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
        s.picture.addEventListener('click', (e) => { if (s.beat >= 0) fn(...at(e)); });
        if (move) for (const type of ['pointermove', 'pointerdown']) s.picture.addEventListener(type, (e) => { if (s.beat >= 0) move(...at(e)); });
    };
    const mark = (s, x, y) => { // a ring where somebody tapped
        s.ring ??= (() => { const i = document.createElement('i'); i.className = 'ring flat'; s.picture.append(i); return i; })();
        Object.assign(s.ring.style, { left: `${x}px`, top: `${y}px` });
        s.ring.getAnimations().forEach((a) => a.cancel());
        if (!calm.matches) s.ring.animate([{ opacity: 1, scale: 0.4 }, { opacity: 1, scale: 1, offset: 0.4 }, { opacity: 0, scale: 1.15 }], { duration: 700, easing: 'ease-out' });
    };

    // The pictures come when their scene is near
    const near = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); e.target.wake(); } }), { rootMargin: '130% 0px' });
    const wake = (s, ...rooms) => { s.rooms = rooms; s.el.wake = () => { s.awake = true; rooms.forEach((r) => r.load()); }; near.observe(s.el); };
    const lay = (s) => s.rooms.forEach((r) => { r.lay(); if (s.awake) r.load(); });

    // ---- What stands in the store
    const PRISMS = V['forest-l'].front.map(([x, y]) => [x, y, 0.16]), GLOBE = [-6.12, 3.71, 0.82];
    const LEGS = [[-8.75, 2.1], [-8.1, 2.1], [-4.15, 2.1], [-3.5, 2.1], [-8.75, 5.15], [-8.1, 5.15], [-4.15, 5.15], [-3.5, 5.15]].map(([x, y]) => [x, y, 0.36]);
    const CORDS = [[-0.85, 5.38, 0.77], [-0.16, 6.59, 0.79], [-0.13, 5.38, 1.32], [0.57, 6.57, 0.83], [0.58, 5.78, 1.41], [1.27, 6.17, 1.15], [1.28, 6.96, 1.58], [1.29, 6.57, 0.84], [1.96, 5.79, 1.31], [1.99, 6.17, 0.83], [2.7, 5.38, 0.82], [2.71, 5.74, 1.14]]; // and how high the watch hangs
    // The names of the zones stand around the plan: where (pixels of the picture; -1: ends there, 0: in the middle, 1: begins there) and to what they point.
    // In the order of the page: accessories, phones, watches, car, service, Prism Array, pay desk
    const NAMES = {
        'cut-l': [[960, 34, 0, [830, 270]], [250, 880, 0, [475, 590]], [1470, 170, 0, [1240, 360]], [690, 1070, 0, [915, 720]], [1880, 600, 1, [1650, 560]], [1570, 1130, 1, [1350, 950]], [1745, 850, 1, [1590, 775]]],
        'cut-u': [[118, 610, 0, [345, 800]], [330, 1408, 0, [690, 1110]], [205, 330, 0, [392, 520]], [800, 908, 0], [330, 48, 0, [520, 300]], [1050, 232, 0, [1000, 372]], [800, 128, 0, [758, 285]]],
    };

    // Thirty people, always the same: for every question to which group each of them belongs (from the raw answers; nothing else about them is kept)
    const ANSWERS = [['100011000000010001000000000000', 0, 1], ['000010100010100001000000100111', 0, 1], ['020000021022221012020010001121', 0, 1, 2], ['101120011000201110020001011001', 0, 1, 2], ['022122002201002112100000002012', 0, 1, 2]];

    // Moods on the way through a store of today: Chen Yu, Lin Wei; which drawing of feelings, and how high (0 to 1)
    const MOODS = [[[4, 0.18], [0, 0.42], [3, 0.12], [1, 0.72], [0, 0.55], [0, 0.45]], [[0, 0.5], [3, 0.16], [4, 0.1], [1, 0.62], [0, 0.52], [1, 0.68]]];

    return {
        brief: {
            make(s) { s.views = all('[data-view]', s.picture).map((el) => wsLight(el, same(`${el.dataset.view}-u`, { look: [0.5, { arch: 0.42, forest: 0.6, prism: 0.6 }[el.dataset.view]] }))); wake(s, ...s.views); },
            lay,
            play(s) { s.views.forEach((room, i) => { const on = alive(s); room.halt(); room.grow = 0; room.lamps.fill(0); room.light([...room.lamps].map(() => 0)); room.paint(); room.load().then(() => on() && after(s, 500 + [420, 0, 840][i], () => { room.colour(1, 2000); after(s, 1100, () => room.light([...room.lamps].map(() => [0.8, 0.45, 0.9][i]), 3)); })); }); },
        },
        street: {
            make(s) { s.street = wsDraw.street(s.picture, figure, same('front')); wake(s, s.street.front); },
            lay(s) { s.street.lay(); if (s.awake) s.street.front.load(); },
            play(s, beat) { s.street.go(alive(s), beat); },
        },
        process: steps({ who: 'me-walk', shape: 320 / 490, foot: 475 / 490, rest: [[4, 1900], [5, 130], [4, 1300], [5, 130]] }),
        visit: {
            make(s) {
                s.items = all('li', s.picture); s.items.forEach((li) => li.classList.add('in'));
                s.marks = [[[0.5, 0.56, 0.28, 0.62]], [[0.32, 0.34, 0.19, 0.46], [0.65, 0.27, 0.25, 0.32]], [[0.5, 0.2, 0.52, 0.32]], [[0.5, 0.65, 0.7, 0.58]]]; // what is meant, in the photos: middle and size
            },
            lay(s) {
                s.rings = s.items.map((li, i) => {
                    const f = one('figure', li), [w, h] = [f.clientWidth, f.clientHeight], svg = one('svg', f) || f.appendChild(s.svg.cloneNode(false)), whole = i === 3, k = (whole ? Math.min : Math.max)(w / 4, h / 3);
                    svg.replaceChildren();
                    return s.marks[i].map(([x, y, a, b]) => wire(svg, loop(w / 2 + (x - 0.5) * 4 * k, h / 2 + (y - 0.5) * 3 * k, a * 4 * k, b * 3 * k)));
                });
            },
            play(s) { row(s, s.items, 150, 420); s.rings.forEach((list, i) => list.forEach((l, n) => { put(l, { for: '0.8s' }); after(s, 900 + i * 420 + n * 350, () => l.classList.add('grown')); })); },
        },
        crowd: {
            make(s) {
                s.heaps = all('.heap', s.picture); s.fine = one('.fine', s.picture);
                s.men = Array.from({ length: 30 }, (_, i) => { const el = document.createElement('i'); el.className = 'film ten'; el.style.setProperty('--n', (i % 10) * 3 + 2); s.picture.append(el); return el; });
            },
            // For every question: who stands where. The groups stand next to each other, everybody in rows, the numbers below
            lay(s) {
                const [w, h] = size(s), tall = upright.matches, foot = Math.max(...s.heaps.map((el) => el.offsetHeight)) + 12, head = tall ? 26 : 34, step = tall ? 0.36 : 0.4, gap = tall ? 0.5 : 2.2;
                const rows = (n) => (tall ? (n > 15 ? 5 : n > 9 ? 4 : n > 4 ? 3 : 2) : n > 8 ? 3 : n > 3 ? 2 : 1);
                s.spots = ANSWERS.map(([who, ...groups]) => {
                    const lists = groups.map((g) => [...who].flatMap((c, i) => (+c === g ? [i] : []))), cols = lists.map((l) => Math.ceil(l.length / rows(l.length)));
                    return { lists, cols, all: cols.reduce((a, b) => a + b, 0) + gap * (cols.length - 1) + (tall ? 0.4 : 0.6) };
                });
                const most = Math.max(...s.spots.map((p) => p.all)), deep = tall ? 5 : 3;
                const wide = Math.min(w / most / 0.74, (h - foot - head) / (2 * (1 + (deep - 1) * step)), 112), pitch = wide * 0.74;
                s.spots.forEach((p, beat) => {
                    const names = s.heaps.filter((el) => +el.dataset.beat === beat);
                    let x = (w - p.all * pitch) / 2 + (tall ? 0.1 : 0.3) * pitch;
                    p.at = [];
                    p.lists.forEach((list, g) => {
                        const c = p.cols[g], mid = x + (c * pitch) / 2, R = rows(list.length), few = Math.floor(list.length / R), more = list.length % R;
                        let n = 0;
                        for (let r = 0; r < R; r++) { // 0 is the row in front, which is the fullest
                            const here = few + (r < more ? 1 : 0);
                            for (let q = 0; q < here; q++) p.at[list[n++]] = [mid + (q - (here - 1) / 2 + (here === c && r % 2 ? 0.32 : 0)) * pitch - wide / 2, h - foot - 2 * wide - r * 2 * wide * step, deep - r];
                        }
                        const room = Math.min(w / p.lists.length - 6, Math.max((c + gap - 0.2) * pitch, tall ? 96 : 150));
                        put(names[g], { x: clamp(mid, room / 2, w - room / 2), y: h - foot + 12, room });
                        x += (c + gap) * pitch;
                    });
                });
                s.men.forEach((el) => put(el, { w: wide }));
            },
            play(s, beat) {
                const p = s.spots[beat], fresh = !s.men[0].classList.contains('here');
                s.men.forEach((el, i) => {
                    const [x, y, r] = p.at[i], moved = !fresh && (Math.abs(parseFloat(el.style.getPropertyValue('--x')) - x) > 2 || Math.abs(parseFloat(el.style.getPropertyValue('--y')) - y) > 2);
                    put(el, { x, y, wait: fresh ? '0s' : `${((i * 7) % 30) * 0.018}s` }); el.style.setProperty('--z', r);
                    el.classList.remove('moves');
                    if (moved && !calm.matches) { void el.offsetWidth; el.classList.add('moves'); }
                    if (fresh) after(s, 60 + ((i * 7) % 30) * 22, () => show(el));
                });
                hide(s.heaps.filter((el) => +el.dataset.beat !== beat));
                row(s, s.heaps.filter((el) => +el.dataset.beat === beat), fresh ? 700 : 900, 260);
                after(s, 1700, () => show(s.fine));
            },
        },
        chen: person({ wide: 320, ends: [[74, 312], [222, 118], [112, 420]], tall: [[216, 104], [214, 240], [196, 430]], moves: [[0, 1500], [1, 130], [0, 600], [2, 1100], [0, 500], [5, 1500], [4, 600], [0, 900], [6, 900], [0, 500]] }),
        lin: person({ wide: 330, ends: [[108, 128], [226, 118], [118, 420]], tall: [[222, 112], [218, 240], [204, 430]], moves: [[0, 1500], [1, 130], [0, 700], [5, 900], [6, 900], [5, 900], [6, 700], [0, 700], [4, 1500], [0, 400]] }),
        curves: {
            make(s) {
                s.items = all('li', s.picture); s.names = [0, 1].map((k) => s.items.map((li) => li.children[k * 2])); s.says = [0, 1].map((k) => s.items.map((li) => li.children[k * 2 + 1]));
                s.fine = one('.fine', s.el);
                s.faces = [0, 1].map((who) => MOODS[who].map(([n]) => { const el = document.createElement('i'); el.className = 'film feelings pop'; el.style.setProperty('--n', who * 5 + n); s.picture.append(el); return el; }));
            },
            lay(s) {
                const [w, h] = size(s), tall = upright.matches;
                const face = tall ? Math.min(h / 7.2, 58) : clamp(h * 0.19, 44, 84);
                put(s.picture, { face }); s.face = face;
                const low = tall ? 0 : Math.max(...s.names.flat().map((el) => el.offsetHeight)) + 16, text = tall ? 0 : Math.max(...s.says.flat().map((el) => el.offsetHeight));
                // Wide: from left to right, good is up. Upright: from top to bottom, good is to the right
                s.at = MOODS.map((list) => list.map(([, m], i) => (tall ? [face * 0.5 + m * w * 0.36, (h / 6) * (i + 0.5)] : [(w / 6) * (i + 0.5), mix(h - low - face * 0.55 - text - 6, face * 0.55 + text * 0.4, m)])));
                s.curves = s.at.map((points, who) => {
                    const ends = tall ? [[points[0][0], -8], ...points, [points[5][0], h - 2]] : [[-(s.el.clientWidth - w) / 2 - 10, points[0][1]], ...points, [w + (s.el.clientWidth - w) / 2 + 10, points[5][1]]];
                    const line = wire(s.svg, curve(ends), who ? 'two' : ''); put(line, { for: '2.2s' });
                    points.forEach(([x, y], i) => {
                        put(s.faces[who][i], { x, y });
                        for (const el of [s.names[who][i], s.says[who][i]]) put(el, { x, y, tx: w * 0.29 + face * 1.05 + 12 });
                        s.says[who][i].classList.toggle('under', !tall && MOODS[who][i][1] < 0.3);
                    });
                    return line;
                });
                // Where both of them sink: at the entrance and while they look around
                s.dips = [[0, 1], [1, 2]].map(([a, b], i) => { // stages on the two curves
                    const p = [s.at[0][[0, 2][i]], s.at[1][[1, 2][i]]], x = (p[0][0] + p[1][0]) / 2, y = (p[0][1] + p[1][1]) / 2;
                    const line = wire(s.svg, loop(x, y, Math.abs(p[0][0] - p[1][0]) + face * 1.9, Math.abs(p[0][1] - p[1][1]) + face * 1.75), 'ringed'); put(line, { for: '0.8s' });
                    return line;
                });
            },
            play(s, beat) {
                const both = beat === 2;
                hide(s.names.flat(), s.says.flat());
                s.faces.forEach((list, who) => { if (!both && who !== beat) hide(list); });
                s.curves.forEach((l, who) => { l.classList.toggle('off', !both && who !== beat); if (!both && who !== beat) l.classList.remove('grown'); });
                s.dips.forEach((l) => l.classList.remove('grown'));
                s.faces.forEach((list, who) => list.forEach((el, i) => put(el, { x: s.at[who][i][0] + (both && !upright.matches ? (who ? 0.3 : -0.3) * s.face : 0) })));
                for (const who of both ? [0, 1] : [beat]) { after(s, 60, () => s.curves[who].classList.add('grown')); s.faces[who].forEach((el, i) => after(s, 260 + i * 330, () => show(el))); }
                if (both) { row(s, s.names[0], 300, 120); s.dips.forEach((l, i) => after(s, 1700 + i * 600, () => l.classList.add('grown'))); }
                else { row(s, s.names[beat], 200, 330); row(s, s.says[beat], 420, 330); }
                after(s, 2400, () => show(s.fine));
            },
        },
        rule: {
            make(s) {
                s.items = all('li', s.picture);
                s.rule = wsDraw.rule(s.picture, figure, (zone) => s.items.forEach((li, i) => li.classList.toggle('on', i === zone)));
                const drag = (e) => { if (s.beat < 0 || (e.type === 'pointermove' && !(e.buttons & 1))) return; s.rule.send(e.clientX - s.picture.getBoundingClientRect().left, alive(s)); };
                for (const type of ['pointerdown', 'pointermove']) s.picture.addEventListener(type, drag);
            },
            lay(s) {
                const tall = upright.matches, words = tall ? size(s)[1] - Math.min(...s.items.map((li) => li.offsetTop)) + 8 : 0;
                if (!tall) s.items.forEach((li) => put(li, { room: 200 }));
                s.rule.lay(tall ? words : 104);
                if (tall) return;
                const Z = s.rule.scale(), zero = s.rule.zero(), room = [zero - 3.6 * Z - 14, 2.4 * Z - 90, 1.3 * Z, 1.45 * Z], x = [(zero - 3.6 * Z) / 2, zero - 2.55 * Z, zero - 0.86 * Z, zero + 0.44 * Z];
                s.items.forEach((li, i) => put(li, { x: x[i] - room[i] / 2, room: room[i] }));
                s.rule.lay(Math.max(...s.items.map((li) => li.offsetHeight)) + 14);
            },
            play(s) { s.rule.halt(); s.rule.go(alive(s)); },
        },
        plan: {
            make(s) { s.items = all('li', s.picture); s.items.forEach((li) => li.classList.add('in')); s.room = wsLight(s.picture, view('cut', { whole: true })); wake(s, s.room); },
            lay(s) {
                lay(s);
                const spot = (p) => { const q = s.room.spot(p); return [q.x, q.y]; };
                s.pens = s.items.map((li, i) => {
                    const [x, y, side, to] = NAMES[s.room.view.name][i], [px, py] = s.room.place([x, y]), w = li.offsetWidth, h = li.offsetHeight, left = clamp(px + (side - 1) * w / 2, 0, size(s)[0] - w);
                    put(li, { x: left, y: py - h / 2 });
                    if (!to) return [];
                    const [tx, ty] = s.room.place(to), from = side ? [left - 10, py] : [clamp(tx, left + w * 0.3, left + w * 0.7), ty > py ? py + h / 2 + 3 : py - h / 2 - 3];
                    return [wire(s.svg, [from, [tx, ty]], 'fine-line'), wire(s.svg, loop(tx, ty, 7, 7), 'dot')];
                });
                s.way = way(s.svg, curve([[-12.6, 0.2, 0.5], [-9.6, 0.3, 0.5], [-5, 0.55, 0.5], [0, 1.6, 0.5], [4.5, 1.7, 0.5], [7.4, 0.9, 0.5]].map(spot)));
                s.way.forEach((l) => put(l, { for: '2.6s' }));
            },
            play(s) {
                enter(s, s.room, 3000, () => {
                    after(s, 300, () => s.way.forEach((l) => l.classList.add('grown')));
                    s.items.forEach((li, i) => after(s, 900 + [0, 1, 2, 3, 5, 6, 4][i] * 300, () => { show(li); s.pens[i].forEach((l, k) => { put(l, { for: k ? '0.2s' : '0.45s', wait: k ? '0.4s' : '0s' }); l.classList.add('grown'); }); }));
                });
            },
        },
        arch: {
            make(s) {
                s.room = wsLight(one('.picture', s.el), view('arch', { l: { look: [0.5, 0.86] }, u: { look: [0.5, 0.75] } })); s.tip = one('.tip', s.picture);
                s.he = guest(s.room, 'chen', [...LEGS, GLOBE]); s.room.over = people([s.he]); wake(s, s.room);
                // first the rim of the arches, then the globe, then the shelves
                s.answer = () => { const { x, y } = s.he, inside = x > -9.4 && x < -2.8 && y > 1.5; return [smooth(2.5, 1.25, Math.hypot(x + 6.12, y - 3.71)), smooth(3.4, 5, y), inside ? 1 : smooth(2.6, 0.7, Math.hypot(Math.max(0, Math.abs(x + 6.1) - 3.1), y - 1.9))]; };
                pointed(s, (px, py) => {
                    const p = s.room.floor(px, Math.max(py, s.room.spot([-6.1, 6.05]).y)); if (!p) return;
                    s.he.path = [s.he.free([clamp(p[0], -10.9, -1.5), clamp(p[1], 0.75, 6.05)])]; s.tip.classList.remove('here'); s.done = true; mark(s, px, py);
                    walk(s, s.room, [s.he], s.answer, () => idle(s, s.room, s.he));
                });
            },
            lay,
            play(s) {
                s.he.here = false; s.done = false;
                enter(s, s.room, 1900, () => after(s, 700, () => {
                    s.he.set(upright.matches ? -9.2 : -11.1, 1.0, 'walk'); s.he.path = [[-7.6, 1.25], [-7.15, 3.0], [-7.35, 5.5]];
                    walk(s, s.room, [s.he], s.answer, () => { idle(s, s.room, s.he, [[0, 1200], [2, 900], [7, 1500], [0, 1500], [1, 130], [3, 1200]]); after(s, 700, () => s.done || show(s.tip)); });
                }));
            },
        },
        forest: {
            make(s) {
                s.room = wsLight(one('.picture', s.el), view('forest', { l: { look: [0.42, 0.8] }, u: { look: [0.5, 0.8] } })); [s.tip, s.tip2] = all('.tip', s.picture);
                s.he = guest(s.room, 'chen', PRISMS); s.she = guest(s.room, 'lin', PRISMS); s.two = []; s.grown = 0; wake(s, s.room);
                const draw = people([s.he, s.she]);
                const SCREEN = { 'forest-l': [892, 231, 1160, 479], 'forest-u': [432, 426, 650, 628] };
                s.room.over = (ctx, room) => {
                    const [a, b, c, d] = SCREEN[room.view.name], [x0, y0] = room.place([a, b]), [x1, y1] = room.place([c, d]), k = clamp((s.grown - 0.75) / 0.25);
                    if (k < 1) { const g = room.grow, tone = (from, to) => Math.round(mix(from, to, g)); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 , x1 - x0, y1 - y0); ctx.clip(); ctx.globalAlpha = 1 - k; ctx.fillStyle = `rgb(${tone(244, 58)}, ${tone(241, 57)}, ${tone(236, 58)})`; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.restore(); }
                    draw(ctx, room);
                    if (s.two.length && s.grown > 0) s.two.forEach((i, n) => { // from the phone to the wall
                        const p = room.spot([PRISMS[i][0], PRISMS[i][1], 0.47 + 1.16]), to = [mix(x0, x1, n ? 0.72 : 0.28), y1 - (y1 - y0) * 0.06], mid = [mix(p.x, to[0], 0.5), Math.min(p.y, to[1]) - (y1 - y0) * 0.1], n2 = Math.max(6, Math.round(Math.hypot(to[0] - p.x, to[1] - p.y) / 9)), fat = clamp((x1 - x0) / 210, 0.52, 1), last = Math.ceil(n2 * clamp(s.grown / 0.8));
                        for (const [wide, colour] of [[11 * fat, '#161412'], [6.4 * fat, '#ff8552']]) {
                            ctx.beginPath(); ctx.moveTo(p.x, p.y);
                            for (let q = 1; q <= last; q++) { const t = q / n2, u = 1 - t; ctx.lineTo(u * u * p.x + 2 * u * t * mid[0] + t * t * to[0] + 0.9 * Math.sin(q * 1.7), u * u * p.y + 2 * u * t * mid[1] + t * t * to[1] + 0.9 * Math.cos(q * 1.3)); }
                            ctx.lineWidth = wide; ctx.strokeStyle = colour; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke();
                        }
                    });
                };
                s.answer = () => PRISMS.map(([x, y], i) => Math.max(s.two.includes(i) ? 1 : 0, ...[s.he, s.she].filter((g) => g.here).map((g) => smooth(2.5, 0.85, Math.hypot(x - g.x, y - g.y)) * (s.beat === 1 ? 0.4 : 1))));
                s.link = () => { s.grown = 0; const on = alive(s), key = (s.linking = {}); if (calm.matches) { s.grown = s.two.length === 2 ? 1 : 0.8; return s.room.paint(); } s.room.run((dt) => { if (!on() || s.linking !== key) return false; const to = s.two.length === 2 ? 1 : 0.75; s.grown = Math.min(to, s.grown + dt * 0.75); return s.grown < to; }); };
                pointed(s, (px, py) => {
                    if (s.beat === 1) { // two phones
                        if (!s.ready) return;
                        const hits = PRISMS.map(([x, y], i) => { const p = s.room.spot([x, y, 0.47 + 0.75]); return [Math.hypot(p.x - px, (p.y - py) * 0.75) / p.k, i]; }).sort((a, b) => a[0] - b[0]);
                        if (hits[0][0] > 0.6 || s.two.includes(hits[0][1])) return;
                        s.two = s.two.length === 2 ? [hits[0][1]] : [...s.two, hits[0][1]]; hide(s.tip2);
                        s.she.stand('front', s.two.length === 2 ? 5 : 7); s.room.light(s.answer()); s.link();
                        return;
                    }
                    const p = s.room.floor(px, Math.max(py, s.room.spot([-7.7, -6.4]).y)); if (!p) return;
                    s.he.path = [s.he.free([clamp(p[0], -11.2, -3.4), clamp(p[1], -6.7, -0.4)])]; s.tip.classList.remove('here'); s.done = true; mark(s, px, py);
                    walk(s, s.room, [s.he], s.answer, () => idle(s, s.room, s.he));
                });
            },
            lay,
            play(s, beat) {
                hide(s.tip, s.tip2); s.done = s.ready = false; s.linking = null; s.two = []; s.grown = 0;
                if (beat === 0) {
                    s.she.here = s.he.here = false;
                    return enter(s, s.room, 1700, () => after(s, 500, () => {
                        s.he.set(upright.matches ? -10 : -11.3, -1.55, 'walk'); s.he.path = [[-7.75, -1.95], [-7.65, -3.6], [-6.25, -4.0]];
                        walk(s, s.room, [s.he], s.answer, () => { idle(s, s.room, s.he, [[0, 900], [2, 900], [7, 1500], [0, 1400], [1, 130], [3, 1300]]); after(s, 600, () => s.done || show(s.tip)); });
                    }));
                }
                const on = alive(s);
                s.room.halt(); s.room.load().then(() => {
                    if (!on()) return;
                    if (s.room.grow < 1) s.room.colour(1, 900);
                    if (s.he.here) s.he.path = [[-4.75, -2.3], [-4.3, 0.2], () => { s.he.here = false; }];
                    s.she.set(upright.matches ? -10 : -11.3, -1.75, 'walk'); s.she.path = [[-7.7, -2.0], [-6.25, -1.95]];
                    walk(s, s.room, [s.he, s.she], s.answer, () => {
                        s.she.stand('front', 0);
                        after(s, 350, () => { s.two = [9]; s.she.stand('front', 7); s.room.light(s.answer()); s.link(); });
                        after(s, 1500, () => { s.two = [9, 5]; s.she.stand('front', 5); s.room.light(s.answer()); s.link(); });
                        after(s, 3000, () => { s.ready = true; idle(s, s.room, s.she, [[5, 1000], [6, 1000]]); show(s.tip2); });
                    });
                });
            },
        },
        wear: {
            make(s) {
                s.room = wsLight(one('.picture', s.el), view('wear', { l: { look: [0.5, 0.75] }, u: { look: [0.5, 0.7] } })); s.tip = one('.tip', s.picture);
                s.he = guest(s.room, 'chen'); wake(s, s.room); s.touched = CORDS.map(() => 0);
                const draw = people([s.he]), back = CORDS.map((c, i) => [c, i]).sort((a, b) => b[0][1] - a[0][1]);
                s.room.over = (ctx, room) => { // the watches, drawn like the people, a little larger than they are
                    for (const [[x, y, z], i] of back) {
                        const p = room.spot([x, y, 0.47 + z]), k = p.k * 1.45, on = clamp(room.lamps[i] * 1.3 - 0.25), line = Math.max(1.3, k * 0.013);
                        ctx.save(); ctx.translate(p.x, p.y); ctx.lineWidth = line; ctx.strokeStyle = '#161412'; ctx.lineJoin = ctx.lineCap = 'round';
                        ctx.fillStyle = '#dcd7cf'; ctx.beginPath(); ctx.moveTo(-0.022 * k, -0.1 * k); ctx.lineTo(0.022 * k, -0.1 * k); ctx.lineTo(0.03 * k, 0); ctx.lineTo(0.02 * k, 0.1 * k); ctx.lineTo(-0.02 * k, 0.1 * k); ctx.lineTo(-0.03 * k, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
                        ctx.fillStyle = `rgb(255, ${Math.round(mix(255, 133, on))}, ${Math.round(mix(255, 82, on))})`; ctx.beginPath(); ctx.arc(0, 0, 0.046 * k, 0, 7); ctx.fill(); ctx.stroke();
                        ctx.beginPath(); ctx.moveTo(0, -0.022 * k); ctx.lineTo(0, 0); ctx.lineTo(0.017 * k, 0.01 * k); ctx.stroke(); ctx.restore();
                    }
                    draw(ctx, room);
                };
                s.glow = () => s.room.light(s.touched);
                const ring = (i, rest = 0.16) => { s.touched[i] = 1; s.glow(); clearTimeout(s[`off${i}`]); s[`off${i}`] = setTimeout(() => { s.touched[i] = rest; if (s.beat >= 0) s.glow(); }, 620); };
                s.ringing = ring;
                pointed(s, () => {}, (px, py) => {
                    if (!s.ready) return;
                    const hit = CORDS.map(([x, y], i) => { const a = s.room.spot([x, y, 0.47 + CORDS[i][2]]), b = s.room.spot([x, y, 3.2]); return [py < a.y + 24 && py > b.y - 10 ? Math.abs(mix(b.x, a.x, clamp((py - b.y) / (a.y - b.y))) - px) : 1e9, i]; }).sort((a, b) => a[0] - b[0])[0];
                    if (hit[0] > Math.max(26, s.room.box.w * 0.03)) return;
                    if (hit[1] === s.kept) return; // the one that was touched last stays bright
                    const old = s.kept; s.kept = hit[1];
                    ring(s.kept, 1); if (old >= 0) { clearTimeout(s[`off${old}`]); s[`off${old}`] = setTimeout(() => { s.touched[old] = 0.16; if (s.beat >= 0) s.glow(); }, 260); }
                    s.tip.classList.remove('here');
                });
            },
            lay,
            play(s) {
                s.ready = false; s.touched.fill(0); s.kept = upright.matches ? 4 : 0; s.he.here = false;
                enter(s, s.room, 1900, () => after(s, 600, () => {
                    const tall = upright.matches;
                    if (tall) { s.he.set(-1.1, 2.75, 'walk'); s.he.path = [[0.26, 3.42]]; } else { s.he.set(-3.1, 4.55, 'walk'); s.he.path = [[-1.32, 5.02]]; }
                    walk(s, s.room, [s.he], () => s.touched, () => {
                        s.he.stand(...(tall ? ['back', 6] : ['front', 7])); s.room.paint();
                        const order = CORDS.map((_, i) => i).sort((a, b) => CORDS[a][0] - CORDS[b][0] || CORDS[a][1] - CORDS[b][1]);
                        order.forEach((i, n) => after(s, 260 + n * 190, () => s.ringing(i, i === s.kept ? 1 : 0.16)));
                        after(s, 260 + 12 * 190 + 500, () => { s.ready = true; show(s.tip); });
                    });
                }));
            },
        },
        prism: {
            make(s) {
                s.room = wsLight(one('.picture', s.el), view('prism', { l: { look: [0.42, 0.7] }, u: { look: [0.5, 0.7] } })); s.tip = one('.tip', s.picture);
                s.he = guest(s.room, 'chen'); s.she = guest(s.room, 'lin'); s.room.over = people([s.he, s.she]); wake(s, s.room);
                s.hands = [0, 0];
                s.light = () => { const [a, b] = s.hands; s.he.stand('front', a ? 7 : 0); if (s.she.here && !s.she.path.length) s.she.stand('front', b ? 8 : 0, true); s.room.light([a && b ? 1 : (a || b) * 0.3, a, b], 1.6); };
                pointed(s, (px, py) => {
                    if (!s.ready) return;
                    const g = [s.he, s.she].map((q) => (q.here ? Math.hypot(q.at.x - px, (q.at.y - 0.85 * q.at.k - py) * 0.6) / q.at.k : 9)), i = g[0] < g[1] ? 0 : 1;
                    if (g[i] > 0.75) return;
                    s.hands[i] = 1 - s.hands[i]; s.tip.classList.remove('here'); s.light();
                });
            },
            lay,
            play(s, beat) {
                s.ready = false; hide(s.tip);
                const spot = upright.matches ? 1.42 : 1.55;
                if (beat === 0) {
                    s.he.here = s.she.here = false; s.hands = [0, 0];
                    return enter(s, s.room, 1900, () => after(s, 600, () => {
                        s.he.set(8.13 + (upright.matches ? 2.2 : 3.2), -3.2, 'walk'); s.he.path = [[8.13 + spot, -3.95]];
                        walk(s, s.room, [s.he], () => [0, 0, 0], () => { s.he.stand('front', 0); after(s, 450, () => { s.hands = [1, 0]; s.light(); }); after(s, 1500, () => { s.ready = true; }); });
                    }));
                }
                const on = alive(s);
                s.room.halt(); s.room.load().then(() => {
                    if (!on()) return;
                    if (s.room.grow < 1) s.room.colour(1, 900);
                    s.he.set(8.13 + spot, -3.95); s.hands = [1, 0]; s.light();
                    s.she.set(8.13 - (upright.matches ? 2.2 : 3.4), -3.2, 'walk'); s.she.path = [[8.13 - spot, -3.95]];
                    walk(s, s.room, [s.she], () => [0.3, 1, 0], () => {
                        s.she.stand('front', 0, true);
                        after(s, 450, () => { s.hands = [1, 1]; s.light(); });
                        after(s, 1700, () => { s.he.stand('front', 6); s.room.paint(); }); after(s, 2700, () => { s.light(); s.ready = true; show(s.tip); });
                    });
                });
            },
        },
        quiet: {
            make(s) { s.views = all('[data-view]', s.picture).map((el) => wsLight(el, same(`${el.dataset.view}-u`, { look: [0.5, { car: 0.72, pay: 0.55, rest: 0.6 }[el.dataset.view]] }))); s.words = all('li', s.picture).map((li) => [...li.children].slice(1)); s.words.flat().forEach((el) => el.classList.add('in')); wake(s, ...s.views); },
            lay,
            play(s) { s.views.forEach((room, i) => { const on = alive(s); room.halt(); room.grow = 0; room.paint(); room.load().then(() => on() && after(s, 250 + i * 500, () => { room.colour(1, 1900); show(s.words[i]); })); }); },
        },
        ways: {
            make(s) { s.room = wsLight(s.picture, view('cut', { whole: true })); s.who = all('.who', s.picture); s.faces = s.who.map((el) => one('.film', el)); wake(s, s.room); },
            lay(s) {
                lay(s);
                const spot = ([x, y]) => { const q = s.room.spot([x, y, 0.5]); return [q.x, q.y]; };
                // where they go, and how they feel there: [x, y, drawing of feelings, seconds they stay]. Lin Wei comes four seconds later, so they never meet
                s.stops = [
                    [[-12.9, 2.6, 0, 0], [-9.6, 1.4, 1, 0.3], [-7.2, 2.9, 1, 0.8], [-7.4, 0.3, 1, 0], [-7.7, -2.0, 1, 0.8], [-4.2, 0.4, 1, 0], [-1.2, 4.2, 1, 0.8], [2.6, 3.2, 1, 0], [5.2, 0.4, 1, 0], [6.2, -2.4, 1, 0], [6.9, -3.6, 2, 1]],
                    [[-12.9, -3.1, 0, 4], [-9.1, -1.6, 0, 0], [-7.0, -3.7, 1, 1.4], [-4.6, -2.4, 1, 0], [-3.2, 0.9, 1, 0], [3.2, 1.7, 1, 0], [6.4, 3.0, 1, 0.8], [7.6, 1.6, 2, 1]],
                ];
                s.lines = s.stops.map((list, i) => {
                    const points = curve(list.map(spot)), lines = i ? [wire(s.svg, points, 'lin')] : way(s.svg, points);
                    lines.forEach((l) => { l.style.transition = 'none'; });
                    // how long the way is up to every stop
                    const L = points.reduce((sum, p, k) => (k ? [...sum, sum[k - 1] + Math.hypot(p[0] - points[k - 1][0], p[1] - points[k - 1][1])] : [0]), []), at = list.map((_, k) => L[Math.min(L.length - 1, k * 16 - (k ? 1 : 0))]), whole = L[L.length - 1];
                    const speed = s.room.box.s * 1000 * 0.42; let t = 0;
                    const times = list.map((q, k) => { if (k) t += (at[k] - at[k - 1]) / speed; const come = t; t += q[3]; return [come, t, at[k], q[2]]; });
                    return { points, L, whole, times, end: t, lines };
                });
                put(s.picture, { face: upright.matches ? 50 : clamp(size(s)[1] * 0.13, 38, 66) });
            },
            play(s) {
                const end = Math.max(...s.lines.map((l) => l.end)) * 1000;
                const set = (l, i, now) => {
                    let k = l.times.findIndex(([, go]) => now < go); if (k < 0) k = l.times.length - 1;
                    const [come, , d1, mood] = l.times[k], before = l.times[Math.max(0, k - 1)], d = now >= come || !k ? d1 : mix(before[2], d1, (now - before[1]) / (come - before[1] || 1));
                    let j = l.L.findIndex((v) => v >= d); if (j < 0) j = l.L.length - 1;
                    put(s.who[i], { x: l.points[j][0], y: l.points[j][1] - (upright.matches ? 34 : 40) }); s.faces[i].style.setProperty('--n', i * 5 + (now >= come ? mood : before[3]));
                    l.spot = l.points[j];
                    l.lines.forEach((p) => p.style.setProperty('stroke-dashoffset', 1 - d / l.whole));
                };
                enter(s, s.room, 100, () => { s.room.colour(0, 0); }); s.lines.forEach((l, i) => set(l, i, 0));
                const face = parseFloat(s.picture.style.getPropertyValue('--face')), names = () => { // when they come near each other, the lower one has his name under him
                    const [a, b] = s.lines.map((l) => l.spot), near = Math.abs(a[0] - b[0]) < face * 1.1 && Math.abs(a[1] - b[1]) < face * 1.5 + 30;
                    s.who.forEach((el, i) => el.classList.toggle('under', near && (i ? b[1] > a[1] : a[1] > b[1])));
                };
                after(s, 500, () => { show(s.who); during(s, end, (t) => { s.lines.forEach((l, i) => set(l, i, (t * end) / 1000)); names(); }); });
            },
        },
        sight: {
            make(s) { s.before = wsLight(s.picture, same('eye0', { look: [0.5, 0.55] })); s.now = wsLight(s.picture, same('eye', { look: [0.5, 0.55] })); s.picture.prepend(s.before.canvas); wake(s, s.before, s.now); },
            lay(s) { lay(s); s.now.canvas.style.clipPath = 'circle(0px at 50% 50%)'; },
            play(s, beat) {
                const on = alive(s), open = (r) => { const p = s.now.spot([-11.4, -4.34, 0.47 + 1.62]); s.now.canvas.style.clipPath = `circle(${r}px at ${p.x}px ${p.y}px)`; };
                if (beat === 0) { open(0); return enter(s, s.before, 1700); }
                s.before.halt(); Promise.all([s.before.load(), s.now.load()]).then(() => {
                    if (!on()) return;
                    s.before.grow = s.now.grow = 1; s.before.paint(); s.now.paint();
                    const all = Math.hypot(s.now.box.w, s.now.box.h), r = 1.12 * s.now.spot([-11.4, -4.34, 2.09]).k;
                    after(s, 400, () => during(s, 1100, (t) => open(r * smooth(0, 1, t)), () => after(s, 500, () => during(s, 900, (t) => open(mix(r, all, t * t))))));
                });
            },
        },
        reach: { make(s) { s.draw = wsDraw.measured(s.picture, figure); }, lay(s) { s.draw.lay(); }, play(s) { s.draw.go(alive(s)); } },
        open: { make(s) { s.draw = wsDraw.cardboard(s.picture, figure); }, lay(s) { s.draw.lay(); }, play(s) { s.draw.go(alive(s)); } },
        think: { // the first version and this one, at the same place: a line between them that can be moved
            make(s) {
                s.host = one('.turn', s.picture); s.was = one('img', s.host); s.edge = one('.edge', s.host);
                s.room = wsLight(s.host, { l: { ...V['arch-l'], zoom: 1.33, look: [0.5, 0.8] }, u: { ...V['arch-l'], zoom: 1.33, look: [0.5, 0.8] } });
                s.he = guest(s.room, 'chen', [...LEGS, GLOBE]); s.room.over = people([s.he]); wake(s, s.room);
                s.cut = (k) => { s.k = clamp(k, 0.03, 0.97); s.host.style.setProperty('--cut', `${s.k * 100}%`); };
                const drag = (e) => { if (s.beat < 0 || (e.type === 'pointermove' && !(e.buttons & 1))) return; const b = s.host.getBoundingClientRect(); s.held = true; s.cut((e.clientX - b.left) / b.width); };
                for (const type of ['pointerdown', 'pointermove']) s.host.addEventListener(type, drag);
            },
            lay,
            play(s) {
                s.held = false; s.cut(0.97); s.room.halt(); s.room.grow = 1; s.he.set(-4.72, 3.1, 'front', 0);
                s.room.load().then(() => { s.room.light([1, 0.6, 1]); idle(s, s.room, s.he); });
                after(s, 700, () => during(s, 2000, (t) => { if (!s.held) s.cut(mix(0.97, 0.5, smooth(0, 1, t))); }));
            },
        },
    };
});
