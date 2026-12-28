# Jeux de Jean Rey

[Jouer sur le site](https://ar-jean-rey.github.io/ar-jean-rey/) · [Trouver le code d’un jeu](jeux/README.md)

[Suivre les 100 demandes](AVANCEMENT.md) ou [relire les idées](IDEES.md)

## Trophées

Les 31 jeux hébergés dans ce dépôt proposent 1 122 objectifs et 31 platines. Les trophées de bronze, d’argent et d’or du jeu débloquent ensemble son platine. Aucun événement temporaire ni compte en ligne n’est obligatoire.

| Avant le platine | Bronze | Argent | Or | Jeux |
| ---: | ---: | ---: | ---: | --- |
| 24 | 13 | 6 | 5 | Puzzle, Morpion, Memory, Taupe |
| 30 | 16 | 9 | 5 | Snake, Slither.io, Ping pong, Pendu, Dino, Puissance 4 |
| 36 | 19 | 12 | 5 | Agar.io, Candy crush, Block blast, Sudoku, Échecs, 2048, Flappy bird, Tetris, Casse brique, Invasion, Clicker |
| 42 | 22 | 14 | 6 | Geometry dash, Traîneau de Noël, Survie aux zombies, Diep.io, Doodle Jump |
| 48 | 25 | 16 | 7 | Clash Royale, Karting, Tower defense, Fish, Gère ton village |

Les parcours courts commencent à 24 objectifs. Les jeux qui proposent plus de modes et de systèmes de progression vont jusqu’à 48. Les paliers récompensent plusieurs niveaux d’une même compétence. La moyenne du site est de 36,2 objectifs par platine.

Pour comparaison, six listes PlayStation sur TrueTrophies donnent 37,3 trophées avant le platine en moyenne. On enlève le platine et les extensions des listes de [Stray](https://www.truetrophies.com/game/Stray-PS4/trophies) (24), [Minecraft Legends](https://www.truetrophies.com/game/Minecraft-Legends-PS4/trophies) (30), [Rocket League](https://www.truetrophies.com/game/rocket-league/trophies) (35), [Astro’s Playroom](https://www.truetrophies.com/game/ASTROs-PLAYROOM/trophies) (42), [Astro Bot](https://www.truetrophies.com/game/ASTRO-BOT/trophies) (43) et [Spider-Man](https://www.truetrophies.com/game/SpiderMan/trophies) (50). Cet échantillon ne représente pas tout le catalogue PlayStation.

 Les anciens platines sont conservés. Les défis peuvent être réalisés au cours de plusieurs parties. Le temps correspond au temps passé dans le jeu visible, menus compris.

Les objectifs sont décrits dans [trophees.js](jeux/commun/trophees.js). Les quatre conditions propres au jeu sont dans `defis` près de `MathV7.register` dans son script. Garde leur ordre pour préserver les acquis. Les données restent dans les sauvegardes de progression existantes.

## Quel fichier modifier ?

| Je veux modifier… | Où aller |
| --- | --- |
| Les règles, les niveaux ou les personnages d’un jeu | [jeux/](jeux/) contient les 31 jeux hébergés ici. Ouvre le dossier du jeu puis son fichier JavaScript. |
| Le nom, la catégorie ou le lien d’un jeu | [jeux.js](jeux.js) contient le catalogue de départ. Le champ `dossier` indique où trouver le jeu. |
| Les objectifs et les commandes dans « Comment jouer ? » | [accueil-jeux.js](accueil-jeux.js) associe chaque guide au nom du dossier du jeu. |
| Les boutons et les fenêtres de l’accueil | [index.html](index.html) |
| Les couleurs, les tailles et la grille sur téléphone | [style.css](style.css) |
| La recherche, les favoris, le tri ou le lancement des jeux | [script.js](script.js) |
| Les dessins des jeux | [interface.js](interface.js) |
| Les paysages, les motifs des skins et les collections de jeu | [univers.js](jeux/commun/univers.js) |
| Les dates et les couleurs des saisons | [calendrier.js](jeux/commun/calendrier.js) est partagé par le site et les jeux. |
| Les fêtes et les décorations flottantes | [saisons.js](saisons.js) |
| Les commandes réservées à l’admin | [administration.js](administration.js) |
| Le compte joueur et la connexion | [compte.js](compte.js) utilise le même compte Supabase que le reste du site. |
| Le nombre de trophées par jeu | [paliers.js](jeux/commun/paliers.js) décrit les seuils. Les mesures correspondantes se trouvent dans `mesures` dans chaque jeu. |
| Les profils, les archives et les imports | [profils.js](profils.js) et [joueurs.js](joueurs.js) |
| Les résultats, le tournoi et les nouveautés | [carnet.js](carnet.js) |
| Le pavé tactile, la manette et le son | [confort.js](jeux/commun/confort.js) |
| Le mode hors ligne | [hors-ligne.js](hors-ligne.js). Relancer `python catalogue_local.py` après toute modification des jeux. |
| Les objectifs de chaque jeu | [trophees.js](jeux/commun/trophees.js) définit les seuils de bronze, argent, or et platine. |
| La progression affichée par le site | [progression.js](progression.js) |
| Le menu Options et son aide | [jeux/commun/outils.js](jeux/commun/outils.js) |
| Les skins et les records dans les jeux | [jeux/commun/progression.js](jeux/commun/progression.js) et [themes.css](jeux/commun/themes.css) |
| L’installation du site et le cache | [manifest.json](manifest.json) et [sw.js](sw.js) |

Par exemple, pour modifier Snake, ouvre [ses règles](jeux/snake/jeu.js), [son écran](jeux/snake/index.html) ou [son apparence](jeux/snake/jeu.css). Une modification dans [commun](jeux/commun/) peut toucher les 31 jeux.

Les scripts [initial](supabase-initial.sql), [v5](supabase-v5.sql) et [v71](supabase-v71.sql) concernent la base Supabase. Modifier ces fichiers sur GitHub ne change pas automatiquement la base en ligne.

## Tester sur ton ordinateur

Depuis la racine du dépôt, lance `python -m http.server 8000` puis ouvre [le site local](http://localhost:8000/). Dans la recherche, tape le nom du jeu et appuie sur Entrée quand il reste un seul résultat.

Pour les tests automatiques, installe Playwright avec `python -m pip install playwright` puis `python -m playwright install chromium`.

| Commande | Vérification |
| --- | --- |
| `python test_correctifs.py` | Compte simulé, trophées, sélection des tours, dessin du Pendu, Slither, tailles des plateaux et menus |
| `python test_nouveautes.py` | Profils, archives, tournoi, duels, défi 2048, missions et événements |
| `RAPPORT=controles.json CAPTURES=../captures python test_jeux.py` | Régénération des résultats administrateur et des captures sur trois tailles |
| `node test_trophees.cjs` | Seuils et conditions du platine pour les 31 jeux, conservation des anciens platines (Node 20 ou plus récent) |
| `python test_menus.py` | Position des boutons tactiles et contenu des menus en été |
| `python test_saisons.py` | Calendrier, skins disponibles, parcours, collections et circuit enregistré |
| `python test_accueil.py` | Lancement des 31 jeux, filtrage des skins par saison, aide, chargement, retour et nouvelle tentative après une erreur |
| `python test_portail.py` | Accueil, recherche, favoris et affichage à quatre largeurs |
| `python test_jeux.py` | Ouverture, menu Options et skins des jeux locaux |
| `python test_parties.py` | Parties ciblées et droits admin simulés |
