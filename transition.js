// From one page of the portfolio to the next, while a page loads, and from one language to the other. The drawn one runs
// across and pulls the new sheet in behind him; while there is something to wait for, he draws a line.
// It is the first thing in the body, so that he is there before the page. The head of a page sets html.arriving if somebody comes from another page (sessionStorage wsGo), so nothing flashes.
(() => {
    const root = document.documentElement;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const zh = () => { try { return localStorage.getItem('ws-portfolio-lang') === 'zh'; } catch { return root.lang.startsWith('zh'); } };
    if (zh()) root.lang = 'zh-CN'; // before the first picture, so only the screens in this language are fetched (app.js changes the words later)
    const pause = (ms) => new Promise((done) => setTimeout(done, ms));
    // Before the scripts of a page have run, its parts lie in other places and may be in the other language. html.unready, set in the
    // head, hides them until the last script of the page says so. app.js and works.js begin at ws:built and not at DOMContentLoaded,
    // which also waits for the scripts that only count: on a slow connection the page would stand there in the wrong language
    const show = () => root.classList.remove('unready');
    window.wsReady = () => { document.dispatchEvent(new Event('ws:built')); void document.body.offsetHeight; Promise.race([document.fonts?.ready, pause(400)]).then(show); };
    setTimeout(show, 2500); // a slow connection: better early than still

    const pace = { easing: 'cubic-bezier(0.4, 0.1, 0.45, 0.95)', fill: 'both' };

    const sheet = (state, name, p) => {
        const el = document.createElement('div');
        el.className = `ws-sheet ${state}`;
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = '<div class="ws-wait"><p class="ws-line"><i class="film sketch"></i></p><span></span></div><i class="film pull"></i>';
        el.querySelector('span').textContent = name;
        el.style.setProperty('--p', p);
        document.body.append(el);
        return el;
    };

    // ---- Leaving: the sheet comes in from the left, then the browser goes on
    let leaving = false;
    const go = async (url, name) => {
        leaving = true;
        try { sessionStorage.wsGo = JSON.stringify({ name, at: Date.now() }); } catch { location.href = url; return; }
        const el = sheet('is-coming', name, 0);
        requestAnimationFrame(() => el.style.setProperty('--p', 0.3)); // he is already walking when the sheet comes in
        await el.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }], { duration: 520, ...pace }).finished;
        location.href = url;
    };
    const inside = (a) => a && a.origin === location.origin && !a.target && !a.hasAttribute('download') && a.pathname !== location.pathname && /(\.html|\/)$/.test(a.pathname);
    const nameOf = (a) => {
        if (/(^|\/)(index\.html)?$/.test(a.pathname) && !a.pathname.includes('projects/')) return zh() ? '汪塞' : 'Wang Sai';
        const work = a.closest('article')?.querySelector('h2') || a.querySelector('b:not([aria-hidden])');
        return (work || a).textContent.trim();
    };
    document.addEventListener('click', (e) => {
        const a = e.target.closest?.('a[href]');
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !inside(a) || calm.matches || leaving) return;
        e.preventDefault();
        go(a.href, nameOf(a));
    });
    // The drawing on the card of the next project moves; it is fetched when somebody gets there
    document.addEventListener('DOMContentLoaded', () => {
        const end = document.querySelector('.onward');
        if (end) new IntersectionObserver(([e], eye) => { if (e.isIntersecting) { end.classList.add('near'); eye.disconnect(); } }, { rootMargin: '400px' }).observe(end);
    });
    // The next page is fetched as soon as somebody reaches for it
    const reach = (e) => {
        const a = e.target.closest?.('a[href]');
        if (!inside(a) || a.dataset.near) return;
        a.dataset.near = 1;
        document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: a.href }));
    };
    document.addEventListener('pointerover', reach, { passive: true });
    document.addEventListener('touchstart', reach, { passive: true });
    // Back with the browser's button: the page is as it was left, with the sheet on it
    addEventListener('pageshow', (e) => { if (e.persisted) { leaving = false; document.querySelectorAll('.ws-sheet').forEach((el) => el.remove()); root.classList.remove('arriving'); } });

    // ---- Arriving: the line grows with what has really loaded, then he pulls the page over the sheet
    const arrive = async () => {
        let from = null;
        try { from = JSON.parse(sessionStorage.wsGo || 'null'); delete sessionStorage.wsGo; sessionStorage.wsSeen = 1; } catch { /* nothing to remember */ }
        const el = sheet('is-still', from?.name || (zh() ? '汪塞' : 'Wang Sai'), from ? 0.3 : 0);
        if (document.readyState === 'loading') await new Promise((done) => ['ws:built', 'DOMContentLoaded'].forEach((name) => document.addEventListener(name, done, { once: true }))); // this script comes first in the body
        const low = innerHeight * 1.1;
        const seen = (e) => { const r = e.getBoundingClientRect(); return r.width && r.top < low && r.bottom > 0; };
        const load = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = src; });
        const room = document.getElementById('loading'); // the 3D room says itself when it is ready
        const things = [
            document.fonts?.ready,
            ...[...document.images].filter((i) => i.loading !== 'lazy' && seen(i)).map((i) => i.decode().catch(() => {})),
            ...new Set([...document.querySelectorAll('.film')].filter((f) => !el.contains(f) && seen(f)).map((f) => getComputedStyle(f).backgroundImage.slice(5, -2))),
        ].map((t) => (typeof t === 'string' ? load(t) : t));
        if (room) things.push(new Promise((done) => { const look = () => (!room.isConnected || getComputedStyle(room).opacity === '0' || getComputedStyle(room).display === 'none' || room.classList.contains('done') ? done() : setTimeout(look, 120)); look(); }));
        const base = from ? 0.3 : 0;
        let ready = 0;
        things.forEach((t) => Promise.resolve(t).then(() => { ready++; el.style.setProperty('--p', base + (1 - base) * (ready / things.length)); }));
        requestAnimationFrame(() => el.style.setProperty('--p', base + 0.08));
        await Promise.race([Promise.all([...things, pause(from ? 260 : 800)]), pause(room ? 15000 : 5000)]);
        el.style.setProperty('--p', 1);
        await pause(300);
        root.classList.remove('arriving');
        document.dispatchEvent(new Event('ws:shown'));
        el.classList.replace('is-still', 'is-going');
        await el.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 620, ...pace }).finished;
        el.remove();
    };
    if (root.classList.contains('arriving')) {
        if (calm.matches) { root.classList.remove('arriving'); try { delete sessionStorage.wsGo; } catch { /* fine */ } } else arrive();
    }

    // ---- The other language (app.js calls this)
    window.wsWipe = async (change) => {
        if (calm.matches) return change();
        if (!document.startViewTransition) { // older browsers: a short fade
            await document.body.animate([{ opacity: 1 }, { opacity: 0 }], 130).finished;
            change();
            document.body.animate([{ opacity: 0 }, { opacity: 1 }], 220);
            return undefined;
        }
        const runner = Object.assign(document.createElement('div'), { className: 'ws-runner', innerHTML: '<i class="film pull"></i>' });
        root.classList.add('wiping');
        const wipe = document.startViewTransition(() => { change(); document.body.append(runner); });
        await wipe.finished.catch(() => {});
        runner.remove();
        root.classList.remove('wiping');
        return undefined;
    };
})();
