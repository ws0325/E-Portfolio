-- What the database does by itself, on the clock (Supabase: pg_cron and pg_net). To be run after schema.sql.
-- Every ten minutes it opens the home page and writes down whether it answered; a minute later the answer is there. The second address goes
-- through the site back to this database: with it the free project is always in use and is not put to sleep.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

create table folio.asked (id bigint primary key, at timestamptz not null default clock_timestamp());
alter table folio.asked enable row level security;

create function folio.ask_site() returns void language plpgsql security definer set search_path = '' as $$
begin
    insert into folio.asked (id) values (net.http_get(url := 'https://www.silaswang.space/', timeout_milliseconds := 20000));
    perform net.http_get(url := 'https://www.silaswang.space/api/works?t=' || extract(epoch from now())::bigint, timeout_milliseconds := 20000);
end $$;
create function folio.hear_site() returns void language plpgsql security definer set search_path = '' as $$
begin
    insert into folio.pings (at, page, status, ms)
    select a.at, 'index', coalesce(r.status_code, 0), case when r.status_code is not null then greatest(0, round(extract(epoch from r.created - a.at) * 1000)) end
    from folio.asked a left join net._http_response r on r.id = a.id where a.at < now() - interval '30 seconds'
    on conflict do nothing;
    delete from folio.asked where at < now() - interval '30 seconds';
end $$;
revoke execute on function folio.ask_site(), folio.hear_site() from public, anon, authenticated;

select cron.schedule('folio-ask', '*/10 * * * *', 'select folio.ask_site()');
select cron.schedule('folio-hear', '1-59/10 * * * *', 'select folio.hear_site()');
select cron.schedule('folio-tidy', '17 * * * *', $$select folio.tidy(); delete from cron.job_run_details where end_time < now() - interval '3 days'$$);
