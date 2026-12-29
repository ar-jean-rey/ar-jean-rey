-- Gestion du multijoueur. La modération ne donne aucun accès aux comptes ni aux sauvegardes.
create table public.club_roles(
 joueur uuid primary key references auth.users on delete cascade,
 moderation boolean not null default false, suspension timestamptz
);
create table public.club_journal(
 numero bigint generated always as identity primary key,
 auteur uuid references auth.users on delete set null,
 cible uuid references auth.users on delete set null,
 action text not null, motif text not null,
 envoi timestamptz not null default now(), traite boolean not null default false
);
alter table public.club_roles enable row level security;
alter table public.club_journal enable row level security;
revoke all on public.club_roles,public.club_journal from public,anon,authenticated;
create index journal_recent on public.club_journal(action,envoi desc);
create index journal_auteur on public.club_journal(auteur,envoi desc);
create index journal_cible on public.club_journal(cible);
create function public.arbitrage(acte text,ref text default '',note text default '') returns jsonb
language plpgsql security definer set search_path='' as $f$
declare
 moi uuid:=auth.uid(); chef constant uuid:='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f';
 personne uuid; staff boolean; texte text:=trim(left(coalesce(note,''),220)); rapport bigint;
begin
 if moi is null or acte is null then raise insufficient_privilege;end if;
 staff:=moi=chef or exists(select from public.club_roles where joueur=moi and moderation and coalesce(suspension<now(),true));
 if acte='info' then
  return jsonb_build_object('staff',staff,'admin',moi=chef,'annonce',(select motif from public.club_journal
    where action='annonce' and envoi>now()-interval '7 days' order by numero desc limit 1));
 end if;
 if acte in ('profil','signaler') then
  select case when l.source=moi then l.cible else l.source end into personne from public.jeux_liens l
    where l.id=ref::uuid and moi in(l.source,l.cible) and (l.accepte or acte='signaler');
  if personne is null then raise insufficient_privilege;end if;
  if acte='profil' then
   if not exists(select from public.math_v71_saves where user_id=personne and game='classement' and snapshot->'compte'='true'::jsonb) then return '{}'::jsonb;end if;
   return (select jsonb_build_object('jeux',count(*),'secondes',coalesce(sum(case when jsonb_typeof(progress->'seconds')='number' then
      least(1000000000,greatest(0,(progress->>'seconds')::numeric)) else 0 end),0),
    'trophees',coalesce(sum(case when jsonb_typeof(progress->'ach')='array' then jsonb_array_length(progress->'ach') else 0 end),0))
    from public.math_v71_progress where user_id=personne);
  end if;
  if length(texte)<4 or exists(select from public.club_journal where auteur=moi and action='signaler' and envoi>now()-interval '1 minute') then
   raise exception 'Précise le motif et attends une minute entre deux signalements';end if;
 elsif not staff then raise insufficient_privilege;
 elsif acte='liste' then
  return jsonb_build_object('tickets',(select coalesce(jsonb_agg(t),'[]') from (
   select j.numero,j.motif,j.envoi,left(p.snapshot->>'pseudo',20) as pseudo
   from public.club_journal j left join public.math_v71_saves p on p.user_id=j.cible and p.game='profil'
   where j.action='signaler' and not j.traite order by j.numero desc limit 50)t),
   'historique',case when moi=chef then (select jsonb_agg(t) from (select envoi,action,auteur,cible from public.club_journal
     order by numero desc limit 25)t) end);
 elsif acte in ('classer','suspendre') then
   select numero,cible into rapport,personne from public.club_journal where numero=ref::bigint and action='signaler' and not traite for update;
   if rapport is null then raise exception 'Signalement déjà traité';end if;
   update public.club_journal set traite=true where numero=rapport;
 elsif moi<>chef then raise insufficient_privilege;
 elsif acte in ('nommer','retirer','pause','retablir') then personne:=ref::uuid;
 elsif acte<>'annonce' then raise insufficient_privilege;
 end if;
 if acte in ('nommer','retirer','suspendre','pause','retablir') then
  if personne is null or personne in(moi,chef) or (moi<>chef and exists(select from public.club_roles where joueur=personne and moderation))
    then raise insufficient_privilege;end if;
  insert into public.club_roles(joueur) values(personne) on conflict do nothing;
  if acte in ('nommer','retirer') then
   update public.club_roles set moderation=acte='nommer' where joueur=personne;
  else
   update public.club_roles set suspension=case when acte<>'retablir' then now()+interval '24 hours' end where joueur=personne;
   if acte<>'retablir' then delete from public.club_salons where personne=any(joueurs);end if;
  end if;
 end if;
 insert into public.club_journal(auteur,cible,action,motif) values(moi,personne,acte,texte);
 return '{}'::jsonb;
end $f$;
revoke all on function public.arbitrage(text,text,text) from public,anon;
grant execute on function public.arbitrage(text,text,text) to authenticated;
alter function public.club(text,text,text) rename to club_action;
alter function public.equipe(text,text) rename to equipe_action;
revoke all on function public.club_action(text,text,text),public.equipe_action(text,text) from public,anon,authenticated;
create function public.club(action text,param text default '',ami text default '') returns jsonb
language plpgsql security definer set search_path='' as $f$
begin
 if action not in ('quitter','bloquer') and exists(select from public.club_roles where joueur=auth.uid() and suspension>now()) then
   raise exception 'Salons suspendus pour ce compte';end if;
 return public.club_action(action,param,ami);
end $f$;
create function public.equipe(action text,param text default '') returns jsonb
language plpgsql security definer set search_path='' as $f$
begin
 if action<>'quitter' and exists(select from public.club_roles where joueur=auth.uid() and suspension>now()) then
   raise exception 'Salons suspendus pour ce compte';end if;
 return public.equipe_action(action,param);
end $f$;
revoke all on function public.club(text,text,text), public.equipe(text,text) from public,anon;
grant execute on function public.club(text,text,text),public.equipe(text,text) to authenticated;
