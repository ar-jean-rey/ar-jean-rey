-- Même durée et même propriétaire que les journaux social127 et portail128.
create function public.moderation132(p_compte uuid, volet text, avant bigint default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  flux jsonb;
  jeu_actif text;
begin
  if auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then
    raise insufficient_privilege;
  end if;
  if p_compte is null or volet is null or volet not in ('jeu','amis','equipe') then
    raise invalid_parameter_value;
  end if;
  insert into public.sport_log(jour,action,detail)
    values(now(),'Modération · '||volet,p_compte::text);
  select p.jeu into jeu_actif from public.club_presence p
    where p.joueur=p_compte and p.vu>now()-interval '75 seconds' and p.jeu not in ('','absent');
  if volet='amis' then
    select jsonb_agg(t order by t.numero desc) into flux from (
      select m.id as numero,m.id::text as curseur,m.instant,m.message,m.auteur=p_compte as sortant,
        coalesce(p.snapshot->>'pseudo','Joueur') as autre
      from public.chat127 m join public.jeux_liens l on l.id=m.lien
      left join public.math_v71_saves p on p.game='profil' and
        p.user_id=case when p_compte=l.source then l.cible else l.source end
      where p_compte in(l.source,l.cible) and m.instant>now()-interval '30 days'
        and (avant is null or m.id<avant)
      order by m.id desc limit 61
    ) t;
  elsif volet='equipe' then
    select jsonb_agg(t order by t.numero desc) into flux from (
      select m.id as numero,m.id::text as curseur,m.instant,m.phrase as message,
        m.auteur=p_compte as sortant,coalesce(p.snapshot->>'pseudo','Joueur') as auteur,
        e.nom as equipe
      from public.groupe128 m join public.club_equipes e on e.code=m.code
      left join public.math_v71_saves p on p.game='profil' and p.user_id=m.auteur
      where (m.auteur=p_compte or p_compte=any(m.destinataires)) and m.instant>now()-interval '30 days'
        and (avant is null or m.id<avant)
      order by m.id desc limit 61
    ) t;
  end if;
  return jsonb_build_object('jeu',jeu_actif,'messages',coalesce(flux,'[]'::jsonb));
end $$;
revoke all on function public.moderation132(uuid,text,bigint) from public,anon,authenticated;
grant execute on function public.moderation132(uuid,text,bigint) to authenticated;
