-- Salons temporaires. Pas de lecture directe des participants ni des canaux.
create table public.club_salons(
 code text primary key, jeu text not null, hote uuid not null references auth.users on delete cascade,
 ouvert boolean not null, places int not null, joueurs uuid[] not null,
 clefs uuid[] not null default array[gen_random_uuid()], canal uuid not null default gen_random_uuid(), manche int not null default 0,
 invitation uuid references auth.users on delete set null,
 expire timestamptz not null default now()+interval '60 minutes'
);
create index club_expiration on public.club_salons(expire);
create table public.club_presence(
 joueur uuid primary key references auth.users on delete cascade,
 vu timestamptz not null default now(), jeu text
);
create table public.club_blocages(
 joueur uuid references auth.users on delete cascade, cible uuid references auth.users on delete cascade,
 primary key(joueur,cible)
);
alter table public.club_salons enable row level security;
alter table public.club_presence enable row level security;
alter table public.club_blocages enable row level security;
revoke all on public.club_salons,public.club_presence,public.club_blocages from public,anon,authenticated;
create table public.club_visites(
 jour date not null default current_date,jeu text not null,joueur uuid references auth.users on delete cascade,
 primary key(jour,jeu,joueur)
);
alter table public.club_visites enable row level security;
revoke all on public.club_visites from public,anon,authenticated;
create or replace function public.club(action text, param text default '', ami text default '')
returns jsonb language plpgsql security definer set search_path='' as $club$
declare
 moi uuid:=auth.uid(); autre uuid; salon public.club_salons; limite int; idx integer;
begin
 if moi is null then raise insufficient_privilege; end if;
 if action='debut' then
   if param ~ '^[a-z0-9-]{1,60}$' and exists(select from public.games where url like '%/jeux/'||param||'/' and not hidden and deleted_at is null)
      or param in ('agario','snake','slitherio','candy-crush','block-blast','geometry-dash','sudoku','echecs','clash-royal','2048','flappy-birth','puzzle','tetris','morpion','ping-pong','memory','casse-brique','invasion','taupe','pendu','clickers','dino','puissance-4','traineau-du-pere-noel','jeu-de-voiture','survit-au-zombit','tower-defence','fish','gere-ton-village','diepio','doodle') then
    delete from public.club_visites where jour<current_date-6;
    insert into public.club_visites(jeu,joueur) values(param,moi) on conflict do nothing;
   end if;
   return '{}'::jsonb;
 end if;
 if action='bilan' then
   if moi<>'2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then raise insufficient_privilege;end if;
   return jsonb_build_object('salons',(select count(*) from public.club_salons where expire>now()),
    'presents',(select count(*) from public.club_presence where vu>now()-interval '75 seconds'),
    'visiteurs',(select count(distinct joueur) from public.club_visites where jour>=current_date-6));
 end if;
 if action='presence' then
   insert into public.club_presence values(moi,now(),nullif(left(param,50),''))
   on conflict(joueur) do update set vu=now(),jeu=excluded.jeu;
   return jsonb_build_object('populaires',(select coalesce(jsonb_agg(jeu order by n desc,jeu),'[]'::jsonb)
     from (select jeu,count(distinct joueur) n from public.club_visites where jour>=current_date-6 group by jeu order by n desc,jeu limit 3) topjeux),
    'total',(select count(*) from public.club_presence where vu>now()-interval '75 seconds'),
    'amis',(select coalesce(jsonb_object_agg(l.id,coalesce(p.jeu,'')),'{}'::jsonb) from public.jeux_liens l
     join public.club_presence p on p.joueur=case when l.source=moi then l.cible else l.source end
     where l.accepte and moi in(l.source,l.cible) and p.vu>now()-interval '75 seconds'
     and not exists(select 1 from public.club_blocages b where b.cible in(moi,p.joueur) and b.joueur in(moi,p.joueur))),
    'invitations',(select coalesce(jsonb_agg(jsonb_build_object('jeu',s.jeu,'code',s.code,'nom',left(p.snapshot->>'pseudo',24))),'[]'::jsonb)
     from public.club_salons s left join public.math_v71_saves p on p.user_id=s.hote and p.game='profil'
     where s.invitation=moi and s.expire>now() and s.manche=0 and not moi=any(s.joueurs)
     and not exists(select 1 from public.club_blocages b where b.joueur=moi and b.cible=s.hote)));
 end if;
 if action='liste' then
  return (select coalesce(jsonb_agg(t),'[]'::jsonb) from (
    select code,jeu,places,cardinality(joueurs) as inscrits,manche from public.club_salons
    where ouvert and expire>now() and (jeu=param or param='') and not exists(
      select 1 from public.club_blocages where joueur=moi and cible=any(joueurs) or cible=moi and joueur=any(joueurs))
    order by manche,expire desc limit 25) t);
 end if;
 if ami<>'' then
  select case when l.source=moi then l.cible else l.source end into autre from public.jeux_liens l
   where l.id=ami::uuid and moi in(l.source,l.cible) and (l.accepte or action='bloquer');
  if autre is null then raise exception 'Ami introuvable'; end if;
  if action='bloquer' then
   insert into public.club_blocages values(moi,autre) on conflict do nothing;
   delete from public.jeux_liens where id=ami::uuid;
   return '{}'::jsonb;
  end if;
  if exists(select from public.club_blocages where joueur in(moi,autre) and cible in(moi,autre)) then raise exception 'Invitation indisponible'; end if;
 end if;
 if action in ('creer','rapide','public') then
  limite:=('{"billard":2,"dames":2,"flotte":2,"mini-golf":8,"croquis":12,"cache-cache":10,"blindes":10,"mini-foot":4,"obstacles":12,"echecs":2,"memory":2,"ping-pong":2,"agario":20,"slitherio":20,"diepio":10,"snake":10,"2048":2,"fish":8,"clash-royal":4,"survit-au-zombit":4,"tower-defence":4,"gere-ton-village":4,"jeu-de-voiture":8,"morpion":2,"puissance-4":2}'::jsonb->>param)::int;
  if limite is null then raise exception 'Jeu inconnu';end if;
  delete from public.club_salons where expire<now();
  perform pg_advisory_xact_lock(hashtext(param));
  if action='rapide' then
   select * into salon from public.club_salons where jeu=param and ouvert and manche=0 and cardinality(joueurs)<places
    and not exists(select 1 from public.club_blocages where joueur=moi and cible=any(joueurs) or cible=moi and joueur=any(joueurs))
    order by expire limit 1 for update;
  end if;
  if salon.code is null then
   delete from public.club_salons where hote=moi and manche=0 and cardinality(joueurs)=1;
   if (select count(*) from public.club_salons where hote=moi)>=6 then raise exception 'Ferme un de tes salons'; end if;
   insert into public.club_salons(code,jeu,hote,ouvert,places,joueurs,invitation)
    values(upper(left(gen_random_uuid()::text,6)),param,moi,action<>'creer',limite,array[moi],autre) returning * into salon;
  end if;
 elsif action in ('voir','entrer','lancer','quitter','regarder') then
  select * into salon from public.club_salons where code=upper(trim(param)) and expire>now() for update;
 end if;
 if salon.code is null then raise exception 'Salon introuvable ou expiré'; end if;
 idx:=array_position(salon.joueurs,moi);
 if action='quitter' then
  if salon.hote=moi then delete from public.club_salons where code=salon.code;
  elsif salon.manche=0 then update public.club_salons set clefs=array_remove(clefs,salon.clefs[idx]),joueurs=array_remove(joueurs,moi) where code=salon.code; end if;
  return '{}'::jsonb;
 end if;
 if idx is null then
  if exists(select 1 from public.club_blocages where joueur=moi and cible=any(salon.joueurs) or cible=moi and joueur=any(salon.joueurs))
   or (salon.invitation is not null and salon.invitation<>moi) then raise exception 'Salon réservé';end if;
  if action in ('entrer','rapide') and salon.manche=0 and cardinality(salon.joueurs)<salon.places then
   update public.club_salons set clefs=array_append(clefs,gen_random_uuid()),joueurs=array_append(joueurs,moi) where code=salon.code returning * into salon;
   idx:=cardinality(salon.joueurs);
  elsif action<>'regarder' or not salon.ouvert then raise exception 'Salon complet ou déjà lancé';end if;
 end if;
 if action='lancer' then
  if salon.hote<>moi or cardinality(salon.joueurs)<2 then raise exception 'En attente des joueurs';end if;
  update public.club_salons set manche=manche+1 where code=salon.code returning * into salon;
 end if;
 return jsonb_build_object('code',salon.code,'jeu',salon.jeu,'places',salon.places,'ouvert',salon.ouvert,
  'manche',salon.manche,'moi',coalesce(idx,0)-1,'canal',salon.canal,'clefs',case when idx=1 then salon.clefs else array[salon.clefs[idx]] end,
  'noms',(select jsonb_agg(coalesce(nullif(left(p.snapshot->>'pseudo',20),''),'Joueur') order by n)
  from unnest(salon.joueurs) with ordinality u(uid,n) left join public.math_v71_saves p on p.user_id=u.uid and p.game='profil'));
end $club$;
revoke all on function public.club(text,text,text) from public,anon;
grant execute on function public.club(text,text,text) to authenticated;
-- Un joueur bloqué ne peut plus renvoyer de demande.
create function public.club_filtrer_lien() returns trigger language plpgsql security definer set search_path='' as $f$
begin
 if exists(select from public.club_blocages where joueur in(new.source,new.cible) and cible in(new.source,new.cible)) then
   raise exception 'Invitation indisponible';
 end if;
 return new;
end $f$;
revoke all on function public.club_filtrer_lien() from public,anon,authenticated;
create trigger club_filtre before insert on public.jeux_liens for each row execute function public.club_filtrer_lien();
