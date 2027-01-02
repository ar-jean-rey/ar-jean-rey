create or replace function public.arcade_demander_aide(adresse text)
returns uuid language plpgsql security definer set search_path='' as $f$
declare cible uuid; demande uuid;
begin
 select id into cible from auth.users where email=lower(trim(adresse)) and nullif(trim(adresse),'') is not null
   and deleted_at is null and is_sso_user is not true limit 1;
 if cible is null then return null; end if;
 perform pg_advisory_xact_lock(96071);
 if exists(select from public.arcade_aide where joueur=cible and cree>now()-interval '1 hour') then return null; end if;
 insert into public.arcade_aide(joueur) values(cible) on conflict do nothing returning id into demande;
 return demande;
end $f$;
revoke all on function public.arcade_demander_aide(text) from public,anon,authenticated;
grant execute on function public.arcade_demander_aide(text) to service_role;
