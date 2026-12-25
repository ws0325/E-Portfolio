// AI Meter's own main window, without the Mac around it. app.js and app.css in this folder are the front end of github.com/ws0325/ai-meter,
// built (version 1.3.3) and changed in one place only: its icon is looked for in this folder. This script takes the place of its local service: a made-up ledger and one fixed moment, so the numbers are always
// the same. Nothing is saved and nothing is sent anywhere. ai-meter.html shows the window in a frame.
(() => {
    const NOW = Date.parse('2026-12-25T14:05:20+08:00'), DAY = 864e5, HOUR = 36e5, ZONE = 8 * HOUR;
    const today = Math.floor((NOW + ZONE) / DAY) * DAY - ZONE, iso = (days) => new Date(today + ZONE + days * DAY).toISOString().slice(0, 10);

    // ---- The ledger: four weeks of three tools
    let seed = 20261225;
    const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const near = (a, wide) => Math.max(1, Math.round(a * (1 + (random() + random() + random() - 1.5) * wide)));
    const TOOLS = [
        { platform: 'Claude Code', provider: 'Anthropic', vendor: 'Anthropic', per: 58, models: [['claude-opus-5-6', 0.62], ['claude-sonnet-5-6', 0.38]], read: 92000, fresh: 2600, write: 5200, output: 1250, wait: 14 },
        { platform: 'Codex', provider: 'OpenAI', vendor: 'OpenAI', per: 30, models: [['gpt-6.1-sol', 0.7], ['gpt-6.3-astra', 0.3]], read: 78000, fresh: 7200, write: 0, output: 1500, wait: 17 },
        { platform: 'OpenCode', provider: 'Z.AI', vendor: '智谱', per: 9, models: [['GLM-5.3', 1]], read: 46000, fresh: 5200, write: 0, output: 1300, wait: 11 },
    ];
    // How much was done on each of the last 28 days, and today up to now
    const LOAD = [0.5, 0.2, 0.15, 0.7, 0.62, 0.8, 0.55, 0.74, 0.24, 0.3, 0.9, 0.66, 0.78, 0.98, 0.6, 0.3, 0.4, 1.02, 0.85, 1.24, 0.9, 1.12, 0.46, 0.34, 0.96, 1.3, 1.06, 1.18, 0.78];
    const events = LOAD.flatMap((load, d) => TOOLS.flatMap((tool) => Array.from({ length: near(tool.per * load, 0.4) }, (_, i) => {
        const day = today - (LOAD.length - 1 - d) * DAY, last = day === today ? NOW - 9e4 : day + 23.4 * HOUR;
        let q = random();
        const timestamp = Math.round(day + 9.6 * HOUR + random() * (last - day - 9.6 * HOUR));
        const model = (tool.models.find(([, share]) => (q -= share) < 0) || tool.models[0])[0], id = `${tool.platform}-${d}-${i}`;
        const read = near(tool.read, 1.1), write = tool.write && near(tool.write, 1.2), output = near(tool.output, 1.3), input = near(tool.fresh, 1.2) + read + write;
        return { id, request: id, timestamp, platform: tool.platform, client: tool.platform, provider: tool.provider, vendor: tool.vendor, model, device: '示例 Mac', project: 'abc'[Math.floor(random() ** 1.5 * 3)], session: `${d}-${i % 6}`, source: '示例数据', confidence: '记录', requests: 1, duration: near(tool.wait * 1000, 1.3), input, output, read, ...(write && { write, writeLong: 0 }), total: input + output };
    })));

    const RATES = [['11-26', 6.6602, 4.1175], ['11-27', 6.6544, 4.1225], ['11-30', 6.6525, 4.125], ['12-01', 6.6646, 4.133], ['12-02', 6.6605, 4.163], ['12-03', 6.6587, 4.1685], ['12-04', 6.6706, 4.188], ['12-07', 6.6657, 4.163], ['12-08', 6.6735, 4.1425], ['12-09', 6.6744, 4.1335], ['12-10', 6.6722, 4.147],
        ['12-11', 6.6806, 4.173], ['12-14', 6.692, 4.174], ['12-15', 6.6986, 4.18], ['12-16', 6.7118, 4.181], ['12-17', 6.7051, 4.1825], ['12-18', 6.7038, 4.186], ['12-21', 6.7042, 4.187], ['12-22', 6.7065, 4.1755], ['12-23', 6.703, 4.17], ['12-24', 6.6791, 4.159]];

    // ---- What the local service knows besides: the reference prices of shared/pricing.ts, exchange rates, accounts and folders
    const price = (model, source, input, output, read, write = 0, more = {}) => ({ id: `base-${model}`, model, source, input, output, read, write, from: '2026-12-24', currency: 'USD', reference: true, ...more });
    const OPENAI = 'https://developers.openai.com/api/docs/pricing', CLAUDE = 'https://platform.claude.com/docs/en/about-claude/pricing', GLM = 'https://docs.z.ai/guides/overview/pricing';
    const long = { longAt: 272000, longFactor: 2, outFactor: 1.5 };
    const limit = (platform, minutes, percent, reset, plan) => ({ id: `${platform}-${minutes}`, platform, name: platform, minutes, percent, reset: NOW + reset, at: NOW - 74e3, plan, origin: '账号' });
    const windows = [limit('Claude Code', 300, 62, 2.08 * HOUR, 'pro'), limit('Claude Code', 10080, 48, 74.9 * HOUR, 'pro'), limit('Codex', 300, 27, 3.25 * HOUR, 'plus'), limit('Codex', 10080, 35, 103.4 * HOUR, 'plus')];
    const account = (name, platform) => ({ checked: NOW - 74e3, message: `${name} 额度已更新`, linked: true, verified: true, windows: windows.filter((w) => w.platform === platform) });
    const folder = (key, dir, tool, files) => {
        const own = events.filter((e) => e.platform === tool);
        return own.length ? { key, dir, installed: true, enabled: true, exists: true, status: '已检查', checked: NOW - 42e3, files, skipped: 0, added: 0, latest: Math.max(...own.map((e) => e.timestamp)) } : { key, dir, installed: false, enabled: false, exists: false, status: '未授权' };
    };
    const state = {
        events, windows, cloud: [], checking: [], previousClaude: [], busy: false, full: true, epoch: 'sample', version: 1, device: '示例 Mac', lastSync: NOW - 42e3, quotaMinutes: 5, quotaDisplay: 'used',
        prefs: { zone: 'Asia/Kuala_Lumpur', theme: 'light', currency: 'USD', threshold: 85, interval: 300 },
        names: { a: '示例项目 A', b: '示例项目 B', c: '示例项目 C' },
        accounts: { claude: account('Claude', 'Claude Code'), codex: account('Codex', 'Codex') },
        claudeAuth: { state: 'signedIn', method: 'claude.ai', plan: 'pro', checked: NOW - 74e3, differentDir: false },
        prices: [price('gpt-6.3-astra', OPENAI, 8, 40, 0.4, 10, { writeLong: 20, ...long }), price('gpt-6.1-sol', OPENAI, 2, 10, 0.1, 2.5, { writeLong: 5, ...long }), price('claude-opus-5-6', CLAUDE, 4, 20, 0.2, 5, { writeLong: 8 }), price('claude-sonnet-5-6', CLAUDE, 2, 10, 0.1, 2.5, { writeLong: 4 }), price('GLM-5.3', GLM, 1.4, 4.4, 0.26)],
        fx: RATES.map(([day, CNY, MYR]) => ({ id: `2026-${day}`, day: `2026-${day}`, source: 'Frankfurter · ECB', CNY, MYR })),
        expenses: [['Claude Code', -11, 'Pro'], ['Codex', -8, 'Plus']].map(([platform, from, plan], i) => ({ id: `b${i}`, platform, client: platform, day: iso(from), renew: iso(from + 31), currency: 'USD', amount: 20, kind: '订阅', plan })),
        sources: [folder('codex', '~/.codex/sessions', 'Codex', 46), folder('archive', '~/.codex/archived_sessions'), folder('claude', '~/.claude/projects', 'Claude Code', 83), folder('claudeDesktop', '~/Library/Application Support/Claude/claude-code-sessions'), folder('gemini', '~/.gemini/tmp'), folder('qwen', '~/.qwen/projects'), folder('kimi', '~/.kimi/sessions'), folder('zcode', '~/.zcode/cli'), folder('opencode', '~/.local/share/opencode', 'OpenCode', 1)],
    };

    // ---- The clock of the app: that moment, and it goes on from there
    const Clock = Date, opened = Clock.now(), now = () => NOW + (Clock.now() - opened);
    window.Date = class extends Clock { constructor(...parts) { if (parts.length) super(...parts); else super(now()); } static now() { return now(); } };

    // ---- The answers of the service. What would change the ledger or an account is turned down in the words the app then shows
    const pause = (ms) => new Promise((done) => setTimeout(done, ms));
    const answers = {
        state: ({ epoch }) => (epoch === state.epoch ? { ...state, events: [], full: false } : state),
        prefs: (b) => { Object.assign(state.prefs, b); return {}; },
        sync: async () => { await pause(900); state.lastSync = now(); return { message: '本机新增 0 条 · Claude 新增 0 条 · 最近用量 12/25 14:03' }; },
        'quota-display': ({ display }) => { state.quotaDisplay = display; return { display, message: display === 'used' ? '已切换为已用额度' : '已切换为剩余额度' }; },
        'quota-interval': ({ minutes }) => { state.quotaMinutes = minutes; return { message: minutes ? '已开启账号自动刷新' : '账号已改为手动刷新' }; },
        'refresh-linked': () => ({ updated: 0 }),
        'account-check': async ({ provider, disconnect }) => { if (disconnect) return answers.none(); await pause(900); state.accounts[provider].checked = now(); return { message: `${provider === 'claude' ? 'Claude' : 'Codex'} 额度已更新` }; },
        none: () => { throw Error('这里是网页演示，不会改动账本和账号'); },
    };
    const send = window.fetch;
    window.fetch = async (url, options = {}) => {
        const op = /^\/api\/([\w-]+)$/.exec(String(url))?.[1];
        if (!op) return send(url, options);
        try { return Response.json(await (answers[op] || answers.none)(JSON.parse(options.body || '{}'))); } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
    };
})();
