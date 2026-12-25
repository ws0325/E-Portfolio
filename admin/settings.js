// 设置: this device is not counted, the password, everything as a table, how full the database is, and the way out.
import { h, office, icon, count, percent, part, dayOf, say, save, words, midnightAgo } from './base.js';
import { page, device, source, city, country, LANGS } from './names.js';

export const load = () => office('store');
const box = (key, value) => { try { if (value !== undefined) localStorage.setItem(key, value); return localStorage.getItem(key); } catch { return null; } };

const table = async (days) => {
    const p = { from: midnightAgo(days - 1).toISOString(), to: midnightAgo(-1).toISOString(), days, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }, rows = await office('all', p);
    const time = (t) => { const d = new Date(t), two = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
    const cell = (x) => { let t = String(x ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }; // a table program must not take a name for a formula
    const lines = [['来访开始', '打开页面', '名字', '访问者', '页面', '停留（秒）', '国家或地区', '城市', '设备', '系统', '浏览器', '网站语言', '从哪里来', '点了几下'], ...rows.map(([a, b, name, who, id, n, land, town, kind, os, browser, lang, from, clicks]) => [time(a), time(b), name, who.toUpperCase(), page(id).name, n, land ? country(land) : '', town ? city(town) : '', device(kind), os, browser, LANGS[lang] || lang, source(from), clicks])];
    save(`作品集访问记录 ${time(new Date()).slice(0, 10)}.csv`, `\ufeff${lines.map((l) => l.map(cell).join(',')).join('\r\n')}`, 'text/csv');
    return rows.length;
};

export const draw = (d) => {
    const own = () => !!box('wsOwn'), mine = box('wsVisitor');
    const toggle = h('button.switch', { role: 'switch', 'aria-checked': String(own()), 'aria-label': '这台设备不计入数据', onclick: () => { box('wsOwn', own() ? '' : '1'); toggle.setAttribute('aria-checked', String(own())); say(own() ? '这台设备不再计入数据' : '这台设备会计入数据'); } }, h('span', '不计入'));
    const clear = h('button.text', { onclick: async () => { if (!confirm('删除这台设备以前留下的访问记录？')) return; try { await office('drop_visitor', { id: mine }); box('wsVisitor', ''); clear.remove(); say('已删除'); } catch (e) { say(words(e)); } } }, '删除这台设备以前的记录');
    const next = h('input', { type: 'password', autocomplete: 'new-password', minlength: 10, required: true }), change = h('form.fields', { onsubmit: async (e) => { e.preventDefault(); try { await office('password', { password: next.value }); next.value = ''; say('密码已经改好'); } catch (x) { say(words(x)); } } }, h('label', '新密码（至少 10 位）', next), h('button.quiet-button', '改密码'));
    const days = h('select', [[30, '近 30 天'], [90, '近 90 天'], [400, '全部']].map(([n, name]) => h('option', { value: n }, name))), get = h('button.quiet-button', { onclick: async () => { get.disabled = true; try { const n = await table(+days.value); say(n ? `下载好了，一共 ${count(n)} 行` : '这段时间没有数据'); } catch (e) { say(words(e)); } get.disabled = false; } }, '下载表格');
    const full = 500 * 1024 * 1024;
    return [h('header.head', h('h1', '设置')), h('div.settings',
        h('section.card', h('div.over', h('h2', '不统计我自己'), toggle), h('p.quiet', '打开以后，用这个浏览器看自己的网站不会出现在数据里。换一台设备或一个浏览器，要再登录一次后台。'), mine && clear),
        h('section.card', h('h2', '导出'), h('p.quiet', '每打开一个页面是一行，用 Excel 或 Numbers 都能打开。'), h('div.line', h('label.pick', h('span.unseen', '多久'), days), get)),
        h('section.card', h('h2', '改密码'), change),
        h('section.card', h('h2', '存了多少'), h('p', d.visits ? `${dayOf(d.since)}开始记录，一共 ${count(d.visits)} 次来访、${count(d.views)} 次页面访问。` : '还没有记录。'), h('i.bar.track', { style: { '--w': Math.max(0.01, d.size / full) } }), h('p.quiet', `数据库用了 ${Math.round(d.size / 1048576)} MB，免费额度是 500 MB（${percent(part(d.size, full))}）。超过 400 天的记录会自动删除。`)),
        h('button.text.leave', { onclick: async () => { await office('sign_out').catch(() => {}); location.reload(); } }, icon('out', 18), '退出登录'))];
};
