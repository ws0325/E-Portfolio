// Home page: the photo puts itself together from pixels once, what lies on a cover drifts while you scroll, and the
// address can be copied. Without this script the page is complete and simply stands still.
(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)');

    // ---- The photo
    const photo = document.querySelector('.photo');
    const img = photo.querySelector('img');
    const build = () => {
        const across = 72;
        const down = Math.round((across * img.naturalHeight) / img.naturalWidth);
        const small = Object.assign(document.createElement('canvas'), { width: across, height: down });
        const s = small.getContext('2d', { willReadFrequently: true });
        s.imageSmoothingQuality = 'high';
        s.drawImage(img, 0, 0, across, down);
        const { data } = s.getImageData(0, 0, across, down);
        const pixels = [];
        for (let y = 0; y < down; y++) for (let x = 0; x < across; x++) {
            const i = (y * across + x) * 4;
            // they come up from the lower edge, the top of the head last
            if (data[i + 3] > 110) pixels.push([x, y, `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`, (1 - y / down) * 520 + Math.random() * 260, (Math.random() - 0.5) * 9]);
        }
        const canvas = document.createElement('canvas');
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const size = Math.max(2, Math.round((photo.clientWidth * ratio) / across)); // whole pixels, so that no seams show
        [canvas.width, canvas.height] = [across * size, down * size];
        const c = canvas.getContext('2d');
        photo.append(canvas);
        photo.classList.add('building');
        const start = performance.now();
        const step = (now) => {
            const t = now - start;
            c.clearRect(0, 0, canvas.width, canvas.height);
            for (const [x, y, colour, wait, side] of pixels) {
                const g = Math.min(1, Math.max(0, (t - wait) / 520));
                if (!g) continue;
                const left = (1 - g) ** 3;
                c.fillStyle = colour;
                c.fillRect((x + side * left) * size, Math.min(down + 1, y + (down - y) * left) * size, size, size);
            }
            if (t < 1320) return requestAnimationFrame(step);
            photo.classList.replace('building', 'built');
            setTimeout(() => canvas.remove(), 500);
        };
        requestAnimationFrame(step);
    };
    if (!calm.matches && window.scrollY < 200 && !location.hash) img.decode().then(build).catch(() => {});

    // ---- One kind of work at a time. The address says which one (#games), so that it can be shared and "back" works
    const kinds = document.querySelector('.kinds');
    const links = [...kinds.querySelectorAll('a')];
    const things = [...document.querySelectorAll('[data-kind]')];
    const names = links.map((a) => a.hash.slice(1));
    let kind = '';
    const show = (name) => {
        if (name === kind) return;
        kind = name;
        document.querySelector('.still')?.classList.remove('still');
        let n = 0;
        things.forEach((el) => {
            el.hidden = !el.dataset.kind.split(' ').includes(name);
            if (!el.hidden) el.style.setProperty('--n', n++);
        });
        const works = document.querySelector('.works');
        works.hidden = !works.querySelector('article:not([hidden])');
        links.forEach((a) => {
            const on = a.hash === `#${name}`;
            if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
            if (on && kinds.scrollWidth > kinds.clientWidth) kinds.scrollTo({ left: a.offsetLeft - kinds.clientWidth / 2 + a.offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
        });
    };
    const go = (first) => {
        const id = decodeURIComponent(location.hash.slice(1));
        const work = id && document.getElementById(id)?.closest('[data-kind]');
        if (names.includes(id)) show(id);
        else if (work) { // a link to one work, as the back links of the project pages are
            show(work.dataset.kind.split(' ')[0]);
            // The browser goes to the work by itself once more when the page has loaded, so nothing may be sliding in then
            work.classList.add('still');
            work.scrollIntoView();
            return;
        } else if (first || !id) show(names[0]);
        else return;
        // Start at the top of the new kind, but stay where the photo is seen if nobody has scrolled past it
        const top = document.querySelector('.kind-top').getBoundingClientRect().top + scrollY;
        if (scrollY > top || (first && names.includes(id))) scrollTo({ top, behavior: 'instant' });
    };
    document.documentElement.classList.add('sorted');
    kinds.insertAdjacentHTML('beforebegin', '<i class="kind-top" aria-hidden="true"></i>'); // the row itself sticks to the top
    const bar = () => document.documentElement.style.setProperty('--bar', `${kinds.offsetHeight}px`);
    bar();
    addEventListener('resize', bar);
    go(true);
    addEventListener('hashchange', () => go(false));

    // ---- The covers
    const seen = new Set();
    let asked = false;
    const drift = () => {
        asked = false;
        for (const cover of seen) {
            const r = cover.getBoundingClientRect();
            const p = (r.top + r.height / 2 - innerHeight / 2) / ((innerHeight + r.height) / 2);
            cover.style.setProperty('--p', Math.max(-1, Math.min(1, -p)).toFixed(4));
        }
    };
    const ask = () => { if (!asked && !calm.matches) { asked = true; requestAnimationFrame(drift); } };
    const watch = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
        ask();
    });
    document.querySelectorAll('.cover').forEach((c) => watch.observe(c));
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);

    // ---- The address
    const copy = document.getElementById('copyMail');
    copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText('wangsai0325@gmail.com'); } catch { return; }
        const before = copy.textContent;
        copy.textContent = document.documentElement.lang.startsWith('zh') ? copy.dataset.doneZh : copy.dataset.doneEn;
        setTimeout(() => { copy.textContent = before; }, 1800);
    });
})();
