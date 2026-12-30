create table public.exclus127(code text references public.club_salons(code) on delete cascade, joueur uuid references auth.users on delete cascade,primary key(code,joueur));
alter table public.exclus127 enable row level security;
revoke all on public.exclus127 from public,anon,authenticated;
create function public.verif127() returns trigger language plpgsql security definer set search_path='' as $x$
begin
 if exists(select from public.exclus127 e where e.code=new.code and e.joueur=any(new.joueurs)) then raise exception 'Accès refusé pour ce salon';end if;
 return new;
end $x$;
create trigger exclus127 before update of joueurs on public.club_salons for each row execute function public.verif127();
create table public.chat127(
 id bigint generated always as identity primary key,
 lien uuid not null references public.jeux_liens(id) on delete cascade,
 auteur uuid not null references auth.users on delete cascade,
 message text not null check(length(message) between 1 and 300),
 instant timestamptz not null default now(), lu boolean default false
);
create index conversation127 on public.chat127(lien,id desc);
create index anti_spam127 on public.chat127(auteur,instant);
create index purge127 on public.chat127(instant);
create table public.bonus127(
 joueur uuid primary key references auth.users on delete cascade,
 dernier date, pieces int default 0, skins text[] default '{}', evenement uuid
);
create table public.fete127(
 unique_id boolean primary key default true check(unique_id),
 cle uuid default gen_random_uuid(),jeu text, debut timestamptz default now(),fin timestamptz,prix int
);
create table public.erreurs127(
 joueur uuid references auth.users on delete cascade,jour date default current_date,jeu text, nature text,
 primary key(joueur,jour,jeu,nature)
);
alter table public.chat127 enable row level security;
alter table public.bonus127 enable row level security;
alter table public.fete127 enable row level security;
alter table public.erreurs127 enable row level security;
revoke all on public.chat127,public.bonus127,public.fete127,public.erreurs127 from public,anon,authenticated;

create function public.social127(act text,ref text default '',val text default '')
returns jsonb language plpgsql security definer set search_path='' as $f$
declare
 u uuid:=auth.uid(); chef boolean:=u='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f';
 ami uuid; r public.club_salons; f public.fete127; b public.bonus127;
begin
 if u is null or act is null or ref is null or val is null then raise insufficient_privilege;end if;
 if act in ('journal','live','suivre','sortir','offrir','fete') and not chef then raise insufficient_privilege;end if;
 if act in ('lire','dire','journal','nonlus') then
  if not chef and exists(select from public.club_roles where joueur=u and suspension>now()) then raise insufficient_privilege;end if;
  if act='nonlus' then
   return (select coalesce(jsonb_agg(distinct l.id),'[]') from public.jeux_liens l join public.chat127 c on c.lien=l.id
     where l.accepte and u in (l.source,l.cible) and not c.lu and c.auteur<>u and c.instant>now()-interval '30 days');
  end if;
  if act<>'journal' then
   select case when l.source=u then l.cible else l.source end into ami from public.jeux_liens l
    where l.id=ref::uuid and l.accepte and u in(l.source,l.cible) for share;
   if ami is null or exists(select from public.club_blocages where joueur in(u,ami) and cible in(u,ami)) then raise insufficient_privilege;end if;
   if act='dire' then
    perform pg_advisory_xact_lock(hashtext(u::text));
    if length(trim(val)) not between 1 and 300 or exists(select from public.chat127 where auteur=u and instant>now()-interval '1 second') then raise exception 'Attends une seconde et vérifie ton texte.';end if;
    delete from public.chat127 where instant<now()-interval '30 days';
    insert into public.chat127(lien,auteur,message) values(ref::uuid,u,trim(val));
   end if;
   update public.chat127 set lu=true where lien=ref::uuid and auteur<>u and not lu;
  else
   insert into public.sport_log values(now(),'Consultation du chat','Modération');
  end if;
  return (select coalesce(jsonb_agg(t order by t.id),'[]') from (
   select c.id,c.message,c.instant,c.auteur=u as moi,coalesce(a.snapshot->>'pseudo','Joueur') as nom,coalesce(d.snapshot->>'pseudo','Joueur') as destinataire
   from public.chat127 c join public.jeux_liens l on l.id=c.lien
   left join public.math_v71_saves a on a.user_id=c.auteur and a.game='profil'
   left join public.math_v71_saves d on d.user_id=case when c.auteur=l.source then l.cible else l.source end and d.game='profil'
   where c.instant>now()-interval '30 days' and (act='journal' or c.lien::text=ref)
    and (act<>'journal' or ref='' or c.id<case when act='journal' then nullif(ref,'')::bigint end)
   order by c.id desc limit 60)t);
 end if;
 if act='erreur' then
  if ref ~ '^[a-z0-9-]{1,40}$' and val in ('Error','ReferenceError','TypeError','RangeError','SyntaxError','Promise','Ressource') and
  (select count(*) from public.erreurs127 where joueur=u and jour=current_date)<20 then
    insert into public.erreurs127 values(u,current_date,ref,val) on conflict do nothing;
  end if;
  return '{}';
 elsif act='live' then
  return jsonb_build_object('salons',(select coalesce(jsonb_agg(jsonb_build_object('code',s.code,'jeu',s.jeu,'manche',s.manche,'joueurs',
   (select jsonb_agg(jsonb_build_object('id',j,'nom',coalesce(p.snapshot->>'pseudo','Joueur')) order by i)
   from unnest(s.joueurs) with ordinality t(j,i) left join public.math_v71_saves p on p.game='profil' and p.user_id=j))),'[]')
   from public.club_salons s where expire>now()),'bugs',(select coalesce(jsonb_agg(t),'[]') from (select jour,jeu,nature,count(*) as total from public.erreurs127 where jour>=current_date-6 group by 1,2,3 order by jour desc limit 60)t));
 elsif act in ('suivre','sortir') then
  select * into r from public.club_salons where code=ref and expire>now() for update;
  if not found then raise exception 'Salon expiré';end if;
  if act='suivre' then
   return jsonb_build_object('code',r.code,'jeu',r.jeu,'manche',r.manche,'places',r.places,'moi',-1,'canal',r.canal,'clefs','[]'::jsonb,
    'noms',(select jsonb_agg(coalesce(p.snapshot->>'pseudo','Joueur') order by i) from unnest(r.joueurs) with ordinality t(j,i) left join public.math_v71_saves p on p.user_id=j and p.game='profil'));
  end if;
  if not (val::uuid=any(r.joueurs)) then raise exception 'Joueur absent';end if;
  if val::uuid=r.hote then delete from public.club_salons where code=ref;
  else
   update public.club_salons set joueurs=array_remove(r.joueurs,val::uuid),manche=0,canal=gen_random_uuid(),
    clefs=array(select gen_random_uuid() from unnest(r.joueurs) j where j<>val::uuid),invitation=null where code=ref;
  end if;
  if val::uuid<>r.hote then insert into public.exclus127 values(r.code,val::uuid) on conflict do nothing;end if;
 elsif act='offrir' then
  if val not in ('corail','glace','prune') then raise insufficient_privilege;end if;
  insert into public.bonus127(joueur,skins) values(ref::uuid,array[val]) on conflict(joueur) do update
   set skins=array_append(public.bonus127.skins,val) where not val=any(public.bonus127.skins);
 elsif act='fete' then
  if val::int not between 1 and 500 or ref !~ '^[a-z0-9-]{1,40}$' then raise insufficient_privilege;end if;
  insert into public.fete127(jeu,fin,prix) values(ref,now()+interval '24 hours',val::int)
    on conflict(unique_id) do update set jeu=ref,debut=now(),fin=excluded.fin,cle=gen_random_uuid(),prix=val::int;
 elsif act='bonus' then
  insert into public.bonus127(joueur,dernier,pieces) values(u,current_date,5)
    on conflict(joueur) do update set dernier=current_date,pieces=public.bonus127.pieces+5 where public.bonus127.dernier is distinct from current_date;
  select * into f from public.fete127 where fin>now();
  if found and ref=f.jeu and exists(select from public.club_visites where joueur=u and jeu=f.jeu and jour>=f.debut::date) then
    update public.bonus127 set evenement=f.cle,pieces=pieces+f.prix where joueur=u and evenement is distinct from f.cle;
  end if;
  select * into b from public.bonus127 where joueur=u;
  return jsonb_build_object('pieces',b.pieces,'skins',b.skins,'jeu',f.jeu,'prix',f.prix,'fin',f.fin,'fait',b.evenement=f.cle);
 else raise insufficient_privilege;
 end if;
 insert into public.sport_log values(now(),act,ref||' · '||val);
 return '{}';
end $f$;
revoke all on function public.social127(text,text,text) from public,anon;
grant execute on function public.social127(text,text,text) to authenticated;
