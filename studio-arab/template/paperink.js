/* ---------- template "Paper & ink": three inks only (paper, black, red). Torn note sheets, a big italic serif keyword, a black-and-white cut-out of the speaker, hand-drawn strokes, a typewriter strip with the sentence. Every scene is drawn by code and follows the speech: one scene per sentence. Original design; no third-party footage, images or layouts. inject.py puts this file inside tpl.js. ---------- */
const PI_PAL = [["#efe7d8", "#161211", "#c3243d"], ["#eef0ea", "#10161c", "#1f4fd1"], ["#f4ead2", "#1a1710", "#d85a12"], ["#e9ece4", "#0f1a15", "#14805a"]];
const PI_SAMPLE = {
  ar: [["ثلاث عادات صغيرة تغيّر يومك", "عادات"], ["ابدأ الصباح بلا هاتف", "الصباح"], ["ركّز على مهمة واحدة", "واحدة"], ["اكتب فكرة قبل النوم", "اكتب"], ["خلال 30 يوماً سترى الفرق", "الفرق"]],
  en: [["Three small habits change your day", "habits"], ["Start the morning without a phone", "morning"], ["Give one task your attention", "one"], ["Write one idea before bed", "write"], ["In 30 days you will see it", "see"]],
};
let piFontP = null;
/* three.js for the objects (elements.js draws with window.THREE) */
let piThree = null;
function piKit() { return (piThree ||= (window.THREE ? Promise.resolve() : import("https://cdn.jsdelivr.net/npm/three@0.187.0/+esm").then((m) => { window.THREE = m; })).catch((e) => { piThree = null; console.warn("paper and ink objects", e); })); }
function piFonts() {
  const face = (name, pkg, file, range, style = "normal") => new FontFace(name, `url(https://cdn.jsdelivr.net/npm/@fontsource/${pkg}@5/files/${pkg}-${file}.woff2)`, { style, unicodeRange: range }).load().then((f) => document.fonts.add(f));
  const AR = "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF", LA = "U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122";
  return (piFontP ||= Promise.all([fonts(), piKit(),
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

/* one scene per sentence; very short ones share a scene, long ones are told in several so the picture never stands still */
const piMade = new WeakMap();
function piPieces() {
  const list = [];
  for (const s of S.segs) {
    const ws = words(s), st = wordStarts(s), n = Math.min(Math.floor(ws.length / 3), Math.max(1, Math.round((s.end - s.start) / 2.8)));
    if (n < 2) { list.push(s); continue; }
    const per = Math.ceil(ws.length / n);
    for (let i = 0; i < ws.length; i += per) {
      const part = ws.slice(i, i + per), text = part.join(" "), has = s.kw && norm(text).includes(norm(s.kw));
      list.push({ start: i ? st[i] : s.start, end: i + per < ws.length ? st[i + per] : s.end, text, kw: has ? s.kw : "", wt: st.slice(i, i + per), els: s.els && (i ? s.els.slice(1) : s.els.slice(0, 1)) });
    }
  }
  return list;
}
function piPages() {
  const d = S.dur || 20;
  if (!S.segs.length) { const n = Math.max(1, Math.min(60, Math.round(d / 3.2))); return Array.from({ length: n }, (_, i) => ({ a: (i * d) / n, b: ((i + 1) * d) / n })); }
  const id = d + "|" + S.segs.map((s) => s.start + s.text + (s.kw || "")).join("|"), had = piMade.get(S.segs); if (had && had.id === id) return had.p;
  const p = [];
  for (const s of piPieces()) { const last = p[p.length - 1]; if (last && s.start - last.a < 1.8) last.segs.push(s); else p.push({ a: s.start, segs: [s] }); }
  p[0].a = 0; p.forEach((q, i) => (q.b = i + 1 < p.length ? p[i + 1].a : d));
  piMade.set(S.segs, { id, p }); return p;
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
  const say = { segs, all, at, k, big, lead, tail, num, from: p.a }; say.els = piEls(say); return say;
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
    /* a word not said yet sits faintly in its place: no hole in the layout, and nothing that looks out of focus */
    g.save(); g.globalAlpha *= 0.14 + 0.86 * q;
    if (glow && q > 0) { g.shadowColor = glow; g.shadowBlur = (34 * g.canvas.width) / W; }
    g.fillStyle = color; g.fillText(w, x, y + (1 - q) * 18); g.restore();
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
  g.fillStyle = col; g.fillText(say.big, 540 + (a - 1.5) * 26, y); g.restore();
}

/* ---- the speaker ---- */
/* a finer cut-out than the shared one: the model that tells hair, skin and clothes apart, then the soft mask is snapped onto the edges of the picture itself (a guided filter), so hands and hair keep a clean line */
let piSeg = null, piSegP = null;
function piModel() {
  return (piSegP ||= (async () => {
    const at = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/", V = await import(at + "vision_bundle.mjs"), files = await V.FilesetResolver.forVisionTasks(at + "wasm");
    const make = (delegate) => V.ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite", delegate }, runningMode: "IMAGE", outputConfidenceMasks: true, outputCategoryMask: false });
    try { piSeg = await make("GPU"); } catch { piSeg = await make("CPU"); }
  })().catch((e) => { piSegP = null; console.warn("paper and ink cut-out", e); }));
}
/* the average of the square around every pixel, in two running passes */
function piBox(src, w, h, r) {
  const tmp = new Float32Array(w * h), out_ = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const o = y * w; let sum = 0, n = 0; for (let x = 0; x < r && x < w; x++) { sum += src[o + x]; n++; } for (let x = 0; x < w; x++) { if (x + r < w) { sum += src[o + x + r]; n++; } if (x - r - 1 >= 0) { sum -= src[o + x - r - 1]; n--; } tmp[o + x] = sum / n; } }
  for (let x = 0; x < w; x++) { let sum = 0, n = 0; for (let y = 0; y < r && y < h; y++) { sum += tmp[y * w + x]; n++; } for (let y = 0; y < h; y++) { if (y + r < h) { sum += tmp[(y + r) * w + x]; n++; } if (y - r - 1 >= 0) { sum -= tmp[(y - r - 1) * w + x]; n--; } out_[y * w + x] = sum / n; } }
  return out_;
}
function piRefine(I, p, w, h, r, eps) {
  const n = w * h, Ip = new Float32Array(n), II = new Float32Array(n);
  for (let i = 0; i < n; i++) { Ip[i] = I[i] * p[i]; II[i] = I[i] * I[i]; }
  const mI = piBox(I, w, h, r), mp = piBox(p, w, h, r), mIp = piBox(Ip, w, h, r), mII = piBox(II, w, h, r), A = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0; i < n; i++) { A[i] = (mIp[i] - mI[i] * mp[i]) / (mII[i] - mI[i] * mI[i] + eps); B[i] = mp[i] - A[i] * mI[i]; }
  const mA = piBox(A, w, h, r), mB = piBox(B, w, h, r), q = new Float32Array(n);
  for (let i = 0; i < n; i++) q[i] = mA[i] * I[i] + mB[i];
  return q;
}
const piCuts = new WeakMap();
function piCut(m) {
  if (m.wg) return null;
  if (otSeeThrough(m)) return m.el;
  if (!mtOff) return reCut(m);
  if (!piSeg) return reCut(m);
  const at = m.video ? Math.round(m.el.currentTime * 30) : 0, had = piCuts.get(m);
  if (had && had.at === at) return had.el;
  const mw = m.el.videoWidth || m.el.width, mh = m.el.videoHeight || m.el.height, k = Math.min(1, 1280 / Math.max(mw, mh)), w = Math.max(2, Math.round(mw * k)), h = Math.max(2, Math.round(mh * k));
  const f = Math.min(1, 640 / Math.max(w, h)), sw = Math.max(2, Math.round(w * f)), sh = Math.max(2, Math.round(h * f));
  const c = had?.c || document.createElement("canvas"), small = had?.small || document.createElement("canvas"), mask = had?.mask || document.createElement("canvas");
  let el = null, p = null;
  try {
    small.width = sw; small.height = sh; const sx = small.getContext("2d", { willReadFrequently: true }); sx.drawImage(m.el, 0, 0, sw, sh);
    const res = piSeg.segment(small), bg = res.confidenceMasks[0], a = bg.getAsFloat32Array(), bw = bg.width, bh = bg.height;
    p = new Float32Array(sw * sh); let found = 0;
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const v = 1 - a[Math.floor((y * bh) / sh) * bw + Math.floor((x * bw) / sw)]; p[y * sw + x] = v; if (v > 0.5) found++; }
    res.close?.();
    /* calm the shimmer from frame to frame, but never smear a hand that moved */
    if (had?.p?.length === p.length && Math.abs(at - had.at) <= 2) for (let i = 0; i < p.length; i++) if (Math.abs(p[i] - had.p[i]) < 0.25) p[i] = p[i] * 0.65 + had.p[i] * 0.35;
    if (found > p.length * 0.02) {
      const px = sx.getImageData(0, 0, sw, sh).data, I = new Float32Array(sw * sh);
      for (let i = 0; i < I.length; i++) I[i] = (px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114) / 255;
      const q = piRefine(I, p, sw, sh, Math.max(3, Math.round(sw / 60)), 0.0006), img = new ImageData(sw, sh);
      /* where the camera frame itself cuts through the person, fade out instead of ending in a straight edge */
      const fade = Math.max(2, sw * 0.09), foot = Math.max(2, sh * 0.04);
      for (let i = 0; i < q.length; i++) { const px_ = i % sw, py = (i / sw) | 0; img.data[i * 4 + 3] = 255 * ez((q[i] - 0.4) / 0.3) * ez(p[i] / 0.2) * ez(Math.min(px_, sw - 1 - px_) / fade) * ez(py / foot); }
      mask.width = sw; mask.height = sh; mask.getContext("2d").putImageData(img, 0, 0);
      c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(m.el, 0, 0, w, h); x.globalCompositeOperation = "destination-in"; x.imageSmoothingQuality = "high"; x.drawImage(mask, 0, 0, w, h); el = c;
    }
  } catch (e) { console.warn("paper and ink cut-out", e); }
  /* a clip that was cut out stays cut out when the person steps out of a frame */
  if (!el && m.video && had?.ever) { c.width = w; c.height = h; el = c; }
  piCuts.set(m, { at, el, c, small, mask, p, ever: had?.ever || !!el }); return el;
}
const piMedia = (pi) => { const src = sources(), m = src[pi % src.length], key = "p" + (pi % 4); return { m, key, use: S.slots[S.tpl + ":" + key] || m }; };
const piCanCut = (pi) => { const { use } = piMedia(pi); return S.reCutOff !== true && !!use && !!piCut(use); };
/* how much lower the person has to stand so the head stays under the words; measured once per picture so a clip does not jump */
function piRoom(use, key, top) {
  const box = mtEntries.get(use)?.done?.box; if (box && use.headAt == null) use.headAt = box[1];
  if (use.headAt == null || S.pan[S.tpl + ":" + key]) return 0;
  const { mh, sh } = view(use, W, H, 1, 1), head = 230 + ((use.headAt * mh - (mh - sh) * 0.5) / sh) * H;
  return Math.max(0, Math.min(620, top + 150 - head));
}
/* black and white, the background taken away, standing on the bottom of the box */
function piPerson(g, a, pi, top) {
  const { m, key, use } = piMedia(pi), q = out((a - 0.05) / 0.6), z = 1 + 0.008 * Math.min(a, 6);
  g.save(); g.globalAlpha *= clamp(q * 2); const room = piRoom(use, key, top); g.translate(0, 230 + room + (1 - q) * 320);
  g.beginPath(); g.rect(0, top - 230 - room, W, H - top + 230 + room); g.clip(); g.filter = "grayscale(1) contrast(1.14) brightness(1.05)";
  g.translate(540, H); g.scale(z, z); g.translate(-540, -H);
  reCutting = "pi"; slot(g, key, m, 0, 0, W, H, [1, 0.5, 0.5], 1); reCutting = false;
  g.restore();
}
/* black and white inside a rounded window */
function piFrame(g, a, pi, x, y, w, h, r, push = 1.04) {
  const { m, key, use } = piMedia(pi);
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = "#6f6c68"; g.fill(); g.clip();
  if (use) {
    /* never cut the top of the head off: the window looks higher when the head sits high in the picture */
    const zoom = push + 0.015 * Math.min(a, 6); let fy = 0.3;
    if (use.headAt != null) { const { mh, sh } = view(use, w, h, zoom, 1); if (mh - sh > 1) fy = Math.max(0, Math.min(0.3, ((use.headAt - 0.035) * mh) / (mh - sh))); }
    g.filter = "grayscale(1) contrast(1.12)"; slot(g, key, m, x, y, w, h, [zoom, 0.5, fy], 1);
  }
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
function piDisc(g, x, y, r, col, q) { if (q <= 0) return; g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y, Math.max(0, r * back(q)), 0, 7); g.fill(); g.restore(); }

/* ---------- things that picture what is being said: the studio's own 3D objects (elements.js) ---------- */
/* words about ideas rather than things, so that a sentence with nothing to hold still gets a picture */
const PI_IDEA = [
  [/صبر|وقت|ساعه|دقيقه|زمن|انتظر|patien|time|wait|hour|minute/, "clock"], [/سنه|سنين|يوم|ايام|عمر|اسبوع|شهر|تاريخ|year|day|week|month|age/, "calendar"],
  [/جهد|اجتهد|نجتهد|جاهد|نجاهد|تحمل|نتحمل|تعب|قوه|تمرين|effort|hard|strong|train|discipline/, "dumbbell"], [/نجاح|ننجح|فوز|انجاز|افضل|احسن|success|win|best|better|achiev/, "trophy"],
  [/فكره|افكار|افهم|فهم|عقل|تفكير|يحسب|idea|think|mind|understand|smart/, "lightbulb"], [/علم|تعلم|قراءه|كتاب|درس|learn|read|study|book|lesson|knowledge/, "book"], [/اكتب|كتابه|خطه|write|plan|note/, "pen"],
  [/الله|ربي|ربنا|صلاه|دعاء|مسجد|قران|god|allah|pray|faith/, "mosque"], [/حب|قلب|مشاعر|علاقه|علاقات|love|heart|feel|relation/, "heart"],
  [/فلوس|مال|ريال|دولار|سعر|ربح|غني|money|price|profit|pay|rich/, "coins"], [/شغل|عمل|مشروع|وظيفه|شركه|work|job|project|business|company/, "laptop"],
  [/قال|قلت|كلام|سالف|حديث|صوت|say|said|talk|speak|voice|story/, "mic"], [/سال|سؤال|ليش|لماذا|كيف|وشلون|شلون|ask|question|why|how/, "question"],
  [/نوم|تعبان|راحه|sleep|rest|tired/, "zzz"], [/صح|اكيد|طبعا|موافق|yes|right|sure|true/, "check"], [/خطا|غلط|ممنوع|wrong|never|stop|mistake/, "cross"],
  [/مهم|اهم|مميز|رائع|important|great|amazing|special/, "star"], [/حماس|نار|بسرعه|سريع|fast|fire|hot|energy|passion/, "fire"], [/بيت|اهل|عائله|اسره|جيل|اجيال|home|family|generation/, "house"],
  [/فيديو|تصوير|صور|مونتاج|video|photo|camera|edit/, "camera"], [/جوال|تلفون|هاتف|phone|mobile/, "phone"], [/ناس|مجتمع|العالم|people|world|social/, "shop"],
];
const piNorm = (s) => String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();
/* up to four objects for a scene, each with the word that brings it in: the AI's own choice first, then the words the studio knows, then the ideas list */
/* no 3D stickers over real footage: outlined cartoon objects do not belong on it. Pictures come from B-roll instead. */
const piEls = () => [];
/* one object: pops in as its word is said, turns into view and floats */
function piEl(g, t, say, el, x, y, size, tilt = 0) {
  if (!window.THREE || !window.SAEL || !el) return;
  const born = Math.min(say.at[el.word] ?? say.from, say.from + 0.9) - 0.1, age = t - born; if (age <= 0) return;
  const k = back(clamp(age / 0.45)), u = g.canvas.width / W;
  g.save(); g.translate(x, y + Math.sin(age * 2.6 + x) * size * 0.025); g.rotate(tilt + Math.sin(age * 1.8 + y) * 0.04); g.scale(k, k); g.globalAlpha *= clamp(age / 0.15);
  g.shadowColor = "rgba(30,15,5,.4)"; g.shadowBlur = 36 * u; g.shadowOffsetY = 22 * u;
  g.drawImage(SAEL.render3d(el.id, age, tilt), -size / 2, -size / 2, size, size);
  g.restore();
}
/* short burst of pen lines around a thing as it lands */
function piSpark(g, x, y, r, q, col) {
  if (q <= 0 || q >= 1) return; g.save(); g.strokeStyle = col; g.lineWidth = 9; g.lineCap = "round"; g.globalAlpha *= 1 - q;
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3; g.beginPath(); g.moveTo(x + Math.cos(a) * (r + q * 90), y + Math.sin(a) * (r + q * 90)); g.lineTo(x + Math.cos(a) * (r + 45 + q * 120), y + Math.sin(a) * (r + 45 + q * 120)); g.stroke(); }
  g.restore();
}
/* a rounded tile that carries one object and its word */
function piTile(g, t, say, c, el, a, at, x, y, w, h, hot) {
  const q = clamp((a - at) / 0.55); if (q <= 0) return;
  g.save(); g.translate(x, y + (1 - out(q)) * 260); g.rotate((rnd(at * 9 + x) - 0.5) * 0.09); g.scale(0.85 + 0.15 * back(q), 0.85 + 0.15 * back(q)); g.globalAlpha *= clamp(q * 2.5);
  g.save(); g.shadowColor = "rgba(30,15,5,.3)"; g.shadowBlur = 36; g.shadowOffsetY = 18; g.fillStyle = hot ? c.red : "#fbf8f1"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 54); g.fill(); g.restore();
  piEl(g, t, say, el, 0, -h * 0.1, Math.min(w, h) * 0.86);
  if (!S.capOff) piText(g, say.all[el.word], 0, h / 2 - 58, w - 50, 66, hot ? "#fff" : c.ink, piBold);
  g.restore();
}

/* ---------- scenes: a is the time inside the scene, t the time of the clip ---------- */
/* the shape behind the speaker is different every time */
function piBackdrop(g, a, t, c, kind) {
  const q = out(a / 0.55); g.save(); g.fillStyle = c.red;
  if (kind === 0) { g.beginPath(); g.roundRect(150, 1920 - q * 1180, 780, 1400, [390, 390, 0, 0]); g.fill(); g.strokeStyle = c.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(100, 1970 - q * 1280, 880, 1400, [440, 440, 0, 0]); g.stroke(); }
  else if (kind === 1) { g.translate(540, 1420); g.rotate(-0.12); g.beginPath(); g.roundRect(-700, -420 * q, 1400, 840 * q, 60); g.fill(); g.fillStyle = c.ink; for (let i = 0; i < 3; i++) g.fillRect(-700 + (1 - q) * 900 * (i + 1), 450 * q + i * 46, 1400, 18); }
  else if (kind === 2) { g.translate(540, 1500); g.rotate(t * 0.12); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(1100 * q, -105); g.lineTo(1100 * q, 105); g.fill(); } }
  else { piDisc(g, 540, 1330, 440, c.red, a / 0.5); }
  g.restore();
}
/* paper page, the speaker cut out, the things they mention beside the head */
function piPortrait(g, a, t, say, c, pi) {
  piBackdrop(g, a, t, c, pi % 4);
  piStack(g, t, say, 450, { text: c.ink, key: pi % 2 ? c.red : c.ink, big: 190 });
  if (piCanCut(pi)) piPerson(g, a, pi, 560);
  else piCard(g, a, 0.05, c, pi, 540, 1330, 760, 900, 0.025);
  say.els.slice(0, 2).forEach((el, i) => piEl(g, t, say, el, i ? 180 : 900, i ? 1130 : 920, 340, i ? -0.18 : 0.18));
}
/* one thing very large in the middle of the page */
function piHero(g, a, t, say, c, pi) {
  const el = say.els[0];
  g.save(); g.translate(540, 1150); g.rotate(-0.06 + 0.02 * Math.sin(t)); const q = out(a / 0.6); g.fillStyle = c.red; g.beginPath(); g.roundRect(-390 * q, -390 * q, 780 * q, 780 * q, 110); g.fill(); g.rotate(0.16); g.strokeStyle = c.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(-420 * q, -420 * q, 840 * q, 840 * q, 130); g.stroke(); g.restore();
  piStack(g, t, say, 420, { text: c.ink, key: c.ink, big: 190 });
  piEl(g, t, say, el, 540, 1160, 900);
  piSpark(g, 540, 1150, 420, (t - (say.at[el.word] ?? say.from)) / 0.6, c.ink);
  say.els.slice(1, 3).forEach((e, i) => piEl(g, t, say, e, i ? 190 : 890, 1640, 330, i ? -0.2 : 0.2));
}
/* a dark room, one light from above, the thing turning in it */
function piSpot(g, a, t, say, c) {
  g.save(); g.globalAlpha = out(a / 0.6) * (0.92 + 0.08 * Math.sin(t * 7));
  const beam = g.createLinearGradient(0, 0, 0, 1700); beam.addColorStop(0, "rgba(255,248,235,.42)"); beam.addColorStop(1, "rgba(255,248,235,0)");
  g.fillStyle = beam; for (const [w0, w1] of [[60, 480], [26, 280]]) { g.beginPath(); g.moveTo(540 - w0, -20); g.lineTo(540 + w0, -20); g.lineTo(540 + w1, 1700); g.lineTo(540 - w1, 1700); g.fill(); }
  g.translate(540, 1660); g.scale(1, 0.3); ptGlow(g, 0, 0, 560, c.red, 0.85); g.restore();
  for (let i = 0; i < 46; i++) { const y = (rnd(i) * 1500 + t * (14 + 22 * rnd(i + 3))) % 1500, x = 540 + (rnd(i + 9) - 0.5) * (120 + y * 0.45); g.fillStyle = `rgba(255,248,235,${0.12 + 0.35 * rnd(i + 5)})`; g.beginPath(); g.arc(x, y, 1.5 + 3 * rnd(i + 7), 0, 7); g.fill(); }
  piStack(g, t, say, 560, { text: "#f6f0e4", key: "#ffffff", glow: "rgba(255,246,225,.7)", big: 220 });
  piEl(g, t, say, say.els[0], 540, 1310, 820);
  say.els.slice(1, 3).forEach((e, i) => piEl(g, t, say, e, i ? 200 : 880, 1650, 290, i ? -0.2 : 0.2));
}
/* several things, each on its own tile */
function piGrid(g, a, t, say, c, pi) {
  const els = say.els, n = els.length;
  piStack(g, t, say, 420, { text: c.ink, key: c.red, big: 180 });
  const spots = n === 2 ? [[300, 1230, 440, 620], [780, 1330, 440, 620]] : n === 3 ? [[300, 1070, 440, 500], [780, 1150, 440, 500], [540, 1620, 620, 480]] : [[300, 1070, 440, 500], [780, 1150, 440, 500], [300, 1600, 440, 500], [780, 1680, 440, 500]];
  const rtl = rtlOf(say.all.join(" "));
  els.forEach((el, i) => { const [x, y, w, h] = spots[i]; piTile(g, t, say, c, el, a, 0.1 + i * 0.3, rtl ? W - x : x, y, w, h, i === pi % n); });
}
/* rows: a thing and the words that go with it, joined by a pen line */
function piList(g, a, t, say, c) {
  const els = say.els.slice(0, 3), n = els.length, rtl = rtlOf(say.all.join(" ")), ys = els.map((_, i) => 760 + i * 440 + (3 - n) * 180);
  piStack(g, t, say, 360, { text: c.ink, key: c.red, big: 170 });
  const cut = els.map((e, i) => (i ? e.word : 0));
  els.forEach((el, i) => {
    const side = (i % 2 ? -1 : 1) * (rtl ? 1 : -1), y = ys[i], x = 540 + side * 270, q = out((a - i * 0.35) / 0.5); if (q <= 0) return;
    if (i) piStroke(g, Array.from({ length: 24 }, (_, k) => { const u = k / 23, x0 = 540 - side * 270, y0 = ys[i - 1] + 150; return [x0 + (x - x0) * u, y0 + (y - 170 - y0) * u + Math.sin(u * 3.14) * 70]; }), (a - i * 0.35 + 0.1) / 0.4, c.ink, 7);
    g.save(); g.translate(x, y); g.rotate(side * 0.05); g.scale(back(clamp(q)), back(clamp(q))); g.fillStyle = i % 2 ? c.ink : c.red; g.beginPath(); g.roundRect(-165, -165, 330, 330, 70); g.fill(); g.restore();
    piEl(g, t, say, el, x, y, 390, side * 0.1);
    if (!S.capOff) { const from = cut[i], to = i + 1 < n ? cut[i + 1] : say.all.length, text = say.all.slice(from, Math.max(from + 1, to)).slice(0, 4).join(" "); g.save(); g.translate(-side * 210, 0); piLine2(g, t, text, from, Math.max(1, to - from), say, y, 500, 92, c.ink, piBold); g.restore(); }
  });
}
/* the clip fills the head of the page with a round foot; the words and the things sit below */
function piSplit(g, a, t, say, c, pi) {
  const q = out(a / 0.6), h = 1060 * (0.6 + 0.4 * q);
  g.save(); g.fillStyle = c.red; g.beginPath(); g.roundRect(0, -100, W, h + 150, [0, 0, 120, 120]); g.fill(); g.restore();
  g.save(); g.beginPath(); g.roundRect(0, -100, W, h + 100, [0, 0, 120, 120]); g.clip(); piFrame(g, a, pi, 0, 0, W, 1060, 0, 1.03); g.restore();
  piStack(g, t, say, 1420, { text: c.ink, key: c.red, big: 180 });
  say.els.slice(0, 2).forEach((el, i) => piEl(g, t, say, el, i ? 170 : 910, i ? 940 : 1080, 340, i ? -0.18 : 0.18));
}
/* the clip in one large rounded window */
function piWindow(g, a, t, say, c, pi) {
  piStack(g, t, say, 420, { text: c.ink, key: c.red, big: 180 });
  piCard(g, a, 0.05, c, pi, 540, 1240, 800, 990, pi % 2 ? 0.03 : -0.03);
  say.els.slice(0, 2).forEach((el, i) => piEl(g, t, say, el, i ? 170 : 910, i ? 1660 : 790, 350, i ? -0.18 : 0.18));
  if (!say.els.length) piStroke(g, piLoop(905, 760, 100, 82, pi), (a - 1) / 0.6, c.ink, 9);
}
/* the sentence as messages, one after another */
function piChat(g, a, t, say, c) {
  const n = Math.min(3, Math.max(2, Math.ceil(say.all.length / 3))), per = Math.ceil(say.all.length / n), rtl = rtlOf(say.all.join(" "));
  for (let i = 0; i < n; i++) {
    const ws = say.all.slice(i * per, (i + 1) * per); if (!ws.length) continue;
    const born = say.at[i * per] ?? say.from, q = clamp((t - born + 0.15) / 0.4); if (q <= 0) continue;
    const side = (i % 2 ? 1 : -1) * (rtl ? -1 : 1), y = 520 + i * 330, x = 540 + side * 90, mine = i % 2;
    g.save(); g.translate(x, y); g.scale(back(q), back(q)); g.globalAlpha *= clamp(q * 2);
    g.shadowColor = "rgba(30,15,5,.28)"; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = mine ? c.red : "#fbf8f1"; g.beginPath(); g.roundRect(-400, -115, 800, 230, 90); g.fill(); g.beginPath(); g.moveTo(side * 300, 80); g.lineTo(side * 420, 170); g.lineTo(side * 200, 110); g.fill(); g.shadowColor = "transparent";
    piText(g, S.capOff ? say.big : ws.join(" "), 0, 0, 700, 100, mine ? "#fff" : c.ink, piBold); g.restore();
  }
  say.els.slice(0, 3).forEach((el, i) => piEl(g, t, say, el, [300, 790, 540][i], [1570, 1630, 1350][i], i ? 400 : 520, i % 2 ? 0.15 : -0.15));
}
/* torn note sheets carry the words around the key word */
function piSheets(g, a, t, say, c) {
  const items = (S.capOff ? [] : say.all.filter((w, i) => i !== say.k && w.length > 2)).slice(0, 3), n = items.length, rtl = rtlOf(say.all.join(" "));
  const spots = [[[540, 610]], [[320, 560], [760, 640]], [[300, 500], [780, 530], [540, 850]]][n - 1] || [];
  items.forEach((w, i) => piDrop(g, a, 0.1 + i * 0.28, rtl ? W - spots[i][0] : spots[i][0], spots[i][1], [-0.06, 0.05, -0.025][i], () => {
    piScrap(g, 400, 340, 3 + i, "#fbf8f1", 0.3);
    g.fillStyle = i === 2 ? c.red : c.ink; g.fillRect(-200, -176, 400, 66);
    g.fillStyle = c.paper; for (const x of [-105, 105]) { g.beginPath(); g.arc(x, -143, 11, 0, 7); g.fill(); }
    piText(g, w, 0, 30, 340, 108, i === 2 ? c.red : c.ink, piBig(w));
  }));
  const y = n > 2 ? 1200 : n ? 1080 : 800;
  piLine2(g, t, say.big, say.k, 1, say, y, 920, 230, c.red, piBig(say.big));
  piStroke(g, piLine(250, 830, y + 170, 1), (a - 1.1) / 0.5, c.ink, 9);
  say.els.slice(0, 2).forEach((el, i) => piEl(g, t, say, el, say.els.length > 1 ? (i ? 300 : 780) : 540, 1590, say.els.length > 1 ? 450 : 620, i ? -0.15 : 0.12));
}
/* a red page, the speaker in front of the giant word */
function piFlood(g, a, t, say, c, pi) {
  piGhost(g, a, say, 1150, "#ffffff", 0.2);
  piStack(g, t, say, 450, { text: "#fff6ea", key: "#ffffff", big: 220 });
  if (piCanCut(pi)) piPerson(g, a, pi, 560); else piCard(g, a, 0.05, c, pi, 540, 1330, 760, 900, -0.025);
  say.els.slice(0, 2).forEach((el, i) => piEl(g, t, say, el, i ? 180 : 900, i ? 1130 : 920, 340, i ? -0.18 : 0.18));
}
/* one figure (or a pair side by side, shown as a range); what is said before it stands above, what follows below */
function piNumbers(say) {
  const at = say.all.map((w, i) => (/^[0-9٠-٩]+%?$/.test(w) ? i : -1)).filter((i) => i >= 0);
  return at.length === 1 || (at.length === 2 && at[1] - at[0] === 1) ? at : null;
}
function piFigure(g, a, t, say, c) {
  const at = piNumbers(say), first = at[0], last = at[at.length - 1], nums = at.map((i) => say.all[i]);
  const ascii = nums[0].replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)), end = parseInt(ascii, 10);
  let now = String(Math.round(end * out((a - 0.15) / 0.9))); now = now === String(end) ? nums[0] : now + (ascii.endsWith("%") ? "%" : "");
  if (nums.length > 1) now = `${nums[0]} – ${nums[1]}`;
  const q = back(clamp(a / 0.6));
  g.save(); g.translate(540, 980); g.rotate(-0.04); g.scale(q, q);
  g.save(); g.shadowColor = "rgba(30,15,5,.3)"; g.shadowBlur = 40; g.shadowOffsetY = 20; g.fillStyle = c.red; g.beginPath(); g.roundRect(-430, -310, 860, 620, 110); g.fill(); g.restore();
  g.font = piBold(360); const w = g.measureText(now).width; if (w > 740) g.font = piBold((360 * 740) / w); g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "ltr"; g.fillStyle = "#fff"; g.fillText(now, 0, 14); g.restore();
  piStroke(g, piLoop(540, 980, 495, 355, 2), (a - 0.7) / 0.8, c.ink, 9);
  say.els.slice(0, 2).forEach((el, i) => piEl(g, t, say, el, say.els.length > 1 ? (i ? 270 : 810) : 540, 1690, say.els.length > 1 ? 330 : 390, i ? -0.15 : 0.12));
  if (S.capOff) return;
  const before = say.all.slice(0, first).join(" "), after = say.all.slice(last + 1).join(" ");
  piLine2(g, t, before, 0, Math.max(1, first), say, 380, 920, 100, c.ink, piBold);
  piLine2(g, t, after, last + 1, Math.max(1, say.all.length - last - 1), say, say.els.length ? 1450 : 1550, 920, 110, c.ink, piBold);
}

/* ---------- story scenes: things drawn by code that act out the words ---------- */
const PI_TAU = Math.PI * 2;
/* a white paper dove; its wings beat */
function piDove(g, x, y, s, t, seed, col = "#f8f4ea", tilt = -0.12) {
  const f = Math.sin(t * 9 + seed * 7);
  g.save(); g.translate(x, y); g.rotate(tilt + Math.sin(t * 2 + seed) * 0.08); g.scale(s, s); g.fillStyle = col;
  g.shadowColor = "rgba(20,10,0,.25)"; g.shadowBlur = 18; g.shadowOffsetY = 10;
  const wing = (k, far) => { g.save(); g.globalAlpha *= far ? 0.72 : 1; g.translate(far ? 14 : -6, -6); g.scale(1, k); g.beginPath(); g.moveTo(-34, 4); g.quadraticCurveTo(-30, -62, 30, -112); g.quadraticCurveTo(20, -78, 46, -84); g.quadraticCurveTo(30, -56, 50, -54); g.quadraticCurveTo(34, -28, 36, 2); g.closePath(); g.fill(); g.restore(); };
  wing(f * 0.9 + 0.15, true);
  g.beginPath(); g.moveTo(-104, -14); g.quadraticCurveTo(-78, -40, -58, -20); g.quadraticCurveTo(-20, -18, 30, -4); g.lineTo(108, -30); g.lineTo(94, -2); g.lineTo(112, 16); g.lineTo(46, 22); g.quadraticCurveTo(-26, 46, -66, 6); g.quadraticCurveTo(-84, -4, -104, -14); g.fill();
  wing(f, false); g.restore();
}
/* a flock crossing the page */
function piFlock(g, t, a, n, y, spread, dir = -1, size = 1) {
  for (let i = 0; i < n; i++) {
    const u = a * (0.16 + 0.05 * rnd(i + 2)) + rnd(i + 11) * 0.55 - 0.18, x = dir < 0 ? W + 200 - u * (W + 500) : -200 + u * (W + 500);
    g.save(); g.translate(x, y + (rnd(i + 5) - 0.5) * spread - u * 140); g.scale(-dir, 1); piDove(g, 0, 0, (0.55 + 0.75 * rnd(i + 8)) * size, t, i); g.restore();
  }
}
/* the ball: red, with its patches turning */
function piBall(g, x, y, r, c, spin) {
  if (r < 1) return;
  g.save(); g.translate(x, y);
  g.beginPath(); g.arc(0, 0, r, 0, PI_TAU); g.clip();
  g.fillStyle = c.red; g.fillRect(-r, -r, r * 2, r * 2);
  g.fillStyle = "rgba(20,8,8,.55)"; g.strokeStyle = "rgba(255,240,235,.4)"; g.lineWidth = Math.max(2, r * 0.025);
  const pent = (px, py, pr, rot) => { g.beginPath(); for (let k = 0; k < 5; k++) { const a = rot + (k * PI_TAU) / 5; g[k ? "lineTo" : "moveTo"](px + pr * Math.cos(a), py + pr * Math.sin(a)); } g.closePath(); };
  const turn = ((spin % 1) + 1) % 1;
  for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) {
    const lon = (i + turn) * 1.05, lat = j * 0.95 + (i % 2) * 0.45, z = Math.cos(lon) * Math.cos(lat); if (z <= 0.05) continue;
    const px = r * Math.sin(lon) * Math.cos(lat), py = r * Math.sin(lat);
    g.save(); g.translate(px, py); g.scale(0.35 + 0.65 * z, 0.35 + 0.65 * z); pent(0, 0, r * 0.25, i + j); g.fill(); g.stroke();
    for (let k = 0; k < 5; k++) { const a = i + j + (k * PI_TAU) / 5; g.beginPath(); g.moveTo(r * 0.25 * Math.cos(a), r * 0.25 * Math.sin(a)); g.lineTo(r * 0.55 * Math.cos(a), r * 0.55 * Math.sin(a)); g.stroke(); }
    g.restore();
  }
  const sh = g.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.05, 0, 0, r * 1.05);
  sh.addColorStop(0, "rgba(255,255,255,.55)"); sh.addColorStop(0.35, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(0,0,0,.62)");
  g.fillStyle = sh; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
}
/* one executive chair seen from the front, seat foot at 0,0 */
function piChair(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const gr = g.createLinearGradient(-90, -360, 90, 0); gr.addColorStop(0, "#4a4542"); gr.addColorStop(0.5, "#24201f"); gr.addColorStop(1, "#0d0b0b");
  g.fillStyle = gr; g.strokeStyle = "rgba(255,240,230,.18)"; g.lineWidth = 3;
  g.beginPath(); g.roundRect(-88, -360, 176, 250, 60); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-112, -128, 224, 62, 28); g.fill(); g.stroke();
  for (const d of [-1, 1]) { g.beginPath(); g.roundRect(d * 118 - 18, -190, 36, 104, 18); g.fill(); g.stroke(); }
  g.fillRect(-14, -68, 28, 62); g.beginPath(); g.ellipse(0, 0, 100, 20, 0, 0, PI_TAU); g.fill();
  g.restore();
}
/* words about ... ; the first match decides the scene */
const PI_STORY = [
  ["table", /اجتماع|نجتمع|يجتمع|قاده|القاده|قرار|نقرر|يقرر|فريق|طاوله|meet|leader|decide|decision|team|table/],
  ["globe", /سلام|عالم|العالم|دول|دوله|بلد|بلاد|مكان|كوكب|الارض|peace|world|country|countries|global|everywhere|earth/],
  ["kite", /اطفال|طفل|عيال|صغير|صغار|جيل|اجيال|فرح|سعاد|حياه|حلم|child|kid|generation|happy|joy|life|dream/],
  ["doodle", /بيت|بيوت|عائله|اسره|اهل|مدرسه|home|house|family|school/],
  ["chat", /رساله|رسائل|جوال|هاتف|تلفون|اتصل|وصلتوا|طمنوني|message|phone|call|text|chat/],
  ["ball", /كره|مباراه|لعب|رياض|هدف|اتمني|امنيه|ball|match|game|sport|goal|wish/],
];
const PI_NO = /حرب|وقف|اوقف|توقف|ممنوع|خطا|غلط|مشكله|war|stop|never|wrong|problem|fail/;
const piSaid = (say) => piNorm(say.all.join(" "));
/* a red line struck through the key word when the sentence says no to something */
function piStrike(g, t, say, y, size, col) {
  if (!PI_NO.test(piSaid(say))) return;
  const q = out((t - (say.at[say.k] ?? say.from) - 0.45) / 0.3); if (q <= 0) return;
  g.save(); g.strokeStyle = col; g.lineCap = "round"; g.lineWidth = size * 0.11; g.beginPath(); g.moveTo(170, y + size * 0.12); g.lineTo(170 + 740 * q, y + size * 0.12 - 70 * q); g.stroke(); g.restore();
}
/* the red sun behind the speaker, the sentence set like a magazine cover */
function piSun(g, a, t, say, c, pi) {
  const q = out(a / 0.7), r = Math.max(0, 450 * back(clamp(a / 0.7))) * (1 + 0.025 * Math.min(a, 6));
  piDisc(g, 540, 1180, r, c.red, 1);
  g.save(); g.strokeStyle = c.ink; g.globalAlpha = 0.45 * q; g.lineWidth = 4; g.beginPath(); g.arc(540, 1180, r + 46, -Math.PI / 2, -Math.PI / 2 + PI_TAU * q); g.stroke(); g.restore();
  piStack(g, t, say, 450, { text: c.ink, key: c.red, big: 220 });
  piStrike(g, t, say, 450, 220, c.ink);
  if (piCanCut(pi)) piPerson(g, a, pi, 640); else piRound(g, a, pi, 540, 1180, 400);
  piFlock(g, t, a, 4, 900, 500, -1, 0.7);
}
/* a wall of the key word running behind the speaker */
function piWall(g, a, t, say, c, pi) {
  g.fillStyle = c.ink; g.fillRect(-60, -60, W + 120, H + 120);
  ptGlow(g, 540, 1050, 900, c.red, 0.75 * out(a / 0.6));
  g.save(); g.direction = rtlOf(say.big) ? "rtl" : "ltr"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = piBold(290); g.fillStyle = c.red;
  const w = g.measureText(say.big).width + 90;
  for (let row = 0; row < 6; row++) {
    const dir = row % 2 ? 1 : -1, q = out((a - row * 0.07) / 0.6); if (q <= 0) continue;
    g.globalAlpha = (row % 2 ? 0.42 : 0.7) * q;
    const off = ((t * 70 * dir + row * 173) % w + w) % w;
    for (let x = -w + off; x < W + w; x += w) g.fillText(say.big, x, 230 + row * 320 + (1 - q) * 120);
  }
  g.restore();
  const person = piCanCut(pi);
  if (person) piPerson(g, a, pi, 420); else piCard(g, a, 0.05, c, pi, 540, 900, 720, 880, -0.025);
  const low = g.createLinearGradient(0, 1400, 0, H); low.addColorStop(0, "rgba(0,0,0,0)"); low.addColorStop(1, "rgba(0,0,0,.85)"); g.fillStyle = low; g.fillRect(-60, 1400, W + 120, H - 1340);
  piStack(g, t, say, 1610, { text: "#f8f4ea", key: "#ffffff", glow: "rgba(0,0,0,.6)", big: 200 });
}
/* a globe of dots turning, red places lit, doves leaving it */
function piGlobe(g, a, t, say, c) {
  const q = out(a / 0.8), R = 440 * (0.7 + 0.3 * back(clamp(a / 0.8))), cx = 540, cy = 1210, spin = t * 0.45;
  ptGlow(g, cx, cy, R * 1.55, c.red, 0.28 * q);
  g.save(); g.globalAlpha *= q; g.strokeStyle = "rgba(248,244,234,.28)"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R + 14, 0, PI_TAU); g.stroke();
  const tilt = -0.35, ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let la = -80; la <= 80; la += 5) {
    const lat = (la * Math.PI) / 180, n = Math.max(8, Math.round(72 * Math.cos(lat)));
    for (let i = 0; i < n; i++) {
      const base = (i / n) * PI_TAU, lon = base + spin, x = Math.cos(lat) * Math.sin(lon), y0 = -Math.sin(lat), z0 = Math.cos(lat) * Math.cos(lon), y = y0 * ct - z0 * st, z = y0 * st + z0 * ct; if (z < 0) continue;
      /* broad soft blobs stand in for land */
      const land = Math.sin(base * 2 + lat * 3.1) + Math.sin(base * 3.7 - lat * 2.3 + 1.7) + Math.sin(base * 1.3 + lat * 5.2 + 4) > 0.35;
      const hot = land && rnd(i * 7 + la * 13) > 0.94;
      g.globalAlpha = q * (land ? 0.35 + 0.65 * z : 0.1 + 0.12 * z);
      g.fillStyle = hot ? c.red : "#f8f4ea"; g.beginPath(); g.arc(cx + x * R, cy + y * R, (land ? 7 : 3.5) * (0.55 + 0.45 * z) * (hot ? 1.5 : 1), 0, PI_TAU); g.fill();
    }
  }
  g.restore();
  piStack(g, t, say, 450, { text: "#f8f4ea", key: "#ffffff", glow: "rgba(255,246,225,.55)", big: 220 });
  piStrike(g, t, say, 450, 220, c.red);
  piFlock(g, t, a, 9, 1420, 620, -1, 0.85);
}
/* a dark hall of empty chairs and one red ball rolling towards us */
function piHall(g, a, t, say, c) {
  g.fillStyle = "#0e0b0b"; g.fillRect(-60, -60, W + 120, H + 120);
  const beam = g.createLinearGradient(0, 700, 0, H); beam.addColorStop(0, "rgba(255,246,232,.75)"); beam.addColorStop(1, "rgba(255,246,232,.02)");
  g.fillStyle = beam; g.beginPath(); g.moveTo(490, 760); g.lineTo(590, 760); g.lineTo(940, H + 60); g.lineTo(140, H + 60); g.fill();
  ptGlow(g, 540, 780, 420, "#fff4e4", 0.4);
  for (let i = 0; i < 4; i++) {
    const k = out((a - 0.1 - (3 - i) * 0.09) / 0.6), s = 0.36 + i * i * 0.15 + i * 0.11, y = 900 + i * i * 82 + i * 90;
    g.save(); g.globalAlpha *= k; for (const d of [-1, 1]) piChair(g, 540 + d * (150 + i * 135 + i * i * 14 + (1 - k) * 260), y, s, d * -0.05); g.restore();
  }
  const roll = out(a / 2.2), r = 55 + 110 * roll, y = 1000 + 560 * roll;
  g.save(); g.globalAlpha = 0.3; g.translate(0, (y + r) * 2 - 8); g.scale(1, -1); piBall(g, 540, y, r, c, -a * 0.6); g.restore();
  g.save(); g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.ellipse(540, y + r, r * 0.9, r * 0.17, 0, 0, PI_TAU); g.fill(); g.restore();
  piBall(g, 540, y, r, c, (1 - roll) * 3);
  piStack(g, t, say, 470, { text: "#f8f4ea", key: "#ffffff", glow: "rgba(255,246,225,.7)", big: 220 });
  piStrike(g, t, say, 470, 220, c.red);
}
/* seen from above: the chairs gather round the ball */
function piTable(g, a, t, say, c) {
  g.fillStyle = "#0e0b0b"; g.fillRect(-60, -60, W + 120, H + 120);
  const cx = 540, cy = 1230, q = out(a / 0.9);
  ptGlow(g, cx, cy, 640, "#fff4e4", 0.75 * q);
  g.save(); g.translate(cx, cy); g.rotate((1 - q) * 0.9 + t * 0.09);
  for (let i = 0; i < 10; i++) {
    const k = out((a - i * 0.06) / 0.55); if (k <= 0) continue;
    g.save(); g.rotate((i / 10) * PI_TAU); g.translate(0, -(330 + (1 - k) * 600)); g.globalAlpha *= k; g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 30; g.shadowOffsetY = 14;
    g.fillStyle = "#cfc8bd"; g.beginPath(); g.roundRect(-72, -46, 144, 120, 34); g.fill(); g.shadowColor = "transparent";
    g.fillStyle = "#8d867d"; g.beginPath(); g.roundRect(-84, -86, 168, 56, 28); g.fill(); g.fillStyle = "#a9a298"; for (const d of [-1, 1]) { g.beginPath(); g.roundRect(d * 88 - 14, -32, 28, 88, 14); g.fill(); }
    g.restore();
  }
  g.restore();
  piBall(g, cx, cy, 86 * back(clamp((a - 0.35) / 0.5)), c, t * 0.25);
  piStack(g, t, say, 450, { text: "#f8f4ea", key: "#ffffff", glow: "rgba(255,246,225,.6)", big: 210 });
}
/* chalk on a dark board: a house, the sun and a family draw themselves */
function piDoodle(g, a, t, say, c) {
  g.fillStyle = "#171414"; g.fillRect(-60, -60, W + 120, H + 120);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + 0.05 * rnd(i)})`; g.fillRect(rnd(i + 1) * W, rnd(i + 2) * H, 2 + rnd(i + 3) * 3, 2); }
  const chalk = "#efeae0", boil = Math.floor(t * 8);
  const line = (pts, at, dur = 0.35, col = chalk, w = 9) => {
    const fine = []; for (let i = 1; i < pts.length; i++) for (let k = i > 1 ? 1 : 0; k <= 8; k++) { const u = k / 8, n = fine.length + boil * 97 + i * 13; fine.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u + (rnd(n) - 0.5) * 5, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u + (rnd(n + 0.5) - 0.5) * 5]); }
    piStroke(g, fine, (a - at) / dur, col, w);
  };
  const ring = (x, y, r, at, dur = 0.3, col = chalk) => line(Array.from({ length: 15 }, (_, i) => [x + r * Math.cos((i / 14) * PI_TAU - 1.6), y + r * Math.sin((i / 14) * PI_TAU - 1.6)]), at, dur, col);
  line([[130, 1230], [320, 1050], [510, 1230]], 0.1); line([[170, 1200], [170, 1500], [470, 1500], [470, 1200]], 0.35, 0.45); line([[280, 1500], [280, 1370], [360, 1370], [360, 1500]], 0.7); line([[200, 1270], [270, 1270], [270, 1335], [200, 1335], [200, 1270]], 0.85); line([[400, 1140], [400, 1080], [440, 1080], [440, 1175]], 0.95);
  ring(850, 930, 72, 0.5, 0.4, c.red); for (let i = 0; i < 8; i++) { const u = (i / 8) * PI_TAU; line([[850 + 100 * Math.cos(u), 930 + 100 * Math.sin(u)], [850 + 148 * Math.cos(u), 930 + 148 * Math.sin(u)]], 0.85 + i * 0.05, 0.15, c.red); }
  [[620, 1270, 1], [760, 1240, 1.12], [890, 1350, 0.7]].forEach(([x, y, s], i) => {
    const at = 1.0 + i * 0.25, hip = y + 150 * s; ring(x, y, 36 * s, at); line([[x, y + 36 * s], [x, hip]], at + 0.12, 0.2); line([[x - 55 * s, y + 110 * s], [x, y + 65 * s], [x + 55 * s, y + 110 * s]], at + 0.2, 0.2); line([[x - 45 * s, 1500], [x, hip], [x + 45 * s, 1500]], at + 0.3, 0.2);
  });
  line([[90, 1512], [1000, 1500]], 0.3, 0.8);
  const roll = out((a - 1.7) / 0.8); if (roll > 0) piBall(g, 1160 - roll * 200, 1462, 44, c, -roll * 2);
  piStack(g, t, say, 450, { text: chalk, key: "#ffffff", big: 210 });
  piStrike(g, t, say, 450, 210, c.red);
}
/* paper hills and sea, the red sun, a child flying a kite */
function piKite(g, a, t, say, c) {
  const q = out(a / 0.7);
  piDisc(g, 560, 1150, 400 * (1 + 0.02 * Math.min(a, 6)), c.red, clamp(a / 0.6));
  const hill = (y, amp, col, seed, drift) => {
    g.save(); g.translate(0, (1 - q) * (700 + seed * 60)); g.shadowColor = "rgba(30,15,5,.28)"; g.shadowBlur = 26; g.shadowOffsetY = -8; g.fillStyle = col; g.beginPath(); g.moveTo(-60, H + 60);
    for (let x = -60; x <= W + 60; x += 30) g.lineTo(x, y + amp * Math.sin(x / 190 + seed * 2 + t * drift) + amp * 0.35 * Math.sin(x / 73 + seed));
    g.lineTo(W + 60, H + 60); g.fill(); g.restore();
  };
  hill(1380, 34, "#b9ad98", 1, 0.5); hill(1470, 30, "#8f8779", 2, -0.7); hill(1575, 26, "#6b655c", 3, 0.9);
  const kx = 800 + 55 * Math.sin(t * 1.4), ky = 930 + 40 * Math.sin(t * 2.1) + (1 - q) * 500;
  const hx = 392, hy = 1540;
  g.save(); g.strokeStyle = c.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy + (1 - q) * 500); g.quadraticCurveTo((hx + kx) / 2 + 90, (hy + ky) / 2 + 120, kx, ky + 60); g.stroke();
  g.translate(kx, ky); g.rotate(0.35 + 0.12 * Math.sin(t * 2.4));
  g.shadowColor = "rgba(30,15,5,.35)"; g.shadowBlur = 24; g.shadowOffsetY = 14;
  g.fillStyle = c.red; g.beginPath(); g.moveTo(0, -130); g.lineTo(92, -20); g.lineTo(0, 110); g.lineTo(-92, -20); g.fill(); g.shadowColor = "transparent";
  g.strokeStyle = "#fbf8f1"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -130); g.lineTo(0, 110); g.moveTo(-92, -20); g.lineTo(92, -20); g.stroke();
  g.strokeStyle = c.ink; g.lineWidth = 3; let px = 0, py = 110;
  for (let i = 1; i <= 4; i++) { const x = Math.sin(t * 5 - i) * 28 + i * 8, y = 110 + i * 68; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); g.fillStyle = c.ink; g.beginPath(); g.moveTo(x - 22, y - 12); g.lineTo(x + 22, y + 12); g.lineTo(x + 22, y - 12); g.lineTo(x - 22, y + 12); g.fill(); px = x; py = y; }
  g.restore();
  /* the child, seen from behind */
  g.save(); g.translate(300, 1700 + (1 - q) * 500); g.fillStyle = c.ink; g.strokeStyle = c.ink; g.lineCap = "round";
  g.beginPath(); g.arc(0, -250, 54, 0, PI_TAU); g.fill(); g.beginPath(); g.roundRect(-52, -196, 104, 130, [44, 44, 16, 16]); g.fill();
  g.lineWidth = 30; g.beginPath(); g.moveTo(-24, -76); g.lineTo(-36, 10); g.moveTo(24, -76); g.lineTo(34, 10); g.moveTo(-42, -168); g.lineTo(-82, -92); g.moveTo(42, -168); g.lineTo(92, -160); g.stroke(); g.restore();
  piStack(g, t, say, 450, { text: c.ink, key: c.red, big: 210 });
}
const PI_SCENES = { sun: piSun, wall: piWall, globe: piGlobe, ball: piHall, table: piTable, doodle: piDoodle, kite: piKite, portrait: piPortrait, hero: piHero, window: piWindow, list: piList, spot: piSpot, split: piSplit, flood: piFlood, grid: piGrid, chat: piChat, sheets: piSheets, figure: piFigure };
const PI_ORDER = ["wall", "globe", "sun", "doodle", "split", "ball", "window", "kite", "sun", "table", "portrait", "flood", "chat", "sheets"];
/* how many things a layout needs before it can be used */
const PI_NEEDS = { hero: 1, spot: 1, grid: 2, list: 2 };
/* what is said picks its scene; otherwise the next one in the round that was not just used */
function piKinds(P) {
  const kinds = [];
  let turn = 0;
  for (let i = 0; i < P.length; i++) {
    const say = piSays(P, i);
    if (piNumbers(say)) { kinds.push("figure"); continue; }
    const n = say.els.length, fits = (k) => n >= (PI_NEEDS[k] || 0) && !kinds.slice(-3).includes(k);
    const story = !P[i].segs ? null : PI_STORY.find(([k, re]) => re.test(piSaid(say)) && !kinds.slice(-2).includes(k));
    if (story && i) { kinds.push(story[0]); continue; }
    let j = 0; while (j < PI_ORDER.length - 1 && !fits(PI_ORDER[(turn + j) % PI_ORDER.length])) j++;
    kinds.push(PI_ORDER[(turn + j) % PI_ORDER.length]); turn += j + 1;
  }
  return kinds;
}
const PI_DARK = { spot: 1, wall: 1, globe: 1, ball: 1, table: 1, doodle: 1 };

/* the small print: a rule across the head of the page */
function piChrome(g, pi, c, light) {
  const ink = light ? "#f6f0e4" : c.ink;
  g.save(); g.fillStyle = ink; g.globalAlpha = 0.7; g.textBaseline = "middle"; g.font = piSans(34);
  g.textAlign = "right"; g.direction = "rtl"; g.fillText(S.tape1.trim() || own(T("دفتر ملاحظات", "Field notes")).str, 1010, 92);
  g.textAlign = "left"; g.direction = "ltr"; g.fillText(String(pi + 1).padStart(2, "0"), 70, 92);
  g.globalAlpha = 0.35; g.fillRect(70, 132, 940, 3); g.restore();
}
function piScene(g, t, P, pi, c) {
  const p = P[pi], len = Math.max(0.5, p.b - p.a), a = Math.max(0, t - p.a) * Math.max(1, 2.4 / len), say = piSays(P, pi), kind = piKinds(P)[pi];
  const dark = !!PI_DARK[kind], flood = kind === "flood";
  if (flood) { g.fillStyle = c.red; g.fillRect(0, 0, W, H); g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.35; g.drawImage(piSheet("#ffffff", false), 0, 0, W, H); g.restore(); }
  else g.drawImage(piSheet(dark ? c.ink : c.paper, dark), 0, 0, W, H);
  /* a slow push in keeps every page moving */
  g.save(); const z = 1 + 0.035 * clamp((t - p.a) / len); g.translate(540, 960); g.scale(z, z); g.translate(-540, -960);
  PI_SCENES[kind](g, a, t, say, c, pi);
  g.restore();
  piChrome(g, pi, c, dark || flood || kind === "split");
  /* a little film grain ties the drawn things and the footage together */
  g.save(); for (let i = 0, f = Math.floor(t * 12); i < 260; i++) { g.fillStyle = rnd(i + f * 13) > 0.5 ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.14)"; g.fillRect(rnd(i * 3 + f) * W, rnd(i * 7 + f * 5) * H, 3, 3); } g.restore();
}
/* the last moments: the call to follow, on a red page */
function piEnd(g, a, c) {
  g.save(); g.translate(540, 2900 - out(a / 0.6) * 1940); piScrap(g, 1300, 1980, 77, c.red, 0.45); g.restore();
  g.save(); g.globalAlpha = out((a - 0.45) / 0.4); piText(g, S.cta.trim(), 540, 900, 900, 170, "#fff8ee", piBig(S.cta)); g.restore();
  piStroke(g, piLine(200, 880, 1060, 4), (a - 0.8) / 0.5, "#fff8ee", 10);
}
/* page changes, seven in turn: the red sun swallows the page, push up, a flock sweeps across, a printer's dot dissolve, a rounded colour panel, whip sideways, a zoom through the page */
const piA = document.createElement("canvas");
function piSmear(g, b, at, P, i, c, x, y, z, blur, alpha = 1) {
  const k = g.canvas.width / W, ky = g.canvas.height / H, h = piA.getContext("2d");
  h.setTransform(k, 0, 0, ky, 0, 0); h.clearRect(0, 0, W, H); piScene(h, at, P, i, c);
  g.save(); g.globalAlpha = alpha; if (blur > 1) g.filter = `blur(${blur * k}px)`; g.translate(540 + x, 960 + y); g.scale(z, z); g.drawImage(piA, -540, -960, W, H); g.restore();
}
const PI_TURNS = ["iris", "up", "flock", "dots", "panel", "side", "zoom"];
function piTurn(g, t, P, pi, c, q) {
  const e = ez(q), smear = Math.sin(clamp(q) * Math.PI) * 26, kind = PI_TURNS[(pi - 1) % PI_TURNS.length], was = P[pi].a - 0.001;
  if (piA.width !== g.canvas.width || piA.height !== g.canvas.height) { piA.width = g.canvas.width; piA.height = g.canvas.height; }
  const either = () => piScene(g, q < 0.5 ? was : t, P, q < 0.5 ? pi - 1 : pi, c);
  if (kind === "up" || kind === "side") {
    const up = kind === "up";
    piSmear(g, piA, was, P, pi - 1, c, up ? 0 : -e * W, up ? -e * H : 0, 1, smear);
    piSmear(g, piA, t, P, pi, c, up ? 0 : (1 - e) * W, up ? (1 - e) * H : 0, 1, smear);
  } else if (kind === "panel") {
    either();
    [[c.ink, 0], [c.red, 0.09]].forEach(([col, lag]) => {
      const u = ez((q - lag) / (1 - 0.09)), x = W + 60 - u * (2 * W + 520);
      g.save(); g.fillStyle = col; g.beginPath(); g.roundRect(x, -40, W + 340, H + 80, 160); g.fill(); g.restore();
    });
  } else if (kind === "iris") {
    /* a red disc grows over the page, then opens on the next one */
    if (q < 0.5) { piScene(g, was, P, pi - 1, c); piDisc(g, 540, 1180, 1500 * ez(q * 2), c.red, 1); }
    else {
      g.fillStyle = c.red; g.fillRect(0, 0, W, H);
      g.save(); g.beginPath(); g.arc(540, 1180, Math.max(1, 1500 * ez(q * 2 - 1)), 0, PI_TAU); g.clip(); piScene(g, t, P, pi, c); g.restore();
    }
  } else if (kind === "flock") {
    /* a torn sheet rides across with the doves and leaves the next page behind */
    either();
    const x = W + 250 - ez(q) * (2 * W + 500);
    g.save(); g.translate(x + W / 2, H / 2); g.rotate(0.05); piScrap(g, W + 260, H + 260, 41, c.paper, 0.45); g.restore();
    for (let i = 0; i < 16; i++) piDove(g, x + 120 + rnd(i) * 900 - q * 300, 80 + rnd(i + 4) * 1760, 1 + rnd(i + 9) * 1.5, t, i, i % 4 ? c.ink : c.red);
  } else if (kind === "dots") {
    either();
    const cell = 150;
    g.save(); g.fillStyle = c.ink;
    for (let y = 0; y <= H / cell + 1; y++) for (let x = 0; x <= W / cell + 1; x++) {
      const lag = (x / (W / cell) + y / (H / cell)) * 0.12, u = clamp((q - lag) / 0.76), r = cell * 0.82 * ez(1 - Math.abs(u * 2 - 1)) * (q > 0.4 && q < 0.6 ? 1.08 : 1);
      if (r > 1) { g.beginPath(); g.arc(x * cell + (y % 2) * cell * 0.5 - cell * 0.25, y * cell, r, 0, PI_TAU); g.fill(); }
    }
    g.restore();
  } else {
    piSmear(g, piA, t, P, pi, c, 0, 0, 0.86 + 0.14 * e, smear * 0.6);
    piSmear(g, piA, was, P, pi - 1, c, 0, 0, 1 + 1.6 * e, smear, 1 - e);
  }
}
function paperPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const [paper, ink, red] = S.pals[S.tpl], c = { paper, ink, red }, wipe = (t - P[pi].a) / 0.55;
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  if (pi > 0 && wipe < 1) piTurn(g, t, P, pi, c, wipe); else piScene(g, t, P, pi, c);
  const end = S.cta.trim() ? t - ((S.dur || 20) - 2.4) : -1; if (end > 0) piEnd(g, end, c);
  if (S.logoOn && S.logo && S.logo.src !== LOGO_URL) { const f = Math.min(200 / S.logo.width, 76 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; g.drawImage(S.logo, 540 - lw / 2, 92 - lh / 2, lw, lh); }
  g.restore();
}
