(()=>{
 const uid=stockageJeux.uid,chat=$('chat127'),fil=$('fil127'),choix=$('ami127'),texte=$('texte127'),etat=$('etat127');
 const nom=id=>games.find(g=>g.dossier===id)?.name||id;
 const date=t=>new Date(t).toLocaleString('fr-BE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 async function appel(act,ref='',val=''){
  if(!db||!uid)throw Error('Connecte-toi pour continuer.');
  const {data,error}=await db.rpc('social127',{act,ref,val});
  if(error)throw Error(error.code==='P0001'?error.message:'Accès refusé ou connexion interrompue.');
  return data
 }
 const brouillons=new Map(),enCours=new Set();
 let actif="";
 function retenir(){
   if(actif){if(texte.value)brouillons.set(actif,texte.value);else brouillons.delete(actif)}
 }
 texte.addEventListener("input",retenir);
 window.addEventListener?.("pagehide",e=>{if(!e.persisted)brouillons.clear()});
 $("deconnexion")?.addEventListener("click",()=>{brouillons.clear();texte.value=""});
 let amis=[],nonlus=[],seq=0,dernier=0;
 function messages(zone,liste,admin=false){
  const bas=zone.scrollHeight-zone.scrollTop-zone.clientHeight<45;
  zone.replaceChildren(...liste.map(m=>{
   const bloc=el('article','',m.moi?'mien':'autre');
   bloc.append(el('small',(admin?m.nom+' → '+m.destinataire:m.moi?'Toi':m.nom)+' · '+date(m.instant)),el('div',m.message));
   if(zone===fil&&window.chat128)window.chat128(bloc,m,choix.value);
   return bloc
  }));
  if(!liste.length)zone.textContent='Aucun message.';
  if(bas||!dernier||admin)zone.scrollTop=zone.scrollHeight
 }
 async function actualiser(){
  if(!uid||!db||document.hidden)return;
  try{
   nonlus=(await appel('nonlus')).filter(id=>!window.silence128?.(id));
   $('ouvrirChat').textContent='Chat'+(nonlus.length?' · '+nonlus.length:'');
   if($('chatGauche129'))$('chatGauche129').textContent=$('ouvrirChat').textContent
  }catch{}
 }
 async function lire(envoyer=false){
  const id=choix.value,brut=texte.value,contenu=brut.trim();
  if(!id||!chat.open||document.hidden)return;
  if(enCours.has(id))return;
  const s=++seq;
  if(envoyer){if(!contenu||window.chatPrive139?.(contenu)===false)return;enCours.add(id);$('envoi127').disabled=true}
  try{
   const data=await appel(envoyer?'dire':'lire',id,envoyer?contenu:'');
   if(envoyer){
    if(brouillons.get(id)===brut)brouillons.delete(id);
    if(actif===id&&texte.value===brut)texte.value='';
   }
   if(s!==seq||!chat.open||id!==choix.value)return;
   if(envoyer){texte.focus();dernier=0}
   const fin=JSON.stringify(data.map(m=>[m.id,m.message]));
   if(dernier!==fin){messages(fil,data);window.filtrerChat?.();dernier=fin}
   etat.textContent='';
   window.lus128?.(id);if(nonlus.includes(id))actualiser()
  }catch(e){if(s===seq){fil.replaceChildren();dernier=0;etat.textContent=e.message}}
  finally{if(envoyer){enCours.delete(id);$('envoi127').disabled=!choix.value||enCours.has(choix.value)}}
 }
 function changer(){
  retenir();
  const ancien=actif;actif=choix.value;
  if(ancien!==actif)window.filtrerChat?.(true);
  seq++;dernier=0;fil.replaceChildren();texte.value=brouillons.get(actif)||'';etat.textContent='';
  $('composer127').hidden=!choix.value;$('envoi127').disabled=!choix.value||enCours.has(choix.value);
  if(choix.value)lire();else etat.textContent=amis.length?'Aucun résultat.':'Ajoute un ami pour discuter.'
 }
 function filtrer(id){
  const a=amis.filter(a=>norm(a.pseudo).includes(norm($('recherche127').value)));
  choix.replaceChildren(...a.map(v=>new Option(v.pseudo+(nonlus.includes(v.id)?' · nouveau':''),v.id)));
  if(id&&a.some(v=>v.id===id))choix.value=id;
  if(choix.value!==actif||!actif)changer()
 }
 $('recherche127').oninput=()=>filtrer(actif);choix.onchange=changer;
 window.discuter=async id=>{
  $('amis').close();chat.showModal();$('recherche127').value='';amis=[];filtrer();
  etat.textContent='Chargement…';
  try{
   if(!uid||!db)throw Error('Connecte-toi pour discuter.');
   const {data,error}=await db.rpc('jeux_amis',{action:'liste',parametre:''});
   if(error)throw Error('Amis indisponibles.');
   amis=data.liens.filter(a=>a.etat==='ami').sort((a,b)=>Number(nonlus.includes(b.id))-Number(nonlus.includes(a.id))||a.pseudo.localeCompare(b.pseudo));
   if(chat.open)filtrer(id)
  }catch(e){etat.textContent=e.message}
 };
 chat.onclose=()=>{retenir();actif="";seq++;fil.replaceChildren();texte.value='';choix.replaceChildren();actualiser()};
 $('ouvrirChat').onclick=()=>discuter();
 $('composer127').onsubmit=e=>{e.preventDefault();if(!$('envoi127').disabled)lire(true)};
 setInterval(()=>{if(chat.open&&!$('envoi127').disabled)lire()},4000);
 setInterval(actualiser,30000);actualiser();
 window.bonus127=async (jeu='')=>{
  if(!uid||!db||modeLibre)return;
  try{
   const b=await appel('bonus',jeu);save('prime127',b);
   const p=$('defi127');p.hidden=!b.jeu;
   p.textContent=b.jeu?'Joue à '+nom(b.jeu)+' avant le '+date(b.fin)+' · '+b.prix+' pièces'+(b.fait?' obtenues':''):''
  }catch{}
 };
 bonus127();
 const deja=new Set();
 function erreur(jeu,type){
  if(!uid||!db||deja.has(jeu+type)||deja.size>=10)return;
  deja.add(jeu+type);appel('erreur',jeu,type).catch(()=>{})
 }
 function surveiller(w,jeu){
  w.addEventListener('error',e=>erreur(jeu,e.error?.name||'Ressource'),true);
  w.addEventListener('unhandledrejection',()=>erreur(jeu,'Promise'))
 }
 surveiller(window,'site');
 $('frame').addEventListener('load',()=>{try{if(current?.dossier)surveiller($('frame').contentWindow,current.dossier)}catch{}});
 if(uid!==ADMIN_ID||!db)return;
 const zone=$('resultats127');
 const action=(titre,fn)=>button(titre,async e=>{
  e.preventDefault();const b=e.currentTarget;b.disabled=true;
  try{await fn()}catch(err){$('avis127').textContent=err.message}finally{b.disabled=false}
 });
 window.gestion127=(p,c)=>{window.mod128?.(p,c);
  const skin=el('select','');for(const [v,t] of Object.entries({corail:'Brique',glace:'Bleu clair',prune:'Violet foncé'}))skin.add(new Option(t,v));
  c.append(skin,action('Offrir ce skin',async()=>{await appel('offrir',p.joueur,skin.value);adminStatus('Skin offert à '+p.pseudo)}));
  if(p.joueur===uid)return;
  for(const [d,t] of [['24h','Suspendre 24 h'],['168h','Suspendre 7 jours'],['none','Lever la suspension']])
   c.append(action(t,async()=>{
    if(!confirm(t+' · '+p.pseudo+' ?'))return;
    await gererCompte({action:'suspension',joueur:p.joueur,duree:d});adminStatus('Compte mis à jour.')
   }))
 };
 async function direct(){
  const data=await appel('live');zone.replaceChildren(el('h3','Salons · '+data.salons.length));
  for(const s of data.salons){
   zone.append(el('strong',nom(s.jeu)+' · '+s.code));
   if(s.manche)zone.append(action('Regarder',()=>window.observer127(s.code)));
   s.joueurs.forEach((j,i)=>zone.append(action('Expulser '+j.nom,async()=>{
    if(!confirm((i?'Retour au salon pour les autres joueurs.':'Le salon sera fermé.')+' Expulser '+j.nom+' ?'))return;
    await appel('sortir',s.code,j.id);await direct()
   })))
  }
  zone.append(el('h3','Erreurs · 7 jours'),...data.bugs.map(b=>el('p',b.jour+' · '+nom(b.jeu)+' · '+b.nature+' × '+b.total)));
  if(!data.bugs.length)zone.append(el('p','Aucune erreur signalée.'))
 }
 async function journal(ref=''){
  const liste=await appel('journal',ref),div=el('div','','messages127');
  zone.replaceChildren(el('h3','Modération du chat'),div);messages(div,liste,true);
  if(liste.length===60)zone.append(action('Plus anciens',()=>journal(String(liste[0].id))));
  if(ref)zone.append(action('Derniers messages',()=>journal()))
 }
 const jeu=el('select',''),prix=el('input','');prix.type='number';prix.min=1;prix.max=500;prix.value=25;
 $('pilotage127').ontoggle=()=>{
  if(!$('pilotage127').open){zone.replaceChildren();return}
  jeu.replaceChildren(...games.filter(g=>g.dossier&&!g.hidden&&!g.maintenance&&!g.deleted_at).map(g=>new Option(g.name,g.dossier)))
 };
 $('admin').addEventListener('close',()=>{$('pilotage127').open=false;zone.replaceChildren()});
 $('outils127').append(action('Salons et erreurs',direct),action('Consulter le chat',()=>journal()),el('h3','Événement de 24 h'),jeu,el('span','Pièces'),prix,
 action('Publier',async()=>{
  if(!prix.value||!prix.reportValidity()||!jeu.value||!confirm('Remplacer l’événement actuel ?'))return;
  await appel('fete',jeu.value,prix.value);$('avis127').textContent='Événement publié.';bonus127()
 }))
})();
