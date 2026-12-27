(() => {
  const formulaire = $("connexion");
  const quitter = $("deconnexion");
  const etat = $("etatCompte");
  function afficher(session) {
    formulaire.hidden = Boolean(session);
    quitter.hidden = !session;
    etat.textContent = session ? "Connecté avec " + session.user.email : "";
    $("mathCloudInfo").textContent = "";
  }
  if (!db) {
    formulaire.hidden = true;
    etat.textContent =
      "Connexion indisponible. Tes records restent sur cet appareil.";
    return;
  }
  db.auth.onAuthStateChange((event, session) => afficher(session));
  async function envoyer(action) {
    const boutons = document.querySelectorAll("#compte button");
    boutons.forEach((b) => (b.disabled = true));
    try {
      const { data, error } = await action();
      if (error) throw error;
      formulaire.reset();
      afficher(data?.session);
      if (data?.user && !data.session)
        etat.textContent =
          "Vérifie ta boîte mail pour confirmer ton inscription.";
    } catch (e) {
      etat.textContent =
        e.code === "invalid_credentials"
          ? "Adresse ou mot de passe incorrect."
          : e.code === "email_not_confirmed"
            ? "Confirme ton adresse e-mail avant de te connecter."
            : "La demande a échoué. " + e.message;
    } finally {
      boutons.forEach((b) => (b.disabled = false));
    }
  }
  formulaire.onsubmit = (event) => {
    event.preventDefault();
    const identifiants = Object.fromEntries(new FormData(formulaire));
    envoyer(() =>
      event.submitter?.value === "inscription"
        ? db.auth.signUp(identifiants)
        : db.auth.signInWithPassword(identifiants),
    );
  };
  quitter.onclick = () => envoyer(() => db.auth.signOut({ scope: "local" }));
})();
