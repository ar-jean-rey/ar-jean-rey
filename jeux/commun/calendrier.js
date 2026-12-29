const SEASONS = {
  carnival: {
    name:"Carnaval",title:"Joyeux Carnaval !",icon:"🎭",
    accent:"#f1b1ff",bg:"#1b1028",panel:"#301b43",line:"#67477c",
    emoji:["🎭","🎊","🥁","🎺","🎉"]
  },
  april: {
    name:"Poisson d’avril",title:"Poisson d’avril !",icon:"🐟",
    accent:"#80e5ed",bg:"#081e2a",panel:"#103448",line:"#265569",
    emoji:["🐟","🫧","🐠","🐡","🌊"]
  },
  belgium: {
    name:"Fête nationale belge",title:"Bonne fête nationale !",icon:"🇧🇪",
    accent:"#ffdc65",bg:"#161616",panel:"#272526",line:"#584646",
    emoji:["🇧🇪","🎆","🎉","🎈","🎊"]
  },
  nicolas: {
    name:"Saint-Nicolas",title:"Bonne Saint-Nicolas !",icon:"🍬",
    accent:"#ffc69b",bg:"#231316",panel:"#3b1e24",line:"#714049",
    emoji:["🍬","👞","🍊","🍫","🎁"]
  },
  classic: {
    name: "Original",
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
    bg: "#081e18",
    panel: "#123329",
    line: "#26513f",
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
    emoji: ["🐣", "🐰", "🥚", "🌷", "🌼"],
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
  const y=date.getFullYear(),m=date.getMonth()+1,d=date.getDate();
  const ecart=(Date.UTC(y,m-1,d)-easterDate(y))/86400000;
  if((m===12&&d===31)||(m===1&&d<=6))return "newyear";
  if(m===12)return d<=6?"nicolas":"christmas";
  if(m===10&&d>=24)return "halloween";
  if(m===7&&d===21)return "belgium";
  if(m===2&&d===14)return "valentine";
  if(ecart>=-49&&ecart<=-47)return "carnival";
  if(m===2&&d>=10&&d<14)return "valentine";
  if(ecart===0)return "easter";
  if(m===4&&d===1)return "april";
  if(ecart>=-3&&ecart<=1)return "easter";
  return "classic";
}
function decorValide(mode){
  return mode==="fetes" || Object.hasOwn(SEASONS,mode);
}
function decorLocal(){
  try{
    const mode=localStorage.getItem("arcade.decor");
    if(decorValide(mode))return mode;
  }catch{}
  return "fetes";
}
function saisonDuSite(mode,date=new Date()){
  if(Object.hasOwn(SEASONS,mode))return mode;
  return automaticSeason(date);
}

// Frise vectorielle partagée entre la bannière et les fonds des jeux.
function foretEnneigee(root){
  const sapin='<path d="M0 0L-23 39H-14L-34 74H-23L-44 111H44L23 74H34L14 39H23Z" fill="#22745c"/><path d="M0 0L-17 29L-5 24L3 31L8 25L17 29ZM-14 39L-28 64L-8 56L2 64L15 56L28 64L14 39L5 45L-4 38Z" fill="#d0eee4"/>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="510" height="160" viewBox="0 0 510 160">'+
    Array.from({length:42},(_,i)=>'<circle cx="'+(i*137%510)+'" cy="'+(i*53%132)+'" r="'+(i%3+1)*0.65+'" fill="#eafffb" opacity=".65"/>').join("")+
    '<path d="M0 131Q145 90 255 131T510 131V160H0Z" fill="#4a8f79"/>'+
    '<g transform="translate(83 54) scale(.8)">'+sapin+'</g><g transform="translate(361 8) scale(1.2)">'+sapin+'</g><g transform="translate(430 56) scale(.8)">'+sapin+'</g>'+
    '<path d="M0 142Q120 129 255 143T510 142V160H0Z" fill="#d5efe6"/>'+
    '<rect x="287" y="115" width="39" height="33" rx="3" fill="#db5655"/><path d="M306 115V148M284 122H329" stroke="#ffdb83" stroke-width="6"/><path d="M306 115C278 105 297 93 306 115C314 93 336 105 306 115" fill="none" stroke="#ffdb83" stroke-width="4"/></svg>';
  root.style.setProperty("--foret",'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
}
