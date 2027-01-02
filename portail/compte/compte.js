(() => {
  const formulaire = $("connexion");
  const quitter = $("deconnexion");
  const etat = $("etatCompte");
  const secret = $("modifierSecret"), changer = $("changerSecret");
  let utilisateur, recuperation = false;
  function edition(active, oubli = false) {
    recuperation = active && oubli;
    secret.reset();
    secret.hidden = !active;
    secret.elements.actuel.disabled = $("champActuel").hidden = recuperation;
    changer.hidden = !utilisateur || active;
    if (active) {
      if (!$("compte").open) $("compte").showModal();
      (recuperation ? secret.elements.nouveau : secret.elements.actuel).focus();
    }
  }
  changer.onclick = () => edition(true);
  $("secretProfil").onclick = () => {
    edition(true);
  };
  $("annulerSecret").onclick = () => edition(false);
  $("compte").addEventListener("close",()=>edition(false));
  function afficher(session) {
    utilisateur = session?.user;
    $("secretProfil").hidden = !utilisateur;
    changer.hidden = !utilisateur || !secret.hidden;
    if (!utilisateur) edition(false);
    formulaire.hidden = Boolean(session);
    quitter.hidden = !session;
    etat.textContent = session ? "Connecté avec " + session.user.email : "";
  }
  if (!db) {
    $("choixRecuperation").hidden = true;
    formulaire.hidden = true;
    etat.textContent =
      "Hors connexion. Records gardés ici.";
    return;
  }
  let invitationTraitee=false;
  db.auth.onAuthStateChange((event, session) => {
    if(typeof window!=="undefined"&&window.inscriptionEnCours)return;
    if(!invitationTraitee && typeof lienInvitation!=="undefined" && lienInvitation && session?.user?.invited_at){
      invitationTraitee=true;
      afficher(session);
      edition(true,true);
      etat.textContent="Bienvenue ! Choisis ton mot de passe.";
      return;
    }
    if ((session?.user?.id || "") !== stockageJeux.uid) {
      if (!recuperation && event !== "PASSWORD_RECOVERY") {
        setTimeout(() => location.reload(), 10);
        return;
      }
    }
    afficher(session);
    $("oubli").hidden = !!session;
    $("choixRecuperation").hidden=!!session;

    if (event === "PASSWORD_RECOVERY") {
      edition(true, true);
    }
  });
  $("oubli").onclick = async () => {
    const email=formulaire.elements.email;
    if (!email.reportValidity()) return;
    if (!confirm("Envoyer une demande d’aide à l’admin pour ce compte ?")) return;
    $("oubli").disabled=true;
    try {
      const {error}=await db.functions.invoke("arcade-aide",{body:{email:email.value.trim()}});
      if(error) throw error;
      etat.textContent="Si ce compte existe, l’admin recevra ta demande.";
    } catch {
      etat.textContent="Demande impossible. Réessaie dans quelques instants.";
    } finally {
      $("oubli").disabled=false;

    }
  };
  secret.onsubmit = async (e) => {
    e.preventDefault();
    const champs = secret.elements, compte = utilisateur;
    const password = champs.nouveau.value;
    if (!compte || secret.hidden) return;
    if (password !== champs.confirmation.value) {
      etat.textContent = "Les mots de passe ne correspondent pas.";
      champs.confirmation.focus();
      return;
    }
    const boutons = secret.querySelectorAll("button");
    boutons.forEach(b => b.disabled = true);
    try {
      if (!recuperation) {
        const {data,error} = await db.auth.signInWithPassword({
          email:compte.email, password:champs.actuel.value
        });
        if (error || data?.user?.id !== compte.id) {
          etat.textContent = error?.code === "invalid_credentials"
            ? "Mot de passe actuel incorrect." : "Vérification impossible. Réessaie.";
          return;
        }
      }
      if (secret.hidden || utilisateur?.id !== compte.id) return;
      const {error} = await db.auth.updateUser({password});
      if (error) {
        etat.textContent = error.code === "same_password" ? "Choisis un mot de passe différent."
          : error.code === "weak_password" ? "Choisis un mot de passe plus fort."
          : "Modification impossible. Demande un nouveau lien de réinitialisation.";
        return;
      }
      edition(false);
      etat.textContent = "Mot de passe modifié.";
      if (compte.id !== stockageJeux.uid) setTimeout(()=>location.reload(),1500);
    } catch {
      etat.textContent = "Connexion impossible. Réessaie.";
    } finally { boutons.forEach(b => b.disabled = false); }
  };
  // Limite locale complémentaire aux quotas du service d'authentification.
  const key='arcade.tentatives139';
  function tentatives(){
    try{return JSON.parse(localStorage.getItem(key)||'[]').filter(t=>t>Date.now()-60000)}catch{return []}
  }
  async function envoyer(action,connexion=false) {
    if(connexion&&tentatives().length>=5){
      etat.textContent="Plusieurs essais ont échoué. Patiente une minute ou demande de l’aide à l’admin.";return
    }
    const boutons = document.querySelectorAll("#compte button");
    boutons.forEach((b) => (b.disabled = true));
    try {
      const { data, error } = await action();
      if (error) throw error;
      if(connexion){try{localStorage.removeItem(key)}catch{}}
      formulaire.reset();
      afficher(data?.session);
    } catch (e) {
      if(connexion&&e.code==='invalid_credentials'){
        try{localStorage.setItem(key,JSON.stringify([...tentatives(),Date.now()]))}catch{}
      }
      etat.textContent =
        e.code === "invalid_credentials"
          ? "E-mail ou mot de passe incorrect. Réessaie ou demande de l’aide à l’admin."
          : e.code === "email_not_confirmed"
            ? "Connexion impossible. Clique sur « Demander à l’admin »."
            : "La demande a échoué. " + e.message;
    } finally {
      boutons.forEach((b) => (b.disabled = false));
    }
  }
  $("versInscription").onclick=()=>{
    formulaire.reset();$("compte").close();window.ouvrirInscription();
  };
  formulaire.onsubmit = (event) => {
    event.preventDefault();
    const identifiants = Object.fromEntries(new FormData(formulaire));
    envoyer(()=>db.auth.signInWithPassword(identifiants),true);
  };
  quitter.onclick = () => envoyer(() => db.auth.signOut({ scope: "local" }));
})();
