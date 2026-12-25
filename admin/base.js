// What every page of the back office uses: building elements, numbers in words, the question to the server, the stretch of time that is looked at.
// Everything that comes from outside (what was clicked, names, error messages) goes in as text, never as HTML.
import { icons } from './icons.js';

const NS = 'http://www.w3.org/2000/svg';
const nodes = (children) => children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false).map((c) => (c instanceof Node ? c : String(c)));
const build = (el, props, children) => {
    for (const [k, v] of Object.entries(props || {})) {
        if (v === undefined || v === null || v === false) continue;
        if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
        else if (k === 'style') Object.entries(v).forEach(([name, value]) => el.style.setProperty(name, value));
        else if (k === 'value' || k === 'checked' || k === 'disabled') el[k] = v;
        else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...nodes(children));
    return el;
};
/** h('p.note', { onclick }, 'words', other) */
export const h = (what, props, ...children) => {
    const [tag, ...names] = what.split('.');
    const el = document.createElement(tag || 'div');
    if (names.length) el.className = names.join(' ');
    return props instanceof Node || typeof props !== 'object' || Array.isArray(props) ? build(el, null, [props, ...children]) : build(el, props, children);
};
/** Puts other things into an element */
export const fill = (el, ...children) => { el.replaceChildren(...nodes(children)); return el; };
export const s = (tag, props, ...children) => build(document.createElementNS(NS, tag), props, children);
export const icon = (name, size = 22) => {
    const el = s('svg', { viewBox: '0 0 24 24', width: size, height: size, class: 'icon', 'aria-hidden': 'true' });
    el.innerHTML = icons[name]; // our own drawings
    return el;
};
export const film = (name) => h('i', { class: `film ${name}`, 'aria-hidden': 'true' });

/** Chinese and Latin letters or numbers stand a little apart: after('看过', 'AutoFigma') → 看过 AutoFigma */
export const lead = (a, b) => (/^[\x21-\x7e]/.test(b) ? `${a} ` : a);
export const after = (a, b) => lead(a, b) + b;

// ---- Numbers
export const count = (n) => (n >= 1e5 ? `${(n / 1e4).toFixed(1)} 万` : Number(n || 0).toLocaleString('en-US'));
export const secs = (n) => {
    if (n === null || n === undefined) return '—';
    if (n < 1) return n > 0 ? '不到 1 秒' : '0 秒';
    if (n < 10) return `${Math.round(n * 10) / 10} 秒`;
    if (n < 59.5) return `${Math.round(n)} 秒`;
    const t = Math.round(n), hours = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), rest = t % 60;
    return hours ? `${hours} 小时 ${m} 分` : rest ? `${m} 分 ${rest} 秒` : `${m} 分钟`;
};
export const ms = (n) => (n === null || n === undefined ? '—' : n < 1000 ? `${n} 毫秒` : `${(n / 1000).toFixed(1)} 秒`);
export const part = (a, b) => (b ? a / b : 0);
export const percent = (x) => `${x > 0 && x < 0.01 ? '<1' : Math.round(x * 100)}%`;
/** How it has changed. Small numbers are compared by difference, because 1 → 3 is no "+200%" anybody wants to read */
export const change = (now, before, unit) => {
    if (!before) return { text: now ? '之前没有数据' : '没有变化', way: 0 };
    if (unit === 'share') { const d = Math.round((now - before) * 100); return { text: d ? `${d > 0 ? '高' : '低'} ${Math.abs(d)} 个百分点` : '没有变化', way: Math.sign(d) }; }
    if (unit !== 'time' && before < 10) { const d = now - before; return { text: d ? `${d > 0 ? '多' : '少'} ${Math.abs(d)}` : '没有变化', way: Math.sign(d) }; }
    const d = Math.round((now / before - 1) * 100);
    return { text: d ? `${d > 0 ? '多' : '少'} ${Math.abs(d)}%` : '没有变化', way: Math.sign(d) };
};

// ---- Times, always in the time zone of the one who looks
const two = (n) => String(n).padStart(2, '0');
const midnight = (d, days = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
export const clock = (d) => { d = new Date(d); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
export const exact = (d) => { d = new Date(d); return `${clock(d)}:${two(d.getSeconds())}`; };
export const dayOf = (d) => {
    d = new Date(d);
    const gone = Math.round((midnight(new Date()) - midnight(d)) / 864e5);
    return ['今天', '昨天', '前天'][gone] || `${d.getFullYear() === new Date().getFullYear() ? '' : `${d.getFullYear()} 年 `}${d.getMonth() + 1} 月 ${d.getDate()} 日`;
};
export const ago = (d) => {
    const m = Math.round((Date.now() - new Date(d)) / 6e4);
    return m < 1 ? '刚刚' : m < 60 ? `${m} 分钟前` : m < 300 ? `${Math.round(m / 60)} 小时前` : `${dayOf(d)} ${clock(d)}`;
};
export const midnightAgo = (days) => midnight(new Date(), -days);
export const dateValue = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

// ---- What is looked at: a stretch of time, one kind of device, one source
const RANGES = { 1: ['今天', '昨天这个时候'], y: ['昨天', '前天'], 7: ['近 7 天', '前 7 天'], 30: ['近 30 天', '前 30 天'], 90: ['近 90 天', '前 90 天'] };
export const ranges = Object.entries(RANGES).map(([id, [name]]) => [id, name]).sort((a, b) => ['1', 'y', '7', '30', '90'].indexOf(a[0]) - ['1', 'y', '7', '30', '90'].indexOf(b[0]));
export const view = { range: '30', first: '', last: '', device: '', channel: '' };
try { Object.assign(view, JSON.parse(sessionStorage.wsView || '{}')); } catch { /* as at the beginning */ }
export const setView = (some) => { Object.assign(view, some); try { sessionStorage.wsView = JSON.stringify(view); } catch { /* until the page is closed */ } };
export const period = () => {
    const now = new Date();
    let from, to, days, name, before;
    if (view.range === 'own' && view.first && view.last) {
        const [a, z] = [view.first, view.last].sort().map((d) => new Date(`${d}T00:00`));
        [from, to] = [a, midnight(z, 1)];
        days = Math.round((to - from) / 864e5);
        name = days === 1 ? dayOf(a) : `${dayOf(a)}到${dayOf(z)}`;
        before = days === 1 ? '前一天' : `之前的 ${days} 天`;
    } else {
        const id = RANGES[view.range] ? view.range : '30';
        days = +id || 1;
        [from, to] = id === 'y' ? [midnight(now, -1), midnight(now)] : [midnight(now, 1 - days), midnight(now, 1)];
        [name, before] = RANGES[id];
    }
    return { from, to, days, name, before, hours: days <= 2, ask: { from: from.toISOString(), to: to.toISOString(), days, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, device: view.device, channel: view.channel } };
};

// ---- The server
export class Trouble extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }
const post = async (what, p, signal) => {
    let r;
    try { r = await fetch('/api/office', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ what, p }), signal }); } catch (e) { if (e.name === 'AbortError') throw e; throw new Trouble('offline', 0); }
    const body = await r.json().catch(() => ({}));
    if (r.ok) return body;
    if (r.status === 401 && body.error === 'out') document.dispatchEvent(new Event('office:out'));
    throw new Trouble(body.error || 'away', r.status);
};
export const office = post;
export const who = async () => { const r = await fetch('/api/office'); if (!r.ok) throw new Trouble('away', r.status); return r.json(); };
const WORDS = {
    offline: '网络断了，连上之后再试一次。', away: '数据库没有回应。等一分钟再试；如果一直这样，去 Supabase 看看项目是不是暂停了。', wrong: '邮箱或密码不对。', often: '试得太频繁了，过几分钟再来。',
    code: '开通码不对，或者已经用过了。', email: '邮箱的格式不对。', weak: '密码至少要 10 位。', weak_password: '这个密码太简单，换一个。', same_password: '新密码和现在的一样。', taken: '这个代码已经有了，换一个。', name: '还没有写名字。', 'not yours': '这个账号没有权限。',
};
export const words = (e) => WORDS[e.code] || (e.code === 'code' ? WORDS.code : `出了点问题：${e.message}`);

// ---- Small things several pages need
let hide;
/** A line at the bottom that says what has happened, with a way back if there is one */
export const say = (text, back) => {
    document.querySelector('.toast')?.remove();
    clearTimeout(hide);
    const el = h('div.toast', { role: 'status' }, h('span', text), back && h('button', { onclick: () => { el.remove(); back(); } }, '撤销'));
    document.body.append(el);
    hide = setTimeout(() => el.remove(), back ? 7000 : 3200);
};
export const copy = async (text, done = '已复制') => { try { await navigator.clipboard.writeText(text); say(done); } catch { say('没有复制成功，请手动选中再复制'); } };
/** A sheet over the page: from the right on computers, from below on phones. Escape, the cross and a click beside it close it */
export const sheet = (title, body, { wide, closed } = {}) => {
    const el = h('dialog', { class: `sheet${wide ? ' wide' : ''}`, 'aria-label': title }, h('div.inside', h('header', h('h2', title), h('button.round', { onclick: () => el.close(), 'aria-label': '关闭' }, icon('close'))), body));
    el.addEventListener('click', (e) => { if (e.target === el) el.close(); });
    el.addEventListener('close', () => { el.remove(); closed?.(); });
    document.body.append(el);
    el.showModal();
    return el;
};
export const save = (name, data, type) => {
    const a = h('a', { href: URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })), download: name.replace(/[\\/:*?"<>|]+/g, ' ') });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
