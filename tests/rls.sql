-- Infrastructure test for an EMPTY disposable PostgreSQL instance in CI only.
-- Do not run this fixture on Supabase. Production uses supabase/user_progress.sql.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid
$$;
grant usage on schema auth to authenticated;
insert into auth.users values
  ('11111111-1111-4111-8111-111111111111'),
  ('22222222-2222-4222-8222-222222222222');

\ir ../supabase/user_progress.sql

set role authenticated;
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
insert into public.user_progress(user_id,progress)
  values (auth.uid(),'{"v":1,"done":[],"days":[],"scores":{},"misses":{},"checkpoints":{}}')
  returning revision;
do $$
begin
  if (select count(*) from public.user_progress) <> 1 then raise exception 'owner read failed'; end if;
  update public.user_progress set revision=2 where user_id=auth.uid() and revision=1;
  if not found then raise exception 'owner write failed'; end if;
  begin
    insert into public.user_progress(user_id,progress)
      values ('22222222-2222-4222-8222-222222222222','{"v":1,"done":[],"days":[],"scores":{},"misses":{},"checkpoints":{}}');
    raise exception 'cross-account insert allowed';
  exception when insufficient_privilege then null; end;
  begin
    update public.user_progress set user_id='22222222-2222-4222-8222-222222222222';
    raise exception 'owner reassignment allowed';
  exception when insufficient_privilege then null; end;
  begin
    delete from public.user_progress;
    raise exception 'owner deletion allowed';
  exception when insufficient_privilege then null; end;
end $$;
set request.jwt.claim.sub = '22222222-2222-4222-8222-222222222222';
do $$
begin
  if exists(select 1 from public.user_progress) then raise exception 'cross-account read allowed'; end if;
  update public.user_progress set revision=3;
  if found then raise exception 'cross-account update allowed'; end if;
end $$;
reset role;
do $$
begin
  if (select revision from public.user_progress) is distinct from 2 then raise exception 'owner row changed'; end if;
  if has_table_privilege('anon','public.user_progress','SELECT, INSERT, UPDATE, DELETE')
     or has_any_column_privilege('anon','public.user_progress','SELECT, INSERT, UPDATE')
  then raise exception 'anonymous access allowed'; end if;
end $$;
