const assert = require("node:assert/strict");
const vm = require("node:vm");
const readSource = path => require("node:fs").readFileSync(path,"utf8");
const html = readSource("index.html");
assert(!/Mes jeux et mes dernières parties|Mes trois dernières sauvegardes|Sauvegarder maintenant|Exporter les records|Vérifier et importer|Déconnecter et effacer|Tournoi local|Jeux hors ligne|Résultats et nouveautés/.test(html));
const outils = readSource("jeux/commun/outils.js");
assert(!/exemple\.animate|rotate\(180deg\)|item\.preview/.test(outils));
const menu = readSource("jeux/commun/progression.js");
const window = {gameMenu:[]};
vm.runInNewContext(menu.slice(menu.indexOf("  const raccourcis"),menu.indexOf("  function register"))+
  ';["Multijoueur","Carnet des lacs","Défi par code","Grille quotidienne","Terrain d’essai","Annuler le dernier tour","Sauvegarder le profil","Collection de poissons","Réserve de pièce"].forEach(x=>option(x));choice("Forme du personnage"); choice("Objectif de défi");choice("Paysage")',{window});
assert.deepEqual(window.gameMenu.map(x=>x.label),["Multijoueur","Paysage"]);
assert(!readSource("jeux/fish/jeu.js").includes("Carnet des lacs"));

let saved={},remote=null,draw;
const jpg="data:image/jpeg;base64,QUJD";
let panne=false;let inscrit=null,stock={};
function mount(uid="test"){
  const nodes = {};
  let gate=true;
  const ctx = {beginPath(){},fill(){},clearRect(){},arc(){},moveTo(){},lineTo(){},fillRect(){},drawImage(_, ...args){draw=args}};
  for(const [,id] of html.matchAll(/ id="([^"]+)"/g)) nodes[id]={querySelectorAll(){return []},reportValidity(){return true},querySelector(){},append(...args){(this.children??=[]).push(...args)},replaceChildren(...args){this.children=args},dataset:{},value:"",selectedOptions:[{}],focus(){},showModal(){this.open=true},close(){this.open=false},add(){},addEventListener(){},getContext:()=>ctx,closest(){return this},removeAttribute(k){delete this[k]}};
  let ecriture;
  const table = {select(){return this},eq(k,v){if(k==='updated_at')assert.equal(v,remote.updated_at);return this},
    insert(row){assert.equal(row.game,'profil');assert(!remote);ecriture=row;return this},
    update(row){assert(remote);ecriture={...remote,...row};return this},
    async maybeSingle(){
      if(ecriture){const row=ecriture;ecriture=null;if(panne)return {error:Error("offline")};
        assert(!("prive" in row.snapshot));remote=row}
      return {data:remote}
    }};
  vm.runInNewContext(readSource("portail/compte/joueurs.js"),{
    el:(tag,textContent,className)=>({tag,textContent,className}),$:id=>nodes[id],read:(k,d)=>saved[k]??d,save:(k,v)=>{saved[k]=v;return true},
    verifierCompte:async()=>({data:{user:{id:uid}}}),window:{},localStorage:{getItem:k=>stock[k],setItem:(k,v)=>stock[k]=v,removeItem:k=>delete stock[k]},db:{from:()=>table,auth:{signUp:async v=>{inscrit=v;return {data:{user:{id:"neuf",identities:[{}]}}}}}},stockageJeux:{uid,profils:[],getItem:()=>null},games:[],stats:{},button:(text,onclick)=>({text,onclick,dataset:{}}),GAMES:[],bilanLocal:()=>"",Option:class {},
    setTimeout,clearTimeout,location:{href:"https://example.test/"},URL:class extends URL {static createObjectURL(){return "blob:test"} static revokeObjectURL(){}},
    Image:class {naturalWidth=600;naturalHeight=400;async decode(){}},
    document:{body:{classList:{contains:()=>gate,remove:()=>{gate=false}}},createElement:()=>({getContext:()=>ctx,toDataURL:()=>jpg})}
  });
  return nodes;
}
(async()=>{
  let ui=mount();
  assert(ui.fiche.open);
  ui.monPseudo.value="    ";
  await ui.profilSauver.onclick();
  assert(ui.fiche.open);
  assert.equal(remote,null);
  ui.monPseudo.value="Panda";
  await ui.profilSauver.onclick();
  assert.match(ui.etatLocal.textContent,/Importe/);
  assert(ui.fiche.open);
  assert.equal(remote,null);
  ui.photoAvatar.files=[{type:"image/png",size:500}];
  await ui.photoAvatar.onchange();
  assert.deepEqual(draw,[100,0,400,400,0,0,256,256]);
  assert.equal(ui.imageProfil.src,jpg);
  assert.equal(remote,null);
  await ui.profilSauver.onclick();
  assert.equal(remote.snapshot.photo,jpg);
  assert.equal(ui.fiche.open,false);
  saved={};ui=mount();await new Promise(r=>setImmediate(r));
  assert.equal(ui.imageProfil.src,jpg);
  assert.equal(ui.monPseudo.value,"Panda");
  await ui.profilSauver.onclick();
  ui.photoAvatar.files=[{type:"text/html",size:2}];
  await ui.photoAvatar.onchange();
  assert.equal(ui.imageProfil.src,jpg);
  assert.match(ui.etatLocal.textContent,/JPG/);
  assert(!("avatar" in remote.snapshot));
  assert(!ui.avatar && !ui.portrait && !ui.retirerPhoto);
  assert(!html.includes("Mises à jour"));
  assert(!html.split('id="mathProgressDialog"')[1].includes('id="compte"'));
  panne=true;ui.monPseudo.value="Copie";await ui.profilSauver.onclick();
  assert(saved.profilEnAttente && !ui.syncProfil.hidden);
  ui=mount();await new Promise(r=>setImmediate(r));assert.equal(ui.monPseudo.value,"Copie");
  panne=false;await ui.retenterProfil.onclick();assert.equal(remote.snapshot.pseudo,"Copie");assert(!saved.profilEnAttente);
  panne=true;ui.monPseudo.value="Locale";await ui.profilSauver.onclick();
  remote={snapshot:{pseudo:"Ailleurs",photo:jpg},updated_at:"autre"};panne=false;ui=mount();
  await new Promise(r=>setImmediate(r));assert(saved.profilEnAttente);assert.equal(ui.monPseudo.value,"Locale");assert.equal(remote.snapshot.pseudo,"Ailleurs");
  saved={};remote=null;ui=mount("");
  assert(!ui.inscriptionProfil.hidden);
  assert(ui.profilSauver.hidden);
  assert(!ui.enLocal && !ui.avecCompte && !ui.joueurLocal);
  saved.profilPublic={pseudo:"Ancien",photo:jpg};
  ui=mount("");
  assert(ui.fiche.open && ui.profilSauver.hidden);
  assert(!ui.monPseudo.value && !ui.imageProfil.src);
  await ui.profilSauver.onclick();
  assert(ui.fiche.open && saved.profilPublic.pseudo==="Ancien");
  saved={};
  ui.monPseudo.value="Test";ui.nouvelEmail.value="test@example.invalid";ui.nouveauSecret.value="test-fictif-114";
  ui.photoAvatar.files=[{type:"image/png",size:500}];await ui.photoAvatar.onchange();
  await ui.creerProfil.onclick();
  assert.equal(inscrit.email,"test@example.invalid");
  assert.equal(inscrit.options.data.pseudo,"Test");
  assert.equal(ui.nouveauSecret.value,"");
  assert(!JSON.stringify(stock).includes("test-fictif-114"));
  ui=mount("neuf");await new Promise(r=>setImmediate(r));
  assert.equal(ui.monPseudo.value,"Test");assert.equal(ui.imageProfil.src,jpg);
  assert(ui.inscriptionProfil.hidden);
  await ui.profilSauver.onclick();
  assert.equal(stock["arcade.inscription.neuf"],undefined);
  console.log("Inscription simulée, photo, profil et absence de mot de passe en stockage local vérifiés.");
})().catch(err=>{console.error(err);process.exitCode=1});
