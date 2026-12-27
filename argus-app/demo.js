// The main window of Argus AI Usage, without the computer around it. app.js and app.css in this folder are the front end of github.com/ws0325/argus-ai-usage,
// built (version 1.8.0) and changed in one place only: its icon is looked for in this folder. window.js draws what the Mac draws around it. This script takes the
// place of its local service: a made-up ledger and one fixed moment, so the numbers are always the same. Nothing is saved and nothing is sent anywhere.
// argus-ai-usage.html shows the window in a frame, in the language of the page: ?zh or nothing, and argusLanguage() while it is open.
(() => {
    const NOW = Date.parse('2026-12-26T11:33:00+08:00'), DAY = 864e5, HOUR = 36e5, ZONE = 8 * HOUR;
    const today = Math.floor((NOW + ZONE) / DAY) * DAY - ZONE, iso = (days) => new Date(today + ZONE + days * DAY).toISOString().slice(0, 10);
    let zh = location.search === '?zh';

    // ---- The ledger: four weeks, three tools, five requests a day with each of them, the last one on the Windows computer. days: tokens of every day;
    // read: how much of the input was in the cache (less TILT: Mac in the first two weeks, in the last two, Windows; now: today)
    const WINDOWS = 0.90471, TILT = [0.43665, 0.42379, 0.41172];
    const TOOLS = [
        { key: 'claude', platform: 'Claude Code', provider: 'Anthropic', vendor: 'Anthropic', models: ['claude-opus-5-5', 'claude-sonnet-5-6'], often: 3, output: 0.018, read: 0.86, write: 0.5, now: 0.47101, wait: 14,
            days: [419839, 574517, 486130, 673952, 331452, 232016, 519275, 607662, 696047, 541372, 640807, 287258, 364597, 563468, 820907, 590653, 780863, 900995, 800885, 680752, 1051161, 760841, 830918, 680752, 1661836, 1021128, 370409, 693400] },
        { key: 'codex', platform: 'Codex', provider: 'OpenAI', vendor: 'OpenAI', models: ['gpt-6.1-sol', 'gpt-6.3-astra'], often: 5, output: 0.02, read: 0.86, write: 0, now: 0.37832, wait: 17,
            days: [497178, 441936, 629759, 397742, 309355, 209920, 574517, 530323, 430888, 662904, 486130, 342500, 276210, 519275, 938420, 519126, 798655, 1028268, 618958, 499159, 1287832, 688840, 738756, 818622, 1387663, 658890, 409311, 688700] },
        { key: 'zcode', platform: 'ZCode', provider: 'Z.AI', vendor: '智谱', models: ['GLM-5.3'], often: 5, output: 0.03, read: 0.5, write: 0, wait: 11,
            days: [198871, 276210, 342500, 243065, 154678, 99436, 298307, 386694, 265162, 320404, 364597, 187823, 132581, 287258, 331417, 311331, 662835, 180773, 351503, 743178, 622664, 321374, 723092, 230988, 461976, 984209, 271160, 260000] },
    ];
    let seed = 20261226;
    const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const events = TOOLS.flatMap((tool) => tool.days.flatMap((sum, d) => {
        const parts = [0, 1, 2, 3, 4].map((i) => (i === 4 ? WINDOWS : 1) * (0.72 + random() * 0.56)), whole = parts.reduce((x, y) => x + y, 0), last = d === 27;
        return parts.map((part, i) => {
            const all = (sum * part) / whole, windows = i === 4, tilt = last && tool.now ? tool.now : TILT[windows ? 2 : d < 14 ? 0 : 1], day = today - (27 - d) * DAY;
            const from = day + (windows ? 8.2 : 9) * HOUR, to = last ? NOW - 12e4 : day + (windows ? 22.5 : 18.5) * HOUR;
            const timestamp = Math.round(from + (to - from) * (windows ? random() : (i + random() * 0.8) / 4));
            const output = Math.round(all * tool.output * (0.8 + random() * 0.4)), input = Math.round(all) - output;
            const read = Math.round(input * Math.min(0.97, Math.max(0, tool.read - tilt) * (0.96 + random() * 0.08))), write = tool.write ? Math.round((input - read) * tool.write) : 0;
            const id = `${tool.platform}-${d}-${i}`;
            return { id, request: id, timestamp, platform: tool.platform, client: tool.platform, provider: tool.provider, vendor: tool.vendor, model: tool.models[(d + i) % 5 < tool.often ? 0 : 1], device: windows ? 'wind' : 'mac', project: 'abc'[(d * 3 + i * 2 + tool.often) % 7 % 3],
                session: `${d}-${i >> 1}`, source: windows ? 'device-sync' : tool.key, confidence: '记录', requests: 1, duration: Math.round(tool.wait * 1000 * (0.5 + ((d * 7 + i * 3) % 11) / 10)), input, output, read, ...(write && { write, writeLong: 0 }), total: input + output };
        });
    }));

    // ---- What the local service knows besides: the reference prices of shared/pricing.ts, exchange rates, accounts and folders
    const RATES = [['11-26', 6.6602, 4.1175], ['11-27', 6.6544, 4.1225], ['11-30', 6.6525, 4.125], ['12-01', 6.6646, 4.133], ['12-02', 6.6605, 4.163], ['12-03', 6.6587, 4.1685], ['12-04', 6.6706, 4.188], ['12-07', 6.6657, 4.163], ['12-08', 6.6735, 4.1425], ['12-09', 6.6744, 4.1335], ['12-10', 6.6722, 4.147],
        ['12-11', 6.6806, 4.173], ['12-14', 6.692, 4.174], ['12-15', 6.6986, 4.18], ['12-16', 6.7118, 4.181], ['12-17', 6.7051, 4.1825], ['12-18', 6.7038, 4.186], ['12-21', 6.7042, 4.187], ['12-22', 6.7065, 4.1755], ['12-23', 6.703, 4.17], ['12-24', 6.6791, 4.159]];
    const price = (model, source, input, output, read, write = 0, more = {}) => ({ id: `base-${model}`, model, source, input, output, read, write, from: '2026-12-24', currency: 'USD', reference: true, ...more });
    const OPENAI = 'https://developers.openai.com/api/docs/pricing', CLAUDE = 'https://platform.claude.com/docs/en/about-claude/pricing', GLM = 'https://docs.z.ai/guides/overview/pricing';
    const long = { longAt: 272000, longFactor: 2, outFactor: 1.5 };
    const GEMINI = 'Gemini · Antigravity';
    const limit = (platform, minutes, percent, reset, plan) => ({ id: `${platform}-${minutes}`, platform, name: platform, minutes, percent, reset: NOW + reset * 1000, at: NOW, plan, origin: '账号' });
    const windows = [limit('Claude Code', 300, 46, 5100, 'pro'), limit('Claude Code', 10080, 42, 302400, 'pro'), limit('Codex', 300, 86, 8640, 'plus'), limit('Codex', 10080, 21, 198000, 'plus'), limit(GEMINI, 300, 26, 13500), limit(GEMINI, 10080, 54, 453600)];
    const account = (name, platform) => ({ checked: NOW, message: `${name} 额度已更新`, linked: true, verified: true, windows: windows.filter((w) => w.platform === platform) });
    // Who is at work: Claude Code is writing, Gemini is thinking, Codex has just finished
    const session = (key, provider, model, state, tokensPerSecond, sessionTokens, elapsedSeconds, project) => ({ sessionKey: key, provider, model, state, tokensPerSecond, sessionTokens, elapsedSeconds, project, updatedAt: NOW, activeUntil: NOW + 9 * HOUR, leaseUntil: NOW + 9 * HOUR, until: NOW + 9 * HOUR });
    // One Reset: a reset for everybody is announced for the next day, by eight o'clock. Made up like everything here, and nobody is named
    const post = (id, user, at, more) => ({ id, announcedAt: at, confirmed: true, url: `https://x.com/${user}/status/${id}`, ...more }); // the app only counts addresses of this form; there are no such posts
    const feed = (source, more = {}) => ({ enabled: true, source, unread: false, failed: false, checkedAt: NOW - 42e4, ...more });
    const announced = post('3', 'thsottiaux', today + 9.2 * HOUR, { effectiveAt: today + DAY + 8 * HOUR, byTime: true });
    const before = post('1', 'thsottiaux', NOW - 151 * HOUR, { effectiveAt: NOW - 150 * HOUR }), weekly = post('2', 'ClaudeDevs', NOW - 78 * HOUR, { effectiveAt: NOW - 77 * HOUR });
    const folder = (key, dir, tool, files) => {
        const own = events.filter((e) => e.platform === tool && e.device === 'mac');
        return own.length ? { key, dir, installed: true, enabled: true, exists: true, status: '已检查', checked: NOW - 5e3, files, skipped: 0, added: 0, latest: Math.max(...own.map((e) => e.timestamp)) } : { key, dir, installed: false, enabled: false, exists: false, status: '未授权' };
    };
    const state = {
        events, windows, cloud: [], budgets: [], checking: [], previousClaude: [], busy: false, full: true, epoch: 'sample', version: 1, device: 'mac', os: 'Mac', lastSync: NOW, quotaMinutes: 5, quotaDisplay: 'used', welcome: false, firstScan: null, systemLanguage: 'en',
        prefs: { zone: 'Asia/Kuala_Lumpur', theme: 'dark', currency: 'USD', threshold: 80, interval: 300 },
        accounts: { claude: account('Claude', 'Claude Code'), codex: account('Codex', 'Codex'), gemini: account('Gemini', GEMINI) },
        liveSessions: [session('s1', 'Claude Code', 'claude-sonnet-5-6', 'streaming', 48, 21100, 36, 'a'), session('s2', GEMINI, 'gemini-3-pro', 'thinking', null, 1280, 3, 'b'), { ...session('s3', 'Codex', 'gpt-6.1-sol', 'completed', 83, 7350, 42, 'a'), activeUntil: NOW }],
        oneReset: { unread: true, feeds: { codex: feed('https://codex-reset.com/', { unread: true, latest: announced, previous: before, next: announced }), claude: feed('https://clauderesets.com/', { latest: weekly, previous: weekly }), gemini: feed('https://agyresets.com/', { enabled: false, checkedAt: undefined }) } },
        islandPreferences: { islandSlotCount: 2, islandMode: 'smart', islandPinnedProviders: ['codex', 'claude'] }, storagePath: '~/Library/Application Support/Argus AI Usage', deviceFolders: { gdrive: '~/Google Drive/Private', icloud: '~/Library/Mobile Documents/com~apple~CloudDocs' },
        claudeAuth: { state: 'signedIn', method: 'claude.ai', plan: 'pro', checked: NOW, differentDir: false },
        deviceSync: { enabled: true, service: 'gdrive', syncName: 'Argus AI Usage Sync', folder: '~/Google Drive/Private', checked: NOW, localFiles: 28, savedAt: NOW, peerFiles: 28, peers: [{ device: 'wind', os: 'Windows', updated: NOW - 11e3 }] }, rawRecords: events.length,
        prices: [price('gpt-6.3-astra', OPENAI, 8, 40, 0.4, 10, { writeLong: 20, ...long }), price('gpt-6.1-sol', OPENAI, 2, 10, 0.1, 2.5, { writeLong: 5, ...long }), price('claude-opus-5-5', CLAUDE, 4, 20, 0.2, 5, { writeLong: 8 }), price('claude-sonnet-5-6', CLAUDE, 2, 10, 0.1, 2.5, { writeLong: 4 }), price('GLM-5.3', GLM, 1.4, 4.4, 0.26)],
        fx: RATES.map(([day, CNY, MYR]) => ({ id: `2026-${day}`, day: `2026-${day}`, source: 'Frankfurter · ECB', CNY, MYR })),
        expenses: [['Claude Code', -11, 'Pro', 20], ['Codex', -18, 'Plus', 20], ['Gemini', -21, 'AI Pro', 19.99]].map(([platform, from, plan, amount], i) => ({ id: `b${i}`, platform, client: platform, day: iso(from), renew: iso(from + 31), currency: 'USD', amount, kind: '订阅', plan })),
        sources: [folder('codex', '~/.codex/sessions', 'Codex', 46), folder('archive', '~/.codex/archived_sessions'), folder('claude', '~/.claude/projects', 'Claude Code', 83), folder('claudeDesktop', '~/Library/Application Support/Claude/claude-code-sessions'), folder('gemini', '~/.gemini/tmp'), folder('qwen', '~/.qwen/projects'), folder('kimi', '~/.kimi/sessions'), folder('zcode', '~/.zcode/cli', 'ZCode', 28), folder('opencode', '~/.local/share/opencode')],
    };
    const speak = () => Object.assign(state, { language: zh ? 'zh-Hans' : 'en', names: zh ? { a: '示例项目 A', b: '示例项目 B', c: '示例项目 C' } : { a: 'Sample project A', b: 'Sample project B', c: 'Sample project C' } });
    speak();
    window.argusChinese = () => zh;
    window.argusLanguage = (chinese) => { zh = chinese; speak(); dispatchEvent(new Event('meter-data')); };

    // ---- The clock of the app: that moment, and it goes on from there
    const Clock = Date, opened = Clock.now(), now = () => NOW + (Clock.now() - opened);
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
        none: () => { throw Error(zh ? '这里是网页演示，不会改动账本和账号' : 'This is a demo. The ledger and the accounts stay as they are'); },
    };
    const send = window.fetch;
    window.fetch = async (url, options = {}) => {
        const op = /^\/api\/([\w-]+)$/.exec(String(url))?.[1];
        if (!op) return send(url, options);
        try { return Response.json(await (answers[op] || answers.none)(JSON.parse(options.body || '{}'))); } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
    };
})();
