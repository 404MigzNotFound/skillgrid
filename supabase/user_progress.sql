-- Run once in a new Supabase project's SQL Editor. Existing tables are never replaced.
begin;

create table public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress jsonb not null,
  revision bigint not null default 1 check (revision > 0),
  constraint valid_progress check (
    jsonb_typeof(progress) = 'object'
    and progress ?& array['v','done','days','scores','checkpoints','misses']
    and progress->'v' = '1'::jsonb
    and jsonb_typeof(progress->'done') = 'array'
    and jsonb_typeof(progress->'days') = 'array'
    and jsonb_typeof(progress->'scores') = 'object'
    and jsonb_typeof(progress->'checkpoints') = 'object'
    and jsonb_typeof(progress->'misses') = 'object'
    and octet_length(progress::text) <= 65536
  )
);

alter table public.user_progress enable row level security;
alter table public.user_progress force row level security;

revoke all privileges on table public.user_progress from public, anon, authenticated;
grant select, insert (user_id, progress), update (progress, revision)
  on table public.user_progress to authenticated;

create policy read_own_progress on public.user_progress
  for select to authenticated using ((select auth.uid()) = user_id);

create policy insert_own_progress on public.user_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy update_own_progress on public.user_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- No client delete policy. Deleting an Auth user cascades through the foreign key.
commit;
