const guidesJeux = {
  "2048": ["Fusionne les tuiles de même valeur pour atteindre 2048.", "Glisse le doigt ou utilise les flèches."],
  agario: ["Absorbe les petites cellules et évite les plus grosses.", "Dirige ta cellule à la souris. Espace la divise en deux."],
  snake: ["Mange les fruits sans heurter ton corps ni les obstacles.", "Glisse le doigt ou utilise les flèches pour tourner."],
  slitherio: ["Fais grandir ton serpent en récoltant les points lumineux.", "Dirige le serpent à la souris. Maintiens Maj pour accélérer."],
  "candy-crush": ["Aligne au moins trois fruits identiques.", "Échange deux fruits voisins."],
  "block-blast": ["Remplis des lignes et des colonnes pour les effacer.", "Fais glisser les formes sur la grille."],
  "geometry-dash": ["Atteins la fin du parcours sans toucher les obstacles.", "Appuie sur Espace ou sur la flèche du haut pour sauter."],
  sudoku: ["Complète la grille avec les chiffres de 1 à 9.", "Chaque chiffre apparaît une fois par ligne, par colonne et par carré de neuf cases."],
  echecs: ["Mets le roi adverse échec et mat.", "Sélectionne une pièce puis sa destination."],
  "clash-royal": ["Défends tes tours et fais tomber celles de ton adversaire.", "Choisis une carte puis son emplacement."],
  "flappy-birth": ["Passe entre les obstacles sans toucher leurs bords.", "Touche l’écran ou appuie sur Espace pour remonter."],
  puzzle: ["Recompose chaque photo en échangeant les pièces.", "Échange deux pièces. Pour un indice, ouvre Personnaliser."],
  tetris: ["Empile les pièces pour former des lignes complètes.", "Utilise les flèches pour déplacer la pièce, la flèche du haut pour la tourner et Espace pour la faire tomber."],
  morpion: ["Aligne trois symboles avant ton adversaire.", "Touche une case ou utilise les flèches puis Entrée."],
  "ping-pong": ["Marque sept points avant ton adversaire.", "Déplace la raquette avec la souris ou le doigt."],
  memory: ["Retrouve toutes les paires en retournant deux cartes à la fois.", "Le chrono démarre à la première carte retournée."],
  "casse-brique": ["Détruis les briques sans laisser tomber la balle.", "Clique ou appuie sur Espace pour lancer. Déplace la raquette au doigt, à la souris ou avec les flèches."],
  invasion: ["Élimine les envahisseurs en évitant leurs tirs.", "Maintiens le clic ou le doigt pour tirer. Au clavier, utilise les flèches et Espace."],
  taupe: ["Touche le plus de taupes possible avant la fin du chrono.", "Clique ou touche une taupe pour la frapper."],
  pendu: ["Devine le mot avant de manquer d’essais.", "Clique sur une lettre ou tape-la au clavier."],
  clickers: ["Accumule des gemmes et améliore ta production.", "Touche la gemme pour gagner des gemmes. Utilise-les pour acheter des améliorations."],
  dino: ["Survis le plus longtemps possible sur la piste.", "Appuie sur Espace ou sur la flèche du haut pour sauter."],
  "puissance-4": ["Aligne quatre jetons à l’horizontale, à la verticale ou en diagonale.", "Touche une colonne ou tape un chiffre de 1 à 7."],
  "traineau-du-pere-noel": ["Pilote le traîneau sur la neige et évite les obstacles.", "Utilise les flèches gauche et droite pour tourner et Espace pour sauter."],
  "jeu-de-voiture": ["Choisis ton kart et découvre les circuits du garage.", "Tourne avec les flèches gauche et droite. Freine avec la flèche du bas."],
  "survit-au-zombit": ["Résiste aux vagues de zombies.", "Déplace-toi avec les flèches. Le tir est automatique."],
  "tower-defence": ["Empêche les ennemis de traverser tes défenses.", "Sélectionne une tour et place-la sur le terrain."],
  fish: ["Découvre les poissons de chaque lieu de pêche.", "Lance ta ligne, ferre quand le poisson mord puis ramène ta prise."],
  "gere-ton-village": ["Développe ton village et accueille de nouveaux habitants.", "Sélectionne un terrain pour construire."],
  diepio: ["Détruis des formes et améliore ton véhicule.", "Déplace-toi avec les flèches et vise avec la souris."],
  doodle: ["Monte de plateforme en plateforme pour battre ton record.", "Utilise les flèches gauche et droite pour te diriger."],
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
