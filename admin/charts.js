// The pictures of the back office: a line over time, bars in a list, one whole in parts, the week by hours. Thin marks, one axis, the numbers
// in ink and only the marks in colour; every value can also be read without a pointer.
import { h, s, count, percent, part } from './base.js';

// ---- One tooltip for all of them
let tip;
const put = (x, y, ...body) => {
    if (!tip) document.body.append(tip = h('div.tip', { 'aria-hidden': 'true' }));
    tip.replaceChildren(...body.flat());
    tip.hidden = false;
    const w = tip.offsetWidth, high = tip.offsetHeight;
    tip.style.translate = `${Math.max(8, Math.min(innerWidth - w - 8, x + 14 + w > innerWidth - 8 ? x - w - 14 : x + 14))}px ${Math.max(8, Math.min(innerHeight - high - 8, y - high - 10 < 8 ? y + 18 : y - high - 10))}px`;
};
export const untip = () => { if (tip) tip.hidden = true; };
/** Gives an element a tooltip, for the pointer and for the keyboard */
export const tipped = (el, words) => {
    const show = (x, y) => put(x, y, words().map((w) => h('p', w)));
    el.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
    el.addEventListener('pointerleave', untip);
    el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); show(r.left + r.width / 2, r.top); });
    el.addEventListener('blur', untip);
    return el;
};

const clean = (max, time) => { // the top of the axis and its steps
    const units = time ? [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600] : null;
    const rough = Math.max(max, time ? 10 : 4) / 4;
    const step = units ? units.find((u) => u >= rough) || Math.ceil(rough / 3600) * 3600 : (() => { const p = 10 ** Math.floor(Math.log10(rough)); return Math.max(1, [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= rough && (p > 1 || k !== 2.5))); })();
    return { step, top: Math.max(step * 2, Math.ceil(max / step) * step) };
};

/** slots, before: [{ at: '2026-12-03T00:00', … }]; key: which value; now: slots after it have not happened yet */
export const lines = ({ slots, before = [], key, fmt = count, tick = fmt, share, time, hours, names }) => {
    const box = h('div.lines', { tabindex: '0', role: 'img', 'aria-label': `${names[0]}：${slots.map((x) => `${label(x, hours)} ${fmt(value(x))}`).join('，')}` });
    const now = new Date();
    function value(x) { return typeof key === 'function' ? key(x) : x[key]; }
    function label(x, hour, long) { const d = new Date(x.at); return hour ? `${long ? `${d.getMonth() + 1} 月 ${d.getDate()} 日 ` : ''}${d.getHours()}:00` : long ? `${d.getMonth() + 1} 月 ${d.getDate()} 日 周${'日一二三四五六'[d.getDay()]}` : `${d.getMonth() + 1}/${d.getDate()}`; }
    const there = slots.filter((x) => new Date(x.at) <= now), open = there.length > 1 && +new Date(there.at(-1).at) + (hours ? 36e5 : 864e5) > +now;
    let at = -1, mark = () => {};
    const draw = () => {
        const w = box.clientWidth, high = box.clientHeight, small = w < 520;
        if (!w) return;
        const [left, right, top, low] = [small ? 38 : 50, small ? 8 : 14, 12, 28];
        const max = share ? 1 : Math.max(...slots.map(value), ...before.map(value), 0);
        const axis = share ? { step: 0.25, top: 1 } : clean(max, time);
        const x = (i) => left + (slots.length === 1 ? (w - left - right) / 2 : (i / (slots.length - 1)) * (w - left - right));
        const y = (v) => top + (1 - v / axis.top) * (high - top - low);
        const way = (list) => list.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(value(p)).toFixed(1)}`).join('');
        const grid = [];
        for (let v = 0; v <= axis.top + 1e-9; v += axis.step) grid.push(s('path', { class: v ? 'grid' : 'grid base', d: `M${left} ${Math.round(y(v)) + 0.5}H${w - right}` }), s('text', { x: left - 9, y: y(v) + 4, class: 'num', 'text-anchor': 'end' }, tick(v)));
        const room = Math.max(1, Math.ceil(slots.length / Math.max(2, Math.floor((w - left - right) / (small ? 52 : 74))))), last = slots.length - 1;
        const days = slots.map((p, i) => (last - i) % room ? null : s('text', { x: x(i), y: high - 8, 'text-anchor': i === last && slots.length > 1 ? 'end' : i === 0 && slots.length > 1 ? 'start' : 'middle' }, label(p, hours)));
        const end = there.length - 1, one = there.length === 1, sure = open ? end : there.length; // the hour or day that is not over yet is drawn as dots
        const cross = s('g', { class: 'cross', visibility: 'hidden' }, s('path', { class: 'hair', d: `M0 ${top}V${high - low}` }), before.length ? s('circle', { r: 4.5, class: 'then' }) : null, s('circle', { r: 5, class: 'now' }));
        box.replaceChildren(s('svg', { width: w, height: high, 'aria-hidden': 'true' }, grid, days,
            before.length ? s('path', { class: 'then', d: way(before.slice(0, slots.length)) }) : null,
            sure > 1 ? s('path', { class: 'wash', d: `${way(there.slice(0, sure))}L${x(sure - 1)} ${y(0)}L${x(0)} ${y(0)}Z` }) : null,
            sure > 0 ? s('path', { class: 'now', d: way(there.slice(0, sure)) }) : null,
            sure > 0 && sure < there.length ? s('path', { class: 'now yet', d: `M${x(end - 1)} ${y(value(there[end - 1]))}L${x(end)} ${y(value(there[end]))}` }) : null,
            there.length ? s('circle', { r: one ? 5 : 4.5, class: 'now', cx: x(end), cy: y(value(there[end])) }) : null, cross));
        mark = (i, px, py) => {
            at = Math.max(0, Math.min(last, i));
            const p = slots[at], old = before[at], come = at <= end;
            cross.setAttribute('visibility', 'visible');
            cross.firstChild.setAttribute('transform', `translate(${Math.round(x(at)) + 0.5} 0)`);
            const now = cross.querySelector('.now'), then = cross.querySelector('.then');
            now.setAttribute('visibility', come ? 'inherit' : 'hidden');
            if (come) { now.setAttribute('cx', x(at)); now.setAttribute('cy', y(value(p))); }
            if (then) { then.setAttribute('visibility', old ? 'inherit' : 'hidden'); if (old) { then.setAttribute('cx', x(at)); then.setAttribute('cy', y(value(old))); } }
            const r = box.getBoundingClientRect();
            put(px ?? r.left + x(at), py ?? r.top + y(come ? value(p) : 0), h('p.when', label(p, hours, true)),
                come && h('p.row', h('i.key'), h('b', fmt(value(p))), h('span', open && at === end ? `${names[0]}（还没过完）` : names[0])), old && h('p.row', h('i.key.old'), h('b', fmt(value(old))), h('span', `${names[1]}（${label(old, hours, true).replace(/ 周.$/, '')}）`)));
        };
        box.near = (px) => Math.round(((px - left) / (w - left - right)) * last) || 0;
        if (at >= 0 && box.matches(':focus-visible')) mark(at);
    };
    const leave = () => { at = -1; box.querySelector('.cross')?.setAttribute('visibility', 'hidden'); untip(); };
    box.addEventListener('pointermove', (e) => mark(box.near(e.clientX - box.getBoundingClientRect().left), e.clientX, e.clientY));
    box.addEventListener('pointerleave', leave);
    box.addEventListener('blur', leave);
    box.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); mark(at < 0 ? there.length - 1 : at + d); } });
    new ResizeObserver(draw).observe(box);
    return box;
};
export const legend = (names) => h('p.legend', names.map((n, i) => h('span', h('i', { class: `key${i ? ' old' : ''}` }), n)));

/** rows: [{ name, note, value, text, open }]; open: what a click does (an address or a function) */
export const bars = (rows, { fmt = count, max } = {}) => {
    const top = max || Math.max(...rows.map((r) => r.value), 1);
    return h('ol.bars', rows.map((r) => {
        const body = [h('span.name', r.name, r.note && h('small', r.note)), h('b', r.text ?? fmt(r.value)), r.value > 0 && h('i.bar', { style: { '--w': r.value / top } })];
        return h('li', typeof r.open === 'string' ? h('a', { href: r.open }, body) : r.open ? h('button', { onclick: r.open }, body) : h('div', body));
    }));
};

/** One whole in a few parts: a thin bar, and below it the parts with their share */
export const split = (rows) => {
    const all = rows.reduce((a, r) => a + r.value, 0);
    return h('div.split', h('div.whole', { 'aria-hidden': 'true' }, rows.filter((r) => r.value).map((r, i) => h('i', { style: { 'flex-grow': r.value }, class: `tone${Math.min(i, 3)}` }))),
        h('ul', rows.map((r, i) => h('li', h('i', { class: `dot tone${Math.min(i, 3)}` }), h('span', r.name), h('b', percent(part(r.value, all))), h('small', `${count(r.value)} 次`)))));
};

/** hours: [[day 1–7, hour, n]] */
export const week = (hours, unit = '次') => {
    const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const n = new Map(hours.map(([d, t, k]) => [`${d} ${t}`, k])), top = Math.max(...hours.map((x) => x[2]), 1);
    const tone = (k) => (k ? Math.min(5, Math.ceil((k / top) * 5)) : 0);
    return h('div.week', h('table', h('caption', '每个小时有多少次访问，按星期几分开'),
        h('thead', h('tr', h('td'), Array.from({ length: 24 }, (_, t) => h('th', { scope: 'col', class: t % 6 ? 'skip' : '' }, h('span', `${t}:00`))))),
        h('tbody', DAYS.map((d, i) => h('tr', h('th', { scope: 'row' }, d), Array.from({ length: 24 }, (_, t) => { const k = n.get(`${i + 1} ${t}`) || 0; return tipped(h('td', { class: `tone${tone(k)}` }, h('span', k)), () => [h('b', `${count(k)} ${unit}`), `${d} ${t}:00–${t + 1}:00`]); }))))),
    h('p.scale', { 'aria-hidden': 'true' }, '少', [0, 1, 2, 3, 4, 5].map((k) => h('i', { class: `tone${k}` })), '多'));
};
