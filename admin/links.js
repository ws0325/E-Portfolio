// 来源与链接: links of one's own that say where somebody comes from (…/?from=r7k2), with a QR code for paper, and all other sources.
// The code in the address means nothing to the one who gets it; the name is only seen here.
import { h, office, icon, film, count, secs, percent, part, ago, say, copy, sheet, save, setView, words } from './base.js';
import { bars } from './charts.js';
import { PAGES, page, source, channels } from './names.js';
import { qrPicture } from './qr.js';

export const filters = ['device'];
const SITE = 'https://www.silaswang.space';
export const load = async (p) => { const d = await office('sources', { ...p.ask, channel: '' }); channels.clear(); d.channels.forEach((c) => channels.set(c.code, c.name)); return d; };
const address = (c) => (c.code === 'poster' ? `${SITE}/?lang=zh` : `${SITE}${page(c.page).path}?from=${c.code}`);
const code = () => { for (;;) { const c = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => 'abcdefghjkmnpqrstuvwxyz23456789'[n % 31]).join(''); if (/\d/.test(c) && /[a-z]/.test(c) && !channels.has(c)) return c; } };

const show = (c) => {
    const picture = qrPicture(address(c)), box = h('div.qr');
    box.innerHTML = picture; // drawn in qr.js from the address
    box.firstChild.removeAttribute('width'); box.firstChild.removeAttribute('height');
    const png = () => { const img = new Image(); img.onload = () => { const canvas = h('canvas', { width: 1200, height: 1200 }); canvas.getContext('2d').drawImage(img, 0, 0, 1200, 1200); canvas.toBlob((b) => save(`二维码 ${c.name}.png`, b)); }; img.src = `data:image/svg+xml,${encodeURIComponent(picture)}`; };
    return h('div.share', box, h('p.address', address(c)), h('div.pair', h('button.main', { onclick: () => copy(address(c), '链接已复制') }, icon('copy', 20), '复制链接'), h('button.quiet-button', { onclick: png }, icon('qr', 20), '下载二维码')),
        h('p.quiet', '下载的是 1200 × 1200 的图片，印在简历、名片或海报上都够清楚。'));
};

export const draw = (d, { period: p, again }) => {
    const edit = (c) => {
        const name = h('input', { value: c?.name || '', maxlength: 60, required: true, placeholder: '比如：投给某公司的简历' }), note = h('input', { value: c?.note || '', maxlength: 200, placeholder: '可以不写' });
        const to = h('select', Object.entries(PAGES).map(([id, x]) => h('option', { value: id, selected: id === (c?.page || 'index') }, x.name)));
        const wrong = h('p.wrong', { hidden: true, role: 'alert' });
        const keep = async (e) => {
            e.preventDefault();
            const next = { code: c?.code || code(), name: name.value, note: note.value, page: to.value, fresh: !c };
            try { await office('keep_channel', next); el.close(); again(); if (!c) sheet(next.name, show(next)); else say('已保存'); } catch (x) { wrong.textContent = words(x); wrong.hidden = false; }
        };
        const el = sheet(c ? '改这个链接' : '新建一个链接', h('form.fields', { onsubmit: keep }, h('p.quiet', '每份简历、每个平台各用一个链接，就能分清楚谁是从哪里来的。名字只有你看得到，对方只会看到一个很短的代码。'), h('label', '名字', name), h('label', '打开哪一页', h('span.pick', to)), h('label', '备注', note), wrong, h('button.main', c ? '保存' : '生成链接')));
        name.focus();
    };
    const drop = async (c) => { if (!confirm(`删除“${c.name}”？链接本身还能打开，只是以后不再显示这个名字。`)) return; try { await office('drop_channel', { code: c.code }); const { visits, visitors, seconds, opened, last_at, made, ...own } = c; again(); say('已删除', async () => { await office('keep_channel', own); again(); }); } catch (e) { say(words(e)); } };
    const people = (channel) => { setView({ channel }); location.hash = '#/visits'; };

    const total = d.channels.reduce((a, c) => a + c.visits, 0), all = total + d.others.reduce((a, x) => a + x.visits, 0);
    const line = (c) => h('li', h('div.title', h('b', c.name), h('small', c.note || page(c.page).name)),
        h('div.funnel', h('div.step', h('small', '来访'), h('b', count(c.visits))), h('div.step', h('small', '点开作品'), h('b', c.visits ? percent(part(c.opened, c.visits)) : '—')), h('div.step', h('small', '平均停留'), h('b', c.visits ? secs(c.seconds) : '—')), h('div.step', h('small', '最近一次'), h('b.plain', c.last_at ? ago(c.last_at) : '还没有'))),
        h('div.set', h('button.round', { onclick: () => copy(address(c), '链接已复制'), 'aria-label': `复制“${c.name}”的链接`, title: '复制链接' }, icon('copy')), h('button.round', { onclick: () => sheet(c.name, show(c)), 'aria-label': `“${c.name}”的二维码`, title: '二维码' }, icon('qr')),
            h('button.round', { onclick: () => people(c.code), 'aria-label': `看从“${c.name}”来的人`, title: '看这些人' }, icon('visits')), c.code !== 'poster' && h('button.round', { onclick: () => edit(c), 'aria-label': `改“${c.name}”`, title: '改名字和备注' }, icon('edit')), c.code !== 'poster' && h('button.round', { onclick: () => drop(c), 'aria-label': `删除“${c.name}”`, title: '删除' }, icon('close'))));
    return [h('header.head', h('div', h('h1', all ? `${p.name}有 ${count(all)} 次来访，${total ? `${percent(part(total, all))} 来自你发出去的链接` : '还没有一次来自你自己的链接'}` : '每个地方用一个自己的链接'), h('p.quiet', '链接后面带一个小代码，有人打开就知道是从哪里来的。')), h('button.main', { onclick: () => edit() }, icon('plus', 20), '新建链接')),
        h('ol.links.card.flush', d.channels.map(line)),
        h('section.card', h('h2', '其他来源'), d.others.length ? bars(d.others.slice(0, 15).map((x) => ({ name: source(x.id), value: x.visits, note: `平均 ${secs(x.seconds)}，${percent(part(x.opened, x.visits))} 点开了作品` }))) : h('div.empty.small', film('post'), h('p', `${p.name}没有从别的地方来的人。`)))];
};
