// Takes what visits.js has counted, adds what only the server knows (country, kind of device), and writes it down. The address of the
// visitor is not passed on: it becomes a number that lets the database notice a flood, and that number is gone after an hour.
import { createHash } from 'node:crypto';
import { ask } from './_base.mjs';

const ROBOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|uptime|curl|wget|python|axios|okhttp|go-http|facebookexternalhit|embedly|vercel/i;
const HOME = /^https?:\/\/((www\.)?silaswang\.space|localhost(:\d+)?)$/;
const first = (list, text) => (list.find(([test]) => test.test(text)) || [])[1];
const OS = [[/HarmonyOS|OpenHarmony/i, 'HarmonyOS'], [/iPhone|iPod/, 'iOS'], [/iPad/, 'iPadOS'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X|Macintosh/, 'macOS'], [/CrOS/, 'ChromeOS'], [/Linux/, 'Linux']];
const BROWSER = [[/MicroMessenger/i, '微信'], [/aweme|BytedanceWebview|douyin/i, '抖音'], [/xhsdiscover|XiaoHongShu/i, '小红书'], [/Weibo/i, '微博'], [/DingTalk/i, '钉钉'], [/Lark|Feishu/i, '飞书'], [/QQ\//, 'QQ'],
    [/LinkedInApp/i, 'LinkedIn'], [/Instagram/i, 'Instagram'], [/Edg/, 'Edge'], [/OPR|Opera/, 'Opera'], [/SamsungBrowser/, 'Samsung'], [/HuaweiBrowser/i, '华为浏览器'], [/MiuiBrowser/i, '小米浏览器'], [/QQBrowser/i, 'QQ 浏览器'],
    [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']];

export async function POST(request) {
    const done = new Response(null, { status: 204 }), h = request.headers, agent = h.get('user-agent') || '', origin = h.get('origin');
    if (ROBOTS.test(agent) || !agent || (origin && !HOME.test(origin))) return done;
    const text = await request.text();
    if (text.length > 20000) return new Response(null, { status: 413 });
    let seen;
    try { seen = JSON.parse(text); } catch { return new Response(null, { status: 400 }); }
    if (!seen || typeof seen !== 'object' || Array.isArray(seen)) return new Response(null, { status: 400 });

    const tablet = /iPad|Tablet/i.test(agent) || (/Android/.test(agent) && !/Mobile/.test(agent)) || (/Macintosh/.test(agent) && seen.touch > 1); // an iPad says it is a Mac
    const city = h.get('x-vercel-ip-city');
    const who = {
        device: tablet ? 'tablet' : /Mobi|iPhone|Android|HarmonyOS/i.test(agent) ? 'phone' : 'computer',
        os: tablet && /Macintosh/.test(agent) ? 'iPadOS' : first(OS, agent), browser: first(BROWSER, agent),
        country: h.get('x-vercel-ip-country') || undefined, region: h.get('x-vercel-ip-country-region') || undefined, city: city ? decodeURIComponent(city) : undefined,
        knock: createHash('sha256').update(`${(h.get('x-real-ip') || h.get('x-forwarded-for') || '').split(',')[0].trim()}|${agent}`).digest('hex').slice(0, 32),
    };
    try {
        const r = await ask('visit_log', { p: { ...seen, who } });
        if (!r.ok) console.error('visit_log', r.status, (await r.text()).slice(0, 300));
    } catch (e) { console.error('visit_log', e.message); }
    return done;
}
