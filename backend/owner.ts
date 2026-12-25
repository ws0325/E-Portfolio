// Runs at Supabase (Edge Function "owner", without a login in front of it): makes the one account of the back office. It works once, with the
// code whose hash is in folio.setup, and never again as soon as there is an owner. Mail address and password go straight to Supabase Auth.
const url = Deno.env.get('SUPABASE_URL')!;
const secret = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const call = (path: string, body: unknown, method = 'POST') => fetch(url + path, {
    method,
    headers: { apikey: secret, 'content-type': 'application/json', ...(secret.startsWith('eyJ') && { authorization: `Bearer ${secret}` }) }, // the older kind of key is also a token
    body: body ? JSON.stringify(body) : undefined,
});
const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

Deno.serve(async (request) => {
    if (request.method !== 'POST') return answer(405, { error: 'method' });
    const { code, email, password } = await request.json().catch(() => ({}));
    if (typeof code !== 'string' || typeof email !== 'string' || typeof password !== 'string') return answer(400, { error: 'body' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return answer(400, { error: 'email' });
    if (password.length < 10) return answer(400, { error: 'weak' });
    const open = await call('/rest/v1/rpc/office_open', { code });
    if (!open.ok) return answer(503, { error: 'away' });
    if (await open.json() !== true) return answer(403, { error: 'code' });
    const made = await call('/auth/v1/admin/users', { email, password, email_confirm: true });
    const user = await made.json();
    if (!made.ok) return answer(made.status < 500 ? 400 : 503, { error: user.error_code || 'away' });
    const own = await call('/rest/v1/rpc/office_own', { id: user.id });
    if (!own.ok || await own.json() !== true) {
        await call(`/auth/v1/admin/users/${user.id}`, null, 'DELETE');
        return answer(503, { error: 'away' });
    }
    return answer(200, { ok: true });
});
