const guidesJeux = {
  "restaurant": ["Sers le nombre de clients demandé avant la fermeture.", "Regarde la commande au-dessus de la table. Sur mobile, touche le plat puis la table verte. Au clavier, déplace-toi avec ZQSD ou les flèches et appuie sur Espace devant le poste puis devant la table. À midi, deux tables et une aide arrivent. Le soir, prépare aussi des tacos et des glaces. Sers trois clients de suite en moins de 8 secondes chacun pour gagner 3 secondes. En solo, dépense 15 pourboires en fin de service pour accélérer la cuisson ou les déplacements."],
  "evasion": ["Mémorise les codes pour ouvrir les portes ensemble.", "Observe la suite puis clique ou touche les symboles dans le même ordre. Chacun peut jouer."],
  "robots": ["Survis dans l’arène et touche les autres robots.", "Déplace-toi et tire avec ZQSD, les flèches ou en glissant sur le terrain."],
  "parkour": ["Arrive en tête du parcours.", "Q et D ou les flèches changent de voie. Espace ou Z pour sauter. Sur mobile, touche la voie pour y sauter."],
  "regate": ["Franchis la ligne en premier.", "Change de voie avec Q et D, les flèches ou en touchant la piste. Évite les obstacles et prends les accélérateurs."],
  "basket": ["Réussis cinq tirs dans le panier mobile.", "Attrape le ballon en bas, glisse vers le panier et relâche au centre du cercle."],
  "badminton": ["Fais tomber le volant dans le camp adverse.", "ZQSD ou flèches pour bouger. Appuie sur Espace quand le cercle jaune apparaît. Sur écran tactile, glisse pour bouger et touche pour frapper."],
  "flechettes": ["Choisis neuf tirs ou un objectif de 301 ou 501 points.", "Prends la fléchette en bas. Glisse vers la cible et relâche sur la zone visée. Le centre vaut 50 points. En 301 ou 501, atteins le total exact. Si tu dépasses, le tir ne compte pas. Après 60 tours, le plus proche gagne."],
  "air-hockey": ["Envoie le palet dans le but adverse.", "Déplace ton palet avec ZQSD, les flèches ou le doigt. Tu peux aussi le faire glisser avec la souris."],
  "bowling": ["Marque le plus de points en dix manches.", "Prends la boule en bas de la piste. Glisse à gauche ou à droite pour la placer. Glisse vers les quilles puis relâche pour lancer. Plus tu glisses loin, plus le tir est fort. Un strike ajoute les points des deux lancers suivants. Un spare ajoute ceux du lancer suivant."],
  "billard": [
    "Rentre tes sept billes, puis la noire.",
    "Choisis un effet avant de viser. Le premier joueur a les pleines, le second les rayées. Glisse depuis la blanche vers ta cible. Plus tu glisses loin, plus tu tires fort. Relâche pour tirer. Reviens sur la blanche pour annuler."
  ],
  "mini-golf": [
    "Mets la balle dans le trou en dix coups maximum par piste.",
    "Glisse depuis la balle et relâche pour tirer. La distance du geste règle la force. Vise l’entrée du tunnel ou un portail. Les sapins ralentissent, l’eau te renvoie au départ. 50 pistes. Le sable freine, la glace glisse et les flèches jaunes accélèrent la balle. Attends que les barrières se déplacent. Pour annuler, reviens sur la balle avant de relâcher."
  ],
  "mini-foot": [
    "Marque trois buts. Les bleus vont à droite, les rouges à gauche.",
    "Choisis un effet puis glisse depuis un de tes sept pions vers la cible. Glisse plus loin pour tirer plus fort. Relâche pour jouer. Si un coéquipier reçoit le ballon, fais-le tirer avec le pion entouré en jaune. Sinon, ton adversaire joue. Pour essayer les tirs au but, clique sur Match."
  ],
  "flotte": [
    "Coule les trois bateaux adverses.",
    "Sélectionne un bateau puis touche une case libre. Tourner change son sens. Au hasard replace les trois bateaux. Appuie sur Prêt. Touche ensuite la grille adverse. Si tu touches un bateau, rejoue."
  ],
  "dames": [
    "Prends tous les pions ou bloque ton adversaire.",
    "Touche ton pion puis une diagonale libre vers l’avant. Saute par-dessus un adversaire pour le prendre. Les prises sont obligatoires. Continue avec le même pion si possible. Une dame peut reculer."
  ],
  "croquis": [
    "Dessine le mot et fais-le deviner.",
    "Maintiens le doigt ou le clic et glisse pour tracer. Effacer vide la feuille. À deux sur un écran, appuie sur Faire deviner puis passe l’appareil. Choisis une réponse avant la fin du temps."
  ],
  "cache-cache": [
    "Le premier joueur cherche. Les autres doivent rester cachés.",
    "Touche le sol ou maintiens et glisse pour courir. Cache-toi derrière les murs. Le chercheur part après trois secondes et doit toucher tout le monde en une minute."
  ],
  "blindes": [
    "Sois le dernier char en jeu.",
    "Touche une cible pour avancer et tirer. Maintiens et déplace le doigt ou la souris pour suivre un adversaire. Les murs bloquent les tirs."
  ],
  "obstacles": [
    "Franchis la ligne en premier.",
    "Touche la voie voulue. Tu avances tout seul. Prends les accélérateurs jaunes et évite les obstacles rouges."
  ],
  "2048": [
    "Réunis les nombres identiques pour obtenir 2048.",
    "Glisse sur la grille ou utilise ZQSD ou les flèches. Toutes les tuiles bougent ensemble. Deux tuiles identiques qui se touchent fusionnent. ZQSD et WASD fonctionnent aussi. Ctrl ou Cmd et Z annulent le dernier coup."
  ],
  "agario": [
    "Mange les petites cellules et évite les plus grosses.",
    "Dirige ta cellule avec ZQSD, les flèches ou la souris. Espace la divise. W éjecte de la masse."
  ],
  "snake": [
    "Mange des fruits sans heurter ta queue.",
    "Glisse dans la direction à prendre ou utilise ZQSD ou les flèches. Tu ne peux pas faire demi-tour sur place."
  ],
  "slitherio": [
    "Grandis sans toucher un autre serpent avec ta tête.",
    "Dirige-toi avec ZQSD, les flèches ou la souris. Maintiens Maj pour accélérer et relâche pour retrouver ta vitesse normale."
  ],
  "candy-crush": [
    "Aligne trois fruits identiques ou plus.",
    "Échange deux fruits qui se touchent horizontalement ou verticalement. Le déplacement doit créer un alignement."
  ],
  "block-blast": [
    "Remplis des lignes ou des colonnes pour les effacer.",
    "Maintiens une pièce, glisse-la sur des cases libres et relâche. Garde assez de place pour les pièces suivantes."
  ],
  "geometry-dash": [
    "Rejoins l’arrivée sans toucher les obstacles.",
    "Touche l’écran, appuie sur Espace, W ou la flèche du haut pour sauter. Le personnage avance seul."
  ],
  "sudoku": [
    "Remplis la grille avec les chiffres de 1 à 9.",
    "Choisis une case vide puis un chiffre. Chaque chiffre doit apparaître une seule fois par ligne, colonne et carré de trois cases sur trois. Au clavier, déplace-toi avec les flèches. Tape un chiffre de 1 à 9. Efface avec 0, Suppr ou Retour arrière."
  ],
  "echecs": [
    "Bloque le roi adverse pour gagner.",
    "Choisis une pièce puis sa case de destination. Touche une pièce adverse accessible pour la prendre. Si ton roi est en échec, protège-le avant tout autre coup. Au clavier, déplace-toi avec les flèches et confirme avec Entrée ou Espace."
  ],
  "clash-royal": [
    "Détruis les tours adverses et protège les tiennes.",
    "Choisis une carte puis touche une zone autorisée du terrain. Attends d’avoir assez d’élixir avant de jouer la carte suivante."
  ],
  "flappy-birth": [
    "Passe entre les obstacles.",
    "Touche l’écran ou appuie sur Espace pour remonter. Laisse retomber le personnage entre deux appuis. La flèche du haut fonctionne aussi. Après une défaite, appuie sur Espace pour rejouer."
  ],
  "puzzle": [
    "Remets l’image dans le bon ordre.",
    "Touche une pièce, puis une autre pour les échanger. Commence par les coins et les bords."
  ],
  "tetris": [
    "Complète des lignes sans atteindre le haut.",
    "Q et D pour bouger, Z pour tourner et S pour descendre. Les flèches fonctionnent aussi. Espace pose la pièce immédiatement."
  ],
  "morpion": [
    "Aligne trois symboles.",
    "Touche une case vide ou déplace le curseur avec les flèches et confirme avec Entrée. Les lignes, colonnes et diagonales comptent."
  ],
  "ping-pong": [
    "Atteins le score choisi avant ton adversaire.",
    "Déplace ta raquette avec Z et S, les flèches, la souris ou le doigt. À deux, posez un doigt chacun sur votre moitié. Au clavier, utilise Z ou W et S à gauche, les flèches à droite."
  ],
  "memory": [
    "Retrouve les cartes identiques.",
    "Touche deux cartes pour les retourner. Une paire reste visible. Mémorise la place des autres cartes."
  ],
  "casse-brique": [
    "Détruis les briques sans perdre la balle.",
    "Clique ou appuie sur Espace pour lancer la balle. Déplace la raquette avec le doigt, la souris ou les flèches gauche et droite."
  ],
  "invasion": [
    "Détruis les envahisseurs et évite leurs tirs.",
    "Maintiens le clic ou le doigt pour tirer. Au clavier, déplace-toi avec Q et D ou les flèches et tire avec Espace."
  ],
  "taupe": [
    "Touche un maximum de taupes avant la fin.",
    "Clique ou pose le doigt sur une taupe dès qu’elle sort du trou. Vise la suivante dès qu’elle disparaît."
  ],
  "pendu": [
    "Trouve le mot avant de manquer d’essais.",
    "Touche une lettre ou tape-la au clavier. Une lettre absente te fait perdre un essai."
  ],
  "clickers": [
    "Gagne des gemmes et améliore ta production.",
    "Clique ou touche la gemme plusieurs fois. Sélectionne une amélioration quand tu as assez de gemmes pour l’acheter."
  ],
  "dino": [
    "Va le plus loin possible sans tomber.",
    "Espace ou flèche du haut pour sauter. Appuie sur P pour mettre en pause ou reprendre."
  ],
  "puissance-4": [
    "Aligne quatre jetons.",
    "Touche une colonne ou tape son numéro de 1 à 7. Le jeton tombe sur la première place libre. Les diagonales comptent aussi."
  ],
  "traineau-du-pere-noel": [
    "Évite les obstacles en traîneau.",
    "Tourne avec les flèches gauche et droite ou Q et D. Saute avec Espace, la flèche du haut ou Z."
  ],
  "jeu-de-voiture": [
    "Finis la course devant tes adversaires.",
    "Choisis un kart et un circuit. À grande vitesse, tourne plus de deux secondes puis redresse pour un super turbo. Tourne avec les flèches gauche et droite ou Q et D. Freine avec bas ou S. Espace utilise ton bonus."
  ],
  "survit-au-zombit": [
    "Survis aux vagues de zombies.",
    "Déplace-toi avec les flèches, ZQSD ou WASD. Le tir est automatique. Espace permet une esquive. Appuie sur E pour utiliser le pouvoir spécial."
  ],
  "tower-defence": [
    "Empêche les ennemis d’atteindre la base.",
    "Choisis une tour et touche un emplacement libre. Les tours tirent seules. Place-les près des virages pour couvrir plus de chemin."
  ],
  "fish": [
    "Attrape le poisson avant qu’il s’échappe.",
    "Maintiens le clic, le doigt ou Espace et relâche pour lancer. À 2 m la prise est plus facile. À 12 m tu as plus de chances de trouver un poisson rare. Attends que ça morde. Appuie pour ferrer puis ramène le poisson en surveillant la tension."
  ],
  "gere-ton-village": [
    "Fais pousser tes cultures et agrandis le village.",
    "Sélectionne une graine et touche une parcelle vide. Arrose la plantation puis récolte quand elle est prête."
  ],
  "diepio": [
    "Détruis les formes et améliore ton char.",
    "Bouge avec ZQSD ou les flèches, vise avec la souris et active le tir automatique avec E. Les chiffres améliorent les capacités. P met en pause."
  ],
  "doodle": [
    "Monte de plateforme en plateforme.",
    "Les sauts sont automatiques. Utilise les flèches gauche et droite pour te diriger. P met le jeu en pause. Q et D déplacent aussi ton personnage. Espace ou clic pour tirer. Échap pour la pause."
  ]
};
