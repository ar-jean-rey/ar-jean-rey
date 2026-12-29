create table public.arcade_decor (
  id smallint primary key check (id=1),
  mode text not null check (mode in ('auto','fetes','classic','winter','spring','summer','autumn','christmas','newyear','valentine','easter','halloween'))
);
insert into public.arcade_decor values (1,'fetes');
alter table public.arcade_decor enable row level security;
revoke all on public.arcade_decor from public, anon, authenticated;
grant select on public.arcade_decor to anon, authenticated;
grant update(mode) on public.arcade_decor to authenticated;
create policy lecture_decor on public.arcade_decor for select to anon, authenticated using (true);
create policy choix_decor on public.arcade_decor for update to authenticated
  using ((select auth.uid())='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid)
  with check ((select auth.uid())='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid);
