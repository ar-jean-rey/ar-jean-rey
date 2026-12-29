// Précharger les ressources sans démarrer le moteur ni incrémenter les statistiques.
let preparationJeu;
async function preparerMenu(g){
  if(typeof fetch!=="function")return;
  preparationJeu?.abort();
  const controle=preparationJeu=new AbortController();
  const barre=$("ligneJeu"),texte=$("etatChargement");
  $("choixPartie").hidden=true;
  $("preparation").hidden=false;
  barre.value=0;
  texte.textContent="Préparation…";
  const delai=ms=>new Promise(fin=>setTimeout(fin,ms));
  const minimum=delai(prefs.motion?0:520);
  const limite=setTimeout(()=>controle.abort(),4500);
  try{
    if(g.dossier){
      const url=new URL("jeux/"+g.dossier+"/index.html?v=116",document.baseURI);
      async function charger(lien){
        const r=await fetch(lien,{signal:controle.signal});
        if(!r.ok)throw Error();
        return r;
      }
      const page=await (await charger(url)).text();
      if(preparationJeu!==controle)return;
      barre.value=22;
      texte.textContent="Chargement du jeu…";
      // Seuls les scripts et feuilles de style du jeu sont lus. Aucun code n’est exécuté ici.
      const doc=new DOMParser().parseFromString(page,"text/html");
      const fichiers=[...doc.querySelectorAll('script[src],link[rel=stylesheet]')]
        .map(n=>new URL(n.getAttribute('src')||n.getAttribute('href'),url))
        .filter(l=>l.origin===url.origin&&l.pathname.startsWith(new URL('.',url).pathname));
      let finis=0;
      await Promise.all(fichiers.map(async lien=>{
        await (await charger(lien)).arrayBuffer();
        if(preparationJeu===controle)barre.value=22+68*++finis/fichiers.length;
      }));
    }else barre.value=75;
  }catch{
    if(preparationJeu===controle)texte.textContent="Chargement au lancement";
  }finally{clearTimeout(limite)}
  await minimum;
  if(preparationJeu!==controle)return;
  barre.value=100;
  await delai(prefs.motion?0:160);
  if(preparationJeu!==controle)return;
  $("preparation").hidden=true;
  $("choixPartie").hidden=false;
}
$("presentation").addEventListener("close",()=>{
  if(!$("presentation").open){preparationJeu?.abort();preparationJeu=null}
});

let totauxActifs=null,lectureActifs=0;
function libelleActifs(id){
  if(!totauxActifs)return stockageJeux.uid?"Activité indisponible":"Connecte-toi pour voir l’activité";
  const n=totauxActifs[id]||0;
  return n+(n===1?" joueur en jeu":" joueurs en jeu");
}
function tableauDirect(){
  if($("direct").hidden||!$("admin").open)return;
  const liste=games.filter(g=>g.dossier&&norm(g.name).includes(norm($("filtreDirect").value)));
  liste.sort((a,b)=>(totauxActifs?.[b.dossier]||0)-(totauxActifs?.[a.dossier]||0)||a.name.localeCompare(b.name,"fr"));
  const total=liste.reduce((n,g)=>n+(totauxActifs?.[g.dossier]||0),0);
  $("bilanDirect").textContent=totauxActifs?total+" en jeu · Comptes actifs sur les 75 dernières secondes":"Activité indisponible";
  $("jeuxDirect").replaceChildren(...liste.map(g=>{
    const row=el("div","");
    row.append(el("strong",g.name),el("small",libelleActifs(g.dossier)),button("Fiche",()=>presenter(g)),button("Classement",()=>window.voirTop(g.dossier)));
    return row;
  }));
}
window.actualiserActifs=async()=>{
  if(!db||!stockageJeux.uid)return;
  const n=++lectureActifs;
  try{
    const {data,error}=await db.rpc("arcade_actifs");
    if(n!==lectureActifs)return;
    totauxActifs=error?null:data;
  }catch{if(n===lectureActifs)totauxActifs=null}
  document.querySelectorAll("[data-actifs]").forEach(b=>b.textContent=libelleActifs(b.dataset.actifs));
  tableauDirect();
};
$("majDirect").onclick=window.actualiserActifs;
$("filtreDirect").oninput=tableauDirect;

// Bande-annonce autonome. Les simulations n’accèdent ni aux comptes ni aux scores.
(()=>{
  let depart,temps=0,raf,scene,partie,etapes;
  const film=$("film"),ctx=film.getContext("2d");
  function dessiner(){
    const i=Math.min(4,Math.floor(temps/3.6)),t=temps-i*3.6;
    if(scene!==i){
      scene=i;etapes=0;
      const jeu=[null,"mini-foot","mini-golf","billard"][i];
      partie=jeu?ArcadeClub.start(jeu,2):null;
      if(partie){
        partie.turn=0;
        if(i===2){partie.round=4;ArcadeClub.course(partie)}
      }
    }
    const a=ctx.createLinearGradient(0,0,960,540);
    a.addColorStop(0,"#311f58");a.addColorStop(1,"#081d2b");
    ctx.fillStyle=a;ctx.fillRect(0,0,960,540);
    function titre(v,y,taille,couleur){
      ctx.font="800 "+taille+"px system-ui";ctx.fillStyle=couleur;ctx.textAlign="center";
      ctx.fillText(v,480,y,895);
    }
    for(let k=0;k<65;k++){
      ctx.fillStyle=["#70f6c6","#f6d78e","#c1a0ff"][k%3];
      ctx.save();ctx.translate((53*k*k+91*k)%960,(k*173+temps*(22+k%9*5))%560);
      ctx.rotate(k+temps);ctx.fillRect(-3,-6,6,12);ctx.restore();
    }
    if(partie){
      while(etapes<Math.floor(t*30)){
        if(etapes===16){
          if(i===1)ArcadeClub.input(partie,0,535,237,6,.94);
          if(i===2)ArcadeClub.input(partie,0,255,128,null,.59);
          if(i===3)ArcadeClub.input(partie,0,620,225,null,1);
        }
        ArcadeClub.step(partie);etapes++;
      }
      ctx.save();ctx.translate(480,222);ctx.scale(.8+t*.018,.8+t*.018);ctx.translate(-400,-225);
      SceneClub.draw(ctx,partie,0);ctx.restore();
      titre(["","Sept contre sept","Douze pistes à explorer","À toi de viser"][i],496,47,"#fff");
    }else{
      titre(i?"Gagne des trophées":"ar-jean-rey",250,78,"#fff");
      titre(i?"Personnalise ton profil":games.length+" jeux à découvrir",320,39,"#91f7ce");
      titre(i?"À toi de jouer":"En solo ou avec tes amis",395,27,"#ddceff");
    }
    ctx.fillStyle="rgba(13,10,26,"+Math.max(0,1-t*4,(t-3.32)*3.55)+")";
    if(temps<17.7)ctx.fillRect(0,0,960,540);
    $("tempsFilm").value=temps;
  }
  function jouer(){
    cancelAnimationFrame(raf);depart=performance.now()-temps*1000;
    $("pauseFilm").textContent="Pause";
    function image(){
      temps=Math.min(18,(performance.now()-depart)/1000);
      dessiner();
      if(temps<18)raf=requestAnimationFrame(image);
      else{raf=0;$("pauseFilm").textContent="Revoir"}
    }
    image();
  }
  $("pauseFilm").onclick=()=>{
    if(raf){cancelAnimationFrame(raf);raf=0;$("pauseFilm").textContent="Continuer"}
    else{if(temps===18)temps=0;jouer()}
  };
  $("revoirFilm").onclick=()=>{temps=0;scene=null;jouer()};
  $("voirBande").onclick=()=>{$("bande").showModal();$("revoirFilm").click()};
  $("bande").onclose=()=>{cancelAnimationFrame(raf);raf=0};
})();
