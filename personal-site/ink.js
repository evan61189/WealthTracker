/* Reactive ink: a small WebGL2 stable-fluids simulation driven by the cursor.
   Black ink on the light side of the stage, rainbow dye on the dark side.
   Reads window.STAGE (set every frame by main.js). */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const host = document.querySelector(".stage-sticky");
  const canvas = document.createElement("canvas");
  canvas.className = "ink";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) { canvas.remove(); return; }
  gl.getExtension("OES_texture_float_linear");

  const CFG = {
    SIM: 168, DYE: 896,
    PRESSURE_ITERS: 20, CURL: 32,
    VEL_DISSIPATION: 0.7, DYE_DISSIPATION: 0.9, PRESSURE_DECAY: 0.8,
    FOLLOW: 0.6, INK_SIGMA: 8, VEL_SIGMA: 18, INK_PER_PX: 0.07, JITTER: 0.35,  // sigmas in CSS px on a ~900px screen
  };

  Object.assign(CFG, window.INK_OVERRIDE || {});   // handy for tuning from the console

  /* ---------- shaders ---------- */
  const VS = `#version 300 es
    precision highp float;
    in vec2 aPos; uniform vec2 texel;
    out vec2 vUv, vL, vR, vT, vB;
    void main(){ vUv = aPos*.5+.5; vL = vUv-vec2(texel.x,0.); vR = vUv+vec2(texel.x,0.);
      vT = vUv+vec2(0.,texel.y); vB = vUv-vec2(0.,texel.y); gl_Position = vec4(aPos,0.,1.); }`;
  const head = `#version 300 es
    precision highp float; precision highp sampler2D;
    in vec2 vUv, vL, vR, vT, vB; out vec4 o;`;
  const FS = {
    clear: `${head} uniform sampler2D uT; uniform float k; void main(){ o = k*texture(uT,vUv); }`,
    splat: `${head} uniform sampler2D uT; uniform float aspect, radius; uniform vec4 color; uniform vec2 point;
      void main(){ vec2 p = vUv-point; p.x *= aspect; o = clamp(texture(uT,vUv) + exp(-dot(p,p)/radius)*color, -800., 800.); }`,
    advect: `${head} uniform sampler2D uV, uS; uniform vec2 texel; uniform float dt, diss;
      void main(){ vec2 c = vUv - dt*texture(uV,vUv).xy*texel; o = texture(uS,c)/(1.+diss*dt); }`,
    divergence: `${head} uniform sampler2D uV;
      void main(){ float L=texture(uV,vL).x, R=texture(uV,vR).x, T=texture(uV,vT).y, B=texture(uV,vB).y;
        vec2 C = texture(uV,vUv).xy;
        if(vL.x<0.) L=-C.x; if(vR.x>1.) R=-C.x; if(vT.y>1.) T=-C.y; if(vB.y<0.) B=-C.y;
        o = vec4(.5*(R-L+T-B),0.,0.,1.); }`,
    curl: `${head} uniform sampler2D uV;
      void main(){ o = vec4(.5*(texture(uV,vR).y-texture(uV,vL).y-texture(uV,vT).x+texture(uV,vB).x),0.,0.,1.); }`,
    vorticity: `${head} uniform sampler2D uV, uC; uniform float curl, dt;
      void main(){ float L=texture(uC,vL).x, R=texture(uC,vR).x, T=texture(uC,vT).x, B=texture(uC,vB).x, C=texture(uC,vUv).x;
        vec2 f = .5*vec2(abs(T)-abs(B), abs(R)-abs(L)); f /= length(f)+1e-4; f *= curl*C; f.y *= -1.;
        o = vec4(clamp(texture(uV,vUv).xy + f*dt, -1000., 1000.),0.,1.); }`,
    pressure: `${head} uniform sampler2D uP, uD;
      void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x;
        o = vec4((L+R+B+T-texture(uD,vUv).x)*.25,0.,0.,1.); }`,
    gradient: `${head} uniform sampler2D uP, uV;
      void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x;
        o = vec4(texture(uV,vUv).xy - vec2(R-L,T-B),0.,1.); }`,
    display: `${head} uniform sampler2D uT, uR; uniform float uDark, uHasR; uniform vec4 uFig; uniform vec2 uView;
      void main(){ vec4 c = texture(uT,vUv);
        vec3 rgb = c.rgb/max(c.a,1e-3);
        float black = 1. - smoothstep(.05, .35, max(rgb.r, max(rgb.g, rgb.b)));   // black ink = robot reveal
        // colour ink (dark side): soft dye, as before
        float a = clamp(1. - exp(-c.a * 2.4), 0., .95);
        vec4 dyeOut = vec4(rgb*a, a);
        // black ink: a window onto the robot underneath, with a faint cyan rim and smoke off the figure
        vec2 sp = vec2(vUv.x, 1.-vUv.y) * uView;                 // CSS px from the stage's top-left
        vec2 fu = (sp - uFig.xy) / uFig.zw;
        vec4 rob = uHasR * texture(uR, fu);                       // premultiplied
        if (fu.x < 0. || fu.x > 1. || fu.y < 0. || fu.y > 1.) rob = vec4(0.);
        float m = smoothstep(.015, .3, c.a);                      // reveal mask: wisps feather, cores open fully
        float rim = m * (1. - m) * 4. * rob.a;
        vec4 revealOut = rob * m;
        revealOut.rgb += vec3(.27,.94,1.) * rim * .22;
        float smoke = (1. - exp(-c.a*2.4)) * .22 * (1. - rob.a);
        revealOut += vec4(vec3(.02,.02,.03)*smoke, smoke) * (1. - revealOut.a);
        revealOut *= 1. - uDark;                                  // the whole robot is on show once the stage goes dark
        o = mix(dyeOut, revealOut, black); }`,
  };

  function compile(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const vs = compile(gl.VERTEX_SHADER, VS);
  const progs = {};
  for (const [name, src] of Object.entries(FS)) {
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, src));
    gl.bindAttribLocation(p, 0, "aPos"); gl.linkProgram(p);
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    progs[name] = { p, u };
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  const ibuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  /* robot texture, refreshed from main.js's machine canvas while there is ink on screen */
  const robotTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, robotTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  let robotOk = false;
  function uploadRobot(src) {
    if (!src || !src.width) return;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, robotTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); robotOk = true; } catch (e) { robotOk = false; }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }

  /* ---------- framebuffers ---------- */
  function fbo(w, h, ifmt, fmt) {
    gl.activeTexture(gl.TEXTURE0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, gl.HALF_FLOAT, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fb, w, h, tx: 1 / w, ty: 1 / h,
      bind(unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); return unit; } };
  }
  const pair = (w, h, i, f) => { let a = fbo(w, h, i, f), b = fbo(w, h, i, f);
    return { get r() { return a; }, get w() { return b; }, swap() { [a, b] = [b, a]; } }; };

  function res(base) {
    const ar = gl.drawingBufferWidth / gl.drawingBufferHeight;
    const min = Math.round(base), max = Math.round(base * Math.max(ar, 1 / ar));
    return ar > 1 ? [max, min] : [min, max];
  }
  let dye, vel, div, curlF, prs;
  function init() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(host.clientWidth * dpr);
    canvas.height = Math.round(host.clientHeight * dpr);
    const [sw, sh] = res(CFG.SIM), [dw, dh] = res(CFG.DYE);
    dye = pair(dw, dh, gl.RGBA16F, gl.RGBA);
    vel = pair(sw, sh, gl.RG16F, gl.RG);
    div = fbo(sw, sh, gl.R16F, gl.RED);
    curlF = fbo(sw, sh, gl.R16F, gl.RED);
    prs = pair(sw, sh, gl.R16F, gl.RED);
  }
  init();
  addEventListener("resize", init);

  function run(prog, target, texel) {
    gl.useProgram(prog.p);
    if (prog.u.texel && texel) gl.uniform2f(prog.u.texel, texel[0], texel[1]);
    // simulation passes must overwrite, never blend; only the final composite blends
    if (target) { gl.disable(gl.BLEND); gl.viewport(0, 0, target.w, target.h); gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb); }
    else { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  function splat(x, y, dx, dy, color, radius, velRadius) {
    const aspect = canvas.width / canvas.height;
    const sp = progs.splat;
    gl.useProgram(sp.p);
    gl.uniform1f(sp.u.aspect, aspect);
    gl.uniform2f(sp.u.point, x, y);
    gl.uniform1f(sp.u.radius, velRadius);          // wide, smooth push
    gl.uniform1i(sp.u.uT, vel.r.bind(0));
    gl.uniform4f(sp.u.color, dx, dy, 0, 0);
    run(sp, vel.w, [vel.r.tx, vel.r.ty]); vel.swap();
    gl.useProgram(sp.p);
    gl.uniform1f(sp.u.radius, radius);             // thin ink line
    gl.uniform1i(sp.u.uT, dye.r.bind(0));
    gl.uniform4f(sp.u.color, ...color);
    run(sp, dye.w, [dye.r.tx, dye.r.ty]); dye.swap();
  }

  function step(dt) {
    const T = [vel.r.tx, vel.r.ty];
    let P = progs.curl; gl.useProgram(P.p); gl.uniform1i(P.u.uV, vel.r.bind(0)); run(P, curlF, T);
    P = progs.vorticity; gl.useProgram(P.p); gl.uniform1i(P.u.uV, vel.r.bind(0)); gl.uniform1i(P.u.uC, curlF.bind(1));
    gl.uniform1f(P.u.curl, CFG.CURL); gl.uniform1f(P.u.dt, dt); run(P, vel.w, T); vel.swap();
    P = progs.divergence; gl.useProgram(P.p); gl.uniform1i(P.u.uV, vel.r.bind(0)); run(P, div, T);
    P = progs.clear; gl.useProgram(P.p); gl.uniform1i(P.u.uT, prs.r.bind(0)); gl.uniform1f(P.u.k, CFG.PRESSURE_DECAY); run(P, prs.w, T); prs.swap();
    P = progs.pressure; gl.useProgram(P.p); gl.uniform1i(P.u.uD, div.bind(1));
    for (let i = 0; i < CFG.PRESSURE_ITERS; i++) { gl.uniform1i(P.u.uP, prs.r.bind(0)); run(P, prs.w, T); prs.swap(); }
    P = progs.gradient; gl.useProgram(P.p); gl.uniform1i(P.u.uP, prs.r.bind(0)); gl.uniform1i(P.u.uV, vel.r.bind(1)); run(P, vel.w, T); vel.swap();
    P = progs.advect; gl.useProgram(P.p);
    gl.uniform2f(P.u.texel, vel.r.tx, vel.r.ty); gl.uniform1f(P.u.dt, dt);
    gl.uniform1i(P.u.uV, vel.r.bind(0)); gl.uniform1i(P.u.uS, vel.r.bind(0)); gl.uniform1f(P.u.diss, CFG.VEL_DISSIPATION);
    run(P, vel.w); vel.swap();
    gl.useProgram(P.p);
    gl.uniform1i(P.u.uV, vel.r.bind(0)); gl.uniform1i(P.u.uS, dye.r.bind(1)); gl.uniform1f(P.u.diss, CFG.DYE_DISSIPATION);
    run(P, dye.w); dye.swap();
  }

  function render(S) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const P = progs.display; gl.useProgram(P.p); gl.uniform1i(P.u.uT, dye.r.bind(0));
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, robotTex); gl.uniform1i(P.u.uR, 2);
    const h = host.getBoundingClientRect(), f = S.fig;
    gl.uniform4f(P.u.uFig, f.left - h.left, f.top - h.top, f.width, f.height);
    gl.uniform2f(P.u.uView, host.clientWidth, host.clientHeight);
    gl.uniform1f(P.u.uHasR, robotOk ? 1 : 0);
    gl.uniform1f(P.u.uDark, S.cover || 0); run(P, null);
  }

  /* ---------- driving it ---------- */
  const hsv = (h, s, v) => { const f = n => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; };
  let last = performance.now(), prev = null, hue = 0, wasActive = false, lastInk = -1e9;

  function frame(now) {
    // dt cap is generous so slow devices still run the fluid in real time
    const realDt = Math.max((now - last) / 1000, 1 / 240);
    const dt = Math.min(realDt, 1 / 30); last = now;
    const S = window.STAGE;
    if (!S || !S.active) { if (wasActive) { canvas.style.opacity = 0; wasActive = false; } prev = null; requestAnimationFrame(frame); return; }
    if (!wasActive) { canvas.style.opacity = 1; wasActive = true; }

    const W = host.clientWidth, H = host.clientHeight;
    // ink only comes from a real finger or mouse — never on its own
    let src = null;
    if (S.touching) src = { x: S.tx, y: S.ty, id: "t" + S.touchId };
    else if (!S.auto) src = { x: S.px, y: S.py, id: "m" };

    if (src && prev && prev.id === src.id) {
      const dx = src.x - prev.x, dy = src.y - prev.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.5 && dist < 260) {
        const n = Math.min(Math.ceil(dist / 8), 12);     // sub-splats keep the trail continuous
        const dark = S.isDark(src.x, src.y);
        hue = (hue + dist * 0.0009) % 1;
        const col = dark ? [...hsv(hue, 0.85, 1), 1] : [0.01, 0.011, 0.016, 1];
        let amt = Math.min(dist, 90) * CFG.INK_PER_PX * (dark ? 2.4 : 1);
        const nx = -dy / dist, ny = dx / dist;           // perpendicular, for a little turbulence
        // push the fluid at roughly the finger's own speed (in sim texels/s), whatever the screen size
        const sw = vel.r.w, sh = vel.r.h;
        const f = Math.min(1.2, Math.max(0.6, Math.min(W, H) / 900));   // thinner lines on small screens
        const rDye = 2 * (CFG.INK_SIGMA * f / H) ** 2, rVel = 2 * (CFG.VEL_SIGMA * f / H) ** 2;
        amt /= f;                                         // thinner line, same darkness
        lastInk = now;
        for (let i = 1; i <= n; i++) {
          const px = prev.x + dx * i / n, py = prev.y + dy * i / n;
          const j = (Math.random() - 0.5) * CFG.JITTER * dist;
          const vx = dx + nx * j, vy = dy + ny * j;
          const ux = vx / W / realDt * sw * CFG.FOLLOW / n, uy = -vy / H / realDt * sh * CFG.FOLLOW / n;
          splat(px / W, 1 - py / H, ux, uy,
                col.map(c => c * amt / n), rDye * (0.7 + Math.random() * 0.6), rVel);
        }
      }
    }
    prev = src;
    step(dt);
    if (now - lastInk < 4000) uploadRobot(S.machine);   // only pay for the copy while ink is visible
    render(S);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
