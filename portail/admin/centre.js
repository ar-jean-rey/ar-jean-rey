(()=>{
 const uid=stockageJeux.uid;
 if(!uid||!db)return;
 const box=$('centre139'),nav=$('nav139'),body=$('page139'),status=$('etat139'),launch=$('centreBtn'),heading=$('titre139');
 let me,tab='',seq=0,refresh=null,previous=0;
 const can=k=>!me?.mfa&&me?.perms.includes(k)&&(k!=='owner'||uid===ADMIN_ID);
 const staff=()=>!me?.mfa&&me?.perms.some(k=>k!=='test'&&can(k));
 const admin=$('admin'),archives=$('arbitrage');
 function resetSections(){
  if(!admin.hidden){
   admin.hidden=true;
   admin.dispatchEvent(new Event('close'));
   $('inbox').hidden=true
  }
  archives.hidden=true;body.hidden=false
 }
 const tools={catalog:'Catalogue',profilsAdmin:'Comptes',direct:'Activité',messages:'Suggestions',options:'Décor',archives:'Archives'};
 async function tool(key){
  if(!can('owner'))return;
  open(tools[key],tools[key],()=>tool(key));body.hidden=true;
  if(key==='archives'){archives.hidden=false;archives.scrollTop=0;return window.archives140()}
  admin.dataset.page=key;admin.hidden=false;admin.scrollTop=0;
  await refreshAdmin(key)
 }
 window.aideComptes140=async()=>{
  try{await sync();if(me?.mfa)return await security();
   if(can('owner')){$('aideAdmin').open=true;await tool('profilsAdmin')}
  }catch(e){toast(e.message)}
 };
 const date=d=>d?new Date(d).toLocaleString('fr-BE',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
 const game=g=>games.find(x=>x.dossier===g)?.name||g;
 const active=m=>!m.annule&&!m.attente&&(!m.fin||Date.parse(m.fin)>Date.now());
 const info=t=>el('small',t),title=t=>el('h3',t),p=t=>el('p',t);
 const wrap=(cls,...nodes)=>{const a=el('div','',cls);a.append(...nodes.filter(Boolean));return a};
 const row=(...nodes)=>wrap('r139',...nodes),card=(...nodes)=>wrap('c139',...nodes);
 const input=(label,value='',type='text')=>{const a=el('input','');a.type=type;a.placeholder=label;a.setAttribute('aria-label',label);a.value=value;return a};
 const select=(label,items)=>{const a=el('select','');a.setAttribute('aria-label',label);for(const x of items)a.add(Array.isArray(x)?new Option(x[1],x[0]):new Option(x,x));return a};
 const area=(hint,value='')=>{const a=el('textarea','');a.maxLength=1200;a.placeholder=hint;a.setAttribute('aria-label',hint);a.value=value;return a};
 const field=(label,a)=>{const b=el('label',label);b.append(a);return b};
 const check=(name,on=false)=>{const a=input(name,'','checkbox');a.checked=on;return [a,row(a,el('span',name))]};
 async function api(op,args={}){
  const {data,error}=await db.rpc('centre139',{op,args});
  if(error)throw Error(error.code==='P0001'?error.message:'Action impossible. Vérifie tes droits et ta connexion.');
  return data
 }
 function action(label,fn,cls=''){
  const b=button(label,async()=>{
   if(b.disabled)return;
   b.disabled=true;status.textContent='';
   try{await fn()}catch(e){status.textContent=e.message;status.scrollIntoView?.({block:'nearest'})}
   finally{b.disabled=false}
  });b.className=cls;b.type='button';return b
 }
 function open(name,key=name,again=null){
  resetSections();seq++;tab=key;refresh=again;heading.textContent=name;status.textContent='';body.replaceChildren();body.scrollTop=0;
  if(!box.open)box.showModal();
  menu();return seq
 }
 function list(items,render,zone=body){
  if(!items.length)zone.append(info('Rien à afficher pour le moment.'));
  for(const a of items)zone.append(render(a))
 }
 async function page(name,op,render,args={},key=name){
  const i=open(name,key,()=>page(name,op,render,args,key));body.append(info('Chargement…'));
  const d=await api(op,args);if(seq!==i)return;
  body.replaceChildren();render(d)
 }
 function filter(items,render,into=body){
  const q=input('Rechercher…','','search'),zone=wrap('pile139');
  q.oninput=()=>{zone.replaceChildren();list(items.filter(a=>norm(JSON.stringify(a)).includes(norm(q.value))),render,zone)};
  into.append(q,zone);q.oninput()
 }
 function tag(t,c){const a=el('span',t,'tag139');if(c)a.style.color=c;return a}
 const fail=t=>{throw Error(t)};
 function decision(label,op,args,after,reason=true){
  return action(label,async()=>{
   const text=reason?prompt(label+' · indique le motif')?.trim():args.text;
   if(reason&&!text)return;
   if(!confirm(label+' ?'))return;
   await api(op,{...args,text});await after();status.textContent='Modification enregistrée.'
  })
 }
 function menu(){
  nav.replaceChildren();
  const link=(name,fn,right)=>{if(!right||can(right)){
   const b=action(name,fn);if(name===tab)b.setAttribute('aria-current','page');nav.append(b)
  }};
  const group=t=>nav.append(el('strong',t,'g140'));
  $('grade140').textContent=me.role;$('grade140').style.color=me.color||'';
  if(me.mfa)return link('Sécurité',security);
  if(staff()){
   link('Vue générale',dashboard);
   if(['players','tickets','penalty','chat','rooms','scores'].some(can))group('Modération');
   link('Joueurs',()=>players(),'players');link('Signalements',()=>tickets('Signalement'),'tickets');
   link('Assistance',()=>tickets('Assistance'),'tickets');
   if(can('tickets'))link('Recours',()=>tickets('Recours'),'appeals');
   link('Sanctions',sanctions,'penalty');link('Messages',messages,'chat');link('Salons',rooms,'rooms');
   link('Anti-triche',scores,'scores');
   if(['staff','log','config','owner'].some(can))group('Administration');
   link('Équipe',team,'staff');link('Journal',logs,'log');link('Réglages',options,'config');
   if(can('owner'))for(const [k,name] of Object.entries(tools))link(name,()=>tool(k));
   group('Mon compte')
  }
  link('Notifications',alerts);link('Mes demandes',()=>tickets());link('Règlement',rules);
  if(can('test'))link('Tests',()=>form('Assistance','Bug'));
  link('Sécurité',security);
  const selected=nav.querySelector('[aria-current]');
  if(selected)selected.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function dashboard(){return page('Vue générale','dashboard',d=>{
  const stats=wrap('stats139');
  for(const [v,t] of [[d.online,'En ligne'],[d.rooms,'Salons'],[me.open,'Dossiers ouverts'],[d.active,'Joueurs sanctionnés']])stats.append(card(el('strong',v),info(t)));
  const bars=wrap('bars139'),max=Math.max(1,...d.days.map(x=>x.total));
  for(const x of d.days){
   const b=el('div','');b.style.height=(3+65*x.total/max)+'px';
   bars.append(wrap('bar139',info(x.total),b,info(new Date(x.jour).toLocaleDateString('fr',{weekday:'short'}))))
  }
  body.append(stats,card(title('Sanctions sur 7 jours'),bars),card(title('Équipe en ligne'),p(d.staff.filter(s=>s.online).map(s=>s.nom).join(' · ')||'Personne pour le moment')));
  if(can('config'))body.append(action('Gérer le mode urgence',options));
  body.append(title('Joueurs par jeu · 7 jours'));list(d.games,x=>row(p(game(x.jeu)),tag(x.total)))
 })}
 function alerts(){return page('Notifications','avis',d=>{
  body.append(row(action('Mes demandes',()=>tickets()),action('Demander de l’aide',()=>form(),'main139')));
  list(me.measures,measure);list(d,x=>card(info(date(x.ts)),p(x.contenu)));sync().catch(()=>{})
 })}
 function rules(){
  open('Règlement');
  body.append(card(title('Pour jouer ensemble'),p(me.rules),me.accept?tag('Accepté'):action('Lire et accepter le règlement',async()=>{
   await api('accepter',{id:me.version});await sync();box.close();toast('Règlement accepté. Tu peux jouer.')
  },'main139')))
 }
 async function security(){
  const i=open('Sécurité du compte','Sécurité',security);
  const mfa=db.auth.mfa;
  if(!mfa)return body.append(info('Service de double authentification indisponible.'));
  const {data,error}=await mfa.listFactors();
  if(seq!==i)return;
  if(error)fail('Impossible de charger les appareils.');
  const device=data.totp?.find(x=>x.status==='verified');
  function verify(id){
   const code=input('Code à six chiffres');code.inputMode='numeric';code.maxLength=6;code.autocomplete='one-time-code';
   body.append(card(field('Code de ton application',code),action('Vérifier',async()=>{
    if(!/^\d{6}$/.test(code.value))fail('Entre les six chiffres du code.');
    const {error}=await mfa.challengeAndVerify({factorId:id,code:code.value});code.value='';
    if(error)fail('Code refusé ou expiré. Réessaie avec le nouveau code.');
    location.reload()
   },'main139')))
  }
  if(me.mfa){
   body.append(p('Vérifie ton identité pour ouvrir les outils de modération.'));
   if(device)verify(device.id);else body.append(info('Appareil indisponible. Reconnecte-toi.'));
   return
  }
  if(device)body.append(card(title('Double authentification activée'),info('Ton application protège l’accès au centre.')));
  else if(staff())body.append(card(title('Protéger le centre de modération'),p('Prévois une application d’authentification et conserve son accès. Le code sera demandé lors des prochaines connexions.'),
   action('Configurer la double authentification',async()=>{
    const r=await mfa.enroll({factorType:'totp',friendlyName:'Centre '+Date.now()});
    if(r.error)fail('Configuration impossible. Réessaie depuis une session récente.');
    if(i!==seq)return;
    const qr=el('img','');qr.alt='QR code privé à scanner avec ton application';qr.src=r.data.totp.qr_code;
    body.replaceChildren(card(title('Scanne ce code sans le partager'),qr));
    verify(r.data.id)
   })));
  body.append(action('Déconnecter mes autres sessions',async()=>{
   if(!confirm('Déconnecter tes autres appareils ?'))return;
   const {error}=await db.auth.signOut({scope:'others'});if(error)fail('Déconnexion impossible');
   status.textContent='Les autres sessions ne seront plus renouvelées.'
  }))
 }
 async function imageData(file){
  if(!file)return;
  if(file.size>5000000||!/^image\/(jpeg|png|webp)$/.test(file.type))fail('Choisis une image JPG, PNG ou WebP de moins de 5 Mo.');
  const im=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,1100/Math.max(im.width,im.height));
  canvas.width=Math.max(1,Math.round(im.width*scale));canvas.height=Math.max(1,Math.round(im.height*scale));
  canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);im.close();
  const data=canvas.toDataURL('image/jpeg',.68);if(data.length>350000)fail('Capture trop lourde. Recadre-la.');return data
 }
 function form(kind='Assistance',category='',link,id){
  open(kind==='Recours'?'Faire appel':'Nouvelle demande','Mes demandes');
  const cats=select('Catégorie',kind==='Signalement'?['Harcèlement','Insultes','Spam','Triche','Photo de profil','Menace','Données privées','Autre']:kind==='Recours'?['Contestation']:['Connexion','Mot de passe oublié','Bug','Question','Autre']);
  if(category)cats.value=category;
  const text=area('Décris le problème sans indiquer de mot de passe ni de coordonnées.',kind==='Recours'?'Mesure #'+id+' · ':'');
  const file=input('Capture','','file');file.accept='image/jpeg,image/png,image/webp';
  body.append(card(tag(kind),field('Catégorie',cats),field('Description',text),field('Capture facultative',file),
   info('Masque les informations privées. L’équipe chargée du dossier pourra consulter cette image.'),
   action('Envoyer',async()=>{
    if(text.value.trim().length<4)fail('Décris le problème.');
    const number=await api('ouvrir',{kind,category:cats.value,text:text.value,link,id:kind==='Signalement'?id:undefined,image:await imageData(file.files[0])});
    await ticket(number);status.textContent='Demande transmise à l’équipe.'
   },'main139')))
 }
 window.signal139=(link,id)=>form('Signalement',id?'Insultes':'',link,id);
 function tickets(kind){
  const name=kind==='Signalement'?'Signalements':kind||'Mes demandes';
  return page(name,kind?'dossiers':'perso',data=>{
   if(!kind)body.append(row(action('Nouvelle demande',()=>form(),'main139'),action('Mes sanctions et recours',alerts)));
   const rows=data.filter(x=>!kind||x.type===kind);
   const group=select('État',['Tous','Ouvert','En cours','Résolu']),zone=wrap('pile139');
   group.onchange=()=>{
    zone.replaceChildren();
    filter(rows.filter(x=>group.value==='Tous'||x.etat===group.value),x=>card(
      row(tag('#'+x.id),tag(['','Normal','Important','Urgent'][x.priorite],x.priorite===3?'#ffa28f':''),info(x.etat)),
      title(x.categorie),p(x.sujet),info([date(x.maj),x.responsable,x.lot&&kind==='Signalement'?'Incident #'+x.lot:''].filter(Boolean).join(' · ')),
      action('Ouvrir',()=>ticket(x.id,name))),zone)
   };
   body.append(group,zone);group.onchange()
  })
 }
 function photo(url){
  if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url||''))return;
  const a=el('img','');a.alt='Image à examiner';a.src=url;return a
 }
 async function ticket(id,key='Mes demandes'){
  const i=open('Dossier #'+id,key,()=>ticket(id,key));
  const d=await api('dossier',{id});if(seq!==i)return;
  body.append(card(row(tag(d.etat),info(date(d.ts))),title(d.categorie),info([d.joueur,d.signale].filter(Boolean).join(' → ')),p(d.contenu),
   d.extrait&&p('Message signalé · '+d.extrait),photo(d.preuve),d.uid&&can('players')&&action('Fiche joueur',()=>profile(d.uid))));
  for(const x of d.threads)body.append(card(info(x.nom+' · '+date(x.ts)),p(x.text)));
  if(d.etat!=='Résolu'){
   const a=area('Ta réponse');
   if(!d.mine){const model=select('Réponses rapides',['Réponses rapides','Nous examinons ta demande.','Peux-tu préciser le jeu et le moment du problème ?','Merci, le problème est corrigé.']);model.onchange=()=>{if(model.selectedIndex)a.value=model.value};body.append(model)}
   body.append(a,action('Répondre',async()=>{await api('repondre',{id,text:a.value});await ticket(id,key)},'main139'))
  }
  if(!d.mine&&can('tickets')){
   const stats=await api('dashboard');if(seq!==i)return;
   const who=select('Responsable',stats.staff.map(s=>[s.uid,s.nom+' · '+s.grade])),pri=select('Priorité',[[1,'Normal'],[2,'Important'],[3,'Urgent']]),state=select('État',['Ouvert','En cours','Résolu']);
   who.value=uid;pri.value=d.priorite;state.value=d.etat;
   body.append(card(title('Traitement'),field('Attribuer à',who),row(pri,state),action('Enregistrer',async()=>{await api('traiter',{id,uid:who.value,kind:state.value,priority:pri.value});await ticket(id,key)})))
  }
 }

 function players(query=''){
  return page('Joueurs','joueurs',d=>{
   const q=input('Pseudo ou identifiant',query,'search');q.onkeydown=e=>{if(e.key==='Enter')players(q.value)};
   body.append(row(q,action('Chercher',()=>players(q.value))));
   list(d,x=>card(row(title(x.nom),tag(x.grade,x.couleur)),info('Inscription · '+date(x.cree)+' · Connexion · '+date(x.connexion)),action('Voir la fiche',()=>profile(x.uid))))
  },{text:query})
 }
 function measure(m){
  const remaining=m.fin?Math.max(0,Math.ceil((Date.parse(m.fin)-Date.now())/60000)):0;
  const state=m.annule?'Annulée':m.attente?'À confirmer':!active(m)?'Terminée':m.fin?Math.floor(remaining/60)+' h '+remaining%60+' min':m.genre==='pseudo'?'Changement requis':'Permanente';
  const actions=row();
  if(m.cible&&can('penalty')&&(active(m)||m.attente)){
   if(m.attente&&m.auteur!==uid&&can('approve'))actions.append(decision('Confirmer le bannissement','valider',{id:m.id},sanctions));
   actions.append(decision('Lever la mesure','lever',{id:m.id},sanctions))
  }else if(!m.cible)actions.append(action('Faire appel',()=>form('Recours','',null,m.id)));
  return card(row(tag('SAN-'+m.id),info(state)),title([m.nom,m.genre].filter(Boolean).join(' · ')),p(m.motif),info(date(m.debut)+(m.fin?' → '+date(m.fin):'')),actions)
 }
 function sanctions(){return page('Sanctions','sanctions',d=>filter(d,measure))}
 function journal(x){return card(info(date(x.ts)),row(tag(x.op),p([x.nom,x.joueur].filter(Boolean).join(' → '))),p(x.detail))}
 function logs(){return page('Journal','journal',d=>filter(d,journal))}
 function profile(id){
  const back=()=>profile(id);
  return page('Fiche joueur','fiche',d=>{
   const protectedUser=id===uid||d.grade==='Fondateur';
   body.append(card(row(title(d.nom),tag(d.grade)),info(id),d.fin&&info('Fin du grade · '+date(d.fin)),photo(d.photo),p(d.list.filter(x=>active(x)&&x.genre==='avertissement').length+' avertissement(s) actif(s)')));
   if(!protectedUser){
    const ops=row(decision('Note privée','note',{uid:id},back));
    if(can('profile'))ops.append(decision('Retirer la photo','photo',{uid:id},back),decision('Exiger un nouveau pseudo','pseudo',{uid:id},back));
    body.append(ops);
    if(can('penalty')||can('warning')){
     const kind=select('Mesure',can('penalty')?[['avertissement','Avertissement'],['muet','Couper le chat'],['creation','Bloquer la création de salons'],['salons','Suspendre le multijoueur'],['profil','Verrouiller le profil'],['classement','Exclure des classements'],['compte','Suspendre le compte']]:['avertissement']);
     const length=select('Durée',[[5,'5 minutes'],[30,'30 minutes'],[60,'1 heure'],[720,'12 heures'],[1440,'24 heures'],[4320,'3 jours'],[10080,'7 jours'],[43200,'30 jours'],[-1,'Personnalisée'],...(can('approve')?[[0,'Bannissement · double validation']]:[])]);
     length.value='1440';
     const custom=input('Durée en minutes',60,'number'),reason=area('Motif visible par le joueur');custom.hidden=true;custom.min=1;length.onchange=()=>custom.hidden=length.value!=='-1';
     body.append(card(title('Nouvelle mesure'),row(kind,length),custom,reason,action('Examiner et appliquer',async()=>{
      const minutes=length.value==='-1'?Number(custom.value):Number(length.value);
      if(!Number.isInteger(minutes)||minutes<0||(!minutes&&(length.value!=='0'||kind.value!=='compte')))fail('Choisis une durée valide. Le bannissement est réservé aux comptes.');
      if(reason.value.trim().length<4)fail('Précise le motif.');
      if(!confirm(d.nom+' · '+kind.selectedOptions[0].text+' · '+(minutes?minutes+' min':'Soumettre à un second responsable')+'\n'+reason.value))return;
      await api('sanction',{uid:id,kind:kind.value,text:reason.value,minutes});await back()
     },'danger139')))
    }
    if(can('owner')){
     const roles=select('Grade',d.roles),minutes=input('Minutes',0,'number');roles.value=d.grade;
     body.append(card(title('Grade'),roles,field('Durée en minutes · 0 pour permanent',minutes),action('Modifier le grade',async()=>{
      const text=prompt('Motif du changement de grade pour '+d.nom);
      if(text&&confirm('Attribuer le grade '+roles.value+' à '+d.nom+' ?')){await api('grade',{uid:id,kind:roles.value,minutes:+minutes.value,text});await back()}
     })))
    }
    if(can('scores')){
     const amount=input('Correction de −500 à 500',0,'number'),g=select('Jeu',games.filter(x=>x.dossier).map(x=>[x.dossier,x.name]));
     body.append(card(title('Bonus serveur · '+(d.pieces||0)+' pièces'),row(amount,action('Corriger',async()=>{
      const text=prompt('Justification de la correction');if(text&&confirm('Appliquer '+amount.value+' pièces à '+d.nom+' ?')){await api('pieces',{uid:id,amount:+amount.value,text});await back()}
     })),row(g,action('Examiner un score',async()=>{
      const text=prompt('Pourquoi faut-il vérifier ce résultat ?');if(text){await api('score',{uid:id,kind:'En attente',game:g.value,text});await scores()}
     }))))
    }
   }
   body.append(title('Mesures'));list(d.list,measure);body.append(title('Historique et notes'));list(d.history,journal)
  },{uid:id},'Joueurs')
 }
 function messages(){return page('Messages','messages',d=>{
  body.append(info(uid===ADMIN_ID?'Messages récents · accès réservé au fondateur':'Seuls les messages signalés dans un dossier ouvert sont visibles.'));
  filter(d,m=>card(row(title(m.nom),info(date(m.instant))),p(m.message),row(...[m.masque?'Restaurer':'Masquer','Supprimer'].map(kind=>decision(kind,'message',{id:m.id,kind},messages)),can('players')&&action('Fiche',()=>profile(m.uid)))))
 })}
 function scores(){return page('Anti-triche','scores',d=>{
  body.append(info('Un signal ne prouve pas une triche. Seules les décisions humaines modifient la visibilité des résultats ici.'));
  filter(d,x=>card(row(tag(x.etat),info(date(x.ts))),title(x.nom+' · '+(x.jeu==='@pieces'?'Pièces':game(x.jeu))),p(x.motif),info('Record · '+(x.record??'—')+' · Secondes · '+(x.temps??'—')),
   row(...(x.jeu==='@pieces'?['Validé']:['En attente','Retiré','Validé']).map(kind=>decision(kind,'score',{kind,uid:x.uid,game:x.jeu},scores)),can('players')&&action('Fiche',()=>profile(x.uid)))))
 })}
 function rooms(){return page('Salons','salons',data=>{
  list(data,x=>{
   const op=(kind,label=kind,id)=>decision(label,'salon',{kind,code:x.code,uid:id},rooms,kind==='Avertir');
   const b=card(row(title(game(x.jeu)),tag(x.code),info((x.prive?'Privé':'Public')+' · '+Math.max(0,Math.floor((Date.now()-Date.parse(x.debut))/60000))+' min')),
    x.avis&&p(x.avis),row(op('Verrou',x.locked?'Déverrouiller':'Verrouiller'),op('Pause',x.pause?'Reprendre':'Pause'),op('Avertir'),x.avis&&op('Effacer'),op('Fermer','Fermer le salon')));
   for(const a of x.players)b.append(row(info(a.nom+(a.host?' · Hôte':'')),!a.host&&!x.match&&op('Hôte','Nommer hôte',a.uid),can('players')&&action('Fiche',()=>profile(a.uid))));
   for(const e of x.history||[])b.append(info(e));return b
  })
 })}
 function team(){return page('Équipe','dashboard',d=>{
  list(d.staff,x=>card(row(tag(x.grade),title(x.nom),info(x.online?'En ligne':'Hors ligne')),can('players')&&action('Fiche',()=>profile(x.uid))));
  if(!can('owner'))return;
  const name=input('Nom du grade'),color=input('Couleur','#b6c6ff','color'),rights=[];
  const b=card(title('Créer un grade'),row(name,color));
  for(const [key,label] of Object.entries({tickets:'Traiter les tickets',players:'Fiches et notes',warning:'Avertir',rooms:'Salons',chat:'Messages signalés',penalty:'Sanctions',appeals:'Recours',log:'Historique',scores:'Scores et bonus',test:'Tester et signaler un bug'})){
   const [c,line]=check(label);rights.push([key,c]);b.append(line)
  }
  b.append(action('Créer le grade',async()=>{
   if(!confirm('Créer ce grade avec les droits cochés ?'))return;
   await api('role',{kind:name.value,color:color.value,rights:rights.filter(x=>x[1].checked).map(x=>x[0])});await team();status.textContent='Grade disponible dans les fiches joueurs.'
  }));body.append(b)
 })}
 function options(){return page('Réglages','options',d=>{
  const [em,e]=check('Urgence · fermer l’accès public, bloquer les liens et ralentir le chat',d.urgence),[pub,b]=check('Autoriser les salons publics',d.publics),[f,l]=check('Filtrer les insultes',d.filtre),slow=input('Secondes',d.lent,'number');
  const local=v=>v?new Date(Date.parse(v)-new Date(v).getTimezoneOffset()*60000).toISOString().slice(0,16):'';
  const start=input('Début',local(d.debut),'datetime-local'),end=input('Fin',local(d.fin),'datetime-local'),reg=area('Règlement',d.regle),msg=area('Annonce officielle');
  body.append(card(title('Sécurité'),e,b,l,field('Intervalle entre les messages · 1 à 120 s',slow),title('Maintenance programmée'),field('Début',start),field('Fin',end),field('Règlement · toute modification demande un nouvel accord',reg),
   action('Enregistrer',async()=>{
    if(!confirm('Appliquer ces réglages à tout le site ?'))return;
    await api('config',{slow:+slow.value,filter:f.checked,public:pub.checked,emergency:em.checked,start:start.value?new Date(start.value).toISOString():null,end:end.value?new Date(end.value).toISOString():null,text:reg.value});await options()
   },'main139')),card(title('Notifications officielles'),msg,action('Publier pour tous',async()=>{
    if(confirm('Publier ce message pour tous les joueurs ?')){await api('annonce',{text:msg.value});msg.value='';status.textContent='Notification publiée.'}
   })),row(title('Sauvegardes'),decision('Sauvegarder','sauver',{},options,false)));
  for(const a of d.copies||[])body.append(row(info(date(a.ts)),decision('Restaurer','restaurer',{id:a.id},options,false)))
 })}
 async function sync(){
  const data=await api('moi');
  if(!data?.role||!Array.isArray(data.measures))return;
  if(me&&(data.open>me.open||data.unread>me.unread))toast(data.open>me.open?'Nouveau dossier à traiter':'Nouvelle notification');
  const changed=me&&(me.role!==data.role||!!me.mfa!==!!data.mfa||String(me.perms)!==String(data.perms));
  me=data;const nb=me.unread+me.open;
  launch.hidden=false;launch.textContent=(staff()?'Gestion':'Aide et notifications')+(nb?' · '+nb:'');
  $('rang139').textContent=me.role;$('rang139').style.color=me.color;
  $('aide139').hidden=false;
  const blocked=me.measures.some(x=>x.genre==='compte')||me.maintenance;
  if(blocked){
   if(current)closeGame(true);
   if($('multiclub').open)$('multiclub').close()
  }
  if(me.measures.some(x=>x.genre==='profil'))$('etatLocal').textContent='Profil verrouillé par la modération.';
  if(changed&&box.open){box.close();resetSections();nav.replaceChildren();body.replaceChildren();seq++;refresh=null;return}
  if(box.open&&tab==='Vue générale'&&refresh)await refresh()
 }
 window.pret139=async()=>{
  await sync();
  return gate()
 };
 function gate(){
  if(!me)return true;
  if(me.mfa){security().catch(e=>status.textContent=e.message);return false}
  if(me.maintenance){toast('Maintenance en cours.');return false}
  if(me.measures.some(x=>x.genre==='compte')){alerts().catch(()=>{});return false}
  if(!me.accept){rules();return false}
  return true
 }
 window.entree139=gate;
 window.profil139=(p,old)=>{
  if(me?.measures.some(x=>x.genre==='profil')&&old&&JSON.stringify(p)!==JSON.stringify(old))return false;
  if(me?.measures.some(x=>x.genre==='pseudo')&&old?.pseudo===p.pseudo)return false;
  return true
 };
 window.chatPrive139=text=>!/(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[ .()-]*){9,})/i.test(text)||confirm('Ce message semble contenir une adresse ou un numéro. Retire tes coordonnées si elles sont privées. Envoyer quand même ?');
 const show=async()=>{try{await sync();if(!me)return;if(me.mfa)await security();else if(me.perms.length)await dashboard();else await alerts()}catch(e){if(box.open)status.textContent=e.message;else toast(e.message)}};
 launch.onclick=show;$('aide139').onclick=show;
 $('maj139').onclick=()=>Promise.resolve(refresh?refresh():show()).catch(e=>status.textContent=e.message);
 $('fermer139').onclick=()=>box.close();
 box.addEventListener('close',()=>{if(box.open)return;seq++;refresh=null;resetSections();nav.replaceChildren();body.replaceChildren()});
 sync().catch(()=>{});
 setInterval(()=>{if(!document.hidden)sync().catch(()=>{})},30000)
})();
