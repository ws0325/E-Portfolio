// The notch of Argus AI Usage, live in the page: rebuilt after the app's own drawing code (mac/Island*.swift, version 1.5.0), with its sizes, colours, words
// and motion and the sample of its README. It hangs from the top of the page as from the edge of a Mac's screen. On upright phones that edge lies below the bar and the
// menu bar of the Mac is drawn with it, so nobody takes this for an app on a phone. The story says what it does (argus.js), but whoever points at it, clicks it or uses
// the keys is heard first. argus.css has the looks.
window.wsNotch = (() => {
    const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 860px) and (orientation: portrait), (max-height: 520px) and (orientation: landscape)'), narrow = matchMedia('(max-width: 619px) and (orientation: portrait)');
    const zh = () => root.lang.startsWith('zh'), say = (en, cn) => (zh() ? cn : en), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

    // ---- What it shows: 26 December 2026, 11:33, as in the README and in the main window (argus-app/demo.js). used: per cent of the five hours and of the week,
    // reset: minutes until they begin again, seen: what was measured every five minutes, sums: today and this month (tokens, dollars, records)
    const START = Date.parse('2026-12-26T11:33:00+08:00'), WARN = 80, ALL = [1642100, 2.97];
    const TOOLS = {
        codex: { name: 'Codex', color: '#59bbff', plan: 'PLUS', used: [86, 21], reset: [144, 3300], seen: [[42, 45, 53, 60, 67, 72, 79, 86], [8, 8, 10, 13, 15, 19, 19, 21]], sums: [[688700, 0.86, 5], [16450700, 23.72, 130]] },
        claude: { name: 'Claude Code', color: '#ff986d', plan: 'PRO', used: [46, 42], reset: [85, 5040], seen: [[12, 15, 19, 22, 28, 31, 39, 46], [31, 32, 33, 34, 36, 37, 40, 42]], sums: [[693400, 1.74, 5], [17589500, 41.67, 130]] },
    };
    const PAGES = [['Quota', '额度'], ['Token', 'Token'], ['API value', 'API 等效']], CHARTS = [['Bars', '进度条'], ['Rings', '圆环'], ['Dots', '点阵'], ['Ticks', '刻度'], ['This run', '本次运行 · 实测']];
    const fresh = () => ({ passed: 0, on: Object.keys(TOOLS), seen: {}, sums: {}, all: ALL, used: Object.fromEntries(Object.entries(TOOLS).map(([id, t]) => [id, t.used])), reset: Object.fromEntries(Object.entries(TOOLS).map(([id, t]) => [id, t.reset])) });
    let now = fresh(), page = 0, chart = 3, left = 0, clock = false, busy = false; // left: 0 shows what is used, 1 what is left, and in between on the way
    const seen = (id) => now.seen[id] || TOOLS[id].seen, sums = (id) => now.sums[id] || TOOLS[id].sums;
    const limit = (id, i) => { let used = now.used[id][i], rest = now.reset[id][i] - now.passed; if (rest <= 0) { used = 0; rest += [300, 10080][i]; } return { used, rest, high: used >= WARN, shown: used + (100 - 2 * used) * left }; };
    const short = (m) => (m < 60 ? say(`${m}m`, `${m}分`) : m < 1440 ? say(`${Math.floor(m / 60)}h`, `${Math.floor(m / 60)}时`) + (m % 60 ? say(`${m % 60}m`, `${m % 60}分`) : '') : say(`${Math.floor(m / 1440)}d`, `${Math.floor(m / 1440)}天`) + (Math.floor(m / 60) % 24 ? say(`${Math.floor(m / 60) % 24}h`, `${Math.floor(m / 60) % 24}时`) : ''));
    const time = (m, date) => { const t = new Date(START + m * 6e4 + 288e5).toISOString(); return (date ? `${t.slice(5, 7)}/${t.slice(8, 10)} ` : '') + t.slice(11, 16); };
    const until = (l) => { const m = Math.ceil(l.rest); if (!clock) return say(`Resets in ${short(m)}`, `${short(m)}后重置`); const at = time(now.passed + m, true); return say(`Resets at ${at}`, `${at} 重置`); };
    const tokens = (n) => { const [base, units] = zh() ? [1e4, ['', '万', '亿']] : [1e3, ['', 'K', 'M', 'B']]; let k = 0; while (k < units.length - 1 && n >= base ** (k + 1)) k++; return `${+(n / base ** k).toFixed(2)}${units[k]}`; };
    const word = () => (left > 0.5 ? say('Left', '剩余') : say('Used', '已用')), tint = (id, l) => (l.high ? '#ffc959' : TOOLS[id].color);

    // ---- Signs and charts
    const sign = (d, size, more = '') => `<svg viewBox="0 0 16 16" width="${size}" height="${size}" ${more} aria-hidden="true">${d}</svg>`, pen = (w) => `fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
    const BARS = '<g fill="currentColor"><rect x=".6" y="8.2" width="4.2" height="6.4" rx="1.1"/><rect x="5.9" y="5" width="4.2" height="9.6" rx="1.1"/><rect x="11.2" y="2" width="4.2" height="12.6" rx="1.1"/></g>';
    const SIGNS = {
        bars: sign(BARS, 14), again: sign('<path d="M13 8.6A5.1 5.1 0 1 1 8 3.4h2.4M8.4 1.2l2.3 2.2-2.3 2.2"/>', 14, pen(1.5)), up: sign('<path d="M3 10.4 8 5.4l5 5"/>', 13, pen(1.9)), more: sign('<path d="m5.8 2.8 5 5.2-5 5.2"/>', 10, pen(2.1)), out: sign('<path d="M3.6 12.4 12.2 3.8M5.4 3.4h7.2v7.2"/>', 10, pen(2.3)),
        power: '<svg viewBox="0 0 27 13" width="27" height="13" aria-hidden="true"><rect x=".6" y=".6" width="22.8" height="11.8" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".5"/><rect x="2.4" y="2.4" width="15" height="8.2" rx="2" fill="currentColor"/><path d="M25 4.4v4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></svg>',
        count: sign('<path d="M8 2.2A5.9 5.9 0 1 1 3 4.9M8 8 4.6 4.4M8 2.2v1.6"/>', 14, pen(1.6)), hour: sign('<circle cx="8" cy="8" r="6"/><path d="M8 4.4V8l2.4 1.5"/>', 14, pen(1.5)), alarm: '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M8 1.4 15.2 14H.8Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 5.8v4M8 12v.1" stroke="#000" stroke-width="1.7" stroke-linecap="round"/></svg>',
    };
    const KINDS = [sign('<rect x="1.4" y="3" width="13.2" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M1.4 5a2 2 0 0 1 2-2H8v10H3.4a2 2 0 0 1-2-2Z" fill="currentColor"/>', 16), sign('<circle cx="8" cy="8" r="6.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="1.5 1.48"/>', 16), sign(`<g fill="currentColor">${[0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => `<rect x="${1.6 + x * 4.6}" y="${1.6 + y * 4.6}" width="3.7" height="3.7" rx=".7"/>`)).join('')}</g>`, 16), sign(BARS, 16), sign('<path d="M1.8 2v11.8h12.6M3.8 10.4l3-3.6 2.8 1.8 3.8-4.4"/>', 16, pen(1.4))];
    let count = 0;
    const gauge = (kind, value, color, seen, w, h = 42) => {
        const k = clamp(value / 100), track = 'rgba(255,255,255,.16)', svg = (body, sw = w, sh = h) => `<svg viewBox="0 0 ${sw} ${sh}" width="${sw}" height="${sh}" aria-hidden="true">${body}</svg>`;
        if (kind === 0) return svg(`<rect y="${h / 2 - 5}" width="${w}" height="10" rx="5" fill="${track}"/><svg width="${w * k}" height="${h}"><rect y="${h / 2 - 5}" width="${w}" height="10" rx="5" fill="${color}"/></svg>`);
        if (kind === 1) { const r = Math.min(w, h) / 2 - 3, c = 2 * Math.PI * r, ring = (s, more = '') => `<circle cx="${w / 2}" cy="${h / 2}" r="${r}" fill="none" stroke="${s}" stroke-width="4"${more}/>`; return svg(ring(track) + (k ? ring(color, ` stroke-linecap="round" stroke-dasharray="${k * c} ${c}" transform="rotate(-90 ${w / 2} ${h / 2})"`) : '')); }
        if (kind < 4) {
            const [cols, rows] = kind === 2 ? [20, 5] : [28, 1], dx = w / cols, dy = kind === 2 ? Math.min(dx, h / rows) : h * 0.61, from = (h - rows * dy) / 2;
            return svg(Array.from({ length: cols * rows }, (_, i) => {
                const cell = (fill, a = 1) => `<rect x="${(Math.floor(i / rows) * dx + 0.75).toFixed(2)}" y="${(from + (rows - 1 - (i % rows)) * dy + 0.75).toFixed(2)}" width="${(dx - 1.5).toFixed(2)}" height="${(dy - 1.5).toFixed(2)}" rx="${kind === 2 ? 1.1 : Math.min(1.8, dx / 2 - 0.75).toFixed(2)}" fill="${fill}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ''}/>`, part = clamp(k * cols * rows - i);
                return cell(track) + (part ? cell(color, part) : '');
            }).join(''));
        }
        const at = seen.map((v, i) => [3 + ((w - 6) * i) / (seen.length - 1), 3 + (h - 6) * (1 - (v + (100 - 2 * v) * left) / 100)]), line = at.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L'), id = `seen${count++ % 8}`;
        return svg(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".38"/><stop offset="1" stop-color="${color}" stop-opacity=".03"/></linearGradient><path d="M${line}V${h}H3Z" fill="url(#${id})"/><path d="M${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${at[at.length - 1][0]}" cy="${at[at.length - 1][1]}" r="3" fill="${color}"/>`);
    };
    const icon = (id, size) => `<img src="images/meter/${id}.svg" width="${size}" height="${size}" alt="">`;

    // ---- Its parts: a surface that is cut to the outline, and three faces that already have their final size while the outline still moves
    const el = Object.assign(document.createElement('section'), { className: 'notch' });
    el.innerHTML = '<div class="skin"><button type="button" class="press"></button><div class="face idle" aria-hidden="true"></div><div class="face hover" aria-hidden="true"></div><div class="face open"></div><i class="line"></i><i class="camera"></i></div>';
    const skin = el.firstChild, press = skin.querySelector('.press'), faces = Object.fromEntries(['idle', 'hover', 'open'].map((name) => [name, skin.querySelector(`.${name}`)]));
    const menu = Object.assign(document.createElement('div'), { className: 'menu', innerHTML: '<p></p><p></p>' }); // what else is at the top of a Mac's screen
    menu.setAttribute('aria-hidden', 'true');
    const [CUT, BAND] = [185, 32];
    let high = 252, wide = 596; // of the opened panel on a phone
    const outline = (phase, n = now.on.length) => {
        const none = phase === 'gone' || phase === 'bare' || (phase === 'idle' && !n), solo = n === 1, h = phase === 'gone' ? 0 : BAND;
        if (small.matches) { // a small page is a small screen, so its notch has only room for the camera
            if (none) return { w: 84, h: Math.min(h, 27), x: 0, lip: 5, r: 10 };
            return phase === 'open' ? { w: narrow.matches ? wide : 596, h: narrow.matches ? high : 252, x: 0, lip: 10, r: 25 } : phase === 'hover' ? { w: 372, h: 40, x: 0, lip: 6, r: 14 } : { w: solo ? 101 : 138, h, x: solo ? -18.5 : 0, lip: 6, r: 12 };
        }
        if (none) return { w: CUT + 12, h, x: 0, lip: 6, r: 12 };
        return phase === 'open' ? { w: 596, h: 252, x: 0, lip: 12, r: 27 } : phase === 'hover' ? { w: CUT + 330, h: BAND + 6, x: 0, lip: 6, r: 12 } : { w: CUT + (solo ? 48 : 80), h, x: solo ? -16 : 0, lip: 6, r: 12 };
    };
    const wing = (id, side) => {
        const l = limit(id, 0), color = tint(id, l), info = `<span class="info"><span>${say('5h', '5 小时')} <b style="color:${color}">${word()} ${Math.round(l.shown)}%</b></span><span>${until(l)}</span></span>`;
        return [`<span class="wing ${side}"><span class="dial">${gauge(1, l.shown, color, [], 34, 34)}${icon(id, 13)}</span></span>`, `<span class="wing ${side}">${side === 'left' ? info : ''}<span class="dial">${icon(id, 18)}</span>${side === 'left' ? '' : info}</span>`];
    };
    const chip = (act, body, on, label = '') => `<button type="button" class="chip${on ? ' on' : ''}${/^<svg/.test(body) && !/[^>]$/.test(body) ? ' sign' : ''}" data-act="${act}"${on === undefined ? '' : ` aria-pressed="${!!on}"`}${label ? ` aria-label="${label}" title="${label}"` : ''}>${body}</button>`;
    const cells = (id) => {
        const w = narrow.matches ? (wide - (innerWidth < 360 ? 36 : 48) - 15) / 2 : ((596 - (small.matches ? 64 : 68) - 39) / 2 - 15) / 2;
        if (page) return sums(id).map(([t, usd, n], i) => `<div class="sum"><span>${[say('Today', '今天'), say('This month', '本月')][i]}${page === 1 ? ' · Token' : ''}</span><b style="color:${TOOLS[id].color}">${page === 1 ? tokens(t) : `$${usd.toFixed(2)}`}</b><span>${say(`${n} records`, `${n} 条记录`)}</span></div>`).join('');
        return [0, 1].map((i) => { const l = limit(id, i), color = tint(id, l); return `<div class="quota"><p><span>${[say('5h', '5 小时'), say('Weekly', '每周')][i]}</span><b style="color:${color}">${l.high ? SIGNS.alarm : ''}${Math.round(l.shown)}%</b></p><div class="gauge">${gauge(chart, l.shown, color, seen(id)[i], w, narrow.matches && innerHeight < 640 ? 28 : 42)}</div><span>${until(l)}</span></div>`; }).join('');
    };
    let stale = true;
    const paint = () => { wings(); if (phase() === 'open') panel(); else stale = true; }; // everything it says, for this moment and this language
    const wings = () => {
        const ids = now.on, both = ids.map((id, i) => wing(id, i ? 'right' : 'left'));
        el.classList.toggle('solo', ids.length === 1);
        faces.idle.innerHTML = both.map((w) => w[0]).join('');
        faces.hover.innerHTML = both.map((w) => w[1]).join('') + (ids.length === 1 ? `<span class="wing right"><span class="info"><span>${TOOLS[ids[0]].name} · ${say('today', '今日')}</span><b style="color:${TOOLS[ids[0]].color}">${tokens(sums(ids[0])[0][0])} Token</b></span></span>` : '');
        menu.firstChild.innerHTML = [say('Terminal', '终端'), 'Shell', say('Edit', '编辑'), say('View', '显示'), say('Window', '窗口'), say('Help', '帮助')].map((w) => `<span>${w}</span>`).join('');
        menu.lastChild.innerHTML = `<span>${time(now.passed)}</span>${SIGNS.power}`;
        press.setAttribute('aria-label', `${say('Expand Argus AI Usage', '展开 Argus AI Usage')}. ${ids.map((id) => { const l = limit(id, 0); return `${TOOLS[id].name} ${word()} ${Math.round(l.shown)}%, ${until(l)}`; }).join('. ')}`);
        el.setAttribute('aria-label', say('Argus AI Usage in the notch, with sample data', '刘海里的 Argus AI Usage，示例数据'));
    };
    const panel = () => {
        stale = false;
        const tools = Object.keys(TOOLS), tight = narrow.matches, scan = busy ? `<span>${say('Syncing…', '正在同步…')}</span>` : `<span class="scan"><i></i><span>${say('<em>Scanned </em>', '')}${time(now.passed)}${say('', '<em> 扫描</em>')}</span></span>`;
        const focus = faces.open.contains(document.activeElement) && document.activeElement.dataset.act;
        faces.open.innerHTML = `<header><button type="button" data-act="close" class="name" title="${say('Collapse notch', '收起')}">${SIGNS.bars}Argus AI Usage</button>${chip('sync', SIGNS.again, undefined, say('Sync now', '立即同步'))}${chip('close', SIGNS.up, undefined, say('Collapse · Esc', '收起 · Esc'))}</header>
            <div class="row">${PAGES.map((p, i) => chip(`page${i}`, say(...p), i === page)).join('')}<i></i>${page ? `<span>${tight ? say('Today', '今日共') : say('All tools today', '今日全部平台')}&ensp;${page === 1 ? `${tokens(now.all[0])}${tight ? '' : ' Token'}` : `$${now.all[1].toFixed(2)}`}</span>` : chip('used', say('Used', '已用'), left < 0.5) + chip('left', say('Left', '剩余'), left >= 0.5) + chip('clock', clock ? SIGNS.hour : SIGNS.count, undefined, clock ? say('Show countdown', '显示重置倒计时') : say('Show reset time', '显示重置时刻'))}</div>
            <div class="tools">${tools.map((id) => `<div class="tool"><h3>${icon(id, 19)}${TOOLS[id].name}${page ? '' : `<em style="color:${TOOLS[id].color};background:${TOOLS[id].color}29">${TOOLS[id].plan}</em><small>${time(now.passed)}</small>`}</h3><div class="cells">${cells(id)}</div></div>`).join('')}</div>
            <div class="row foot">${page ? `<span>${page === 1 ? say('Deduplicated', '按请求去重') + (tight ? '' : say(' · incl. cache', ' · 含缓存 Token')) : say('At API rates', '按 API 单价折算') + (tight ? '' : say(' · priced usage only', ' · 仅计已定价用量'))}</span>` : KINDS.map((k, i) => chip(`chart${i}`, k, i === chart, say(...(i === 4 ? ['History', '实测曲线'] : CHARTS[i])))).join('') + `<span class="kind">${say(...CHARTS[chart])}</span>`}<i></i>${scan}${chip('window', `${say('Dashboard', '主窗口')}${SIGNS.out}`)}</div>`;
        if (focus) faces.open.querySelector(`[data-act="${focus}"]`)?.focus({ preventScroll: true });
    };

    // ---- How it moves: the outline and its size on critically damped springs (a prompt start, a long quiet settle), the faces fade over each other
    const PARTS = ['w', 'h', 'x', 'lip', 'r', 'k'];
    let own = { phase: 'bare', ks: {} }, user = null, face = null, at = null, goal = null, speed = {}, rate = 1, last = 0, ticking = 0;
    const phase = () => user ?? own.phase;
    const cut = ({ w, h, x, lip, r }) => { // the lip meets the edge of the screen, the lower corners get softer when it opens
        const c = 310 + x, [a, b] = [c - w / 2, c + w / 2], q = Math.min(r, h / 2), n = (...v) => v.map((u) => u.toFixed(2)).join(' ');
        if (h < 0.5) return 'M0 0Z';
        return `M${n(a, 0)}H${n(b)}Q${n(b - lip, 0, b - lip, lip)}V${n(h - q)}Q${n(b - lip, h, b - lip - q, h)}H${n(a + lip + q)}Q${n(a + lip, h, a + lip, h - q)}V${n(lip)}Q${n(a + lip, 0, a, 0)}Z`;
    };
    const place = () => { skin.style.clipPath = `path('${cut(at)}')`; skin.style.transform = `scale(${at.k.toFixed(4)})`; skin.style.setProperty('--low', `${at.h.toFixed(1)}px`); };
    const tick = (t) => {
        const dt = clamp((t - last) / 1000, 0.001, 0.2); // the springs are solved exactly, so it arrives in time on a slow device as well
        let moving = false;
        last = t;
        for (const p of PARTS) {
            const v = speed[p] || 0, off = at[p] - goal[p], c = v + rate * off, e = Math.exp(-rate * dt);
            at[p] = goal[p] + (off + c * dt) * e; speed[p] = (c - rate * (off + c * dt)) * e;
            if (Math.abs(at[p] - goal[p]) > (p === 'k' ? 0.0005 : 0.05) || Math.abs(speed[p]) > (p === 'k' ? 0.005 : 0.5)) moving = true;
        }
        if (!moving) { at = { ...goal }; speed = {}; }
        place();
        ticking = moving ? requestAnimationFrame(tick) : 0;
    };
    const heard = new Set();
    const go = (sudden) => {
        const to = phase();
        if (to === 'open' && stale) panel();
        const show = to === 'open' || to === 'hover' ? to : to === 'idle' && now.on.length ? 'idle' : null;
        goal = { ...outline(to), k: own.ks[to] ?? 1 };
        if (!at || sudden || calm.matches) { at = { ...goal }; speed = {}; place(); }
        else { rate = (2 * Math.PI) / (to === 'open' ? 0.46 : to === 'hover' ? 0.34 : 0.36) / (goal.k === at.k ? 1 : 1.35); if (!ticking) { last = performance.now(); ticking = requestAnimationFrame(tick); } }
        if (show !== face) { Object.entries(faces).forEach(([name, f]) => { f.classList.toggle('now', name === show); f.classList.toggle('from', name === show && face === 'open'); }); face = show; }
        el.dataset.phase = to; el.classList.toggle('off', !show); el.classList.toggle('wide', to === 'hover' || to === 'open' || goal.k > 1.4); // wide: over the words of the menu bar
        press.hidden = to === 'open' || !show; press.setAttribute('aria-expanded', to === 'open');
        faces.open.inert = to !== 'open';
        heard.forEach((fn) => fn(to));
    };
    const ask = (to) => { if (user === to) return; user = to; go(); };
    const size = () => { panel(); wide = Math.min(430, innerWidth - 16); el.style.setProperty('--wide', `${narrow.matches ? wide : 596}px`); if (narrow.matches) { faces.open.style.height = 'auto'; high = faces.open.offsetHeight; faces.open.style.height = ''; } };

    // ---- Whoever is there: the mouse opens the strip after a moment, a click the panel; a finger goes straight to the panel
    let wait = 0;
    const later = (ms, fn) => { clearTimeout(wait); wait = setTimeout(fn, ms); };
    skin.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && phase() !== 'open') later(75, () => { if (phase() === 'idle') ask('hover'); }); });
    skin.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') later(150, () => { if (user === 'hover') ask(null); }); });
    press.addEventListener('click', (e) => { clearTimeout(wait); ask('open'); if (!e.detail) faces.open.querySelector('.chip')?.focus({ preventScroll: true }); });
    const close = () => { clearTimeout(wait); const inside = faces.open.contains(document.activeElement); ask(own.phase === 'open' ? 'idle' : null); if (inside) press.focus({ preventScroll: true }); };
    const slide = (to) => { if (calm.matches) { left = to; paint(); return; } const from = left, start = performance.now(); const step = (t) => { const k = clamp((t - start) / 360); left = from + (to - from) * (1 - (1 - k) ** 3); paint(); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const turn = (to) => { to = clamp(to, 0, 2); if (to === page) return; const way = to > page ? 1 : -1; page = to; paint(); faces.open.querySelectorAll('.cells').forEach((c) => c.style.setProperty('--from', `${way * 12}px`)); faces.open.classList.remove('turned'); void faces.open.offsetWidth; faces.open.classList.add('turned'); };
    const draw = (to) => { chart = to; paint(); faces.open.classList.remove('drawn'); void faces.open.offsetWidth; faces.open.classList.add('drawn'); };
    const does = {
        close, sync: () => { if (busy) return; busy = true; paint(); setTimeout(() => { busy = false; paint(); }, 900); }, used: () => left && slide(0), left: () => left < 1 && slide(1), clock: () => { clock = !clock; paint(); },
        window: () => { close(); heard.forEach((fn) => fn('window')); }, ...Object.fromEntries(PAGES.map((_, i) => [`page${i}`, () => turn(i)])), ...Object.fromEntries(CHARTS.map((_, i) => [`chart${i}`, () => i !== chart && draw(i)])),
    };
    faces.open.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) { does[b.dataset.act](); touched = true; } });
    let touched = false, drag = null;
    faces.open.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; });
    faces.open.addEventListener('pointerup', (e) => { if (!drag) return; const [x, y] = [e.clientX - drag[0], e.clientY - drag[1]]; drag = null; if (Math.abs(x) > 38 && Math.abs(x) > 1.5 * Math.abs(y)) turn(page + (x > 0 ? -1 : 1)); });
    faces.open.addEventListener('pointercancel', () => { drag = null; });
    addEventListener('pointerdown', (e) => { if (phase() === 'open' && (user === 'open' || touched) && !el.contains(e.target)) close(); });
    addEventListener('keydown', (e) => {
        if (phase() !== 'open' || e.ctrlKey || e.metaKey || e.altKey || /^(input|select|textarea)$/i.test(e.target.tagName) || e.target.closest?.('[role="slider"]')) return;
        if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); turn(page + (e.key === 'ArrowRight' ? 1 : -1)); } else if (e.key.toLowerCase() === 'c' && !page) draw((chart + 1) % CHARTS.length);
    });

    // ---- What the story uses
    const measure = () => { paint(); size(); go(true); };
    return {
        el, small, outline, limit: (id) => limit(id, 0),
        hang: (after) => { const pinned = Object.assign(document.createElement('div'), { className: 'pinned' }); pinned.append(menu, el); after.after(pinned); measure(); }, // .pinned: a finger that begins on it moves the page (transition.css)
        measure,
        pose: (to, { ks = {}, sudden, keep } = {}) => { // keep: the same scene goes on, so what the reader has opened stays open
            if (!keep) { clearTimeout(wait); user = null; touched = false; }
            own = { phase: to, ks };
            if (user === to) user = null;
            go(sudden);
        },
        set: (what) => { const n = now.on.length; now = { ...now, ...what }; paint(); if (n !== now.on.length) go(); },
        reset: () => { const n = now.on.length; now = fresh(); paint(); if (n !== now.on.length) go(); },
        pulse: () => { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); },
        hear: (fn) => heard.add(fn),
    };
})();
