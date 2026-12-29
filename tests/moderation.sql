do $test$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid();l uuid:=gen_random_uuid();n text;
begin
 insert into public.jeux_liens(id,source,cible,accepte) values(l,a,b,true);
 perform set_config('request.jwt.claim.sub',a::text,true);
 begin
  perform public.arbitrage('nommer',b::text);
  raise exception 'Élévation imprévue';
 exception when insufficient_privilege then null;end;
 assert public.arbitrage('profil',l::text)='{}'::jsonb;
 perform public.arbitrage('signaler',l::text,'Test');
 perform set_config('request.jwt.claim.sub','2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f',true);
 perform public.arbitrage('nommer',a::text);
 perform set_config('request.jwt.claim.sub',a::text,true);
 n:=public.arbitrage('liste')->'tickets'->0->>'numero';
 assert n is not null;
 perform public.arbitrage('suspendre',n);
 perform set_config('request.jwt.claim.sub',b::text,true);
 begin
  perform public.club('creer','dames');
  raise exception 'Suspension ignorée' using errcode='XX000';
 exception when raise_exception then null;end;
end $test$;
