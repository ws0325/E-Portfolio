// The back office of the portfolio: signs the owner in, keeps the frame (pages at the side, the filters at the top) and shows one page at a time.
// The address says which one (#/visits), so "back" works and a page can be kept as a bookmark. Every page is a file of its own with
//   filters  which filters it needs        load(period, arg)  its data        draw(data, more)  what it looks like
import { h, fill, icon, film, office, who, words, view, setView, period, ranges, dateValue, sheet } from './base.js';
import { channels, DEVICES } from './names.js';
import { untip } from './charts.js';
import { live } from './live.js';

const PAGES = {
    overview: ['概览', () => import('./overview.js')], works: ['作品', () => import('./works.js')], page: ['页面分析', () => import('./page.js')], visits: ['访问记录', () => import('./visits.js')],
    links: ['来源与链接', () => import('./links.js')], health: ['网站状况', () => import('./health.js')], settings: ['设置', () => import('./settings.js')],
};
const ON_PHONES = ['overview', 'works', 'page', 'visits']; // the others are behind "更多" there
let main, filters, stop, here = '';

// ---- The frame
const frame = () => {
    const link = (id) => h('a', { href: `#/${id}`, 'data-id': id, class: ON_PHONES.includes(id) ? '' : 'later' }, icon(id), h('span', PAGES[id][0]));
    const more = () => {
        const list = h('nav.more', Object.keys(PAGES).filter((id) => !ON_PHONES.includes(id)).map((id) => h('a', { href: `#/${id}`, onclick: () => el.close() }, icon(id), PAGES[id][0], icon('next', 18))), h('a', { href: '/', target: '_blank' }, icon('out'), '打开网站', icon('next', 18)));
        const el = sheet('更多', list);
    };
    const now = h('p.crowd', { hidden: true });
    live((rows) => { now.hidden = !rows.length; fill(now, h('i.pulse'), `现在有 ${rows.length} 人在看`); });
    main = h('main');
    filters = h('div.filters');
    document.body.replaceChildren(
        h('aside.side', h('a.brand', { href: '#/overview' }, h('img', { src: '/images/covers/pixel.svg', alt: '', width: 26, height: 26 }), h('b', '汪塞'), h('span', '后台')),
            h('nav', { 'aria-label': '页面' }, Object.keys(PAGES).map(link), h('button.only-phone', { onclick: more, 'data-id': 'more' }, icon('more'), h('span', '更多'))),
            h('div.foot', now, h('a', { href: '/', target: '_blank' }, icon('out', 18), '打开网站'))),
        h('div.room', filters, main));
};

// ---- The filters: one row above everything they change
const drawFilters = (wanted) => {
    filters.hidden = !wanted;
    if (!wanted) return;
    const set = (some) => { setView(some); go(true); };
    const own = () => {
        const today = dateValue(new Date()), first = h('input', { type: 'date', max: today, value: view.first || dateValue(new Date(Date.now() - 13 * 864e5)), required: true }), last = h('input', { type: 'date', max: today, value: view.last || today, required: true });
        const el = sheet('自己选时间', h('form.fields', { onsubmit: (e) => { e.preventDefault(); el.close(); set({ range: 'own', first: first.value, last: last.value }); } }, h('div.pair', h('label', '从', first), h('label', '到', last)), h('p.quiet', '数据最多保留 400 天。'), h('button.main', '看这段时间')));
    };
    const picked = view.range === 'own' ? period().name : '自定义';
    const choose = (id) => (id === 'own' ? own() : set({ range: id }));
    const pick = (label, value, list, change, cls = '') => h('label', { class: `pick ${cls}` }, h('span.unseen', label), h('select', { onchange: (e) => change(e.target.value) }, list.map(([id, name]) => h('option', { value: id, selected: id === value }, name))));
    const range = pick('时间', view.range, [...ranges, ['own', picked]], choose, 'only-phone');
    range.querySelector('select').addEventListener('click', (e) => { if (view.range === 'own' && e.detail === 0) own(); });
    fill(filters,
        h('div.ranges', { role: 'group', 'aria-label': '时间' }, [...ranges, ['own', picked]].map(([id, name]) => h('button', { 'aria-pressed': String(view.range === id), onclick: () => choose(id) }, name))), range,
        wanted.includes('device') && pick('设备', view.device, [['', '全部设备'], ...Object.entries(DEVICES)], (device) => set({ device })),
        wanted.includes('channel') && pick('来源', view.channel, [['', '全部来源'], ...[...channels].map(([id, name]) => [id, name]), ['-', '不是从链接来的']], (channel) => set({ channel })));
};

// ---- One page after the other
const trouble = (e, again) => h('div.empty', film('worry'), h('h1', '没有读到数据'), h('p', words(e)), h('button.main', { onclick: again }, '再试一次'));
export const go = async (same) => {
    const [id, ...rest] = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/');
    const name = PAGES[id] ? id : 'overview', arg = PAGES[id] ? rest.join('/') : '';
    stop?.abort();
    const mine = stop = new AbortController();
    document.querySelectorAll('.side [data-id]').forEach((a) => { const on = a.dataset.id === name || (a.dataset.id === 'more' && !ON_PHONES.includes(name)); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    main.classList.add('busy'); // what was there stays until the new comes
    untip();
    try {
        const file = await PAGES[name][1]();
        if (mine.signal.aborted) return;
        drawFilters(typeof file.filters === 'function' ? file.filters(arg) : file.filters);
        const p = period(), data = await file.load?.(p, arg, mine.signal);
        if (mine.signal.aborted) return;
        const again = () => go(true);
        fill(main, file.draw(data, { period: p, arg, again }));
        document.title = `${PAGES[name][0]} · 汪塞的后台`;
        if (!same || here !== name) scrollTo(0, 0);
        here = name;
    } catch (e) {
        if (mine.signal.aborted || e.name === 'AbortError') return;
        if (e.code === 'out') return;
        console.error(e);
        fill(main, trouble(e, () => go(true)));
    }
    main.classList.remove('busy');
};

// ---- The way in
const door = (ready, note) => {
    live(null);
    const problem = h('p.wrong', { role: 'alert', hidden: !note }, note), email = h('input', { type: 'email', name: 'email', autocomplete: 'username', required: true, inputmode: 'email' });
    const password = h('input', { type: 'password', name: 'password', autocomplete: ready ? 'current-password' : 'new-password', required: true, minlength: ready ? null : 10 }), code = h('input', { name: 'code', autocomplete: 'one-time-code', required: true, autocapitalize: 'characters', spellcheck: 'false' });
    const button = h('button.main', ready ? '登录' : '开通并登录');
    const enter = async (e) => {
        e.preventDefault();
        button.disabled = true;
        problem.hidden = true;
        try {
            await office(ready ? 'sign_in' : 'open', { email: email.value.trim(), password: password.value, code: code.value });
            await begin();
        } catch (x) { problem.textContent = words(x); problem.hidden = false; button.disabled = false; password.select(); }
    };
    document.body.replaceChildren(h('div.door', h('div.card', film('type'), h('h1', ready ? '登录后台' : '第一次打开，先设一个账号'),
        !ready && h('p.quiet', '开通码只能用一次。以后就用这个邮箱和密码登录。'),
        h('form.fields', { onsubmit: enter }, !ready && h('label', '开通码', code), h('label', '邮箱', email), h('label', ready ? '密码' : '密码（至少 10 位）', password), problem, button))));
    (ready ? email : code).focus({ preventScroll: true });
};
const begin = async () => {
    try { (await office('sources', { ...period().ask, channel: '' })).channels.forEach((c) => channels.set(c.code, c.name)); } catch (e) { if (e.code === 'not yours') { await office('sign_out').catch(() => {}); return door(true, words(e)); } }
    try { if (localStorage.getItem('wsOwn') === null) localStorage.setItem('wsOwn', '1'); } catch { /* then this device is counted */ } // whoever signs in here is not a visitor (visits.js)
    frame();
    go();
};
document.addEventListener('office:out', () => { if (main) { main = null; door(true, '登录已经过期，请重新登录。'); } });
addEventListener('hashchange', () => { if (main) go(); });
addEventListener('scroll', untip, { passive: true });

(async () => {
    try { const { in: signedIn, ready } = await who(); if (signedIn) await begin(); else door(ready); } catch (e) { document.body.replaceChildren(h('div.door', trouble(e, () => location.reload()))); }
})();
