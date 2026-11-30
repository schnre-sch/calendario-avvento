/* =========================================================
   EFFETTI DI NATALE: neve che scende, due pupazzi di neve che
   si tirano palle di neve e una musichetta (Jingle Bells, melodia
   libera da diritti, suonata dal browser: nessun file audio).
   ========================================================= */
(function () {
  const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Neve ---------- */
  const neve = document.getElementById("neve");
  const cn = neve.getContext("2d");
  const fiocchi = [];
  function adattaNeve() {
    const r = devicePixelRatio || 1;
    neve.width = innerWidth * r; neve.height = innerHeight * r;
    cn.setTransform(r, 0, 0, r, 0, 0);
  }
  function nuovoFiocco(inAlto) {
    return { x: Math.random() * innerWidth, y: inAlto ? -10 : Math.random() * innerHeight,
      r: 1 + Math.random() * 2.6, v: .3 + Math.random() * .9, fase: Math.random() * 6.28, a: .45 + Math.random() * .5 };
  }
  adattaNeve();
  addEventListener("resize", adattaNeve);
  for (let i = 0; i < (ridotto ? 25 : 70); i++) fiocchi.push(nuovoFiocco(false));

  function disegnaNeve(dt) {
    cn.clearRect(0, 0, innerWidth, innerHeight);
    for (const f of fiocchi) {
      f.y += f.v * dt * 60;
      f.fase += dt * 1.5;
      f.x += Math.sin(f.fase) * .4;
      if (f.y > innerHeight + 10) Object.assign(f, nuovoFiocco(true));
      cn.globalAlpha = f.a;
      cn.fillStyle = "#fff";
      cn.beginPath(); cn.arc(f.x, f.y, f.r, 0, 6.28); cn.fill();
    }
    cn.globalAlpha = 1;
  }

  /* ---------- I due pupazzi di neve ---------- */
  const scena = document.getElementById("pupazzi");
  const cs = scena.getContext("2d");
  let W = 0, H = 180;
  function adattaScena() {
    const r = devicePixelRatio || 1;
    W = scena.clientWidth;
    scena.width = W * r; scena.height = H * r;
    cs.setTransform(r, 0, 0, r, 0, 0);
  }
  adattaScena();
  addEventListener("resize", adattaScena);

  // Chi lancia (0 = sinistra, 1 = destra) e in che momento siamo
  let turno = 0, fase = "pausa", tempo = 0;
  const DURATA = { pausa: .9, carica: .35, volo: 1, colpo: .55 };
  let sbuffi = [];

  function pupazzo(x, y, s, dir, braccio, tremolio) {
    x += tremolio;
    const c = cs;
    // braccia (rametti)
    const spalla = { x: x, y: y - 58 * s };
    function rametto(theta, verso) {
      const ex = spalla.x + Math.cos(theta) * 30 * s * verso, ey = spalla.y - Math.sin(theta) * 30 * s;
      c.strokeStyle = "#6b4423"; c.lineWidth = 2.5 * s; c.lineCap = "round";
      c.beginPath(); c.moveTo(spalla.x + 12 * s * verso, spalla.y); c.lineTo(ex, ey); c.stroke();
      return { x: ex, y: ey };
    }
    rametto(-.6, -dir);
    const mano = rametto(braccio, dir);
    // corpo
    c.fillStyle = "#f7faff";
    c.strokeStyle = "#c9d6f2"; c.lineWidth = 1.5;
    [[y - 22 * s, 22 * s], [y - 56 * s, 16 * s], [y - 81 * s, 11 * s]].forEach(([cy, r]) => {
      c.beginPath(); c.arc(x, cy, r, 0, 6.28); c.fill(); c.stroke();
    });
    // bottoni
    c.fillStyle = "#1a2460";
    [-62, -54, -46].forEach(d => { c.beginPath(); c.arc(x, y + d * s, 1.6 * s, 0, 6.28); c.fill(); });
    // sciarpa
    c.fillStyle = "#e84a5f";
    c.fillRect(x - 11 * s, y - 73 * s, 22 * s, 4.5 * s);
    c.fillRect(x - 6 * s * dir - 2.5 * s, y - 72 * s, 5 * s, 13 * s);
    // occhi e naso a carota
    c.fillStyle = "#111";
    [-3.5, 3.5].forEach(d => { c.beginPath(); c.arc(x + d * s + 2 * s * dir, y - 84 * s, 1.5 * s, 0, 6.28); c.fill(); });
    c.fillStyle = "#ff9f1c";
    c.beginPath(); c.moveTo(x + 3 * s * dir, y - 82 * s); c.lineTo(x + 15 * s * dir, y - 80 * s); c.lineTo(x + 3 * s * dir, y - 78.5 * s); c.fill();
    // cappello
    c.fillStyle = "#1a1a2e";
    c.fillRect(x - 12 * s, y - 92 * s, 24 * s, 3 * s);
    c.fillRect(x - 7.5 * s, y - 104 * s, 15 * s, 13 * s);
    c.fillStyle = "#e84a5f";
    c.fillRect(x - 7.5 * s, y - 95 * s, 15 * s, 2.5 * s);
    return mano;
  }

  /* ---------- I bassotti ---------- */
  const BASSOTTI = [
    { x: 60, v: 38, dir: 1, fase: 0, cappello: true },
    { x: 260, v: 30, dir: -1, fase: 2, cappello: false }
  ];
  // Un bassotto visto di lato, che guarda nella direzione "dir" (1 = destra)
  function bassotto(x, y, s, dir, fase, cappello) {
    const c = cs;
    c.save();
    c.translate(x, y); c.scale(dir * s, s);
    const marrone = "#8b4a2b", scuro = "#5e2f17";
    // zampette (si muovono a coppie)
    c.strokeStyle = scuro; c.lineWidth = 3.5; c.lineCap = "round";
    [[-17, 1], [-11, -1], [9, 1], [15, -1]].forEach(([lx, verso]) => {
      const passo = Math.sin(fase) * 2.5 * verso;
      c.beginPath(); c.moveTo(lx, -5); c.lineTo(lx + passo, 0); c.stroke();
    });
    // coda che scodinzola
    c.strokeStyle = marrone; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-21, -11); c.lineTo(-30, -17 + Math.sin(fase * 1.5) * 3); c.stroke();
    // corpo lungo
    c.fillStyle = marrone;
    c.fillRect(-17.5, -15, 31, 11);
    c.beginPath(); c.arc(-17.5, -9.5, 5.5, 0, 6.28); c.arc(13.5, -9.5, 5.5, 0, 6.28); c.fill();
    // testa, muso, naso, occhio
    c.beginPath(); c.arc(21, -16, 7, 0, 6.28); c.fill();
    c.beginPath(); c.ellipse(28, -13, 6.5, 3.6, 0, 0, 6.28); c.fill();
    c.fillStyle = "#111";
    c.beginPath(); c.arc(34, -13.5, 1.7, 0, 6.28); c.fill();
    c.beginPath(); c.arc(23, -18, 1.2, 0, 6.28); c.fill();
    // orecchio
    c.fillStyle = scuro;
    c.beginPath(); c.ellipse(18, -12.5, 3, 6.5, .25, 0, 6.28); c.fill();
    if (cappello) {
      // cappello di Babbo Natale
      c.fillStyle = "#e84a5f";
      c.beginPath(); c.moveTo(15, -21); c.lineTo(27, -21); c.lineTo(17, -33); c.fill();
      c.fillStyle = "#fff";
      c.fillRect(14, -22.5, 14, 3);
      c.beginPath(); c.arc(17, -33, 2.2, 0, 6.28); c.fill();
    } else {
      // collare rosso con medaglietta
      c.strokeStyle = "#e84a5f"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(15, -21); c.lineTo(16, -10); c.stroke();
      c.fillStyle = "#f5c542";
      c.beginPath(); c.arc(16.5, -8.5, 1.8, 0, 6.28); c.fill();
    }
    c.restore();
  }

  function disegnaScena(dt) {
    if (!W) return;
    cs.clearRect(0, 0, W, H);
    const s = Math.max(.8, Math.min(1.15, W / 420));
    const terra = H - 22;
    // prato di neve
    cs.fillStyle = "#c9d6f2";
    cs.beginPath(); cs.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) cs.lineTo(x, terra - 4 + Math.sin(x / 45) * 4);
    cs.lineTo(W, H); cs.fill();
    cs.fillStyle = "#eef4ff";
    cs.beginPath(); cs.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) cs.lineTo(x, terra + Math.sin(x / 45) * 4);
    cs.lineTo(W, H); cs.fill();

    // tempi del lancio
    tempo += dt;
    if (tempo > DURATA[fase]) {
      tempo = 0;
      fase = { pausa: "carica", carica: "volo", volo: "colpo", colpo: "pausa" }[fase];
      if (fase === "colpo") {
        for (let i = 0; i < 10; i++) sbuffi.push({ x: 0, y: 0, vx: (Math.random() - .5) * 90, vy: -Math.random() * 70, vita: .6, chi: 1 - turno });
      }
      if (fase === "pausa") turno = 1 - turno;
    }
    const xs = [W * .2, W * .8];
    const k = tempo / DURATA[fase];
    // posizione del braccio di chi lancia
    let braccio = -.5;
    if (fase === "carica") braccio = -.5 + k * 2.4;
    if (fase === "volo") braccio = k < .25 ? 1.9 - k * 8 : -.1 - (k - .25) * .5;
    const tremolio = fase === "colpo" ? Math.sin(tempo * 45) * 3 * (1 - k) : 0;

    const mani = [];
    for (let i = 0; i < 2; i++) {
      const dir = i === 0 ? 1 : -1;
      mani[i] = pupazzo(xs[i], terra + 2, s, dir, i === turno ? braccio : -.5, i !== turno ? tremolio : 0);
    }

    // i bassotti passeggiano avanti e indietro
    for (const b of BASSOTTI) {
      b.x += b.v * b.dir * dt;
      if (b.x > W - 40) b.dir = -1;
      if (b.x < 40) b.dir = 1;
      b.fase += dt * 14;
      bassotto(b.x, terra + 10, s * 1.15, b.dir, b.fase, b.cappello);
    }

    // palla di neve
    if (fase === "carica" || fase === "volo") {
      const da = mani[turno];
      let bx = da.x, by = da.y;
      if (fase === "volo") {
        const a = xs[1 - turno], ay = terra + 2 - 81 * s;
        bx = da.x + (a - da.x) * k;
        by = da.y + (ay - da.y) * k - 55 * s * 4 * k * (1 - k);
      }
      cs.fillStyle = "#fff"; cs.strokeStyle = "#c9d6f2"; cs.lineWidth = 1;
      cs.beginPath(); cs.arc(bx, by, 4.5 * s, 0, 6.28); cs.fill(); cs.stroke();
    }
    // sbuffo di neve quando colpisce
    sbuffi = sbuffi.filter(p => (p.vita -= dt) > 0);
    for (const p of sbuffi) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt;
      cs.globalAlpha = Math.max(0, p.vita / .6);
      cs.fillStyle = "#fff";
      cs.beginPath(); cs.arc(xs[p.chi] + p.x, terra + 2 - 81 * s + p.y, 2.2, 0, 6.28); cs.fill();
    }
    cs.globalAlpha = 1;
  }

  let prima = performance.now();
  function giro(ora) {
    const dt = Math.min(.05, (ora - prima) / 1000);
    prima = ora;
    if (!document.hidden) { disegnaNeve(dt); disegnaScena(dt); }
    requestAnimationFrame(giro);
  }
  requestAnimationFrame(giro);

  /* ---------- Musica: Jingle Bells completa (strofa e ritornello, due volte) ----------
     Melodia del 1857, libera da diritti. Le note della melodia sono scritte
     un'ottava sotto (poi suonano un'ottava sopra). Ogni battuta vale 4. */
  function hz(n) {
    const pos = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0]] + (n[1] === "#" ? 1 : 0);
    return 440 * Math.pow(2, (pos + (Number(n[n.length - 1]) + 1) * 12 - 69) / 12);
  }
  const STROFA = [
    ["G3",1],["E4",1],["D4",1],["C4",1], ["G3",3],["G3",.5],["G3",.5], ["G3",1],["E4",1],["D4",1],["C4",1], ["A3",4],
    ["A3",1],["F4",1],["E4",1],["D4",1], ["B3",4], ["G4",1],["G4",1],["F4",1],["D4",1], ["E4",4],
    ["G3",1],["E4",1],["D4",1],["C4",1], ["G3",4], ["G3",1],["E4",1],["D4",1],["C4",1], ["A3",3],["A3",1],
    ["A3",1],["F4",1],["E4",1],["D4",1], ["G4",1],["G4",1],["G4",1],["G4",1], ["A4",1],["G4",1],["F4",1],["D4",1], ["C4",4]
  ];
  const RITORNELLO = [
    ["E4",1],["E4",1],["E4",2], ["E4",1],["E4",1],["E4",2], ["E4",1],["G4",1],["C4",1.5],["D4",.5], ["E4",4],
    ["F4",1],["F4",1],["F4",1.5],["F4",.5], ["F4",1],["E4",1],["E4",1],["E4",.5],["E4",.5], ["E4",1],["D4",1],["D4",1],["E4",1], ["D4",2],["G4",2],
    ["E4",1],["E4",1],["E4",2], ["E4",1],["E4",1],["E4",2], ["E4",1],["G4",1],["C4",1.5],["D4",.5], ["E4",4],
    ["F4",1],["F4",1],["F4",1],["F4",1], ["F4",1],["E4",1],["E4",1],["E4",.5],["E4",.5], ["G4",1],["G4",1],["F4",1],["D4",1], ["C4",4]
  ];
  // Accompagnamento: un accordo per battuta
  const ACCORDI = { C: ["E3","G3","C4"], F: ["F3","A3","C4"], G: ["G3","B3","D4"], G7: ["G3","B3","F4"], D7: ["F#3","A3","C4"] };
  const BASSO = { C: ["C2","G2"], F: ["F2","C3"], G: ["G2","D3"], G7: ["G2","D3"], D7: ["D2","A2"] };
  const BRANO = [
    [STROFA, ["C","C","C","F","F","G","G7","C","C","C","C","F","F","G","G7","C"]],
    [RITORNELLO, ["C","C","C","C","F","C","D7","G7","C","C","C","C","F","C","G7","C"]]
  ];
  const ORDINE = [0, 1, 0, 1];   // strofa, ritornello, strofa, ritornello
  const BATTITO = .34;   // secondi per ogni nota da 1
  const CHIAVE_MUSICA = "calendario-musica";
  const btn = document.getElementById("musica");
  let audio = null, volume = null, suoni = [], prossimoGiro = null, suona = false;
  let voluta = true;
  try { voluta = localStorage.getItem(CHIAVE_MUSICA) !== "no"; } catch (e) {}

  function suono(freq, quando, durata, tipo, forza, rilascio) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = tipo; o.frequency.value = freq;
    g.gain.setValueAtTime(0, quando);
    g.gain.linearRampToValueAtTime(forza, quando + .01);
    g.gain.exponentialRampToValueAtTime(.001, quando + rilascio);
    o.connect(g); g.connect(volume);
    o.start(quando); o.stop(quando + Math.max(durata, rilascio) + .05);
    suoni.push(o);
  }
  // Campanellini della slitta: un fruscio acuto e cortissimo
  let rumore = null;
  function campanelli(quando, forza) {
    if (!rumore) {
      rumore = audio.createBuffer(1, Math.floor(audio.sampleRate * .2), audio.sampleRate);
      const d = rumore.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
    s.buffer = rumore; f.type = "highpass"; f.frequency.value = 7000;
    g.gain.setValueAtTime(forza, quando);
    g.gain.exponentialRampToValueAtTime(.001, quando + .12);
    s.connect(f); f.connect(g); g.connect(volume);
    s.start(quando); s.stop(quando + .15);
    suoni.push(s);
  }
  // Suona una parte (strofa o ritornello) a partire dal momento t; restituisce quando finisce
  function suonaParte(quale, t) {
    const [melodia, accordi] = BRANO[quale];
    let x = t;
    for (const [n, d] of melodia) {
      const f = hz(n) * 2, dur = d * BATTITO;
      suono(f, x, dur, "triangle", .2, Math.min(dur * .95, .7));
      suono(f * 2, x, dur, "sine", .04, Math.min(dur * .6, .4));
      x += dur;
    }
    accordi.forEach((nome, m) => {
      const b = t + m * 4 * BATTITO;
      const [radice, quinta] = BASSO[nome];
      [[radice, 0], [quinta, 2]].forEach(([nb, tempo]) => {
        suono(hz(nb), b + tempo * BATTITO, BATTITO * 1.6, "triangle", .14, BATTITO * 1.6);
        suono(hz(nb) * 2, b + tempo * BATTITO, BATTITO, "sine", .05, BATTITO);
      });
      [1, 3].forEach(tempo => ACCORDI[nome].forEach(nn =>
        suono(hz(nn), b + tempo * BATTITO, BATTITO * .6, "sine", .045, BATTITO * .6)));
      for (let k = 0; k < 4; k++) campanelli(b + k * BATTITO, k % 2 ? .05 : .025);
    });
    return x;
  }
  let parte = 0, inizioParte = 0;
  function giroMusica() {
    if (inizioParte < audio.currentTime) inizioParte = audio.currentTime + .1;
    suoni = [];
    const fine = suonaParte(ORDINE[parte], inizioParte);
    parte = (parte + 1) % ORDINE.length;
    inizioParte = fine + (parte === 0 ? 3 : 0);   // pausa di 3 secondi prima di ricominciare
    prossimoGiro = setTimeout(giroMusica, Math.max(0, (inizioParte - audio.currentTime - .5) * 1000));
  }
  function avvia() {
    if (suona) { if (audio.state !== "running") audio.resume(); return; }
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      // iPhone: la musica si sente anche con il telefono in silenzioso
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
      audio = new AC();
      volume = audio.createGain(); volume.gain.value = .5; volume.connect(audio.destination);
      // un suono muto e cortissimo "sblocca" l'audio sui telefoni
      const muto = audio.createBufferSource();
      muto.buffer = audio.createBuffer(1, 1, 22050);
      muto.connect(audio.destination); muto.start(0);
    }
    audio.resume();
    suona = true;
    parte = 0; inizioParte = 0;   // riparte sempre dall'inizio della canzone
    giroMusica();
  }
  function ferma() {
    clearTimeout(prossimoGiro);
    suoni.forEach(o => { try { o.stop(); } catch (e) {} });
    suoni = [];
    suona = false;
  }
  function aggiornaPulsante() {
    btn.textContent = voluta ? "🎵" : "🔇";
    btn.setAttribute("aria-label", voluta ? "Spegni la musica" : "Accendi la musica");
  }
  aggiornaPulsante();

  // Il telefono permette la musica solo dopo un tocco "vero" (quando il dito si alza)
  const TOCCHI = ["touchend", "click"];
  function primoTocco(e) {
    if (e.target === btn || !voluta) return;
    avvia();
    // se il telefono non ha ancora dato il permesso, riprova al prossimo tocco
    if (audio && audio.state === "running") TOCCHI.forEach(t => removeEventListener(t, primoTocco));
  }
  TOCCHI.forEach(t => addEventListener(t, primoTocco));

  btn.addEventListener("click", () => {
    // se la musica doveva suonare ma il telefono l'aveva bloccata, il tocco la fa partire (non la spegne)
    if (voluta && (!suona || !audio || audio.state !== "running")) { avvia(); return; }
    voluta = !voluta;
    try { localStorage.setItem(CHIAVE_MUSICA, voluta ? "si" : "no"); } catch (e) {}
    TOCCHI.forEach(t => removeEventListener(t, primoTocco));
    if (voluta) avvia(); else ferma();
    aggiornaPulsante();
  });

  // Schermata d'ingresso: il tocco su "Entra" è un tocco "vero", quindi il telefono fa partire la musica
  const ingresso = document.getElementById("ingresso");
  const entra = document.getElementById("entra");
  if (ingresso && entra) {
    entra.addEventListener("click", () => {
      if (voluta) avvia();
      ingresso.classList.add("via");
      setTimeout(() => { ingresso.hidden = true; }, 700);
    });
  }

  // Quando l'app va in secondo piano la musica si ferma, e riparte al ritorno
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) ferma();
    else if (voluta && audio) avvia();
  });
})();
