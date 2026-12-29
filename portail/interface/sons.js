// Effets courts du portail et des jeux intégrés. Un seul contexte audio par onglet.
(() => {
  const effets = {
    victoire: [460, 1470, .28, .065],
    defaite: [360, 90, .32, .05],
    Bronze: [330,590,.12,.055], Argent:[430,880,.16,.055],
    Or:[550,1240,.2,.06], Platine:[720,1720,.27,.055],
    clic: [460, 270, .045, .045],
    jeu: [240, 680, .12, .06],
    favori: [710, 1080, .09, .04],
    succes: [480, 1280, .22, .07],
    record: [360, 750, .11, .04],
    action: [275, 135, .055, .04],
  };
  let audio, dernier = -Infinity;
  function jouer(type, volume = 100) {
    if (prefs.sfx === false || document.hidden || !volume) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !Object.hasOwn(effets,type)) return;
    try {
      audio ??= new Audio();
      if (audio.state === "suspended") audio.resume().catch(()=>{});
      const t = audio.currentTime;
      if (t - dernier < .075 && type !== "succes") return;
      dernier = t;
      const [debut, fin, duree, niveau] = effets[type];
      const son = audio.createOscillator(), sortie = audio.createGain();
      son.type = "sine";
      son.frequency.setValueAtTime(debut,t);
      son.frequency.exponentialRampToValueAtTime(fin,t+duree);
      sortie.gain.setValueAtTime(.0001,t);
      sortie.gain.linearRampToValueAtTime(niveau*Math.min(1,volume/100),t+.005);
      sortie.gain.exponentialRampToValueAtTime(.0001,t+duree);
      son.connect(sortie);
      sortie.connect(audio.destination);
      son.start(t);
      son.stop(t+duree+.01);
    } catch { /* Le son est facultatif. */ }
  }
  window.effetArcade = jouer;
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || !e.isTrusted || b.disabled) return;
    jouer(b.classList.contains("fav") ? "favori" :
      b.classList.contains("play") || b.id==="profilSauver" ? "jeu" : "clic");
  }, true);
  $("sfx").addEventListener("change",()=>{ if ($("sfx").checked) jouer("clic"); });
})();
