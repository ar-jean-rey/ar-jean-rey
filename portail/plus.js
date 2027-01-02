(()=>{
 const opts=read('options128',{}),uid=stockageJeux.uid;
 function appliquer(){
  delete opts.compact;delete opts.eco;
  document.documentElement.style.fontSize=(15*(Number(opts.taille)||100)/100)+'px';
  document.body.style.fontSize='1rem';
 }
 const taille=$('taille128');
 taille.value=opts.taille||'100';
 taille.onchange=()=>{
  opts.taille=taille.value;
  save('options128',opts);
  appliquer();
 };
 appliquer();
 $('partager128').onclick=()=>{
  const url=new URL('./',location.href).href;
  const mail=el('a','Envoyer par e-mail','mail135');
  mail.href='mailto:?subject='+encodeURIComponent('On joue ensemble ?')+'&body='+encodeURIComponent('Retrouve-moi sur ar-jean-rey !\n'+url);
  pagePlus('Partager le site',mail,action('Copier le lien',async()=>{
   try{await navigator.clipboard.writeText(url);statut.textContent='Lien copié.'}catch{statut.textContent=url}
  }));
  if(navigator.share)zone.append(action('Autres applications',async()=>{
   try{await navigator.share({title:'ar-jean-rey',url})}catch(e){if(e.name!=='AbortError')statut.textContent=url}
  }))
 };
 const panneau=el('dialog','');panneau.id='plus128';document.body.append(panneau);
 const titre=el('h2',''),zone=el('div',''),statut=el('p','');
 statut.setAttribute('role','status');
 const entete=el('div','','enteteMenu');
 entete.append(titre,button('Fermer',()=>panneau.close()));panneau.append(entete,zone,statut);
 function pagePlus(nom,...items){
   titre.textContent=nom;zone.replaceChildren(...items);statut.textContent='';
   if(!panneau.open)panneau.showModal();panneau.scrollTop=0
 }
 const ligne=(...items)=>{const div=el('div','','ligne128');div.append(...items);return div};
 const jeu=id=>games.find(g=>g.dossier===id)?.name||id;
 const action=(titre,fn)=>button(titre,async e=>{
  const b=e.currentTarget;e.preventDefault();b.disabled=true;
  try{await fn()}catch(err){statut.textContent=err.message;toast(err.message)}
  finally{b.disabled=false}
 });
 async function api(act,ref='',val=''){
  if(!db||!uid)throw Error('Connecte-toi pour continuer.');
  const {data,error}=await db.rpc('portail128',{act,ref,val});
  if(error)throw Error(error.code==='P0001'?error.message:'Action indisponible.');
  return data
 }
 window.portail128={action,api,ligne,zone,statut,jeu,pagePlus,panneau};
 const top=$('recompenses');
 const outils=document.createElement("div");outils.className="option128";top.before(outils);window.outilsProfil128=outils;
 window.outilsProfil128.append(button('Boutique',()=>{
   pagePlus('Boutique',el('p',$('solde').textContent));
   for(const [id,n] of [['skins127','Skins'],['boutique','Bannières']]){
    zone.append(el('h3',n));
    for(const original of $(id).querySelectorAll('button')){
     const nom=original.textContent.split(' · ')[0],card=el('section','','prix128');
     const apercu=el('div',nom);
     const palette={'Bleu clair':'#8ce5ff','Violet foncé':'#9055c9','Brique':'#db6745','Vert clair':'#54efb8','Violet clair':'#d2a2ff','Vert':'#72edac','Rose':'#ffb1df','Jaune':'#ffda56','Or':'#eec75d','Argent':'#d1d8dc','Cuivre':'#cd895e','Bleu nuit':'#273254'};
     apercu.style.background=palette[nom]||'#ececff';
     if(nom==='Bleu nuit'||nom==='Violet foncé')apercu.style.color='white';
     const achat=button(original.textContent,()=>{original.click();panneau.close()});
     achat.disabled=original.disabled;card.append(apercu,achat);zone.append(card)
    }
   }
   zone.append(el('h3','Achats sur cet appareil'),...read('journalAchats128',[]).map(r=>el('p',new Date(r.t).toLocaleDateString('fr-BE')+' · '+r.nom+' · '+r.prix+' pièces')))
 }));
 if(uid&&db){
  $('deconnexion').before(action('Déconnecter les autres appareils',async()=>{
   if(!confirm('Fermer les autres sessions du compte ?'))return;
   const {error}=await db.auth.signOut({scope:'others'});
   if(error)throw Error('Réessaie plus tard.');toast('Autres sessions déconnectées.')
  }))
 }
})();

;(()=>{
 const {api,ligne,action,jeu,zone,statut,pagePlus}=portail128;
 const uid=stockageJeux.uid,top=$('recompenses');
 const message=t=>el('p',t),jour=()=>Math.floor(Date.now()/86400000);
 const favoris=()=>games.filter(g=>favs.includes(g.url)&&g.dossier).map(g=>g.dossier);
 const articles=()=>[...read('couleursProfil',[]),...read('achats127',[])];
 window.sync128=k=>uid&&api(k,'',JSON.stringify(k==='favoris'?favoris():k==='achats'?articles():read('vitrine',[]))).catch(()=>toast('Synchronisation en attente.'));
 window.achat128=(nom,prix)=>{
  save('journalAchats128',[{nom,prix,t:Date.now()},...read('journalAchats128',[])].slice(0,100));sync128('achats')
 };
 const objectifs=()=>[[jour(),2,10,'Aujourd’hui'],[Math.floor((jour()+3)/7),6,40,'Cette semaine'],[new Date().toISOString().slice(0,7),15,100,'Ce mois']];
 window.visite128=(id,secondes,ms)=>{
  if(uid)api('mesurer',id,secondes+','+(ms||0)).catch(()=>{});
  if(secondes<30)return;
  const d=read('defis128',{prime:0});
  objectifs().forEach(([periode,but,prix],i)=>{
   if(d[i]?.periode!==periode)d[i]={periode,jeux:[]};
   const l=d[i].jeux;if(l.includes(id))return;
   l.push(id);if(l.length===but){d.prime+=prix;toast('Défi réussi · +'+prix+' pièces')}
  });save('defis128',d)
 };
 window.outilsProfil128.append(action('Défis',async()=>{
  const d=read('defis128',{prime:0});
  pagePlus('Défis',message('Joue au moins 30 secondes par jeu. Les défis se valident en quittant le jeu sur cet appareil.'),
   ...objectifs().map(([periode,but,prix,nom],i)=>{
    const barre=el('progress','');barre.max=but;barre.value=d[i]?.periode===periode?d[i].jeux.length:0;
    const carte=el('section','','defi135');
    barre.setAttribute('aria-label',nom);
    carte.append(el('strong',nom),el('b','+'+prix+' pièces'),barre,el('small',barre.value>=but?'Terminé ✓':barre.value+' sur '+but+' jeux'));
    return carte
   }),message('Gains cumulés · '+d.prime+' pièces'),message('Chaque niveau rapporte 10 pièces. Bonus de 100 pièces tous les 10 niveaux.'));
  if(uid&&db){const c=await api('commun');if(zone.querySelector('.defi135')&&c)statut.textContent='Ensemble sur 7 jours · '+c.jeux+' jeux visités · '+c.total+' visites'}
 }));
 if(!uid||!db)return;
 api('perso').then(p=>{
  if(p)save('statut128',p.statut||'');
  if(p?.averti&&read('vu128','')!==p.averti)toast('Avertissement reçu. Ouvre ton profil.');
  if(p?.achats)for(const [k,l] of [['couleursProfil',['vert','rose','jaune']],['achats127',['glace','corail','prune']]]){
   save(k,[...new Set([...read(k,[]),...p.achats.filter(a=>l.includes(a))])])
  }
  if(articles().length)sync128('achats');
  if(favoris().length)sync128('favoris');
  if(read('vitrine',[]).length)sync128('vitrine')
 }).catch(()=>{});
 window.outilsProfil128.append(action('Bio et disponibilité',async()=>{
  const p=await api('perso'),bio=el('input',''),s=el('select','');
  bio.placeholder='Ta bio publique';bio.maxLength=90;bio.value=p?.bio||'';
  for(const v of ['','Occupé','Ne pas déranger'])s.add(new Option(v||'Disponible',v));
  s.value=p?.statut||'';s.setAttribute('aria-label','Disponibilité');
  pagePlus('Mon profil',message('Ta bio est publique. Garde tes coordonnées pour toi.'),ligne(champ131('Bio publique',bio),s,action('Enregistrer',async()=>{
   await api('bio',bio.value.trim());await api('statut',s.value);save('statut128',s.value);statut.textContent='Enregistré.'
  })),action('Avertissements',async()=>{
   const l=await api('sanctions');pagePlus('Avertissements',...l.map(x=>message(new Date(x.envoi).toLocaleDateString()+' · '+x.motif)),message(l.length?'En cas d’erreur, écris dans Suggestions et bugs.':'Aucun avertissement.'));
   if(p?.averti)save('vu128',p.averti)
  }))
 }),action('Code cadeau',async()=>{
  const code=prompt('Entre le code donné par l’admin pour recevoir des pièces. Une utilisation par compte, dans les 30 jours après création.');if(!code)return;
  const n=await api('utiliser',code);await window.bonus127?.();toast('+'+n+' pièces')
 }));
 $('demande').after(ligne(action('Inviter par pseudo',async()=>{
  const pseudo=prompt('Pseudo exact');if(!pseudo)return;
  await api('inviter',pseudo.trim());toast('Invitation envoyée');$('relireAmis')?.click()
 }),action('Joueurs bloqués',async()=>{
  const l=await api('bloques');
  pagePlus('Joueurs bloqués',...(l.length?l.map(a=>action('Débloquer '+a.nom,async()=>{await api('debloquer',a.id);zone.replaceChildren(message('Joueur débloqué.'))})):[message('Personne ici.')]))
 })));
 window.compare128=(a,c)=>c.append(action('Comparer',async()=>{
  const d=await api('ami',a.id),communs=(d.favoris||[]).filter(k=>favoris().includes(k));
  pagePlus(a.pseudo,message(d.statut||'Disponible'),message('Favoris communs · '+(communs.map(jeu).join(', ')||'Aucun')),el('h3','Nos duels'),...(d.parties||[]).map(x=>message(x.jour+' · '+jeu(x.jeu)+' · '+x.resultat)),el('h3','Ses trophées'),...Object.entries(d.trophees||{}).map(([k,v])=>message(jeu(k)+' · '+v)))
 }));
 function champ131(n,c){const l=el('label',n);l.append(c);return l}
 const choix=$('ami127'),fil=$('fil127'),texte=$('texte127'),q=el('input','');
 q.placeholder='Dans les 60 derniers messages';q.type='search';
 window.filtrerChat=(reset=false)=>{if(reset)q.value='';for(const m of fil.children)m.hidden=!norm(m.textContent).includes(norm(q.value))};
 q.oninput=()=>window.filtrerChat();
 window.silence128=id=>read('muet128.'+id,false);
 const muet=action('Notifications',async()=>{
  if(!choix.value)return;const v=!silence128(choix.value);save('muet128.'+choix.value,v);$('etat127').textContent=v?'Conversation en sourdine':'Notifications actives'
 });
 fil.before(ligne(champ131('Rechercher un message',q),muet,action('Chat d’équipe',async()=>{
  const t=el('input',''),log=el('div','','fil128');t.maxLength=300;t.placeholder='Message à ton équipe';
  async function charger(envoyer){
   const avant=t.value;
   const data=await api('groupe','',envoyer?avant.trim():'');
   if(envoyer&&t.value===avant)t.value='';
   log.replaceChildren(...data.map(x=>message((x.moi?'Toi':x.nom)+' · '+x.message)));log.scrollTop=log.scrollHeight
  }
  await charger(false);
  pagePlus('Équipe',message('🔒 Données chiffrées en transit. Ton équipe et l’admin peuvent lire les messages pendant 30 jours.'),log,ligne(champ131('Message à ton équipe',t),action('Envoyer',()=>charger(true)),action('Actualiser',()=>charger(false))));
  log.scrollTop=log.scrollHeight
 })));
 let dernier=0;
 texte.addEventListener('input',()=>{
  if(!texte.value||!choix.value||Date.now()-dernier<4000)return;
  dernier=Date.now();api('ecrit',choix.value).catch(()=>{})
 });
 window.chat128=(bloc,m,id)=>{
  const resume=el('small',''),menu=el('details','');bloc.dataset.mid=m.id;
  menu.append(el('summary','Options'),ligne(...['👍','❤️','😂','👏'].map(v=>action(v,async()=>{
   await api('reaction',id,m.id+':'+v);menu.open=false;lus128(id)
  })),button('Répondre',()=>{texte.value='« '+m.message.slice(0,45)+' » ';texte.focus();menu.open=false})));
  if(!m.moi)menu.append(action('Signaler',async()=>{
   if(window.signal139){menu.open=false;return window.signal139(id,m.id)}
   if(confirm('Signaler ce message à l’administrateur ?')){await api('signaler',id,String(m.id));menu.open=false;toast('Message signalé')}
  }));
  bloc.append(resume,menu)
 };
 window.lus128=async id=>{
  const d=await api('reactions',id).catch(()=>null);if(!d||choix.value!==id)return;
  if(d.ecrit)$('etat127').textContent='Écrit…';
  for(const b of fil.querySelectorAll('[data-mid]')){
   const m=d.messages?.[b.dataset.mid];b.querySelector('small:nth-of-type(2)').textContent=(m?.emoji||'')+(m?.lu&&b.classList.contains('mien')?' Lu':'')
  }
  q.oninput()
 };
 if(uid!==ADMIN_ID)return;
 window.mod128=(p,c)=>c.append(action('Note privée',async()=>{
  const note=prompt('Mémo réservé au propriétaire. Le joueur ne reçoit rien.',await api('note',p.joueur)||'');if(note)await api('note',p.joueur,note)
 }),action('Avertir',async()=>{
  const motif=prompt('Motif pour '+p.pseudo);if(motif?.trim())await api('avertir',p.joueur,motif)
 }));
 $('pilotage127').append(ligne(action('Fréquentation',async()=>{
  const d=await api('rapport');
  pagePlus('14 derniers jours',...d.jours.map(j=>message(j.jour+' · '+j.comptes+' inscriptions · '+j.joueurs+' joueurs')),el('h3','Première session par joueur et par jour'),...(d.jeux||[]).map(x=>message(jeu(x.jeu)+' · '+x.charge+' ms · '+x.courts+'/'+x.total+' sous 15 s')))
 }),action('Créer un code cadeau',async()=>{
  const k=prompt('Code de 5 à 16 lettres ou chiffres')?.trim().toUpperCase();if(!k)return;
  const n=Number(prompt('Combien de pièces ? De 1 à 500'));if(!Number.isInteger(n)||n<1||n>500)return;
  await api('bon',k,String(n));toast(k+' · valable 30 jours')
 }),action('Modérer les équipes',async()=>{
  const l=await api('journal');pagePlus('Messages des équipes',...l.map(m=>message(m.nom+' → '+m.destinataire+' · '+m.message)))
 })))
})();
