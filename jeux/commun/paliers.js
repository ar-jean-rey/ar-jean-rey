const paliersJeux = {
  veille: [["Fusibles", [1, 2, 3, 4, 5, 6, 7, 8, 9]], ["Pas", [5, 10, 20, 30, 50, 70, 100, 140, 200]], ["Évasions", [1, 2, 3, 4, 5, 6, 7, 8, 9]]],
  geode: [["Blocs extraits", [3, 10, 20, 35, 50, 80, 100, 130, 160]], ["Minerais", [1, 3, 5, 9, 12, 16, 20, 24, 30]], ["Profondeur", [2, 4, 6, 8, 12, 16, 20, 26, 32]]],
  brise: [["Éclats", [1, 3, 6, 9, 12, 16, 20, 24, 30]], ["Sauts", [2, 4, 8, 16, 24, 36, 48, 60, 72]], ["Phares", [1, 2, 3, 4, 5, 6, 7, 8, 9]]],
  2048: [
    ["Score", [100, 200, 400, 600, 800, 1200, 1600, 2400, 3600]],
    ["Coups", [10, 20, 30, 40, 50, 60, 70, 80, 90]],
    ["Somme des tuiles", [32, 64, 96, 128, 160, 192, 256, 384, 512]],
  ],
  agario: [
    ["Masse totale", [30, 60, 90, 120, 160, 220, 300, 400, 600]],
    ["Masse d’une cellule", [40, 55, 80, 110, 150, 190, 230, 280, 320]],
    ["Masse après division", [40, 55, 70, 90, 115, 145, 185, 220, 260]],
  ],
  "block-blast": [
    ["Points", [100, 150, 250, 300, 400, 500, 600, 750, 900]],
    ["Cases occupées", [8, 10, 14, 16, 18, 20, 22, 24, 26]],
    ["Points en combo", [120, 180, 260, 360, 460, 560, 660, 800, 950]],
  ],
  "candy-crush": [
    ["Points", [50, 100, 150, 300, 400, 500, 600, 750, 900]],
    ["Échanges", [2, 3, 5, 6, 8, 10, 12, 14, 16]],
    ["Score en cascade", [30, 60, 90, 120, 150, 200, 260, 320, 400]],
  ],
  "casse-brique": [
    ["Points", [80, 140, 200, 320, 450, 600, 800, 950, 1100]],
    ["Points avec plusieurs balles", [20, 40, 60, 80, 100, 150, 200, 250, 300]],
    [
      "Points avec deux vies ou plus",
      [50, 100, 150, 200, 260, 320, 400, 500, 600],
    ],
  ],
  "clash-royal": [
    ["Couronnes du classement", [30, 60, 90, 120, 160, 220, 280, 340, 400]],
    ["Combats finis", [2, 3, 4, 5, 6, 8, 10, 12, 15]],
    ["Victoires", [2, 3, 4, 5, 6, 7, 8, 9, 12]],
    ["Réserve d’or", [200, 300, 400, 500, 600, 800]],
    ["Niveau du profil", [3, 4, 5, 6, 7, 8]],
  ],
  clickers: [
    ["Gemmes", [50, 100, 200, 300, 500, 750, 1000, 2000, 5000]],
    ["Améliorations possédées", [2, 4, 6, 8, 10, 12, 15, 18, 20]],
    ["Gemmes par seconde", [1, 2, 4, 6, 10, 15, 20, 30, 50]],
  ],
  diepio: [
    ["Score", [150, 200, 300, 400, 600, 800, 1000, 1500, 2000]],
    ["Niveau", [3, 4, 6, 7, 8, 9, 10, 11, 12]],
    ["Éliminations totales", [1, 2, 3, 4, 5, 7, 9, 12, 15]],
    ["Pièces en réserve", [20, 40, 60, 80, 100, 150]],
  ],
  dino: [
    ["Distance", [75, 100, 200, 250, 350, 450, 600]],
    ["Obstacles apparus", [2, 4, 6, 8, 10, 12, 15]],
    ["Distance en double saut", [10, 30, 50, 80, 120, 180, 250]],
  ],
  doodle: [
    ["Altitude", [100, 150, 200, 300, 400, 500, 650, 850, 1000]],
    ["Rebonds", [2, 4, 6, 8, 10, 12, 15, 20, 25]],
    ["Étoiles en une partie", [2, 3, 4, 5, 6, 7, 8, 9, 10]],
    ["Rebonds cumulés", [20, 40, 60, 80, 100, 150]],
  ],
  echecs: [
    ["Demi-coups", [4, 8, 12, 16, 20, 24, 28, 32, 40]],
    ["Captures", [2, 4, 5, 6, 7, 8, 9, 11, 12]],
    ["Pièces prises en position d’échec", [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ],
  fish: [
    ["Expérience", [20, 40, 80, 100, 150, 200, 250, 350, 500]],
    ["Prises dans l’album", [2, 3, 4, 5, 7, 10, 15, 20, 30]],
    ["Série de prises", [1, 2, 3, 4, 5, 6, 7, 8, 9]],
    ["Missions terminées", [2, 3, 4, 5, 6, 7]],
    ["Espèces dans l’album", [2, 3, 4, 5, 7, 8]],
  ],
  "flappy-birth": [
    ["Tuyaux", [2, 3, 4, 6, 8, 10, 12, 16, 20]],
    ["Tuyaux en mode normal", [1, 2, 3, 4, 5, 6, 7, 8, 10]],
    ["Tuyaux de nuit", [1, 3, 4, 5, 6, 7, 8, 9, 10]],
  ],
  "geometry-dash": [
    ["Progression du parcours en %", [10, 20, 30, 40, 55, 65, 75, 85, 95]],
    ["Parcours en cristal en %", [10, 20, 30, 40, 50, 60, 70, 80, 90]],
    ["Parcours en orbe en %", [10, 20, 30, 40, 55, 65, 75, 85, 95]],
    ["Niveau terminé", [1, 2, 4, 5, 6, 7]],
  ],
  "gere-ton-village": [
    ["Récoltes", [2, 4, 8, 12, 16, 20, 30, 40, 50]],
    ["Cultures simultanées", [2, 4, 5, 6, 7, 8, 9, 10, 12]],
    ["Expérience", [20, 30, 50, 70, 90, 120, 150, 240, 300]],
    ["Pièces", [100, 150, 250, 400, 600, 1000]],
    ["Produits en réserve", [5, 10, 15, 20, 25, 30]],
  ],
  invasion: [
    ["Points", [80, 140, 200, 300, 400, 550, 750, 900, 1100]],
    ["Score avec deux vies", [30, 60, 90, 120, 160, 200, 250, 300, 400]],
    [
      "Points après la première vague",
      [200, 300, 400, 500, 600, 700, 800, 900, 1000],
    ],
  ],
  "jeu-de-voiture": [
    ["Vitesse en km/h", [25, 50, 75, 100, 120, 140, 160, 180, 200]],
    ["Pièces en course", [1, 2, 3, 4, 5, 6, 7, 8, 9]],
    ["Améliorations du garage", [2, 3, 4, 5, 6, 7, 8, 9, 10]],
    ["Progression en contre-la-montre en %", [10, 25, 40, 55, 70, 90]],
    ["Progression en expert en %", [10, 25, 40, 55, 70, 90]],
  ],
  memory: [
    ["Paires sur douze", [2, 4, 6, 8, 10]],
    ["Paires sur huit", [1, 2, 3, 5, 7]],
    ["Paires sur six", [1, 2, 3, 4, 5]],
  ],
  morpion: [
    ["Victoires des croix", [2, 3, 4, 5, 6]],
    ["Victoires des ronds", [2, 3, 4, 5, 6]],
    ["Manches", [2, 4, 6, 8, 10]],
  ],
  pendu: [
    ["Mots réussis", [2, 4, 5, 6, 7, 8, 10]],
    ["Lettres trouvées sur les mots gagnés", [3, 6, 10, 14, 18, 24, 30]],
    ["Mots en mode normal", [1, 2, 3, 4, 5, 6, 7]],
  ],
  "ping-pong": [
    ["Points en onze", [1, 2, 3, 4, 5, 6, 7]],
    ["Points en sept", [1, 2, 3, 4, 5, 6, 7]],
    ["Vitesse horizontale en dixièmes", [42, 44, 47, 50, 53, 58, 60]],
  ],
  "puissance-4": [
    ["Victoires du premier joueur", [2, 3, 5, 6, 7, 8, 9]],
    ["Victoires du second joueur", [2, 3, 4, 5, 6, 7, 8]],
    ["Jetons sur la grille", [5, 8, 10, 12, 14, 16, 20]],
  ],
  puzzle: [
    ["Grilles résolues", [3, 4, 6, 7, 8]],
    ["Pièces bien placées", [2, 3, 4, 5, 6]],
    [
      "Secondes économisées sur 10 min sans indice ni aperçu",
      [60, 180, 240, 360, 450],
    ],
  ],
  slitherio: [
    ["Longueur", [25, 35, 45, 60, 80, 95, 120]],
    ["Longueur en accélération", [20, 30, 40, 60, 70, 80, 90]],
    ["Longueur en sprint", [25, 30, 35, 40, 50, 60, 80]],
  ],
  snake: [
    ["Points classiques", [10, 30, 40, 50, 60, 70, 90]],
    ["Points rapides", [30, 45, 60, 75, 90, 105, 120]],
    ["Points Insane", [20, 60, 80, 100, 120, 140, 160]],
  ],
  sudoku: [
    ["Chiffres corrects", [2, 4, 6, 8, 10, 15, 20, 25, 30]],
    ["Lignes complètes", [1, 2, 3, 4, 5, 6, 7, 8, 9]],
    ["Colonnes complètes", [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ],
  "survit-au-zombit": [
    ["Éliminations", [3, 5, 15, 20, 30, 40, 50, 65, 80]],
    ["Pièces ramassées", [5, 10, 20, 40, 60, 80, 100, 150, 200]],
    ["Vague", [3, 4, 6, 7, 8, 10, 12, 15, 20]],
    ["Combo", [2, 3, 4, 5, 6, 7]],
  ],
  taupe: [
    ["Combo", [3, 5, 6, 7, 8]],
    ["Points en sprint", [2, 4, 6, 8, 10]],
    ["Points en endurance", [10, 15, 20, 25, 30]],
  ],
  tetris: [
    ["Lignes", [2, 4, 6, 8, 15, 20, 25, 30, 40]],
    ["Points", [100, 200, 400, 500, 700, 900, 1200, 2000, 3000]],
    ["Lignes avec une réserve", [1, 2, 3, 4, 5, 6, 8, 10, 12]],
  ],
  "tower-defence": [
    ["Tours construites", [1, 3, 4, 5, 6, 7, 8, 9, 10]],
    ["Vagues", [3, 4, 6, 7, 8, 10, 12, 15, 20]],
    ["Or en réserve", [250, 300, 350, 400, 450, 500, 600, 700, 800]],
    ["Types de tours", [2, 4, 5, 6, 7, 8]],
    ["Tours améliorées", [2, 3, 4, 5, 6, 7]],
  ],
  "traineau-du-pere-noel": [
    ["Distance", [150, 200, 300, 500, 600, 800, 1000, 1250, 1500]],
    ["Cadeaux", [2, 4, 6, 8, 10, 15, 20, 30, 40]],
    ["Sauts", [2, 4, 8, 12, 16, 20, 25, 30, 40]],
    ["Géants esquivés", [1, 2, 3, 4, 5, 6]],
  ],
};
