// The notch of QuotaWink, live in the page: rebuilt after the app's own drawing code (mac/Island*.swift, version 2.0.0), with its sizes, colours, light
// (light.js), words, seats and motion. It hangs from the top of the page as from the edge of a Mac's screen; without a camera it is a pill there. On upright
// phones that edge lies below the bar and the menu bar of the Mac is drawn with it, so nobody takes this for an app on a phone. The story says what it does (argus.js),
// but whoever points at it, clicks it or uses the keys is heard first. argus.css has the looks. The signs are from Lucide (argus-app/THIRD_PARTY.md), in place of those of the system.
window.wsNotch = (() => {
    const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 860px) and (orientation: portrait), (max-height: 520px) and (orientation: landscape)'), narrow = matchMedia('(max-width: 619px) and (orientation: portrait)'), low = matchMedia('(max-height: 600px)');
    const zh = () => root.lang.startsWith('zh'), say = (en, cn) => (zh() ? cn : en), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

    // ---- What it shows: 28 December 2026, 23:12, the same moment as in the main window (argus-app/demo.js). used: per cent of the five hours and of the week,
    // reset: minutes until they begin again, seen: what was measured on the way there, sums: today, this week (it is Monday) and this month (tokens, dollars)
    const START = Date.parse('2026-12-28T23:12:00+08:00'), ALL = [7653385, 7.76];
    const TOOLS = {
        claude: { name: 'Claude Code', plan: 'Pro', full: 0.92, used: [46, 38], reset: [85, 5040], seen: [[12, 15, 19, 22, 28, 31, 39, 46], [29, 30, 31, 32, 33, 34, 36, 38]], sums: [[2810115, 4.14], [2810115, 4.14], [65565162, 96]], model: 'claude-opus-4-6' },
        codex: { name: 'Codex', plan: 'Plus', full: 0.95, used: [24, 72], reset: [154, 3300], seen: [[3, 5, 8, 10, 14, 17, 19, 24], [65, 66, 67, 68, 69, 70, 71, 72]], sums: [[2885433, 2.22], [2885433, 2.22], [92841976, 68]], model: 'gpt-5.4' },
        gemini: { name: 'Gemini', plan: 'AI Pro', full: 0.98, used: [18, 31], reset: [225, 7560], seen: [[2, 4, 7, 9, 11, 13, 16, 18], [27, 27, 28, 28, 29, 30, 30, 31]], sums: [[1957837, 1.41], [1957837, 1.41], [53823813, 40]], model: 'gemini-3-pro' },
    };
    const LIMITS = ['claude', 'codex', 'gemini'], SPENT = ['codex', 'claude', 'gemini'];
    const PAGES = [['Quota', '额度'], ['Usage & cost', '用量与费用'], ['Live Sessions', '实时会话']], SHORT = [PAGES[0], ['Usage', '用量'], ['Live', '实时']], CHARTS = [['Bars', '进度条'], ['Rings', '圆环'], ['Dots', '点阵'], ['Ticks', '刻度'], ['History', '实测曲线']];
    const STATES = { thinking: ['Thinking', '思考中', '#ccc4ff'], executing: ['Executing', '执行中', '#85c2ff'], streaming: ['Streaming', '生成中', '#b0d6ff'], awaiting: ['Confirm', '待确认', '#ffc959'], completed: ['Completed', '已完成', '#66e6b5'], stopped: ['Stopped', '已暂停', 'rgba(255,255,255,.62)'] };
    const pick = (what) => Object.fromEntries(LIMITS.map((id) => [id, TOOLS[id][what]]));
    // sessions: the tools at work; gone: it has left its seat. style: status, icon or pure. screen: notch, pill or eyes (a Mac without a notch). old: as version 1 looked. bar: the menu bar shows on computers, too
    const fresh = () => ({ passed: 0, used: pick('used'), reset: pick('reset'), seen: pick('seen'), sessions: [], style: 'status', screen: 'notch', old: false, bar: false });
    let now = fresh(), page = 0, chart = 3, left = 0, clock = false, busy = false, fixed = false; // left: 0 shows what is used, 1 what is left, and in between on the way
    const session = (id) => now.sessions.find((s) => s.tool === id), runs = (s) => !!s && /thinking|executing|streaming/.test(s.state);
    const limit = (id, i) => { let used = now.used[id][i], rest = now.reset[id][i] - now.passed; if (rest <= 0) { used = 0; rest += [300, 10080][i]; } return { used, rest, color: used >= 85 ? '#ef4444' : used >= 65 ? '#f59e0b' : '#22c55e', shown: used + (100 - 2 * used) * left }; };
    const short = (m) => (m < 60 ? say(`${m}m`, `${m}分`) : m < 1440 ? say(`${Math.floor(m / 60)}h`, `${Math.floor(m / 60)}时`) + (m % 60 ? say(`${m % 60}m`, `${m % 60}分`) : '') : say(`${Math.floor(m / 1440)}d`, `${Math.floor(m / 1440)}天`) + (Math.floor(m / 60) % 24 ? say(`${Math.floor(m / 60) % 24}h`, `${Math.floor(m / 60) % 24}时`) : ''));
    const time = (m, date) => { const t = new Date(START + m * 6e4 + 288e5).toISOString(); return (date ? `${t.slice(5, 7)}/${t.slice(8, 10)} ` : '') + t.slice(11, 16); };
    const until = (l) => { const m = Math.ceil(l.rest); if (!clock) return say(`Resets in ${short(m)}`, `${short(m)}后重置`); const at = time(now.passed + m, true); return say(`Resets at ${at}`, `${at} 重置`); };
    const tokens = (n) => { const [base, units] = zh() ? [1e4, ['', '万', '亿']] : [1e3, ['', 'K', 'M', 'B']]; let k = 0; while (k < units.length - 1 && n >= base ** (k + 1)) k++; return k ? `${+(n / base ** k).toFixed(narrow.matches ? 1 : 2)}${units[k]}` : n.toLocaleString('en'); };
    const word = () => (left > 0.5 ? say('Left', '剩余') : say('Used', '已用')), per = (l) => `${Math.round(l.shown)}%`;
    const state = (s) => say(...STATES[s.state]);
    const lasted = (s) => { const t = Math.floor(s.since + (runs(s) && s.at ? (performance.now() - s.at) / 1000 : 0)); return [t / 60, t % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':'); };

    // ---- Signs and charts
    const sign = (d, size, pen = 2.2) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${pen}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const flat = (d, size, more = '') => `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="currentColor" ${more} aria-hidden="true">${d}</svg>`;
    const BARS = '<rect x=".6" y="8.2" width="4.2" height="6.4" rx="1.1"/><rect x="5.9" y="5" width="4.2" height="9.6" rx="1.1"/><rect x="11.2" y="2" width="4.2" height="12.6" rx="1.1"/>';
    const PIN = 'M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z';
    const SIGNS = {
        again: sign('<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5"/>', 13.5), up: sign('<path d="m5 15 7-7 7 7"/>', 14, 2.6), more: sign('<path d="m9 18 6-6-6-6"/>', 12, 2.8), out: sign('<path d="M7 7h10v10M7 17 17 7"/>', 11, 2.8),
        // Two eyes cut out of a pill, the right one winks: the app's own mark in the menu bar
        eyes: '<svg viewBox="0 0 24 18" width="24" height="18" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M7.5 2.5h9a6.5 6.5 0 0 1 0 13h-9a6.5 6.5 0 0 1 0-13ZM7 5.3a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4ZM20.67 8.56a3.7 3.7 0 1 1-7.34 0Z"/></svg>',
        power: '<svg viewBox="0 0 27 13" width="27" height="13" aria-hidden="true"><rect x=".6" y=".6" width="22.8" height="11.8" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".5"/><rect x="2.4" y="2.4" width="15" height="8.2" rx="2" fill="currentColor"/><path d="M25 4.4v4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></svg>',
        wifi: sign('<path d="M2 8.8a15 15 0 0 1 20 0M5 12.9a10 10 0 0 1 14 0M8.5 16.4a5 5 0 0 1 7 0M12 20v.01"/>', 16), cloud: sign('<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 0 1 0 9Z"/>', 16), bell: sign('<path d="M10.3 21a2 2 0 0 0 3.4 0M4 16.5h16c-1.4-1.4-2-3-2-8a6 6 0 0 0-12 0c0 5-.6 6.6-2 8Z"/>', 15), sound: sign('<path d="M11 5 6.5 9H3v6h3.5L11 19ZM15.5 9a4 4 0 0 1 0 6M18.6 6a8.5 8.5 0 0 1 0 12"/>', 16), find: sign('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', 14.5), panel: sign('<rect x="3" y="4" width="18" height="7" rx="3.5"/><rect x="3" y="13.5" width="18" height="7" rx="3.5"/><path d="M7 7.5v.01M17 17v.01"/>', 15),
        count: sign('<path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/>', 14), hour: sign('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.4 2"/>', 14), alarm: flat('<path d="M8 1.4 15.2 14H.8Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 5.8v4M8 12v.1" stroke="#0a0808" stroke-width="1.7" stroke-linecap="round"/>', 11),
        speed: sign('<path d="m12 14 4-4M3.34 19a10 10 0 1 1 17.32 0"/>', 12.5, 2.3), tick: sign('<path d="M20 6 9 17l-5-5"/>', 11, 4), hold: sign('<path d="M8 5v14M16 5v14"/>', 10, 4.5),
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
        if (chart < 4) { // the dots: 4 by 25, so that each one is a single per cent
            const cols = Math.max(25, Math.floor(w / 4)), rows = chart === 2 ? 4 : 1, dx = w / cols, dy = chart === 2 ? Math.min(dx, h / rows) : h, from = (h - rows * dy) / 2;
            return svg(Array.from({ length: cols * rows }, (_, i) => {
                const cell = (fill, a = 1) => `<rect x="${(Math.floor(i / rows) * dx + 0.75).toFixed(2)}" y="${(from + (rows - 1 - (i % rows)) * dy + 0.75).toFixed(2)}" width="${(dx - 1.5).toFixed(2)}" height="${(dy - 1.5).toFixed(2)}" rx="1.1" fill="${fill}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ''}/>`, part = clamp(k * cols * rows - i);
                return cell(TRACK) + (part ? cell(color, part) : '');
            }).join(''));
        }
        const at = seen.map((v, i) => [4 + ((w - 8) * i) / (seen.length - 1), 3 + (h - 6) * (1 - (v + (100 - 2 * v) * left) / 100)]), line = at.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L'), id = `seen${count++ % 8}`;
        return svg(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".38"/><stop offset="1" stop-color="${color}" stop-opacity=".03"/></linearGradient><path d="M${line}V${h}H4Z" fill="url(#${id})"/><path d="M${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${at[at.length - 1][0]}" cy="${at[at.length - 1][1]}" r="3" fill="${color}"/>`);
    };
    const ticks = (value, color, w) => { const n = Math.max(8, Math.floor((w + 1.5) / 3.5)), on = value <= 0 ? 0 : Math.max(1, Math.round((Math.min(100, value) / 100) * n)), step = (w + 1.5) / n; return `<svg viewBox="0 0 ${w} 8" width="${w}" height="8" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<rect x="${(i * step).toFixed(2)}" width="${(step - 1.5).toFixed(2)}" height="8" rx="1" fill="${i < on ? color : TRACK}"/>`).join('')}</svg>`; };
    const icon = (id, size) => { const s = +(size * TOOLS[id].full).toFixed(2); return `<span class="logo" style="width:${size}px;height:${size}px"><img src="images/meter/${id}.svg" width="${s}" height="${s}" alt=""></span>`; };
    const dot = (s) => (s.state === 'completed' || s.state === 'stopped' ? `<i class="dot sign" style="color:${STATES[s.state][2]}">${s.state === 'stopped' ? SIGNS.hold : SIGNS.tick}</i>` : `<i class="dot ${s.state}" style="background:${STATES[s.state][2]}"></i>`);

    // ---- Its parts: a surface that is cut to the outline, the two seats beside the camera, what comes out below them, and the panel. Everything already has its final size while the outline still moves
    const el = Object.assign(document.createElement('section'), { className: 'notch' });
    el.innerHTML = '<div class="skin"><button type="button" class="press"></button><div class="seats" aria-hidden="true"></div><div class="face tray" aria-hidden="true"></div><div class="face open"></div><i class="camera"></i><svg class="rim" viewBox="0 0 680 520" width="680" height="520" aria-hidden="true"><path/></svg></div>';
    const one = (what) => el.querySelector(what), skin = el.firstChild, press = one('.press'), seats = one('.seats'), edge = one('.rim path'), faces = { hover: one('.tray'), open: one('.open') };
    const menu = Object.assign(document.createElement('div'), { className: 'menu', innerHTML: '<p></p><p></p>' }); // what else is at the top of a Mac's screen
    menu.setAttribute('aria-hidden', 'true');
    const [CUT, BAND, HALF] = [185, 32, 340];
    const cut = () => (now.screen !== 'notch' ? 0 : small.matches ? 40 : CUT); // a small page is a small screen, so its notch has only room for the camera
    const rows = () => (narrow.matches && low.matches ? LIMITS.slice(0, 2) : LIMITS); // on a short phone there is room for two accounts
    let high = 304, wide = 640; // of the opened panel on a phone

    // ---- Who sits where. Only a tool at work takes a seat, the left one first, and keeps it until it has finished. Then the other one gets the left seat, and the menu bar has its room back
    const SIDES = ['left', 'right'], sits = { left: null, right: null }; // { el, tool, state, wide }
    const seated = () => { const at = now.sessions.filter((s) => !s.gone).map((s) => s.tool), stay = SIDES.map((k) => sits[k]?.tool).filter((id) => at.includes(id)); return [...stay, ...at.filter((id) => !stay.includes(id))].slice(0, 2); };
    const light = (sit, s, steady) => { // the new light comes while the old one goes
        const mark = sit.el.querySelector('.mark'), old = mark.querySelector('.halo:not(.off)');
        if (old) { old.classList.add('off'); setTimeout(() => old.remove(), calm.matches ? 0 : 460); }
        mark.classList.toggle('dim', s?.state === 'stopped');
        if (s) mark.prepend(window.wsLight.make(s.state, { steady }));
    };
    const sit = (side, id, moved) => {
        const was = sits[side];
        if (was && was.tool === id && was.old === now.old) return was;
        if (was) { was.el.classList.add('leaves'); setTimeout(() => was.el.remove(), calm.matches ? 0 : 160); }
        sits[side] = null;
        if (!id) return null;
        const wing = Object.assign(document.createElement('span'), { className: `wing ${side}${moved ? ' moved' : ''}`, innerHTML: now.old ? '<b></b><span class="dial"></span>' : `<b class="word"></b><span class="mark"><i class="black"></i>${icon(id, 15)}</span>` });
        seats.append(wing);
        return (sits[side] = { el: wing, tool: id, old: now.old, wide: 0 });
    };
    const wings = () => { // everything beside the camera, for this moment and this language
        const [a, b] = now.old ? ['codex', 'claude'] : seated(), moved = !!a && sits.right?.tool === a;
        [a, b].forEach((id, i) => {
            const seat = sit(SIDES[i], id, moved);
            if (!seat) return;
            const s = session(id), b = seat.el.querySelector('b'), l = limit(id, 0);
            if (now.old) { b.textContent = per(l); b.style.color = l.color; seat.el.querySelector('.dial').innerHTML = ring(l.shown, l.color, 24, 2) + icon(id, 12.5); return; }
            const says = now.style === 'icon' || !s ? '' : state(s);
            if (seat.state !== s?.state) { light(seat, s, seat.state === undefined && s?.since > 60); if (seat.state !== undefined && says) b.animate([{ opacity: 0.2 }, {}], 200); }
            if (seat.state !== s?.state && !runs(s)) seat.wide = 0;
            seat.state = s?.state;
            b.textContent = says; b.style.color = !s || runs(s) ? '' : STATES[s.state][2];
            const need = says ? Math.min(116, 15 + seat.el.offsetWidth) : 34; // as wide as what it says, and it never shrinks while the tool is at work
            if (seat.says && !says) seat.wide = 0;
            seat.says = says;
            seat.wide = runs(s) ? Math.max(seat.wide, need) : need;
        });
        el.dataset.style = now.style; el.dataset.screen = now.screen; el.classList.toggle('old', now.old);
    };

    // ---- The outline, from the middle of the camera: l and r how far it comes to each side, y where it begins, h how high it is, lip the shoulder at the edge of the screen, q the lower and top the upper corners
    const lines = () => (sits.left && !sits.right && now.style !== 'icon' ? 2 : Math.max(1, SIDES.filter((k) => sits[k]).length));
    const outline = (phase) => {
        const pill = now.screen !== 'notch', half = cut() / 2, tray = 10 + 22 * lines(), wl = sits.left?.wide || 0, wr = sits.right?.wide || 0;
        const home = pill ? { l: 24, r: 24, y: 3, h: 0, lip: 0, q: 3, top: 3 } : { l: half + (small.matches ? 14 : 6), r: half + (small.matches ? 14 : 6), y: 0, h: phase === 'gone' ? 0 : small.matches ? 27 : BAND, lip: small.matches ? 5 : 6, q: small.matches ? 10 : 12, top: 0 };
        if (now.screen === 'eyes' && phase !== 'open') return home;
        if (phase === 'open') { const w = narrow.matches ? wide : 640; return { l: w / 2, r: w / 2, y: pill ? 3 : 0, h: narrow.matches ? high : 304, lip: pill ? 0 : 12, q: 24, top: pill ? 24 : 0 }; }
        if (phase === 'gone' || phase === 'bare' || (!now.old && !sits.left) || (phase === 'idle' && now.style === 'pure')) return home;
        if (now.old) return { ...home, l: half + 120, r: half + 120, h: BAND + 4 };
        if (pill) {
            const part = (k) => (sits[k] ? (sits[k].says ? sits[k].wide - 15 : 22) : 0), says = SIDES.some((k) => sits[k]?.says), w = phase === 'hover' ? 236 : part('left') + part('right') + (sits.right ? (says ? 12 : 4) : 0) + (says ? 14 : 8);
            return { l: w / 2, r: w / 2, y: 3, h: 26 + (phase === 'hover' ? tray : 0), lip: 0, q: phase === 'hover' ? 19 : 13, top: phase === 'hover' ? 19 : 13 };
        }
        const o = { ...home, l: half + wl, r: sits.right ? half + wr : home.r, h: BAND };
        if (phase === 'hover') { const more = Math.max(0, 250 - o.l - o.r); o.l += more / (sits.right ? 2 : 1); o.r += sits.right ? more / 2 : 0; o.h += tray; o.q = 18; }
        return o;
    };
    const drop = () => { // what comes out below while somebody points at it: both limits of one tool, or one line for each of two
        const o = outline('hover'), solo = lines() === 2 && !sits.right, pill = now.screen !== 'notch', w = Math.floor(o.l + o.r - (solo ? (pill ? 28 : 34) : pill ? 28 : 40) - (solo ? 8 : 0)), who = SIDES.map((k) => sits[k]?.tool).filter(Boolean);
        const line = (first, taken, l, says) => `<p>${first}${says || ticks(l.shown, l.color, Math.max(20, w - taken - 104))}<b style="color:${l.color}">${per(l)}</b><small>${short(Math.ceil(l.rest))}</small></p>`;
        faces.hover.style.cssText = `left:${HALF - o.l + (pill ? 14 : 20)}px;width:${w}px;top:${o.y + (pill ? 26 : BAND)}px`;
        faces.hover.innerHTML = solo ? [0, 1].map((i) => line(`<small class="kind">${[say('5h', '5 小时'), say('Weekly', '每周')][i]}</small>`, 46, limit(who[0], i))).join('')
            : who.map((id) => { const s = session(id); return line(icon(id, 16), 24, limit(id, 0), now.style === 'icon' && s ? `<em style="color:${runs(s) ? '#fff' : STATES[s.state][2]}">${state(s)}</em>` : ''); }).join('');
    };
    const items = () => {
        menu.firstChild.innerHTML = [say('Terminal', '终端'), 'Shell', say('Edit', '编辑'), say('View', '显示'), say('Window', '窗口'), say('Help', '帮助')].map((w) => `<span>${w}</span>`).join('');
        const signs = [now.screen === 'eyes' ? `<span class="eyes">${SIGNS.eyes}</span>` : '', ...['cloud', 'bell', 'sound', 'wifi', 'power', 'find', 'panel'].map((k) => `<span${/wifi|power/.test(k) ? '' : ' class="more"'}>${SIGNS[k]}</span>`), `<span>${time(now.passed)}</span>`];
        menu.lastChild.innerHTML = (small.matches ? signs.reverse() : signs).join('');
        for (const el of menu.lastChild.querySelectorAll('svg')) el.style.setProperty('--s', `${el.getAttribute('width')}px`);
    };
    let stale = true, told = '';
    const paint = () => { // everything it says, for this moment and this language
        wings(); drop();
        const key = [root.lang, now.screen, now.passed, small.matches].join(); // the menu bar only when something in it changes
        if (key !== told) { told = key; items(); }
        if (phase() === 'open') panel(); else stale = true;
        const who = SIDES.map((k) => sits[k]?.tool).filter(Boolean);
        press.setAttribute('aria-label', `${say('Expand QuotaWink', '展开 QuotaWink 灵动岛')}. ${who.map((id) => { const l = limit(id, 0), s = session(id); return `${TOOLS[id].name} ${s ? `${state(s)}, ` : ''}${word()} ${per(l)}, ${until(l)}`; }).join('. ')}`);
        el.setAttribute('aria-label', say('QuotaWink in the notch, with sample data', '刘海里的 QuotaWink，示例数据'));
    };

    // ---- The three pages of the panel: one row for every account, one for every tool that was used, one for every session
    const chip = (act, body, on, label = '') => `<button type="button" class="chip${on ? ' on' : ''}${/^<svg/.test(body) && !/[^>]$/.test(body) ? ' sign' : ''}" data-act="${act}"${on === undefined ? '' : ` aria-pressed="${!!on}"`}${label ? ` aria-label="${label}" title="${label}"` : ''}>${body}</button>`;
    const quota = () => {
        const w = narrow.matches ? Math.floor((wide - (innerWidth < 380 ? 32 : 40) - 20 - 16) / 2) - 46 : 105; // the number stands beside it
        return rows().map((id) => {
            const t = TOOLS[id], s = session(id), live = s && s.state !== 'completed';
            return `<div class="card quota${chart === 1 ? ' rings' : ''}"><button type="button" class="acc" data-act="window:accounts">${icon(id, 20)}<span><b>${t.name}</b><small>${t.plan}</small></span>${live ? '' : `<small>${say(`Updated ${time(now.passed)}`, `${time(now.passed)} 更新`)}</small>`}</button>${live ? `<p class="at"><button type="button" class="live" data-act="page2" style="color:${STATES[s.state][2]}">${dot(s)}${state(s)}</button><small>${time(now.passed)}</small></p>` : ''}
                ${[0, 1].map((i) => { const l = limit(id, i); return `<div class="cell"><div class="gauge">${gauge(l.shown, l.color, now.seen[id][i], w)}</div><b style="color:${l.color}">${per(l)}</b><span>${[say('5h', '5 小时'), say('Weekly', '每周')][i]}${l.used >= 85 ? `<i style="color:${l.color}">${SIGNS.alarm}</i>` : ''}</span><small>${until(l)}</small></div>`; }).join('')}<i class="go">${SIGNS.more}</i></div>`;
        }).join('');
    };
    const usage = () => `<div class="card usage"><p><small>Token · ${say('API value', 'API 等效')}</small>${[say('Today', '今日'), say('This week', '本周'), say('This month ↓', '本月 ↓')].map((n) => `<small>${n}</small>`).join('')}</p>${SPENT.map((id) => `<p><button type="button" class="acc" data-act="window:2">${icon(id, 20)}<span><b>${TOOLS[id].name}</b><small>${say(`mostly ${TOOLS[id].model}`, `主要用 ${TOOLS[id].model}`)}</small></span></button>${TOOLS[id].sums.map(([t, usd]) => `<span><b>${tokens(t)}</b><small>$${usd.toFixed(2)}</small></span>`).join('')}</p>`).join('')}</div>`;
    const live = () => now.sessions.filter((s) => rows().includes(s.tool)).map((s, i) => {
        const l = limit(s.tool, 0), quiet = s.state === 'stopped';
        return `<button type="button" class="card session${!i && runs(s) ? ' first' : ''}" data-act="page0"><i class="orb ${s.state}">${s.state === 'completed' ? SIGNS.tick : quiet ? SIGNS.hold : ''}</i><span class="line"><b>${s.model}</b><small>${TOOLS[s.tool].name}</small><small class="since" data-tool="${s.tool}">${lasted(s)}</small>${icon(s.tool, 20)}</span><span class="line"><span style="color:${STATES[s.state][2]}">${state(s)}</span>${s.rate ? `<span class="rate">·&ensp;${SIGNS.speed}${say('Avg', '平均')} ${s.rate} tok/s</span>` : ''}<span class="part" style="color:${l.color}">${ring(l.shown, l.color, 12, 2)}${per(l)}</span><span class="sum">${tokens(s.tokens)} tok</span></span><i class="go">${SIGNS.more}</i></button>`;
    }).join('') || `<p class="card none">${say('No active sessions', '当前没有活跃会话')}</p>`;
    const total = () => { // how many are at work, and what the others do
        const on = now.sessions.filter(runs).length, wait = now.sessions.filter((s) => s.state === 'awaiting').length, done = now.sessions.filter((s) => s.state === 'completed').length, off = now.sessions.length - on - wait - done;
        return say(`${on} running`, `${on} 运行中`) + (wait ? say(` · ${wait} to confirm`, ` · ${wait} 待确认`) : off ? say(` · ${off} stopped`, ` · ${off} 已暂停`) : say(` · ${done} completed`, ` · ${done} 已完成`));
    };
    const panel = () => {
        stale = false;
        const first = now.sessions.find((s) => s.state === 'awaiting') || now.sessions.find(runs), pin = fixed ? say('Unpin', '取消钉住') : say('Pin: stays open when you click elsewhere', '钉住，点别处也不收起');
        const focus = faces.open.contains(document.activeElement) && document.activeElement.dataset.act;
        faces.open.innerHTML = `<header><button type="button" data-act="close" class="name" title="${say('Collapse', '收起')}"><img src="argus-app/mark.svg" width="16" height="16" alt="">QuotaWink</button>${chip('pin', sign(`<path d="${PIN}"${fixed ? ' fill="currentColor"' : ''}/>`, 14, 2), fixed, pin)}${chip('sync', SIGNS.again, undefined, say('Sync now', '立即同步'))}${chip('close', SIGNS.up, undefined, say('Collapse · Esc', '收起 · Esc'))}</header>
            <div class="row"><div class="well">${(narrow.matches ? SHORT : PAGES).map((p, i) => chip(`page${i}`, say(...p) + (i === 2 && first ? dot(first) : ''), i === page)).join('')}</div>${page === 0 ? `<div class="well">${chip('used', say('Used', '已用'), left < 0.5)}${chip('left', say('Left', '剩余'), left >= 0.5)}${chip('clock', clock ? SIGNS.hour : SIGNS.count, undefined, clock ? say('Show countdown', '显示重置倒计时') : say('Show reset time', '显示重置时刻'))}</div>` : page === 1 ? `<p><i>${say('All tools today', '今日全部平台')}&ensp;</i>${tokens(ALL[0])} Token · <em>$${ALL[1].toFixed(2)}</em></p>` : `<div class="well three">${rows().map((id) => { const l = limit(id, 0); return chip('page0', `${icon(id, 16)}<span style="color:${l.color}">${per(l)}</span>`); }).join('')}</div>`}</div>
            <div class="pages">${[quota, usage, live][page]()}</div>
            <div class="row foot">${page === 0 ? `<div class="well kinds">${KINDS.map((k, i) => chip(`chart${i}`, k, i === chart, say(...CHARTS[i]))).join('')}<small>${say(...(chart === 4 ? ['This run', '本次运行 · 实测'] : CHARTS[chart]))}</small></div>` : `<p class="well">${page === 1 ? say('At API rates<i>&nbsp;· priced usage only</i>', '按 API 单价折算<i>&nbsp;· 仅计已定价用量</i>') : total()}</p>`}<div class="well"><span class="scan">${busy ? say('Syncing…', '正在同步…') : `<i></i><span>${say(`<em>Scanned </em>${time(now.passed)}`, `${time(now.passed)}<em> 扫描</em>`)}</span>`}</span>${chip('window:0', `${say('Dashboard', '主窗口')}${SIGNS.out}`, true)}${chip('window:island', SIGNS.gear, undefined, say('Dynamic Island settings', '灵动岛设置'))}</div></div>`;
        if (focus) faces.open.querySelector(`[data-act="${focus}"]`)?.focus({ preventScroll: true });
    };
    setInterval(() => { if (phase() === 'open' && page === 2 && !document.hidden) faces.open.querySelectorAll('.since').forEach((t) => { t.textContent = lasted(session(t.dataset.tool)); }); }, 1000);

    // ---- How it moves: the outline and its size on critically damped springs (a prompt start, a long quiet settle), the faces fade over each other
    const PARTS = ['l', 'r', 'y', 'h', 'lip', 'q', 'top', 'k'];
    let own = { phase: 'bare', ks: {} }, user = null, at = null, goal = null, speed = {}, rate = 1, last = 0, ticking = 0;
    const phase = () => user ?? own.phase;
    const cutOut = ({ l, r, y, h, lip, q, top }) => { // the lip meets the edge of the screen, the lower corners get softer when it opens. Without a camera it is a pill
        const [a, b, end] = [HALF - l, HALF + r, y + h], n = (...v) => v.map((u) => u.toFixed(2)).join(' ');
        if (h < 0.5) return 'M0 0Z';
        const low = Math.min(q, h / 2), up = Math.min(top, h / 2);
        const [c, d] = [a + lip, b - lip], over = up > lip ? `M${n(c + up, y)}H${n(d - up)}Q${n(d, y, d, y + up)}` : `M${n(a, y)}H${n(b)}Q${n(d, y, d, y + lip)}`;
        return `${over}V${n(end - low)}Q${n(d, end, d - low, end)}H${n(c + low)}Q${n(c, end, c, end - low)}V${n(y + (up > lip ? up : lip))}Q${up > lip ? n(c, y, c + up, y) : n(c, y, a, y)}Z`;
    };
    const place = () => { const d = cutOut(at); skin.style.clipPath = `path('${d}')`; edge.setAttribute('d', d); skin.style.transform = `scale(${at.k.toFixed(4)})`; };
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
    const free = () => { // what of the menu bar lies under it is not there, and it comes back as soon as there is room
        const wing = goal.r * goal.k + 5, mid = root.clientWidth / 2;
        for (const s of menu.lastChild.children) s.classList.toggle('under', now.screen !== 'eyes' && s.offsetLeft + menu.lastChild.offsetLeft < mid + wing);
    };
    const heard = new Set();
    let was = '';
    const go = (sudden) => {
        const to = phase(), shut = to === 'gone' || to === 'bare';
        if (to !== 'open') stale = true; else if (stale) { page = 0; panel(); size(); } // it always opens on the quota
        goal = { ...outline(to), k: own.ks[to] ?? 1 };
        const turned = at && !at.top !== !goal.top; // from a camera to a pill: one goes and the other one comes
        if (!at || sudden || calm.matches || turned) { at = { ...goal }; speed = {}; place(); if (turned && !calm.matches && !sudden) skin.animate([{ opacity: 0 }, {}], { duration: 320, easing: 'ease-out' }); }
        else { rate = (2 * Math.PI) / (now.old ? 0.2 : to === 'open' ? 0.46 : to === 'hover' ? 0.34 : 0.36) / (goal.k === at.k ? 1 : 1.35); if (!ticking) { last = performance.now(); ticking = requestAnimationFrame(tick); } }
        faces.hover.classList.toggle('now', to === 'hover'); faces.open.classList.toggle('now', to === 'open'); faces.open.classList.toggle('from', to === 'open' && was !== to);
        seats.classList.toggle('now', to === 'hover' || (to === 'idle' && now.style !== 'pure'));
        skin.classList.toggle('glass', to === 'open');
        el.dataset.phase = to; el.style.setProperty('--half', `${goal.l}px`); el.classList.toggle('off', shut); el.classList.toggle('wide', to === 'hover' || to === 'open' || goal.k > 1.1); // wide: over the words of the menu bar
        menu.classList.toggle('on', now.bar);
        press.hidden = to === 'open' || shut || now.screen === 'eyes'; press.setAttribute('aria-expanded', to === 'open');
        press.style.cssText = `left:${HALF - goal.l + goal.lip}px;top:${goal.y}px;width:${goal.l + goal.r - 2 * goal.lip}px;height:${goal.h}px`; // exactly as large as what one sees of it
        faces.open.inert = to !== 'open';
        free();
        if (was !== to) { was = to; heard.forEach((fn) => fn(to)); }
    };
    const ask = (to) => { if (user === to) return; user = to; go(); };
    const size = () => { wide = Math.min(430, innerWidth - 12); el.style.setProperty('--wide', `${narrow.matches ? wide : 640}px`); if (narrow.matches) { const list = faces.open.querySelector('.pages'); faces.open.style.height = 'auto'; if (!page) { el.style.removeProperty('--tall'); el.style.setProperty('--tall', `${list.offsetHeight}px`); } high = faces.open.offsetHeight; faces.open.style.height = ''; } }; // every page is as high as the first

    // ---- Whoever is there: the mouse brings the tray after a moment, a click the panel; a finger goes straight to the panel
    let wait = 0;
    const later = (ms, fn) => { clearTimeout(wait); wait = setTimeout(fn, ms); };
    skin.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && phase() !== 'open') later(75, () => { if (phase() === 'idle' && !now.old) ask('hover'); }); });
    skin.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') later(150, () => { if (user === 'hover') ask(null); }); });
    press.addEventListener('click', (e) => { if (now.old) return; clearTimeout(wait); ask('open'); if (!e.detail) faces.open.querySelector('.well .chip')?.focus({ preventScroll: true }); });
    const close = () => { clearTimeout(wait); const inside = faces.open.contains(document.activeElement); stale = true; fixed = false; ask(own.phase === 'open' ? 'idle' : null); if (inside) press.focus({ preventScroll: true }); };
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
    addEventListener('pointerdown', (e) => { if (phase() === 'open' && !fixed && (user === 'open' || touched) && !el.contains(e.target)) close(); });
    addEventListener('keydown', (e) => {
        if (phase() !== 'open' || e.ctrlKey || e.metaKey || e.altKey || /^(input|select|textarea)$/i.test(e.target.tagName) || e.target.closest?.('[role="slider"]')) return;
        if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); turn(page + (e.key === 'ArrowRight' ? 1 : -1)); } else if (e.key.toLowerCase() === 'c' && !page) draw((chart + 1) % CHARTS.length);
    });

    // ---- What the story uses
    const measure = () => { told = ''; SIDES.forEach((k) => { if (sits[k]) sits[k].wide = 0; }); page = 0; panel(); paint(); size(); go(true); };
    const stamp = (what) => { const t = performance.now(); what.sessions?.forEach((s) => { s.at ??= t; }); return what; };
    return {
        el, small, STATES,
        outline: (phase) => { const o = outline(phase); return { ...o, w: o.l + o.r, h: o.y + o.h }; },
        hang: (after) => { const pinned = Object.assign(document.createElement('div'), { className: 'pinned' }); pinned.append(menu, el); after.after(pinned); measure(); }, // .pinned: a finger that begins on it moves the page (transition.css)
        measure,
        pose: (to, { ks = {}, sudden, keep } = {}) => { // keep: the same scene goes on, so what the reader has opened stays open
            if (!keep) { clearTimeout(wait); user = null; touched = false; fixed = false; }
            own = { phase: to, ks };
            if (user === to) user = null;
            go(sudden);
        },
        set: (what) => { now = { ...now, ...stamp(what) }; paint(); go(); },
        reset: (what = {}) => { now = { ...fresh(), ...stamp(what) }; paint(); }, // pose comes next
        turn: (to) => phase() === 'open' && turn(to),
        pin: (on) => { if (phase() === 'open' && fixed !== on) { fixed = on; paint(); } },
        gauges: (value, w) => { const was = chart, all = CHARTS.map((name, i) => { chart = i; return [gauge(value, '#22c55e', [12, 15, 21, 24, 33, 36, value], w), say(...name)]; }); chart = was; return all; }, // the five of them, for the page
        bump: () => skin.animate({ scale: [1, 1.05, 1] }, { duration: 260, easing: 'ease-out' }), // it has taken something in
        hear: (fn) => heard.add(fn),
    };
})();
