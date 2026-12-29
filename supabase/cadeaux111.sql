do $migration$
declare c jsonb:=public.arcade_catalogue();
begin
 select jsonb_set(c,'{games}',jsonb_agg(distinct jeu order by jeu)) into c
 from jsonb_array_elements_text(c->'games'||'["billard","flotte","dames","mini-golf","croquis","cache-cache","blindes","mini-foot","obstacles"]'::jsonb) as t(jeu);
 execute format('create or replace function public.arcade_catalogue() returns jsonb language sql immutable set search_path='''' as %L',format('select %L::jsonb',c));
end $migration$;
