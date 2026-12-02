/* =========================================================
   EDIT ME — all copy on the site lives here.
   ========================================================= */
const CONFIG = {
  logo: ["EVAN", "BUILDS"],
  email: "hello@yourdomain.com",
  socials: [
    { label: "LinkedIn", href: "#" },
    { label: "Instagram", href: "#" },
    { label: "YouTube", href: "#" },
  ],
  // `phase: "machine"` chapters sit under the yellow "BUILDING THE MACHINE" marker.
  chapters: [
    { tag: "FIELD", label: "On the tools", title: "Learned the trade", art: "blueprint",
      body: "Started on job sites. <b>Concrete, framing, long days</b> — and learning how a building actually goes together." },
    { tag: "CREW", label: "Running crews", title: "Running crews", art: "schedule",
      body: "Moved from doing the work to <b>orchestrating it</b>: crews, subs, schedules and the thousand things that can slip." },
    { tag: "BUILD", label: "Own company", title: "Built my own company", art: "frame", wide: true,
      body: "Put my name on the sign. <b>Owners, budgets, payroll, permits</b> — every problem became my problem." },
    { tag: "SYSTEMS", label: "Systems", title: "Systemized the back office", art: "dashboard", phase: "machine",
      body: "Estimating, scheduling, cash flow and reporting — rebuilt so <b>the business runs on systems, not memory</b>." },
    { tag: "AI", label: "AI on site", title: "Put AI to work", art: "network", phase: "machine",
      body: "Agents that read plans, chase invoices and draft RFIs, so <b>a small team can run like a big one</b>." },
    { tag: "NOW", label: "Now", title: "Part builder. Part machine.", art: "mesh", phase: "machine", wide: true,
      body: "Building real things in the real world — <b>with software doing the heavy lifting</b> behind the scenes." },
  ],
  offers: [
    { title: "BUILD", body: "Construction delivered on time and on budget, with a level of visibility owners don't usually get." },
    { title: "SYSTEMIZE", body: "AI and automation for contractors: estimating, scheduling, AP/AR and reporting, set up and running." },
    { title: "ADVISE", body: "For builders who want to modernize their operations without slowing the work down." },
  ],
};

/* ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const FACE = window.FACE_MESH;
const NOSE_X = FACE.pts[1 * 3];                 // landmark 1 = nose tip (≈0.54)

/* ---------- content ---------- */
document.querySelectorAll('[data-config="logo"]').forEach(el => {
  el.innerHTML = CONFIG.logo.map(l => `<span>${l}</span>`).join("");
});
const emailEl = $("#email");
emailEl.textContent = CONFIG.email;
emailEl.href = `mailto:${CONFIG.email}`;
$("#copy").addEventListener("click", async e => {
  try { await navigator.clipboard.writeText(CONFIG.email); } catch {}
  e.target.textContent = "Copied ✓";
  setTimeout(() => (e.target.textContent = "Copy email"), 1600);
});
$("#socials").innerHTML = CONFIG.socials.map(s => `<li><a href="${s.href}" target="_blank" rel="noopener">${s.label}</a></li>`).join("");
$("#year").textContent = new Date().getFullYear();
$("#offers").innerHTML = CONFIG.offers.map((o, i) => `
  <li class="offer">
    <span class="offer-num">${String(i + 1).padStart(2, "0")}</span>
    <h3 class="offer-title">${o.title}</h3>
    <p class="offer-body">${o.body}</p>
  </li>`).join("");

/* ---------- card art (inline SVG, no image files needed) ---------- */
const ART = {
  blueprint() {
    let g = "";
    for (let x = 0; x <= 400; x += 20) g += `<line x1="${x}" y1="0" x2="${x}" y2="300"/>`;
    for (let y = 0; y <= 300; y += 20) g += `<line x1="0" y1="${y}" x2="400" y2="${y}"/>`;
    return `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="#0b2744"/>
      <g stroke="#fff" stroke-opacity=".07">${g}</g>
      <g stroke="#e8f3ff" stroke-width="6" fill="none" stroke-linecap="square">
        <path d="M60 60 H340 V240 H60 Z"/><path d="M200 60 V150"/><path d="M200 190 V240"/><path d="M60 150 H150"/><path d="M250 150 H340"/>
      </g>
      <g stroke="#e8f3ff" stroke-width="1.2" fill="none" opacity=".8">
        <path d="M200 150 A40 40 0 0 1 240 190"/><path d="M150 150 A40 40 0 0 0 110 110"/>
        <path d="M60 34 H340 M60 28 V40 M340 28 V40 M366 60 V240 M360 60 H372 M360 240 H372"/>
      </g>
      <g fill="#9cc7ff" font-family="JetBrains Mono, monospace" font-size="11">
        <text x="182" y="24">36'-0"</text><text x="374" y="154" transform="rotate(90 374 154)">22'-6"</text>
        <text x="96" y="108">KITCHEN</text><text x="252" y="108">LIVING</text><text x="96" y="206">BED 1</text><text x="252" y="206">BED 2</text>
      </g></svg>`;
  },
  schedule() {
    const rows = [[20, 90, "#f3e62f"], [60, 150, "#46f0ff"], [110, 120, "#ff6bd6"], [150, 140, "#7dff8a"], [200, 110, "#f3e62f"], [240, 130, "#46f0ff"]];
    let bars = "";
    rows.forEach(([x, w, c], i) => {
      const y = 60 + i * 34;
      bars += `<rect x="${x + 70}" y="${y}" width="${w}" height="16" rx="3" fill="${c}" opacity=".9"/>
        <text x="16" y="${y + 12}" fill="#8d8d94">${["Demo", "Footings", "Framing", "MEP", "Drywall", "Finish"][i]}</text>`;
    });
    let grid = "";
    for (let x = 90; x < 400; x += 40) grid += `<line x1="${x}" y1="44" x2="${x}" y2="270"/>`;
    return `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="#101014"/>
      <g stroke="#fff" stroke-opacity=".06">${grid}</g>
      <g font-family="JetBrains Mono, monospace" font-size="11">
        <text x="16" y="28" fill="#fff">MASTER SCHEDULE</text><text x="300" y="28" fill="#46f0ff">WK 01–08</text>${bars}
      </g>
      <line x1="248" y1="44" x2="248" y2="270" stroke="#ff4d4d" stroke-dasharray="3 3"/>
      <text x="252" y="56" fill="#ff4d4d" font-family="JetBrains Mono, monospace" font-size="10">TODAY</text></svg>`;
  },
  frame() {
    // isometric wireframe building + tower crane
    const iso = (x, y, z) => [320 + (x - y) * 26, 300 + (x + y) * 13 - z * 26];
    const P = (x, y, z) => iso(x, y, z).join(",");
    let lines = "";
    const L = (a, b) => (lines += `<polyline points="${P(...a)} ${P(...b)}"/>`);
    const W = 5, D = 4, H = 6;
    for (let z = 0; z <= H; z++) { L([0, 0, z], [W, 0, z]); L([W, 0, z], [W, D, z]); if (z === H || z === 0) { L([0, 0, z], [0, D, z]); L([0, D, z], [W, D, z]); } }
    for (let x = 0; x <= W; x++) L([x, 0, 0], [x, 0, H]);
    for (let y = 0; y <= D; y++) L([W, y, 0], [W, y, H]);
    L([0, D, 0], [0, D, H]); L([0, 0, 0], [0, 0, H]);
    // crane
    const c = (x, y, z) => P(x, y, z);
    const crane = `<polyline points="${c(-2, 1, 0)} ${c(-2, 1, 9.5)}"/><polyline points="${c(-2.3, 1, 0)} ${c(-2.3, 1, 9.5)}"/>
      <polyline points="${c(-6, 1, 9.5)} ${c(5, 1, 9.5)}"/><polyline points="${c(-2.15, 1, 10.6)} ${c(5, 1, 9.5)}"/><polyline points="${c(-2.15, 1, 10.6)} ${c(-6, 1, 9.5)}"/>
      <polyline points="${c(3.4, 1, 9.5)} ${c(3.4, 1, 7.2)}" stroke-dasharray="2 2"/>`;
    let ground = "";
    for (let i = -8; i <= 12; i += 2) ground += `<polyline points="${P(i, -6, 0)} ${P(i, 12, 0)}"/><polyline points="${P(-8, i, 0)} ${P(12, i, 0)}"/>`;
    return `<svg viewBox="0 0 640 360"><rect width="640" height="360" fill="#0d0d10"/>
      <g stroke="#fff" stroke-opacity=".05" fill="none">${ground}</g>
      <g stroke="#f3e62f" stroke-width="1.4" fill="none" stroke-linecap="round">${lines}</g>
      <g stroke="#e9e9ee" stroke-width="1.4" fill="none">${crane}</g>
      <g font-family="JetBrains Mono, monospace" font-size="11" fill="#8d8d94"><text x="20" y="30">PROJECT 001</text><text x="20" y="46" fill="#f3e62f">STRUCTURE 72% ▲</text></g></svg>`;
  },
  dashboard() {
    const pts = [40, 52, 48, 70, 66, 88, 84, 110, 120, 138, 150, 176].map((v, i) => `${30 + i * 31},${250 - v}`).join(" ");
    let bars = "";
    [30, 44, 26, 58, 40, 62].forEach((h, i) => (bars += `<rect x="${250 + i * 22}" y="${100 - h}" width="14" height="${h}" fill="#46f0ff" opacity="${0.35 + i * 0.1}"/>`));
    return `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="#0d1117"/>
      <g font-family="JetBrains Mono, monospace" fill="#8d8d94" font-size="10">
        <text x="20" y="30">CASH ON HAND</text><text x="20" y="62" fill="#fff" font-size="26" font-family="Archivo, sans-serif" font-weight="800">$1.28M</text>
        <text x="20" y="80" fill="#7dff8a">+18.4% QoQ</text><text x="250" y="30">AR AGING</text></g>
      ${bars}
      <g stroke="#fff" stroke-opacity=".06">${[130, 170, 210, 250].map(y => `<line x1="20" x2="380" y1="${y}" y2="${y}"/>`).join("")}</g>
      <polyline points="${pts}" fill="none" stroke="#f3e62f" stroke-width="2.2"/>
      <polygon points="30,250 ${pts} 371,250" fill="#f3e62f" opacity=".08"/></svg>`;
  },
  network() {
    const nodes = [[200, 150, "AGENT"], [80, 70, "PLANS"], [320, 70, "INVOICES"], [70, 230, "RFIs"], [330, 230, "SCHEDULE"], [200, 40, "EMAIL"], [200, 262, "FIELD"]];
    let e = "", n = "";
    nodes.slice(1).forEach(([x, y]) => (e += `<line x1="200" y1="150" x2="${x}" y2="${y}"/>`));
    nodes.forEach(([x, y, l], i) => {
      n += `<circle cx="${x}" cy="${y}" r="${i ? 5 : 11}" fill="${i ? "#46f0ff" : "#f3e62f"}"/>
        <text x="${x}" y="${y + (i ? -12 : 30)}" text-anchor="middle">${l}</text>`;
    });
    return `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="#0b0b0f"/>
      <g stroke="#46f0ff" stroke-opacity=".45" stroke-dasharray="4 4">${e}</g>
      <circle cx="200" cy="150" r="34" fill="none" stroke="#f3e62f" stroke-opacity=".3"/>
      <circle cx="200" cy="150" r="58" fill="none" stroke="#f3e62f" stroke-opacity=".12"/>
      <g font-family="JetBrains Mono, monospace" font-size="10" fill="#c9c9cf">${n}</g></svg>`;
  },
  mesh() {
    // the user's own face mesh, drawn small
    const p = FACE.pts, E = FACE.edges;
    let minX = 1, maxX = 0, minY = 1, maxY = 0;
    for (let i = 0; i < 478; i++) { minX = Math.min(minX, p[i * 3]); maxX = Math.max(maxX, p[i * 3]); minY = Math.min(minY, p[i * 3 + 1]); maxY = Math.max(maxY, p[i * 3 + 1]); }
    const s = 300 / (maxY - minY), ox = 320 - ((minX + maxX) / 2) * s, oy = 30 - minY * s;
    let d = "";
    for (let i = 0; i < E.length; i += 2) {
      const a = E[i] * 3, b = E[i + 1] * 3;
      d += `M${(p[a] * s + ox).toFixed(1)} ${(p[a + 1] * s + oy).toFixed(1)}L${(p[b] * s + ox).toFixed(1)} ${(p[b + 1] * s + oy).toFixed(1)}`;
    }
    return `<svg viewBox="0 0 640 360"><rect width="640" height="360" fill="#07080b"/>
      <path d="${d}" stroke="#46f0ff" stroke-opacity=".55" stroke-width=".7" fill="none"/>
      <g font-family="JetBrains Mono, monospace" font-size="11" fill="#8d8d94">
        <text x="20" y="30">FACE MESH · 478 PTS</text><text x="20" y="46" fill="#46f0ff">IDENTITY: BUILDER</text>
        <text x="620" y="340" text-anchor="end">STATUS: ONLINE</text></g></svg>`;
  },
};

/* ---------- story track ---------- */
const track = $("#track");
track.innerHTML = CONFIG.chapters.map((c, i) => `
  <article class="chapter${c.wide ? " wide" : ""}">
    <div class="card">
      <div class="card-head"><span><i>●</i>${c.tag}</span><span>${String(i + 1).padStart(2, "0")} / ${String(CONFIG.chapters.length).padStart(2, "0")}</span></div>
      <div class="card-media">${ART[c.art] ? ART[c.art]() : ""}</div>
    </div>
    <div>
      <div class="chapter-num">${String(i + 1).padStart(2, "0")}</div>
      <h3 class="chapter-title">${c.title}</h3>
      <p class="chapter-body">${c.body}</p>
    </div>
  </article>`).join("");
const chapters = [...track.children];
const N = chapters.length;
const TICK_SPAN = 92; // % of the rail the ticks spread over
$("#ticks").innerHTML = CONFIG.chapters.map((c, i) => `<li style="position:absolute;left:${(i / (N - 1)) * TICK_SPAN}%"><b>${String(i + 1).padStart(2, "0")}</b>${c.label}</li>`).join("");
const ticks = [...$("#ticks").children];
const firstMachine = CONFIG.chapters.findIndex(c => c.phase === "machine");
if (firstMachine > 0) $(".phase-b").style.left = `${(firstMachine / (N - 1)) * TICK_SPAN}%`;
else $(".phase-b").style.display = "none";

const story = $("#story");
function sizeStory() {
  const overflow = Math.max(0, track.scrollWidth - innerWidth);
  story.style.height = `${innerHeight + overflow}px`;
}
ticks.forEach((t, i) => t.addEventListener("click", () => {
  const top = story.offsetTop + (i / (N - 1)) * (story.offsetHeight - innerHeight);
  scrollTo({ top, behavior: "smooth" });
}));

/* ---------- binary background ---------- */
const bin = $("#binary"), bctx = bin.getContext("2d");
let BW = 0, BH = 0;
const CW = 7, CH = 15;
function sizeBinary() {
  BW = innerWidth; BH = innerHeight;
  bin.width = Math.round(BW * DPR); bin.height = Math.round(BH * DPR);
}
const hash = (a, b, c = 0) => {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
// dark-panel geometry, driven by scroll
const panel = { x: 1e5, top: 0, dim: 1 };
const waveY = (x, t) => panel.top + Math.sin(x * 0.006 + t * 0.6) * 16 + Math.sin(x * 0.017 - t * 0.9) * 7;
const BUCKETS = 24;
function drawBinary(t) {
  const c = bctx;
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  c.fillStyle = "#f6f5f1"; c.fillRect(0, 0, BW, BH);

  // dark panel
  const px = panel.x;
  if (px < BW) {
    c.beginPath(); c.moveTo(px, BH);
    for (let x = px; x <= BW + 20; x += 20) c.lineTo(x, waveY(x, t));
    c.lineTo(BW + 20, BH); c.closePath();
    c.fillStyle = "#0b0b0d"; c.fill();
    // faint grid
    c.save(); c.clip();
    c.strokeStyle = "rgba(255,255,255,.035)"; c.lineWidth = 1; c.beginPath();
    for (let x = 0; x < BW; x += 36) { c.moveTo(x + .5, 0); c.lineTo(x + .5, BH); }
    for (let y = 0; y < BH; y += 36) { c.moveTo(0, y + .5); c.lineTo(BW, y + .5); }
    c.stroke(); c.restore();
  }

  // contour lines made of binary digits
  const cols = Math.ceil(BW / CW) + 1, rows = Math.ceil(BH / CH) + 1;
  const buckets = Array.from({ length: BUCKETS * 2 }, () => []);
  for (let r = 0; r < rows; r++) {
    const y = r * CH, ny = y * 0.0031;
    for (let col = 0; col < cols; col++) {
      const x = col * CW, nx = x * 0.0031;
      const v = Math.sin(nx * 1.7 + t * 0.11 + 1.3 * Math.sin(ny * 1.3 - t * 0.07))
              + Math.sin(ny * 2.1 - t * 0.09 + 1.1 * Math.sin(nx * 0.9 + t * 0.05))
              + 0.6 * Math.sin((nx + ny) * 1.4 + t * 0.13);
      const q = v * 2.1, f = q - Math.floor(q), d = Math.min(f, 1 - f);
      const hr = hash(col, r);
      if (d > 0.06 && hr > 0.006) continue;
      const dark = x >= px && y >= waveY(x, t);
      const hue = ((col / cols) * 280 + (r / rows) * 70 + t * 6) % 360;
      const b = (Math.floor(hue / (360 / BUCKETS)) % BUCKETS) + (dark ? BUCKETS : 0);
      const bit = hash(col, r, Math.floor(t * 1.4 + hr * 17)) > 0.5 ? "1" : "0";
      buckets[b].push(x, y + CH - 4, bit);
    }
  }
  c.font = `500 11px "JetBrains Mono", monospace`;
  for (let b = 0; b < buckets.length; b++) {
    const arr = buckets[b]; if (!arr.length) continue;
    const dark = b >= BUCKETS, hue = (b % BUCKETS) * (360 / BUCKETS);
    c.fillStyle = dark ? `hsla(${hue},85%,62%,${(0.55 * panel.dim).toFixed(3)})` : `hsla(${hue},72%,56%,.5)`;
    for (let i = 0; i < arr.length; i += 3) c.fillText(arr[i + 2], arr[i], arr[i + 1]);
  }
}

/* ---------- machine layer (photo → chrome + live face mesh) ---------- */
const fig = $("#figure"), mcv = $("#machine"), mctx = mcv.getContext("2d");
const machineImg = new Image(); machineImg.src = "assets/machine.webp";
let MW = 0, MH = 0;
function sizeMachine() {
  const r = fig.getBoundingClientRect();
  // use layout size (unaffected by transforms)
  MW = Math.round(fig.offsetWidth * DPR); MH = Math.round(fig.offsetHeight * DPR);
  mcv.width = MW; mcv.height = MH;
}
let faceMinY = 1, faceMaxY = 0, faceMinX = 1, faceMaxX = 0;
for (let i = 0; i < 478; i++) {
  faceMinX = Math.min(faceMinX, FACE.pts[i * 3]); faceMaxX = Math.max(faceMaxX, FACE.pts[i * 3]);
  faceMinY = Math.min(faceMinY, FACE.pts[i * 3 + 1]); faceMaxY = Math.max(faceMaxY, FACE.pts[i * 3 + 1]);
}

function drawMachine(t) {
  const c = mctx, w = MW, h = MH, P = FACE.pts, E = FACE.edges;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, w, h);
  if (machineImg.complete && machineImg.naturalWidth) {
    c.drawImage(machineImg, 0, 0, w, h);
    // occasional horizontal glitch slices
    const g = (t * 0.45) % 1;
    if (g < 0.06) {
      for (let k = 0; k < 5; k++) {
        const sy = hash(k, Math.floor(t * 20)) * h, sh = 4 + hash(k, 7, Math.floor(t * 20)) * 22 * DPR;
        const dx = (hash(k, 3, Math.floor(t * 20)) - 0.5) * 40 * DPR;
        c.drawImage(machineImg, 0, sy / h * machineImg.naturalHeight, machineImg.naturalWidth, sh / h * machineImg.naturalHeight, dx, sy, w, sh);
      }
    }
  }
  // scan band
  const span = faceMaxY - faceMinY;
  const scan = faceMinY - 0.05 + (((t * 0.28) % 1) * (span + 0.1));
  const band = 0.035;

  c.lineWidth = 0.7 * DPR;
  c.strokeStyle = "rgba(90,230,255,.06)";
  c.beginPath();
  const hot = [];
  for (let i = 0; i < E.length; i += 2) {
    const a = E[i] * 3, b = E[i + 1] * 3;
    const ax = P[a] * w, ay = P[a + 1] * h, bx = P[b] * w, by = P[b + 1] * h;
    c.moveTo(ax, ay); c.lineTo(bx, by);
    if (Math.abs((P[a + 1] + P[b + 1]) / 2 - scan) < band) hot.push(ax, ay, bx, by);
  }
  c.stroke();
  c.globalCompositeOperation = "lighter";
  c.strokeStyle = "rgba(120,245,255,.55)"; c.lineWidth = 0.9 * DPR;
  c.beginPath();
  for (let i = 0; i < hot.length; i += 4) { c.moveTo(hot[i], hot[i + 1]); c.lineTo(hot[i + 2], hot[i + 3]); }
  c.stroke();
  // vertices
  const s = 1.3 * DPR;
  for (let i = 0; i < 468; i++) {
    const x = P[i * 3] * w, y = P[i * 3 + 1] * h;
    const near = Math.abs(P[i * 3 + 1] - scan) < band;
    const fl = hash(i, Math.floor(t * 6));
    c.fillStyle = near ? "rgba(220,255,255,.9)" : `rgba(140,240,255,${0.06 + fl * 0.12})`;
    const ss = near ? s * 1.6 : s;
    c.fillRect(x - ss / 2, y - ss / 2, ss, ss);
  }
  // scan line
  const sy = scan * h, x0 = faceMinX * w, x1 = faceMaxX * w;
  const grd = c.createLinearGradient(x0, 0, x1, 0);
  grd.addColorStop(0, "rgba(70,240,255,0)"); grd.addColorStop(0.5, "rgba(70,240,255,.5)"); grd.addColorStop(1, "rgba(70,240,255,0)");
  c.fillStyle = grd; c.fillRect(x0, sy - 1 * DPR, x1 - x0, 2 * DPR);
  // glowing irises (468 / 473 are iris centres)
  for (const k of [468, 473]) {
    const x = P[k * 3] * w, y = P[k * 3 + 1] * h, R = w * 0.04;
    const pulse = 0.75 + Math.sin(t * 3 + k) * 0.25;
    const rg = c.createRadialGradient(x, y, 0, x, y, R);
    rg.addColorStop(0, `rgba(230,255,255,${pulse})`);
    rg.addColorStop(0.18, `rgba(70,240,255,${0.9 * pulse})`);
    rg.addColorStop(1, "rgba(70,240,255,0)");
    c.fillStyle = rg; c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.fill();
  }
  c.globalCompositeOperation = "source-over";
}

/* ---------- pointer / reveal ---------- */
const pointer = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0, last: -1e9, fine: matchMedia("(pointer: fine)").matches };
addEventListener("pointermove", e => {
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.last = performance.now();
  if (e.pointerType === "mouse") pointer.fine = true;
}, { passive: true });
document.addEventListener("pointerleave", () => (pointer.last = -1e9));
// touch: follow the finger (passive, so scrolling still works)
const touch = { x: 0, y: 0, on: false, id: 0 };
addEventListener("touchstart", e => { const t = e.touches[0]; touch.x = t.clientX; touch.y = t.clientY; touch.on = true; touch.id++; }, { passive: true });
addEventListener("touchmove", e => { const t = e.touches[0]; touch.x = t.clientX; touch.y = t.clientY; touch.on = true; }, { passive: true });
addEventListener("touchend", e => { if (!e.touches.length) touch.on = false; }, { passive: true });
addEventListener("touchcancel", () => (touch.on = false), { passive: true });
if (!pointer.fine) $(".hint-move").textContent = "DRAG TO REVEAL";

const reveal = { x: 0, y: 0, r: 0 };
const tilt = { yaw: 0, pitch: 0 };

/* ---------- main loop ---------- */
const stage = $(".stage");
const hl = $(".headline-left"), hr = $(".headline-right"), seam = $(".seam"), giant = $(".giant");
const yawEl = $("#yaw"), pitchEl = $("#pitch"), stateEl = $("#state");
const railFill = $("#railFill");
const hudL = $(".hud-left"), hudR = $(".hud-right");
let lastState = "", lastActive = -1, lastBin = 0;

function frame(now) {
  const t = reduceMotion ? 8 : now / 1000;
  const vw = innerWidth, vh = innerHeight;

  // --- stage progress ---
  const sr = stage.getBoundingClientRect();
  const p = clamp(-sr.top / (sr.height - vh));
  const splitK = smooth(0.08, 0.36, p);
  const coverK = smooth(0.60, 0.84, p);
  const outK = smooth(0.78, 1.0, p);

  // figure layout (untransformed box)
  const fw = fig.offsetWidth, fh = fig.offsetHeight;
  const figLeft = vw / 2 - NOSE_X * fw;
  const faceX = figLeft + NOSE_X * fw;

  // dark panel: slides in from the right edge, parks on the nose, then floods the screen
  panel.x = lerp(lerp(vw + 30, faceX, splitK), -40, coverK);
  panel.top = lerp(vh * 0.15, -60, coverK);
  if (sr.bottom < 0) { panel.x = -40; panel.top = -60; }
  panel.dim = lerp(1, 0.45, clamp(-sr.bottom / vh + 0.4));

  const splitPct = clamp((panel.x - figLeft) / fw * 100, 0, 100);

  // pointer → yaw / pitch / reveal target
  const idle = now - pointer.last > 2500;
  pointer.nx = lerp(pointer.nx, idle ? Math.sin(t * 0.5) * 0.25 : pointer.x / vw - 0.5, 0.06);
  pointer.ny = lerp(pointer.ny, idle ? Math.cos(t * 0.37) * 0.2 : pointer.y / vh - 0.5, 0.06);
  tilt.yaw = pointer.nx * 24; tilt.pitch = -pointer.ny * 16;

  const scale = lerp(1, 0.8, outK);
  const dx = pointer.nx * -14, dy = pointer.ny * -8 - outK * vh * 0.06;
  fig.style.transform = `translateX(${-NOSE_X * 100}%) translate(${dx}px, ${dy}px) scale(${scale})`;
  fig.style.transformOrigin = `${NOSE_X * 100}% 100%`;

  let tx, ty, tr;
  if (touch.on || (!idle && pointer.fine)) {
    // pointer / finger in figure coordinates (account for parallax + scale roughly)
    const box = fig.getBoundingClientRect();
    const ox = touch.on ? touch.x : pointer.x, oy = touch.on ? touch.y : pointer.y;
    tx = (ox - box.left) / box.width * fw;
    ty = (oy - box.top) / box.height * fh;
    tr = fw * 0.16;
  } else {
    tx = fw * (NOSE_X + Math.sin(t * 0.7) * 0.16);
    ty = fh * (0.4 + Math.sin(t * 1.13) * 0.12);
    tr = fw * 0.13;
  }
  tr *= 1 - smooth(0.05, 0.3, p);       // reveal hands over to the split as you scroll
  reveal.x = lerp(reveal.x || tx, tx, 0.14);
  reveal.y = lerp(reveal.y || ty, ty, 0.14);
  reveal.r = lerp(reveal.r, tr, 0.08);

  // shared with ink.js: where the ink should pour from and what colour it is there
  window.STAGE = {
    active: sr.bottom > 0,
    cover: coverK,
    auto: idle || !pointer.fine,
    x: figLeft + reveal.x + dx, y: vh - fh + reveal.y + dy,
    px: pointer.x, py: pointer.y,
    touching: touch.on, tx: touch.x, ty: touch.y, touchId: touch.id,
    isDark: (x, y) => x >= panel.x && y >= waveY(x, t),
    machine: mcv, fig: fig.getBoundingClientRect(),   // ink reveals the robot through this canvas
  };

  fig.style.setProperty("--split", `${splitPct.toFixed(2)}%`);
  fig.style.setProperty("--mx", `${reveal.x.toFixed(1)}px`);
  fig.style.setProperty("--my", `${reveal.y.toFixed(1)}px`);
  fig.style.setProperty("--r", `${reveal.r.toFixed(1)}px`);

  seam.style.opacity = (smooth(0.02, 0.2, splitK) * (1 - coverK) * (0.75 + Math.sin(t * 30) * 0.25 * (hash(Math.floor(t * 8), 1) > 0.8))).toFixed(3);

  const ho = smooth(0.2, 0.36, p) * (1 - smooth(0.56, 0.68, p));
  hl.style.opacity = ho; hr.style.opacity = ho;
  hl.style.transform = `translate(${(1 - ho) * -50}px, -50%)`;
  hr.style.transform = `translate(${(1 - ho) * 50}px, -50%)`;
  if (vw <= 760) { hl.style.transform = `translateX(${(1 - ho) * -40}px)`; hr.style.transform = `translateX(${(1 - ho) * 40}px)`; }

  // left headline: ink on the light side, white once the dark panel passes under it
  const hlLeft = hl.getBoundingClientRect().left, cut = Math.round(panel.x - hlLeft);
  hl.style.backgroundImage = `linear-gradient(90deg, #0d0d0f ${cut}px, #fff ${cut}px)`;
  giant.style.opacity = outK;
  hudL.style.opacity = hudR.style.opacity = 1 - smooth(0.82, 0.92, p);
  giant.style.transform = `translateY(${(1 - outK) * 40}%)`;

  document.body.classList.toggle("is-dark", coverK > 0.5);
  const st = p < 0.08 ? (idle ? "SCANNING" : "TRACKING") : p < 0.6 ? "SPLIT" : "MACHINE";
  if (st !== lastState) { stateEl.textContent = st; lastState = st; }
  yawEl.textContent = (tilt.yaw >= 0 ? "" : "-") + Math.abs(tilt.yaw).toFixed(1);
  pitchEl.textContent = (tilt.pitch >= 0 ? "" : "-") + Math.abs(tilt.pitch).toFixed(1);

  // --- story horizontal scroll ---
  const r2 = story.getBoundingClientRect();
  const q = clamp(-r2.top / Math.max(1, r2.height - vh));
  const overflow = Math.max(0, track.scrollWidth - vw);
  track.style.transform = `translateX(${-q * overflow}px)`;
  railFill.style.width = `${q * TICK_SPAN}%`;
  let best = 0, bestD = Infinity;
  chapters.forEach((el, i) => {
    const b = el.getBoundingClientRect();
    const d = Math.abs(b.left + b.width / 2 - vw / 2);
    if (d < bestD) { bestD = d; best = i; }
  });
  if (best !== lastActive) {
    chapters.forEach((el, i) => el.classList.toggle("active", i === best));
    ticks.forEach((el, i) => el.classList.toggle("on", i <= best));
    lastActive = best;
  }

  // --- canvases (binary ~30fps) ---
  if (now - lastBin > 32 || reduceMotion) { drawBinary(t); lastBin = now; }
  if (sr.bottom > 0 && (splitPct < 100 || reveal.r > 1)) drawMachine(t);

  if (!reduceMotion) requestAnimationFrame(frame);
}

function resize() { sizeBinary(); sizeMachine(); sizeStory(); }
addEventListener("resize", resize);
resize();
if (reduceMotion) {
  addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true });
  addEventListener("resize", () => requestAnimationFrame(frame));
  machineImg.onload = () => requestAnimationFrame(frame);
}
document.fonts?.ready.then(sizeStory);
requestAnimationFrame(frame);
