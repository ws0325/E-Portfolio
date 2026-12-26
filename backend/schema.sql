-- The back office of the portfolio: who came (without names), what they opened and clicked, and how many seconds they stayed at
-- each part of a page; the settings of the works on the home page; links that say where somebody comes from; errors and speed.
--
-- The tables are in a schema of their own that the web cannot reach. Only these functions are open:
--   visit_log(p)     writes what a page has seen (called by api/visit.mjs)
--   works_public()   which works the home page shows, and in which order (called by api/works.mjs)
--   office(what, p)  everything the back office reads and changes, for the owner only (called by api/office.mjs)
--   office_ready()   whether the owner's account exists yet
-- No names, addresses or IP addresses are kept. A visitor is a random number in the browser that made it.

create schema if not exists folio;
revoke all on schema folio from public, anon, authenticated;

-- ---- Tables
create table folio.owner (id uuid primary key, since timestamptz not null default now());
create table folio.setup (code text primary key, tries int not null default 0, used timestamptz); -- the hash of the code that opens the back office once
create table folio.salt (day date primary key, grain text not null default gen_random_uuid()::text || gen_random_uuid()::text);
create table folio.knocks (who text, minute timestamptz, n int not null default 1, primary key (who, minute)); -- against floods; emptied every hour

create table folio.visitors (
    id uuid primary key,
    first_at timestamptz not null default now(),
    last_at timestamptz not null default now(),
    visits int not null default 0,
    name text, note text, star boolean not null default false -- what the owner writes down
);
create table folio.visits ( -- one coming, until 30 minutes nothing happens
    id uuid primary key,
    visitor uuid not null references folio.visitors (id) on delete cascade,
    at timestamptz not null default now(),
    last_at timestamptz not null default now(),
    channel text, referrer text, country text, region text, city text, zone text,
    device text, os text, browser text, lang text, width int, height int
);
create index visits_at on folio.visits (at desc);
create index visits_visitor on folio.visits (visitor);
create table folio.views ( -- one page opened. seconds: while it was in front and somebody was there. last: the part seen last
    id uuid primary key,
    visit uuid not null references folio.visits (id) on delete cascade,
    page text not null,
    at timestamptz not null default now(),
    last_at timestamptz not null default now(),
    seconds real not null default 0,
    last text, lang text, lcp int, cls real, inp int, load int
);
create index views_at on folio.views (at desc);
create index views_visit on folio.views (visit);
create index views_page on folio.views (page, at desc);
create table folio.parts ( -- place: which one it is on the page; since: seconds after the page was opened
    view uuid not null references folio.views (id) on delete cascade,
    part text not null, place smallint not null, seconds real not null default 0, since real,
    primary key (view, part)
);
create table folio.clicks ( -- kind: link, button, or none if nothing happens there. x and y: where on the element, 0 to 1
    view uuid not null references folio.views (id) on delete cascade,
    n smallint not null, since real, part text, kind text not null, words text, href text, sel text, x real, y real,
    primary key (view, n)
);
create table folio.faults (
    id bigint generated always as identity primary key,
    at timestamptz not null default now(), page text, message text not null, source text, line int, browser text, os text, device text,
    done boolean not null default false
);
create index faults_at on folio.faults (at desc);
create table folio.pings (at timestamptz primary key default now(), page text not null, status int not null, ms int);
create table folio.channels (code text primary key, name text not null, note text, page text not null default 'index', made timestamptz not null default now());
create table folio.works ( -- texts are empty as long as the ones in index.html count
    id text primary key, page text not null, place smallint not null, shown boolean not null default true, best boolean not null default false,
    title_zh text, title_en text, text_zh text, text_en text, changed timestamptz
);
insert into folio.works (id, page, place, best) values
    ('guide', 'elective-guide', 1, true), ('figma', 'autofigma-appdesign', 2, true), ('gm3', 'gm3-design-skill', 3, false), ('meter', 'argus-ai-usage', 4, false),
    ('library', 'ar-library', 5, true), ('store', 'huawei-store', 6, false), ('room', 'projects/choranomad-3d', 7, false), ('moon', 'lighting-design', 8, false);
insert into folio.channels (code, name) values ('poster', '中文海报二维码');

do $$ declare t text; begin -- nothing gets at them but the functions below
    foreach t in array array['owner', 'setup', 'salt', 'knocks', 'visitors', 'visits', 'views', 'parts', 'clicks', 'faults', 'pings', 'channels', 'works'] loop
        execute format('alter table folio.%I enable row level security', t);
    end loop;
end $$;

-- ---- Writing
create function folio.cut(t text, n int) returns text language sql immutable set search_path = '' as $$ select nullif(left(btrim(regexp_replace(t, '[[:cntrl:]]+', ' ', 'g')), n), '') $$;
create function folio.num(j jsonb, low numeric, high numeric) returns numeric language sql immutable set search_path = '' as $$
    select case when jsonb_typeof(j) = 'number' then least(high, greatest(low, (j #>> '{}')::numeric)) end $$;

create function public.visit_log(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare
    who text; n int; fresh boolean; w jsonb := coalesce(p -> 'who', '{}');
    visitor_id uuid; visit_id uuid; view_id uuid; page_name text := p ->> 'page'; gone real := coalesce(folio.num(p -> 'gone', 0, 86400), 0);
begin
    if page_name is null or page_name !~ '^[a-z0-9][a-z0-9/_-]{0,59}$' or octet_length(p::text) > 24000 then return; end if;
    begin
        visitor_id := (p ->> 'visitor')::uuid; visit_id := (p ->> 'visit')::uuid; view_id := (p ->> 'view')::uuid;
    exception when others then return; end;
    if visitor_id is null or visit_id is null or view_id is null then return; end if;
    -- Not more than a person can cause: per sender (a hash that nobody can turn back after the day), and for all together
    insert into folio.salt (day) values (current_date) on conflict do nothing;
    select encode(sha256(convert_to(grain || coalesce(w ->> 'knock', visit_id::text), 'UTF8')), 'hex') into who from folio.salt where day = current_date;
    insert into folio.knocks as k (who, minute) values (who, date_trunc('minute', now())) on conflict on constraint knocks_pkey do update set n = k.n + 1 returning k.n into n;
    if n > 120 or (select sum(k.n) from folio.knocks k where k.minute = date_trunc('minute', now())) > 3000 then return; end if;

    insert into folio.visitors (id) values (visitor_id) on conflict (id) do update set last_at = now();
    insert into folio.visits as v (id, visitor, at, channel, referrer, country, region, city, zone, device, os, browser, lang, width, height)
    values (visit_id, visitor_id, now() - make_interval(secs => gone), lower(folio.cut(p ->> 'channel', 40)), lower(folio.cut(p ->> 'referrer', 100)),
        upper(folio.cut(w ->> 'country', 2)), folio.cut(w ->> 'region', 60), folio.cut(w ->> 'city', 60), folio.cut(p ->> 'zone', 60),
        folio.cut(w ->> 'device', 10), folio.cut(w ->> 'os', 20), folio.cut(w ->> 'browser', 20), folio.cut(p ->> 'lang', 5), folio.num(p -> 'width', 1, 20000), folio.num(p -> 'height', 1, 20000))
    on conflict (id) do update set last_at = now(), lang = coalesce(excluded.lang, v.lang) where v.visitor = excluded.visitor
    returning xmax = 0 into fresh;
    if fresh is null then return; end if;
    if fresh then update folio.visitors set visits = visits + 1 where id = visitor_id; end if;
    if (select count(*) from folio.views where visit = visit_id) > 300 then return; end if;

    insert into folio.views as v (id, visit, page, at, seconds, last, lang, lcp, cls, inp, load)
    values (view_id, visit_id, page_name, now() - make_interval(secs => gone), coalesce(folio.num(p -> 'seconds', 0, 21600), 0), folio.cut(p ->> 'last', 40), folio.cut(p ->> 'lang', 5),
        folio.num(p -> 'lcp', 0, 120000), folio.num(p -> 'cls', 0, 100), folio.num(p -> 'inp', 0, 60000), folio.num(p -> 'load', 0, 120000))
    on conflict (id) do update set last_at = now(), seconds = greatest(v.seconds, excluded.seconds), last = coalesce(excluded.last, v.last), lang = coalesce(excluded.lang, v.lang),
        lcp = coalesce(excluded.lcp, v.lcp), cls = coalesce(excluded.cls, v.cls), inp = coalesce(excluded.inp, v.inp), load = coalesce(excluded.load, v.load)
    where v.visit = excluded.visit
    returning xmax = 0 into fresh;
    if fresh is null then return; end if;

    if jsonb_typeof(p -> 'parts') = 'array' then
        insert into folio.parts as q (view, part, place, seconds, since)
        select distinct on (e ->> 0) view_id, folio.cut(e ->> 0, 40), folio.num(e -> 1, 0, 200), coalesce(folio.num(e -> 2, 0, 21600), 0), folio.num(e -> 3, 0, 86400)
        from (select e from jsonb_array_elements(p -> 'parts') e limit 80) s where folio.cut(e ->> 0, 40) is not null and folio.num(e -> 1, 0, 200) is not null
        on conflict (view, part) do update set seconds = greatest(q.seconds, excluded.seconds);
    end if;
    if jsonb_typeof(p -> 'clicks') = 'array' then
        insert into folio.clicks (view, n, since, part, kind, words, href, sel, x, y)
        select view_id, folio.num(e -> 'n', 0, 400), folio.num(e -> 'since', 0, 86400), folio.cut(e ->> 'part', 40), case when e ->> 'kind' in ('link', 'button') then e ->> 'kind' else 'none' end,
            folio.cut(e ->> 'words', 60), folio.cut(e ->> 'href', 160), folio.cut(e ->> 'sel', 240), folio.num(e -> 'x', 0, 1), folio.num(e -> 'y', 0, 1)
        from (select e from jsonb_array_elements(p -> 'clicks') e limit 60) s where folio.num(e -> 'n', 0, 400) is not null
        on conflict do nothing;
    end if;
    if jsonb_typeof(p -> 'faults') = 'array' and (select count(*) from folio.faults where at > now() - interval '1 hour') < 200 then
        insert into folio.faults (page, message, source, line, browser, os, device)
        select page_name, folio.cut(e ->> 'message', 300), folio.cut(e ->> 'source', 200), folio.num(e -> 'line', 0, 1000000), folio.cut(w ->> 'browser', 20), folio.cut(w ->> 'os', 20), folio.cut(w ->> 'device', 10)
        from (select e from jsonb_array_elements(p -> 'faults') e limit 5) s where folio.cut(e ->> 'message', 300) is not null;
    end if;
end $$;

create function public.works_public() returns jsonb language sql stable security definer set search_path = '' as $$
    select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', id, 'page', page, 'shown', shown, 'best', best, 'title_zh', title_zh, 'title_en', title_en, 'text_zh', text_zh, 'text_en', text_en)) order by place, id), '[]')
    from folio.works $$;

-- ---- Reading. p: from, to (times), days (how many), tz (the owner's time zone), device and channel ('' for all, '-' for none). back = 1 is the same
-- stretch of time before; not whole: only as far as the present one has got, so that half a day is not measured against a whole one
create function folio.span(p jsonb) returns interval language sql stable set search_path = '' as $$ select coalesce(make_interval(days => (p ->> 'days')::int), (p ->> 'to')::timestamptz - (p ->> 'from')::timestamptz) $$;
create function folio.seen(p jsonb, back int default 0, whole boolean default true)
returns table (view uuid, visit uuid, visitor uuid, page text, at timestamptz, seconds real, last text, device text) language sql stable set search_path = '' as $$
    select v.id, v.visit, s.visitor, v.page, v.at, v.seconds, v.last, s.device
    from folio.views v join folio.visits s on s.id = v.visit, (select (p ->> 'from')::timestamptz a, (p ->> 'to')::timestamptz z, back * folio.span(p) ago) t
    where v.at >= t.a - t.ago and v.at < case when whole then t.z else least(t.z, now()) end - t.ago
        and (coalesce(p ->> 'device', '') = '' or s.device = p ->> 'device') and (coalesce(p ->> 'channel', '') = '' or coalesce(s.channel, '-') = p ->> 'channel') $$;

create function folio.sums(p jsonb, back int) returns jsonb language sql stable set search_path = '' as $$
    with s as (select * from folio.seen(p, back, false)), b as (select visit, count(*) n, sum(seconds) sec, bool_or(page <> 'index') deep from s group by visit)
    select jsonb_build_object('views', (select count(*) from s), 'visitors', (select count(distinct visitor) from s), 'visits', count(*),
        'seconds', round(avg(sec)::numeric, 1), 'opened', count(*) filter (where deep), 'single', count(*) filter (where n = 1)) from b $$;

create function folio.line(p jsonb, back int) returns jsonb language sql stable set search_path = '' as $$
    with t as (select a, z, tz, case when z - a <= interval '49 hours' then 'hour' else 'day' end step from
            (select (p ->> 'from')::timestamptz - back * folio.span(p) a, (p ->> 'to')::timestamptz - back * folio.span(p) z, coalesce(p ->> 'tz', 'UTC') tz) x),
        slots as (select generate_series(date_trunc(step, a at time zone tz), date_trunc(step, (z - interval '1 second') at time zone tz), ('1 ' || step)::interval) slot from t),
        s as (select date_trunc(t.step, s.at at time zone t.tz) slot, s.* from folio.seen(p, back) s, t),
        g as (select slot, count(*) views, count(distinct visitor) visitors, count(distinct visit) visits, count(distinct visit) filter (where page <> 'index') opened, sum(seconds) seconds from s group by slot)
    select jsonb_agg(jsonb_build_object('at', to_char(slots.slot, 'YYYY-MM-DD"T"HH24:MI'), 'views', coalesce(views, 0), 'visitors', coalesce(visitors, 0), 'visits', coalesce(visits, 0), 'opened', coalesce(opened, 0), 'seconds', coalesce(round((seconds / nullif(visits, 0))::numeric, 1), 0)) order by slots.slot)
    from slots left join g using (slot) $$;

create function folio.source(channel text, referrer text) returns text language sql immutable set search_path = '' as $$ select coalesce('c:' || channel, 'r:' || referrer, 'direct') $$;

create function folio.r_overview(p jsonb) returns jsonb language sql stable set search_path = '' as $$
    with s as (select * from folio.seen(p)), b as (select visit, sum(seconds) sec, bool_or(page <> 'index') deep from s group by visit), v as (select x.*, b.sec, b.deep from b join folio.visits x on x.id = b.visit)
    select jsonb_build_object('now', folio.sums(p, 0), 'before', folio.sums(p, 1), 'line', folio.line(p, 0), 'line_before', folio.line(p, 1),
        'pages', (select jsonb_agg(x) from (select page, count(*) views, count(distinct visitor) visitors, round(avg(seconds)::numeric, 1) seconds from s group by page order by 2 desc, 1 limit 12) x),
        'sources', (select jsonb_agg(x) from (select folio.source(v.channel, v.referrer) id, count(*) visits, round(avg(sec)::numeric, 1) seconds, count(*) filter (where deep) opened from v group by 1 order by 2 desc, 1 limit 12) x),
        'countries', (select jsonb_agg(x) from (select coalesce(country, zone) id, count(*) visits from v group by 1 order by 2 desc, 1 limit 60) x),
        'cities', (select jsonb_agg(x) from (select city id, min(country) country, count(*) visits from v where city is not null group by 1 order by 3 desc, 1 limit 8) x),
        'devices', (select jsonb_agg(x) from (select coalesce(device, '?') id, count(*) visits from v group by 1 order by 2 desc, 1) x),
        'browsers', (select jsonb_agg(x) from (select coalesce(browser, '?') id, count(*) visits from v group by 1 order by 2 desc, 1 limit 6) x),
        'langs', (select jsonb_agg(x) from (select coalesce(lang, '?') id, count(*) visits from v group by 1 order by 2 desc, 1) x),
        'hours', (select jsonb_agg(jsonb_build_array(d, h, n)) from (select extract(isodow from s.at at time zone coalesce(p ->> 'tz', 'UTC'))::int d, extract(hour from s.at at time zone coalesce(p ->> 'tz', 'UTC'))::int h, count(*) n from s group by 1, 2) x),
        'notes', (select jsonb_build_object(
            'longest', (select to_jsonb(x) from (select s.page, q.part, round(avg(q.seconds)::numeric, 1) seconds, count(*) n from s join folio.parts q using (view) where q.part <> 'onward' and s.page <> 'index' group by 1, 2 having count(*) >= 3 order by 3 desc limit 1) x),
            'leave', (select to_jsonb(x) from (select page, last part, count(*) n, sum(count(*)) over (partition by page) total from (select s.*, row_number() over (partition by visit order by at desc) r from s) e where r = 1 and page <> 'index' and last is not null and last <> 'onward' group by 1, 2 having count(*) >= 2 order by 3 desc limit 1) x)))) $$;

create function folio.r_live(p jsonb) returns jsonb language sql stable set search_path = '' as $$
    select coalesce(jsonb_agg(to_jsonb(x) order by x.at desc), '[]') from (
        select distinct on (v.visit) v.visit, s.visitor, r.name, r.visits nth, v.page, v.last part, (select sum(seconds) from folio.views o where o.visit = v.visit) seconds, s.at, s.device, s.country, s.city, s.zone, folio.source(s.channel, s.referrer) source
        from folio.views v join folio.visits s on s.id = v.visit join folio.visitors r on r.id = s.visitor where v.last_at > now() - interval '45 seconds' order by v.visit, v.last_at desc) x $$;

-- What became of every work: its card was seen, it was opened, how long it was read, and whether to the end
create function folio.r_works(p jsonb) returns jsonb language sql stable set search_path = '' as $$
    with s as (select * from folio.seen(p)), w as (select *, case when id = 'moon' then array[page, 'projects/lighting-design'] else array[page] end pages from folio.works),
        card as (select w.id, s.visit from s join folio.parts q using (view) join w on q.part = w.id where s.page = 'index' group by 1, 2),
        opened as (select w.id, s.visit from s join w on s.page = any (w.pages) group by 1, 2)
    select jsonb_agg(to_jsonb(x) order by x.place) from (select w.id, w.page, w.place, w.shown, w.best, w.title_zh, w.title_en, w.text_zh, w.text_en, w.changed,
        (select count(*) from card c where c.id = w.id) seen, (select count(*) from opened o where o.id = w.id) opened,
        (select count(*) from card c join opened o using (id, visit) where c.id = w.id) both_,
        (select count(*) from s where s.page = any (w.pages)) views, (select round(avg(seconds)::numeric, 1) from s where s.page = w.page) seconds,
        (select count(*) from s join folio.parts q using (view) where s.page = w.page and q.part = 'onward') finished, (select count(*) from s where s.page = w.page) read
        from w) x $$;

create function folio.r_page(p jsonb) returns jsonb language sql stable set search_path = '' as $$
    with every as (select s.*, lag(page) over w prior, lead(page) over w later from folio.seen(p) s window w as (partition by visit order by at)), s as (select * from every where page = p ->> 'page'),
        old as (select * from folio.seen(p, 1, false) where page = p ->> 'page')
    select jsonb_build_object(
        'now', (select jsonb_build_object('views', count(*), 'visitors', count(distinct visitor), 'seconds', round(avg(seconds)::numeric, 1), 'half', round((percentile_cont(0.5) within group (order by seconds))::numeric, 1), 'finished', count(*) filter (where exists (select 1 from folio.parts q where q.view = s.view and q.part = 'onward'))) from s),
        'before', (select jsonb_build_object('views', count(*), 'visitors', count(distinct visitor), 'seconds', round(avg(seconds)::numeric, 1)) from old),
        'parts', (select jsonb_agg(to_jsonb(x) order by x.place, x.part) from (select q.part, mode() within group (order by q.place) place, count(*) reached, round(avg(q.seconds)::numeric, 1) seconds, round(max(q.seconds)::numeric, 1) longest,
            count(*) filter (where s.last = q.part and s.later is null) ends from s join folio.parts q using (view) group by q.part) x),
        'clicks', (select jsonb_agg(to_jsonb(x) order by x.n desc) from (select c.part, c.kind, coalesce(c.words, c.href, c.sel) words, min(c.href) href, count(*) n, count(distinct s.visit) visits
            from s join folio.clicks c using (view) group by 1, 2, 3 order by 5 desc limit 40) x),
        'points', (select jsonb_agg(jsonb_build_array(sel, x, y, kind, part)) from (select c.sel, c.x, c.y, c.kind, c.part from s join folio.clicks c using (view) where c.sel is not null order by s.at desc limit 2500) x),
        'came', (select jsonb_agg(to_jsonb(x)) from (select coalesce(prior, '') page, count(*) n from s group by 1 order by 2 desc, 1 limit 6) x),
        'went', (select jsonb_agg(to_jsonb(x)) from (select coalesce(later, '') page, count(*) n from s group by 1 order by 2 desc, 1 limit 6) x)) $$;

create function folio.r_visits(p jsonb) returns jsonb language sql stable set search_path = '' as $$
    with hit as (select visit, max(at) at from folio.seen(p) where coalesce(p ->> 'page', '') = '' or page = p ->> 'page' group by visit)
    select jsonb_build_object('total', (select count(*) from hit h join folio.visits s on s.id = h.visit join folio.visitors r on r.id = s.visitor where not coalesce((p ->> 'star')::boolean, false) or r.star), 'rows', coalesce(jsonb_agg(to_jsonb(x) order by x.at desc), '[]')) from (
        select s.id, s.at, s.last_at, s.visitor, r.name, r.star, s.country, s.region, s.city, s.zone, s.device, s.os, s.browser, s.lang, folio.source(s.channel, s.referrer) source,
            (select count(*) from folio.visits o where o.visitor = s.visitor and o.at <= s.at) nth, v.seconds, v.pages, (select count(*) from folio.clicks c join folio.views w on w.id = c.view where w.visit = s.id) clicks
        from hit h join folio.visits s on s.id = h.visit join folio.visitors r on r.id = s.visitor
            join lateral (select round(sum(seconds)::numeric) seconds, jsonb_agg(jsonb_build_array(page, round(seconds::numeric)) order by at) pages from folio.views where visit = s.id) v on true
        where not coalesce((p ->> 'star')::boolean, false) or r.star
        order by s.at desc limit least(coalesce((p ->> 'limit')::int, 30), 100) offset greatest(coalesce((p ->> 'skip')::int, 0), 0)) x $$;

create function folio.r_visit(p jsonb) returns jsonb language sql stable set search_path = '' as $$
    select jsonb_build_object('visit', to_jsonb(s) || jsonb_build_object('source', folio.source(s.channel, s.referrer)), 'visitor', to_jsonb(r),
        'others', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'at', o.at, 'seconds', (select round(sum(seconds)::numeric) from folio.views where visit = o.id), 'pages', (select count(*) from folio.views where visit = o.id)) order by o.at desc), '[]') from (select * from folio.visits where visitor = s.visitor order by at desc limit 30) o),
        'views', (select coalesce(jsonb_agg(jsonb_build_object('page', v.page, 'at', v.at, 'seconds', round(v.seconds::numeric, 1), 'last', v.last,
            'parts', (select coalesce(jsonb_agg(jsonb_build_array(q.part, q.place, round(q.seconds::numeric, 1), round(q.since::numeric, 1)) order by q.since nulls last, q.place), '[]') from folio.parts q where q.view = v.id),
            'clicks', (select coalesce(jsonb_agg(jsonb_build_object('since', round(c.since::numeric, 1), 'part', c.part, 'kind', c.kind, 'words', c.words, 'href', c.href, 'sel', c.sel) order by c.n), '[]') from folio.clicks c where c.view = v.id)) order by v.at), '[]') from folio.views v where v.visit = s.id))
    from folio.visits s join folio.visitors r on r.id = s.visitor where s.id = (p ->> 'id')::uuid $$;

create function folio.r_sources(p jsonb) returns jsonb language sql stable set search_path = '' as $$
    with s as (select * from folio.seen(p - 'channel')), b as (select visit, sum(seconds) sec, bool_or(page <> 'index') deep from s group by visit), v as (select x.*, b.sec, b.deep from b join folio.visits x on x.id = b.visit)
    select jsonb_build_object(
        'channels', (select coalesce(jsonb_agg(to_jsonb(x) order by x.visits desc, x.made desc), '[]') from (select c.*, (select count(*) from v where v.channel = c.code) visits, (select count(distinct visitor) from v where v.channel = c.code) visitors,
            (select round(avg(sec)::numeric, 1) from v where v.channel = c.code) seconds, (select count(*) from v where v.channel = c.code and v.deep) opened, (select max(last_at) from folio.visits o where o.channel = c.code) last_at from folio.channels c) x),
        'others', (select coalesce(jsonb_agg(to_jsonb(x) order by x.visits desc, x.id), '[]') from (select folio.source(v.channel, v.referrer) id, count(*) visits, count(distinct visitor) visitors, round(avg(sec)::numeric, 1) seconds, count(*) filter (where deep) opened from v
            where not exists (select 1 from folio.channels c where c.code = v.channel) group by 1) x)) $$;

create function folio.r_health(p jsonb) returns jsonb language sql stable set search_path = '' as $$
    select jsonb_build_object(
        'pings', (select coalesce(jsonb_agg(jsonb_build_array(at, page, status, ms) order by at), '[]') from folio.pings where at > now() - interval '24 hours'),
        'days', (select coalesce(jsonb_agg(jsonb_build_array(d, n, good, ms) order by d), '[]') from (select (at at time zone coalesce(p ->> 'tz', 'UTC'))::date d, count(*) n, count(*) filter (where status between 200 and 399) good, round(avg(ms)) ms from folio.pings where at > now() - interval '30 days' group by 1) x),
        'speed', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select v.page, coalesce(v.device, '?') device, count(*) n, round(percentile_cont(0.75) within group (order by w.lcp)) lcp, round((percentile_cont(0.75) within group (order by w.cls))::numeric, 3) cls, round(percentile_cont(0.75) within group (order by w.inp)) inp, round(percentile_cont(0.75) within group (order by w.load)) load
            from folio.seen(p) v join folio.views w on w.id = v.view group by grouping sets ((v.page, coalesce(v.device, '?')), (coalesce(v.device, '?')))) x),
        'faults', (select coalesce(jsonb_agg(to_jsonb(x) order by x.done, x.at desc), '[]') from (select page, message, source, line, count(*) n, max(at) at, string_agg(distinct coalesce(browser, '?'), ', ') browsers, string_agg(distinct coalesce(device, '?'), ', ') devices, bool_and(done) done from folio.faults where at > now() - interval '60 days' group by 1, 2, 3, 4 order by 6 desc limit 40) x)) $$;

create function folio.r_all(p jsonb) returns jsonb language sql stable set search_path = '' as $$ -- one row per page opened, for a table on the owner's computer
    select coalesce(jsonb_agg(jsonb_build_array(s.at, v.at, r.name, left(s.visitor::text, 8), v.page, round(v.seconds::numeric), s.country, s.city, s.device, s.os, s.browser, s.lang, folio.source(s.channel, s.referrer), (select count(*) from folio.clicks c where c.view = v.id)) order by v.at), '[]')
    from (select * from folio.seen(p) order by at desc limit 20000) x join folio.views v on v.id = x.view join folio.visits s on s.id = v.visit join folio.visitors r on r.id = s.visitor $$;

create function folio.r_store(p jsonb) returns jsonb language sql stable set search_path = '' as $$
    select jsonb_build_object('size', pg_database_size(current_database()), 'visits', (select count(*) from folio.visits), 'views', (select count(*) from folio.views), 'since', (select min(at) from folio.visits)) $$;

-- ---- Changing
create function folio.keep_works(p jsonb) returns jsonb language plpgsql set search_path = '' as $$
begin
    update folio.works w set place = n.place, shown = n.shown, best = n.best, title_zh = n.title_zh, title_en = n.title_en, text_zh = n.text_zh, text_en = n.text_en, changed = now()
    from (select e ->> 'id' id, o::int place, coalesce((e ->> 'shown')::boolean, true) shown, coalesce((e ->> 'best')::boolean, false) best, folio.cut(e ->> 'title_zh', 60) title_zh, folio.cut(e ->> 'title_en', 80) title_en, folio.cut(e ->> 'text_zh', 300) text_zh, folio.cut(e ->> 'text_en', 400) text_en
        from jsonb_array_elements(p -> 'works') with ordinality x(e, o)) n
    where w.id = n.id and (w.place, w.shown, w.best, w.title_zh, w.title_en, w.text_zh, w.text_en) is distinct from (n.place, n.shown, n.best, n.title_zh, n.title_en, n.text_zh, n.text_en);
    return public.works_public();
end $$;

create function folio.keep_channel(p jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare id text := lower(p ->> 'code');
begin
    if id is null or id !~ '^[a-z0-9][a-z0-9_-]{0,39}$' then raise exception 'code'; end if;
    if folio.cut(p ->> 'name', 60) is null then raise exception 'name'; end if;
    if coalesce((p ->> 'fresh')::boolean, false) and exists (select 1 from folio.channels where code = id) then raise exception 'taken'; end if;
    insert into folio.channels as c (code, name, note, page) values (id, folio.cut(p ->> 'name', 60), folio.cut(p ->> 'note', 200), coalesce(folio.cut(p ->> 'page', 60), 'index'))
    on conflict (code) do update set name = excluded.name, note = excluded.note, page = excluded.page;
    return to_jsonb(id);
end $$;

-- The only door for the back office
create function public.office(what text, p jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
begin
    if auth.uid() is null or not exists (select 1 from folio.owner where id = auth.uid()) then raise exception 'not yours' using errcode = '42501'; end if;
    case what
        when 'overview' then return folio.r_overview(p);
        when 'live' then return folio.r_live(p);
        when 'works' then return folio.r_works(p);
        when 'page' then return folio.r_page(p);
        when 'visits' then return folio.r_visits(p);
        when 'visit' then return folio.r_visit(p);
        when 'sources' then return folio.r_sources(p);
        when 'health' then return folio.r_health(p);
        when 'all' then return folio.r_all(p);
        when 'store' then return folio.r_store(p);
        when 'keep_works' then return folio.keep_works(p);
        when 'keep_channel' then return folio.keep_channel(p);
        when 'drop_channel' then delete from folio.channels where code = p ->> 'code'; return 'true';
        when 'keep_visitor' then update folio.visitors set name = folio.cut(p ->> 'name', 40), note = nullif(btrim(left(p ->> 'note', 300)), ''), star = coalesce((p ->> 'star')::boolean, false) where id = (p ->> 'id')::uuid; return 'true';
        when 'drop_visitor' then delete from folio.visitors where id = (p ->> 'id')::uuid; return 'true';
        when 'done_fault' then update folio.faults set done = coalesce((p ->> 'done')::boolean, true) where message = p ->> 'message' and page is not distinct from p ->> 'page'; return 'true';
        else raise exception 'unknown';
    end case;
end $$;

-- The first time: somebody with the code may make the one account there is (backend/owner.ts asks these two with the secret key)
create function public.office_open(code text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
    if exists (select 1 from folio.owner) then return false; end if;
    update folio.setup set tries = tries + 1 where used is null;
    return exists (select 1 from folio.setup s where s.used is null and s.tries <= 30 and s.code = encode(sha256(convert_to(upper(regexp_replace(office_open.code, '[^A-Za-z0-9]', '', 'g')), 'UTF8')), 'hex'));
end $$;
create function public.office_own(id uuid) returns boolean language plpgsql security definer set search_path = '' as $$
begin
    if exists (select 1 from folio.owner) then return false; end if;
    insert into folio.owner (id) values (office_own.id);
    update folio.setup set used = now() where used is null;
    return true;
end $$;

-- As soon as there is an owner, nobody can make another account
create function folio.one_account() returns trigger language plpgsql security definer set search_path = '' as $$
begin
    if exists (select 1 from folio.owner) then raise exception 'closed'; end if;
    return new;
end $$;
create trigger one_account before insert on auth.users for each row execute function folio.one_account();

create function public.office_ready() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from folio.owner) $$;

-- Old things go: senders after an hour, checks after 60 days, visits after 400
create function folio.tidy() returns void language sql set search_path = '' as $$
    delete from folio.knocks where minute < now() - interval '1 hour'; delete from folio.salt where day < current_date - 1; delete from folio.pings where at < now() - interval '60 days';
    delete from folio.faults where at < now() - interval '90 days'; delete from folio.visits where at < now() - interval '400 days';
    delete from folio.visitors r where not exists (select 1 from folio.visits v where v.visitor = r.id) $$;

revoke execute on all functions in schema folio from public, anon, authenticated;
revoke execute on function public.visit_log(jsonb), public.works_public(), public.office(text, jsonb), public.office_ready(), public.office_open(text), public.office_own(uuid) from public, anon, authenticated;
grant execute on function public.visit_log(jsonb), public.works_public(), public.office_ready() to anon, authenticated, service_role;
grant execute on function public.office(text, jsonb) to authenticated;
grant execute on function public.office_open(text), public.office_own(uuid) to service_role;
