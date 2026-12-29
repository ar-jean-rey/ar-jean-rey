insert into public.games(name,url,cat,device,fresh) values
('Billard américain','https://ar-jean-rey.github.io/ar-jean-rey/jeux/billard/','Sport','both',true),
('Bataille navale','https://ar-jean-rey.github.io/ar-jean-rey/jeux/flotte/','Stratégie','both',true),
('Dames','https://ar-jean-rey.github.io/ar-jean-rey/jeux/dames/','Réflexion','both',true),
('Mini-golf 3D','https://ar-jean-rey.github.io/ar-jean-rey/jeux/mini-golf/','Sport','both',true),
('Dessine et devine','https://ar-jean-rey.github.io/ar-jean-rey/jeux/croquis/','Réflexion','both',true),
('Cache-cache 3D','https://ar-jean-rey.github.io/ar-jean-rey/jeux/cache-cache/','Action','both',true),
('Bataille de chars','https://ar-jean-rey.github.io/ar-jean-rey/jeux/blindes/','Action','both',true),
('Football miniature','https://ar-jean-rey.github.io/ar-jean-rey/jeux/mini-foot/','Sport','both',true),
('Course à obstacles','https://ar-jean-rey.github.io/ar-jean-rey/jeux/obstacles/','Arcade','both',true)
on conflict(url) do nothing;
