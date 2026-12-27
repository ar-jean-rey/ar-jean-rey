# Jeux de Jean Rey

[Jouer sur le site](https://ar-jean-rey.github.io/ar-jean-rey/) · [Trouver le code d’un jeu](jeux/README.md)

[100 idées classées par priorité](IDEES.md)

## Trophées

Chaque jeu propose quatre bronzes, trois argents et deux ors. Les neuf débloquent le platine. Les anciens platines sont conservés. Les défis peuvent être réalisés au cours de plusieurs parties. Le temps correspond au temps passé dans le jeu visible, menus compris.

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
| `node test_trophees.cjs` | Seuils et conditions du platine pour les 31 jeux, conservation des anciens platines (Node 20 ou plus récent) |
| `python test_menus.py` | Position des boutons tactiles et contenu des menus en été |
| `python test_saisons.py` | Calendrier, skins disponibles, parcours, collections et circuit enregistré |
| `python test_accueil.py` | Lancement des 31 jeux, filtrage des skins par saison, aide, chargement, retour et nouvelle tentative après une erreur |
| `python test_portail.py` | Accueil, recherche, favoris et affichage à quatre largeurs |
| `python test_jeux.py` | Ouverture, menu Options et skins des jeux locaux |
| `python test_parties.py` | Parties ciblées et droits admin simulés |
