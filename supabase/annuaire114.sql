-- Réservé au propriétaire du site, sans accès direct du navigateur aux tables Auth.
create or replace function public.arcade_annuaire()
returns table(joueur uuid,pseudo text,email text,confirme boolean,creation timestamptz)
language plpgsql security definer set search_path='' as $fn$
begin
 if auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then
   raise insufficient_privilege;
 end if;
 return query select u.id,left(coalesce(s.snapshot->>'pseudo',''),24),u.email::text,
    u.email_confirmed_at is not null,u.created_at
   from auth.users u left join public.math_v71_saves s on s.user_id=u.id and s.game='profil'
   where u.deleted_at is null order by u.created_at desc;
end $fn$;
revoke all on function public.arcade_annuaire() from public,anon,authenticated;
grant execute on function public.arcade_annuaire() to authenticated;
