// Scrolling on the project pages: one swipe, one idea. A page tells where its stops are, the places where a picture is complete
// and there is something to read. Whoever goes slowly cannot rush past one of them by accident. Whoever goes fast, or again at once
// without a look at what has just come, scrolls in the normal way, as fast and as far as the hand says.
// - Touch screens (html.paged): the browser moves the page, so it keeps to the finger. When a slow swipe lets go, the page is led to
//   the next stop; a fast one keeps its whole swing, and when that runs out the page comes to rest at a stop, never halfway. There the
//   body scrolls and not the window, so nothing changes its size while the bars of the browser come and go. (CSS scroll snapping
//   would be shorter, but Safari on phones takes the swing out of a fast swipe with it.)
// - Mouse and trackpad: the page scrolls as always between two stops, but one push, with all its momentum, ends at the next one.
//   After a short rest a new push goes on. Going back is free. With reduced motion a wheel does what it always does.
(() => {
    'use strict';
    const root = document.documentElement, body = document.body;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const paged = matchMedia('(hover: none)').matches;
    const STEP = 0.6; // from one stop to the next on touch screens, in screens: near enough for a slow, short swipe
    const PACE = 2.6; // how fast the story may run there when nobody touches the glass, in screens of the computer's page per second
    root.classList.toggle('paged', paged);
    root.style.setProperty('--step', STEP * 100);

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const top = () => (paged ? body.scrollTop : scrollY), tall = () => (paged ? body.clientHeight : innerHeight);
    const most = () => (paged ? body.scrollHeight : root.scrollHeight) - tall();
    let list = [{ y: 0, u: 0, i: 0 }]; // y: where the page is scrolled to; u: how far the story is there (the same on a computer)
    let home = 0, rested = 0; // the stop where the page rests or where it is going, and the one where it rested last
    const nearest = (y) => list.reduce((best, s, i) => (Math.abs(s.y - y) < Math.abs(list[best].y - y) ? i : best), 0);
    const place = (y = top()) => { // between which stops: 2.5 is halfway from the third to the fourth
        let i = 1;
        while (i < list.length - 1 && y > list[i].y) i++;
        const [a, b] = [list[i - 1], list[i] || list[i - 1]];
        return i - 1 + clamp((y - a.y) / Math.max(1, b.y - a.y), 0, 1);
    };

    // ---- Moving the page
    const HARD = 20; // px per ms from which a push of a trackpad counts as fast
    let pos = 0, goal = null, speed = 0, last = 0, spring = false, fresh = false, wall = null, finger = null, swings = false, hurry = 0;
    const put = (y) => { pos = y; if (paged) body.scrollTop = y; else scrollTo({ top: y, behavior: 'instant' }); };
    const quit = () => { goal = null; wall = null; home = rested = nearest(top()); };
    const move = (now) => {
        if (goal === null) return;
        const dt = clamp((now - last) / 1000, 0.001, 0.1);
        last = now;
        if (!paged && Math.abs(scrollY - pos) > 3) { quit(); return; } // the scroll bar, a key or a link has taken over
        if (fresh) { fresh = false; if ((top() - pos) * speed > 0) pos = top(); } // while it was taken over, the page has gone on
        const way = goal - pos, most = innerHeight * dt * (hurry ? 9 : 2.6);
        let next;
        if (spring) { // with the speed that the finger gave it, and without swinging at the end
            next = pos;
            for (let left = dt; left > 0 && next !== goal; left -= 0.008) { // small steps, so it takes the same time on a slow phone
                speed += ((goal - next) * 190 - speed * 27) * Math.min(left, 0.008);
                next += speed * Math.min(left, 0.008);
                if (Math.abs(goal - next) < 0.5 || (goal - next) * way < 0) next = goal;
            }
        } else next = Math.abs(way) < 0.4 ? goal : pos + clamp(way * (1 - Math.exp(-dt * 15)), -most, most);
        put(next);
        if (wall && !wall.since && Math.abs(goal - next) < 3) wall.since = now;
        if (next === goal) { goal = null; rested = home; } else requestAnimationFrame(move);
    };
    const go = (y, led = false) => {
        const idle = goal === null;
        spring = led;
        goal = y;
        if (idle) { last = performance.now(); requestAnimationFrame(move); }
    };

    let wide = innerWidth;
    const set = (stops) => {
        if (paged) { root.style.setProperty('--deep', 0); root.style.setProperty('--deep', body.scrollHeight); } // for the drawing behind the page
        const end = most();
        const all = stops.map((s) => ({ ...s, y: Math.min(s.y, end) })).sort((a, b) => a.y - b.y).filter((s, i, l) => !i || s.y - l[i - 1].y > 8);
        if (all[0].y < tall() * (paged ? 0.12 : 0.35)) all[0] = { ...all[0], y: 0 }; else all.unshift({ y: 0, u: 0 });
        const final = all[all.length - 1];
        if (end - final.y > tall() * (paged ? 0.1 : 0.12)) all.push({ y: end, u: final.u + (paged ? 0 : end - final.y) });
        all.forEach((s, i) => { s.i = i; });
        const before = list.length, turned = wide !== innerWidth, old = list[home];
        wide = innerWidth;
        list = all;
        if (turned) { goal = null; swings = false; }
        if (!paged || finger || swings || goal !== null) return;
        // A turned phone, other type or the other language: the same stop is somewhere else now. of: the scene it belongs to, k: how far in it (0 to 1)
        const same = turned && old?.of ? all.filter((s) => s.of === old.of) : [];
        if (same.length) home = all.indexOf(same[Math.round(old.k * (same.length - 1))]);
        else if (before !== all.length) home = turned && before > 1 ? Math.round((home / (before - 1)) * (all.length - 1)) : nearest(top());
        rested = home;
        if (Math.abs(top() - list[home].y) > 2) put(list[home].y);
    };

    // ---- Touch screens
    // From the hands of the browser to the stop that is home now; v: how fast the page moves. Its swing has to end first, and it does when
    // the page cannot be scrolled for a moment; before that phones do not take a new place for the page, or they go on from it
    const lead = (v) => {
        const y = top(), to = list[home].y;
        if (Math.abs(to - y) < 1.5) { rested = home; return; }
        if (v) { body.style.overflowY = 'hidden'; requestAnimationFrame(() => requestAnimationFrame(() => { body.style.overflowY = ''; })); }
        if (calm.matches) { put(to); rested = home; return; }
        pos = y;
        speed = v * 1000;
        fresh = true;
        go(to, true);
    };
    const to = (y) => { // something was tapped that shows another stop
        const i = nearest(y);
        hurry = Math.abs(i - nearest(top())) > 1 ? 1 : 0;
        home = i;
        if (paged) lead(0); else { pos = top(); go(list[home].y); }
    };
    const next = () => to(list[Math.min(list.length - 1, nearest(top()) + 1)].y);
    if (paged) {
        const FAST = 2.2, SLOW = 0.35; // px per ms from which a swipe counts as fast, and below which its swing has run out
        let left = -1e9; // when the last swipe let go
        let seen = []; // where the page was in the last moments
        const note = () => { seen = [...seen.slice(-11), { t: performance.now(), y: top() }]; };
        const pace = () => { // px per ms in the last 80 ms, or since the frame before, if the phone was busy for longer than that
            note();
            const b = seen[seen.length - 1], past = seen.filter((s) => b.t - s.t > 12), a = past.find((s) => b.t - s.t < 80) || past.pop();
            return a ? (b.y - a.y) / (b.t - a.t) : 0;
        };
        const zoomed = () => (window.visualViewport ? visualViewport.scale > 1.02 : false);
        const watch = () => { // nobody touches the glass and the page moves: when its swing has run out, it is led to the stop that lies ahead
            if (swings) return;
            swings = true;
            let ahead = 0;
            const look = () => {
                if (!swings) return;
                if (finger || goal !== null || zoomed()) { swings = false; return; }
                const v = pace(), y = top();
                if (v) ahead = Math.sign(v);
                if (Math.abs(v) > SLOW || y < 0 || y > most() + 1) { requestAnimationFrame(look); return; }
                swings = false;
                const p = place(y), part = p % 1;
                home = ahead > 0 && part > 0.25 ? Math.ceil(p) : ahead < 0 && part < 0.75 ? Math.floor(p) : Math.round(p);
                lead(v);
            };
            requestAnimationFrame(look);
        };
        body.addEventListener('scroll', () => {
            note();
            if (!finger && goal === null && wide === innerWidth) watch(); // a phone that is being turned moves the page, too: that is for set()
        }, { passive: true });
        addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) { finger = null; return; }
            const caught = goal !== null || swings;
            hurry = caught || e.timeStamp - left < 450 ? hurry + 1 : 0;
            goal = null; // the finger has it now
            body.style.overflowY = '';
            seen = [];
            finger = { y: top(), caught };
            for (const type of ['touchend', 'touchcancel']) e.target.addEventListener(type, leave, { passive: true }); // what it lies on may be taken out of the page meanwhile, and then the window hears nothing
        }, { passive: true });
        const leave = (e) => {
            if (!finger || e.touches.length) return;
            const { y: from, caught } = finger, y = top(), v = pace(), moved = y - from;
            finger = null;
            if (zoomed()) return;
            if (Math.abs(moved) > 4) left = e.timeStamp;
            if (Math.abs(v) > (hurry ? SLOW : FAST)) { watch(); return; } // on with its whole swing
            // A slow drag goes on too, if it is long enough
            const way = Math.abs(v) > 0.15 ? Math.sign(v) : Math.abs(moved) > tall() * 0.1 ? Math.sign(moved) : 0, p = place(y);
            home = way > 0 ? Math.min(list.length - 1, Math.floor(p + 0.02) + 1) : way < 0 ? Math.max(0, Math.ceil(p - 0.02) - 1) : caught ? home : nearest(y);
            lead(v);
        };
        addEventListener('touchend', leave, { passive: true });
        addEventListener('touchcancel', leave, { passive: true });
    }

    // Which stop is on. The page has to come only a little way towards the next one, so the picture answers while the finger is still on
    // the glass. page: this stop comes in from below with the page itself, so that there is something to see it has to be further
    const turn = () => {
        if (paged && goal !== null) return list[home];
        const y = top(), i = Math.floor(place(y)), [a, b] = [list[i], list[i + 1]];
        if (!b) return a;
        const near = Math.min(0.45, ((b.page ? 0.3 : 0.09) * tall()) / (b.y - a.y));
        return (y - a.y) / (b.y - a.y) > (i >= rested ? near : 1 - near) ? b : a;
    };
    // Words keep to the page: they go up with the finger and fade out over FADE px, and on the rest of the way the next ones come, though
    // not from so far below, where the picture is. from, to: where the page is while they stand still. Tells how much of them there is
    // to see (0 to 1). short: the way they have at most to come and to go, where something else moves in between
    const FADE = 120;
    const words = (el, from, to, short = Infinity) => {
        const y = top(), come = Math.min(short, Math.max(FADE * 0.8, STEP * tall() - FADE)), fade = Math.min(short, FADE), d = clamp(y < from ? from - y : y > to ? to - y : 0, -fade, come);
        const far = d > 0 ? d / come : -d / fade, show = calm.matches ? Number(far < 0.5) : 1 - far ** 1.4;
        if (d === el.wsAway) return show;
        el.wsAway = d;
        el.style.setProperty('--pull', calm.matches ? '0px' : `${(d > 0 ? 40 * (1 - Math.exp(-d / 40)) : d).toFixed(1)}px`);
        el.style.setProperty('--show', show.toFixed(3));
        el.style.visibility = show > 0 ? '' : 'hidden';
        return show;
    };

    // What a hand does in a picture: press, and move over it. With a mouse that is clear at once. A finger may be about to swipe, so it
    // counts when it stays for a moment, lets go in the same place, or goes sideways
    const hand = (el, press, move) => {
        let wait = null, start = null, sure = false;
        const done = () => { clearTimeout(wait); wait = null; };
        el.addEventListener('pointerdown', (e) => {
            done();
            if (e.pointerType === 'mouse') { press(e); return; }
            [start, sure] = [e, false];
            wait = setTimeout(() => { [wait, sure] = [null, true]; press(e); }, 130);
        });
        el.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse' && !sure) {
                const [x, y] = [Math.abs(e.clientX - start?.clientX), Math.abs(e.clientY - start?.clientY)];
                if (!(x > 8 && x > y)) return;
                sure = true;
                done();
            }
            move(e);
        });
        el.addEventListener('pointerup', (e) => { if (wait) { done(); press(e); } });
        el.addEventListener('pointercancel', done);
    };

    // ---- How far the story is. On a touch screen it goes with the finger, too. Only when the page turns by itself, it takes a little longer
    // where much happens between two stops
    let at = null, before = 0;
    const view = (now) => {
        if (!paged) return scrollY;
        const p = place(), a = list[Math.floor(p)], b = list[Math.ceil(p)], to = a.u + (b.u - a.u) * (p % 1);
        const dt = clamp((now - before) / 1000 || 0.016, 0.001, 0.05);
        before = now;
        if (at === null || calm.matches) at = to;
        if (Math.abs(to - at) > 3 * tall()) at = to - Math.sign(to - at) * 3 * tall(); // after a long way it does not play everything that lies in between
        const way = to - at, far = tall() * dt * (finger || swings ? 14 : hurry ? 7 : PACE);
        at = Math.abs(way) < 0.4 ? to : at + clamp(way * (1 - Math.exp(-dt * 28)), -far, far);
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
            const start = box.top + top();
            a.from = paged ? sum : start;
            a.to = a.from + (paged ? a.long * high : box.height - high);
            sum = a.to;
            end = start + box.height - high;
            const own = a.rests.map((r, n) => { const u = a.from + r * (a.to - a.from); return { u, y: paged ? start + (n + (i ? 0.5 : 0)) * STEP * high : u }; });
            a.stay = [i ? own[0].y : -Infinity, i < all.length - 1 ? own[own.length - 1].y : Infinity]; // while its words stand still
            stops.push(...own);
        });
        set(stops);
    };
    const gone = () => Math.max(0, top() - end); // how far the last act has been scrolled away

    // A part of the page that is not pinned: what is in it in the middle of the screen, or several stops if that is higher than the screen
    const cover = (el) => {
        const box = el.getBoundingClientRect(), css = getComputedStyle(el), [above, below] = [parseFloat(css.paddingTop), parseFloat(css.paddingBottom)], screen = tall();
        const start = box.top + above + top(), high = box.height - above - below, free = (screen - high) / 2, hat = document.querySelector('.bar')?.offsetHeight || 0;
        if (paged && box.height < screen + 4) return [Math.max(0, start - above - (screen - box.height) / 2)]; // it is as high as the screen, bar and all
        if (free > hat) return [Math.max(0, start - free)];
        if (high < screen - hat - 24) return [Math.max(0, start - hat - (screen - hat - high) / 2)]; // only below the bar there is room for it
        const from = start - hat - Math.min(above, 24), long = start + high + Math.min(below, 24) - screen - from, n = Math.ceil(long / ((screen - hat) * 0.8));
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
        if (goal === null) pos = top();
        const from = goal ?? pos, far = clamp(from + d, 0, most()), stop = d > 0 && !hurry && list.find((s) => s.y > from + 2);
        if (stop && far >= stop.y - 3) wall = { since: 0 };
        go(wall ? stop.y : far);
    }, { passive: false });
    addEventListener('keydown', quit);
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') quit(); });
    addEventListener('pageshow', (e) => { if (e.persisted) { at = null; quit(); } });

    window.wsStops = { paged, STEP, top, to, next, hand, held: () => finger !== null, turn, words, set, view, acts, gone, cover, all: () => list.map((s) => s.y) };
})();
