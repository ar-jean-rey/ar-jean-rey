-- Un seul total par jeu, sans identifiant ni pseudo.
create or replace function public.arcade_actifs()
returns jsonb language sql stable security definer set search_path=''
as $$
 select coalesce(jsonb_object_agg(jeu,n),'{}'::jsonb)
 from (select jeu,count(*) as n from public.club_presence
 where vu>now()-interval '75 seconds' and jeu in ('agario','snake','slitherio','candy-crush','block-blast','geometry-dash','sudoku','echecs','clash-royal','2048','flappy-birth','puzzle','tetris','morpion','ping-pong','memory','casse-brique','invasion','taupe','pendu','clickers','dino','puissance-4','traineau-du-pere-noel','jeu-de-voiture','survit-au-zombit','tower-defence','fish','gere-ton-village','diepio','doodle','billard','flotte','dames','mini-golf','croquis','cache-cache','blindes','mini-foot','obstacles')
 group by jeu) totals
$$;
revoke all on function public.arcade_actifs() from public,anon,authenticated;
grant execute on function public.arcade_actifs() to authenticated;
