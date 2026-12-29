// The main window of QuotaWink, without the computer around it. app.js and app.css in this folder are the front end of github.com/ws0325/quotawink, built
// (version 2.0.0) and changed in two places only: its icon is looked for in this folder, and a reset that is made up is not laid at the door of a real person.
// window.js draws what the Mac draws around it. This script takes the place of its local service: a made-up ledger and one fixed moment, so the numbers are
// always the same. Nothing is saved and nothing is sent anywhere. argus-ai-usage.html shows the window in a frame, in the language of the page: ?zh or
// nothing, argusLanguage() while it is open, and argusClock() to begin again at that moment.
(() => {
    const NOW = Date.parse('2026-12-28T23:12:48+08:00'), DAY = 864e5, HOUR = 36e5, ZONE = 8 * HOUR;
    const today = Math.floor((NOW + ZONE) / DAY) * DAY - ZONE, iso = (days) => new Date(today + ZONE + days * DAY).toISOString().slice(0, 10);
    let zh = location.search === '?zh';

    // ---- The prices of the makers (24 December 2026), in dollars for a million tokens: input, output, read from the cache, written to it (for five minutes, for an hour)
    const OPENAI = 'https://developers.openai.com/api/docs/pricing', CLAUDE = 'https://platform.claude.com/docs/en/about-claude/pricing', GOOGLE = 'https://aistudio.google.com/docs/pricing';
    const price = (model, source, input, output, read, write = 0, more = {}) => ({ id: `base-${model}`, model, source, input, output, read, write, from: '2026-12-24', currency: 'USD', reference: true, ...more });
    const prices = [price('claude-opus-4-6', CLAUDE, 5, 25, 0.5, 6.25, { writeLong: 10 }), price('claude-sonnet-4-6', CLAUDE, 3, 15, 0.3, 3.75, { writeLong: 6 }), price('gpt-5.4', OPENAI, 2.5, 15, 0.25, 0, { longAt: 272000, longFactor: 2, outFactor: 1.5 }),
        price('gpt-5.4-mini', OPENAI, 0.75, 4.5, 0.075), price('gemini-3-pro', GOOGLE, 2, 12, 0.2, 0, { longAt: 200000, longFactor: 2, outFactor: 1.5 })];
    const costs = Object.fromEntries(prices.map((p) => [p.model, p])), cost = (e) => { const p = costs[e.model]; return ((e.input - e.read - (e.write || 0)) * p.input + e.read * p.read + (e.write || 0) * p.write + e.output * p.output) / 1e6; };

    // ---- The ledger: a year with three tools, call by call, a little more of it every month. day: tokens on an ordinary day in December, since: days ago. worth: what the tokens of
    // December cost at the prices above. The three plans are 60 dollars together, the tokens 96 + 68 + 40 = 204, and 204 / 60 = 3.4
    const TOOLS = [
        { key: 'claude', platform: 'Claude Code', provider: 'Anthropic', vendor: 'Anthropic', models: ['claude-opus-4-6', 'claude-sonnet-4-6'], often: 4, worth: 96, day: 1.72e6, since: 371, output: 0.018, read: 0.87, write: 0.5, wait: 14 },
        { key: 'codex', platform: 'Codex', provider: 'OpenAI', vendor: 'OpenAI', models: ['gpt-5.4', 'gpt-5.4-mini'], often: 4, worth: 68, day: 2.6e6, since: 268, output: 0.02, read: 0.86, write: 0, wait: 17 },
        { key: 'gemini', platform: 'Gemini · Antigravity', provider: 'Google', vendor: 'Google', models: ['gemini-3-pro'], often: 5, worth: 40, day: 2.0e6, since: 121, output: 0.022, read: 0.84, write: 0, wait: 12 },
    ];
    let seed = 20261228;
    const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const DECEMBER = 27; // days before today that belong to this month
    const events = TOOLS.flatMap((tool, n) => {
        const line = (ago, i, all, timestamp) => {
            const windows = i % 7 === 6, output = all * tool.output * (0.8 + random() * 0.4), input = all - output, read = input * Math.min(0.97, tool.read * (0.94 + random() * 0.12)), write = tool.write * (input - read), id = `${tool.key}-${ago}-${i}`;
            return { id, request: id, timestamp, platform: tool.platform, client: tool.platform, provider: tool.provider, vendor: tool.vendor, model: tool.models[(ago + i) % 5 < tool.often ? 0 : 1], device: windows ? 'wind' : 'mac', project: 'abc'[(ago * 3 + i * 2 + n) % 7 % 3],
                session: `${ago}-${i >> 2}`, source: windows ? 'device-sync' : tool.key, confidence: '记录', requests: 1, duration: Math.round(tool.wait * 1000 * (0.5 + ((ago * 7 + i * 3) % 11) / 10)), input, output, read, ...(write && { write, writeLong: 0 }) };
        };
        const year = [], month = [];
        for (let ago = tool.since; ago >= 0; ago--) {
            const day = today - ago * DAY, weekday = new Date(day + ZONE).getUTCDay() % 6 !== 0, mood = 0.55 + random() * 0.9;
            if (ago > DECEMBER && random() < (ago > 296 && ago < 312 ? 0.9 : weekday ? 0.1 : 0.5)) continue;
            const all = tool.day * mood * (weekday ? 1 : 0.45) * (ago > DECEMBER ? Math.max(0.04, 0.9 - ((ago - DECEMBER) / (tool.since - DECEMBER)) * 0.95) : 1), calls = Math.max(1, Math.round(all / 11e4)), from = day + (9.2 + random()) * HOUR, to = ago ? day + (21.5 + random() * 2) * HOUR : NOW - 9e4;
            for (let i = 0; i < calls; i++) (ago > DECEMBER ? year : month).push(line(ago, i, (all / calls) * (0.7 + random() * 0.6), from + ((to - from) * (i + (i < calls - 1 ? random() * 0.8 : 1))) / calls));
        }
        const k = tool.worth / month.reduce((sum, e) => sum + cost(e), 0);
        return [...year, ...month.map((e) => ({ ...e, input: e.input * k, output: e.output * k, read: e.read * k, ...(e.write && { write: e.write * k }) }))];
    }).map((e) => { for (const part of ['timestamp', 'input', 'output', 'read', 'write']) if (e[part]) e[part] = Math.round(e[part]); return { ...e, total: e.input + e.output }; });

    // ---- What the local service knows besides: exchange rates, accounts and folders
    const RATES = [['11-26', 6.6602, 4.1175], ['11-27', 6.6544, 4.1225], ['11-30', 6.6525, 4.125], ['12-01', 6.6646, 4.133], ['12-02', 6.6605, 4.163], ['12-03', 6.6587, 4.1685], ['12-04', 6.6706, 4.188], ['12-07', 6.6657, 4.163], ['12-08', 6.6735, 4.1425], ['12-09', 6.6744, 4.1335], ['12-10', 6.6722, 4.147],
        ['12-11', 6.6806, 4.173], ['12-14', 6.692, 4.174], ['12-15', 6.6986, 4.18], ['12-16', 6.7118, 4.181], ['12-17', 6.7051, 4.1825], ['12-18', 6.7038, 4.186], ['12-21', 6.7042, 4.187], ['12-22', 6.7065, 4.1755], ['12-23', 6.703, 4.17], ['12-24', 6.6791, 4.159]];
    const GEMINI = 'Gemini · Antigravity';
    const limit = (platform, minutes, percent, reset, plan) => ({ id: `${platform}-${minutes}`, platform, name: platform, minutes, percent, reset: NOW + reset * 1000, at: NOW, plan, origin: '账号' });
    const reading = (message, windows) => ({ checked: NOW, message, linked: true, verified: true, windows });
    const read = {
        claude: reading('Claude 额度已更新', [limit('Claude Code', 300, 46, 5100, 'pro'), limit('Claude Code', 10080, 38, 302400, 'pro')]),
        codex: reading('Codex 额度已更新', [limit('Codex', 300, 24, 9240, 'plus'), limit('Codex', 10080, 72, 198000, 'plus')]),
        gemini: reading('Gemini 额度已更新', [limit(GEMINI, 300, 18, 13500, 'AI Pro'), limit(GEMINI, 10080, 31, 453600, 'AI Pro')]),
    };
    // Up to three accounts of a platform, read only. Here a second one at Codex, on the free plan: three subscriptions, four accounts
    const slot = (id, label, primary, account) => ({ id, label, primary, isSystem: id === 'default', everConnected: true, createdAt: NOW - (primary ? 90 : 20) * DAY, reading: account });
    const pool = (slots) => ({ primaryId: 'default', slots, multiAccountSupported: true, summary: { totalCount: slots.length, verifiedCount: slots.length, availableCount: slots.length, exhaustedCount: 0, ...(slots.length > 1 && { bestSlotId: slots[1].id }) } });
    const second = reading('Codex 额度已更新', [limit('Codex', 10080, 12, 421000, 'Free')]);
    // Who is at work: Claude Code has been waiting for four minutes, Codex runs a command, Gemini is thinking
    const session = (key, provider, model, state, tokensPerSecond, sessionTokens, elapsedSeconds, project) => ({ sessionKey: key, provider, model, state, tokensPerSecond, sessionTokens, elapsedSeconds, project, updatedAt: NOW, activeUntil: NOW + 9 * HOUR, leaseUntil: NOW + 9 * HOUR, until: NOW + 9 * HOUR });
    // One Reset: a reset for everybody is announced for the next morning, by eight o'clock: in 08:47:12. Made up like everything here, and nobody is named
    const post = (id, user, at, more) => ({ id, announcedAt: at, confirmed: true, url: `https://x.com/${user}/status/${id}`, ...more }); // the app only counts addresses of this form; there are no such posts
    const feed = (source, more = {}) => ({ enabled: true, source, unread: false, failed: false, checkedAt: NOW - 42e4, ...more });
    const announced = post('3', 'thsottiaux', today + 20.4 * HOUR, { effectiveAt: today + DAY + 8 * HOUR, byTime: true });
    const before = post('1', 'thsottiaux', NOW - 151 * HOUR, { effectiveAt: NOW - 150 * HOUR }), weekly = post('2', 'ClaudeDevs', NOW - 78 * HOUR, { effectiveAt: NOW - 77 * HOUR });
    const folder = (key, dir, tool, files) => {
        const own = events.filter((e) => e.platform === tool && e.device === 'mac');
        return own.length ? { key, dir, installed: true, enabled: true, exists: true, status: '已检查', checked: NOW - 5e3, files, skipped: 0, added: 0, latest: Math.max(...own.map((e) => e.timestamp)) } : { key, dir, installed: false, enabled: false, exists: false, status: '未授权' };
    };
    const state = {
        events, prices, windows: Object.values(read).flatMap((r) => r.windows), cloud: [], budgets: [], checking: [], previousClaude: [], busy: false, full: true, epoch: 'sample', version: 1, device: 'mac', os: 'Mac', lastSync: NOW, quotaMinutes: 5, quotaDisplay: 'used', welcome: false, firstScan: null, systemLanguage: 'en',
        prefs: { zone: 'Asia/Kuala_Lumpur', theme: 'dark', currency: 'USD', threshold: 80, interval: 300 },
        accounts: read, checkingSlots: [], accountProfiles: { claude: pool([slot('default', '默认账号', true, read.claude)]), codex: pool([slot('default', '默认账号', true, read.codex), slot('5e0c9a41b7d2', 'Side', false, second)]), gemini: pool([slot('default', '默认账号', true, read.gemini)]) },
        liveSessions: [session('s1', 'Claude Code', 'claude-opus-4-6', 'awaiting', null, 21100, 240, 'a'), session('s2', 'Codex', 'gpt-5.4', 'executing', 48, 34700, 312, 'b'), session('s3', GEMINI, 'gemini-3-pro', 'thinking', null, 9280, 41, 'c')],
        oneReset: { unread: true, feeds: { codex: feed('https://codex-reset.com/', { unread: true, latest: announced, previous: before, next: announced }), claude: feed('https://clauderesets.com/', { latest: weekly, previous: weekly }), gemini: feed('https://agyresets.com/', { enabled: false, checkedAt: undefined }) } },
        islandPreferences: { islandSlotCount: 2, islandMode: 'smart', islandPinnedProviders: ['codex', 'claude'] }, storagePath: '~/Library/Application Support/QuotaWink', deviceFolders: { gdrive: '~/Google Drive/Private', icloud: '~/Library/Mobile Documents/com~apple~CloudDocs' },
        claudeAuth: { state: 'signedIn', method: 'claude.ai', plan: 'pro', checked: NOW, differentDir: false },
        deviceSync: { enabled: true, service: 'gdrive', syncName: 'Argus AI Usage Sync', folder: '~/Google Drive/Private', checked: NOW, localFiles: 28, savedAt: NOW, peerFiles: 28, peers: [{ device: 'wind', os: 'Windows', updated: NOW - 11e3 }] }, rawRecords: events.length,
        fx: RATES.map(([day, CNY, MYR]) => ({ id: `2026-${day}`, day: `2026-${day}`, source: 'Frankfurter · ECB', CNY, MYR })),
        expenses: [['Claude Code', 'Pro'], ['Codex', 'Plus'], ['Gemini', 'AI Pro']].map(([platform, plan], i) => ({ id: `b${i}`, platform, client: i < 2 ? platform : '', day: iso(-DECEMBER), renew: iso(31 - DECEMBER), currency: 'USD', amount: 20, kind: '订阅', plan })),
        sources: [folder('codex', '~/.codex/sessions', 'Codex', 146), folder('archive', '~/.codex/archived_sessions'), folder('claude', '~/.claude/projects', 'Claude Code', 183), folder('claudeDesktop', '~/Library/Application Support/Claude/claude-code-sessions'), folder('gemini', '~/.gemini/tmp'), folder('antigravity', '~/.gemini/antigravity', GEMINI, 128), folder('qwen', '~/.qwen/projects'), folder('kimi', '~/.kimi/sessions'), folder('zcode', '~/.zcode/cli'), folder('opencode', '~/.local/share/opencode')],
    };
    const speak = () => Object.assign(state, { language: zh ? 'zh-Hans' : 'en', names: zh ? { a: '示例项目 A', b: '示例项目 B', c: '示例项目 C' } : { a: 'Sample project A', b: 'Sample project B', c: 'Sample project C' } });
    speak();
    window.argusChinese = () => zh;
    window.argusLanguage = (chinese) => { zh = chinese; speak(); dispatchEvent(new Event('meter-data')); };

    // ---- The clock of the app: that moment, and it goes on from there
    const Clock = Date, now = () => NOW + (Clock.now() - opened);
    let opened = Clock.now();
    window.argusClock = () => { opened = Clock.now(); };
    window.Date = class extends Clock { constructor(...parts) { if (parts.length) super(...parts); else super(now()); } static now() { return now(); } };

    // ---- The answers of the service. What would change the ledger or an account is turned down in the words the app then shows
    const pause = (ms) => new Promise((done) => setTimeout(done, ms));
    const answers = {
        state: ({ epoch }) => (epoch === state.epoch ? { ...state, events: [], full: false } : state),
        prefs: (b) => { Object.assign(state.prefs, b); return {}; },
        language: ({ language }) => { state.language = language; return {}; },
        sync: async () => { await pause(900); state.lastSync = now(); return { message: '本机新增 0 条 · 已同步 2 台设备' }; },
        'device-refresh': async () => { await pause(900); state.deviceSync.checked = now(); return { message: '同步完成 · 2 台设备' }; },
        'quota-display': ({ display }) => { state.quotaDisplay = display; return {}; },
        'quota-interval': ({ minutes }) => { state.quotaMinutes = minutes; return {}; },
        'refresh-linked': () => ({ updated: 0 }),
        'account-check': async ({ provider, disconnect }) => { if (disconnect) return answers.none(); await pause(900); state.accounts[provider].checked = now(); return { message: `${{ claude: 'Claude', codex: 'Codex', gemini: 'Gemini' }[provider]} 额度已更新` }; },
        'reset-feed': ({ provider, enabled }) => { Object.assign(state.oneReset.feeds[provider], { enabled, checkedAt: now() }); return {}; },
        'reset-read': ({ provider }) => { state.oneReset.feeds[provider].unread = false; state.oneReset.unread = Object.values(state.oneReset.feeds).some((f) => f.unread); return {}; },
        'island-preferences': (b) => { state.islandPreferences = b; return {}; },
        'account-slot-check': ({ provider }) => answers['account-check']({ provider }),
        none: () => { throw Error(zh ? '这里是网页演示，不会改动账本和账号' : 'This is a demo. The ledger and the accounts stay as they are'); },
    };
    const send = window.fetch;
    window.fetch = async (url, options = {}) => {
        const op = /^\/api\/([\w-]+)$/.exec(String(url))?.[1];
        if (!op) return send(url, options);
        try { return Response.json(await (answers[op] || answers.none)(JSON.parse(options.body || '{}'))); } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
    };
})();
