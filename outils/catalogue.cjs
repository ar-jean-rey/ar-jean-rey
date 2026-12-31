// Exécuter node outils/catalogue.cjs après une modification du catalogue ou des commandes.
const fs=require('node:fs'),vm=require('node:vm');
process.chdir(__dirname+'/..');
const read=f=>fs.readFileSync(f,'utf8');
const games=vm.runInNewContext(read('jeux.js')+';GAMES').filter(g=>!g.hidden&&!g.deleted_at).sort((a,b)=>a.name.localeCompare(b.name,'fr'));
const guides=vm.runInNewContext(read('accueil-jeux.js')+';guidesJeux');
const base='https://ar-jean-rey.github.io/ar-jean-rey/';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const urls=[base];
function page(slug,title,desc,body){
 const dir='catalogue/'+(slug?slug+'/':''),home=slug?'../../':'../';
 const url=base+dir;urls.push(url);
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(dir+'index.html',`<!doctype html>
<html lang="fr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · ar-jean-rey</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="${home}signe.svg?v=131"><link rel="stylesheet" href="${home}catalogue/guide.css?v=131">
</head><body>
<header><a href="${home}"><img width="38" height="38" src="${home}signe.svg?v=131" alt="">ar-jean-rey</a><a href="${slug?'../':'../'}">${slug?'Tous les jeux':'Se connecter'}</a></header>
<main>${body}</main></body></html>\n`);
}
const cats=[...new Set(games.map(g=>g.cat))];
const key=g=>g.dossier||g.cls;
const links=gs=>'<ul>'+gs.map(g=>`<li><a href="${key(g)}/">${esc(g.name)}</a></li>`).join('')+'</ul>';
page('','Catalogue des jeux',`Découvre les ${games.length} jeux du portail. Lis les règles et les commandes de chaque jeu avant de te connecter.`,
`<h1>Les ${games.length} jeux</h1><p>Choisis un jeu pour voir les règles et les commandes. Connecte-toi pour jouer.</p>
<nav aria-label="Catégories">${cats.map((c,i)=>`<a href="#cat${i}">${esc(c)}</a>`).join('')}</nav>
${cats.map((c,i)=>`<h2 id="cat${i}">${esc(c)}</h2>`+links(games.filter(g=>g.cat===c))).join('')}`);
for(const g of games){
 const k=key(g),[goal,keys]=guides[k]||['Cours le plus loin possible en évitant les obstacles.','Suis les commandes du jeu externe. Les records et les trophées du portail sont indisponibles.'];
 const desc=(g.name+' · '+goal+' Découvre les commandes sur ar-jean-rey.').slice(0,160);
 const sport=['mini-foot','mini-golf','billard','bowling','flechettes','basket'].includes(k);
 page(k,g.name+' · Règles et commandes',desc,`<small>${esc(g.cat)}</small><h1>${esc(g.name)}</h1>
<p>${esc(goal)}</p>
<a class="play" href="../../?jeu=${k}">Jouer à ${esc(g.name)}</a>
<p class="notice">Compte requis pour jouer${g.dossier?'':' · Jeu externe'}.</p>
<h2>Comment jouer ?</h2><ol>${keys.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ü0-9])/).map(t=>'<li>'+esc(t)+'</li>').join('')}</ol>
${sport?'<h2>Au clavier</h2><p>Place le focus sur le terrain avec Tab. Déplace la cible avec les flèches. Appuie sur Entrée pour commencer à viser, déplace la cible puis appuie encore sur Entrée pour tirer. Maj permet de viser plus finement.</p>':''}
<a href="../">Voir les autres jeux</a>`);
 if(!g.dossier)continue;
 const f='jeux/'+k+'/index.html';
 let src=read(f);
 if(!src.includes('name="robots"'))src=src.replace(/<head>/i,'<head>\n    <meta name="robots" content="noindex,follow">');
 src=src.replace(/<canvas\b[^>]*>/gi,tag=>{
  const id=tag.match(/id="([^"]+)"/)?.[1];
  const label={holdPreview:'Pièce en réserve',nextPreview:'Pièce suivante',mini:'Mini-carte',hud:'Informations de jeu'}[id]||'Terrain de '+g.name;
  return tag.replace(/ aria-label="[^"]*"/,'').replace('>', ' aria-label="'+esc(label)+'">');
 });
 fs.writeFileSync(f,src);
}
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>\n');
