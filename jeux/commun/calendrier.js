const SEASONS = {
  spring: {
    name: "Printemps",
    title: "Printemps",
    accent: "#92e8bd",
    bg: "#101f20",
    panel: "#19302c",
    line: "#37584e",
    icon: "🌷",
    emoji: [],
  },
  summer: {
    name: "Été",
    title: "Été",
    accent: "#7be3ed",
    bg: "#0c1e30",
    panel: "#152e44",
    line: "#355975",
    icon: "🌞",
    emoji: [],
  },
  autumn: {
    name: "Automne",
    title: "Automne",
    accent: "#ffb779",
    bg: "#251814",
    panel: "#382520",
    line: "#634234",
    icon: "🍂",
    emoji: [],
  },
  winter: {
    name: "Hiver",
    title: "Hiver",
    accent: "#9bdcfa",
    bg: "#101c30",
    panel: "#192d45",
    line: "#375374",
    icon: "❄️",
    emoji: [],
  },
  classic: {
    name: "Classique",
    icon: "",
    title: "",
    accent: "",
    bg: "",
    panel: "",
    line: "",
    emoji: [],
  },
  christmas: {
    name: "Noël",
    icon: "🎄",
    title: "Joyeuses fêtes !",
    accent: "#a5edb8",
    bg: "#0e1518",
    panel: "#172125",
    line: "#263438",
    emoji: ["❄️", "🎄", "🎁", "⭐", "☃️"],
  },
  halloween: {
    name: "Halloween",
    icon: "🎃",
    title: "Joyeux Halloween !",
    accent: "#ffab63",
    bg: "#1a1220",
    panel: "#281e2d",
    line: "#493448",
    emoji: ["🎃", "👻", "🦇", "🕸️", "🌙"],
  },
  newyear: {
    name: "Nouvel An",
    icon: "🎆",
    title: "Bonne année !",
    accent: "#f2cf80",
    bg: "#111522",
    panel: "#202535",
    line: "#3c4050",
    emoji: ["❄", "🎆", "🎉", "⭐", "🎊"],
  },
  valentine: {
    name: "Saint-Valentin",
    icon: "💗",
    title: "Bonne Saint-Valentin !",
    accent: "#f5a5c1",
    bg: "#21131d",
    panel: "#30212b",
    line: "#513646",
    emoji: ["💗", "💌", "💕", "🌹", "♡"],
  },
  easter: {
    name: "Pâques",
    icon: "🐰",
    title: "Joyeuses Pâques !",
    accent: "#d2b5ff",
    bg: "#191626",
    panel: "#282338",
    line: "#453b59",
    emoji: ["🐣", "🐰", "🥚", "🌷", "❄"],
  },
};
function easterDate(y) {
  let a = y % 19,
    b = Math.floor(y / 100),
    c = y % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    n = h + l - 7 * m + 114;
  return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}
function automaticSeason(date = new Date()) {
  let m = date.getMonth() + 1,
    d = date.getDate();
  if (m === 12 || (m === 1 && d <= 6)) return "christmas";
  if (m === 10) return "halloween";
  if (m === 1 && d <= 7) return "newyear";
  if (m === 2 && d >= 10 && d <= 14) return "valentine";
  if (
    Math.abs(
      Date.UTC(date.getFullYear(), m - 1, d) - easterDate(date.getFullYear()),
    ) <=
    7 * 86400000
  )
    return "easter";
  return ["winter", "spring", "summer", "autumn"][Math.floor((m % 12) / 3)];
}
