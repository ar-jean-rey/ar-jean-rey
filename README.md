# Jeux de Jean Rey

[Jouer sur le site](https://ar-jean-rey.github.io/ar-jean-rey/) · [Trouver le code d’un jeu](jeux/README.md)

[Suivre les 100 demandes](AVANCEMENT.md) ou [relire les idées](IDEES.md)

## Organisation

Les fichiers du portail sont regroupés dans [interface](portail/interface), [compte](portail/compte) et [admin](portail/admin). Chaque jeu garde son propre dossier sous [jeux](jeux). Les utilitaires partagés se trouvent dans [commun](jeux/commun). La [migration des profils](supabase/supabase-v110.sql) permet de changer un pseudo sans remplacer la photo.

## Accueil et assistance

La recherche, les favoris et les fiches sont accessibles sans compte. Morpion conserve les coups, les scores, la difficulté et le tour des parties locales. Les salons en ligne restent séparés. Le village utilise une vue 2D quand WebGL est indisponible.

**Mot de passe oublié** crée une demande dans **Administration → Mots de passe**. L’admin peut lancer la récupération ou classer une demande. Seul le joueur reçoit le lien de récupération et définit son mot de passe.

Déployer [la migration](supabase/supabase-v96.sql) puis [le service public de demande](supabase/functions/arcade-aide/index.ts). Pour les alertes, configurer le secret Supabase RESEND_API_KEY et, pour un domaine vérifié, ARCADE_FROM. L’expéditeur de test nécessite que le destinataire soit le propriétaire du compte Resend. Le destinataire est l’adresse vérifiée de l’admin. Le service ne renvoie aucune adresse au navigateur.

## Cadeaux et récupération

Dans **Administration → Profils → Cadeaux et compte**, choisis le jeu, le cadeau et un message facultatif. Vérifie le pseudo et l’identifiant avant de confirmer. Les thèmes s’appliquent à la récupération. Le joueur peut les changer ensuite. Les envois en attente peuvent être annulés. Le joueur retrouve sa boîte dans **Profil → Mes cadeaux**. Pour Clash Royale, il doit avoir créé son profil dans le jeu.

Le bouton de récupération demande un lien pour l’adresse vérifiée du compte. Le joueur choisit lui-même son mot de passe. Le service vérifie le jeton et le rôle admin avant tout envoi.

La migration [V95](supabase/supabase-v95.sql) définit les cadeaux. La [fonction de récupération](supabase/functions/arcade-reinitialiser/index.ts) est déployée séparément. Valider le catalogue avec `node tests/test_v95.cjs` et les transactions avec [test_v95.sql](tests/test_v95.sql).

## Mode libre et mot de passe

Dans **Administration**, clique sur **Tout débloquer**. Le mode libre donne accès aux trophées, aux équipements et aux ressources pour la session. Clique sur **Revenir à ma partie** ou recharge la page pour retrouver tes parties. Le classement utilise toujours la progression normale.

Dans **Profil**, utilise **Changer mon mot de passe** avec un compte en ligne. En cas d’oubli, utilise le lien de récupération sur l’écran de connexion.

## Entrée et classements

Chaque profil utilise un pseudo et une image importée. Une illustration suffit. Le profil local fonctionne sans compte. Connecte-toi pour retrouver ta progression sur plusieurs appareils. Le choix du profil est une étape de l’interface et ne protège pas les fichiers publics de GitHub Pages.

Dans **Menu → Classements**, choisis le type puis consulte les pseudos des comptes. Pour quitter les classements, coche **Profil privé** dans **Profil → Compte**, puis enregistre ton profil. Les résultats proviennent des sauvegardes des joueurs. Le temps inclut les menus du jeu. Les records conservent les maximums, y compris pour l’or. Les profils locaux restent privés.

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
| Les effets sonores | [sons.js](portail/interface/sons.js) |
| Les dessins des jeux | [interface.js](portail/interface/interface.js) |
| Les paysages, les motifs des skins et les collections de jeu | [univers.js](jeux/commun/univers.js) |
| Les dates et les couleurs des saisons | [calendrier.js](jeux/commun/calendrier.js) est partagé par le site et les jeux. |
| Les fêtes et les décorations flottantes | [saisons.js](portail/interface/saisons.js) |
| La gestion des jeux et les tests admin | [administration.js](portail/admin/administration.js) |
| Le compte joueur et la connexion | [compte.js](portail/compte/compte.js) utilise le même compte Supabase que le reste du site. |
| Le nombre de trophées par jeu | [paliers.js](jeux/commun/paliers.js) décrit les seuils. Les mesures correspondantes se trouvent dans `mesures` dans chaque jeu. |
| Le profil et la photo | [profils.js](profils.js) et [joueurs.js](portail/compte/joueurs.js) |
| Le pavé tactile, la manette et le son | [confort.js](jeux/commun/confort.js) |
| Les objectifs de chaque jeu | [trophees.js](jeux/commun/trophees.js) définit les seuils de bronze, argent, or et platine. |
| Les classements | [classements.js](portail/compte/classements.js) et [supabase-v93.sql](supabase/supabase-v93.sql). Lecture réservée aux comptes connectés. |
| La progression affichée par le site | [progression.js](portail/compte/progression.js) |
| Le menu Options et son aide | [jeux/commun/outils.js](jeux/commun/outils.js) |
| Les skins et les records dans les jeux | [jeux/commun/progression.js](jeux/commun/progression.js) et [themes.css](jeux/commun/themes.css) |
| L’installation du site et le cache | [manifest.json](manifest.json) et [sw.js](sw.js) |

Par exemple, pour modifier Snake, ouvre [ses règles](jeux/snake/jeu.js), [son écran](jeux/snake/index.html) ou [son apparence](jeux/snake/jeu.css). Une modification dans [commun](jeux/commun/) peut toucher les 31 jeux.

Les scripts [initial](supabase/supabase-initial.sql), [v5](supabase/supabase-v5.sql), [v71](supabase/supabase-v71.sql), [v88](supabase/supabase-v88.sql) et [v93](supabase/supabase-v93.sql) concernent la base Supabase. Modifier ces fichiers sur GitHub ne change pas automatiquement la base en ligne.

## Tester sur ton ordinateur

Depuis la racine du dépôt, lance `node tests/test_v88.cjs` pour les sauvegardes et `node tests/test_v89.cjs` pour le profil. Les tests et le comparateur de captures sont dans [tests](tests/).

Depuis la racine du dépôt, lance `python -m http.server 8000` puis ouvre [le site local](http://localhost:8000/). Dans la recherche, tape le nom du jeu et appuie sur Entrée quand il reste un seul résultat.

Pour les tests automatiques, installe Playwright avec `python -m pip install playwright` puis `python -m playwright install chromium`.

| Commande | Vérification |
| --- | --- |
| `python tests/test_correctifs.py` | Compte simulé, trophées, sélection des tours, dessin du Pendu, Slither, tailles des plateaux et menus |
| `python tests/test_nouveautes.py` | Menu, profils, duels et événements |
| `RAPPORT=controles.json CAPTURES=../captures python tests/test_jeux.py` | Régénération des résultats administrateur et des captures sur trois tailles |
| `node tests/test_v92.cjs` | Classements, participation et cohérence des seuils SQL |
| `node tests/test_trophees.cjs` | Seuils et conditions du platine pour les 31 jeux, conservation des anciens platines (Node 20 ou plus récent) |
| `python tests/test_menus.py` | Position des boutons tactiles et contenu des menus en été |
| `python tests/test_saisons.py` | Calendrier, skins disponibles, parcours, collections et circuit enregistré |
| `python tests/test_accueil.py` | Lancement des 31 jeux, filtrage des skins par saison, aide, chargement, retour et nouvelle tentative après une erreur |
| `python tests/test_portail.py` | Accueil, recherche, favoris et affichage à quatre largeurs |
| `python tests/test_jeux.py` | Ouverture, menu Options et skins des jeux locaux |
| `python tests/test_parties.py` | Parties ciblées et droits admin simulés |
