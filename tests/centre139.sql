-- Exécuter uniquement dans une transaction annulée.
do $test$
declare a uuid:=mod139.patron(); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); x text; j jsonb; tid bigint; sid bigint;
begin
 insert into auth.users(id) values(b),(c);
 perform set_config('request.jwt.claim.sub',b::text,true);
 perform public.centre139('moi');
 tid:=public.centre139('ouvrir','{"kind":"Assistance","category":"Bug","text":"Exemple"}')::bigint;
 perform public.centre139('accepter','{"id":1}');
 perform set_config('request.jwt.claim.sub',c::text,true);
 begin perform public.centre139('dossier',jsonb_build_object('id',tid)); raise exception 'Ticket accessible';exception when insufficient_privilege then null;end;
 begin perform public.centre139('joueurs'); raise exception 'Comptes accessibles';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub',a::text,true);
 foreach x in array array['moi','dashboard','avis','sanctions','journal','dossiers','salons','options','scores','messages','joueurs','fiche','perso','sauver','dossier','repondre'] loop
  perform public.centre139(x,jsonb_build_object('uid',b,'id',tid,'text','Exemple'));
 end loop;
 perform public.centre139('traiter',jsonb_build_object('id',tid,'kind','En cours','priority',2));
 perform public.centre139('config','{"text":"Règles de test","slow":2,"public":true,"emergency":false,"filter":true}');
 perform public.centre139('restaurer','{"id":1}');
 perform public.centre139('grade',jsonb_build_object('uid',c,'kind','Responsable','text','Essai'));
 j:=jsonb_build_object('uid',b,'kind','compte','text','Exemple');
 perform public.centre139('sanction',j);
 select max(id) into sid from mod139.mesures where cible=b;
 if mod139.interdit(b,'compte') then raise exception 'Ban immédiat';end if;
 perform set_config('request.jwt.claim.sub',c::text,true);
 perform public.centre139('valider',jsonb_build_object('id',sid,'text','Essai'));
 if not mod139.interdit(b,'compte') then raise exception 'Ban ignoré';end if;
 perform public.centre139('lever',jsonb_build_object('id',sid,'text','Essai'));
 perform public.centre139('pieces',j||'{"amount":5}');
 perform public.centre139('score',j||'{"game":"@pieces","kind":"Validé"}');
 perform public.arcade_resultats('tous','temps',false);
end $test$;
