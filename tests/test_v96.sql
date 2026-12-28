begin;
do $test$
declare a uuid:=gen_random_uuid(); d uuid; adr text:=a::text||'@example.invalid';
begin
 insert into auth.users(id,email,email_confirmed_at) values(a,adr,now());
 set local role service_role;
 d:=public.arcade_demander_aide(upper(adr));
 if d is null or public.arcade_demander_aide(adr) is not null or public.arcade_demander_aide('inconnu@example.invalid') is not null then raise exception 'demande'; end if;
 reset role;
 perform set_config('request.jwt.claim.sub',a::text,true);
 set local role authenticated;
 if exists(select from public.arcade_aide where id=d) or has_function_privilege('anon','public.arcade_demander_aide(text)','EXECUTE') then raise exception 'lecture';end if;
 begin perform public.arcade_terminer_aide(d);raise exception 'fermeture';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f',true);
 perform public.arcade_terminer_aide(d);
 if not exists(select from public.arcade_aide where id=d and traite is not null) then raise exception 'admin';end if;
 reset role;
end $test$;
select 'OK' as validation;rollback;
