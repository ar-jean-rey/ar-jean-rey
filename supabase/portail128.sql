-- Données minimales. Tous les accès passent par l'identité de la session.
create table public.options128(
 joueur uuid primary key references auth.users on delete cascade,
 statut text default '', bio text default '', achats text[] default '{}', vitrine text[] default '{}',
 favoris text[] default '{}', averti timestamptz, note text default '', village jsonb
);
create table public.echo128(
 msg bigint references public.chat127 on delete cascade, joueur uuid references auth.users on delete cascade,
 emoji text, primary key(msg,joueur)
);
create table public.saisie128(
 lien uuid references public.jeux_liens on delete cascade,joueur uuid references auth.users on delete cascade,
 instant timestamptz default now(),primary key(lien,joueur)
);
create table public.bons128(code text primary key, pieces int check(pieces between 1 and 500), expire timestamptz default now()+interval '30 days');
create table public.retraits128(code text references public.bons128,joueur uuid references auth.users on delete cascade,primary key(code,joueur));
create table public.visites128(jour date default current_date,jeu text,joueur uuid references auth.users on delete cascade,temps int,charge int,primary key(jour,jeu,joueur));
create table public.salon128(code text primary key references public.club_salons on delete cascade,prets uuid[] default '{}',votes jsonb default '{}');
create table public.groupe128(id bigint generated always as identity primary key,code text references public.club_equipes on delete cascade,
 auteur uuid references auth.users on delete cascade, destinataires uuid[],instant timestamptz default now(),phrase text);
create index groupe128_idx on public.groupe128(code,id desc);
do $$
declare tab text;
begin
 foreach tab in array array['options128','echo128','saisie128','bons128','retraits128','visites128','salon128','groupe128'] loop
  execute format('alter table public.%I enable row level security',tab);
  execute format('revoke all on public.%I from public,anon,authenticated',tab);
 end loop;
end$$;

create function public.filtre128(phrase text) returns boolean language sql immutable set search_path='' as $$
 select lower(translate(phrase,'éèêàâôîïÉÈÊÀÂÔÎÏ','eeeaaoiieeeaaoii')) !~ '(^|[^a-z])(fdp|connard|connasse|salope|encule|ntm|pute|batard|ta gueule)([^a-z]|$)'
$$;
create function public.verif_chat128() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not public.filtre128(new.message) or length(btrim(new.message))<1 then raise exception 'Reformule ton message.';end if;
 if (select count(*) from public.chat127 where auteur=new.auteur and instant>now()-interval '1 minute')>=20 then raise exception 'Trop de messages. Fais une pause.';end if;
 delete from public.saisie128 where lien=new.lien and joueur=new.auteur;
 return new;
end $$;
create trigger chat128 before insert on public.chat127 for each row execute function public.verif_chat128();

create function public.portail128(act text,ref text default '',val text default '') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); chef boolean:=u='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'; ami uuid;
 r public.club_salons; g public.club_equipes; n int; valeur jsonb;  liste text[]; invitation text;
begin
 if u is null or act is null or ref is null or val is null or length(ref)>140 or length(val)>5000 then raise insufficient_privilege;end if;
 if act in ('rapport','note','bon','avertir','journal') and not chef then raise insufficient_privilege;end if;
 if act in ('groupe','ecrit','reaction','inviter','salon','pret','limite','changer','vote','hote','annuler') and exists(select from public.club_roles where joueur=u and suspension>now()) then raise insufficient_privilege;end if;
 if act='inviter' then
  select count(*),min(c.code) into n,invitation from public.math_v71_saves p join public.jeux_codes c on c.joueur=p.user_id
   where p.game='profil' and lower(trim(p.snapshot->>'pseudo'))=lower(trim(ref)) and p.user_id<>u;
  if n<>1 then raise exception 'Pseudo absent ou en double. Utilise le code ami.';end if;
  return public.jeux_amis('inviter',invitation);
 elsif act='statut' and ref in ('','Occupé','Ne pas déranger') then
  insert into public.options128(joueur,statut) values(u,ref) on conflict(joueur) do update set statut=ref;
 elsif act='bio' then
  if length(ref)>90 or not public.filtre128(ref) then raise exception 'Vérifie ta description.';end if;
  insert into public.options128(joueur,bio) values(u,ref) on conflict(joueur) do update set bio=ref;
 elsif act='profil' then
  select user_id into ami from public.math_v71_saves where game='profil' and ((ref='' and user_id=u) or md5('sport:'||user_id::text)=ref);
  if ami is null then raise insufficient_privilege;end if;
  return jsonb_build_object('bio',(select bio from public.options128 where joueur=ami),'trophees',(select sum(jsonb_array_length(progress->'ach')) from public.math_v71_progress where user_id=ami and jsonb_typeof(progress->'ach')='array'),
   'duels',(select count(*) from public.sport_duels where ami in (a,b)),'vitrine',(select vitrine from public.options128 where joueur=ami));
 elsif act='perso' then
  return (select jsonb_build_object('bio',o.bio,'statut',o.statut,'achats',o.achats,'averti',o.averti) from public.options128 o where o.joueur=u);
 elsif act in ('achats','vitrine','favoris') then
  select coalesce(array_agg(distinct v),'{}') into liste from jsonb_array_elements_text(val::jsonb) v where length(v)<=90;
  insert into public.options128(joueur) values(u) on conflict do nothing;
  if act='achats' then
   if not liste <@ array['corail','glace','prune','vert','rose','jaune'] then raise insufficient_privilege;end if;
   update public.options128 set achats=array(select distinct k from unnest(achats||liste) k) where joueur=u;
  elsif act='vitrine' and cardinality(liste)<=5 then update public.options128 set vitrine=liste where joueur=u;
  elsif act='favoris' and cardinality(liste)<=51 then update public.options128 set favoris=liste where joueur=u;
  end if;
 elsif act='bloques' then
  return (select coalesce(jsonb_agg(jsonb_build_object('id',md5('bloc:'||b.cible::text),'nom',coalesce(p.snapshot->>'pseudo','Joueur'))),'[]') from public.club_blocages b left join public.math_v71_saves p on p.game='profil' and p.user_id=b.cible where b.joueur=u);
 elsif act='debloquer' then delete from public.club_blocages where joueur=u and md5('bloc:'||cible::text)=ref;
 elsif act in ('ami','ecrit','reactions','reaction','signaler') then
  select case when l.source=u then l.cible else l.source end into ami from public.jeux_liens l where l.id=ref::uuid and l.accepte and u in (l.source,l.cible);
  if ami is null or exists(select from public.club_blocages where joueur in(u,ami) and cible in(u,ami)) then raise insufficient_privilege;end if;
  if act='ami' then
   return jsonb_build_object('statut',(select statut from public.options128 where joueur=ami),
    'favoris',(select favoris from public.options128 where joueur=ami),
    'trophees',(select jsonb_object_agg(game,jsonb_array_length(progress->'ach')) from public.math_v71_progress where user_id=ami and jsonb_typeof(progress->'ach')='array'),
    'parties',(select jsonb_agg(x) from (select jeu,jour,case when gagnant=-1 then 'Nul' when gagnant=case when a=u then 0 else 1 end then 'Victoire' else 'Défaite' end as resultat from public.sport_duels where a in(u,ami) and b in(u,ami) order by jour desc limit 10)x));
  elsif act='ecrit' then
   insert into public.saisie128 values(ref::uuid,u,now()) on conflict(lien,joueur) do update set instant=now();
  elsif act='reactions' then
   return jsonb_build_object('ecrit',exists(select from public.saisie128 where joueur=ami and lien=ref::uuid and instant>now()-interval '6 seconds'),
    'messages',(select jsonb_object_agg(x.id,jsonb_build_object('lu',x.lu,'emoji',x.emojis)) from (select c.id,c.lu,string_agg(e.emoji,'') emojis from public.chat127 c left join public.echo128 e on e.msg=c.id where c.lien=ref::uuid and c.instant>now()-interval '30 days' group by c.id order by c.id desc limit 60)x));
  else
   if not exists(select from public.chat127 where id=split_part(val,':',1)::bigint and lien=ref::uuid and instant>now()-interval '30 days') then raise insufficient_privilege;end if;
   if act='reaction' and split_part(val,':',2) in ('👍','❤️','😂','👏') then
    insert into public.echo128 values(split_part(val,':',1)::bigint,u,split_part(val,':',2)) on conflict(msg,joueur) do update set emoji=excluded.emoji;
   elsif act='signaler' and exists(select from public.chat127 where id=val::bigint and auteur=ami) then
    return public.arbitrage('signaler',ref,(select 'Chat # '||id::text||' · '||'Message à examiner par le propriétaire' from public.chat127 where id=val::bigint));
   else raise insufficient_privilege;end if;
  end if;
 elsif act='groupe' then
  select * into g from public.club_equipes where u=any(membres);
  if not found or exists(select from public.club_blocages where joueur=u and cible=any(g.membres) or cible=u and joueur=any(g.membres)) then raise exception 'Rejoins une équipe compatible.';end if;
  if val<>'' then
   perform pg_advisory_xact_lock(hashtext(u::text));
   if length(trim(val)) not between 1 and 300 or not public.filtre128(val) or exists(select from public.groupe128 where auteur=u and instant>now()-interval '3 seconds') then raise exception 'Vérifie ton message ou attends trois secondes.';end if;
   delete from public.groupe128 where instant<now()-interval '30 days';
   insert into public.groupe128(code,auteur,destinataires,phrase) values(g.code,u,g.membres,trim(val));
  end if;
  return (select coalesce(jsonb_agg(t order by id),'[]') from (select m.id,m.instant,m.phrase as message,m.auteur=u as moi,p.snapshot->>'pseudo' as nom from public.groupe128 m left join public.math_v71_saves p on p.user_id=m.auteur and p.game='profil' where m.code=g.code and u=any(m.destinataires) and m.instant>now()-interval '30 days' order by m.id desc limit 60)t);
 elsif act='journal' then
  insert into public.sport_log values(now(),'Consultation du chat','Équipes');
  return (select coalesce(jsonb_agg(t order by id),'[]') from (select m.id,m.instant,m.phrase as message,p.snapshot->>'pseudo' as nom,equipe.nom as destinataire from public.groupe128 m join public.club_equipes equipe on equipe.code=m.code left join public.math_v71_saves p on p.user_id=m.auteur and p.game='profil' where m.instant>now()-interval '30 days' order by m.id desc limit 60)t);
 elsif act='bon' then
  if ref !~ '^[A-Z0-9]{5,16}$' then raise exception '5 à 16 lettres ou chiffres.';end if;
  insert into public.bons128 values(ref,val::int,now()+interval '30 days');
  insert into public.sport_log values(now(),'Création de code',val||' pièces');
 elsif act='utiliser' then
  select pieces into n from public.bons128 where code=upper(trim(ref)) and expire>now();
  if not found then raise exception 'Code inconnu ou expiré.';end if;
  insert into public.retraits128 values(upper(trim(ref)),u) on conflict do nothing;
  if not found then raise exception 'Code déjà utilisé.';end if;
  insert into public.bonus127(joueur,pieces) values(u,n) on conflict(joueur) do update set pieces=public.bonus127.pieces+n;
  return to_jsonb(n);
 elsif act='note' then
  if val<>'' then
   insert into public.options128(joueur,note) values(ref::uuid,left(val,400)) on conflict(joueur) do update set note=excluded.note;
  end if;
  return (select to_jsonb(note) from public.options128 where joueur=ref::uuid);
 elsif act='avertir' then
  insert into public.options128(joueur,averti) values(ref::uuid,now()) on conflict(joueur) do update set averti=now();
  insert into public.club_journal(auteur,cible,action,motif) values(u,ref::uuid,'avertissement',left(val,200));
 elsif act='sanctions' then
  return (select coalesce(jsonb_agg(x),'[]') from (select envoi,motif from public.club_journal where cible=u and action='avertissement' order by numero desc limit 20)x);
 elsif act='mesurer' and ref~'^[a-z0-9-]{1,48}$' then
  insert into public.visites128 values(current_date,ref,u,least(86400,greatest(0,split_part(val,',',1)::int)),least(120000,greatest(0,split_part(val,',',2)::int))) on conflict do nothing;
 elsif act='rapport' then
  return jsonb_build_object('jours',(select jsonb_agg(x) from (select t::date as jour,(select count(*) from auth.users where created_at::date=t::date) as comptes,(select count(distinct joueur) from public.visites128 where jour=t::date) as joueurs from generate_series(current_date-13,current_date,'1 day'::interval)t)x),
   'jeux',(select jsonb_agg(x) from (select jeu,round(avg(charge)) as charge,count(*) filter(where temps<15) as courts,count(*) as total from public.visites128 where jour>=current_date-13 group by jeu order by 3 desc)x));
 elsif act='commun' then
  return (select jsonb_build_object('total',count(*),'jeux',count(distinct jeu)) from public.club_visites where jour>=current_date-6);
 else raise insufficient_privilege;end if;
 return '{}'::jsonb;
end $$;
revoke all on function public.portail128(text,text,text) from public,anon;
grant execute on function public.portail128(text,text,text) to authenticated;
