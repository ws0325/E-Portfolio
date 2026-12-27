// The notch of Argus AI Usage, live in the page: rebuilt after the app's own drawing code (mac/Island*.swift, version 1.8.0), with its sizes, colours, words
// and motion and the quotas of its README. It hangs from the top of the page as from the edge of a Mac's screen. On upright phones that edge lies below the bar and the
// menu bar of the Mac is drawn with it, so nobody takes this for an app on a phone. The story says what it does (argus.js), but whoever points at it, clicks it or uses
// the keys is heard first. argus.css has the looks. The signs are from Lucide (argus-app/THIRD_PARTY.md), in place of those of the system.
window.wsNotch = (() => {
    const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 860px) and (orientation: portrait), (max-height: 520px) and (orientation: landscape)'), narrow = matchMedia('(max-width: 619px) and (orientation: portrait)'), low = matchMedia('(max-height: 600px)');
    const zh = () => root.lang.startsWith('zh'), say = (en, cn) => (zh() ? cn : en), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

    // ---- What it shows: 26 December 2026, 11:33, as in the main window (argus-app/demo.js). used: per cent of the five hours and of the week,
    // reset: minutes until they begin again, seen: what was measured every five minutes, sums: today, this week and this month (tokens, dollars)
    const START = Date.parse('2026-12-26T11:33:00+08:00'), ALL = [1642100, 2.97];
    const TOOLS = {
        codex: { name: 'Codex', plan: 'Plus', full: 0.82, used: [86, 21], reset: [144, 3300], seen: [[42, 45, 53, 60, 67, 72, 79, 86], [8, 8, 10, 13, 15, 19, 19, 21]], sums: [[688700, 0.86], [4701900, 7.09], [16450700, 23.72]] },
        claude: { name: 'Claude', plan: 'Pro', full: 0.92, used: [46, 42], reset: [85, 5040], seen: [[12, 15, 19, 22, 28, 31, 39, 46], [31, 32, 33, 34, 36, 37, 40, 42]], sums: [[693400, 1.74], [5258400, 12.53], [17589500, 41.67]] },
        gemini: { name: 'Gemini', plan: 'AI Pro', full: 0.98, used: [26, 54], reset: [225, 7560], seen: [[9, 11, 13, 16, 18, 21, 24, 26], [49, 50, 50, 51, 52, 53, 53, 54]] },
        zcode: { name: 'ZCode', full: 0.98, sums: [[260000, 0.37], [2931400, 4.11], [9539000, 13.43]] },
    };
    const WINGS = ['codex', 'claude'], LIMITS = ['codex', 'claude', 'gemini'], SPENT = ['codex', 'claude', 'zcode'];
    const PAGES = [['Quota', '额度'], ['Usage & cost', '用量与费用'], ['Live Sessions', '实时会话']], SHORT = [PAGES[0], ['Usage', '用量'], ['Live', '实时']], CHARTS = [['Bars', '进度条'], ['Rings', '圆环'], ['Dots', '点阵'], ['Ticks', '刻度'], ['History', '实测曲线']];
    const STATES = { thinking: ['Thinking', '思考中', '#ccc4ff'], streaming: ['Streaming', '生成中', '#b0d6ff'], completed: ['Completed', '已完成', '#66e6b5'] };
    const pick = (what) => Object.fromEntries(LIMITS.map((id) => [id, TOOLS[id][what]]));
    const fresh = () => ({ passed: 0, sums: {}, all: ALL, used: pick('used'), reset: pick('reset'), seen: pick('seen'), sessions: [] });
    let now = fresh(), page = 0, chart = 3, left = 0, clock = false, busy = false, fixed = false; // left: 0 shows what is used, 1 what is left, and in between on the way
    const sums = (id) => now.sums[id] || TOOLS[id].sums, session = (id) => now.sessions.find((s) => s.tool === id), runs = (s) => s && s.state !== 'completed';
    const limit = (id, i) => { let used = now.used[id][i], rest = now.reset[id][i] - now.passed; if (rest <= 0) { used = 0; rest += [300, 10080][i]; } return { used, rest, color: used >= 85 ? '#ef4444' : used >= 65 ? '#f59e0b' : '#22c55e', shown: used + (100 - 2 * used) * left }; };
    const short = (m) => (m < 60 ? say(`${m}m`, `${m}分`) : m < 1440 ? say(`${Math.floor(m / 60)}h`, `${Math.floor(m / 60)}时`) + (m % 60 ? say(`${m % 60}m`, `${m % 60}分`) : '') : say(`${Math.floor(m / 1440)}d`, `${Math.floor(m / 1440)}天`) + (Math.floor(m / 60) % 24 ? say(`${Math.floor(m / 60) % 24}h`, `${Math.floor(m / 60) % 24}时`) : ''));
    const time = (m, date) => { const t = new Date(START + m * 6e4 + 288e5).toISOString(); return (date ? `${t.slice(5, 7)}/${t.slice(8, 10)} ` : '') + t.slice(11, 16); };
    const until = (l) => { const m = Math.ceil(l.rest); if (!clock) return say(`Resets in ${short(m)}`, `${short(m)}后重置`); const at = time(now.passed + m, true); return say(`Resets at ${at}`, `${at} 重置`); };
    const tokens = (n) => { const [base, units] = zh() ? [1e4, ['', '万', '亿']] : [1e3, ['', 'K', 'M', 'B']]; let k = 0; while (k < units.length - 1 && n >= base ** (k + 1)) k++; return k ? `${+(n / base ** k).toFixed(narrow.matches ? 1 : 2)}${units[k]}` : n.toLocaleString('en'); };
    const word = () => (left > 0.5 ? say('Left', '剩余') : say('Used', '已用')), per = (l) => `${Math.round(l.shown)}%`;
    const state = (s) => say(...STATES[s.state]), headline = (s) => (s.state === 'streaming' && s.rate ? `${s.rate} tok/s` : state(s));
    const lasted = (s) => { const t = Math.floor(s.since + (runs(s) && s.at ? (performance.now() - s.at) / 1000 : 0)); return [t / 60, t % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':'); };

    // ---- Signs and charts
    const sign = (d, size, pen = 2.2) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${pen}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const flat = (d, size, more = '') => `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="currentColor" ${more} aria-hidden="true">${d}</svg>`;
    const BARS = '<rect x=".6" y="8.2" width="4.2" height="6.4" rx="1.1"/><rect x="5.9" y="5" width="4.2" height="9.6" rx="1.1"/><rect x="11.2" y="2" width="4.2" height="12.6" rx="1.1"/>';
    const PIN = 'M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z';
    const SIGNS = {
        bars: flat(BARS, 14, 'class="own"'), again: sign('<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5"/>', 13.5), up: sign('<path d="m5 15 7-7 7 7"/>', 14, 2.6), more: sign('<path d="m9 18 6-6-6-6"/>', 12, 2.8), out: sign('<path d="M7 7h10v10M7 17 17 7"/>', 11, 2.8),
        power: '<svg viewBox="0 0 27 13" width="27" height="13" aria-hidden="true"><rect x=".6" y=".6" width="22.8" height="11.8" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".5"/><rect x="2.4" y="2.4" width="15" height="8.2" rx="2" fill="currentColor"/><path d="M25 4.4v4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></svg>',
        count: sign('<path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/>', 14), hour: sign('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.4 2"/>', 14), alarm: flat('<path d="M8 1.4 15.2 14H.8Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 5.8v4M8 12v.1" stroke="#0a0808" stroke-width="1.7" stroke-linecap="round"/>', 11),
        speed: sign('<path d="m12 14 4-4M3.34 19a10 10 0 1 1 17.32 0"/>', 12.5, 2.3), tick: sign('<path d="M20 6 9 17l-5-5"/>', 11, 4),
        gear: sign('<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>', 14, 2),
    };
    const KINDS = [flat('<rect x="1.4" y="3" width="13.2" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M1.4 5a2 2 0 0 1 2-2H8v10H3.4a2 2 0 0 1-2-2Z"/>', 15), flat('<circle cx="8" cy="8" r="6.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="1.5 1.48"/>', 15), flat([0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => `<rect x="${1.6 + x * 4.6}" y="${1.6 + y * 4.6}" width="3.7" height="3.7" rx=".7"/>`)).join(''), 15), flat(BARS, 14), flat('<path d="M1.8 2v11.8h12.6M3.8 10.4l3-3.6 2.8 1.8 3.8-4.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>', 15)];
    const TRACK = 'rgba(255,255,255,.16)';
    const ring = (value, color, size, line) => { const r = (size - line) / 2, c = 2 * Math.PI * r, k = clamp(value / 100), arc = (s, more = '') => `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${s}" stroke-width="${line}"${more}/>`; return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">${arc(TRACK)}${k ? arc(color, ` stroke-linecap="round" stroke-dasharray="${k * c} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"`) : ''}</svg>`; };
    let count = 0;
    const gauge = (value, color, seen, w, h = 20) => {
        const k = clamp(value / 100), svg = (body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;
        if (chart === 0) return svg(`<rect y="${h / 2 - 4}" width="${w}" height="8" rx="4" fill="${TRACK}"/><svg width="${w * k}" height="${h}"><rect y="${h / 2 - 4}" width="${w}" height="8" rx="4" fill="${color}"/></svg>`);
        if (chart === 1) return ring(value, color, 36, 4);
        if (chart < 4) {
            const cols = Math.max(25, Math.floor(w / 4)), rows = chart === 2 ? 4 : 1, dx = w / cols, dy = chart === 2 ? Math.min(dx, h / rows) : h, from = (h - rows * dy) / 2;
            return svg(Array.from({ length: cols * rows }, (_, i) => {
                const cell = (fill, a = 1) => `<rect x="${(Math.floor(i / rows) * dx + 0.75).toFixed(2)}" y="${(from + (rows - 1 - (i % rows)) * dy + 0.75).toFixed(2)}" width="${(dx - 1.5).toFixed(2)}" height="${(dy - 1.5).toFixed(2)}" rx="1.1" fill="${fill}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ''}/>`, part = clamp(k * cols * rows - i);
                return cell(TRACK) + (part ? cell(color, part) : '');
            }).join(''));
        }
        const at = seen.map((v, i) => [4 + ((w - 8) * i) / (seen.length - 1), 3 + (h - 6) * (1 - (v + (100 - 2 * v) * left) / 100)]), line = at.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L'), id = `seen${count++ % 8}`;
        return svg(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".38"/><stop offset="1" stop-color="${color}" stop-opacity=".03"/></linearGradient><path d="M${line}V${h}H4Z" fill="url(#${id})"/><path d="M${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${at[at.length - 1][0]}" cy="${at[at.length - 1][1]}" r="3" fill="${color}"/>`);
    };
    const icon = (id, size) => { const s = +(size * TOOLS[id].full).toFixed(2); return `<span class="logo" style="width:${size}px;height:${size}px"><img src="images/meter/${id}.svg" width="${s}" height="${s}" alt=""></span>`; };
    const dot = (s) => (s.state === 'completed' ? `<i class="light done">${SIGNS.tick}</i>` : `<i class="light ${s.state}"></i>`);

    // ---- Its parts: a surface that is cut to the outline, and three faces that already have their final size while the outline still moves
    const el = Object.assign(document.createElement('section'), { className: 'notch' });
    el.innerHTML = '<div class="skin"><button type="button" class="press"></button><div class="face idle" aria-hidden="true"></div><div class="face hover" aria-hidden="true"></div><div class="face open"></div><i class="camera"></i></div>';
    const skin = el.firstChild, press = skin.querySelector('.press'), faces = Object.fromEntries(['idle', 'hover', 'open'].map((name) => [name, skin.querySelector(`.${name}`)]));
    const menu = Object.assign(document.createElement('div'), { className: 'menu', innerHTML: '<p></p><p></p>' }); // what else is at the top of a Mac's screen
    menu.setAttribute('aria-hidden', 'true');
    const [CUT, BAND, HALF] = [185, 32, 340];
    const rows = () => (narrow.matches && low.matches ? LIMITS.slice(0, 2) : LIMITS); // on a short phone there is room for two accounts
    let high = 304, wide = 640; // of the opened panel on a phone
    const outline = (phase) => {
        const none = phase === 'gone' || phase === 'bare', cut = small.matches ? 40 : CUT; // a small page is a small screen, so its notch has only room for the camera
        if (none) return { w: small.matches ? 84 : CUT + 12, h: phase === 'gone' ? 0 : small.matches ? 27 : BAND, lip: small.matches ? 5 : 6, r: small.matches ? 10 : 12 };
        if (phase === 'open') return { w: narrow.matches ? wide : 640, h: narrow.matches ? high : 304, lip: 12, r: 24 };
        return phase === 'hover' ? { w: small.matches ? 372 : CUT + 368, h: BAND + 8, lip: 6, r: 12 } : { w: cut + (small.matches && !now.sessions.length ? 168 : 240), h: BAND + 4, lip: 6, r: 12 };
    };
    const wing = (id, side) => {
        const l = limit(id, 0), s = session(id), row = (...parts) => `<span>${(side === 'left' ? parts.reverse() : parts).join('')}</span>`;
        const says = (peek) => (s ? row(dot(s), `<b${/\d/.test(headline(s)) ? '' : ' class="word"'}${runs(s) ? '' : ' style="color:#66e6b5"'}>${headline(s)}${peek && !runs(s) && s.rate ? ` · ${s.rate} tok/s` : ''}</b>`) : row(`<b style="color:${l.color}">${peek ? `${word()} ` : ''}${per(l)}</b>`));
        const mark = `<span class="dial">${ring(l.shown, l.color, 24, 2)}${icon(id, 12.5)}</span>`, both = (info) => `<span class="wing ${side}">${side === 'left' ? info + mark : mark + info}</span>`;
        return [both(`<span class="info">${says(false)}</span>`), both(`<span class="info">${says(true)}<small>${s ? `${per(l)} · ` : small.matches ? '' : `${say('5h', '5 小时')} · `}${until(l)}</small></span>`)];
    };
    const chip = (act, body, on, label = '') => `<button type="button" class="chip${on ? ' on' : ''}${/^<svg/.test(body) && !/[^>]$/.test(body) ? ' sign' : ''}" data-act="${act}"${on === undefined ? '' : ` aria-pressed="${!!on}"`}${label ? ` aria-label="${label}" title="${label}"` : ''}>${body}</button>`;
    let stale = true;
    const paint = () => { wings(); if (phase() === 'open') panel(); else stale = true; }; // everything it says, for this moment and this language
    const wings = () => {
        const both = WINGS.map((id, i) => wing(id, i ? 'right' : 'left'));
        faces.idle.innerHTML = both.map((w) => w[0]).join('');
        faces.hover.innerHTML = both.map((w) => w[1]).join('');
        menu.firstChild.innerHTML = [say('Terminal', '终端'), 'Shell', say('Edit', '编辑'), say('View', '显示'), say('Window', '窗口'), say('Help', '帮助')].map((w) => `<span>${w}</span>`).join('');
        menu.lastChild.innerHTML = `${SIGNS.power}<span>${time(now.passed)}</span>`;
        press.setAttribute('aria-label', `${say('Expand Argus AI Usage', '展开 Argus AI Usage 灵动岛')}. ${WINGS.map((id) => { const l = limit(id, 0), s = session(id); return `${TOOLS[id].name} ${s ? state(s) : `${word()} ${per(l)}, ${until(l)}`}`; }).join('. ')}`);
        el.setAttribute('aria-label', say('Argus AI Usage in the notch, with sample data', '刘海里的 Argus AI Usage，示例数据'));
    };

    // The three pages of the panel: one row for every account, one for every tool that was used, one for every session
    const quota = () => {
        const w = narrow.matches ? Math.floor((wide - (innerWidth < 380 ? 32 : 40) - 20 - 16) / 2) - 46 : 112; // the number stands beside it
        return rows().map((id) => {
            const t = TOOLS[id], s = session(id);
            return `<div class="card quota${chart === 1 ? ' rings' : ''}"><button type="button" class="acc" data-act="window:accounts">${icon(id, 20)}<span><b>${t.name}</b><small>${t.plan}</small></span><small>${say(`Checked ${time(now.passed)}`, `${time(now.passed)} 核实`)}</small></button>${runs(s) ? `<button type="button" class="chip live" data-act="page2" style="color:${STATES[s.state][2]}">${dot(s)}${headline(s)}</button>` : ''}
                ${[0, 1].map((i) => { const l = limit(id, i); return `<div class="cell"><div class="gauge">${gauge(l.shown, l.color, now.seen[id][i], w)}</div><b style="color:${l.color}">${per(l)}</b><span>${[say('5h', '5 小时'), say('Weekly', '每周')][i]}${l.used >= 85 ? `<i style="color:${l.color}">${SIGNS.alarm}</i>` : ''}</span><small>${until(l)}</small></div>`; }).join('')}<i class="go">${SIGNS.more}</i></div>`;
        }).join('');
    };
    const usage = () => `<div class="card usage"><p><small>Token · ${say('API value', 'API 等效')}</small>${[say('Today', '今日'), say('This week', '本周'), say('This month', '本月')].map((n) => `<small>${n}</small>`).join('')}</p>${SPENT.map((id) => `<p><button type="button" class="acc" data-act="window:2">${icon(id, 20)}<b>${TOOLS[id].name}</b><i class="go">${SIGNS.more}</i></button>${sums(id).map(([t, usd]) => `<span><b>${tokens(t)}</b><em>$${usd.toFixed(2)}</em></span>`).join('')}</p>`).join('')}</div>`;
    const live = () => now.sessions.filter((s) => rows().includes(s.tool)).map((s, i) => {
        const l = limit(s.tool, 0);
        return `<button type="button" class="card session${!i && runs(s) ? ' first' : ''}" data-act="page0"><i class="orb ${s.state}">${runs(s) ? '' : SIGNS.tick}</i><span class="line"><b>${s.model}</b><small>${TOOLS[s.tool].name}</small><small class="since" data-tool="${s.tool}">${lasted(s)}</small>${icon(s.tool, 20)}</span><span class="line"><span style="color:${STATES[s.state][2]}">${state(s)}</span>${s.rate ? `<span class="rate">${SIGNS.speed}${s.rate} tok/s</span>` : ''}<span class="part" style="color:${l.color}">${ring(l.shown, l.color, 12, 2)}${per(l)}</span><span class="sum">${tokens(s.tokens)} tok</span></span><i class="go">${SIGNS.more}</i></button>`;
    }).join('') || `<p class="card none">${say('No active sessions', '当前没有活跃会话')}</p>`;
    const panel = () => {
        stale = false;
        const working = now.sessions.filter(runs), done = now.sessions.length - working.length;
        const focus = faces.open.contains(document.activeElement) && document.activeElement.dataset.act;
        faces.open.innerHTML = `<header><button type="button" data-act="close" class="name" title="${say('Collapse notch', '收起')}">${SIGNS.bars}Argus AI Usage</button>${chip('pin', sign(`<path d="${PIN}"${fixed ? ' fill="currentColor"' : ''}/>`, 14, 2), fixed, fixed ? say('Switch to Smart mix', '切换到智能混合') : say('Pin selected agents', '切换到固定模式'))}${chip('sync', SIGNS.again, undefined, say('Sync now', '立即同步'))}${chip('close', SIGNS.up, undefined, say('Collapse · Esc', '收起 · Esc'))}</header>
            <div class="row"><div class="well">${(narrow.matches ? SHORT : PAGES).map((p, i) => chip(`page${i}`, say(...p) + (i === 2 && working.length ? dot(working[0]) : ''), i === page)).join('')}</div>${page === 0 ? `<div class="well">${chip('used', say('Used', '已用'), left < 0.5)}${chip('left', say('Left', '剩余'), left >= 0.5)}${chip('clock', clock ? SIGNS.hour : SIGNS.count, undefined, clock ? say('Show countdown', '显示重置倒计时') : say('Show reset time', '显示重置时刻'))}</div>` : page === 1 ? `<p><i>${say('All tools today', '今日全部平台')}&ensp;</i>${tokens(now.all[0])} Token · <em>$${now.all[1].toFixed(2)}</em></p>` : `<div class="well three">${rows().map((id) => { const l = limit(id, 0); return chip('page0', `${icon(id, 14)}<span style="color:${l.color}">${narrow.matches ? '' : say('', `${word()} `)}${per(l)}</span>`); }).join('')}</div>`}</div>
            <div class="pages">${[quota, usage, live][page]()}</div>
            <div class="row foot">${page === 0 ? `<div class="well kinds">${KINDS.map((k, i) => chip(`chart${i}`, k, i === chart, say(...CHARTS[i]))).join('')}<small>${say(...(chart === 4 ? ['This run', '本次运行 · 实测'] : CHARTS[chart]))}</small></div>` : `<p class="well">${page === 1 ? say('At API rates<i>&nbsp;· priced usage only</i>', '按 API 单价折算<i>&nbsp;· 仅计已定价用量</i>') : say(`${working.length} running · ${done} completed`, `${working.length} 运行中 · ${done} 已完成`)}</p>`}<div class="well"><span class="scan">${busy ? say('Syncing…', '正在同步…') : `<i></i><span>${say(`<em>Scanned </em>${time(now.passed)}`, `${time(now.passed)}<em> 扫描</em>`)}</span>`}</span>${chip('window:0', `${say('Dashboard', '主窗口')}${SIGNS.out}`, true)}${chip('window:island', SIGNS.gear, undefined, say('Dynamic Island settings', '灵动岛设置'))}</div></div>`;
        if (focus) faces.open.querySelector(`[data-act="${focus}"]`)?.focus({ preventScroll: true });
    };
    setInterval(() => { if (phase() === 'open' && page === 2 && !document.hidden) faces.open.querySelectorAll('.since').forEach((t) => { t.textContent = lasted(session(t.dataset.tool)); }); }, 1000);

    // ---- How it moves: the outline and its size on critically damped springs (a prompt start, a long quiet settle), the faces fade over each other
    const PARTS = ['w', 'h', 'lip', 'r', 'k'];
    let own = { phase: 'bare', ks: {} }, user = null, face = null, at = null, goal = null, speed = {}, rate = 1, last = 0, ticking = 0;
    const phase = () => user ?? own.phase;
    const cut = ({ w, h, lip, r }) => { // the lip meets the edge of the screen, the lower corners get softer when it opens
        const [a, b] = [HALF - w / 2, HALF + w / 2], q = Math.min(r, h / 2), n = (...v) => v.map((u) => u.toFixed(2)).join(' ');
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
        if (to !== 'open') stale = true; else if (stale) { page = 0; panel(); size(); } // it always opens on the quota
        const show = faces[to] ? to : null;
        goal = { ...outline(to), k: own.ks[to] ?? 1 };
        if (!at || sudden || calm.matches) { at = { ...goal }; speed = {}; place(); }
        else { rate = (2 * Math.PI) / (to === 'open' ? 0.46 : to === 'hover' ? 0.34 : 0.36) / (goal.k === at.k ? 1 : 1.35); if (!ticking) { last = performance.now(); ticking = requestAnimationFrame(tick); } }
        if (show !== face) { Object.entries(faces).forEach(([name, f]) => { f.classList.toggle('now', name === show); f.classList.toggle('from', name === show && face === 'open'); }); face = show; }
        el.dataset.phase = to; el.classList.toggle('off', !show); el.classList.toggle('wide', to === 'hover' || to === 'open' || goal.k > 1.1); // wide: over the words of the menu bar
        press.hidden = to === 'open' || !show; press.setAttribute('aria-expanded', to === 'open');
        faces.open.inert = to !== 'open';
        heard.forEach((fn) => fn(to));
    };
    const ask = (to) => { if (user === to) return; user = to; go(); };
    const size = () => { wide = Math.min(430, innerWidth - 12); el.style.setProperty('--wide', `${narrow.matches ? wide : 640}px`); if (narrow.matches) { const list = faces.open.querySelector('.pages'); faces.open.style.height = 'auto'; if (!page) { el.style.removeProperty('--tall'); el.style.setProperty('--tall', `${list.offsetHeight}px`); } high = faces.open.offsetHeight; faces.open.style.height = ''; } }; // every page is as high as the first

    // ---- Whoever is there: the mouse opens the strip after a moment, a click the panel; a finger goes straight to the panel
    let wait = 0;
    const later = (ms, fn) => { clearTimeout(wait); wait = setTimeout(fn, ms); };
    skin.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && phase() !== 'open') later(75, () => { if (phase() === 'idle') ask('hover'); }); });
    skin.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') later(150, () => { if (user === 'hover') ask(null); }); });
    press.addEventListener('click', (e) => { clearTimeout(wait); ask('open'); if (!e.detail) faces.open.querySelector('.well .chip')?.focus({ preventScroll: true }); });
    const close = () => { clearTimeout(wait); const inside = faces.open.contains(document.activeElement); stale = true; ask(own.phase === 'open' ? 'idle' : null); if (inside) press.focus({ preventScroll: true }); };
    const slide = (to) => { if (calm.matches) { left = to; paint(); return; } const from = left, start = performance.now(); const step = (t) => { const k = clamp((t - start) / 360); left = from + (to - from) * (1 - (1 - k) ** 3); paint(); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const again = (name) => { faces.open.classList.remove(name); void faces.open.offsetWidth; faces.open.classList.add(name); };
    const turn = (to) => { to = clamp(to, 0, 2); if (to === page) return; faces.open.style.setProperty('--from', `${to > page ? 12 : -12}px`); page = to; paint(); again('turned'); if (narrow.matches) { size(); go(); } };
    const draw = (to) => { chart = to; paint(); again('drawn'); };
    const does = {
        close, sync: () => { if (busy) return; busy = true; paint(); setTimeout(() => { busy = false; paint(); }, 900); }, pin: () => { fixed = !fixed; paint(); }, used: () => left && slide(0), left: () => left < 1 && slide(1), clock: () => { clock = !clock; paint(); },
        window: (route) => { close(); heard.forEach((fn) => fn('window', route)); }, ...Object.fromEntries(PAGES.map((_, i) => [`page${i}`, () => turn(i)])), ...Object.fromEntries(CHARTS.map((_, i) => [`chart${i}`, () => i !== chart && draw(i)])),
    };
    faces.open.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) { const [what, value] = b.dataset.act.split(':'); touched = true; does[what](value); } });
    let touched = false, drag = null;
    faces.open.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; });
    faces.open.addEventListener('pointerup', (e) => { if (!drag) return; const [x, y] = [e.clientX - drag[0], e.clientY - drag[1]]; drag = null; if (Math.abs(x) > 40 && Math.abs(x) > 1.5 * Math.abs(y)) turn(page + (x > 0 ? -1 : 1)); });
    faces.open.addEventListener('pointercancel', () => { drag = null; });
    addEventListener('pointerdown', (e) => { if (phase() === 'open' && (user === 'open' || touched) && !el.contains(e.target)) close(); });
    addEventListener('keydown', (e) => {
        if (phase() !== 'open' || e.ctrlKey || e.metaKey || e.altKey || /^(input|select|textarea)$/i.test(e.target.tagName) || e.target.closest?.('[role="slider"]')) return;
        if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); turn(page + (e.key === 'ArrowRight' ? 1 : -1)); } else if (e.key.toLowerCase() === 'c' && !page) draw((chart + 1) % CHARTS.length);
    });

    // ---- What the story uses
    const measure = () => { page = 0; panel(); wings(); size(); go(true); };
    return {
        el, small, outline,
        hang: (after) => { const pinned = Object.assign(document.createElement('div'), { className: 'pinned' }); pinned.append(menu, el); after.after(pinned); measure(); }, // .pinned: a finger that begins on it moves the page (transition.css)
        measure,
        pose: (to, { ks = {}, sudden, keep } = {}) => { // keep: the same scene goes on, so what the reader has opened stays open
            if (!keep) { clearTimeout(wait); user = null; touched = false; }
            own = { phase: to, ks };
            if (user === to) user = null;
            go(sudden);
        },
        set: (what) => { const t = performance.now(), many = now.sessions.length; if (what.sessions) what.sessions.forEach((s) => { s.at ??= t; }); now = { ...now, ...what }; paint(); if (!many !== !now.sessions.length && small.matches) go(); },
        reset: () => { now = fresh(); paint(); },
        bump: () => skin.animate({ scale: [1, 1.05, 1] }, { duration: 260, easing: 'ease-out' }), // it has taken something in
        hear: (fn) => heard.add(fn),
    };
})();
