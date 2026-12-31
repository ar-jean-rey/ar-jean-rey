-- Vérification sur une base de test, entièrement annulée à la fin.
begin;
 do $$ declare a uuid:=gen_random_uuid();
 b uuid:=gen_random_uuid();
 c uuid:=gen_random_uuid();
 l uuid:=gen_random_uuid();
 v jsonb;
begin insert into auth.users(id) values(a),(b),(c);
insert into public.jeux_liens(id,source,cible,accepte) values(l,a,b,true);
perform set_config('request.jwt.claim.sub',a::text,true);
perform public.portail128('bio','Test');
perform public.portail128('perso');
perform public.portail128('ecrit',l::text);
perform public.social127('dire',l::text,'Salut');
perform set_config('request.jwt.claim.sub',b::text,true);
perform public.portail128('reaction',l::text,(select id::text||':👍' from public.chat127 where lien=l));
perform public.portail128('reactions',l::text);
perform public.portail128('signaler',l::text,(select id::text from public.chat127 where lien=l));
insert into public.club_equipes(code,nom,membres) values(c::text,'Test',array[a,b]);
 perform public.portail128('groupe','','test');
perform public.portail128('achats','','["vert"]');
perform public.portail128('vitrine','','["fish#t"]');
perform public.portail128('favoris','','["dames"]');
perform public.portail128('statut','Occupé');
perform public.portail128('bloques');
perform public.portail128('ami',l::text);
perform public.portail128('commun');
perform public.portail128('mesurer','foot','14,1000');
begin perform public.portail128('rapport');
raise exception 'bad';
exception when insufficient_privilege then null;
end;
perform set_config('request.jwt.claim.sub','2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f',true);
perform public.portail128('rapport');
perform public.portail128('journal');
perform public.portail128('note',a::text,'test');
perform public.portail128('avertir',b::text,'test');
perform public.portail128('bon','DEMO128','20');
perform public.portail128('utiliser','DEMO128');
perform set_config('request.jwt.claim.sub',c::text,true);
begin perform public.portail128('reactions',l::text);
raise exception 'bad';
exception when insufficient_privilege then null;
end;
begin perform public.portail128('groupe');
raise exception 'bad';
exception when sqlstate 'P0001' then if sqlerrm='bad' then raise;
end if;
end;
end $$;
select 'ok';
rollback;

begin;
do $$ declare a uuid:=gen_random_uuid();
 b uuid:=gen_random_uuid();
 r jsonb;
begin
 insert into auth.users(id) values(a),(b);

 perform set_config('request.jwt.claim.sub',a::text,true);

 r:=public.club('creer','mini-golf','');

 perform set_config('request.jwt.claim.sub',b::text,true);

 perform public.club('entrer',r->>'code','');

 perform public.partie128('pret',r->>'code');

 perform public.partie128('vote',r->>'code','billard');

 begin perform public.partie128('limite',r->>'code','2');
raise exception 'bad';
exception when insufficient_privilege then null;
end;

 perform set_config('request.jwt.claim.sub',a::text,true);

 perform public.partie128('limite',r->>'code','3');

 perform public.partie128('changer',r->>'code','mini-foot');

 perform public.partie128('hote',r->>'code','2');

 perform set_config('request.jwt.claim.sub',b::text,true);

 perform public.club('lancer',r->>'code','');

 perform 1 from public.sport_periode128('tous','annee',false,0);

 perform 1 from public.sport_periode128('tous','temps',false,30);

 end $$;
select 'ok';
rollback;

