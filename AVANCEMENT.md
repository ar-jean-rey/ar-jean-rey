# Suivi des 100 demandes

La version 87 couvre 66 demandes dans le périmètre indiqué et en traite 34 partiellement. « Disponible » décrit le code livré. Les tests ne couvrent pas toutes les combinaisons de parties et d’appareils.

Dans un jeu, ouvre le menu puis **Modes et skins** ou **Modes et thèmes** dans Memory. La partie **Confort** regroupe les commandes et les réglages. Sur le site, ouvre **Paramètres** pour trouver les profils, les résultats et le tournoi.

[Voir les tranches de trophées](README.md#trophées) ou [relire les demandes](IDEES.md).

| N° | Demande | État | Fonction et limites |
| --- | --- | --- | --- |
| 01 | Reprise après coupure | Partiel | Rouvrir le dernier jeu. La reprise exacte dépend de la sauvegarde native. |
| 02 | Profils locaux | Disponible | Profils distincts dans le navigateur. La connexion Supabase reste commune. |
| 03 | Mode hors ligne | Disponible | Téléchargement individuel dans les paramètres. Essai hors connexion avec 2048. |
| 04 | Commandes personnalisables | Partiel | Six commandes communes, avec préréglages et détection des doublons entre touches personnalisées. Les actions propres à certains jeux restent fixes. |
| 05 | Placement tactile | Disponible | Pavé tactile facultatif déplaçable avec deux positions et une taille réglable. |
| 06 | Objectif suivi | Partiel | Suivre depuis les trophées et consulter dans Confort. Certaines actions restent binaires. |
| 07 | Retour après interruption | Partiel | Pause facultative des boucles compatibles et reprise après trois secondes. Certains chronomètres continuent. |
| 08 | Son indépendant | Partiel | Volume des effets et de l’ambiance sur les sources compatibles. Les notifications ont un interrupteur. |
| 09 | Compatibilité manette | Partiel | Détection et navigation sur les menus compatibles. Une manette physique reste à tester. |
| 10 | Réglage des performances | Partiel | Trois résolutions au redémarrage des jeux 3D. L’aperçu en direct reste à ajouter. |
| 11 | Historique des sauvegardes | Disponible | Trois archives locales du profil avant ouverture ou sauvegarde manuelle. |
| 12 | Gestion des conflits | Partiel | Confirmation si les copies natives divergent, avec taille ou date selon l’opération. Pas de comparaison détaillée des parties. |
| 13 | Synchronisation automatique facultative | Partiel | Synchronisation facultative des trophées à la sortie et au retour du réseau. À valider avec un compte réel. |
| 14 | Transfert depuis le mode invité | Disponible | Choix des jeux à synchroniser avec le compte. |
| 15 | Récupération du compte | Partiel | Réinitialisation depuis la connexion. La livraison du courriel dépend du service Supabase. |
| 16 | Déconnexion sur appareil partagé | Disponible | Déconnexion et effacement du profil local après confirmation. |
| 17 | Export personnel | Disponible | Export et réimport des trophées, records, préférences du site et favoris. |
| 18 | Profil privé | Disponible | Pseudo et quatre avatars dessinés dans le navigateur. |
| 19 | État du stockage | Disponible | Volume estimé et retrait individuel du téléchargement sans effacer la progression. |
| 20 | Test de restauration | Disponible | Validation du fichier et liste des jeux avant confirmation. |
| 21 | Alternatives aux couleurs | Disponible | Symboles sur les jetons et numéros sur les fruits et blocs dans Confort. |
| 22 | Lecture du plateau | Partiel | Libellés et navigation de certaines grilles. Les coups possibles ne sont pas annoncés sur tous les plateaux. |
| 23 | Mouvements réduits | Disponible | Réduction des animations et des effets, suppression des secousses de caméra de la défense, du traîneau et de la survie. |
| 24 | Vision confortable | Partiel | Taille de texte réglable et indication de contraste. Vérification visuelle exhaustive à poursuivre. |
| 25 | Navigation clavier | Partiel | Navigation et retour au bouton du menu commun. Certains menus de jeu restent dépendants du pointeur. |
| 26 | Mode gaucher | Partiel | Le pavé commun change de côté. Les commandes natives varient selon le jeu. |
| 27 | Délai de réaction | Partiel | Entraînement isolé avec réduction de cadence. Les jeux basés sur le temps écoulé peuvent conserver leur vitesse et aucun classement d’entraînement n’est enregistré. |
| 28 | Diagnostic de chargement | Partiel | Messages réseau, fichier ou WebGL selon les symptômes. Seule la détection de fichier absent a fait l’objet d’une panne simulée. |
| 29 | Signalement contextualisé | Disponible | Jeu, version et dimensions dans le brouillon modifiable du signalement. |
| 30 | Tests de rotation | Partiel | Test de rotation avec le pavé activé pour chaque jeu. Les commandes natives ne sont pas toutes vérifiées en partie. |
| 31 | Frise des exploits | Disponible | Dates des nouveaux trophées. Les anciennes dates inconnues restent vides. |
| 32 | Collection personnelle | Disponible | Sélection de trois trophées dans la vitrine. |
| 33 | Bilan de partie | Partiel | Meilleure valeur de session, record antérieur et trophées à la fermeture. Certains jeux fournissent un total de profil. |
| 34 | Défis de précision | Disponible | Puzzle chronométré sans indice ni consultation de la photo. |
| 35 | Statistiques par mode | Partiel | Dix-neuf jeux séparent les modes. Les autres gardent une mesure commune. |
| 36 | Séries personnelles | Partiel | Série contre le robot du Morpion et record local. À étendre aux autres jeux compétitifs. |
| 37 | Défi croisé | Disponible | Défi de logique sur 2048, Sudoku et Échecs. |
| 38 | Carnet d’entraînement | Partiel | Dix derniers bilans par jeu. Pas de détection automatique des points de blocage. |
| 39 | Défis saisonniers facultatifs | Partiel | Souvenir saisonnier dans le carnet, sans effet sur le platine. Il dépend des dix derniers bilans. |
| 40 | Titres de profil | Disponible | Titres liés au défi logique et au premier platine. |
| 41 | Karting | Disponible | Temps intermédiaires en contre-la-montre. |
| 42 | Karting | Disponible | Trajectoire locale du meilleur tour rejouée sans collision. |
| 43 | Flappy Bird | Disponible | Couloir réglable dans les modes du jeu. |
| 44 | Dino | Disponible | Dernière tentative affichée comme repère sur la piste. |
| 45 | Doodle Jump | Partiel | Rebonds orientables. Les embranchements ne constituent pas encore des parcours complets. |
| 46 | Geometry Dash | Disponible | Choix du niveau, du départ et de la fin de la portion à répéter en pourcentage. |
| 47 | Traîneau | Disponible | Tournée à trois colis avec dépôts alternés à gauche et à droite. |
| 48 | Casse-brique | Disponible | Éditeur de briques dans le jeu avec conservation locale du dessin. |
| 49 | Invasion | Disponible | Trajectoire du boss modifiée en fonction des dégâts. |
| 50 | Taupe | Disponible | Reproduire une séquence de taupes. |
| 51 | Échecs | Disponible | Relecture et export local au format PGN. |
| 52 | Échecs | Disponible | Deux exercices de mat avec indication après le coup. |
| 53 | Sudoku | Disponible | Notes et nettoyage des candidats incompatibles. |
| 54 | 2048 | Disponible | Grille quotidienne commune et défi par numéro. |
| 55 | Memory | Disponible | Paires sonores avec les symboles visuels. |
| 56 | Pendu | Disponible | Familles de vocabulaire et définitions pour les nouvelles listes. |
| 57 | Puzzle | Disponible | Image locale temporaire découpée dans le navigateur. |
| 58 | Morpion | Disponible | Duel de neuf grilles avec contrainte sur le coup suivant. |
| 59 | Puissance 4 | Disponible | Relecture des trois derniers coups avec surlignage en vert de l’alignement décisif. |
| 60 | Tetris | Disponible | Sprint de 40 lignes avec chronos intermédiaires. |
| 61 | Tower Defense | Disponible | Cercle de portée et surlignage des cases du chemin à portée au survol. |
| 62 | Tower Defense | Disponible | Priorité au premier, au plus proche ou au plus résistant. |
| 63 | Citadelles | Disponible | Trois compositions avec coût moyen en élixir. |
| 64 | Citadelles | Disponible | Entraînement contre une défense fixe sans récompense de classement. |
| 65 | Fish | Disponible | Carnet par lac avec prises, poids maximal et plages de présence renforcée. |
| 66 | Gère ton village | Partiel | Calendrier et repères de réservation. Les commandes ne bloquent pas encore les récoltes réservées. |
| 67 | Survie aux zombies | Disponible | Protéger le camion pendant une minute contre les zombies. |
| 68 | Clicker | Disponible | Aperçu de la production et du délai de rentabilité. |
| 69 | Block Blast | Disponible | Surbrillance des lignes et colonnes avant de lâcher la pièce. |
| 70 | Candy Crush | Disponible | Chute diagonale alternée en option. |
| 71 | Snake | Disponible | Duel local facultatif au clavier. Le mode classique reste accessible. |
| 72 | Slither | Disponible | Slalom et bonus de longueur croissant pour les portes franchies en moins de huit secondes. |
| 73 | Agar | Disponible | Atelier de division avec cibles mobiles et progression isolée. |
| 74 | Diep | Disponible | Essai des évolutions dans une session séparée. |
| 75 | Ping-pong | Disponible | Match en trois manches et alternance du service. |
| 76 | Invitations privées | Partiel | Salons privés existants sur les jeux compatibles. Les invitations en ligne restent à tester avec deux comptes. |
| 77 | Revanche | Disponible | Revanche avec inversion des côtés dans les duels locaux. |
| 78 | Classement entre amis | Partiel | Comparaison manuelle de deux scores déclarés avec accord et contrôle du jeu et du mode. Pas de classement en ligne certifié. |
| 79 | Défi asynchrone | Disponible | Partager un numéro de grille 2048 et rejouer la même séquence. |
| 80 | Tournoi local | Disponible | Rencontres locales à élimination directe pour deux à seize pseudos. Validation manuelle du vainqueur. |
| 81 | Hiver | Disponible | Traces sur neige qui s’estompent pendant la course. |
| 82 | Printemps | Disponible | Nénuphars au printemps sur les bords du plan d’eau. |
| 83 | Été | Disponible | Pont mobile sur le circuit d’été. Le passage au centre du pont abaissé donne un raccourci. |
| 84 | Automne | Disponible | Couleur des arbres liée aux récoltes en automne. |
| 85 | Halloween | Partiel | Certaines tours éclairent le chemin de la carte d’Halloween. Éclairage stylisé, sans ombres dynamiques. |
| 86 | Noël | Disponible | Aurores dans le décor de Noël sans modifier les collisions. |
| 87 | Nouvel An | Disponible | Feu d’artifice en fin de course avec variante statique. |
| 88 | Pâques | Disponible | Œuf par jeu et album visible à Pâques. |
| 89 | Atelier de couleurs | Partiel | Couleur d’accent personnalisée et conseil de contraste. Pas encore de palette complète. |
| 90 | Aperçu de skin | Partiel | Échantillon animé du motif ou de la couleur. La représentation du personnage complet dépend du jeu. |
| 91 | Vue de contrôle | Disponible | Rapport daté des tests de menus et de rotation dans les outils administrateur. |
| 92 | Mode de test isolé | Disponible | Écritures temporaires des commandes administrateur autorisées, effacées à la fermeture. |
| 93 | Test des trophées | Partiel | Aperçu du texte des notifications depuis les outils administrateur, sans débloquer de trophée. |
| 94 | Éditeur de vagues | Disponible | Choix des ennemis, surlignage du trajet et estimation de la dernière apparition. |
| 95 | Simulateur de date | Partiel | Comparaison de la veille, du jour et du lendemain par nom de thème, avec aperçu manuel du menu. |
| 96 | Tests de sauvegardes anciennes | Disponible | Tests des deux anciennes générations de progression et des nouveaux seuils. |
| 97 | Contrôle des traductions | Partiel | Détection de quelques libellés anglais et des débordements horizontaux. Les textes tronqués localement restent à vérifier. |
| 98 | Comparaison visuelle | Disponible | Captures sur trois tailles et comparaison des zones modifiées. Les scènes animées demandent une vérification humaine. |
| 99 | Journal des changements | Partiel | Journal par jeu avec ouverture directe du jeu. Les sous-menus restent à ouvrir depuis le jeu. |
| 100 | Retour à une version stable | Partiel | Restauration de l’arborescence testée dans un index indépendant. Aucune restauration du site en production. |

## Vérification et retour arrière

Lance `python test_hors_ligne.py` pour ouvrir le portail et 2048 hors ligne dans un profil de navigateur temporaire. Pour les contrôles visuels, génère les captures avant et après modification avec la commande du [guide](README.md), puis exécute `python comparer_menus.py ../avant ../apres` avec Pillow. Les animations peuvent générer des différences attendues.

Le dernier état antérieur à cette version est [ffa76e7](https://github.com/ar-jean-rey/ar-jean-rey/commit/ffa76e7bd4a138f348f87ad1d2f7826769943e05). Vérifie son contenu avec `python tests/test_retour.py ffa76e7`. Crée une branche de correction depuis la version en ligne. Utilise `git revert --no-commit` avec le numéro du commit défectueux dans cette branche. Conserve les lecteurs du format de progression 3, les clés des profils et les archives, puis renouvelle le nom du cache dans sw.js. Ne lance aucune migration SQL pour ce retour du site statique.

Avant de fusionner la correction, lance les tests de progression, de profils et des menus avec des sauvegardes de démonstration. Contrôle les clés de stockage après rechargement. Un retour intégral au lecteur de la version 86 risquerait de perdre les nouveaux paliers. Aucun historique distant ne doit être réécrit.
