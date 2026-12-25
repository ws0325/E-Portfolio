// 访问记录: every visit with its way through the site; and one visit step by step, with the seconds at every part and every click.
import { h, fill as put, office, icon, film, after, count, secs, clock, exact, dayOf, ago, say, words } from './base.js';
import { PAGES, page, partName, source, place, person, device, clicked, LANGS } from './names.js';

export const filters = (id) => (id ? null : ['device', 'channel']);
const only = { star: false, page: '' }; // the two filters of this page alone
export const load = (p, id, signal) => (id ? office('visit', { id }, signal) : office('visits', { ...p.ask, ...only, limit: 30 }, signal));

const FACES = { phone: 'phone', tablet: 'tablet' };
const face = (r) => h('span', { class: `face${r.star ? ' star' : ''}` }, icon(r.star ? 'star' : FACES[r.device] || 'computer', 20));
/** One visit in a list; small: beside other things, without the way */
export const row = (r, small) => h('a.visit', { href: `#/visits/${r.id}`, class: small ? 'visit small' : 'visit' }, face(r),
    h('span.who', h('b', person(r), !small && r.nth > 1 && h('small', `第 ${r.nth} 次来`)), h('small', small ? `${place(r)} · ${r.nth > 1 ? `第 ${r.nth} 次来` : source(r.source)}` : [place(r), [r.os, r.browser].filter(Boolean).join(' ')].filter(Boolean).join(' · '))),
    !small && h('span.way', r.pages.slice(0, 5).map(([id, n]) => h('span', page(id).short, h('i', secs(n)))), r.pages.length > 5 && h('span.rest', `还有 ${r.pages.length - 5} 页`)),
    !small && h('span.from', source(r.source)),
    h('span.when', h('b', secs(r.seconds)), h('small', small ? ago(r.at) : `${clock(r.at)}${r.clicks ? ` · 点了 ${r.clicks} 下` : ''}`)));

const list = (d, { period: p, again }) => {
    let rows = d.rows;
    const box = h('div.rows'), more = h('button.quiet-button', { onclick: async () => {
        more.disabled = true;
        try { const next = await office('visits', { ...p.ask, ...only, limit: 30, skip: rows.length }); rows = [...rows, ...next.rows]; fill(); } catch (e) { say(words(e)); }
        more.disabled = false;
    } }, '再看 30 条');
    const fill = () => {
        const days = new Map();
        rows.forEach((r) => days.set(dayOf(r.at), [...(days.get(dayOf(r.at)) || []), r]));
        put(box, [...days].map(([day, l]) => h('section', h('h2', day), h('div.card.flush', l.map((r) => row(r))))));
        more.hidden = rows.length >= d.total;
    };
    fill();
    const narrow = h('div.narrow', h('button.toggle', { 'aria-pressed': String(only.star), onclick: () => { only.star = !only.star; again(); } }, icon('star', 18), '只看星标'),
        h('label.pick', h('span.unseen', '看过哪个页面'), h('select', { onchange: (e) => { only.page = e.target.value; again(); } }, [['', '看过任何页面'], ...Object.entries(PAGES).map(([id, x]) => [id, after('看过', x.short)])].map(([id, name]) => h('option', { value: id, selected: id === only.page }, name)))));
    return [h('header.head', h('div', h('h1', `${p.name}有 ${count(d.total)} 次来访`), h('p.quiet', '点开一条，可以看到每一段停了多少秒、点了什么。')), narrow),
        rows.length ? [box, more] : h('div.empty', film('coffee'), h('h2', only.star ? '还没有加星标的人' : '没有符合的记录'), h('p', only.star ? '点开一条来访，给重要的人加上星标和名字，以后就能单独看。' : '换一段时间或者去掉筛选再看看。'))];
};

// ---- One visit
const story = (views) => {
    const longest = Math.max(...views.flatMap((v) => v.parts.map((q) => q[2])), 1);
    return h('ol.steps', views.map((v, i) => {
        const steps = [...v.parts.map(([name, , n, since]) => ({ at: since ?? 0, name, n })), ...v.clicks.map((c) => ({ at: c.since ?? 0, c }))].sort((a, b) => a.at - b.at || (a.c ? 1 : -1));
        const time = (since) => exact(+new Date(v.at) + since * 1000);
        return h('li', h('div.stop', h('time', exact(v.at)), h('h2', h('a', { href: `#/page/${v.page}` }, page(v.page).name)), h('b', secs(v.seconds))),
            steps.length > 0 && h('ul', steps.map((x) => (x.c ? h('li', { class: x.c.kind === 'none' ? 'click dead' : 'click' }, h('time', time(x.at)), h('span', x.c.kind === 'none' ? `点了${clicked(x.c)}` : `点了“${clicked(x.c)}”`))
                : h('li.part', h('time', time(x.at)), h('span', partName(v.page, x.name)), h('i.bar', { style: { '--w': x.n / longest } }), h('b', x.n ? secs(x.n) : '划过'))))),
            i === views.length - 1 && h('p.quiet.end', v.last && v.last !== 'onward' ? `看到“${partName(v.page, v.last).replace(/^“|”$/g, '')}”就离开了。` : v.last === 'onward' ? '看完了整页才离开。' : '在这里离开。'));
    }));
};
const one = (d, { again }) => {
    if (!d) return h('div.empty', film('ask'), h('h1', '找不到这条记录'), h('p', '可能已经删掉了。'), h('a.main', { href: '#/visits' }, '回到访问记录'));
    const { visit: v, visitor: r } = d, all = d.views.reduce((a, x) => a + x.seconds, 0), clicks = d.views.reduce((a, x) => a + x.clicks.length, 0);
    let star = r.star;
    const name = h('input', { value: r.name || '', maxlength: 40, placeholder: '比如：某公司 HR' }), note = h('textarea', { rows: 3, maxlength: 300, placeholder: '备注，只有你自己看得到' }, r.note || '');
    const keep = async () => { try { await office('keep_visitor', { id: r.id, name: name.value, note: note.value, star }); r.name = name.value.trim() || null; title.textContent = person(r); say('已保存'); } catch (e) { say(words(e)); } };
    const mark = h('button.toggle', { 'aria-pressed': String(star), onclick: () => { star = !star; mark.setAttribute('aria-pressed', String(star)); keep(); } }, icon('star', 18), '星标');
    const drop = async () => { if (!confirm(`删除“${person(r)}”的全部 ${r.visits} 次来访？删掉就找不回来了。`)) return; try { await office('drop_visitor', { id: r.id }); say('已删除'); location.hash = '#/visits'; } catch (e) { say(words(e)); } };
    const title = h('h1', person(r));
    [name, note].forEach((x) => x.addEventListener('change', keep));
    const facts = [['从哪里来', source(v.source)], ['在什么地方', place(v)], ['用什么看', [device(v.device), v.os, v.browser].filter(Boolean).join(' · ')], ['屏幕', v.width ? `${v.width} × ${v.height}` : ''], ['网站语言', LANGS[v.lang] || v.lang]].filter((x) => x[1]);
    return [h('a.back', { href: '#/visits' }, icon('next', 18), '访问记录'),
        h('header.head', h('div', title, h('p', `${dayOf(v.at)} ${clock(v.at)} 来的，看了 ${d.views.length} 个页面，一共 ${secs(all)}，点了 ${clicks} 下。`)), mark),
        h('div.beside', h('section.card', d.views.length > 1 && h('p.way.jump', d.views.map((x, i) => h('button', { onclick: () => document.querySelectorAll('.steps > li')[i].scrollIntoView({ behavior: 'smooth' }) }, page(x.page).short, h('i', secs(x.seconds))))), story(d.views)),
            h('aside', h('section.card.fields', h('label', '名字', name), h('label', '备注', note)),
                h('section.card', h('dl', facts.map(([k, x]) => h('div', h('dt', k), h('dd', x))))),
                d.others.length > 1 && h('section.card', h('h2', `一共来过 ${r.visits} 次`), h('ul.others', d.others.map((o) => h('li', h('a', { href: `#/visits/${o.id}`, 'aria-current': o.id === v.id ? 'true' : null }, h('span', `${dayOf(o.at)} ${clock(o.at)}`), h('small', `${o.pages} 页 · ${secs(o.seconds)}`)))))),
                h('button.text.danger', { onclick: drop }, '删除这个人的数据')))];
};
export const draw = (d, more) => (more.arg ? one(d, more) : list(d, more));
