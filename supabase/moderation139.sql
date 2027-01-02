-- Outils de modération. Aucun accès direct aux dossiers depuis l'API.
create schema if not exists mod139;
revoke all on schema mod139 from public,anon,authenticated;
set local search_path=mod139,pg_catalog;
create table roles(nom text primary key, couleur text, droits text[]);
insert into roles values
('Joueur','#bac9dc','{}'),('Testeur','#bba6ff','{test}'),
('Assistant','#7de5bc','{tickets,warning}'),('Modérateur','#70bbff','{tickets,warning,players,rooms,chat,penalty}'),
('Responsable','#ffda86','{tickets,warning,players,rooms,chat,penalty,appeals,log,approve,scores,staff}'),
('Administrateur','#ff9b94','{tickets,warning,players,rooms,chat,penalty,appeals,log,approve,scores,staff,config,profile}'),
('Fondateur','#ffce55','{tickets,warning,players,rooms,chat,penalty,appeals,log,approve,scores,staff,config,profile,owner,test}');
create table membres(uid uuid primary key references auth.users on delete cascade, grade text references roles, fin timestamptz,accord int default 0, lu bigint default 0);
create table journal(id bigint generated always as identity primary key, acteur uuid, cible uuid, op text, detail text, ts timestamptz default now());
create index on journal(cible,ts desc);
create index on journal(acteur,ts desc);
create table mesures(id bigint generated always as identity primary key, cible uuid not null references auth.users on delete cascade, auteur uuid not null, genre text not null, motif text not null, debut timestamptz default now(), fin timestamptz, attente boolean default false, annule boolean default false);
create index on mesures(cible,genre) where not annule;
create table tickets(id bigint generated always as identity primary key, auteur uuid not null references auth.users on delete cascade, cible uuid, type text, categorie text, contenu text, preuve text, msg bigint, extrait text, groupe bigint, agent uuid, etat text default 'Ouvert', priorite int default 1, ts timestamptz default now(), maj timestamptz default now());
create index on tickets(auteur,ts);
create table reponses(id bigint generated always as identity primary key, dossier bigint references tickets on delete cascade, auteur uuid, contenu text, ts timestamptz default now());
create index on reponses(dossier);
create table avis(id bigint generated always as identity primary key, cible uuid, contenu text, ts timestamptz default now());
create index on avis(cible,id);
create table salons(code text primary key references public.club_salons(code) on delete cascade, debut timestamptz default now(), pause boolean default false, verrou boolean default false, annonce text default '');
insert into salons(code) select code from public.club_salons;
create table alertes(uid uuid references auth.users on delete cascade,jeu text, motif text, etat text default 'À vérifier', ts timestamptz default now(), primary key(uid,jeu));
create table photos(joueur uuid references auth.users on delete cascade,empreinte text,primary key(joueur,empreinte));
create table masques(id bigint primary key references public.chat127(id) on delete cascade, original text);
create table options(id boolean primary key default true check(id), lent int default 1, urgence boolean default false, publics boolean default true, filtre boolean default true, debut timestamptz, fin timestamptz, version int default 1, regle text default 'Respecte les autres joueurs. Ne partage pas de coordonnées privées. Pas de harcèlement, de spam ni de triche. Signale les problèmes à l’équipe.');
insert into options default values;
create table sauvegardes(id bigint generated always as identity primary key, cfg options,ts timestamptz default now());
create function patron() returns uuid language sql immutable as $$select '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid$$;
create function interdit(u uuid,g text) returns boolean language sql stable set search_path=mod139,pg_catalog as $$
 select exists(select from mesures where cible=u and genre in (g,'compte') and not attente and not annule and (fin is null or fin>now()))
$$;
create function grade(u uuid) returns text language sql stable set search_path=mod139,pg_catalog as $$
 select case when u=patron() then 'Fondateur' when interdit(u,'compte') then 'Joueur' else coalesce(
 (select case when fin<=now() then 'Joueur' else grade end from membres where uid=u),
 (select 'Modérateur' from public.club_roles where joueur=u and moderation),'Joueur') end
$$;
create function pseudo(u uuid) returns text language sql stable set search_path=mod139,pg_catalog as $$
 select coalesce((select left(snapshot->>'pseudo',24) from public.math_v71_saves where game='profil' and user_id=u),'Joueur '||left(u::text,6))
$$;
create function alerter(u uuid,g text,m text) returns void language sql set search_path=mod139,pg_catalog as $$
 insert into alertes as a(uid,jeu,motif) values(u,g,m) on conflict(uid,jeu) do update set ts=now(),motif=excluded.motif,etat=case when a.etat='Validé' then 'À vérifier' else a.etat end
$$;
create function verifier() returns trigger language plpgsql security definer set search_path=mod139,pg_catalog as $$
declare cfg options; u uuid:=auth.uid(); txt text; avant jsonb;
begin
 if tg_table_name='math_v71_saves' then
  if new.game<>'profil' then return new; end if;
  if new.user_id=u and interdit(u,'profil') then raise exception 'Profil temporairement verrouillé';end if;
  if new.user_id=u and new.snapshot->>'photo' is not null and exists(select from mod139.photos where joueur=u and empreinte=md5(new.snapshot->>'photo')) then raise exception 'Photo retirée par la modération';end if;
  if old.snapshot->>'pseudo' is distinct from new.snapshot->>'pseudo' and old.snapshot is not null then
   insert into journal(acteur,cible,op,detail) values(u,new.user_id,'Ancien pseudo',left(old.snapshot->>'pseudo',24));
   if new.user_id=u and length(trim(new.snapshot->>'pseudo')) between 1 and 24 then
    update mesures set annule=true where cible=u and genre='pseudo' and not annule;
   end if;
  end if;
  return new;
 elsif tg_table_name='math_v71_progress' then
  if interdit(new.user_id,'compte') then raise exception 'Compte suspendu';end if;
  avant:=coalesce(old.progress,'{}');
  if public.arcade_anomalie(new.game,new.progress) then txt:='Score incohérent';
  elsif jsonb_typeof(new.progress->'ach')='array' and jsonb_typeof(avant->'ach')='array' and jsonb_array_length(new.progress->'ach')>jsonb_array_length(avant->'ach')+8 and old.updated_at>now()-interval '30 seconds' then txt:='Nombreux trophées en moins de 30 s';
  elsif new.progress->'best'>coalesce(avant->'best','0') and new.progress->'seconds'='0' then txt:='Record sans temps de jeu';
  end if;
  if txt is not null then perform alerter(new.user_id,new.game,txt);end if;
  return new;
 elsif tg_table_name='bonus127' then
  if new.pieces-coalesce(old.pieces,0)>500 or new.pieces<0 then perform alerter(new.joueur,'@pieces','Variation inhabituelle de pièces');end if;
  return new;
 end if;
 select * into cfg from options;
 if tg_table_name='club_salons' then
  if tg_op='INSERT' then
   insert into salons(code) values(new.code) on conflict do nothing;
  end if;
  return new;
 end if;
 if tg_table_name in ('chat127','groupe128') then
  if tg_op<>'INSERT' then return new;end if;
  if interdit(new.auteur,'muet') then raise exception 'Envoi de messages suspendu';end if;
  txt:=lower(trim(case when tg_table_name='chat127' then to_jsonb(new)->>'message' else to_jsonb(new)->>'phrase' end));
  if cfg.filtre and txt ~ '\m(connard|salope|fdp|abruti|encul[eé])\M' then raise exception 'Reformule ton message sans insulte.';end if;
  if txt ~ '(javascript:|data:text/|https?://[^ ]*(@|\.exe|\.scr|\.apk)|bit\.ly/|tinyurl\.com/)' or (cfg.urgence and txt ~ '(www\.|https?://)') then raise exception 'Ce lien est bloqué.';end if;
  perform pg_advisory_xact_lock(hashtext(new.auteur::text),139);
  if exists(select from (select instant,message as contenu from public.chat127 where auteur=new.auteur and instant>now()-interval '2 minutes' union all select instant,phrase from public.groupe128 where auteur=new.auteur and instant>now()-interval '2 minutes') x
    where instant>now()-make_interval(secs=>greatest(cfg.lent,case when cfg.urgence then 20 else 1 end)) or (lower(trim(contenu))=txt and instant>now()-interval '20 seconds')) then raise exception 'Attends avant de renvoyer un message.';end if;
 end if;
 return new;
end $$;
create trigger controle_profil before insert or update on public.math_v71_saves for each row execute function verifier();
create trigger controle_chat before insert on public.chat127 for each row execute function verifier();
create trigger controle_equipe before insert on public.groupe128 for each row execute function verifier();
create trigger controle_points before insert or update on public.math_v71_progress for each row execute function verifier();
create trigger controle_bonus after insert or update on public.bonus127 for each row execute function verifier();
create trigger suivi_salon after insert on public.club_salons for each row execute function verifier();
create function classe(u uuid,g text) returns boolean language sql stable set search_path=mod139,pg_catalog as $$
 select not interdit(u,'classement') and not exists(select from alertes where uid=u and jeu=g and etat in ('En attente','Retiré'))
$$;
do $$
declare f text; code text;
begin
 foreach f in array array['arcade_resultats','sport_top'] loop
  select pg_get_functiondef(oid) into strict code from pg_proc where pronamespace='public'::regnamespace and proname=f;
  code:=replace(code,'where not public.arcade_anomalie(g.game,g.progress)','where mod139.classe(g.user_id,g.game) and not public.arcade_anomalie(g.game,g.progress)');
  code:=replace(code,$q$and p.game='profil'$q$,$q$and p.game='profil' and not mod139.interdit(p.user_id,'classement')$q$);
  if position('mod139.classe' in code)=0 then raise exception 'Classement incompatible %',f;end if;
  execute code;
 end loop;
end $$;
CREATE OR REPLACE FUNCTION public.club(action text, param text DEFAULT ''::text, ami text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare cfg mod139.options; r jsonb; s mod139.salons;
begin
 select * into cfg from mod139.options;
 if action in ('creer','entrer','lancer','public','regarder') and now() between cfg.debut and cfg.fin and auth.uid()<>mod139.patron() then raise exception 'Maintenance en cours';end if;
 if action='rapide' then raise exception 'Choisis un salon privé ou public.';end if;
 if action<>'quitter' and action<>'bloquer' and action<>'presence' then
  if mod139.interdit(auth.uid(),'salons') then raise exception 'Multijoueur suspendu';end if;
  if action in ('creer','public') and mod139.interdit(auth.uid(),'creation') then raise exception 'Création suspendue';end if;
  if action='public' and (not cfg.publics or cfg.urgence) then raise exception 'Salons publics fermés';end if;
  if action in ('entrer','regarder','lancer') then
   select * into s from mod139.salons where code=upper(trim(param));
   if s.verrou and action<>'lancer' and not exists(select from public.club_salons where code=s.code and auth.uid()=any(joueurs)) then raise exception 'Salon verrouillé';end if;
   if s.pause and action='lancer' then raise exception 'Partie en pause';end if;
   if (not cfg.publics or cfg.urgence) and exists(select from public.club_salons where code=s.code and ouvert) then raise exception 'Salons publics fermés';end if;
  end if;
 end if;
 if action='liste' and (not cfg.publics or cfg.urgence) then return '[]'::jsonb;end if;
 if action in ('rapide','public','creer','entrer','lancer') and auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid and exists(select from public.arcade_programme where maintenance) then raise exception 'Maintenance en cours';end if;
 if action not in ('quitter','bloquer') and exists(select from public.club_roles where joueur=auth.uid() and suspension>now()) then
   raise exception 'Salons suspendus pour ce compte';end if;
 r:=public.club_action(action,param,ami);
 if r->>'code' is not null then
  select * into s from mod139.salons where code=r->>'code';
  r:=r||jsonb_build_object('pauseModo',s.pause,'avisModo',s.annonce,'verrou',s.verrou);
 end if;
 return r;
end $function$
;
create function public.centre139(op text, args jsonb default '{}') returns jsonb language plpgsql security definer set search_path=mod139,pg_catalog as $$
declare
 u uuid:=auth.uid(); role_name text:=grade(u); perms text[]; cfg options; member membres;
 dest uuid:=(args->>'uid')::uuid; num bigint:=(args->>'id')::bigint; txt text:=btrim(coalesce(args->>'text','')); k text:=coalesce(args->>'kind',''); game_key text:=left(args->>'game',60);
 mins int:=coalesce((args->>'minutes')::int,0); duree timestamptz; t tickets; m mesures; salle public.club_salons; msg public.chat127; mid bigint; valeur int;  agent_id uuid; preuve text:=args->>'image'; droit text; people boolean; trace text; n int;
begin
 if u is null then raise insufficient_privilege;end if;
 select droits into strict perms from roles where nom=role_name;
 select * into cfg from options;
 select * into member from membres where uid=u;
 if length(txt)>1200 or length(k)>55 or mins not between 0 and 525600 then raise exception 'Paramètres invalides';end if;
 duree:=case when mins>0 then now()+make_interval(mins=>mins) end;
 people:='players'=any(perms);
 if cardinality(perms)>0 and coalesce(auth.jwt()->>'aal','aal1')<>'aal2' and exists(select from auth.mfa_factors where user_id=u and status='verified' and factor_type='totp') then
   if op='moi' then return jsonb_build_object('mfa',true,'role','Vérification','perms','[]'::jsonb,'measures','[]'::jsonb,'open',0,'unread',0); end if;
   raise insufficient_privilege;
 end if;
 if op='moi' then
  return jsonb_build_object('role',role_name,'perms',perms,'color',(select couleur from roles where nom=role_name),
   'rules',cfg.regle,'version',cfg.version,'accept',coalesce(member.accord,0)=cfg.version,
   'maintenance',coalesce(now() between cfg.debut and cfg.fin,false) and u<>patron(),
   'unread',(select count(*) from avis where (cible=u or cible is null) and id>coalesce(member.lu,0) and ts>now()-interval '30 days'),
   'open',case when 'tickets'=any(perms) then (select count(*) from tickets where etat<>'Résolu' and (type<>'Recours' or 'appeals'=any(perms))) else 0 end,
   'measures',coalesce((select jsonb_agg(a order by a.id desc) from (select id,genre,motif,debut,fin from mesures where cible=u and not annule and not attente and (fin is null or fin>now()))a),'[]'));
 elsif op='accepter' then
  if num is distinct from cfg.version::bigint then raise exception 'Relis la dernière version';end if;
  insert into membres(uid,accord) values(u,cfg.version) on conflict(uid) do update set accord=excluded.accord;return '{}';
 elsif op='avis' then
  insert into membres(uid,lu) values(u,coalesce((select max(id) from avis where cible is null or cible=u),0)) on conflict(uid) do update set lu=excluded.lu;
  return coalesce((select jsonb_agg(a) from (select contenu,ts from avis where (cible is null or cible=u) and ts>now()-interval '30 days' order by id desc limit 60)a),'[]');
 elsif op='ouvrir' then
  if k not in ('Assistance','Signalement','Recours') or length(txt)<4 then raise exception 'Précise ta demande.';end if;
  perform pg_advisory_xact_lock(hashtext(u::text),140);
  if (select count(*) from tickets where auteur=u and ts>now()-interval '1 hour')>=8 then raise exception 'Trop de demandes. Réessaie plus tard.';end if;
  if preuve is not null and (length(preuve)>350000 or preuve!~'^data:image/jpeg;base64,[a-zA-Z0-9+/=]+$') then raise exception 'Image incorrecte';end if;
  dest:=null;
  if k='Signalement' then
   if num is not null then
    select c.* into msg from public.chat127 c join public.jeux_liens l on c.lien=l.id where c.id=num and u in (l.source,l.cible) and c.auteur<>u;
    dest:=msg.auteur;
   else select case when source=u then cible else source end into dest from public.jeux_liens where id=(args->>'link')::uuid and u in(source,cible);
   end if;
   if dest is null then raise exception 'Ce contenu est indisponible'; end if;
   select coalesce(groupe,id) into mid from tickets where cible=dest and type=k and categorie=left(args->>'category',50) and msg.id is not distinct from tickets.msg and ts>now()-interval '24 hours' and etat<>'Résolu' order by id limit 1;
  end if;
  insert into tickets(auteur,cible,type,categorie,contenu,preuve,msg,extrait,groupe,priorite)
   values(u,dest,k,left(args->>'category',50),txt,preuve,msg.id,msg.message,mid,case when args->>'category' in ('Menace','Harcèlement','Données privées') then 3 else 1 end) returning id into num;
  return to_jsonb(num);
 elsif op in ('perso','dossiers') then
  if op='dossiers' and not 'tickets'=any(perms) then raise insufficient_privilege;end if;
  return coalesce((select jsonb_agg(a) from (select id,type,categorie,etat,priorite,maj,left(contenu,100) as sujet,
   case when op='dossiers' then coalesce(groupe,id) end as lot,pseudo(agent) as responsable
   from tickets where (op='perso' and auteur=u) or (op='dossiers' and (type<>'Recours' or 'appeals'=any(perms)) and (type<>'Signalement' or cible<>u))
   order by (etat='Résolu'),priorite desc,maj desc limit 250)a),'[]');
 elsif op in ('dossier','repondre','traiter') then
  select * into t from tickets where id=num for update;
  if not found or (t.auteur<>u and (not 'tickets'=any(perms) or t.cible=u or (t.type='Recours' and not 'appeals'=any(perms)))) then raise insufficient_privilege;end if;
  if op='dossier' then
   return (to_jsonb(t)-'auteur'-'cible'-'agent'-'groupe')||jsonb_build_object('mine',t.auteur=u,'joueur',pseudo(t.auteur),'signale',pseudo(t.cible),'uid',case when people and t.auteur<>u then coalesce(t.cible,t.auteur) end,
    'threads',coalesce((select jsonb_agg(jsonb_build_object('nom',case when auteur=t.auteur then 'Joueur' else 'Équipe' end,'text',contenu,'ts',ts) order by id) from reponses where dossier=num),'[]'));
  elsif op='repondre' then
   if txt='' or t.etat='Résolu' or exists(select from reponses where auteur=u and ts>now()-interval '3 seconds') then raise exception 'Dossier fermé ou réponse trop rapide';end if;
   insert into reponses(dossier,auteur,contenu) values(num,u,txt);
   update tickets set maj=now() where id=num;
   if t.auteur<>u then insert into avis(cible,contenu) values(t.auteur,'Réponse de l’équipe au dossier #'||num);
   elsif t.agent is not null then insert into avis(cible,contenu) values(t.agent,'Réponse au dossier #'||num); end if;
   return '{}';
  else
   if t.auteur=u or k not in ('Ouvert','En cours','Résolu') then raise insufficient_privilege;end if;
   agent_id:=coalesce(dest,u);
   if not exists(select from roles where nom=grade(agent_id) and 'tickets'=any(droits) and (t.type<>'Recours' or 'appeals'=any(droits))) or agent_id=t.cible or agent_id=t.auteur then raise exception 'Agent indisponible';end if;
   update tickets set agent=agent_id,etat=k,priorite=greatest(1,least(3,(args->>'priority')::int)),maj=now() where id=num;
   insert into avis(cible,contenu) values(t.auteur,'Dossier #'||num||' · '||k);
   insert into journal(acteur,cible,op,detail) values(u,t.auteur,op,'#'||num||' · '||k||' · '||pseudo(agent_id));return '{}';
  end if;
 end if;
 if cardinality(perms)=0 then raise insufficient_privilege;end if;
 if op='dashboard' then
  return jsonb_build_object('online',(select count(*) from public.club_presence where vu>now()-interval '90 seconds'),
  'rooms',(select count(*) from public.club_salons where expire>now()),'active',(select count(distinct cible) from mesures where not annule and not attente and (fin is null or fin>now())),
  'days',(select jsonb_agg(jsonb_build_object('jour',current_date-i,'total',(select count(*) from mesures where debut::date=current_date-i and not attente)) order by i desc) from generate_series(0,6)i),
  'games',coalesce((select jsonb_agg(x) from (select jeu,count(distinct joueur) as total from public.club_visites where jour>=current_date-6 group by jeu order by 2 desc limit 50)x),'[]'),
  'staff',coalesce((select jsonb_agg(jsonb_build_object('uid',id,'nom',pseudo(id),'grade',grade(id),'online',exists(select from public.club_presence where joueur=id and vu>now()-interval '90 seconds'))) from auth.users where grade(id) not in ('Joueur','Testeur')),'[]'));
 end if;
 droit:=case
 when op in ('joueurs','fiche','note') then 'players' when op in ('grade','role') then 'owner'
 when op in ('journal') then 'log' when op in ('config','sauver','restaurer','options','annonce') then 'config'
 when op in ('salons','salon') then 'rooms' when op in ('scores','score','pieces') then 'scores'
 when op in ('messages','message') then 'chat' when op in ('photo','pseudo') then 'profile'
 when op='sanction' and k='avertissement' then 'warning' when op='valider' then 'approve'
 when op in ('sanction','lever','sanctions') then 'penalty' else null end;
 if droit is null or not droit=any(perms) then raise insufficient_privilege;end if;
 if op in ('fiche','messages') then
  insert into journal(acteur,cible,op,detail) values(u,case when op='fiche' then dest end,'Consultation',op);
 end if;
 if op='joueurs' then
  return coalesce((select jsonb_agg(a) from (select id as uid,pseudo(id) as nom,grade(id) as grade,last_sign_in_at as connexion,created_at as cree,
    (select couleur from roles where nom=grade(id)) as couleur from auth.users where deleted_at is null and (pseudo(id) ilike '%'||left(txt,40)||'%' or id::text like left(txt,36)||'%') order by last_sign_in_at desc nulls last limit 100)a),'[]');
 elsif op='fiche' then
  return jsonb_build_object('nom',pseudo(dest),'grade',grade(dest),'roles',(select jsonb_agg(nom) from roles where nom<>'Fondateur'),
   'photo',case when 'profile'=any(perms) then (select snapshot->>'photo' from public.math_v71_saves where user_id=dest and game='profil') end,
   'pieces',(select pieces from public.bonus127 where joueur=dest),'fin',(select fin from membres where uid=dest),
   'history',coalesce((select jsonb_agg(a) from (select j.ts,j.op,j.detail,pseudo(j.acteur) as nom from journal j where j.cible=dest order by j.id desc limit 60)a),'[]'),
   'list',coalesce((select jsonb_agg(a) from (select m1.* from mesures m1 where m1.cible=dest order by id desc limit 60)a),'[]'));
 elsif op='sanctions' then
  return coalesce((select jsonb_agg(a) from (select m1.*,pseudo(m1.cible) as nom from mesures m1 order by attente desc, id desc limit 200)a),'[]');
 elsif op='journal' then
  return coalesce((select jsonb_agg(a) from (select j.id,j.ts,j.op,j.detail,pseudo(j.acteur) as nom,pseudo(j.cible) as joueur from journal j order by id desc limit 250)a),'[]');
 elsif op='salons' then
  return coalesce((select jsonb_agg(jsonb_build_object('code',s.code,'jeu',s.jeu,'prive',not s.ouvert,'pause',l.pause,'locked',l.verrou,'debut',l.debut,'match',s.manche,'avis',l.annonce,
   'players',(select jsonb_agg(jsonb_build_object('nom',pseudo(x),'uid',x,'host',x=s.hote)) from unnest(s.joueurs)x),
   'history',(select jsonb_agg(detail) from (select detail from journal where journal.op='salon' and left(detail,6)=s.code and ts>=l.debut order by id desc limit 6)a)))
   from public.club_salons s join salons l using(code) where s.expire>now()),'[]');
 elsif op='options' then
  return to_jsonb(cfg)||jsonb_build_object('copies',(select jsonb_agg(a) from (select id,ts from sauvegardes order by id desc limit 20)a));
 elsif op='scores' then
  return coalesce((select jsonb_agg(a) from (select x.*,pseudo(x.uid) as nom,p.progress->'best' as record,p.progress->'seconds' as temps from alertes x left join public.math_v71_progress p on p.game=x.jeu and p.user_id=x.uid order by ts desc limit 160)a),'[]');
 elsif op='messages' then
  return coalesce((select jsonb_agg(a) from (select c.id,c.message,c.instant,pseudo(c.auteur) as nom,c.auteur as uid,b.id is not null as masque from public.chat127 c left join masques b using(id)
   where (u=patron() or exists(select from tickets tk where tk.msg=c.id and tk.etat<>'Résolu' and tk.cible<>u)) and instant>now()-interval '30 days' order by c.id desc limit 100)a),'[]');
 end if;
 if op in ('lever','valider') then
  select * into m from mesures where id=num and not annule for update;
  if not found then raise exception 'Mesure indisponible'; end if;
  dest:=m.cible;
 elsif op='message' then
  select * into msg from public.chat127 where id=num for update;
  if not found or (u<>patron() and not exists(select from tickets t1 where t1.msg=num and t1.etat<>'Résolu' and t1.cible<>u)) then raise insufficient_privilege; end if;
  dest:=msg.auteur;
 end if;
 if op in ('grade','note','pseudo','photo','sanction','lever','valider','message','score','pieces') then
  if dest is null or dest in (patron(),u) or not exists(select from auth.users where id=dest and deleted_at is null) or
    (u<>patron() and grade(dest) not in ('Joueur','Testeur') and not ('staff'=any(perms) and grade(dest) in ('Modérateur','Assistant'))) then raise exception 'Compte protégé ou introuvable';end if;
  if length(txt)<4 then raise exception 'Indique une justification (4 caractères minimum).';end if;
 end if;
 trace:=left(concat_ws(' · ',nullif(k,''),nullif(txt,'')),1200);
 if op='note' then null;
 elsif op='grade' then
  if k='Fondateur' or not exists(select from roles where nom=k) then raise insufficient_privilege;end if;
  insert into membres(uid,grade,fin) values(dest,k,duree) on conflict(uid) do update set grade=k,fin=duree;
  update public.club_roles set moderation=false where joueur=dest;
  trace:=trace||coalesce(' · échéance '||duree::text,'');
  insert into avis(cible,contenu) values(dest,'Ton grade est maintenant '||k);
 elsif op='role' then
  if length(trim(k))<3 or exists(select from roles where lower(nom)=lower(k)) or (args->>'color')!~'^#[0-9a-fA-F]{6}$' then raise exception 'Grade invalide ou déjà utilisé';end if;
  insert into roles values(k,args->>'color',array(select distinct x from jsonb_array_elements_text(args->'rights')x where x in ('tickets','players','warning','rooms','chat','penalty','appeals','log','scores','test')));
 elsif op='sanction' then
  if k not in ('avertissement','compte','muet','creation','salons','profil','classement') or (mins=0 and k<>'compte') or ((mins=0 or mins>43200) and not 'approve'=any(perms)) then raise exception 'Durée ou mesure non autorisée';end if;
  insert into mesures(cible,auteur,genre,motif,fin,attente) values(dest,u,k,txt,duree,mins=0) returning id into num;
  trace:='#'||num||' · '||trace||coalesce(' · '||mins||' min','');
  if mins>0 then insert into avis(cible,contenu) values(dest,'Mesure #'||num||' · '||k||' · '||txt);end if;
 elsif op='valider' then
  if not m.attente or m.auteur=u or length(txt)<4 then raise exception 'Un autre responsable doit confirmer.';end if;
  update mesures set attente=false,debut=now() where id=num;
  insert into avis(cible,contenu) values(dest,'Suspension permanente #'||num||' · '||m.motif);
  trace:='#'||num||' · '||trace;
 elsif op='lever' then
  if (m.fin is null or m.auteur<>u and grade(m.auteur) not in ('Joueur','Modérateur','Assistant','Testeur')) and not 'approve'=any(perms) then raise insufficient_privilege;end if;
  update mesures set annule=true,attente=false where id=num;
  insert into avis(cible,contenu) values(dest,'Mesure #'||num||' levée · '||txt);trace:='#'||num||' · '||trace;
 elsif op='photo' then
  insert into photos select dest,md5(snapshot->>'photo') from public.math_v71_saves where game='profil' and user_id=dest and snapshot->>'photo' is not null on conflict do nothing;
  update public.math_v71_saves set snapshot=snapshot-'photo',updated_at=now() where game='profil' and user_id=dest;
  insert into avis(cible,contenu) values(dest,'Photo retirée · '||txt);
 elsif op='pseudo' then
  insert into mesures(cible,auteur,genre,motif) values(dest,u,'pseudo',txt);
  insert into avis(cible,contenu) values(dest,'Change ton pseudo · '||txt);
 elsif op='message' then
  if k='Masquer' then
   insert into masques values(num,msg.message) on conflict do nothing;
   update public.chat127 set message='[Message masqué]' where id=num;
  elsif k='Restaurer' then
   update public.chat127 set message=(select original from masques where id=num) where id=num and exists(select from masques where id=num);
   delete from masques where id=num;
  elsif k='Supprimer' then delete from public.chat127 where id=num;
  else raise insufficient_privilege;end if;
  trace:='#'||num||' · '||trace;
 elsif op='score' then
  if k not in ('En attente','Retiré','Validé') or game_key is null or length(game_key)>60 then raise exception 'Décision inconnue';end if;
  if not exists(select from public.math_v71_progress p where p.user_id=dest and p.game=game_key) and game_key<>'@pieces' then raise exception 'Aucun résultat';end if;
  insert into alertes values(dest,game_key,txt,k,now()) on conflict(uid,jeu) do update set etat=k,ts=now();
  trace:=game_key||' · '||trace;
  insert into avis(cible,contenu) values(dest,game_key||' · '||k||' · '||txt);
 elsif op='pieces' then
  valeur:=(args->>'amount')::int;
  if valeur is null or valeur not between -500 and 500 or valeur=0 then raise exception 'Correction limitée à 500 pièces';end if;
  perform pg_advisory_xact_lock(hashtext(dest::text),141);
  insert into public.bonus127(joueur,pieces) values(dest,0) on conflict do nothing;
  update public.bonus127 set pieces=pieces+valeur where joueur=dest and pieces+valeur>=0;
  if not found then raise exception 'Solde de bonus insuffisant';end if;
  trace:=valeur||' pièces · '||txt;
  insert into avis(cible,contenu) values(dest,trace);
 elsif op='salon' then
  select * into salle from public.club_salons where code=args->>'code' and expire>now() for update;
  if not found then raise exception 'Salon expiré';end if;
  if k='Fermer' then delete from public.club_salons where code=salle.code;
  elsif k='Pause' then update salons set pause=not pause where code=salle.code;
  elsif k='Verrou' then update salons set verrou=not verrou where code=salle.code;
  elsif k='Avertir' and length(txt) between 4 and 180 then update salons set annonce=txt where code=salle.code;
  elsif k='Effacer' then update salons set annonce='' where code=salle.code;
  elsif k='Hôte' and salle.manche=0 and dest=any(salle.joueurs) and dest<>salle.hote then
   n:=array_position(salle.joueurs,dest);
   update public.club_salons set joueurs[1]=dest,joueurs[n]=salle.hote,hote=dest,invitation=null,clefs=array(select gen_random_uuid() from generate_series(1,cardinality(salle.joueurs))),canal=gen_random_uuid() where code=salle.code;
  else raise exception 'Opération indisponible';end if;
  trace:=salle.code||' · '||trace;
 elsif op='annonce' then
  if length(txt)<4 then raise exception 'Annonce trop courte';end if;
  insert into avis(contenu) values(txt);
 elsif op='sauver' then insert into sauvegardes(cfg) values(cfg::options);
 elsif op in ('config','restaurer') then
  insert into sauvegardes(cfg) values(cfg::options);
  if op='restaurer' then
   select (s.cfg).* into strict cfg from sauvegardes s where s.id=num;
  else
   cfg.lent:=(args->>'slow')::int;cfg.urgence:=(args->>'emergency')::boolean;
   cfg.publics:=(args->>'public')::boolean;cfg.filtre:=(args->>'filter')::boolean;
   cfg.debut:=(args->>'start')::timestamptz;cfg.fin:=(args->>'end')::timestamptz;cfg.regle:=txt;
  end if;
  if length(cfg.regle)<10 or cfg.lent not between 1 and 120 or (cfg.debut is null)<>(cfg.fin is null) or cfg.fin<=cfg.debut then raise exception 'Vérifie les dates et le règlement.';end if;
  update options o set lent=cfg.lent,urgence=cfg.urgence,publics=cfg.publics,filtre=cfg.filtre,debut=cfg.debut,fin=cfg.fin,regle=cfg.regle,version=o.version+case when o.regle<>cfg.regle then 1 else 0 end;
 else raise insufficient_privilege;end if;
 insert into journal(acteur,cible,op,detail) values(u,dest,op,trace);
 return '{}';
end $$;
revoke all on all functions in schema mod139 from public,anon,authenticated;
revoke all on function public.centre139(text,jsonb) from public,anon;
grant execute on function public.centre139(text,jsonb) to authenticated;
reset search_path;
