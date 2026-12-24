-- Additive migration, independent of v1 saves. Safe to rerun on this schema.
begin;
do $migration$
declare t text;
begin
 foreach t in array array['user_world','user_mastery','user_challenges'] loop
   if to_regclass('public.' || t) is null then
     execute format($ddl$create table public.%I (
       user_id uuid primary key references auth.users(id) on delete cascade,
       progress jsonb not null check (jsonb_typeof(progress)='object'
         and progress ?& array['v','entries'] and progress->'v'='4'::jsonb
         and jsonb_typeof(progress->'entries')='object' and octet_length(progress::text)<=1048576),
       revision bigint not null default 1 check(revision>0)
     )$ddl$, t);
     execute format('alter table public.%I enable row level security',t);
     execute format('alter table public.%I force row level security',t);
     execute format('revoke all on table public.%I from public, anon, authenticated',t);
     execute format('grant select, insert(user_id,progress), update(progress,revision) on table public.%I to authenticated',t);
     execute format('create policy own_read on public.%I for select to authenticated using ((select auth.uid())=user_id)',t);
     execute format('create policy own_insert on public.%I for insert to authenticated with check ((select auth.uid())=user_id)',t);
     execute format('create policy own_update on public.%I for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id)',t);
   end if;
 end loop;
end $migration$;
commit;
