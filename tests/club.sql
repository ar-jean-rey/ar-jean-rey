do $test$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); r jsonb; k text; link uuid:=gen_random_uuid();
begin
 insert into public.jeux_liens(id,source,cible,accepte) values(link,a,b,true);
 perform set_config('request.jwt.claim.sub',a::text,true);
 r:=public.club('creer','dames',link::text); k:=r->>'code';
 assert r->>'moi'='0' and length(k)=6;
 perform set_config('request.jwt.claim.sub',b::text,true);
 assert jsonb_array_length(public.club('presence')->'invitations')=1;
 assert public.club('entrer',k)->>'moi'='1';
 perform set_config('request.jwt.claim.sub',a::text,true);
 assert public.club('lancer',k)->>'manche'='1';
 assert public.club('lancer',k)->>'manche'='2';
 perform set_config('request.jwt.claim.sub',b::text,true);
 assert public.club('voir',k)->>'manche'='2';
 perform set_config('request.jwt.claim.sub',c::text,true);
 begin
  perform public.club('entrer',k);
  raise exception 'Accès inattendu' using errcode='XX000';
 exception when raise_exception then null;end;
 r:=public.club('rapide','flotte');k:=r->>'code';
 perform set_config('request.jwt.claim.sub',b::text,true);
 assert public.club('rapide','flotte')->>'code'=k;
 perform set_config('request.jwt.claim.sub',a::text,true);
 assert public.club('regarder',k)->>'moi'='-1';
 perform public.club('bloquer','',link::text);
 assert (select count(*)=0 from public.jeux_liens where id=link);
end $test$;
