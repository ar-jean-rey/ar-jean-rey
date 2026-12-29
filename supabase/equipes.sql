-- Un clan privé de quatre joueurs. Les codes de match restent réservés aux deux adversaires.
create table public.club_equipes(
 code text primary key, nom text not null, membres uuid[] not null,
 jeu text, gagnants uuid[] not null default array[null,null,null]::uuid[],
 matchs text[] not null default array[null,null,null]::text[]
);
alter table public.club_equipes enable row level security;
revoke all on public.club_equipes from public,anon,authenticated;

create function public.equipe(action text,param text default '') returns jsonb
language plpgsql security definer set search_path='' as $f$
declare
 moi uuid:=auth.uid(); e public.club_equipes; adversaires uuid[]; i int; cle text; r public.club_salons;
begin
 if moi is null then raise insufficient_privilege;end if;
 perform pg_advisory_xact_lock(hashtext(moi::text));
 select * into e from public.club_equipes where moi=any(membres) for update;
 if action='creer' or action='rejoindre' then
  insert into public.club_presence(joueur) values(moi) on conflict do nothing;
  if e.code is not null then raise exception 'Tu as déjà un clan';end if;
  if action='creer' then
   if length(trim(param)) not between 2 and 24 then raise exception 'Nom de 2 à 24 caractères';end if;
   insert into public.club_equipes(code,nom,membres) values(upper(left(gen_random_uuid()::text,8)),trim(param),array[moi]) returning * into e;
  else
   select * into e from public.club_equipes where code=upper(trim(param)) for update;
   if e.code is null or cardinality(e.membres)>=4 or exists(select from public.club_blocages where
      joueur=moi and cible=any(e.membres) or cible=moi and joueur=any(e.membres)) then raise exception 'Clan introuvable ou complet';end if;
   e.membres:=array_append(e.membres,moi);
  end if;
 end if;
 if e.code is null then return '{}'::jsonb;end if;
 if action='quitter' then
  delete from public.club_salons where code=any(e.matchs);
  update public.club_equipes set membres=array_remove(e.membres,moi),jeu=null,
    gagnants=array[null,null,null]::uuid[],matchs=array[null,null,null]::text[] where code=e.code;
  delete from public.club_equipes where code=e.code and cardinality(membres)=0;
  return '{}'::jsonb;
 end if;
 if action='coupe' then
  if e.membres[1]<>moi or cardinality(e.membres)<>4 or (e.jeu is not null and e.gagnants[3] is null)
    or param not in ('morpion','puissance-4','dames','flotte','echecs','memory','billard','mini-golf','2048','ping-pong') then raise exception 'Tournoi indisponible';end if;
  e.jeu:=param;e.gagnants:=array[null,null,null]::uuid[];e.matchs:=array[null,null,null]::text[];
 end if;
 if e.jeu is not null and e.gagnants[3] is null then
  i:=case when e.gagnants[1] is not null and e.gagnants[2] is not null then 3
   when moi in(e.membres[1],e.membres[2]) then 1 else 2 end;
  adversaires:=case when i=3 then e.gagnants[1:2] when i=1 then e.membres[1:2] else e.membres[3:4] end;
  if e.gagnants[i] is null and moi=any(adversaires) then
   select * into r from public.club_salons where code=e.matchs[i] and expire>now();
   if action='perdu' then
    if r.code is null or r.code<>param or r.manche=0 then raise exception 'Match non lancé';end if;
    e.gagnants[i]:=adversaires[3-array_position(adversaires,moi)];
    delete from public.club_salons where code=r.code;
   else
    if action='jouer' and r.code is null then
     insert into public.club_salons(code,jeu,hote,ouvert,places,joueurs,clefs)
       values(upper(left(gen_random_uuid()::text,6)),e.jeu,adversaires[1],false,2,adversaires,array[gen_random_uuid(),gen_random_uuid()]) returning * into r;
     e.matchs[i]:=r.code;
    end if;
    cle:=r.code;
   end if;
  else i:=null;end if;
 end if;
 update public.club_equipes set membres=e.membres,jeu=e.jeu,gagnants=e.gagnants,matchs=e.matchs where code=e.code;
 return jsonb_build_object('nom',e.nom,'code',e.code,'jeu',e.jeu,'place',array_position(e.membres,moi),
   'duel',i,'salon',cle,'resultats',(select jsonb_agg(array_position(e.membres,x) order by n) from unnest(e.gagnants) with ordinality t(x,n)),
   'noms',(select jsonb_agg(coalesce(nullif(left(p.snapshot->>'pseudo',20),''),'Joueur') order by n)
    from unnest(e.membres) with ordinality u(uid,n) left join public.math_v71_saves p on p.user_id=u.uid and p.game='profil'));
end $f$;
revoke all on function public.equipe(text,text) from public,anon;
grant execute on function public.equipe(text,text) to authenticated;
create function public.club_depart() returns trigger language plpgsql security definer set search_path='' as $f$
begin
 update public.club_equipes set membres=array_remove(membres,old.joueur),jeu=null,
  gagnants=array[null,null,null]::uuid[],matchs=array[null,null,null]::text[] where old.joueur=any(membres);
 delete from public.club_equipes where cardinality(membres)=0;
 return old;
end $f$;
revoke all on function public.club_depart() from public,anon,authenticated;
create trigger club_depart before delete on public.club_presence for each row execute function public.club_depart();
