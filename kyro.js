/* Kyro by Apex.OS: shared page code. No libraries. Everything degrades: no JS = static page, reduced motion = still. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.remove("no-js");
  window.KYRO = { $, $$, reduce };

  // ------------------------------------------------------------ nav
  const nav = $(".nav"), btn = $(".menu-btn");
  if (nav) {
    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      nav.classList.toggle("solid", y > 20 || nav.classList.contains("open"));
      nav.classList.toggle("hide", y > lastY && y > 400 && !nav.classList.contains("open"));
      lastY = y;
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    btn && btn.addEventListener("click", () => {
      const o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", String(o)); onScroll();
    });
    addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) btn.click(); });
  }

  // ------------------------------------------------------------ reveal on scroll
  const io = "IntersectionObserver" in window && !reduce ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" }) : null;
  $$(".rv").forEach(el => io ? io.observe(el) : el.classList.add("in"));
  window.KYRO.reveal = el => io ? io.observe(el) : el.classList.add("in");

  // ------------------------------------------------------------ count-ups
  const counters = $$("[data-to]");
  const cio = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, t0 = performance.now(), dur = reduce ? 0 : 1400;
    const step = now => { const k = dur ? Math.min(1, (now - t0) / dur) : 1; el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString("en-ZA") + (el.dataset.suffix || ""); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .5 }) : null;
  counters.forEach(el => cio && cio.observe(el));
  // days since the first build (21 Aug 2026)
  $$("[data-days]").forEach(el => { const d = Math.max(1, Math.floor((Date.now() - Date.UTC(2026, 7, 21)) / 864e5)); el.dataset.to = d; el.textContent = d; });

  // ------------------------------------------------------------ deep space backdrop (drawn once per resize)
  const space = $("#space");
  if (space && space.getContext) {
    const draw = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
      space.width = w * dpr; space.height = h * dpr;
      const g = space.getContext("2d"); g.scale(dpr, dpr);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      g.fillStyle = "#04060b"; g.fillRect(0, 0, w, h);
      const blob = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
      const S = Math.max(w, h) / 1376;
      blob(w * .5, h * .42, 620 * S, "rgba(18,34,62,.5)");
      blob(w * .2, h * .2, 420 * S, "rgba(16,30,58,.4)");
      blob(w * .85, h * .75, 460 * S, "rgba(14,26,52,.4)");
      blob(w * .12, h * .85, 360 * S, "rgba(40,24,18,.22)");
      const n = Math.round(w * h / 1400);
      for (let i = 0; i < n; i++) {
        const x = rnd() * w, y = rnd() * h, b = rnd(), r = b > .985 ? 1.4 : b > .9 ? .95 : .55;
        g.fillStyle = `rgba(${b > .97 ? "255,236,214" : "214,226,255"},${(.14 + b * .55).toFixed(2)})`;
        g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
      }
    };
    let t; draw(); addEventListener("resize", () => { clearTimeout(t); t = setTimeout(draw, 150); });
  }

  // ------------------------------------------------------------ the energy core: Kyro's HUD shader, on any .core[data-core]
  const VS = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }";
  const FS = `precision highp float;
uniform float uTime; uniform vec2 uCenter; uniform float uR; uniform float uE; uniform float uCy; uniform float uLevel; uniform float uEdge;
const vec3 AMB = vec3(1.0, 0.56, 0.14); const vec3 CYN = vec3(0.25, 0.82, 1.0);
vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g; vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx; vec3 x2 = x0 - i2 + C.yyy; vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857; vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy; vec4 y = y_ * ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0; vec4 s1 = floor(b1)*2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x); vec3 p1 = vec3(a0.zw, h.y); vec3 p2 = vec3(a1.xy, h.z); vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0); m = m*m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
float ridge(vec3 p){ return 1.0 - abs(snoise(p)); }
mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
vec3 filaments(vec3 n, float t, float depth){
  vec3 w = n*1.7 + 0.55*vec3(snoise(n*1.3 + vec3(0.,0.,t*.11)), snoise(n*1.3 + vec3(3.1,0.,-t*.09)), snoise(n*1.3 + vec3(7.7,t*.07,0.)));
  w += 0.035 * vec3(snoise(w*4.0 + t*.3), snoise(w*4.0 + 3.3), 0.0);
  float f1 = ridge(w*1.15 + vec3(0.,0.,t*.22)); float f2 = ridge(w*1.9 + vec3(5.,0.,-t*.27)); float f3 = ridge(w*3.2 + vec3(0.,9.,t*.35));
  float l1 = pow(f1, 30.0), l2 = pow(f2, 34.0), l3 = pow(f3, 40.0);
  vec3 hotA = mix(AMB, vec3(1.0, 0.82, 0.5), 0.25);
  vec3 c = hotA * l1 * 2.6 + AMB * pow(f1, 9.0) * 0.32 + CYN * pow(f2, 12.0) * 0.18 * (0.6 + uCy);
  c += CYN * l2 * (1.7 + 1.2*uCy); c += AMB * l3 * 1.6;
  float body = snoise(w*1.0 + vec3(t*.06)) * 0.5 + 0.5;
  c += vec3(0.42, 0.13, 0.02) * pow(body, 1.6) * 0.55;
  return c * depth;
}
vec3 farside(vec3 n, float t){
  vec3 w = n*1.7 + 0.55*vec3(snoise(n*1.3 + vec3(0.,0.,t*.11)), snoise(n*1.3 + vec3(3.1,0.,-t*.09)), 0.0);
  float f1 = ridge(w*1.15 + vec3(0.,0.,t*.22)), f2 = ridge(w*1.9 + vec3(5.,0.,-t*.27));
  return (AMB * pow(f1, 30.0) * 2.2 + CYN * pow(f2, 34.0) * (1.1 + uCy)) * 0.3;
}
void main(){
  vec2 p = (gl_FragCoord.xy - uCenter) / uR; float r = length(p); float t = uTime; vec3 col = vec3(0.0);
  float boxfade = smoothstep(uEdge, uEdge * 0.62, length(p)) * smoothstep(uEdge, uEdge * 0.9, max(abs(p.x), abs(p.y)));
  col += vec3(0.10, 0.035, 0.005) * exp(-r * 0.9) * 0.8 * boxfade;
  float E = uE;
  col += vec3(1.0, 0.45, 0.08) * 0.22 * E * exp(-max(r - 0.8, 0.0) * 2.6) * boxfade;
  col += CYN * 0.10 * (0.4 + uCy) * exp(-max(r - 0.95, 0.0) * 4.5) * boxfade;
  if (r < 1.06) {
    float rr = min(r, 0.999); float z = sqrt(1.0 - rr*rr); vec2 dir = r > 1e-4 ? p / r : vec2(0.0);
    mat3 R = rotY(t * 0.11) * rotX(0.35);
    vec3 nf = R * vec3(dir * rr, z); vec3 nb = R * vec3(dir * rr, -z);
    float edge = smoothstep(1.04, 0.9, r);
    vec3 s = filaments(nf, t, 0.5 + 0.5*z) + farside(nb + 11.0, t) * 0.35;
    s *= 0.65 + 0.7 * E + uLevel * 0.5; col += s * edge;
    col += mix(AMB, CYN, 0.4) * 0.35 * smoothstep(0.8, 1.0, r) * smoothstep(1.06, 0.97, r) * (0.6 + 0.4 * snoise(vec3(atan(p.y,p.x)*3.0, t*.5, 0.)));
  }
  float core = exp(-r*r*16.0);
  col += vec3(1.0, 0.9, 0.7) * core * (1.0 + 0.5*E + uLevel*0.9);
  col += vec3(1.0, 0.42, 0.05) * exp(-r*r*3.2) * (0.38 + 0.25*E);
  if (r > 0.8 && r < 2.2) {
    float a = atan(p.y, p.x); float d = r - 0.9;
    vec3 ap = vec3(cos(a)*3.6, sin(a)*3.6, d*2.6 - t*0.5);
    ap += 0.07 * vec3(snoise(ap*3.0), snoise(ap*3.0 + 2.7), 0.0);
    float ra = ridge(ap + vec3(0.0, 0.0, t*0.15)), rb = ridge(ap*1.5 + vec3(4.0, 1.0, -t*0.2));
    float arc = pow(ra, 40.0), arc2 = pow(rb, 44.0);
    float mask = smoothstep(0.52, 0.86, snoise(vec3(cos(a)*1.8, sin(a)*1.8, t*0.22)) * 0.5 + 0.5);
    float fade = exp(-d * 2.5) * smoothstep(0.8, 0.95, r);
    col += (mix(AMB, vec3(1.0,0.8,0.5), 0.2) * (arc * 3.4 + pow(ra, 12.0) * 0.15) + CYN * (arc2 * (2.4 + uCy) + pow(rb, 14.0) * 0.1)) * mask * fade * (0.5 + E) * boxfade;
  }
  vec2 pr = mat2(cos(0.33), -sin(0.33), sin(0.33), cos(0.33)) * p;
  float e1 = length(vec2(pr.x, pr.y * 3.4));
  col += CYN * exp(-abs(e1 - 1.2) * 70.0) * (pr.y < 0.0 || length(p) > 0.98 ? 1.0 : 0.25) * (0.55 + 0.4*uCy) * boxfade;
  vec2 pr2 = mat2(cos(-0.5), -sin(-0.5), sin(-0.5), cos(-0.5)) * p;
  float e2 = length(vec2(pr2.x, pr2.y * 2.6));
  col += mix(AMB, CYN, 0.5) * exp(-abs(e2 - 1.32) * 90.0) * (pr2.y > 0.0 || length(p) > 0.98 ? 1.0 : 0.2) * 0.3 * boxfade;
  col = 1.0 - exp(-col * 1.15);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = clamp(mix(vec3(lum), col, 1.35), 0.0, 1.0);
  gl_FragColor = vec4(col, clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0));
}`;
  // what each state looks like: energy, cyan share, speed (the same table as the app's HUD)
  const LOOK = { idle: [.45, .3, .55], listening: [.75, .95, .9], thinking: [.95, .5, 1.7], speaking: [.8, .35, 1.0] };
  function makeCore(box) {
    const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); box.appendChild(cv);
    const gl = cv.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true });
    const fb = () => { cv.remove(); const d = document.createElement("div"); d.className = "fallback"; box.appendChild(d); return null; };
    if (!gl) return fb();
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let prog, U = {};
    try {
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      for (const n of ["uTime", "uCenter", "uR", "uE", "uCy", "uLevel", "uEdge"]) U[n] = gl.getUniformLocation(prog, n);
    } catch (e) { console.warn(e); return fb(); }
    const radius = +(box.dataset.radius || .42);
    let size = () => { const q = Math.min(devicePixelRatio || 1, 1.5) * .8, s = box.clientWidth; cv.width = cv.height = Math.max(2, Math.round(s * q)); gl.viewport(0, 0, cv.width, cv.height); };
    size(); new ResizeObserver(size).observe(box);
    let target = LOOK[box.dataset.state] || LOOK.idle, cur = target.slice(), state = box.dataset.state || "idle";
    let simT = 7, last = performance.now(), level = 0, lvlT = 0, visible = true;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(box);
    const render = () => {
      gl.uniform1f(U.uTime, simT); gl.uniform2f(U.uCenter, cv.width / 2, cv.height / 2);
      gl.uniform1f(U.uR, cv.width * radius * (1 + level * .035));
      gl.uniform1f(U.uEdge, .5 / (radius * (1 + level * .035))); gl.uniform1f(U.uE, cur[0]); gl.uniform1f(U.uCy, cur[1]); gl.uniform1f(U.uLevel, level);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = now => {
      requestAnimationFrame(frame);
      if (!visible || document.hidden || now - last < 31) return;   // 30 fps is plenty for a glow
      if (document.documentElement.classList.contains("held")) { last = now; return; }   // the kill switch demo
      const dt = Math.min(.08, (now - last) / 1000); last = now;
      const k = 1 - Math.exp(-dt * 2.5);
      for (let i = 0; i < 3; i++) cur[i] += (target[i] - cur[i]) * k;
      simT += dt * cur[2];
      if (state === "speaking") { lvlT += dt; const v = Math.abs(Math.sin(lvlT * 9.1) * Math.sin(lvlT * 3.7 + 1)); level += (v - level) * Math.min(1, dt * 14); }
      else level += (0 - level) * Math.min(1, dt * 6);
      render();
    };
    if (reduce) { render(); new ResizeObserver(render).observe(box); } else requestAnimationFrame(frame);
    return { set(s) { state = s; target = LOOK[s] || LOOK.idle; box.dataset.state = s; if (reduce) { cur = target.slice(); render(); } } };
  }
  window.KYRO.cores = $$(".core[data-core]").map(makeCore);

  // ------------------------------------------------------------ sprite flip-books: <img data-anim="walk_1,walk_2,..." data-fps="10">
  $$("img[data-anim]").forEach(img => {
    const names = img.dataset.anim.split(","), fps = +(img.dataset.fps || 8);
    names.forEach(n => { const i = new Image(); i.src = `/img/kyro/${n}.webp`; });
    if (reduce || names.length < 2) return;
    let i = 0; const t = setInterval(() => { if (!img.hasAttribute("data-anim")) { clearInterval(t); return; } if (document.hidden || document.documentElement.classList.contains("held")) return; i = (i + 1) % names.length; img.src = `/img/kyro/${names[i]}.webp`; }, 1000 / fps);
  });
})();
