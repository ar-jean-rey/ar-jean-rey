do $test$
declare joueurs uuid[]:=array[gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid()];k text;r jsonb;code_match text;
begin
 perform set_config('request.jwt.claim.sub',joueurs[1]::text,true);
 k:=public.equipe('creer','Orage')->>'code';
 for i in 2..4 loop
  perform set_config('request.jwt.claim.sub',joueurs[i]::text,true);
  assert public.equipe('rejoindre',k)->>'place'=i::text;
 end loop;
 perform set_config('request.jwt.claim.sub',joueurs[1]::text,true);
 perform public.equipe('coupe','morpion');
 for i in 1..3 loop
  perform set_config('request.jwt.claim.sub',joueurs[case when i=2 then 3 else 1 end]::text,true);
  code_match:=public.equipe('jouer')->>'salon';
  assert code_match is not null;
  perform public.club('lancer',code_match);
  perform set_config('request.jwt.claim.sub',joueurs[case i when 1 then 2 when 2 then 4 else 3 end]::text,true);
  r:=public.equipe('perdu',code_match);
 end loop;
 assert r->'resultats'='[1,3,1]'::jsonb;
 perform public.equipe('quitter');
 assert public.equipe('voir')='{}'::jsonb;
end $test$;
