// The page of AI Meter. One thing goes through all of it: the menu bar of a Mac with the panel of the app below it.
//
//   panel    .mac, rebuilt from mac/Status.swift of the app, and it works: periods, used or left, models, what stands in the menu bar
//   stage    which scene is on, where the menu bar is in it (pose) and what the panel shows there (LOOK)
//   scenes   what happens in each of them, by the time since it came on (play)
//   window   .win, the app's own front end in a frame (meter-app/)
//
// All numbers are those of the sample ledger in meter-app/demo.js, added up by the app's own code (server/status.ts, shared/pricing.ts).
(() => {
    const root = document.documentElement;
    const $ = (what, el = document) => el.querySelector(what), $$ = (what, el = document) => [...el.querySelectorAll(what)];
    root.classList.add('moving');

    const zh = () => root.lang.startsWith('zh'), say = (en, cn) => (zh() ? cn : en);
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
    const ease = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };
    const part = (t, from, to) => clamp((t - from) / (to - from));

    // ------------------------------------------------------------------ the sample ledger, at one fixed moment; its clock goes on from there
    const NOW = Date.parse('2026-12-25T14:05:20+08:00'), HOUR = 36e5, born = Date.now(), now = () => NOW + Date.now() - born;
    const [CC, CX, OC] = ['Claude Code', 'Codex', 'OpenCode'];
    const PERIODS = [ // tool, model, requests, tokens, dollars
        ['Today', '今日', [[CC, 'claude-opus-5-6', 30, 2721372, 2.3461], [CX, 'gpt-6.3-astra', 5, 546378, 0.7294], [CX, 'gpt-6.1-sol', 15, 1462813, 0.5975], [CC, 'claude-sonnet-5-6', 10, 1106431, 0.3937], [OC, 'GLM-5.3', 5, 279111, 0.1306]]],
        ['Week', '本周', [[CC, 'claude-opus-5-6', 244, 24254528, 19.6741], [CX, 'gpt-6.3-astra', 45, 4173310, 7.1755], [CC, 'claude-sonnet-5-6', 129, 13688857, 5.2694], [CX, 'gpt-6.1-sol', 136, 11960371, 5.1737], [OC, 'GLM-5.3', 45, 2280299, 1.0367]]],
        ['Month', '本月', [[CC, 'claude-opus-5-6', 716, 70616398, 57.1911], [CX, 'gpt-6.3-astra', 180, 16245648, 28.4876], [CC, 'claude-sonnet-5-6', 441, 44245585, 18.0064], [CX, 'gpt-6.1-sol', 413, 35678855, 15.3336], [OC, 'GLM-5.3', 177, 9410646, 4.3718]]],
    ].map(([en, cn, models]) => ({ name: () => say(en, cn), models: models.map(([tool, model, rows, tokens, amount]) => ({ tool, model, rows, tokens, amount })) }));
    const total = (models) => models.reduce((sum, m) => ({ rows: sum.rows + m.rows, tokens: sum.tokens + m.tokens, amount: sum.amount + m.amount }), { rows: 0, tokens: 0, amount: 0 });
    const LIMITS = { [CC]: [[300, 62, 2.08], [10080, 48, 74.9]], [CX]: [[300, 27, 3.25], [10080, 35, 103.4]] }; // minutes, per cent used, hours until it starts again
    const TURNS_ORANGE = 85;

    const compact = (n) => {
        const steps = zh() ? [[1e8, '亿'], [1e4, '万']] : [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']], [size, sign] = steps.find(([s]) => n >= s) || [1, ''];
        return `${+(n / size).toFixed(size === 1 ? 0 : 2)}${sign}`;
    };
    const money = (n, digits = 2) => `$${n.toFixed(digits)}`;
    const clock = (ms, seconds = true) => new Date(ms + 8 * HOUR).toISOString().slice(11, seconds ? 19 : 16);
    const until = (hours) => {
        const min = Math.ceil((NOW + hours * HOUR - now()) / 6e4), [d, h, m] = [Math.floor(min / 1440), Math.floor(min / 60) % 24, min % 60];
        return say(`resets in ${d ? `${d} d ` : ''}${h ? `${h} h ` : ''}${m} min`, `${d ? `${d} 天 ` : ''}${h ? `${h} 小时 ` : ''}${m} 分后重置`);
    };
    const onDay = (hours) => { const t = new Date(NOW + (hours + 8) * HOUR).toISOString(); return say(`resets ${t.slice(5, 10).replace('-', '/')} ${t.slice(11, 16)}`, `${t.slice(5, 10).replace('-', '/')} ${t.slice(11, 16)} 重置`); };

    // ------------------------------------------------------------------ the panel
    const icon = (d, size = 16, width = 1.6) => `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const CHEVRON = icon('<path d="M6 3.5 10.500 8 6 12.5"/>', 10, 2.2);
    const MARK = '<svg viewBox="0 0 19 18" width="19" height="18" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" aria-hidden="true"><path d="M2.6 14.8 6 6.2M8 14.8 12.8 2.700M13.400 14.8 15.8 8.700"/></svg>';
    const tool = (name, plan) => `<div class="tool" data-tool="${name}">
        <button type="button" class="head" data-do="window"><img src="images/meter/${name === CX ? 'codex' : 'claude'}.svg" alt=""><b>${name}</b><em>${plan}</em><span></span>${CHEVRON}</button>
        <div class="limits">${LIMITS[name].map(() => '<div><p><span></span><b></b><span></span></p><i class="meter"><i></i></i></div>').join('')}</div>
        <button type="button" class="use" data-do="models"><span></span><span></span>${CHEVRON}</button></div>`;
    const mac = $('.mac');
    mac.innerHTML = `
        <div class="strip"><span class="front" aria-hidden="true"><b></b><span></span><span></span></span>
            <button type="button" class="tap" data-do="toggle">${MARK}<span></span></button>
            <span class="tray" aria-hidden="true"><svg viewBox="0 0 26 14" width="24" height="13" fill="none" stroke="currentColor"><rect x="1" y="1.500" width="21" height="11" rx="3.200" opacity=".6"/><rect x="3" y="3.500" width="14" height="7" rx="1.600" fill="currentColor" stroke="none"/><path d="M24 5.500v3" stroke-width="1.800" stroke-linecap="round" opacity=".6"/></svg><span><span class="day"></span> <span class="time"></span></span></span></div>
        <div class="hang"><div class="panel"><div>
            <header><svg viewBox="0 0 16 16" width="16" height="16" fill="#0a6cff" aria-hidden="true"><rect x="1" y="8" width="3.600" height="7" rx="1"/><rect x="6.200" y="4" width="3.600" height="11" rx="1"/><rect x="11.400" y="1" width="3.600" height="14" rx="1"/></svg><b>AI Meter</b><span role="status"></span>
                <button type="button" data-do="sync">${icon('<path d="M13.200 6.500A5.600 5.600 0 1 0 13.600 9M13.500 2.800v3.900H9.600"/>')}</button><button type="button" data-do="menu" aria-haspopup="menu" aria-expanded="false">${icon('<path d="M1.500 4h6M11.500 4h3M1.500 8h2M7.500 8h7M1.500 12h6.500M12 12h2.500"/><circle cx="9.500" cy="4" r="1.700"/><circle cx="5.500" cy="8" r="1.700"/><circle cx="10" cy="12" r="1.700"/>')}</button></header>
            <div class="pick"><div class="seg" role="group" data-seg="period"><i></i>${PERIODS.map((p, i) => `<button type="button" data-do="period" data-n="${i}"></button>`).join('')}</div>
                <div class="seg" role="group" data-seg="left"><i></i><button type="button" data-do="left" data-n="0"></button><button type="button" data-do="left" data-n="1"></button></div>
                <select hidden><option value=""></option>${[CC, CX, OC].map((n) => `<option>${n}</option>`).join('')}</select></div>
            <div class="home"><div class="sum"><p><small></small><b></b></p><p><small></small><b></b></p></div>
                <div class="tools">${tool(CC, 'Pro')}${tool(CX, 'Plus')}</div><p class="others"><span>${OC}</span><span></span><span></span></p></div>
            <div class="models" hidden><header><button type="button" class="back" data-do="home">${icon('<path d="M10 3.500 5.500 8 10 12.500"/>', 12, 2.2)}<span></span></button><b></b><span></span></header><p><span></span><span></span></p>
                <ol>${PERIODS[0].models.map((_, i) => `<li data-n="${i}"><button type="button" data-do="model"><b></b><span></span><small></small><small></small><i class="meter"><i></i></i></button></li>`).join('')}</ol></div>
            <footer><button type="button" class="main" data-do="window"></button><button type="button" class="list" data-do="models"></button><button type="button" class="quit" data-do="toggle">${icon('<path d="M8 1.500V8M4.700 3.800a5.500 5.500 0 1 0 6.600 0"/>')}</button></footer>
            <div class="menu" role="menu" hidden>${Array.from({ length: 7 }, (_, i) => `<button type="button" role="menuitemradio" data-do="mode" data-n="${i}"></button>`).join('')}<hr><button type="button" role="menuitemcheckbox" data-do="until"></button></div>
        </div></div></div>
        <svg class="ring" aria-hidden="true"><path pathLength="1"/><path pathLength="1"/></svg>`;
    const strip = $('.strip', mac), panel = $('.panel', mac), menu = $('.menu', mac), select = $('select', mac), label = $('.tap span', mac), status = $('header [role]', mac);
    const LABELS = [['Cost today', '今日等效费用'], ['Tokens today', '今日 Token'], ['Cost this month', '本月等效费用'], ['Icon only', '仅图标'], ['Claude, 5 hours', 'Claude 5 小时额度'], ['Claude, week', 'Claude 每周额度'], ['Codex, 5 hours', 'Codex 首个窗口额度']];

    // What the panel shows. hot: what is used of Claude's five hours while the scene lets it climb; extra: tokens that came in while somebody watched
    const ui = { period: 0, left: 0, view: 'home', tool: '', mode: 0, until: true, open: true, hot: 0, extra: 0, checked: NOW - 74e3 };
    const used = (name, i) => (name === CC && !i && ui.hot) || LIMITS[name][i][1];
    const share = (name, i) => say(`${ui.left ? 100 - used(name, i) : used(name, i)}% ${ui.left ? 'left' : 'used'}`, `${ui.left ? '剩余' : '已用'} ${ui.left ? 100 - used(name, i) : used(name, i)}%`);
    const text = (el, value) => { if (el.textContent !== value) el.textContent = value; };
    const flag = (el, name, on) => { if (el.getAttribute(name) !== String(on)) el.setAttribute(name, on); };
    const roll = (el, to, write) => { // a number runs to its new value
        const from = el.wsAt ?? to, run = (el.wsRun = (el.wsRun || 0) + 1), start = performance.now();
        el.wsAt = to;
        const step = (t) => {
            if (el.wsRun !== run) return;
            const k = calm.matches || from === to ? 1 : ease((t - start) / 420);
            text(el, write(mix(from, to, k)));
            if (k < 1) requestAnimationFrame(step);
        };
        step(start);
    };
    const thumb = (seg) => { // the white field of a switch lies under what is chosen
        const on = $('[aria-pressed="true"]', seg);
        if (on?.offsetWidth) { seg.firstElementChild.style.setProperty('--x', on.offsetLeft); seg.firstElementChild.style.setProperty('--w', on.offsetWidth); }
    };
    const bar = () => { // what stands next to the icon in the menu bar
        const today = total(PERIODS[0].models), alert = used(CC, 0) >= TURNS_ORANGE;
        const value = [() => money(today.amount), () => compact(today.tokens + ui.extra), () => money(total(PERIODS[2].models).amount), () => '', () => `C·5h ${share(CC, 0)}`, () => say(`C·week ${share(CC, 1)}`, `C·周 ${share(CC, 1)}`), () => `Codex ${share(CX, 0)}`][ui.mode]();
        text(label, value + (alert && ui.mode < 3 ? ' •' : ''));
    };
    const tick = () => { // everything that changes by itself
        $$('.tool', mac).forEach((el) => {
            const name = el.dataset.tool;
            text($('.head span', el), say(`checked ${clock(ui.checked)}`, `${clock(ui.checked)} 核实`));
            $$('.limits > div', el).forEach((row, i) => { text($('p span:last-child', row), ui.until ? until(LIMITS[name][i][2]) : onDay(LIMITS[name][i][2])); });
        });
        text($('.time', mac), clock(now(), false));
        bar();
    };
    const limits = () => $$('.tool', mac).forEach((el) => $$('.limits > div', el).forEach((row, i) => {
        const name = el.dataset.tool, n = used(name, i);
        text($('p span', row), i ? say('Week', '每周') : say('5 hours', '5 小时'));
        text($('b', row), share(name, i));
        row.style.setProperty('--part', (ui.left ? 100 - n : n) / 100);
        row.classList.toggle('hot', n >= TURNS_ORANGE);
    }));
    const paint = () => {
        const { models } = PERIODS[ui.period], all = total(models), name = PERIODS[ui.period].name(), home = ui.view === 'home';
        $$('[data-do="period"]', mac).forEach((b, i) => { text(b, PERIODS[i].name()); flag(b, 'aria-pressed', i === ui.period); });
        $$('[data-do="left"]', mac).forEach((b, i) => { text(b, i ? say('Left', '剩余') : say('Used', '已用')); flag(b, 'aria-pressed', i === ui.left); });
        $('.home', mac).hidden = !home; $('.models', mac).hidden = home; $('[data-seg="left"]', mac).hidden = !home; select.hidden = home; $('.list', mac).hidden = !home;
        $$('.seg', mac).forEach(thumb);
        const [cost, tokens] = $$('.sum p', mac);
        roll($('b', cost), all.amount, (v) => money(v)); roll($('b', tokens), all.tokens, (v) => compact(Math.round(v)));
        $$('.tool', mac).forEach((el) => {
            const own = total(models.filter((m) => m.tool === el.dataset.tool)), [left, right] = $$('.use span', el);
            text(left, say(`${['Today', 'This week', 'This month'][ui.period]} · ${own.rows} requests · ${compact(own.tokens)}`, `${name} · ${own.rows} 次 · ${compact(own.tokens)} Token`)); text(right, say(`≈ ${money(own.amount)}`, `等效 ${money(own.amount)}`));
        });
        const other = total(models.filter((m) => m.tool === OC)), [, some, worth] = $$('.others span', mac);
        text(some, say(`${compact(other.tokens)} tokens`, `${compact(other.tokens)} Token`)); text(worth, money(other.amount));
        text($('.list', mac), say(`Models · ${all.rows} ›`, `模型明细 · ${all.rows} 次 ›`));
        limits();
        // One model after the other
        const shown = models.filter((m) => !ui.tool || m.tool === ui.tool), sum = total(shown), [much, dear] = $$('.models > p span', mac);
        select.value = ui.tool;
        text($('.models header > span', mac), say(`${sum.rows} requests`, `${sum.rows} 次`)); text(much, say(`${compact(sum.tokens)} tokens`, `${compact(sum.tokens)} Token`)); text(dear, say(`API ≈ ${money(sum.amount)}`, `API 等效 ${money(sum.amount)}`));
        $$('.models li', mac).forEach((li, i) => {
            const m = shown[i];
            li.hidden = !m;
            if (!m) return;
            const [from, count] = $$('small', li);
            li.dataset.model = m.model;
            text($('b', li), m.model); text($('span', li), money(m.amount)); text(from, m.tool); text(count, say(`${m.rows} · ${compact(m.tokens)} tokens`, `${m.rows} 次 · ${compact(m.tokens)} Token`));
            li.style.setProperty('--part', m.tokens / sum.tokens); li.style.setProperty('--tint', m.tool === CC ? '#ff9500' : '#0a7aff');
        });
        $$('.menu [data-do="mode"]', mac).forEach((b, i) => flag(b, 'aria-checked', i === ui.mode)); flag($('.menu [data-do="until"]', mac), 'aria-checked', ui.until);
        tick();
        mark();
    };
    const words = () => { // the texts that are always the same, in the language of the page
        const put = (what, en, cn) => { $(what, mac).textContent = say(en, cn); };
        $$('.front > *', mac).forEach((el, i) => { el.textContent = [say('Terminal', '终端'), say('Shell', 'Shell'), say('Edit', '编辑')][i]; });
        put('.day', 'Fri 25 Dec', '12月25日 周五'); put('.sum p:first-child small', 'API equivalent · USD', 'API 等效费用 · USD'); put('.sum p:last-child small', 'Tokens recorded', '已记录 Token');
        put('.back span', 'Overview', '概览'); put('.models header b', 'Models', '模型明细'); put('.main', 'Open main window', '打开主窗口'); put('option', 'All tools', '全部平台'); put('.menu [data-do="until"]', 'Show the time left', '显示重置倒计时');
        $$('.menu [data-do="mode"]', mac).forEach((b, i) => { b.textContent = say(...LABELS[i]); });
        [['.tap', 'AI Meter, open or close the panel', 'AI Meter，打开或收起面板'], ['[data-do="sync"]', 'Update now', '立即同步'], ['[data-do="menu"]', 'What stands in the menu bar', '菜单栏显示什么'], ['.quit', 'Close the panel', '收起面板'], ['select', 'Tool', '平台'], ['[data-seg="period"]', 'Period', '时间'], ['[data-seg="left"]', 'Used or left', '额度显示']].forEach(([what, en, cn]) => $(what, mac).setAttribute('aria-label', say(en, cn)));
        $$('[data-zh]').forEach((el) => { el.dataset.en ??= el.getAttribute('aria-label'); el.setAttribute('aria-label', say(el.dataset.en, el.dataset.zh)); });
    };
    const showMenu = (on) => { menu.hidden = !on; flag($('[data-do="menu"]', mac), 'aria-expanded', on); };
    let touched = false; // somebody uses the panel, so nothing points at it any more
    const does = {
        period: (b) => { ui.period = +b.dataset.n; },
        left: (b) => { ui.left = +b.dataset.n; },
        home: () => { ui.view = 'home'; },
        models: (b) => { ui.view = 'models'; ui.tool = b.closest('.tool')?.dataset.tool || ''; },
        model: (b) => choose(b.closest('li').dataset.model),
        mode: (b) => { ui.mode = +b.dataset.n; showMenu(false); },
        until: () => { ui.until = !ui.until; showMenu(false); },
        menu: () => showMenu(menu.hidden),
        toggle: () => { ui.open = !ui.open; },
        window: () => wsStops.to(act.window.stay[0]),
        sync: async (b) => {
            if (b.classList.contains('busy')) return;
            b.classList.add('busy'); text(status, '');
            await new Promise((done) => setTimeout(done, 900));
            b.classList.remove('busy'); ui.checked = now(); text(status, say('nothing new', '新增 0 条'));
            setTimeout(() => text(status, ''), 2600);
            tick();
        },
    };
    mac.addEventListener('click', (e) => {
        const b = e.target.closest('[data-do]');
        if (!e.target.closest('.menu, [data-do="menu"]')) showMenu(false);
        if (!b) return;
        touched = true;
        does[b.dataset.do](b);
        paint();
    });
    mac.addEventListener('keydown', (e) => { if (e.key === 'Escape') showMenu(false); });
    select.addEventListener('change', () => { ui.tool = select.value; paint(); });

    // ------------------------------------------------------------------ lines by hand, with the wobble of the other pages (scenes.js)
    const shake = ([x, y]) => [x + 0.9 * Math.sin(y * 0.05 + x * 0.021 + 1.7) + 0.5 * Math.sin(y * 0.113 + 2), y + 0.9 * Math.sin(x * 0.047 + y * 0.017 + 0.4) + 0.5 * Math.sin(x * 0.131)];
    const way = (points, closed) => `M${points.map((p) => shake(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${closed ? 'Z' : ''}`;
    const rough = (x, y, w, h) => { // a rectangle
        const side = ([ax, ay], [bx, by]) => { const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 14)); return Array.from({ length: n }, (_, i) => [mix(ax, bx, i / n), mix(ay, by, i / n)]); };
        const [a, b, c, d] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
        return way([...side(a, b), ...side(b, c), ...side(c, d), ...side(d, a)], true);
    };
    const loop = (x, y, w, h) => way(Array.from({ length: 49 }, (_, i) => { // once round something, and a bit further
        const a = -2.3 + (i / 45) * Math.PI * 2, r = 1 + (i / 48) * 0.035, bow = (v) => Math.sign(v) * Math.abs(v) ** 0.55;
        return [x + (bow(Math.cos(a)) * w * r) / 2, y + (bow(Math.sin(a)) * h * r) / 2];
    }));
    const rings = $$('.ring path', mac);
    const inMac = (el) => { let [x, y, at] = [0, 0, el]; while (at && at !== mac) { x += at.offsetLeft; y += at.offsetTop; at = at.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
    const mark = () => [[$('.limits > div', mac), 20, 12], [$('.tap', mac), 14, 12]].forEach(([el, dx, dy], i) => {
        const b = inMac(el);
        if (b.w) rings[i].setAttribute('d', loop(b.x + b.w / 2, b.y + b.h / 2, b.w + dx, b.h + dy));
    });

    // ------------------------------------------------------------------ one request: a bar with its tokens, and a bar with what they cost
    const KINDS = [['Cache read', '缓存读取', '#dcd7cf'], ['Cache write', '缓存写入', '#161412'], ['Input', '新输入', '#ffffff'], ['Output', '输出', '#ff8552']];
    const REQUEST = [92000, 5200, 2800, 1200];
    const PRICES = { 'claude-opus-5-6': ['Opus 5.6', 0.2, 5, 4, 20], 'claude-sonnet-5-6': ['Sonnet 5.6', 0.1, 2.5, 2, 10], 'gpt-6.3-astra': ['GPT-6.3 Astra', 0.4, 10, 8, 40], 'gpt-6.1-sol': ['GPT-6.1 Sol', 0.1, 2.5, 2, 10], 'GLM-5.3': ['GLM-5.3', 0.26, 0, 1.4, 4.4] }; // dollars per million tokens
    const costs = (model) => REQUEST.map((n, i) => (n * PRICES[model][i + 1]) / 1e6);
    const plain = (model) => ((REQUEST[0] + REQUEST[1] + REQUEST[2]) * PRICES[model][3] + REQUEST[3] * PRICES[model][4]) / 1e6;
    const add = (list) => list.reduce((a, b) => a + b, 0);
    const chips = $('.chips'), split = $('.split');
    let chosen = 'claude-opus-5-6', shown = [...costs(chosen), plain(chosen)], turned = 0;
    chips.innerHTML = Object.entries(PRICES).map(([model, [name]]) => `<button type="button" data-model="${model}">${name}</button>`).join('');
    split.innerHTML = `<p class="top"><span></span><b></b></p><svg>${KINDS.map(([, , c], i) => `<path class="rib" fill="${c}" opacity="${[0.55, 0.3, 0.9, 0.5][i]}"/>`).join('')}${[0, 1].map((row) => KINDS.map(([, , c]) => `<path class="seg${row}" fill="${c}" stroke="#161412" stroke-width="2.600" stroke-linejoin="round"/>`).join('')).join('')}${[...KINDS, 0].map((k, i) => `<text dominant-baseline="central" text-anchor="${i ? 'middle' : 'start'}" font-size="15" font-weight="600" fill="${i === 2 ? '#fff' : '#161412'}"/>`).join('')}</svg>
        <ul>${KINDS.map(() => '<li><span></span><b></b></li>').join('')}</ul><p class="sum"><span></span><b></b><span></span><s></s></p>`;
    const cut = (list, wide) => { const all = add(list); let x = 0; return list.map((n) => { const from = x; x += (n / all) * wide; return [from, x]; }); };
    const drawSplit = (t) => { // t: seconds
        const svg = $('svg', split), wide = svg.clientWidth, [a, gap, b] = tablet ? [60, innerHeight * 0.2, 72] : [40, clamp(innerHeight * 0.095, 30, 92), 48];
        if (!wide) return;
        svg.setAttribute('viewBox', `0 0 ${wide} ${a + gap + b}`); svg.style.height = `${a + gap + b}px`;
        const up = cut(REQUEST, wide * ease(t / 0.6)), down = cut(shown.slice(0, 4), wide), flow = ease((t - 0.5) / 0.6), pour = ease((t - 1) / 0.5), all = add(shown.slice(0, 4));
        $$('.rib', svg).forEach((p, i) => {
            const [[x0, x1], [u0, u1]] = [up[i], down[i]], y = a + gap, half = a + gap / 2;
            p.setAttribute('d', `M${x0} ${a}C${x0} ${half} ${u0} ${half} ${u0} ${y}L${u1} ${y}C${u1} ${half} ${x1} ${half} ${x1} ${a}Z`);
            p.style.clipPath = `inset(0 -4px ${((1 - flow) * 100).toFixed(1)}% -4px)`;
        });
        $$('.seg0', svg).forEach((p, i) => p.setAttribute('d', up[i][1] - up[i][0] > 0.6 ? rough(up[i][0], 1, up[i][1] - up[i][0], a - 1) : ''));
        $$('.seg1', svg).forEach((p, i) => p.setAttribute('d', pour > 0.02 && down[i][1] - down[i][0] > 0.6 ? rough(down[i][0], a + gap, down[i][1] - down[i][0], (b - 2) * pour) : ''));
        const [first, ...rest] = $$('text', svg);
        first.textContent = `${say(KINDS[0][0], KINDS[0][1])} ${((REQUEST[0] / add(REQUEST)) * 100).toFixed(0)}%`;
        first.setAttribute('x', 14); first.setAttribute('y', a / 2 + 1); first.setAttribute('opacity', ease((t - 0.3) / 0.3));
        rest.forEach((el, i) => {
            const [from, to] = down[i], part = (shown[i] / all) * 100;
            el.textContent = to - from > 42 ? `${part.toFixed(0)}%` : '';
            el.setAttribute('x', (from + to) / 2); el.setAttribute('y', a + gap + b / 2); el.setAttribute('opacity', ease((t - 1.3) / 0.3));
        });
        $$('li', split).forEach((li, i) => {
            li.style.setProperty('--x', `${((down[i][0] + down[i][1]) / 2).toFixed(1)}px`);
            li.classList.toggle('none', shown[i] / all < 0.03 || t < 1.4);
            text($('b', li), money(shown[i], 3));
        });
        text($('.sum b', split), money(all, 3)); text($('.sum s', split), money(shown[4], 3));
        $('.sum', split).style.opacity = ease((t - 1.6) / 0.4);
    };
    const choose = (model) => {
        const from = [...shown], to = [...costs(model), plain(model)], start = performance.now(), run = ++turned;
        chosen = model;
        $$('button', chips).forEach((b) => flag(b, 'aria-pressed', b.dataset.model === model));
        $$('.models li', mac).forEach((li) => $('button', li).classList.toggle('on', li.dataset.model === model && here === 'cost'));
        const step = (time) => {
            if (run !== turned) return;
            const k = calm.matches ? 1 : ease((time - start) / 450);
            shown = to.map((v, i) => mix(from[i], v, k));
            drawSplit(calm.matches ? 9 : act.cost.t);
            if (k < 1) requestAnimationFrame(step);
        };
        step(start);
    };
    chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(b.dataset.model); });

    // ------------------------------------------------------------------ two subscriptions of $20, and what was used of them (from the page 订阅与账单 of the app)
    const SUBS = [[CC, 'Pro', 46.18, '#ff8552'], [CX, 'Plus', 18.49, '#dcd7cf']], PAID = 20;
    const paid = $('.paid');
    paid.innerHTML = `<svg>${SUBS.map(([, , , c]) => `<path fill="${c}" stroke="#161412" stroke-width="2.600" stroke-linejoin="round"/>`).join('')}<path fill="none" stroke="#161412" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="1 8"/></svg>`
        + SUBS.map(([name, plan], i) => `<div style="--i: ${i}"><p><img src="images/meter/${name === CX ? 'codex' : 'claude'}.svg" alt="">${name} <em>${plan}</em></p><span></span><strong></strong></div>`).join('') + '<p class="line"></p>';
    const drawPaid = (t) => {
        const wide = paid.clientWidth, high = paid.clientHeight, row = $('div', paid).offsetHeight, thick = clamp(row - 60, 26, tablet ? 90 : 50);
        if (!wide) return;
        const unit = (wide - clamp(wide * 0.36, 150, 232)) / SUBS[0][2], marks = $$('path', paid);
        paid.style.setProperty('--bar-high', `${thick}px`);
        SUBS.forEach(([, , worth], i) => {
            const v = worth * ease((t - 0.2 - i * 0.25) / 1), el = $$('div', paid)[i];
            marks[i].setAttribute('d', v > 0.05 ? rough(1.5, i * row + 34, v * unit, thick) : '');
            el.style.setProperty('--x', (v * unit).toFixed(1));
            $('span', el).style.opacity = clamp((v * unit - 66) / 20);
            text($('span', el), money(v)); text($('strong', el), `${(worth / PAID).toFixed(2)}×`);
        });
        const x = 1.5 + PAID * unit;
        marks[2].setAttribute('d', `M${x} 29V${34 + thick + 9}M${x} ${row + 29}V${high - 30}`);
        $('.line', paid).style.setProperty('--x', x.toFixed(1));
        paid.classList.toggle('done', t > 1.5);
    };

    // ------------------------------------------------------------------ the stage
    const acts = $$('.act').map((el) => ({ el, name: el.dataset.scene, stage: $('.stage', el), field: $('.field', el), words: $('.words', el), t: 0, show: -1, on: false }));
    const act = Object.fromEntries(acts.map((a) => [a.name, a]));
    // How the panel is dressed. tight: on small screens it keeps to what the scene is about, so that its type can be large
    const LOOK = { open: ['home', 0, 'short'], glance: ['home', 0, 'focus'], warn: ['home', 0, 'focus'], cost: ['models', 1, ''], worth: ['home', 2, ''], end: ['home', 0, 'short'] };
    let [W, V, small, flat, tablet, here] = [0, 0, false, false, false, ''];
    const wear = (size) => {
        const off = { short: [`[data-tool="${CX}"]`, '.others', '.panel footer'], focus: ['.sum', '.others', '.panel footer'] }[small || flat ? size : ''] || [];
        [`[data-tool="${CX}"]`, '.others', '.panel footer', '.sum'].forEach((what) => $(what, mac).classList.toggle('off', off.includes(what)));
    };
    const dress = (name) => {
        if (name === here) return;
        here = name;
        touched = false;
        const [view, period, size] = LOOK[name] || [];
        if (view) { Object.assign(ui, { view, period, tool: '', open: true }); wear(size); }
        ui.mode = name === 'private' ? 1 : 0;
        ui.hot = ui.extra = 0;
        showMenu(false);
        paint();
        $$('.models li button', mac).forEach((b) => b.classList.toggle('on', name === 'cost' && b.closest('li').dataset.model === chosen));
    };
    const heightOf = ([view, , size]) => { const was = ui.view; ui.view = view; wear(size); $('.home', mac).hidden = view !== 'home'; $('.models', mac).hidden = view === 'home'; const h = panel.offsetHeight; ui.view = was; return h; };
    // Where the menu bar is in a scene: x, y its corner, k its scale, wide its length, roll how far the panel is down
    const HEAD = 43; // from the top of the menu bar to the panel
    const poseOf = (a) => {
        const f = a.f, slim = small && a.name !== 'open' && a.name !== 'end', wide = slim ? 372 : 444, look = LOOK[a.name];
        const away = { x: f.x + (f.w - wide) / 2, y: -90, k: 1, wide, roll: 0 };
        if (a.name === 'window' || ((small || flat) && (a.name === 'cost' || a.name === 'worth'))) return away;
        if (!look) { const k = Math.min(f.w / wide, tablet ? 1.5 : small ? 1 : 1.2); return { x: f.x + (f.w - wide * k) / 2, y: f.y, k, wide, roll: 0 }; }
        const high = HEAD + a.high;
        if (a.name === 'open' || a.name === 'end') { // he stands on the height of the lower edge of the panel, and his cord hangs from the menu bar at 392
            const tall = small || flat ? 0.68 : 0.62, side = 392 + (246 / 340) * (340 / 500) * tall * high, k = Math.min(f.w / side, f.h / high, tablet ? 1.7 : 1.25);
            return { x: f.x + (f.w - side * k) / 2, y: small ? f.y + (f.h - high * k) / 2 : f.y + (f.h - high * k) / 2, k, wide, roll: 1, man: tall * high * k, foot: high * k };
        }
        const k = Math.min(f.w / wide, f.h / (HEAD + (small || flat ? a.high : heightOf(LOOK.glance))), tablet ? 1.9 : 1.35);
        return { x: f.x + (f.w - wide * k) / 2, y: f.y + (small ? 0 : (f.h - (HEAD + heightOf(LOOK.glance)) * k) / 2), k, wide, roll: 1 };
    };
    const win = $('.win'), shelf = $('.win > div');
    let frameEl = null;
    const measure = () => {
        W = root.clientWidth;
        V = acts[0].stage.offsetHeight;
        small = W <= 860 && V > W;
        flat = !small && V <= 520;
        tablet = small && W >= 600;
        wsStops.acts(acts, V);
        const hat = $('.bar').offsetHeight;
        acts.forEach((a) => {
            if (small) {
                const top = hat + (a.name === 'open' ? 12 : 8);
                a.el.style.setProperty('--top', top);
                a.el.style.setProperty('--from', top + a.words.offsetHeight + 16);
            }
            const s = a.stage.getBoundingClientRect();
            if (a.name === 'window' && !small) a.field.style.cssText = `top: ${a.words.offsetTop + a.words.offsetHeight + clamp(V * 0.024, 6, 24)}px; bottom: ${clamp(V * 0.035, 8, 34)}px; left: var(--gutter); right: var(--gutter)`;
            else a.field.style.cssText = '';
            const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = a.field; // without what moves it on a touch screen
            a.f = { x: s.left + x, y, w, h, left: s.left };
        });
        // Its own size first, then the places
        const before = [ui.view, here];
        acts.forEach((a) => { if (LOOK[a.name]) a.high = heightOf(LOOK[a.name]); });
        acts.forEach((a) => {
            a.pose = poseOf(a);
            if (!a.pose.man) return;
            const { x, y, k, man, foot } = a.pose, film = $('.blind', a.el), cord = $('.cord', a.el), left = x + 392 * k - a.f.left, wide = (man * 340) / 500;
            Object.assign(film.style, { height: `${man}px`, left: `${left - (94 / 340) * wide}px`, top: `${y + foot - man * (485 / 500)}px` });
            Object.assign(cord.style, { left: `${left}px`, top: `${y + 20 * k}px`, height: `${Math.max(0, foot - man * (485 / 500) - 20 * k + 2)}px`, width: `${Math.max(2, (4.5 * man) / 500)}px` });
        });
        [ui.view] = before;
        wear(LOOK[here]?.[2]);
        paint();
        ['stuck', 'private'].forEach((name) => act[name].field.style.setProperty('--below', act[name].pose.k * 34 + (small ? 14 : flat ? 12 : 30)));
        // The window: as large as there is room for, and in it the app a little smaller than life
        const f = act.window.f, h = f.h, w = small ? f.w : Math.min(f.w, (h - 30) * 1.95), z = small ? (W < 600 ? 1 : 0.9) : clamp(w / 1380, 0.5, 0.92);
        Object.assign(win.style, { width: `${w}px`, height: `${h}px` });
        act.window.box = { x: f.x + (f.w - w) / 2, y: f.y, w, h };
        if (frameEl) Object.assign(frameEl.style, { width: `${w / z}px`, height: `${(h - 30) / z}px`, transform: `scale(${z})` });
        win.wsZoom = z;
        drawSplit(calm.matches ? 9 : act.cost.t);
        drawPaid(calm.matches ? 9 : act.worth.t);
    };

    // ------------------------------------------------------------------ the main window: a frame with the real thing
    const FRAME = ['The main window of AI Meter, with sample data', 'AI Meter 主窗口，示例数据'];
    let awake = false; // somebody works in it, so a wheel moves what is in it
    const load = () => {
        if (frameEl) return;
        frameEl = Object.assign(document.createElement('iframe'), { src: 'meter-app/index.html', title: say(...FRAME) });
        const z = win.wsZoom;
        Object.assign(frameEl.style, { width: `${win.offsetWidth / z}px`, height: `${(win.offsetHeight - 30) / z}px`, transform: `scale(${z})` });
        frameEl.addEventListener('load', () => {
            frameEl.classList.add('ready');
            const inner = frameEl.contentWindow;
            let busy = -1e9;
            inner.addEventListener('pointerdown', () => { awake = true; });
            inner.addEventListener('wheel', (e) => { // the page goes on when somebody only passes by
                const d = e.deltaY, room = (el) => el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(inner.getComputedStyle(el).overflowY) && (d > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0);
                let el = e.target;
                while (awake && el && el.nodeType === 1 && !room(el)) el = el.parentElement;
                if (awake && el?.nodeType === 1) { busy = e.timeStamp; return; }
                e.preventDefault();
                if (e.timeStamp - busy < 500) { busy = e.timeStamp; return; } // the rest of a push that began in the window
                dispatchEvent(new WheelEvent('wheel', { deltaX: e.deltaX, deltaY: d, deltaMode: e.deltaMode, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, metaKey: e.metaKey, cancelable: true }));
            }, { passive: false, capture: true });
        });
        shelf.append(frameEl);
    };
    const sleep = () => { awake = false; win.classList.remove('is-on'); };
    win.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') awake = false; });
    $('button', win).addEventListener('click', () => win.classList.add('is-on'));

    // ------------------------------------------------------------------ what happens in the scenes; t: seconds since they came on
    const film = (el, n) => { if (el.wsN !== n) { el.wsN = n; el.style.setProperty('--n', n); } };
    const at = (list, ms, again = true) => { // [drawing, milliseconds]
        const whole = list.reduce((sum, [, d]) => sum + d, 0);
        let t = again ? ms % whole : Math.min(ms, whole - 1);
        return list.find(([, d]) => (t -= d) < 0)[0];
    };
    // At the opening he waits until the question has been read (LATE), then he pulls the panel down
    const PULL = [[0, 350], [1, 280], [2, 130], [3, 130], [4, 330], [1, 280], [2, 130], [3, 130], [4, 380]], LATE = 0.9, pulled = (t) => ease((t - 0.62) / 0.36) * 0.5 + ease((t - 1.5) / 0.36) * 0.5;
    const REST = [[0, 2600], [5, 130], [0, 1900], [5, 130]], WAVE = [[0, 300], [6, 210], [7, 210], [6, 210], [7, 210], [6, 210], [7, 210], [6, 900], [0, 2600], [5, 130], [0, 1200]];
    const [SIP, ALARM] = [[[0, 1400], [1, 500], [0, 900], [2, 900], [0, 500], [1, 600], [5, 130], [1, 500]], [[3, 420], [4, 420]]];
    const LOGS = [['06:05:31', 'claude-opus-5-6', 'Bigger login button', '把登录按钮做大一点', 2810, 96210, 1153], ['06:06:04', 'claude-sonnet-5-6', 'Why does this fail?', '这个测试为什么没通过', 1940, 88470, 864], ['06:06:47', 'gpt-6.1-sol', 'One page of settings', '把设置合并到一页', 7360, 74120, 1532]];
    const log = $('.log'), lines = ([time, model, en, cn, input, read, output]) => `{
  "timestamp": <ins data-n="0" data-fly="${clock(Date.parse(`2026-12-25T${time}Z`))}">"2026-12-25T${time}Z"</ins>,
  "cwd": <del>"~/projects/my-app"</del>,
  "message": {
    "content": <del>"${say(en, cn)}"</del>,
    "model": <ins data-n="1" data-fly="${model}">"${model}"</ins>,
    "usage": {
      "input_tokens": <ins data-n="2">${input}</ins>,
      "cache_read_input_tokens": <ins data-n="3">${read}</ins>,
      "output_tokens": <ins data-n="4">${output}</ins>
    }
  }
}`.split('\n').map((l) => `<span>${l}</span>`).join('');
    const LOOP = 6.2;
    let entry = -1, flown = -1;
    const fly = () => { // the numbers go up into the icon
        const field = act.private.field, home = field.getBoundingClientRect(), to = $('.tap svg', mac).getBoundingClientRect();
        $$('ins', log).forEach((el, i) => {
            const from = el.getBoundingClientRect(), chip = Object.assign(document.createElement('i'), { className: 'fly', textContent: el.dataset.fly || el.textContent });
            field.append(chip);
            const [x, y] = [from.left - home.left - 9, from.top - home.top - 3], [dx, dy] = [to.left + to.width / 2 - home.left - chip.offsetWidth / 2 - x, to.top + to.height / 2 - home.top - chip.offsetHeight / 2 - y];
            Object.assign(chip.style, { left: `${x}px`, top: `${y}px`, fontStyle: 'normal' });
            chip.animate([{ transform: 'none', easing: 'cubic-bezier(0.3, 0, 0.7, 1)' }, { transform: `translate(${dx * 0.55}px, ${dy * 0.62}px) scale(0.95)`, offset: 0.6, easing: 'cubic-bezier(0.4, 0, 1, 1)' }, { transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0.6 }], { duration: 820, delay: i * 110, fill: 'both' }).finished.then(() => chip.remove(), () => chip.remove());
        });
    };
    const play = {
        open: (t, a) => film($('.blind', a.el), at(t < LATE || t > LATE + 2.14 ? REST : PULL, (t < LATE ? t : t < LATE + 2.14 ? t - LATE : t - LATE - 2.14) * 1000)),
        end: (t, a) => film($('.blind', a.el), at(t < 2.14 ? PULL : WAVE, (t < 2.14 ? t : t - 2.14) * 1000)),
        stuck: (t, a) => {
            const rows = $$('.term p', a.el), typed = $('[data-type]', a.el);
            [0.2, 1.7, 3.1].forEach((from, i) => rows[i].classList.toggle('on', t > from));
            const n = typed.textContent.length, done = Math.floor(n * part(t, 0.4, 1.4)) / n;
            typed.style.clipPath = done < 1 ? `inset(-4px ${((1 - done) * 100).toFixed(1)}% -4px 0)` : '';
            film($('.stuck', a.el), t < 3.2 ? at([[0, 210], [1, 210], [0, 210], [1, 210], [0, 420], [2, 130]], t * 1000) : t < 5.4 ? at([[3, 170], [4, 170], [3, 170], [5, 170]], t * 1000) : at([[3, 1500], [6, 130], [3, 900], [4, 170], [3, 170], [5, 170]], (t - 5.4) * 1000));
        },
        glance: (t, a) => film($('.coffee', a.el), at(SIP, t * 1000)),
        warn: (t, a) => {
            const n = Math.round(mix(62, 88, ease((t - 0.7) / 1.9)));
            if (here === 'warn' && ui.hot !== n) { ui.hot = n; limits(); bar(); mark(); }
            film($('.coffee', a.el), n >= TURNS_ORANGE ? at(ALARM, t * 1000) : 0);
        },
        cost: (t) => { if (t < 2.3) drawSplit(t); },
        worth: (t) => { if (t < 1.9) drawPaid(t); },
        private: (t) => {
            const turn = calm.matches ? 0 : Math.floor(t / LOOP), s = calm.matches ? 3 : t % LOOP;
            if (entry !== turn) { entry = turn; log.className = 'log'; log.innerHTML = lines(LOGS[turn % LOGS.length]); }
            $$('span', log).forEach((l, i) => l.classList.toggle('on', s > 0.1 + i * 0.05 && s < LOOP - 0.25));
            log.classList.toggle('hidden', s > 1.3);
            log.classList.toggle('kept', s > 1.9);
            if (s > 2.5 && flown !== turn && !calm.matches && t > 0) { flown = turn; fly(); }
            const tokens = LOGS.slice(0, turn % LOGS.length + (s > 3.5 ? 1 : 0)).reduce((sum, l) => sum + l[4] + l[5] + l[6], 0);
            if (here === 'private' && ui.extra !== tokens) { ui.extra = tokens; bar(); }
        },
        light: (t, a) => {
            const k = ease((t - 1.5) / 1);
            film($('.boxes', a.el), t < 1.5 ? at([[0, 260], [1, 260], [0, 260], [2, 260]], t * 1000) : k < 0.45 ? 3 : k < 0.85 ? 4 : at([[5, 1500], [6, 300], [5, 1100], [7, 130]], t * 1000));
            text($('.load span', a.el), String(Math.round(mix(300, 125, k))));
            $('.load', a.el).classList.toggle('less', t > 1.5);
        },
    };

    // ------------------------------------------------------------------ one loop
    let last = 0, ready = !$('.ws-sheet'), minute = 0;
    if (!ready) document.addEventListener('ws:shown', () => setTimeout(() => { ready = true; }, 350), { once: true });
    const frame = (time) => {
        const dt = Math.min(0.1, (time - last) / 1000), y = wsStops.view(time), still = calm.matches;
        last = time;
        // Where the menu bar is: in one scene, or on its way to the next
        const leaves = (i) => (i < acts.length - 1 ? acts[i].to - V * 0.24 : Infinity);
        let i = acts.findIndex((a, n) => y <= leaves(n));
        if (i < 0) i = acts.length - 1;
        const arrive = acts[i].from + V * 0.2, raw = i && y < arrive ? clamp((y - leaves(i - 1)) / (arrive - leaves(i - 1))) : 1;
        const from = acts[Math.max(0, i - 1)], to = acts[i];

        acts.forEach((a, n) => {
            const enter = n ? clamp((y - a.from - V * 0.1) / (V * 0.2)) : 1, leave = n < acts.length - 1 ? clamp((y - a.to + V * 0.3) / (V * 0.2)) : 0;
            const show = still ? Number(enter > 0.5 && leave < 0.5) : ease(enter) * (1 - ease(leave));
            if (show !== a.show) {
                a.show = show;
                if (!wsStops.paged) { a.el.style.setProperty('--show', show.toFixed(3)); a.el.style.setProperty('--slide', still ? 0 : (1 - ease(enter) - ease(leave)).toFixed(3)); }
            }
            const seen = wsStops.paged ? wsStops.words(a.el, ...a.stay) : show, on = seen > 0.6; // on touch screens the words go with the finger
            if (on !== a.on) { a.on = on; a.el.classList.toggle('is-live', on); }
            if (still) a.t = 8;
            else if (on && ready) a.t += dt;
            else if (!seen && !(a === to || (a === from && raw < 1))) { a.t = 0; if (a.name === 'private') entry = flown = -1; }
            if (seen > 0 || a === to) play[a.name]?.(a.t, a);
        });

        const k = still ? Math.round(raw) : ease(raw), [p, q] = [from.pose, to.pose];
        dress((k < 0.5 && i ? from : to).name);
        const down = (a) => a.pose.roll * (a.pose.man && !still ? pulled(a.name === 'open' ? a.t - LATE : a.t) : 1), [r0, r1] = [down(from), down(to)];
        const roll = still ? r1 : mix(r0, r1, r1 < r0 ? ease(raw / 0.5) : ease((raw - 0.45) / 0.55));
        const lift = still ? k : p.roll > q.roll && q.y < 0 ? ease((raw - 0.35) / 0.65) : p.y < 0 ? ease(raw / 0.7) : k;
        const up = wsStops.gone(); // the page goes on after the last scene and takes it along
        const [x, top, size] = [mix(p.x, q.x, p.y < 0 ? 1 : q.y < 0 ? 0 : k), mix(p.y, q.y, lift) - up, p.y < 0 ? q.k : q.y < 0 && raw < 1 ? p.k : mix(p.k, q.k, k)];
        mac.style.transform = `translate(${x.toFixed(2)}px, ${top.toFixed(2)}px) scale(${size.toFixed(4)})`;
        mac.style.setProperty('--wide', `${mix(p.wide, q.wide, p.y < 0 ? 1 : k).toFixed(1)}px`);
        const open = mac.wsOpen = still ? Number(ui.open) : clamp((mac.wsOpen ?? 1) + (ui.open ? dt : -dt) * 4);
        panel.style.setProperty('--roll', (roll * ease(open)).toFixed(4));
        panel.style.visibility = roll * open < 0.002 ? 'hidden' : '';
        mac.classList.toggle('is-there', top + up > -34 * size - 2 && up < V && top < V);
        mac.classList.toggle('bare', here === 'stuck'); // the Mac before there was AI Meter
        mac.classList.toggle('slim', mix(p.wide, q.wide, k) < 420);
        flag($('.tap', mac), 'aria-expanded', roll * open > 0.5);
        rings[0].classList.toggle('on', here === 'glance' && act.glance.t > 0.9 && !touched && raw === 1);
        rings[1].classList.toggle('on', here === 'warn' && act.warn.t > 2.7 && !touched && raw === 1);

        // The window opens out of the button of the panel, and goes away into the icon
        const wide = to.name === 'window' ? k : from.name === 'window' && raw < 1 ? 1 - k : 0, { box } = act.window;
        win.style.visibility = wide > 0.02 ? 'visible' : 'hidden';
        if (wide > 0.02) {
            const entering = to.name === 'window', w = act.worth.pose, v = act.private.pose, spot = !entering ? [v.x + 186 * v.k, v.y + 17 * v.k] : small || flat ? [box.x + box.w / 2, V * 1.1] : [w.x + 70 * w.k, w.y + (HEAD + act.worth.high - 30) * w.k];
            const s = mix(0.05, 1, wide), cx = mix(spot[0], box.x + box.w / 2, wide), cy = mix(spot[1], box.y + box.h / 2, wide);
            win.style.transform = `translate(${(cx - (box.w * s) / 2).toFixed(2)}px, ${(cy - (box.h * s) / 2).toFixed(2)}px) scale(${s.toFixed(4)})`;
            win.style.opacity = clamp(wide * 5);
            win.style.pointerEvents = wide > 0.97 ? 'auto' : 'none';
        } else if (awake || win.classList.contains('is-on')) sleep();
        if (i >= acts.indexOf(act.cost) && raw === 1) load();

        if (time - minute > 1000) { minute = time; tick(); }
        requestAnimationFrame(frame);
    };

    const copy = $('.copy');
    copy.addEventListener('click', () => {
        const before = copy.innerHTML, done = () => { copy.textContent = say(copy.dataset.doneEn, copy.dataset.doneZh); setTimeout(() => { copy.innerHTML = before; }, 1800); };
        navigator.clipboard?.writeText($('pre code').textContent.trim()).then(done, () => getSelection().selectAllChildren($('pre code')));
    });
    const speak = () => {
        words();
        if (frameEl) frameEl.title = say(...FRAME);
        text($('.split .top span'), say('Tokens in one request', '一次请求的 Token')); text($('.split .top b'), add(REQUEST).toLocaleString('en-US'));
        $$('.split li span').forEach((el, i) => text(el, say(KINDS[i][0], KINDS[i][1])));
        const [apart, together] = $$('.split .sum span'); text(apart, say('By kind', '分开计价')); text(together, say('All as input', '全按普通输入'));
        text($('.paid .line'), say('paid $20', '实付 $20'));
        entry = -1;
    };
    // The bars of a phone browser come and go while scrolling; only a new width needs a new layout there
    let wideNow = innerWidth;
    addEventListener('resize', () => { if (wsStops.paged && innerWidth === wideNow) return; wideNow = innerWidth; measure(); if (wsStops.paged) setTimeout(measure, 350); });
    addEventListener('load', measure);
    document.addEventListener('ws:language', () => { speak(); measure(); });
    document.fonts.ready.then(measure);
    speak();
    choose(chosen);
    measure();
    requestAnimationFrame(frame);
})();
