// "Found tape" hero: the brand's own photos cut together and played back as camcorder footage.
// Drawn live on a WebGL canvas. The look: soft grain, faint scanlines, slight colour bleed, warm grade,
// and tracking lines drifting down the frame. The life: a handheld camera that never sits still
// (sway, roll, tremor, a settle on each cut, the odd reframing nudge), autofocus hunting and
// auto-exposure settling on each cut, and an uneven rhythm of quick bursts and longer holds.
// No tears, rolls or static (by request). No video files.
(() => {
  const canvas = document.getElementById("vhsCanvas");
  if (!canvas) return;
  const R = "img/people/";
  // shot list: photo, vertical focus (0 = top, 1 = bottom), base zoom. The Dec 2026 old-house shoot.
  const SHOTS = [
    ["me-kismat-window", .4, 1.02],
    ["friend-shraddha-arch", .3, 1.04],
    ["her-ahimsa-stairs", .4, 1.04],
    ["friend-asli-passage", .3, 1.04],
    ["her-suno-cot", .38, 1.04],
    ["me-shikar-stairs", .3, 1.04],
  ];
  // shot lengths in seconds: long holds broken up by bursts of quick cuts
  const RHYTHM = [2.8, 1.6, .9, 2.6, 1.4, .8, 2.4];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) { canvas.closest(".vhs").classList.add("no-gl"); return; }

  const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uRes;      // canvas size in px
uniform float uImgA;    // image aspect (w/h)
uniform float uTime;
uniform float uZoom;
uniform vec2 uFocus;    // 0..1 point of the image the camera is aimed at
uniform vec2 uShift;    // handheld drift
uniform float uRot;     // handheld roll, radians
uniform float uBlur;    // 0..1 autofocus hunt
uniform float uExpo;    // auto-exposure multiplier
float rnd(vec2 c){ return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 cover(vec2 uv){
  float a = uRes.x / uRes.y;
  vec2 s = a > uImgA ? vec2(1., uImgA / a) : vec2(a / uImgA, 1.);
  s /= uZoom;
  vec2 c = clamp(uFocus, s * .5, 1. - s * .5);
  return c + (uv - .5) * s;
}
vec3 tap(vec2 uv){ return texture2D(uTex, clamp(cover(uv), 0.001, .999)).rgb; }
vec3 lens(vec2 uv){
  if (uBlur < .01) return tap(uv);
  float r = uBlur * .009;
  vec3 c = tap(uv) * 2.;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .7854;
    c += tap(uv + vec2(cos(a), sin(a)) * r);
  }
  return c / 10.;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  uv.y = 1. - uv.y;
  float t = uTime;
  // handheld: small roll around the centre plus drift
  vec2 q = uv - .5;
  float asp = uRes.x / uRes.y;
  q.x *= asp;
  q = mat2(cos(uRot), -sin(uRot), sin(uRot), cos(uRot)) * q;
  q.x /= asp;
  uv = q + .5 + uShift;
  // tracking lines: two soft bands drifting down; the picture ripples sideways inside them
  float b1 = smoothstep(.07, 0., abs(uv.y - fract(t * .065)));
  float b2 = smoothstep(.028, 0., abs(uv.y - fract(t * .12 + .45)));
  float band = max(b1, b2 * .75);
  uv.x += band * .006 * sin(uv.y * uRes.y * .8 + t * 24.);
  // colour: luma sharp, colour slightly smeared sideways, like any tape
  float ca = .0009 + band * .004;
  vec3 c0 = lens(uv);
  vec3 cr = lens(uv + vec2(ca, 0.));
  vec3 cb = lens(uv - vec2(ca * 1.4, 0.));
  vec3 smear = (tap(uv + vec2(.004, 0.)) + tap(uv - vec2(.004, 0.)) + tap(uv + vec2(.009, 0.))) / 3.;
  float luma = dot(c0, vec3(.299, .587, .114));
  vec3 col = vec3(cr.r, c0.g, cb.b);
  vec3 chroma = smear - dot(smear, vec3(.299, .587, .114));
  col = mix(col, luma + chroma * 1.1, .3);
  // tape grade: lifted blacks, softened whites, slight warm cast, a touch less saturation
  col = col * .9 + .055;
  col *= vec3(1.04, 1., .95);
  col = mix(vec3(dot(col, vec3(.333))), col, .88);
  col *= uExpo;
  // faint scanlines, soft grain, brighter noisy lines inside the tracking bands
  col *= .95 + .05 * sin(uv.y * uRes.y * 3.14159);
  float lineNoise = rnd(vec2(floor(uv.y * uRes.y / 2.), floor(t * 20.)));
  col += (rnd(uv * uRes + t * 60.) - .5) * (.05 + band * .18);
  col += band * (.05 + lineNoise * .08);
  // vignette
  vec2 v = gl_FragCoord.xy / uRes - .5;
  col *= 1. - dot(v, v) * .55;
  gl_FragColor = vec4(col, 1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const u = { res: U("uRes"), imgA: U("uImgA"), time: U("uTime"), zoom: U("uZoom"), focus: U("uFocus"),
    shift: U("uShift"), rot: U("uRot"), blur: U("uBlur"), expo: U("uExpo") };

  // textures load one after another so the first frame appears fast
  const shots = SHOTS.map(([f, fy, z]) => ({ src: R + f + ".webp?v=1", fy, z, tex: null, a: 1 }));
  const load = i => new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      shots[i].tex = tex; shots[i].a = img.width / img.height; res();
    };
    img.onerror = res;
    img.src = shots[i].src;
  });
  (async () => { for (let i = 0; i < shots.length; i++) await load(i); })();

  // low internal resolution on purpose: tape is soft, and it keeps the shader cheap on phones
  const size = () => {
    const w = Math.min(canvas.clientWidth, 900), h = Math.round(w * canvas.clientHeight / canvas.clientWidth);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };

  // ---------- the camera operator ----------
  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  // each shot gets its own "hand": phase offsets for the sway, and maybe one reframing nudge
  const plan = len => ({
    len,
    ph: [rand(0, 6.3), rand(0, 6.3), rand(0, 6.3), rand(0, 6.3)],
    sway: rand(.8, 1.25),
    start: [rand(-.008, .008), rand(-.007, .007)],     // the camera lands slightly off and settles
    nudge: len > 1.3 && Math.random() < .6 ? { at: rand(.3, .65) * len, dx: rand(-.012, .012), dy: rand(-.009, .009) } : null,
    hunt: len > 1.2 && Math.random() < .7,
    flash: Math.random() < .75,
  });
  let cur = 0, shotStart = 0, beat = 0, shot = plan(RHYTHM[0]);
  const next = now => {
    if (shots.filter(s => s.tex).length < 2) return;
    let n = (cur + 1) % shots.length;
    while (!shots[n].tex) n = (n + 1) % shots.length;
    cur = n; shotStart = now; beat = (beat + 1) % RHYTHM.length;
    shot = plan(RHYTHM[beat] * (.85 + Math.random() * .3));
  };
  const camera = (s, age, t) => {
    // no pans or zoom moves: a person holding the camera. 12% overscan so the sway never shows an edge.
    const P = shot.ph, k = shot.sway;
    const z = s.z * 1.12 * (1 + .012 * Math.sin(t * .9 + P[0]));            // breathing in and out a touch
    // slow sway (body), medium wobble (arms), fine tremor (hands); mixed speeds never quite repeat
    let sx = (Math.sin(t * .62 + P[0]) * .011 + Math.sin(t * 1.7 + P[1]) * .005 + Math.sin(t * 7.3 + P[2]) * .0012) * k;
    let sy = (Math.sin(t * .48 + P[1]) * .009 + Math.sin(t * 1.45 + P[2]) * .0045 + Math.sin(t * 6.1 + P[3]) * .0011) * k;
    const rot = (Math.sin(t * .41 + P[3]) * .009 + Math.sin(t * 1.21 + P[0]) * .004 + Math.sin(t * 5.7) * .0008) * k;
    // lands a little off-frame and settles in the first half second
    const settle = Math.exp(-age * 5);
    sx += shot.start[0] * settle; sy += shot.start[1] * settle;
    // one reframing nudge partway through some shots
    if (shot.nudge && age > shot.nudge.at) {
      const e = ease(Math.min(1, (age - shot.nudge.at) / .28));
      sx += shot.nudge.dx * e; sy += shot.nudge.dy * e;
    }
    const fx = .5, fy = s.fy;
    // autofocus hunt: soft, sharpens, softens a touch, then locks
    const blur = shot.hunt ? Math.max(0, 1 - age / .42) ** 1.4 + .35 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (age - .42) / .3)) * Math.PI)) : 0;
    // auto-exposure: a slightly bright first frame that settles
    const expo = shot.flash ? 1 + .2 * Math.exp(-age * 7) : 1;
    return { z, fx, fy, sx, sy, rot, blur, expo };
  };

  const af = document.getElementById("vhsAF");
  const osdTime = document.getElementById("vhsTime");
  const pad = n => String(n).padStart(2, "0");
  const t0 = performance.now();
  let running = true, raf = 0;
  const frame = ms => {
    raf = 0;
    if (!running) return;
    const now = (ms - t0) / 1000;
    size();
    if (shots[cur].tex) {
      if (!still && now - shotStart > shot.len) next(now);
      const s = shots[cur], age = now - shotStart;
      const c = still ? { z: s.z, fx: .5, fy: s.fy, sx: 0, sy: 0, rot: 0, blur: 0, expo: 1 } : camera(s, age, now);
      gl.bindTexture(gl.TEXTURE_2D, s.tex);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.imgA, s.a);
      gl.uniform1f(u.time, still ? 1 : now);
      gl.uniform1f(u.zoom, c.z);
      gl.uniform2f(u.focus, c.fx, c.fy);
      gl.uniform2f(u.shift, c.sx, c.sy);
      gl.uniform1f(u.rot, c.rot);
      gl.uniform1f(u.blur, c.blur);
      gl.uniform1f(u.expo, c.expo);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.classList.add("on");
      if (af) af.classList.toggle("on", c.blur > .06);
    }
    // tape counter: hours:minutes:seconds:frames at 30 fps
    if (osdTime) {
      const tc = Math.floor(now * 30), sec = Math.floor(tc / 30);
      osdTime.textContent = `${pad(Math.floor(sec / 3600))}:${pad(Math.floor(sec / 60) % 60)}:${pad(sec % 60)}:${pad(tc % 30)}`;
    }
    if (!still) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
  // pause when the tape is off screen or the tab is hidden
  new IntersectionObserver(([e]) => { running = e.isIntersecting && !document.hidden; if (running) start(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) start(); });
  // reduced motion: draw once the first photo is in, no cuts or camera movement
  const first = setInterval(() => { if (shots[0].tex) { clearInterval(first); start(); } }, 60);

  // today's date in camcorder style, e.g. OCT 23 2026
  const d = document.getElementById("vhsDate");
  if (d) d.textContent = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }).toUpperCase().replace(",", "");

})();
