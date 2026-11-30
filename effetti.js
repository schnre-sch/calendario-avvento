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

  /* ---------- Musichetta: Jingle Bells ---------- */
  const FREQ = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00 };
  const MELODIA = [
    ["E4",1],["E4",1],["E4",2], ["E4",1],["E4",1],["E4",2], ["E4",1],["G4",1],["C4",1.5],["D4",.5], ["E4",4],
    ["F4",1],["F4",1],["F4",1.5],["F4",.5], ["F4",1],["E4",1],["E4",1],["E4",.5],["E4",.5], ["E4",1],["D4",1],["D4",1],["E4",1], ["D4",2],["G4",2],
    ["E4",1],["E4",1],["E4",2], ["E4",1],["E4",1],["E4",2], ["E4",1],["G4",1],["C4",1.5],["D4",.5], ["E4",4],
    ["F4",1],["F4",1],["F4",1],["F4",1], ["F4",1],["E4",1],["E4",1],["E4",.5],["E4",.5], ["G4",1],["G4",1],["F4",1],["D4",1], ["C4",4]
  ];
  const BATTITO = .34;   // secondi per ogni nota da 1
  const CHIAVE_MUSICA = "calendario-musica";
  const btn = document.getElementById("musica");
  let audio = null, volume = null, suoni = [], prossimoGiro = null, suona = false;
  let voluta = true;
  try { voluta = localStorage.getItem(CHIAVE_MUSICA) !== "no"; } catch (e) {}

  function nota(freq, quando, durata) {
    [[2, "triangle", .22], [4, "sine", .05]].forEach(([mult, tipo, forza]) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = tipo; o.frequency.value = freq * mult;
      g.gain.setValueAtTime(0, quando);
      g.gain.linearRampToValueAtTime(forza, quando + .01);
      g.gain.exponentialRampToValueAtTime(.001, quando + Math.min(durata * .95, .7));
      o.connect(g); g.connect(volume);
      o.start(quando); o.stop(quando + durata);
      suoni.push(o);
    });
  }
  function giroMusica() {
    let t = audio.currentTime + .1;
    suoni = [];
    for (const [n, d] of MELODIA) { nota(FREQ[n], t, d * BATTITO); t += d * BATTITO; }
    prossimoGiro = setTimeout(giroMusica, (t - audio.currentTime + 2) * 1000);
  }
  function avvia() {
    if (suona) return;
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audio = new AC();
      volume = audio.createGain(); volume.gain.value = .5; volume.connect(audio.destination);
    }
    audio.resume();
    suona = true;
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

  // Il telefono permette la musica solo dopo il primo tocco
  function primoTocco(e) {
    if (e.target === btn) return;
    removeEventListener("pointerdown", primoTocco);
    if (voluta) avvia();
  }
  addEventListener("pointerdown", primoTocco);

  btn.addEventListener("click", () => {
    voluta = !voluta;
    try { localStorage.setItem(CHIAVE_MUSICA, voluta ? "si" : "no"); } catch (e) {}
    removeEventListener("pointerdown", primoTocco);
    if (voluta) avvia(); else ferma();
    aggiornaPulsante();
  });

  // Quando l'app va in secondo piano la musica si ferma, e riparte al ritorno
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) ferma();
    else if (voluta && audio) avvia();
  });
})();
