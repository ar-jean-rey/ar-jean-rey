create table public.arcade_aide (
  id uuid primary key default gen_random_uuid(),
  joueur uuid not null references auth.users(id) on delete cascade,
  cree timestamptz not null default now(),
  traite timestamptz,
  alerte text not null default 'attente' check(alerte in ('attente','envoyee','erreur','inactif'))
);
create index arcade_aide_date on public.arcade_aide(cree desc);
create unique index arcade_aide_active on public.arcade_aide(joueur) where traite is null;
alter table public.arcade_aide enable row level security;
revoke all on public.arcade_aide from public,anon,authenticated;
grant select on public.arcade_aide to authenticated;
grant select,update on public.arcade_aide to service_role;
create policy aide_admin on public.arcade_aide for select to authenticated
using ((select auth.uid())='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f');

create function public.arcade_demander_aide(adresse text)
returns uuid language plpgsql security definer set search_path='' as $f$
declare cible uuid; demande uuid;
begin
 select id into cible from auth.users where email=lower(trim(adresse)) and email_confirmed_at is not null
   and deleted_at is null and is_sso_user is not true limit 1;
 if cible is null then return null; end if;
 perform pg_advisory_xact_lock(96071);
 if exists(select from public.arcade_aide where joueur=cible and cree>now()-interval '1 hour') then return null; end if;
 insert into public.arcade_aide(joueur) values(cible) on conflict do nothing returning id into demande;
 return demande;
end $f$;
revoke all on function public.arcade_demander_aide(text) from public,anon,authenticated;
grant execute on function public.arcade_demander_aide(text) to service_role;
create function public.arcade_terminer_aide(demande uuid) returns void language plpgsql security definer set search_path='' as $f$
begin
 if auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then raise insufficient_privilege; end if;
 update public.arcade_aide set traite=now() where id=demande and traite is null;
end $f$;
revoke all on function public.arcade_terminer_aide(uuid) from public,anon,authenticated;
grant execute on function public.arcade_terminer_aide(uuid) to authenticated;
