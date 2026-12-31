(()=>{
 const uid=stockageJeux.uid, titre=id=>games.find(g=>g.dossier===id)?.name||id;
 const date=t=>new Date(t).toLocaleDateString('fr-BE');
 async function info(act,ref=''){
  const {data,error}=await db.rpc('sport_info',{act,ref});
  if(error||!data)throw Error();
  return data
 }
 let seq=0;
 async function ouvrir(fn){
  const n=++seq,p=$('public125'),zone=$('fiche125');
  zone.textContent='Chargement…';if(!p.open)p.showModal();
  try{const items=await fn();if(n===seq)zone.replaceChildren(...items)}
  catch{if(n===seq)zone.textContent='Stats indisponibles.'}
 }
 window.public125=ref=>ouvrir(async()=>{
  const d=await info('profil',ref);
  const extra=await window.portail128?.api('profil',ref).catch(()=>null);
  return [el('h2',d.nom),...(extra?[el('p',extra.bio||''),el('p',(extra.trophees||0)+' 🏆 · '+extra.duels+' duels'),...(extra.vitrine||[]).flatMap(v=>{
    const [id,cle]=v.split('#');
    if(!Object.hasOwn(paliersJeux,id))return [];
    const t=tropheesJeu(id,{}).find(t=>t[1]===cle);
    return t?[el('p',titre(id)+' · '+t[2])]:[]
   })]:[]),...((d.jeux||[]).length?d.jeux.map(j=>el('p',titre(j.game)+' · '+Math.floor(j.temps/60)+' min · '+(objectifsJeux[j.game]?.metric||'Record')+' : '+j.record)): [el('p','Aucune partie.')])]
 });
 window.duels125=a=>ouvrir(async()=>{
  const d=await info('ami',a.id);
  return [el('h2','Contre '+a.pseudo),el('p','Victoires · '+d.gagne),el('p','Défaites · '+(d.total-d.gagne-d.nul)),el('p','Égalités · '+d.nul),el('small','Duels en ligne terminés depuis la mise à jour.')]
 });
 const historique='sport.parties',cle='sport.totaux';
 window.noterFin=(jeu,issue,r,win)=>{
  if(stockageJeux.isole||modeLibre)return;
  const h=read(historique,[]),id=r?r.canal+'.'+r.manche:null;
  if(id&&h.some(x=>x.id===id))return;
  const totaux=read(cle,{}),t=totaux[jeu]??={n:0,v:0};
  t.serie=issue==='Victoire'?(t.serie||0)+1:0;
  t.max=Math.max(t.max||0,t.serie);
  t.n++;if(issue==='Victoire')t.v++;
  save(cle,totaux);
  save(historique,[{jeu,issue,id,t:Date.now()},...h].slice(0,60));
  if(jeu==='cache-cache'&&win===-3)win=1;
  if(r?.moi===0&&r.noms.length===2&&[-1,0,1].includes(win)&&!['restaurant','evasion','tower-defence','gere-ton-village','survit-au-zombit'].includes(jeu))
   db.rpc('sport_info',{act:'fin',ref:r.code,num:r.manche,resultat:win}).then(({error})=>{if(error)toast('Duel non synchronisé.')})
 };
 function cadre(){
  for(const id of ['avatarHaut','imageProfil'])$(id).style.outline=read('sport.cadre','')?'3px solid '+read('sport.cadre',''):'';
 }
 cadre();
 $('bilan125').ontoggle=async()=>{
  if(!$('bilan125').open)return;
  const jeux=Object.entries(read('math.v71.progress',{})).filter(([id])=>Object.hasOwn(objectifsJeux,id));
  const n=jeux.reduce((a,[id,p])=>a+tropheesJeu(id,p).filter(x=>x[3]).length,0);
  const boite=$('cadres125');boite.replaceChildren(el('h3','Cadre · '+n+' trophées'));
  for(const [nom,k,col] of [['Aucun',0,''],['Vert',1,'#67dba2'],['Bleu',5,'#61a9ff'],['Violet',15,'#b295ff'],['Or',30,'#ffcb48']]){
   const b=button(nom+(n<k?' · '+k:''),()=>{save('sport.cadre',col);cadre()});b.disabled=n<k;boite.append(b)
  }
 };
 const touches=$('touches125');
 window.touche125=k=>read('touches125',{})[k.toLowerCase()];
 function clavier(){
  touches.replaceChildren(el('small','Clique puis appuie sur une lettre. Les réglages propres au jeu sont prioritaires.'));
  for(const [k,nom] of Object.entries({ArrowUp:'Haut',ArrowDown:'Bas',ArrowLeft:'Gauche',ArrowRight:'Droite',' ':'Action'})){
   const b=button(nom+' · '+(Object.keys(read('touches125',{})).find(i=>window.touche125(i)===k)?.toUpperCase()||'Défaut'),()=>{
    b.textContent='Une lettre…';b.onkeydown=e=>{
     if(e.key==='Escape'){clavier();return}
     if(!/^[a-z]$/i.test(e.key)||e.ctrlKey||e.altKey||e.metaKey)return;
     e.preventDefault();e.stopPropagation();
     const m=read('touches125',{});
     for(const a in m)if(m[a]===k)delete m[a];
     m[e.key.toLowerCase()]=k;save('touches125',m);clavier()
    };b.onblur=()=>{b.onkeydown=null;if(b.isConnected)b.textContent=nom+" · "+(Object.keys(read("touches125",{})).find(i=>window.touche125(i)===k)?.toUpperCase()||"Défaut")}
   });touches.append(b)
  }
  touches.append(button('Réinitialiser',()=>{save('touches125',{});clavier()}))
 }
 clavier();
 $('admin125').ontoggle=async()=>{
  if(!$('admin125').open||uid!==ADMIN_ID)return;
  const zone=$('journal125');zone.textContent='Chargement…';
  try{
   const d=await info('admin');zone.replaceChildren();
   function liste(nom,lignes,format){
    const l=el('details','');l.append(el('summary',nom),...(lignes?.length?lignes.map(x=>el('p',format(x))):[el('small','Rien à afficher.')]));zone.append(l)
   }
   liste('Joueurs uniques par jour',d.jours,x=>date(x.jour)+' · '+x.total);
   liste('Actions récentes',d.journal,x=>new Date(x.jour).toLocaleString('fr')+' · '+({games:'Jeux',arcade_cadeaux:'Cadeaux',club_journal:'Modération',suggestions:'Suggestions'}[x.action.split(' · ')[0]])+' · '+x.action.split(' · ')[1]+' · '+x.detail);
   liste('Cadeaux envoyés',d.cadeaux,x=>date(x.envoi)+' · '+(x.nom||'Sans pseudo')+' · '+titre(x.jeu)+' · '+x.quantite+' × '+x.libelle+' · '+x.statut);
   liste('Signalements',d.tickets,x=>'#'+x.numero+' · '+(x.traite?'Traité':'À traiter')+' · '+x.motif)
  }catch{zone.textContent='Historique indisponible.'}
 }
})();
