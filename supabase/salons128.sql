create function public.partie128(act text,ref text,val text default '') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); r public.club_salons; e public.salon128; n int; i int;
 caps constant jsonb:='{"billard": 2, "dames": 2, "flotte": 2, "mini-golf": 8, "croquis": 12, "cache-cache": 10, "blindes": 10, "mini-foot": 4, "obstacles": 12, "echecs": 2, "memory": 2, "ping-pong": 2, "agario": 20, "slitherio": 20, "diepio": 10, "snake": 10, "2048": 2, "fish": 8, "clash-royal": 4, "survit-au-zombit": 4, "tower-defence": 4, "gere-ton-village": 4, "jeu-de-voiture": 8, "morpion": 2, "puissance-4": 2, "bowling": 4, "air-hockey": 2, "flechettes": 4, "badminton": 2, "basket": 4, "regate": 8, "parkour": 10, "robots": 8, "evasion": 4, "restaurant": 4}';
begin
 if u is null or exists(select from public.club_roles where joueur=u and suspension>now()) then raise insufficient_privilege;end if;
 select * into r from public.club_salons where code=ref and expire>now() and manche=0 for update;
 if not found or not (u=any(r.joueurs)) then raise insufficient_privilege;end if;
 n:=cardinality(r.joueurs);
 insert into public.salon128(code) values(ref) on conflict do nothing;
 select * into e from public.salon128 where code=ref;
 if act='pret' then
  update public.salon128 set prets=case when u=any(prets) then array_remove(prets,u) else array_append(prets,u) end where code=ref;
 elsif act='vote' and (caps->>val)::int>=n then
  update public.salon128 set votes=votes||jsonb_build_object(u::text,val) where code=ref;
 elsif act='voir' then null;
 elsif u<>r.hote then raise insufficient_privilege;
 elsif act='limite' and val::int between greatest(2,n) and (caps->>r.jeu)::int then
  update public.club_salons set places=val::int where code=ref;
 elsif act='annuler' then update public.club_salons set invitation=null where code=ref;
 elsif act='changer' and (caps->>val)::int>=n then
  update public.club_salons set jeu=val,places=(caps->>val)::int,manche=0,canal=gen_random_uuid(),invitation=null where code=ref;
  update public.salon128 set prets='{}',votes='{}' where code=ref;
 elsif act='hote' and val::int between 2 and n then
  i:=val::int;
  update public.club_salons set joueurs[1]=r.joueurs[i],joueurs[i]=u,hote=r.joueurs[i],invitation=null,
   clefs=array(select gen_random_uuid() from generate_series(1,n)),canal=gen_random_uuid() where code=ref;
 else raise insufficient_privilege;end if;
 select * into e from public.salon128 where code=ref;
 return jsonb_build_object('prets',array(select k from generate_series(1,n) k where r.joueurs[k]=any(e.prets)),
 'votes',(select jsonb_object_agg(v,c) from (select value v,count(*) c from jsonb_each_text(e.votes) where key::uuid=any(r.joueurs) group by value)x));
end $$;
revoke all on function public.partie128(text,text,text) from public,anon;
grant execute on function public.partie128(text,text,text) to authenticated;
CREATE OR REPLACE FUNCTION public.sport_periode128(p_jeu text, p_mesure text, proches boolean, jours128 integer)
 RETURNS TABLE(place bigint, pseudo text, valeur bigint, moi boolean, fiche text)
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
    or p_mesure not in ('semaine','mois','annee','temps','trophees','record','p0','p1','p2','p3','p4')
    or (p_jeu = 'tous' and p_mesure not in ('temps','trophees','semaine','mois','annee'))
  then raise exception 'Classement inconnu'; end if;
  if left(p_mesure,1)='p' then
    indice := right(p_mesure,1)::int;
    if indice >= jsonb_array_length(regles->p_jeu->3) then raise exception 'Mesure inconnue'; end if;
  end if;
  return query
  with participants as (
    select p.user_id, left(btrim(p.snapshot->>'pseudo'),24) as nom
    from public.math_v71_saves p
    where (not proches or p.user_id=auth.uid() or exists(
      select from public.jeux_liens l where l.accepte and
       ((l.source=auth.uid() and l.cible=p.user_id) or (l.cible=auth.uid() and l.source=p.user_id))))
      and p.game='profil'
      and jsonb_typeof(p.snapshot->'pseudo')='string' and btrim(p.snapshot->>'pseudo')<>''
  ), donnees as (
    select p.user_id, p.nom, g.progress as d, regles->g.game as r,
      case when jsonb_typeof(g.progress->'best')='number' then
        greatest(0,least(1000000000,(g.progress->>'best')::numeric)) else 0 end as record_jeu,
      case when jsonb_typeof(g.progress->'seconds')='number' then
        greatest(0,least(1000000000,(g.progress->>'seconds')::numeric)) else 0 end as secondes,
      case when jsonb_typeof(g.progress->'ach')='array' then g.progress->'ach' else '[]'::jsonb end as acquis
    from participants p join (
 select user_id,game,progress from public.math_v71_progress where jours128=0
 union all
 select joueur,jeu,jsonb_build_object('seconds',sum(secondes),'best',max(record),'paliers',jsonb_build_array(max(points[1]),max(points[2]),max(points[3]),max(points[4]),max(points[5])))
 from public.sport_jours where jours128 in(7,30,365) and jour>=current_date-(jours128-1) group by joueur,jeu
 ) g on p.user_id=g.user_id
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
      when p_mesure in ('semaine','mois','annee') then (
        select count(*) from jsonb_each(case when jsonb_typeof(c.d->'dates')='object' then c.d->'dates' else '{}'::jsonb end) as dt(k,v)
        where jsonb_typeof(dt.v)='number' and c.acquis ? dt.k
          and (dt.k in ('Découverte','Premiers pas','Initiation','Exploration','Technique','Expertise','Premier défi','Endurance','Maîtrise','Passionné') or
            case when dt.k ~ '^p[0-4]-[0-9]$' then c.r->3->(substr(dt.k,2,1)::int)->(right(dt.k,1)::int) is not null else false end)
          and dt.v between to_jsonb(extract(epoch from (now()-case when p_mesure='semaine' then interval '7 days' when p_mesure='annee' then interval '365 days' else interval '30 days' end))*1000) and to_jsonb(extract(epoch from now())*1000))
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
  select l.rang,l.nom,l.points,l.personnel,md5('sport:'||l.user_id::text) from liste l
  order by l.ligne;
end
$function$
;
revoke all on function public.sport_periode128(text,text,boolean,integer) from public,anon;
grant execute on function public.sport_periode128(text,text,boolean,integer) to authenticated;
