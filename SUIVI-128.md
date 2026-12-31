# Site 128

Suivi par fonctionnalité. Une case cochée indique une fonction présente dans le code. Les contrôles automatisés ne couvrent pas chaque combinaison de navigateur, compte et réseau. Le catalogue garde ses 51 entrées, dont une externe. Aucun nouveau jeu ni tournoi.

## Accueil et commandes

- [x] Icône du site et partage du lien
- [x] Jeu du jour et suggestions selon les catégories jouées
- [x] Tri par durée estimée, difficulté indicative et affluence
- [x] Durée ajustée avec les parties sur cet appareil
- [x] Priorité d’un favori au choix
- [x] Catalogue compact et trois tailles de texte
- [x] Réglage de la position horizontale, de la hauteur et de l’opacité des commandes tactiles
- [x] Option économie de batterie dans les jeux compatibles
- [x] Positions tactiles distinctes en portrait et paysage
- [ ] Mesure de l’autonomie et de la fluidité sur téléphones physiques

## Profil et progression

- [x] Recadrage, décalage et zoom de la photo
- [x] Bio publique courte et disponibilité
- [x] Vitrine de cinq trophées et partage sur la fiche publique
- [x] Suivi de trois objectifs par jeu
- [x] Meilleures séries de victoires
- [x] Défis du jour, de la semaine et du mois sur cet appareil
- [x] Primes par niveau et tous les dix niveaux
- [x] Boutique avec aperçu et historique local
- [x] Synchronisation des couleurs et skins achetés
- [x] Codes cadeaux à usage unique par compte et valables trente jours
- [x] Déconnexion des autres sessions
- [ ] Historique d’achats et progression des défis communs à tous les appareils
- [ ] Vérification côté serveur de toutes les dépenses et de tous les résultats
- [ ] Double authentification facultative avec procédure de récupération

## Amis, chat et parties

- [x] Demande d’amitié par pseudo unique ou code
- [x] Amis favoris, favoris en commun, trophées et derniers duels
- [x] Liste des joueurs bloqués et déblocage
- [x] Sourdine par conversation et disponibilité Ne pas déranger pour les invitations
- [x] Recherche dans les soixante derniers messages
- [x] Réponses avec citation, réactions, saisie en cours et lecture
- [x] Signalement par numéro de message
- [x] Filtrage simple et limite de fréquence
- [x] Discussion d’équipe avec actualisation manuelle et mention de la modération
- [x] Indication des joueurs prêts et votes dans la salle d’attente
- [x] Changement de jeu en conservant le code
- [x] Limite de participants réglable selon la capacité du jeu
- [x] Transfert du rôle d’hôte avant la partie et annulation de l’invitation
- [ ] Transfert de partie en cours quand l’hôte perd sa connexion
- [ ] File d’attente des spectateurs pour la prochaine manche
- [x] Invitations groupées par code dans le chat

## Classements et administration

- [x] Périodes de 7, 30 et 365 jours selon les données disponibles
- [x] Courbe des derniers rangs observés, meilleur rang et écart avec le précédent
- [x] Rapport des inscriptions et joueurs sur quatorze jours
- [x] Temps de chargement et sessions de moins de quinze secondes, première session enregistrée par jeu et par jour
- [x] Notes privées, avertissements et consultation par le destinataire
- [x] Création de codes cadeaux, journal de modération des équipes
- [ ] Reprise des anciennes statistiques indisponibles avant leur collecte
- [ ] Suivi des recours avec réponse au joueur

## Jeux

- [x] Mini-golf avec 50 pistes, sable, glace et accélérateurs
- [x] Football avec cinq placements et choix manuel en solo ou sur le même écran
- [x] Bowling en dix manches avec bonus des strikes et spares
- [x] Fléchettes avec choix 301 et 501 en solo et en local
- [x] Restaurant avec cuisson et vitesse améliorables grâce aux pourboires en solo
- [x] Karting avec dix circuits supplémentaires
- [x] Gère ton village avec pressoir, confiturerie et prix du jour
- [x] Memory avec quatre thèmes supplémentaires
- [x] Pendu avec trois nouvelles familles
- [x] 2048 en 3 × 3, 4 × 4 et 5 × 5
- [x] Sudoku avec trois difficultés pour les prochaines grilles
- [x] Échecs avec quatre choix de couleurs hors fêtes
- [ ] Classements séparés pour chaque taille de grille et variante
- [ ] Parcours manuel complet des cinquante pistes
- [ ] Tests sur iPhone et Android physiques

## Contrôles reproductibles

- Lancer les fichiers tests/*.cjs avec Node.
- Exécuter tests/salons.py et tests/navigation.py avec Chromium et Playwright.
- Sur une base de test à jour, exécuter tests/verification128.sql. Les comptes de test sont créés en transaction puis annulés.
- Les fenêtres de classement ne recréent pas les scores antérieurs au début des relevés.
