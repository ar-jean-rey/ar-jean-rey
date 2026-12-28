-- Cadeaux du portail. Lecture privée, écritures par fonctions uniquement.
create table public.arcade_cadeaux (
 id uuid primary key default gen_random_uuid(),
 joueur uuid not null references auth.users(id) on delete cascade,
 jeu text not null, objet text not null, libelle text not null,
 quantite integer not null check(quantite between 1 and 1000000),
 message text not null check(char_length(message)<=120),
 envoi timestamptz not null default now(), fin timestamptz,
 statut text not null default 'attente' check(statut in ('attente','recu','annule'))
);
create index arcade_cadeaux_joueur on public.arcade_cadeaux(joueur,envoi desc);
alter table public.arcade_cadeaux enable row level security;
revoke all on public.arcade_cadeaux from public,anon,authenticated;
grant select on public.arcade_cadeaux to authenticated;
create policy cadeaux_lecture on public.arcade_cadeaux for select to authenticated
 using (joueur=(select auth.uid()) or (select auth.uid())='2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f');

create function public.arcade_catalogue() returns jsonb language sql immutable set search_path=''
as $fn$ select $json${
 "games": [
  "agario",
  "snake",
  "slitherio",
  "candy-crush",
  "block-blast",
  "geometry-dash",
  "sudoku",
  "echecs",
  "clash-royal",
  "2048",
  "flappy-birth",
  "puzzle",
  "tetris",
  "morpion",
  "ping-pong",
  "memory",
  "casse-brique",
  "invasion",
  "taupe",
  "pendu",
  "clickers",
  "dino",
  "puissance-4",
  "traineau-du-pere-noel",
  "jeu-de-voiture",
  "survit-au-zombit",
  "tower-defence",
  "fish",
  "gere-ton-village",
  "diepio",
  "doodle"
 ],
 "catalog": {
  "clickers": {
   "key": "clickersave",
   "items": {
    "g": [
     "Gemmes",
     "g",
     0
    ]
   }
  },
  "fish": {
   "key": "peche1",
   "items": {
    "coins": [
     "Pièces",
     "coins",
     0
    ],
    "xp": [
     "Expérience",
     "xp",
     0
    ],
    "lakes-1": [
     "Lac · Lac de montagne",
     "lakes",
     [
      0
     ],
     1
    ],
    "lakes-2": [
     "Lac · Marais brumeux",
     "lakes",
     [
      0
     ],
     2
    ],
    "lakes-3": [
     "Lac · Mer de nuit",
     "lakes",
     [
      0
     ],
     3
    ],
    "lakes-4": [
     "Lac · Lagon tropical",
     "lakes",
     [
      0
     ],
     4
    ],
    "lakes-5": [
     "Lac · Banquise",
     "lakes",
     [
      0
     ],
     5
    ],
    "lakes-6": [
     "Lac · Lac de lave",
     "lakes",
     [
      0
     ],
     6
    ],
    "lakes-7": [
     "Lac · Lac cosmique",
     "lakes",
     [
      0
     ],
     7
    ],
    "rods-1": [
     "Canne · Fibre",
     "rods",
     [
      0
     ],
     1
    ],
    "rods-2": [
     "Canne · Carbone",
     "rods",
     [
      0
     ],
     2
    ],
    "rods-3": [
     "Canne · Titane",
     "rods",
     [
      0
     ],
     3
    ],
    "rods-4": [
     "Canne · Légende",
     "rods",
     [
      0
     ],
     4
    ],
    "rods-5": [
     "Canne · Cristal",
     "rods",
     [
      0
     ],
     5
    ],
    "rods-6": [
     "Canne · Cosmique",
     "rods",
     [
      0
     ],
     6
    ]
   }
  },
  "diepio": {
   "key": "overdriveProfile",
   "items": {
    "coins": [
     "Pièces",
     "coins",
     0
    ],
    "ownedTanks-twin": [
     "Tank · Twinfang",
     "ownedTanks",
     [
      "vanguard"
     ],
     "twin"
    ],
    "ownedTanks-trident": [
     "Tank · Trident",
     "ownedTanks",
     [
      "vanguard"
     ],
     "trident"
    ],
    "ownedTanks-sniper": [
     "Tank · Longshot",
     "ownedTanks",
     [
      "vanguard"
     ],
     "sniper"
    ],
    "ownedTanks-rotor": [
     "Tank · Cyclone",
     "ownedTanks",
     [
      "vanguard"
     ],
     "rotor"
    ],
    "ownedTanks-gatling": [
     "Tank · Mitrailleur",
     "ownedTanks",
     [
      "vanguard"
     ],
     "gatling"
    ],
    "ownedTanks-scorpion": [
     "Tank · Scorpion",
     "ownedTanks",
     [
      "vanguard"
     ],
     "scorpion"
    ],
    "ownedTanks-mortar": [
     "Tank · Obusier",
     "ownedTanks",
     [
      "vanguard"
     ],
     "mortar"
    ],
    "ownedTanks-falcon": [
     "Tank · Faucon",
     "ownedTanks",
     [
      "vanguard"
     ],
     "falcon"
    ],
    "ownedTanks-star": [
     "Tank · Étoile",
     "ownedTanks",
     [
      "vanguard"
     ],
     "star"
    ],
    "ownedSkins-glacier": [
     "Skin · Glacier",
     "ownedSkins",
     [
      "amethyst"
     ],
     "glacier"
    ],
    "ownedSkins-inferno": [
     "Skin · Inferno",
     "ownedSkins",
     [
      "amethyst"
     ],
     "inferno"
    ],
    "ownedSkins-aurora": [
     "Skin · Aurore",
     "ownedSkins",
     [
      "amethyst"
     ],
     "aurora"
    ],
    "ownedSkins-solar": [
     "Skin · Solaire",
     "ownedSkins",
     [
      "amethyst"
     ],
     "solar"
    ],
    "ownedSkins-void": [
     "Skin · Void chrome",
     "ownedSkins",
     [
      "amethyst"
     ],
     "void"
    ],
    "ownedSkins-toxic": [
     "Skin · Toxique",
     "ownedSkins",
     [
      "amethyst"
     ],
     "toxic"
    ],
    "ownedSkins-prism": [
     "Skin · Prisme",
     "ownedSkins",
     [
      "amethyst"
     ],
     "prism"
    ],
    "ownedSkins-camo": [
     "Skin · Camouflage",
     "ownedSkins",
     [
      "amethyst"
     ],
     "camo"
    ],
    "ownedSkins-desert": [
     "Skin · Désert",
     "ownedSkins",
     [
      "amethyst"
     ],
     "desert"
    ],
    "ownedSkins-steel": [
     "Skin · Acier brossé",
     "ownedSkins",
     [
      "amethyst"
     ],
     "steel"
    ],
    "ownedSkins-navy": [
     "Skin · Marine",
     "ownedSkins",
     [
      "amethyst"
     ],
     "navy"
    ],
    "ownedSkins-rust": [
     "Skin · Rouille",
     "ownedSkins",
     [
      "amethyst"
     ],
     "rust"
    ],
    "ownedSkins-hazard": [
     "Skin · Chantier",
     "ownedSkins",
     [
      "amethyst"
     ],
     "hazard"
    ],
    "ownedSkins-santa": [
     "Skin · Père Noël",
     "ownedSkins",
     [
      "amethyst"
     ],
     "santa"
    ],
    "ownedSkins-gift": [
     "Skin · Cadeau",
     "ownedSkins",
     [
      "amethyst"
     ],
     "gift"
    ],
    "ownedSkins-elf": [
     "Skin · Lutin",
     "ownedSkins",
     [
      "amethyst"
     ],
     "elf"
    ],
    "ownedSkins-reindeer": [
     "Skin · Renne",
     "ownedSkins",
     [
      "amethyst"
     ],
     "reindeer"
    ],
    "ownedSkins-snowman": [
     "Skin · Bonhomme de neige",
     "ownedSkins",
     [
      "amethyst"
     ],
     "snowman"
    ],
    "ownedSkins-obsidian": [
     "Skin · Obsidienne",
     "ownedSkins",
     [
      "amethyst"
     ],
     "obsidian"
    ],
    "ownedSkins-mint": [
     "Skin · Menthe étoilée",
     "ownedSkins",
     [
      "amethyst"
     ],
     "mint"
    ],
    "ownedMaps-ruins": [
     "Carte · Ruines",
     "ownedMaps",
     [
      "grid"
     ],
     "ruins"
    ],
    "ownedMaps-ice": [
     "Carte · Cryo-dôme",
     "ownedMaps",
     [
      "grid"
     ],
     "ice"
    ],
    "ownedMaps-forest": [
     "Carte · Forêt enchantée",
     "ownedMaps",
     [
      "grid"
     ],
     "forest"
    ],
    "ownedMaps-lava": [
     "Carte · Volcan",
     "ownedMaps",
     [
      "grid"
     ],
     "lava"
    ]
   }
  },
  "doodle": {
   "key": "Doodle Jump-v1",
   "items": {
    "coins": [
     "Pièces",
     "coins",
     0
    ],
    "ownedSkin-ice": [
     "Skin · Skieur",
     "ownedSkin",
     [
      "nova"
     ],
     "ice"
    ],
    "ownedSkin-bee": [
     "Skin · Skateur",
     "ownedSkin",
     [
      "nova"
     ],
     "bee"
    ],
    "ownedSkin-orbit": [
     "Skin · Explorateur",
     "ownedSkin",
     [
      "nova"
     ],
     "orbit"
    ],
    "ownedSkin-ember": [
     "Skin · Sportif",
     "ownedSkin",
     [
      "nova"
     ],
     "ember"
    ],
    "ownedSkin-prism": [
     "Skin · Peintre",
     "ownedSkin",
     [
      "nova"
     ],
     "prism"
    ],
    "ownedWorld-arctic": [
     "Monde · Aurore boréale",
     "ownedWorld",
     [
      "nebula"
     ],
     "arctic"
    ],
    "ownedWorld-sunrise": [
     "Monde · Ciel ambré",
     "ownedWorld",
     [
      "nebula"
     ],
     "sunrise"
    ]
   }
  },
  "gere-ton-village": {
   "key": "ferme1",
   "items": {
    "coins": [
     "Pièces",
     "coins",
     60
    ],
    "xp": [
     "Expérience",
     "xp",
     0
    ]
   }
  },
  "jeu-de-voiture": {
   "key": "kart3d-v2",
   "items": {
    "coins": [
     "Pièces",
     "coins",
     0
    ]
   }
  },
  "survit-au-zombit": {
   "key": "zombie1",
   "items": {
    "coins": [
     "Pièces",
     "coins",
     0
    ],
    "ow-1": [
     "Arme · Fusil à pompe",
     "ow",
     [
      0
     ],
     1
    ],
    "ow-2": [
     "Arme · Mitraillette",
     "ow",
     [
      0
     ],
     2
    ],
    "ow-3": [
     "Arme · Rayon laser",
     "ow",
     [
      0
     ],
     3
    ],
    "ow-4": [
     "Arme · Kalach",
     "ow",
     [
      0
     ],
     4
    ],
    "ow-5": [
     "Arme · Bazooka",
     "ow",
     [
      0
     ],
     5
    ],
    "os-1": [
     "Skin · Ninja",
     "os",
     [
      0
     ],
     1
    ],
    "os-2": [
     "Skin · Cuisinier",
     "os",
     [
      0
     ],
     2
    ],
    "os-3": [
     "Skin · Astronaute",
     "os",
     [
      0
     ],
     3
    ],
    "os-4": [
     "Skin · Roi",
     "os",
     [
      0
     ],
     4
    ]
   }
  },
  "tower-defence": {
   "key": "forteresse_violet",
   "items": {
    "gems": [
     "Gemmes",
     "gems",
     0
    ]
   }
  },
  "traineau-du-pere-noel": {
   "key": "noel3d-v2",
   "items": {
    "w": [
     "Cadeaux",
     "w",
     0
    ],
    "own-s1": [
     "Équipement · Biscuit",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "s1"
    ],
    "own-s2": [
     "Équipement · Train",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "s2"
    ],
    "own-s3": [
     "Équipement · Dragon",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "s3"
    ],
    "own-s4": [
     "Équipement · Arc-en-ciel",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "s4"
    ],
    "own-s5": [
     "Équipement · Bonbon",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "s5"
    ],
    "own-s6": [
     "Équipement · Maison",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "s6"
    ],
    "own-r1": [
     "Équipement · Blanc",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "r1"
    ],
    "own-r2": [
     "Équipement · Nuit",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "r2"
    ],
    "own-r3": [
     "Équipement · Glace",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "r3"
    ],
    "own-r4": [
     "Équipement · Doré",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "r4"
    ],
    "own-r5": [
     "Équipement · Panda",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "r5"
    ],
    "own-r6": [
     "Équipement · Lave",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "r6"
    ],
    "own-h1": [
     "Équipement · Bonnet vert",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "h1"
    ],
    "own-h2": [
     "Équipement · Chapeau noir",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "h2"
    ],
    "own-h3": [
     "Équipement · Sapin",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "h3"
    ],
    "own-h4": [
     "Équipement · Couronne",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "h4"
    ],
    "own-h5": [
     "Équipement · Feuille",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "h5"
    ],
    "own-h6": [
     "Équipement · Cache-oreilles",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "h6"
    ],
    "own-a1": [
     "Équipement · Guirlande",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "a1"
    ],
    "own-a2": [
     "Équipement · Cadeaux",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "a2"
    ],
    "own-a3": [
     "Équipement · Lampes",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "a3"
    ],
    "own-a4": [
     "Équipement · Étoiles",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "a4"
    ],
    "own-a5": [
     "Équipement · Nœud",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "a5"
    ],
    "own-a6": [
     "Équipement · Cloches",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "a6"
    ],
    "own-a7": [
     "Équipement · Écharpe",
     "own",
     [
      "s0",
      "r0",
      "h0",
      "a0"
     ],
     "a7"
    ]
   }
  },
  "clash-royal": {
   "key": "ra_",
   "items": {
    "gold": [
     "Or",
     "gold",
     300
    ],
    "owned-skel": [
     "Collection · Squelettes",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "skel"
    ],
    "owned-prince": [
     "Collection · Prince",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "prince"
    ],
    "owned-bomber": [
     "Collection · Bombardier",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "bomber"
    ],
    "owned-zap": [
     "Collection · Zap",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "zap"
    ],
    "owned-😂": [
     "Collection · 😂",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "😂"
    ],
    "owned-😎": [
     "Collection · 😎",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "😎"
    ],
    "owned-😭": [
     "Collection · 😭",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "😭"
    ],
    "owned-😡": [
     "Collection · 😡",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "😡"
    ],
    "owned-👏": [
     "Collection · 👏",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "👏"
    ],
    "owned-🤯": [
     "Collection · 🤯",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "🤯"
    ],
    "owned-🥶": [
     "Collection · 🥶",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "🥶"
    ],
    "owned-💀": [
     "Collection · 💀",
     "owned",
     [
      "knight",
      "archers",
      "giant",
      "goblins",
      "wizard",
      "dragon",
      "musk",
      "fire",
      "😀",
      "👍",
      "😮"
     ],
     "💀"
    ]
   }
  }
 },
 "skins": {
  "ocean": "Glacier",
  "forest": "Émeraude",
  "sunset": "Soleil",
  "mono": "Lune",
  "aurore": "Aurore boréale",
  "corail": "Récif corail",
  "cobalt": "Bleu électrique",
  "math": "Améthyste"
 }
}$json$::jsonb $fn$;

create function public.arcade_offrir(cible uuid,jeu_id text,article text,nombre integer,mot text,demande uuid)
returns void language plpgsql security definer set search_path='' as $fn$
declare c jsonb:=public.arcade_catalogue(); spec jsonb; titre text;
begin
 if auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then raise insufficient_privilege; end if;
 if not coalesce(c->'games' ? jeu_id,false) then raise exception 'Jeu inconnu'; end if;
 spec:=c->'catalog'->jeu_id->'items'->article;
 if c->'skins' ? article then titre:='Thème · '||(c->'skins'->>article);
 else titre:=spec->>0; end if;
 if titre is null or (nombre<>1 and (spec is null or jsonb_array_length(spec)>3)) then raise exception 'Objet invalide'; end if;
 insert into public.arcade_cadeaux(id,joueur,jeu,objet,libelle,quantite,message)
 values(demande,cible,jeu_id,article,titre,nombre,trim(coalesce(mot,'')));
end $fn$;

create function public.arcade_annuler(cadeau uuid) returns void language plpgsql security definer set search_path='' as $fn$
begin
 if auth.uid() is distinct from '2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f'::uuid then raise insufficient_privilege; end if;
 update public.arcade_cadeaux set statut='annule',fin=now() where id=cadeau and statut='attente';
 if not found then raise exception 'Cadeau indisponible'; end if;
end $fn$;

create function public.arcade_recevoir(cadeau uuid,version_attendue timestamptz,copie jsonb)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare
 g public.arcade_cadeaux%rowtype; r public.math_v71_saves%rowtype;
 c jsonb:=public.arcade_catalogue(); jeu_spec jsonb; spec jsonb; cle text; champ text;
 etat jsonb; valeur jsonb; contenu text;
begin
 select * into g from public.arcade_cadeaux where id=cadeau and joueur=auth.uid() and statut='attente' for update;
 if not found then raise exception 'Cadeau indisponible'; end if;
 select * into r from public.math_v71_saves where user_id=g.joueur and game=g.jeu for update;
 if r.updated_at is distinct from version_attendue then raise exception 'Version modifiée'; end if;
 if r.user_id is null then
   insert into public.math_v71_saves(user_id,game,snapshot) values(g.joueur,g.jeu,coalesce(copie,'{}')) returning * into r;
 end if;
 if c->'skins' ? g.objet then
   cle:='jeux.skin.'||g.jeu;
   contenu:=to_jsonb(g.objet)::text;
 else
   jeu_spec:=c->'catalog'->g.jeu; spec:=jeu_spec->'items'->g.objet; cle:=jeu_spec->>'key'; champ:=spec->>1;
   if g.jeu='clash-royal' then
     if coalesce(r.snapshot->>'ra_pseudo','')='' then raise exception 'Profil de jeu requis'; end if;
     cle:='ra_p_'||regexp_replace(lower(r.snapshot->>'ra_pseudo'),'[^a-z0-9]+','_','g');
   end if;
   etat:=coalesce((r.snapshot->>cle)::jsonb,'{}');
   if jsonb_typeof(etat)<>'object' then raise exception 'Sauvegarde invalide'; end if;
   valeur:=coalesce(etat->champ,spec->2);
   if jsonb_array_length(spec)=4 then
     if jsonb_typeof(valeur)<>'array' then raise exception 'Inventaire invalide'; end if;
     if not valeur @> jsonb_build_array(spec->3) then valeur:=valeur||jsonb_build_array(spec->3); end if;
   else
     if jsonb_typeof(valeur)<>'number' then raise exception 'Solde invalide'; end if;
     valeur:=to_jsonb(valeur::numeric+g.quantite);
   end if;
   contenu:=jsonb_set(etat,array[champ],valeur)::text;
 end if;
 update public.math_v71_saves set snapshot=jsonb_set(snapshot,array[cle],to_jsonb(contenu)),updated_at=clock_timestamp()
 where user_id=g.joueur and game=g.jeu returning * into r;
 update public.arcade_cadeaux set statut='recu',fin=now() where id=g.id;
 return jsonb_build_object('snapshot',r.snapshot,'updated_at',r.updated_at);
end $fn$;
revoke all on function public.arcade_catalogue(),public.arcade_offrir(uuid,text,text,integer,text,uuid),public.arcade_annuler(uuid),public.arcade_recevoir(uuid,timestamptz,jsonb) from public,anon,authenticated;
grant execute on function public.arcade_catalogue(),public.arcade_offrir(uuid,text,text,integer,text,uuid),public.arcade_annuler(uuid),public.arcade_recevoir(uuid,timestamptz,jsonb) to authenticated;
