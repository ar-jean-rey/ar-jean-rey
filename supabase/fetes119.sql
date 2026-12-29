alter table public.arcade_decor drop constraint arcade_decor_mode_check;
update public.arcade_decor set mode='fetes' where mode in ('auto','spring','summer','autumn','winter');
alter table public.arcade_decor add constraint arcade_decor_mode_check
check (mode in ('classic','fetes','christmas','halloween','newyear','valentine','easter','carnival','april','belgium','nicolas'));
