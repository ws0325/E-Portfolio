// 作品: what became of every work (its card was seen, it was opened, it was read to the end) and how it stands on the home page: shown or not,
// among the selected ones, in which order, with which words. Changes are collected here and go to the site together.
import { h, fill as put, office, icon, count, secs, percent, part, say, sheet, words } from './base.js';
import { WORKS, page } from './names.js';
import { siteView } from './preview.js';

export const filters = ['device', 'channel'];
export const load = (p) => office('works', p.ask);

const FIELDS = ['title_zh', 'title_en', 'text_zh', 'text_en'];
const plain = (w) => ({ id: w.id, shown: w.shown, best: w.best, ...Object.fromEntries(FIELDS.map((f) => [f, w[f] || ''])) });
let saved = [], draft = []; // kept while one looks at other pages
const changes = () => {
    const old = new Map(saved.map((w) => [w.id, w])), own = draft.filter((w) => JSON.stringify(w) !== JSON.stringify(old.get(w.id))).length;
    return own + (draft.map((w) => w.id).join() === saved.map((w) => w.id).join() ? 0 : 1);
};
addEventListener('beforeunload', (e) => { if (changes()) e.preventDefault(); });

// The words that stand in the pages now: they count as long as a field is empty
let written;
const readPages = () => (written ||= (async () => {
    const [page, script] = await Promise.all(['/', '/app.js'].map((u) => fetch(u).then((r) => r.text()))), doc = new DOMParser().parseFromString(page, 'text/html');
    const zh = (key) => { const m = key && script.match(new RegExp(`\\b${key}: ("(?:[^"\\\\]|\\\\.)*")`)); return m ? new DOMParser().parseFromString(JSON.parse(m[1]), 'text/html').body.textContent : ''; };
    return Object.fromEntries([...doc.querySelectorAll('.works > article')].map((a) => { const [t, p] = [a.querySelector('h2 a'), a.querySelector('.says p span')]; return [a.id, { title_en: t.textContent, title_zh: zh(t.dataset.i18n) || t.textContent, text_en: p.textContent, text_zh: zh(p.dataset.i18n) }]; }));
})().catch((e) => { written = null; throw e; }));

export const draw = (rows, { again }) => {
    const numbers = new Map(rows.map((w) => [w.id, w]));
    if (!changes()) { saved = rows.map(plain); draft = saved.map((w) => ({ ...w })); }
    const list = h('ol.works.card.flush'), bar = h('div.unsaved', { role: 'status' });

    const settle = () => {
        const n = changes();
        bar.hidden = !n;
        put(bar, h('b', `有 ${n} 处改动还没有更新到网站`), h('span', h('button.text', { onclick: () => { draft = saved.map((w) => ({ ...w })); fill(); } }, '放弃'), h('button.quiet-button', { onclick: look }, '先看看'), h('button.main', { onclick: publish }, '更新到网站')));
    };
    const publish = async (e) => {
        e.target.disabled = true;
        try { await office('keep_works', { works: draft }); saved = draft.map((w) => ({ ...w })); settle(); say('已更新，一分钟之内网站上就能看到'); } catch (x) { say(words(x)); e.target.disabled = false; }
    };
    const look = () => { const v = siteView('/', { ready: (win) => win.wsTry?.(draft), at: '#projects' }); sheet('更新之后的样子', v.el, { wide: true, closed: v.end }); };
    const edit = (w) => {
        const field = (f, label, long) => { const el = long ? h('textarea', { rows: 4, maxlength: f === 'text_en' ? 400 : 300 }, w[f]) : h('input', { value: w[f], maxlength: f === 'title_en' ? 80 : 60 }); el.name = f; return h('label', label, el); };
        const form = h('form.fields', { onsubmit: (e) => { e.preventDefault(); FIELDS.forEach((f) => { w[f] = form.elements[f].value.trim(); }); el.close(); fill(); } }, h('p.quiet', '灰色的是网页里现在的文字。留空就继续用它。'),
            field('title_zh', '中文标题'), field('text_zh', '中文介绍', true), field('title_en', '英文标题'), field('text_en', '英文介绍', true), h('button.main', '好了'));
        const el = sheet(WORKS[w.id].title, form);
        readPages().then((all) => FIELDS.forEach((f) => { form.elements[f].placeholder = all[w.id]?.[f] || ''; })).catch(() => {});
    };

    // ---- Dragging: the row follows the hand, the others make room
    const drag = (e, row, handle) => {
        if (e.button) return;
        e.preventDefault();
        handle.focus({ preventScroll: true });
        handle.setPointerCapture(e.pointerId);
        const hold = e.clientY - row.getBoundingClientRect().top;
        let y = e.clientY, on = true;
        row.classList.add('held');
        const step = () => {
            if (!on) return;
            if (y > innerHeight - 90) scrollBy(0, 9); else if (y < 80) scrollBy(0, -9);
            const top = y - hold - list.getBoundingClientRect().top, middle = top + row.offsetHeight / 2;
            for (const [other, before] of [[row.previousElementSibling, true], [row.nextElementSibling, false]]) {
                if (!other || (before ? middle > other.offsetTop + other.offsetHeight / 2 : middle < other.offsetTop + other.offsetHeight / 2)) continue;
                const from = other.offsetTop;
                if (before) row.after(other); else row.before(other); // the row itself stays where it is, or the hand would lose it
                other.animate([{ transform: `translateY(${from - other.offsetTop}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
                break;
            }
            row.style.transform = `translateY(${top - row.offsetTop}px)`;
            requestAnimationFrame(step);
        };
        const move = (m) => { y = m.clientY; };
        const end = () => {
            on = false;
            handle.removeEventListener('pointermove', move);
            row.classList.remove('held');
            row.style.transform = '';
            draft = [...list.children].map((x) => draft.find((w) => w.id === x.dataset.id));
            number();
            settle();
        };
        handle.addEventListener('pointermove', move);
        handle.addEventListener('lostpointercapture', end, { once: true });
        step();
    };
    const number = () => [...list.children].forEach((row, i) => { row.querySelector('.place').textContent = i + 1; });
    const shift = (row, by) => {
        const other = by < 0 ? row.previousElementSibling : row.nextElementSibling;
        if (!other) return;
        if (by < 0) row.after(other); else row.before(other);
        draft = [...list.children].map((x) => draft.find((w) => w.id === x.dataset.id));
        number();
        settle();
        row.scrollIntoView({ block: 'nearest' });
    };

    const line = (w) => {
        const n = numbers.get(w.id), name = w.title_zh || WORKS[w.id].title;
        const step = (value, of, label) => h('div.step', h('small', label), h('b', value === null ? '—' : count(value)), value > 0 && of > 0 && h('i.bar', { style: { '--w': part(value, of) } }), value !== null && of > 0 && h('small', percent(part(value, of))));
        const toggle = (key, label, what) => h('button', { class: key === 'best' ? 'mark' : 'switch', role: key === 'best' ? null : 'switch', [key === 'best' ? 'aria-pressed' : 'aria-checked']: String(w[key]), 'aria-label': `${name}：${what}`, onclick: (e) => { w[key] = !w[key]; e.currentTarget.setAttribute(key === 'best' ? 'aria-pressed' : 'aria-checked', String(w[key])); row.classList.toggle('off', !w.shown); settle(); } }, key === 'best' && icon('star', 20), h('span', label));
        const grip = h('button.grip', { 'aria-label': `移动${name}：按住拖动，或者用上下方向键`, onpointerdown: (e) => drag(e, row, grip), onkeydown: (e) => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (by) { e.preventDefault(); shift(row, by); } } }, icon('grip', 20));
        const row = h('li', { 'data-id': w.id, class: w.shown ? '' : 'off' }, h('span.hold', grip, h('i.place')),
            h('a.pic', { href: `#/page/${WORKS[w.id].page}`, tabindex: '-1', 'aria-hidden': 'true' }, h('img', { src: `/images/covers/${WORKS[w.id].cover}.webp`, alt: '', width: 1600, height: 1200, loading: 'lazy' })),
            h('div.title', h('a', { href: `#/page/${WORKS[w.id].page}` }, h('b', name)), h('button.text', { onclick: () => edit(w) }, '改文字')),
            h('div.funnel', step(n.seen, undefined, '看到卡片'), step(n.opened, Math.max(n.seen, n.opened), '点开'), step(Object.keys(page(n.page).parts).length ? n.finished : null, n.read, '看完'), h('div.step', h('small', '平均停留'), h('b', secs(n.seconds)))),
            h('div.set', toggle('best', '精选', '放进精选'), toggle('shown', '显示', '显示在主页')));
        return row;
    };
    const fill = () => { put(list, draft.filter((w) => numbers.has(w.id)).map(line)); number(); settle(); };
    fill();
    return [h('header.head', h('div', h('h1', '主页上的作品'), h('p.quiet', '按住左边拖动可以换顺序。关掉“显示”，主页和“下一个项目”里就不再出现它；页面本身还能打开。'))), list, bar];
};
