// Scrolling on the project pages: one swipe, one idea. A page tells where its stops are, the places where a picture is complete
// and there is something to read. Nobody can rush past one of them by accident:
// - Touch screens (html.paged): the page follows the finger and then goes on to the next stop, at most one for each swipe. The
//   stops are close together, and the story runs on to its stop at its own pace, however fast the swipe was. The page does this
//   itself instead of leaving it to scroll-snap, because Safari on phones snaps back when its address bar slides away.
// - Mouse and trackpad: the page scrolls as always between two stops, but one push, with all its momentum, ends at the next one.
//   After a short rest a new push goes on.
// That is for somebody who goes slowly. Whoever swipes fast, or again at once without a look at what has just come, scrolls in the
// normal way: as fast and as far as the hand says (on touch screens it still ends at a stop, never halfway). Going back is always free. With reduced motion a wheel does what it always does.
(() => {
    'use strict';
    const root = document.documentElement;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const paged = matchMedia('(hover: none)').matches;
    const STEP = 0.65; // from one stop to the next on touch screens, in screens: near enough for a slow, short swipe
    const PACE = 0.95; // how fast the story runs there, in screens of the computer's page per second
    root.classList.toggle('paged', paged);

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const most = () => root.scrollHeight - innerHeight;
    let list = [{ y: 0, u: 0 }]; // y: where the page is scrolled to; u: how far the story is there (the same on a computer)
    let home = 0; // the stop where the page rests, or where it is going
    const nearest = (y) => list.reduce((best, s, i) => (Math.abs(s.y - y) < Math.abs(list[best].y - y) ? i : best), 0);

    // ---- Moving the page
    const FAST = 2.2, HARD = 20; // px per ms from which one swipe of a finger, or one push of a trackpad, counts as fast
    let pos = 0, goal = null, speed = 0, last = 0, glide = 0, wall = null, finger = null, hurry = 0;
    const put = (y) => { pos = y; scrollTo({ top: y, behavior: 'instant' }); };
    const quit = () => { goal = null; wall = null; home = nearest(scrollY); };
    const move = (now) => {
        if (goal === null) return;
        const dt = clamp((now - last) / 1000, 0.001, 0.1);
        last = now;
        if (Math.abs(scrollY - pos) > 3) { quit(); return; } // the scroll bar, a key or a link has taken over
        const way = goal - pos, most = innerHeight * dt * (hurry ? 9 : 2.6);
        let next;
        if (glide > 1) { // a fast swipe: on with the speed of the finger, slower and slower
            next = pos + way * (1 - Math.exp((-dt * 1000) / glide));
            if (Math.abs(goal - next) < innerHeight * 0.06) { speed = ((goal - next) / glide) * 1000; glide = 1; }
        } else if (glide) { // to the next stop, without swinging at the end
            next = pos;
            for (let left = dt; left > 0 && next !== goal; left -= 0.008) { // small steps, so it takes the same time on a slow phone
                speed += ((goal - next) * 190 - speed * 27) * Math.min(left, 0.008);
                next += speed * Math.min(left, 0.008);
                if (Math.abs(goal - next) < 0.5 || (goal - next) * way < 0) next = goal;
            }
        } else next = Math.abs(way) < 0.4 ? goal : pos + clamp(way * (1 - Math.exp(-dt * 15)), -most, most);
        put(next);
        if (wall && !wall.since && Math.abs(goal - next) < 3) wall.since = now;
        if (next === goal) goal = null; else requestAnimationFrame(move);
    };
    // how: 0 for the wheel, 1 to the next stop, more: the ms in which a glide loses most of its speed
    const go = (y, how) => {
        const idle = goal === null;
        glide = how;
        goal = y;
        if (idle) { last = performance.now(); requestAnimationFrame(move); }
    };

    let wide = innerWidth;
    const set = (stops) => {
        const end = most();
        const all = stops.map((s) => ({ ...s, y: Math.min(s.y, end) })).sort((a, b) => a.y - b.y).filter((s, i, l) => !i || s.y - l[i - 1].y > 8);
        if (all[0].y < innerHeight * (paged ? 0.12 : 0.35)) all[0] = { ...all[0], y: 0 }; else all.unshift({ y: 0, u: 0 });
        const final = all[all.length - 1];
        if (end - final.y > (paged ? 24 : innerHeight * 0.12)) all.push({ y: end, u: final.u + (paged ? 0 : end - final.y) });
        const before = list.length, turned = wide !== innerWidth, old = list[home];
        wide = innerWidth;
        list = all;
        if (!paged || finger || goal !== null) return;
        // A turned phone, other type or the other language: the same stop is somewhere else now. of: the scene it belongs to, k: how far in it (0 to 1)
        const same = turned && old?.of ? all.filter((s) => s.of === old.of) : [];
        if (same.length) home = all.indexOf(same[Math.round(old.k * (same.length - 1))]);
        else if (before !== all.length) home = turned && before > 1 ? Math.round((home / (before - 1)) * (all.length - 1)) : nearest(scrollY);
        if (Math.abs(scrollY - list[home].y) > 2) put(list[home].y);
    };

    // ---- Touch screens
    if (paged) {
        let left = -1e9; // when the last swipe forward ended
        const zoomed = () => (window.visualViewport ? visualViewport.scale > 1.02 : false);
        addEventListener('scroll', () => { if (!finger && goal === null && wide === innerWidth) home = nearest(scrollY); }, { passive: true }); // after a click on a step; when the phone is turned, the browser scrolls too, and that does not count
        addEventListener('touchstart', (e) => {
            if (e.touches.length > 1 || zoomed()) { finger = null; return; }
            const { clientX: x, clientY: y } = e.touches[0];
            // A second swipe while the page is still on its way starts from where it is going
            if (goal === null) home = nearest(scrollY);
            hurry = e.timeStamp - left < 450 ? hurry + 1 : 0;
            finger = { x, y, base: scrollY, mine: false, trail: [{ t: e.timeStamp, y }] };
        }, { passive: true });
        addEventListener('touchmove', (e) => {
            if (!finger) return;
            if (e.touches.length > 1) { finger = null; return; }
            const { clientX: x, clientY: y } = e.touches[0];
            if (!finger.mine) {
                if (x === finger.x && y === finger.y) return;
                if (Math.abs(x - finger.x) > Math.abs(y - finger.y)) { finger = null; return; } // sideways: that is for what is under the finger
                Object.assign(finger, { mine: true, y, base: scrollY });
                goal = null;
            }
            if (e.cancelable) e.preventDefault();
            finger.trail.push({ t: e.timeStamp, y });
            while (finger.trail.length > 2 && e.timeStamp - finger.trail[0].t > 90) finger.trail.shift();
            const top = hurry ? most() : list[Math.min(home + 1, list.length - 1)].y;
            const want = finger.base + finger.y - y;
            put(clamp(want > top ? top + (want - top) * 0.12 : want, 0, most()));
        }, { passive: false });
        const leave = (e) => {
            const f = finger;
            finger = null;
            if (!f?.mine) { if (goal === null && Math.abs(scrollY - list[home].y) > 2) go(list[home].y, 1); return; }
            const [a, b] = [f.trail[0], f.trail[f.trail.length - 1]];
            speed = clamp(((a.y - b.y) / Math.max(8, b.t - a.t)) * 1000, -innerHeight * 6, innerHeight * 6);
            pos = scrollY;
            const moved = pos - list[home].y, enough = innerHeight * 0.12; // a slow drag goes on too, if it is this long
            const far = pos + speed * 0.5 * (1 + Math.min(2.5, 0.5 * Math.max(0, hurry - 1))); // as a phone does it: swipe after swipe carries further
            const free = speed < -160 || (speed > 160 && (hurry > 0 || speed > FAST * 1000));
            const next = Math.min(home + 1, list.length - 1), start = home;
            if (free) {
                home = nearest(far);
                if (speed > 0 ? home <= start : home >= start) home = speed > 0 ? next : Math.max(0, start - 1);
            } else if (speed > 160 ? moved > -innerHeight * STEP * 0.5 : moved > enough) home = next;
            else if (moved < -enough) home = Math.min(nearest(pos), Math.max(0, start - 1));
            if (speed > 160) left = e.timeStamp;
            if (calm.matches) { put(list[home].y); return; }
            const way = list[home].y - pos;
            // Its first speed is the one of the finger
            go(list[home].y, free && Math.abs(way) > innerHeight * STEP * 1.3 ? clamp((way / speed) * 1000, 130, 420) : 1);
        };
        addEventListener('touchend', (e) => { if (!e.touches.length) leave(e); });
        addEventListener('touchcancel', leave);
    }

    // ---- How far the story is. On a touch screen it follows the page at its own pace and never jumps
    let at = null, run = 0, before = 0, ways = []; // ways: from the end of a scene to the words of the next one
    const story = (y) => {
        let i = 1;
        while (i < list.length - 1 && y > list[i].y) i++;
        const [a, b] = [list[i - 1], list[i] || list[i - 1]], part = clamp((y - a.y) / Math.max(1, b.y - a.y), 0, 1);
        return { u: a.u + (b.u - a.u) * part, i: i - 1 + part };
    };
    const place = (u) => { let i = 1; while (i < list.length - 1 && u > list[i].u) i++; const [a, b] = [list[i - 1], list[i] || list[i - 1]]; return i - 1 + clamp((u - a.u) / Math.max(1, b.u - a.u), 0, 1); };
    const view = (now) => {
        if (!paged) return scrollY;
        const to = story(scrollY);
        const dt = clamp((now - before) / 1000 || 0.016, 0.001, 0.05);
        before = now;
        if (at === null || calm.matches) { at = to.u; return at; }
        const way = to.u - at;
        const more = Math.max(0, Math.abs(to.i - place(at)) - 1.05) * (hurry ? 2 : 1); // somebody who swipes on is not kept waiting
        const quick = ways.some(([a, b]) => at > a && at < b) ? 1.9 : 1; // the next words must not be long in coming
        const top = innerHeight * (way < 0 ? 2.8 : PACE * quick) * (1 + more * 1.6);
        run += (clamp(way * 6, -top, top) - run) * Math.min(1, dt * 9);
        const next = at + run * dt;
        if (Math.abs(way) < 0.4) { at = to.u; run = 0; } else at = (to.u - next) * way < 0 ? to.u : next;
        return at;
    };

    // ---- Pages that are one stage: all scenes (.act) lie in the same place for --for hundredths of a screen, and data-rest says
    // how far a scene is (0 to 1) when its picture is complete. Fills in from and to of every act, in the measure of the story
    let end = 0;
    const acts = (all, high) => {
        all.forEach((a) => {
            a.long ??= parseFloat(a.el.style.getPropertyValue('--for')) / 100;
            a.rests ??= (a.el.dataset.rest || '0.5').split(' ').map(Number);
            if (paged) a.el.style.setProperty('--for', STEP * 100 * (a.rests.length - (a === all[0] || a === all[all.length - 1] ? 0.5 : 0)));
        });
        const stops = [];
        let sum = 0;
        all.forEach((a, i) => {
            const box = a.el.getBoundingClientRect();
            const top = box.top + scrollY;
            a.from = paged ? sum : top;
            a.to = a.from + (paged ? a.long * high : box.height - high);
            sum = a.to;
            end = top + box.height - high;
            a.rests.forEach((r, n) => { const u = a.from + r * (a.to - a.from); stops.push({ u, y: paged ? top + (n + (i ? 0.5 : 0)) * STEP * high : u }); });
        });
        ways = all.slice(1).map((a) => [a.from - high * 0.36, a.from + high * 0.3]);
        set(stops);
    };
    const gone = () => Math.max(0, scrollY - end); // how far the last act has been scrolled away

    // A part of the page that is not pinned: what is in it in the middle of the screen, or several stops if that is higher than the screen
    const cover = (el) => {
        const box = el.getBoundingClientRect(), css = getComputedStyle(el), [above, below] = [parseFloat(css.paddingTop), parseFloat(css.paddingBottom)];
        const top = box.top + above + scrollY, over = box.height - above - below - innerHeight;
        if (over < 0) return [Math.max(0, top + over / 2)];
        const [from, long] = [top - Math.min(above, 24), over + Math.min(above, 24) + Math.min(below, 24)], n = Math.ceil(long / (innerHeight * 0.8));
        return Array.from({ length: n + 1 }, (_, i) => from + (long * i) / n);
    };

    // ---- Wheel and trackpad
    const REST = 300; // ms at a stop before a new push is heard
    let push = [];
    const inside = (el, d) => {
        for (let e = el; e && e !== document.body && e.nodeType === 1; e = e.parentElement) {
            if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (d > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 1 : e.scrollTop > 0)) return true;
        }
        return false;
    };
    addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || calm.matches || Math.abs(e.deltaX) > Math.abs(e.deltaY) || inside(e.target, e.deltaY)) return;
        e.preventDefault();
        const d = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight * 0.9 : 1);
        if (!d) return;
        const now = e.timeStamp, size = Math.abs(d), prior = push[push.length - 1];
        const first = !prior || now - prior.t > 160 || Math.sign(prior.d) !== Math.sign(d);
        if (first) push = [];
        push.push({ t: now, d });
        if (push.length > 90) push.shift();
        // Speeds are taken over a stretch of time and with the time of the events themselves: a browser that is busy for a moment
        // puts several of them together, and one large event must not look like a new push
        const rate = (a, z) => push.reduce((sum, p) => (now - p.t >= a && now - p.t < z ? sum + Math.abs(p.d) : sum), 0) / (z - a);
        const long = now - push[0].t > 280, before = rate(110, 280);
        // Momentum only gets weaker. A finger that pushes again, or a wheel that is turned on, does not
        const again = first ? size > 4 : long && before > 0.1 && rate(0, 70) > 1.5 * before;
        const anew = again || (long && size > 6 && rate(0, 70) >= 0.92 * before);
        if (d < 0 || !prior || now - prior.t > 450) hurry = 0;
        if (d > 0 && rate(0, 100) > HARD) { hurry = 1; wall = null; }
        if (wall) {
            if (d > 0 && !again && !(wall.since && now - wall.since > REST && anew)) return;
            // Gone on before or right after coming to the stop: from here on it is normal scrolling, until the hand rests
            if (d > 0 && (!wall.since || now - wall.since < 650)) hurry = 1;
            wall = null;
        }
        if (goal === null) pos = scrollY;
        const from = goal ?? pos, far = clamp(from + d, 0, most()), stop = d > 0 && !hurry && list.find((s) => s.y > from + 2);
        if (stop && far >= stop.y - 3) wall = { since: 0 };
        go(wall ? stop.y : far, 0);
    }, { passive: false });
    addEventListener('keydown', quit);
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') quit(); });
    addEventListener('pageshow', (e) => { if (e.persisted) { at = null; quit(); } });

    window.wsStops = { paged, STEP, set, view, acts, gone, cover, all: () => list.map((s) => s.y) };
})();
