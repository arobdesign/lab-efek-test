/* ---------- template 34: "torn paper stories" (the nine stories of "Torn Paper Social Stories.aep"). TS_DATA holds the layers,
   torn shapes, texts and keyframes read from the After Effects project by torn_extract.py; this is a small player for them.
   The project's paper texture sits in studio-arab/torn/. ---------- */
const TS_DATA = /* TORNDATA */null;
const TS_AT = window.__TS_AT || "https://cdn.jsdelivr.net/gh/arobdesign/lab-efek-test@main/studio-arab/torn/";
const TS_PALS = [
  TS_DATA.palette.map((c) => "#" + c.map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("")),
  ["#ffffff", "#e8663d", "#ffffff", "#e8663d", "#ffd23f", "#3a1206", "#000000"],
  ["#ffffff", "#2f9e77", "#ffffff", "#2f9e77", "#ffb4c8", "#0b3326", "#000000"],
  ["#fbf5e9", "#b0417a", "#fbf5e9", "#b0417a", "#8fe8ff", "#33092a", "#000000"],
];
const TS_AR = { "WEEKEND JOURNAL": "يوميات العطلة", COASTAL: "هروب", ESCAPE: "البحر", "Three days by the sea, slow mornings.": "ثلاثة أيام على البحر وصباح هادئ", "CAPTURED MOMENT": "لحظة محفوظة",
  "MAY 2028": "مايو ٢٠٢٨", "WED, 18th": "الأربعاء ١٨", "MORE STORIES": "قصص أكثر", "COMING SOON": "قريباً", "JOIN THE JOURNEY": "رافقنا الرحلة", "JUNE RECAP": "حصاد يونيو", BOARD: "الذكريات", MEMORY: "لوحة", "18TH JUNE": "١٨ يونيو", "Road Trip Days": "أيام الطريق",
  "FEATURED CREATOR": "صانع محتوى مميز", "KAYEN LEE": "اسمك هنا", "Visual Storyteller": "راوي قصص بالصورة", "Capturing everyday moments through a documentary lens.": "نوثّق لحظات كل يوم بعدسة وثائقية",
  "CONTENT MAKER": "صانع محتوى", DOCUMENTARY: "وثائقي", "Capturing everyday moments since 2021": "نوثّق اللحظات منذ ٢٠٢١", "KEEP THIS!": "احفظها!", JOURNEY: "الرحلة", "JOURNAL ENTRY #8": "الصفحة رقم ٨", NOTES: "خاصة", PERSONAL: "مذكرات", '"Collect memories, not notifications."': "«اجمع الذكريات لا الإشعارات»",
  "Field Notes": "دفتر الميدان", "Behind The Lens": "خلف العدسة", "Moments that matter.": "لحظات لها معنى", "THE BEST SHOTS\nARE NEVER\nPLANNED": "أجمل اللقطات\nتأتي دائماً\nبلا تخطيط", Thousand: "ألف", Memories: "ذكرى", "WORTH KEEPING": "تستحق الحفظ", "WORDS TO KEEP": "كلمات تبقى", "Collect moments": "اجمع اللحظات", "not things.": "لا الأشياء" };
/* Arabic titles that have a paper label under them sit a little higher, so the label does not cut the letters */
const TS_UP = { COASTAL: 0.22, PERSONAL: 0.22, MEMORY: 0.1, "COMING SOON": 0.26 };
const tsStories = TS_DATA.stories.map((id) => TS_DATA.comps[id]);
let tsPaper = null, tsReady = null;
function tsFonts() {
  return (tsReady ||= (async () => {
    const face = (fam, font, w, sub, range) => new FontFace(fam, `url(https://cdn.jsdelivr.net/npm/@fontsource/${font}@5/files/${font}-${sub}-${w}-normal.woff2)`, { weight: String(w), unicodeRange: range }).load().then((f) => document.fonts.add(f));
    const la = "U+0000-00FF,U+2000-206F", ar = "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF";
    const img = new Image(); img.crossOrigin = "anonymous"; img.src = TS_AT + "paper.webp";
    await Promise.all([face("TVina", "vina-sans", 400, "latin", la), face("TSulphur", "sulphur-point", 700, "latin", la), face("TCairo", "cairo", 700, "arabic", ar), face("TCairo", "cairo", 900, "arabic", ar), face("TLale", "lalezar", 400, "arabic", ar), img.decode().then(() => (tsPaper = img))]);
  })().catch((e) => { tsReady = null; console.warn("torn paper assets", e); }));
}
/* ---- keyframes ---- */
function tsBez(x1, x2, y1, y2, u) {
  let lo = 0, hi = 1, s = u; for (let i = 0; i < 24; i++) { s = (lo + hi) / 2; const x = 3 * (1 - s) * (1 - s) * s * x1 + 3 * (1 - s) * s * s * x2 + s * s * s; if (x < u) lo = s; else hi = s; }
  return 3 * (1 - s) * (1 - s) * s * y1 + 3 * (1 - s) * s * s * y2 + s * s * s;
}
function tsVal(p, t) {
  if (!p || !p.k) return p;
  const k = p.k, first = k[0][0], last = k[k.length - 1][0];
  if (p.loop && t > last && last > first) t = first + ((t - first) % (last - first));
  if (t <= first) return k[0][1]; if (t >= last) return k[k.length - 1][1];
  let i = 0; while (t >= k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], va = a[1], vb = b[1];
  if (a[2] === 6614) return va;
  const dt = b[0] - a[0]; let u = (t - a[0]) / dt;
  const mix = (f) => (Array.isArray(va) ? va.map((v, j) => v + (vb[j] - v) * f) : va + (vb - va) * f);
  if (a[2] === 6612 && b[3] === 6612) return mix(u);
  const dist = Array.isArray(va) ? Math.hypot(...va.map((v, j) => vb[j] - v)) : vb - va;
  const [so, io] = a[5], [si, ii] = b[4], x1 = io / 100, x2 = 1 - ii / 100;
  return mix(tsBez(x1, x2, dist ? (so * x1 * dt) / dist : x1, dist ? 1 - (si * (ii / 100) * dt) / dist : x2, u));
}
/* ---- geometry ---- */
function tsMatrix(layers, l, t) {
  const a = tsVal(l.a, t), p = tsVal(l.p, t), s = tsVal(l.s, t), m = new DOMMatrix().translateSelf(p[0], p[1]).rotateSelf(tsVal(l.r, t)).scaleSelf(s[0] / 100, s[1] / 100).translateSelf(-a[0], -a[1]);
  return l.par === undefined ? m : tsMatrix(layers, layers[l.par], t).multiply(m);
}
/* one geometry as a list of subpaths: {pts:[[x,y] start, [c1,c2,p]...], c:closed} */
function tsGeo(it, t) {
  if (it.t === "path") {
    const n = it.v.length, segs = [];
    for (let i = 1; i < n + (it.c ? 1 : 0); i++) { const a = it.v[i - 1], b = it.v[i % n], o = it.o[i - 1], q = it.i[i % n]; segs.push([a[0] + o[0], a[1] + o[1], b[0] + q[0], b[1] + q[1], b[0], b[1]]); }
    return { s: it.v[0], segs, c: it.c };
  }
  const [w, h] = tsVal(it.size, t), [x, y] = tsVal(it.p, t) || [0, 0], r = Math.min(tsVal(it.round, t) || 0, Math.abs(w) / 2, Math.abs(h) / 2), l = x - w / 2, u = y - h / 2, R = l + w, B = u + h, k = r * 0.4477;
  const line = (a, b) => [a[0], a[1], b[0], b[1], b[0], b[1]];
  return { s: [l + r, u], c: 1, segs: [line([l + r, u], [R - r, u]), [R - k, u, R, u + k, R, u + r], line([R, u + r], [R, B - r]), [R, B - k, R - k, B, R - r, B], line([R - r, B], [l + r, B]), [l + k, B, l, B - k, l, B - r], line([l, B - r], [l, u + r]), [l, u + k, l + k, u, l + r, u]] };
}
function tsPath(geo) { const p = new Path2D(); p.moveTo(geo.s[0], geo.s[1]); geo.segs.forEach((s) => p.bezierCurveTo(...s)); if (geo.c) p.closePath(); return p; }
function tsLength(geo) {
  let [x, y] = geo.s, L = 0;
  for (const s of geo.segs) { const x0 = x, y0 = y; for (let j = 1; j <= 12; j++) { const u = j / 12, v = 1 - u, nx = v * v * v * x0 + 3 * v * v * u * s[0] + 3 * v * u * u * s[2] + u * u * u * s[4], ny = v * v * v * y0 + 3 * v * v * u * s[1] + 3 * v * u * u * s[3] + u * u * u * s[5]; L += Math.hypot(nx - x, ny - y); x = nx; y = ny; } }
  return L;
}
function tsGroupMatrix(it, t) { const a = tsVal(it.a, t), p = tsVal(it.p, t), s = tsVal(it.s, t); return new DOMMatrix().translateSelf(p[0], p[1]).rotateSelf(tsVal(it.r, t)).scaleSelf(s[0] / 100, s[1] / 100).translateSelf(-a[0], -a[1]); }
function tsBounds(items, t, m, box) {
  for (const it of items) {
    if (it.t === "g") tsBounds(it.items, t, m.multiply(tsGroupMatrix(it, t)), box);
    else if (it.t === "path" || it.t === "rect") { const g = tsGeo(it, t); for (const s of [g.s, ...g.segs]) for (let i = 0; i < s.length; i += 2) { const q = m.transformPoint({ x: s[i], y: s[i + 1] }); box[0] = Math.min(box[0], q.x); box[1] = Math.min(box[1], q.y); box[2] = Math.max(box[2], q.x); box[3] = Math.max(box[3], q.y); } }
  }
  return box;
}
/* later items lie below earlier ones; a fill or stroke paints the paths listed above it in its group */
function tsShapes(g, items, t, pal) {
  const geos = [], draws = [], trim = items.find((x) => x.t === "trim"), merge = items.find((x) => x.t === "merge");
  const colour = (c) => (typeof c === "number" ? pal[c] : `rgb(${c.map((x) => Math.round(x * 255))})`);
  for (const it of items) {
    if (it.t === "path" || it.t === "rect") geos.push(tsGeo(it, t));
    else if (it.t === "g") draws.push(() => { g.save(); g.globalAlpha *= tsVal(it.o, t) / 100; const m = tsGroupMatrix(it, t); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); tsShapes(g, it.items, t, pal); g.restore(); });
    else if (it.t === "fill") { const mine = geos.slice(); draws.push(() => { const p = new Path2D(); mine.forEach((q) => p.addPath(tsPath(q))); g.save(); g.globalAlpha *= tsVal(it.o, t) / 100; g.fillStyle = colour(it.c); g.fill(p, merge?.mode === 5 ? "evenodd" : "nonzero"); g.restore(); }); }
    else if (it.t === "stroke") {
      const mine = geos.slice(); draws.push(() => {
        g.save(); g.strokeStyle = colour(it.c); g.lineWidth = tsVal(it.w, t); g.lineCap = ["butt", "butt", "round", "square"][it.cap]; g.lineJoin = ["miter", "miter", "round", "bevel"][it.join];
        for (const q of mine) {
          if (trim) { let a = tsVal(trim.s, t) / 100, b = tsVal(trim.e, t) / 100; if (a > b) [a, b] = [b, a]; if (b - a < 0.001) continue; const L = tsLength(q); g.setLineDash([0, a * L, (b - a) * L, L + 1]); }
          else if (it.dash.length) g.setLineDash(it.dash);
          g.stroke(tsPath(q));
        }
        g.restore();
      });
    }
  }
  for (let i = draws.length - 1; i >= 0; i--) draws[i]();
}
/* ---- canvases ---- */
const tsPool = [];
function tsCanvas(w, h) { const c = tsPool.pop() || document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
const tsFree = (c) => { if (tsPool.length < 8) tsPool.push(c); };
const tsScale = (g) => { const m = g.getTransform(); return Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)); };
function tsShadow(g, fx, scale, pal) {
  const [c, o, dir, dist, soft] = fx.shadow, col = typeof c === "number" ? pal[c] : "#000000", rad = (dir * Math.PI) / 180;
  g.shadowColor = col.slice(0, 7) + Math.round(o * 255).toString(16).padStart(2, "0"); g.shadowOffsetX = Math.sin(rad) * dist * scale; g.shadowOffsetY = -Math.cos(rad) * dist * scale; g.shadowBlur = soft * scale;
}
/* a shape layer, painted once in its own space (its shadow turns with it, as in After Effects) and kept while nothing inside moves */
const tsSprites = new WeakMap();
const tsMoves = (o) => Array.isArray(o) ? o.some(tsMoves) : !!o && typeof o === "object" && (!!o.k || Object.values(o).some(tsMoves));
function tsShapeLayer(g, l, t, pal) {
  const q = Math.min(2, Math.ceil(tsScale(g) * 20) / 20); if (!q) return;
  l.moves ??= tsMoves(l.shapes);
  const key = q + pal.join() + (l.moves ? "@" + Math.round(t * 60) : "");
  let s = tsSprites.get(l);
  if (!s || s.key !== key) {
    const box = tsBounds(l.shapes, t, new DOMMatrix(), [1e9, 1e9, -1e9, -1e9]); if (box[0] > box[2]) return;
    const sh = l.fx.shadow, pad = 20 + (sh ? sh[3] + sh[4] * 2 : 0), x = box[0] - pad, y = box[1] - pad, w = Math.min(4000, box[2] - box[0] + pad * 2), h = Math.min(4000, box[3] - box[1] + pad * 2);
    const c = s?.c || document.createElement("canvas"); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q);
    const k = c.getContext("2d"), art = sh ? tsCanvas(c.width, c.height) : null, a = art ? art.getContext("2d") : k;
    a.setTransform(q, 0, 0, q, -x * q, -y * q); tsShapes(a, l.shapes, t, pal);
    if (l.fx.fill !== undefined) { a.globalCompositeOperation = "source-in"; a.setTransform(1, 0, 0, 1, 0, 0); a.fillStyle = pal[l.fx.fill] || "#000"; a.fillRect(0, 0, c.width, c.height); a.globalCompositeOperation = "source-over"; }
    if (art) { tsShadow(k, l.fx, q, pal); k.drawImage(art, 0, 0); tsFree(art); }
    tsSprites.set(l, (s = { key, c, x, y, w: c.width / q, h: c.height / q }));
  }
  g.drawImage(s.c, s.x, s.y, s.w, s.h);
}
/* ---- text ---- */
/* the words of a paragraph, broken into lines no wider than max */
function tsWrap(g, str, max) {
  return String(str).split("\n").flatMap((para) => { const out = []; let line = ""; for (const w of para.split(" ")) { const next = line ? line + " " + w : w; if (line && g.measureText(next).width > max) { out.push(line); line = w; } else line = next; } out.push(line); return out; });
}
/* lines and size for the words: paragraph text wraps inside its box, and words longer than the original shrink to keep its room */
function tsLayout(g, d, orig, str) {
  const tall = d.font.startsWith("Vina"), arabic = /[\u0600-\u06FF]/.test(str), latin = tall ? "400 0px TVina, TCairo, sans-serif" : "700 0px TSulphur, TCairo, sans-serif";
  const set = (ar, size) => { g.font = (ar ? (tall ? "400 0px TLale, TCairo, sans-serif" : "700 0px TCairo, sans-serif") : latin).replace(" 0px", ` ${size}px`); g.letterSpacing = ar ? "0px" : (d.track / 1000) * size + "px"; };
  const widest = (l) => Math.max(1, ...l.map((s) => g.measureText(s).width)), max = d.box ? d.box[0] * 1.04 : Infinity;
  set(false, d.size); const was = tsWrap(g, orig, max), room = d.box ? max : widest(was) * 1.06;
  let size = d.size * (arabic ? (tall ? 0.82 : 0.95) : 1), lines;
  for (let i = 0; i < 14; i++) { set(arabic, size); lines = tsWrap(g, str, room); const w = widest(lines); if (w <= room * 1.001 && lines.length <= Math.max(was.length, String(str).split("\n").length)) break; size *= w > room ? Math.max(0.6, room / w) : 0.92; }
  const lead = d.lead * (size / d.size) * (arabic ? (tall ? 1.28 : 1.45) : 1);
  const x = !d.box ? 0 : d.just === 7413 ? d.box[2] : d.just === 7414 ? d.box[2] + d.box[0] : d.box[2] + d.box[0] / 2;
  /* paragraph text starts a cap height under the top of its box */
  return { lines, size, lead, arabic, x, y: d.box ? d.box[3] + 0.7 * d.size : 0, width: widest(lines) };
}
function tsText(g, l, t, o, layers) {
  const d = l.text, src = d.ref ? layers.find((x) => x.n === d.ref)?.text || d : d;
  o.text(src.s, l, (str, place) => {
    g.save(); g.textBaseline = "alphabetic"; g.textAlign = "left";
    const F = tsLayout(g, d, src.s, str), { lines, size, lead, arabic } = F;
    if (arabic) F.y -= (TS_UP[src.s] || 0) * size;
    g.direction = arabic ? "rtl" : "ltr";
    place?.(d.just === 7413 ? F.x : d.just === 7414 ? F.x - F.width : F.x - F.width / 2, F.y - size, F.width, size * 1.25 + (lines.length - 1) * lead);
    g.fillStyle = l.fx.fill !== undefined ? o.pal[l.fx.fill] : `rgb(${d.fill.map((x) => Math.round(x * 255))})`;
    if (l.fx.shadow) tsShadow(g, l.fx, tsScale(g), o.pal);
    const shown = d.reveal ? tsVal(d.reveal, t) / 100 : 1;
    let n = 0;
    const total = lines.reduce((a, s) => a + (arabic ? s.split(" ").length : [...s].length), 0);
    lines.forEach((line, row) => {
      const w = g.measureText(line).width, x0 = F.x + (d.just === 7413 ? (arabic ? F.width - w : 0) : d.just === 7414 ? -w : -w / 2), y = F.y + row * lead;
      const at = (s, x) => { g.textAlign = arabic ? "right" : "left"; g.fillText(s, x, y); };
      if (!d.pop && shown >= 1) return at(line, arabic ? x0 + w : x0);
      if (arabic && !d.pop) { if (shown > 0) { g.save(); g.beginPath(); g.rect(x0 + w * (1 - shown) - 4, y - size * 1.3, w * shown + 8, size * 2); g.clip(); at(line, x0 + w); g.restore(); } return; }
      /* letter by letter (Arabic: word by word, so the letters stay joined) */
      const units = arabic ? line.split(" ") : [...line]; let done = "";
      for (const u of units) {
        const before = g.measureText(done).width; done += u; const x = arabic ? x0 + w - before : x0 + before; if (arabic) done += " ";
        const i = ++n, since = t - l.in - (d.pop?.delay || 0) * i, amt = d.pop ? (since >= 0 ? Math.exp(-8 * since) : 1) : 0;
        if ((d.reveal && (i - 1) / total >= shown) || amt > 0.98) continue;
        g.save(); g.globalAlpha *= 1 - amt; g.textAlign = arabic ? "right" : "left"; g.fillText(u, x + (d.pop?.x || 0) * amt, y + (d.pop?.y || 0) * amt); g.restore();
      }
    });
    g.restore();
  });
}
/* ---- compositions ---- */
const tsStill = new Map();
/* the pictures a story asks for, in the order it lists them */
function tsSlots(comp, out = []) {
  const media = comp.layers.filter((l) => l.type === "media");
  if (media.length) out.push({ comp, sticker: comp.layers.some((l) => l.type === "shape" && /^Vector (99|10\d)$/.test(l.n)) });
  comp.layers.forEach((l) => { if (l.type === "comp") tsSlots(TS_DATA.comps[l.src], out); });
  return out;
}
function tsDrawLayer(g, comp, l, t, o) {
  const layers = comp.layers;
  if (l.type === "null" || t < l.in - 1e-4 || t >= l.out - 1e-4) return;
  const slot = comp.media && o.slots.findIndex((s) => s.comp === comp);
  /* a cut-out person brings their own paper outline: the outline cut for the sample person is left out */
  if (l.type === "shape" && comp.sticker && /^Vector (99|10\d)$/.test(l.n) && o.slots.some((s) => s.comp === comp)) return;
  g.save();
  g.globalAlpha *= tsVal(l.o, t) / 100;
  if (l.type === "media") { o.media(g, o.slots.findIndex((s) => s.comp === comp), comp.w, comp.h, comp.sticker, o.up); g.restore(); return; }
  const m = tsMatrix(layers, l, t); g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
  if (l.type === "shape") tsShapeLayer(g, l, t, o.pal);
  else if (l.type === "text") tsText(g, l, t, o, layers);
  else if (l.type === "paper") { if (tsPaper) g.drawImage(tsPaper, 0, 0, l.w, l.h); else { g.fillStyle = "#e9e7e2"; g.fillRect(0, 0, l.w, l.h); } }
  else if (l.type === "solid") { g.fillStyle = l.fx.fill !== undefined ? o.pal[l.fx.fill] : `rgb(${l.color.map((x) => Math.round(x * 255))})`; g.fillRect(0, 0, l.w, l.h); }
  else if (l.type === "comp") {
    const child = TS_DATA.comps[l.src], q = Math.min(1.5, Math.ceil(tsScale(g) * 20) / 20); if (q) {
      if (l.fx.shadow) tsShadow(g, l.fx, tsScale(g), o.pal);
      if (child.still ??= tsIsStill(child)) {
        /* paper sheets: the only change over time is which tiles are showing */
        const key = l.src + "|" + q + "|" + o.pal.join() + "|" + child.layers.map((c) => +(t - l.st >= c.in && t - l.st < c.out)).join("") + !!tsPaper;
        let c = tsStill.get(key);
        if (!c) { c = document.createElement("canvas"); c.width = Math.ceil(child.w * q); c.height = Math.ceil(child.h * q); const k = c.getContext("2d"); k.scale(q, q); tsComp(k, child, t - l.st, o); tsStill.set(key, c); if (tsStill.size > 24) tsStill.delete(tsStill.keys().next().value); }
        g.drawImage(c, 0, 0, child.w, child.h);
      } else {
        const c = tsCanvas(child.w * q, child.h * q), k = c.getContext("2d"); k.setTransform(q, 0, 0, q, 0, 0); k.clearRect(0, 0, child.w, child.h); tsComp(k, child, t - l.st, { ...o, up: o.up && o.up.multiply(g.getTransform()).scale(1 / q) }); g.drawImage(c, 0, 0, child.w, child.h); tsFree(c);
      }
    }
  }
  g.restore();
}
const tsIsStill = (c) => c.layers.every((l) => l.type !== "media" && l.type !== "text" && !tsMoves([l.a, l.p, l.s, l.r, l.o, l.shapes]) && (l.type !== "comp" || tsIsStill(TS_DATA.comps[l.src])));
function tsComp(g, comp, t, o) {
  comp.media ??= comp.layers.some((l) => l.type === "media");
  comp.sticker ??= comp.media && comp.layers.some((l) => l.type === "shape" && /^Vector (99|10\d)$/.test(l.n));
  for (let i = comp.layers.length - 1; i >= 0; i--) {
    const l = comp.layers[i]; if (!l.on) continue;
    if (l.matte === undefined) { tsDrawLayer(g, comp, l, t, o); continue; }
    /* track matte: the layer shows only where its matte layer is */
    const tf = g.getTransform(), W = g.canvas.width, H = g.canvas.height, a = tsCanvas(W, H), b = tsCanvas(W, H), ka = a.getContext("2d"), kb = b.getContext("2d");
    ka.setTransform(tf); kb.setTransform(tf); tsDrawLayer(ka, comp, l, t, o); tsDrawLayer(kb, comp, comp.layers[l.matte], t, { ...o, up: null });
    ka.setTransform(1, 0, 0, 1, 0, 0); ka.globalCompositeOperation = l.inv ? "destination-out" : "destination-in"; ka.drawImage(b, 0, 0); ka.globalCompositeOperation = "source-over";
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(a, 0, 0); g.restore(); tsFree(a); tsFree(b);
  }
}
/* story n at time t, on a 1080 x 1920 page */
function tsDraw(g, n, t, o) { const comp = tsStories[n]; tsComp(g, comp, t, { ...o, slots: tsSlots(comp) }); }

/* ---- the studio's side ---- */
function tsPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t < p.b); if (pi < 0) pi = P.length - 1;
  const p = P[pi], n = S.ts >= 0 ? S.ts : pi % tsStories.length, a = Math.min(9.95, (t - p.a) * Math.max(1, 4.5 / Math.max(0.5, p.b - p.a))), pal = S.pals[33], src = sources(), mine = src.length && src[0] !== demoM ? src : [];
  const first = tsStories.slice(0, n).reduce((s, c) => s + tsSlots(c).length, 0);
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0); g.fillStyle = pal[0]; g.fillRect(0, 0, W, H);
  tsDraw(g, n, a, {
    pal,
    up: g.canvas === cv || (live && g.canvas.frameBuf && g.canvas.width === cv.width && g.canvas.height === cv.height) ? new DOMMatrix() : null,
    text: (str, l, fn) => { const { key, str: s, k } = own(`${n}\u2063${str}`); if (!s) return; g.save(); g.scale(k, k); hold(g, key); try { fn(s, (x, y, w, h) => reg(g, key, x, y, w, h)); } finally { release(g); g.restore(); } },
    media: (g, i, w, h, sticker, up) => tsMedia(g, `s${n}-${i}`, mine.length ? mine[(first + i) % mine.length] : null, n + i, w, h, sticker, up),
  });
  if (S.segs.length && !S.capOff) { const s = segAt(t); if (s) caption(g, s, t, [90, 1780, 900, 130, 44], { text: "#fff", accent: pal[4], bg1: pal[5] }); }
  g.restore();
}
/* one picture of a story: a cut-out person gets the torn white outline of the originals; any other picture fills its frame */
function tsMedia(g, name, auto_, n, w, h, sticker, up) {
  const key = "33:" + name, m = S.slots[key] || auto_;
  if (!sticker) {
    const use = m || otDemo(n, false), p = S.pan[key], z = panZ(1, p, [1, 0.5, 0.4]);
    tsHit(g, up, key, use, 0, 0, w, h, z, 1); return drawMedia(g, use, 0, 0, w, h, z, 1);
  }
  const cut = m && rwCut(m), img = cut || (m ? m.el : otDemo(n, true).el), iw = img.videoWidth || img.width, ih = img.videoHeight || img.height, p = S.pan[key], k = p?.k ?? 1;
  g.save(); g.translate((p?.dx || 0) * w, (p?.dy || 0) * h);
  if (m && !cut) {
    /* no cut-out possible (no person found): the picture becomes a torn print */
    const bw = w * 0.84 * k, bh = Math.min(h * 0.92 * k, bw * 1.3), x = (w - bw) / 2, y = h - bh; tsHit(g, up, key, m, x, y, bw, bh, [k, 0.5, 0.4, p?.dx || 0, p?.dy || 0], 1);
    g.fillStyle = "#fff"; g.fillRect(x - 18, y - 18, bw + 36, bh + 36); drawMedia(g, m, x, y, bw, bh, [1, 0.5, 0.4], 1);
  } else {
    const fit = m ? Math.min((w * 0.96) / iw, (h * 0.97) / ih) : (h * 1.2) / ih, bw = iw * fit * k, bh = ih * fit * k, x = (w - bw) / 2, y = m ? h - bh : h - bh * 0.92;
    tsHit(g, up, key, m || otDemo(n, true), x, y, bw, bh, [k, 0.5, 0.5, p?.dx || 0, p?.dy || 0], 1);
    const sil = tsSil(img), r = Math.max(10, w * 0.018);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, j = r * (0.85 + 0.3 * ((i * 7) % 5) / 4); g.drawImage(sil, x + Math.cos(a) * j, y + Math.sin(a) * j, bw, bh); }
    g.drawImage(img, x, y, bw, bh);
  }
  g.restore();
}
const tsSils = new WeakMap();
function tsSil(img) {
  const v = img._v || 0; let s = tsSils.get(img);
  if (!s || s.v !== v) { const c = s?.c || document.createElement("canvas"), iw = img.videoWidth || img.width, ih = img.videoHeight || img.height, k = Math.min(1, 700 / Math.max(iw, ih)); c.width = Math.ceil(iw * k); c.height = Math.ceil(ih * k); const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); tsSils.set(img, (s = { c, v })); }
  return s.c;
}
/* a tap on the preview swaps that picture alone; drag and corners move and size it */
function tsHit(g, up, key, use, x, y, w, h, z, push) {
  if (!up || HITS.some((h) => h.key === key)) return;
  const tf = up.multiply(g.getTransform()); HITS.push({ key, w, h, use, z, base: 1, push, q: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([u, v]) => { const q = tf.transformPoint(new DOMPoint(u, v)); return [q.x, q.y]; }) });
}
function tsLook() {
  const pal = S.pals[33], names = [T("الورق", "Paper"), T("خلفية الصور", "Photo backing"), T("الأبيض", "White"), T("اللون الثاني", "Second"), T("المميز", "Accent"), T("النص", "Ink"), T("الظل", "Shadow")];
  return `<h2>${T("التصميم", "Design")}</h2><div class="tplrow" style="margin-bottom:12px"><button class="btn ${S.ts < 0 ? "pri" : ""}" data-ts="-1">${T("التسعة بالتناوب", "All nine in turn")}</button>${tsStories.map((_, i) => `<button class="btn ${S.ts === i ? "pri" : ""}" data-ts="${i}">${String(i + 1).padStart(2, "0")}</button>`).join("")}</div>
  <h2>${T("الألوان", "Colours")}</h2><div class="tplrow">${TS_PALS.map((p, i) => `<button class="tplpal ${p.join() === pal.join() ? "on" : ""}" data-p="${i}">${[p[0], p[1], p[4], p[5]].map((c) => `<i style="background:${c}"></i>`).join("")}</button>`).join("")}</div>
  <div class="tplrow" style="margin-top:10px">${names.map((n, i) => `<label class="mu"><input type="color" data-c="${i}" value="${pal[i]}"> ${n}</label>`).join("")}</div>`;
}
