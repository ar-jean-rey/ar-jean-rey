(()=>{

 const modal=$('multiclub'),body=$('salon'),status=$('statutClub'),uid=stockageJeux.uid;
 const key='salon.'+uid;
 let tournoi='';
 const title=id=>games.find(g=>g.dossier===id)?.name||id;
 const hints={
  'gere-ton-village':'Plante et récolte. En bas, donne une graine à ton voisin.',
  'jeu-de-voiture':'Choisis une voie. Attrape les bonus et évite les obstacles.',
  'clash-royal':'Touche une voie pour envoyer une unité. Détruis la base.',
  'survit-au-zombit':'Vise pour avancer et tirer. Survivez ensemble.',
  'tower-defence':'Posez des tours ensemble pour protéger la route.',
  '2048':'Utilise les quatre flèches. Fais le meilleur score.',
  fish:'Touche les poissons. Les plus rares rapportent plus.',
  snake:'Guide ton serpent. Évite les collisions.',
  agario:'Avance vers les points et absorbe les plus petits.',
  slitherio:'Mange les points. Évite les queues.',
  diepio:'Vise pour tirer et avancer.',memory:'Trouve les paires.',
  echecs:'Touche une pièce puis sa destination. 5 minutes par joueur.',
  'ping-pong':'Glisse pour déplacer ta raquette.'
 };
 let room,match,channels=[],timer,token=0,busy=false;
 const row=(...nodes)=>{const div=el('div','','ligne');div.append(...nodes);return div};
 function stop(){
  match?.stop();match=null;clearInterval(timer);
  channels.splice(0).forEach(ch=>db.removeChannel(ch))
 }
 function reset(){stop();token++;busy=false;room=null;status.textContent='';body.replaceChildren()}
 modal.onclose=()=>{reset();presence()};
 async function call(action,param='',ami=''){
  const {data,error}=action==='suivre'?await db.rpc('social127',{act:'suivre',ref:param}):await db.rpc('club',{action,param,ami});
  if(error)throw Error(error.code==='P0001'?error.message:'Connexion interrompue. Réessaie.');
  return data
 }
 async function act(action,param=room?.code,ami=''){
  if(busy)return;
  if(['creer','public'].includes(action)&&games.some(g=>g.dossier===param&&g.maintenance)){
   status.textContent='Jeu en maintenance.';return
  }
  const t=token;busy=true;
  try{
   const data=await call(action,param,ami);
   if(action==='creer'&&ami)signaux.get(ami)?.send({type:'broadcast',event:'invitation',payload:{}}).catch(()=>{});
   if(t!==token||!modal.open)return;
   status.textContent='';
   if(action==='quitter'){sessionStorage.removeItem(key);modal.close();return}
   if(!games.some(g=>g.dossier===data.jeu&&!g.hidden&&!g.deleted_at))throw Error('Jeu indisponible');
   if(!room&&games.some(g=>g.dossier===data.jeu&&g.maintenance)&&!data.manche)throw Error('Jeu en maintenance.');
   if(data.moi>=0)sessionStorage.setItem(key,data.code);
   status.textContent=[data.pauseModo?'Pause de modération':'',data.verrou?'Salon verrouillé':'',data.avisModo].filter(Boolean).join(' · ');
   if(room&&room.manche===data.manche&&room.code===data.code&&room.noms.length===data.noms.length&&room.jeu===data.jeu&&room.canal===data.canal&&room.places===data.places&&JSON.stringify(room.noms)===JSON.stringify(data.noms)){
    room.pauseModo=data.pauseModo;room.avisModo=data.avisModo;match?.pauseModo?.(data.pauseModo);
    if(!data.manche)room.rafraichir?.();
    return
   }
   if(data.manche && typeof partieClub==="undefined"){
     status.textContent="Chargement du terrain…";
     try{
       for(const fichier of ["jeux/echecs/chess-engine.js","jeux/commun/club/disciplines.js","jeux/commun/club/moteur.js","jeux/commun/club/scene.js","jeux/commun/club/partie.js"]){
         await chargerModule(fichier);
         if(t!==token||!modal.open)return;
       }
     }catch(e){
       if(modal.open&&t===token)body.replaceChildren(button("Réessayer",()=>act(data.moi<0?"regarder":"voir",data.code)),button("Fermer",()=>modal.close()));
       throw e
     }
   }
   stop();room=data;
   if(data.manche){launch(data);match?.pauseModo?.(data.pauseModo)}else lobby(data);
   timer=setInterval(()=>act(action==='suivre'?'suivre':data.moi<0?'regarder':'voir'),data.manche?5000:2000)
  }catch(e){
   if(t!==token)return;
   if(room&&/introuvable|expiré|suspendu|suspendus/.test(e.message)){sessionStorage.removeItem(key);reset();modal.close();toast(e.message);return}
   if(action==='suivre'&&e.message.includes('expiré')){modal.close();return}
   if(e.message.includes('expiré')||e.message.includes('complet')||e.message.includes('suspendus')||e.message.includes('refusé')){
    sessionStorage.removeItem(key);ouvrirClub(room?.jeu);
   }
   status.textContent=e.message
  }finally{if(t===token)busy=false}
 }
 function lobby(r){
  const copy=button('Copier',async()=>{try{await navigator.clipboard.writeText(r.code);copy.textContent='Copié'}catch{status.textContent='Code à partager · '+r.code}});
  body.replaceChildren(row(el('h2',title(r.jeu)),button('Quitter',()=>{if(tournoi===r.code){reset();clan()}else act('quitter')})),
   row(el('strong',r.code,'code'),copy,button('Copier le lien',async()=>{
    const url=new URL(location.pathname,location.origin);url.searchParams.set('clubSalon',r.code);
    try{await navigator.clipboard.writeText(url.href);status.textContent='Lien copié.'}catch{status.textContent=url.href}
   })),el('p',(r.ouvert?'Public':'Privé')+' · '+r.noms.length+' / '+r.places),
   ...r.noms.map((n,i)=>el('p',n+(i===r.moi?' · toi':'')+(!i?' · hôte':''),'place135')));
  if(r.moi<0){body.append(el('small','Spectateur · en attente du lancement'));return}
  if(window.portail128&&tournoi!==r.code)optionsSalon(r);
  if(r.moi===0&&r.noms.length>1){
   const b=button('Lancer',()=>act('lancer'));b.className='principal';body.append(b)
  }else body.append(el('small',r.moi?'En attente du lancement':'En attente d’un adversaire'))
 }
 function optionsSalon(r){
  const menu=el('details',''),etat=el('p',''),jeu=el('select','');
  jeu.setAttribute('aria-label','Prochain jeu');
  const ok=button('Prêt',()=>agir('pret'));
  let n=0;
  async function agir(act,val=''){
   const k=++n;
   const {data,error}=await db.rpc('partie128',{act,ref:r.code,val:String(val)});
   if(room!==r||k!==n)return;
   if(error){if(act!=='voir')status.textContent=error.code==='P0001'?error.message:'Choix indisponible.';return}
   const noms=data.prets.map(i=>r.noms[i-1]);
   ok.textContent=data.prets.includes(r.moi+1)?'Annuler mon choix':'Prêt';
   body.querySelectorAll('.place135').forEach((p,i)=>{
    p.textContent=r.noms[i]+(i===r.moi?' · toi':'')+(!i?' · hôte':'')+(data.prets.includes(i+1)?'  ✓ Prêt':'');
    p.classList.toggle('pret135',data.prets.includes(i+1));
   });
   const votes=Object.entries(data.votes||{}).sort((a,b)=>b[1]-a[1]).map(([id,total])=>title(id)+' × '+total);
   etat.textContent='Prêts · '+(noms.join(', ')||'Personne')+(votes.length?'  /  Votes · '+votes.join(', '):'');
   if(['hote','changer','limite'].includes(act))await actualiser();
   if(act==='annuler')status.textContent='Invitation retirée.'
  }
  async function actualiser(){if(room===r)await act('voir')}
  r.rafraichir=()=>agir('voir').catch(()=>{});
  for(const g of games.filter(g=>!g.hidden&&!g.maintenance&&!g.deleted_at&&capacitesClub[g.dossier]>=r.noms.length))
   jeu.add(new Option(g.name,g.dossier));
  jeu.value=r.jeu;
  menu.append(el('summary',r.moi?'Voter pour un jeu':'Jeu et places'),row(jeu,button('Voter',()=>agir('vote',jeu.value))));
  if(r.moi===0){
   const places=el('select','');places.setAttribute('aria-label','Places');
   for(let i=Math.max(2,r.noms.length);i<=capacitesClub[r.jeu];i++)places.add(new Option(i+' places',i));
   places.value=String(r.places);
   menu.append(row(button('Changer de jeu',()=>agir('changer',jeu.value)),places,button('Appliquer',()=>agir('limite',places.value)),button('Annuler l’invitation',()=>agir('annuler'))));
   r.noms.slice(1).forEach((nom,i)=>menu.append(button('Passer la main à '+nom,()=>{if(confirm('Confier le salon à '+nom+' ?'))agir('hote',i+2)})))
  }
  if(r.moi===0&&r.noms.length<r.places){
   const invites=el('details',''),liste=el('div','');
   invites.append(el('summary','Inviter des amis par chat'),liste);
   invites.ontoggle=async()=>{
    if(!invites.open||liste.childElementCount)return;
    const {data,error}=await db.rpc('jeux_amis',{action:'liste'});
    if(error){liste.textContent='Liste indisponible.';return}
    const amis=(data.liens||[]).filter(a=>a.etat==='ami'),cases=[];
    if(!amis.length){liste.textContent='Aucun ami disponible.';return}
    for(const a of amis){
     const label=el('label',''),c=el('input','');c.type='checkbox';cases.push([c,a]);label.append(c,document.createTextNode(a.pseudo));liste.append(label)
    }
    const envoi=button('Envoyer le code',async()=>{
     const selection=cases.filter(([c])=>c.checked&&!c.disabled);
     if(!selection.length||selection.length>r.places-r.noms.length){status.textContent='Choisis entre 1 et '+(r.places-r.noms.length)+' amis.';return}
     envoi.disabled=true;
     let n=0;
     try{
      for(const [c,a] of selection){
       if(room!==r||!invites.open)break;
       const {error}=await db.rpc('social127',{act:'dire',ref:a.id,val:'Rejoins-moi sur '+title(r.jeu)+' · Code '+r.code});
       if(!error){c.disabled=true;c.checked=false;n++}
       status.textContent=n+' / '+selection.length+' messages envoyés.';
       if(c!==selection.at(-1)[0])await new Promise(resolve=>setTimeout(resolve,1150))
      }
     }finally{envoi.disabled=false}
    });
    liste.append(envoi)
   };
   menu.append(invites)
  }
  body.append(row(ok,etat),menu);r.rafraichir()
 }
 function channel(id,event,fn){
  const ch=db.channel('arcade-'+id);
  channels.push(ch);
  let ready=false;
  ch.on('broadcast',{event},({payload})=>{if(payload?.m===room?.manche)fn(payload)}).subscribe(v=>{ready=v==='SUBSCRIBED'});
  return (event,payload)=>{if(ready)ch.send({type:'broadcast',event,payload:{m:room.manche,...payload}}).catch(()=>{})}
 }
 function filteredState(s,i){
  if(s.id==='memory')return {...s,cards:s.cards.map((v,k)=>s.flips.includes(k)||k in s.done?v:null)};
  if(s.id==='flotte')return {...s,selected:s.selected.map((n,j)=>j===i?n:0),fleets:s.fleets.map((a,j)=>j===i?a:[])};
  if(s.id==='croquis'&&i!==s.turn)return {...s,secret:null};
  return s
 }
 function launch(r){
  const root=el('div','');root.id='match';body.replaceChildren(root);
  const seat=r.moi,host=!seat,hidden=['memory','flotte','croquis'].includes(r.jeu);
  const senders=[],buffer=[];
  let last=0,saved=0,sendMove,received=Date.now();
  function receive({s}){if(room===r&&s?.id===r.jeu&&s.players?.length===r.noms.length){match?.set(s);received=Date.now();if(!r.pauseModo&&!r.avisModo)status.textContent=''}}
  if(host){
   senders.push([-1,channel(r.canal,'vide',()=>{})]);
   r.clefs.forEach((id,i)=>{
    if(!i)return;
    let prev=0;
    const out=channel(id,'commande',({points})=>{
     if(room!==r||!match||!Array.isArray(points)||Date.now()-prev<35)return;
     prev=Date.now();
     for(const p of points.slice(0,64))if(Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]))match.move(i,p[0],p[1],p[2],p[3]??undefined)
    });
    if(hidden||r.noms.length<=4)senders.push([i,out])
   })
  }else{
   if(seat>0)sendMove=channel(r.clefs[0],'etat',receive);
   if((!hidden&&r.noms.length>4)||seat<0)channel(r.canal,'etat',receive);
  }
  const cache=key+'.'+r.code+'.'+r.manche;
  function sync(s){
   const now=Date.now();if(now-last<(s.win!==null?850:hidden?Math.max(165,senders.length*65):130))return;last=now;
   for(const [i,out] of senders)out('etat',{s:filteredState(s,i)});
   if(now-saved>2000){try{sessionStorage.setItem(cache,JSON.stringify(s))}catch{}saved=now}
  }
  match=partieClub(root,r.jeu,{net:r,name:title(r.jeu)+(seat<0?' · Spectateur':''),hint:hints[r.jeu],
   send:(x,y,cmd,power)=>{if(buffer.length<64)buffer.push([x,y,cmd,power])},sync,again:()=>act('lancer'),
   leave:()=>{if(tournoi===r.code){reset();clan();return}if(host&&!confirm('Fermer la partie pour tous ?'))return;act('quitter')}});
  const reactions=['👏','😂','👍','Bravo !','Bien joué !','Merci !','Revanche ?'],affiche=el('output','');
  let dernier=0,nettoyage;
  const montrer=emoji=>{
   if(!reactions.includes(emoji)||room!==r)return;
   affiche.textContent=emoji;clearTimeout(nettoyage);nettoyage=setTimeout(()=>affiche.textContent='',1800)
  };
  if(r.canal){
   const envoyer=channel('reactions-'+r.canal,'reaction',p=>montrer(p.emoji));
   const barre=row(affiche);barre.classList.add('reactions125');
   if(seat>=0)for(const e of reactions)barre.append(button(e,()=>{
    if(Date.now()-dernier<1300)return;
    dernier=Date.now();montrer(e);envoyer('reaction',{emoji:e})
   }));
   root.append(barre);root.addEventListener('demande127',()=>barre.lastElementChild.click())
  }
  presence();
  if(host){try{match.set(JSON.parse(sessionStorage.getItem(cache)))}catch{}}
  else{
   const id=setInterval(()=>{
    if(room!==r||!match){clearInterval(id);return}
    if(sendMove&&buffer.length)sendMove('commande',{points:buffer.splice(0)});
    if(Date.now()-received>3500)status.textContent='En attente de l’hôte…'
   },125)
  }
 }
 async function clan(action='voir',param=''){
  const t=++token;
  status.textContent='Chargement…';
  try{
   const {data:e,error}=await db.rpc('equipe',{action,param});
   if(t!==token||!modal.open)return;
   if(error)throw Error(error.code==='P0001'?error.message:'Clan indisponible');
   status.textContent='';
   if(action==='jouer'&&e.salon){tournoi=e.salon;return act('voir',e.salon)}
   body.replaceChildren(row(el('h2',e.nom||'Équipe'),button('Retour',()=>ouvrirClub())));
   if(!e.code){
    const name=el('input',''),code=el('input','');
    name.placeholder='Nom de l’équipe';name.maxLength=24;code.placeholder='Code de l’équipe';code.maxLength=8;
    body.append(el('p','Crée une équipe de 4 et partage son code.'),
      row(name,button('Créer',()=>clan('creer',name.value))),
      row(code,button('Rejoindre',()=>clan('rejoindre',code.value))));
    return
   }
   body.append(row(el('strong',e.code,'code'),button('Actualiser',()=>clan())),
    ...e.noms.map((nom,i)=>el('p',(i+1)+' · '+nom+(i===0?' · Capitaine':'')+(i+1===e.place?' · toi':''))));
   body.append(button('Quitter l’équipe',()=>{if(confirm('Quitter cette équipe ?'))clan('quitter')}))
  }catch(e){status.textContent=e.message}
 }
 window.ouvrirClub=(id='dames',friend)=>{
  if(window.entree139?.()===false)return;
  reset();if(!modal.open)modal.showModal();
  body.append(row(el('h2','Multijoueur'),button('Fermer',()=>modal.close())));
  if(!db||!uid){status.textContent='Connecte-toi à ton compte pour jouer en ligne.';return}
  const choice=el('select','');choice.setAttribute('aria-label','Jeu en ligne');
  const list=el('div',''),hint=el('p','');
  for(const g of games.filter(g=>capacitesClub[g.dossier]&&!g.hidden&&!g.deleted_at).sort((a,b)=>a.name.localeCompare(b.name,'fr')))
   choice.add(new Option(g.name+' · '+capacitesClub[g.dossier]+' max',g.dossier));
  choice.value=id;if(!choice.value)choice.selectedIndex=0;
  body.append(choice,hint);
  async function refresh(){
   const game=choice.value;
   hint.textContent=(hints[game]?'Variante rapide · '+hints[game]:guidesJeux[game]?.[1]||'')+' Partie amicale hors classement.';
   if(friend)return;
   try{
    const cycle=++version;
    const rooms=await call('liste',game);
    if(cycle!==version||room||!modal.open)return;
    rooms.sort((a,b)=>Number(!!a.manche)-Number(!!b.manche)||b.inscrits-a.inscrits);
    if(choice.value!==game)return;
    list.replaceChildren(...rooms.map(r=>row(el('span',r.code+' · '+r.inscrits+' / '+r.places+(r.manche?' · En cours':' · Ouvert')),button(r.manche?'Regarder':'Rejoindre',()=>act(r.manche?'regarder':'entrer',r.code)))));
    if(!rooms.length)list.textContent='Aucun salon public pour ce jeu.'
   }catch(e){if(list.isConnected)list.textContent=e.message}
  }
  let version=0;
  choice.onchange=refresh;refresh();
  if(!friend)timer=setInterval(()=>{
    if(!busy&&!document.hidden&&modal.open&&!room&&list.isConnected&&!list.contains(document.activeElement))refresh()
  },12000);
  if(friend){
    const inviter=button('Inviter '+friend.pseudo,()=>act('creer',choice.value,friend.id));
    inviter.className='principal';
    body.append(inviter);
    return
  }
  const code=el('input','');code.maxLength=6;code.placeholder='Code';code.setAttribute('aria-label','Code du salon');
  code.autocomplete='off';
  code.oninput=()=>{code.value=code.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
  function rejoindre(action){
    if(!/^[A-Z0-9]{6}$/.test(code.value)){status.textContent='Saisis les six caractères du salon.';code.focus();return}
    act(action,code.value)
  }
  const join=()=>rejoindre('entrer');
  code.onkeydown=e=>{if(e.key==='Enter')join()};
  const modes=el('div','','modesSalon');
  function ajouterMode(bouton,description){
    bouton.append(el('small',description));
    modes.append(bouton);
  }
  ajouterMode(button('Créer un salon privé',()=>act('creer',choice.value)),'Sur invitation, par lien ou avec le code.');
  ajouterMode(button('Créer un salon public',()=>act('public',choice.value)),'Ton salon apparaît dans la liste des parties.');
  body.append(modes,
   row(code,button('Rejoindre',join),button('Regarder',()=>rejoindre('regarder'))));
  const prev=sessionStorage.getItem(key);if(prev)body.append(button('Reprendre · '+prev,()=>act('voir',prev)));
  list.className='public135';
  body.append(button('Équipe',()=>clan()),row(el('h3','Salons publics'),button('Actualiser',refresh)),list)
 };
 $('enLigne').onclick=()=>ouvrirClub();
 // Un signal réveille le destinataire. Seul le serveur fournit le code.
 const signaux=new Map();
 let signalRecu=0;
 function ecouter(amis){
  const liens=Object.keys(amis).slice(0,20);
  for(const [id,ch] of signaux)if(!liens.includes(id)){db.removeChannel(ch);signaux.delete(id)}
  for(const id of liens)if(!signaux.has(id)){
   const ch=db.channel('invitation-'+id);
   ch.on('broadcast',{event:'invitation'},()=>{
    if(Date.now()-signalRecu>2000){signalRecu=Date.now();presence()}
   }).subscribe();
   signaux.set(id,ch)
  }
 }
 let invitationsVues=new Set();
 async function presence(){
  if(!db||!uid)return;
  try{
   const data=await call('presence',document.hidden?'absent':(match&&room?.jeu)||current?.dossier||'');
   window.actualiserActifs?.();
   ecouter(data.amis);window.amisClub=data.amis;window.salonsAmis=data.ouverts;
   if(data.populaires&&String(window.topClub)!==String(data.populaires)){window.topClub=data.populaires;render()}
   $('presents').textContent=data.total+' en ligne · '+Object.keys(data.amis).length+(Object.keys(data.amis).length===1?' ami':' amis');
   for(const v of data.invitations)if(!invitationsVues.has(v.code)&&(!window.portail128||read("statut128","")!=="Ne pas déranger"))window.toast?.((v.nom||'Un ami')+' t’invite · '+title(v.jeu));
   invitationsVues=new Set(data.invitations.map(v=>v.code));
   $('invitations').replaceChildren(...data.invitations.map(v=>button((v.nom||'Invitation')+' · '+title(v.jeu)+' · Rejoindre',()=>{ouvrirClub(v.jeu);act('entrer',v.code)})))
  }catch{$('presents').textContent=''}
 }
 window.observer127=code=>{reset();if(!modal.open)modal.showModal();act('suivre',code)};
 window.majPresence=presence;
 window.rejoindreAmi=code=>{ouvrirClub();act('entrer',code)};
 document.addEventListener('visibilitychange',presence);
 let retour=null;
 window.addEventListener('offline',()=>{
   if(!room||!modal.open)return;
   retour={code:room.code,watch:room.moi<0};
   if(match&&room.moi===0)try{sessionStorage.setItem(key+'.'+room.code+'.'+room.manche,JSON.stringify(match.state))}catch{}
   stop();token++;busy=false;status.textContent='Hors ligne · reconnexion automatique…'
 });
 async function reprendre(){
  if(!retour||!modal.open||room?.code!==retour.code){retour=null;return}
  if(!navigator.onLine)return;
  const cible=retour;room=null;
  await act(cible.watch?'regarder':'voir',cible.code);
  if(!room&&retour===cible&&modal.open&&status.textContent.includes('Connexion')){
   room={code:cible.code,moi:cible.watch?-1:1};setTimeout(reprendre,2500)
  }else retour=null
 }
 window.addEventListener('online',()=>{presence();reprendre()});
 const lien=new URL(location.href).searchParams.get('clubSalon');
 if(lien&&/^[a-z0-9]{6}$/i.test(lien)){
  const entrer=()=>{
   if(document.body.classList.contains('avantProfil')||!games.length)return;
   clearInterval(attente);
   if(!uid){status.textContent='Connecte-toi pour rejoindre le salon.';ouvrirClub();return}
   const url=new URL(location.href);url.searchParams.delete('clubSalon');history.replaceState(null,'',url);
   rejoindreAmi(lien.toUpperCase())
  };
  const attente=setInterval(entrer,400)
 }
 presence();setInterval(()=>{if(!document.hidden)presence()},10000);
 const game=new URL(location.href).searchParams.get('club');
 if(!lien&&uid&&capacitesClub[game]){const attenteJeu=setInterval(()=>{if(!document.body.classList.contains("avantProfil")&&games.length){clearInterval(attenteJeu);ouvrirClub(game)}},400)}
})();
