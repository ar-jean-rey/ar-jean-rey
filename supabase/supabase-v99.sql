-- Classements des comptes. Les seuils suivent objectifsJeux et paliersJeux.
create or replace function public.arcade_classement(p_jeu text, p_mesure text)
returns table(place bigint, pseudo text, valeur bigint, moi boolean)
language plpgsql stable security definer set search_path = '' as $classement$
declare
  regles constant jsonb := '{"2048":[16,128,512,[[100,200,400,600,800,1200,1600,2400,3600],[10,20,30,40,50,60,70,80,90],[32,64,96,128,160,192,256,384,512]]],"veille":[1,3,9,[[1,2,3,4,5,6,7,8,9],[5,10,20,30,50,70,100,140,200],[1,2,3,4,5,6,7,8,9]]],"geode":[5,30,65,[[3,10,20,35,50,80,100,130,160],[1,3,5,9,12,16,20,24,30],[2,4,6,8,12,16,20,26,32]]],"brise":[1,8,24,[[1,3,6,9,12,16,20,24,30],[2,4,8,16,24,36,48,60,72],[1,2,3,4,5,6,7,8,9]]],"agario":[50,100,500,[[30,60,90,120,160,220,300,400,600],[40,55,80,110,150,190,230,280,320],[40,55,70,90,115,145,185,220,260]]],"block-blast":[50,200,1000,[[100,150,250,300,400,500,600,750,900],[8,10,14,16,18,20,22,24,26],[120,180,260,360,460,560,660,800,950]]],"candy-crush":[40,200,1000,[[50,100,150,300,400,500,600,750,900],[2,3,5,6,8,10,12,14,16],[30,60,90,120,150,200,260,320,400]]],"casse-brique":[50,250,1250,[[80,140,200,320,450,600,800,950,1100],[20,40,60,80,100,150,200,250,300],[50,100,150,200,260,320,400,500,600]]],"clash-royal":[20,100,500,[[30,60,90,120,160,220,280,340,400],[2,3,4,5,6,8,10,12,15],[2,3,4,5,6,7,8,9,12],[200,300,400,500,600,800],[3,4,5,6,7,8]]],"clickers":[25,250,1250,[[50,100,200,300,500,750,1000,2000,5000],[2,4,6,8,10,12,15,18,20],[1,2,4,6,10,15,20,30,50]]],"diepio":[100,500,2500,[[150,200,300,400,600,800,1000,1500,2000],[3,4,6,7,8,9,10,11,12],[1,2,3,4,5,7,9,12,15],[20,40,60,80,100,150]]],"dino":[50,150,750,[[75,100,200,250,350,450,600],[2,4,6,8,10,12,15],[10,30,50,80,120,180,250]]],"doodle":[60,250,1250,[[100,150,200,300,400,500,650,850,1000],[2,4,6,8,10,12,15,20,25],[2,3,4,5,6,7,8,9,10],[20,40,60,80,100,150]]],"echecs":[1,3,10,[[4,8,12,16,20,24,28,32,40],[2,4,5,6,7,8,9,11,12],[1,2,3,4,5,6,7,8,9]]],"fish":[10,60,300,[[20,40,80,100,150,200,250,350,500],[2,3,4,5,7,10,15,20,30],[1,2,3,4,5,6,7,8,9],[2,3,4,5,6,7],[2,3,4,5,7,8]]],"flappy-birth":[1,5,25,[[2,3,4,6,8,10,12,16,20],[1,2,3,4,5,6,7,8,10],[1,3,4,5,6,7,8,9,10]]],"geometry-dash":[25,100,500,[[10,20,30,40,55,65,75,85,95],[10,20,30,40,50,60,70,80,90],[10,20,30,40,55,65,75,85,95],[1,2,4,5,6,7]]],"gere-ton-village":[10,40,200,[[2,4,8,12,16,20,30,40,50],[2,4,5,6,7,8,9,10,12],[20,30,50,70,90,120,150,240,300],[100,150,250,400,600,1000],[5,10,15,20,25,30]]],"invasion":[50,250,1250,[[80,140,200,300,400,550,750,900,1100],[30,60,90,120,160,200,250,300,400],[200,300,400,500,600,700,800,900,1000]]],"jeu-de-voiture":[1,2,3,[[25,50,75,100,120,140,160,180,200],[1,2,3,4,5,6,7,8,9],[2,3,4,5,6,7,8,9,10],[10,25,40,55,70,90],[10,25,40,55,70,90]]],"memory":[1,3,12,[[2,4,6,8,10],[1,2,3,5,7],[1,2,3,4,5]]],"morpion":[1,3,15,[[2,3,4,5,6],[2,3,4,5,6],[2,4,6,8,10]]],"pendu":[1,3,15,[[2,4,5,6,7,8,10],[3,6,10,14,18,24,30],[1,2,3,4,5,6,7]]],"ping-pong":[1,3,7,[[1,2,3,4,5,6,7],[1,2,3,4,5,6,7],[42,44,47,50,53,58,60]]],"puissance-4":[1,3,15,[[2,3,5,6,7,8,9],[2,3,4,5,6,7,8],[5,8,10,12,14,16,20]]],"puzzle":[1,2,5,[[3,4,6,7,8],[2,3,4,5,6],[60,180,240,360,450]]],"slitherio":[20,30,150,[[25,35,45,60,80,95,120],[20,30,40,60,70,80,90],[25,30,35,40,50,60,80]]],"snake":[10,50,80,[[10,30,40,50,60,70,90],[30,45,60,75,90,105,120],[20,60,80,100,120,140,160]]],"sudoku":[25,100,500,[[2,4,6,8,10,15,20,25,30],[1,2,3,4,5,6,7,8,9],[1,2,3,4,5,6,7,8,9]]],"survit-au-zombit":[2,5,25,[[3,5,15,20,30,40,50,65,80],[5,10,20,40,60,80,100,150,200],[3,4,6,7,8,10,12,15,20],[2,3,4,5,6,7]]],"taupe":[3,10,50,[[3,5,6,7,8],[2,4,6,8,10],[10,15,20,25,30]]],"tetris":[1,10,50,[[2,4,6,8,15,20,25,30,40],[100,200,400,500,700,900,1200,2000,3000],[1,2,3,4,5,6,8,10,12]]],"tower-defence":[2,5,25,[[1,3,4,5,6,7,8,9,10],[3,4,6,7,8,10,12,15,20],[250,300,350,400,450,500,600,700,800],[2,4,5,6,7,8],[2,3,4,5,6,7]]],"traineau-du-pere-noel":[100,400,2000,[[150,200,300,500,600,800,1000,1250,1500],[2,4,6,8,10,15,20,30,40],[2,4,8,12,16,20,25,30,40],[1,2,3,4,5,6]]]}'::jsonb;
  indice int;
begin
  if auth.uid() is null then raise insufficient_privilege; end if;
  if p_jeu is null or p_mesure is null
    or (p_jeu <> 'tous' and not (regles ? p_jeu))
    or p_mesure not in ('semaine','mois','temps','trophees','record','p0','p1','p2','p3','p4')
    or (p_jeu = 'tous' and p_mesure not in ('temps','trophees'))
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
    where s.game='classement' and s.snapshot->'compte'='true'::jsonb
      and jsonb_typeof(p.snapshot->'pseudo')='string' and btrim(p.snapshot->>'pseudo')<>''
  ), donnees as (
    select p.user_id, p.nom, g.progress as d, regles->g.game as r,
      case when jsonb_typeof(g.progress->'best')='number' then
        greatest(0,least(1000000000,(g.progress->>'best')::numeric)) else 0 end as record_jeu,
      case when jsonb_typeof(g.progress->'seconds')='number' then
        greatest(0,least(1000000000,(g.progress->>'seconds')::numeric)) else 0 end as secondes,
      case when jsonb_typeof(g.progress->'ach')='array' then g.progress->'ach' else '[]'::jsonb end as acquis
    from participants p join public.math_v71_progress g on p.user_id=g.user_id
    where regles ? g.game and (p_jeu='tous' or g.game=p_jeu)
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
$classement$;
revoke all on function public.arcade_classement(text,text) from public,anon,authenticated;
grant execute on function public.arcade_classement(text,text) to authenticated;

-- Codes d'invitation aléatoires. Aucun accès direct aux tables.
create table public.jeux_codes (
 joueur uuid primary key references auth.users on delete cascade,
 code text unique not null default upper(left(replace(gen_random_uuid()::text,'-',''),12))
);
create table public.jeux_liens (
 id uuid primary key default gen_random_uuid(),
 source uuid not null references auth.users on delete cascade,
 cible uuid not null references auth.users on delete cascade,
 accepte boolean not null default false,
 check(source<>cible)
);
create unique index jeux_paire on public.jeux_liens(least(source,cible),greatest(source,cible));
create index jeux_cible on public.jeux_liens(cible);
create index jeux_source on public.jeux_liens(source);
alter table public.jeux_codes enable row level security;
alter table public.jeux_liens enable row level security;
revoke all on public.jeux_codes,public.jeux_liens from public,anon,authenticated;
create function public.jeux_amis(action text, parametre text default '') returns jsonb
language plpgsql security definer set search_path='' as $amis$
declare moi uuid:=auth.uid(); autre uuid; resultat jsonb;
begin
 if moi is null then raise insufficient_privilege; end if;
 insert into public.jeux_codes(joueur) values(moi) on conflict(joueur) do nothing;
 if action='inviter' then
   select joueur into autre from public.jeux_codes where code=upper(trim(parametre));
   if autre is null or autre=moi then raise exception 'Code invalide'; end if;
   if (select count(*) from public.jeux_liens where source=moi and not accepte)>=20 then raise exception 'Limite de demandes'; end if;
   insert into public.jeux_liens(source,cible) values(moi,autre) on conflict do nothing;
 elsif action='accepter' then
   update public.jeux_liens set accepte=true where id=parametre::uuid and cible=moi;
 elsif action='retirer' then
   delete from public.jeux_liens where id=parametre::uuid and moi in(source,cible);
 elsif action<>'liste' then raise exception 'Action inconnue';
 end if;
 select jsonb_build_object('code',(select code from public.jeux_codes where joueur=moi),
 'liens',coalesce(jsonb_agg(jsonb_build_object('id',l.id,'pseudo',coalesce(left(p.snapshot->>'pseudo',24),'Joueur'),
 'etat',case when l.accepte then 'ami' when l.source=moi then 'envoyée' else 'reçue' end)),'[]'::jsonb))
 into resultat from public.jeux_liens l left join public.math_v71_saves p on p.game='profil' and
 p.user_id=case when l.source=moi then l.cible else l.source end where moi in(l.source,l.cible);
 return resultat;
end
$amis$;
revoke all on function public.jeux_amis(text,text) from public,anon,authenticated;
grant execute on function public.jeux_amis(text,text) to authenticated;
