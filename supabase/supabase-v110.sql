-- Garde le troisième paramètre pour les clients des versions antérieures.
create or replace function public.arcade_modifier_profil(joueur uuid,pseudo text,avatar text)
returns void language plpgsql security definer set search_path='' as $fn$
begin
 if auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then
   raise exception 'Accès refusé' using errcode='42501';
 end if;
 if pseudo is null or length(trim(pseudo)) not between 1 and 24 then
   raise exception 'Pseudo invalide';
 end if;
 insert into public.math_v71_saves as actuel(user_id,game,snapshot)
 values(joueur,'profil',jsonb_build_object('pseudo',trim(pseudo)))
 on conflict(user_id,game) do update
 set snapshot=coalesce(actuel.snapshot,'{}'::jsonb) || excluded.snapshot, updated_at=now();
end $fn$;
