// The database of the back office (Supabase). The key is the public one: with it a visitor can leave a visit and read the list of works, nothing else
// (backend/schema.sql). FOLIO_URL is only for trying things out on one's own computer.
export const URL_ = process.env.FOLIO_URL || 'https://PROJECT.supabase.co';
export const KEY = 'PUBLISHABLE_KEY';

export const ask = (name, body) => fetch(`${URL_}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: KEY, 'content-type': 'application/json' },
    body: JSON.stringify(body || {}),
    signal: AbortSignal.timeout(6000),
});
