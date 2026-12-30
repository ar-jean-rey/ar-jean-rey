-- Conserver les règles de score déjà déployées et le filtre entre amis.
do $migration$
declare
  fn text := pg_get_functiondef('public.arcade_resultats(text,text,boolean)'::regprocedure);
  amis text := pg_get_functiondef('public.arbitrage(text,text,text)'::regprocedure);
begin
  fn := replace(fn,$ancien$from public.math_v71_saves s join public.math_v71_saves p
      on p.user_id=s.user_id and p.game='profil'$ancien$,'from public.math_v71_saves p');
  fn := replace(fn,$ancien$s.game='classement' and s.snapshot->'compte'='true'::jsonb$ancien$,$neuf$p.game='profil'$neuf$);
  fn := replace(fn,'s.user_id','p.user_id');
  fn := replace(fn,'where l.ligne<=50 or l.personnel order by l.ligne','order by l.ligne');
  amis := replace(amis,$ancien$game='classement' and snapshot->'compte'='true'::jsonb$ancien$,$neuf$game='profil'$neuf$);
  if fn like '%math_v71_saves s join%' or fn like '%''classement''%' or fn like '%ligne<=50%' or amis like '%''classement''%' then
    raise exception 'Définition inattendue';
  end if;
  execute fn;
  execute amis;
end
$migration$;
