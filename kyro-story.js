document.documentElement.classList.remove("no-js");
(() => { const nav = document.querySelector(".topnav"); if (!nav) return; const b = nav.querySelector(".mbtn");
  const set = o => { nav.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o)); };
  b.addEventListener("click", e => { e.stopPropagation(); set(!nav.classList.contains("open")); });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => set(false)));
  document.addEventListener("click", e => { if (!nav.contains(e.target)) set(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); }); })();
(() => {
  /* a chapter that isn't on this page gets a loose stand-in element, so its set-up code runs harmlessly */
  const $ = s => document.querySelector(s) || document.createElement("canvas"), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const out = t => 1 - Math.pow(1 - t, 3);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const IMG = n => `/img/kyro/${n}.webp`;
  ["walk_1","walk_2","walk_3","walk_4","walk_5","walk_6","walk_7","walk_8","idle_1","wave","sleep_1","sleep_2","nova_jump","nova_sniff","nova_sit","nova_bark",
   "nova_run_1","nova_run_2","nova_run_3","nova_run_4","nova_ball","nova_belly","cheer","sit_swing1","sit_swing2","point","arms_crossed","thumbs_up","shrug"].forEach(n => { const i = new Image(); i.src = IMG(n); });

  /* stars, drifting in three depths */
  const cv = $("#stars"), cx = cv.getContext("2d"); let stars = [];
  const size = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
    stars = Array.from({ length: 240 }, () => ({ x: Math.random(), y: Math.random(), z: [.12, .35, .8][Math.random() * 3 | 0], r: Math.random() * 1.1 + .3, t: Math.random() * 6 })); };
  const drawStars = now => { if (!cv.isConnected) return; const W = cv.width, H = cv.height, sy = scrollY; cx.clearRect(0, 0, W, H);
    for (const s of stars) { const y = (((s.y * H - sy * devicePixelRatio * s.z * .3) % H) + H) % H;
      cx.globalAlpha = (.2 + s.z * .6) * (.75 + .25 * Math.sin(now / 900 + s.t)); cx.fillStyle = s.z > .5 ? "#ffe2bd" : "#cfe8ff";
      cx.beginPath(); cx.arc(s.x * W, y, s.r * devicePixelRatio * (s.z + .4), 0, 7); cx.fill(); } };

  /* words: split headings and lines into words that arrive one by one out of a blur */
  const split = el => { const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(t)); else { const s = document.createElement("span"); s.className = "w"; s.textContent = t; f.appendChild(s); } });
        c.replaceWith(f); } else if (c.nodeType === 1) walk(c); }); }; walk(el); };
  $$(".beat h2, .beat p").forEach(split);
  const words = (el, t) => { const ws = el.querySelectorAll(".w"), n = ws.length, k = 1 / (n * .45 + 1);
    ws.forEach((w, i) => { const u = out(clamp((t - i * .45 * k) / k)); w.style.opacity = u; w.style.filter = u < 1 ? `blur(${(1 - u) * 10}px)` : "none"; w.style.transform = `translateY(${(1 - u) * .5}em)`; }); };
  const beats = (sc, p) => sc.querySelectorAll(".beat").forEach(b => { const a = +b.dataset.a, z = +b.dataset.b;
    if (p < a || p > z) { b.style.visibility = "hidden"; return; } b.style.visibility = "visible";
    const tin = seg(p, a, a + (z - a) * .55), go = seg(p, z - .05, z);
    const tm = b.querySelector("time"); tm.style.opacity = out(seg(tin, 0, .25)); tm.style.letterSpacing = (.6 - .32 * out(seg(tin, 0, .3))) + "em";
    words(b.querySelector("h2"), seg(tin, .05, .6)); words(b.querySelector("p"), seg(tin, .4, 1));
    b.style.opacity = 1 - go; b.style.transform = `translateY(${-go * 50}px)`; b.style.filter = go ? `blur(${go * 8}px)` : "none"; });
  const ghost = (sc, p) => { const g = sc.querySelector(".ghost"); if (g) g.style.transform = `translateY(${-50 + (.5 - p) * 60}%)`; };

  const S = {};
  /* prologue: the two lines break into letters that fly past you */
  $$("#prologue .ln").forEach(ln => { ln.innerHTML = [...ln.textContent].map(ch => ch === " " ? " " : `<span class="l">${ch}</span>`).join(""); });
  const letters = $$("#prologue .l").map(l => ({ l, x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, r: (Math.random() - .5) * 90, d: Math.random() * .25 }));
  let introT = 0;
  S.prologue = p => { const intro = out(clamp(introT)); letters.forEach((o, i) => { const t = ease(seg(p, .08 + o.d, .7 + o.d));
      const ap = out(clamp(intro * 1.6 - i / letters.length * .8));
      o.l.style.opacity = ap * (1 - t); o.l.style.filter = `blur(${(1 - ap) * 12 + t * 6}px)`;
      o.l.style.transform = `translate3d(${o.x * t * 60}vw, ${o.y * t * 50 + (1 - ap) * 20}vh, ${t * 600}px) rotate(${o.r * t}deg)`; });
    $("#prologue .sub").style.opacity = clamp(intro * 2 - 1.2) * (1 - seg(p, .02, .25)); $("#prologue .line").style.opacity = 1 - seg(p, 0, .1); };

  /* 01 · the terminal types as you go, then the camera dives into its screen */
  const LINES = [["d", "[boot] brain online"], ["d", "[boot] 14 tools loaded"], ["q", "> hello?"], ["q", "> is anyone there?"], ["", "> I can read your files."], ["", "> I can search the entire web."],
    ["", "> but I can't hear you."], ["", "> ..."], ["q", "> I'd like to."]];
  const FULL = LINES.reduce((n, l) => n + l[1].length + 1, 0);
  S.light = (p, sc) => { beats(sc, p); ghost(sc, p);
    let n = Math.round(ease(seg(p, .04, .76)) * FULL), html = "";
    for (const [c, s] of LINES) { if (n <= 0) break; const k = Math.min(n, s.length); html += `<span class="${c}">${s.slice(0, k)}</span>`; n -= s.length + 1; if (n >= 0) html += "\n"; }
    $("#tx").innerHTML = html + '<span class="caret"></span>';
    const tilt = 1 - out(seg(p, 0, .22)), dive = ease(seg(p, .8, 1)), t = $("#term");
    t.style.transform = `translate(-50%, -50%) perspective(1000px) rotateX(${tilt * 32}deg) rotateY(${tilt * -14}deg) scale(${(.78 + .22 * (1 - tilt)) * (1 + dive * 9)})`;
    t.style.opacity = (1 - tilt * .7) * (1 - seg(p, .93, 1)); $("#glare").style.opacity = seg(p, .7, .9) * (1 - seg(p, .95, 1)); };

  /* 02 · the wave grows, and the name scrambles from one to the next */
  const wave = $("#wave"); for (let i = 0; i < 48; i++) wave.appendChild(document.createElement("i"));
  const bars = [...wave.children]; let burst = 0, vp = -1;
  const GL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*";
  const scramble = (from, to, t) => { const L = Math.max(from.length, to.length); let s = "";
    for (let i = 0; i < L; i++) { const k = i / L * .7; s += t >= 1 || t > k + .3 ? (to[i] || "") : t > k ? GL[Math.random() * GL.length | 0] : (from[i] || ""); } return s; };
  const drawWave = now => { const env = (.18 + .82 * seg(vp, 0, .3)) * (1 - seg(vp, .93, 1)) + burst, s = now / 1000;
    bars.forEach((b, i) => { const c = 1 - Math.abs(i - 23.5) / 24; b.style.height = 4 + 160 * c * env * Math.abs(Math.sin(i * .5 + vp * 26 + s * (1.6 + burst * 9))) * (.3 + .7 * c) + "px"; }); };
  S.voice = (p, sc) => { vp = p; if (!RAW["2_2"]) fetchClips(); beats(sc, p); ghost(sc, p); const nm = $("#nm"), on = seg(p, 0, .06) * (1 - seg(p, .94, 1));
    if (p < .37) { nm.textContent = "JARVIS"; nm.style.color = "var(--cyan)"; nm.style.textShadow = "0 0 34px rgba(63,216,255,.5)"; }
    else if (p < .71) { nm.textContent = scramble("JARVIS", "APEX", seg(p, .37, .47)); nm.style.color = "#e8edf5"; nm.style.textShadow = "0 0 24px rgba(255,255,255,.2)"; }
    else { nm.textContent = scramble("APEX", "KYRO", seg(p, .71, .83)); nm.style.color = "var(--amber)"; nm.style.textShadow = "0 0 50px rgba(255,159,28,.7)"; }
    nm.style.opacity = on; nm.style.letterSpacing = (.14 + .5 * (1 - out(seg(p, 0, .1)))) + "em"; };
  const SAID = [["“I hear you.”", "“Listening.”", "“Say that again? I like your voice.”"],
    ["“Online. What do you need?”", "“Three unread. One matters.”", "“Calendar's clear till two.”"],
    ["“Oi! Took you long enough.”", "“Kyro here. What are we getting into?”", "“You talk, I listen. That's the deal.”"]]; let si = 0;
  /* the mic speaks in the voice he had back then: Jarvis = Piper Ryan, Apex = Gemini Charon, Kyro = Orpheus Troy */
  /* all nine clips are fetched while the page loads, and decoded the moment you first touch the page,
     so the mic starts speaking the instant it's tapped */
  let actx = null, an, abuf, cur = null, lvl = 0; const RAW = {}, BUF = {};
  const CLIPS = [0, 1, 2].flatMap(e => [0, 1, 2].map(k => `${e}_${k}`));
  /* decoded off-screen (an offline context needs no tap), so a tap only has to press play */
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const fetchClips = () => CLIPS.forEach(id => { if (RAW[id]) return;
    RAW[id] = fetch(`/audio/mic_${id}.mp3`).then(r => r.arrayBuffer()).then(ab => OAC ? new Promise(ok => new OAC(1, 1, 44100).decodeAudioData(ab, ok, () => ok(null))) : null)
      .then(d => { if (d) BUF[id] = d; return d; }).catch(() => null); });
  /* opening the sound output can be slow on some PCs, so it opens at the first touch anywhere on the page, not at the mic */
  const unlock = () => { if (actx) { if (actx.state !== "running") actx.resume(); return; } try { actx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
      an = actx.createAnalyser(); an.fftSize = 512; abuf = new Uint8Array(an.fftSize); an.connect(actx.destination);
      const o = actx.createBufferSource(); o.buffer = actx.createBuffer(1, 1, 22050); o.connect(actx.destination); o.start(); } catch (e) { actx = null; return; }
    fetchClips(); };
  const GESTURES = ["pointerdown", "pointerup", "touchend", "keydown", "click"];
  const onGesture = () => { unlock(); if (actx && actx.state === "running") GESTURES.forEach(ev => removeEventListener(ev, onGesture, true)); };
  GESTURES.forEach(ev => addEventListener(ev, onGesture, { passive: true, capture: true }));
  if (navigator.userActivation && navigator.userActivation.hasBeenActive) unlock();
  $("#mic").addEventListener("pointerenter", fetchClips);
  if (document.getElementById("voice")) setTimeout(fetchClips, 1500);
  const stopCur = () => { if (cur) { try { cur.stop ? cur.stop() : cur.pause(); } catch (e) {} cur = null; } };
  $("#mic").addEventListener("click", () => { const s = $("#said"), era = vp < .37 ? 0 : vp < .71 ? 1 : 2, k = si++ % 3, id = `${era}_${k}`;
    s.textContent = SAID[era][k]; s.style.opacity = 1; clearTimeout(s._t); stopCur(); unlock();
    const done = node => () => { if (cur === node) cur = null; s._t = setTimeout(() => s.style.opacity = 0, 700); };
    if (actx) { if (actx.state !== "running") actx.resume(); const d = BUF[id];
      if (d) { const n = actx.createBufferSource(); n.buffer = d; n.connect(an); n.onended = done(n); n.start(); cur = n; return; } }
    /* not decoded yet (very first touch on a slow line): stream it instead */
    const a = new Audio(`/audio/mic_${id}.mp3`);
    try { if (actx) actx.createMediaElementSource(a).connect(an); } catch (e) {}
    cur = a; a.onended = done(a); a.play().catch(() => { cur = null; burst = 1; s._t = setTimeout(() => s.style.opacity = 0, 2400); }); });
  const micLevel = () => { if (cur && actx && actx.state !== "running") { burst = .35 + .25 * Math.sin(performance.now() / 90); return; }
    if (cur && an && actx) { an.getByteTimeDomainData(abuf); let q = 0; for (let i = 0; i < abuf.length; i++) { const v = (abuf[i] - 128) / 128; q += v * v; }
      const r = Math.min(1, Math.sqrt(q / abuf.length) * 4.5); lvl += (r - lvl) * .35; burst = lvl; } else if (burst > 0) burst = Math.max(0, burst - .03); };

  /* 03 · his real frame, broken into blocks that fly home */
  const px = $("#px"), pc = px.getContext("2d"), kb = $("#kbox"); let blocks = [], bodyP = 0, poke = 0, spoke = false;
  const src = new Image(), waveImg = new Image(); src.src = IMG("idle_1"); waveImg.src = IMG("wave");
  src.onload = () => { const o = document.createElement("canvas"); o.width = 240; o.height = 384; const oc = o.getContext("2d"); oc.drawImage(src, 0, 0);
    const d = oc.getImageData(0, 0, 240, 384).data, B = 4;
    for (let y = 0; y < 384; y += B) for (let x = 0; x < 240; x += B) { const i = ((y + 2) * 240 + x + 2) * 4; if (d[i + 3] < 60) continue;
      const a = Math.random() * Math.PI * 2, r = 260 + Math.random() * 520;
      blocks.push({ x, y, c: `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`, sx: 120 + Math.cos(a) * r, sy: 192 + Math.sin(a) * r * .7, d: Math.random() * .3 + (384 - y) / 384 * .2, s: Math.random() * 4, sp: (Math.random() - .5) * 6 }); }
    drawBody(); };
  const drawBody = () => { pc.setTransform(2, 0, 0, 2, 0, 0); pc.clearRect(0, 0, 240, 384); const p = bodyP;
    if (p > .6) { pc.drawImage(poke > performance.now() ? waveImg : src, 0, 0, 240, 384); return; }
    for (const b of blocks) { const t = out(seg(p, b.d * .75, b.d * .75 + .38)); const sw = Math.sin(t * Math.PI) * b.sp * 10;
      const x = b.sx + (b.x - b.sx) * t + sw, y = b.sy + (b.y - b.sy) * t, s = 4 + b.s * (1 - t);
      pc.globalAlpha = .15 + .85 * t; pc.fillStyle = t < .55 ? "#3fd8ff" : t < .85 ? "#ffb35c" : b.c; pc.fillRect(x, y, s, s); } pc.globalAlpha = 1; };
  const LINES_K = ["Oi. That tickles.", "Yes, the hoodie glows. You're welcome.", "Careful, I'm still loading.", "Wait till you see what's next."]; let li = 0;
  const say = (bub, text, ms = 2200) => { bub.querySelector("span").textContent = text; bub.classList.add("on"); clearTimeout(bub._t); bub._t = setTimeout(() => bub.classList.remove("on"), ms); };
  S.body = (p, sc) => { bodyP = p; beats(sc, p); ghost(sc, p); drawBody();
    const g = seg(p, .5, .66), gone = seg(p, .95, 1); $("#halo").style.opacity = g * (1 - gone); $("#halo").style.transform = `translateX(-50%) scale(${.5 + .55 * g})`;
    kb.style.opacity = 1 - gone; kb.classList.toggle("live", p > .6 && p < .95);
    kb.style.transform = `translateX(-50%) scale(${1.12 - .12 * out(seg(p, 0, .7))})`;
    if (p > .66 && !spoke) { spoke = true; say($("#bub"), "...is this thing on?", 2600); } };
  kb.addEventListener("click", () => { if (!kb.classList.contains("live")) return; poke = performance.now() + 1400; drawBody(); setTimeout(drawBody, 1450); say($("#bub"), LINES_K[li++ % LINES_K.length], 1900); });

  /* 04 · his city: walk sideways through it while the sun goes down */
  let walkN = 0, stopT, lastDesk = 0; const wk = $("#walker");
  S.desk = (p, sc) => { beats(sc, p); const near = $("#near"), far = $("#far");
    near.style.transform = `translateX(${-p * (near.offsetWidth - innerWidth)}px)`; far.style.transform = `translateX(${-p * (far.offsetWidth - innerWidth)}px)`;
    sc.querySelectorAll(".card").forEach(c => { const r = c.getBoundingClientRect(), mid = (r.left + r.width / 2) / innerWidth; const k = clamp(1 - Math.abs(mid - .5) * 1.4);
      c.style.transform = `translateY(${(1 - out(k)) * 40}px) scale(${.9 + .1 * out(k)})`; c.style.opacity = .35 + .65 * k; });
    const dusk = seg(p, .2, .85); $("#sky").style.opacity = 1 - dusk; const sun = $("#sun"); sun.style.top = (8 + dusk * 80) + "vh"; sun.style.opacity = 1 - seg(p, .6, .85);
    const m = $("#deskMoon"); m.style.opacity = seg(p, .75, .95); m.style.transform = `translateY(${(1 - out(seg(p, .7, 1))) * 30}vh)`;
    const dp = p - lastDesk; lastDesk = p; if (Math.abs(dp) > 1e-5) {
      walkN += Math.abs(dp) * (near.offsetWidth - innerWidth) / 26; wk.src = IMG("walk_" + ((walkN | 0) % 8 + 1)); wk.classList.toggle("flip", dp < 0);
      clearTimeout(stopT); stopT = setTimeout(() => { wk.src = IMG("idle_1"); }, 140);
      if ((walkN | 0) % 4 === 0 && !still && p > 0 && p < 1) { const s = document.createElement("span"); s.className = "step"; s.style.left = innerWidth / 2 - 8 + (Math.random() * 20 - 10) + "px"; sc.querySelector(".stage").appendChild(s); setTimeout(() => s.remove(), 1400); } } };

  /* 05 · Nova: the portal he didn't open */
  let busy = false, free = false, lastPlay = 0; const kn = $("#kyroN"), nv = $("#novaN"), pt = $("#portal"), ball = $("#ball"), bark = $("#bark");
  const ballHome = () => { const r = kn.getBoundingClientRect(); ball.style.left = r.right - r.width * .05 + "px"; ball.style.top = innerHeight * .91 - 18 + "px"; };
  S.nova = (p, sc) => { beats(sc, p); ghost(sc, p); if (busy) return;
    const op = seg(p, .3, .44), cl = seg(p, .76, .84); pt.style.transform = `scale(${out(op) * (1 - ease(cl))}) rotate(${p * 90}deg)`;
    $("#flash").style.opacity = Math.max(0, .55 - Math.abs(p - .575) * 14);
    const z = $("#zzz"), kr = kn.getBoundingClientRect(); z.style.left = kr.left + kr.width * .62 + "px"; z.style.top = kr.top + kr.height * .3 - seg(p, 0, .5) * 30 + "px";
    z.style.opacity = p < .52 ? .4 + .5 * Math.abs(Math.sin(p * 30)) : 0;
    kn.src = IMG(p < .6 ? (Math.sin(p * 40) > 0 ? "sleep_1" : "sleep_2") : p < .7 ? "idle_1" : p < .86 ? "point" : "cheer");
    const j = ease(seg(p, .57, .67)), w = seg(p, .67, .8), small = innerWidth < 761, x0 = small ? 10 : 24, x1 = small ? 20 : 34, x2 = small ? 30 : 44;
    nv.style.opacity = p > .57 ? 1 : 0;
    if (p < .67) { nv.src = IMG("nova_jump"); nv.style.left = x0 + (x1 - x0) * j + "%"; nv.style.transform = `translateY(${-Math.sin(j * Math.PI) * 15}vh) rotate(${(j - .5) * -20}deg)`; }
    else if (p < .8) { nv.src = IMG(w < .7 ? "nova_run_" + ((w * 18 | 0) % 4 + 1) : "nova_sniff"); nv.style.left = x1 + (x2 - x1) * Math.min(1, w / .7) + "%"; nv.style.transform = ""; }
    else if (!nv._pet) { nv.src = IMG("nova_sit"); nv.style.left = x2 + "%"; nv.style.transform = ""; }
    free = p > .86 && p < .99; ballHome(); ball.classList.toggle("on", free); };
  const heart = (el, n = 3) => { const r = el.getBoundingClientRect(); for (let i = 0; i < n; i++) setTimeout(() => { const h = document.createElement("span"); h.className = "heart"; h.textContent = "♥";
    h.style.left = r.left + r.width / 2 + (Math.random() * 40 - 20) + "px"; h.style.top = r.top + r.height * .62 + "px"; $("#nova .stage").appendChild(h); setTimeout(() => h.remove(), 1500); }, i * 180); };
  nv.addEventListener("click", () => { if (busy || !free) return; lastPlay = performance.now(); nv._pet = true; nv.src = IMG("nova_belly"); heart(nv); setTimeout(() => { nv._pet = false; if (!busy) nv.src = IMG("nova_sit"); }, 1300); });
  ball.addEventListener("click", () => { if (busy || !free) return; busy = true; lastPlay = performance.now(); kn.src = IMG("wave");
    const bx0 = ball.offsetLeft, by0 = ball.offsetTop, bx1 = innerWidth * .92, by1 = innerHeight * .91 - 18, start = nv.offsetLeft, t0 = performance.now();
    const run = now => { const t = (now - t0) / 1000, nw = nv.offsetWidth;
      if (t < .9) { const u = t / .9; ball.style.left = bx0 + (bx1 - bx0) * u + "px"; ball.style.top = by0 + (by1 - by0) * u - Math.sin(u * Math.PI) * innerHeight * .32 + "px"; }
      if (t > .2 && t < 1.55) { const u = (t - .2) / 1.35; nv.src = IMG("nova_run_" + ((t * 12 | 0) % 4 + 1)); nv.style.transform = ""; nv.style.left = start + (bx1 - nw * .55 - start) * ease(u) + "px"; }
      if (t >= 1.55 && t < 1.8) { ball.style.opacity = 0; nv.src = IMG("nova_ball"); nv.style.transform = "scaleX(-1)"; }
      if (t >= 1.8 && t < 3.1) { const u = (t - 1.8) / 1.3; nv.src = (t * 10 | 0) % 2 ? IMG("nova_ball") : IMG("nova_run_" + ((t * 12 | 0) % 4 + 1)); nv.style.transform = "scaleX(-1)";
        nv.style.left = bx1 - nw * .55 + (start - (bx1 - nw * .55)) * ease(u) + "px"; }
      if (t >= 3.1) { nv.style.transform = ""; nv.style.left = ""; nv.src = IMG("nova_sit"); kn.src = IMG("cheer"); ball.style.opacity = ""; heart(nv, 2); busy = false; lastPlay = performance.now(); return; }
      requestAnimationFrame(run); };
    requestAnimationFrame(run); });
  const novaIdle = now => { if (!free || busy || nv._pet) { bark.style.opacity = 0; return; } const idle = now - lastPlay, cyc = idle % 3200;
    if (idle > 2500 && cyc < 700) { nv.src = IMG("nova_bark"); const r = nv.getBoundingClientRect(); bark.style.left = r.left + r.width * .62 + "px"; bark.style.top = r.top + r.height * .45 + "px"; bark.style.opacity = 1; }
    else if (bark.style.opacity === "1") { bark.style.opacity = 0; nv.src = IMG("nova_sit"); } };

  /* 06 · the camera pulls back off their one little window */
  S.home = (p, sc) => { beats(sc, p); const z = ease(seg(p, .3, .78)); $("#world").style.transform = `scale(${1 - z * .72}) translateY(${z * 10}vh)`; };

  /* panels: their rows arrive one after another, then the panel lifts away */
  const panels = (sc, p) => sc.querySelectorAll(".pnl").forEach(el => { const a = +el.dataset.a, z = +el.dataset.b;
    if (p < a || p > z) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible";
    const tin = seg(p, a, a + Math.min(.14, (z - a) * .45)), go = seg(p, z - .05, z), rows = el.querySelectorAll(".row"), n = rows.length;
    rows.forEach((r, i) => { const u = out(clamp(tin * (n * .3 + 1) - i * .3)); r.style.opacity = u * (1 - go);
      r.style.transform = `translateY(${(1 - u) * 28 - go * 40}px)`; r.style.filter = u < 1 || go ? `blur(${(1 - u) * 8 + go * 6}px)` : "none"; }); });

  /* 07 · who he is */
  const whoK = $("#whoK"), kReply = $("#kReply span"); let mode = "", modeT = 0;
  const REPLY = { work: "Two meetings: 10:00 and 14:30. One urgent email from your bank. Next step: reply before noon.",
    full: "Busy one, boss! Two meetings, ten and half two, and your bank's emailed. Looks urgent. Sort that before lunch and you're golden." };
  const setMode = m => { if (mode === m) return; mode = m; $$(".modes button").forEach(b => b.classList.toggle("on", b.dataset.m === m));
    kReply.style.opacity = 0; setTimeout(() => { kReply.textContent = REPLY[m]; kReply.style.opacity = 1; }, 180); };
  $$(".modes button").forEach(b => b.addEventListener("click", () => { modeT = performance.now() + 7000; setMode(b.dataset.m); }));
  S.who = (p, sc) => { panels(sc, p); ghost(sc, p);
    if (performance.now() > modeT) setMode(p < .53 ? "work" : "full");
    const pose = p < .35 ? "wave" : p < .71 ? (mode === "work" ? "arms_crossed" : "cheer") : p < .87 ? "thumbs_up" : "shrug";
    if (whoK._s !== pose) { whoK._s = pose; whoK.src = IMG(pose); }
    whoK.style.opacity = seg(p, 0, .06) * (1 - seg(p, .96, 1)); whoK.style.transform = `translateX(-50%) translateY(${(1 - out(seg(p, 0, .12))) * 14}vh)`; };

  /* 08 · sixteen systems slide past on a shelf; the one in the middle lights up */
  const SYS = [{"n": "Bridge", "c": "Everyday", "one": "Speak at your desk, call from your phone, or text him on Telegram. Same Kyro, everywhere.", "more": "One Kyro, wherever you are: the wake word or push-to-talk at the desk, the console, a live voice link from your phone, or Telegram. He understands your voice in about 0.4 seconds.", "img": "wave", "ex": [["you", "what's on today?"], ["ap", "Two meetings and a reminder at 15:00."]]}, {"n": "Update", "c": "Everyday", "one": "Wake up to one voice note with your weather, your meetings and the emails that matter.", "more": "Every morning at 08:00 a voice note reaches your phone in his natural voice: local weather, the day's schedule, urgent reminders and the things worth your focus.", "img": "music_1", "ex": [["dim", "briefing · 08:00 · 0:24"], ["ap", "26 degrees and clear. Two meetings, the first at half past nine."]]}, {"n": "Inbox", "c": "Work", "one": "Your inbox, triaged. Scams caught, replies drafted in your voice, nothing sent without you.", "more": "Sorts incoming Gmail into clear labels, flags urgent or suspicious messages and prepares reply drafts in your own style. He never sends on his own.", "img": "letter", "ex": [["dim", "\"Bank security\" -> Suspicious"], ["ap", "Two replies drafted. Want to see them?"]]}, {"n": "Watch", "c": "Work", "one": "Prices, news and storms on watch around the clock. He only speaks up when it counts.", "more": "A background agent that watches news topics, price drops, page changes, feeds and severe weather, with short alerts only when it matters.", "img": "peek", "ex": [["dim", "watch · price dropped below R2 000"], ["ap", "It's R1 845 now, boss. Want the link?"]]}, {"n": "Vault", "c": "Knowledge", "one": "A memory that keeps what matters and finds the exact page in your own documents.", "more": "Persistent local memory: facts, preferences and your own documents. Ask a precise question and he answers with the source and the page.", "img": "sit_think", "ex": [["you", "when does my lease end?"], ["ap", "31 March, from lease.pdf page 2."]]}, {"n": "Intel", "c": "Work", "one": "Hand him a research job. He digs, cross-checks every source and reports back.", "more": "Bigger research jobs run in the background: sources cross-checked, prices and numbers verified, contact details pulled, and a report sent back.", "img": "magnifier", "ex": [["you", "find three plumbers nearby"], ["ap", "Three found, numbers checked. Report sent to your phone."]]}, {"n": "Relay", "c": "Knowledge", "one": "PC switched off? A cloud standby keeps answering, then hands everything back.", "more": "A small standby in your own Google account answers messages and sends timed reminders while the PC is off, then hands everything back when it's on.", "img": "sleep_1", "ex": [["dim", "PC off · standby on"], ["ap", "Reminder sent at 15:00 as planned."]]}, {"n": "Mobile", "c": "Everyday", "one": "The full Kyro in your pocket, on a private link only your devices can see.", "more": "A private phone app linked to your PC over an encrypted network only your devices are on: talk to him, see what he's doing, and get his alerts wherever you are.", "img": "thumbs_up", "ex": [["you", "what's on today?"], ["ap", "Two meetings and a call at 14:00."]]}, {"n": "Instinct", "c": "Work", "one": "He notices what needs you before you think to ask, and gets quieter as he learns you.", "more": "Unanswered emails, follow-ups that went quiet, meetings with no location and calendar clashes. Message types you ignore are dropped, so he gets quieter and sharper.", "img": "point", "ex": [["dim", "needs you · 12:30"], ["ap", "A supplier has waited 3 days. Draft a reply?"]]}, {"n": "Learns", "c": "Knowledge", "one": "Studies on his own every day and keeps only the facts that pass a second check.", "more": "A curiosity engine that fills its own knowledge gaps every day. Facts are double-checked against the sources before he keeps them.", "img": "sit_swing1", "ex": [["dim", "learned overnight · 5 sources"], ["ap", "AARTO phase 2 is live in Durban since 1 July."]]}, {"n": "Command", "c": "Everyday", "one": "One sentence and your whole work setup opens, laid out exactly how you like it.", "more": "Opens anything by name, saves your usual layout as a set, lets you watch him research live, and opens maps for directions.", "img": "cheer", "ex": [["you", "let's get to work"], ["ap", "Opening your work set. Still today: a call at 14:00."]]}, {"n": "Autonomy", "c": "Control", "one": "You hold the leash. Ask first, act and tell, or handle it quietly, area by area.", "more": "Each area has its own dial: ask first, act and tell you, or act quietly with an evening receipt. Anything he did alone can be undone.", "img": "arms_crossed", "ex": [["dim", "calendar: ask · files: tell · drafts: auto"], ["ap", "Done on my own today: 4 things. Undo any?"]]}, {"n": "Hands", "c": "Control", "one": "Point, pinch and fling windows across screens. Your hands become the mouse.", "more": "Point to move the pointer, pinch to click, make a fist to move a window, swipe to throw it to the next screen. Trained to your own hand; no picture leaves the PC.", "img": "shrug", "ex": [["you", "gesture mode"], ["ap", "Gestures on. Make a fist to grab a window."]]}, {"n": "Pilot", "c": "Work", "one": "He takes the mouse and keyboard, checks every step on screen, and never touches your bank.", "more": "Explains what's on your screen when you ask, then works any program for you, checking the screen after each step. Simple jobs take about 6 seconds. Banking and password windows are never sent to any AI.", "img": "typing", "ex": [["you", "open Calculator and work out 128 times 46"], ["ap", "5 888. Done in 5.8 seconds."]]}, {"n": "Evolve", "c": "Knowledge", "one": "He checks himself every morning, repairs his own faults, and learns how you write.", "more": "A self-test every morning, a repair system that finds and fixes his own faults, saved versions so any change can be rolled back, and a writing style that learns from your own emails.", "img": "jump_up", "ex": [["dim", "self-test · 07:50 · all clear"], ["ap", "All systems checked. Ready when you are, boss."]]}, {"n": "Guardian", "c": "Control", "one": "Crash, freeze or outage, a watchdog brings him back and tells you exactly what happened.", "more": "He's ready within seconds of starting. A watchdog restarts him after a crash or freeze and tells you why, and a backup AI takes over if the main one is busy.", "img": "idle_3", "ex": [["dim", "crash detected · restarting"], ["ap", "Back in 20 seconds. Here's what happened."]]}];
  const track = $("#track"), escH = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  SYS.forEach((s, i) => { const c = document.createElement("article"); c.className = "sc"; c.tabIndex = 0; c.setAttribute("role", "button");
    c.innerHTML = `<div class="n">${String(i + 1).padStart(2, "0")}</div><span class="c">${s.c}</span><h3>${s.n}</h3><p class="one">${escH(s.one)}</p><p class="more">${escH(s.more)}</p>` +
      `<div class="ex">${s.ex.map(([w, x]) => `<div class="${w === "ap" ? "k" : w === "dim" ? "d" : ""}"><i>${w === "ap" ? "KYRO" : w === "dim" ? "LOG" : "YOU"} </i>${escH(x)}</div>`).join("")}</div>` +
      `<span class="flip">TAP TO FLIP BACK</span><img src="${IMG(s.img)}" alt="" width="240" height="384">`;
    const go = () => { const sc = $("#systems"), on = c.classList.contains("on");
      if (on) { c.classList.toggle("open"); return; }
      scrollTo({ top: sc.offsetTop + (.1 + .84 * i / (SYS.length - 1)) * (sc.offsetHeight - innerHeight), behavior: "smooth" }); };
    c.addEventListener("click", go); c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    track.appendChild(c); });
  const cards = [...track.children], catEls = $$("#cats span"), sysN = $("#sysN");
  S.systems = (p, sc) => { panels(sc, p); const f = cards[0], l = cards[cards.length - 1], w = f.offsetWidth, u = seg(p, .1, .94), pos = u * (cards.length - 1);
    const tx = innerWidth / 2 - (f.offsetLeft + w / 2) - u * (l.offsetLeft - f.offsetLeft) + (1 - out(seg(p, 0, .1))) * innerWidth * .8;
    track.style.transform = `translateX(${tx}px)`; const idx = Math.round(pos);
    cards.forEach((c, i) => { const k = clamp(1 - Math.abs(i - pos) * .55); c.style.transform = `scale(${.88 + .12 * k}) translateY(${(1 - k) * 18}px)`; c.style.opacity = .35 + .65 * k;
      if (c.classList.toggle("on", i === idx) === false) c.classList.remove("open"); });
    sysN.innerHTML = `${String(idx + 1).padStart(2, "0")}<small>OF 16 &middot; ${SYS[idx].c.toUpperCase()}</small>`;
    catEls.forEach(e => e.classList.toggle("on", e.textContent === SYS[idx].c));
    const show = seg(p, 0, .05) * (1 - seg(p, .97, 1)); track.style.opacity = show; $("#cats").style.opacity = show; sysN.style.opacity = show; };

  /* 09 · each request flies out of the core to the brain that fits, then a shield closes round all of it */
  const nodes = $$("#core .node"), paths = $$("#wires path"), pkt = $("#pkt"), sparks = $$("#core .spk"), rules = $$("#core .rule"), route = $("#route");
  const BR = [["What's 15% of R480?", "Quick brain · 0.3 s", "R72."],
    ["Plan my week around the dentist.", "Main brain · calendar + mail", "Done. Gym moves to Thursday, and I've told your 2 pm."],
    ["The internet's down. What's on my list?", "Local brain · offline", "Still here, boss. Bank, gym, groceries."],
    ["Hey Kyro...", "His ears · on your PC", "Yeah, boss?"]];
  const ANG = [-128, -52, 52, 128].map(d => d * Math.PI / 180), S0 = .1, SL = .125;
  S.core = (p, sc) => { panels(sc, p); beats(sc, p); ghost(sc, p); const orb = $("#orb"), sh = $("#shield"), small = innerWidth < 761, now = performance.now();
    const ox = orb.offsetLeft, oy = orb.offsetTop, Rx = small ? innerWidth * .34 : Math.min(innerWidth * .19, 290), Ry = small ? innerHeight * .15 : Math.min(innerHeight * .3, 270);
    const fold = ease(seg(p, .6, .7)), si = p < S0 ? -1 : Math.min(3, Math.floor((p - S0) / SL)), su = si < 0 ? 0 : clamp((p - S0 - si * SL) / SL);
    nodes.forEach((n, i) => { const t = out(seg(p, .02 + i * .02, .09 + i * .02)), k = (.45 + .55 * t) * (1 - fold);
      const x = ox + Math.cos(ANG[i]) * Rx * k, y = oy + Math.sin(ANG[i]) * Ry * k; n.style.left = x + "px"; n.style.top = y + "px";
      const act = si === i ? seg(su, .45, .55) * (1 - seg(su, .93, 1)) : 0; n.classList.toggle("act", act > .5);
      n.style.opacity = t * (1 - fold) * (si < 0 ? 1 : .45 + .55 * act); n.style.transform = `translate(-50%, -50%) scale(${1 + .06 * act})`;
      const mx = (ox + x) / 2 + (y - oy) * .22, my = (oy + y) / 2 - (x - ox) * .22; paths[i].setAttribute("d", `M${ox},${oy} Q${mx},${my} ${x},${y}`);
      paths[i].style.opacity = t * (1 - fold) * (.2 + .8 * act + (si === i ? .3 : 0)); });
    if (si >= 0 && su > .2 && su < .5 && p < .6) { const L = paths[si].getTotalLength(), pt = paths[si].getPointAtLength(L * ease((su - .2) / .3)); pkt.setAttribute("cx", pt.x); pkt.setAttribute("cy", pt.y); pkt.style.opacity = 1; }
    else pkt.style.opacity = 0;
    const bump = si >= 0 ? Math.max(0, 1 - Math.abs(su - .18) * 12) : 0;
    orb.style.transform = `translate(-50%, -50%) scale(${(.75 + .25 * out(seg(p, 0, .1))) * (1 + .12 * bump + fold * .15)})`;
    const k = Math.max(0, si); if (route._i !== k) { route._i = k; route.querySelector(".q span").textContent = BR[k][0]; route.querySelector(".via").textContent = BR[k][1]; route.querySelector(".a span").textContent = BR[k][2]; }
    route.querySelector(".q").style.opacity = si < 0 ? 0 : seg(su, .02, .12); route.querySelector(".via").style.opacity = si < 0 ? 0 : seg(su, .28, .38); route.querySelector(".a").style.opacity = si < 0 ? 0 : seg(su, .55, .65);
    /* privacy: the shield closes; sparks of your data fly out, hit it, and come home */
    const s = out(seg(p, .64, .76)), gone = seg(p, .97, 1), Rs = sh.offsetWidth / 2 * (.55 + .45 * s);
    sh.style.opacity = s * (1 - gone); sh.style.transform = `translate(-50%, -50%) scale(${.55 + .45 * s}) rotate(${p * 50}deg)`;
    let hit = 0; sparks.forEach((e, i) => { const a = i * 2.39996, ph = (now / 1600 + i * .173) % 1, r = Rs * .93 * Math.sin(Math.PI * ph); if (ph > .44 && ph < .56) hit++;
      e.style.transform = `translate(${ox + Math.cos(a) * r}px, ${oy + Math.sin(a) * r}px)`; e.style.opacity = seg(p, .7, .78) * (1 - gone); });
    sh.style.boxShadow = `0 0 ${40 + hit * 8}px rgba(255,159,28,${.3 + hit * .05}), inset 0 0 70px rgba(255,159,28,.14)`;
    rules.forEach((ru, i) => { const t = out(seg(p, .76 + i * .04, .84 + i * .04)), a = [-125, 100, 30, -52][i] * Math.PI / 180, rw = ru.offsetWidth / 2 + 12;
      const x = clamp(ox + Math.cos(a) * Rs * .97, rw, innerWidth - rw), y = oy + Math.sin(a) * Rs * .97;
      ru.style.left = x + "px"; ru.style.top = y + "px"; ru.style.opacity = t * (1 - gone); ru.style.transform = `translate(-50%, -50%) scale(${.8 + .2 * t})`; }); };

  /* 10 · Kyro Live: every move plays on a little desktop as you scroll through it */
  const LIVE = [[1, "jump_tuck", "Throw him", "Grab Kyro and fling him. He spins, bounces off the screen edges, and lands on his feet, with a remark about the flight."], [1, "sit_swing1", "Window surfing", "Move a window he's sitting on and he rides it. Shake it hard enough and he wipes out."], [1, "idle_1", "Aura", "A glow round his whole outline that shows his state: faint when idle, cyan while listening, bright while he thinks or talks."], [1, "walk_3", "Glowing footsteps", "Amber prints at each footfall that fade behind him as he walks or runs."], [1, "thumbs_up", "Pets and pokes", "Stroke his head and hearts drift out. Poke him too many times and he'll let you know about it."], [2, "letter", "Holo mail", "Urgent or suspicious email arrives as a glowing envelope. He catches it, opens it, and reads you the gist."], [2, "magnifier", "Holo-scan", "A cyan beam sweeps the window you're working in, then he tells you what's in it in a sentence or two."], [2, "arms_crossed", "Focus shield", "A cyan frame locks round your work window for a focus session. He stands guard and keeps everything else quiet."], [2, "point", "Holo sign", "He holds a reminder as a neon sign and carries it everywhere until you tell him it's done."], [2, "point", "Portal drop", "An animated amber ring opens on your taskbar. Drop files in, say yes, and they go straight to your phone on Telegram. Or point it at a folder instead."], [3, "music_2", "Light show", "When he's grooving to your music, the edges of your screen pulse amber and cyan to the beat, and flare on the drop."], [3, "magnifier", "Shadow clones", "On a long job he splits into cyan holo clones that work beside him, one on each of your screens, then merge back when it's done."], [3, "idle_2", "Hoverboard", "His own board. Every few minutes he hops on by himself and swoops round your screens, leaning into the turns and keeping clear of your mouse. Click him and he hops off."], [3, "jump_up", "Slam dunk", "Empty your Recycle Bin and a holo bin appears. He leaps, slam-dunks the rubbish, and lands with a cheer."], [3, "cheer", "Level-ups and badges", "When your friendship levels up, he throws a little cinematic. Seventeen badges to earn along the way."], [3, "thumbs_up", "Daily recap card", "After 6 pm he makes a card of your day together: chats, jobs, focus time and new badges, saved to your Pictures."], [3, "peek", "Photobomb", "Take a screenshot and he jumps into the corner of it, striking a pose. Off until you switch it on."], [4, "climb_1", "Free roaming", "He moves because he wants something: to explore a new window, find company, play or rest. He climbs window sides, hangs from edges and drops, slides down, scales the sides of your screen and goes hand over hand along the top."], [4, "idle_2", "Everything is terrain", "Not just window tops: he stands on the toolbars, tab strips and status bars inside your apps. Bring your pointer near, or start typing close by, and he steps aside."], [4, "book_laugh", "Pocket hobbies", "When nothing's going on he takes out a hobby: a handheld game he wins or rage-quits, a holo book that makes him laugh, doodles in the air, juggling. His mood picks which, and he gets better with practice."], [4, "look_up", "Curiosity", "When you've been quiet a while he gets curious: wanders over to a new window, has a look round and mutters a thought about it in his bubble."], [4, "nova_sit", "Nova, his dog", "His dog lives on the taskbar with him. She follows him, sniffs about, naps next to him, chases your pointer, plays fetch and barks when mail comes in. Click her to pet her; double-click for a belly rub."], [4, "nova_jump", "Nova's tricks", "She learns tricks as your friendship with Kyro grows: sit, then spin, then play dead, then a backflip. He shows off each new one, she does them when you ask, and from level 2 she wears a glowing name tag."], [4, "nova_ball", "Their own life", "Kyro and Nova live their own lives, picked from both their moods: fetch, chases, arguments over the ball, naps side by side. She steals his game, hides behind him when an error box pops up, and digs about when you empty the Recycle Bin."], [4, "nova_bark", "Improvised moments", "A few times a day his AI makes up a little scene on the spot from his moves, his hobbies and Nova, so it's never the same twice. It sees the time, his mood and the name of the app you're in. Never your screen."], [4, "wave", "Follows you to your phone", "Lock your PC and Kyro and Nova jump through a portal into the phone app. Unlock it and they jump back out onto your desktop. One Kyro, on whichever screen you're using."]], WAVES = ["", "Touch", "Holo", "Show-off", "Alive"];
  const mon = $("#mon"), mk = $("#mk"), mn = $("#mn"), mw1 = $("#mw1"), mw2 = $("#mw2"), FX = {}; $$("#mon [data-fx]").forEach(e => FX[e.dataset.fx] = e);
  const H = 28, G = 9, W1 = { l: 6, t: 32, w: 42, h: 40 }, W2 = { l: 54, t: 44, w: 38, h: 36 }, T1 = 100 - W1.t, T2 = 100 - W2.t, lerp = (a, b, u) => a + (b - a) * u;
  const win = (el, W, dx = 0) => { el.style.left = W.l + dx + "%"; el.style.top = W.t + "%"; el.style.width = W.w + "%"; el.style.height = W.h + "%"; };
  const spr = (el, x, y, pose, o = {}) => { el.style.display = "block"; if (el._s !== pose) { el._s = pose; el.src = IMG(pose); }
    el.style.left = x + "%"; el.style.bottom = y + "%"; el.style.height = (o.h || H) + "%"; el.style.opacity = o.op === undefined ? 1 : o.op;
    el.style.transform = `translateX(-50%)${o.flip ? " scaleX(-1)" : ""} rotate(${o.rot || 0}deg)`; el.style.filter = o.glow || ""; };
  const fx = (k, css = {}) => { const e = FX[k]; e.style.display = "block"; Object.assign(e.style, css); return e; };
  const msay = (x, y, text) => { fx("mb", { left: x + "%", bottom: y + "%" }).textContent = text; };
  const walkF = n => "walk_" + ((n | 0) % 8 + 1), runF = n => "nova_run_" + ((n | 0) % 4 + 1), AB = G + H + 1;
  const hearts = (x, y, t) => [...fx("hearts").children].forEach((s, i) => { const ph = (t * 3 + i / 3) % 1; s.style.left = x + (i - 1) * 4 + "%"; s.style.bottom = y + ph * 16 + "%"; s.style.opacity = 1 - ph; });
  const MOVES = [
    t => { if (t < .15) { spr(mk, 22, T1, "idle_1"); fx("cur", { left: "23%", bottom: T1 + 17 + "%" }); }   /* throw him */
      else if (t < .78) { const u = (t - .15) / .63; spr(mk, lerp(22, 86, u), lerp(T1, G, u) + 16 * Math.sin(Math.PI * u), "jump_tuck", { rot: u * 900 }); }
      else { const u = seg(t, .78, .86); spr(mk, 86 - 4 * u, G + 6 * Math.sin(Math.PI * u), u < 1 ? "jump_land" : "idle_1"); if (t > .86) msay(76, AB, "Again? Really?"); } },
    t => { const dx = t < .8 ? 14 * Math.sin(t * Math.PI * 3) : 14 * Math.sin(2.4 * Math.PI) + 2.5 * Math.sin(t * 140); win(mw1, W1, dx);   /* window surfing */
      if (t < .86) spr(mk, W1.l + 22 + dx, T1 - H * .35, Math.sin(t * 40) > 0 ? "sit_swing1" : "sit_swing2");
      else { const u = seg(t, .86, .95); spr(mk, W1.l + 26 + dx, lerp(T1 - H * .35, G, u * u), u < 1 ? "jump_fall" : "idle_1"); if (u >= 1) msay(W1.l + 26 + dx, AB, "I'm fine. Totally fine."); } },
    t => { const st = t < .33 ? 0 : t < .66 ? 1 : 2, c = ["rgba(255,255,255,.7)", "#3fd8ff", "#ff9f1c"][st];   /* aura */
      spr(mk, 50, G, st === 2 ? "wave" : "idle_1", { glow: `drop-shadow(0 0 4px ${c}) drop-shadow(0 0 14px ${c})` }); msay(50, AB, ["Idle", "Listening...", "Talking"][st]); },
    t => { const kx = 8 + 84 * t; spr(mk, kx, G, walkF(t * 64)); [...fx("prints").children].forEach((s, i) => { const px = 6 + i * 7.6;   /* glowing footsteps */
      s.style.left = px + "%"; s.style.bottom = (i % 2 ? 9.6 : 9) + "%"; s.style.opacity = kx > px + 2 ? Math.max(0, 1 - (kx - px) / 30) : 0; }); },
    t => { const poke = t > .68; spr(mk, 50, G, poke ? "arms_crossed" : "thumbs_up");   /* pets and pokes */
      fx("cur", { left: 51 + (poke ? 0 : 4 * Math.sin(t * 26)) + "%", bottom: G + H - 3 - (poke ? 2 * Math.abs(Math.sin(t * 50)) : 0) + "%" });
      if (!poke) hearts(50, G + H, t); else msay(50, AB + 2, "Oi. Enough poking."); },
    t => { const u = seg(t, 0, .42); if (t < .44) fx("env", { left: lerp(90, 55, out(u)) + "%", bottom: lerp(82, G + 13, out(u)) + 5 * Math.sin(u * Math.PI * 3) + "%", transform: `rotate(${(1 - u) * -25}deg)` });   /* holo mail */
      spr(mk, 50, G, t < .42 ? "idle_1" : "letter"); if (t > .55) msay(50, AB, "“Bank security”? It's a scam."); },
    t => { spr(mk, 46, G, "magnifier"); const u = seg(t, .08, .6); if (t > .06 && t < .64) fx("beam", { left: W2.l + W2.w * u + "%", top: W2.t + "%", height: W2.h + "%" });   /* holo-scan */
      if (t > .62) msay(46, AB, "It's your lease. Ends 31 March."); },
    t => { const u = out(seg(t, .04, .22)), sec = 1500 - Math.floor(seg(t, .2, 1) * 95);   /* focus shield */
      fx("frame", { left: W1.l + "%", top: W1.t + "%", width: W1.w + "%", height: W1.h + "%", opacity: u, transform: `scale(${1.08 - .08 * u})` });
      spr(mk, W1.l + W1.w + 5, G, "arms_crossed"); if (t > .2) msay(W1.l + 8, 100 - W1.t - W1.h + 3, `FOCUS · ${sec / 60 | 0}:${String(sec % 60).padStart(2, "0")}`); },
    t => { const kx = 12 + 72 * t; spr(mk, kx, G, walkF(t * 56)); fx("sign", { left: kx + "%", bottom: AB + "%" }); },   /* holo sign */
    t => { fx("ring", { left: "72%", bottom: G - 1.5 + "%", transform: `translateX(-50%) scale(${out(seg(t, 0, .15))})` }); spr(mk, 44, G, "point");   /* portal drop */
      [...fx("files").children].forEach((f, i) => { const u = seg(t, .15 + i * .17, .42 + i * .17); f.style.left = 72 + (1 - u) * (i - 1) * 7 + "%"; f.style.bottom = lerp(80, G + 1, ease(u)) + "%";
        f.style.opacity = u > 0 && u < 1 ? 1 : 0; f.style.transform = `translateX(-50%) scale(${1 - .6 * u}) rotate(${u * 220}deg)`; });
      if (t > .78) msay(44, AB, "Sent to your phone."); },
    t => { const c = Math.sin(t * 55) > 0 ? "255,159,28" : "63,216,255", k = .5 + .5 * Math.abs(Math.sin(t * 28));   /* light show */
      fx("edge", { boxShadow: `inset 0 0 ${3 + 5 * k}em rgba(${c},${.4 + .4 * k})` }); spr(mk, 50, G, Math.sin(t * 48) > 0 ? "music_1" : "music_2"); },
    t => { spr(mk, 28, G, "typing"); const P = [[W1.l + 14, T1], [W2.l + 19, T2], [80, G]];   /* shadow clones */
      [...fx("clones").children].forEach((c, i) => { const u = out(seg(t, .1 + i * .14, .28 + i * .14)); c.style.left = P[i][0] + "%"; c.style.bottom = P[i][1] + "%";
        c.style.opacity = u * .8; c.style.transform = `translateX(-50%) translateY(${(1 - u) * 15}%) scaleX(${i % 2 ? -1 : 1})`; });
      if (t > .66) msay(28, AB, "Three of me. Same pay."); },
    t => { const x = 8 + 84 * t, ph = t * Math.PI * 2.2, y = G + 16 + 20 * Math.sin(ph), tilt = -Math.cos(ph) * 9;   /* hoverboard */
      spr(mk, x, y, "idle_2", { rot: tilt }); fx("board", { left: x + "%", bottom: y - 1 + "%", transform: `translateX(-50%) rotate(${tilt}deg)` }); },
    t => { fx("bin", { left: "84%", bottom: G + "%" });   /* slam dunk */
      if (t < .3) spr(mk, lerp(18, 60, t / .3), G, walkF(t * 64));
      else if (t < .62) { const u = (t - .3) / .32; spr(mk, lerp(60, 82, u), G + 42 * Math.sin(Math.PI * Math.min(1, u * 1.1)), u < .5 ? "jump_up" : "jump_tuck", { rot: u > .5 ? (u - .5) * 120 : 0 }); }
      else { spr(mk, 74, G, t < .7 ? "jump_land" : "cheer"); if (t > .72) msay(74, AB, "Bin's empty, boss."); } },
    t => { spr(mk, 50, G, "cheer"); const u = out(seg(t, .06, .28));   /* level-ups */
      fx("badge", { left: "50%", bottom: G + H + 6 + "%", transform: `translateX(-50%) scale(${u}) rotate(${(1 - u) * -200}deg)` });
      [...fx("conf").children].forEach((s, i) => { const a = i / 8 * Math.PI * 2, r = seg(t, .14, .6) * 18; s.style.left = 50 + Math.cos(a) * r + "%"; s.style.bottom = G + H + 14 + Math.sin(a) * r * 1.5 + "%"; s.style.opacity = 1 - seg(t, .45, .75); }); },
    t => { spr(mk, 20, G, "thumbs_up"); fx("recap", { left: "58%", bottom: lerp(-45, 16, out(seg(t, .05, .3))) + "%" }); },   /* daily recap */
    t => { const u = out(seg(t, .12, .28)) * (1 - seg(t, .78, .9)); spr(mk, W2.l + 1 + 4 * u, 100 - W2.t - W2.h + 3, "peek", { op: u });   /* photobomb */
      if (t > .32 && t < .76) msay(W2.l + 6, 100 - W2.t - W2.h + 3 + H, "Did I get in the shot?"); },
    t => { const x = W2.l + W2.w + 3;   /* free roaming */
      if (t < .2) spr(mk, lerp(36, x, t / .2), G, walkF(t * 64));
      else if (t < .82) { const u = (t - .2) / .62; spr(mk, x, lerp(G, T2 - H * .85, u), Math.sin(u * 30) > 0 ? "climb_1" : "climb_2"); }
      else { spr(mk, W2.l + W2.w - 9, T2, "idle_2"); if (t > .88) msay(W2.l + W2.w - 22, T2 + H - 2, "Nice view."); } },
    t => { const y = T1 - 9; fx("tool", { left: W1.l + 1 + "%", width: W1.w - 2 + "%", bottom: y + "%" });   /* everything is terrain */
      if (t < .6) spr(mk, lerp(W1.l + 6, W1.l + 30, t / .6), y + 1, walkF(t * 56)); else spr(mk, W1.l + 30, y + 1, "idle_2");
      if (t > .65) msay(W1.l + 30, y + H + 2, "Toolbars count."); },
    t => { const q = Math.min(3, t * 4 | 0); spr(mk, 50, G, ["book_laugh", "game_win", "juggle_3", "doodle_proud"][q]); msay(50, AB, ["Reading", "Gaming", "Juggling", "Doodling"][q]); },   /* pocket hobbies */
    t => { if (t < .45) spr(mk, lerp(15, W2.l - 2, t / .45), G, walkF(t * 64)); else spr(mk, W2.l - 2, G, "look_up");   /* curiosity */
      if (t > .5) msay(W2.l - 2, AB, t < .74 ? "?" : "Ooh. What's this one?"); },
    t => { const kx = 22 + 60 * t; spr(mk, kx, G, walkF(t * 56)); if (t < .88) spr(mn, kx - 13, G, runF(t * 44)); else spr(mn, kx - 11, G, "nova_sit"); },   /* Nova, his dog */
    t => { spr(mk, 26, G, "cheer"); const q = Math.min(3, t * 4 | 0), u = t * 4 - q;   /* Nova's tricks */
      if (q === 0) spr(mn, 56, G, "nova_sit"); else if (q === 1) spr(mn, 56, G, "nova_stand", { flip: Math.sin(u * Math.PI * 6) > 0 });
      else if (q === 2) spr(mn, 56, G, "nova_lie"); else spr(mn, 56, G + 16 * Math.sin(Math.PI * u), "nova_jump", { rot: -360 * ease(u) });
      msay(56, G + 17, ["Lv 1 · Sit", "Lv 2 · Spin", "Lv 3 · Play dead", "Lv 4 · Backflip"][q]); },
    t => { spr(mk, 20, G, t < .1 ? "idle_1" : t < .3 ? "wave" : "cheer"); const bu = seg(t, .1, .32);   /* their own life: fetch */
      if (t < .56) fx("ball", { left: lerp(24, 84, bu) + "%", bottom: (bu < 1 ? G + 10 + 36 * Math.sin(Math.PI * bu) - 8 * bu : G + 1) + "%" });
      if (t < .14) spr(mn, 32, G, "nova_sit"); else if (t < .55) spr(mn, lerp(32, 80, seg(t, .14, .55)), G, runF(t * 44));
      else if (t < .6) spr(mn, 80, G, "nova_ball", { flip: true }); else if (t < .92) spr(mn, lerp(80, 32, seg(t, .6, .92)), G, (t * 22 | 0) % 2 ? "nova_ball" : runF(t * 44), { flip: true });
      else spr(mn, 32, G, "nova_sit"); },
    t => { spr(mk, 40, G, t < .45 ? "game_win" : "game_rage"); if (t < .42) spr(mn, 54, G, "nova_sniff"); else spr(mn, lerp(54, 94, seg(t, .42, .92)), G, runF(t * 44));   /* improvised */
      if (t > .46) msay(40, AB, "Nova! That's MY game."); },
    t => { fx("lock", { display: "block", opacity: out(seg(t, 0, .14)) }); fx("ring", { left: "50%", bottom: G - 1.5 + "%", transform: `translateX(-50%) scale(${out(seg(t, .14, .28)) * (1 - seg(t, .6, .68))})` });   /* phone */
      if (t < .6) { spr(mk, 50, G, t < .3 ? "idle_1" : "portal_in" + Math.min(3, 1 + ((t - .3) / .1 | 0)), { op: 1 - seg(t, .54, .6) }); spr(mn, 37, G, t < .4 ? "nova_sit" : "nova_jump", { op: 1 - seg(t, .48, .56) }); }
      fx("phone", { opacity: out(seg(t, .5, .64)) }); if (t > .66) { spr(mk, 90.5, 15, "wave", { h: 19 }); spr(mn, 87, 15, "nova_sit", { h: 19 }); } },
  ];
  const strip = $("#strip"), side = $("#liveSide"); let liveCur = -1;
  LIVE.forEach(([w, , title], i) => { const b = document.createElement("button"); b.type = "button"; b.dataset.w = w; b.setAttribute("aria-label", title); b.title = title;
    b.addEventListener("click", () => { const sc = $("#live"); scrollTo({ top: sc.offsetTop + (.03 + .94 * (i + .5) / LIVE.length) * (sc.offsetHeight - innerHeight), behavior: "smooth" }); }); strip.appendChild(b); });
  const bars26 = [...strip.children];
  S.live = (p, sc) => { const q = seg(p, .03, .97) * LIVE.length, mi = Math.min(LIVE.length - 1, q | 0), t = mi === LIVE.length - 1 ? Math.min(1, q - mi) : q - mi;
    if (mi !== liveCur) { liveCur = mi; const [w, , title, text] = LIVE[mi]; $("#liveN").innerHTML = `${String(mi + 1).padStart(2, "0")}<small>/ 26</small>`;
      $("#liveW").innerHTML = `Wave ${w} &middot; ${WAVES[w]}`; $("#liveT").textContent = title; $("#liveD").textContent = text;
      side.classList.remove("pop"); void side.offsetWidth; side.classList.add("pop"); bars26.forEach((b, k) => b.classList.toggle("on", k === mi)); }
    Object.values(FX).forEach(e => { e.style.display = "none"; }); mk.style.display = mn.style.display = "none"; win(mw1, W1); win(mw2, W2);
    MOVES[mi](t);
    const show = seg(p, 0, .03) * (1 - seg(p, .985, 1)); side.style.opacity = show; $("#monW").style.opacity = show; };

  /* 11 · the spark: the room, the power cut, the error messages, the first answer */
  const city = $("#city"); for (let i = 0; i < 70; i++) { const d = document.createElement("i"); d.style.left = Math.random() * 100 + "%"; d.style.top = 35 + Math.random() * 62 + "%"; d.style.opacity = .4 + Math.random() * .6; city.appendChild(d); }
  const cityDots = [...city.querySelectorAll("i")];
  const SCRIPT = [
    ["c", "# why does the assistant that knows your whole life", .02, .08], ["c", "# live on somebody else's computer?", .08, .12], ["", "", .12, .12],
    ["", "from tools import web, files, notes", .12, .15], ["", "brain = Brain(local=True)", .15, .18], ["", "", .18, .18],
    ["", "def listen():", .24, .27], ["", "    mic = open_microphone()", .27, .31], ["", "    while True:", .31, .34], ["", "        heard = transcribe(mic.read())", .34, .4],
    ["e", "ModuleNotFoundError: No module named 'whisper'", .45, .47], ["f", "> fixed", .47, .48], ["e", "RuntimeError: audio device busy", .5, .52], ["f", "> fixed", .52, .53],
    ["e", "TimeoutError: model took 31 s to answer", .55, .57], ["f", "> fixed", .57, .58], ["e", "KeyError: 'calendar'", .6, .62], ["f", "> fixed", .62, .63],
    ["e", "MemoryError: out of memory", .66, .68], ["f", "> fixed", .68, .69], ["e", "ConnectionError: power cut, router down", .71, .73], ["f", "> fixed (again)", .73, .74],
    ["e", "SyntaxError: unexpected indent", .76, .78], ["f", "> fixed", .78, .79]];
  const ANSWER = [["w", "> hello?", .83, .87], ["k", "I'm here.", .9, .94]];
  const esc2 = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  /* the longer story keeps the same four visual acts (quiet, power cut, errors, first answer), stretched under nine beats */
  const SPM = [[0, 0], [.22, .2], [.23, .22], [.34, .42], [.35, .44], [.78, .8], [.79, .82], [1, 1]];
  const spMap = v => { for (let i = 1; i < SPM.length; i++) if (v <= SPM[i][0]) { const [a, x] = SPM[i - 1], [b, y] = SPM[i]; return x + (y - x) * (v - a) / (b - a); } return 1; };
  S.spark = (p0, sc) => { beats(sc, p0); const p = spMap(p0);
    const L = p > .815 ? ANSWER : SCRIPT; let html = "";
    for (const [c, s, a, b] of L) { const n = b > a ? Math.round(seg(p, a, b) * s.length) : (p >= a ? s.length : -1); if (n < 0 || (n === 0 && s)) continue; html += `<span class="${c}">${esc2(s.slice(0, n))}</span>\n`; }
    $("#code").innerHTML = html + '<span class="caret"></span>';
    const off = seg(p, .22, .25) * (1 - seg(p, .86, .96)), flick = p > .22 && p < .25 ? (Math.sin(p * 900) > 0 ? .25 : 0) : 0;
    $("#room").style.opacity = 1 - off; $("#dark").style.opacity = off * .55 + flick; cityDots.forEach((d, i) => d.style.visibility = off > (i % 10) / 10 ? "hidden" : "visible");
    $("#sky2").style.opacity = Math.max(seg(p, .86, 1), p0 > .68 && p0 < .78 ? .6 * Math.max(0, Math.sin((p0 - .68) / .1 * Math.PI * 3)) : 0); $("#lglow").style.opacity = .6 + off * .6;
    const bt = $("#batt"); if (p < .22) { bt.innerHTML = "&#9889; 100%"; bt.classList.remove("low"); } else if (p < .86) { const v = Math.round(lerp(41, 14, seg(p, .24, .4))); bt.textContent = `battery ${v}%`; bt.classList.toggle("low", v < 20); }
    else { bt.innerHTML = "&#9889; charging"; bt.classList.remove("low"); }
    const ni = $("#nights"); ni.style.opacity = seg(p, .44, .48) * (1 - seg(p, .8, .84)); ni.querySelector("b").textContent = Math.max(1, Math.round(lerp(1, 115, seg(p, .46, .79)))); };

  /* 12 · the maker: his name flies together, then each thing he does gets its own little scene */
  const mkL = (() => { const h = $("#mkName"); h.innerHTML = h.textContent.split(" ").map(w => `<span class="wd">${[...w].map(c => `<span class="l">${c}</span>`).join("")}</span>`).join(" ");
    return $$("#mkName .l").map(l => ({ l, x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, r: (Math.random() - .5) * 80, d: Math.random() * .35 })); })();
  const DAYS = Math.max(1, Math.floor((Date.now() - Date.UTC(2026, 7, 21)) / 864e5)); $("#dayN").dataset.n = DAYS;
  const nums = $$("#maker .nums2 b"), pds = $$("#vPriv .pd"), tgs = $$("#vTrust .tg"), cTags = $$("#vChar .tags span");
  const visK = (el, p, a, b) => { const k = seg(p, a, a + .03) * (1 - seg(p, b - .03, b)); el.style.opacity = k; el.style.transform = `translate(-50%, -50%) scale(${.88 + .12 * out(k)})`; return k; };
  const WEB = (() => { const svg = $("#vYou svg"), NS = "http://www.w3.org/2000/svg", out2 = [], rings = [[0, 1], [80, 6], [140, 12], [196, 20]];
    rings.forEach(([R, n], lv) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + lv * .4 + (lv ? Math.sin(i * 7.3) * .12 : 0), rr = R * (lv ? 1 + Math.sin(i * 3.1) * .06 : 0);
      out2.push({ lv, x: Math.cos(a) * rr, y: Math.sin(a) * rr, r: lv ? 4.6 - lv : 10 }); } });
    out2.forEach(n => { if (n.lv) { let best = null, bd = 1e9; out2.filter(m => m.lv === n.lv - 1).forEach(m => { const d = Math.hypot(m.x - n.x, m.y - n.y); if (d < bd) { bd = d; best = m; } });
        const l = document.createElementNS(NS, "line"); l.setAttribute("x1", best.x); l.setAttribute("y1", best.y); l.setAttribute("x2", n.x); l.setAttribute("y2", n.y);
        n.len = bd; l.style.strokeDasharray = bd; l.style.strokeDashoffset = bd; svg.appendChild(l); n.ln = l; } });
    out2.forEach(n => { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", n.x); c.setAttribute("cy", n.y); c.setAttribute("r", n.r); if (!n.lv) c.classList.add("c0"); svg.appendChild(c); n.c = c; });
    return out2; })();
  S.maker = (p, sc) => { panels(sc, p); ghost(sc, p); const now = performance.now();
    const a = seg(p, 0, .08), gone = seg(p, .155, .185);
    mkL.forEach(o => { const u = out(clamp(a * 1.5 - o.d)); o.l.style.opacity = u * (1 - gone); o.l.style.filter = u < 1 || gone ? `blur(${(1 - u) * 12 + gone * 8}px)` : "none";
      o.l.style.transform = `translate3d(${o.x * (1 - u) * 40}vw, ${o.y * (1 - u) * 30 - gone * 6}vh, ${-(1 - u) * 500}px) rotate(${o.r * (1 - u)}deg)`; });
    $("#mkA .kick").style.opacity = seg(p, .01, .05) * (1 - gone); $("#mkA .mkSub").style.opacity = seg(p, .06, .08) * (1 - gone);
    const ln = out(seg(p, .075, .1)); $("#mkLine").style.opacity = ln * (1 - gone); $("#mkLine").style.transform = `translateY(${(1 - ln) * 14}px)`;
    const q = out(seg(p, .1, .125)); $("#mkQ").style.opacity = q * (1 - gone); $("#mkQ").style.transform = `translateY(${(1 - q) * 24 - gone * 30}px)`;
    $("#mkA").style.visibility = p > .19 ? "hidden" : "visible";
    /* 01 · your data bounces round inside your own PC and never gets out */
    if (visK($("#vPriv"), p, .19, .33) > 0) { const box = $("#vPriv .pcbox"), W = box.offsetWidth - 24, Hh = box.offsetHeight - 24;
      pds.forEach((d, i) => { const tx = (now / (2600 + i * 310) + i * .37) % 2, ty = (now / (1900 + i * 270) + i * .61) % 2;
        d.style.transform = `translate(${12 + W * (tx < 1 ? tx : 2 - tx)}px, ${12 + Hh * (ty < 1 ? ty : 2 - ty)}px)`; }); }
    /* 02 · Kyro goes from blueprint to colour under a scan line, with his design notes */
    if (visK($("#vChar"), p, .34, .48) > 0) { const u = ease(seg(p, .36, .44)); $("#vChar .k2").style.clipPath = `inset(${(1 - u) * 100}% 0 0 0)`;
      const sc2 = $("#vChar .scan"); sc2.style.top = (1 - u) * 100 + "%"; sc2.style.opacity = u > 0 && u < 1 ? 1 : 0;
      cTags.forEach((g, i) => { const k = out(seg(p, .37 + i * .018, .4 + i * .018)); g.style.opacity = k; g.style.transform = `translateY(${(1 - k) * 10}px)`; }); }
    /* 03 · the safety switches flip on, one by one */
    if (visK($("#vTrust"), p, .49, .63) > 0) tgs.forEach((g, i) => g.classList.toggle("on", p > .51 + i * .025));
    /* 04 · one light, then everyone it reaches */
    if (visK($("#vYou"), p, .64, .78) > 0) { WEB.forEach(n => { const k = out(seg(p, .655 + n.lv * .028, .68 + n.lv * .028));
        n.c.style.opacity = k; n.c.setAttribute("r", n.r * (n.lv ? k : 1 + .15 * Math.sin(now / 300)));
        if (n.ln) n.ln.style.strokeDashoffset = n.len * (1 - k); }); }
    const c = out(seg(p, .82, .9)); nums.forEach(b => b.textContent = Math.round(+b.dataset.n * c) + (c >= 1 ? b.dataset.s || "" : "")); };

  /* the build: each screenshot swings into place as it reaches you, and a line draws down the middle */
  const tl = $("#tl3"), tlF = $("#tlFill"), stages = $$("#tl3 .st");
  const timeline = () => { const r = tl.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
    tlF.style.height = clamp((innerHeight * .6 - r.top) / r.height) * 100 + "%";
    stages.forEach((st, i) => { const b = st.getBoundingClientRect(), u = out(clamp((innerHeight * .95 - b.top) / (innerHeight * .55))), side = getComputedStyle(st).gridTemplateColumns.split(" ").length > 1 ? (i % 2 ? -1 : 1) : 0;
      const fig = st.querySelector("figure"), tx = st.querySelector(".tx"); st.classList.toggle("in", b.top + b.height / 2 < innerHeight * .6);
      fig.style.transform = `perspective(1400px) rotateY(${(1 - u) * side * 22}deg) translateX(${(1 - u) * side * 80}px) scale(${.86 + .14 * u})`; fig.style.opacity = .15 + .85 * u;
      tx.style.transform = `translateY(${(1 - u) * 40}px)`; tx.style.opacity = u; }); };

  /* the loop: every scene eases toward where the scroll is, so motion glides instead of jumping */
  const scenes = $$("[data-scene]"), rail = $$(".rail a"), chap = $("#chap"), sitK = $("#sitK"), pair = $("#pair");
  scenes.forEach(s => s._p = s._t = 0);
  const tick = now => { introT = Math.min(1.2, introT + .006);
    if (document.getElementById("bar")) $("#bar").style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`;
    let cur = -1; scenes.forEach((sc, i) => { const r = sc.getBoundingClientRect(); if (r.top <= innerHeight * .5 && r.bottom > innerHeight * .5) cur = i;
      sc._t = clamp(-r.top / (sc.offsetHeight - innerHeight)); const d = sc._t - sc._p; sc._p = still || window.__snap || Math.abs(d) < .0004 ? sc._t : sc._p + d * .14;
      if (r.bottom < -innerHeight * .2 || r.top > innerHeight * 1.2) return; S[sc.dataset.scene](sc._p, sc); });
    rail.forEach((a, i) => a.classList.toggle("on", i === cur));
    const c = cur >= 0 ? scenes[cur].dataset.chap : ""; if (chap._c !== c) { chap._c = c; chap.innerHTML = c ? `<b>${c.split("|")[0]}</b>${c.split("|")[1]}` : ""; }
    micLevel(); if (vp > 0 && vp < 1) drawWave(now);
    if (bodyP > .6 && bodyP < .95) px.style.transform = `scaleY(${1 + Math.sin(now / 520) * .007})`;
    const sw = Math.sin(now / 380) > 0 ? "sit_swing1" : "sit_swing2"; if (sitK._s !== sw) { sitK._s = sw; sitK.src = IMG(sw); }
    novaIdle(now); timeline();
    $$(".fade:not(.in), .tz:not(.in)").forEach(el => { if (el._q || el.getBoundingClientRect().top > innerHeight * .85) return; el._q = true;
      setTimeout(() => el.classList.add("in"), el.classList.contains("tz") ? [...el.parentNode.children].indexOf(el) * 140 : 0); });
    if (!pair._said && pair.isConnected && pair.getBoundingClientRect().top < innerHeight * .6) { pair._said = true; setTimeout(() => say($("#ibub"), "So... you coming?", 1e9), 900); }
    drawStars(now); requestAnimationFrame(tick); };
  /* the teasers tilt toward your pointer */
  $$(".tz").forEach(t => { t.addEventListener("mousemove", e => { if (!t.classList.contains("in")) return; const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    t.style.transition = "border-color .3s"; t.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-4px)`; });
    t.addEventListener("mouseleave", () => { t.style.transition = ""; t.style.transform = ""; }); });
  addEventListener("resize", size); size(); requestAnimationFrame(tick);
})();
