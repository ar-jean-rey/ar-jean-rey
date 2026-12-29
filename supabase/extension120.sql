create table public.arcade_programme(
 id int primary key check(id=1), maintenance boolean not null default false,
 fete text, debut timestamptz, fin timestamptz
);
insert into public.arcade_programme(id) values(1);
alter table public.arcade_programme enable row level security;
revoke all on public.arcade_programme from public,anon,authenticated;
grant select on public.arcade_programme to anon,authenticated;
create policy programme_lecture on public.arcade_programme for select to anon,authenticated using(true);

create table public.arcade_trace(id bigint generated always as identity primary key, date_action timestamptz default now(), libelle text);
alter table public.arcade_trace enable row level security;
revoke all on public.arcade_trace from public,anon,authenticated;
create function public.arcade_tracer() returns trigger language plpgsql security definer set search_path='' as $$
declare ligne jsonb:=case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
 if auth.uid()='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f' then
 insert into public.arcade_trace(libelle) values(
 case tg_table_name
 when 'games' then left(ligne->>'name',60)||case when tg_op='DELETE' or ligne->>'deleted_at' is not null then ' · supprimé' when ligne->>'hidden'='true' then ' · masqué' else ' · visible' end
 when 'suggestions' then 'Ticket '||left(ligne->>'id',8)||' · '||case when tg_op='DELETE' then 'supprimé' else ligne->>'status' end
 when 'arcade_decor' then 'Décor · '||(ligne->>'mode')
 else 'Maintenance '||case when ligne->>'maintenance'='true' then 'active' else 'inactive' end||' · '||coalesce(ligne->>'fete','sans événement') end);
 end if;
 return null;
end $$;
revoke all on function public.arcade_tracer() from public,anon,authenticated;
create trigger suivi_portail after insert or update or delete on public.games for each row execute function public.arcade_tracer();
create trigger suivi_portail after insert or update or delete on public.suggestions for each row execute function public.arcade_tracer();
create trigger suivi_portail after insert or update or delete on public.arcade_decor for each row execute function public.arcade_tracer();
create trigger suivi_portail after insert or update or delete on public.arcade_programme for each row execute function public.arcade_tracer();

create function public.arcade_anomalie(j text,p jsonb) returns boolean language sql immutable set search_path='' as $$
 select coalesce((p->'best' < '0'::jsonb or p->'best' > '1000000000'::jsonb) and jsonb_typeof(p->'best')='number',false)
 or coalesce(j in ('billard','mini-foot','mini-golf','obstacles','blindes','flotte','dames','cache-cache','bowling','air-hockey','flechettes','badminton','basket','regate','parkour','robots','evasion','restaurant')
 and jsonb_typeof(p->'paliers'->0)='number' and jsonb_typeof(p->'paliers'->1)='number'
 and (p->'paliers'->1>p->'paliers'->0 or p->'paliers'->2>p->'paliers'->1),false)
$$;
revoke all on function public.arcade_anomalie(text,jsonb) from public,anon,authenticated;

create function public.pilotage(acte text default 'bilan', evenement text default null, depart timestamptz default null, arrivee timestamptz default null)
 returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then raise insufficient_privilege;end if;
 if acte='fermer' or acte='ouvrir' then update public.arcade_programme set maintenance=(acte='fermer') where id=1;
 elsif acte='programmer' then
  if evenement is null or evenement !~ '^[a-zA-Z0-9_-]{1,30}$' or depart is null or arrivee is null or arrivee<=depart or arrivee<=now() then raise exception 'Vérifie les dates';end if;
  update public.arcade_programme set fete=evenement,debut=depart,fin=arrivee where id=1;
 elsif acte='annuler' then update public.arcade_programme set fete=null,debut=null,fin=null where id=1;
 elsif acte is distinct from 'bilan' then raise exception 'Action inconnue';end if;
 return jsonb_build_object('programme',(select to_jsonb(p) from public.arcade_programme p where id=1),
 'jours',(select jsonb_agg(t order by jour) from (select current_date-i as jour,count(distinct v.joueur) as total from generate_series(0,6) i left join public.club_visites v on v.jour=current_date-i group by i) t),
 'journal',(select jsonb_agg(t order by date_action desc) from (select date_action,libelle from public.arcade_trace order by id desc limit 25) t),
 'alertes',(select jsonb_agg(t) from (select game,count(*) as total from public.math_v71_progress where public.arcade_anomalie(game,progress) group by game) t));
end $$;
revoke all on function public.pilotage(text,text,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.pilotage(text,text,timestamptz,timestamptz) to authenticated;
CREATE OR REPLACE FUNCTION public.club(action text, param text DEFAULT ''::text, ami text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if action in ('rapide','public','creer','entrer','lancer') and auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid and exists(select from public.arcade_programme where maintenance) then raise exception 'Maintenance en cours';end if;
 if action not in ('quitter','bloquer') and exists(select from public.club_roles where joueur=auth.uid() and suspension>now()) then
   raise exception 'Salons suspendus pour ce compte';end if;
 return public.club_action(action,param,ami);
end $function$
;
create or replace function public.niveau_jeu(u uuid,j text) returns numeric language sql stable set search_path='' as $$
 select coalesce((select case when jsonb_typeof(progress->'best')='number' then least(1000000000,greatest(0,(progress->>'best')::numeric)) end from public.math_v71_progress where user_id=u and game=j limit 1),0)
$$;
revoke all on function public.niveau_jeu(uuid,text) from public,anon,authenticated;

CREATE OR REPLACE FUNCTION public.club_action(action text, param text DEFAULT ''::text, ami text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    'ouverts',(select coalesce(jsonb_object_agg(l.id,h.code),'{}') from public.jeux_liens l join public.club_salons h on h.hote=case when l.source=moi then l.cible else l.source end where l.accepte and moi in(l.source,l.cible) and h.ouvert and h.manche=0 and h.expire>now() and cardinality(h.joueurs)<h.places and not exists(select from public.club_blocages b where b.joueur=moi and b.cible=any(h.joueurs) or b.cible=moi and b.joueur=any(h.joueurs))),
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
  limite:=('{"2048":2,"billard":2,"dames":2,"flotte":2,"mini-golf":8,"croquis":12,"cache-cache":10,"blindes":10,"mini-foot":4,"obstacles":12,"echecs":2,"memory":2,"ping-pong":2,"agario":20,"slitherio":20,"diepio":10,"snake":10,"fish":8,"clash-royal":4,"survit-au-zombit":4,"tower-defence":4,"gere-ton-village":4,"jeu-de-voiture":8,"morpion":2,"puissance-4":2,"bowling":4,"air-hockey":2,"flechettes":4,"badminton":2,"basket":4,"regate":8,"parkour":10,"robots":8,"evasion":4,"restaurant":4}'::jsonb->>param)::int;
  if limite is null then raise exception 'Jeu inconnu';end if;
  delete from public.club_salons where expire<now();
  perform pg_advisory_xact_lock(hashtext(param));
  if action='rapide' then
   select * into salon from public.club_salons where jeu=param and ouvert and manche=0 and cardinality(joueurs)<places
    and not exists(select 1 from public.club_blocages where joueur=moi and cible=any(joueurs) or cible=moi and joueur=any(joueurs))
    order by abs(public.niveau_jeu(hote,param)-public.niveau_jeu(moi,param)),expire limit 1 for update;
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
end $function$
;

CREATE OR REPLACE FUNCTION public.arcade_resultats(p_jeu text, p_mesure text, proches boolean)
 RETURNS TABLE(place bigint, pseudo text, valeur bigint, moi boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  regles constant jsonb := '{"2048":[16,128,512,[[100,200,400,600,800,1200,1600,2400,3600],[10,20,30,40,50,60,70,80,90],[32,64,96,128,160,192,256,384,512]]],"billard":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"flotte":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"dames":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"mini-golf":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"croquis":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"cache-cache":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"blindes":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"mini-foot":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"obstacles":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"agario":[50,100,500,[[30,60,90,120,160,220,300,400,600],[40,55,80,110,150,190,230,280,320],[40,55,70,90,115,145,185,220,260]]],"block-blast":[50,200,1000,[[100,150,250,300,400,500,600,750,900],[8,10,14,16,18,20,22,24,26],[120,180,260,360,460,560,660,800,950]]],"candy-crush":[40,200,1000,[[50,100,150,300,400,500,600,750,900],[2,3,5,6,8,10,12,14,16],[30,60,90,120,150,200,260,320,400]]],"casse-brique":[50,250,1250,[[80,140,200,320,450,600,800,950,1100],[20,40,60,80,100,150,200,250,300],[50,100,150,200,260,320,400,500,600]]],"clash-royal":[20,100,500,[[30,60,90,120,160,220,280,340,400],[2,3,4,5,6,8,10,12,15],[2,3,4,5,6,7,8,9,12],[200,300,400,500,600,800],[3,4,5,6,7,8]]],"clickers":[25,250,1250,[[50,100,200,300,500,750,1000,2000,5000],[2,4,6,8,10,12,15,18,20],[1,2,4,6,10,15,20,30,50]]],"diepio":[100,500,2500,[[150,200,300,400,600,800,1000,1500,2000],[3,4,6,7,8,9,10,11,12],[1,2,3,4,5,7,9,12,15],[20,40,60,80,100,150]]],"dino":[50,150,750,[[75,100,200,250,350,450,600],[2,4,6,8,10,12,15],[10,30,50,80,120,180,250]]],"doodle":[60,250,1250,[[100,150,200,300,400,500,650,850,1000],[2,4,6,8,10,12,15,20,25],[2,3,4,5,6,7,8,9,10],[20,40,60,80,100,150]]],"echecs":[1,3,10,[[4,8,12,16,20,24,28,32,40],[2,4,5,6,7,8,9,11,12],[1,2,3,4,5,6,7,8,9]]],"fish":[10,60,300,[[20,40,80,100,150,200,250,350,500],[2,3,4,5,7,10,15,20,30],[1,2,3,4,5,6,7,8,9],[2,3,4,5,6,7],[2,3,4,5,7,8]]],"flappy-birth":[1,5,25,[[2,3,4,6,8,10,12,16,20],[1,2,3,4,5,6,7,8,10],[1,3,4,5,6,7,8,9,10]]],"geometry-dash":[25,100,500,[[10,20,30,40,55,65,75,85,95],[10,20,30,40,50,60,70,80,90],[10,20,30,40,55,65,75,85,95],[1,2,4,5,6,7]]],"gere-ton-village":[10,40,200,[[2,4,8,12,16,20,30,40,50],[2,4,5,6,7,8,9,10,12],[20,30,50,70,90,120,150,240,300],[100,150,250,400,600,1000],[5,10,15,20,25,30]]],"invasion":[50,250,1250,[[80,140,200,300,400,550,750,900,1100],[30,60,90,120,160,200,250,300,400],[200,300,400,500,600,700,800,900,1000]]],"jeu-de-voiture":[1,2,3,[[25,50,75,100,120,140,160,180,200],[1,2,3,4,5,6,7,8,9],[2,3,4,5,6,7,8,9,10],[10,25,40,55,70,90],[10,25,40,55,70,90]]],"memory":[1,3,12,[[2,4,6,8,10],[1,2,3,5,7],[1,2,3,4,5]]],"morpion":[1,3,15,[[2,3,4,5,6],[2,3,4,5,6],[2,4,6,8,10]]],"pendu":[1,3,15,[[2,4,5,6,7,8,10],[3,6,10,14,18,24,30],[1,2,3,4,5,6,7]]],"ping-pong":[1,3,7,[[1,2,3,4,5,6,7],[1,2,3,4,5,6,7],[42,44,47,50,53,58,60]]],"puissance-4":[1,3,15,[[2,3,5,6,7,8,9],[2,3,4,5,6,7,8],[5,8,10,12,14,16,20]]],"puzzle":[1,2,5,[[3,4,6,7,8],[2,3,4,5,6],[60,180,240,360,450]]],"slitherio":[20,30,150,[[25,35,45,60,80,95,120],[20,30,40,60,70,80,90],[25,30,35,40,50,60,80]]],"snake":[10,50,80,[[10,30,40,50,60,70,90],[30,45,60,75,90,105,120],[20,60,80,100,120,140,160]]],"sudoku":[25,100,500,[[2,4,6,8,10,15,20,25,30],[1,2,3,4,5,6,7,8,9],[1,2,3,4,5,6,7,8,9]]],"survit-au-zombit":[2,5,25,[[3,5,15,20,30,40,50,65,80],[5,10,20,40,60,80,100,150,200],[3,4,6,7,8,10,12,15,20],[2,3,4,5,6,7]]],"taupe":[3,10,50,[[3,5,6,7,8],[2,4,6,8,10],[10,15,20,25,30]]],"tetris":[1,10,50,[[2,4,6,8,15,20,25,30,40],[100,200,400,500,700,900,1200,2000,3000],[1,2,3,4,5,6,8,10,12]]],"tower-defence":[2,5,25,[[1,3,4,5,6,7,8,9,10],[3,4,6,7,8,10,12,15,20],[250,300,350,400,450,500,600,700,800],[2,4,5,6,7,8],[2,3,4,5,6,7]]],"traineau-du-pere-noel":[100,400,2000,[[150,200,300,500,600,800,1000,1250,1500],[2,4,6,8,10,15,20,30,40],[2,4,8,12,16,20,25,30,40],[1,2,3,4,5,6]]],"bowling":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"air-hockey":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"flechettes":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"badminton":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"basket":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"regate":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"parkour":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"robots":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"evasion":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]],"restaurant":[1,5,10,[[1,2,3,5,8,12,16,20,30],[1,2,3,4,5,6,8,10,15],[1,2,3,4,5,6,7,8,9]]]}'::jsonb;
  indice int;
begin
  if auth.uid() is null then raise insufficient_privilege; end if;
  if p_jeu is null or p_mesure is null
    or (p_jeu <> 'tous' and not (regles ? p_jeu))
    or p_mesure not in ('semaine','mois','temps','trophees','record','p0','p1','p2','p3','p4')
    or (p_jeu = 'tous' and p_mesure not in ('temps','trophees','semaine','mois'))
  then raise exception 'Classement inconnu'; end if;
  if left(p_mesure,1)='p' then
    indice := right(p_mesure,1)::int;
    if indice >= jsonb_array_length(regles->p_jeu->3) then raise exception 'Mesure inconnue'; end if;
  end if;
  return query
  with participants as (
    select s.user_id, left(btrim(p.snapshot->>'pseudo'),24) as nom
    from public.math_v71_saves s join public.math_v71_saves p
      on p.user_id=s.user_id and p.game='profil'
    where (not proches or s.user_id=auth.uid() or exists(
      select from public.jeux_liens l where l.accepte and
       ((l.source=auth.uid() and l.cible=s.user_id) or (l.cible=auth.uid() and l.source=s.user_id))))
      and s.game='classement' and s.snapshot->'compte'='true'::jsonb
      and jsonb_typeof(p.snapshot->'pseudo')='string' and btrim(p.snapshot->>'pseudo')<>''
  ), donnees as (
    select p.user_id, p.nom, g.progress as d, regles->g.game as r,
      case when jsonb_typeof(g.progress->'best')='number' then
        greatest(0,least(1000000000,(g.progress->>'best')::numeric)) else 0 end as record_jeu,
      case when jsonb_typeof(g.progress->'seconds')='number' then
        greatest(0,least(1000000000,(g.progress->>'seconds')::numeric)) else 0 end as secondes,
      case when jsonb_typeof(g.progress->'ach')='array' then g.progress->'ach' else '[]'::jsonb end as acquis
    from participants p join public.math_v71_progress g on p.user_id=g.user_id
    where not public.arcade_anomalie(g.game,g.progress) and regles ? g.game and (p_jeu='tous' or g.game=p_jeu)
  ), calcul as (
    select d.*, case when p_mesure='trophees' then
      (secondes>=60)::int + (secondes>=600)::int
      + (record_jeu >= (r->>0)::int or acquis ? 'Premiers pas')::int
      + (record_jeu >= (r->>1)::int or acquis ? 'Premier défi')::int
      + (record_jeu >= (r->>2)::int or acquis ? 'Maîtrise')::int
      + (acquis ? 'Initiation')::int + (acquis ? 'Exploration')::int
      + (acquis ? 'Technique')::int + (acquis ? 'Expertise')::int
      + (select count(*) from jsonb_array_elements(r->3) with ordinality as a(seuils,i)
         cross join lateral jsonb_array_elements(a.seuils) as b(seuil)
         where jsonb_typeof(d.d->'paliers'->(a.i::int-1))='number'
           and d.d->'paliers'->(a.i::int-1) >= b.seuil)
      end as medailles
    from donnees d
  ), scores as (
    select c.user_id,c.nom, floor(sum(case
      when p_mesure in ('semaine','mois') then (
        select count(*) from jsonb_each(case when jsonb_typeof(c.d->'dates')='object' then c.d->'dates' else '{}'::jsonb end) as dt(k,v)
        where jsonb_typeof(dt.v)='number' and c.acquis ? dt.k
          and (dt.k in ('Découverte','Premiers pas','Initiation','Exploration','Technique','Expertise','Premier défi','Endurance','Maîtrise','Passionné') or
            case when dt.k ~ '^p[0-4]-[0-9]$' then c.r->3->(substr(dt.k,2,1)::int)->(right(dt.k,1)::int) is not null else false end)
          and dt.v between to_jsonb(extract(epoch from (now()-case when p_mesure='semaine' then interval '7 days' else interval '30 days' end))*1000) and to_jsonb(extract(epoch from now())*1000))
      when p_mesure='temps' then c.secondes
      when p_mesure='record' then c.record_jeu
      when p_mesure='trophees' then c.medailles + (coalesce(c.d->'heritage'='true'::jsonb,false)
        or c.medailles=9+(select sum(jsonb_array_length(x)) from jsonb_array_elements(c.r->3) as a(x)))::int
      when jsonb_typeof(c.d->'paliers'->indice)='number' then
        greatest(0,least(1000000000,(c.d->'paliers'->>indice)::numeric))
      else 0 end))::bigint as points
    from calcul c group by c.user_id,c.nom
  ), places as (
    select rank() over(order by coalesce(sc.points,0) desc) as rang,
      p.nom, coalesce(sc.points,0) as points, p.user_id, p.user_id=auth.uid() as personnel
    from participants p left join scores sc on sc.user_id=p.user_id
  ), liste as (
    select *,row_number() over(order by rang,nom,user_id) as ligne from places
  )
  select l.rang,l.nom,l.points,l.personnel from liste l
  where l.ligne<=50 or l.personnel order by l.ligne;
end
$function$
;

CREATE OR REPLACE FUNCTION public.arcade_catalogue()
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$select '{"games": ["2048", "agario", "billard", "blindes", "block-blast", "cache-cache", "candy-crush", "casse-brique", "clash-royal", "clickers", "croquis", "dames", "diepio", "dino", "doodle", "echecs", "fish", "flappy-birth", "flotte", "geometry-dash", "gere-ton-village", "invasion", "jeu-de-voiture", "memory", "bowling","air-hockey","flechettes","badminton","basket","regate","parkour","robots","evasion","restaurant","mini-foot", "mini-golf", "morpion", "obstacles", "pendu", "ping-pong", "puissance-4", "puzzle", "slitherio", "snake", "sudoku", "survit-au-zombit", "taupe", "tetris", "tower-defence", "traineau-du-pere-noel"], "skins": {"math": "Améthyste", "mono": "Lune", "ocean": "Glacier", "aurore": "Aurore boréale", "cobalt": "Bleu électrique", "corail": "Récif corail", "forest": "Émeraude", "sunset": "Soleil"}, "catalog": {"fish": {"key": "peche1", "items": {"xp": ["Expérience", "xp", 0], "coins": ["Pièces", "coins", 0], "rods-1": ["Canne · Fibre", "rods", [0], 1], "rods-2": ["Canne · Carbone", "rods", [0], 2], "rods-3": ["Canne · Titane", "rods", [0], 3], "rods-4": ["Canne · Légende", "rods", [0], 4], "rods-5": ["Canne · Cristal", "rods", [0], 5], "rods-6": ["Canne · Cosmique", "rods", [0], 6], "lakes-1": ["Lac · Lac de montagne", "lakes", [0], 1], "lakes-2": ["Lac · Marais brumeux", "lakes", [0], 2], "lakes-3": ["Lac · Mer de nuit", "lakes", [0], 3], "lakes-4": ["Lac · Lagon tropical", "lakes", [0], 4], "lakes-5": ["Lac · Banquise", "lakes", [0], 5], "lakes-6": ["Lac · Lac de lave", "lakes", [0], 6], "lakes-7": ["Lac · Lac cosmique", "lakes", [0], 7]}}, "diepio": {"key": "overdriveProfile", "items": {"coins": ["Pièces", "coins", 0], "ownedMaps-ice": ["Carte · Cryo-dôme", "ownedMaps", ["grid"], "ice"], "ownedMaps-lava": ["Carte · Volcan", "ownedMaps", ["grid"], "lava"], "ownedSkins-elf": ["Skin · Lutin", "ownedSkins", ["amethyst"], "elf"], "ownedMaps-ruins": ["Carte · Ruines", "ownedMaps", ["grid"], "ruins"], "ownedSkins-camo": ["Skin · Camouflage", "ownedSkins", ["amethyst"], "camo"], "ownedSkins-gift": ["Skin · Cadeau", "ownedSkins", ["amethyst"], "gift"], "ownedSkins-mint": ["Skin · Menthe étoilée", "ownedSkins", ["amethyst"], "mint"], "ownedSkins-navy": ["Skin · Marine", "ownedSkins", ["amethyst"], "navy"], "ownedSkins-rust": ["Skin · Rouille", "ownedSkins", ["amethyst"], "rust"], "ownedSkins-void": ["Skin · Void chrome", "ownedSkins", ["amethyst"], "void"], "ownedTanks-star": ["Tank · Étoile", "ownedTanks", ["vanguard"], "star"], "ownedTanks-twin": ["Tank · Twinfang", "ownedTanks", ["vanguard"], "twin"], "ownedMaps-forest": ["Carte · Forêt enchantée", "ownedMaps", ["grid"], "forest"], "ownedSkins-prism": ["Skin · Prisme", "ownedSkins", ["amethyst"], "prism"], "ownedSkins-santa": ["Skin · Père Noël", "ownedSkins", ["amethyst"], "santa"], "ownedSkins-solar": ["Skin · Solaire", "ownedSkins", ["amethyst"], "solar"], "ownedSkins-steel": ["Skin · Acier brossé", "ownedSkins", ["amethyst"], "steel"], "ownedSkins-toxic": ["Skin · Toxique", "ownedSkins", ["amethyst"], "toxic"], "ownedTanks-rotor": ["Tank · Cyclone", "ownedTanks", ["vanguard"], "rotor"], "ownedSkins-aurora": ["Skin · Aurore", "ownedSkins", ["amethyst"], "aurora"], "ownedSkins-desert": ["Skin · Désert", "ownedSkins", ["amethyst"], "desert"], "ownedSkins-hazard": ["Skin · Chantier", "ownedSkins", ["amethyst"], "hazard"], "ownedTanks-falcon": ["Tank · Faucon", "ownedTanks", ["vanguard"], "falcon"], "ownedTanks-mortar": ["Tank · Obusier", "ownedTanks", ["vanguard"], "mortar"], "ownedTanks-sniper": ["Tank · Longshot", "ownedTanks", ["vanguard"], "sniper"], "ownedSkins-glacier": ["Skin · Glacier", "ownedSkins", ["amethyst"], "glacier"], "ownedSkins-inferno": ["Skin · Inferno", "ownedSkins", ["amethyst"], "inferno"], "ownedSkins-snowman": ["Skin · Bonhomme de neige", "ownedSkins", ["amethyst"], "snowman"], "ownedTanks-gatling": ["Tank · Mitrailleur", "ownedTanks", ["vanguard"], "gatling"], "ownedTanks-trident": ["Tank · Trident", "ownedTanks", ["vanguard"], "trident"], "ownedSkins-obsidian": ["Skin · Obsidienne", "ownedSkins", ["amethyst"], "obsidian"], "ownedSkins-reindeer": ["Skin · Renne", "ownedSkins", ["amethyst"], "reindeer"], "ownedTanks-scorpion": ["Tank · Scorpion", "ownedTanks", ["vanguard"], "scorpion"]}}, "doodle": {"key": "Doodle Jump-v1", "items": {"coins": ["Pièces", "coins", 0], "ownedSkin-bee": ["Skin · Skateur", "ownedSkin", ["nova"], "bee"], "ownedSkin-ice": ["Skin · Skieur", "ownedSkin", ["nova"], "ice"], "ownedSkin-ember": ["Skin · Sportif", "ownedSkin", ["nova"], "ember"], "ownedSkin-orbit": ["Skin · Explorateur", "ownedSkin", ["nova"], "orbit"], "ownedSkin-prism": ["Skin · Peintre", "ownedSkin", ["nova"], "prism"], "ownedWorld-arctic": ["Monde · Aurore boréale", "ownedWorld", ["nebula"], "arctic"], "ownedWorld-sunrise": ["Monde · Ciel ambré", "ownedWorld", ["nebula"], "sunrise"]}}, "clickers": {"key": "clickersave", "items": {"g": ["Gemmes", "g", 0]}}, "clash-royal": {"key": "ra_", "items": {"gold": ["Or", "gold", 300], "owned-zap": ["Collection · Zap", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "zap"], "owned-skel": ["Collection · Squelettes", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "skel"], "owned-👏": ["Collection · 👏", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "👏"], "owned-💀": ["Collection · 💀", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "💀"], "owned-😂": ["Collection · 😂", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "😂"], "owned-😎": ["Collection · 😎", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "😎"], "owned-😡": ["Collection · 😡", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "😡"], "owned-😭": ["Collection · 😭", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "😭"], "owned-🤯": ["Collection · 🤯", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "🤯"], "owned-🥶": ["Collection · 🥶", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "🥶"], "owned-bomber": ["Collection · Bombardier", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "bomber"], "owned-prince": ["Collection · Prince", "owned", ["knight", "archers", "giant", "goblins", "wizard", "dragon", "musk", "fire", "😀", "👍", "😮"], "prince"]}}, "tower-defence": {"key": "forteresse_violet", "items": {"gems": ["Gemmes", "gems", 0]}}, "jeu-de-voiture": {"key": "kart3d-v2", "items": {"coins": ["Pièces", "coins", 0]}}, "gere-ton-village": {"key": "ferme1", "items": {"xp": ["Expérience", "xp", 0], "coins": ["Pièces", "coins", 60]}}, "survit-au-zombit": {"key": "zombie1", "items": {"os-1": ["Skin · Ninja", "os", [0], 1], "os-2": ["Skin · Cuisinier", "os", [0], 2], "os-3": ["Skin · Astronaute", "os", [0], 3], "os-4": ["Skin · Roi", "os", [0], 4], "ow-1": ["Arme · Fusil à pompe", "ow", [0], 1], "ow-2": ["Arme · Mitraillette", "ow", [0], 2], "ow-3": ["Arme · Rayon laser", "ow", [0], 3], "ow-4": ["Arme · Kalach", "ow", [0], 4], "ow-5": ["Arme · Bazooka", "ow", [0], 5], "coins": ["Pièces", "coins", 0]}}, "traineau-du-pere-noel": {"key": "noel3d-v2", "items": {"w": ["Cadeaux", "w", 0], "own-a1": ["Équipement · Guirlande", "own", ["s0", "r0", "h0", "a0"], "a1"], "own-a2": ["Équipement · Cadeaux", "own", ["s0", "r0", "h0", "a0"], "a2"], "own-a3": ["Équipement · Lampes", "own", ["s0", "r0", "h0", "a0"], "a3"], "own-a4": ["Équipement · Étoiles", "own", ["s0", "r0", "h0", "a0"], "a4"], "own-a5": ["Équipement · Nœud", "own", ["s0", "r0", "h0", "a0"], "a5"], "own-a6": ["Équipement · Cloches", "own", ["s0", "r0", "h0", "a0"], "a6"], "own-a7": ["Équipement · Écharpe", "own", ["s0", "r0", "h0", "a0"], "a7"], "own-h1": ["Équipement · Bonnet vert", "own", ["s0", "r0", "h0", "a0"], "h1"], "own-h2": ["Équipement · Chapeau noir", "own", ["s0", "r0", "h0", "a0"], "h2"], "own-h3": ["Équipement · Sapin", "own", ["s0", "r0", "h0", "a0"], "h3"], "own-h4": ["Équipement · Couronne", "own", ["s0", "r0", "h0", "a0"], "h4"], "own-h5": ["Équipement · Feuille", "own", ["s0", "r0", "h0", "a0"], "h5"], "own-h6": ["Équipement · Cache-oreilles", "own", ["s0", "r0", "h0", "a0"], "h6"], "own-r1": ["Équipement · Blanc", "own", ["s0", "r0", "h0", "a0"], "r1"], "own-r2": ["Équipement · Nuit", "own", ["s0", "r0", "h0", "a0"], "r2"], "own-r3": ["Équipement · Glace", "own", ["s0", "r0", "h0", "a0"], "r3"], "own-r4": ["Équipement · Doré", "own", ["s0", "r0", "h0", "a0"], "r4"], "own-r5": ["Équipement · Panda", "own", ["s0", "r0", "h0", "a0"], "r5"], "own-r6": ["Équipement · Lave", "own", ["s0", "r0", "h0", "a0"], "r6"], "own-s1": ["Équipement · Biscuit", "own", ["s0", "r0", "h0", "a0"], "s1"], "own-s2": ["Équipement · Train", "own", ["s0", "r0", "h0", "a0"], "s2"], "own-s3": ["Équipement · Dragon", "own", ["s0", "r0", "h0", "a0"], "s3"], "own-s4": ["Équipement · Arc-en-ciel", "own", ["s0", "r0", "h0", "a0"], "s4"], "own-s5": ["Équipement · Bonbon", "own", ["s0", "r0", "h0", "a0"], "s5"], "own-s6": ["Équipement · Maison", "own", ["s0", "r0", "h0", "a0"], "s6"]}}}}'::jsonb$function$
;

CREATE OR REPLACE FUNCTION public.arcade_actifs()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select coalesce(jsonb_object_agg(jeu,n),'{}'::jsonb)
 from (select jeu,count(*) as n from public.club_presence
 where vu>now()-interval '75 seconds' and jeu in ('agario','snake','slitherio','candy-crush','block-blast','geometry-dash','sudoku','echecs','clash-royal','2048','flappy-birth','puzzle','tetris','morpion','ping-pong','memory','casse-brique','invasion','taupe','pendu','clickers','dino','puissance-4','traineau-du-pere-noel','jeu-de-voiture','survit-au-zombit','tower-defence','fish','gere-ton-village','diepio','doodle','billard','flotte','dames','mini-golf','croquis','cache-cache','blindes','bowling','air-hockey','flechettes','badminton','basket','regate','parkour','robots','evasion','restaurant','mini-foot','obstacles')
 group by jeu) totals
$function$
;

