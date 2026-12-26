// 网站状况: does the site answer (the database asks it every ten minutes), how fast it is for the people who come, and what went wrong for them.
import { h, fill, office, icon, film, count, ms, percent, part, clock, dayOf, ago, say, words } from './base.js';
import { tipped } from './charts.js';
import { page, device } from './names.js';

export const filters = [];
export const load = (p) => office('health', { ...p.ask, device: '', channel: '' });
let kind = 'phone'; // which speed is shown
const good = (status) => status >= 200 && status < 400;

// Limits of Google's Core Web Vitals: up to the first it is good, from the second on it is bad
const SPEED = [['lcp', '看到内容', ms, 2500, 4000], ['inp', '点击反应', ms, 200, 500], ['cls', '画面跳动', (n) => (n === null || n === undefined ? '—' : String(n)), 0.1, 0.25]];
const mark = (n, a, z) => (n === null || n === undefined ? null : n <= a ? h('i.state', { title: '好' }, icon('check', 16), h('span.unseen', '好')) : h('i', { class: `state ${n > z ? 'bad' : 'so'}`, title: n > z ? '慢' : '一般' }, icon(n > z ? 'close' : 'more', 16), h('span', n > z ? '慢' : '一般')));

export const draw = (d, { again, period: p }) => {
    const last = d.pings.at(-1), up = d.pings.filter((x) => good(x[2])), timed = up.filter((x) => x[3]), stale = !last || Date.now() - new Date(last[0]) > 35 * 6e4, slow = timed.reduce((a, x) => a + x[3], 0) / (timed.length || 1);
    let since = d.pings.length;
    while (since && !good(d.pings[since - 1][2])) since--;
    const open = d.faults.filter((f) => !f.done);
    const head = !last ? ['还没有检查过', '每 10 分钟会自动打开一次网站，看看能不能用。第一次检查完，这里就会有结果。'] : stale ? ['检查停了', `最后一次是${ago(last[0])}。可能是数据库暂停了，去 Supabase 看一下。`]
        : good(last[2]) ? ['网站正常', `过去 24 小时检查了 ${d.pings.length} 次，${up.length === d.pings.length ? '每次都打得开' : `有 ${d.pings.length - up.length} 次打不开`}${timed.length ? `，平均 ${ms(Math.round(slow))}就有回应` : ''}。`] : ['网站打不开', `从${dayOf(d.pings[since][0])} ${clock(d.pings[since][0])}开始就没有正常回应。`];

    const strip = h('div.strip', d.pings.map(([at, , status, t]) => tipped(h('i', { class: good(status) ? '' : 'bad', style: { height: good(status) ? `${Math.round(30 + 70 * Math.min(1, (t || 0) / 1000))}%` : '100%' } }), () => [h('b', good(status) ? '正常' : status ? `出错（${status}）` : '没有回应'), `${dayOf(at)} ${clock(at)}${good(status) && t ? `，${ms(t)}` : ''}`])));
    const days = h('div.days', d.days.map(([day, n, fine]) => tipped(h('i', { class: fine === n ? '' : fine / n > 0.98 ? 'so' : 'bad' }), () => [h('b', percent(part(fine, n))), `${dayOf(`${day}T00:00`)}，检查 ${n} 次，${n - fine ? `${n - fine} 次打不开` : '都正常'}`])));

    const rows = new Map();
    d.speed.forEach((x) => { const id = x.page || ''; rows.set(id, { ...(rows.get(id) || {}), [x.device]: x }); });
    const kinds = ['phone', 'computer'].filter((k) => d.speed.some((x) => x.device === k));
    const cell = (x, [id, , fmt, a, z]) => h('td', h('span', fmt(x?.[id])), mark(x?.[id], a, z));
    if (!kinds.includes(kind)) kind = kinds[0];
    const speed = h('section.card.flush.speed'), drawSpeed = () => fill(speed, h('div.over', h('h2', '打开得快不快'), h('div.ranges.small', { role: 'group' }, kinds.map((k) => h('button', { 'aria-pressed': String(k === kind), onclick: () => { kind = k; drawSpeed(); } }, icon(k, 18), device(k))))),
        h('p.quiet', `${p.name}真实访问的速度，每 4 次里有 3 次比这个数字快。打勾表示达到 Google 定的“好”。`),
        h('div.scroll', h('table.plain', h('thead', h('tr', h('th', '页面'), SPEED.map(([, name]) => h('th', name)))),
            h('tbody', [...rows].filter(([, r]) => r[kind]).sort((a, b) => (a[0] ? 1 : 0) - (b[0] ? 1 : 0) || b[1][kind].n - a[1][kind].n).map(([id, r]) => h('tr', { class: id ? '' : 'sum' }, h('td', id ? page(id).short : '全部页面', h('small', `${count(r[kind].n)} 次`)), SPEED.map((x) => cell(r[kind], x))))))));
    if (kinds.length) drawSpeed();

    const done = async (f) => { try { await office('done_fault', { message: f.message, page: f.page, done: !f.done }); again(); } catch (e) { say(words(e)); } };
    const faults = h('section.card.flush', h('h2', '访问者遇到的错误'), d.faults.length ? h('ol.faults', d.faults.map((f) => h('li', { class: f.done ? 'done' : '' }, h('div', h('b', f.message), h('small', [page(f.page).name, f.source && `${f.source}${f.line ? ` 第 ${f.line} 行` : ''}`, f.browsers, `${count(f.n)} 次`, `最近：${ago(f.at)}`].filter(Boolean).join(' · '))), h('button.toggle', { 'aria-pressed': String(f.done), onclick: () => done(f) }, icon('check', 18), f.done ? '处理好了' : '标为处理好')))) : h('p.quiet.in', '最近 60 天没有人遇到错误。'));
    return [h('header.story', h('div', h('h1', { class: last && (stale || !good(last[2])) ? 'alarm' : '' }, head[0]), h('p', head[1], open.length ? `有 ${open.length} 个错误还没有处理。` : '')), film(last && !stale && good(last[2]) ? 'check' : 'worry')),
        d.pings.length > 0 && h('section.card', h('h2', '过去 24 小时'), h('p.quiet', '每 10 分钟检查一次，柱子越高，回应越慢。'), strip, h('p.ends', h('span', `${dayOf(d.pings[0][0])} ${clock(d.pings[0][0])}`), h('span', '现在')), d.days.length > 1 && h('h3', '过去 30 天'), d.days.length > 1 && days, d.days.length > 1 && h('p.ends', h('span', dayOf(`${d.days[0][0]}T00:00`)), h('span', '今天'))),
        kinds.length ? speed : h('section.card', h('h2', '打开得快不快'), h('p.quiet', '有人来过之后，这里会显示他们打开每一页要多久。')), faults];
};
