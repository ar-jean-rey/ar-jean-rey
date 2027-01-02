-- Seuls le jeu choisi, la date et le nombre total de sélections sont conservés.
create table public.recherches_jeux_135 (
 jour date not null default current_date,
 jeu text not null,
 total bigint not null default 1,
 primary key(jour,jeu)
);
alter table public.recherches_jeux_135 enable row level security;
revoke all on public.recherches_jeux_135 from public, anon, authenticated;
create function public.recherches135(choix text default null)
returns text[] language plpgsql security definer set search_path = '' as $$
begin
 if auth.uid() is null then raise insufficient_privilege; end if;
 if choix is not null then
   if choix !~ '^[a-z0-9-]{1,48}$' or not exists(
     select from public.games where not hidden and deleted_at is null
       and url like '%/jeux/'||choix||'/'
   ) then raise invalid_parameter_value; end if;
   insert into public.recherches_jeux_135(jeu) values (choix)
     on conflict(jour,jeu) do update set total=public.recherches_jeux_135.total+1;
   delete from public.recherches_jeux_135 where jour < current_date-6;
 end if;
 return array(select jeu from public.recherches_jeux_135 where jour>=current_date-6
              group by jeu order by sum(total) desc,jeu limit 8);
end
$$;
revoke all on function public.recherches135(text) from public, anon;
grant execute on function public.recherches135(text) to authenticated;
