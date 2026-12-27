/* "Templates": a feature of its own in the studio. It lives in the same page as "Talk to cartoon" and shares only the
   upload input, the toast and the studio's AI/save messages with it, so the 3D path is untouched. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const UI = () => (document.documentElement.lang === "en" ? "en" : "ar"), T = (ar, en) => (UI() === "en" ? en : ar);
const LOGO_URL = "__LOGO__", KAMERA_URL = "__KAMERA__";
const W = 1080, H = 1920;
/* timing taken from the original After Effects projects */
const ez = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const AT = { frame: [0.8, 1.2], logo: [1.43, 1.97], starA: 1.3, starB: 1.6, starBtn: 1.74, boxA: 0.6, boxB: 1.2, btn: [0, 1], title: [0, 2, 0.6], cta: [0.33, 2, 0.6], slide: [[0.6, 1.4], [2.5, 1.4]] };
/* AE text reveal: letters/words arrive one after another over 2 s, with a 0.6 s stagger */
const typed = (a, [st, d, off], i, n) => ez((a - st - (off * i) / Math.max(1, n)) / d * 1.6);
const lum = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255)) / 10; };
const clamp = (v) => Math.max(0, Math.min(1, v)), out = (v) => 1 - Math.pow(1 - clamp(v), 3), back = (v) => { v = clamp(v) - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; };
const PALETTES = [["#cdf51e", "#18182a", "#07103a", "#e3ffd9"], ["#ec4899", "#1d1038", "#3b0a5c", "#ffffff"], ["#ffc93c", "#14110a", "#3a2405", "#fff6dc"], ["#38e8ff", "#07161c", "#062f4a", "#eafcff"], ["#ff5a36", "#f6efe2", "#eadfc8", "#23180f"]];
const S = { on: false, file: null, buf: null, dur: 0, main: null, extra: [], slots: {}, pan: {}, txt: {}, capK: {}, segs: [], tpl: 0, panel: "pick", pals: [PALETTES[0].slice(), null, null, null, null, null, null, null, null, null, null, null, null, null, null], tape1: "", tape2: "", cta: "", title: "", logo: null, logoOn: true, t: 0, playing: false, busy: false };
/* the five layouts, in 1080x1920 units. media: [x,y,w,h] */
const L = [
  { logo: [390, 120], media: [[170, 350, 740, 900]], text: [70, 1290, 940, 370, 150], pill: [146, 1700, 788, 134], bursts: [[1070, 290, 150], [40, 1140, 82]], boxes: [[95, 400, 126], [892, 1150, 126]] },
  { logo: [390, 120], media: [[554, 330, 430, 570], [96, 330, 430, 570], [554, 928, 430, 570], [96, 928, 430, 570]], text: [60, 1520, 960, 185, 100], pill: [146, 1724, 788, 134], bursts: [[10, 210, 150], [62, 1520, 80]], boxes: [[880, 110, 126], [930, 1440, 116]] },
  { logo: [96, 120], media: [[96, 330, 690, 600], [96, 955, 690, 500]], vert: [925, 900, 1100, 150], text: [60, 1475, 960, 230, 104], pill: [146, 1730, 788, 134], bursts: [[905, 250, 80], [20, 955, 130]], boxes: [[934, 100, 126], [930, 1735, 116]] },
  { logo: [390, 100], media: [[96, 320, 430, 660], [554, 320, 430, 660]], badge: [590, 990, 440, 100], text: [70, 1120, 940, 470, 132], pill: [270, 1670, 540, 124], tilt: -7, bursts: [[5, 1500, 100], [1050, 1890, 140]], boxes: [[880, 0, 200], [0, 1740, 180]] },
  { logo: [684, 120], media: [[320, 330, 330, 500], [690, 330, 330, 500], [320, 880, 330, 500], [690, 880, 330, 500]], vert: [155, 1000, 1500, 180], text: [320, 1420, 700, 275, 90], panel: true, pill: [146, 1730, 788, 134], bursts: [[1010, 1700, 70], [10, 1900, 170]], boxes: [[0, 0, 200], [954, 1395, 126]] },
];
/* ---------- media ---------- */
function loadMedia(f) {
  const url = URL.createObjectURL(f);
  return new Promise((ok, no) => {
    if (f.type.startsWith("image/")) { const i = new Image(); i.onload = () => ok({ el: i, url, name: f.name, video: false }); i.onerror = no; i.src = url; return; }
    const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.onloadeddata = () => ok({ el: v, url, name: f.name, video: true, dur: v.duration }); v.onerror = no; v.src = url;
  });
}
let demoM = null;
function demo() {
  if (demoM) return demoM; const c = document.createElement("canvas"); c.width = 720; c.height = 1280; const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 720, 1280); gr.addColorStop(0, "#5b4a8a"); gr.addColorStop(1, "#2a2440"); g.fillStyle = gr; g.fillRect(0, 0, 720, 1280);
  g.fillStyle = "#cbc3e6"; g.beginPath(); g.arc(360, 500, 150, 0, 7); g.fill(); g.beginPath(); g.roundRect(120, 690, 480, 700, 220); g.fill();
  return (demoM = { el: c, video: false });
}
const sources = () => { const l = [S.main, ...S.extra].filter((m) => m && (m.video ? m.el.videoWidth : m.el.width)); return l.length || S.buf ? l : [demo()]; };
const ZOOM = [[1, 0.5, 0.4], [1.3, 0.5, 0.38], [1.15, 0.3, 0.45], [1.42, 0.55, 0.38]];
/* photo boxes: each one drawn on the preview is remembered, so a tap on it can swap that box alone */
let HITS = [];
function slot(g, key, m, x, y, w, h, z, push) {
  key = S.tpl + ":" + key;
  z ||= ZOOM[0]; /* no picture loaded yet */
  const use = S.slots[key] || m, p = S.pan[key], zz = p ? [z[0] * p.k, p.x, p.y] : z;
  if (g.canvas === cv) { const tf = g.getTransform(); HITS.push({ key, w, h, use, z: zz, base: z[0], push, q: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([u, v]) => { const p = tf.transformPoint(new DOMPoint(u, v)); return [p.x, p.y]; }) }); }
  if (use) drawMedia(g, use, x, y, w, h, zz, push);
}
/* the part of the picture that shows in a w x h box: its size in the picture's own pixels */
function view(m, w, h, zz, push) { const e = m.el, mw = e.videoWidth || e.width, mh = e.videoHeight || e.height, k = Math.max(w / mw, h / mh) * zz * push; return { mw, mh, sw: w / k, sh: h / k }; }
function drawMedia(g, m, x, y, w, h, z, push) {
  const [zz, fx, fy] = z, { mw, mh, sw, sh } = view(m, w, h, zz, push);
  g.drawImage(m.el, (mw - sw) * fx, (mh - sh) * fy, sw, sh, x, y, w, h);
}
/* ---------- pages and words ---------- */
/* every upload runs through all the pages of its template, in order (1..5, or A..D). Longer clips go round again.
   Page changes move to the start of the nearest sentence, so a sentence is not cut in half. */
function pages() {
  const d = S.dur || 30, k = S.tpl === 1 || S.tpl === 5 ? 4 : S.tpl === 4 || S.tpl === 9 ? 6 : L.length, n = S.tpl === 15 ? Math.max(6, Math.min(42, Math.round(d / 4))) : S.tpl === 14 ? (d < 18 ? Math.max(3, Math.round(d / 2.5)) : Math.max(9, Math.min(45, Math.round(d / 6 / 9) * 9))) : S.tpl === 13 ? (d < 44 ? Math.max(3, Math.round(d / 2.5)) : Math.max(22, Math.min(44, Math.round(d / 4)))) : S.tpl === 11 || S.tpl === 12 ? Math.max(3, Math.min(45, Math.round(d / 4))) : Math.max(k, Math.round(d / 6 / k) * k), len = d / n, cut = [0];
  for (let i = 1; i < n; i++) { const want = i * len; let at = want, best = len * 0.3; for (const s of S.segs) if (Math.abs(s.start - want) < best) { best = Math.abs(s.start - want); at = s.start; } cut.push(at); }
  cut.push(d); return cut.slice(1).map((b, i) => ({ a: cut[i], b }));
}
const pace = (p) => Math.max(1, 4.5 / Math.max(0.5, p.b - p.a));
const segAt = (t) => { let r = S.segs[0] || null; for (const s of S.segs) if (s.start <= t + 0.15) r = s; return r; }; /* a pause keeps the last sentence on screen */
const rtlOf = (s) => /[\u0590-\u08FF]/.test(s);
const norm = (s) => (s || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
function words(s) { return (s.text || "").split(/\s+/).filter(Boolean); }
function wordStarts(s) {
  const ws = words(s); if (Array.isArray(s.wt) && s.wt.length === ws.length && s.wt.every((v, i) => v >= s.start - 0.3 && v <= s.end && (!i || v >= s.wt[i - 1]))) return s.wt;
  const len = ws.reduce((a, w) => a + w.length + 1, 0); let c = 0; return ws.map((w) => { const t = s.start + (c / len) * (s.end - s.start) * 0.92; c += w.length + 1; return t; });
}
let FAM = `"SwLalezar","IBM Plex Sans Arabic",sans-serif`;
const F = (px) => `${Math.round(px)}px ${FAM}`;
function fit(g, list, maxW, maxH, px) {
  for (; px > 36; px -= 4) { g.font = F(px); const sp = px * 0.28, lines = [[]]; let w = 0, ok = true;
    for (let i = 0; i < list.length; i++) { const ww = g.measureText(list[i]).width; if (ww > maxW) ok = false; if (w && w + sp + ww > maxW) { lines.push([]); w = 0; } lines[lines.length - 1].push({ i, s: list[i], w: ww }); w += (w ? sp : 0) + ww; }
    if (ok && lines.length * px * 1.22 <= maxH) return { px, sp, lines }; }
  g.font = F(36); return { px: 36, sp: 10, lines: [list.map((s, i) => ({ i, s, w: g.measureText(s).width }))] };
}
/* every text on the preview can be tapped: TXT remembers where each one was drawn */
let TXT = [];
function reg(g, key, x, y, w, h) {
  if (g.canvas !== cv || g.globalAlpha < 0.15) return; const tf = g.getTransform(); if (Math.hypot(tf.a, tf.b) * w < 8) return;
  TXT.push({ key, q: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([u, v]) => { const p = tf.transformPoint(new DOMPoint(u, v)); return [p.x, p.y]; }) });
}
/* the person's version of a fixed text: their words and their size */
function own(str) { const key = S.tpl + "|" + str, o = S.txt[key]; return { key, str: o?.text ?? auto(str), k: o?.k ?? 1 }; }
/* the big titles follow the speech: short headlines from the reading, topped up with key words and long words of the sentences */
const headsOf = new WeakMap();
function heads() {
  const segs = S.segs; if (!segs.length) return [];
  let h = headsOf.get(segs);
  if (!h) {
    const seen = new Set(); h = [];
    const add = (w) => { const v = String(w || "").replace(/^[\s.,!?؟،؛:"'()«»-]+|[\s.,!?؟،؛:"'()«»-]+$/g, ""), id = v.toLowerCase(); if (v.length > 1 && v.length <= 24 && !seen.has(id)) { seen.add(id); h.push(v); } };
    (segs.heads || []).forEach(add); segs.forEach((x) => add(x.kw));
    if (h.length < 6) segs.flatMap((x) => x.text.split(/\s+/)).filter((w) => w.length > 3).forEach((w) => h.length < 8 && add(w));
    headsOf.set(segs, h);
  }
  return h;
}
const spoken = (i) => { const h = heads(); return h.length ? h[i % h.length] : null; };
/* template 15's own words, each tied to one of the headlines */
const SPOKEN15 = { "URBAN DESIGN": [0], TRENDY: [1], STORIES: [2], "say it your way": [3], "INSTAGRAM STORY": [1], MODERN: [0], INSTAGRAM: [1], "URBAN STYLE": [2], URBAN: [0], STREET: [1], STYLE: [2], "NEW DROP": [3], "NEW DROP • NEW DROP": [3, "•", 3], SUMMER: [4], "URBAN STREET": [2], MADE: [0], FOR: [1], "KINETIC STORY": [3], "STREET STYLE": [4], COLLECTION: [5], "BIG NEWS": [0], NEW: [1], NOW: [3], STORY: [2], THIS: [5], KINETIC: [0], DESIGN: [1], "KINETIC DESIGN": [0, "•", 1] };
function auto(str) {
  if (S.tpl !== 14 || !S.segs.length) return str;
  /* the two invitations stay invitations, in the script of the speech */
  if (str === "LEARN MORE" || str === "FOLLOW FOR MORE") return /[\u0600-\u06FF]/.test(S.segs[0].text) ? (str === "LEARN MORE" ? "اعرف أكثر" : "تابعنا للمزيد") : str;
  const m = SPOKEN15[str]; return m && heads().length ? m.map((x) => (typeof x === "number" ? spoken(x) : x)).join(" ").toUpperCase() : str;
}
/* the sentence being said: words light up as they are spoken, the key word gets a marker box */
function caption(g, s, t, box, col) {
  const k = S.capK[S.tpl] ?? 1, [x, y0, w, h0, max] = box, h = h0 * Math.max(1, k * k), y = y0 - (h - h0) / 2;
  const ws = words(s), rtl = rtlOf(s.text), st = wordStarts(s), kw = norm(s.kw), { px, sp, lines } = fit(g, ws, w, h, max * k), lh = px * 1.22;
  { const tw = Math.max(1, ...lines.map((l) => l.reduce((a, o) => a + o.w, 0) + sp * (l.length - 1))); reg(g, S.tpl + "|cap|" + S.segs.indexOf(s), x + (w - tw) / 2, y + (h - lines.length * lh) / 2, tw, lines.length * lh); }
  let now = -1; st.forEach((v, i) => { if (t >= v - 0.05) now = i; });
  g.textBaseline = "middle"; g.textAlign = "left"; g.direction = rtl ? "rtl" : "ltr"; g.font = F(px);
  let cy = y + (h - lines.length * lh) / 2 + lh / 2;
  for (const line of lines) {
    const tw = line.reduce((a, o) => a + o.w, 0) + sp * (line.length - 1); let cx = x + (w - tw) / 2; if (rtl) cx += tw;
    for (const o of line) {
      if (rtl) cx -= o.w;
      const isKw = kw && norm(o.s).includes(kw), said = o.i <= now, pop = o.i === now ? 1 + 0.09 * Math.max(0, 1 - (t - st[o.i]) * 5) : 1;
      g.save(); g.translate(cx + o.w / 2, cy); g.scale(pop, pop); g.globalAlpha *= said ? 1 : 0.38;
      if (said && (isKw || o.i === now)) { g.fillStyle = col.accent; g.beginPath(); g.roundRect(-o.w / 2 - 12, -px * 0.56, o.w + 24, px * 1.12, 14); g.fill(); g.fillStyle = col.bg1; } else g.fillStyle = col.text;
      g.fillText(o.s, -o.w / 2 + (rtl ? 0 : 0), 0); g.restore();
      cx += rtl ? -sp : o.w + sp;
    }
    cy += lh;
  }
}
function textIn(g, str0, cx, cy, maxW, px0, color) { const { key, str, k } = own(str0), px = px0 * k, lim = Math.min(1040, maxW * Math.max(1, k)); g.save(); g.direction = rtlOf(str) ? "rtl" : "ltr"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = F(px); let w = g.measureText(str).width, size = px; if (w > lim) { size = (px * lim) / w; g.font = F(size); w = lim; } g.fillStyle = color; g.fillText(str, cx, cy); if (str) reg(g, key, cx - w / 2, cy - size * 0.65, w, size * 1.3); g.restore(); }
function burst(g, x, y, r, rot, col) { g.fillStyle = col; const n = r < 40 ? 14 : 16; for (let i = 0; i < n; i++) { const a = rot + (i * Math.PI * 2) / n, w = ((Math.PI * 2) / n) * 0.27, rr = r * (i % 2 ? 0.84 : 1); g.beginPath(); for (const [d, q] of [[r * 0.14, -0.5], [rr, -0.45], [rr, 0.45], [r * 0.14, 0.5]]) g.lineTo(x + d * Math.cos(a + w * q), y + d * Math.sin(a + w * q)); g.fill(); } }
function arrowBox(g, x, y, s, loop, col, sc) { const k = s / 126; g.save(); g.translate(x + s / 2, y + s / 2); g.scale(k * sc, k * sc); g.translate(-63, -63); g.strokeStyle = col; g.lineWidth = 11; g.strokeRect(6, 6, 114, 114); g.beginPath(); g.rect(12, 12, 102, 102); g.clip(); const u = loop < 0.6 ? ez(loop / 0.6) : 1, out2 = loop > 0.8 ? ez((loop - 0.8) / 0.2) : 0, m = -90 * (1 - u) + 100 * out2; g.translate(m, -m); g.beginPath(); g.moveTo(34, 92); g.lineTo(88, 38); g.moveTo(48, 34); g.lineTo(92, 34); g.lineTo(92, 78); g.stroke(); g.restore(); }
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
/* ---------- one frame ---------- */
function draw(g, t) {
  if (S.tpl === 1) return drawStreet(g, t);
  if (S.tpl === 5) return joined(g, t, drawFashion);
  if (S.tpl === 6) return joined(g, t, drawFintech);
  if (S.tpl === 7) return startupPages(g, t);
  if (S.tpl === 8) return vibrantPages(g, t);
  if (S.tpl === 9) return gonnerPages(g, t);
  if (S.tpl === 10) return podPages(g, t);
  if (S.tpl === 11) return multiPages(g, t);
  if (S.tpl === 12) return digitalPages(g, t);
  if (S.tpl === 13) return logoPages(g, t);
  if (S.tpl === 14) return kineticPages(g, t);
  if (S.tpl === 15) return msPages(g, t);
  if (S.tpl === 2) return joined(g, t, drawNews);
  if (S.tpl === 3) return joined(g, t, drawTennis);
  if (S.tpl === 4) return joined(g, t, drawInsight);
  const col = { accent: S.pals[0][0], bg1: S.pals[0][1], bg2: S.pals[0][2], text: S.pals[0][3] };
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const p = P[pi], a = (t - p.a) * pace(p), l = L[pi % L.length];
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  const bg = g.createLinearGradient(0, 0, W * 0.25, H); bg.addColorStop(0, col.bg1); bg.addColorStop(0.8, col.bg2); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = hexA(col.text, 0.2); { const wx = 20 * Math.sin(t * 3.1) * Math.sin(t * 0.7), wy = 20 * Math.sin(t * 2.6 + 1.3); let k = 0; for (let x = 58 + wx; x < W; x += 96, k++) g.fillRect(x, 0, 3, H * ez(a - k / 30)); k = 0; for (let y = 76 + wy; y < H; y += 96, k++) g.fillRect(0, y, W * ez(a - k / 30), 3); }
  if (S.logoOn && S.logo) { const q = ez((a - AT.logo[0]) / AT.logo[1]), k = Math.min(300 / S.logo.width, 160 / S.logo.height), lw = S.logo.width * k, lh = S.logo.height * k; g.globalAlpha = q; const n = parseInt(col.bg1.slice(1), 16); if (((n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255)) / 10 > 150) { g.fillStyle = col.text; g.beginPath(); g.roundRect(l.logo[0] + (300 - lw) / 2 - 24, l.logo[1] - 20, lw + 48, lh + 40, 28); g.fill(); } g.drawImage(S.logo, l.logo[0] + (300 - lw) / 2, l.logo[1], lw, lh); g.globalAlpha = 1; }
  const src = sources();
  l.media.forEach(([x, y, w, h], i) => {
    const slide = l.vert && l.media.length === 2, at = slide ? AT.slide[i][0] : l.media.length === 1 ? AT.frame[0] : 0.8 + i * 0.3, q = ez((a - at) / (slide ? AT.slide[i][1] : AT.frame[1])); if (q <= 0) return;
    g.save(); if (slide) g.translate(-(x + w) * (1 - q), 0); else { g.translate(x + w / 2, y + h / 2); g.scale(q, q); g.translate(-x - w / 2, -y - h / 2); } g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = "#101018"; g.fillRect(x, y, w, h);
    slot(g, (pi % L.length) + ":" + i, src[(pi + i) % src.length], x, y, w, h, ZOOM[Math.floor(i / src.length) % 4], 1.1 - 0.1 * out((a - at) / 3));
    g.strokeStyle = col.accent; g.lineWidth = 10; g.strokeRect(x, y, w, h); g.restore();
  });
  const s = segAt(t), tq = typed(a, AT.title, 0, 1), tb = l.text;
  g.save(); g.globalAlpha = tq; g.translate(0, 60 * (1 - tq));
  if (l.panel) { g.fillStyle = hexA(col.bg2, 0.92); g.beginPath(); g.roundRect(tb[0], tb[1], tb[2], tb[3], 24); g.fill(); }
  if (s) caption(g, s, t, l.panel ? [tb[0] + 24, tb[1] + 12, tb[2] - 48, tb[3] - 24, tb[4]] : tb, col);
  else textIn(g, S.title || T("سوالفك صارت فيديو", "Your story, as a video"), tb[0] + tb[2] / 2, tb[1] + tb[3] / 2, tb[2] - 40, tb[4], col.text);
  g.restore();
  const big = S.title || (s && (s.kw || "").replace(/[.,!?؟،؛:«»"()]/g, "")) || T("سوالف", "SAWALEF");
  if (l.vert) { const [x, y, len, px] = l.vert; g.save(); g.globalAlpha = tq; g.translate(x + 40 * (1 - tq), y); g.rotate(-Math.PI / 2); textIn(g, big, 0, 0, len, px, col.text); g.restore(); }
  if (l.badge) { const [x, y, w, h] = l.badge, q = back((a - 0.8) / 0.45); if (q > 0 && (s?.kw || S.title)) { g.save(); g.translate(x + w / 2, y + h / 2); g.scale(q, q); g.fillStyle = col.bg2; g.strokeStyle = col.accent; g.lineWidth = 5; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.stroke(); textIn(g, big, 0, 4, w - 60, 52, col.text); g.restore(); } }
  { const [x, y, w, h] = l.pill, q = ez((a - AT.btn[0]) / AT.btn[1]); if (q > 0) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(((l.tilt || 0) * Math.PI) / 180); g.strokeStyle = col.accent; g.lineWidth = 5; g.beginPath(); g.roundRect((-w * q) / 2, (-h * q) / 2, w * q, h * q, (h * q) / 2); g.stroke(); const c = typed(a, AT.cta, 0, 1); g.globalAlpha = c; textIn(g, S.cta || T("تابعنا للمزيد", "Follow for more"), 0, 4 + 30 * (1 - c), w - 200, 58, col.text); g.globalAlpha = 1; const sq = ez(a - AT.starBtn); if (sq > 0) { burst(g, -w / 2 + 70, 0, 32 * sq, t * 0.436, col.accent); burst(g, w / 2 - 70, 0, 32 * sq, t * 0.436, col.accent); } g.restore(); } }
  l.bursts.forEach(([x, y, r], i) => { const q = ez(a - (i % 2 ? AT.starB : AT.starA)); if (q > 0) burst(g, x + 8 * Math.sin(t * 3 + i), y + 8 * Math.cos(t * 2.3 + i), r * q, t * 0.436, col.accent); });
  l.boxes.forEach(([x, y, sz], i) => { const q = ez(a - (i % 2 ? AT.boxB : AT.boxA)); if (q > 0) arrowBox(g, x, y, sz, (a % 2) / 2, col.accent, q); });
  g.restore();
}
/* ---------- template 2: street collage (torn paper, tape strips, glitch headline) ---------- */
const INK = "#141313";
/* [tape 1, tape 2, background, paper] */
const PAL2 = [["#7c3aed", "#ec4899", "#2a1a44", "#f3ead9"], ["#ff5a1f", "#ffd23f", "#2b1a12", "#f6efe2"], ["#0f9d76", "#e0b04a", "#0d2a24", "#f4efe0"], ["#1d4ed8", "#38e8ff", "#0d1838", "#eef4ff"], ["#d11a2a", "#f2f2f2", "#1c1c1c", "#f5f1ea"]];
const ST = [ /* photo [cx,cy,w,h,rot]; head [cy,size]; cap [x,y,w,h]; tapes [cy,rot,colour,which text,height,dir,start] */
  { photo: [540, 650, 760, 1000, -2], head: [1345, 140], cap: [90, 1460, 900, 300], web: [800, 1845], logo: [190, 150], code: [880, 170, 0, 0.5], tapes: [[1205, -5, 0, 0, 92, 1, 1.5]], stars: [[150, 1110, 92, 1, 0.75], [930, 1010, 70, 3, 1.25]] },
  { photo: [430, 1310, 660, 1000, 3], head: [590, 148], cap: [70, 170, 800, 300], web: [290, 75], logo: [930, 85], tapes: [[1080, 23, 1, 0, 92, 1, 0.5], [1810, -10, 0, 1, 130, -1, 2]], stars: [[930, 750, 110, 0, 0.75], [890, 1500, 80, 3, 1.25]] },
  { photo: [540, 650, 720, 960, 2], head: [1370, 148], cap: [90, 1490, 900, 320], web: [810, 75], logo: [180, 110], tapes: [[1150, 7, 1, 0, 80, 1, 1], [1232, -4, 3, 1, 80, -1, 1.25]], stars: [[190, 1020, 95, 0, 0.75], [905, 1245, 100, 3, 2]] },
  { photo: [540, 860, 800, 860, -2], head: [270, 170], cap: [90, 1420, 900, 270], web: [280, 1825], logo: [830, 1780], code: [890, 1260, -6, 1.37], tapes: [[1335, 4, 0, 0, 96, 1, 0.87], [1735, -6, 1, 1, 80, -1, 2.17]], stars: [[180, 500, 90, 1, 0.5]] },
];
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function torn(g, w, h, seed, a) { let k = seed * 100; const j = () => rnd(k++) * a; g.beginPath(); g.moveTo(-w / 2, -h / 2 + j()); for (let x = 22; x < w; x += 22) g.lineTo(-w / 2 + x, -h / 2 + j()); for (let y = 0; y < h; y += 22) g.lineTo(w / 2 - j(), -h / 2 + y); for (let x = w; x > 0; x -= 22) g.lineTo(-w / 2 + x, h / 2 - j()); for (let y = h; y > 0; y -= 22) g.lineTo(-w / 2 + j(), -h / 2 + y); g.closePath(); }
function star6(g, r, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, q = i % 2 ? r * 0.32 : r; g.lineTo(q * Math.cos(a), q * Math.sin(a)); } g.fill(); }
function drawStreet(g, t) {
  const [c1, c2, deep, paper] = S.pals[1], cols = [c1, c2, deep, paper];
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const a = (t - P[pi].a) * pace(P[pi]), n = pi % 4, l = ST[n];
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  const bg = g.createRadialGradient(540, 600, 0, 540, 600, 1500); bg.addColorStop(0, deep); bg.addColorStop(0.75, INK); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,255,255,.13)"; for (let i = 0; i < 520; i++) g.fillRect(rnd(i) * W, rnd(i + 999) * H, 2 + (i % 3) * 2, 2 + (i % 3) * 2);
  /* photo drops in, turning into place, then breathes like wiggle(1, 5) */
  { const [cx, cy, w, h, r] = l.photo, q = ez(a / 1.6), src = sources(); g.save(); g.translate(cx + 5 * Math.sin(t * 2.1), cy - 1700 * (1 - q) + 5 * Math.sin(t * 1.7)); g.rotate(((r + (n % 2 ? -70 : 40) * (1 - q) + 0.5 * Math.sin(t * 1.4)) * Math.PI) / 180);
    g.shadowColor = "#0009"; g.shadowBlur = 30; g.shadowOffsetY = 18; g.fillStyle = paper; torn(g, w, h, n + 1, 14); g.fill(); g.shadowColor = "transparent";
    g.save(); torn(g, w - 52, h - 52, n + 10, 10); g.clip(); g.fillStyle = "#101018"; g.fillRect(-w / 2, -h / 2, w, h); slot(g, n, src[pi % src.length], -w / 2 + 26, -h / 2 + 26, w - 52, h - 52, ZOOM[src.length > 1 ? 0 : pi % 2], 1.08 - 0.08 * ez(a / 6)); g.restore();
    g.rotate(-0.07); g.fillStyle = "rgba(233,217,168,.8)"; g.fillRect(-90, -h / 2 - 22, 180, 52); g.restore(); }
  const s = segAt(t);
  l.tapes.forEach(([cy, rot, ci, ti, th, dir, at]) => { const q = ez((a - Math.min(at, 1)) / 1.2); if (q <= 0) return; const mine = own((ti ? S.tape2 : S.tape1) || (ti ? T("سوالف ستوديو", "Sawalef Studio") : T("حوّل كلامك لكرتون", "Talk to cartoon"))), word = mine.str;
    g.save(); g.translate(540 + dir * 1700 * (1 - q), cy); g.rotate((rot * Math.PI) / 180); g.shadowColor = "#0007"; g.shadowBlur = 20; g.fillStyle = cols[ci]; g.fillRect(-850, -th / 2, 1700, th); g.shadowColor = "transparent"; reg(g, mine.key, -850, -th / 2, 1700, th); g.beginPath(); g.rect(-850, -th / 2, 1700, th); g.clip();
    g.font = F(th * 0.62 * mine.k); g.textAlign = "left"; g.textBaseline = "middle"; g.direction = rtlOf(word) ? "rtl" : "ltr"; const unit = word + "  ✦  ", uw = g.measureText(unit).width; g.fillStyle = ci === 3 || lum(cols[ci]) > 150 ? INK : paper; for (let x = -850 - uw + ((((dir * t * 70) % uw) + uw) % uw); x < 850; x += uw) g.fillText(unit, x, 4); g.restore(); });
  /* headline: the key word of the sentence, arriving with a glitch */
  { const [cy, size0] = l.head, mine = own(S.title || (s && (s.kw || "").replace(/[.,!?؟،؛:«»"()]/g, "")) || T("سوالفك صارت كرتون", "Your story, drawn")), big = mine.str, size = size0 * mine.k, at = s ? Math.max(P[pi].a, s.start) : P[pi].a, b = t - at, p = out(b / 0.6), j = (b >= 0 && b < 0.6 ? 1 - p : 0) + (t % 3 < 0.14 ? 0.35 : 0);
    g.save(); g.globalAlpha = clamp(a / 0.4); g.translate(540 + Math.sin(t * 91) * 60 * j, cy + 40 * (1 - p)); g.transform(1, 0, Math.tan((Math.sin(t * 57) * 14 * j * Math.PI) / 180), 1, 0, 0);
    g.direction = rtlOf(big) ? "rtl" : "ltr"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = F(size); const w = g.measureText(big).width; if (w > 960) g.font = F((size * 960) / w); reg(g, mine.key, -Math.min(w, 960) / 2, -size / 2, Math.min(w, 960), size);
    for (const [dx, dy, c] of [[0, 7, INK], [7, 0, c1], [-7, 0, c2], [0, 0, paper]]) { g.fillStyle = c; g.fillText(big, dx, dy); } g.restore(); }
  /* torn paper strip with the sentence being said */
  { const [x, y, w, h] = l.cap, q = ez((a - 0.4) / 0.8); if (q > 0) { g.save(); g.globalAlpha = q; g.translate(0, 80 * (1 - q)); g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-0.017); g.fillStyle = paper; torn(g, w, h, n + 20, 11); g.fill(); g.restore();
    const col = { text: INK, accent: c1, bg1: lum(c1) > 150 ? INK : paper };
    if (s) caption(g, s, t, [x + 34, y + 20, w - 68, h - 40, 70], col); else textIn(g, T("ارفع مقطعك، وكلامك يظهر هنا", "Upload your clip, your words appear here"), x + w / 2, y + h / 2, w - 60, 52, INK); g.restore(); } }
  if (l.code) { const [cx, cy, r, at] = l.code, q = ez((a - at) / 1.2); if (q > 0) { g.save(); g.translate(cx, cy); g.rotate(((r + 51 * (1 - q)) * Math.PI) / 180); g.scale(q, q); g.fillStyle = paper; g.fillRect(-160, -70, 320, 140); g.fillStyle = INK; for (let x = -146, i = 0; x < 140; i++) { const bw = [4, 4, 8, 12][Math.floor(rnd(i) * 4)]; g.fillRect(x, -58, bw, 92); x += bw + (rnd(i + 50) > 0.5 ? 5 : 8); } g.font = "22px monospace"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.direction = "ltr"; g.fillText("SAWALEF", 0, 60); g.restore(); } }
  l.stars.forEach(([x, y, r, ci, at], i) => { const q = ez((a - at) / 1); if (q > 0) { g.save(); g.translate(x + 6 * Math.sin(t * 3 + i), y + 6 * Math.sin(t * 2.3 + i)); g.rotate(t * (i % 2 ? -0.35 : 0.44)); star6(g, r * q * (1 + 0.06 * Math.sin(t * 4 + i)), cols[ci]); g.restore(); } });
  if (S.logoOn && S.logo) { const k = Math.min(260 / S.logo.width, 150 / S.logo.height), lw = S.logo.width * k, lh = S.logo.height * k; g.globalAlpha = ez((a - 0.3) / 0.8); g.drawImage(S.logo, l.logo[0] - lw / 2, l.logo[1] - lh / 2, lw, lh); g.globalAlpha = 1; }
  { const [cx, cy] = l.web, q = ez((a - 1.2) / 0.8), str = S.cta || "sawalef.site"; if (q > 0) { g.save(); g.globalAlpha = q; g.translate(cx, cy + 60 * (1 - q)); g.fillStyle = INK; g.strokeStyle = paper; g.lineWidth = 4; g.beginPath(); g.roundRect(-215, -37, 430, 74, 40); g.fill(); g.stroke(); textIn(g, str, 0, 3, 390, 42, paper); g.restore(); } }
  g.restore();
}
/* ---------- template 3: breaking news (timing from the original After Effects project; its world map was not included) ---------- */
/* [main, dark, background, text] */
const PAL3 = [["#d90f1f", "#0b0b10", "#000000", "#ffffff"], ["#0a5bd8", "#071427", "#020812", "#ffffff"], ["#d9a300", "#14110a", "#050402", "#ffffff"], ["#0f8a5f", "#08201a", "#020b08", "#ffffff"], ["#7c3aed", "#160d2b", "#08040f", "#ffffff"]];
/* photo [x,y,w,h] start and grown; tag [y] = the BREAKING bar; head = sentence box; more = button; top = date/source line */
const NW = [
  { photo: [[0, 770, 1080, 730], [0, 700, 1080, 990]], grow: 5.5, top: 190, tag: 420, head: [60, 500, 960, 230, 82], more: 1590, foot: 1780 },
  { photo: [[0, 860, 1080, 1060], [70, 960, 940, 800]], grow: 1.77, top: 190, tag: 330, head: [60, 420, 960, 290, 92], more: 810, foot: 1850 },
  { photo: [[0, 870, 1080, 870], [0, 820, 1080, 1020]], grow: 4.5, top: 760, tag: 250, head: [60, 340, 960, 300, 92], more: 1880, foot: 1780 },
  { photo: [[0, 0, 1080, 1920], [0, 0, 1080, 1920]], grow: 1.7, top: 1430, tag: 1000, head: [60, 1080, 960, 310, 92], more: 1590, foot: 1800, full: true },
  { photo: [[0, 760, 1080, 790], [0, 700, 1080, 1090]], grow: 6, top: 190, tag: 360, head: [60, 440, 960, 260, 86], more: 1620, foot: 1800, live: true },
];
function mapDots(g, t, col) { g.fillStyle = hexA(col, 0.16); const dx = (t * 9) % 36; for (let y = 60; y < H; y += 36) for (let x = -36; x < W + 36; x += 36) { const v = Math.sin(x * 0.011) + Math.sin(y * 0.017 + 1.7) + Math.sin((x + y) * 0.0063); if (v > 0.55) g.fillRect(x + dx, y, 9, 9); } }
/* text that rises out of a mask, like the percent-offset reveal */
function rise(g, a, at, x, y, h, fn) { const q = ez((a - at) / 1.1); if (q <= 0) return; const m = Math.max(1, (S.capK[S.tpl] ?? 1) ** 3); g.save(); g.beginPath(); g.rect(x - W, y - h * m, W * 2, h * 2 * m); g.clip(); g.translate(0, (1 - q) * h * 1.6); fn(); g.restore(); }
/* pages of templates 3 and 4 run as one video: the finished page slides away over the next one, which is already part-built */
const LEAD = 1.2, CUT = 0.6;
let prevCv = null;
function joined(g, t, page) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const local = t - P[pi].a;
  page(g, t, pi, local * pace(P[pi]) + (pi ? LEAD : 0), segAt(t));
  if (!pi || local >= CUT) return;
  const cw = g.canvas.width, ch = g.canvas.height; prevCv ||= document.createElement("canvas"); if (prevCv.width !== cw || prevCv.height !== ch) { prevCv.width = cw; prevCv.height = ch; }
  const q = pi - 1, end = P[pi].a - 1 / 30;
  page(prevCv.getContext("2d"), t, q, (end - P[q].a) * pace(P[q]) + (q ? LEAD : 0), segAt(end));
  const x = ez(local / CUT) * cw * 1.09;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(prevCv, x, 0); g.fillStyle = S.pals[S.tpl][0]; g.fillRect(x - cw * 0.09, 0, cw * 0.09, ch); g.restore();
}
function drawNews(g, t, pi, a, s) {
  const [main, dark, back2, ink] = S.pals[2];
  const n = pi % 5, l = NW[n], src = sources();
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  g.fillStyle = back2; g.fillRect(0, 0, W, H); mapDots(g, t, ink);
  const q = ez((a - l.grow) / 1.4), box = l.photo[0].map((v, i) => v + (l.photo[1][i] - v) * q), [x, y, w, h] = box, open = ez(a / 1.3);
  g.save(); g.beginPath(); if (l.full) g.rect(0, 0, W, H); else g.rect(x, y + (h * (1 - open)) / 2, w, h * open); g.clip(); g.fillStyle = dark; g.fillRect(x, y, w, h); slot(g, n, src[pi % src.length], x, y, w, h, ZOOM[src.length > 1 ? 0 : pi % 2], 1 + 0.12 * ez(a / 7)); g.restore();
  if (l.full) { const gr = g.createLinearGradient(0, 700, 0, H); gr.addColorStop(0, hexA(back2, 0)); gr.addColorStop(0.3, hexA(back2, 0.82)); gr.addColorStop(1, hexA(back2, 0.92)); g.globalAlpha = ez(a / 1.13); g.fillStyle = gr; g.fillRect(0, 700, W, H - 700); g.globalAlpha = 1; }
  else { g.fillStyle = main; g.fillRect(x, y - 10 + (h * (1 - open)) / 2, w * ez(a / 0.8), 10); }
  /* date and source */
  { const day = new Date().toLocaleDateString("ar", { day: "numeric", month: "long", year: "numeric", calendar: "gregory" }), site = S.cta || "sawalef.site";
    rise(g, a, 0.87, 540, l.top, 40, () => { g.font = F(44); g.textBaseline = "middle"; g.fillStyle = ink; g.direction = "rtl"; g.textAlign = "right"; g.fillText(day, W - 70, l.top); g.direction = "ltr"; g.textAlign = "left"; g.fillText(site, 70, l.top); }); }
  /* the BREAKING bar slides in from the side */
  { const label = S.tape1 || T("خبر عاجل", "BREAKING NEWS"), sq = ez((a - (n === 3 ? 0.53 : 0.2)) / 0.97); if (sq > 0) { g.save(); g.font = F(96); const tw = Math.min(900, g.measureText(label).width) + 80; g.translate(W - 60 + (1 - sq) * (tw + 80), l.tag); g.fillStyle = main; g.fillRect(-tw, -66, tw, 132); g.fillStyle = ink; g.fillRect(8, -66, 16, 132); textIn(g, label, -tw / 2, 6, tw - 60, 96, "#fff"); g.restore(); } }
  /* three pulsing bars (loopOut shapes in the original) */
  { const bx = 70, by = l.tag; g.fillStyle = main; for (let i = 0; i < 3; i++) { const u = ((a + 3 - [1, 0.33, 0.8][i]) % 3), k = u < 0.97 ? ez(u / 0.97) : u < 2 ? 1 : 1 - ez((u - 2) / 0.97); g.fillRect(bx, by - 46 + i * 36, 40 + 90 * k, 20); } }
  if (l.live) { const k = back((a - 0.4) / 0.9); if (k > 0) { g.save(); g.translate(170, l.tag + 130); g.scale(k, k); g.fillStyle = main; g.beginPath(); g.roundRect(-100, -34, 200, 68, 34); g.fill(); g.fillStyle = "#fff"; g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t * 3)); g.beginPath(); g.arc(58, 0, 11, 0, 7); g.fill(); g.globalAlpha = 1; textIn(g, T("جديد", "NEW"), -20, 4, 110, 46, "#fff"); g.restore(); } }
  /* what is being said is the headline */
  { const [hx, hy, hw, hh, max] = l.head; rise(g, a, 0.5, 540, hy + hh / 2, hh / 2 + 20, () => { const col = { text: ink, accent: main, bg1: lum(main) > 150 ? dark : "#ffffff" }; if (s) caption(g, s, t, [hx, hy, hw, hh, max], col); else textIn(g, S.title || T("عنوان خبرك يظهر هنا", "Your headline appears here"), 540, hy + hh / 2, hw, max, ink); }); }
  /* category chip and "follow" button */
  { const chip = S.title || (s && (s.kw || "").replace(/[.,!?؟،؛:«»"()]/g, "")), k = back((a - 1.27) / 0.97); if (chip && k > 0) { const cy = l.more, pulse = a > 2.3 ? 1 - 0.05 * Math.abs(Math.sin((a - 2.3) * 2.4)) : 1; g.save(); g.translate(n === 1 ? 790 : 300, Math.min(cy, 1840)); g.scale(k * pulse, k * pulse); g.fillStyle = main; g.beginPath(); g.roundRect(-220, -52, 440, 104, 12); g.fill(); textIn(g, chip, 0, 5, 390, 58, "#fff"); g.restore(); } }
  /* ticker along the bottom */
  { const mine = own(S.tape2 || T("تابعنا للمزيد", "Follow for more")), word = mine.str, k = ez((a - 0.8) / 0.9); if (k > 0 && n !== 2) { const cy = Math.min(1875, l.foot + 85); g.save(); g.translate(0, (1 - k) * 200); g.fillStyle = dark; g.fillRect(0, cy - 40, W, 80); g.fillStyle = main; g.fillRect(0, cy - 44, W, 6); reg(g, mine.key, 0, cy - 40, W, 80); g.beginPath(); g.rect(0, cy - 40, W, 80); g.clip(); g.font = F(46 * mine.k); g.textAlign = "left"; g.textBaseline = "middle"; g.direction = rtlOf(word) ? "rtl" : "ltr"; g.fillStyle = ink; const unit = word + "   •   ", uw = g.measureText(unit).width; for (let tx = -uw + ((t * 90) % uw); tx < W; tx += uw) g.fillText(unit, tx, cy + 4); g.restore(); } }
  if (S.logoOn && S.logo) { const k = Math.min(200 / S.logo.width, 100 / S.logo.height), lw = S.logo.width * k, lh = S.logo.height * k; g.globalAlpha = ez((a - 0.3) / 0.8); g.drawImage(S.logo, 540 - lw / 2, 90 - lh / 2, lw, lh); g.globalAlpha = 1; }
  g.restore();
}
/* ---------- template 4: tennis / sport (positions and timing from the original After Effects project) ---------- */
/* [main, second, background, text] */
const PAL4 = [["#c6f432", "#0f7a52", "#06231b", "#ffffff"], ["#ffd23f", "#1d4ed8", "#08163a", "#ffffff"], ["#ff6a2b", "#8a2c12", "#1c0b06", "#fff6ee"], ["#38e8ff", "#6d28d9", "#140b2e", "#ffffff"], ["#e11d48", "#3f3f46", "#0c0c0f", "#ffffff"]];
/* img = photo [x,y,w,h]; chip [x,y]; head = sentence box; line [x,y]; btn [x,y]; balls [x,y,r,start] */
const TN = [
  { img: [0, 850, 920, 900], at: 0.37, chip: [760, 215], head: [60, 290, 960, 390, 98], line: [540, 760], btn: [800, 1815], balls: [[1080, 1997, 300, 0.57], [1000, 330, 120, 1.37]] },
  { img: [150, 190, 930, 720], at: 2.04, chip: [760, 120], head: [60, 970, 960, 390, 98], line: [540, 1500], btn: [300, 1680], balls: [[40, 960, 230, 0.6], [1070, 1960, 270, 0.57]] },
  { img: [0, 1110, 1080, 810], at: 0.3, chip: [760, 190], head: [60, 270, 960, 370, 98], line: [540, 720], btn: [540, 990], balls: [[1060, 1090, 180, 0.2], [-60, -40, 260, 1.37]] },
  { img: [0, 0, 1080, 1920], at: 0, chip: [760, 180], head: [60, 1010, 960, 360, 98], line: [540, 1450], btn: [540, 1650], balls: [[1080, 650, 220, 2.8], [-10, 1880, 260, 0.43]], full: true },
  { img: [370, 610, 710, 910], at: 0.27, chip: [780, 1720], head: [60, 90, 960, 420, 96], line: [540, 560], btn: [330, 1545], balls: [[800, 1830, 150, 0], [-70, -60, 250, 1.37]] },
];
/* a tennis ball: felt disc with two seams */
function ball(g, x, y, r, col, seam, rot) { if (r <= 1) return; g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.clip(); g.strokeStyle = seam; g.lineWidth = r * 0.09; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * r * 1.35, 0, r * 1.02, 0, 7); g.stroke(); } g.restore(); }
function drawTennis(g, t, pi, a, s) {
  const [main, second, back2, ink] = S.pals[3];
  const n = pi % 5, l = TN[n], src = sources();
  const onMain = lum(main) > 150 ? back2 : "#ffffff";
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  g.fillStyle = back2; g.fillRect(0, 0, W, H);
  /* court lines drawn faintly behind everything */
  { const k = ez(a / 1.6); g.strokeStyle = hexA(ink, 0.1); g.lineWidth = 8; g.strokeRect(90, 960 - 850 * k, 900, 1700 * k); g.beginPath(); g.moveTo(90, 560); g.lineTo(90 + 900 * k, 560); g.moveTo(90, 1360); g.lineTo(90 + 900 * k, 1360); g.moveTo(540, 560); g.lineTo(540, 560 + 800 * k); g.stroke(); }
  /* photo: a colour block opens first, then the picture settles (130% > 90% > 100%) */
  { const at = pi ? Math.min(l.at, 0.3) : l.at, [x, y, w, h] = l.img, q = ez((a - at) / 0.93), z = a - at < 1.37 ? 1.3 - 0.4 * ez((a - at) / 1.37) : 0.9 + 0.12 * ez((a - at - 1.37) / 5);
    if (q > 0) {
      if (!l.full) { g.fillStyle = main; g.beginPath(); g.roundRect(x + (x > 0 ? -30 : 30), y - 30, w, h * q, 46); g.fill(); }
      g.save(); g.beginPath(); if (l.full) g.rect(0, 0, W, H * q); else g.roundRect(x, y + h * (1 - q), w, h * q, 46); g.clip(); g.fillStyle = second; g.fillRect(x, y, w, h); slot(g, n, src[pi % src.length], x, y, w, h, ZOOM[src.length > 1 ? 0 : pi % 2], Math.max(1, z)); g.restore();
    } }
  if (l.full) { const gr = g.createLinearGradient(0, 640, 0, H); gr.addColorStop(0, hexA(back2, 0)); gr.addColorStop(0.32, hexA(back2, 0.84)); gr.addColorStop(1, hexA(back2, 0.95)); g.globalAlpha = ez(a / 1.84); g.fillStyle = gr; g.fillRect(0, 640, W, H - 640); g.globalAlpha = 1; }
  /* bouncing balls (ping-pong scale in the original) */
  for (let i = 0; i < l.balls.length; i++) { const [x, y, r, st] = l.balls[i], u = a - st; if (u <= 0) continue; const k = u < 1.43 ? ez(u / 1.43) : 1 - 0.05 * (1 - Math.cos((u - 1.43) * 2.2)); ball(g, x, y, r * k, i ? second : main, hexA(ink, 0.85), t * 0.5 + i * 2); }
  /* dashed trajectory line, marching */
  { const k = ez((a - 0.4) / 1.57); if (k > 0) { g.save(); g.strokeStyle = main; g.lineWidth = 7; g.setLineDash([30, 24]); g.lineDashOffset = t * 50; g.beginPath(); g.moveTo(90, l.line[1]); for (let i = 1; i <= 30; i++) { const u = (i / 30) * k; g.lineTo(90 + 900 * u, l.line[1] - Math.sin(u * Math.PI) * 34); } g.stroke(); g.restore(); ball(g, 90 + 900 * k, l.line[1] - Math.sin(k * Math.PI) * 34, 24, main, onMain, t * 4); } }
  /* small label */
  { const label = S.tape1 || T("رياضتك وفريقك", "Your team sport"), k = back((a - 0.57) / 0.9); if (k > 0) { g.save(); g.font = F(46); const tw = Math.min(520, g.measureText(label).width) + 70; g.translate(l.chip[0], l.chip[1]); g.scale(k, k); g.fillStyle = second; g.beginPath(); g.roundRect(-tw / 2, -44, tw, 88, 44); g.fill(); textIn(g, label, 0, 4, tw - 50, 46, "#fff"); g.restore(); } }
  /* what is being said is the headline */
  { const [hx, hy, hw, hh, max] = l.head; rise(g, a, 0.63, 540, hy + hh / 2, hh / 2 + 20, () => { if (s) caption(g, s, t, [hx, hy, hw, hh, max], { text: ink, accent: main, bg1: onMain }); else textIn(g, S.title || T("عنوانك يظهر هنا", "Your headline appears here"), 540, hy + hh / 2, hw, max, ink); }); }
  /* call to action */
  { const label = S.cta || "sawalef.site", k = back((a - 1.84) / 0.93); if (k > 0) { const pulse = a > 2.8 ? 1 - 0.05 * Math.abs(Math.sin((a - 2.8) * 2.4)) : 1; g.save(); g.translate(l.btn[0], l.btn[1]); g.scale(k * pulse, k * pulse); g.fillStyle = main; g.beginPath(); g.roundRect(-220, -55, 440, 110, 55); g.fill(); textIn(g, label, 0, 5, 380, 56, onMain); g.restore(); } }
  /* optional second line under the headline */
  { const word = S.tape2 || S.title; if (word) rise(g, a, 1.37, 540, l.line[1] + 70, 40, () => textIn(g, word, 540, l.line[1] + 70, 900, 50, ink)); }
  if (S.logoOn && S.logo) { const k = Math.min(200 / S.logo.width, 100 / S.logo.height), lw = S.logo.width * k, lh = S.logo.height * k, lx = n === 4 ? 70 : 80, ly = n === 4 ? 1720 : n === 1 ? 120 : n === 2 ? 190 : n === 3 ? 180 : 215; g.globalAlpha = ez((a - 0.3) / 0.8); g.drawImage(S.logo, lx, ly - lh / 2, lw, lh); g.globalAlpha = 1; }
  g.restore();
}
/* ---------- template 5: market insight, six pages (positions and timing from the original After Effects project; its pictures, figures and texts were not used) ---------- */
/* [main, ink, background, card] */
const PAL5 = [["#2f6bff", "#0d1b2a", "#dce9fb", "#ffffff"], ["#0f9d76", "#0b241c", "#e2f4ec", "#ffffff"], ["#e4572e", "#2a1710", "#fbeadf", "#ffffff"], ["#7c3aed", "#1a1030", "#ece5fb", "#ffffff"], ["#d9a300", "#f7f7f7", "#111318", "#23262e"]];
/* head = sentence box; win = photo windows [x,y,w,h,appear] */
const MI = [
  { head: [60, 330, 960, 440, 100], win: [[90, 830, 900, 620, 0.85]] },
  { head: [60, 250, 960, 280, 96], win: [[70, 780, 455, 440, 0.4], [555, 780, 455, 440, 0.55]] },
  { head: [60, 290, 960, 470, 104], win: [[90, 990, 900, 540, 0.4]] },
  { head: [60, 260, 960, 380, 100], win: [[70, 680, 455, 700, 0.4], [555, 760, 455, 700, 0.55]] },
  { head: [60, 280, 960, 430, 96], win: [[90, 760, 900, 500, 0.4]] },
  { head: [60, 290, 960, 440, 100], win: [[90, 800, 900, 640, 0.6]] },
];
const clean = (w) => (w || "").replace(/[.,!?؟،؛:«»"()]/g, "");
function plate(g, x, y, w, h, r, col, k = 1) { if (k <= 0) return; g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.shadowColor = "rgba(10,20,40,.16)"; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, r); g.fill(); g.restore(); }
/* a line globe whose strokes draw themselves */
function globe(g, x, y, r, col, q, rot) { if (q <= 0) return; g.save(); g.translate(x, y); g.strokeStyle = col; g.lineWidth = 5; const end = Math.PI * 2 * q; g.beginPath(); g.arc(0, 0, r, 0, end); g.stroke(); for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, 0, Math.max(1, r * Math.abs(Math.cos(rot + (i * Math.PI) / 3))), r, 0, 0, end); g.stroke(); } for (const v of [-0.5, 0, 0.5]) { const hw = Math.sqrt(1 - v * v) * r; g.beginPath(); g.moveTo(-hw, v * r); g.lineTo(-hw + 2 * hw * q, v * r); g.stroke(); } g.restore(); }
function drawInsight(g, t, pi, a, s) {
  const [main, ink, back3, paper] = S.pals[4];
  const n = pi % 6, l = MI[n], src = sources(), onMain = lum(main) > 150 ? "#111318" : "#ffffff";
  /* key words of the sentences from this page on, for the tabs and answer cards */
  const words = []; for (let i = 0; i < S.segs.length && words.length < 3; i++) { const w = clean(S.segs[(Math.max(0, S.segs.indexOf(s)) + i) % S.segs.length].kw); if (w && !words.includes(w)) words.push(w); }
  [T("الفكرة", "Idea"), T("الجديد", "New"), T("الخلاصة", "Takeaway")].forEach((w) => { if (words.length < 3 && !words.includes(w)) words.push(w); });
  const key = S.title || clean(s && s.kw) || words[0];
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  g.fillStyle = back3; g.fillRect(0, 0, W, H);
  { g.fillStyle = hexA(ink, 0.07); const off = (t * 14) % 60; for (let y = -60 + off; y < H; y += 60) for (let x = 30; x < W; x += 60) g.fillRect(x, y, 5, 5); }
  if (n === 1) globe(g, 900, 640, 150, hexA(main, 0.55), ez((a - 0.5) / 1.2), t * 0.6);
  if (n === 3) globe(g, 110, 560, 170, hexA(main, 0.45), ez((a - 0.9) / 1.0), t * 0.6);
  if (n === 5) globe(g, 540, 1920 - 200 * ez((a - 0.38) / 1.2), 420, hexA(main, 0.4), 1, t * 0.8);
  /* header: brand pill and address */
  { const k = ez((a - 0.27) / 0.9), label = S.tape1 || T("رؤية السوق", "Market insight"); g.globalAlpha = k; g.font = F(42); const tw = Math.min(430, g.measureText(label).width); plate(g, W - 130 - tw, 112, tw + 70, 84, 42, paper); textIn(g, label, W - 95 - tw / 2, 158, tw + 10, 42, ink); g.globalAlpha = 1;
    if (S.logoOn && S.logo) { const f = Math.min(190 / S.logo.width, 66 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; g.globalAlpha = k; plate(g, 60, 112, lw + 50, 84, 22, "#111318"); g.drawImage(S.logo, 85, 154 - lh / 2, lw, lh); g.globalAlpha = 1; } }
  /* what is being said is the headline, inside a selection box with a caret */
  { const [hx, hy, hw, hh, max] = l.head, q = ez((a - 0.35) / 0.9); if (q > 0) { g.fillStyle = hexA(main, 0.09); g.fillRect(hx + hw * (1 - q), hy, hw * q, hh); g.strokeStyle = main; g.lineWidth = 4; g.strokeRect(hx + hw * (1 - q), hy, hw * q, hh); g.fillStyle = main; for (const [cx, cy] of [[hx + hw * (1 - q), hy], [hx + hw, hy], [hx + hw * (1 - q), hy + hh], [hx + hw, hy + hh]]) g.fillRect(cx - 11, cy - 11, 22, 22); if (Math.floor(t * 2.5) % 2 === 0) g.fillRect(hx + hw * (1 - q) - 3, hy + 30, 7, hh - 60); }
    rise(g, a, 0.35, 540, hy + hh / 2, hh / 2 + 10, () => { if (s) caption(g, s, t, [hx + 30, hy + 10, hw - 60, hh - 20, max], { text: ink, accent: main, bg1: onMain }); else textIn(g, S.title || T("عنوانك يظهر هنا", "Your headline appears here"), 540, hy + hh / 2, hw - 80, max, ink); }); }
  /* photo windows */
  l.win.forEach(([x, y, w, h, at], i) => { const q = ez((a - at) / 0.9); if (q <= 0) return; plate(g, x - 14, y - 14 + (1 - q) * 90, w + 28, h + 28, 52, paper); g.save(); g.beginPath(); g.roundRect(x, y + (1 - q) * 90, w, h, 40); g.clip(); g.fillStyle = ink; g.fillRect(x, y, w, h + 90); { const two = l.win.length > 1; slot(g, n + ":" + i, src[(pi + i) % src.length], x, y + (1 - q) * 90, w, h, ZOOM[src.length > 1 ? 0 : two ? i : pi % 2], 1 + 0.1 * ez(a / 7)); } g.restore(); });
  const pop = (at) => back((a - at) / 0.9);
  if (n === 0) { const k = pop(1.5); plate(g, 90, 1500, 900, 200, 100, paper, k); if (k > 0) { plate(g, 660, 1530, 300, 140, 70, main, k); textIn(g, key, 810, 1606, 260, 62, onMain); textIn(g, S.tape2 || T("الكلمة اللي تهمك", "The word that matters"), 375, 1606, 500, 50, ink); } }
  if (n === 1) { const k = pop(1.0); plate(g, 90, 590, 900, 120, 60, paper, k); if (k > 0) { g.strokeStyle = main; g.lineWidth = 9; g.beginPath(); g.arc(912, 644, 24, 0, 7 * ez((a - 1.2) / 0.6)); g.moveTo(895, 661); g.lineTo(874, 682); g.stroke(); const typed = [...key].slice(0, Math.max(0, Math.floor((a - 1.3) * 12))).join(""); if (typed) textIn(g, typed, 510, 655, 680, 54, ink); }
    const k2 = pop(1.6); plate(g, 70, 1330, 940, 300, 56, ink, k2); if (k2 > 0) { textIn(g, T("وش الجديد؟", "What's next?"), 540, 1420, 800, 70, paper); plate(g, 320, 1500, 440, 90, 45, main, k2); textIn(g, words[1], 540, 1550, 390, 50, onMain); } }
  if (n === 2) { words.forEach((w, i) => { const k = pop(1.0 + i * 0.09), x = 720 - i * 320; plate(g, x, 830, 290, 100, 50, i === 0 ? main : paper, k); if (k > 0) textIn(g, w, x + 145, 884, 250, 48, i === 0 ? onMain : ink); });
    const k = pop(1.3); plate(g, 90, 1590, 900, 190, 56, paper, k); if (k > 0) { textIn(g, key, 750, 1690, 400, 80, main); textIn(g, S.tape2 || T("يستاهل انتباهك", "Worth your attention"), 320, 1690, 420, 48, ink); } }
  if (n === 3) { for (let i = 0; i < 6; i++) { const q = back((a - 0.85 - i * 0.07) / 0.8), h = [70, 130, 100, 170, 140, 210][i] * q; if (h > 0) { g.fillStyle = i === 5 ? main : hexA(main, 0.45); g.beginPath(); g.roundRect(80 + i * 92, 1770 - h, 66, h, 20); g.fill(); } }
    const k = pop(1.35); plate(g, 660, 1610, 360, 130, 65, ink, k); if (k > 0) textIn(g, key, 840, 1682, 310, 58, paper); }
  if (n === 4) { const k = pop(1.0); plate(g, 90, 1320, 900, 110, 55, paper, k); if (k > 0) textIn(g, T("وش يهمك أكثر؟", "What matters more?"), 540, 1382, 800, 52, ink);
    for (let i = 0; i < 2; i++) { const k2 = pop(1.15 + i * 0.3), x = i ? 90 : 555, on = !i && a > 2.6; plate(g, x, 1470, 435, 270, 48, on || i === 0 ? paper : paper, k2); if (k2 > 0) { textIn(g, words[i], x + 217, 1570, 380, 70, ink); g.strokeStyle = main; g.lineWidth = 7; g.beginPath(); g.arc(x + 217, 1668, 34, 0, 7); g.stroke(); if (i === 0 && a > 2.6) { g.fillStyle = main; g.beginPath(); g.arc(x + 217, 1668, 20 * back((a - 2.6) / 0.6), 0, 7); g.fill(); } } } }
  if (n === 5) { const k = pop(1.25); plate(g, 90, 1490, 900, 170, 56, ink, k); if (k > 0) textIn(g, S.tape2 || T("كل تغيير فيه فرصة", "Every change is a chance"), 540, 1578, 820, 58, paper);
    const k2 = pop(1.6); plate(g, 320, 1700, 440, 100, 50, main, k2); if (k2 > 0) textIn(g, S.cta || "sawalef.site", 540, 1755, 390, 50, onMain); }
  else if (n !== 0 || !S.tape2) { g.globalAlpha = ez((a - 0.6) / 0.9); textIn(g, S.cta || "sawalef.site", 540, 1850, 600, 40, hexA(ink, 0.75)); g.globalAlpha = 1; }
  g.restore();
}
/* ---------- template 6: street collage, four pages (layout and motion follow the Fashion Street MOGRT A to D previews; all shapes are drawn here) ---------- */
/* [tape 1, tape 2, background, paper] */
const PAL6 = [["#12f08a", "#d916d9", "#2b3fd6", "#ffffff"], ["#ffd23f", "#ff3d7f", "#2563eb", "#ffffff"], ["#38e8ff", "#8b5cf6", "#f43f5e", "#ffffff"], ["#ff7a1a", "#e11d48", "#0f9d76", "#fff6ee"], ["#c6f432", "#ff4fd8", "#3b82f6", "#ffffff"]];
const FS = [ /* layouts A to D of the original: photo [x,y,w,h], head [y of first line], desc [y], btn [x,y], logo [x,y] */
  { photo: [168, 572, 750, 746], head: [237], desc: [1480, 190], btn: [540, 1720], logo: [180, 1855] },
  { photo: [190, 90, 740, 905], head: [1150], desc: [1585, 190], btn: [540, 1805], logo: [140, 1860] },
  { photo: [193, 767, 734, 734], head: [486], desc: [205, 180], btn: [540, 1765], logo: [930, 80], circle: true },
  { photo: [125, 842, 843, 650], head: [518], desc: [255, 190], btn: [540, 1795], logo: [140, 125] },
];
const FBG = "#131113", LINE = "#111111";
function sticker(g, x, y, k, rot, fn) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.lineWidth = 6; g.strokeStyle = LINE; g.lineJoin = "round"; fn(); g.restore(); }
function paint2(g, col) { g.fillStyle = col; g.fill(); g.stroke(); }
function smiley(g, col) { g.beginPath(); g.arc(0, 0, 78, 0, 7); g.moveTo(-50, 55); g.lineTo(-72, 90); g.lineTo(-10, 76); paint2(g, col); g.fillStyle = LINE; for (const x of [-24, 24]) { g.beginPath(); g.ellipse(x, -18, 9, 14, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(0, 4, 40, 0.35, 2.8); g.stroke(); }
function priceTag(g, col, c2) { g.beginPath(); g.roundRect(-70, -70, 140, 190, 18); paint2(g, col); g.beginPath(); g.arc(0, -40, 14, 0, 7); paint2(g, FBG); g.beginPath(); g.arc(28, 8, 18, 0, 7); g.fillStyle = c2; g.fill(); g.fillStyle = LINE; for (let i = 0, x = -48; i < 9; i++) { const w = i % 3 === 0 ? 12 : 5; g.fillRect(x, 48, w, 52); x += w + 6; } g.beginPath(); g.moveTo(0, -54); g.bezierCurveTo(-30, -150, 70, -160, 60, -90); g.strokeStyle = "#fff"; g.lineWidth = 4; g.stroke(); }
function bag(g, col) { g.beginPath(); g.arc(0, -70, 48, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(-90, -70); g.lineTo(90, -70); g.lineTo(110, 110); g.lineTo(-110, 110); g.closePath(); paint2(g, col); }
function tee(g, col) { g.beginPath(); g.moveTo(-45, -80); g.quadraticCurveTo(0, -45, 45, -80); g.lineTo(120, -45); g.lineTo(90, 15); g.lineTo(65, 2); g.lineTo(65, 95); g.lineTo(-65, 95); g.lineTo(-65, 2); g.lineTo(-90, 15); g.lineTo(-120, -45); g.closePath(); paint2(g, col); g.fillStyle = LINE; for (const x of [-22, 22]) { g.beginPath(); g.arc(x, -2, 7, 0, 7); g.fill(); } g.beginPath(); g.arc(0, 12, 34, 0.35, 2.8); g.stroke(); }
function cycle(g, cols) { for (let i = 0; i < 3; i++) { g.save(); g.rotate((i * Math.PI * 2) / 3); g.beginPath(); g.arc(0, 0, 90, -2.5, -1.0); g.lineTo(62, -92); g.lineTo(80, -28); g.lineTo(18, -42); g.lineTo(32, -52); g.arc(0, 0, 58, -1.0, -2.5, true); g.closePath(); paint2(g, cols[i]); g.restore(); } }
function spikes(g, r, n, inner, col, stroke) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n, q = i % 2 ? r * inner : r; g.lineTo(q * Math.cos(a), q * Math.sin(a)); } g.closePath(); if (stroke) { g.strokeStyle = col; g.lineWidth = 6; g.stroke(); } else { g.fillStyle = col; g.fill(); } }
function asterisk(g, r, col, fill) { g.strokeStyle = col; g.lineWidth = fill ? r * 0.36 : 5; g.beginPath(); for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; g.moveTo(-r * Math.cos(a), -r * Math.sin(a)); g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.stroke(); }
/* two rows of small coloured squares that wave */
function checkers(g, t, y, cols, k, dir) { if (k <= 0) return; const s = 62, off = ((t * 45 * dir) % (s * 6) + s * 6) % (s * 6); for (let i = -7; i < 26; i++) { const x = i * s + off, wave = Math.sin(x * 0.006 + t * 2) * 14; for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) { g.fillStyle = cols[((Math.floor(i / 2) % 3) + 3) % 3]; g.fillRect(x, y + j * s + wave - (1 - k) * 200 * dir, s + 1, s); } } }
/* four-colour ribbon */
function ribbon(g, t, y, cols, k) { if (k <= 0) return; g.save(); g.translate(0, (1 - k) * 700); g.lineWidth = 48; ["#ffffff", cols[2], cols[1], cols[0]].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); for (let x = -40; x <= W + 40; x += 40) { const v = y + i * 46 + Math.sin(x * 0.0062 + t * 1.8) * 70; x === -40 ? g.moveTo(x, v) : g.lineTo(x, v); } g.stroke(); }); g.restore(); }
function wire(g, x, y, w, h, q) { if (q <= 0) return; g.save(); g.globalAlpha = 0.45 * q; g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= w; i += 46) { g.moveTo(x + i, y); g.quadraticCurveTo(x + i + 14, y + h / 2, x + i, y + h); } for (let j = 0; j <= h; j += 46) { g.moveTo(x, y + j); g.quadraticCurveTo(x + w / 2, y + j - 14, x + w, y + j); } g.stroke(); g.restore(); }
function dots(g, x, y, nx, ny, col, q) { if (q <= 0) return; g.fillStyle = col; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { g.beginPath(); g.arc(x + i * 56, y + j * 56, 11 * q, 0, 7); g.fill(); } }
/* heavy white title with a coloured drop, popping in word by word, at most two lines */
function title2(g, text0, y, a, at, col) { const mine = own(text0), words = String(mine.str).split(/\s+/).slice(0, 4); const lines = words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)), words.slice(Math.ceil(words.length / 2))] : [words]; let n = 0;
  lines.forEach((ln, i) => { const str = ln.join(" "); g.save(); g.direction = rtlOf(str) ? "rtl" : "ltr"; g.textAlign = "center"; g.textBaseline = "middle"; let size = (lines.length > 1 ? 132 : 180) * mine.k; g.font = F(size); const w = g.measureText(str).width; if (w > 940) g.font = F((size * 940) / w);
    const k = back((a - at - i * 0.3) / 0.6); if (k > 0) { g.translate(540, y + i * 155); g.scale(k, k); { const tw = Math.min(940, g.measureText(str).width); reg(g, mine.key, -tw / 2, -size / 2, tw, size); } g.fillStyle = col; g.fillText(str, 7, 9); g.lineWidth = 7; g.strokeStyle = LINE; g.strokeText(str, 0, 0); g.fillStyle = "#fff"; g.fillText(str, 0, 0); } g.restore(); n++; }); }
function drawFashion(g, t, pi, a, s) {
  const [c1, c2, c3, ink] = S.pals[5], tri = [c1, c2, c3], n = pi % 4, l = FS[n], src = sources();
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  g.fillStyle = FBG; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(255,255,255,.035)"; for (let y = 0; y < H; y += 180) for (let x = 0; x < W; x += 180) if ((x + y) % 360 === 0) g.fillRect(x, y, 180, 180);
  const pop = (at) => back((a - at) / 0.8), fade = (at) => ez((a - at) / 0.8), wob = (i) => Math.sin(t * 2.6 + i) * 0.08;
  /* behind the photo */
  if (n === 0) { ribbon(g, t, 900, tri, fade(1.0)); dots(g, 55, 1745, 3, 3, c3, fade(1.2)); wire(g, 900, 1690, 180, 230, fade(1.3)); }
  if (n === 1) { dots(g, 50, 40, 20, 2, c3, fade(0.8)); wire(g, 0, 320, 150, 640, fade(1.1)); wire(g, 940, 320, 140, 640, fade(1.1)); }
  if (n === 2) { ribbon(g, t, 1625, tri, fade(0.9)); sticker(g, 70, 90, pop(0.7), t * 0.2, () => spikes(g, 190, 16, 0.78, c3)); wire(g, 880, 1000, 190, 430, fade(1.3)); sticker(g, 190, 1010, pop(1.4), -t * 0.25, () => spikes(g, 190, 18, 0.86, "#fff", true)); }
  if (n === 3) { wire(g, 780, 710, 300, 330, fade(1.1)); wire(g, 30, 1330, 130, 300, fade(1.2)); }
  /* photo card: grows from a dot, then coloured backs slide out behind it */
  { const [x, y, w, h] = l.photo, k = back(a / 1.3), q = ez((a - 2.0) / 0.8), r = l.circle ? w / 2 : 56;
    const shape = (dx, dy, col, stroke) => { g.beginPath(); g.roundRect(-w / 2 + dx, -h / 2 + dy, w, h, r); g.fillStyle = col; g.fill(); if (stroke) { g.lineWidth = 6; g.strokeStyle = LINE; g.stroke(); } };
    if (k > 0) { g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.rotate(Math.sin(t * 1.5 + n) * 0.008);
      if (n === 0) { shape(-34 * q, -26 * q, c1, true); shape(32 * q, 30 * q, c2, true); }
      if (n === 1) { shape(48 * q, 34 * q, c2, true); shape(-52 * q, -20 * q, c1, true); shape(10 * q, -30 * q, "#fff", true); }
      if (n === 2) { shape(-52 * q, 0, c2, true); shape(48 * q, 12 * q, c1, true); }
      if (n === 3) { [[c1, 210], ["#ffffff", 150], [c2, 80]].forEach(([c, d]) => shape(0, d * q, c, true)); }
      shape(0, 0, "#fff", true);
      g.save(); g.beginPath(); g.roundRect(-w / 2 + 24, -h / 2 + 24, w - 48, h - 48, Math.max(0, r - 24)); g.clip(); g.fillStyle = "#201e22"; g.fillRect(-w / 2, -h / 2, w, h); slot(g, n, src[pi % src.length], -w / 2 + 24, -h / 2 + 24, w - 48, h - 48, ZOOM[src.length > 1 ? 0 : pi % 2], 1.1 - 0.1 * ez(a / 6)); g.restore(); g.restore(); } }
  /* stickers on top */
  if (n === 0) { sticker(g, 75, 505, pop(0.9), t * 0.8, () => asterisk(g, 52, c1, true)); sticker(g, 910, 600, pop(1.6), wob(1), () => smiley(g, c2)); sticker(g, 140, 1240, pop(1.8), -0.12 + wob(2), () => priceTag(g, c1, c2)); sticker(g, 1005, 1330, pop(1.2), t * 0.3, () => asterisk(g, 70, c2)); }
  if (n === 1) { sticker(g, 120, 170, pop(1.2), wob(1), () => { g.beginPath(); g.moveTo(10, -170); g.lineTo(90, -170); g.bezierCurveTo(100, -40, 60, 40, -20, 70); g.lineTo(0, 130); g.lineTo(-120, 70); g.lineTo(-60, -40); g.lineTo(-42, 8); g.bezierCurveTo(10, -30, 20, -80, 10, -170); paint2(g, c2); }); sticker(g, 850, 900, pop(1.6), wob(3), () => bag(g, c3)); sticker(g, 1000, 1810, pop(1.9), -0.3 + wob(2), () => tee(g, c2)); sticker(g, 1060, 1360, pop(1.3), t * 0.4, () => asterisk(g, 85, c1, true)); sticker(g, 60, 1340, pop(1.5), -t * 0.3, () => asterisk(g, 90, c3)); }
  if (n === 2) { sticker(g, 830, 870, pop(1.6), 0.14 + wob(1), () => tee(g, c2)); sticker(g, 335, 1460, pop(1.85), -0.7 + wob(2), () => priceTag(g, c1, c2)); sticker(g, 185, 425, pop(1.1), t * 0.6, () => asterisk(g, 46, c1, true)); sticker(g, 935, 655, pop(1.4), -t * 0.4, () => spikes(g, 56, 10, 0.55, c3)); }
  if (n === 3) { sticker(g, 165, 925, pop(1.6), wob(1), () => smiley(g, c1)); sticker(g, 915, 1420, pop(1.85), t * 0.9, () => cycle(g, [c1, c2, c3])); sticker(g, 80, 370, pop(1.1), t * 0.3, () => asterisk(g, 90, c3)); sticker(g, 1020, 430, pop(1.3), -t * 0.3, () => asterisk(g, 100, c2)); }
  /* checker bands */
  if (n === 0) checkers(g, t, 0, tri, fade(0.5), 1);
  if (n === 1) checkers(g, t, 1870, tri, fade(0.6), -1);
  if (n === 3) { checkers(g, t, -55, tri, fade(0.5), 1); checkers(g, t, 1850, tri, fade(0.6), -1); }
  /* title = the key word of what is being said; the paragraph = the sentence itself */
  title2(g, S.title || (s && clean(s.kw)) || T("سوالفك صارت كرتون", "Your story, drawn"), l.head[0], a, 1.5, c2);
  { const [cy, h] = l.desc, q = fade(1.9); if (q > 0) { g.save(); g.globalAlpha = q; g.translate(0, 40 * (1 - q)); g.fillStyle = hexA(FBG, 0.82); g.beginPath(); g.roundRect(70, cy - h / 2, 940, h, 36); g.fill(); if (s) caption(g, s, t, [100, cy - h / 2 + 6, 880, h - 12, 58], { text: ink, accent: c2, bg1: "#ffffff" }); else textIn(g, S.tape2 || T("ارفع مقطعك، وكلامك يظهر هنا", "Upload your clip, your words appear here"), 540, cy, 860, 50, ink); g.restore(); } }
  { const label = S.tape1 || S.cta || "sawalef.site", q = ez((a - 2.3) / 0.7); if (q > 0) { const [bx, by] = l.btn; g.fillStyle = c2; g.strokeStyle = LINE; g.lineWidth = 5; g.beginPath(); g.roundRect(bx - 270 * q, by - 44, 540 * q, 88, 26); g.fill(); g.stroke(); if (q > 0.6) textIn(g, label, bx, by + 4, 480, 52, lum(c2) > 150 ? LINE : "#ffffff"); } }
  if (S.logoOn && S.logo) { const k = Math.min(210 / S.logo.width, 95 / S.logo.height), lw = S.logo.width * k, lh = S.logo.height * k; g.globalAlpha = fade(0.3); g.drawImage(S.logo, l.logo[0] - lw / 2, l.logo[1] - lh / 2, lw, lh); g.globalAlpha = 1; }
  g.restore();
}
/* ---------- template 7: fintech launch, five pages (layout and motion follow the FPL 1 to 5 previews; all shapes are drawn here, and none of their figures or texts are used) ---------- */
/* [accent, main, background, light] */
const PAL7 = [["#b6ff2e", "#0b9a3c", "#04200f", "#e4ffc4"], ["#5cf2ff", "#0a6fd6", "#04142e", "#d6f4ff"], ["#ffd23f", "#c2680c", "#241204", "#fff1c2"], ["#ff7ac6", "#7c3aed", "#160a2e", "#f6e3ff"], ["#ff8a5c", "#c81e3a", "#22060c", "#ffe0d4"]];
function netGrid(g, t, y0, y1, col, q) { if (q <= 0) return; g.save(); g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip(); g.strokeStyle = hexA(col, 0.16 * q); g.lineWidth = 2; const d = (t * 14) % 90; g.beginPath(); for (let i = -14; i < 30; i++) { g.moveTo(i * 90 + d, y0); g.lineTo(i * 90 + d + (y1 - y0) * 0.9, y1); g.moveTo(i * 90 - d, y1); g.lineTo(i * 90 - d + (y1 - y0) * 1.6, y0); } g.stroke(); g.restore(); }
function pixels(g, x, y, col, a) { g.fillStyle = col; [[0, 0], [1, 1], [2, 0], [1, 2]].forEach(([i, j], k) => { const q = ez((a - 0.6 - k * 0.12) / 0.5); if (q > 0) { g.globalAlpha = 0.14 * q; g.fillRect(x + i * 72, y + j * 72, 72, 72); } }); g.globalAlpha = 1; }
function block(g, x, y, w, h, r, col, k = 1) { if (k <= 0) return; g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, r); g.fill(); g.restore(); }
function pill(g, label, x, y, w, h, bg, fg, k, size = 46) { if (k <= 0) return; block(g, x, y, w, h, h * 0.28, bg, k); g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); textIn(g, label, 0, 4, w - 40, size, fg); g.restore(); }
function drawFintech(g, t, pi, a, s) {
  const [acc, main, dark, light] = S.pals[6], n = pi % 5, src = sources(), m = src[pi % src.length], z = ZOOM[src.length > 1 ? 0 : pi % 2];
  const pale = n === 1 || n === 3, onAcc = lum(acc) > 150 ? dark : "#ffffff", onMain = "#ffffff";
  const words = []; const from = Math.max(0, S.segs.indexOf(s)); for (let i = 0; i < S.segs.length && words.length < 3; i++) { const w = clean(S.segs[(from + i) % S.segs.length].kw); if (w && !words.includes(w)) words.push(w); }
  [T("الفكرة", "Idea"), T("الجديد", "New"), T("الخلاصة", "Takeaway")].forEach((w) => { if (words.length < 3 && !words.includes(w)) words.push(w); });
  const pop = (at) => back((a - at) / 0.8), fade = (at) => ez((a - at) / 0.8), label = S.tape2 || T("تابعنا للمزيد", "Follow for more"), line = S.title || T("كلامك صار فيديو جاهز", "Your words, ready to post");
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  { const gr = g.createLinearGradient(0, 0, W * 0.35, H); if (pale) { gr.addColorStop(0, n === 1 ? main : light); gr.addColorStop(1, n === 1 ? light : main); } else { gr.addColorStop(0, dark); gr.addColorStop(1, "#000000"); } g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const spot = g.createRadialGradient(n % 2 ? 1080 : 900, n % 2 ? 1100 : 420, 0, n % 2 ? 1080 : 900, n % 2 ? 1100 : 420, 760); spot.addColorStop(0, hexA(pale ? acc : main, pale ? 0.75 : 0.45)); spot.addColorStop(1, hexA(pale ? acc : main, 0)); g.fillStyle = spot; g.fillRect(0, 0, W, H); }
  netGrid(g, t, n === 2 ? 0 : 1500, n === 2 ? 480 : H, pale ? "#ffffff" : acc, fade(0.2));
  /* the picture: one box per page, grows in from small */
  const photo = (x, y, w, h, path, at) => { const k = back((a - at) / 1.1); if (k <= 0) return; g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.translate(-x - w / 2, -y - h / 2); g.beginPath(); path(); g.clip(); g.fillStyle = "#e6e6e6"; g.fillRect(x, y, w, h); slot(g, n, m, x, y, w, h, z, 1.1 - 0.1 * ez(a / 6)); g.restore(); };
  /* headline = the sentence being said */
  const headline = (x, y, w, h, size, ink) => rise(g, a, 0.5, 540, y + h / 2, h / 2 + 20, () => { if (s) caption(g, s, t, [x, y, w, h, size], { text: ink, accent: ink === "#ffffff" ? acc : dark, bg1: ink === "#ffffff" ? onAcc : light }); else textIn(g, S.title || T("عنوانك يظهر هنا", "Your headline appears here"), x + w / 2, y + h / 2, w, size, ink); });
  if (n === 0) { photo(135, 283, 823, 716, () => { g.roundRect(135, 283, 445, 527, 56); g.roundRect(513, 486, 445, 513, 56); }, 0.1);
    pill(g, words[0], 660, 362, 290, 80, acc, onAcc, pop(1.6)); pill(g, words[1], 150, 898, 290, 80, light, main, pop(1.85));
    const q = ez((a - 0.15) / 0.8), cw = 40 + 824 * q; block(g, 540 - cw / 2, 1055, cw, 640, 48, main); if (q > 0.6) { pixels(g, 700, 1478, "#ffffff", a); headline(160, 1105, 760, 400, 92, "#ffffff"); g.globalAlpha = fade(1.5); textIn(g, line, 540, 1590, 740, 42, onMain); g.globalAlpha = 1; } }
  if (n === 1) { headline(90, 215, 900, 370, 100, "#ffffff"); pixels(g, 110, 1000, "#ffffff", a); photo(518, 632, 457, 622, () => g.roundRect(518, 632, 457, 622, 36), 0.9);
    pill(g, label, 115, 640, 340, 80, acc, onAcc, pop(1.5), 42);
    words.forEach((w, i) => { const q = ez((a - 1.7 - i * 0.2) / 0.7); if (q <= 0) return; const y = 1292 + i * 152, ww = 866 * q; block(g, 980 - ww, y, ww, 130, 24, i ? dark : acc); if (q > 0.7) { textIn(g, w, 750, y + 70, 400, 60, i ? "#ffffff" : onAcc); textIn(g, [T("أول شي", "First"), T("وبعدها", "Then"), T("والأهم", "Above all")][i], 260, y + 70, 270, 38, i ? light : onAcc); } }); }
  if (n === 2) { photo(0, 230, 1080, 670, () => { g.moveTo(0, 355); g.lineTo(297, 432); g.lineTo(1080, 230); g.lineTo(1080, 900); g.lineTo(0, 900); g.closePath(); }, 0);
    pill(g, words[0], 602, 830, 310, 150, light, main, pop(1.7), 66); pixels(g, 100, 1560, "#ffffff", a); headline(100, 1030, 880, 450, 100, "#ffffff");
    g.globalAlpha = fade(1.4); textIn(g, line, 540, 1540, 860, 40, "#ffffff"); g.fillStyle = hexA(acc, 0.6); g.fillRect(110, 1692, 430 * fade(1.5), 6); g.globalAlpha = 1; pill(g, label, 600, 1652, 340, 84, acc, onAcc, pop(1.9), 42); }
  if (n === 3) { headline(90, 230, 900, 370, 100, dark); pixels(g, 110, 1590, "#ffffff", a); const q = back((a - 0.8) / 0.9); block(g, 111, 713, 866, 858, 70, dark, q);
    photo(132, 734, 824, 540, () => g.roundRect(132, 734, 824, 540, 52), 1.0);
    if (q > 0) { g.fillStyle = acc; g.fillRect(540 - 110 * fade(1.3), 1322, 220 * fade(1.3), 12); g.globalAlpha = fade(1.5); textIn(g, line, 540, 1440, 790, 42, "#ffffff"); g.globalAlpha = 1; }
    pill(g, words[0], 590, 640, 340, 130, main, "#ffffff", pop(1.8), 62); pill(g, words[1], 148, 1170, 250, 130, main, "#ffffff", pop(2.05), 54); pill(g, label, 578, 1647, 400, 84, acc, onAcc, pop(2.2), 42); }
  if (n === 4) { g.save(); g.globalAlpha = fade(0.6); g.strokeStyle = hexA(acc, 0.7); g.lineWidth = 3; g.setLineDash([10, 12]); g.lineDashOffset = -t * 24; g.beginPath(); g.roundRect(97, 243, 886, 1539, 60); g.stroke(); g.restore(); pixels(g, 800, 1010, "#ffffff", a);
    photo(124, 270, 832, 697, () => g.roundRect(124, 270, 832, 697, 44), 0.1); pill(g, words[0], 605, 850, 310, 170, main, "#ffffff", pop(1.6), 70);
    headline(170, 1060, 740, 380, 96, "#ffffff"); g.globalAlpha = fade(1.4); textIn(g, line, 540, 1510, 700, 40, "#ffffff"); g.globalAlpha = 1; pill(g, label, 189, 1608, 716, 86, acc, onAcc, pop(1.9), 46); }
  /* header: brand on one side, site on the other */
  { g.globalAlpha = fade(0.4); const ink = n === 3 ? dark : n === 1 ? "#ffffff" : acc;
    if (S.logoOn && S.logo) { const f = Math.min(190 / S.logo.width, 70 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; if (n === 3) block(g, 96, 92, lw + 44, 86, 22, dark); g.drawImage(S.logo, 118, 135 - lh / 2, lw, lh); } else textIn(g, S.tape1 || T("سوالف", "SAWALEF"), 220, 138, 260, 44, ink);
    textIn(g, S.cta || "sawalef.site", 850, 138, 300, 36, ink); g.globalAlpha = 1; }
  g.restore();
}
/* ---------- template 8: business startup, five pages (follows the look of the original's five pages; all shapes are drawn here, its figures and texts are not used) ---------- */
/* [background, headline, button, wave] */
const PAL8 = [["#3f42a8", "#eaa6f0", "#dbe468", "#eaa6f0"], ["#0f6b55", "#ffd166", "#ffd166", "#f4a261"], ["#1d2233", "#7ee8fa", "#eeff70", "#4f8cff"], ["#8c1c46", "#ffc2d9", "#ffe66d", "#ff8fab"], ["#14324a", "#ffb347", "#b8f2a0", "#ff6f59"]];
const HOLE = "#100f12";
/* a closed shape from points; [cx,cy,x,y] entries are curves */
function shape(g, pts) { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; p.length === 4 ? g.quadraticCurveTo(p[0], p[1], p[2], p[3]) : g.lineTo(p[0], p[1]); } g.closePath(); }
/* timing below is the original project's, in seconds: each page builds from the plain background */
const kf = (a, k) => { if (a <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (a < k[i][0]) { const [t0, v0] = k[i - 1], [t1, v1] = k[i]; return v0 + (v1 - v0) * ez((a - t0) / (t1 - t0)); } return k[k.length - 1][1]; };
/* typed-on text: uncovered from the reading side, right to left */
function typedIn(g, a, t0, t1, x, y, w, h, fn) { const q = clamp((a - t0) / (t1 - t0)); if (q <= 0) return; g.save(); if (q < 1) { g.beginPath(); g.rect(x + w * (1 - q), y - h / 2, w * q + 60, h * 2); g.clip(); } fn(); g.restore(); }
function startupPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const speed = (p) => Math.max(1, 4.2 / Math.max(0.5, p.b - p.a)), local = t - P[pi].a;
  drawStartup(g, t, pi, local * speed(P[pi]), segAt(t));
  if (!pi || local >= 0.25) return;
  /* the finished page fades off while the next one starts to build */
  const cw = g.canvas.width, ch = g.canvas.height; prevCv ||= document.createElement("canvas"); if (prevCv.width !== cw || prevCv.height !== ch) { prevCv.width = cw; prevCv.height = ch; }
  const q = pi - 1, end = P[pi].a - 1 / 30; drawStartup(prevCv.getContext("2d"), t, q, (end - P[q].a) * speed(P[q]), segAt(end));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - local / 0.25; g.drawImage(prevCv, 0, 0); g.restore();
}
function drawStartup(g, t, pi, a, s) {
  const [bg, head, btn, wave] = S.pals[7], n = pi % 5, src = sources(), m = src[pi % src.length], z = ZOOM[src.length > 1 ? 0 : pi % 2];
  const onBtn = lum(btn) > 140 ? "#16161c" : "#ffffff", wig = (i) => 8 * Math.sin(t * 6.3 + i);
  const words = []; const from = Math.max(0, S.segs.indexOf(s)); for (let i = 0; i < S.segs.length && words.length < 2; i++) { const w = clean(S.segs[(from + i) % S.segs.length].kw); if (w && !words.includes(w)) words.push(w); }
  [T("الفكرة", "Idea"), T("الخطوة", "Step")].forEach((w) => { if (words.length < 2 && !words.includes(w)) words.push(w); });
  const label = S.tape2 || T("تابعنا", "Follow us"), line = S.title || T("كل مشروع يبدأ بخطوة", "Every project starts with one step"), brand = S.tape1 || S.cta || "sawalef.site";
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  /* two soft strokes that draw themselves in the background */
  { const q = kf(a, [[0, 0], [1.43, 1]]); if (q > 0) { g.strokeStyle = hexA("#000000", 0.07); g.lineWidth = 190; g.lineCap = "round"; g.beginPath(); g.moveTo(1180, 120); g.bezierCurveTo(1180 - 560 * q, 60, 900 - 500 * q, 620 * q + 120, 1000 - 420 * q, 120 + 330 * q); g.stroke(); g.beginPath(); g.moveTo(-100, 1560); g.bezierCurveTo(100 * q, 1560 - 300 * q, 420 * q, 1600, 560 * q - 100, 1560 - 140 * q); g.stroke(); } }
  const fill = (col, pts) => { g.fillStyle = col; g.beginPath(); shape(g, pts); g.fill(); };
  /* the picture settles from 145% to 100%, then keeps creeping in */
  const zoom = (t0) => kf(a - t0, [[0, 1.45], [1.23, 1]]) + 0.17 * clamp((a - t0 - 1.23) / 13.75);
  const photo = (box, path, t0) => { const [x, y, w, h] = box; g.save(); g.beginPath(); path(); g.clip(); g.fillStyle = HOLE; g.fillRect(x, y, w, h); slot(g, n, m, x, y, w, h, z, zoom(t0)); g.restore(); };
  const headline = (x, y, w, h, size, ink, t0, t1) => typedIn(g, a, t0, t1, x, y, w, h, () => { if (s) caption(g, s, t, [x, y, w, h, size], { text: ink, accent: btn, bg1: onBtn }); else textIn(g, S.title || T("عنوانك يظهر هنا", "Your headline appears here"), x + w / 2, y + h / 2, w, size, ink); });
  const small = (str, x, y, w, size, col, t0) => typedIn(g, a, t0, t0 + 1.4, x - w / 2, y - size / 2, w, size, () => textIn(g, str, x, y, w, size, col));
  /* the line draws, the button box stretches open and then pulses */
  const rule = (x, y, w, col, st) => { const q = kf(a - st, [[0.73, 0], [1.7, 1]]); if (q > 0) { g.fillStyle = col; g.fillRect(x + w * (1 - q), y, w * q, 6); } };
  const button = (cx, cy, w, h, st, str = label, size = 46) => { const q = kf(a - st, [[1.23, 0], [2.2, 1]]); if (q <= 0) return; const u = a - st - 2.2, pulse = u > 0 ? 1 + 0.12 * (0.5 - 0.5 * Math.cos((Math.PI * u) / 0.67)) : 1; g.save(); g.translate(cx, cy); g.scale(pulse, pulse); g.fillStyle = btn; g.beginPath(); g.roundRect((-w * q) / 2, -h / 2, w * q, h, Math.min(24, (w * q) / 2)); g.fill(); if (q > 0.55) textIn(g, str, 0, 4, w - 40, size, onBtn); g.restore(); };
  /* the splash in the corner swells out of the edge and wobbles */
  const splash = (st, fn) => { const q = kf(a - st, [[0, 0], [0.97, 1]]); if (q <= 0) return; g.save(); g.translate(1080, 1920); g.scale(q, q); g.translate(-1080 + wig(1) * q, -1920 + wig(3) * q); fn(); g.restore(); };
  if (n === 0) {
    small(brand, 850, 185, 300, 36, "#ffffff", 0.97); headline(80, 260, 920, 420, 112, head, 0.15, 1.15); small(line, 540, 745, 900, 44, "#ffffff", 0.05); rule(470, 868, 520, "#ffffff", 0.97); button(260, 870, 340, 90, 0.97);
    const d = kf(a, [[0.2, 900], [1.07, 0]]), turn = kf(a, [[0, -17], [1.07, 3], [2, 0]]);
    if (a > 0.2) { g.save(); g.translate(540, 1450 + d); g.rotate((turn * Math.PI) / 180); g.translate(-540, -1450);
      photo([-120, 960, 1320, 1200], () => shape(g, [[-160, 1070], [90, 1120, 160, 1005], [130, 1180, 300, 1145], [520, 1110, 690, 1060], [880, 990, 1240, 1030], [1240, 2200], [-160, 2200]]), 0.2); g.restore(); }
    splash(1.03, () => { fill(wave, [[560, 1940], [760, 1900, 790, 1760], [800, 1640, 850, 1720], [890, 1800, 930, 1650], [970, 1480, 1100, 1500], [1100, 1940]]); g.fillStyle = wave; g.beginPath(); g.ellipse(985, 1470, 30, 44, 0.5, 0, 7); g.fill(); }); }
  if (n === 1) {
    { const q = kf(a - 0.67, [[0, 0], [1.43, 1]]); if (q > 0) { g.strokeStyle = wave; g.lineWidth = 110; g.lineCap = "round"; const at = (u) => [(1 - u) * (1 - u) * -80 + 2 * u * (1 - u) * 230 + u * u * 400, (1 - u) * (1 - u) * 420 + 2 * u * (1 - u) * 250 + u * u * -100]; g.beginPath(); g.moveTo(-80, 420); for (let i = 1; i <= 24; i++) g.lineTo(...at((i / 24) * q)); g.stroke(); } }
    { const q = kf(a, [[0.1, 0], [0.93, 1]]); if (q > 0) { g.save(); g.translate(80, 195); g.scale(q, q); g.translate(-80, -195); photo([80, 195, 920, 790], () => shape(g, [[80, 240], [80, 195, 125, 195], [955, 195], [1000, 195, 1000, 240], [1000, 700], [1000, 750, 950, 750], [740, 750], [690, 750, 690, 800], [690, 935], [690, 985, 640, 985], [125, 985], [80, 985, 80, 940]]), 0); g.restore(); } }
    { const q = kf(a - 0.97, [[0, 0], [1.07, 1]]); if (q > 0) { g.save(); g.translate(842, 790); g.scale(q, q); g.fillStyle = btn; g.beginPath(); g.roundRect(-140, -36, 280, 72, 18); g.fill(); textIn(g, words[1], 0, 3, 250, 40, onBtn); g.restore(); } }
    { const q = kf(a - 0.67, [[0, 0], [1.2, 1]]); if (q > 0) { g.save(); g.translate(842, 915); g.scale(q, 0.5 + 0.5 * q); g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(-148, -76, 296, 152, 30); g.fill(); typedIn(g, a, 1.3, 1.9, -130, -40, 260, 80, () => textIn(g, words[0], 0, 6, 260, 64, "#16161c")); g.restore(); } }
    headline(90, 1050, 900, 400, 88, "#ffffff", 0.97, 2.0);
    const d = kf(a - 0.67, [[0, 470], [1.84, 0]]); if (a > 0.67) { fill(wave, [[0, 1500 + d], [760, 1500 + d], [800, 1480 + d, 790, 1600 + d], [880, 1470 + d, 1080, 1520 + d], [1080, 2400], [0, 2400]]); g.save(); g.beginPath(); g.rect(0, 1500 + d, W, H); g.clip(); g.fillStyle = hexA("#000000", 0.07); g.beginPath(); g.ellipse(1050, 1920, 420, 230, -0.6, 0, 7); g.fill(); g.restore(); }
    small(brand, 760, 1655 + d, 540, 58, "#16161c", 1.37); small(line, 760, 1735 + d, 540, 36, "#16161c", 1.5); rule(880, 1795, 120, "#16161c", 0.97); }
  if (n === 2) {
    small(brand, 850, 185, 300, 36, "#ffffff", 0.97); headline(80, 260, 920, 360, 108, head, 0.15, 1.15); small(line, 540, 665, 900, 44, "#ffffff", 0.05);
    const band = () => shape(g, [[0, 1000], [120, 860, 380, 870], [640, 880, 800, 760], [930, 690, 1080, 730], [1080, 1230], [860, 1180, 660, 1300], [430, 1430, 240, 1340], [140, 1300, 150, 1420], [60, 1360, 0, 1390]]);
    /* the window opens from a thin line: the coloured band first, the picture inside it just after */
    const open = (q, fn) => { if (q <= 0) return; g.save(); g.translate(0, 1055); g.scale(1, q); g.translate(0, -1055); fn(); g.restore(); };
    open(kf(a - 0.43, [[0, 0], [0.97, 1]]), () => { g.fillStyle = wave; for (const dy of [-26, 26]) { g.save(); g.translate(0, dy); g.beginPath(); band(); g.fill(); g.restore(); } g.beginPath(); band(); g.fill(); });
    open(kf(a - 0.63, [[0, 0], [0.97, 1]]), () => photo([0, 710, 1080, 710], band, 0.63));
    small(T("من كلامك", "In your words"), 540, 1560, 900, 40, hexA("#ffffff", 0.85), 1.4); rule(470, 1702, 520, "#ffffff", 1.4); button(260, 1705, 340, 90, 1.4); }
  if (n === 3) {
    { const d = kf(a, [[0.2, -1150], [1.13, 0]]); if (a > 0.2) { g.save(); g.translate(0, d); photo([0, -200, 1080, 1300], () => shape(g, [[0, -200], [1080, -200], [1080, 1010], [900, 1110, 700, 990], [560, 900, 430, 840], [300, 790, 250, 950], [190, 1060, 0, 1060]]), 0); g.restore(); } }
    { const q = kf(a - 0.97, [[0, 0], [1.43, 1]]); if (q > 0) { g.strokeStyle = wave; g.lineWidth = 92; g.lineCap = "round"; const P0 = [1190, 1090], P1 = [930, 930], P2 = [720, 920], P3 = [490, 1010]; const at = (u) => [0, 1].map((k) => (1 - u) ** 3 * P0[k] + 3 * (1 - u) ** 2 * u * P1[k] + 3 * (1 - u) * u * u * P2[k] + u ** 3 * P3[k]); g.beginPath(); g.moveTo(...P0); for (let i = 1; i <= 24; i++) g.lineTo(...at((i / 24) * q)); g.stroke(); } }
    small(brand, 830, 1135, 340, 36, "#ffffff", 0.97); headline(90, 1180, 900, 400, 92, "#ffffff", 0.97, 2.0);
    splash(0.2, () => fill(wave, [[640, 1940], [760, 1880, 800, 1780], [850, 1660, 910, 1740], [960, 1800, 990, 1660], [1010, 1570, 1100, 1590], [1100, 1940]]));
    button(430, 1692, 690, 120, 0.97, line, 50); }
  if (n === 4) {
    small(brand, 850, 185, 300, 36, "#ffffff", 0.53); headline(80, 260, 920, 380, 100, head, 0.15, 1.15); small(line, 540, 690, 900, 44, "#ffffff", 0.7);
    const d = kf(a, [[0.2, 460], [1.0, 0]]), bob = a > 1.53 ? 14 * (0.5 - 0.5 * Math.cos((Math.PI * (a - 1.53)) / 1.71)) : 0;
    if (a > 0.2) fill(wave, [[0, 1495 + d + bob], [780, 1495 + d + bob], [850, 1500 + d, 840, 1600 + d], [900, 1450 + d, 1080, 1480 + d], [1080, 2400], [0, 2400]]);
    { const q = kf(a, [[0.05, 0], [0.63, 1.09], [1.13, 1]]); if (q > 0) { g.save(); g.translate(407, 1203); g.scale(q, q); g.translate(-407, -1203); photo([110, 805, 595, 795], () => g.roundRect(110, 805, 595, 795, 70), 0.2); g.restore(); } }
    { const q = kf(a - 1.13, [[0, 0], [0.63, 1.09], [1.13, 1]]); if (q > 0) { g.save(); g.translate(560, 1100); g.scale(q, q); g.translate(197, 0); g.fillStyle = btn; g.beginPath(); g.roundRect(-198, -172, 396, 344, 54); g.fill(); typedIn(g, a, 1.37, 1.9, -170, -90, 340, 120, () => textIn(g, words[0], 0, -30, 340, 96, onBtn)); typedIn(g, a, 1.8, 2.8, -170, 50, 340, 60, () => textIn(g, words[1], 0, 80, 340, 44, onBtn)); g.restore(); } }
    rule(480, 1702, 500, "#16161c", 1.7); button(260, 1705, 340, 90, 1.7); }
  if (S.logoOn && S.logo) { const f = Math.min(190 / S.logo.width, 76 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f, x = n === 1 ? 850 : 80, y = n === 1 ? 60 : n === 3 ? 1100 : 150; g.globalAlpha = kf(a, [[0.6, 0], [1.4, 1]]); if (n === 3 && g.globalAlpha > 0) { g.fillStyle = bg; g.beginPath(); g.roundRect(x - 16, y - 8, lw + 32, lh + 16, 18); g.fill(); } g.drawImage(S.logo, x, y, lw, lh); g.globalAlpha = 1; }
  g.restore();
}
/* ---------- template 9: "Vibrant & Bold" reels, five pages; timing follows the original files, in seconds ---------- */
const PAL9 = [["#ebf62e", "#ffffff", "#101010", "#f6602e"], ["#ff5fb0", "#ffffff", "#17101c", "#7b5cff"], ["#3ee6c1", "#ffffff", "#0c1a1f", "#ff7a3d"], ["#ffb319", "#fff7e6", "#14110c", "#e8432e"]];
function star(g, x, y, r, rot, col) { if (r <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 4); g.fillRect(-r * 0.17, -r, r * 0.34, r * 2); } g.restore(); }
function heart(g, x, y, r) { g.moveTo(x, y + r * 0.95); g.bezierCurveTo(x - r * 1.5, y - r * 0.05, x - r * 0.95, y - r * 1.2, x, y - r * 0.45); g.bezierCurveTo(x + r * 0.95, y - r * 1.2, x + r * 1.5, y - r * 0.05, x, y + r * 0.95); g.closePath(); }
/* a giant word repeated along one row, scrolling; the first copy on screen can be tapped */
function marquee(g, str0, cy, px0, col, off, tap) {
  const { key, str, k } = own(str0), px = px0 * k; g.save(); g.direction = rtlOf(str) ? "rtl" : "ltr"; g.textAlign = "left"; g.textBaseline = "middle"; g.font = F(px); g.fillStyle = col;
  const w = g.measureText(str).width, step = w + px * 0.3; let first = tap;
  for (let x = (((off % step) + step) % step) - step; x < 2000; x += step) { g.fillText(str, x, cy); if (first && x + w > 200) { reg(g, key, x, cy - px * 0.55, w, px * 1.1); first = false; } }
  g.restore();
}
function vibrantPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  drawVibrant(g, t, pi, (t - P[pi].a) * Math.max(1, 4.5 / Math.max(0.5, P[pi].b - P[pi].a)), segAt(t));
}
function drawVibrant(g, t, pi, a, s) {
  const [acc, light, dark, flash] = S.pals[8], n = pi % 5, src = sources(), m = src[pi % src.length], z = ZOOM[src.length > 1 ? 0 : pi % 2];
  const onAcc = lum(acc) > 140 ? "#101010" : "#ffffff";
  const keys = []; const from = Math.max(0, S.segs.indexOf(s)); for (let i = 0; i < S.segs.length && keys.length < 2; i++) { const w = clean(S.segs[(from + i) % S.segs.length].kw); if (w && !keys.includes(w)) keys.push(w); }
  [T("جديد", "New"), T("قصتك", "Story")].forEach((w) => { if (keys.length < 2 && !keys.includes(w)) keys.push(w); });
  const brand = S.tape1 || S.cta || "sawalef.site", footA = S.tape2 || T("تابعنا للمزيد", "Follow for more"), footB = T("إصدار جديد", "New release"), big = S.title || keys[0];
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0); g.fillStyle = dark; g.fillRect(0, 0, W, H);
  const photo = (x, y, w, h, path) => { g.save(); g.beginPath(); if (path) path(); else g.rect(x, y, w, h); g.clip(); g.fillStyle = "#e6e6e6"; g.fillRect(x, y, w, h); slot(g, n, m, x, y, w, h, z, 1.12 - 0.12 * ez(a / 1.6) + 0.008 * Math.max(0, a - 1.6)); g.restore(); };
  /* soft shade so light words stay readable over any footage */
  const shade = (y0, y1, al) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, hexA(dark, 0)); gr.addColorStop(1, hexA(dark, al)); g.fillStyle = gr; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); };
  const say = (box, text, mark, on, spare) => { if (s) caption(g, s, t, box, { text, accent: mark, bg1: on }); else textIn(g, S.title || spare || T("كلامك يظهر هنا", "Your words appear here"), box[0] + box[2] / 2, box[1] + box[3] / 2, box[2], box[4] * 0.9, text); };
  const foot = (col, at = 0) => { const q = ez((a - at) / 0.6); if (q <= 0) return; const y = 1800 + 140 * (1 - q); textIn(g, footA, 800, y, 440, 54, col); textIn(g, footB, 260, y, 420, 54, col); };
  const tag = (col) => textIn(g, brand, 540, 105, 620, 46, col);
  const sides = (col) => { for (const [x, str, y] of [[56, footB, 560], [56, brand, 1360], [1024, footB, 560], [1024, footA, 1360]]) { g.save(); g.translate(x, y); g.rotate(x < 540 ? -Math.PI / 2 : Math.PI / 2); textIn(g, str, 0, 0, 440, 36, col); g.restore(); } };
  if (n === 0) {
    if (a < 1.6) {
      photo(0, 0, W, H); shade(700, 0, 0.55); shade(1150, H, 0.6);
      const bar = 190 * ez((a - 0.3) / 1.3); g.fillStyle = acc; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar);
      g.save(); g.translate(0, -420 * (1 - out(a / 0.9))); say([110, 260, 860, 380, 140], acc, light, dark); g.restore();
      g.save(); g.translate(0, 520 * (1 - out(a / 0.9))); textIn(g, keys[0], 540, 1480, 900, 190, acc); g.restore();
      star(g, 150, 960, 80, t * 1.4, light); sides(light);
    } else {
      g.fillStyle = acc; g.fillRect(0, 0, W, H); const u = a - 1.6;
      for (let i = 0; i < 4; i++) marquee(g, big, 200 + i * 400, 330, dark, (i % 2 ? -1 : 1) * u * 120 + i * 210, i === 0);
      photo(150, 420, 780, 830); star(g, 850, 1220, 95 * back((u - 0.1) / 0.7), t * 1.4, light);
      g.fillStyle = dark; g.beginPath(); g.roundRect(50, 1420, 980, 300, 34); g.fill();
      say([90, 1435, 900, 270, 96], light, acc, onAcc); foot(dark);
    }
  }
  if (n === 1) {
    photo(0, 0, W, H);
    if (a < 1.6) {
      shade(800, H, 0.65); const q = out(a / 1.1);
      textIn(g, T("اسمع", "Listen"), 640 + 700 * (1 - q), 1070, 500, 70, light); textIn(g, keys[1], 450 - 800 * (1 - q), 1190, 800, 140, light); textIn(g, keys[0], 600 + 800 * (1 - q), 1400, 900, 250, light);
      const f = clamp((a - 0.2) / 1.4); if (a > 0.2) star(g, 250 + 900 * f * f, 820 - 60 * Math.sin(f * 3.14), 90, t * 3, acc);
      textIn(g, brand, 540, 1780 + 200 * (1 - ez(a / 0.8)), 620, 46, acc);
    } else {
      const u = a - 1.6, top = 420 + 220 * ez(u / 0.5);
      shade(1250, H, 0.5); g.fillStyle = dark; g.fillRect(0, 0, W, top);
      g.save(); g.translate(165, 960); g.rotate(-Math.PI / 2); g.translate(-960, -540); marquee(g, big, 540, 300, acc, u * 110, true); g.restore();
      textIn(g, brand, 830, 90, 380, 40, light); say([330, 140, 700, Math.max(260, top - 190), 100], acc, light, dark);
      star(g, 950, top + 30, 85 * back(u / 0.6), t * 1.6, light); star(g, 250, 1640, 80 * back((u - 0.3) / 0.6), -t * 1.6, light);
    }
  }
  if (n === 2) {
    if (a < 1.0) {
      g.fillStyle = acc; g.fillRect(0, 0, W, H); tag(onAcc); say([110, 480, 860, 900, 220], onAcc, light, dark); foot(onAcc);
    } else if (a < 1.8) {
      photo(0, 0, W, H); g.fillStyle = hexA(flash, 0.62); g.fillRect(0, 0, W, H); const w = ez((a - 1.4) / 0.2) * (1 - ez((a - 1.65) / 0.15)); g.fillStyle = hexA(light, w * 0.92); g.fillRect(0, 0, W, H);
      tag("#101010"); say([110, 480, 860, 900, 220], "#101010", light, "#101010"); foot("#101010");
    } else {
      const u = a - 1.8; photo(0, 0, W, H); shade(380, 0, 0.45); shade(1000, H, 0.7); tag(light);
      const q = ez(u / 1.0); star(g, 540, 1000 - 660 * q, 95 * back(u / 0.6), t * 1.5, acc);
      g.save(); g.translate(0, 80 * (1 - ez(u / 0.6))); say([80, 1290, 920, 400, 120], acc, light, "#101010"); g.restore(); foot(light);
    }
  }
  if (n === 3) {
    if (a < 1.0) { photo(0, 0, W, H); shade(1500, H, 0.5); star(g, 260, 620, 140 * back((a - 0.15) / 0.5), t * 2, acc); foot(light, 0.15); }
    else if (a < 2.0) {
      const u = a - 1.0; g.fillStyle = dark; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) marquee(g, big, 230 + i * 420, 340, acc, (i % 2 ? -1 : 1) * u * 170 + i * 180, i === 0);
      const r = 450 - 110 * out(u / 0.5); photo(540 - r, 960 - r, r * 2, r * 2, () => heart(g, 540, 960, r)); foot(light);
    } else {
      const u = a - 2.0; photo(0, 0, W, H); shade(760, 0, 0.55); shade(1100, H, 0.65);
      typedIn(g, u, 0, 0.9, 80, 130, 920, 420, () => say([80, 160, 920, 420, 130], light, acc, onAcc));
      typedIn(g, u, 0.2, 1.1, 80, 1380, 920, 130, () => textIn(g, keys[0], 540, 1445, 900, 160, light));
      typedIn(g, u, 0.5, 1.4, 80, 1550, 920, 130, () => textIn(g, keys[1], 540, 1615, 900, 160, light));
      /* the heart splits in two and closes again */
      const gap = u > 0.5 ? 150 * Math.sin(Math.PI * clamp((u - 0.5) / 1.2)) : 0, beat = 1 + 0.07 * Math.max(0, Math.sin(t * 6));
      for (const d of [-1, 1]) { g.save(); g.translate(540 + d * gap, 1170); g.rotate(d * gap * 0.002); g.scale(beat, beat); g.beginPath(); g.rect(d < 0 ? -220 : 0, -220, 220, 440); g.clip(); g.fillStyle = acc; g.beginPath(); heart(g, 0, 0, 115); g.fill(); g.restore(); }
      star(g, 990, 70, 120 * back(u / 0.6), t, acc); foot(light);
    }
  }
  if (n === 4) {
    if (a < 1.2) {
      const column = (x, dir, off) => { g.save(); g.translate(x, 960); g.rotate(dir * Math.PI / 2); g.translate(-960, -540); marquee(g, big, 540, 310, light, a * 260 + off, x < 540); g.restore(); };
      column(150, -1, 0); column(930, 1, 400);
      const r = back(a / 0.6); g.save(); g.translate(540, 960); g.scale(0.85 + 0.15 * r, 0.85 + 0.15 * r); g.translate(-540, -960); photo(220, 520, 640, 880); g.restore();
      const badge = (x, y, fn) => { g.fillStyle = acc; g.beginPath(); g.arc(x, y, 92 * Math.max(0, back((a - 0.15) / 0.5)), 0, 7); g.fill(); if (a > 0.45) fn(); };
      badge(240, 530, () => { g.fillStyle = "#101010"; g.beginPath(); heart(g, 240, 530, 46); g.fill(); }); badge(240, 1390, () => star(g, 240, 1390, 52, t * 1.5, "#101010")); star(g, 880, 930, 100 * back((a - 0.3) / 0.6), t * 1.5, acc);
      say([90, 1520, 900, 300, 96], acc, light, "#101010");
    } else {
      const u = a - 1.2; photo(0, 0, W, H); shade(1100, H, 0.7);
      g.save(); g.beginPath(); g.rect(0, 0, W, 1360); g.clip();
      for (let i = -1; i < 4; i++) { const y = ((i * 500 - u * 150) % 2000 + 2000) % 2000 - 250; textIn(g, big, 360, y, 640, 130, acc); textIn(g, footB, 360, y + 135, 640, 100, acc); }
      g.restore();
      g.fillStyle = light; g.beginPath(); g.arc(925, 960, 105 * Math.max(0, back(u / 0.6)), 0, 7); g.fill(); if (u > 0.3) star(g, 925, 960, 60, t * 1.5, "#101010");
      say([90, 1420, 900, 330, 112], light, acc, onAcc); sides(light);
    }
  }
  if (S.logoOn && S.logo) { const f = Math.min(200 / S.logo.width, 90 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; g.drawImage(S.logo, 60, 60, lw, lh); }
  g.restore();
}

/* ---------- template 10: "fashion reels", six pages; places and timing follow the original files, in seconds ---------- */
const PAL10 = [["#aae512", "#5530c1", "#0b0b0d", "#ffffff"], ["#ff5a1f", "#1f3fd1", "#0d0b0a", "#ffffff"], ["#ff7ac3", "#7a1f5c", "#140a11", "#ffffff"], ["#ffd23f", "#0f6b5a", "#0a0f0e", "#ffffff"]];
/* Anton and Darker Grotesque have no Arabic letters, so Arabic falls to the heavy and regular Arabic faces behind them */
const ANTON = `"SwAnton","SwLalezar","IBM Plex Sans Arabic",sans-serif`, GROTESQUE = `"SwGrotesque","IBM Plex Sans Arabic",sans-serif`;
let gonnerP = null;
function gonnerFonts() { return (gonnerP ||= Promise.all([["SwAnton", "anton", 400], ["SwGrotesque", "darker-grotesque", 700]].map(([fam, pkg, w]) => new FontFace(fam, `url(https://cdn.jsdelivr.net/npm/@fontsource/${pkg}@5/files/${pkg}-latin-${w}-normal.woff2)`, { unicodeRange: "U+0000-00FF,U+2000-206F" }).load().then((f) => document.fonts.add(f)))).catch(() => { gonnerP = null; })); }
function gonnerPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const keep = FAM; FAM = ANTON;
  try { drawGonner(g, t, pi, (t - P[pi].a) * Math.max(1, 5 / Math.max(0.5, P[pi].b - P[pi].a)), segAt(t)); } finally { FAM = keep; }
}
function drawGonner(g, t, pi, a, s) {
  const [acc, deep, dark, light] = S.pals[9], n = pi % 6, src = sources();
  const onAcc = lum(acc) > 140 ? "#101010" : "#ffffff";
  const key = clean(s?.kw) || T("جديد", "NEW"), big = S.title || key, brand = S.tape1 || S.cta || "sawalef.site", line = S.tape2 || heads()[1] || T("تشكيلة تشبه ذوقك", "Made for your style");
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  /* black stage; the grid swings into place */
  g.fillStyle = dark; g.fillRect(0, 0, W, H);
  { const k = kf(a, [[0, 0], [1.43, 1]]); g.save(); g.translate(540, 960); g.rotate(((1 - k) * 30 * Math.PI) / 180); const sc = 1.9 - 0.9 * k; g.scale(sc, sc); g.strokeStyle = hexA(light, 0.2 - 0.12 * k); g.lineWidth = 2; g.beginPath(); for (let x = -1200; x <= 1200; x += 120) { g.moveTo(x, -1500); g.lineTo(x, 1500); } for (let y = -1440; y <= 1440; y += 120) { g.moveTo(-1200, y); g.lineTo(1200, y); } g.stroke(); g.restore(); }
  /* a photo box: centre, size, turn and size-up, as the original moves it; the picture breathes 100 > 120 > 100 % */
  const photo = (i, cx, cy, w, h, deg, k, breathe) => {
    if (k <= 0 || w < 4 || h < 4) return; const m = src[(pi + i) % src.length];
    g.save(); g.translate(cx, cy); g.rotate((deg * Math.PI) / 180); g.scale(k, k); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); g.fillStyle = "#e6e6e6"; g.fillRect(-w / 2, -h / 2, w, h);
    slot(g, n + ":" + i, m, -w / 2, -h / 2, w, h, ZOOM[src.length > 1 ? 0 : (pi + i) % 2], breathe ? kf(a - breathe, [[0, 1], [1.7, 1.2], [2.3, 1.2], [3.6, 1]]) : 1.04); g.restore();
  };
  /* lime corner brackets blink in and out */
  const corner = (x, y, deg, from, to) => { if (a < from || a > to || (a - from < 0.8 && Math.floor((a - from) / 0.2) % 2)) return; g.save(); g.translate(x, y); g.rotate((deg * Math.PI) / 180); g.strokeStyle = acc; g.lineWidth = 20; g.beginPath(); g.moveTo(0, 70); g.lineTo(0, 0); g.lineTo(70, 0); g.stroke(); g.restore(); };
  const chip = (x, y, col, from) => { const k = kf(a - from, [[0, 0], [0.97, 1]]); if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(kf(a - from, [[0, Math.PI], [2.6, 0], [2.8, 0], [5.8, 6.28]])); g.fillStyle = col; g.fillRect(-22 * k, -22 * k, 44 * k, 44 * k); g.restore(); };
  const globe = (x, y, from) => { const k = kf(a - from, [[0, 0], [1.84, 1]]); if (k <= 0) return; const r = 100 * k; g.save(); g.translate(x, y); g.strokeStyle = acc; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, 0, Math.abs(Math.sin(t * 0.9 + (i * Math.PI) / 3)) * r, r, 0, 0, 7); g.stroke(); } for (const q of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(-r * Math.cos(Math.asin(q)), r * q); g.lineTo(r * Math.cos(Math.asin(q)), r * q); g.stroke(); } g.restore(); };
  const barcode = (x, y, deg, from) => { const u = a - from; if (u < 0 || (u < 0.7 && Math.floor(u / 0.1) % 2)) return; g.save(); g.translate(x, y); g.rotate((kf(u, [[1.2, 0], [2.4, deg]]) * Math.PI) / 180); g.fillStyle = light; g.fillRect(-153, -77, 306, 154); g.fillStyle = "#101010"; for (let bx = -138, i = 0; bx < 134; i++) { const bw = 3 + ((i * 7) % 4) * 3; g.fillRect(bx, -62, bw, 108); bx += bw + 6; } g.font = `${24}px ${GROTESQUE}`; g.textAlign = "center"; g.fillText("0 1 2 3 4 5 6 7 8", 0, 68); g.restore(); };
  /* small type, typed on from the reading side */
  const tag = (str, x, y, w, size, col, from, body) => { const q = clamp((a - from) / 1.1); if (q <= 0) return; const keep = FAM; if (body) FAM = GROTESQUE; if (rtlOf(str)) typedIn(g, a, from, from + 1.1, x - w / 2, y - size / 2, w, size * 1.3, () => textIn(g, str, x, y, w, size, col)); else { g.save(); g.beginPath(); g.rect(x - w / 2, y - size, w * q, size * 2); g.clip(); textIn(g, str, x, y, w, size, col); g.restore(); } FAM = keep; };
  const oval = (x, y, from) => { const k = kf(a - from, [[0, 0], [0.4, 0.7], [2.2, 1]]); if (k <= 0) return; g.strokeStyle = light; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 138 * k, 42 * k, 0, 0, 7); g.stroke(); };
  /* the spoken sentence, flickering in like the original headlines */
  const say = (cx, cy, w, h, size, from) => { const u = a - from; if (u < 0 || (u < 0.45 && Math.floor(u / 0.09) % 2)) return; g.save(); g.shadowColor = "rgba(0,0,0,.65)"; g.shadowBlur = 18; const box = [cx - w / 2, cy - h / 2, w, h, size]; if (s) caption(g, s, t, box, { text: light, accent: acc, bg1: onAcc }); else textIn(g, S.title || T("كلامك يظهر هنا", "Your words appear here"), cx, cy, w, size * 0.85, light); g.restore(); };
  /* a giant word, one under another, sliding */
  const stack = (cx, cy, rows, size, col, deg, move) => { g.save(); g.translate(cx, cy); g.rotate((deg * Math.PI) / 180); for (let i = 0; i < rows; i++) { const y = (i - (rows - 1) / 2) * size * 1.18, x = move * (i % 2 ? -1 : 1); g.globalAlpha = i === rows - 1 ? 1 : 0.28 + 0.14 * i; textIn(g, big, x, y, 1000, size, col); } g.restore(); };
  /* black tape with the running line, spinning into its corner */
  const tape = (cx, cy, from) => { const u = a - from; if (u <= 0) return; const w = kf(u, [[2.2, 152], [3.5, 1271]]), k = kf(u, [[0, 0], [0.97, 1]]); g.save(); g.translate(cx, cy); g.rotate((kf(u, [[0, -180], [1.6, 90], [1.7, 90], [3.5, -45]]) * Math.PI) / 180); g.scale(k, k); g.fillStyle = acc; g.fillRect(-w / 2, -76, w, 152); g.beginPath(); g.rect(-w / 2, -76, w, 152); g.clip(); marquee(g, T("لا تفوّت الجديد  •", "GET THE LOOK NOW  •"), 0, 82, onAcc, -u * 190, true); g.restore(); };
  if (n === 0) {
    stack(kf(a, [[0.2, 632], [2.07, 384]]), kf(a, [[2.24, 1445], [4.44, 502]]), 4, 200, light, kf(a, [[2.34, 0], [4.4, -5.5]]), kf(a, [[0.2, 90], [4.4, 0]]));
    photo(0, 420, kf(a, [[0.23, 1383], [1.97, 746], [2.23, 746], [4.37, 1145]]), 588, kf(a, [[1.43, 588], [3.1, 808]]), kf(a, [[0, -139], [1.8, 0]]), kf(a, [[0.23, 0], [1.8, 1]]), 1.33);
    photo(1, 782, kf(a, [[2.23, 1440], [4.37, 818]]), 360, kf(a, [[2.46, 360], [4.17, 656]]), kf(a, [[1.2, 90], [2.4, 0]]), kf(a, [[1.43, 0], [3, 1]]), 1.96);
    globe(915, 491, 2.34); barcode(256, 795, -8, 4.1);
    say(678, kf(a, [[0.27, 888], [1.97, 427], [2.23, 427], [4.37, 1438]]), 640, 330, 150, 0.3);
    tag(line, 400, 1726, 600, 46, light, 3.27, true); corner(1010, 1530, 90, 1.6, 3.2); corner(90, 260, 0, 3.6, 9); chip(126, kf(a, [[2.2, 355], [4.4, 1550]]), deep, 1.47);
  }
  if (n === 1) {
    { const q = clamp((a - 1.5) / 1.1); if (q > 0 && !(q < 0.5 && Math.floor(a / 0.09) % 2)) textIn(g, big, 540, 270, 1000, 250, acc); }
    photo(0, 540, kf(a, [[0, 741], [2, 1107], [2.97, 1107], [4.6, 721]]), kf(a, [[1.5, 673], [3.24, 938]]), 673, kf(a, [[0, -139], [1.3, 0]]), kf(a, [[0, 0], [1.57, 1]]), 1.43);
    tag(T("ستايل", "STYLE"), kf(a, [[4.3, 540], [4.9, 169]]), 95, 260, 52, light, 3.37); tag("NO.01", 540, 95, 240, 52, light, 3.7); oval(540, 95, 3.9); tag("2026", 914, 95, 200, 52, light, 4.1);
    say(430, kf(a, [[2.97, 527], [4.64, 1368]]), 700, 370, 128, 0.7);
    tag(brand, 260, kf(a, [[2.97, 1527], [4.64, 1640]]), 360, 48, light, 2); tag(T("قريباً", "UPCOMING"), 610, kf(a, [[2.97, 1527], [4.64, 1640]]), 300, 48, acc, 2.4);
    tape(kf(a, [[1.47, 106], [3.34, 787]]), 1765, 0.7);
    corner(91, 1035, -90, 2.4, 3.8); corner(984, 396, 90, 4, 9); chip(1000, 1500, acc, 1.2);
  }
  if (n === 2) {
    photo(0, 810, kf(a, [[0.6, 460], [1.8, 1040], [1.87, 1040], [3.57, 592]]) , 540, 934 * kf(a, [[0.6, 0], [2, 1]]), 0, 1, 2.47);
    photo(1, 276, kf(a, [[0.6, 1918], [1.73, 1366], [1.87, 1366], [3.57, 552]]), 437, 856 * kf(a, [[0.6, 0], [2, 1]]), 0, 1, 2.47);
    say(451, kf(a, [[1.87, 337], [3.61, 1306]]), 790, 310, 156, 0.4);
    tag(brand, 245, 1048, 390, 42, light, 2.64, true); tag(line, kf(a, [[1.81, 587], [3.98, 330]]), 1582, 560, 45, light, 2.14, true);
    tag(T("ستايل", "STYLE"), kf(a, [[4.2, 540], [5, 111]]), 1760, 200, 52, light, 3.4); tag("NO.01", 545, 1760, 240, 52, light, 4.2); oval(545, 1760, 4.3); tag("2026", 975, 1760, 180, 52, light, 4.5);
    globe(905, 1140, 2.4); corner(91, 127, 0, 2.7, 4.3); corner(1038, 158, 90, 4.6, 9); chip(74, kf(a, [[3, 561], [4.9, 1683]]), deep, 0.6);
  }
  if (n === 3) {
    { const al = 1 - clamp((a - 4.07) / 0.3); if (al > 0.01) { g.save(); g.globalAlpha = al; stack(kf(a, [[0, 1056], [1.63, 540]]), kf(a, [[1.7, 1307], [3.77, 624]]), 5, 228, light, 0, kf(a, [[0.4, 160], [3.7, 0]])); g.restore(); } }
    photo(0, kf(a, [[0.5, 540], [1.9, 413]]), kf(a, [[2.09, 960], [3.34, 681]]), 436, kf(a, [[1.1, 436], [2.8, 598]]), kf(a, [[0, -139], [1.3, 0]]), kf(a, [[0, 0], [1.57, 1]]), 1.07);
    photo(1, 542, kf(a, [[1.2, 1926], [3.57, 1608]]), 868, 623 * kf(a, [[1.77, 0], [3.64, 1]]), 0, 1, 2.84);
    say(400, 1170, 690, 230, 104, 2.37); tag("2026 / JUNE", 880, 1130, 300, 50, acc, 3.44);
    barcode(800, 789, -8, 0.6); globe(912, kf(a, [[2.73, 1363], [4.57, 1625]]), 1.7); corner(120, 250, 0, 2.6, 4.4); corner(960, 420, 90, 4.3, 9); chip(kf(a, [[0.5, 928], [2, 126]]), 330, acc, 0.57);
  }
  if (n === 4) {
    photo(0, kf(a, [[0.7, 867], [2.17, 540]]), 415, 886 * kf(a, [[0.7, 0], [2.2, 1]]), 533, 0, 1, 2.2);
    photo(1, kf(a, [[0.7, 329], [2.12, 751]]), kf(a, [[2.17, 1028], [3.43, 1643]]), 464, 553, kf(a, [[0, -139], [1.3, 0]]), kf(a, [[0.33, 0], [1.9, 1]]), 0.66);
    say(440, kf(a, [[0.33, 536], [2.07, 1472], [2.17, 1472], [3.43, 926]]), 690, 340, 160, 0.33);
    tag(brand, 270, 1215, 260, 40, light, 3.3, true); tag(line, 278, 1498, 420, 45, light, 2.73, true);
    { const k = kf(a - 2.6, [[0, 0], [0.97, 1]]); if (k > 0) { g.save(); g.translate(62, 1215); g.scale(k, k); g.fillStyle = deep; g.fillRect(-62, -50, 124, 100); g.strokeStyle = "#ffffff"; g.lineWidth = 8; const x = -18 + 22 * ((a * 0.8) % 1); g.beginPath(); g.moveTo(x - 22, 0); g.lineTo(x + 22, 0); g.moveTo(x + 4, -18); g.lineTo(x + 22, 0); g.lineTo(x + 4, 18); g.stroke(); g.restore(); } }
    tag("NO.01", 880, kf(a % 2.7, [[0, 1172], [1.35, 1202], [2.7, 1172]]), 200, 52, light, 2.3); oval(880, kf(a % 2.7, [[0, 1172], [1.35, 1202], [2.7, 1172]]), 2.47); tag("2026", 147, kf(a, [[0.7, 1335], [2.3, 1785]]), 200, 52, light, 0.7);
    barcode(880, 188, 0, 3.64); corner(100, 760, -90, 3.4, 9); chip(kf(a, [[1.4, 979], [2.8, 80]]), 752, deep, 0.3);
  }
  if (n === 5) {
    photo(0, kf(a, [[0.37, 304], [2.24, 663]]), kf(a, [[2.31, 1355], [3.74, 824]]), 661, kf(a, [[2.34, 661], [3.97, 938]]), kf(a, [[0, -139], [1.3, 0]]), kf(a, [[0.37, 0], [1.94, 1]]), 1.67);
    say(385, kf(a, [[2.31, 719], [3.74, 1220]]), 600, 430, 200, 0.4);
    tag(brand, kf(a, [[3.8, 656], [5.4, 362]]), 1514, 520, 40, light, 2.8); tag(line, 350, 1680, 540, 45, light, 3.67, true);
    tag(T("العنوان في البايو", "Find us in the bio"), 830, 250, 300, 40, light, 2.64, true); tag("2026 / JUNE", 840, 1667, 300, 50, acc, 4.64);
    tape(kf(a, [[0.63, 900], [3, 206]]), 215, 0);
    corner(1000, 1360, 90, 3, 9); chip(993, kf(a, [[1.5, 1026], [3.7, 1512]]), acc, 0.6);
  }
  if (S.logoOn && S.logo) { const f = Math.min(200 / S.logo.width, 90 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f, pos = [[60, 60], [60, 1780], [440, 40], [840, 60], [60, 60], [820, 1790]][n]; g.drawImage(S.logo, pos[0], pos[1], lw, lh); }
  g.restore();
}

/* ---------- template 11: "podcast", five pages; places and timing follow the original preview videos ---------- */
const PAL11 = [["#f4b1ff", "#543dd3", "#ffc04b", "#ffffff", "#282828"], ["#bfe3ff", "#1d4ed8", "#ffb020", "#ffffff", "#16202c"], ["#c9f2d5", "#0f6b4f", "#ffd166", "#ffffff", "#14251f"], ["#ffd9c2", "#b23a48", "#ffc857", "#ffffff", "#2b1a1c"]];
const POD_BOLD = `"SwPoppinsB","SwLalezar","IBM Plex Sans Arabic",sans-serif`, POD_TEXT = `"SwPoppins","IBM Plex Sans Arabic",sans-serif`;
let podP = null;
function podFonts() { return (podP ||= Promise.all([["SwPoppinsB", 700], ["SwPoppins", 400]].map(([fam, w]) => new FontFace(fam, `url(https://cdn.jsdelivr.net/npm/@fontsource/poppins@5/files/poppins-latin-${w}-normal.woff2)`, { unicodeRange: "U+0000-00FF,U+2000-206F" }).load().then((f) => document.fonts.add(f)))).catch(() => { podP = null; })); }
/* per page: ring centre, the two yellow pills and every card, as laid out in the original */
const POD = [
  { ring: [545, 1007], pill: [1134, 135], cards: [[138, 1380, 812, 364, 2]], web: [216, 192], wave: [837, 170], head: [219, 335], text: [500, 165], who: [1447, 1517], btn: 1628, play: [850, 810], eye: [278, 842] },
  { ring: [545, 451], pill: [672, 135], cards: [[86, 880, 913, 942, 0]], web: [213, 967], wave: [256, 742], head: [219, 1134], text: [1290, 190], who: [1534, 1601], btn: 1715, play: [837, 265], eye: [845, 967] },
  { ring: [472, 1399], pill: [1571, 135], line: [35, 54, 1021, 1814], cards: [[138, 559, 812, 373, 0.4]], web: [262, 1785], wave: [796, 1053], head: [219, 208], text: [368, 175], who: [621, 689], btn: 845, play: [243, 1021], eye: [813, 1461] },
  { ring: [545, 451], pill: [140, 125], line: [35, 818, 1018, 1061], cards: [[138, 1463, 812, 368, 0.4]], web: [338, 891], wave: [842, 891], head: [219, 1085], text: [1245, 185], who: [1534, 1601], btn: 1715, play: [270, 648], eye: [856, 640] },
  { ring: [545, 1067], pill: [759, 127], glass: [40, 1404, 1005, 560], cards: [[40, 59, 1005, 635, 0], [138, 1463, 812, 368, 0.4]], web: [335, 194], wave: [229, 1256], head: [219, 338], text: [505, 185], who: [1534, 1601], btn: 1715, play: [869, 1029], eye: [858, 178] },
];
function podPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const keep = FAM; FAM = POD_BOLD;
  try { drawPod(g, t, pi, (t - P[pi].a) * Math.max(1, 3.8 / Math.max(0.5, P[pi].b - P[pi].a)), segAt(t)); } finally { FAM = keep; }
}
function drawPod(g, t, pi, a, s) {
  const [bg, main, pop, paper, ink] = S.pals[10], n = pi % 5, l = POD[n], src = sources(), m = src[pi % src.length], [cx, cy] = l.ring, ar = T("ar", "en") === "ar";
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  /* each page opens as a circle growing out of the ring */
  g.fillStyle = main; g.fillRect(0, 0, W, H);
  { const r = kf(a, [[0, 0], [0.1, 32], [0.2, 130], [0.3, 340], [0.4, 560], [0.5, 760], [0.65, 950], [0.85, 1400], [1.1, 2300]]); g.fillStyle = bg; if (r >= 2290) g.fillRect(0, 0, W, H); else if (r > 0) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); } }
  const box = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); g.fill(); };
  /* shapes open sideways from a thin upright line */
  const grow = (x, y, w, h, r, col, from, len) => { const k = ez((a - from) / len); if (k > 0) box(x + (w * (1 - k)) / 2, y, Math.max(3, w * k), h, r, col); };
  if (l.line) { const k = ez((a - 0.9) / 1); if (k > 0) { const [x, y, w, h] = l.line; g.strokeStyle = hexA(paper, 0.6 * k); g.lineWidth = 3; g.beginPath(); g.roundRect(x + (w * (1 - k)) / 2, y, w * k, h, 80); g.stroke(); } }
  if (l.glass) { const [x, y, w, h] = l.glass; grow(x, y, w, h, 80, hexA(paper, 0.4), 0.8, 0.7); }
  l.cards.forEach(([x, y, w, h, wait]) => grow(x, y, w, h, 70, paper, 0.55 + wait * 0.55, 0.7));
  /* the yellow bar behind the ring */
  grow(n === 1 ? 138 : 135, l.pill[0], 815, l.pill[1], 70, pop, 0.55, 0.75);
  /* the ring with the picture in it */
  {
    const out1 = kf(a, [[0.45, 0], [0.6, 0.35], [0.8, 0.58], [0.95, 0.68], [1.2, 0.78], [1.5, 0.9], [1.9, 1]]), hole = kf(a, [[0.7, 0], [1, 0.3], [1.2, 0.62], [1.5, 0.8], [1.8, 0.836]]), R = 343 * out1, r = R * hole;
    if (R > 1) {
      g.fillStyle = main; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
      if (r > 3) { g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.fillStyle = bg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); slot(g, n + ":0", m, cx - 287, cy - 287, 574, 574, ZOOM[src.length > 1 ? 0 : pi % 2], 1.04); g.restore(); }
      /* the word goes around the band */
      g.save(); g.translate(cx, cy); g.scale(out1, out1); g.fillStyle = paper; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `42px ${POD_BOLD}`; const turn = t * 0.06;
      for (let i = 0; i < 6; i++) {
        const at = turn + (i / 6) * Math.PI * 2;
        if (ar) { g.save(); g.rotate(at); g.direction = "rtl"; g.fillText("بودكاست", 0, -314); g.restore(); }
        else { g.direction = "ltr"; const word = "PODCAST", ws = [...word].map((c) => g.measureText(c).width + 3); let x = -ws.reduce((q, w) => q + w, 0) / 2; [...word].forEach((c, j) => { g.save(); g.rotate(at + (x + ws[j] / 2) / 314); g.fillText(c, 0, -314); g.restore(); x += ws[j]; }); }
      }
      g.restore();
    }
  }
  /* play bubble and the yellow "eye" pause button */
  { const k = back((a - 1.1) / 0.55); if (k > 0) { const [x, y] = l.play, u = (t + n) % 3.2; g.save(); g.translate(x, y + Math.sin(t * 2.1) * 6); g.scale(k, k); box(-92, -62, 184, 124, 62, paper); g.rotate(u < 0.5 ? ez(u / 0.5) * Math.PI * 2 : 0); g.fillStyle = pop; g.beginPath(); g.moveTo(-22, -34); g.lineTo(34, 0); g.lineTo(-22, 34); g.closePath(); g.fill(); g.restore(); } }
  { const k = back((a - 1.25) / 0.55); if (k > 0) { const [x, y] = l.eye, u = (t + n + 1.6) % 3.2; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(0.13); g.fillStyle = pop; g.beginPath(); g.moveTo(-135, 0); g.quadraticCurveTo(0, -118, 135, 0); g.quadraticCurveTo(0, 118, -135, 0); g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-122, 0); g.quadraticCurveTo(0, -84, 122, 0); g.quadraticCurveTo(0, 84, -122, 0); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.rotate(u < 0.6 ? ez(u / 0.6) * Math.PI : 0); g.fillStyle = paper; g.fillRect(-17, -21, 11, 42); g.fillRect(7, -21, 11, 42); g.restore(); } }
  /* sound bars */
  { const k = back((a - 1) / 0.7); if (k > 0) { const [x, y] = l.wave, base = [70, 130, 180, 46, 106]; g.save(); g.translate(x, y); g.scale(k, k); base.forEach((h, i) => { const hh = Math.max(46, h * (0.72 + 0.34 * Math.sin(t * 7 + i * 1.9))); box(-137 + i * 60, -hh / 2, 46, hh, 23, paper); }); g.restore(); } }
  /* one line on the reading side, revealed from where reading starts */
  const line = (str, y, maxW, size, col, from, x0, fam) => {
    const q = clamp((a - from) / 0.9); if (q <= 0) return null; const keep = FAM; FAM = fam || POD_BOLD;
    const mine = own(str), rtl = rtlOf(mine.str); g.font = F(size * mine.k); const w = Math.min(g.measureText(mine.str).width, Math.min(1040, maxW * Math.max(1, mine.k))), left = rtl ? W - x0 - w : x0;
    g.save(); g.beginPath(); g.rect(rtl ? left + w * (1 - q) : left - 4, y - size * mine.k, w * q + 4, size * 2 * mine.k); g.clip(); g.globalAlpha = 0.3 + 0.7 * q; textIn(g, str, left + w / 2, y, maxW, size, col); g.restore(); FAM = keep; return { left, w, rtl };
  };
  /* the headline, up to two lines, with the yellow mark under its first word */
  {
    const head = S.title || spoken(0) || T("حلقة جديدة من البودكاست", "A new podcast episode"), all = head.trim().split(/\s+/); g.font = F(90);
    let cut = all.length; while (cut > 1 && g.measureText(all.slice(0, cut).join(" ")).width > 620) cut--;
    const rows = [all.slice(0, cut).join(" "), all.slice(cut).join(" ")].filter(Boolean), [x0, y] = l.head;
    { const k = ez((a - 0.95) / 0.5); if (k > 0) { g.font = F(90 * own(rows[0]).k); const fw = g.measureText(all[0]).width + 96, x = rtlOf(head) ? W - x0 + 48 - fw : x0 - 48; box(rtlOf(head) ? x + fw * (1 - k) : x, y - 65, Math.max(40, fw * k), 119, 60, pop); } }
    rows.forEach((r, i) => line(r, y + i * 102, 680, 90, ink, 1 + i * 0.25, x0));
  }
  /* what is being said, under the headline */
  { const [y, h] = l.text, q = clamp((a - 1.3) / 0.6); if (q > 0) { const keep = FAM; FAM = POD_TEXT; g.save(); g.globalAlpha = q; if (s) caption(g, s, t, [rtlOf(s.text) ? 161 : 219, y, 700, h, 58], { text: ink, accent: main, bg1: lum(main) > 150 ? ink : paper }); else textIn(g, T("كلامك يظهر هنا وأنت تتكلم", "Your words appear here as you speak"), 540, y + h / 2, 700, 49, ink); g.restore(); FAM = keep; } }
  line(S.tape1 || "sawalef.site", l.web[1], 420, 37, ink, 2.1, l.web[0] - 136, POD_TEXT);
  line(T("يقدّمها", "Speaker by:"), l.who[0], 640, 50, ink, 2.1, 227, POD_TEXT);
  line(S.tape2 || T("مقدّم البودكاست", "Your host name"), l.who[1], 640, 50, ink, 2.3, 227);
  /* the button, on the same side as the words above it */
  {
    const label = S.cta || [T("استمع الآن", "LISTEN NOW"), T("ابدأ الاستماع", "START LISTENING"), T("استمع واستمتع", "LISTEN AND ENJOY"), T("تابع الحلقة اليوم", "TUNE IN TODAY"), T("شغّل الحلقة", "PRESS PLAY NOW")][n], k = ez((a - 1.7) / 0.45);
    if (k > 0) { g.font = F(40 * own(label).k); const w = Math.max(470, Math.min(720, g.measureText(label).width + 140)), x = rtlOf(label) ? W - 230 - w : 230; box(x + (w * (1 - k)) / 2, l.btn - 46, Math.max(20, w * k), 92, 46, main); const q = clamp((a - 2.3) / 0.5); if (q > 0) { g.globalAlpha = q; textIn(g, label, x + w / 2, l.btn + 3, w - 60, 40, lum(main) > 150 ? ink : paper); g.globalAlpha = 1; } }
  }
  if (S.logoOn && S.logo) { const f = Math.min(200 / S.logo.width, 84 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f, [x, y] = [[540, 1832], [150, 86], [842, 1795], [150, 86], [540, 1875]][n]; g.globalAlpha = ez((a - 0.6) / 0.8); g.drawImage(S.logo, x - lw / 2, y - lh / 2, lw, lh); g.globalAlpha = 1; }
  g.restore();
}

/* ---------- template 12: "multi frame", fifteen layouts; frames, places and timing are the numbers of the original file, played by a small layer player ---------- */
const PAL12 = [["#d1fc09", "#111111", "#ffffff"], ["#ff6a3d", "#14110f", "#ffffff"], ["#7ad7ff", "#0c1522", "#ffffff"], ["#111111", "#f2efe8", "#161616"]];
const MF = [[{"p":{"k":[[0.634,960,538.5],[2.634,734,726.5]]},"s":{"k":[[0.634,0.859,0.859],[2.634,0.5,0.5]]},"o":[0],"t":"n","id":1341,"i":-1.034,"O":15.015},{"a":[45.203,-35.938],"p":[712.634,-124.735],"s":{"k":[[1.301,0,0],[2.302,1.437,1.437]]},"t":"t","fs":100.0,"id":365,"par":331,"i":1.301,"O":15.015,"role":"sym","ch":"\u00a9","ln":1,"w":55,"c":0},{"a":[252.686,-35.938],"p":[1166.03,908.063],"s":{"k":[[1.602,0,0],[2.603,2.2,2.2]]},"r":[90],"t":"t","fs":100.0,"id":363,"par":17,"i":1.602,"O":15.015,"role":"sym","ch":"\u2190","ln":1,"w":55,"c":0},{"a":[404.306,-40.859],"p":[-1106.125,-90.896],"s":[0.645,0.645],"t":"t","fs":100.0,"id":358,"par":351,"i":0.634,"O":15.015,"role":"brand","ln":1,"w":715,"c":1},{"rs":[839,161],"rr":[198],"f":0,"vp":[-1092,-92],"a":[-1092,-92],"p":[-962,-462.771],"s":{"k":[[0.968,0,0],[1.969,1,1]]},"t":"r","id":351,"par":331,"i":-0.033,"O":15.015},{"a":[0.13,148.226],"p":[-1464.023,-539.884],"s":[0.442,0.442],"t":"t","fs":100.0,"id":343,"par":15,"i":0.634,"O":15.015,"role":"para","ln":1,"w":7920,"c":2},{"a":[4.633,-40.859],"p":[-1459.978,-772.164],"s":[1.571,1.571],"t":"t","fs":100.0,"id":353,"par":15,"i":0.634,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"to":{"k":[[-0.033,-100],[1.301,100]]},"a":[864.828,211.657],"p":{"k":[[0.634,424,1754.249],[2.636,439.299,954.249]]},"s":[2.1,2.1],"t":"t","fs":100.0,"id":336,"par":331,"i":-0.033,"O":15.015,"role":"say","ln":1,"w":1650,"c":2},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[-349,-831],"s":[0.171,0.171],"t":"e","id":356,"par":15,"i":0.634,"O":15.015},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[1241,-783],"s":{"k":[[1.602,0,0],[2.603,0.706,0.706]]},"t":"e","id":388,"par":17,"i":1.602,"O":15.015},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[98.972,275.824],"s":{"k":[[0.968,0,0],[1.969,0.441,0.441]]},"t":"e","id":340,"par":336,"i":-0.033,"O":15.015},{"rs":[990,686],"rr":[60],"sc":2,"sw":[3],"f":1,"vp":[-1021,-667],"a":[-1021,-667],"p":{"k":[[0.634,280.5,-223],[2.649,280.5,205]]},"s":[0.5,0.5],"t":"r","id":15,"i":0.086,"O":15.015},{"rs":[980,686],"rr":[60],"f":1,"vp":[412,-667],"a":[412,-667],"p":{"k":[[0.754,800.5,-231],[2.754,800.5,205]]},"s":[0.5,0.5],"t":"r","id":19,"i":0.206,"O":15.015,"v":0},{"p":[412,-667],"t":"p","w":1100,"h":700,"id":368,"par":19,"i":0.206,"O":15.015},{"rs":[840,2026],"rr":[60],"f":1,"vp":[1432,3],"a":[1432,3],"p":{"k":[[0.634,539.5,2173],[2.634,540,1677]]},"s":[0.5,0.5],"r":[90],"t":"r","id":17,"i":0.326,"O":15.015,"v":0},{"p":[1432,3],"s":[1.9,1.9],"r":[-90],"t":"p","w":1080,"h":500,"id":369,"par":17,"i":0.326,"O":15.015},{"rs":{"k":[[0.634,2028,3710],[2.636,2025,2070]]},"rr":[60],"f":1,"vp":[-492,386],"a":[-492,386],"p":{"k":[[0.634,540,960],[2.636,539,920.5]]},"s":[0.5,0.5],"t":"r","id":331,"i":-1.034,"O":15.015,"v":0},{"p":[-492,386],"s":{"k":[[0.634,1.95,1.95],[2.636,1.108,1.108]]},"t":"p","w":1920,"h":1920,"id":367,"par":331,"i":0,"O":15.015}],[{"a":[-2.331,0.516],"p":[125.428,842.599],"s":{"k":[[1.668,1.55,1.55],[3.67,1,1]]},"o":[0],"t":"n","id":1115,"par":56,"i":1.001,"O":15.015},{"p":[-1739.446,-374.629],"s":{"k":[[1.668,1.13,1.13],[3.67,1,1]]},"o":[0],"t":"n","id":1111,"par":60,"i":1.001,"O":15.015},{"rs":[537,161],"rr":[198],"sc":0,"sw":[3],"f":0,"vp":[1017,-777],"a":[-1092,-92],"p":[-2469.797,823.725],"s":[1.262,1.262],"t":"r","id":406,"par":407,"i":0,"O":15.015},{"a":[264.261,1.511],"p":[455.219,-639.4],"s":[0.792,0.792],"t":"t","fs":100.0,"id":407,"par":58,"i":0,"O":15.015,"role":"big","ln":1,"w":330,"c":0},{"a":[45.203,-35.938],"p":[142.634,-119.651],"s":{"k":[[2.336,0,0],[3.337,1.437,1.437]]},"t":"t","fs":100.0,"id":404,"par":60,"i":2.336,"O":15.015,"role":"sym","ch":"\u00a9","ln":1,"w":55,"c":0},{"a":[68.646,-35.938],"p":[-1641.477,819.477],"s":{"k":[[2.669,0,0],[3.67,1.933,1.933]]},"t":"t","fs":100.0,"id":399,"par":54,"i":2.669,"O":15.015,"role":"sym","ch":"\u2726","ln":1,"w":55,"c":0},{"to":{"k":[[1.168,-100],[2.503,100]]},"a":[-2.284,22.191],"p":[-274.149,124.758],"s":[0.501,0.501],"t":"t","fs":100.0,"id":414,"par":1115,"i":1.168,"O":15.015,"role":"para","ln":1,"w":2970,"c":1},{"to":{"k":[[1.001,-100],[2.336,100]]},"a":[-0.367,-40.859],"p":[-279.767,-46.119],"s":[1.8,1.8],"t":"t","fs":100.0,"id":394,"par":1115,"i":1.001,"O":15.015,"role":"big","ln":1,"w":330,"c":1},{"to":{"k":[[1.001,-100],[2.336,100]]},"a":[0.13,-83.218],"p":[67.446,111.086],"s":[0.6,0.6],"t":"t","fs":100.0,"id":398,"par":1111,"i":1.001,"O":15.015,"role":"para","ln":1,"w":8030,"c":2},{"to":{"k":[[0.667,-100],[2.002,100]]},"a":[-1.375,21.561],"p":[52.478,-198.475],"s":[2.492,2.492],"t":"t","fs":100.0,"id":401,"par":1111,"i":0.667,"O":15.015,"role":"say","ln":1,"w":825,"c":0},{"to":{"k":[[2.669,-100],[4.004,100]]},"a":[264.261,1.511],"p":[2097.277,723.142],"s":[0.792,0.792],"t":"t","fs":100.0,"id":392,"par":56,"i":2.669,"O":15.015,"role":"brand","ln":1,"w":165,"c":1},{"es":[456,456],"f":1,"vp":[-1221.652,-11.95],"vs":[31.818,31.818],"a":[-1221.652,-11.95],"p":[2053.277,905],"s":{"k":[[2.336,0,0],[3.337,0.706,0.706]]},"t":"e","id":402,"par":56,"i":0,"O":15.015},{"rs":{"k":[[1.668,2170,1847],[3.67,2170,416]]},"rr":[60],"sc":0,"sw":[3],"f":0,"vp":[1118,808],"a":[1118,808],"p":{"k":[[0.334,2408.455,461.507],[1.668,535.975,461.507],[3.67,535.975,809.267]]},"s":[0.47,0.47],"t":"r","id":56,"i":0,"O":15.015},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[1905.596,-672.149],"s":{"k":[[2.669,0,0],[3.67,0.6,0.6]]},"t":"e","id":390,"par":58,"i":2.669,"O":15.015},{"rs":[2175,1380],"rr":[60],"f":1,"vp":[1118,-236],"a":[1118,-236],"p":{"k":[[1.668,537.975,-438.773],[3.67,537.975,354.587]]},"s":[0.47,0.47],"t":"r","id":58,"i":0,"O":15.015,"v":0},{"p":[1118,-236],"s":[1.335,1.335],"t":"p","w":1920,"h":1080,"id":411,"par":58,"i":0,"O":15.015},{"rs":[1298,898],"rr":[60],"f":1,"vp":[-325,567],"a":[-325,567],"p":{"k":[[1.668,744.383,2157.957],[3.67,744.383,1672.917]]},"s":[0.47,0.47],"t":"r","id":52,"i":0,"O":15.015,"v":0},{"p":[-236,560],"s":[1,1],"t":"p","w":1500,"h":950,"id":410,"par":52,"i":0,"O":15.015},{"rs":[820,898],"rr":[60],"f":1,"vp":[-1444,567],"a":[-1444,567],"p":{"k":[[1.668,218.453,2157.957],[3.67,218.453,1672.917]]},"s":[0.47,0.47],"t":"r","id":54,"i":0,"O":15.015,"v":0},{"p":[-1444,567],"s":[0.896,0.896],"t":"p","w":1080,"h":1080,"id":409,"par":54,"i":0,"O":15.015},{"rs":{"k":[[1.668,2177,2047],[3.67,2178,1064]]},"rr":[60],"f":1,"vp":[-769,-478],"a":[-765,-478],"p":{"k":[[0,2410.063,1405.487],[1.668,537.583,1405.487],[3.67,537.583,1181.767]]},"s":[0.47,0.47],"t":"r","id":60,"i":0,"O":15.015,"v":0},{"p":[-754,-488],"s":{"k":[[1.668,2,2],[3.67,1.02,1.02]]},"t":"p","w":2200,"h":1100,"id":408,"par":60,"i":0,"O":15.015}],[{"p":{"k":[[1.001,-839.885,379.427],[2.669,-923.031,572.56]]},"o":[0],"t":"n","id":1124,"par":79,"i":0.334,"O":15.015},{"p":{"k":[[1.001,338.5,1237.5],[2.669,338.65,1487.9]]},"s":[0.65,0.65],"r":[-90],"o":[0],"t":"n","id":1120,"i":0,"O":15.015},{"to":{"k":[[0.334,-100],[1.668,100]]},"a":[2.654,81.442],"p":{"k":[[1.001,481.194,-534.566],[2.669,665.463,-903.106]]},"s":{"k":[[1.001,1.56,1.56],[2.669,2.09,2.09]]},"r":[90],"t":"t","fs":100.0,"id":456,"par":1124,"i":0.334,"O":15.015,"role":"say","ln":1,"w":1430,"c":0},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[797,779],"s":{"k":[[1.668,0,0],[2.669,0.706,0.706]]},"t":"e","id":454,"par":79,"i":1.668,"O":15.015},{"to":{"k":[[0.834,-100],[2.169,100]]},"a":[-4.698,155.061],"p":[5.625,322.02],"s":[0.208,0.208],"t":"t","fs":100.0,"id":452,"par":456,"i":0.834,"O":15.015,"role":"para","ln":1,"w":8030,"c":2},{"a":[68.646,-35.938],"p":[1652.523,-182.523],"s":{"k":[[1.668,0,0],[2.669,1.933,1.933]]},"r":[90],"t":"t","fs":100.0,"id":424,"par":77,"i":1.668,"O":15.015,"role":"sym","ch":"\u2726","ln":1,"w":55,"c":1},{"rs":[732,1020],"rr":[60],"f":1,"vp":[1486,548],"a":[1486,548],"p":{"k":[[1.001,717.7,-316],[2.669,717.7,271.6]]},"s":[0.65,0.65],"r":[-90],"t":"r","id":75,"i":0,"O":15.015,"v":0},{"p":[1486,548],"s":[2.1,2.1],"r":[90],"t":"p","w":500,"h":375,"id":467,"par":75,"i":0,"O":15.015},{"rs":[732,492],"rr":[60],"sc":0,"sw":[3],"f":0,"vp":[1486,-228],"a":[1486,-228],"p":{"k":[[1.068,192.3,-321.2],[2.736,192.3,271.6]]},"s":[0.65,0.65],"r":[-90],"t":"r","id":77,"i":0,"O":15.015},{"rs":{"k":[[1.001,2008,1100],[2.669,1980,1490]]},"rr":[60],"f":1,"vp":[24,271],"a":[24,271],"p":{"k":[[-0.667,486.964,-1857.981],[1.001,486.964,370.019]]},"s":{"k":[[1.001,1.42,1.42],[2.669,1.05,1.05]]},"t":"r","id":79,"par":1120,"i":0,"O":15.015,"v":0},{"p":[24,271],"s":[2,2],"r":[90],"t":"p","w":775,"h":1100,"id":450,"par":79,"i":0,"O":15.015}],[{"p":{"k":[[1.168,528,345],[2.803,791.667,345]]},"s":[0.5,0.5],"r":[-90],"o":[0],"t":"n","id":1133,"i":0,"O":15.015},{"p":{"k":[[1.168,547.5,1602.5],[2.803,277,1602.5]]},"s":[0.5,0.5],"r":[-90],"o":[0],"t":"n","id":1131,"i":0,"O":15.015},{"es":[456,456],"f":1,"vp":[-1221.652,-11.95],"vs":[31.818,31.818],"a":[-1221.652,-11.95],"p":[-841.227,1051.5],"s":[0.706,0.706],"r":[90],"t":"e","id":534,"par":90,"i":0,"O":15.015},{"a":[-9.062,258.511],"p":[-1776.5,292],"s":[0.42,0.42],"r":[90],"t":"t","fs":100.0,"id":530,"par":90,"i":0,"O":15.015,"role":"para","ln":1,"w":4565,"c":1},{"a":[252.686,-35.938],"p":[1687.618,-1086.827],"s":{"k":[[1.835,0,0],[2.836,2.2,2.2]]},"r":[-90],"t":"t","fs":100.0,"id":522,"par":99,"i":1.835,"O":15.015,"role":"sym","ch":"\u2190","ln":1,"w":55,"c":0},{"a":[45.738,-36.364],"p":[1155.232,-628.722],"s":[1.167,1.167],"r":[90],"t":"t","fs":100.0,"id":519,"par":97,"i":0,"O":15.015,"role":"sym","ch":"\u00a9","ln":1,"w":55,"c":0},{"rs":[537,161],"rr":[198],"sc":1,"sw":[9],"f":0,"vp":[1017,-777],"a":[1017,-777],"p":[0.29,-40.859],"s":[1.262,1.262],"t":"r","id":516,"par":515,"i":0,"O":15.015},{"a":[0.29,-40.859],"p":[-1423.428,639.408],"r":[90],"t":"t","fs":100.0,"id":515,"par":90,"i":0,"O":15.015,"role":"big","ln":1,"w":330,"c":1},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[299,777],"s":{"k":[[1.835,0,0],[2.836,0.706,0.706]]},"t":"e","id":478,"par":101,"i":1.835,"O":15.015},{"a":[68.646,-35.938],"p":[-893.125,-651.735],"s":{"k":[[1.835,0,0],[2.836,1.5,1.5]]},"r":[90],"t":"t","fs":100.0,"id":526,"par":88,"i":1.835,"O":15.015,"role":"sym","ch":"\u2726","ln":1,"w":55,"c":0},{"to":{"k":[[0.601,-100],[1.935,100]]},"a":[-3.187,228.511],"p":[69.111,1850.304],"s":{"k":[[1.168,1.55,1.55],[2.836,0.9,0.9]]},"t":"t","fs":100.0,"id":476,"i":0.501,"O":15.015,"role":"say","ln":1,"w":1210,"c":0},{"a":[0.13,-83.205],"p":[941.882,-1146.817],"s":[0.433,0.433],"r":[90],"t":"t","fs":100.0,"id":474,"par":97,"i":0,"O":15.015,"role":"para","ln":1,"w":7975,"c":2},{"a":[4.633,1.511],"p":[1050.599,-1146.817],"s":[1.571,1.571],"r":[90],"t":"t","fs":100.0,"id":473,"par":97,"i":0,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"rs":[1244,970],"rr":[60],"sc":2,"sw":[3],"f":1,"vp":[1230,-724],"a":[1230,-724],"p":{"k":[[1.168,-279,345],[2.803,278,345]]},"s":[0.5,0.5],"r":[-90],"t":"r","id":97,"i":0,"O":15.015},{"rs":{"k":[[1.168,1244,2028],[2.803,1244,974]]},"rr":[60],"f":1,"vp":[1230,323],"a":[1230,323],"p":{"k":[[-0.3,60,2453.667],[1.368,60,85.667]]},"t":"r","id":99,"par":1133,"i":0,"O":15.015,"v":0},{"p":[1230,323],"s":{"k":[[1.168,2.8,2.8],[2.803,2,2]]},"r":[90],"t":"p","w":750,"h":650,"id":523,"par":99,"i":0,"O":15.015},{"rs":[1186,2026],"rr":[60],"f":1,"vp":[-57,3],"a":[-57,3],"p":{"k":[[-0.4,1725.5,988.5],[1.268,541.5,988.5]]},"s":[0.5,0.5],"r":[-90],"t":"r","id":101,"i":0,"O":15.015,"v":0},{"p":[4,0],"s":[1.9,1.9],"r":[90],"t":"p","w":1080,"h":750,"id":470,"par":101,"i":0,"O":15.015},{"rs":{"k":[[1.168,1138,2028],[2.803,1138,970]]},"rr":[60],"f":1,"vp":[-1285,-341],"a":[-1285,-341],"p":{"k":[[-0.501,60,2428],[1.168,60,60]]},"t":"r","id":88,"par":1131,"i":0,"O":15.015,"v":0},{"p":[-1285,-341],"s":{"k":[[1.168,2.23,2.23],[2.803,1.9,1.9]]},"r":[90],"t":"p","w":920,"h":600,"id":524,"par":88,"i":0,"O":15.015},{"rs":[1138,974],"rr":[60],"sc":0,"sw":[3],"f":0,"vp":[-1285,701],"a":[-1285,701],"p":{"k":[[1.168,1348.5,1602.5],[2.803,804.5,1602.5]]},"s":[0.5,0.5],"r":[-90],"t":"r","id":90,"i":0,"O":15.015}],[{"p":{"k":[[0.1,261,-1052],[1.768,261,960]]},"s":[0.5,0.5],"r":[90],"o":[0],"t":"n","id":1339,"i":0.1,"O":15.015},{"p":{"k":[[0,784.5,-1052],[1.668,784.5,960]]},"s":[0.5,0.5],"r":[90],"o":[0],"t":"n","id":1337,"i":0,"O":15.015},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[-1658,194],"s":[0.171,0.171],"r":[-90],"t":"e","id":562,"par":121,"i":0,"O":15.015},{"to":{"k":[[1.001,-100],[2.336,100]]},"a":[-6.511,115.141],"p":{"k":[[1.335,839.558,962.654],[3.003,1201.558,962.654]]},"s":[1.7,1.7],"r":[-90],"t":"t","fs":100.0,"id":554,"par":123,"i":1.001,"O":15.015,"role":"say","ln":1,"w":1265,"c":0},{"a":[404.306,-40.859],"p":[-1566.125,-489],"s":{"k":[[1.768,0,0],[2.769,0.645,0.645]]},"r":[-90],"t":"t","fs":100.0,"id":560,"par":127,"i":1.768,"O":15.015,"role":"brand","ln":1,"w":715,"c":1},{"rs":[839,161],"rr":[198],"f":0,"vp":[-1092,-92],"a":[-1092,-92],"p":[426.201,-42.571],"s":[1.55,1.55],"t":"r","id":559,"par":560,"i":1.768,"O":15.015},{"a":[45.203,-35.938],"p":[728.276,-896.569],"s":{"k":[[2.336,0,0],[3.337,1.167,1.167]]},"r":[-90],"t":"t","fs":100.0,"id":556,"par":125,"i":2.336,"O":15.015,"role":"sym","ch":"\u00a9","ln":1,"w":55,"c":0},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[-463,335],"s":{"k":[[1.768,0,0],[2.769,0.706,0.706]]},"t":"e","id":552,"par":123,"i":1.768,"O":15.015},{"to":{"k":[[2.002,-100],[3.337,100]]},"a":[4.633,1.511],"p":[56,-42.686],"s":[1.571,1.571],"r":[-90],"t":"t","fs":100.0,"id":551,"par":127,"i":2.002,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"to":{"k":[[2.169,-100],[3.504,100]]},"a":[0.13,-83.205],"p":[156,-42],"s":[0.463,0.463],"r":[-90],"t":"t","fs":100.0,"id":550,"par":127,"i":2.169,"O":15.015,"role":"para","ln":1,"w":7975,"c":2},{"a":[33.523,-45.312],"p":[-1341,558],"s":{"k":[[1.768,0,0],[2.769,10.741,10.741]]},"r":[-90],"t":"t","fs":100.0,"id":542,"par":121,"i":1.768,"O":15.015,"role":"sym","ch":"\u00ae","ln":1,"w":55,"c":0},{"rs":[1026,916],"rr":[60],"f":0,"vp":[-1341,558],"a":[-1341,558],"p":{"k":[[1.335,261,-290.5],[3.003,261,289.5]]},"s":[0.5,0.5],"r":[90],"t":"r","id":121,"i":0,"O":15.015,"v":0},{"p":[-1298,532],"s":[2,2],"r":[-90],"t":"p","w":540,"h":640,"id":540,"par":121,"i":0,"O":15.015},{"rs":{"k":[[1.335,3700,916],[3.003,2604,916]]},"rr":[60],"f":0,"vp":[550,558],"a":[550,558],"p":{"k":[[1.335,60,60],[3.003,610,60]]},"t":"r","id":123,"par":1339,"i":0,"O":15.015,"v":0},{"p":[550,558],"s":{"k":[[1.335,1.94,1.94],[3.003,1.38,1.38]]},"r":[-90],"t":"p","w":711,"h":1920,"id":536,"par":123,"i":0,"O":15.015},{"rs":[1236,1042],"rr":[60],"f":0,"vp":[1234,-489],"a":[1234,-489],"p":{"k":[[1.335,784.5,2261],[3.003,784.5,1577]]},"s":[0.5,0.5],"r":[90],"t":"r","id":125,"i":0,"O":15.015,"v":0},{"p":[1234,-489],"s":[2,2],"r":[-90],"o":[0.5],"t":"p","w":540,"h":650,"id":1641,"par":125,"i":0,"O":15.015},{"rs":{"k":[[1.335,3700,1042],[3.003,2396,1042]]},"rr":[60],"f":0,"vp":[-656,-489],"a":[-656,-489],"p":{"k":[[1.335,60,60],[3.003,-596,60]]},"t":"r","id":127,"par":1337,"i":0,"O":15.015,"v":0},{"p":[-656,-489],"s":{"k":[[1.335,3.05,3.05],[3.003,2,2]]},"r":[-90],"t":"p","w":550,"h":1225,"id":535,"par":127,"i":0,"O":15.015}],[{"to":{"k":[[1.668,-100],[3.003,100]]},"a":[0.13,505.657],"p":[113.996,1727.282],"s":[0.316,0.316],"t":"t","fs":100.0,"id":631,"i":1.668,"O":15.015,"role":"para","ln":1,"w":7920,"c":2},{"a":[33.13,-44.781],"p":[916.672,198.359],"s":{"k":[[1.835,1,1],[3.504,3.305,3.305],[5.606,1.784,1.784]]},"t":"t","fs":100.0,"id":619,"i":1.835,"O":15.015,"role":"sym","ch":"\u00ae","ln":1,"w":55,"c":0},{"es":[2276,2276],"f":0,"vp":[-834,24],"vs":[77.751,77.751],"a":[-834,24],"p":[554.929,914.536],"s":{"k":[[0,0.25,0.25],[1.368,0.525,0.525],[2.369,0.45,0.45],[5.005,0.425,0.425]]},"r":[-90],"t":"e","id":150,"i":0,"O":15.015,"v":0},{"p":[-834,24],"s":[2,2],"r":[90],"t":"p","w":900,"h":900,"id":625,"par":150,"i":0,"O":15.015},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[-834,6.516],"s":[0.187,0.187],"t":"e","id":633,"par":148,"i":0,"O":15.015},{"es":[2276,2276],"f":0,"vp":[-834,24],"vs":[77.751,77.751],"a":[-834,24],"p":{"k":[[0.701,-834,24],[2.369,-1724.933,14.452]]},"s":[0.979,0.979],"t":"e","id":148,"par":150,"i":0,"O":15.015,"v":0},{"p":[-834,6.516],"s":[2,2],"r":[90],"t":"p","w":900,"h":900,"id":617,"par":148,"i":0,"O":15.015},{"a":[573.611,-74.871],"p":[-834,24],"s":[2.213,2.213],"r":{"k":[[1.468,52],[14.982,-119]]},"t":"t","fs":69.0,"id":629,"par":585,"i":0,"O":15.015,"role":"say","ln":1,"w":796,"c":0},{"es":[2276,2276],"f":0,"vp":[-834,24],"vs":[77.751,77.751],"a":[-834,24],"p":{"k":[[0.701,-834,24],[2.369,40.063,45.387]]},"s":[0.979,0.979],"t":"e","id":585,"par":150,"i":0,"O":15.015,"v":0},{"p":[-834,24],"s":[2,2],"r":[90],"t":"p","w":900,"h":900,"id":626,"par":585,"i":0,"O":15.015}],[{"p":[0,-14.611],"s":[0.913,0.913],"r":[-2.5],"o":[0],"t":"n","id":1159,"par":168,"i":0,"O":15.015},{"p":[0,-14.611],"s":[0.913,0.913],"r":[-5],"o":[0],"t":"n","id":1157,"par":168,"i":0,"O":15.015},{"es":[193,193],"sc":1,"sw":[0],"f":0,"vp":[-504,-900],"a":[-504,-900],"p":{"k":[[2.002,-121.325,943.614],[2.973,1066.635,986.857],[3.971,-140,980.412]]},"s":[0.5,0.5],"r":[90],"o":[0],"t":"e","id":1141,"i":2.002,"O":15.015,"v":0},{"to":{"k":[[2.169,-100],[3.504,100]]},"a":[1.199,-40.859],"p":[540,1791.752],"s":[0.75,0.75],"t":"t","fs":100.0,"id":668,"i":2.169,"O":15.015,"role":"brand","ln":1,"w":275,"c":0},{"to":{"k":[[1.969,-100],[3.303,100]]},"a":[1.199,-40.859],"p":[540,143.474],"s":[0.75,0.75],"t":"t","fs":100.0,"id":667,"i":1.969,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"to":{"k":[[1.602,-100],[2.936,100]]},"a":[357.138,69.945],"p":[540,1227.887],"s":[1.35,1.35],"t":"t","fs":100.0,"id":640,"i":1.602,"O":15.015,"role":"say","ln":1,"w":1430,"c":2},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0,-513.718,988.472],[1.668,558.282,988.472],[4.004,558.282,988.472]]},"s":{"k":[[1.001,0.718,0.718],[2.669,0.548,0.548]]},"r":[90],"t":"e","id":168,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1,1],"r":[-90],"t":"p","w":1400,"h":1400,"id":642,"par":168,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.834,116.944,23.436],[3.17,772.748,945.463]]},"s":[0.553,0.553],"r":[2.5],"t":"e","id":172,"par":1159,"i":0.167,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":649,"par":172,"i":0.167,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.667,116.944,23.436],[3.003,1708,900]]},"s":[0.635,0.635],"r":[5],"t":"e","id":171,"par":1157,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":644,"par":171,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.834,116.944,23.436],[3.17,-600,1004]]},"s":[0.553,0.553],"r":[2.5],"t":"e","id":178,"par":1159,"i":0.167,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":637,"par":178,"i":0.167,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.667,116.944,23.436],[3.003,-1708,892]]},"s":[0.635,0.635],"r":[5],"t":"e","id":177,"par":1157,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":646,"par":177,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.834,116.944,23.436],[3.17,-1100,204]]},"s":[0.547,0.547],"r":[2.5],"t":"e","id":176,"par":1159,"i":0.167,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":641,"par":176,"i":0.167,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.667,116.944,23.436],[3.003,-1588,-540]]},"s":[0.565,0.565],"r":[5],"t":"e","id":175,"par":1157,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":647,"par":175,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.834,116.944,23.436],[3.17,-728,-804]]},"s":[0.606,0.606],"r":[2.5],"t":"e","id":174,"par":1159,"i":0.167,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":648,"par":174,"i":0.167,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.834,116.944,23.436],[3.17,928,-864]]},"s":[0.625,0.625],"r":[2.5],"t":"e","id":173,"par":1159,"i":0.167,"O":15.015,"v":0},{"p":[0,0],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":643,"par":173,"i":0.167,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.667,116.944,23.436],[3.003,1776,-664]]},"s":[0.565,0.565],"r":[5],"t":"e","id":169,"par":1157,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":650,"par":169,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.834,116.944,23.436],[3.17,1208.003,52.561]]},"s":[0.5,0.5],"r":[2.5],"t":"e","id":170,"par":1159,"i":0.167,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[-90],"t":"p","w":1080,"h":1080,"id":638,"par":170,"i":0.167,"O":15.015}],[{"a":[0.711,0.305],"p":[455.313,1229.34],"s":[0.5,0.5],"r":{"k":[[0,-102],[14.982,-77]]},"o":[0],"t":"n","id":1224,"i":0,"O":15.015},{"a":[0.711,0.305],"p":[455.313,1229.34],"s":[0.5,0.5],"r":{"k":[[0,-93],[14.982,-72]]},"o":[0],"t":"n","id":1218,"i":0,"O":15.015},{"p":{"k":[[0.3,4786.018,-792.696],[1.969,466.218,-751.082]]},"r":[3],"o":[0],"t":"n","id":1232,"par":1218,"i":0.3,"O":15.015},{"p":{"k":[[0,3500.806,-341.918],[1.668,-818.994,-300.303]]},"r":[3],"o":[0],"t":"n","id":1226,"par":1218,"i":0,"O":15.015},{"p":{"k":[[0.1,3743.813,1024.065],[1.768,-575.987,1065.68]]},"r":[3],"o":[0],"t":"n","id":1230,"par":1218,"i":0.1,"O":15.015},{"p":{"k":[[0.4,5618.024,274.64],[2.069,1298.224,316.255]]},"r":[3],"o":[0],"t":"n","id":1234,"par":1218,"i":0.4,"O":15.015},{"to":{"k":[[2.603,-100],[3.937,100]]},"a":[-1.189,22.191],"p":[540,1776.852],"s":[0.3,0.3],"t":"t","fs":100.0,"id":878,"i":2.569,"O":15.015,"role":"para","ln":1,"w":2970,"c":2},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":{"k":[[0.501,4717.221,-96.345],[2.169,2019.235,-333.38]]},"s":[0.846,0.846],"r":[-0.032],"t":"e","id":660,"par":1224,"i":0.501,"O":15.015},{"to":{"k":[[2.402,-100],[3.737,100]]},"a":[1.199,-40.859],"p":[932.621,148.002],"s":[0.7,0.7],"t":"t","fs":100.0,"id":665,"i":2.402,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"to":{"k":[[2.236,-100],[3.57,100]]},"a":[34.397,11.466],"p":[543,918],"s":[1.319,1.319],"t":"t","fs":100.0,"id":654,"i":2.236,"O":15.015,"role":"say","ln":1,"w":1100,"c":2},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.434,176.306,100.248],[4.404,989.615,1144.075]]},"s":{"k":[[0.434,0.67,0.67],[4.404,1.105,1.105]]},"r":{"k":[[0,0],[14.982,-21]]},"t":"e","id":294,"par":1232,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[0.911,0.911],"r":[90],"t":"p","w":1500,"h":1500,"id":662,"par":294,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.601,5164.396,1083.008],[2.269,2483.901,727.255]]},"s":[0.529,0.529],"r":{"k":[[0,12],[14.982,-13]]},"t":"e","id":296,"par":1224,"i":0.601,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":661,"par":296,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.434,108,-36],[4.404,1388.673,-458.682]]},"s":{"k":[[0.434,0.576,0.576],[4.404,0.678,0.678]]},"r":{"k":[[0,0],[14.982,-21]]},"t":"e","id":293,"par":1226,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":663,"par":293,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"p":{"k":[[0.2,4379.8,18.386],[1.869,-0.477,131.6]]},"s":[0.487,0.487],"t":"e","id":292,"par":1218,"i":0.2,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.434,60,60],[4.404,-206.164,-1387.393]]},"s":{"k":[[0.434,0.923,0.923],[4.404,0.58,0.58]]},"r":{"k":[[0,0],[14.982,-21]]},"t":"e","id":291,"par":1230,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":658,"par":291,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.434,60,60],[4.404,-1772.421,906.487]]},"s":{"k":[[0.434,1.12,1.12],[4.404,0.907,0.907]]},"r":{"k":[[0,0],[14.982,-21]]},"t":"e","id":290,"par":1234,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[0.9,0.9],"r":[90],"t":"p","w":1500,"h":1500,"id":657,"par":290,"i":0,"O":15.015}],[{"p":{"k":[[2.002,540,960],[3.403,540,640]]},"s":[0.5,0.5],"r":[-90],"o":[0],"t":"n","id":2543,"i":0,"O":15.015},{"es":[193,193],"sc":1,"sw":[0],"f":0,"vp":[-504,-900],"a":[-504,-900],"p":{"k":[[3.003,27.228,1382.651],[4.004,113.714,-993.27],[5.005,100.824,1420]]},"o":[0],"t":"e","id":1286,"par":2543,"i":3.003,"O":15.015,"v":0},{"to":{"k":[[2.836,-100],[4.171,100]]},"a":[0.13,-83.205],"p":[-2126.178,947.965],"s":[0.5,0.5],"r":[90],"t":"t","fs":100.0,"id":880,"par":2543,"i":2.836,"O":15.015,"role":"para","ln":1,"w":2970,"c":2},{"to":{"k":[[2.669,-100],[4.004,100]]},"a":[4.633,1.511],"p":[-2232,-826.858],"s":[1.3,1.3],"r":[90],"t":"t","fs":100.0,"id":680,"par":2543,"i":2.669,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"to":{"k":[[2.503,-100],[3.837,100]]},"a":[-3.187,-88.128],"p":[-1388,-835.664],"s":[2.5,2.5],"r":[90],"t":"t","fs":100.0,"id":678,"par":2543,"i":2.503,"O":15.015,"role":"say","ln":1,"w":1100,"c":0},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.501,5379.754,-953.619],[2.169,1651.754,-953.619]]},"s":[0.534,0.534],"t":"e","id":284,"par":2543,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":672,"par":284,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.534,5675.754,982.381],[2.202,1947.754,982.381]]},"s":[0.534,0.534],"t":"e","id":287,"par":2543,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":674,"par":287,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.1,3515.754,-961.619],[1.768,-548.246,-977.619],[2.002,-548.246,-977.619],[3.403,-212.246,-1153.619]]},"s":[0.534,0.534],"t":"e","id":285,"par":2543,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":675,"par":285,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.2,4291.754,142.381],[1.869,51.754,166.381],[2.002,51.754,166.381],[3.403,563.754,414.381]]},"s":{"k":[[2.002,1.283,1.283],[3.403,0.534,0.534]]},"t":"e","id":282,"par":2543,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":669,"par":282,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.334,4629.248,1293.617],[2.002,901.248,1277.617]]},"s":[0.716,0.716],"t":"e","id":286,"par":2543,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":673,"par":286,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.4,5209.248,93.617],[2.069,1481.248,93.617]]},"s":[0.716,0.716],"t":"e","id":283,"par":2543,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":670,"par":283,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0.3,4283.114,-1144.413],[1.969,659.114,-1120.413],[2.002,659.114,-1120.413],[3.403,555.114,-568.413]]},"s":[0.675,0.675],"t":"e","id":281,"par":2543,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[1.25,1.25],"r":[90],"t":"p","w":1080,"h":1080,"id":671,"par":281,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[0,2964.845,-161.637],[1.668,-1347.155,-145.637],[2.002,-1347.155,-145.637],[3.403,-763.155,94.363]]},"s":{"k":[[2.002,0.739,0.739],[3.403,1.17,1.201]]},"t":"e","id":259,"par":2543,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[0.855,0.833],"r":[90],"t":"p","w":1700,"h":1700,"id":676,"par":259,"i":0,"O":15.015}],[{"p":{"k":[[0,1775.286,964.721],[1.668,539.286,964.721]]},"s":{"k":[[1.001,0.69,0.69],[2.669,0.5,0.5]]},"r":[90],"o":[0],"t":"n","id":1293,"i":0,"O":15.015},{"p":{"k":[[2.336,53.607,63.757],[4.004,-1149.495,62.517]]},"s":{"k":[[2.336,1,1],[4.004,0.77,0.77]]},"o":[0],"t":"n","id":1319,"par":1293,"i":0,"O":15.015},{"p":[-1149.495,62.517],"s":{"k":[[2.336,1,1],[4.004,0.5,0.5]]},"o":[0],"t":"n","id":1321,"par":1293,"i":0,"O":15.015},{"p":{"k":[[2.336,1250.613,62.517],[4.004,53.607,63.757]]},"s":{"k":[[2.336,1,1],[4.004,1.31,1.31]]},"o":[0],"t":"n","id":1323,"par":1293,"i":0,"O":15.015},{"p":[1250.613,62.517],"s":{"k":[[2.336,0.5,0.5],[4.004,1,1]]},"o":[0],"t":"n","id":1326,"par":1293,"i":2.669,"O":15.015},{"to":{"k":[[1.001,-100],[2.336,100]]},"a":[1.444,-40.859],"s":[1.2,1.2],"t":"t","fs":100.0,"id":691,"i":1.001,"O":15.015,"role":"say","ln":1,"w":495,"c":2},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[78.5,141.5],"s":{"k":[[2.002,0,0],[3.003,0.086,0.086]]},"r":[90],"t":"e","id":690,"i":2.002,"O":15.015},{"to":{"k":[[1.835,-100],[3.17,100]]},"a":[4.633,-40.859],"p":[128.5,141.5],"s":[0.547,0.547],"t":"t","fs":100.0,"id":688,"i":1.835,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"to":{"k":[[1.335,-100],[2.669,100]]},"a":[-18.168,92.69],"p":[528.425,1790.46],"s":[0.25,0.25],"t":"t","fs":100.0,"id":686,"i":1.335,"O":15.015,"role":"para","ln":1,"w":7975,"c":2},{"a":[69.46,-36.364],"p":[974.5,141.5],"s":{"k":[[2.002,0,0],[3.003,0.707,0.707]]},"t":"t","fs":100.0,"id":684,"i":2.002,"O":15.015,"role":"sym","ch":"\u2726","ln":1,"w":55,"c":0},{"a":[32.779,-44.781],"p":[945.998,883.556],"s":{"k":[[2.002,0,0],[3.003,0.753,0.753]]},"t":"t","fs":100.0,"id":682,"i":2.002,"O":15.015,"role":"sym","ch":"\u00ae","ln":1,"w":55,"c":0},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":[60,60],"s":{"k":[[1.001,0.82,0.82],[2.669,0.966,0.966]]},"t":"e","id":565,"par":1319,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[0.9,0.9],"r":[-90],"t":"p","w":1500,"h":1500,"id":697,"par":565,"i":0.007,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[1.001,1272.311,62.24],[2.669,60,60]]},"s":[0.736,0.736],"t":"e","id":584,"par":1321,"i":0,"O":4.371,"v":0},{"p":[52,-48],"s":[0.9,0.9],"r":[-90],"t":"p","w":1500,"h":1500,"id":695,"par":584,"i":0,"O":4.371},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":{"k":[[1.001,-1127.797,62.24],[2.669,60,60]]},"s":[0.736,0.736],"t":"e","id":583,"par":1323,"i":0,"O":15.015,"v":0},{"p":[52,-48],"s":[0.9,0.9],"r":[-90],"t":"p","w":1500,"h":1500,"id":696,"par":583,"i":0,"O":15.015},{"es":[1088,1088],"f":0,"vp":[52,-48],"vs":[115.861,115.861],"a":[52,-48],"p":[60,60],"s":[0.736,0.736],"t":"e","id":1325,"par":1326,"i":2.669,"O":15.015,"v":0},{"p":[52,-48],"s":[0.9,0.9],"r":[-90],"t":"p","w":1500,"h":1500,"id":1324,"par":1325,"i":2.669,"O":15.015}],[{"to":{"k":[[2.503,-100],[3.837,100]]},"a":[378.654,126.511],"p":[516,937.899],"s":[2.585,2.585],"t":"t","fs":100.0,"id":876,"par":836,"i":2.002,"O":15.015,"role":"say","ln":1,"w":1155,"c":2},{"a":[252.686,-35.938],"p":[318.03,854.326],"s":{"k":[[2.803,0,0],[3.804,2.2,2.2]]},"r":[180],"t":"t","fs":100.0,"id":875,"par":834,"i":2.302,"O":15.015,"role":"sym","ch":"\u2190","ln":1,"w":55,"c":0},{"a":[33.13,-44.781],"p":[-1582.444,292.556],"s":{"k":[[2.603,0,0],[3.604,6.538,6.538]]},"t":"t","fs":100.0,"id":897,"par":836,"i":2.102,"O":15.015,"role":"sym","ch":"\u00ae","ln":1,"w":55,"c":0},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[311,268],"s":{"k":[[2.503,0,0],[3.504,0.522,0.522]]},"t":"e","id":874,"par":836,"i":2.002,"O":15.015},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[-597,-804],"s":{"k":[[2.503,0,0],[3.504,0.618,0.618]]},"t":"e","id":873,"par":838,"i":2.002,"O":15.015},{"to":{"k":[[2.97,-100],[4.304,100]]},"a":[0.13,-83.205],"p":[-2298,-457.009],"s":[0.556,0.556],"t":"t","fs":100.0,"id":872,"par":840,"i":2.469,"O":15.015,"role":"para","ln":1,"w":8030,"c":2},{"to":{"k":[[2.603,-100],[3.937,100]]},"a":[4.633,1.511],"p":[-2298,-536.481],"s":[2.055,2.055],"t":"t","fs":100.0,"id":871,"par":840,"i":2.102,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[1723,-890],"s":{"k":[[2.603,0,0],[3.604,0.171,0.171]]},"t":"e","id":870,"par":838,"i":2.102,"O":15.015},{"a":[404.306,-40.859],"p":[-743.125,-787.666],"s":{"k":[[2.803,0,0],[3.804,0.516,0.516]]},"t":"t","fs":100.0,"id":869,"par":840,"i":2.302,"O":15.015,"role":"brand","ln":1,"w":715,"c":1},{"rs":[839,161],"rr":[198],"f":0,"vp":[-1092,-92],"a":[-1092,-92],"p":[426.201,-42.571],"s":[1.446,1.446],"t":"r","id":868,"par":869,"i":2.302,"O":15.015},{"a":[45.203,-35.938],"p":[2132.634,162.265],"s":{"k":[[2.703,0,0],[3.704,1.437,1.437]]},"t":"t","fs":100.0,"id":867,"par":834,"i":2.202,"O":15.015,"role":"sym","ch":"\u00a9","ln":1,"w":55,"c":0},{"rs":{"k":[[1.835,2020,1810],[3.504,2020,978]]},"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[518,-521],"a":[518,-32],"p":{"k":[[1.835,540,738],[3.504,540,944]]},"s":{"k":[[-0.167,0.185,0.185],[1.502,0.5,0.5]]},"t":"r","id":838,"i":0,"O":15.015,"v":0},{"p":[518,-521],"s":{"k":[[1.835,1.71,1.71],[3.504,1.1,1.1]]},"t":"p","w":1920,"h":1080,"id":856,"par":838,"i":0,"O":15.015},{"rs":[2438,966],"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[-629,523],"a":[-629,523],"p":{"k":[[1.835,540,2171.5],[3.504,535.5,1691.5]]},"s":[0.413,0.413],"t":"r","id":836,"i":0,"O":15.015},{"rs":[2020,770],"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[-1364,-521],"a":[-1364,-521],"p":{"k":[[1.835,542,-236.5],[3.504,540,227.5]]},"s":[0.5,0.5],"t":"r","id":840,"i":0,"O":15.015},{"rs":{"k":[[1.835,2020,1810],[3.504,2020,966]]},"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[1255,523],"a":[1255,-382],"p":{"k":[[1.835,540,980],[3.504,540,769]]},"s":{"k":[[0,0.25,0.25],[1.668,0.5,0.5]]},"t":"r","id":834,"i":0,"O":15.015,"v":0},{"p":[1255,523],"s":{"k":[[1.835,1.71,1.71],[3.504,1.1,1.1]]},"t":"p","w":1920,"h":1080,"id":881,"par":834,"i":0,"O":15.015}],[{"p":{"k":[[-0.801,2556.091,699.5],[0.868,548.091,699.5]]},"s":[0.5,0.5],"o":[0],"t":"n","id":1305,"i":0,"O":15.015},{"to":{"k":[[1.902,-100],[3.237,100]]},"a":[0.13,-83.205],"p":[514.263,-167.879],"s":[0.4,0.4],"t":"t","fs":100.0,"id":973,"par":885,"i":1.635,"O":15.015,"role":"para","ln":1,"w":6380,"c":2},{"to":{"k":[[2.035,-100],[3.37,100]]},"a":[-261.864,-40.859],"p":[498.345,-304.571],"s":[1.5,1.5],"t":"t","fs":100.0,"id":954,"par":885,"i":1.768,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"a":[132.777,-36.364],"p":[602,1531],"s":{"k":[[2.135,0,0],[3.136,2.2,2.2]]},"r":[180],"t":"t","fs":100.0,"id":914,"par":842,"i":1.869,"O":15.015,"role":"sym","ch":"\u2190","ln":1,"w":55,"c":0},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[-685,1425],"s":{"k":[[1.902,0,0],[2.903,0.925,0.925]]},"t":"e","id":913,"par":842,"i":1.635,"O":15.015},{"rs":[537,161],"rr":[198],"sc":0,"sw":[3],"f":0,"vp":[1017,-777],"a":[-1092,-92],"p":[-2469.797,823.725],"s":[1.262,1.262],"t":"r","id":952,"par":951,"i":2.002,"O":15.015},{"a":[191.958,-40.809],"p":[-1114,-878.08],"s":{"k":[[2.269,0,0],[3.27,0.792,0.792]]},"t":"t","fs":100.0,"id":951,"par":887,"i":2.002,"O":15.015,"role":"big","ln":1,"w":330,"c":0},{"to":{"k":[[1.735,-100],[3.07,100]]},"a":[-4.062,304.511],"p":[-1374.199,108.781],"s":[1.45,1.45],"t":"t","fs":100.0,"id":912,"par":887,"i":1.468,"O":15.015,"role":"say","ln":1,"w":1980,"c":2},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[-565.293,-911.614],"s":{"k":[[2.135,0,0],[3.136,0.171,0.171]]},"t":"e","id":911,"par":887,"i":1.869,"O":15.015},{"a":[45.203,-35.938],"p":[1304.897,-1013.735],"s":{"k":[[2.035,0,0],[3.036,1.5,1.5]]},"t":"t","fs":100.0,"id":910,"par":885,"i":1.768,"O":15.015,"role":"sym","ch":"\u00a9","ln":1,"w":55,"c":0},{"rs":[980,1200],"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[-946,-421],"a":[-946,-521],"p":{"k":[[0.801,-1612.183,-766],[2.469,-470,-766]]},"t":"r","id":887,"par":1305,"i":0.801,"O":15.015},{"rs":{"k":[[0.801,2020,1200],[2.469,970,1200]]},"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[943,-521],"a":[943,-521],"p":{"k":[[0.801,43.817,-668],[2.469,570,-668]]},"t":"r","id":885,"par":1305,"i":0,"O":15.015,"v":0},{"p":[943,-521],"s":{"k":[[0.801,1.92,1.92],[2.469,1.622,1.622]]},"t":"p","w":1080,"h":775,"id":903,"par":885,"i":0,"O":15.015},{"rs":[2010,2430],"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[-2,523],"p":{"k":[[-0.701,2548,1012],[0.968,540,1012],[2.636,540,1012]]},"s":[0.5,0.5],"t":"r","id":842,"i":0,"O":15.015,"v":0},{"p":[-2,523],"s":[1.9,1.9],"t":"p","w":1080,"h":1500,"id":900,"par":842,"i":0,"O":15.015}],[{"p":{"k":[[0.1,-872.5,971.054],[1.768,279.5,971.054]]},"s":[0.5,0.5],"r":[-90],"o":[0],"t":"n","id":1309,"i":0.1,"O":15.015},{"p":{"k":[[0,-350.5,971.054],[1.668,801.5,971.054]]},"s":[0.5,0.5],"r":[-90],"o":[0],"t":"n","id":1307,"i":0,"O":15.015},{"to":{"k":[[2.069,-100],[3.403,100]]},"a":[4.633,-83.229],"p":[544.987,-1450],"s":[1.548,1.548],"r":[90],"t":"t","fs":100.0,"id":990,"par":962,"i":2.069,"O":15.015,"role":"brand","ln":1,"w":165,"c":0},{"to":{"k":[[2.336,-100],[3.67,100]]},"a":[-7.062,-86.229],"p":[1006,-932.185],"s":[0.6,0.6],"r":[90],"t":"t","fs":100.0,"id":986,"par":964,"i":2.336,"O":15.015,"role":"para","ln":1,"w":4620,"c":2},{"to":{"k":[[1.768,-100],[3.103,100]]},"a":[-9.062,117.511],"p":[-1316.827,-1454],"s":[3.461,3.461],"r":[90],"t":"t","fs":100.0,"id":984,"par":962,"i":1.768,"O":15.015,"role":"say","ln":1,"w":770,"c":0},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[413.108,284],"s":{"k":[[2.202,0,0],[3.203,0.925,0.925]]},"t":"e","id":982,"par":1307,"i":2.202,"O":15.015},{"a":[404.306,-40.859],"p":[-1580.017,-1031.991],"s":{"k":[[2.336,0.25,0.25],[3.337,0.516,0.516],[3.77,0.6,0.6]]},"r":[90],"t":"t","fs":100.0,"id":980,"par":1307,"i":2.336,"O":15.015,"role":"brand","ln":1,"w":715,"c":1},{"rs":[839,161],"rr":[198],"f":0,"vp":[-1092,-92],"a":[-1092,-92],"p":[426.201,-42.571],"s":[1.55,1.55],"t":"r","id":979,"par":980,"i":2.336,"O":15.015},{"a":[68.646,-35.938],"p":[1640.523,-800.152],"s":{"k":[[2.202,0,0],[3.203,1.933,1.933]]},"r":[90],"t":"t","fs":100.0,"id":976,"par":964,"i":2.202,"O":15.015,"role":"sym","ch":"\u2726","ln":1,"w":55,"c":0},{"rs":{"k":[[1.335,3680,2016],[3.003,2472,2016]]},"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[-612,-521],"a":[-612,-521],"p":{"k":[[1.335,82.108,576],[3.003,-529.892,576]]},"t":"r","id":962,"par":1309,"i":0,"O":15.015,"v":0},{"p":[-612,-521],"s":{"k":[[1.335,1.94,1.94],[3.003,1.32,1.32]]},"r":[90],"t":"p","w":1600,"h":1920,"id":969,"par":962,"i":0,"O":15.015},{"rs":{"k":[[1.335,0,2016],[2.169,0,2016],[3.003,1138,2016]]},"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[1275,-2],"a":[1275,-2],"p":[539,322.5],"s":[0.5,0.5],"r":[-90],"t":"r","id":964,"i":2.202,"O":15.015,"v":0},{"p":[1275,-2],"s":{"k":[[2.169,2.4,2.4],[3.003,1.9,1.9]]},"r":[90],"t":"p","w":1080,"h":700,"id":966,"par":964,"i":2.202,"O":15.015}],[{"p":{"k":[[-0.701,-952,1566.5],[0.968,1022,1566.5]]},"s":[0.5,0.5],"o":[0],"t":"n","id":1311,"i":0,"O":15.015},{"to":{"k":[[1.435,-100],[2.769,100]]},"a":[0.716,211.511],"p":[-690,943],"s":[2.044,2.044],"r":[-90],"t":"t","fs":100.0,"id":1054,"par":996,"i":1.435,"O":15.015,"role":"big","ln":1,"w":1100,"c":2},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[-687,-2340],"s":{"k":[[1.301,0,0],[2.302,0.5,0.5]]},"t":"e","id":1052,"par":994,"i":1.301,"O":15.015},{"a":[252.686,-35.938],"p":[538.683,976.639],"s":{"k":[[1.401,0,0],[2.402,2.2,2.2]]},"r":[180],"t":"t","fs":100.0,"id":1050,"par":994,"i":1.401,"O":15.015,"role":"sym","ch":"\u2190","ln":1,"w":55,"c":0},{"to":{"k":[[0.2,-100],[1.535,100]]},"a":[-2.284,14.691],"p":[-938,315.321],"s":[2.64,2.64],"t":"t","fs":100.0,"id":1046,"par":998,"i":0.2,"O":15.015,"role":"say","ln":1,"w":1045,"c":0},{"rs":[537,161],"rr":[198],"sc":0,"sw":[3],"f":0,"vp":[1017,-777],"a":[-1092,-92],"p":[-2469.797,823.725],"s":[1.262,1.262],"t":"r","id":1042,"par":1041,"i":1.502,"O":15.015},{"a":[191.958,-40.809],"p":[571.341,-1508.319],"s":{"k":[[1.502,0.4,0.4],[2.503,1,1]]},"t":"t","fs":100.0,"id":1041,"par":998,"i":1.502,"O":15.015,"role":"big","ln":1,"w":330,"c":0},{"a":[45.203,-35.938],"p":[1036.634,45.265],"s":{"k":[[1.502,0,0],[2.503,1.437,1.437]]},"t":"t","fs":100.0,"id":1040,"par":994,"i":1.502,"O":15.015,"role":"sym","ch":"\u00a9","ln":1,"w":55,"c":0},{"a":[68.646,-35.938],"p":[-1629.477,255.477],"s":{"k":[[1.201,0,0],[2.202,1.933,1.933]]},"r":[-90],"t":"t","fs":100.0,"id":1039,"par":996,"i":1.201,"O":15.015,"role":"sym","ch":"\u2726","ln":1,"w":55,"c":0},{"rs":[2016,2400],"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[-2,-521],"a":[-2,-521],"p":{"k":[[-0.801,-1433,636.5],[0.868,539,636.5],[2.202,539,636.5]]},"s":[0.5,0.5],"t":"r","id":998,"i":0,"O":15.015,"v":0},{"p":[-2,-521],"s":[1.91,1.91],"t":"p","w":1080,"h":1270,"id":1000,"par":998,"i":0,"O":15.015},{"rs":{"k":[[0.534,2016,1240],[2.202,980,1240]]},"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[658,523],"a":[658,523],"p":{"k":[[0.534,-921,84],[2.202,-383,84]]},"t":"r","id":994,"par":1311,"i":0,"O":15.015,"v":0},{"p":[658,523],"s":{"k":[[0.534,2.1,2.1],[2.202,1.4,1.4]]},"t":"p","w":1080,"h":900,"id":1001,"par":994,"i":0,"O":15.015},{"rs":[1240,980],"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[-1230,523],"a":[-1230,523],"p":{"k":[[0.534,-458.5,1576.5],[2.202,281.5,1576.5]]},"s":[0.5,0.5],"r":[90],"t":"r","id":996,"i":0,"O":15.015}],[{"p":{"k":[[-0.367,1949.5,961.25],[1.301,801.5,961.25]]},"s":[0.5,0.5],"r":[-90],"o":[0],"t":"n","id":1315,"i":0,"O":15.015},{"p":{"k":[[-0.467,1427.5,961.25],[1.201,279.5,961.25]]},"s":[0.5,0.5],"r":[-90],"o":[0],"t":"n","id":1313,"i":0,"O":15.015},{"a":[33.523,-45.312],"p":[2,-521],"s":{"k":[[1.201,0,0],[2.202,10.741,10.741]]},"r":[90],"t":"t","fs":100.0,"id":1085,"par":851,"i":1.201,"O":15.015,"role":"sym","ch":"\u00ae","ln":1,"w":55,"c":0},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[-549,-881],"s":{"k":[[1.702,0,0],[2.703,0.32,0.32]]},"t":"e","id":1083,"par":851,"i":1.702,"O":15.015},{"a":[45.203,-35.938],"p":[-1705.033,191.265],"s":{"k":[[1.535,0,0],[2.536,1.437,1.437]]},"t":"t","fs":100.0,"id":1081,"par":1055,"i":1.535,"O":15.015,"role":"sym","ch":"\u00a9","ln":1,"w":55,"c":0},{"es":[456,456],"f":0,"vp":[-1410,124],"a":[-1410,124],"p":[1641.116,-811],"s":{"k":[[1.535,0,0],[2.536,0.583,0.583]]},"t":"e","id":1079,"par":849,"i":1.535,"O":15.015},{"a":[252.686,-35.938],"p":[-201.97,384.062],"s":{"k":[[1.668,0,0],[2.669,2.2,2.2]]},"r":[-90],"t":"t","fs":100.0,"id":1078,"par":1055,"i":1.668,"O":15.015,"role":"sym","ch":"\u2190","ln":1,"w":55,"c":0},{"to":{"k":[[0.534,-100],[1.869,100]]},"a":[-2.284,-86.229],"p":[1045.515,106.431],"s":[1.66,1.66],"r":[90],"t":"t","fs":100.0,"id":1072,"par":1057,"i":0.534,"O":15.015,"role":"say","ln":1,"w":990,"c":0},{"to":{"k":[[0.868,-100],[2.202,100]]},"a":[0.13,-83.205],"p":[406.011,115.538],"s":[0.428,0.428],"r":[90],"t":"t","fs":100.0,"id":1071,"par":1057,"i":0.868,"O":15.015,"role":"para","ln":1,"w":7920,"c":2},{"a":[404.306,-40.859],"p":[182.089,331.849],"s":{"k":[[1.034,0.124,0.124],[2.035,0.261,0.261]]},"t":"t","fs":100.0,"id":1068,"par":1063,"i":1.034,"O":15.015,"role":"brand","ln":1,"w":715,"c":1},{"rs":[839,161],"rr":[198],"f":0,"vp":[-1092,-92],"a":[-1092,-92],"p":[437.816,-43.479],"s":[1.842,1.842],"t":"r","id":1067,"par":1068,"i":1.034,"O":15.015},{"a":[69.46,-36.364],"p":[1623.05,787.699],"s":{"k":[[1.535,0,0],[2.536,1.933,1.933]]},"r":[90],"t":"t","fs":100.0,"id":1064,"par":1057,"i":1.535,"O":15.015,"role":"sym","ch":"\u2726","ln":1,"w":55,"c":0},{"rs":[1804,966],"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[-946,523],"a":[-946,523],"p":[-883.5,60],"t":"r","id":1055,"par":1315,"i":0,"O":15.015,"v":0},{"p":[-946,523],"s":[1.94,1.94],"r":[90],"t":"p","w":540,"h":960,"id":1074,"par":1055,"i":0,"O":15.015},{"rs":[1806,966],"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[941,523],"a":[941,523],"p":[1003.5,60],"t":"r","id":1057,"par":1315,"i":0,"O":15.015},{"to":{"k":[[0.367,-100],[1.702,100]]},"a":[-3.187,-88.128],"p":[-1737.229,-869.664],"s":[1.614,1.614],"t":"t","fs":100.0,"id":1063,"par":847,"i":0.367,"O":15.015,"role":"big","ln":1,"w":1265,"c":2},{"rs":{"k":[[0.868,987,1790],[2.536,987,1068]]},"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[-1314,-521],"a":[-1314,-521],"p":{"k":[[0.868,-883.5,60],[2.536,-1251.5,60]]},"r":[90],"t":"r","id":847,"par":1313,"i":0,"O":15.015},{"rs":{"k":[[0.868,1790,978],[2.536,1056,978]]},"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[1316,-521],"a":[1316,-521],"p":{"k":[[0.868,1003.5,60],[2.536,1378.5,60]]},"t":"r","id":849,"par":1313,"i":0,"O":15.015,"v":0},{"p":[1316,-521],"s":[1.94,1.94],"r":[90],"t":"p","w":540,"h":960,"id":1075,"par":849,"i":0,"O":15.015},{"rs":{"k":[[0.868,0,978],[2.668,1404,978]]},"rr":[60],"sc":1,"sw":[9],"f":1,"vp":[2,-521],"a":[2,-521],"p":[64.5,60],"t":"r","id":851,"par":1313,"i":1.034,"O":15.015,"v":0},{"p":[2,-521],"s":[2,2],"r":[90],"t":"p","w":540,"h":750,"id":1073,"par":851,"i":1.034,"O":14.982}]];
/* a value at time T: fixed, or eased between its keys */
function mfv(v, T, d) {
  if (v === undefined) return d; const k = v.k; if (!k) return v;
  if (T <= k[0][0]) return k[0].slice(1); for (let i = 1; i < k.length; i++) if (T <= k[i][0]) { const a = k[i - 1], b = k[i], q = ez((T - a[0]) / (b[0] - a[0] || 1)); return b.slice(1).map((x, j) => a[j + 1] + (x - a[j + 1]) * q); }
  return k[k.length - 1].slice(1);
}
function multiPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  drawMulti(g, t, pi, Math.min(13, (t - P[pi].a) * Math.max(1, 4.2 / Math.max(0.5, P[pi].b - P[pi].a))), segAt(t));
}
function drawMulti(g, t, pi, T_, s) {
  const [acc, bg, paper] = S.pals[11], n = pi % MF.length, L = MF[n], src = sources(), byId = new Map(L.map((e) => [e.id, e]));
  const onBg = lum(bg) > 140 ? "#161616" : "#ffffff", colour = (c) => (c === 0 ? acc : c === 1 ? bg : paper);
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const base = g.getTransform();
  /* a layer sits inside its parent: position, turn, size, then its own anchor */
  const place = (e) => {
    if (e.par && byId.has(e.par)) place(byId.get(e.par));
    const pos = mfv(e.p, T_, e.par ? [0, 0] : [540, 960]), sc = mfv(e.s, T_, [1, 1]), rot = mfv(e.r, T_, [0])[0], an = mfv(e.a, T_, e.t === "p" ? [e.w / 2, e.h / 2] : [0, 0]);
    g.translate(pos[0], pos[1]); if (rot) g.rotate((rot * Math.PI) / 180); g.scale(sc[0], sc[1]); g.translate(-an[0], -an[1]);
  };
  const vs = (e) => mfv(e.vs, T_, [1, 1]).map((v) => (Math.abs(v) > 5 ? v / 100 : v)), size2 = (e) => { const [w, h] = mfv(e.t === "e" ? e.es : e.rs, T_, [100, 100]), [a, b] = vs(e); return [w * a, h * b]; };
  const outline = (e) => { const c = mfv(e.vp, T_, [0, 0]); g.beginPath(); if (e.t === "e") { const [w, h] = size2(e); g.ellipse(c[0], c[1], w / 2, h / 2, 0, 0, 7); } else { const [w, h] = size2(e); g.roundRect(c[0] - w / 2, c[1] - h / 2, w, h, Math.min(mfv(e.rr, T_, [0])[0], w / 2, h / 2)); } };
  let photo = 0; const slotOf = new Map(L.filter((e) => e.t === "p").map((e) => [e, photo++]));
  const titles = [T("قصة جديدة", "A new story"), T("من هنا تبدأ", "It starts here"), T("شاهد الآن", "Watch now"), T("ستايلك أنت", "Your own style"), T("لا يفوتك", "Don't miss it")];
  let nth = 0;
  for (let i = L.length - 1; i >= 0; i--) {
    const e = L[i]; if (e.t === "n" || e.v === 0 || T_ < e.i || T_ > e.O) continue;
    g.save(); g.setTransform(base);
    if (e.t === "p") {
      const j = slotOf.get(e), m = src[(pi + j) % src.length], above = L[i - 1], frame = above && above.v === 0 && (above.t === "r" || above.t === "e") ? above : null;
      /* the picture breathes as in the original: large at first, settling to size */
      const now = Math.abs(mfv(e.s, T_, [1, 1])[0]), end = Math.abs(mfv(e.s, 13, [1, 1])[0]) || 1, push = Math.max(1, Math.min(1.8, now / end));
      /* the frame only cuts: the picture stays upright and covers the frame's box on screen */
      let pts; place(frame || e);
      if (frame) { outline(frame); const c = mfv(frame.vp, T_, [0, 0]), [fw, fh] = size2(frame); pts = [[c[0] - fw / 2, c[1] - fh / 2], [c[0] + fw / 2, c[1] - fh / 2], [c[0] + fw / 2, c[1] + fh / 2], [c[0] - fw / 2, c[1] + fh / 2]]; } else { g.beginPath(); g.rect(0, 0, e.w, e.h); pts = [[0, 0], [e.w, 0], [e.w, e.h], [0, e.h]]; }
      g.clip(); const M = base.inverse().multiply(g.getTransform()), q = pts.map(([u, v]) => M.transformPoint(new DOMPoint(u, v))), xs = q.map((p) => p.x), ys = q.map((p) => p.y), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
      g.setTransform(base); if (w > 2 && h > 2 && x < W && y < H && x + w > 0 && y + h > 0) { g.fillStyle = hexA(paper, 0.12); g.fillRect(x, y, w, h); slot(g, n + ":" + j, m, x, y, w, h, ZOOM[src.length > 1 ? 0 : (pi + j) % 2], push * 1.02); }
    } else if (e.t === "r" || e.t === "e") {
      place(e); g.globalAlpha = e.o && !e.o.k ? 1 : mfv(e.o, T_, [1])[0]; outline(e);
      if (e.f !== undefined) { g.fillStyle = colour(e.f); if (e.sc !== undefined && e.f === 1) g.fillStyle = hexA(onBg, 0.06); g.fill(); }
      if (e.sc !== undefined) { g.strokeStyle = onBg; g.lineWidth = mfv(e.sw, T_, [3])[0]; g.stroke(); }
    } else if (e.t === "t") {
      place(e); const a0 = mfv(e.a, T_, [0, 0]), an = [Math.abs(a0[0]) > 30 ? a0[0] : e.w / 2, a0[1]]; g.translate(an[0], an[1]);
      const q = e.to ? clamp((mfv(e.to, T_, [100])[0] + 100) / 200) : clamp((T_ - e.i) / 0.5);
      if (q <= 0) { g.restore(); continue; } g.globalAlpha = q; g.translate(0, (1 - q) * 30);
      const M = base.inverse().multiply(g.getTransform()), sc = Math.hypot(M.a, M.b) || 1, size = Math.max(e.fs, (e.role === "say" ? 62 : 42) / sc), maxW = Math.min(Math.max(240, e.w, Math.abs(an[0]) * 2), 960 / sc);
      /* Arabic is wider or narrower than the original words: keep it on the page */
      if (e.role !== "sym" && Math.abs(M.b) < 0.01) { const half = (Math.min(940, Math.max(e.role === "say" ? 620 : 300, maxW * sc))) / 2, dx = Math.max(50 + half, Math.min(W - 50 - half, M.e)) - M.e; g.translate(dx / sc, 0); }
      const ink = e.c === 0 ? acc : e.c === 1 ? bg : onBg;
      if (e.c !== 1 && lum(bg) <= 140) { g.shadowColor = "rgba(0,0,0,.75)"; g.shadowBlur = 16; }
      if (e.role === "sym") textIn(g, e.ch, 0, 0, 400, size, ink);
      else if (e.role === "brand") textIn(g, S.tape1 || S.cta || "sawalef.site", 0, 0, Math.max(maxW, 420), size * 0.85, ink);
      else if (e.role === "para") { const str = S.tape2 || T("محتوى يشبهك ويوصل لجمهورك\nبأسلوب بسيط وواضح", "Content that looks like you\nand reaches your people"), rows = str.split("\n"); rows.forEach((r, k) => textIn(g, r, 0, (k - (rows.length - 1) / 2) * size * 1.25, maxW, size * 0.8, ink)); }
      else if (e.role === "say") {
        const w = Math.min(Math.max(maxW, 620 / sc), 940 / sc), h = Math.max(e.ln * size * 1.3, 300 / sc);
        if (s) caption(g, s, t, [-w / 2, -h / 2, w, h, Math.min(size, 130 / sc)], { text: ink, accent: e.c === 0 ? onBg : acc, bg1: e.c === 0 ? bg : lum(acc) > 140 ? "#111111" : "#ffffff" });
        else textIn(g, S.title || T("كلامك يظهر هنا", "Your words appear here"), 0, 0, w, Math.min(size, 130 / sc), ink);
      } else { const k = n + nth++; textIn(g, S.title || spoken(k) || titles[k % titles.length], 0, 0, Math.max(maxW, 300), size, ink); }
    }
    g.restore();
  }
  if (S.logoOn && S.logo) { const f = Math.min(200 / S.logo.width, 80 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; g.setTransform(base); g.drawImage(S.logo, 540 - lw / 2, H - lh - 22, lw, lh); }
  g.restore();
}

/* ---------- template 15: "kinetic stories", nine pages. Layers, places and timing follow the "Kinetic Instagram Stories" Premiere project
   (1080x1920); the project carries no pictures or renders, so every shape is drawn here and the words are ours (no prices or discounts). Latin type is Montserrat. ---------- */
const PAL15 = [["#ffd400", "#111111", "#ffffff"], ["#ff4d6d", "#14142b", "#fff1e6"], ["#2b4cff", "#0b0b14", "#f4f1ff"], ["#e9e4d8", "#ff5a1f", "#161616"]];
let montP = null;
function montFonts() { return (montP ||= Promise.all([["SwMont", 900], ["SwMontB", 700]].map(([fam, w]) => new FontFace(fam, `url(https://cdn.jsdelivr.net/npm/@fontsource/montserrat@5/files/montserrat-latin-${w}-normal.woff2)`, { unicodeRange: "U+0000-00FF,U+2000-206F" }).load().then((f) => document.fonts.add(f)))).catch(() => { montP = null; })); }
const MONT = `"SwMont","SwLalezar",sans-serif`;
function kineticPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const keep = FAM; FAM = MONT;
  try { drawKinetic(g, t, pi, (t - P[pi].a) * Math.max(1, 3.4 / Math.max(0.5, P[pi].b - P[pi].a)), t - P[pi].a, segAt(t)); } finally { FAM = keep; }
}
function drawKinetic(g, t, pi, T_, since, s) {
  const [A, B, C] = S.pals[14], n = pi % 9, src = sources(), m = src[pi % src.length], z = ZOOM[src.length > 1 ? 0 : pi % 2], push = 1 + 0.07 * clamp(since / 8);
  const on = (c) => (lum(c) > 140 ? "#111111" : "#ffffff");
  const bg = [A, B, C, A, B, A, C, B, B][n], ink = on(bg), acc = bg === A ? B : A;
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const at = (a, d = 0.8) => out((T_ - a) / d), seen = (a) => T_ > a;
  const pic = (x, y, w, h, tag = "a") => slot(g, "k" + pi + tag, m, x, y, w, h, z, push);
  const shadow = (fn) => { g.save(); g.shadowColor = "rgba(0,0,0,.38)"; g.shadowBlur = 40; g.shadowOffsetY = 22; fn(); g.restore(); };
  const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  /* one endless row of a word, drifting; hollow letters when outline is set */
  const row = (str0, y, px, speed, col, alpha = 1, outline = false) => {
    const { str } = own(str0); g.save(); g.globalAlpha *= alpha; g.font = F(px); g.textAlign = "left"; g.textBaseline = "middle"; g.direction = rtlOf(str) ? "rtl" : "ltr";
    const step = g.measureText(str).width + px * 0.45; let x = ((((t * speed) % step) + step) % step) - step * 2;
    for (; x < W + step * 2; x += step) { if (outline) { g.strokeStyle = col; g.lineWidth = Math.max(2, px * 0.022); g.strokeText(str, x, y); } else { g.fillStyle = col; g.fillText(str, x, y); } }
    g.restore();
  };
  const tilted = (deg, fn) => { g.save(); g.translate(W / 2, H / 2); g.rotate((deg * Math.PI) / 180); g.translate(-W / 2, -H / 2); fn(); g.restore(); };
  /* a word that flips up into place */
  const flip = (a, str, cx, cy, maxW, px, col, box) => { const k = at(a, 0.7); if (k <= 0) return; g.save(); g.translate(cx, cy + (1 - k) * 60); g.scale(1, Math.max(0.02, k)); if (box) { g.font = F(px); const w = Math.min(maxW, g.measureText(own(str).str).width) + px * 0.7; g.fillStyle = box; g.fillRect(-w / 2, -px * 0.66, w, px * 1.32); } textIn(g, str, 0, 0, maxW, px, col); g.restore(); };
  /* a word that slides in from one side */
  const slide = (a, str, cx, cy, maxW, px, col, from, box) => { const k = at(a, 0.8); if (k <= 0) return; g.save(); g.translate((1 - k) * from, 0); if (box) { g.font = F(px); const w = Math.min(maxW, g.measureText(own(str).str).width) + px * 0.6; g.fillStyle = box; g.fillRect(cx - w / 2, cy - px * 0.62, w, px * 1.24); } textIn(g, str, cx, cy, maxW, px, col); g.restore(); };
  /* the short picture glitch of the originals: two coloured copies for a tenth of a second */
  const glitch = (a, fn) => { const on_ = T_ > a && T_ < a + 0.16; if (on_) { g.save(); g.globalAlpha *= 0.6; g.translate(38, 0); fn(A === bg ? C : A); g.translate(-76, 0); fn(B === bg ? C : B); g.restore(); } fn(); };
  const button = (cy, fill) => flip(1.5, "LEARN MORE", W / 2, cy, 520, 46, on(fill), fill);
  const diamond = (cx, cy, r, a, col) => { const k = at(a, 0.9); if (k <= 0) return; g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4 + (1 - k) * 1.2 + Math.sin(t * 1.3) * 0.05); g.scale(k, k); g.strokeStyle = col; g.lineWidth = 16; g.strokeRect(-r, -r, r * 2, r * 2); g.fillStyle = col; g.fillRect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9); g.restore(); };
  let capY = 1470;

  if (n === 0) {
    tilted(-20, () => { for (let i = -1; i < 12; i++) row("URBAN DESIGN", 80 + i * 190, 150, (i % 2 ? -1 : 1) * 70, ink, 0.12 + (i % 3 === 0 ? 0.08 : 0)); });
    const k = at(0, 1.3), x = 90, w = 900;
    const shape = [[x, 640 + (1 - k) * 420], [x + w, 500], [x + w, 1290 - (1 - k) * 420], [x, 1430]];
    shadow(() => { poly(shape); g.fillStyle = C; g.fill(); });
    g.save(); poly(shape); g.clip(); pic(x, 500, w, 930); g.restore();
    g.save(); g.translate(540, 300); g.rotate((-13 * Math.PI) / 180);
    glitch(1.2, (c) => slide(0.3, "TRENDY", 40, -110, 860, 180, c || ink, 900));
    glitch(1.35, (c) => slide(0.45, "STORIES", 40, 80, 860, 180, on(acc), 1000, c || acc));
    g.restore();
    slide(0.3, "say it your way", 540, 1500 - 40, 900, 46, ink, -900); capY = 1520;
  } else if (n === 1) {
    tilted(-10, () => { for (let i = 0; i < 11; i++) { g.save(); g.translate(Math.sin(t * 2 + i) * 14, 0); row("INSTAGRAM STORY", 120 + i * 180, 128, (i % 2 ? -1 : 1) * 90, ink, 0.22, i % 2 === 0); g.restore(); } });
    const k = at(0, 1), h = Math.max(20, 1140 * k), y = 820 - h / 2;
    /* torn edges */
    const torn = [], x0 = 140, x1 = 940; for (let i = 0; i <= 20; i++) torn.push([x0 + ((x1 - x0) * i) / 20, y - 26 + (i % 2 ? 16 : 0) + Math.sin(i * 3.1) * 7]); for (let i = 20; i >= 0; i--) torn.push([x0 + ((x1 - x0) * i) / 20, y + h + 26 - (i % 2 ? 16 : 0) - Math.sin(i * 2.3) * 7]);
    shadow(() => { poly(torn); g.fillStyle = C; g.fill(); });
    g.save(); g.beginPath(); g.rect(180, y + 24, 720, Math.max(0, h - 48)); g.clip(); pic(180, 274, 720, 1092); g.restore();
    button(1780, acc);
  } else if (n === 2) {
    tilted(-30, () => { for (let i = -3; i < 14; i++) { const k = at(0.04 * (i + 3), 1); g.save(); g.translate((1 - k) * -1900, 0); row("MODERN", 100 + i * 165, 140, 45, i % 2 ? acc : ink, i % 2 ? 0.28 : 0.1); g.restore(); } });
    const r = 340 * at(0.4, 1);
    g.fillStyle = acc; g.beginPath(); g.arc(540, 650, 372 * at(0.25, 1), 0, 7); g.fill();
    if (r > 2) { g.save(); g.beginPath(); g.arc(540, 650, r, 0, 7); g.clip(); pic(200, 310, 680, 680); g.restore(); }
    flip(0.7, "MODERN", 540, 1110, 900, 108, on(acc), acc);
    flip(0.6, "INSTAGRAM", 540, 1255, 900, 108, bg, ink);
    flip(0.5, "STORIES", 540, 1400, 900, 108, on(acc), acc);
    capY = 1500; button(1790, ink === "#ffffff" ? "#ffffff" : "#111111");
  } else if (n === 3) {
    [["URBAN STYLE", 0], ["URBAN STYLE", 1], ["URBAN STYLE", -1], ["URBAN STYLE", 2], ["URBAN STYLE", -2], ["URBAN STYLE", 3], ["URBAN STYLE", -3], ["URBAN STYLE", 4], ["URBAN STYLE", -4], ["URBAN STYLE", 5], ["URBAN STYLE", -5]].forEach(([str, i]) => { g.save(); g.globalAlpha = 0.2 * at(Math.abs(i) * 0.17, 1); g.strokeStyle = ink; g.lineWidth = 3; g.font = F(132); g.textAlign = "center"; g.textBaseline = "middle"; g.direction = rtlOf(own(str).str) ? "rtl" : "ltr"; g.strokeText(own(str).str, 540 + Math.sin(t * 1.4 + i) * 16, 960 + i * 150); g.restore(); });
    const k = at(0, 1), sc = 1.13 - 0.13 * at(1, 1), w = 760 * sc, h = 900 * sc * k, y = 620;
    if (h > 4) { shadow(() => { g.fillStyle = C; g.fillRect(540 - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28); }); g.save(); g.beginPath(); g.rect(540 - w / 2, y - h / 2, w, h); g.clip(); pic(540 - w / 2, y - 510, w, 1020); g.restore(); }
    diamond(915, 150, 62, 1, acc); diamond(150, 1085, 56, 1, acc);
    ["URBAN", "STREET", "STYLE"].forEach((str, i) => slide(1 + i * 0.12, str, 520, 1150 + i * 142, 700, 112, i === 1 ? on(acc) : on(ink), -1100, i === 1 ? acc : ink));
    const vk = at(1, 1); g.fillStyle = acc; for (let i = 0; i < 6; i++) { g.save(); g.translate(930, 1330); g.rotate((46 * Math.PI) / 180); g.fillRect(-80 + i * 30, -90, 17 * vk, 180); g.restore(); }
    capY = 1550; button(1830, ink);
  } else if (n === 4) {
    for (let i = 0; i < 11; i++) row("NEW DROP", 110 + i * 172, 138, (i % 2 ? -1 : 1) * 110, ink, 0.16, i % 2 === 1);
    const k = at(0.4, 1);
    for (const [side, x] of [[1, 110], [-1, 540]]) { g.save(); g.translate(side * (1 - k) * -900, 0); shadow(() => { g.fillStyle = C; g.fillRect(x, 250, 430, 820); }); g.beginPath(); g.rect(x + (side > 0 ? 14 : 0), 264, 416, 792); g.clip(); pic(124, 264, 832, 792, side > 0 ? "a" : "a"); g.restore(); }
    for (const [y, d, str] of [[170, 0, "NEW DROP • NEW DROP"], [1760, 0.1, "FOLLOW FOR MORE"]]) { g.save(); g.translate(-(1 - at(d, 1)) * 1500, 0); g.beginPath(); for (let x = -40; x <= 1120; x += 40) g.lineTo(x, y - 66 + Math.sin(x / 90 + t * 3) * 12); for (let x = 1120; x >= -40; x -= 40) g.lineTo(x, y + 66 + Math.sin(x / 90 + t * 3) * 12); g.closePath(); g.fillStyle = acc; g.fill(); row(str, y, 62, y < 900 ? 120 : -120, on(acc)); g.restore(); }
    ["SUMMER", "STREET", "STYLE"].forEach((str, i) => slide(0.1 + i * 0.1, str, 635, 1160 + i * 132, 760, 112, i === 1 ? on(acc) : ink, -1400, i === 1 ? acc : null));
    capY = 1530;
  } else if (n === 5) {
    const strip = 225;
    row("URBAN STREET", 190, 140, 100, ink, 1); row("URBAN STREET", 1850, 110, -100, ink, 0.9, true);
    [1, -1, 1, -1].forEach((dir, i) => { const k = at(0.5 + i * 0.1, 1); if (k <= 0) return; g.save(); g.translate(0, (1 - k) * dir * 1500); const x = 90 + i * strip; g.beginPath(); g.rect(x, 330 + (i % 2 ? 0 : 40), strip - 8, 760); g.clip(); pic(90, 330, 900, 800); g.restore(); });
    { const k = at(0.67, 1); if (k > 0) { g.save(); g.translate(540, 730); g.scale(Math.max(0.02, k), 1); g.strokeStyle = acc; g.lineWidth = 16; g.strokeRect(-420, -430, 840, 860); g.restore(); } }
    diamond(930, 330, 58, 1, acc);
    ["MADE", "FOR", "SUMMER"].forEach((str, i) => slide(0.8 + i * 0.12, str, 540, 1235 + i * 118, 900, 104, i === 2 ? on(acc) : ink, -1100, i === 2 ? acc : null));
    capY = 1555;
  } else if (n === 6) {
    for (let i = 0; i < 12; i++) row("KINETIC STORY", 90 + i * 165, 124, (i % 2 ? -1 : 1) * 60, ink, 0.09);
    const r = 75 + 1500 * ez((T_ - 0.5) / 1.02);
    g.save(); g.beginPath(); g.arc(540, 1150, r, 0, 7); g.clip(); shadow(() => { g.fillStyle = C; g.fillRect(166, 246, 748, 868); }); g.beginPath(); g.rect(180, 260, 720, 840); g.clip(); pic(180, 260, 720, 840); g.restore();
    /* the four rows that frame the page */
    for (const [deg, cx] of [[-90, 70], [90, 1010]]) { g.save(); g.translate(cx, 960); g.rotate((deg * Math.PI) / 180); g.beginPath(); g.rect(-760, -55, 1520, 110); g.clip(); g.translate(-540, 0); row("STREET STYLE", 0, 76, 90, acc === bg ? ink : acc); g.restore(); }
    for (const [y, v] of [[120, -90], [1840, 90]]) row("STREET STYLE", y, 76, v, acc === bg ? ink : acc);
    flip(1, "SUMMER", 540, 1180 + (1 - at(1, 1)) * -40, 820, 118, ink);
    flip(0.9, "COLLECTION", 540, 1310, 820, 108, on(acc), acc);
    { const k = at(1, 1); g.fillStyle = ink; g.fillRect(540 - 250 * k, 1400, 500 * k, 14); }
    capY = 1450; button(1720, ink);
  } else if (n === 7) {
    /* a tilted wall of words climbing behind */
    g.save(); g.translate(440, 500); g.transform(1, -0.36, 0.28, 1, 0, 0); g.translate(-440, -500); for (let i = -4; i < 17; i++) row("BIG NEWS", ((((i * 128 - t * 70) % 2688) + 2688) % 2688) - 500, 106, 0, i % 4 === 0 ? acc : ink, i % 4 === 0 ? 0.5 : 0.14); g.restore();
    const r = 420 * at(0, 1);
    g.fillStyle = acc; g.globalAlpha = 0.55; g.beginPath(); g.arc(540, 640, r * 1.17, 0, 7); g.fill(); g.globalAlpha = 1;
    if (r > 2) { g.save(); g.beginPath(); g.arc(540, 640, r, 0, 7); g.clip(); pic(120, 220, 840, 840); g.restore(); }
    { const k = at(0.33, 1); g.fillStyle = acc; g.beginPath(); g.arc(300, 1225, 215 * k, 0, 7); g.fill(); }
    slide(0.5, "NEW", 300, 1125, 330, 60, on(acc), -600);
    { const k = at(0.33, 1); if (k > 0) { g.save(); g.translate(300, 1225); g.rotate((1 - k) * 1.57); g.scale(k, k); textIn(g, "STORY", 0, 0, 370, 100, on(acc)); g.restore(); } }
    slide(0.5, "NOW", 300, 1330, 330, 60, on(acc), -600);
    for (const [str, cy, px, a] of [["THIS", 1180, 92, 0.5], ["SUMMER", 1285, 92, 0.33]]) { const k = at(a, 1); if (k <= 0) continue; g.save(); g.translate(1010, cy); g.rotate((1 - k) * 1.57); g.scale(1, k); textIn(g, str, -230, 0, 440, px, ink); g.restore(); }
    capY = 1470; button(1780, ink);
  } else {
    /* grain that drifts, then huge bands flying across */
    g.fillStyle = hexA(ink, 0.07); for (let i = 0; i < 260; i++) g.fillRect((i * 397 + Math.floor(t * 12) * 53) % 1080, (i * 211 + Math.floor(t * 12) * 131) % 1920, 6, 6);
    const r = 955 * at(0.1, 1.1);
    g.save(); g.beginPath(); g.arc(540, 770, r, 0, 7); g.clip(); shadow(() => { g.fillStyle = C; g.fillRect(116, 236, 848, 888); }); g.beginPath(); g.rect(130, 250, 820, 860); g.clip(); pic(130, 250, 820, 860); g.restore();
    glitch(1.0, (c) => slide(0.1, "KINETIC", 540, 1185, 940, 128, c || ink, -1100));
    glitch(1.15, (c) => slide(0, "DESIGN", 540, 1320, 940, 128, on(acc), -1100, c || acc));
    capY = 1450; button(1780, ink);
    if (T_ < 1.6) [[-16, 420], [-5, 1500], [-26, 1000], [10, 220]].forEach(([deg, y], i) => { g.save(); g.translate(540, y); g.rotate((deg * Math.PI) / 180); g.translate((i < 2 ? 1 : -1) * (-2600 + (T_ / 1.45) * 5200), 0); g.fillStyle = i % 2 ? acc : ink; g.fillRect(-900, -100, 1800, 200); textIn(g, "KINETIC DESIGN", 0, 0, 1700, 140, i % 2 ? on(acc) : bg); g.restore(); });
  }
  if (s) { g.fillStyle = "rgba(10,10,14,.9)"; g.beginPath(); g.roundRect(60, capY, 960, 210, 30); g.fill(); caption(g, s, t, [100, capY + 14, 880, 182, 70], { accent: lum(A) > 90 ? A : "#ffd400", bg1: lum(A) > 140 || lum(A) <= 90 ? "#111111" : "#ffffff", text: "#ffffff" }); }
  g.restore();
}
/* ---------- template 16: "multi screen", six stories; cards, mattes, places and timing are the numbers of the six original files, played by a small layer player.
   The words are ours and follow the speech. Titles are Libre Franklin, small text Montserrat. ---------- */
const PAL16 = [["#e0ee4e", "#222222", "#ffffff"], ["#ff8a5c", "#191a2e", "#ffffff"], ["#b79cff", "#141414", "#ffffff"], ["#5ee0c5", "#102a2a", "#fdfbf2"]];
const MS = [{"main":"Pre-comp 1","C":{"Pre-comp 1":{"w":1080,"h":1920,"L":[{"id":16809,"st":0.0,"i":0.0,"o":15.015,"t":"comp","c":"anim circle"},{"id":16808,"st":1.668,"i":0.0,"o":15.015,"p":[485.0,1436.0,0.0],"t":"txt","n":4},{"id":16807,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[992.0,614.0],"rr":[86.0],"sw":[5.0],"stroke":1,"f":[224,238,78],"vp":[-4.0,215.0],"vs":[99.59,97.993],"a":[-3.024,-84.0,0.0],"p":[540.968,876.0,0.0],"s":[0.992,1.0,1.0],"t":"shape"},{"id":16806,"st":0.0,"i":0.0,"o":15.015,"t":"comp","c":"text anim 1.1"},{"id":16805,"st":0.0,"i":0.0,"o":15.015,"f":[31,31,31],"a":[421.0,-1.5,0.0],"p":[961.0,958.5,0.0],"s":{"k":[[1.335,0.0,0.0],[2.336,1.0,1.0]]},"t":"bg"},{"id":16804,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1040.0,425.0],"rr":[87.0],"vp":[3.5,728.5],"vs":[100.0,98.997],"p":[536.5,964.892,0.0],"t":"shape"},{"id":16803,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.001,1629.0,964.892],[2.002,540.0,964.892]]},"t":"comp","c":"Image 1.2"},{"id":16802,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1000.656,849.592],"rr":[104.0],"vp":[-10.471,-524.637],"vs":[104.199,100.0],"p":[550.471,960.0,0.0],"t":"shape"},{"id":16801,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[0.0,540.0,1924.0],[1.001,540.0,1330.0],[1.068,540.0,1330.0],[2.002,540.0,960.0]]},"t":"comp","c":"image 1.1"},{"id":16800,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1040.0,614.0],"rr":[86.0],"sw":[5.0],"stroke":1,"f":[224,238,78],"vp":[-4.0,215.0],"vs":[99.59,97.993],"a":[-3.024,-84.0,0.0],"p":[540.968,876.0,0.0],"s":{"k":[[0.0,0.0,0.0],[1.001,0.992,1.0]]},"t":"shape"},{"id":16799,"st":0.0,"i":0.0,"o":15.015,"rs":[1040.0,614.0],"rr":[86.0],"sw":[5.0],"stroke":1,"f":[224,238,78],"vp":[-4.0,215.0],"vs":[99.59,97.993],"a":[-3.024,-84.0,0.0],"p":{"k":[[1.001,540.968,465.0],[2.002,540.968,876.0]]},"s":{"k":[[0.0,0.0,0.0],[1.001,0.992,1.0]]},"t":"shape"},{"id":16798,"st":0.0,"i":0.0,"o":15.015,"t":"bg"}]},"anim circle":{"w":1080,"h":1920,"L":[{"id":16784,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"p":{"k":[[2.202,580.0,959.25],[2.87,539.0,959.25]]},"op":{"k":[[2.369,0.0],[2.87,1.0]]},"t":"shape"},{"id":16783,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"p":{"k":[[2.102,580.0,959.25],[2.769,539.0,959.25]]},"op":{"k":[[2.269,0.0],[2.769,1.0]]},"t":"shape"},{"id":16782,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"p":{"k":[[2.002,580.0,959.25],[2.669,539.0,959.25]]},"op":{"k":[[2.169,0.0],[2.669,1.0]]},"t":"shape"}]},"text anim 1.1":{"w":1080,"h":1920,"L":[{"id":15509,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[0.434,480.0,716.0],[1.101,480.0,985.0],[1.134,480.0,985.0],[1.935,480.0,1274.0]]},"t":"txt","n":3},{"id":15508,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.101,461.0,587.0],[2.035,461.0,1144.0]]},"t":"txt","n":2},{"id":15507,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.201,392.0,459.0],[2.135,392.0,1015.0]]},"t":"txt","n":1}]},"Image 1.2":{"w":1080,"h":1920,"L":[{"id":15461,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1040.0,425.0],"rr":[87.0],"vp":[3.5,728.5],"vs":[100.0,98.997],"p":[536.5,960.0,0.0],"t":"shape"},{"id":15460,"st":0.0,"i":0.0,"o":15.0,"p":[540.0,1688.0,0.0],"t":"pic","n":2}]},"pic2":[1040,430],"image 1.1":{"w":1080,"h":1920,"L":[{"id":16512,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1000.656,849.592],"rr":[104.0],"vp":[-10.471,-524.637],"vs":[104.199,100.0],"p":[550.471,960.0,0.0],"t":"shape"},{"id":15403,"st":0.0,"i":0.0,"o":15.0,"p":[540.0,438.0,0.0],"t":"pic","n":1}]},"pic1":[1040,850]},"say":4},{"main":"Pre-comp 2","C":{"Pre-comp 2":{"w":1080,"h":1920,"L":[{"id":17381,"st":0.0,"i":0.0,"o":15.015,"t":"comp","c":"anim circle 2.2"},{"id":17380,"st":1.602,"i":0.0,"o":15.015,"p":[626.5,1682.5,0.0],"t":"txt","n":5},{"id":17379,"st":0.0,"i":0.0,"o":15.015,"f":[31,31,31],"a":[421.0,-1.5,0.0],"p":{"k":[[1.001,778.0,1722.0],[2.002,165.0,1744.0]]},"s":{"k":[[0.0,0.0,0.0],[1.001,1.15,1.15]]},"r":{"k":[[1.001,225.0],[2.002,180.0]]},"t":"bg"},{"id":17378,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1016.0,623.0],"rr":[116.0],"f":[224,238,78],"vp":[5.5,287.5],"vs":[102.711,100.0],"p":[534.5,960.0,0.0],"t":"shape"},{"id":17377,"st":0.0,"i":0.0,"o":15.015,"t":"comp","c":"Text anim 2.1"},{"id":17376,"st":0.0,"i":0.0,"o":15.015,"a":[0.806,0.895,0.0],"p":[870.191,1718.217,0.0],"s":{"k":[[0.0,0.0,0.0],[1.001,1.0,1.0]]},"t":"comp","c":"anim shape 2.2"},{"id":17375,"st":0.0,"i":0.0,"o":15.015,"a":[0.043,0.643,0.0],"p":[46.0,1235.0,0.0],"s":{"k":[[0.0,0.0,0.0],[1.001,1.0,1.0]]},"t":"comp","c":"shape anim 2.1"},{"id":17374,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.134,1168.0,960.0],[2.069,574.0,960.0]]},"t":"comp","c":"image 2.2"},{"id":17373,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1040.0,908.0],"rr":[109.0],"f":[31,31,31],"vp":[-15.0,-490.0],"p":[551.0,960.0,0.0],"s":[1.0,1.0,1.0],"t":"shape"},{"id":17372,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[0.0,540.0,1886.0],[1.001,540.0,960.0],[1.068,540.0,960.0],[2.002,22.0,960.0]]},"t":"comp","c":"image 2.1"},{"id":17371,"st":0.0,"i":0.0,"o":15.015,"t":"bg"}]},"anim circle 2.2":{"w":1080,"h":1920,"L":[{"id":17191,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"a":[-380.909,-36.25,0.0],"p":{"k":[[1.869,832.25,1773.5],[2.87,872.25,1773.5]]},"s":[1.14,1.14,1.036],"op":{"k":[[2.035,0.0],[2.87,1.0]]},"t":"shape"},{"id":17190,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"a":[-380.909,-36.25,0.0],"p":{"k":[[1.768,860.75,1773.5],[2.769,900.75,1773.5]]},"s":[1.14,1.14,1.036],"op":{"k":[[1.935,0.0],[2.769,1.0]]},"t":"shape"},{"id":17189,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"a":[-380.909,-36.25,0.0],"p":{"k":[[1.668,888.5,1773.5],[2.669,928.5,1773.5]]},"s":[1.14,1.14,1.036],"op":{"k":[[1.835,0.0],[2.669,1.0]]},"t":"shape"}]},"Text anim 2.1":{"w":1080,"h":1920,"L":[{"id":15696,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.768,620.0,2077.5],[2.769,620.0,1447.5]]},"t":"txt","n":4},{"id":15695,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.702,600.5,1946.0],[2.703,600.5,1316.0]]},"t":"txt","n":3},{"id":15694,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.602,682.5,1790.0],[2.603,682.5,1190.0]]},"t":"txt","n":2},{"id":15693,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.502,590.0,1670.0],[2.503,590.0,1060.0]]},"t":"txt","n":1}]},"anim shape 2.2":{"w":1080,"h":1920,"L":[{"id":15731,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1042.0,298.0],"rr":[96.0],"f":[255,255,255],"vp":[-1.0,757.0],"t":"shape"},{"id":15730,"st":0.0,"i":0.0,"o":15.015,"rs":[1042.0,298.0],"rr":[96.0],"f":[255,255,255],"vp":[-1.0,757.0],"p":{"k":[[1.001,1199.0,960.0],[2.002,540.0,960.0]]},"t":"shape"}]},"shape anim 2.1":{"w":1080,"h":1920,"L":[{"id":15633,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1016.0,623.0],"rr":[116.0],"f":[224,238,78],"vp":[5.5,287.5],"vs":[102.711,100.0],"p":[534.5,960.0,0.0],"t":"shape"},{"id":15632,"st":0.0,"i":0.0,"o":15.015,"rs":[1016.0,623.0],"rr":[116.0],"f":[224,238,78],"vp":[5.5,287.5],"vs":[102.711,100.0],"p":{"k":[[1.068,-168.5,960.0],[2.002,534.5,960.0]]},"t":"shape"}]},"image 2.2":{"w":1080,"h":1920,"L":[{"id":15594,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[514.0,910.0],"rr":[109.0],"f":[31,31,31],"vp":[233.0,-491.0],"vs":[100.837,99.553],"t":"shape"},{"id":15593,"st":0.0,"i":0.0,"o":15.015,"p":[772.0,472.0,0.0],"t":"pic","n":2}]},"pic2":[600,967],"image 2.1":{"w":1080,"h":1920,"L":[{"id":15554,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1040.0,908.0],"rr":[109.0],"f":[31,31,31],"vp":[-15.0,-490.0],"p":[551.0,960.0,0.0],"s":[1.0,1.0,1.0],"t":"shape"},{"id":15553,"st":0.0,"i":0.0,"o":15.015,"p":[536.0,474.0,0.0],"t":"pic","n":1}]},"pic1":[1100,967]},"say":5},{"main":"Pre-comp 3","C":{"Pre-comp 3":{"w":1080,"h":1920,"L":[{"id":17439,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[496.0,1908.0],"rr":[80.0],"f":[255,255,255],"vp":[-264.0,2.0],"p":[540.0,958.015,0.0],"s":[1.0,0.992,1.0],"t":"shape"},{"id":17438,"st":-0.033,"i":0.033,"o":15.048,"f":[31,31,31],"a":[364.0,56.5,0.0],"p":{"k":[[0.2,121.0,-130.0],[1.235,121.0,129.0]]},"s":[1.0,1.0,0.87],"r":{"k":[[1.235,-45.0],[2.236,-90.0]]},"t":"bg"},{"id":17437,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.502,1079.0,1138.5],[2.503,825.0,1138.5]]},"op":{"k":[[1.802,0.05],[2.469,1.0]]},"t":"txt","n":4},{"id":17436,"st":0.0,"i":0.0,"o":15.015,"t":"comp","c":"circle"},{"id":17435,"st":0.0,"i":0.0,"o":15.015,"p":[928.82,1058.0,0.0],"s":[0.82,0.82,0.82],"t":"txt","n":3},{"id":17434,"st":0.0,"i":0.0,"o":15.015,"p":[925.94,953.0,0.0],"s":[0.82,0.82,0.82],"t":"txt","n":2},{"id":17433,"st":0.0,"i":0.0,"o":15.015,"p":[819.94,829.0,0.0],"s":[0.82,0.82,1.025],"t":"txt","n":1},{"id":17432,"st":0.0,"i":0.0,"o":15.015,"par":17431,"hid":1,"rs":[521.0,656.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":[-12.0,-276.019,0.0],"t":"shape"},{"id":17431,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.201,810.0,2279.019],[2.135,810.0,1569.019]]},"t":"pic","n":3},{"id":17430,"st":0.0,"i":0.0,"o":15.015,"par":17429,"hid":1,"rs":[521.0,656.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":[-13.5,-276.981,0.0],"t":"shape"},{"id":17429,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.201,810.0,-361.019],[2.135,810.0,350.981]]},"t":"pic","n":2},{"id":17428,"st":0.0,"i":0.0,"o":15.015,"rs":{"k":[[0.0,521.0,0.0],[1.034,512.0,1899.0],[1.201,521.0,1899.0],[2.135,521.0,519.0]]},"rr":[77.0],"f":[203,194,62],"vp":[253.0,1.0],"p":[547.0,958.0,0.0],"t":"shape"},{"id":17427,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[0.0,-304.0,960.0],[1.001,540.0,960.0]]},"t":"comp","c":"imae 3.1"},{"id":17426,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1323.175,2021.587],"sw":[5.0],"stroke":1,"f":[255,255,255],"vp":[-25.714,1358.73],"p":[514.603,-1651.476,0.0],"t":"shape"},{"id":17425,"st":0.0,"i":0.0,"o":15.015,"t":"bg"}]},"circle":{"w":1080,"h":1920,"L":[{"id":17408,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"a":[-380.909,-36.25,0.0],"p":{"k":[[1.869,895.75,749.25],[2.87,935.75,749.25]]},"s":[1.14,1.14,1.036],"op":{"k":[[2.035,0.0],[2.87,1.0]]},"t":"shape"},{"id":17407,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"a":[-380.909,-36.25,0.0],"p":{"k":[[1.768,924.25,749.25],[2.769,964.25,749.25]]},"s":[1.14,1.14,1.036],"op":{"k":[[1.935,0.0],[2.769,1.0]]},"t":"shape"},{"id":17406,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"a":[-380.909,-36.25,0.0],"p":{"k":[[1.668,952.0,749.25],[2.669,992.0,749.25]]},"s":[1.14,1.14,1.036],"op":{"k":[[1.835,0.0],[2.669,1.0]]},"t":"shape"}]},"pic3":[540,660],"pic2":[540,660],"imae 3.1":{"w":1080,"h":1920,"L":[{"id":15766,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[510.0,1886.0],"rr":[80.0],"f":[255,255,255],"vp":[-264.0,2.0],"p":[532.0,958.015,0.0],"s":[1.0,0.992,1.0],"t":"shape"},{"id":15765,"st":0.0,"i":0.0,"o":15.015,"p":[272.0,959.204,0.0],"t":"pic","n":1}]},"pic1":[520,1920]},"say":4},{"main":"Pre-comp 4","C":{"Pre-comp 4":{"w":1080,"h":1920,"L":[{"id":17675,"st":0.0,"i":0.0,"o":15.015,"rs":{"k":[[1.869,0.0,14.0],[2.87,293.0,14.0]]},"rr":[20.0],"f":[203,194,62],"vp":[4.0,394.75],"p":[536.0,960.0,0.0],"t":"shape"},{"id":17674,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.869,540.0,1648.0],[2.87,540.0,1811.0]]},"op":{"k":[[2.135,0.0],[2.87,1.0]]},"t":"txt","n":4},{"id":17673,"st":0.0,"i":0.0,"o":15.015,"par":17670,"hid":1,"rs":[1062.0,628.0],"rr":[98.0],"f":[203,194,62],"vp":[1.0,635.0],"p":[49.0,683.0,0.0],"t":"shape"},{"id":17672,"st":0.0,"i":0.0,"o":15.015,"t":"comp","c":"Text anim 4.1"},{"id":17671,"st":0.0,"i":0.0,"o":15.015,"par":17670,"rs":[1062.0,628.0],"rr":[98.0],"f":[203,194,62],"vp":[1.0,635.0],"p":[49.0,683.0,0.0],"op":{"k":[[1.235,0.0],[1.301,1.0]]},"t":"shape"},{"id":17670,"st":0.0,"i":0.0,"o":15.015,"a":[0.514,0.538,0.0],"p":{"k":[[1.201,541.363,966.809],[2.202,541.363,330.809]]},"t":"null"},{"id":17669,"st":0.0,"i":0.0,"o":15.015,"par":17668,"hid":1,"rs":[521.0,624.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":[-4.239,-283.299,0.0],"t":"shape"},{"id":17668,"st":0.0,"i":0.0,"o":15.015,"par":17670,"p":{"k":[[0.2,-219.261,-2610.478],[1.201,-219.261,-583.478]]},"t":"pic","n":1},{"id":17667,"st":0.0,"i":0.0,"o":15.015,"par":17666,"hid":1,"rs":[521.0,624.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":[-4.239,-260.223,0.0],"t":"shape"},{"id":17666,"st":0.0,"i":0.0,"o":15.015,"par":17670,"p":{"k":[[0.1,-219.261,-1882.554],[1.101,-219.261,32.446]]},"t":"pic","n":2},{"id":17665,"st":0.0,"i":0.0,"o":15.015,"par":17664,"hid":1,"rs":[521.0,624.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":[-4.239,-270.223,0.0],"t":"shape"},{"id":17664,"st":0.0,"i":0.0,"o":15.015,"par":17670,"p":{"k":[[0.0,-219.261,-1285.554],[1.001,-219.261,678.446]]},"t":"pic","n":3},{"id":17663,"st":0.0,"i":0.0,"o":15.015,"par":17662,"hid":1,"rs":[521.0,624.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":[-3.5,-283.299,0.0],"t":"shape"},{"id":17662,"st":0.0,"i":0.0,"o":15.015,"par":17670,"p":{"k":[[0.0,320.0,1722.522],[1.001,320.0,-583.478]]},"t":"pic","n":4},{"id":17661,"st":0.0,"i":0.0,"o":15.015,"par":17660,"hid":1,"rs":[521.0,624.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":[-3.5,-279.223,0.0],"t":"shape"},{"id":17660,"st":0.0,"i":0.0,"o":15.015,"par":17670,"p":{"k":[[0.1,320.0,2312.446],[1.101,320.0,53.446]]},"t":"pic","n":5},{"id":17659,"st":0.0,"i":0.0,"o":15.015,"par":17658,"hid":1,"rs":[521.0,624.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,603.777],"p":[-3.5,-268.223,0.0],"t":"shape"},{"id":17658,"st":0.0,"i":0.0,"o":15.015,"par":17670,"p":{"k":[[0.2,320.0,2950.446],[1.201,320.0,678.446]]},"t":"pic","n":6},{"id":17657,"st":0.0,"i":0.0,"o":15.015,"t":"bg"}]},"Text anim 4.1":{"w":1080,"h":1920,"L":[{"id":16036,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.702,540.0,2220.0],[2.703,540.0,1682.0]]},"s":[0.89,0.89,0.89],"t":"txt","n":3},{"id":16035,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.602,540.0,2107.0],[2.603,540.0,1569.0]]},"s":[0.89,0.89,0.89],"t":"txt","n":2},{"id":16034,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.502,540.0,1995.0],[2.503,540.0,1457.0]]},"s":[0.89,0.89,0.989],"t":"txt","n":1}]},"pic1":[540,660],"pic2":[540,660],"pic3":[540,660],"pic4":[540,660],"pic5":[540,660],"pic6":[540,660]},"say":4},{"main":"Pre-comp 5","C":{"Pre-comp 5":{"w":1080,"h":1920,"L":[{"id":17884,"st":1.835,"i":0.0,"o":15.015,"p":[538.0,1738.0,0.0],"t":"txt","n":6},{"id":17883,"st":-0.033,"i":0.033,"o":15.048,"f":[31,31,31],"a":[364.0,56.5,0.0],"p":{"k":[[1.068,650.0,127.0],[2.369,945.0,127.0]]},"s":{"k":[[0.033,0.0,0.0],[1.068,1.1,1.1]]},"r":{"k":[[1.068,-44.0],[2.369,0.0]]},"t":"bg"},{"id":17882,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[514.0,479.854],"rr":[97.0],"f":[254,109,249],"vp":[-277.229,-1199.357],"p":{"k":[[1.134,546.229,3504.739],[2.135,546.229,2522.739]]},"t":"shape"},{"id":17881,"st":0.0,"i":0.0,"o":15.015,"t":"comp","c":"anim text 5.2"},{"id":17880,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[514.0,479.854],"rr":[97.0],"f":[147,109,249],"vp":[-277.229,-1199.357],"p":{"k":[[1.134,1088.229,760.739],[2.135,1088.229,1451.739]]},"t":"shape"},{"id":17879,"st":0.0,"i":0.0,"o":15.015,"t":"comp","c":"text anim 5.1"},{"id":17878,"st":0.0,"i":0.0,"o":15.015,"rs":{"k":[[1.502,1054.0,0.0],[2.503,1054.0,332.0]]},"rr":[96.0],"f":[254,109,249],"vp":[-1.0,784.0],"p":[541.0,960.0,0.0],"t":"shape"},{"id":17877,"st":0.0,"i":0.0,"o":15.015,"rs":[514.0,479.854],"rr":[97.0],"f":[254,109,249],"vp":[-277.229,-1199.357],"p":{"k":[[1.134,546.229,3504.739],[2.135,546.229,2522.739]]},"t":"shape"},{"id":17876,"st":0.0,"i":0.0,"o":15.015,"rs":[514.0,479.854],"rr":[97.0],"f":[147,109,249],"vp":[-277.229,-1199.357],"p":{"k":[[1.134,1088.229,760.739],[2.135,1088.229,1451.739]]},"t":"shape"},{"id":17875,"st":0.0,"i":0.0,"o":15.015,"par":17874,"hid":1,"rs":[510.0,1055.854],"rr":[97.0],"f":[203,194,62],"vp":[-277.229,-419.357],"p":[541.401,978.146,0.0],"t":"shape"},{"id":17874,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[0.0,1428.828,525.592],[1.001,818.828,525.592],[1.068,818.828,525.592],[2.002,818.828,1023.592]]},"t":"pic","n":2},{"id":17873,"st":0.0,"i":0.0,"o":15.015,"par":17872,"hid":1,"rs":[510.0,1055.854],"rr":[97.0],"f":[203,194,62],"vp":[-285.229,-415.357],"p":[558.166,965.525,0.0],"t":"shape"},{"id":17872,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[0.0,-349.936,1032.758],[1.001,266.064,1032.758],[1.068,266.064,1032.758],[2.002,266.064,541.758]]},"t":"pic","n":1},{"id":17871,"st":0.0,"i":0.0,"o":15.015,"t":"bg"}]},"anim text 5.2":{"w":1080,"h":1920,"L":[{"id":16198,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.502,-305.0,1443.0],[2.503,325.0,1443.0]]},"s":[0.79,0.79,0.79],"t":"txt","n":5},{"id":16197,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.502,864.0,1325.0],[2.503,276.0,1325.0]]},"s":[0.79,0.79,0.79],"t":"txt","n":4},{"id":16196,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.502,156.0,928.0],[2.503,156.0,1207.0]]},"s":[0.79,0.79,0.79],"t":"txt","n":3}]},"text anim 5.1":{"w":1080,"h":1920,"L":[{"id":16164,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.602,750.0,1053.5],[2.603,750.0,373.5]]},"s":[0.79,0.79,0.79],"t":"txt","n":2},{"id":16163,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.502,747.965,931.309],[2.503,747.965,251.309]]},"s":[0.79,0.79,0.975],"t":"txt","n":1}]},"pic2":[544,1100],"pic1":[544,1100]},"say":6},{"main":"Pre-comp 6","C":{"Pre-comp 6":{"w":1080,"h":1920,"L":[{"id":18090,"st":1.668,"i":0.0,"o":15.015,"p":[280.0,416.0,0.0],"t":"txt","n":5},{"id":18089,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[514.0,644.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":{"k":[[1.068,1.0,-1249.777],[2.069,1.0,-269.777]]},"t":"shape"},{"id":18088,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.902,276.0,-80.0],[2.903,276.0,180.0]]},"t":"txt","n":4},{"id":18087,"st":0.0,"i":0.0,"o":15.015,"p":[1231.0,1407.0,0.0],"s":[1.65,1.65,0.988],"t":"comp","c":"circle anim 6.1"},{"id":18086,"st":0.0,"i":0.0,"o":15.015,"f":[31,31,31],"a":[421.0,-1.5,0.0],"p":[1017.5,1835.1,0.0],"s":{"k":[[2.002,0.0,0.0],[3.003,1.0,1.0]]},"r":[90.0],"t":"bg"},{"id":18085,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[514.0,644.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":{"k":[[1.101,1079.0,978.223],[2.102,529.0,978.223]]},"t":"shape"},{"id":18084,"st":0.0,"i":0.0,"o":15.015,"t":"comp","c":"text animate 6.1"},{"id":18083,"st":0.0,"i":0.0,"o":15.015,"rs":[514.0,644.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":{"k":[[1.101,1079.0,978.223],[2.102,529.0,978.223]]},"t":"shape"},{"id":18082,"st":0.0,"i":0.0,"o":15.015,"rs":[514.0,644.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":{"k":[[1.068,1.0,-1249.777],[2.069,1.0,-269.777]]},"t":"shape"},{"id":18081,"st":0.0,"i":0.0,"o":15.015,"par":18080,"hid":1,"rs":[514.0,644.0],"rr":[77.0],"f":[255,255,255],"vp":[274.0,605.777],"p":[-2.0,-269.777,0.0],"t":"shape"},{"id":18080,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.001,801.0,-622.0],[2.002,801.0,330.0]]},"t":"pic","n":2},{"id":18079,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1043.0,644.0],"rr":[77.0],"vp":[-0.5,-0.5],"p":[540.0,1589.086,0.0],"t":"shape"},{"id":18078,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[0.0,540.0,1660.0],[1.001,540.0,960.0],[1.034,540.0,960.0],[2.002,13.0,960.0]]},"t":"comp","c":"anim image 6.2"},{"id":18077,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[0.968,540.0,371.0],[1.034,540.0,371.0],[2.002,540.0,960.0]]},"t":"comp","c":"anim image 6.1"},{"id":18076,"st":0.0,"i":0.0,"o":15.015,"t":"bg"}]},"circle anim 6.1":{"w":1080,"h":1920,"L":[{"id":16455,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"p":{"k":[[2.202,580.0,959.25],[2.87,539.0,959.25]]},"op":{"k":[[2.369,0.0],[2.87,1.0]]},"t":"shape"},{"id":16454,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"p":{"k":[[2.102,580.0,959.25],[2.769,539.0,959.25]]},"op":{"k":[[2.269,0.0],[2.769,1.0]]},"t":"shape"},{"id":16453,"st":0.0,"i":0.0,"o":15.015,"es":[17.25,17.25],"f":[31,31,31],"vp":[-381.125,-35.875],"p":{"k":[[2.002,580.0,959.25],[2.669,539.0,959.25]]},"op":{"k":[[2.169,0.0],[2.669,1.0]]},"t":"shape"}]},"text animate 6.1":{"w":1080,"h":1920,"L":[{"id":16418,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.768,770.0,2194.5],[2.936,770.0,1644.5]]},"s":[0.79,0.79,0.79],"t":"txt","n":3},{"id":16417,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.668,808.0,2090.5],[2.836,808.0,1540.5]]},"s":[0.79,0.79,0.79],"t":"txt","n":2},{"id":16416,"st":0.0,"i":0.0,"o":15.015,"p":{"k":[[1.568,784.882,1983.213],[2.736,784.882,1433.213]]},"s":[0.79,0.79,1.013],"t":"txt","n":1}]},"pic2":[540,660],"anim image 6.2":{"w":1080,"h":1920,"L":[{"id":16346,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":[1043.0,644.0],"rr":[77.0],"vp":[-0.5,-0.5],"p":[540.0,1589.086,0.0],"t":"shape"},{"id":16345,"st":0.0,"i":0.0,"o":15.015,"p":[538.0,1592.0,0.0],"t":"pic","n":3}]},"pic3":[1060,660],"anim image 6.1":{"w":1080,"h":1920,"L":[{"id":16317,"st":0.0,"i":0.0,"o":15.015,"hid":1,"rs":{"k":[[0.0,0.0,572.0],[1.001,1043.0,572.0]]},"rr":[109.0],"vp":[-0.5,-0.5],"p":[540.5,960.5,0.0],"op":{"k":[[0.0,0.0],[0.067,1.0]]},"t":"shape"},{"id":16316,"st":0.0,"i":0.0,"o":15.015,"s":{"k":[[0.0,1.3,1.3],[1.001,1.0,1.0]]},"t":"pic","n":1}]},"pic1":[1060,600]},"say":5}];
let libreP = null;
function libreFonts() { return Promise.all([montFonts(), (libreP ||= new FontFace("SwLibre", "url(https://cdn.jsdelivr.net/npm/@fontsource/libre-franklin@5/files/libre-franklin-latin-900-normal.woff2)", { unicodeRange: "U+0000-00FF,U+2000-206F" }).load().then((f) => document.fonts.add(f)).catch(() => { libreP = null; }))]); }
/* the spoken sentence has one place in each story, clear of its titles: [x, y, w, h] */
const SAY16 = [[90, 1345, 900, 190], [80, 1600, 920, 250], [80, 1590, 920, 250], [80, 1705, 920, 195], [70, 1620, 940, 240], [70, 1170, 940, 185]];
const FILL16 = [["جديد", "New"], ["قصة", "Story"], ["اليوم", "Today"], ["لحظات", "Moments"], ["شاهد", "Watch"]];
function msPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const keep = FAM; FAM = `"SwLibre","SwLalezar",sans-serif`;
  try { drawMs(g, t, pi, (t - P[pi].a) * Math.max(1, 3.4 / Math.max(0.5, P[pi].b - P[pi].a)), segAt(t)); } finally { FAM = keep; }
}
function drawMs(g, t, pi, T_, s) {
  const [A, B, C] = S.pals[15], n = pi % 6, story = MS[n], src = sources();
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0); g.fillStyle = B; g.fillRect(0, 0, W, H);
  const base = g.getTransform(); let words = 0;
  /* the original colours: the dark stays dark, white stays light, each bright one takes the main colour (violet its softer shade) */
  const paint = (f) => (!f ? A : Math.max(...f) < 60 ? "#00000038" : Math.min(...f) > 235 ? C : f[2] > 230 && f[0] < 200 ? hexA(A, 0.62) : A);
  const val = (v, at, d) => mfv(v, at, d);
  const place = (e, at, comp, byId) => {
    if (e.par && byId.has(e.par)) place(byId.get(e.par), at, comp, byId);
    const T0 = at - e.st, pos = val(e.p, T0, e.par ? [0, 0] : [comp.w / 2, comp.h / 2]), sc = val(e.s, T0, [1, 1]), rot = val(e.r, T0, [0])[0];
    const own_ = e.t === "comp" ? [story.C[e.c].w / 2, story.C[e.c].h / 2] : e.t === "pic" ? story.C["pic" + e.n].map((v) => v / 2) : e.t === "txt" ? [0, 0] : [0, 0];
    const an = val(e.a, T0, own_);
    g.translate(pos[0], pos[1]); if (rot) g.rotate((rot * Math.PI) / 180); g.scale(sc[0], sc[1]); g.translate(-an[0], -an[1]);
  };
  const shapePath = (e, at) => {
    const T0 = at - e.st, c = val(e.vp, T0, [0, 0]), vs = val(e.vs, T0, [100, 100]), [w0, h0] = val(e.es || e.rs, T0, [100, 100]), w = Math.abs((w0 * vs[0]) / 100), h = Math.abs((h0 * vs[1]) / 100);
    g.beginPath(); if (e.es) g.ellipse(c[0], c[1], w / 2, h / 2, 0, 0, 7); else g.roundRect(c[0] - w / 2, c[1] - h / 2, w, h, Math.min(val(e.rr, T0, [0])[0], w / 2, h / 2));
  };
  const play = (name, at, key, matteBox) => {
    const comp = story.C[name], L = comp.L, byId = new Map(L.map((e) => [e.id, e]));
    for (let i = L.length - 1; i >= 0; i--) {
      const e = L[i]; if (e.hid || e.t === "bg" || e.t === "null" || at < e.st + e.i || at > e.st + e.o) continue;
      const matte = i > 0 && L[i - 1].hid && (L[i - 1].rs || L[i - 1].es) ? L[i - 1] : null;
      if (e.t === "txt") {
        if (e.n === (story.say || 0)) continue; /* the paragraph: its words are the spoken sentence, drawn on its own panel */
        const k = words++, T0 = at - e.st, q = ez((at - 0.55 - k * 0.12) / 0.6); if (q <= 0) continue;
        const m = g.getTransform(); place(e, at, comp, byId);
        const M = base.inverse().multiply(g.getTransform()), sc = Math.hypot(M.a, M.b) || 1;
        g.setTransform(base);
        const def = T(...FILL16[k % FILL16.length]), str = S.title && k === 0 ? S.title : (spoken(n * 2 + k) || def).toUpperCase(), size = 136 * sc;
        /* each story keeps its titles inside its own card: middle and widest line */
        const side = M.e < 540 ? 272 : 808, x = [540, 540, 808, 540, side, side][n], wide = [880, 900, 460, 880, 430, 430][n];
        const y = Math.max(150, Math.min(1780, M.f)) - (n === 3 ? 55 : 0) + (1 - q) * 60, px = (rtlOf(str) ? size * 0.86 : size) * (n === 3 ? 0.84 : 1);
        g.globalAlpha = q;
        /* titles sit on the bright and white cards in the dark colour; only the second story has them on the background */
        const ink = n === 1 || lum(A) <= 110 ? "#ffffff" : B; if (ink === "#ffffff") { g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 26; }
        textIn(g, str, x, y, wide, px, ink); g.shadowBlur = 0; g.globalAlpha = 1; g.setTransform(m);
        continue;
      }
      g.save();
      let box = matteBox;
      if (matte) {
        const m = g.getTransform(); place(matte, at, comp, byId); shapePath(matte, at); g.clip();
        g.setTransform(m);
      }
      place(e, at, comp, byId);
      if (e.op) g.globalAlpha *= val(e.op, at - e.st, [1])[0];
      if (e.t === "comp") play(e.c, at - e.st, key + ":" + i, box);
      else if (e.t === "pic") {
        const [w, h] = story.C["pic" + e.n], M = base.inverse().multiply(g.getTransform()), q = [[0, 0], [w, 0], [w, h], [0, h]].map(([u, v]) => M.transformPoint(new DOMPoint(u, v))), xs = q.map((v) => v.x), ys = q.map((v) => v.y), x = Math.min(...xs), y = Math.min(...ys), bw = Math.max(...xs) - x, bh = Math.max(...ys) - y;
        g.setTransform(base);
        if (bw > 2 && bh > 2 && x < W && y < H && x + bw > 0 && y + bh > 0) { const j = e.n - 1, m = src[(pi + j) % src.length]; g.fillStyle = hexA(C, 0.12); g.fillRect(x, y, bw, bh); slot(g, "m" + n + ":" + j, m, x, y, bw, bh, ZOOM[src.length > 1 ? 0 : (pi + j) % 2], 1.02 + 0.08 * (1 - ez(T_ / 2.6))); }
      } else if (e.t === "shape") {
        shapePath(e, at);
        if (e.stroke && !e.f) { g.strokeStyle = C; g.lineWidth = val(e.sw, at - e.st, [5])[0]; g.stroke(); } else { g.fillStyle = paint(e.f); g.fill(); }
      }
      g.restore();
    }
  };
  play(story.main, T_, "m");
  const q = ez((T_ - 0.35) / 0.6);
  if (q > 0) {
    const [x, y, w, h] = SAY16[n]; g.save(); g.setTransform(base); g.globalAlpha = q; g.translate(0, (1 - q) * 60);
    g.fillStyle = "rgba(14,14,18,.9)"; g.beginPath(); g.roundRect(x, y, w, h, 44); g.fill(); g.strokeStyle = A; g.lineWidth = 6; g.stroke();
    const keep = FAM; FAM = `"SwMont","SwLalezar",sans-serif`;
    if (s) caption(g, s, t, [x + 40, y + 22, w - 80, h - 44, 66], { text: "#ffffff", accent: A, bg1: lum(A) > 140 ? "#141414" : "#ffffff" });
    else textIn(g, T("كلامك يظهر هنا", "Your words appear here"), x + w / 2, y + h / 2, w - 80, 56, "#ffffff");
    FAM = keep; g.restore();
  }
  if (S.logoOn && S.logo) { const f = Math.min(190 / S.logo.width, 76 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; g.setTransform(base); g.drawImage(S.logo, 540 - lw / 2, 30, lw, lh); }
  g.restore();
}

/* ---------- template 14: "logo tunnel", twenty-two camera moves through a corridor papered with the person's logo, their clip floating inside.
   Geometry and camera moves follow the 22 "Logo Animated Display" originals; the wave mark is ours and nothing from the pack is used. ---------- */
const PAL14 = [["#050505", "#ffffff", "#e9ff1f"], ["#12082b", "#ffffff", "#ff4fa3"], ["#f4efe4", "#16161c", "#ff5a36"], ["#04222b", "#eafcff", "#38e8ff"]];
/* keys are [seconds, value] in the original's 8 seconds; y: camera height, z: camera depth, f: focal length, then angles in degrees */
const CAM14 = [
  { y: [[0, 960], [2.14, 1423], [6.41, 532], [8, 960]] },
  { z: [[0, -1778], [4.27, -385], [8, -1778]], roll: [[0, 0], [4.27, 360], [8, 0]] },
  { yaw: [[0, 0], [2.14, 38], [4.27, 0], [6.41, -38], [8, 0]] },
  { z: [[0, -1778], [2.14, -385], [4.27, -1778]], loop: 4.27 },
  { pitch: [[0, 0], [8, 360]] },
  { yaw: [[0, 0], [8, 360]] },
  { pitch: [[0, 0], [8, 360]], yaw: [[0, 0], [8, 360]] },
  { z: [[0, -1778], [2.14, -354], [4.27, -1778]], f: [[0, 889], [2.14, 240], [4.27, 889]], loop: 4.27 },
  { pitch: [[0, 0], [2.14, 14], [6.41, -14], [8, 0]], yaw: [[0, 0], [2.14, 40], [6.41, -40], [8, 0]] },
  { z: [[0, -1778], [2.14, -3300], [4.27, -1778]], f: [[0, 889], [2.14, 1650], [4.27, 889]], loop: 4.27 },
  { yaw: [[0, 0], [8, 360]], roll: [[0, 0], [8, 360]] },
  { shake: 0 },
  { shake: 1 },
  { x: [[0, 540], [2.14, 823], [4.27, 540], [6.41, 263], [8, 540]], z: [[0, -1778], [2.14, -414], [4.27, -1778], [6.41, -414], [8, -1778]] },
  { y: [[0, 960], [2.14, 1396], [4.27, 960], [6.41, 532], [8, 960]], z: [[0, -1778], [2.14, -462], [4.27, -1778], [6.41, -462], [8, -1778]] },
  { z: [[0, -1778], [2.14, -4444], [4.27, -1778], [6.41, -4444], [8, -1778]] },
  { x: [[0, 540], [2.14, 753], [6.41, 313], [8, 540]], y: [[0, 960], [2.14, 1354], [6.41, 1354], [8, 960]], z: [[0, -1778], [2.14, -889], [6.41, -889], [8, -1778]] },
  { x: [[0, 540], [2.14, 753], [6.41, 312], [8, 540]], y: [[0, 960], [2.14, 533], [6.41, 533], [8, 960]], z: [[0, -1778], [2.14, -889], [6.41, -889], [8, -1778]] },
  { x: [[0, 540], [2.14, 753], [6.41, 317], [8, 540]], z: [[0, -1778], [2.14, -889], [6.41, -889], [8, -1778]] },
  { y: [[0, 960], [2.14, 649], [6.41, 1244], [8, 960]], z: [[0, -1778], [2.14, -889], [6.41, -889], [8, -1778]] },
  { x: [[0, 540], [2.14, 717], [6.41, 341], [8, 540]], y: [[0, 960], [2.14, 667], [6.41, 1244], [8, 960]], z: [[0, -1778], [2.14, -889], [6.41, -889], [8, -1778]] },
  { x: [[0, 329], [8, 753]], y: [[0, 1378]] },
];
/* these also hang a second picture behind the camera, for when it turns round */
const BACK14 = [4, 5, 6, 10];
/* the two "wiggle" originals jump to a new random spot every frame, which reads as a stuttering video: here they sway smoothly instead */
const sway14 = (t) => 100 * Math.sin(t * 1.5);
function key14(k, t, d) { if (!k) return d; if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * ez((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[k.length - 1][1]; }
/* camera basis in After Effects space (x right, y down, z away) */
function cam14(n, t) {
  const c = CAM14[n], u = c.loop ? t % c.loop : t % 8, C = [key14(c.x, u, 540) + (c.shake === 0 ? sway14(t) : 0), key14(c.y, u, 960) + (c.shake === 1 ? sway14(t) : 0), key14(c.z, u, -1778)], f = key14(c.f, u, 889);
  const add = (a, b, p, q) => [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
  let fw = [540 - C[0], 960 - C[1], -C[2]]; const len = Math.hypot(...fw); fw = fw.map((v) => v / len);
  let R = [1, 0, 0], D = [0, fw[2], -fw[1]];
  const turn = (a, b, deg) => { const r = (deg * Math.PI) / 180; return [add(a, b, Math.cos(r), Math.sin(r)), add(a, b, -Math.sin(r), Math.cos(r))]; };
  [R, D] = turn(R, D, key14(c.roll, u, 0));
  [D, fw] = turn(D, fw, key14(c.pitch, u, 0));
  [fw, R] = turn(fw, R, key14(c.yaw, u, 0));
  return { C, f, R, D, fw };
}
const HX = 313, HY = 491, PW = 216, PH = 384, ZBACK = -3560;
const VS14 = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
const FS14 = `#version 300 es
precision highp float; uniform sampler2D logo, pane; uniform vec3 C, R, D, F, bg; uniform float focal; uniform int panes; uniform vec2 res; out vec4 o;
void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) * (1080.0 / res.x) - vec2(540.0, 960.0);
  vec3 d = normalize(F * focal + R * px.x + D * px.y), q = C - vec3(540.0, 960.0, 0.0);
  float tx = (sign(d.x) * ${HX}.0 - q.x) / (abs(d.x) < 1e-5 ? 1e-5 : d.x), ty = (sign(d.y) * ${HY}.0 - q.y) / (abs(d.y) < 1e-5 ? 1e-5 : d.y);
  vec3 s = q + d * tx, c = q + d * ty;
  /* side walls read along their height, floor and ceiling across their width; each tile repeats into the distance */
  vec2 us = vec2((s.x > 0.0 ? s.y + ${HY}.0 : ${HY}.0 - s.y) / ${2 * HY}.0, s.z / 196.0);
  vec2 uc = vec2((c.x + ${HX}.0) / ${2 * HX}.0, (c.y > 0.0 ? -c.z : c.z) / 125.0);
  vec4 a = texture(logo, us), b = texture(logo, uc);
  bool side = tx < ty; float t = min(tx, ty); vec4 w = side ? a : b;
  vec3 col = mix(bg, w.rgb, w.a * clamp(1.25 - t / 7000.0, 0.0, 1.0));
  for (int i = 0; i < panes; i++) {
    float z = i == 0 ? 0.0 : ${ZBACK}.0, tp = (z - q.z) / (abs(d.z) < 1e-5 ? 1e-5 : d.z);
    if (tp > 1.0 && tp < t) { vec3 h = q + d * tp; vec2 uv = vec2(h.x / ${PW * 2}.0 * (i == 0 ? 1.0 : -1.0) + 0.5, h.y / ${PH * 2}.0 + 0.5);
      if (uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0) { col = textureLod(pane, uv, 0.0).rgb; t = tp; } }
  }
  o = vec4(col, 1.0);
}`;
let G14 = null;
function gl14() {
  if (G14) return G14;
  const c = document.createElement("canvas"); c.width = 720; c.height = 1280; const gl = c.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true }); if (!gl) return null;
  const pr = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, VS14], [gl.FRAGMENT_SHADER, FS14]]) { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(pr, sh); }
  gl.linkProgram(pr); gl.useProgram(pr);
  const tex = (unit, repeat) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, repeat ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); const x = gl.getExtension("EXT_texture_filter_anisotropic"); if (repeat && x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
  const logo = tex(0, true), pane = tex(1, false), U = (n) => gl.getUniformLocation(pr, n); gl.uniform1i(U("logo"), 0); gl.uniform1i(U("pane"), 1);
  const panel = document.createElement("canvas"); panel.width = 432; panel.height = 768;
  return (G14 = { c, gl, logo, pane, U, panel, sig: "" });
}
/* true when a picture has see-through parts, so it can be painted in the palette's logo colour */
const seeThrough = new WeakMap();
function cutOut(img) {
  if (!seeThrough.has(img)) { const c = document.createElement("canvas"); c.width = c.height = 48; const g = c.getContext("2d"); g.drawImage(img, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 40) n++; seeThrough.set(img, n > 110); }
  return seeThrough.get(img);
}
/* one wall tile, 5:1: the wave mark and the logo (or the brand name) */
function tile14(ink, accent) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 204; const g = c.getContext("2d"), brand = S.tape1.trim(), own_ = S.logo && S.logo.src !== LOGO_URL;
  g.strokeStyle = accent; g.lineWidth = 27; g.lineCap = g.lineJoin = "round"; g.beginPath(); [[30, 118], [58, 74], [86, 150], [118, 36], [150, 168], [180, 84], [206, 118]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  if (S.logoOn && S.logo && (own_ || !brand)) {
    const k = Math.min(720 / S.logo.width, 176 / S.logo.height), w = S.logo.width * k, h = S.logo.height * k, l = document.createElement("canvas"); l.width = Math.ceil(w); l.height = Math.ceil(h); const x = l.getContext("2d"); x.drawImage(S.logo, 0, 0, w, h);
    if (cutOut(S.logo)) { x.globalCompositeOperation = "source-in"; x.fillStyle = ink; x.fillRect(0, 0, l.width, l.height); }
    g.drawImage(l, 260 + (720 - w) / 2, 102 - h / 2);
  } else { const name = brand || "سوالف"; g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = rtlOf(name) ? "rtl" : "ltr"; let px = 170; do { g.font = F(px); px -= 6; } while (g.measureText(name).width > 730 && px > 50); g.fillText(name, 620, 106); }
  return c;
}
function logoPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  drawLogo(g, t, pi, (t - P[pi].a) * Math.max(1, 4.27 / Math.max(0.5, P[pi].b - P[pi].a)), t - P[pi].a, P[pi].b - t, segAt(t));
}
function drawLogo(g, t, pi, T_, since, left, s) {
  const [BG, INK, ACC] = S.pals[13], count = pages().length, n = count < CAM14.length ? Math.floor((pi * CAM14.length) / count) : pi % CAM14.length, G = gl14(), src = sources(), m = src[pi % src.length];
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0); g.fillStyle = BG; g.fillRect(0, 0, W, H);
  if (!G) { g.restore(); return; }
  const { gl, panel, U } = G, pg = panel.getContext("2d"); pg.fillStyle = "#15151a"; pg.fillRect(0, 0, 432, 768);
  const key = "p" + (pi % src.length); slot(pg, key, m, 0, 0, 432, 768, ZOOM[pi % ZOOM.length], 1 + 0.06 * clamp(since / 6));
  const cam = cam14(n, T_);
  const sig = [INK, ACC, S.logoOn, S.logo?.src, S.tape1, FAM].join("|");
  if (sig !== G.sig) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.logo); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tile14(INK, ACC)); gl.generateMipmap(gl.TEXTURE_2D); G.sig = sig; }
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.pane); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, panel);
  gl.viewport(0, 0, G.c.width, G.c.height); gl.uniform3fv(U("C"), cam.C); gl.uniform3fv(U("R"), cam.R); gl.uniform3fv(U("D"), cam.D); gl.uniform3fv(U("F"), cam.fw); gl.uniform1f(U("focal"), cam.f); gl.uniform1i(U("panes"), BACK14.includes(n) ? 2 : 1); gl.uniform2f(U("res"), G.c.width, G.c.height);
  const n_ = parseInt(BG.slice(1), 16); gl.uniform3f(U("bg"), (n_ >> 16) / 255, ((n_ >> 8) & 255) / 255, (n_ & 255) / 255); gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.drawImage(G.c, 0, 0, W, H);
  /* a tap on the floating picture swaps or moves it, like the boxes of the other templates */
  if (g.canvas === cv) {
    const q = [[-PW, -PH], [PW, -PH], [PW, PH], [-PW, PH]].map(([x, y]) => { const v = [540 + x - cam.C[0], 960 + y - cam.C[1], -cam.C[2]], dot = (a) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2], z = dot(cam.fw); return z > 50 ? [((540 + (cam.f * dot(cam.R)) / z) * g.canvas.width) / W, ((960 + (cam.f * dot(cam.D)) / z) * g.canvas.height) / H] : null; });
    if (q.every(Boolean)) { const full = S.tpl + ":" + key, p = S.pan[full], z = ZOOM[pi % ZOOM.length]; HITS.push({ key: full, w: 432, h: 768, use: S.slots[full] || m, z: p ? [z[0] * p.k, p.x, p.y] : z, base: z[0], push: 1, q }); }
  }
  /* a soft fade between the moves */
  const dim = Math.max(pi ? 1 - since / 0.15 : 0, t < S.dur - 0.3 ? 1 - left / 0.15 : 0); if (dim > 0) { g.globalAlpha = clamp(dim) * 0.7; g.fillStyle = BG; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (s) { g.fillStyle = "rgba(10,10,14,.93)"; g.beginPath(); g.roundRect(50, 1490, 980, 300, 36); g.fill(); caption(g, s, t, [90, 1510, 900, 260, 84], { accent: ACC, bg1: lum(ACC) > 140 ? "#141414" : "#ffffff", text: "#ffffff" }); }
  g.restore();
}
/* ---------- template 13: "digital stories", fifteen pages in the style of a social-media kit; every page is laid out in bands that never overlap; icons are drawn here and all words are ours ---------- */
const PAL13 = [["#ed5c01", "#4848ff", "#efefef"], ["#0f9d76", "#14315c", "#f3f0e7"], ["#e2336b", "#3b2a98", "#fff3ea"], ["#f2b705", "#1f1f1f", "#fbfaf5"]];
function digitalPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  drawDigital(g, t, pi, (t - P[pi].a) * Math.max(1, 3 / Math.max(0.5, P[pi].b - P[pi].a)), segAt(t));
}
function drawDigital(g, t, pi, T_, s) {
  const [A, B, L] = S.pals[12], PINK = "#f58bcb", INK = "#141414", n = pi % 15, src = sources();
  const on = (c) => (lum(c) > 140 ? INK : "#ffffff"), brand = S.tape1 || S.cta || "sawalef.site";
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  const fill = (c) => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  /* each piece slides up into its place, one after the other */
  const come = (at, fn) => { const k = ez((T_ - at) / 0.6); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(0, (1 - k) * 70); fn(); g.restore(); };
  const box = (x, y, w, h, r, c, line) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); if (c) { g.fillStyle = c; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 5; g.stroke(); } };
  const pic = (j, x, y, w, h, r = 44) => { g.save(); g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); g.clip(); slot(g, n + ":" + j, src[(pi + j) % src.length], x, y, w, h, ZOOM[src.length > 1 ? 0 : (pi + j) % 2], 1.02 + 0.1 * (1 - ez(T_ / 2.5))); g.restore(); };
  const word = (str, x, y, maxW, size, ink) => textIn(g, str, x, y, maxW, size, ink);
  const title = (def, y, size, ink, at = 0.15) => come(at, () => word(S.title || spoken(n) || def, 540, y, 900, size, ink));
  const pill = (str, x, y, w, c, at, size = 46, line) => come(at, () => { box(x - w / 2, y - 52, w, 104, 52, c, line); word(str, x, y + 4, w - 50, size, c ? on(c) : line); });
  /* the spoken sentence, always on its own panel so nothing sits on top of it */
  const speech = (x, y, w, h, c, at = 0.35, r = 44) => come(at, () => { box(x, y, w, h, r, c); const ink = on(c), mark = lum(c) > 140 ? B : "#ffffff", area = [x + 40, y + 24, w - 80, h - 48, 66]; if (s) caption(g, s, t, area, { text: ink, accent: mark, bg1: on(mark) }); else word(T("كلامك يظهر هنا", "Your words appear here"), x + w / 2, y + h / 2, w - 80, 60, ink); });
  const circle = (j, cx, cy, r) => pic(j, cx - r, cy - r, r * 2, r * 2, r);
  const heart = (x, y, r, c) => dsIcon(g, "like", x - r, y - r, r * 2, r * 2, c);
  const chip = (str, x, y, w, i, at) => { const c = [L, PINK, A][i % 3]; pill(str, x, y, w, c, at, 44); };
  if (n === 0) {
    fill(INK); for (let i = 0; i < 4; i++) { const k = ez((T_ - i * 0.12) / 0.9); if (k > 0) { g.strokeStyle = hexA(B, 0.8 - i * 0.18); g.lineWidth = 5; g.beginPath(); g.arc(540, 790, (400 + i * 62) * k, 0, 7); g.stroke(); } }
    come(0.1, () => circle(0, 540, 790, 360)); title(T("هلا وغلا", "Hello there"), 250, 120, "#ffffff");
    speech(70, 1290, 940, 370, L); pill(brand, 540, 1770, 560, A, 0.7);
  } else if (n === 1) {
    fill(B); come(0, () => pic(0, 0, 150, 1080, 980, 0)); [[T("إحنا", "We are"), 230, A], [T("فريق", "a team"), 540, L], [T("محتوى", "content"), 850, PINK]].forEach(([w, x, c], i) => pill(w, x, 1130, 270, c, 0.5 + i * 0.15));
    title(T("خبرتنا", "Our experience"), 1290, 100, "#ffffff", 0.3); speech(70, 1390, 940, 400, L, 0.55);
  } else if (n === 2) {
    fill(B); title(T("خطة المحتوى", "The content plan"), 240, 96, "#ffffff"); come(0.1, () => pic(0, 80, 340, 920, 760)); speech(80, 1140, 920, 340, L);
    [T("واضحة", "clear"), T("دقيقة", "precise"), T("مستمرة", "steady"), T("لعلامتك", "your brand"), T("لمنتجك", "your product"), T("لجمهورك", "your people")].forEach((w, i) => chip(w, 850 - (i % 3) * 310, 1590 + Math.floor(i / 3) * 130, 290, i + Math.floor(i / 3), 0.7 + i * 0.1));
  } else if (n === 3) {
    fill(A); come(0, () => box(60, 160, 960, 1700, 70, L)); come(0.1, () => pic(0, 110, 210, 860, 820)); title(T("انضم للفريق", "Join the team"), 1120, 92, INK, 0.35);
    speech(110, 1210, 860, 390, B, 0.55); pill(T("فرصة مميزة", "A great chance"), 540, 1730, 620, A, 0.9);
  } else if (n === 4) {
    fill(INK); come(0, () => pic(0, 60, 160, 960, 920)); speech(200, 1120, 820, 370, B, 0.4, 70);
    come(1, () => { box(60, 1530, 640, 130, 60, L); word(T("أكيد، يلا!", "Yes, let's go!"), 380, 1599, 560, 52, INK); }); come(1.4, () => { box(300, 1700, 720, 130, 60, A); word(T("راسلنا على الخاص", "Send us a message"), 660, 1769, 640, 52, on(A)); });
  } else if (n === 5) {
    fill(INK); title(T("خلّ حسابك أقوى", "Grow your account"), 240, 92, "#ffffff"); come(0.1, () => pic(0, 80, 340, 920, 840));
    [[A, "♥"], [B, "★"], [PINK, "✓"]].forEach(([c, ch], i) => come(0.6 + i * 0.15, () => { const x = 300 + i * 240; box(x - 75, 1220, 150, 150, 75, c); if (ch === "♥") heart(x, 1300, 40, on(c)); else word(ch, x, 1300, 100, 76, on(c)); }));
    speech(70, 1410, 940, 400, L, 0.9);
  } else if (n === 6) {
    fill(A); come(0, () => pic(0, 80, 160, 920, 860)); come(0.25, () => box(60, 1060, 960, 800, 60, L)); title(T("قيّم شغلنا", "Rate our work"), 1140, 80, INK, 0.4); speech(100, 1220, 880, 320, B, 0.55);
    for (let i = 0; i < 5; i++) come(0.9 + i * 0.16, () => heart(820 - i * 140, 1625, 50, A)); pill(T("تمام", "OK"), 540, 1765, 320, B, 1.7);
  } else if (n === 7) {
    fill(B); come(0, () => { box(50, 160, 980, 1700, 50, L); box(50, 160, 980, 110, 50, A); g.fillStyle = A; g.fillRect(50, 220, 980, 50); [930, 875, 820].forEach((x) => { g.fillStyle = L; g.beginPath(); g.arc(x, 215, 17, 0, 7); g.fill(); }); });
    come(0.15, () => pic(0, 100, 310, 880, 820)); title(T("نبني الخطة", "We build the plan"), 1215, 88, INK, 0.4); speech(100, 1300, 880, 340, B, 0.6); pill(T("اكتشف", "Explore"), 540, 1750, 420, null, 1, 50, INK);
  } else if (n === 8) {
    fill(B); title(T("مجالنا", "What we do"), 240, 110, "#ffffff"); come(0.1, () => circle(0, 540, 660, 320)); speech(70, 1030, 940, 360, L, 0.45);
    [[T("أنواع المحتوى", "Content types"), A, "like"], [T("أسلوب الكلام", "Tone of voice"), PINK, "pointer"], [T("صناعة المنشورات", "Making posts"), INK, "cross"]].forEach(([w, c, ic], i) => come(0.8 + i * 0.18, () => { const x = 710 - i * 320; box(x, 1450, 300, 340, 46, c); dsIcon(g, ic, x + 105, 1510, 90, 90, "#ffffff"); word(w, x + 150, 1710, 260, 46, on(c)); }));
  } else if (n === 9) {
    fill(L); title(T("تعرّف علينا", "Meet our team"), 240, 110, INK); come(0.1, () => pic(0, 80, 340, 920, 700));
    [T("إدارة", "Manager"), T("تسويق", "Marketing"), T("تصميم", "Design")].forEach((w, i) => come(0.45 + i * 0.18, () => { const x = 850 - i * 310; circle(i + 1, x, 1200, 120); word(w, x, 1375, 260, 52, INK); }));
    speech(70, 1440, 940, 380, B, 1);
  } else if (n === 10) {
    fill(INK); come(0, () => box(70, 150, 940, 1720, 90, null, "#ffffff")); come(0.1, () => word(brand, 540, 235, 600, 46, "#ffffff")); come(0.15, () => pic(0, 110, 300, 860, 800));
    title(T("تابعنا وادعمنا", "Follow and support"), 1190, 90, "#ffffff", 0.4); speech(110, 1280, 860, 340, L, 0.6); come(1, () => heart(540, 1740, 70 * (1 + 0.08 * Math.sin(t * 5)), A));
  } else if (n === 11) {
    fill(PINK); [T("الرئيسية", "Home"), T("من نحن", "About"), T("أعمالنا", "Work")].forEach((w, i) => pill(w, 850 - i * 310, 220, 270, i === 1 ? B : L, 0.1 + i * 0.12, 44));
    come(0.2, () => box(50, 310, 980, 1560, 60, L)); come(0.3, () => pic(0, 100, 360, 880, 700)); speech(100, 1100, 880, 320, B, 0.55);
    [T("اسمك", "Your name"), T("بريدك", "Your email"), T("رقمك", "Your number")].forEach((w, i) => come(0.8 + i * 0.15, () => { const y = 1470 + i * 90; word(w, 850, y, 240, 44, "#777777"); g.fillStyle = INK; g.fillRect(110, y + 34, 860, 3); })); pill(T("اكتشف", "Explore"), 540, 1780, 380, A, 1.4);
  } else if (n === 12) {
    fill(INK); pill(T("مباشر", "Live"), 540, 215, 260, A, 0.1); title(T("لقاء مباشر", "Live meet-up"), 355, 100, "#ffffff", 0.25); come(0.2, () => pic(0, 80, 450, 920, 800)); speech(70, 1290, 940, 340, L, 0.55);
    come(1, () => word(S.tape2 || T("تقديم: اسم المتحدث", "Hosted by: speaker name"), 540, 1690, 900, 48, "#ffffff")); pill(T("قريباً", "Soon"), 540, 1800, 360, B, 1.2);
  } else if (n === 13) {
    fill(B); come(0, () => pic(0, 60, 160, 960, 940)); come(0.25, () => box(60, 1140, 960, 720, 60, L)); title(T("مهامنا", "Our goals"), 1220, 80, INK, 0.4); speech(100, 1300, 880, 280, B, 0.55);
    [T("انتشار أوسع", "Wider reach"), T("ولاء أكبر", "More loyalty"), T("صورة أقوى", "A stronger image"), T("ثقة أكثر", "More trust")].forEach((w, i) => come(0.9 + i * 0.16, () => { const x = i % 2 ? 320 : 760, y = 1665 + Math.floor(i / 2) * 105; g.fillStyle = A; g.beginPath(); g.arc(x + 175, y, 17, 0, 7); g.fill(); word(w, x - 25, y + 3, 340, 48, INK); }));
  } else {
    fill(A); title(T("تواصل معنا", "Contact us"), 260, 124, on(A)); for (let i = 0; i < 2; i++) come(0.1 + i * 0.1, () => { g.strokeStyle = hexA(L, 0.8 - i * 0.35); g.lineWidth = 5; g.beginPath(); g.arc(540, 750, 360 + i * 40, 0, 7); g.stroke(); });
    come(0.1, () => circle(0, 540, 750, 325)); speech(70, 1190, 940, 360, L, 0.55); pill(brand, 540, 1670, 640, B, 0.9); pill(S.tape2 || T("للتعاون والمزيد", "Partnerships and more"), 540, 1800, 640, INK, 1.1);
  }
  if (S.logoOn && S.logo) { const f = Math.min(190 / S.logo.width, 76 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; if (n === 9) box(540 - lw / 2 - 22, 28, lw + 44, lh + 24, 40, INK); g.drawImage(S.logo, 540 - lw / 2, 40, lw, lh); }
  g.restore();
}
/* our own small drawings, fitted into a box */
function dsIcon(g, name, x, y, w, h, col) {
  const r = Math.min(w, h) / 2, cx = x + w / 2, cy = y + h / 2;
  g.save(); g.translate(cx, cy); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = r * 0.22; g.lineCap = g.lineJoin = "round"; g.beginPath();
  if (/like/.test(name)) { g.moveTo(0, r * 0.85); g.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.7, -r * 1.25, 0, -r * 0.4); g.bezierCurveTo(r * 0.7, -r * 1.25, r * 1.5, -r * 0.1, 0, r * 0.85); g.fill(); }
  else if (/pointer/.test(name)) { g.moveTo(-r * 0.6, -r); g.lineTo(r * 0.7, r * 0.2); g.lineTo(r * 0.1, r * 0.25); g.lineTo(r * 0.45, r * 0.95); g.lineTo(r * 0.12, r * 1.08); g.lineTo(-r * 0.22, r * 0.38); g.lineTo(-r * 0.6, r * 0.75); g.closePath(); g.fillStyle = "#ffffff"; g.strokeStyle = "#111111"; g.lineWidth = r * 0.12; g.fill(); g.stroke(); }
  else if (/location/.test(name)) { g.arc(0, -r * 0.25, r * 0.62, Math.PI * 0.82, Math.PI * 0.18); g.lineTo(0, r); g.closePath(); g.arc(0, -r * 0.25, r * 0.22, 0, 7, true); g.fill("evenodd"); }
  else if (/search/.test(name)) { g.arc(-r * 0.15, -r * 0.15, r * 0.6, 0, 7); g.moveTo(r * 0.3, r * 0.3); g.lineTo(r * 0.85, r * 0.85); g.stroke(); }
  else if (/arrow/.test(name)) { g.moveTo(-r * 0.8, 0); g.lineTo(r * 0.8, 0); g.moveTo(r * 0.2, -r * 0.6); g.lineTo(r * 0.8, 0); g.lineTo(r * 0.2, r * 0.6); g.stroke(); }
  else { g.moveTo(-r * 0.8, 0); g.lineTo(r * 0.8, 0); g.moveTo(0, -r * 0.8); g.lineTo(0, r * 0.8); g.stroke(); }
  g.restore();
}

/* ---------- UI ---------- */
const css = document.createElement("style");
css.textContent = `.tpltabs,.tplexp,.wrap>div:first-child>.tplstage,.wrap>div:last-child>.tplc{display:none}
.tplmode .wrap{grid-template-columns:minmax(300px,420px) minmax(0,1fr);max-width:1280px;align-items:start}.tplmode .wrap>div:first-child{order:2;position:sticky;top:72px}.tplmode .wrap>div:last-child{order:1;min-width:0}
.tplmode .wrap>div:last-child>.card:not(.tplc),.tplmode .wrap>div:first-child>:not(.tplstage),.tplmode #exp,.tplmode #ver{display:none!important}
.tplmode .wrap>div:first-child>.tplstage{display:block}.tplmode .wrap>div:last-child>.tplc{display:block}.tplmode .tplexp{display:inline-block}
.tplmode .tpltabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px}.tpltabs button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;padding:10px 4px;border-radius:12px;border:1px solid var(--ln);font-size:12.5px;font-weight:600;color:var(--mu)}.tpltabs button i{display:block;font-style:normal;font-size:18px;margin-bottom:4px}.tpltabs button.on{color:#fff;background:linear-gradient(135deg,#7C3AED,#EC4899);border-color:transparent}
.tplcat{margin:14px 0 8px;font-weight:700;font-size:13px}.tplgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.tplcard{all:unset;box-sizing:border-box;cursor:pointer;border:2px solid var(--ln);border-radius:12px;overflow:hidden;text-align:center}.tplcard img{width:100%;aspect-ratio:9/16;object-fit:cover;display:block;background:#1a1630}.tplcard span{display:block;padding:6px 4px;font-size:11.5px;line-height:1.35}.tplcard.on{border-color:#EC4899;box-shadow:0 0 0 2px #7C3AED}.tplcard:focus-visible,.tpltabs button:focus-visible{outline:2px solid #38bdf8}
.tplc .tplnext{width:100%;margin-top:14px}.tpldrop{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;text-align:center;padding:22px 12px;border:2px dashed var(--ln);border-radius:14px}.tpldrop b{display:block;overflow-wrap:anywhere}.tpldrop span{display:block;font-size:12px;color:var(--mu);margin-top:4px}
.tplstage canvas{width:min(405px,100%,calc((100vh - 230px) * .5625));min-width:220px;display:block;margin:auto;border-radius:16px;background:#000}.tplup{display:block;margin:10px auto 0}.tplup[hidden]{display:none}.tpled{display:grid;gap:8px;max-width:405px;margin:8px auto 0}.tpled[hidden]{display:none}.tpled input{width:100%;box-sizing:border-box}
@media(max-width:900px){.tplmode .wrap{grid-template-columns:minmax(0,1fr)}.tplmode .wrap>div:first-child{order:1;position:static}.tplmode .wrap>div:last-child{order:2}.tplstage canvas{width:min(250px,100%);min-width:0}}
.tplrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.tplth{position:relative;width:64px;height:84px;border-radius:10px;overflow:hidden;border:1px solid var(--ln)}.tplth>*{width:100%;height:100%;object-fit:cover}.tplth button{position:absolute;top:2px;inset-inline-end:2px;width:22px;height:22px;border:0;border-radius:50%;background:#000a;color:#fff;cursor:pointer;padding:0;line-height:22px;object-fit:fill}
.tplpal{display:flex;border:2px solid transparent;border-radius:10px;overflow:hidden;cursor:pointer;padding:0;background:none}.tplpal.on{border-color:#fff}.tplpal i{width:18px;height:30px;display:block}.tplc input[type=text]{width:100%;box-sizing:border-box;background:transparent;color:inherit;border:1px solid var(--ln);border-radius:10px;padding:9px 11px;font:inherit;margin-top:8px}.tplc input[type=color]{width:44px;height:34px;border:0;background:none;padding:0}
.tplseg{display:grid;grid-template-columns:48px 1fr 92px;gap:6px;align-items:center;margin-top:6px}.tplc .tplseg input{margin:0}.tplsegs{max-height:300px;overflow:auto}`;
document.head.appendChild(css);
const left = $(".wrap>div:first-child"), right = $(".wrap>div:last-child");
const tabs = document.createElement("div"); tabs.className = "tpltabs"; right.prepend(tabs);
const stage = document.createElement("div"); stage.className = "tplstage";
stage.innerHTML = `<canvas width="540" height="960"></canvas><div class="ctl"><button class="btn" data-a="play">▶</button><input type="range" data-a="seek" min="0" max="1000" value="0"><span class="mu" data-a="tm" dir="ltr">0:00</span></div>`;
left.appendChild(stage);
const cv = $("canvas", stage), cg = cv.getContext("2d");
const pick = document.createElement("input"); pick.type = "file"; pick.accept = "image/*,video/*"; pick.hidden = true; pick.dataset.a = "slot"; stage.appendChild(pick);
let picked = null;
/* the topmost box under the pointer */
function hit(e, list) { const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) * cv.width) / r.width, y = ((e.clientY - r.top) * cv.height) / r.height; return [...list].reverse().find(({ q }) => q.every(([ax, ay], i) => { const [bx, by] = q[(i + 1) % 4]; return (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= 0; })); }
const ed = document.createElement("div"); ed.className = "tpled"; ed.hidden = true;
ed.innerHTML = `<input type="text" dir="auto" data-a="edtext"><div class="tplrow"><button class="btn" data-a="edminus">A−</button><button class="btn" data-a="edplus">A+</button><button class="btn" data-a="edreset"></button><button class="btn pri" data-a="edok">✓</button></div>`;
stage.insertBefore(ed, cv.nextSibling);
let editing = null, edWas = "";
const capIx = (key) => (key.split("|")[1] === "cap" ? +key.split("|")[2] : -1);
function openEd(key) {
  editing = key; const i = capIx(key), inp = $('[data-a="edtext"]', ed);
  edWas = i >= 0 ? S.segs[i].text : auto(key.slice(key.indexOf("|") + 1));
  inp.value = i >= 0 ? S.segs[i].text : S.txt[key]?.text ?? edWas;
  $('[data-a="edreset"]', ed).textContent = T("رجّع الأصلي", "Reset"); ed.hidden = false; paint();
}
function closeEd() { editing = null; ed.hidden = true; }
function setText(v) { const i = capIx(editing); if (i >= 0) { S.segs[i].text = v; const row = $(`[data-s="${i}"]`); if (row) row.value = v; } else (S.txt[editing] ||= {}).text = v; paint(); }
function size(f) { const clip = (v) => Math.min(2.2, Math.max(0.5, v)), tp = +editing.split("|")[0]; if (capIx(editing) >= 0) S.capK[tp] = clip((S.capK[tp] ?? 1) * f); else { const o = (S.txt[editing] ||= {}); o.k = clip((o.k ?? 1) * f); } paint(); }
$('[data-a="edtext"]', ed).oninput = (e) => setText(e.target.value);
$('[data-a="edminus"]', ed).onclick = () => size(1 / 1.15);
$('[data-a="edplus"]', ed).onclick = () => size(1.15);
$('[data-a="edreset"]', ed).onclick = () => { const i = capIx(editing); if (i >= 0) { delete S.capK[S.tpl]; setText(edWas); } else { delete S.txt[editing]; paint(); } $('[data-a="edtext"]', ed).value = edWas; };
$('[data-a="edok"]', ed).onclick = () => { closeEd(); paint(); };
/* drag a photo box to move the picture inside it; the bar under the preview zooms it */
const bar = document.createElement("div"); bar.className = "tpled tplpan"; bar.hidden = true;
bar.innerHTML = `<div class="tplrow"><span class="mu" data-a="panlbl"></span><button class="btn" data-a="zout">−</button><button class="btn" data-a="zin">+</button><button class="btn" data-a="panreset"></button><button class="btn pri" data-a="panok">✓</button></div>`;
stage.insertBefore(bar, ed.nextSibling);
let drag = null, dragged = false, panKey = null;
const panOf = (h) => (S.pan[h.key] ||= { x: h.z[1], y: h.z[2], k: 1.2 });
function openPan(key) { panKey = key; $('[data-a="panlbl"]', bar).textContent = T("اسحب لتحريك الصورة", "Drag to move the picture"); $('[data-a="panreset"]', bar).textContent = T("رجّع الأصلي", "Reset"); bar.hidden = false; }
const zoomPan = (f) => { const p = S.pan[panKey]; if (p) { p.k = Math.min(3, Math.max(1, p.k * f)); paint(); } };
$('[data-a="zout"]', bar).onclick = () => zoomPan(1 / 1.12);
$('[data-a="zin"]', bar).onclick = () => zoomPan(1.12);
$('[data-a="panreset"]', bar).onclick = () => { delete S.pan[panKey]; bar.hidden = true; paint(); };
$('[data-a="panok"]', bar).onclick = () => { bar.hidden = true; };
cv.style.touchAction = "none";
cv.addEventListener("pointerdown", (e) => { dragged = false; if (S.busy || e.button > 0) return; const h = hit(e, HITS); drag = h && h.use ? { h, x: e.clientX, y: e.clientY, on: false } : null; if (drag) cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", (e) => {
  if (!drag) return;
  if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.on = dragged = true; stop(); closeEd(); panOf(drag.h); openPan(drag.h.key); drag.x = e.clientX; drag.y = e.clientY; }
  const r = cv.getBoundingClientRect(), dx = ((e.clientX - drag.x) * cv.width) / r.width, dy = ((e.clientY - drag.y) * cv.height) / r.height; drag.x = e.clientX; drag.y = e.clientY;
  /* the movement measured along the box's own sides, so tilted boxes follow the finger too */
  const { h } = drag, p = panOf(h), [q0, q1, , q3] = h.q, ux = q1[0] - q0[0], uy = q1[1] - q0[1], vx = q3[0] - q0[0], vy = q3[1] - q0[1], det = ux * vy - uy * vx; if (!det) return;
  const along = (dx * vy - dy * vx) / det, down = (ux * dy - uy * dx) / det, { mw, mh, sw, sh } = view(h.use, h.w, h.h, h.base * p.k, h.push);
  if (mw - sw > 1) p.x = clamp(p.x - (along * sw) / (mw - sw));
  if (mh - sh > 1) p.y = clamp(p.y - (down * sh) / (mh - sh));
  paint();
});
for (const ev of ["pointerup", "pointercancel"]) cv.addEventListener(ev, () => (drag = null));
/* a tap goes to the text under it first, then to the photo box */
cv.addEventListener("click", (e) => { if (S.busy) return; if (dragged) { dragged = false; return; } const tx = hit(e, TXT); if (tx) { stop(); return openEd(tx.key); } const h = hit(e, HITS); if (!h) return; stop(); closeEd(); picked = h.key; pick.value = ""; pick.click(); });
cv.addEventListener("pointermove", (e) => { cv.style.cursor = hit(e, TXT) ? "text" : hit(e, HITS) ? "pointer" : ""; });
pick.addEventListener("change", async () => { const f = pick.files[0], key = picked; if (!f || !key) return; try { S.slots[key] = await loadMedia(f); delete S.pan[key]; bar.hidden = true; } catch { toast(T("تعذّر فتح الملف: ", "Couldn't open: ") + f.name, true); return; } ui(); seek(S.t); });
const card = () => { const d = document.createElement("div"); d.className = "card tplc"; right.appendChild(d); return d; };
const cPick = card(), cMedia = card(), cLook = card(), cText = card();
const expB = document.createElement("button"); expB.className = "btn pri tplexp"; expB.dataset.a = "exp"; $(".top").appendChild(expB);
const upB = document.createElement("button"); upB.className = "btn pri tplup"; upB.onclick = () => $("#file").click(); stage.insertBefore(upB, cv.nextSibling);
const toast = (s, err) => { const e = $("#toast"); e.textContent = s; e.className = "toast show" + (err ? " err" : ""); clearTimeout(toast.h); toast.h = setTimeout(() => (e.className = "toast"), 4200); };
const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
function paint() { if (!S.on) return; HITS = []; TXT = []; draw(cg, S.t); { const e = editing && TXT.filter((h) => h.key === editing).pop(); if (e) { cg.save(); cg.setTransform(1, 0, 0, 1, 0, 0); cg.strokeStyle = "#38bdf8"; cg.lineWidth = 3; cg.setLineDash([10, 6]); cg.beginPath(); e.q.forEach(([x, y], i) => (i ? cg.lineTo(x, y) : cg.moveTo(x, y))); cg.closePath(); cg.stroke(); cg.restore(); } } $('[data-a="seek"]', stage).value = S.dur ? (S.t / S.dur) * 1000 : 0; $('[data-a="tm"]', stage).textContent = fmt(S.t) + " / " + fmt(S.dur || 0); }
const tplNames0 = () => [T("١ · إبداع نيون", "1 · Neon showcase"), T("٢ · كولاج المجلة", "2 · Magazine collage"), T("٣ · أخبار وإعلانات", "3 · News and announcements"), T("٤ · رياضة وحماس", "4 · Sports"), T("٥ · تسويق ومعلومات", "5 · Marketing insights"), T("٦ · أزياء الشارع", "6 · Street fashion"), T("٧ · مال وأعمال", "7 · Money and business"), T("٨ · مشروع ناشئ", "8 · Startup"), T("٩ · جريء وحيوي", "9 · Vibrant and bold"), T("١٠ · أزياء ريلز", "10 · Fashion reels"), T("١١ · بودكاست", "11 · Podcast"), T("١٢ · إطارات متعددة", "12 · Multi frame"), T("١٣ · قصص رقمية", "13 · Digital stories"), T("١٤ · نفق الشعار", "14 · Logo tunnel"), T("١٥ · ستوريز متحركة", "15 · Kinetic stories")];
const tplNames = () => [...tplNames0(), T("١٦ · شاشات متعددة", "16 · Multi screen")];
const groups = () => [[T("سوشيال وأزياء", "Social and fashion"), [15, 14, 11, 10, 9, 8, 5, 1, 0]], [T("أعمال وتسويق", "Business and marketing"), [13, 12, 4, 6, 7]], [T("أخبار ورياضة", "News and sports"), [2, 3]]];
const PANELS = () => [["pick", "🗂️", T("١ · القالب", "1 · Template")], ["media", "⬆️", T("٢ · المقطع", "2 · Your clip")], ["look", "🎨", T("٣ · التصميم", "3 · Design")], ["text", "💬", T("٤ · النص", "4 · Text")]];
const nextB = (to, label) => `<button class="btn pri tplnext" data-panel="${to}">${label} ${T("←", "→")}</button>`;
/* a small still of every template, drawn with the person's own picture once there is one */
let thumbs = [], thumbSig = "";
function drawThumbs() {
  const sig = [loadN, !!S.main, !!S.buf, S.logoOn, !!S.logo, UI(), S.pals.join("|")].join();
  if (sig !== thumbSig) {
    const keep = { tpl: S.tpl, dur: S.dur, segs: S.segs }, c = document.createElement("canvas"); c.width = 216; c.height = 384; const g = c.getContext("2d");
    S.dur = 12; S.segs = [];
    try { thumbs = tplNames().map((_, i) => { S.tpl = i; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 216, 384); try { draw(g, i === 9 ? 1.9 : i >= 11 ? 3.6 : 4.3); } catch (e) { console.warn("thumbnail", i, e); } return c.toDataURL("image/jpeg", 0.8); }); }
    finally { Object.assign(S, keep); }
    thumbSig = sig;
  }
  $$("[data-th]").forEach((im) => (im.src = thumbs[+im.dataset.th] || ""));
}
/* the cartoon page's own title comes back when the person leaves templates */
let toonTitle = null;
function header() { const h = $("#ttl"); if (!h) return; if (S.on) { toonTitle ??= h.textContent; h.textContent = T("القوالب", "Templates"); } else if (toonTitle !== null) { h.textContent = toonTitle; toonTitle = null; } }
function ui() {
  header();
  tabs.innerHTML = PANELS().map(([id, ic, label]) => `<button class="${S.panel === id ? "on" : ""}" data-panel="${id}"><i>${ic}</i>${label}</button>`).join("");
  [["pick", cPick], ["media", cMedia], ["look", cLook], ["text", cText]].forEach(([id, c]) => (c.style.display = S.panel === id ? "" : "none"));
  expB.textContent = T("تصدير MP4", "Export MP4"); expB.disabled = !S.buf || S.busy;
  upB.textContent = T("⬆️ ارفع مقطعك", "⬆️ Upload your clip"); upB.hidden = !!S.file; $(".ctl", stage).style.display = S.file ? "" : "none";
  const tn = tplNames();
  cPick.innerHTML = `<h2>${T("اختر القالب", "Pick a template")}</h2><div class="tplcat">${T("جديد · محرر المؤثرات", "New · opens in Video effects")}</div><div class="tplgrid"><button class="tplcard" data-a="kamera"><img src="${KAMERA_URL}" alt=""><span>${T("الكاميرا الحية · Kamera Hidup", "Kamera Hidup")}</span></button></div>${groups().map(([g, ids]) => `<div class="tplcat">${g}</div><div class="tplgrid">${ids.map((i) => `<button class="tplcard ${S.tpl === i ? "on" : ""}" data-tp="${i}"><img data-th="${i}" alt=""><span>${tn[i]}</span></button>`).join("")}</div>`).join("")}${nextB("media", T("التالي: ارفع مقطعك", "Next: your clip"))}`;
  cMedia.innerHTML = `<h2>${T("ارفع مقطعك", "Upload your clip")}</h2><button class="tpldrop" data-a="clip"><b>${S.file ? esc(S.file.name) : T("اختر فيديو أو صوتاً", "Choose a video or audio file")}</b><span>${S.file ? T("اضغط لتغييره", "Tap to change it") : T("كلامك يتحوّل إلى نص ويملأ القالب", "Your words become the text in the template")}</span></button><div class="mu" style="margin-top:10px">${T("مقطعك يملأ الخانات تلقائياً. أضف صوراً أو فيديوهات أخرى إن أردت (حتى ٤ خانات).", "Your clip fills the boxes by itself. Add more photos or videos if you like (up to 4 boxes).")}</div><div class="mu" style="margin-top:6px">${T("👆 اضغط أي خانة في الفيديو لتغيير صورتها، واسحبها لتحريك الصورة داخلها، أو اضغط أي نص لتعديله وتكبيره.", "👆 Tap a box in the video to change its picture, drag it to move the picture inside, or tap any text to edit and resize it.")}</div>${Object.keys(S.slots).length || Object.keys(S.pan).length ? `<button class="btn" data-a="unslot" style="margin-top:8px">${T("رجّع الخانات الأصلية", "Reset the boxes")}</button>` : ""}<div class="tplrow" style="margin-top:10px">${[S.main, ...S.extra].filter(Boolean).map((m, i) => `<div class="tplth">${m.video ? `<video src="${m.url}" muted></video>` : `<img src="${m.url}" alt="">`}${m === S.main ? "" : `<button data-del="${S.extra.indexOf(m)}">×</button>`}</div>`).join("")}<label class="btn">＋ ${T("إضافة", "Add")}<input type="file" data-a="add" accept="image/*,video/*" multiple hidden></label></div>${nextB("look", T("التالي: التصميم", "Next: design"))}`;
  const pals = [PALETTES, PAL2, PAL3, PAL4, PAL5, PAL6, PAL7, PAL8, PAL9, PAL10, PAL11, PAL12, PAL13, PAL14, PAL15, PAL16][S.tpl], pal = S.pals[S.tpl];
  const names = S.tpl === 14 || S.tpl === 15 ? [T("اللون الأول", "First"), T("اللون الثاني", "Second"), T("اللون الثالث", "Third")] : S.tpl === 13 ? [T("الخلفية", "Background"), T("الشعار", "Logo"), T("الموجة", "Wave")] : S.tpl === 12 ? [T("اللون الأساسي", "Main"), T("اللون الثاني", "Second"), T("الفاتح", "Light")] : S.tpl === 11 ? [T("التمييز", "Highlight"), T("الخلفية", "Background"), T("الإطارات", "Frames")] : S.tpl === 10 ? [T("الخلفية", "Background"), T("الأساسي", "Main"), T("التمييز", "Highlight"), T("البطاقات", "Cards"), T("النص", "Text")] : S.tpl === 9 ? [T("اللون الأساسي", "Main"), T("اللون الثاني", "Second"), T("الخلفية", "Background"), T("النص", "Text")] : S.tpl === 8 ? [T("اللون الأساسي", "Main"), T("الفاتح", "Light"), T("الداكن", "Dark"), T("الوميض", "Flash")] : S.tpl === 7 ? [T("الخلفية", "Background"), T("العنوان", "Headline"), T("الأزرار", "Buttons"), T("الموجة", "Wave")] : S.tpl === 6 ? [T("اللون الأساسي", "Main"), T("اللون الثاني", "Second"), T("الخلفية", "Background"), T("الفاتح", "Light")] : S.tpl === 4 ? [T("اللون الأساسي", "Main"), T("الحبر", "Ink"), T("الخلفية", "Background"), T("البطاقات", "Cards")] : S.tpl === 3 ? [T("اللون الأساسي", "Main"), T("اللون الثاني", "Second"), T("الخلفية", "Background"), T("النص", "Text")] : S.tpl === 2 ? [T("اللون الأساسي", "Main"), T("الداكن", "Dark"), T("الخلفية", "Background"), T("النص", "Text")] : S.tpl === 5 ? [T("اللون ١", "Colour 1"), T("اللون ٢", "Colour 2"), T("اللون ٣", "Colour 3"), T("النص", "Text")] : S.tpl ? [T("الشريط ١", "Tape 1"), T("الشريط ٢", "Tape 2"), T("الخلفية", "Background"), T("الورق", "Paper")] : [T("التمييز", "Accent"), T("الخلفية", "Background"), T("الخلفية ٢", "Background 2"), T("النص", "Text")];
  cLook.innerHTML = `<h2>${T("الألوان والعلامة", "Colours and brand")} · ${tn[S.tpl]}</h2>
  <div class="tplrow">${pals.map((p, i) => `<button class="tplpal ${p.join() === pal.join() ? "on" : ""}" data-p="${i}">${p.map((c) => `<i style="background:${c}"></i>`).join("")}</button>`).join("")}</div>
  <div class="tplrow" style="margin-top:10px">${names.map((n, i) => `<label class="mu"><input type="color" data-c="${i}" value="${pal[i]}"> ${n}</label>`).join("")}</div>
  <div class="tplrow" style="margin-top:10px"><label class="mu"><input type="checkbox" data-a="logoOn" ${S.logoOn ? "checked" : ""}> ${T("إظهار الشعار", "Show logo")}</label><label class="btn">${T("شعارك", "Your logo")}<input type="file" data-a="logo" accept="image/*" hidden></label></div>
  ${S.tpl ? `<input type="text" data-a="tape1" dir="auto" placeholder="${S.tpl >= 11 ? T("اسم علامتك", "Your brand name") : S.tpl === 10 ? T("عنوان موقعك: sawalef.site", "Your web address: sawalef.site") : S.tpl >= 7 ? T("اسم علامتك", "Your brand name") : S.tpl === 6 ? T("اسم علامتك (إذا أخفيت الشعار)", "Your brand name (when the logo is off)") : S.tpl === 4 ? T("اسم القسم: رؤية السوق", "Section name: Market insight") : S.tpl === 3 ? T("الوسم الصغير: رياضتك وفريقك", "Small label: Your team sport") : S.tpl === 2 ? T("عنوان الشريط: خبر عاجل", "Bar title: BREAKING NEWS") : S.tpl === 5 ? T("نص الزر (اختياري)", "Button text (optional)") : T("نص الشريط ١", "Tape 1 text")}" value="${esc(S.tape1)}"><input type="text" data-a="tape2" dir="auto" placeholder="${S.tpl === 11 ? T("جملة الوصف (اختياري)", "Description line (optional)") : S.tpl === 10 ? T("اسم مقدّم البودكاست", "Host name") : S.tpl === 9 ? T("سطر صغير تحت الصور", "Small line under the pictures") : S.tpl === 8 ? T("السطر السفلي: تابعنا للمزيد", "Footer: Follow for more") : S.tpl === 7 ? T("نص الزر: تابعنا", "Button text: Follow us") : S.tpl === 6 ? T("نص الزر: تابعنا للمزيد", "Button text: Follow for more") : S.tpl === 4 ? T("سطر البطاقة (اختياري)", "Card line (optional)") : S.tpl === 3 ? T("سطر إضافي (اختياري)", "Extra line (optional)") : S.tpl === 2 ? T("الشريط السفلي: تابعنا للمزيد", "Ticker: Follow for more") : S.tpl === 5 ? T("سطر يظهر قبل الكلام (اختياري)", "Line shown before speech (optional)") : T("نص الشريط ٢", "Tape 2 text")}" value="${esc(S.tape2)}">` : ""}${nextB("text", T("التالي: النص", "Next: text"))}`;
  cText.innerHTML = `<h2>${T("النص من كلامك", "Text from your words")}</h2><div class="mu">${T("الذكاء يكتب ما تقوله، وتضيء الكلمات مع صوتك. عدّل أي سطر.", "AI writes what you say and the words light up with your voice. Edit any line.")}</div><div class="ctl"><button class="btn pri" data-a="ai" ${S.buf && !S.busy ? "" : "disabled"}>${S.busy ? T("جارٍ الاستماع…", "Listening…") : T("✨ اكتب كلامي", "✨ Write my words")}</button></div>
  <input type="text" data-a="title" placeholder="${T("عنوان كبير (اختياري)", "Big headline (optional)")}" value="${esc(S.title)}"><input type="text" data-a="cta" placeholder="${S.tpl === 10 ? T("نص الزر: استمع الآن", "Button text: Listen now") : S.tpl ? T("عنوان موقعك: sawalef.site", "Your web address: sawalef.site") : T("نص الزر: تابعنا للمزيد", "Button text: Follow for more")}" value="${esc(S.cta)}">
  <div class="tplsegs">${S.segs.map((s, i) => `<div class="tplseg"><span class="mu">${fmt(s.start)}</span><input type="text" dir="auto" data-s="${i}" value="${esc(s.text)}"><input type="text" dir="auto" data-k="${i}" value="${esc(s.kw)}" title="${T("الكلمة المميزة", "Highlighted word")}"></div>`).join("")}</div>`;
  const on = (sel, ev, fn) => $$(sel).forEach((e) => (e[ev] = () => fn(e)));
  on("[data-panel]", "onclick", (e) => { S.panel = e.dataset.panel; ui(); paint(); });
  /* Kamera Hidup lives in the Video effects editor: the studio opens it there, with the clip picked here if it is a video */
  on('[data-a="kamera"]', "onclick", () => { stop(); if (parent !== window) parent.postMessage({ type: "tpl-kamera", file: S.file?.type.startsWith("video/") ? S.file : null }, "*"); else toast(T("افتح هذه الصفحة من داخل الاستوديو", "Open this page from inside the studio")); });
  on('[data-a="clip"]', "onclick", () => $("#file").click());
  if (S.on && S.panel === "pick") drawThumbs();
  on('[data-a="add"]', "onchange", async (e) => { for (const f of [...e.files].slice(0, 4 - S.extra.length)) { try { S.extra.push(await loadMedia(f)); } catch { toast(T("تعذّر فتح الملف: ", "Couldn't open: ") + f.name, true); } } ui(); seek(S.t); });
  on('[data-a="unslot"]', "onclick", () => { S.slots = {}; S.pan = {}; bar.hidden = true; ui(); seek(S.t); });
  on("[data-del]", "onclick", (e) => { S.extra.splice(+e.dataset.del, 1); ui(); seek(S.t); });
  on("[data-tp]", "onclick", async (e) => { closeEd(); bar.hidden = true; S.tpl = +e.dataset.tp; ui(); if (S.tpl === 9) await gonnerFonts(); if (S.tpl === 10) await podFonts(); if (S.tpl === 14) await montFonts(); if (S.tpl === 15) await libreFonts(); const P = pages(), p = P.find((q) => S.t < q.b) || P[P.length - 1]; seek(p.a + 0.92 * (p.b - p.a)); });
  on('[data-a="tape1"]', "oninput", (e) => { S.tape1 = e.value; paint(); });
  on('[data-a="tape2"]', "oninput", (e) => { S.tape2 = e.value; paint(); });
  on("[data-p]", "onclick", (e) => { S.pals[S.tpl] = [PALETTES, PAL2, PAL3, PAL4, PAL5, PAL6, PAL7, PAL8, PAL9, PAL10, PAL11, PAL12, PAL13, PAL14, PAL15, PAL16][S.tpl][+e.dataset.p].slice(); ui(); paint(); });
  on("[data-c]", "oninput", (e) => { S.pals[S.tpl][+e.dataset.c] = e.value; paint(); });
  on('[data-a="logoOn"]', "onchange", (e) => { S.logoOn = e.checked; paint(); });
  on('[data-a="logo"]', "onchange", async (e) => { try { S.logo = (await loadMedia(e.files[0])).el; S.logoOn = true; ui(); paint(); } catch { toast(T("تعذّر فتح الشعار", "Couldn't open the logo"), true); } });
  on('[data-a="title"]', "oninput", (e) => { S.title = e.value; paint(); });
  on('[data-a="cta"]', "oninput", (e) => { S.cta = e.value; paint(); });
  on("[data-s]", "oninput", (e) => { const s = S.segs[+e.dataset.s]; s.text = e.value; s.wt = null; paint(); });
  on("[data-k]", "oninput", (e) => { S.segs[+e.dataset.k].kw = e.value; paint(); });
  on('[data-a="ai"]', "onclick", analyse);
  on('[data-a="exp"]', "onclick", exportMp4);
}
async function setMode(v) {
  if (v === S.on) return; stop(); window.WADH?.stop(); S.on = v; document.body.classList.toggle("tplmode", v); ui(); header();
  if (v) { header(); autoAsr(); await fonts(); Promise.all([gonnerFonts(), podFonts(), libreFonts()]).then(() => { thumbSig = ""; ui(); paint(); }); thumbSig = ""; ui(); seek(S.buf ? Math.max(S.t, Math.min(4.3, S.dur)) : 4.3); }
}
let fontsP = null;
function fonts() { return (fontsP ||= Promise.all(["arabic", "latin"].map((sub) => new FontFace("SwLalezar", `url(https://cdn.jsdelivr.net/npm/@fontsource/lalezar@5/files/lalezar-${sub}-400-normal.woff2)`, { unicodeRange: sub === "arabic" ? "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF" : "U+0000-05FF,U+2000-206F" }).load().then((f) => document.fonts.add(f)))).catch(() => {})); }
{ const i = new Image(); i.onload = () => { S.logo = i; paint(); }; i.src = LOGO_URL; }
/* ---------- the clip (the same upload box as the 3D tab) ---------- */
let loadN = 0;
async function takeFile(f) {
  if (!f) return; const n = ++loadN; stop(); S.file = f; S.segs = []; S.buf = null; S.main = null; S.slots = {}; S.txt = {}; S.capK = {}; closeEd(); S.t = 0; ui();
  try { const ac = new AudioContext(); const buf = await ac.decodeAudioData(await f.arrayBuffer()); ac.close(); if (n !== loadN) return; S.buf = buf; S.dur = buf.duration; }
  catch { if (S.on) toast(T("تعذّر قراءة الصوت من هذا الملف", "Couldn't read audio from this file"), true); return; }
  if (f.type.startsWith("video/")) { try { const m = await loadMedia(f); if (n !== loadN) return; S.main = m; } catch {} }
  ui(); if (S.on) seek(Math.min(4.3, S.dur));
  autoAsr();
}
$("#file").addEventListener("change", (e) => takeFile(e.target.files[0]));
$("#drop").addEventListener("drop", (e) => takeFile(e.dataTransfer.files[0]));
/* ---------- play / seek ---------- */
let actx = null, node = null, t0 = 0, raf = 0;
const videos = () => [...new Set([...sources(), ...Object.values(S.slots)])].filter((m) => m.video);
const vt = (m, t) => (m === S.main ? Math.min(t, m.dur - 0.05) : t % Math.max(0.1, m.dur - 0.05));
function stop() { if (!S.playing) return; S.playing = false; cancelAnimationFrame(raf); node?.stop(); node = null; videos().forEach((m) => m.el.pause()); $('[data-a="play"]', stage).textContent = "▶"; }
function play() {
  if (!S.buf) return toast(T("ارفع مقطعاً أولاً", "Upload a clip first")); if (S.t >= S.dur - 0.1) S.t = 0;
  actx ||= new AudioContext(); actx.resume(); node = actx.createBufferSource(); node.buffer = S.buf; node.connect(actx.destination); node.start(0, S.t); t0 = actx.currentTime - S.t; S.playing = true; $('[data-a="play"]', stage).textContent = "❚❚";
  videos().forEach((m) => { m.el.loop = m !== S.main; m.el.currentTime = vt(m, S.t); m.el.play().catch(() => {}); });
  const tick = () => { if (!S.playing) return; S.t = Math.min(S.dur, actx.currentTime - t0); paint(); if (S.t >= S.dur) return stop(); raf = requestAnimationFrame(tick); }; tick();
}
const seekVideo = (m, t) => new Promise((ok) => { const v = m.el, x = vt(m, t); if (Math.abs(v.currentTime - x) < 0.001 && v.readyState >= 2) return ok(); const done = () => { clearTimeout(h); v.removeEventListener("seeked", done); ok(); }, h = setTimeout(done, 1500); v.addEventListener("seeked", done); v.currentTime = x; });
let seekN = 0;
async function seek(t) { stop(); S.t = t; const n = ++seekN; paint(); await Promise.all(videos().map((m) => seekVideo(m, t))); if (n === seekN) paint(); }
$('[data-a="play"]', stage).onclick = () => (S.playing ? stop() : play());
$('[data-a="seek"]', stage).oninput = (e) => seek((e.target.value / 1000) * (S.dur || 0));
/* ---------- AI: through the studio page, like the 3D tab ---------- */
function wav16k() { const sr = 16000, n = Math.floor(Math.min(S.dur, 300) * sr), a = S.buf.getChannelData(0), r = S.buf.sampleRate / sr, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, a[Math.floor(i * r)] || 0)) * 32767, true); return b; }
const PROMPT = () => `Transcribe this clip for on-screen captions. Write the words exactly as spoken, in the language spoken (Arabic in Arabic script; do not translate). Split into short sentences of at most 9 words, in time order. For each give start and end in seconds, text, kw (the single most important word, copied exactly from text) and wt (start time in seconds of every word of text, same count as the words). Also give titles: 8 different short headlines of 1 or 2 words each about what is said, in the language spoken, most important first; never invent prices, discounts or numbers. The clip is ${S.dur.toFixed(1)} seconds long.`;
const SCHEMA = { type: "OBJECT", properties: { segments: { type: "ARRAY", items: { type: "OBJECT", properties: { start: { type: "NUMBER" }, end: { type: "NUMBER" }, text: { type: "STRING" }, kw: { type: "STRING" }, wt: { type: "ARRAY", items: { type: "NUMBER" } } }, required: ["start", "end", "text", "kw"] } }, titles: { type: "ARRAY", items: { type: "STRING" } } }, required: ["segments", "titles"] };
const pend = {}; let rid = 0;
addEventListener("message", (e) => { const d = e.data || {}; if (d.type === "fx-asr-res" && pend[d.id]) { const p = pend[d.id]; delete pend[d.id]; d.error ? p.no(new Error(d.error)) : p.ok(d.data); } if (d.type === "fx-lang") setTimeout(() => { ui(); paint(); }, 0); if (d.type === "tpl-view" && e.source === parent) setMode(!!d.on); });
const askAI = (wav) => new Promise((ok, no) => { if (parent === window) return no(new Error(T("افتح هذه الصفحة من داخل الاستوديو", "Open this page from inside the studio"))); const id = "tpl" + ++rid; pend[id] = { ok, no }; parent.postMessage({ type: "fx-asr", id, wav, prompt: PROMPT(), schema: SCHEMA }, "*"); setTimeout(() => { if (pend[id]) { delete pend[id]; no(new Error(T("انتهت المهلة", "Timed out"))); } }, 320000); });
async function analyse() {
  if (S.busy) return; S.busy = true; ui(); const n = loadN;
  try { const res = await askAI(wav16k()); if (n !== loadN) throw new Error(T("تغيّر المقطع", "The clip changed")); const list = (res?.segments || []).filter((s) => s.text && s.end > s.start).sort((a, b) => a.start - b.start); if (!list.length) throw new Error(T("لم يُفهم الكلام في المقطع", "No speech was understood")); list.heads = res.titles || []; S.segs = list; toast(T("جاهز ✓", "Ready ✓")); }
  catch (e) { toast(T("لم ينجح التحليل: ", "Analysis failed: ") + (e?.message || e), true); }
  S.busy = false; ui(); seek(Math.min(S.dur, S.segs[0] ? S.segs[0].start + 1.6 : 2.2));
  if (n !== loadN) autoAsr(); /* a newer clip arrived while this one was being read */
}
/* the words go into the template by themselves: as soon as there is a clip on the templates page it is transcribed, once per clip */
let askedFor = 0;
function autoAsr() {
  if (!S.on || !S.buf || S.busy || S.segs.length || askedFor === loadN || parent === window) return;
  askedFor = loadN; toast(T("نقرأ كلامك… سيظهر النص في القالب تلقائياً", "Reading your speech… the words will appear in the template")); analyse();
}
/* ---------- export ---------- */
let cancel = false;
function modal(on, step = "", q = 0) { const o = $("#rov"); o.hidden = !on; if (!on) return; $("#rttl").textContent = T("جارٍ تصدير الفيديو", "Rendering your video"); $("#rstep").textContent = step; $("#rpct").textContent = Math.round(q * 100) + "%"; $("#rfg").setAttribute("stroke-dashoffset", String(402.1 * (1 - q))); $("#rcancel").textContent = T("إلغاء", "Cancel"); }
$("#rcancel").addEventListener("click", () => (cancel = true));
async function exportMp4() {
  if (!S.buf || S.busy) return; stop(); S.busy = true; cancel = false; ui(); modal(true, T("تحميل المحرك…", "Loading the encoder…"));
  try {
    await fonts(); if (S.tpl === 9) await gonnerFonts(); if (S.tpl === 10) await podFonts(); if (S.tpl === 14) await montFonts(); if (S.tpl === 15) await libreFonts();
    const { Output, Mp4OutputFormat, BufferTarget, CanvasSource, AudioBufferSource, QUALITY_HIGH, canEncodeVideo, canEncodeAudio } = await import("https://cdn.jsdelivr.net/npm/mediabunny@1.66.8/+esm");
    let vc = null; for (const c of ["avc", "vp9", "av1"]) if (await canEncodeVideo(c, { width: W, height: H })) { vc = c; break; } if (!vc) throw new Error(T("المتصفح لا يدعم ترميز الفيديو", "This browser can't encode video"));
    let ac = null; for (const c of ["aac", "opus"]) if (await canEncodeAudio(c)) { ac = c; break; } if (!ac) throw new Error(T("المتصفح لا يدعم ترميز الصوت", "This browser can't encode audio"));
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    const o = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() }); const vs = new CanvasSource(c, { codec: vc, quality: QUALITY_HIGH }), as = new AudioBufferSource({ codec: ac, quality: QUALITY_HIGH }); o.addVideoTrack(vs, { frameRate: 30 }); o.addAudioTrack(as); await o.start();
    const N = Math.ceil(S.dur * 30);
    for (let i = 0; i < N; i++) { if (cancel) { await o.cancel?.(); throw new Error(T("أُلغي التصدير", "Export cancelled")); } const t = i / 30; await Promise.all(videos().map((m) => seekVideo(m, t))); draw(g, t); await vs.add(t, 1 / 30); if (i % 5 === 0) { modal(true, `${i + 1} / ${N}`, (i / N) * 0.97); await new Promise((r) => setTimeout(r, 0)); } }
    await as.add(S.buf); await o.finalize();
    const blob = new Blob([o.target.buffer], { type: "video/mp4" }), name = (S.file?.name || "story").replace(/\.[^.]+$/, "") + "-story.mp4";
    if (parent !== window) parent.postMessage({ type: "fx-save", data: blob, filename: name }, "*"); else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); }
    window.__tplLast = blob; toast(T("تم التصدير ✓", "Exported ✓"));
  } catch (e) { toast(T("تعذّر التصدير: ", "Export failed: ") + (e?.message || e), true); }
  S.busy = false; modal(false); ui(); seek(S.t);
}
S.pals[1] = PAL2[0].slice(); S.pals[2] = PAL3[0].slice(); S.pals[3] = PAL4[0].slice(); S.pals[4] = PAL5[0].slice(); S.pals[5] = PAL6[0].slice(); S.pals[6] = PAL7[0].slice(); S.pals[7] = PAL8[0].slice(); S.pals[8] = PAL9[0].slice(); S.pals[9] = PAL10[0].slice(); S.pals[10] = PAL11[0].slice(); S.pals[11] = PAL12[0].slice(); S.pals[12] = PAL13[0].slice(); S.pals[13] = PAL14[0].slice(); S.pals[14] = PAL15[0].slice(); S.pals[15] = PAL16[0].slice(); ui();
if (parent !== window) parent.postMessage({ type: "tpl-ready" }, "*");
window.SWTPL = { S, draw, seek, setMode, pages, hits: () => HITS, texts: () => TXT };
})();
