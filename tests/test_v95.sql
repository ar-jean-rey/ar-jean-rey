-- Exécuter uniquement comme test transactionnel, après la migration V95.
begin;
do $test$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); g uuid:=gen_random_uuid(); d uuid:=gen_random_uuid(); r jsonb; admin_id text:='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f';
begin
 insert into auth.users(id) values(a),(b);
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',admin_id,true);
 perform public.arcade_offrir(a,'fish','coins',13,'Bravo',g);
 perform public.arcade_offrir(a,'fish','rods-5',1,'',d);
 perform set_config('request.jwt.claim.sub',b::text,true);
 if exists(select from public.arcade_cadeaux where id=g) then raise exception 'lecture'; end if;
 begin perform public.arcade_offrir(b,'fish','coins',1,'',gen_random_uuid()); raise exception 'autorisation';exception when insufficient_privilege then null;end;
 begin perform public.arcade_recevoir(g,null,'{}');raise exception 'destinataire';exception when raise_exception then if sqlerrm<>'Cadeau indisponible' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',a::text,true);
 r:=public.arcade_recevoir(g,null,jsonb_build_object('peche1','{"coins":7,"xp":12}'));
 begin perform public.arcade_recevoir(g,null,'{}');raise exception 'double';exception when raise_exception then if sqlerrm<>'Cadeau indisponible' then raise;end if;end;
 begin perform public.arcade_recevoir(d,null,'{}');raise exception 'version';exception when raise_exception then if sqlerrm<>'Version modifiée' then raise;end if;end;
 r:=public.arcade_recevoir(d,(r->>'updated_at')::timestamptz,null);
 if (r->'snapshot'->>'peche1')::jsonb is distinct from '{"coins":20,"xp":12,"rods":[0,5]}'::jsonb then raise exception 'inventaire';end if;
 perform set_config('request.jwt.claim.sub',admin_id,true);
 g:=gen_random_uuid();
 perform public.arcade_offrir(a,'2048','ocean',1,'',g);
 perform public.arcade_annuler(g);
 if not exists(select from public.arcade_cadeaux where id=g and statut='annule') then raise exception 'annulation';end if;
 for r in select jsonb_build_object('jeu',j.key,'objet',o.key) from jsonb_each(public.arcade_catalogue()->'catalog') j cross join lateral jsonb_each(j.value->'items') o union all select '{"jeu":"snake","objet":"ocean"}'::jsonb loop
 g:=gen_random_uuid();
 perform set_config('request.jwt.claim.sub',admin_id,true);
 perform public.arcade_offrir(b,r->>'jeu',r->>'objet',1,'',g);
 perform set_config('request.jwt.claim.sub',b::text,true);
 perform public.arcade_recevoir(g,(select updated_at from public.math_v71_saves where game=r->>'jeu' and user_id=b),'{"ra_pseudo":"Test"}');
 end loop;
 if not exists(select from public.math_v71_saves where user_id=b and game='clash-royal' and (snapshot->>'ra_p_test')::jsonb->>'gold'='301') then raise exception 'or';end if;
 reset role;
end $test$;
select 'OK' as validation;rollback;
