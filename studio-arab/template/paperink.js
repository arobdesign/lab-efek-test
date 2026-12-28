/* ---------- template "Paper & ink": three inks only (paper, black, red). Torn note sheets, a big italic serif keyword, a black-and-white cut-out of the speaker, hand-drawn strokes, a typewriter strip with the sentence. Every scene is drawn by code and follows the speech: one scene per sentence. Original design; no third-party footage, images or layouts. inject.py puts this file inside tpl.js. ---------- */
const PI_PAL = [["#efe7d8", "#161211", "#c3243d"], ["#eef0ea", "#10161c", "#1f4fd1"], ["#f4ead2", "#1a1710", "#d85a12"], ["#e9ece4", "#0f1a15", "#14805a"]];
const PI_SAMPLE = {
  ar: [["ثلاث عادات صغيرة تغيّر يومك", "عادات"], ["ابدأ الصباح بلا هاتف", "الصباح"], ["ركّز على مهمة واحدة", "واحدة"], ["اكتب فكرة قبل النوم", "اكتب"], ["خلال 30 يوماً سترى الفرق", "الفرق"]],
  en: [["Three small habits change your day", "habits"], ["Start the morning without a phone", "morning"], ["Give one task your attention", "one"], ["Write one idea before bed", "write"], ["In 30 days you will see it", "see"]],
};
let piFontP = null;
function piFonts() {
  const face = (name, pkg, file, range, style = "normal") => new FontFace(name, `url(https://cdn.jsdelivr.net/npm/@fontsource/${pkg}@5/files/${pkg}-${file}.woff2)`, { style, unicodeRange: range }).load().then((f) => document.fonts.add(f));
  const AR = "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF", LA = "U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122";
  return (piFontP ||= Promise.all([fonts(),
    face("PiSerif", "playfair-display", "latin-700-italic", LA), 
    face("PiSans", "ibm-plex-sans-arabic", "latin-500-normal", LA), face("PiSans", "ibm-plex-sans-arabic", "arabic-500-normal", AR),
    face("PiBold", "ibm-plex-sans-arabic", "latin-700-normal", LA), face("PiBold", "ibm-plex-sans-arabic", "arabic-700-normal", AR),
  ]).catch((e) => { piFontP = null; console.warn("paper and ink fonts", e); }));
}
const piSerif = (px) => `italic 700 ${Math.round(px)}px PiSerif, "IBM Plex Sans Arabic", serif`;
const piSans = (px) => `500 ${Math.round(px)}px PiSans, "IBM Plex Sans Arabic", sans-serif`;
const piBold = (px) => `700 ${Math.round(px)}px PiBold, "IBM Plex Sans Arabic", sans-serif`;
/* the big word: heavy sans for Arabic script, italic serif for Latin */
const piBig = (str) => (rtlOf(str) ? piBold : piSerif);
const piBare = (w) => String(w || "").replace(/^[\s.,!?؟،؛:"'()«»-]+|[\s.,!?؟،؛:"'()«»-]+$/g, "");

/* one scene per sentence; sentences shorter than about two seconds share a scene */
const piMade = new WeakMap();
function piPages() {
  const d = S.dur || 20;
  if (!S.segs.length) { const n = Math.max(1, Math.min(60, Math.round(d / 4))); return Array.from({ length: n }, (_, i) => ({ a: (i * d) / n, b: ((i + 1) * d) / n })); }
  const had = piMade.get(S.segs); if (had && had.d === d) return had.p;
  const p = [];
  for (const s of S.segs) { const last = p[p.length - 1]; if (last && s.start - last.a < 2.2) last.segs.push(s); else p.push({ a: s.start, segs: [s] }); }
  p[0].a = 0; p.forEach((q, i) => (q.b = i + 1 < p.length ? p[i + 1].a : d));
  piMade.set(S.segs, { d, p }); return p;
}
/* what a scene says: its sentence(s), the big word and the few words that lead into it */
function piSays(P, i) {
  const p = P[i];
  let segs = p.segs, sample = !segs;
  if (sample) { const [text, kw] = PI_SAMPLE[UI()][i % 5]; segs = [{ start: p.a, end: p.a + (p.b - p.a) * 0.75, text, kw }]; }
  const all = [], at = [];
  for (const x of segs) { const st = wordStarts(x); words(x).forEach((w, j) => { const v = piBare(w); if (v) { all.push(v); at.push(st[j]); } }); }
  const want = norm(piBare(String(segs.find((x) => x.kw)?.kw || "").split(/\s+/)[0]));
  let k = want ? all.findIndex((w) => norm(w).includes(want)) : -1;
  if (k < 0) k = all.reduce((best, w, j) => (w.length > all[best].length ? j : best), 0);
  const own0 = i === 0 && S.title.trim();
  const big = own0 || all[k] || "", lead = all.slice(0, k).join(" "), tail = all.slice(k + 1).join(" ");
  const num = all.join(" ").match(/[0-9٠-٩]+%?/)?.[0];
  return { segs, all, at, k, big, lead, tail, num };
}

/* ---- paper ---- */
const piPaper = new Map();
function piSheet(color, dark) {
  const id = color + (dark ? "d" : ""); let c = piPaper.get(id); if (c) return c;
  c = document.createElement("canvas"); c.width = W / 2; c.height = H / 2; const g = c.getContext("2d");
  g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  /* creases: broad facets, each lit from one side */
  const nx = 5, ny = 8, pt = (i, j) => [((i + (rnd(i * 31 + j * 7) - 0.5) * 0.8) * c.width) / nx, ((j + (rnd(i * 13 + j * 57) - 0.5) * 0.8) * c.height) / ny];
  for (let i = -1; i <= nx; i++) for (let j = -1; j <= ny; j++) for (const [n, tri] of [[[0, 0], [1, 0], [0, 1]], [[1, 0], [1, 1], [0, 1]]].entries()) {
    const q = tri.map(([u, v]) => pt(i + u, j + v)), r = rnd(i * 97 + j * 41 + n * 5), gr = g.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]);
    const tone = (v) => (v > 0 ? `rgba(255,255,255,${v * (dark ? 0.07 : 0.34)})` : `rgba(0,0,0,${-v * (dark ? 0.3 : 0.055)})`);
    gr.addColorStop(0, tone(r - 0.5)); gr.addColorStop(1, tone(0.5 - r));
    g.fillStyle = gr; g.beginPath(); q.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill();
  }
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd(i) > 0.5 ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.09)"; g.fillRect(rnd(i + 0.3) * c.width, rnd(i + 0.7) * c.height, 1.4, 1.4); }
  const v = g.createRadialGradient(c.width / 2, c.height * 0.44, c.height * 0.2, c.width / 2, c.height / 2, c.height * 0.72);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(40,20,0,${dark ? 0.45 : 0.16})`); g.fillStyle = v; g.fillRect(0, 0, c.width, c.height);
  if (piPaper.size > 16) piPaper.clear(); piPaper.set(id, c); return c;
}
/* a scrap of paper with torn top and bottom edges, around 0,0 */
function piScrap(g, w, h, seed, col, shadow = 0.28) {
  g.save(); g.shadowColor = `rgba(30,15,5,${shadow})`; g.shadowBlur = 34; g.shadowOffsetY = 16; g.fillStyle = col; torn(g, w, h, seed, 16); g.fill(); g.restore();
}
/* a line of text that can be tapped and rewritten, shrunk to fit */
function piText(g, str0, x, y, maxW, px0, color, font, align = "center") {
  const { key, str, k } = own(str0); if (!str) return 0;
  let px = px0 * k; const lim = Math.min(1000, maxW * Math.max(1, k));
  g.save(); g.direction = rtlOf(str) ? "rtl" : "ltr"; g.textAlign = align; g.textBaseline = "middle"; g.font = font(px);
  let w = g.measureText(str).width; if (w > lim) { px *= lim / w; g.font = font(px); w = lim; }
  g.fillStyle = color; hold(g, key); g.fillText(str, x, y); release(g);
  reg(g, key, align === "center" ? x - w / 2 : align === "right" ? x - w : x, y - px * 0.65, w, px * 1.3);
  g.restore(); return w;
}
/* a pen stroke that draws itself */
function piStroke(g, pts, q, col, width = 9) {
  if (q <= 0) return; let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  g.save(); g.strokeStyle = col; g.lineWidth = width; g.lineCap = g.lineJoin = "round"; g.setLineDash([len * clamp(q), len * 2]);
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
}
const piLoop = (cx, cy, rx, ry, seed) => Array.from({ length: 80 }, (_, i) => { const u = i / 79, a = -2.6 + u * 7.1, k = 1 + 0.05 * Math.sin(a * 2 + seed) + u * 0.06; return [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a) - u * 14]; });
const piLine = (x0, x1, y, seed) => Array.from({ length: 30 }, (_, i) => [x0 + ((x1 - x0) * i) / 29, y + 9 * Math.sin((i / 29) * 3.4 + seed) - (i / 29) * 14]);
/* drop in from above with a small overshoot */
function piDrop(g, a, at, x, y, rot, fn) {
  const q = clamp((a - at) / 0.55); if (q <= 0) return;
  g.save(); g.globalAlpha *= clamp(q * 3); g.translate(x, y - (1 - back(q)) * 260); g.rotate(rot + (1 - out(q)) * 0.22); fn(); g.restore();
}

/* ---- words that arrive as they are spoken ---- */
const piSmall = document.createElement("canvas");
/* one line, word by word: each word sharpens out of a blur at the moment it is said. Tap it to rewrite it. */
function piLine2(g, t, str0, from, count, say, y, maxW, px0, color, font, glow) {
  if (!str0) return 0;
  const { key, str, k } = own(str0); if (!str) return 0;
  const ws = str.split(/\s+/).filter(Boolean), rtl = rtlOf(str);
  let px = px0 * k; const lim = Math.min(980, maxW * Math.max(1, k));
  g.save(); g.direction = rtl ? "rtl" : "ltr"; g.textAlign = "left"; g.textBaseline = "middle"; g.font = font(px);
  const wide = () => g.measureText(str).width; if (wide() > lim) { px *= lim / wide(); g.font = font(px); }
  const sp = g.measureText(" ").width, ww = ws.map((w) => g.measureText(w).width), total = ww.reduce((n, w) => n + w, 0) + sp * (ws.length - 1);
  let x = 540 - total / 2 + (rtl ? total : 0);
  hold(g, key);
  ws.forEach((w, j) => {
    if (rtl) x -= ww[j];
    const said = say.at[from + Math.min(count - 1, Math.floor((j * count) / ws.length))] ?? 0, q = out((t - said + 0.08) / 0.32);
    if (q > 0) {
      g.save(); g.globalAlpha *= q; if (q < 0.98) g.filter = `blur(${((1 - q) * 18 * g.canvas.width) / W}px)`;
      if (glow) { g.shadowColor = glow; g.shadowBlur = (34 * g.canvas.width) / W; }
      g.fillStyle = color; g.fillText(w, x, y + (1 - q) * 34); g.restore();
    }
    x += rtl ? -sp : ww[j] + sp;
  });
  release(g);
  reg(g, key, 540 - total / 2, y - px * 0.65, total, px * 1.3);
  g.restore(); return px;
}
/* lead words small, the key word very large, the rest under it */
function piStack(g, t, say, y, o) {
  const big = o.big ?? 210;
  if (!S.capOff) piLine2(g, t, say.lead, 0, Math.max(1, say.k), say, y - big * 0.86, 900, 78, o.text, piSans, o.glow);
  piLine2(g, t, say.big, say.k, 1, say, y, 920, big, o.key, piBig(say.big), o.glow);
  if (!S.capOff) piLine2(g, t, say.tail, say.k + 1, Math.max(1, say.all.length - say.k - 1), say, y + big * 0.82, 900, 88, o.text, piSans, o.glow);
}
/* a huge, faint copy of the key word far behind the scene */
function piGhost(g, a, say, y, col, alpha) {
  g.save(); g.globalAlpha *= alpha * out(a / 0.8); g.direction = rtlOf(say.big) ? "rtl" : "ltr"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = piBold(560);
  const w = g.measureText(say.big).width; if (w < 1300) g.font = piBold((560 * 1300) / w);
  g.fillStyle = col; g.filter = `blur(${(6 * g.canvas.width) / W}px)`; g.fillText(say.big, 540 + (a - 1.5) * 26, y); g.restore();
}

/* ---- the speaker ---- */
const piMedia = (pi) => { const src = sources(), m = src[pi % src.length], key = "p" + (pi % 4); return { m, key, use: S.slots[S.tpl + ":" + key] || m }; };
const piCanCut = (pi) => { const { use } = piMedia(pi); return S.reCutOff !== true && !!use && !!reCut(use); };
/* black and white, the background taken away, standing on the bottom of the box */
function piPerson(g, a, pi, top) {
  const { m, key } = piMedia(pi), q = out((a - 0.05) / 0.6), z = 1 + 0.008 * Math.min(a, 6);
  g.save(); g.globalAlpha *= clamp(q * 2); g.translate(0, 230 + (1 - q) * 320);
  g.beginPath(); g.rect(0, top - 230, W, H - top + 230); g.clip(); g.filter = "grayscale(1) contrast(1.14) brightness(1.05)";
  g.translate(540, H); g.scale(z, z); g.translate(-540, -H);
  reCutting = true; slot(g, key, m, 0, 0, W, H, [1, 0.5, 0.5], 1); reCutting = false;
  g.restore();
}
/* black and white inside a rounded window */
function piFrame(g, a, pi, x, y, w, h, r, push = 1.04) {
  const { m, key, use } = piMedia(pi);
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = "#6f6c68"; g.fill(); g.clip();
  if (use) { g.filter = "grayscale(1) contrast(1.12)"; slot(g, key, m, x, y, w, h, [push + 0.015 * Math.min(a, 6), 0.5, 0.3], 1); }
  g.restore();
}
/* a rounded block of colour, and the picture cut to a rounded window in front of it */
function piCard(g, a, at, c, pi, cx, cy, w, h, tilt) {
  const q = clamp((a - at) / 0.65), r = Math.min(w, h) * 0.12; if (q <= 0) return;
  g.save(); g.translate(cx, cy + (1 - out(q)) * 420); g.rotate(tilt * (2.6 - 1.6 * out(q))); g.scale(0.8 + 0.2 * back(q), 0.8 + 0.2 * back(q)); g.globalAlpha *= clamp(q * 2.5);
  const slide = out((a - at - 0.22) / 0.55);
  g.save(); g.rotate(-tilt * 2.4 * slide); g.fillStyle = c.red; g.beginPath(); g.roundRect(-w / 2 + 44 * slide, -h / 2 - 44 * slide, w, h, r); g.fill(); g.restore();
  g.save(); g.shadowColor = "rgba(30,15,5,.38)"; g.shadowBlur = 44; g.shadowOffsetY = 24; g.fillStyle = "#fbf8f1"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, r); g.fill(); g.restore();
  piFrame(g, a, pi, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, r - 10);
  g.restore();
}
/* black and white inside a circle */
function piRound(g, a, pi, cx, cy, r) {
  if (!piMedia(pi).use) return;
  const { m, key } = piMedia(pi);
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.filter = "grayscale(1) contrast(1.12)";
  slot(g, key, m, cx - r, cy - r, r * 2, r * 2, [1.05 + 0.02 * Math.min(a, 6), 0.5, 0.3], 1); g.restore();
}
function piDisc(g, x, y, r, col, q) { if (q <= 0) return; g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r * back(q), 0, 7); g.fill(); g.restore(); }

/* ---------- scenes: a is the time inside the scene, t the time of the clip ---------- */
/* paper page, the speaker in front of a red disc */
function piPortrait(g, a, t, say, c, pi) {
  piDisc(g, 540, 1330, 440, c.red, a / 0.5);
  piStack(g, t, say, 500, { text: c.ink, key: pi % 2 ? c.red : c.ink, big: 200 });
  if (piCanCut(pi)) piPerson(g, a, pi, 560);
  else { piRound(g, a, pi, 540, 1260, 360); g.strokeStyle = "#fbf8f1"; g.lineWidth = 14; g.beginPath(); g.arc(540, 1260, 360, 0, 7); g.stroke(); }
}
/* a dark room, one light from above, a red pool on the floor */
function piSpot(g, a, t, say, c) {
  g.save(); g.globalAlpha = out(a / 0.6) * (0.92 + 0.08 * Math.sin(t * 7));
  const beam = g.createLinearGradient(0, 0, 0, 1500); beam.addColorStop(0, "rgba(255,248,235,.42)"); beam.addColorStop(1, "rgba(255,248,235,0)");
  g.fillStyle = beam; for (const [w0, w1] of [[60, 420], [26, 250]]) { g.beginPath(); g.moveTo(540 - w0, -20); g.lineTo(540 + w0, -20); g.lineTo(540 + w1, 1520); g.lineTo(540 - w1, 1520); g.fill(); }
  g.translate(540, 1500); g.scale(1, 0.3); ptGlow(g, 0, 0, 520, "#ffffff", 0.3); g.restore();
  for (let i = 0; i < 46; i++) { const y = (rnd(i) * 1500 + t * (14 + 22 * rnd(i + 3))) % 1500, x = 540 + (rnd(i + 9) - 0.5) * (120 + y * 0.45); g.fillStyle = `rgba(255,248,235,${0.12 + 0.35 * rnd(i + 5)})`; g.beginPath(); g.arc(x, y, 1.5 + 3 * rnd(i + 7), 0, 7); g.fill(); }
  const q = out((a - 0.15) / 0.6);
  g.save(); g.translate(540, 1500); g.scale(q, q * 0.32); g.fillStyle = c.red; g.beginPath(); g.arc(0, 0, 330, 0, 7); g.fill(); g.strokeStyle = "rgba(255,248,235,.7)"; g.lineWidth = 9; for (const r of [285, 240]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.restore();
  piStack(g, t, say, 800, { text: "#f6f0e4", key: "#ffffff", glow: "rgba(255,246,225,.75)", big: 250 });
}
/* the speaker in a thin ring, the word huge and faint behind */
function piRing(g, a, t, say, c, pi) {
  piGhost(g, a, say, 480, c.paper, 0.1);
  const q = out(a / 0.55);
  g.save(); g.translate(540, 800); g.scale(0.7 + 0.3 * q, 0.7 + 0.3 * q); g.globalAlpha *= q; piRound(g, a, pi, 0, 0, 290);
  g.strokeStyle = c.paper; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 322, -1.57, -1.57 + 6.29 * out((a - 0.2) / 1.1)); g.stroke();
  g.strokeStyle = c.red; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 352, t * 0.8, t * 0.8 + 1.1); g.stroke(); g.restore();
  piStack(g, t, say, 1420, { text: "#f6f0e4", key: "#ffffff", glow: "rgba(255,246,225,.55)", big: 190 });
}
/* a red page, the speaker in front of the giant word */
function piFlood(g, a, t, say, c, pi) {
  piGhost(g, a, say, 1150, "#ffffff", 0.2);
  piStack(g, t, say, 480, { text: "#fff6ea", key: "#ffffff", big: 230 });
  if (piCanCut(pi)) piPerson(g, a, pi, 560); else piRound(g, a, pi, 540, 1280, 370);
}
/* a figure from the sentence on a disc of rings, counting up */
function piFigure(g, a, t, say, c) {
  const ascii = say.num.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)), end = parseInt(ascii, 10), pct = ascii.endsWith("%") ? "%" : "";
  let now = String(Math.round(end * out((a - 0.2) / 1.2))); now = now === String(end) ? say.num : now + pct;
  const q = back(clamp(a / 0.6));
  g.save(); g.translate(540, 1110); g.scale(q, q); g.shadowColor = "rgba(30,15,5,.35)"; g.shadowBlur = 40; g.shadowOffsetY = 20; g.fillStyle = "#77736d"; g.beginPath(); g.arc(0, 0, 370, 0, 7); g.fill(); g.shadowColor = "transparent";
  for (let i = 1; i < 11; i++) { g.strokeStyle = `rgba(255,255,255,${0.1 + 0.22 * rnd(i)})`; g.lineWidth = 3 + 5 * rnd(i + 4); g.beginPath(); for (let k = 0; k <= 60; k++) { const u = (k / 60) * 6.2832, r = i * 34 + 7 * Math.sin(u * 3 + i) + 5 * Math.sin(u * 7 + i * 2); g.lineTo(r * Math.cos(u), r * Math.sin(u)); } g.stroke(); }
  g.strokeStyle = c.ink; g.lineWidth = 26; g.beginPath(); g.arc(0, 0, 370, 0, 7); g.stroke();
  g.font = piBold(320); const w = g.measureText(now).width; if (w > 620) g.font = piBold((320 * 620) / w); g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "ltr"; g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 26; g.fillStyle = "#fff"; g.fillText(now, 0, 14); g.restore();
  const words_ = say.all.filter((w) => !w.includes(say.num.replace("%", "")));
  g.save(); g.globalAlpha *= out((a - 0.3) / 0.5); piText(g, words_.slice(0, 4).join(" "), 540, 470, 900, 110, c.ink, piSans); g.restore();
  g.save(); g.globalAlpha *= out((a - 1) / 0.5); piText(g, words_.slice(4, 8).join(" "), 540, 1650, 900, 130, c.red, piBold); g.restore();
}
/* torn note sheets carry the words around the key word */
function piSheets(g, a, t, say, c) {
  const items = say.all.filter((w, i) => i !== say.k && w.length > 2).slice(0, 3), n = items.length, rtl = rtlOf(say.all.join(" "));
  const spots = [[[540, 610]], [[320, 560], [760, 640]], [[300, 500], [780, 530], [540, 850]]][n - 1] || [];
  items.forEach((w, i) => piDrop(g, a, 0.1 + i * 0.28, rtl ? W - spots[i][0] : spots[i][0], spots[i][1], [-0.06, 0.05, -0.025][i], () => {
    piScrap(g, 400, 340, 3 + i, "#fbf8f1", 0.3);
    g.fillStyle = i === 2 ? c.red : c.ink; g.fillRect(-200, -176, 400, 66);
    g.fillStyle = c.paper; for (const x of [-105, 105]) { g.beginPath(); g.arc(x, -143, 11, 0, 7); g.fill(); }
    piText(g, w, 0, 30, 340, 108, i === 2 ? c.red : c.ink, piBig(w));
  }));
  const y = n > 2 ? 1300 : n ? 1150 : 900;
  piLine2(g, t, say.big, say.k, 1, say, y, 920, 240, c.red, piBig(say.big));
  piStroke(g, piLine(250, 830, y + 180, 1), (a - 1.4) / 0.5, c.ink, 9);
}
/* dots joined like a family tree around one red one, then the word on a red disc */
let piBallC = null;
function piBall() {
  if (piBallC) return piBallC; const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d"), gr = g.createRadialGradient(34, 30, 4, 48, 48, 48);
  gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.45, "#a9a6a2"); gr.addColorStop(1, "#3a3735"); g.fillStyle = gr; g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fill(); return (piBallC = c);
}
function piTree(g, a, t, say, c) {
  const grow = (a / 1.6) * 5, nodes = [{ x: 540, y: 960, d: 0 }];
  for (let i = 0, id = 1; i < nodes.length && nodes.length < 150; i++) {
    const p = nodes[i]; if (p.d > 4) continue;
    const kids = p.d ? 2 : 6, base = p.d ? Math.atan2(p.y - 960, p.x - 540) : -1.57;
    for (let k = 0; k < kids; k++, id++) { const ang = base + (p.d ? (k - 0.5) * 0.85 : (k * 6.283) / kids) + (rnd(id) - 0.5) * 0.45, len = 185 - p.d * 14; nodes.push({ x: p.x + Math.cos(ang) * len, y: p.y + Math.sin(ang) * len * 1.35, d: p.d + 1, p }); }
  }
  g.save(); g.translate(540, 960); const zoom = 1.25 - 0.22 * out(a / 3); g.scale(zoom, zoom); g.rotate(t * 0.025); g.translate(-540, -960);
  g.strokeStyle = "rgba(240,234,222,.32)"; g.lineWidth = 4;
  for (const n of nodes) { if (!n.p) continue; const q = clamp(grow - n.d + 1); if (q <= 0) continue; g.beginPath(); g.moveTo(n.p.x, n.p.y); g.lineTo(n.p.x + (n.x - n.p.x) * q, n.p.y + (n.y - n.p.y) * q); g.stroke(); }
  for (const n of nodes) { const r = back(clamp(grow - n.d)) * (30 - n.d * 2.5); if (r > 1) g.drawImage(piBall(), n.x - r, n.y - r, r * 2, r * 2); }
  g.restore();
  piDisc(g, 540, 960, 40, c.red, 1);
  const q = clamp((t - (say.at[say.k] ?? 0)) / 0.5);
  if (!S.capOff) piLine2(g, t, say.lead, 0, Math.max(1, say.k), say, 330, 900, 92, "#fff", piBold, "#000");
  piDisc(g, 540, 960, 340, c.red, q);
  if (q > 0) piLine2(g, t, say.big, say.k, 1, say, 960, 580, 200, "#fff", piBig(say.big));
  if (!S.capOff) piLine2(g, t, say.tail, say.k + 1, Math.max(1, say.all.length - say.k - 1), say, 1600, 900, 92, "#fff", piBold, "#000");
}
/* two rounded windows on colour blocks, the sentence split across them */
function piCards(g, a, t, say, c, pi) {
  const rtl = rtlOf(say.all.join(" ")), mid = Math.max(1, Math.ceil(say.all.length / 2));
  [[say.all.slice(0, mid), 0, 540, -1], [say.all.slice(mid), mid, 1270, 1]].forEach(([ws, from, y, side], i) => {
    if (!ws.length) return;
    const dir = side * (rtl ? -1 : 1), hot = from <= say.k && say.k < from + ws.length;
    piCard(g, a, i * 0.45, c, pi + i, 540 + dir * 235, y, 460, 590, side * 0.04);
    g.save(); g.translate(-dir * 270, 0); piLine2(g, t, ws.join(" "), from, ws.length, say, y, 440, 108, hot ? c.red : c.ink, piBold); g.restore();
  });
}
/* the clip in one large rounded window */
function piWindow(g, a, t, say, c, pi) {
  piStack(g, t, say, 420, { text: c.ink, key: c.red, big: 180 });
  piCard(g, a, 0.05, c, pi, 540, 1240, 820, 1000, pi % 2 ? 0.03 : -0.03);
  piStroke(g, piLoop(905, 760, 100, 82, pi), (a - 1) / 0.6, c.ink, 9);
}
const PI_ORDER = ["portrait", "window", "spot", "sheets", "ring", "flood", "cards", "tree"];
const PI_DARK = { spot: 1, ring: 1, tree: 1 };
const piKind = (say, pi) => (say.num ? "figure" : PI_ORDER[pi % PI_ORDER.length]);

/* the small print: a rule across the head of the page */
function piChrome(g, pi, c, light) {
  const ink = light ? "#f6f0e4" : c.ink;
  g.save(); g.fillStyle = ink; g.globalAlpha = 0.7; g.textBaseline = "middle"; g.font = piSans(34);
  g.textAlign = "right"; g.direction = "rtl"; g.fillText(S.tape1.trim() || T("دفتر ملاحظات", "Field notes"), 1010, 92);
  g.textAlign = "left"; g.direction = "ltr"; g.fillText(String(pi + 1).padStart(2, "0"), 70, 92);
  g.globalAlpha = 0.35; g.fillRect(70, 132, 940, 3); g.restore();
}
function piScene(g, t, P, pi, c) {
  const p = P[pi], len = Math.max(0.5, p.b - p.a), a = Math.max(0, t - p.a) * Math.max(1, 2.4 / len), say = piSays(P, pi), kind = piKind(say, pi);
  const dark = !!PI_DARK[kind], flood = kind === "flood";
  if (flood) { g.fillStyle = c.red; g.fillRect(0, 0, W, H); g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.35; g.drawImage(piSheet("#ffffff", false), 0, 0, W, H); g.restore(); }
  else g.drawImage(piSheet(dark ? c.ink : c.paper, dark), 0, 0, W, H);
  /* a slow push in keeps every page moving */
  g.save(); const z = 1 + 0.035 * clamp((t - p.a) / len); g.translate(540, 960); g.scale(z, z); g.translate(-540, -960);
  ({ window: piWindow, portrait: piPortrait, spot: piSpot, sheets: piSheets, ring: piRing, flood: piFlood, tree: piTree, cards: piCards, figure: piFigure })[kind](g, a, t, say, c, pi);
  g.restore();
  piChrome(g, pi, c, dark || flood);
}
/* the last moments: the call to follow, on a red page */
function piEnd(g, a, c) {
  g.save(); g.translate(540, 2900 - out(a / 0.6) * 1940); piScrap(g, 1300, 1980, 77, c.red, 0.45); g.restore();
  g.save(); g.globalAlpha = out((a - 0.45) / 0.4); piText(g, S.cta.trim(), 540, 900, 900, 170, "#fff8ee", piBig(S.cta)); g.restore();
  piStroke(g, piLine(200, 880, 1060, 4), (a - 0.8) / 0.5, "#fff8ee", 10);
}
/* page changes, four in turn: push up, a rounded colour panel sweeping across, push sideways, a zoom through the page */
const piA = document.createElement("canvas");
function piSmear(g, b, at, P, i, c, x, y, z, blur, alpha = 1) {
  const k = g.canvas.width / W, ky = g.canvas.height / H, h = piA.getContext("2d");
  h.setTransform(k, 0, 0, ky, 0, 0); h.clearRect(0, 0, W, H); piScene(h, at, P, i, c);
  g.save(); g.globalAlpha = alpha; if (blur > 1) g.filter = `blur(${blur * k}px)`; g.translate(540 + x, 960 + y); g.scale(z, z); g.drawImage(piA, -540, -960, W, H); g.restore();
}
function piTurn(g, t, P, pi, c, q) {
  const e = ez(q), smear = Math.sin(clamp(q) * Math.PI) * 26, kind = (pi - 1) % 4, was = P[pi].a - 0.001;
  if (piA.width !== g.canvas.width || piA.height !== g.canvas.height) { piA.width = g.canvas.width; piA.height = g.canvas.height; }
  if (kind === 0 || kind === 2) {
    const up = kind === 0;
    piSmear(g, piA, was, P, pi - 1, c, up ? 0 : -e * W, up ? -e * H : 0, 1, smear);
    piSmear(g, piA, t, P, pi, c, up ? 0 : (1 - e) * W, up ? (1 - e) * H : 0, 1, smear);
  } else if (kind === 1) {
    piScene(g, q < 0.5 ? was : t, P, q < 0.5 ? pi - 1 : pi, c);
    [[c.ink, 0], [c.red, 0.09]].forEach(([col, lag]) => {
      const u = ez((q - lag) / (1 - 0.09)), x = W + 60 - u * (2 * W + 520);
      g.save(); g.fillStyle = col; g.beginPath(); g.roundRect(x, -40, W + 340, H + 80, 160); g.fill(); g.restore();
    });
  } else {
    piSmear(g, piA, t, P, pi, c, 0, 0, 0.86 + 0.14 * e, smear * 0.6);
    piSmear(g, piA, was, P, pi - 1, c, 0, 0, 1 + 1.6 * e, smear, 1 - e);
  }
}
function paperPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const [paper, ink, red] = S.pals[S.tpl], c = { paper, ink, red }, wipe = (t - P[pi].a) / 0.45;
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  if (pi > 0 && wipe < 1) piTurn(g, t, P, pi, c, wipe); else piScene(g, t, P, pi, c);
  const end = S.cta.trim() ? t - ((S.dur || 20) - 2.4) : -1; if (end > 0) piEnd(g, end, c);
  if (S.logoOn && S.logo && S.logo.src !== LOGO_URL) { const f = Math.min(200 / S.logo.width, 76 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; g.drawImage(S.logo, 540 - lw / 2, 92 - lh / 2, lw, lh); }
  g.restore();
}
