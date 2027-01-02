(()=>{
 if(!db||!stockageJeux.uid)return;
 const panneau=$('arbitrage'),liste=$('dossiersModeration'),etat=$('avisArbitre');
 let admin=false;
 async function action(acte,ref='',note=''){
  const {data,error}=await db.rpc('arbitrage',{acte,ref:String(ref),note});
  if(error)throw Error(error.code==='P0001'?error.message:"Action indisponible.");
  return data
 }
 async function info(){
  if(document.hidden)return;
  try{
   const d=await action('info');admin=d.admin;
   $('ouvrirArbitrage').hidden=!d.staff;
   $('annonce').textContent=d.annonce||'';$('annonce').hidden=!d.annonce
  }catch{$('ouvrirArbitrage').hidden=true}
 }
 info();setInterval(info,120000);
 window.actionAmi=(a,ligne)=>{
  const texte=el('small','');
  ligne.append(button('Signaler',async()=>{
   if(window.signal139)return window.signal139(a.id);
   const raison=prompt('Motif du signalement, sans information personnelle');
   if(!raison?.trim())return;
   try{await action('signaler',a.id,raison);texte.textContent='Signalement transmis.'}
   catch(e){texte.textContent=e.message}
  }),texte);
  if(a.etat!=='ami')return;
  ligne.append(button('Comparer',async()=>{
   try{
    const p=await action('profil',a.id);
    const liste=Object.entries(read("math.v71.progress",{})).filter(([id])=>Object.hasOwn(objectifsJeux,id));
    const total=liste.reduce((n,[id,r])=>n+tropheesJeu(id,r).filter(t=>t[3]).length,0);
    texte.textContent=p.jeux==null?"Profil indisponible":"Toi · "+total+" trophées · "+Math.floor(liste.reduce((n,[,r])=>n+(r.seconds||0),0)/60)+" min — "+a.pseudo+" · "+p.jeux+(p.jeux===1?' jeu':' jeux')+' · '+p.trophees+(p.trophees===1?' trophée':' trophées')+' · '+Math.floor(p.secondes/60)+' min'
   }catch(e){texte.textContent=e.message}
  }))
 };
 window.gererSalons=(profil,carte)=>{
  const choix=el('select','');choix.setAttribute('aria-label','Gestion des salons');
  for(const [v,t] of Object.entries({pause:'Suspendre les salons 24 h',retablir:'Rétablir les salons',nommer:'Nommer modérateur',retirer:'Retirer la modération'}))choix.add(new Option(t,v));
  carte.append(choix,button('Appliquer',async()=>{
   if(!confirm(choix.selectedOptions[0].textContent+' · '+profil.pseudo+' ?'))return;
   try{await action(choix.value,profil.joueur);adminStatus('Action enregistrée.')}
   catch(e){adminStatus(e.message)}
  }))
 };
 async function charger(){
  liste.replaceChildren();etat.textContent='Chargement…';
  try{
   const d=await action('liste');
   etat.textContent=d.tickets.length?'':'Aucun signalement en attente.';
   for(const t of d.tickets){
    const line=el('article','');
    const regler=async acte=>{
     if(acte==='suspendre'&&!confirm('Suspendre les salons 24 h pour '+t.pseudo+' ?'))return;
     try{await action(acte,t.numero);await charger()}catch(e){etat.textContent=e.message}
    };
    line.append(el('small','À traiter · '+t.numero),el('strong',t.pseudo||'Sans pseudo'),el('p',t.motif),
     button('Marquer traité',()=>regler('classer')),button('Suspendre 24 h',()=>regler('suspendre')));
    liste.append(line)
   }
   if(!admin)return;
   const msg=el('input','');msg.maxLength=220;msg.value=$('annonce').textContent;msg.placeholder='Annonce pendant 7 jours';
   liste.append(el('h3','Annonce'),msg,button('Publier',async()=>{
    if(!confirm(msg.value?'Afficher ce texte aux joueurs connectés ?':'Retirer l’annonce ?'))return;
    try{await action('annonce','',msg.value);await info();etat.textContent='Annonce mise à jour.'}
    catch(e){etat.textContent=e.message}
   }),el('h3','Journal de modération'));
   for(const j of d.historique||[])liste.append(el('p',new Date(j.envoi).toLocaleString('fr')+' · '+j.action+' · '+(j.auteur||'').slice(0,8)+(j.cible?' → '+j.cible.slice(0,8):'')))
  }catch(e){etat.textContent=e.message}
 }
 $('ouvrirArbitrage').onclick=()=>{panneau.showModal();charger()};
})();
