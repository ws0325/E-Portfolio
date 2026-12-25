// Which works the home page shows, and in which order, as set in the back office. Kept for a quarter of a minute, so the database is hardly asked.
import { ask } from './_base.mjs';

export async function GET() {
    try {
        const r = await ask('works_public');
        if (r.ok) return new Response(await r.text(), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=30' } });
        console.error('works_public', r.status);
    } catch (e) { console.error('works_public', e.message); }
    return new Response('[]', { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }); // the page stays as it is written
}
