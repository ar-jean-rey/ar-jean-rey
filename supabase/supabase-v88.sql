-- À exécuter après supabase-v71.sql. Les salons déjà créés restent valables.
begin;
create or replace function public.math_v88_room_create(p_game text)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare r public.math_v71_rooms%rowtype;
begin
 if p_game is null or p_game not in ('morpion','puissance-4') then raise exception 'Jeu incompatible'; end if;
 perform pg_advisory_xact_lock(7104);
 delete from public.math_v71_rooms where expires_at<now();
 if (select count(*) from public.math_v71_rooms)>=500 then raise exception 'Trop de salons actifs'; end if;
 loop
 insert into public.math_v71_rooms(code,game,board) values(left(gen_random_uuid()::text,6),p_game,array_fill(0,array[case when p_game='morpion' then 9 else 42 end])) on conflict(code) do nothing returning * into r;
 exit when found;
 end loop;
 return jsonb_build_object('code',r.code,'token',r.seat1,'seat',1);
end $fn$;

create or replace function public.arcade_profils()
returns table(joueur uuid,pseudo text,avatar text)
language plpgsql security definer set search_path='' as $fn$
begin
 if auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then raise exception 'Accès refusé' using errcode='42501'; end if;
 return query select u.id, left(coalesce(s.snapshot->>'pseudo',''),24),left(coalesce(s.snapshot->>'avatar','Renard'),20)
 from auth.users u left join public.math_v71_saves s on s.user_id=u.id and s.game='profil'
 order by u.created_at desc;
end $fn$;

create or replace function public.arcade_modifier_profil(joueur uuid,pseudo text,avatar text)
returns void language plpgsql security definer set search_path='' as $fn$
begin
 if auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then raise exception 'Accès refusé' using errcode='42501'; end if;
 if pseudo is null or length(trim(pseudo))>24 or avatar is null or avatar not in ('Renard','Hibou','Loutre','Dragon') then raise exception 'Profil invalide'; end if;
 insert into public.math_v71_saves(user_id,game,snapshot) values(joueur,'profil',jsonb_build_object('pseudo',trim(pseudo),'avatar',avatar))
 on conflict(user_id,game) do update set snapshot=excluded.snapshot,updated_at=now();
end $fn$;
revoke all on function public.arcade_profils(),public.arcade_modifier_profil(uuid,text,text) from public,anon,authenticated;
grant execute on function public.arcade_profils(),public.arcade_modifier_profil(uuid,text,text) to authenticated;
revoke all on function public.math_v88_room_create(text) from public,anon,authenticated;
grant execute on function public.math_v88_room_create(text) to anon,authenticated;
commit;
