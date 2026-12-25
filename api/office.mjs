// The door of the back office (admin/). It signs in, keeps the session in cookies that no script on the page can read, and passes every
// question on to the database, which answers the owner only (public.office in backend/schema.sql).
//   GET            { in, ready }: is somebody signed in, and does the one account exist yet
//   POST {what, p} sign_in, sign_out, password, open (the first time, with the code), or anything public.office knows
import { URL_, KEY } from './_base.mjs';

const call = (path, { method = 'POST', body, token } = {}) => fetch(URL_ + path, {
    method,
    headers: { apikey: KEY, 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
});
const answer = (status, body, cookies = []) => {
    const headers = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    cookies.forEach((c) => headers.append('set-cookie', c));
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers });
};
const read = (request, name) => ((request.headers.get('cookie') || '').match(new RegExp(`(?:^|; )${name}=([^;]+)`)) || [])[1];
const cookie = (request, name, value, age) => `${name}=${value}; Path=/api/office; Max-Age=${age}; HttpOnly; SameSite=Strict${/^localhost/.test(request.headers.get('host') || '') ? '' : '; Secure'}`;
const keep = (request, s) => [cookie(request, 'office', s.access_token, Math.max(60, (s.expires_in || 3600) - 60)), cookie(request, 'office_again', s.refresh_token, 90 * 86400)];
const forget = (request) => [cookie(request, 'office', '', 0), cookie(request, 'office_again', '', 0)];

// A session lasts an hour; the second cookie gets the next one
const session = async (request, fresh) => {
    const token = !fresh && read(request, 'office'), again = read(request, 'office_again');
    if (token) return { token, cookies: [] };
    if (!again) return {};
    const r = await call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: again } });
    if (!r.ok) return r.status < 500 ? { cookies: forget(request) } : { away: true };
    const s = await r.json();
    return { token: s.access_token, cookies: keep(request, s) };
};

export async function GET(request) {
    try {
        const s = await session(request);
        if (s.away) return answer(503, { error: 'away' });
        if (s.token) return answer(200, { in: true, ready: true }, s.cookies);
        const r = await call('/rest/v1/rpc/office_ready', { body: {} });
        return r.ok ? answer(200, { in: false, ready: await r.json() }, s.cookies) : answer(503, { error: 'away' });
    } catch { return answer(503, { error: 'away' }); }
}

export async function POST(request) {
    const origin = request.headers.get('origin');
    if (origin && new URL(origin).host !== request.headers.get('host')) return answer(403, { error: 'origin' });
    let what, p;
    try { ({ what, p = {} } = await request.json()); } catch { return answer(400, { error: 'body' }); }
    try {
        if (what === 'open') {
            const r = await call('/functions/v1/owner', { body: { code: p.code, email: p.email, password: p.password } });
            if (!r.ok) return answer(r.status, await r.text());
            what = 'sign_in';
        }
        if (what === 'sign_in') {
            const r = await call('/auth/v1/token?grant_type=password', { body: { email: p.email, password: p.password } });
            return r.ok ? answer(200, { ok: true }, keep(request, await r.json())) : answer(r.status === 429 ? 429 : r.status < 500 ? 401 : 503, { error: r.status === 429 ? 'often' : r.status < 500 ? 'wrong' : 'away' });
        }
        let s = await session(request);
        if (what === 'sign_out') {
            if (s.token) await call('/auth/v1/logout?scope=local', { token: s.token }).catch(() => {});
            return answer(200, { ok: true }, forget(request));
        }
        if (s.away) return answer(503, { error: 'away' });
        if (!s.token) return answer(401, { error: 'out' }, s.cookies);
        const ask = () => (what === 'password' ? call('/auth/v1/user', { method: 'PUT', token: s.token, body: { password: p.password } }) : call('/rest/v1/rpc/office', { token: s.token, body: { what, p } }));
        let r = await ask();
        if (r.status === 401) {
            s = await session(request, true);
            if (!s.token) return answer(401, { error: 'out' }, s.cookies);
            r = await ask();
        }
        if (r.ok) return what === 'password' ? answer(200, { ok: true }, s.cookies) : answer(200, await r.text(), s.cookies);
        const wrong = await r.json().catch(() => ({}));
        if (r.status >= 500) console.error('office', what, r.status, wrong.message);
        return answer(r.status, { error: wrong.error_code || wrong.message || 'away' }, s.cookies);
    } catch (e) {
        console.error('office', what, e.message);
        return answer(503, { error: 'away' });
    }
}
