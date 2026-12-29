insert into public.games(name,url,cat,device,fresh) values
('Bowling 3D','https://ar-jean-rey.github.io/ar-jean-rey/jeux/bowling/','Sport','both',true),
('Air hockey','https://ar-jean-rey.github.io/ar-jean-rey/jeux/air-hockey/','Sport','both',true),
('Fléchettes','https://ar-jean-rey.github.io/ar-jean-rey/jeux/flechettes/','Sport','both',true),
('Badminton','https://ar-jean-rey.github.io/ar-jean-rey/jeux/badminton/','Sport','both',true),
('Basket-ball','https://ar-jean-rey.github.io/ar-jean-rey/jeux/basket/','Sport','both',true),
('Course de bateaux','https://ar-jean-rey.github.io/ar-jean-rey/jeux/regate/','Sport','both',true),
('Parkour 3D','https://ar-jean-rey.github.io/ar-jean-rey/jeux/parkour/','Arcade','both',true),
('Bataille de robots','https://ar-jean-rey.github.io/ar-jean-rey/jeux/robots/','Action','both',true),
('Évasion','https://ar-jean-rey.github.io/ar-jean-rey/jeux/evasion/','Réflexion','both',true),
('Restaurant','https://ar-jean-rey.github.io/ar-jean-rey/jeux/restaurant/','Arcade','both',true)
on conflict(url) do nothing;
