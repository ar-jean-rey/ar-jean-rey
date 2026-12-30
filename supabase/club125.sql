alter table public.games add column maintenance boolean not null default false;
create table public.sport_jours(
 joueur uuid references auth.users on delete cascade,jour date default current_date,jeu text,secondes bigint,record bigint,points bigint[],primary key(joueur,jour,jeu));
create table public.sport_duels(
 canal uuid,manche int,jeu text,a uuid references auth.users on delete cascade,b uuid references auth.users on delete cascade,gagnant int,jour timestamptz default now(),primary key(canal,manche));
create table public.sport_log(jour timestamptz default now(),action text,detail text);
alter table public.sport_jours enable row level security;
alter table public.sport_duels enable row level security;
alter table public.sport_log enable row level security;
revoke all on public.sport_jours,public.sport_duels,public.sport_log from public,anon,authenticated;
create function public.sport_suivi() returns trigger language plpgsql security definer set search_path='' as $$
declare ancien jsonb:=coalesce(old.progress,'{}'); p jsonb:=new.progress; v bigint[]; t bigint; r bigint;
begin
 select array_agg(case when p->'paliers'->i > coalesce(ancien->'paliers'->i,'0') and jsonb_typeof(p->'paliers'->i)='number' then least(1e9,(p->'paliers'->>i)::numeric)::bigint else 0 end order by i) into v from generate_series(0,4)i;
 t:=greatest(0,least(1e9,(p->>'seconds')::numeric)-coalesce((ancien->>'seconds')::numeric,0));
 r:=case when p->'best'>coalesce(ancien->'best','0') then least(1e9,(p->>'best')::numeric) else 0 end;
 insert into public.sport_jours as j(joueur,jeu,secondes,record,points) values(new.user_id,new.game,t,r,v)
 on conflict(joueur,jour,jeu) do update set secondes=j.secondes+t,record=greatest(j.record,r),
 points=array(select greatest(j.points[i],v[i]) from generate_series(1,5)i order by i);
 return new;
end $$;
create trigger sport_suivi after insert or update of progress on public.math_v71_progress for each row execute function public.sport_suivi();
create function public.sport_audit() returns trigger language plpgsql security definer set search_path='' as $$
declare d jsonb:=coalesce(to_jsonb(new),to_jsonb(old));
begin
 if auth.uid()='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f' then
 insert into public.sport_log values(now(),tg_table_name||' · '||case tg_op when 'INSERT' then 'ajout' when 'UPDATE' then 'modification' else 'suppression' end,
 coalesce(d->>'name',d->>'libelle',d->>'status',d->>'action',''));
 end if;return null;
end $$;
create trigger sport_audit after insert or update or delete on public.games for each row execute function public.sport_audit();
create trigger sport_audit after insert or update or delete on public.suggestions for each row execute function public.sport_audit();
create trigger sport_audit after insert or update or delete on public.arcade_cadeaux for each row execute function public.sport_audit();
create trigger sport_audit after insert on public.club_journal for each row execute function public.sport_audit();
create function public.sport_info(act text,ref text default '',num int default 0,resultat int default -1)
returns jsonb language plpgsql security definer set search_path='' as $$
declare moi uuid:=auth.uid(); cible uuid; duel public.club_salons;
begin
 if moi is null then raise insufficient_privilege;end if;
 if act='admin' and moi='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f' then
 return jsonb_build_object(
 'jours',(select jsonb_agg(x) from (select current_date-i as jour,count(distinct v.joueur) as total from generate_series(0,6)i left join public.club_visites v on v.jour=current_date-i group by i order by i)x),
 'journal',(select jsonb_agg(x) from (select * from public.sport_log order by jour desc limit 100)x),
 'cadeaux',(select jsonb_agg(x) from (select envoi,jeu,libelle,quantite,statut,p.snapshot->>'pseudo' as nom from public.arcade_cadeaux c left join public.math_v71_saves p on p.game='profil' and p.user_id=c.joueur order by envoi desc limit 100)x),
 'tickets',(select jsonb_agg(x) from (select numero,envoi,traite,motif from public.club_journal where action='signaler' order by numero desc limit 100)x));
 elsif act='fin' then
 select * into duel from public.club_salons where code=ref and hote=moi and manche=num and manche>0 and expire>now() and cardinality(joueurs)=2;
 if duel.code is null or resultat not in (-1,0,1) then raise insufficient_privilege;end if;
 insert into public.sport_duels(canal,manche,jeu,a,b,gagnant) values(duel.canal,num,duel.jeu,duel.joueurs[1],duel.joueurs[2],resultat) on conflict do nothing;
 return 'true';
 elsif act='ami' then
 select case when source=moi then l.cible else source end into cible from public.jeux_liens l where id=ref::uuid and accepte and moi in(source,l.cible);
 if cible is null then raise insufficient_privilege;end if;
 return (select jsonb_build_object('gagne',count(*) filter(where gagnant=case when a=moi then 0 else 1 end),'nul',count(*)filter(where gagnant=-1),'total',count(*)) from public.sport_duels where (a=moi and b=cible) or (a=cible and b=moi));
 elsif act='profil' then
 select user_id into cible from public.math_v71_saves where game='profil' and ((ref='' and user_id=moi) or md5('sport:'||user_id::text)=ref);
 if cible is null then return null;end if;
 return jsonb_build_object('nom',(select left(snapshot->>'pseudo',24) from public.math_v71_saves where game='profil' and user_id=cible),
 'date',case when cible=moi then (select created_at::date from auth.users where id=moi) end,
 'jeux',(select jsonb_agg(x) from (select game,least(1e9,coalesce((progress->>'seconds')::numeric,0)) as temps,least(1e9,coalesce((progress->>'best')::numeric,0)) as record from public.math_v71_progress where user_id=cible order by temps desc,game)x));
 end if;
 raise insufficient_privilege;
end $$;
revoke all on function public.sport_info(text,text,int,int) from public,anon;
grant execute on function public.sport_info(text,text,int,int) to authenticated;
create function public.sport_pause() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select from public.games where maintenance and (url like '%/jeux/'||new.jeu||'/' or $jeux${"https://rr7ws3.csb.app/":"agario","https://sqr498.csb.app/":"snake","https://chtqfz.csb.app/":"slitherio","https://t6n2qv.csb.app/":"candy-crush","https://h968r6.csb.app/":"block-blast","https://fjr3xp.csb.app/":"geometry-dash","https://25clyz.csb.app/":"sudoku","https://mpdynq.csb.app/":"echecs","https://c4gjf8.csb.app/":"clash-royal","https://kwc2yw.csb.app/":"2048","https://sp9fhx.csb.app/":"flappy-birth","https://34d7pm.csb.app/":"puzzle","https://mj2mq4.csb.app/":"tetris","https://43j9yf.csb.app/":"morpion","https://2hrfwv.csb.app/":"ping-pong","https://t894wl.csb.app/":"memory","https://khrrj8.csb.app/":"casse-brique","https://fvc9kr.csb.app/":"invasion","https://wh4qlg.csb.app/":"taupe","https://7df255.csb.app/":"pendu","https://43vhr8.csb.app/":"clickers","https://hgp95w.csb.app/":"dino","https://34dgry.csb.app/":"puissance-4","https://85ytvj.csb.app/":"traineau-du-pere-noel","https://m7stzw.csb.app/":"jeu-de-voiture","https://947wrd.csb.app/":"survit-au-zombit","https://jfdfgt.csb.app/":"tower-defence","https://5d3sgy.csb.app/":"fish","https://gmvlw8.csb.app/":"gere-ton-village","https://wmqzvk.csb.app/":"diepio","https://945hwc.csb.app/":"doodle","https://ar-jean-rey.github.io/ar-jean-rey/jeux/billard/":"billard","https://ar-jean-rey.github.io/ar-jean-rey/jeux/restaurant/":"restaurant","https://ar-jean-rey.github.io/ar-jean-rey/jeux/evasion/":"evasion","https://ar-jean-rey.github.io/ar-jean-rey/jeux/robots/":"robots","https://ar-jean-rey.github.io/ar-jean-rey/jeux/parkour/":"parkour","https://ar-jean-rey.github.io/ar-jean-rey/jeux/regate/":"regate","https://ar-jean-rey.github.io/ar-jean-rey/jeux/basket/":"basket","https://ar-jean-rey.github.io/ar-jean-rey/jeux/badminton/":"badminton","https://ar-jean-rey.github.io/ar-jean-rey/jeux/flechettes/":"flechettes","https://ar-jean-rey.github.io/ar-jean-rey/jeux/air-hockey/":"air-hockey","https://ar-jean-rey.github.io/ar-jean-rey/jeux/bowling/":"bowling","https://ar-jean-rey.github.io/ar-jean-rey/jeux/flotte/":"flotte","https://ar-jean-rey.github.io/ar-jean-rey/jeux/dames/":"dames","https://ar-jean-rey.github.io/ar-jean-rey/jeux/mini-golf/":"mini-golf","https://ar-jean-rey.github.io/ar-jean-rey/jeux/croquis/":"croquis","https://ar-jean-rey.github.io/ar-jean-rey/jeux/cache-cache/":"cache-cache","https://ar-jean-rey.github.io/ar-jean-rey/jeux/blindes/":"blindes","https://ar-jean-rey.github.io/ar-jean-rey/jeux/mini-foot/":"mini-foot","https://ar-jean-rey.github.io/ar-jean-rey/jeux/obstacles/":"obstacles"}$jeux$::jsonb->>url=new.jeu)) then raise exception 'Jeu en maintenance';end if;
 return new;
end $$;
create trigger sport_pause before insert or update of manche on public.club_salons for each row execute function public.sport_pause();
-- Réutiliser les mêmes critères, seuils et liens d'amitié.
do $migration$
declare f text:=pg_get_functiondef('public.arcade_resultats(text,text,boolean)'::regprocedure);
begin
 f:=replace(f,'arcade_resultats(p_jeu text, p_mesure text, proches boolean)','sport_top(p_jeu text, p_mesure text, proches boolean, hebdo boolean)');
 f:=replace(f,'valeur bigint, moi boolean)','valeur bigint, moi boolean, fiche text)');
 f:=replace(f,'l.points,l.personnel from liste','l.points,l.personnel,md5(''sport:''||l.user_id::text) from liste');
 f:=replace(f,'public.math_v71_progress g on', $src$(
 select user_id,game,progress from public.math_v71_progress where not hebdo
 union all
 select joueur,jeu,jsonb_build_object('seconds',sum(secondes),'best',max(record),'paliers',jsonb_build_array(max(points[1]),max(points[2]),max(points[3]),max(points[4]),max(points[5])))
 from public.sport_jours where hebdo and jour>=current_date-6 group by joueur,jeu
 ) g on$src$);
 if f not like '%sport_top(%' or f not like '%fiche text%' or f not like '%sport_jours%' then raise exception 'Signature différente';end if;
 execute f;
end $migration$;
revoke all on function public.sport_top(text,text,boolean,boolean) from public,anon;
grant execute on function public.sport_top(text,text,boolean,boolean) to authenticated;
