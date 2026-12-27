// The window around the pages of Argus AI Usage. In the Mac app the sidebar and the toolbar are native (mac/Dashboard*.swift, version 1.8.0); here they are drawn
// again with the same order, words, sizes and colours. The pages tell the window what they show as a message, and hear from it as an event, as in the app.
// The icons are from Lucide (THIRD_PARTY.md), in place of those of the system.
(() => {
    const [side, top, note] = ['#side', '#top', '#note'].map((what) => document.querySelector(what)), $ = (what, from = document) => from.querySelector(what);
    const zh = () => window.argusChinese(), say = (en, cn) => (zh() ? cn : en), safe = (text) => String(text).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt()};`);
    const ICONS = {
        overview: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
        reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
        live: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
        usage: '<path d="M3 21h18"/><path d="M6 17v-6"/><path d="M10 17V5"/><path d="M14 17V9"/><path d="M18 17v-4"/>',
        billing: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/><path d="M6 14h2"/>',
        prices: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
        accounts: '<path d="M17.925 20.056a6 6 0 0 0-11.851.001"/><circle cx="12" cy="11" r="4"/><circle cx="12" cy="12" r="10"/>',
        sources: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
        sync: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
        backup: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11"/>',
        island: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8h20"/>',
        general: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
        privacy: '<path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
        search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>', panel: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>', back: '<path d="m15 18-6-6 6-6"/>', forward: '<path d="m9 18 6-6-6-6"/>', down: '<path d="m6 9 6 6 6-6"/>', check: '<path d="M20 6 9 17l-5-5"/>',
        date: '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>', again: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
        bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
        rang: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M11.68 2.009A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673c-.824-.85-1.678-1.731-2.21-3.348"/><circle cx="18" cy="5" r="3" fill="currentColor"/>',
        quota: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    };
    const icon = (name, size = 16, pen = 1.75) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${pen}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
    const DONE = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#22c55e"/><path d="m7.5 12.4 3 3 6-6.6" fill="none" stroke="#10251a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // One subject, one place. A page with several views has them as [route, name]
    const PAGES = {
        overview: ['Overview', '总览', '0'], reset: ['One Reset', 'One Reset', 'reset'], live: ['Live Sessions', '实时会话', '5'],
        usage: ['Usage Analysis', '用量分析', '6', [['6', 'Time', '时间'], ['1', 'Platform', '平台'], ['2', 'Model', '模型'], ['3', 'Project', '项目']]],
        billing: ['Bills & budgets', '账单与预算', '4', [['4', 'Bills', '账单'], ['budgets', 'Project budgets', '项目预算'], ['api', 'API statements', 'API 对账']]],
        prices: ['Prices & rates', '价格与汇率', 'prices', [['prices', 'Model prices', '模型价格'], ['rates', 'FX rates', '汇率']]],
        accounts: ['Account', '账号', 'accounts'], sources: ['Data Sources', '数据来源', 'sources'], sync: ['Device sync', '设备同步', 'sync'], backup: ['Import & Backup', '导入与备份', 'backup'],
        island: ['Island & menu bar', '灵动岛与菜单栏', 'island'], general: ['General', '通用', 'general'], privacy: ['Privacy', '隐私', 'privacy'],
    };
    const GROUPS = [['Now', '现在', 'overview', 'reset', 'live'], ['Usage & spending', '用量与花费', 'usage', 'billing', 'prices'], ['Data & connections', '数据与连接', 'accounts', 'sources', 'sync', 'backup'], ['Settings', '设置', 'island', 'general', 'privacy']];
    const ELSE = { monitoring: 'general', gateway: 'sources' }, DATED = ['overview', 'usage', 'billing'];
    const name = (page) => say(...PAGES[page]), of = (route) => ELSE[route] || Object.keys(PAGES).find((p) => PAGES[p][2] === route || PAGES[p][3]?.some((t) => t[0] === route)) || 'overview';

    let seen = null, open = ''; // what the pages said last; which menu is open
    const last = {}; // the view of every page that was open last
    const tell = (key, value = '') => dispatchEvent(new CustomEvent('argus-native', { detail: { key, value } }));
    const go = (page) => tell('goto', last[page] || PAGES[page][2]);
    window.argusGo = (route) => (seen ? tell('goto', route) : (first = route));
    let first = '';

    side.innerHTML = `<p class="lights" aria-hidden="true"><i></i><i></i><i></i></p><button type="button" class="round" data-do="fold">${icon('panel', 17)}</button><label class="find">${icon('search', 14, 2)}<input type="search" autocomplete="off" spellcheck="false"></label><div class="list"></div><button type="button" class="row state" data-do="sync"></button>`;
    const find = $('input', side), list = $('.list', side), state = $('.state', side);
    const row = (page, more = '', on = false) => `<button type="button" class="row${on ? ' on' : ''}" data-page="${page}"${on ? ' aria-current="page"' : ''}>${icon(page)}<span>${name(page)}</span>${more}</button>`;
    const badge = (page) => (page === 'reset' && seen.nextReset ? `<em>${seen.unread ? '<i class="new"></i>' : ''}${safe(seen.nextReset)}</em>` : page === 'live' && seen.running ? `<em><i class="run"></i>${seen.running}</em>` : '');
    const rows = () => {
        const now = of(seen.route), asked = find.value.trim().toLowerCase();
        if (!asked) { list.innerHTML = GROUPS.map(([en, cn, ...pages]) => `<h2>${say(en, cn)}</h2>${pages.map((p) => row(p, badge(p), p === now)).join('')}`).join(''); return; }
        const hits = Object.keys(PAGES).filter((p) => [...PAGES[p].slice(0, 2), ...(PAGES[p][3] || []).flat(), ...[PAGES[p][2], ...(PAGES[p][3] || []).map((t) => t[0])].flatMap((r) => seen.terms?.[r] || [])].some((w) => String(w).toLowerCase().includes(asked)));
        list.innerHTML = `<h2>${say('Search results', '搜索结果')}</h2>${hits.map((p) => row(p)).join('') || `<p>${say('No matches', '没有找到相关功能')}</p>`}`;
    };
    const bar = () => {
        const page = of(seen.route), views = PAGES[page][3], off = seen.modal ? ' disabled' : '', period = DATED.includes(page) && seen.period, alerts = seen.alerts || [];
        const at = document.activeElement?.closest?.('#top [data-do]')?.dataset.do;
        top.innerHTML = `<div class="glass pair"><button type="button" class="round" data-do="unfold" aria-label="${say('Show the sidebar', '显示侧栏')}">${icon('panel', 17)}</button><button type="button" data-do="back" aria-label="${say('Back', '返回')}"${seen.back && !seen.modal ? '' : ' disabled'}>${icon('back', 18, 2)}</button><button type="button" data-do="forward" aria-label="${say('Forward', '前进')}"${seen.forward && !seen.modal ? '' : ' disabled'}>${icon('forward', 18, 2)}</button></div>
            ${views ? `<div class="glass tabs" role="group" aria-label="${name(page)}">${views.map(([route, en, cn]) => `<button type="button" data-do="goto:${route}" aria-pressed="${route === seen.route}"${off}>${say(en, cn)}</button>`).join('')}</div>` : ''}
            <div class="end">${period ? `<div class="glass"><button type="button" class="when" data-do="menu:period" aria-expanded="${open === 'period'}"${off}>${icon('date', 15, 1.9)}<span>${safe(period.options.find((o) => o.id === period.id)?.label || period.id)}</span>${icon('down', 11, 2.6)}</button></div>` : ''}<div class="glass pair"><button type="button" data-do="sync" class="${seen.busy ? 'busy' : ''}" aria-label="${say('Sync now', '立即同步')}"${off}>${icon('again', 16, 1.9)}</button><button type="button" data-do="menu:alerts" aria-expanded="${open === 'alerts'}" aria-label="${say('Alerts', '提醒')}"${off}>${icon(alerts.length ? 'rang' : 'bell', 17)}</button></div></div>
            ${open === 'period' && period ? `<div class="menu">${period.options.filter((o) => o.id !== '自定义').map((o) => `<button type="button" data-do="period:${safe(o.id)}" aria-pressed="${o.id === period.id}">${icon('check', 13, 2.6)}<span>${safe(o.label)}</span>${o.note ? `<small>${safe(o.note)} Token</small>` : ''}</button>`).join('')}</div>` : ''}
            ${open === 'alerts' ? `<div class="menu wide"><p>${say('Alerts', '提醒')}<button type="button" data-do="page:reset">${say('Alert settings', '提醒设置')}</button></p>${alerts.map((a) => `<button type="button" data-do="page:${a.kind === 'quota' ? 'reset' : 'billing'}">${icon(a.kind === 'quota' ? 'quota' : 'billing', 17)}<span>${safe(a.title)}<small>${safe(a.detail)}</small></span></button>`).join('') || `<p class="none">${say('No pending alerts', '没有需要处理的提醒')}</p>`}</div>` : ''}`;
        if (at) $(`[data-do="${CSS.escape(at)}"]`, top)?.focus({ preventScroll: true });
    };
    const draw = () => {
        if (!seen || seen.loading) return;
        find.placeholder = say('Search', '搜索功能'); find.setAttribute('aria-label', find.placeholder);
        side.setAttribute('aria-label', say('Pages', '页面')); $('[data-do="fold"]', side).setAttribute('aria-label', say('Hide the sidebar', '收起侧栏'));
        rows(); bar();
        state.innerHTML = `${DONE}<span>${safe(seen.sync || '')}</span>`; state.classList.toggle('busy', !!seen.busy); state.disabled = !!seen.busy;
        document.body.classList.toggle('modal', !!seen.modal);
        note.innerHTML = seen.toast ? `<button type="button" data-do="toast">${safe(seen.toast)}</button>` : '';
    };
    const does = {
        fold: () => document.body.classList.add('folded'), unfold: () => document.body.classList.remove('folded'), menu: (which) => { open = open === which ? '' : which; bar(); }, page: go, goto: (route) => tell('goto', route),
        back: () => tell('back'), forward: () => tell('forward'), sync: () => tell('sync'), toast: () => tell('toast'), period: (id) => tell('period', id),
    };
    addEventListener('click', (e) => {
        const b = e.target.closest?.('[data-do], [data-page]');
        if (b?.dataset.page) { find.value = ''; go(b.dataset.page); rows(); return; }
        const [what, value] = (b?.dataset.do || '').split(':');
        if (open && what !== 'menu') { open = ''; bar(); }
        does[what]?.(value);
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { open = ''; bar(); } });
    find.addEventListener('input', () => seen && rows());
    find.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('.row', list)?.click(); });

    // ---- What a page of the Mac app finds around it
    const alarm = { permission: 'allowed', reset: false, early: 0, threshold: false, notices: false, muted: [] };
    window.webkit = { messageHandlers: {
        nativeDashboard: { postMessage: (text) => {
            const was = seen?.route;
            seen = JSON.parse(text);
            if (seen.loading) return;
            last[of(seen.route)] = seen.route;
            if (seen.route !== was) scrollTo(0, 0);
            draw();
            if (first) { const to = first; first = ''; setTimeout(() => tell('goto', to)); }
        } },
        reminders: { postMessage: async (text) => {
            const { op, mute, unmute, ...edit } = JSON.parse(text);
            if (op === 'change') { Object.assign(alarm, edit); if (mute) alarm.muted = [...alarm.muted, mute]; if (unmute) alarm.muted = alarm.muted.filter((m) => m !== unmute); }
            return JSON.stringify({ ok: true, ...alarm });
        } },
    } };
})();
