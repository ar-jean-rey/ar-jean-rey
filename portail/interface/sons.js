// Effets courts du portail et des jeux intégrés. Un seul contexte audio par onglet.
(() => {
  const effets = {
    victoire: [460, 1470, .28, .065],
    defaite: [360, 90, .32, .05],
    Bronze: [330,590,.12,.055], Argent:[430,880,.16,.055],
    Or:[550,1240,.2,.06], Platine:[720,1720,.27,.055],
    explosion:[175,32,.43,.105], impact:[150,48,.09,.08], eau:[690,160,.25,.04],
    portail:[240,1600,.29,.05], tunnel:[350,63,.32,.045], frappe:[125,44,.12,.1],
    passe:[420,795,.135,.045], but:[280,1120,.36,.065], trou:[550,92,.16,.055],
    bille:[1400,540,.048,.045], tir:[250,73,.088,.058],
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
      if (t - dernier < .075 && ["clic","action","impact","bille"].includes(type)) return;
      dernier = t;
      const [debut, fin, duree, niveau] = effets[type];
      if (["Bronze","Argent","Or","Platine"].includes(type)) {
        // Tintement métallique original, plus brillant pour les trophées rares.
        for (const [ratio,delay,gain] of [[1,0,1],[2.67,.008,.28],[1.51,.085,.65],[4.12,.09,.13]]) {
          const o=audio.createOscillator(), g=audio.createGain(), start=t+delay;
          o.frequency.value=(540+debut*.4)*ratio;
          g.gain.setValueAtTime(0,start);
          g.gain.linearRampToValueAtTime(gain*niveau*Math.min(1,volume/100),start+.008);
          g.gain.exponentialRampToValueAtTime(.0001,start+.72+duree);
          o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+.75+duree);
        }
        return;
      }
      const son = audio.createOscillator(), sortie = audio.createGain();
      if(["explosion","impact","eau"].includes(type)){
        const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*duree),audio.sampleRate);
        const samples=buf.getChannelData(0);
        let sample=0;
        for(let i=0;i<samples.length;i++){
          sample=.68*sample+.32*(2*Math.random()-1);samples[i]=sample*1.6
        }
        const noise=audio.createBufferSource();noise.buffer=buf;
        noise.connect(sortie);noise.start(t)
      }
      son.type = type==="bille"?"triangle":"sine";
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
