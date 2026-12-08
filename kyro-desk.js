/* Kyro's little desktop (2026-12-08): the same things he does on a real PC, in a box on the page.
   KYRO.Desk(el, {auto, moves}) builds it inside el. He walks the taskbar (amber footprints), climbs onto window
   title bars and sits on the edge, rides his own hoverboard, steps through portals. You can click him (he chats),
   double-click him (the HUD opens and he steps into it; close or minimise it and he comes back), rest the pointer
   on him or press W (his quick-action wheel), and drag and let go to throw him. Touch: tap, double-tap, long-press,
   drag. Every frame is preloaded and stacked, so a pose change never shows a half-loaded picture.
   Reduced motion: he stands still and every action jumps straight to its result. No libraries. */
(() => {
  "use strict";
  const K = window.KYRO || {}, reduce = !!K.reduce;
  const IMG = n => `/img/kyro/${n}.webp`;
  const POSES = ["idle_1", "idle_2", "idle_3", "walk_1", "walk_2", "walk_3", "walk_4", "walk_5", "walk_6", "walk_7", "walk_8",
    "jump_crouch", "jump_up", "jump_tuck", "jump_fall", "jump_land", "sit_swing1", "sit_swing2", "wave", "cheer", "thumbs_up",
    "dangle_1", "dangle_2", "portal_in1", "portal_in2", "portal_in3", "portal_out1", "portal_out2", "portal_out3",
    "music_1", "music_2", "letter", "magnifier", "typing", "point", "sit_think", "shrug", "arms_crossed"];
  const WHEEL = [["talk", "Talk", "M4 5h16v11H9l-5 4z"], ["music", "Music", "M9 18V5l11-2v13M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
    ["today", "Today", "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4"], ["game", "Game", "M7 7h10a5 5 0 0 1 0 11H7A5 5 0 0 1 7 7zM7 11v3M5.5 12.5h3M16 12h.01M18 14h.01"],
    ["focus", "Focus", "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"], ["scan", "Scan", "M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4M4 12h16"],
    ["portal", "Portal", "M3 12c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5zM8 12c0-1 2-2 4-2s4 1 4 2-2 2-4 2-4-1-4-2z"], ["board", "Board", "M3 14h18M6 14l1 3M18 14l-1 3"],
    ["recap", "Recap", "M5 3h14v18H5zM9 8h6M9 12h6M9 16h4"], ["settings", "Settings", "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"]];
  const SAY = {
    click: ["Hey boss! What's up?", "Need something? I'm right here.", "That tickles.", "Right, what are we breaking today?"],
    idle: ["40 tabs open again, boss?", "Inbox is clean. Love that.", "Rooftop break.", "Supplier's still waiting on you."],
    throw: ["Wheee! Again?", "Ten out of ten flight.", "I'm fine. Totally fine.", "Stuck the landing!"],
    talk: "Click me once and type. I'm listening.", today: "Two meetings today, the first at half past nine.",
    game: "Rock, paper, scissors? I'm going rock. I always go rock.", settings: "Every move I make has its own switch in Settings.",
    focus: "Focus mode: 25 minutes. Shield's up, I'll guard the door.", scan: "That's your Q4 report: revenue up 12%, two figures still missing.",
    music: "Ooh, this one's good.", recap: "Here's our day. Not bad, boss.", board: "Board time!", portal: "Portal's open. Drop a file in.",
    mail: "Urgent one from your accountant: the invoice is due Friday.", sign: "I'll hold it till it's done.",
    clones: "Long job. Calling in the crew.", dunk: "Bin emptied? Slam dunk!", lights: "Light show!" };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  function Desk(root, opt = {}) {
    if (!root || root.dataset.built) return null;
    root.dataset.built = "1";
    const moves = opt.moves || {};            // switches from the page: {board: false} turns a move off
    const on = m => moves[m] !== false;
    root.classList.add("kd");
    root.innerHTML = "";
    const add = (cls, html, tag = "div") => root.appendChild(el(tag, cls, html));
    add("kd-wall");
    add("kd-icons", "<i></i><i></i><i></i>");
    const w1 = add("kd-win w1", "<header><em></em><span>Inbox &middot; 3 new</span></header><p></p><p></p><p class=a></p><p></p><p></p>");
    const w2 = add("kd-win w2", "<header><em></em><span>Q4 report.docx</span></header><p></p><p class=a></p><p></p><p></p>");
    const fx = add("kd-fx");
    const edges = add("kd-edges");
    const board = add("kd-board");
    const kyro = add("kd-kyro");
    kyro.tabIndex = 0; kyro.setAttribute("role", "button");
    kyro.setAttribute("aria-label", "Kyro. Click to chat, double-click for his HUD, press W for his quick-action wheel, drag and let go to throw him.");
    const spr = kyro.appendChild(el("div", "kd-spr"));
    const frames = {};
    POSES.forEach(n => { const i = el("img"); i.src = IMG(n); i.alt = ""; i.draggable = false; i.decoding = "async"; spr.appendChild(i); frames[n] = i; });
    const bub = add("kd-bubble bubble", "<b>KYRO</b><span></span>");
    bub.setAttribute("role", "status");
    const wheel = add("kd-wheel");
    wheel.setAttribute("role", "menu"); wheel.setAttribute("aria-label", "Kyro's quick-action wheel");
    WHEEL.forEach(([id, label, d]) => {
      const b = el("button", "", svg(d) + `<span>${label}</span>`); b.type = "button"; b.dataset.a = id;
      b.setAttribute("role", "menuitem"); b.setAttribute("aria-label", label); wheel.appendChild(b);
    });
    const hud = add("kd-hud", `<header><i class="ring"></i><b>KYRO</b><span class="st">listening</span><button type="button" class="mn" aria-label="Minimise the HUD">&ndash;</button><button type="button" class="x" aria-label="Close the HUD">&times;</button></header>
      <div class="log"><p><em>kyro&rsaquo;</em> Kyro's online. Welcome back, boss.</p></div>
      <form><input type="text" aria-label="Type to Kyro" placeholder="Type to Kyro&hellip;  (Enter to send)" autocomplete="off" maxlength="80"></form>`);
    hud.setAttribute("aria-hidden", "true"); hud.inert = true;
    const toast = add("kd-toast");
    const task = add("kd-task", `<s class="start"></s><s></s><s class="lit"></s><s></s><s></s><span class="tray"><i title="Kyro"></i><time></time></span>`);
    const clock = task.querySelector("time"), trayK = task.querySelector(".tray i");

    // ---------------------------------------------------------------- geometry
    let W = 0, H = 0, TB = 0, KH = 0, KW = 0;
    const measure = () => { W = root.clientWidth; H = root.clientHeight; TB = task.offsetHeight; KH = Math.max(60, Math.min(H * .22, 190)); KW = KH * .625; kyro.style.width = KW + "px"; kyro.style.height = KH + "px"; board.style.width = KW * 1.5 + "px"; };
    const surfaces = () => {
      const s = [{ y: H - TB, x0: 4, x1: W - 4, ground: true }];
      [w1, w2].forEach(w => { if (w.offsetParent) s.push({ y: w.offsetTop, x0: w.offsetLeft + 10, x1: w.offsetLeft + w.offsetWidth - 10, win: w }); });
      return s;
    };

    // ---------------------------------------------------------------- state
    const S = { x: 60, y: 0, vx: 0, vy: 0, face: 1, mode: "idle", pose: "idle_1", t: 0, rot: 0, hidden: false,
      surf: null, plan: [], wait: 1.2, lastAct: 0, groove: 0, busy: null, drag: null, boardT: 0 };
    let visible = true, last = 0, raf = 0;
    const setPose = n => { if (S.pose === n || !frames[n]) return; frames[S.pose] && frames[S.pose].classList.remove("on"); frames[n].classList.add("on"); S.pose = n; };
    frames.idle_1.classList.add("on");

    function place() {
      kyro.style.transform = `translate(${S.x - KW / 2}px, ${S.y - KH}px) rotate(${S.rot}deg)`;
      spr.style.transform = S.face < 0 ? "scaleX(-1)" : "";
      kyro.classList.toggle("gone", S.hidden);
      if (bub.classList.contains("on")) placeBubble();
      if (S.mode === "board") { board.style.transform = `translate(${S.x - KW * .75}px, ${S.y - KH * .05}px) rotate(${S.vx * .012}deg)`; }
      if (wheel.classList.contains("on")) placeWheel();
    }
    function placeBubble() {
      const bw = bub.offsetWidth, bh = bub.offsetHeight;
      const left = Math.max(6, Math.min(W - bw - 6, S.x - bw / 2)), top = Math.max(6, S.y - KH - bh - 8);
      bub.style.transform = `translate(${left}px, ${top}px)`;
      bub.style.setProperty("--tail", Math.max(14, Math.min(bw - 26, S.x - left - 7)) + "px");
    }
    let bubT = 0;
    function say(text, ms = 2600) {
      if (S.hidden || !text) return;
      bub.querySelector("span").textContent = text; bub.classList.add("on"); placeBubble();
      clearTimeout(bubT); bubT = setTimeout(() => bub.classList.remove("on"), ms);
    }
    function spark(x, y, n = 8, cls = "") {
      if (reduce) return;
      for (let i = 0; i < n; i++) {
        const s = el("b", "kd-spark " + cls); const a = Math.random() * Math.PI * 2, r = 20 + Math.random() * 40;
        s.style.left = x + "px"; s.style.top = y + "px"; s.style.setProperty("--dx", Math.cos(a) * r + "px"); s.style.setProperty("--dy", Math.sin(a) * r - 10 + "px");
        fx.appendChild(s); setTimeout(() => s.remove(), 800);
      }
    }
    function ring(x, y, w, cls = "") { const r = el("b", "kd-ring " + cls); r.style.left = x + "px"; r.style.top = y + "px"; r.style.width = w + "px"; fx.appendChild(r); setTimeout(() => r.remove(), 900); return r; }

    // ---------------------------------------------------------------- moves
    function walkTo(x, then) { S.mode = "walk"; S.target = Math.max(KW / 2 + 6, Math.min(W - KW / 2 - 6, x)); S.then = then; }
    function jumpTo(x, y, dur, then) {
      S.mode = "jump"; S.j = { x0: S.x, y0: S.y, x1: x, y1: y, t: 0, dur: dur || .75, h: Math.max(40, (S.y - y) + KH * .6) }; S.then = then;
      S.face = x >= S.x ? 1 : -1; setPose("jump_crouch");
    }
    function portalTo(x, y, then) {
      S.mode = "portal"; S.p = { t: 0, x, y, out: false }; S.then = then;
      ring(S.x, S.y - 4, KW * 1.4, "am");
    }
    function startBoard() {
      if (!on("board")) return say("My hoverboard's switched off.");
      S.mode = "board"; S.boardT = 0; S.wp = null; board.classList.add("on"); say(SAY.board, 1500);
      ring(S.x, S.y, KW * 1.2, "cy");
    }
    function stopBoard() {
      board.classList.remove("on"); const s = surfaces()[0];
      S.mode = "fall"; S.vx *= .3; S.vy = -120; S.surf = null; S.rot = 0; void s;
    }
    function land(s) {
      S.y = s.y; S.surf = s; S.vx = 0; S.vy = 0; S.rot = 0; S.mode = "land"; S.t = 0; setPose("jump_land");
      spark(S.x, S.y, 6);
    }
    function idle(sec) { S.mode = "idle"; S.wait = sec; S.t = 0; }

    // a short plan of things to do by himself
    function decide() {
      if (!opt.auto || reduce) { idle(9999); return; }
      const ss = surfaces(), wins = ss.filter(s => s.win), onGround = S.surf && S.surf.ground;
      const r = Math.random();
      if (onGround && r < .32 && wins.length) {             // climb up onto a window and sit on the edge
        const w = pick(wins), ex = w.x1 - KW * .2;
        walkTo(Math.max(w.x0 + 20, Math.min(ex - 30, S.x)), () => jumpTo(ex, w.y, .8, () => { S.mode = "sit"; S.t = 0; S.wait = 4.5; S.face = 1; }));
      } else if (!onGround && r < .6) {                      // hop back down
        jumpTo(Math.max(KW, Math.min(W - KW, S.x + (Math.random() < .5 ? -1 : 1) * W * .15)), H - TB, .8, () => idle(.6));
      } else if (r < .5 && on("board")) startBoard();
      else if (r < .62 && on("portal")) portalTo(KW + Math.random() * (W - 2 * KW), H - TB, () => { idle(.8); });
      else if (onGround) walkTo(KW + Math.random() * (W - 2 * KW), () => { idle(1.5 + Math.random() * 2); if (Math.random() < .45) say(pick(SAY.idle)); });
      else idle(2);
    }

    // ---------------------------------------------------------------- the frame
    function tick(now) {
      raf = requestAnimationFrame(tick);
      const held = document.documentElement.classList.contains("held");
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      if (!visible || held || !W) return;
      S.t += dt;
      const g = H * 2.6;
      switch (S.mode) {
        case "walk": {
          const d = S.target - S.x, sp = Math.max(60, W * .09);
          S.face = d >= 0 ? 1 : -1;
          if (Math.abs(d) < 3) { S.x = S.target; const f = S.then; S.then = null; S.mode = "idle"; S.wait = .4; S.t = 0; f ? f() : null; break; }
          S.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt);
          const fr = Math.floor(S.t * 11) % 8; setPose("walk_" + (fr + 1));
          if (S.surf && S.surf.ground && fr % 4 === 0 && (S.lastPrint || 0) !== Math.floor(S.t * 11)) {
            S.lastPrint = Math.floor(S.t * 11);
            const b = el("b", "kd-print"); b.style.left = S.x + "px"; b.style.top = (S.y - 3) + "px"; fx.appendChild(b);
            requestAnimationFrame(() => b.classList.add("fade")); setTimeout(() => b.remove(), 1800);
          }
          if (S.surf && !S.surf.ground && (S.x < S.surf.x0 || S.x > S.surf.x1)) { S.mode = "fall"; S.surf = null; }
          break;
        }
        case "jump": {
          const j = S.j; j.t += dt; const k = Math.min(1, j.t / j.dur);
          if (j.t < .12) { setPose("jump_crouch"); break; }
          const kk = Math.min(1, (j.t - .12) / (j.dur - .12));
          S.x = j.x0 + (j.x1 - j.x0) * kk; S.y = j.y0 + (j.y1 - j.y0) * kk - Math.sin(Math.PI * kk) * j.h;
          setPose(kk < .45 ? "jump_up" : "jump_fall");
          if (k >= 1) { const s = surfaces().find(s => Math.abs(s.y - j.y1) < 2 && S.x >= s.x0 - 4 && S.x <= s.x1 + 4) || surfaces()[0]; land(s); const f = S.then; S.then = null; S.after = f; }
          break;
        }
        case "land": if (S.t > .25) { const f = S.after; S.after = null; if (f) f(); else idle(.8); } break;
        case "sit": setPose(Math.floor(S.t * 2.2) % 2 ? "sit_swing2" : "sit_swing1"); if (S.t > S.wait) idle(.2); break;
        case "groove": setPose(Math.floor(S.t * 3) % 2 ? "music_2" : "music_1"); if (S.t > S.wait) { edges.classList.remove("on"); idle(.5); } break;
        case "pose": if (S.t > S.wait) { const f = S.then; S.then = null; f ? f() : idle(.6); } break;
        case "portal": {
          const p = S.p, ph = p.out ? ["portal_out1", "portal_out2", "portal_out3"] : ["portal_in1", "portal_in2", "portal_in3"];
          const i = Math.floor(S.t / .13);
          if (i < 3) setPose(ph[i]);
          else if (!p.out) { S.hidden = true; if (S.t > .7) { S.x = p.x; S.y = p.y; S.surf = surfaces()[0]; ring(S.x, S.y - 4, KW * 1.4, "am"); S.hidden = false; p.out = true; S.t = 0; } }
          else { const f = S.then; S.then = null; f ? f() : idle(.6); }
          break;
        }
        case "board": {
          S.boardT += dt;
          if (!S.wp || Math.hypot(S.wp[0] - S.x, S.wp[1] - S.y) < KH * .3 || S.t > 2.4) { S.wp = [KW + Math.random() * (W - 2 * KW), KH * 1.4 + Math.random() * Math.max(10, H - TB - KH * 1.7)]; S.t = 0; }
          const kk = 7, c = 2 * Math.sqrt(kk) * .8;
          S.vx += ((S.wp[0] - S.x) * kk - S.vx * c) * dt; S.vy += ((S.wp[1] - S.y) * kk - S.vy * c) * dt;
          S.x += S.vx * dt; S.y += S.vy * dt; if (Math.abs(S.vx) > 20) S.face = S.vx > 0 ? 1 : -1;
          S.rot = Math.max(-14, Math.min(14, S.vx * .03));
          setPose(Math.abs(S.vx) > 160 ? "jump_crouch" : "jump_land");
          if (Math.random() < .5) { const b = el("b", "kd-trail"); b.style.left = (S.x - S.face * KW * .4) + "px"; b.style.top = (S.y + 2) + "px"; fx.appendChild(b); setTimeout(() => b.remove(), 600); }
          if (S.boardT > 7) stopBoard();
          break;
        }
        case "fall": case "thrown": {
          S.vy += g * dt; const ny = S.y + S.vy * dt, nx = S.x + S.vx * dt;
          if (nx < KW / 2) { S.vx = Math.abs(S.vx) * .6; } if (nx > W - KW / 2) { S.vx = -Math.abs(S.vx) * .6; }
          if (S.y - KH < 0 && S.vy < 0) S.vy = Math.abs(S.vy) * .4;
          S.x = Math.max(KW / 2, Math.min(W - KW / 2, nx));
          if (S.vy > 0) { const s = surfaces().find(s => S.y <= s.y && ny >= s.y && S.x >= s.x0 && S.x <= s.x1); if (s) { const thrown = S.mode === "thrown"; land(s); if (thrown) { S.after = () => { say(pick(SAY.throw)); S.mode = "pose"; S.t = 0; S.wait = 1.2; setPose("cheer"); }; } break; } }
          S.y = ny;
          if (S.mode === "thrown") { S.rot += S.vx * dt * 1.4; setPose("jump_tuck"); } else setPose("jump_fall");
          break;
        }
        case "drag": setPose(Math.floor(S.t * 3) % 2 ? "dangle_2" : "dangle_1"); break;
        case "hud": break;
        default: {   // idle
          setPose(["idle_1", "idle_2", "idle_3", "idle_2"][Math.floor(S.t * 1.6) % 4]);
          if (S.t > S.wait && !S.busy && !wheel.classList.contains("on")) decide();
        }
      }
      place();
    }

    // ---------------------------------------------------------------- the wheel
    function placeWheel() {
      const bs = wheel.querySelectorAll("button"), n = bs.length, R = Math.max(70, KH * .95), cx = S.x, cy = S.y - KH * .55;
      bs.forEach((b, i) => {
        const a = Math.PI * (1.05 + i * (.9 / (n - 1)));
        let x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        x = Math.max(22, Math.min(W - 22, x)); y = Math.max(22, y);
        b.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      });
    }
    function openWheel(focus) {
      if (S.hidden || S.mode === "hud") return;
      if (["board", "thrown", "fall", "jump", "land", "drag", "portal"].includes(S.mode)) return;  // (in the air or busy: not now)
      S.mode = "idle"; S.wait = 30; bub.classList.remove("on");
      wheel.classList.add("on"); placeWheel(); kyro.setAttribute("aria-expanded", "true");
      if (focus) wheel.querySelector("button").focus();
    }
    function closeWheel() { wheel.classList.remove("on"); kyro.setAttribute("aria-expanded", "false"); if (S.mode === "idle") S.wait = 2; }
    wheel.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; closeWheel(); act(b.dataset.a); kyro.focus({ preventScroll: true }); });
    wheel.addEventListener("keydown", e => {
      const bs = [...wheel.querySelectorAll("button")], i = bs.indexOf(document.activeElement);
      if (e.key === "Escape") { closeWheel(); kyro.focus({ preventScroll: true }); }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
    });
    root.addEventListener("pointerleave", () => { if (wheel.classList.contains("on") && !wheel.contains(document.activeElement)) closeWheel(); });

    // ---------------------------------------------------------------- actions (wheel, buttons on the page)
    const timers = [];
    const later = (ms, f) => timers.push(setTimeout(f, reduce ? 0 : ms));
    function pose(n, sec, text, then) { S.mode = "pose"; S.t = 0; S.wait = reduce ? .01 : sec; setPose(n); if (text) say(text, Math.max(2200, sec * 1000)); S.then = then; }
    function holo(cls, target, ms) {
      const r = target.getBoundingClientRect(), rr = root.getBoundingClientRect(), b = el("div", "kd-holo " + cls);
      b.style.left = (r.left - rr.left - 6) + "px"; b.style.top = (r.top - rr.top - 6) + "px"; b.style.width = (r.width + 12) + "px"; b.style.height = (r.height + 12) + "px";
      fx.appendChild(b); later(ms, () => b.remove()); return b;
    }
    function act(a) {
      if (S.mode === "hud" && a !== "hud") return;
      if (S.mode === "board" && a !== "board") stopBoard();
      S.lastAct = performance.now();
      switch (a) {
        case "talk": pose("wave", 2, SAY.talk); break;
        case "today": pose("thumbs_up", 2.4, SAY.today); break;
        case "game": pose("shrug", 2.4, SAY.game); break;
        case "settings": pose("point", 2.4, SAY.settings); break;
        case "music": case "lights": if (!on("lights") && a === "lights") return say("Light show's switched off."); S.mode = "groove"; S.t = 0; S.wait = 5; edges.classList.add("on"); later(5000, () => edges.classList.remove("on")); say(a === "lights" ? SAY.lights : SAY.music); break;
        case "focus": if (!on("shield")) return say("The focus shield is switched off."); holo("shield", w1, 6000); pose("arms_crossed", 2.5, SAY.focus); break;
        case "scan": if (!on("scan")) return say("Holo-scan is switched off."); holo("scan", w2, 2600); pose("magnifier", 2.6, SAY.scan); break;
        case "board": S.mode === "board" ? stopBoard() : (S.surf && !S.surf.ground ? jumpTo(S.x, H - TB, .6, startBoard) : startBoard()); break;
        case "recap": if (!on("recap")) return say("The recap card is switched off."); showRecap(); pose("cheer", 2.2, SAY.recap); break;
        case "portal": if (!on("portal")) return say("The portal is switched off."); portalDrop(); break;
        case "mail": if (!on("mail")) return say("Holo mail is switched off."); holoMail(); break;
        case "sign": if (!on("sign")) return say("Holo signs are switched off."); holoSign(); break;
        case "clones": if (!on("clones")) return say("Shadow clones are switched off."); clones(); break;
        case "dunk": if (!on("dunk")) return say("Slam dunks are switched off."); dunk(); break;
        case "throw": if (!on("throw")) return say("Throwing me is switched off."); fling((Math.random() < .5 ? -1 : 1) * W * .9, -H * 1.6); break;
        case "hud": openHud(); break;
        case "pet": if (!on("pet")) return say("Pets are switched off."); hearts(); pose("cheer", 1.4, "Aww. Thanks, boss."); break;
      }
    }
    function fling(vx, vy) { bub.classList.remove("on"); closeWheel(); S.mode = "thrown"; S.vx = vx; S.vy = vy; S.surf = null; S.t = 0; }
    function hearts() { for (let i = 0; i < 5; i++) later(i * 140, () => { const h = el("b", "kd-heart"); h.style.left = (S.x - KW * .3 + Math.random() * KW * .6) + "px"; h.style.top = (S.y - KH) + "px"; fx.appendChild(h); setTimeout(() => h.remove(), 1400); }); }
    function showToast(html, ms) { toast.innerHTML = html; toast.classList.add("on"); clearTimeout(toast._t); if (ms) toast._t = setTimeout(() => toast.classList.remove("on"), ms); }
    function portalDrop() {
      const px = W * .78, py = H - TB, pr = el("b", "kd-portal"); pr.style.left = px + "px"; pr.style.top = py + "px"; fx.appendChild(pr);
      walkTo(px - KW * 1.1, () => { S.face = 1; pose("point", 1.2, SAY.portal); });
      const chip = el("b", "kd-chip", "report.pdf"); chip.style.left = (W * .5) + "px"; chip.style.top = (H * .2) + "px"; fx.appendChild(chip);
      later(900, () => { chip.style.left = px + "px"; chip.style.top = (py - 10) + "px"; chip.classList.add("in"); });
      later(1900, () => {
        chip.remove(); spark(px, py - 8, 10);
        showToast(`<b>PORTAL</b><p>Send "report.pdf" (1.2 MB) to your phone on Telegram?</p><div><button type="button" class="yes">Send it</button><button type="button" class="no">Cancel</button></div>`);
        toast.querySelector(".yes").onclick = () => { showToast(`<b>PORTAL</b><p>Sent "report.pdf" to your phone. &#10003;</p>`, 2600); pose("thumbs_up", 1.4); pr.classList.add("out"); setTimeout(() => pr.remove(), 600); };
        toast.querySelector(".no").onclick = () => { showToast(`<b>PORTAL</b><p>Okay, nothing was sent.</p>`, 2000); pr.classList.add("out"); setTimeout(() => pr.remove(), 600); };
        toast.querySelector(".yes").focus({ preventScroll: true });
      });
    }
    function holoMail() {
      const env = el("b", "kd-env"); env.style.left = (W - 30) + "px"; env.style.top = (H * .25) + "px"; fx.appendChild(env);
      later(60, () => { env.style.left = S.x + "px"; env.style.top = (S.y - KH * .7) + "px"; });
      later(1100, () => { env.remove(); spark(S.x, S.y - KH * .6, 10, "cy"); pose("letter", 3.2, SAY.mail); });
    }
    function holoSign() {
      const s = el("b", "kd-sign", "CALL MOM 5PM"); kyro.appendChild(s); pose("point", 1.6, SAY.sign);
      later(6000, () => { s.classList.add("out"); setTimeout(() => s.remove(), 500); });
    }
    function clones() {
      pose("typing", 4, SAY.clones);
      [-1, 1].forEach((d, i) => later(300 + i * 250, () => {
        const c = el("img", "kd-clone"); c.src = IMG(i ? "magnifier" : "letter"); c.alt = "";
        c.style.width = KW + "px"; c.style.height = KH + "px"; c.style.left = (Math.max(0, Math.min(W - KW, S.x + d * KW * 1.3 - KW / 2))) + "px"; c.style.top = (S.y - KH) + "px";
        fx.appendChild(c); spark(S.x + d * KW * 1.3, S.y - KH / 2, 8, "cy"); later(3600, () => { c.classList.add("out"); setTimeout(() => c.remove(), 500); });
      }));
    }
    function dunk() {
      const bx = Math.min(W - KW, S.x + KW * 2.2), bin = el("b", "kd-bin"); bin.style.left = bx + "px"; bin.style.top = (H - TB) + "px"; fx.appendChild(bin);
      say(SAY.dunk, 2000);
      later(500, () => jumpTo(bx, H - TB, .9, () => { spark(bx, H - TB - KH * .2, 16); ring(bx, H - TB - 4, KW * 1.6, "am"); pose("cheer", 1.4); later(1200, () => { bin.classList.add("out"); setTimeout(() => bin.remove(), 500); }); }));
    }
    function showRecap() {
      const c = el("div", "kd-recap", `<b>KYRO &middot; TODAY</b><div><span><em>14</em>chats</span><span><em>6</em>jobs done</span><span><em>50m</em>focus</span><span><em>3</em>badges</span></div>`);
      fx.appendChild(c); later(3200, () => { c.classList.add("out"); setTimeout(() => c.remove(), 500); });
    }

    // ---------------------------------------------------------------- the HUD (double-click): he steps into it
    const hudIn = hud.querySelector("input"), hudLog = hud.querySelector(".log");
    function openHud() {
      if (S.mode === "hud") return;
      closeWheel(); bub.classList.remove("on");
      if (S.mode === "board") { board.classList.remove("on"); }
      portalAway();
      hud.classList.add("on"); hud.setAttribute("aria-hidden", "false"); hud.inert = false;
      trayK.classList.add("on");
      setTimeout(() => hudIn.focus({ preventScroll: true }), reduce ? 0 : 280);
    }
    function portalAway() { S.mode = "hud"; ring(S.x, S.y - 4, KW * 1.4, "am"); S.hidden = true; }
    function closeHud() {
      hud.classList.remove("on"); hud.setAttribute("aria-hidden", "true"); hud.inert = true; trayK.classList.remove("on");
      S.hidden = false; S.x = Math.max(KW, Math.min(W - KW, S.x)); S.y = H - TB; S.surf = surfaces()[0];
      S.mode = "portal"; S.p = { t: 0, x: S.x, y: S.y, out: true }; S.t = 0; S.then = () => { say("I'm back."); idle(2); };
      ring(S.x, S.y - 4, KW * 1.4, "am"); kyro.focus({ preventScroll: true });
    }
    hud.querySelector(".x").onclick = closeHud; hud.querySelector(".mn").onclick = closeHud;
    hud.addEventListener("keydown", e => { if (e.key === "Escape") { if (hudIn.value) hudIn.value = ""; else closeHud(); } });
    hud.querySelector("form").addEventListener("submit", e => {
      e.preventDefault(); const t = hudIn.value.trim(); if (!t) return; hudIn.value = "";
      const you = el("p", "", "<em class=y>you&rsaquo;</em> "); you.appendChild(document.createTextNode(t)); hudLog.appendChild(you);
      hud.querySelector(".st").textContent = "thinking";
      const low = t.toLowerCase(), reply = /today|schedule|meeting|calendar/.test(low) ? SAY.today : /weather|rain|hot|cold/.test(low) ? "26 degrees and clear. No umbrella today."
        : /mail|email|inbox/.test(low) ? "Three new, one urgent from your accountant. Want a reply drafted?" : /^(hi|hey|hello|yo)\b/.test(low) ? "Hey boss! What are we doing today?"
        : /joke|funny/.test(low) ? "I'd tell you a UDP joke, but you might not get it." : "On it, boss. (Demo answer: the real Kyro does it on your PC.)";
      setTimeout(() => { const r = el("p", "", "<em>kyro&rsaquo;</em> "); r.appendChild(document.createTextNode(reply)); hudLog.appendChild(r); hud.querySelector(".st").textContent = "listening"; hudLog.scrollTop = 1e6; }, reduce ? 0 : 700);
      hudLog.scrollTop = 1e6;
    });

    // ---------------------------------------------------------------- pointer: click, double-click, hover, drag/throw, long-press
    let down = null, clickT = 0, hoverT = 0, pressT = 0, trail = [];
    kyro.addEventListener("pointerdown", e => {
      if (S.mode === "hud" || e.button > 0) return;
      e.preventDefault(); kyro.setPointerCapture(e.pointerId);
      down = { x: e.clientX, y: e.clientY, moved: false, t: performance.now() }; trail = [[e.clientX, e.clientY, performance.now()]];
      clearTimeout(pressT); pressT = setTimeout(() => { if (down && !down.moved) { down.long = true; openWheel(false); } }, 550);
    });
    kyro.addEventListener("pointermove", e => {
      if (!down) return;
      trail.push([e.clientX, e.clientY, performance.now()]); if (trail.length > 6) trail.shift();
      if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) {
        if (!on("throw")) { down = null; return; }
        down.moved = true; clearTimeout(pressT); closeWheel(); bub.classList.remove("on");
        if (S.mode === "board") board.classList.remove("on");
        S.mode = "drag"; S.t = 0; S.surf = null; S.rot = 0;
      }
      if (down.moved) { const r = root.getBoundingClientRect(); S.x = Math.max(KW / 2, Math.min(W - KW / 2, e.clientX - r.left)); S.y = Math.max(KH, Math.min(H - TB, e.clientY - r.top + KH * .45)); place(); }
    });
    const up = () => {
      if (!down) return; clearTimeout(pressT);
      const d = down; down = null;
      if (d.moved) {
        const a = trail[0], b = trail[trail.length - 1], dt = Math.max(16, b[2] - a[2]) / 1000;
        fling(Math.max(-W * 2.5, Math.min(W * 2.5, (b[0] - a[0]) / dt)), Math.max(-H * 3, Math.min(H * 2, (b[1] - a[1]) / dt)));
        return;
      }
      if (d.long) return;
      const now = performance.now();
      if (now - clickT < 320) { clickT = 0; clearTimeout(S.clickWait); act("hud"); return; }
      clickT = now;
      S.clickWait = setTimeout(() => { if (clickT && S.mode !== "hud") { pose("wave", 1.6, pick(SAY.click)); } }, 330);
    };
    kyro.addEventListener("pointerup", up); kyro.addEventListener("pointercancel", up);
    kyro.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { clearTimeout(hoverT); hoverT = setTimeout(() => { if (!down && S.mode !== "drag") openWheel(false); }, 700); } });
    kyro.addEventListener("pointerleave", () => clearTimeout(hoverT));
    kyro.addEventListener("contextmenu", e => { e.preventDefault(); openWheel(false); });
    kyro.addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); act("hud"); }
      else if (e.key === " ") { e.preventDefault(); pose("wave", 1.6, pick(SAY.click)); }
      else if (e.key === "w" || e.key === "W" || e.key === "ContextMenu") { e.preventDefault(); openWheel(true); }
      else if (e.key === "t" || e.key === "T") act("throw");
    });

    // ---------------------------------------------------------------- start
    const tickClock = () => { const d = new Date(); clock.textContent = d.toTimeString().slice(0, 5); };
    tickClock(); setInterval(tickClock, 15000);
    const ro = "ResizeObserver" in window ? new ResizeObserver(() => { measure(); if (S.surf && S.surf.ground) S.y = H - TB; else if (S.mode !== "board" && S.mode !== "thrown") { S.y = H - TB; S.surf = surfaces()[0]; } place(); }) : null;
    measure(); S.y = H - TB; S.surf = surfaces()[0]; S.x = Math.min(W * .2, W - KW); place();
    ro && ro.observe(root);
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(root);
    raf = requestAnimationFrame(tick);
    root.classList.add("ready");
    return { act, say, setMove: (m, v) => { moves[m] = v; if (!v && m === "board" && S.mode === "board") stopBoard(); }, openWheel, openHud };
  }
  K.Desk = Desk;
  document.querySelectorAll("[data-desk]").forEach(d => { d._desk = Desk(d, { auto: d.dataset.desk !== "manual" }); });
})();
