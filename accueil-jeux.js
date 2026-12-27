const guidesJeux = {
  "2048": ["Fusionne les tuiles de même valeur pour atteindre 2048.", "Glisse ou utilise les flèches. Garde ta plus grande tuile dans un coin."],
  agario: ["Absorbe les petites cellules et évite les plus grosses.", "Choisis ta couleur puis guide ta cellule vers les groupes de nourriture."],
  snake: ["Mange les fruits sans heurter ton corps ni les obstacles.", "Glisse ou utilise les flèches. Pour débuter, essaie les bords traversables."],
  slitherio: ["Fais grandir ton serpent en récoltant les points lumineux.", "Guide sa tête entre les autres serpents. Garde de la place pour faire demi-tour."],
  "candy-crush": ["Aligne au moins trois fruits identiques.", "Échange deux fruits voisins. Joue en bas du plateau pour provoquer des réactions en chaîne."],
  "block-blast": ["Remplis des lignes et des colonnes pour les effacer.", "Place les formes sur la grille. Prévois une place pour la plus grande avant de poser les autres."],
  "geometry-dash": ["Atteins la fin du parcours sans toucher les obstacles.", "Saute juste avant les pointes. Repère les passages difficiles grâce à ton pourcentage de progression."],
  sudoku: ["Complète la grille avec les chiffres de 1 à 9.", "Chaque chiffre apparaît une fois par ligne, colonne et carré de neuf cases. Commence par les zones presque pleines."],
  echecs: ["Mets le roi adverse échec et mat.", "Sélectionne une pièce puis sa destination. Au début, développe tes cavaliers et protège ton roi."],
  "clash-royal": ["Défends tes tours et fais tomber celles de ton adversaire.", "Choisis une carte puis son emplacement. Garde des ressources pour contrer la prochaine attaque."],
  "flappy-birth": ["Passe entre les obstacles sans toucher leurs bords.", "Touche l’écran ou appuie sur Espace pour remonter. Vise le centre de chaque ouverture."],
  puzzle: ["Recompose chaque photo en échangeant les pièces.", "Repère les bords et les lignes du paysage. Un indice est disponible dans Personnaliser."],
  tetris: ["Empile les pièces pour former des lignes complètes.", "Tourne les pièces avant de les poser. Garde une colonne libre pour les barres longues."],
  morpion: ["Aligne trois symboles avant ton adversaire.", "Touche une case ou utilise les flèches puis Entrée sur la grille. Le centre ouvre quatre lignes."],
  "ping-pong": ["Marque sept points avant ton adversaire.", "Déplace ta raquette pour renvoyer la balle. Reviens au centre après chaque frappe."],
  memory: ["Retrouve toutes les paires en retournant deux cartes à la fois.", "Prends tes repères avant de jouer. Le chrono démarre à la première carte."],
  "casse-brique": ["Détruis les briques sans laisser tomber la balle.", "Clique ou appuie sur Espace pour lancer. Déplace la raquette au doigt, à la souris ou avec les flèches."],
  invasion: ["Élimine les envahisseurs en évitant leurs tirs.", "Maintiens le doigt ou la souris pour tirer en te déplaçant. Au clavier, utilise les flèches et Espace."],
  taupe: ["Touche le plus de taupes possible avant la fin du chrono.", "Garde les yeux au centre du terrain pour repérer les apparitions sur les côtés."],
  pendu: ["Devine le mot avant de manquer d’essais.", "Choisis une lettre à la fois. Commence par les voyelles pour révéler la forme du mot."],
  clickers: ["Accumule des gemmes et améliore ta production.", "Touche la gemme puis investis tes gains dans les améliorations de clic ou de production automatique."],
  dino: ["Survis le plus longtemps possible sur la piste.", "Saute avant les obstacles. Attends que le dinosaure retombe avant le saut suivant."],
  "puissance-4": ["Aligne quatre jetons à l’horizontale, à la verticale ou en diagonale.", "Touche une colonne ou tape un chiffre de 1 à 7 pour lâcher ton jeton. Surveille les diagonales avant chaque coup."],
  "traineau-du-pere-noel": ["Pilote le traîneau sur la neige et évite les obstacles.", "Regarde loin devant toi pour préparer les changements de direction et les sauts."],
  "jeu-de-voiture": ["Choisis ton kart et découvre les circuits du garage.", "Tourne avec les flèches gauche et droite. Freine avec la flèche du bas avant les virages serrés."],
  "survit-au-zombit": ["Résiste aux vagues de zombies.", "Le tir est automatique. Reste en mouvement et évite de te retrouver coincé dans un angle."],
  "tower-defence": ["Empêche les ennemis de traverser tes défenses.", "Place tes tours près des virages pour garder les ennemis à portée plus longtemps."],
  fish: ["Découvre les poissons de chaque lieu de pêche.", "Lance ta ligne, attends la touche puis ferre et ramène ta prise."],
  "gere-ton-village": ["Développe ton village et accueille de nouveaux habitants.", "Sélectionne un terrain pour construire. Vérifie le coût avant de dépenser tes dernières pièces."],
  diepio: ["Détruis des formes et améliore ton véhicule.", "Vise les cibles proches en te déplaçant. Évite de rester immobile pendant les tirs."],
  doodle: ["Monte de plateforme en plateforme pour battre ton record.", "Dirige tes sauts vers les appuis les plus proches. Prépare le prochain saut pendant la montée."],
};

function accueilJeu(game) {
  const guide = guidesJeux[dossierJeu(game.url)];
  if (!guide) return lancerJeu(game);
  const menu = $("gameHome");
  const art = iconeJeu(game);
  menu.style.setProperty("--ton", art.style.getPropertyValue("--ink"));
  $("homeArt").replaceChildren(art);
  $("homeTitle").textContent = game.name;
  $("homeGoal").textContent = guide[0];
  $("homeTip").textContent = guide[1];
  $("homeTip").parentElement.open = false;
  $("homeStart").onclick = () => {
    menu.close();
    lancerJeu(game);
  };
  menu.showModal();
}
