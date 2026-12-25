// Every page: counts for the back office (admin/) what is opened, how many seconds somebody stays at which part, and what is clicked.
// Nobody is asked for a name and none is kept: a visitor is a random number in this browser. Not counted are the owner's own devices
// (admin/ sets wsOwn), browsers that ask not to be tracked, robots, and any address other than the real one.
(() => {
    'use strict';
    let box = {};
    try { box = localStorage; box.getItem('wsOwn'); } catch { box = {}; } // storage can be blocked: then every page is a visit of its own
    const test = location.hostname === 'localhost' && box.wsTest;
    if (!test && (!/(^|\.)silaswang\.space$/.test(location.hostname) || navigator.webdriver)) return;
    if (box.wsOwn || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.top !== window) return;

    const REST = 30 * 60e3; // after half an hour without a sign a new visit begins
    const page = location.pathname.replace(/^\/|\/$/g, '').replace(/(^|\/)index(\.html)?$|\.html$/, '').toLowerCase() || 'index';
    const IDLE = (page.startsWith('projects/') ? 300 : 60) * 1e3; // so long nobody has touched anything, and the time stands still; games are played with bare hands, too
    const id = () => crypto.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
    const round = (n, k = 10) => Math.round(n * k) / k;

    // ---- Where somebody comes from: a link of the back office (?from=…), else the site before this one. The address is tidied up afterwards.
    const query = new URLSearchParams(location.search);
    const channel = (query.get('from') || query.get('utm_source') || (query.get('lang') === 'zh' ? 'poster' : '')).toLowerCase(); // the code on the Chinese poster says ?lang=zh
    if (channel) {
        ['from', 'lang', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => query.delete(k));
        history.replaceState(history.state, '', location.pathname + (query.size ? `?${query}` : '') + location.hash);
    }
    let from = '';
    try { from = new URL(document.referrer).hostname.replace(/^(www|m|l|lm)\./, ''); } catch { /* opened directly */ }
    if (from === location.hostname.replace(/^www\./, '')) from = '';

    const visitor = box.wsVisitor || (box.wsVisitor = id());
    const visit = () => {
        let v = {};
        try { v = JSON.parse(box.wsVisit || '{}'); } catch { /* a new one */ }
        if (!v.id || Date.now() - v.at > REST || (channel && channel !== v.channel)) v = { id: id(), channel };
        v.at = Date.now();
        box.wsVisit = JSON.stringify(v);
        return v.id;
    };

    const begin = () => {
        let own, view, came, parts, clicks, faults, sent, total, now, speed;
        const fresh = () => { [own, view, came, parts, clicks, faults, sent, total, now, speed] = [visit(), id(), performance.now(), new Map(), [], [], '0 0', 0, null, {}]; };
        fresh();
        const since = () => round((performance.now() - came) / 1000);

        // ---- Which part of the page is in the middle of the screen
        const home = document.querySelector('.kinds');
        const all = [...document.querySelectorAll(home ? '.opening, .works > article, .how, .places, #contact' : '[data-scene], [data-act], .walk, .part, .onward')]
            .map((el, place) => ({ el, place, name: el.dataset.scene || el.dataset.act || el.id || el.classList[0] }));
        const line = new Set(), wait = new Map();
        const part = (p) => { if (!parts.has(p.name)) parts.set(p.name, { place: p.place, seconds: 0, since: since() }); return parts.get(p.name); };
        const middle = new IntersectionObserver((list) => list.forEach((e) => line[e.isIntersecting ? 'add' : 'delete'](e.target)), { rootMargin: '-49.9% 0px -49.9% 0px' });
        const half = new IntersectionObserver((list) => list.forEach((e) => { // seen: half of it was there for a second
            clearTimeout(wait.get(e.target));
            if (e.isIntersecting) wait.set(e.target, setTimeout(() => { if (!document.hidden) part(all.find((p) => p.el === e.target)); }, 1000));
        }), { threshold: 0.5 });
        all.forEach((p) => { middle.observe(p.el); half.observe(p.el); if (p.el.firstElementChild) middle.observe(p.el.firstElementChild); }); // some have no box of their own on a computer
        const where = () => {
            const on = all.filter((p) => line.has(p.el) || line.has(p.el.firstElementChild)), last = on[on.length - 1];
            if (last?.name === 'onward') return last;
            return all.filter((p) => p.el.classList.contains('is-live')).pop() || last || now; // scenes that lie on each other say themselves which one is on
        };

        // ---- Time runs while the page is in front and somebody is there
        let touched = performance.now(), before = touched, still = true;
        ['pointermove', 'pointerdown', 'scroll', 'wheel', 'keydown', 'touchmove'].forEach((k) => addEventListener(k, () => { touched = performance.now(); if (k !== 'pointermove') still = false; }, { passive: true, capture: true }));
        setInterval(() => {
            const t = performance.now(), gone = Math.min(1000, t - before) / 1000;
            before = t;
            if (document.hidden || t - touched > IDLE) return;
            total += gone;
            now = where();
            if (now) part(now).seconds += gone;
        }, 250);

        // ---- Clicks: what it says there (in Chinese, whatever the language of the page), and where on it
        const pathTo = (el) => {
            const way = [];
            for (let e = el; e && e !== document.body && way.length < 8; e = e.parentElement) {
                const mark = e.id ? `#${CSS.escape(e.id)}` : e.dataset.scene ? `[data-scene="${e.dataset.scene}"]` : e.dataset.act ? `[data-act="${e.dataset.act}"]` : '';
                if (mark) { way.unshift(mark); break; }
                const same = [...e.parentElement.children].filter((x) => x.tagName === e.tagName);
                way.unshift(e.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(e) + 1})` : ''));
            }
            return way.join(' > ');
        };
        const chinese = (el) => {
            const c = el.cloneNode(true);
            [c, ...c.querySelectorAll('[data-i18n]')].forEach((x) => { const zh = window.wsWords?.[x.dataset?.i18n]; if (zh) x.innerHTML = zh; });
            const texts = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), words = [];
            while (texts.nextNode()) words.push(texts.currentNode.data);
            return words.join(c.childElementCount ? ' ' : '').trim().replace(/\s+/g, ' ');
        };
        addEventListener('click', (e) => {
            const t = e.target;
            if (!e.isTrusted || !(t instanceof Element) || clicks.length > 300) return;
            const hit = t.closest('a[href], button, input, select, textarea, label, summary, [role="button"], [role="tab"], [tabindex]') || (getComputedStyle(t).cursor === 'pointer' ? t : null), el = hit || t;
            let on = el, r = on.getBoundingClientRect();
            while (on.parentElement && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) { on = on.parentElement; r = on.getBoundingClientRect(); } // a card is larger than its link
            const words = (hit || !el.childElementCount ? chinese(el) || el.getAttribute('aria-label') || el.querySelector('img')?.alt || '' : '').slice(0, 40) || { IMG: '图片', CANVAS: '画面' }[el.tagName] || (hit ? el.tagName.toLowerCase() : '空白处');
            let href = '';
            if (hit?.href) { try { const u = new URL(hit.href); href = u.origin === location.origin ? u.pathname + u.hash : u.protocol === 'mailto:' ? 'mailto' : u.host + u.pathname; } catch { /* no address */ } }
            clicks.push({ n: clicks.length, since: since(), part: (where() || {}).name || '', kind: hit?.matches('a[href]') ? 'link' : hit ? 'button' : 'none', words, href: href.slice(0, 120), sel: pathTo(on), x: round((e.clientX - r.left) / (r.width || 1), 1000), y: round((e.clientY - r.top) / (r.height || 1), 1000) });
        }, true);

        // ---- What goes wrong, and how fast it is
        addEventListener('error', (e) => {
            const lost = e.target !== window && (e.target.src || e.target.href);
            if (faults.length > 4 || (!lost && !e.filename) || /^(chrome|moz|safari)[a-z-]*:/.test(e.filename || lost)) return; // add-ons of the visitor
            faults.push(lost ? { message: `没有加载出来：${new URL(lost, location).pathname}` } : { message: e.message, source: new URL(e.filename, location).pathname, line: e.lineno });
        }, true);
        addEventListener('unhandledrejection', (e) => { if (faults.length < 5) faults.push({ message: String(e.reason?.message || e.reason).slice(0, 200) }); });
        const watch = (type, tell, more) => { try { new PerformanceObserver((l) => l.getEntries().forEach(tell)).observe({ type, buffered: true, ...more }); } catch { /* this browser does not say */ } };
        let shift = { sum: 0, first: 0, last: 0 };
        watch('largest-contentful-paint', (e) => { if (still) speed.lcp = Math.round(e.startTime); });
        watch('layout-shift', (e) => {
            if (e.hadRecentInput) return;
            shift = e.startTime - shift.last < 1000 && e.startTime - shift.first < 5000 ? { ...shift, sum: shift.sum + e.value, last: e.startTime } : { sum: e.value, first: e.startTime, last: e.startTime };
            speed.cls = round(Math.max(speed.cls || 0, shift.sum), 1000);
        });
        watch('event', (e) => { if (e.interactionId) speed.inp = Math.max(speed.inp || 0, Math.round(e.duration)); }, { durationThreshold: 40 });
        const ready = () => { const n = performance.getEntriesByType('navigation')[0]; if (n?.loadEventEnd) speed.load = Math.round(n.loadEventEnd); };

        // ---- Sending: always the whole sum, so nothing is counted twice and nothing is missing if one message gets lost
        const send = () => {
            const sum = `${round(total)} ${clicks.length}`;
            if (sum === sent && !faults.length) return;
            sent = sum;
            ready();
            visit();
            const body = JSON.stringify({
                visitor, visit: own, view, page, channel, referrer: from, gone: since(), seconds: round(total), last: now?.name, lang: document.documentElement.lang.slice(0, 2),
                zone: Intl.DateTimeFormat().resolvedOptions().timeZone, width: innerWidth, height: innerHeight, touch: navigator.maxTouchPoints, ...speed,
                parts: [...parts].map(([name, p]) => [name, p.place, round(p.seconds), p.since]), clicks: clicks.slice(-30), faults: faults.splice(0),
            });
            if (!navigator.sendBeacon?.('/api/visit', body)) fetch('/api/visit', { method: 'POST', body, keepalive: true }).catch(() => {});
        };
        setTimeout(send, 1500);
        setInterval(() => { if (!document.hidden) send(); }, 10000);
        document.addEventListener('visibilitychange', () => { if (document.hidden) send(); });
        addEventListener('pagehide', send);
        addEventListener('pageshow', (e) => { if (e.persisted) { fresh(); touched = before = performance.now(); } }); // back with the browser's button: opened once more
    };
    if (document.prerendering) document.addEventListener('prerenderingchange', begin, { once: true }); else begin();
})();
