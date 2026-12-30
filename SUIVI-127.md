# Améliorations du site

Le catalogue reste à 51 jeux. Aucun nouveau tournoi.

- [x] Chat entre amis, recherche, blocage et modération par le propriétaire
- [x] Invitations, présence, équipes, revanche et messages rapides
- [x] Missions, pièces, niveau, connexion, boutique et historique
- [x] Salons en direct, expulsion, suspension, cadeaux, événements et erreurs
- [x] Transitions, victoires, bilan et commandes mobiles
- [x] Football, billard, mini-golf, bowling et bataille navale
- [x] Restaurant, village, karting et pêche
- [x] Tests du site et des jeux

Les missions de trophées, le niveau et les pièces de jeu existants sont conservés. Le bonus de connexion et les cadeaux de skins sont liés au compte. Les achats de couleurs et l’historique des records restent sur cet appareil.

Le chat est réservé aux amis acceptés. Les joueurs sont prévenus de la consultation par le propriétaire. Chaque ouverture du journal est enregistrée. Les messages sont visibles 30 jours et purgés au prochain envoi. Retirer un ami supprime le fil.

Les suspensions bloquent les nouvelles connexions. Les sessions déjà ouvertes peuvent rester actives jusqu’à expiration. L’expulsion ferme le salon si elle concerne l’hôte et remet les autres au salon si un participant est exclu.

Le mode tirs au but se joue en solo ou à deux sur le même écran. Les salons gardent le football classique. Les équipes utilisent un code pour 4 joueurs.

## Jeux

- [x] Football · gardiens, effets et tirs au but. Premier à trois buts.
- [x] Billard · rotation de la blanche et séparation des billes après une collision.
- [x] Mini-golf · 24 pistes dont 4 avec des barrières mobiles.
- [x] Bowling · lancer courbe et chute progressive des quilles.
- [x] Restaurant · renfort au deuxième service, passage de 6 à 8 tables, tacos et glaces le soir.
- [x] Village · moutons, bergerie, atelier, laine, tissu, commandes et vent qui accélère le moulin.
- [x] Bataille navale · missiles et repères pour les bateaux coulés.
- [x] Karting · Le port, Les dunes et super turbo après un long dérapage.
- [x] Pêche · trois profondeurs, rareté influencée par la pluie, deux poissons légendaires supplémentaires.

## Contrôles effectués

- [x] 50 jeux hébergés dans Chromium, largeurs de bureau, portrait et paysage. [Tests du catalogue](https://github.com/ar-jean-rey/ar-jean-rey/actions/runs/52739026264)
- [x] 35 modes simulés, trois onglets pour la reconnexion, le spectateur et la demande de revanche.
- [x] Chat sur petit écran avec comptes simulés. Recherche sans accents et messages affichés en texte brut.
- [x] Essais Supabase annulés après vérification. Accès refusé pour un tiers, lecture par un ami, contrôle du propriétaire, spectateur, exclusion et prime unique.

Ces tests ne couvrent pas le jeu externe Subway Surfers, le matériel mobile réel ni une suspension sur un vrai compte. Le journal d’erreurs regroupe les catégories par jeu et par date, sans le texte des exceptions.
