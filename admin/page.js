// 页面分析: one page of the site from top to bottom: how many get to every part and how long they stay there, what is clicked, and the page itself
// beside it with the clicks on it.
import { h, office, icon, film, count, secs, percent, part, change, sheet } from './base.js';
import { bars, tipped } from './charts.js';
import { PAGES, page, partName } from './names.js';
import { siteView } from './preview.js';

export const filters = ['device', 'channel'];
export const load = async (p, id) => { const name = PAGES[id] ? id : 'index'; return { id: name, ...(await office('page', { ...p.ask, page: name })) }; };
let dead = false; // "点了什么": only the clicks without an answer

// ---- The page with the clicks on it. Where a click was is kept as an element and a place on it, so it is right at every size
const PARTS = (id) => (id === 'index' ? '.opening, .works > article, .how, .places, #contact' : '[data-scene], [data-act], .walk, .part, .onward');
const nameOf = (el) => el.dataset.scene || el.dataset.act || el.id || el.classList[0];
const clickMap = (d, told) => {
    const dots = h('canvas', { 'aria-hidden': 'true' }), groups = new Map();
    (d.points || []).forEach(([sel, x, y, kind]) => groups.set(sel, [...(groups.get(sel) || []), [x, y, kind]]));
    let win, found = [], parts = [], shown = '';
    const v = siteView(page(d.id).path, { size: innerWidth <= 860 ? 'phone' : 'computer', over: dots, ready: (w) => {
        win = w;
        parts = [...w.document.querySelectorAll(PARTS(d.id))].map((el) => [el, nameOf(el)]);
        w.document.addEventListener('scroll', () => requestAnimationFrame(paint), { capture: true, passive: true });
        setTimeout(find, 300);
    } });
    const find = () => { found = [...groups].map(([sel, list]) => { try { return [win.document.querySelector(sel), list]; } catch { return [null]; } }).filter(([el]) => el); paint(); };
    const seen = (el) => !el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const paint = () => {
        const k = v.scale(), [w, high] = [v.box.clientWidth, v.box.clientHeight], sharp = Math.min(devicePixelRatio, 2), c = dots.getContext('2d');
        if (!win || !w) return;
        if (dots.width !== Math.round(w * sharp) || dots.height !== Math.round(high * sharp)) [dots.width, dots.height] = [Math.round(w * sharp), Math.round(high * sharp)];
        c.setTransform(sharp, 0, 0, sharp, 0, 0);
        c.clearRect(0, 0, w, high);
        const marks = [];
        for (const [el, list] of found) {
            const r = el.getBoundingClientRect();
            if (r.bottom < 0 || r.top * k > high || !r.width || !seen(el)) continue;
            for (const [x, y, kind] of list) {
                c.beginPath();
                c.arc((r.left + r.width * x) * k, (r.top + r.height * y) * k, 6.5, 0, 7);
                if (kind === 'none') { c.lineWidth = 2; c.strokeStyle = '#161412'; c.stroke(); } else { c.fillStyle = 'rgba(255, 110, 50, 0.5)'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(255, 255, 255, 0.9)'; c.stroke(); }
            }
            if (list.length > 2) marks.push([(r.right) * k, Math.max(r.top * k, 11), list.length]);
        }
        c.font = '700 11px "Hanken Grotesk", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (const [x, y, n] of marks) { const t = String(n), wide = Math.max(20, c.measureText(t).width + 12), px = Math.min(w - wide / 2 - 2, Math.max(wide / 2 + 2, x)); c.fillStyle = '#161412'; c.beginPath(); c.roundRect(px - wide / 2, y - 9, wide, 18, 9); c.fill(); c.fillStyle = '#fff'; c.fillText(t, px, y + 0.5); }
        // which part is in the middle now
        const mid = win.innerHeight / 2, on = parts.filter(([el]) => { const r = el.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; });
        const now = (on.at(-1)?.[1] === 'onward' ? on.at(-1) : parts.filter(([el]) => el.classList.contains('is-live')).pop() || on.at(-1))?.[1];
        if (now && now !== shown) told(shown = now);
    };
    v.el.addEventListener('fit', () => setTimeout(paint, 60));
    const beat = setInterval(paint, 700); // the page moves by itself, too
    return { ...v, end: () => { clearInterval(beat); v.end(); }, go: (name) => {
        const el = parts.find((q) => q[1] === name)?.[0];
        if (!el) return;
        const r = el.getBoundingClientRect(), body = win.document.documentElement.classList.contains('paged') ? win.document.body : null, y = body ? body.scrollTop : win.scrollY, room = win.innerHeight;
        (body || win).scrollTo({ top: y + r.top + (r.height > room * 1.4 ? r.height / 2 - room / 2 : Math.min(0, (r.height - room) / 2)), behavior: 'smooth' });
    } };
};

export const draw = (d, { period: p, again }) => {
    const chips = h('nav.chips', { 'aria-label': '选一个页面' }, Object.entries(PAGES).map(([id, x]) => h('a', { href: `#/page/${id}`, 'aria-current': id === d.id ? 'true' : null }, x.short)));
    requestAnimationFrame(() => { const on = chips.querySelector('[aria-current]'); if (on) chips.scrollTo({ left: on.offsetLeft - chips.clientWidth / 2 + on.offsetWidth / 2, behavior: 'instant' }); });
    const all = d.now.views;
    if (!all) return [chips, h('div.empty', film('coffee'), h('h1', `${p.name}还没有人打开过这一页`), h('p', '换一段时间，或者去掉上面的筛选再看看。'))];

    // The end of the page: the next project; on the home page the mail address
    const goal = d.id === 'index' ? 'contact' : 'onward', rows = d.parts || [], reached = rows.find((x) => x.part === goal)?.reached || 0, longest = Math.max(...rows.map((x) => x.seconds), 1);
    const figures = [['访问量', count(all), change(all, d.before.views)], ['访问者', count(d.now.visitors), change(d.now.visitors, d.before.visitors)], ['平均停留', secs(d.now.seconds), change(d.now.seconds, d.before.seconds, 'time')], rows.length && [d.id === 'index' ? '看到最后' : '看完整页', percent(part(reached, all)), { text: `${count(reached)} 次`, way: 0 }]].filter(Boolean);

    const caption = h('p.caption'), lines = new Map();
    const told = (name) => {
        const x = rows.find((q) => q.part === name);
        lines.forEach((el, id) => el.classList.toggle('on', id === name));
        caption.replaceChildren(h('b', partName(d.id, name)), x ? ` 平均停留 ${secs(x.seconds)}，${percent(part(x.reached, all))} 的人看到这里。` : ' 这段时间没有人看到这里。');
    };
    const wide = innerWidth > 1160, map = wide ? clickMap(d, told) : null;
    const open = (name) => { const m = clickMap(d, told), key = marks(); sheet('页面上的点击', h('div', key, m.el, caption), { wide: true, closed: m.end }); if (name) setTimeout(() => m.go(name), 1200); };
    const marks = () => h('p.legend.clicks', h('span', h('i.spot'), '点了有反应'), h('span', h('i.spot.dead'), '点了没有反应'));

    const table = rows.length > 0 && h('section.card.flush.parts', h('h2', '每一段停了多久'), h('p.quiet', '从上到下就是页面的顺序。点一行，右边会跳到那一段。'.replace('右边', wide ? '右边' : '页面')),
        h('div.row.names', { 'aria-hidden': 'true' }, h('span', '段落'), h('span', '平均停留'), h('span', '看到这里'), h('span', '在这里离开')),
        h('ol', rows.map((x) => {
            const el = h('li', h('button.row', { onclick: () => (map ? map.go(x.part) : open(x.part)) }, h('span.what', partName(d.id, x.part)), h('span.stay', h('i.bar', { style: { '--w': x.seconds / longest } }), h('b', secs(x.seconds))), h('span.reach', h('i', { style: { '--w': part(x.reached, all) } }), h('b', percent(part(x.reached, all)))), h('span.gone', x.ends ? count(x.ends) : '')));
            tipped(el.firstChild, () => [h('b', partName(d.id, x.part)), `${count(x.reached)} 次看到这里，平均停留 ${secs(x.seconds)}，最久一次 ${secs(x.longest)}`, x.ends ? `${count(x.ends)} 次在这里离开网站` : null].filter(Boolean));
            lines.set(x.part, el);
            return el;
        })));

    const clicks = d.clicks || [], none = clicks.filter((c) => c.kind === 'none'), list = dead ? none : clicks;
    const what = h('section.card', h('div.over', h('h2', '点了什么'), h('div.ranges.small', { role: 'group' }, [[false, '全部'], [true, '没有反应的']].map(([id, name]) => h('button', { 'aria-pressed': String(id === dead), onclick: () => { dead = id; again(); } }, name)))),
        list.length ? bars(list.slice(0, 12).map((c) => ({ name: c.words, note: partName(d.id, c.part).startsWith('卡片：') ? '' : partName(d.id, c.part), value: c.n }))) : h('p.quiet', dead ? '没有。点过的地方都有反应。' : '这段时间没有人点过东西。'),
        dead && none.length > 0 && h('p.quiet.after', '很多人点了却没有反应的地方，往往看起来像按钮。可以考虑给它加上链接，或者改得不像按钮。'));
    const flow = (rows, label, nowhere) => h('div', h('h3', label), bars((rows || []).slice(0, 5).map((x) => ({ name: x.page ? page(x.page).name : nowhere, value: x.n, text: percent(part(x.n, all)) }))));
    return [chips,
        h('div', { class: wide ? 'beside view' : 'beside' }, h('div.column',
            h('section.card.figures', figures.map(([name, value, c]) => h('div', h('span', name), h('b', value), h('small', c.way ? `比${p.before}${c.text}` : c.text)))),
            !wide && h('button.quiet-button', { onclick: () => open() }, icon('page', 20), '在页面上看点击'),
            table, what, h('section.card.flows', flow(d.came, '从哪里来到这一页', '从别的网站，或者直接打开'), flow(d.went, '看完之后去了哪里', '离开了网站'))),
        map && h('aside.look', h('section.card', h('div.over', h('h2', '页面上的点击'), marks()), map.el, caption)))];
};
