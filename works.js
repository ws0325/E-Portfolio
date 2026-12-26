// The works as they are set in the back office (admin/): which ones there are to see, in which order, which are among the selected ones, and other
// words for their cards. It is for the home page and for the way to the next project. What is written in the pages counts as long as nothing is
// set or nothing answers. The last answer is kept, so somebody who comes back sees no change happen.
document.addEventListener('ws:built', () => { // transition.js
    const NAMES = { // drawing, Chinese name, English name; ChoraNomad has no page that leads on
        guide: ['guide', 'Taylor’s 选修课指南', 'Taylor’s Free Elective Guide'], figma: ['autofigma', 'AutoFigma', 'AutoFigma'], gm3: ['gm3', 'GM3 Design Skill', 'GM3 Design Skill'], meter: ['meter', 'Argus AI Usage', 'Argus AI Usage'],
        library: ['library', 'ARchive', 'ARchive'], store: ['store', '华为零售店空间交互设计', 'Huawei store: spatial interaction design'], moon: ['moon', '带我飞向月球', 'Fly Me To The Moon'],
    };
    const works = document.querySelector('.works'), next = document.querySelector('.onward a');
    if (!works && !next) return;

    const cards = (list) => {
        list.forEach((w) => {
            const card = document.getElementById(w.id);
            if (!card || card.parentElement !== works) return;
            works.append(card);
            card.toggleAttribute('data-off', !w.shown);
            card.dataset.kind = [w.best && 'best', ...card.dataset.kind.split(' ').filter((k) => k !== 'best')].filter(Boolean).join(' ');
            const [name, text] = [card.querySelector('h2 a'), card.querySelector('.says p span')];
            if (w.title_zh || w.title_en || name.wsOther) { name.wsOther = 1; window.wsSay(name, w.title_zh, w.title_en); }
            if (w.text_zh || w.text_en || text.wsOther) { text.wsOther = 1; window.wsSay(text, w.text_zh, w.text_en); }
        });
        document.dispatchEvent(new Event('ws:works'));
    };
    const onward = (list) => {
        const here = location.pathname.split('/').pop().replace('.html', ''), row = list.filter((w) => NAMES[w.id]), at = row.findIndex((w) => w.page === here);
        const to = at < 0 ? null : [...row.slice(at + 1), ...row.slice(0, at)].find((w) => w.shown);
        if (!to) return;
        const [drawing, zh, en] = NAMES[to.id], href = `${to.page}.html`, name = next.querySelector('b');
        if (next.getAttribute('href') !== href) {
            next.href = href;
            next.querySelector('img').src = `images/covers/${drawing}.webp`;
            next.querySelector('.film').className = `film cover-${drawing}`;
            window.wsSay(name, to.title_zh || zh, to.title_en || en);
        } else if (to.title_zh || to.title_en) window.wsSay(name, to.title_zh, to.title_en);
    };
    const use = (text) => {
        let list;
        try { list = JSON.parse(text); } catch { return; }
        if (!Array.isArray(list) || !list.length) return;
        if (works) cards(list); else onward(list);
    };

    let kept = '', tried = false;
    window.wsTry = (list) => { tried = true; use(JSON.stringify(list)); }; // the back office shows what it would look like (admin/works.js)
    try { kept = localStorage.wsWorks || ''; } catch { /* nothing is kept */ }
    if (kept) use(kept);
    fetch('/api/works').then((r) => (r.ok ? r.text() : '')).then((text) => {
        if (!text || text === kept || text === '[]' || tried) return;
        try { localStorage.wsWorks = text; } catch { /* asked again next time */ }
        use(text);
    }).catch(() => {});
});
