(()=>{
 const opts=read('options128',{}),uid=stockageJeux.uid;
 function appliquer(){
  delete opts.compact;delete opts.eco;
  document.documentElement.style.fontSize=(15*(Number(opts.taille)||100)/100)+'px';
  document.body.style.fontSize='1rem';
 }
 for(const k of ['taille']){
  const b=$(k+'128');
  if(k==='taille')b.value=opts[k]||'100';else b.checked=!!opts[k];
  b.onchange=()=>{opts[k]=k==='taille'?b.value:b.checked;save('options128',opts);appliquer()}
 }
 appliquer();
 $('partager128').onclick=async()=>{
  const url=new URL('./',location.href).href;
  try{
   if(navigator.share)await navigator.share({title:'ar-jean-rey',url});
   else{await navigator.clipboard.writeText(url);toast('Lien copié')}
  }catch(e){if(e.name!=='AbortError')prompt('Lien du site',url)}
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
    return ligne(message(nom+' · '+barre.value+'/'+but+' jeux'),barre,message('+'+prix+' pièces'))
   }),message('Gains cumulés · '+d.prime+' pièces'),message('Chaque niveau rapporte 10 pièces. Bonus de 100 pièces tous les 10 niveaux.'));
  if(uid){const c=await api('commun');statut.textContent='Ensemble sur 7 jours · '+c.jeux+' jeux visités · '+c.total+' visites'}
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

;(()=>{
 const {pagePlus,zone}=window.portail128;
 const rubriques=[
 ['Accueil',[
 ['Jeu du jour','Une nouvelle suggestion chaque jour. Clique sur son nom pour ouvrir la fiche.'],
 ['Pour toi','Des idées selon tes favoris et les catégories que tu lances souvent. Si tu débutes, tu vois une sélection du catalogue.'],
 ['Populaires','Les jeux les plus visités cette semaine. Le nombre sous un jeu indique combien de personnes jouent maintenant.'],
 ['Rechercher, filtrer, trier','Tape une partie du nom sans accent. Filtrer sert à choisir une catégorie ou un appareil. Trier change l’ordre des jeux. Les durées et difficultés sont indicatives.'],
 ['Favoris et récents','Appuie sur le cœur pour garder un jeu. Dans Favoris, En premier le met en tête. Récents reprend les derniers jeux ouverts.'],
 ['Découvrir, Aléatoire et Partager','Découvrir descend au catalogue. Aléatoire choisit un jeu. Partager envoie le lien du site ou le copie. Pour partager un salon, utilise son propre lien.']]],
 ['Compte et profil',[
 ['Créer un compte','1. Importe une photo ou un dessin.\n2. Entre ton pseudo, ton e-mail et un mot de passe de 8 caractères minimum.\n3. Clique sur Créer mon compte. Si tu reçois un e-mail de confirmation, ouvre le lien.'],
 ['Se connecter','Clique sur Se connecter. Utilise ton e-mail et ton mot de passe. Ton pseudo et tes résultats sont visibles dans les classements.'],
 ['Photo et cadre','Importe une image JPG, PNG ou WebP, puis règle le zoom et la position. Les cadres se débloquent avec les trophées. Enregistre pour garder ta photo.'],
 ['Bio et disponibilité','Ta bio est publique. Évite les coordonnées personnelles. Ne pas déranger coupe les alertes d’invitation sur cet appareil.'],
 ['Bannière et skins','La bannière colore ta carte de profil. Les skins changent ton apparence dans les jeux compatibles. Pendant une fête, le décor commun est prioritaire.'],
 ['Mot de passe oublié','Utilise le lien de la page de connexion. Garde ton mot de passe pour toi, même si on te le demande dans le chat.'],
 ['Déconnexion','Déconnexion ferme ta session ici. Déconnecter les autres appareils ferme les autres sessions du compte.']]],
 ['Trophées et pièces',[
 ['Trophées','Ouvre un jeu dans Trophées pour voir ses objectifs. Filtre par rareté ou cherche un nom. Suivre garde jusqu’à trois objectifs par jeu.'],
 ['Vitrine','Choisis jusqu’à cinq trophées gagnés à montrer sur ton profil. Retirer un trophée de la vitrine ne le supprime pas.'],
 ['Niveau et récompenses','Chaque groupe de dix trophées augmente ton niveau de profil. Consulte les récompenses pour voir les conditions et tes pièces.'],
 ['Défis','Joue au moins 30 secondes par jeu et quitte le jeu pour valider. Les défis du jour, de la semaine et du mois sont suivis sur cet appareil.'],
 ['Boutique','Regarde la couleur et le prix avant d’acheter avec tes pièces. Les couleurs débloquées restent disponibles.'],
 ['Code cadeau','1. Ouvre Profil puis Code cadeau.\n2. Entre le code reçu de l’admin pour obtenir des pièces.\nUn code fonctionne une fois par compte et expire après 30 jours.']]],
 ['Amis, chat et salons',[
 ['Ajouter un ami','Entre son code ami ou son pseudo exact. En cas de doublon, utilise le code. L’autre joueur doit accepter.'],
 ['Comparer et inviter','Comparer montre vos favoris communs et vos duels. Inviter crée un salon. Pour jouer ensemble, partage le code ou le lien.'],
 ['Chat','Choisis un ami puis écris ton message. Les options permettent de répondre, réagir ou signaler. La sourdine coupe les alertes de cette conversation.'],
 ['Chat d’équipe','Seuls les membres destinataires encore dans l’équipe et le propriétaire pour la modération peuvent lire ces messages. Actualiser récupère les nouveaux messages. Historique visible sur 30 jours.'],
 ['Bloquer ou signaler','Bloquer coupe le chat et les invitations. Signaler prévient la modération. Pour revenir sur un blocage, ouvre Amis puis Joueurs bloqués.'],
 ['Salon public ou privé','Le salon public est visible dans la liste. En privé, transmets le code uniquement aux personnes invitées. Regarder sert à suivre une partie en spectateur.'],
 ['Prêt, vote et lancement','Prêt indique que tu peux commencer. Les votes suggèrent un jeu. L’hôte choisit le jeu, les places et le moment du départ. Passer la main change l’hôte avant la partie.']]],
 ['Parties et réglages',[
 ['Jouer et reprendre','Jouer lance la partie. Reprendre apparaît si une partie compatible existe. Certains jeux relancent une manche en gardant les records.'],
 ['Menu en jeu','Ouvre Menu pour la pause, les options, le plein écran ou les commandes. Les choix varient selon le jeu. Retour quitte le jeu.'],
 ['Commandes','Choisis une touche puis appuie sur la lettre voulue. Sur téléphone, ajuste les boutons en portrait et en paysage séparément.'],
 ['Affichage','Thème et couleur changent le site hors fête. Taille du texte agrandit les menus. Réduire les animations limite les mouvements. Format de jeu ajuste la zone de jeu.'],
 ['Classements','Choisis un jeu, une mesure, les joueurs et une période. Recherche un pseudo et clique dessus pour voir les résultats publics. Le graphique suit les rangs observés sur ton appareil.'],
 ['Idées et bugs','Indique le jeu, ce que tu as fait et ce qui bloque. Pour un problème de connexion, choisis Bug de compte. Ne joins aucun mot de passe.']]]
 ];
 if(stockageJeux.uid&&stockageJeux.uid===ADMIN_ID)rubriques.push(['Administration',[
 ['Activité','Regroupe les joueurs présents, les salons, la fréquentation, les journaux et la modération. Une session courte dure moins de 15 secondes.'],
 ['Maintenance','Bloque temporairement les lancements. Vérifie si tu agis sur un seul jeu dans Jeux ou sur tout le site dans Activité.'],
 ['Jeux','Gère le nom, la catégorie, la visibilité et la corbeille du catalogue. Tout débloquer ouvre une session libre temporaire.'],
 ['Mode admin en jeu','1. Lance un jeu en solo et commence une manche.\n2. Ouvre Mode admin. Tape un mot pour retrouver la commande.\n3. Si un nombre est demandé, entre-le puis clique sur Appliquer. Sinon, clique directement sur le bouton.\nLes essais ne comptent pas pour les records. Quitte le jeu puis relance-le pour jouer normalement.'],
 ['Mini-golf · changer de piste','Dans Mode admin, cherche Piste. Entre 12 puis clique sur Appliquer. Les balles repartent du début de la piste 12.'],
 ['Football · changer de formation','Cherche Formation. Entre 4 puis clique sur Appliquer. Tu obtiens quatre défenseurs, un milieu et un attaquant. Le ballon revient au centre.'],
 ['Sudoku · changer de niveau','Cherche Niveau. Entre 6 puis clique sur Appliquer pour ouvrir la grille 6 avec trois vies.'],
 ['Cadeau ou essai ?','Pour offrir des pièces, ouvre Administration puis Profils et sélectionne le joueur. Les commandes du Mode admin modifient seulement ta partie de test.'],
 ['Profils','Recherche un pseudo pour gérer le compte. Créer et inviter envoie un lien. Le joueur choisit son mot de passe. Vérifie le compte sélectionné avant toute suppression.'],
 ['Note privée','Mémo réservé au propriétaire sur la fiche du joueur. Par exemple, « Bug de photo à vérifier ». Le joueur ne reçoit rien.'],
 ['Avertir et suspendre','Avertir ajoute un message visible dans le profil du joueur. Suspendre limite temporairement son accès.'],
 ['Cadeau ou code','Un cadeau cible un joueur. Un code peut être utilisé par plusieurs comptes, une fois chacun. Le montant va de 1 à 500 pièces.'],
 ['Suggestions','Trie les demandes envoyées par les joueurs et les problèmes de compte.'],
 ['Réglages et tests','Choisis un décor commun. Les aperçus servent à vérifier les fêtes et les notifications sans attribuer de trophée.']
 ]]);
 if($('guide129'))$('guide129').onclick=()=>{
  const q=el('input',''),liste=el('div','','manuel129');
  q.type='search';q.placeholder='Ex. code cadeau, foot, salon…';q.setAttribute('aria-label','Rechercher dans le guide');
  const sections=[...rubriques,['Comment jouer',games.filter(g=>!g.hidden&&!g.deleted_at).map(g=>[g.name,guidesJeux[g.dossier] ? 'But du jeu — '+guidesJeux[g.dossier][0]+'\n'+etapesJeu(guidesJeux[g.dossier][1]) : 'Ce jeu s’ouvre sur un autre site.'])]];
  function afficher(){
   const mot=norm(q.value.trim());liste.replaceChildren();
   for(const [nom,articles] of sections){
    const l=articles.filter(([a,b])=>norm([nom,a,b].join(' ')).includes(mot));if(!l.length)continue;
    const d=el('details','');d.open=!!mot;d.append(el('summary',nom));
    for(const [a,b] of l)d.append(el('h3',a),el('p',b));liste.append(d)
   }
   if(!liste.childElementCount)liste.append(el('p','Aucun résultat. Essaie un autre mot.'))
  }
  q.oninput=afficher;afficher();pagePlus('Guide du site',q,liste)
 };
})();
