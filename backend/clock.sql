-- What the database does by itself, on the clock (Supabase: pg_cron and http). To be run after schema.sql.
-- Every ten minutes it opens the home page and writes down whether it answered and how long that took. The second address goes through the
-- site back to this database: with it the free project is always in use and is not put to sleep.
create extension if not exists pg_cron;
create extension if not exists http with schema extensions;

create function folio.ask_site() returns void language plpgsql security definer set search_path = '' as $$
declare began timestamptz := clock_timestamp(); answer int := 0;
begin
    perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '20000');
    begin
        select r.status into answer from extensions.http_get('https://www.silaswang.space/') r;
    exception when others then answer := 0; end; -- nobody there
    insert into folio.pings (at, page, status, ms) values (began, 'index', answer, case when answer > 0 then round(extract(epoch from clock_timestamp() - began) * 1000) end) on conflict do nothing;
    begin
        perform extensions.http_get('https://www.silaswang.space/api/works?t=' || extract(epoch from now())::bigint);
    exception when others then null; end;
end $$;
revoke execute on function folio.ask_site() from public, anon, authenticated;

select cron.schedule('folio-ask', '*/10 * * * *', 'select folio.ask_site()');
select cron.schedule('folio-tidy', '17 * * * *', $$select folio.tidy(); delete from cron.job_run_details where end_time < now() - interval '3 days'$$);
