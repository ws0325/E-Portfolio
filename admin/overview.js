// 概览: what has happened in one sentence, four numbers with their line over time, and where, from where and when people come.
import { h, fill, office, film, lead, after, count, secs, percent, part, change, ago } from './base.js';
import { lines, legend, bars, split, week } from './charts.js';
import { PAGES, page, partName, source, country, city, device, LANGS, place } from './names.js';
import { live } from './live.js';
import { row } from './visits.js';

export const filters = ['device', 'channel'];
export const load = async (p) => { const [all, last] = await Promise.all([office('overview', p.ask), office('visits', { ...p.ask, limit: 7 })]); return { ...all, last: last.rows }; };

const NUMBERS = [
    { id: 'views', name: '访问量', of: (n) => n.views, fmt: count, what: '页面一共被打开了多少次' },
    { id: 'visitors', name: '访问者', of: (n) => n.visitors, fmt: count, what: '来过多少人，同一个浏览器只算一个' },
    { id: 'seconds', name: '平均停留', of: (n) => n.seconds || 0, fmt: secs, unit: 'time', what: '每次来访看了多久，切走或放着不动的时间不算' },
    { id: 'opened', name: '点开作品', of: (n) => part(n.opened, n.visits), fmt: percent, unit: 'share', what: '每 100 次来访里，有多少次点开了作品' },
];
let shown = 'views', asTable = false;
const big = (text) => text.split(/([\d.,<%]+)/).filter(Boolean).map((t) => (/\d/.test(t) ? t : h('i', t.trim()))); // the units small beside the numbers
const short = (rows, all) => h('ul.short', rows.map(([name, n]) => h('li', h('span', name), h('b', percent(part(n, all))))));

const story = (d, p) => {
    const c = change(d.now.visitors, d.before.visitors), out = [];
    const head = d.now.visitors ? [h('span', `${p.name}有 ${count(d.now.visitors)} 人来过${c.way ? '，' : '。'}`), c.way !== 0 && h('span', `比${p.before}${c.text}。`)] : `${p.name}还没有人来过。`;
    const link = (id, words) => h('a', { href: `#/page/${id}` }, words);
    if (d.now.visits >= 5) {
        const from = (d.sources || [])[0], work = (d.pages || []).find((x) => x.page !== 'index'), { longest, leave } = d.notes || {};
        if (from) out.push(from.id === 'direct' ? `直接打开网址的最多，占 ${percent(part(from.visits, d.now.visits))}。` : `从“${source(from.id)}”来的最多，占 ${percent(part(from.visits, d.now.visits))}。`);
        if (work) out.push(lead('作品里看得最多的是', page(work.page).name), link(work.page, page(work.page).name), `，${count(work.visitors)} 人打开过，平均看 ${secs(work.seconds)}。`);
        if (longest && PAGES[longest.page]) out.push('大家停得最久的一段是', link(longest.page, `“${partName(longest.page, longest.part).replace(/^“|”$/g, '')}”`), `，平均 ${secs(longest.seconds)}。`);
        if (leave && PAGES[leave.page] && leave.part !== 'open' && leave.part !== 'brief') out.push(lead('最多人停下来不再往下看的地方，是', page(leave.page).name), link(leave.page, page(leave.page).name), `的“${partName(leave.page, leave.part).replace(/^“|”$/g, '')}”。`);
    } else if (d.now.visits) out.push('来的人还不多，多等几天再看趋势会更准。');
    return h('header.story', h('div', h('h1', head), out.length > 0 && h('p', out)), film('study'));
};

const trend = (d, p) => {
    const box = h('section.card.trend'), then = `${p.before}`;
    const draw = () => {
        const n = NUMBERS.find((x) => x.id === shown);
        const chart = { slots: d.line || [], before: d.before.views ? d.line_before || [] : [], hours: p.hours, names: [p.name, then], fmt: n.fmt, time: n.unit === 'time', share: n.unit === 'share', key: n.id === 'opened' ? (x) => part(x.opened, x.visits) : n.id };
        const names = chart.before.length ? [p.name, then] : [p.name];
        const day = (x) => (p.hours ? x.at.slice(5).replace('-', '/').replace('T', ' ') : x.at.slice(5, 10).replace('-', '/'));
        const value = (x) => n.fmt(typeof chart.key === 'function' ? chart.key(x) : x[chart.key]);
        fill(box,
            h('div.numbers', { role: 'group', 'aria-label': '看哪个数字' }, NUMBERS.map((x) => {
                const c = change(x.of(d.now), x.of(d.before), x.unit);
                return h('button', { 'aria-pressed': String(x.id === shown), title: x.what, onclick: () => { shown = x.id; draw(); } }, h('span', x.name), h('b', big(x.fmt(x.of(d.now)))), h('small', { class: c.way > 0 ? 'more' : c.way < 0 ? 'less' : '' }, d.before.views ? (c.way ? `比${p.before}${c.text}` : `和${p.before}一样`) : '之前没有数据'));
            })),
            h('div.above', h('p.quiet', n.what), names.length > 1 && !asTable && legend(names), h('button.text', { onclick: () => { asTable = !asTable; draw(); } }, asTable ? '看图' : '看表格')),
            asTable ? h('div.scroll', h('table.plain', h('thead', h('tr', h('th', p.hours ? '时间' : '日期'), h('th.r', p.name), chart.before.length > 0 && h('th.r', then))), h('tbody', chart.slots.filter((x) => new Date(x.at) <= new Date()).map((x, i) => h('tr', h('td', day(x)), h('td.r', value(x)), chart.before.length > 0 && h('td.r', chart.before[i] ? value(chart.before[i]) : '—'))).reverse()))) : lines(chart));
    };
    draw();
    return box;
};

const now = (d) => {
    const on = h('div.on');
    const off = live((rows) => {
        if (!on.isConnected && on.childElementCount) return off();
        fill(on, rows.length ? rows.slice(0, 4).map((r) => h('a.person', { href: `#/visits/${r.visit}` }, h('i.pulse'), h('span', h('b', after('正在看', page(r.page).short)), h('small', [partName(r.page, r.part), device(r.device), place(r), `已经 ${secs(r.seconds)}`].filter(Boolean).join(' · '))))) : h('p.quiet', '现在没有人在看。'));
    });
    return h('section.card', h('h2', '最近来的人'), on, d.last.length > 0 && h('div.rows.small', d.last.map((r) => row(r, true))), d.last.length > 0 && h('a.text', { href: '#/visits' }, '看全部访问记录'));
};

export const draw = (d, { period: p }) => {
    if (!d.now.views && !d.before.views) return h('div.empty', film('coffee'), h('h1', `${p.name}还没有人来过`), h('p', '把作品集的链接发出去，有人打开之后，这里就会有数据。你用这个浏览器看自己的网站，不会算进去。'), h('a.main', { href: '#/links' }, '做一个链接'));
    const cities = new Map();
    (d.cities || []).forEach((c) => cities.set(c.country, [...(cities.get(c.country) || []), city(c.id)]));
    const all = d.now.visits;
    return [story(d, p), trend(d, p),
        h('div.two', h('section.card', h('h2', '哪些页面看得多'), bars((d.pages || []).slice(0, 8).map((x) => ({ name: page(x.page).name, value: x.views, note: `平均 ${secs(x.seconds)}`, open: `#/page/${x.page}` })))), now(d)),
        h('div.three',
            h('section.card', h('h2', '从哪里来'), bars((d.sources || []).slice(0, 7).map((x) => ({ name: source(x.id), value: x.visits, text: percent(part(x.visits, all)) }))), h('a.text', { href: '#/links' }, '管理链接')),
            h('section.card', h('h2', '在什么地方'), bars((d.countries || []).slice(0, 6).map((x) => ({ name: country(x.id), value: x.visits, text: percent(part(x.visits, all)), note: (cities.get(x.id) || []).filter((c) => c !== country(x.id)).slice(0, 3).join('、') })))),
            h('section.card', h('h2', '用什么看'), split((d.devices || []).map((x) => ({ name: device(x.id), value: x.visits }))), h('h3', '浏览器'), short((d.browsers || []).slice(0, 5).map((x) => [x.id === '?' ? '不清楚' : x.id, x.visits]), all), h('h3', '网站语言'), short((d.langs || []).map((x) => [LANGS[x.id] || x.id, x.visits]), all))),
        h('section.card', h('h2', '什么时候来'), h('p.quiet', '颜色越深，那个小时的访问越多。'), week(d.hours || []))];
};
