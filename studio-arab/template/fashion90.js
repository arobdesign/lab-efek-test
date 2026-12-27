/* ---------- template 23: "90s fashion sale" (the six "90s Fashion Sale Instagram Stories" MOGRT scenes as one template). FS_DATA holds the layers, shapes, keyframes and text animators read from the six After Effects projects by fashion_extract.py; this is a small player for them. The Animation Composer and Zodostudio presets and the projects' own letter expressions are rebuilt below from their formulas. The six scenes take turns, or one is chosen ---------- */
const PAL23 = [["#7d17da", "#fdeb43", "#00ffd9", "#f117ad", "#19052c"], ["#e8467c", "#fdeb43", "#8ff5ff", "#7a2cff", "#220a18"], ["#1668e3", "#ffe14d", "#6dffb0", "#ff4f9a", "#06132b"], ["#ff6a2b", "#fff06a", "#2ef2d0", "#d81b9c", "#2a0d05"]];
const FS_DATA = __FS_DATA__;
const FS_AR = { "90’s fashion": "موضة التسعينات", "Best Retro": "أفضل ريترو", collections: "تشكيلة", "www.yoursiteurl.com": "www.yoursite.com", "Shop Now": "تسوّق الآن", "Your Store Name": "اسم متجرك", "Dec 12th\nOnline Sale\nstart at 80am": "١٢ ديسمبر\nتخفيضات أونلاين\nمن ٨ صباحاً", "sum-\nmer": "الـ\nصيف", "special\nsale": "عرض\nخاص", "#More than fashion": "#أكثر_من_موضة", "sale 50% off": "خصم ٥٠٪", "find the hype": "اكتشف الجديد", "of 90’s vibes": "أجواء التسعينات", "Rewind to\nthe Classics": "رجعة إلى\nالكلاسيك", Products: "منتجات", "of the week": "الأسبوع", "sale\n20% off": "خصم\n٢٠٪", "Free shipping": "شحن مجاني", "code “save 50%”": "الكود: save50", "Fashion\naesthetic": "ذوق\nالموضة", "sal 50% off": "خصم ٥٠٪", "Clothes Love Us": "ملابس تحبنا", limited: "إصدار", collection: "محدود", blazer: "بليزر", streetwear: "ملابس شارع", "t-shirt": "تيشيرت", shoes: "أحذية", dresses: "فساتين" };
/* the script line of a scene follows the speech */
const FS_HEAD = ["Best Retro", "", "Rewind to\nthe Classics", "Products", "Clothes Love Us", ""];
/* the stickers are our own drawings in the same spirit: the template's picture files are not shipped */
const fsSvg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke="#19052c" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</svg>`;
const fsPuff = (x, y, k, fill) => `<path transform="translate(${x} ${y}) scale(${k})" vector-effect="non-scaling-stroke" fill="${fill}" d="M30 78C8 80 2 52 24 46C18 22 50 10 64 28C72 4 112 4 116 34C142 22 164 48 146 64C160 84 130 98 114 84C100 100 72 98 66 84C54 94 34 92 30 78Z"/>`;
const fsArc = (r, c) => `<path d="M${109 - r} 108A${r} ${r} 0 0 1 ${109 + r} 108" stroke="#19052c" stroke-width="21"/><path d="M${109 - r} 108A${r} ${r} 0 0 1 ${109 + r} 108" stroke="${c}" stroke-width="12"/>`;
const fsHeart = "M50 88C20 66 4 50 4 30C4 4 38 -2 50 22C62 -2 96 4 96 30C96 50 80 66 50 88Z";
const FS_ART = {
  1: [218, 120, () => fsArc(78, "#ff309c") + fsArc(63, "#e8f23a") + fsArc(48, "#35e8c0") + fsArc(33, "#23a8e8") + fsPuff(3, 62, 0.45, "#fff") + fsPuff(140, 62, 0.45, "#fff")],
  2: [222, 156, () => fsPuff(8, 14, 1.3, "#23a8e8") + `<path d="M62 92c14-16 36-4 26 10c-8 9-20 1-14-6M128 70c18-14 40 4 26 18c-10 8-22-2-14-9"/>`],
  3: [259, 262, () => `<path fill="#b13ae8" d="M10 100C50 30 90 6 130 34C170 6 210 30 249 100C220 130 180 110 130 112C80 110 40 130 10 100Z"/><path fill="#19052c" d="M52 92Q130 40 208 92Q130 130 52 92Z"/><path fill="#35e8c0" d="M70 104Q130 78 190 104L188 196C186 232 162 252 130 252C98 252 74 232 72 196Z"/><path d="M130 108V140"/><g fill="#fff">${[0, 72, 144, 216, 288].map((d) => `<circle cx="${130 + 22 * Math.sin((d * Math.PI) / 180)}" cy="${186 - 22 * Math.cos((d * Math.PI) / 180)}" r="17"/>`).join("")}</g><circle cx="130" cy="186" r="12" fill="#e8f23a"/>`],
  4: [250, 226, () => `<g fill="#35e8c0"><path d="M128 74C130 40 140 8 164 10C190 12 178 48 176 92C214 96 238 118 236 150C232 196 190 220 140 214C110 212 90 190 76 172C50 170 8 168 10 150C12 130 52 136 84 126C76 100 88 82 106 92C104 72 118 64 128 74Z"/><path fill="none" d="M84 126c14-8 40-14 52-6M106 92c16-8 34-6 42 6M128 74c14-2 30 6 34 20M92 154c14-6 34-10 48-4"/></g>`],
  5: [203, 252, () => `<path fill="#b13ae8" d="M40 150C30 120 30 92 26 52C22 22 52 18 58 46L68 108C76 96 92 96 98 108C106 98 118 98 124 108L150 30C160 4 190 16 180 44L156 130C186 130 196 158 174 174L150 190C150 222 130 244 98 244H86C54 244 44 216 40 190Z"/><path d="M66 150c10-20 40-22 58-6c10 9 30 4 34-10M84 190c2-22 20-32 40-26M68 108c-4 14-2 24 4 34M98 108v26M124 108l-4 30M48 192c30 14 70 12 102-2"/>`],
  6: [205, 182, () => `<path fill="#e8f23a" d="M94 14H178V128H10C10 98 34 86 68 80C90 76 96 60 94 14Z"/><rect x="90" y="6" width="94" height="24" rx="12" fill="#b13ae8"/><path d="M106 46l26 8M100 66l28 10M90 82l26 14M120 124c6-32 26-50 56-56M140 126c4-20 18-34 36-40"/><rect x="10" y="122" width="180" height="18" fill="#23a8e8"/><path fill="#23a8e8" d="M20 140L4 160Q2 172 18 172L40 142Z"/><g fill="#fff"><circle cx="62" cy="152" r="25"/><circle cx="156" cy="152" r="25"/></g><g fill="#e8f23a"><circle cx="62" cy="152" r="8"/><circle cx="156" cy="152" r="8"/></g>`],
  7: [256, 102, () => `<path d="M104 40Q128 24 152 40" stroke-width="12"/><path d="M104 40Q128 24 152 40" stroke="#35e8c0" stroke-width="6"/>` + [6, 146].map((x) => `<g transform="translate(${x} 6) scale(1.04 .98)"><path vector-effect="non-scaling-stroke" fill="#35e8c0" d="${fsHeart}"/><g transform="translate(10 8) scale(.8)"><path fill="#23a8e8" vector-effect="non-scaling-stroke" d="${fsHeart}"/><path fill="#ff309c" stroke="none" d="M14 48C28 56 30 30 38 34C40 52 56 46 56 28C70 42 66 54 84 44C74 62 62 72 50 80C34 70 22 60 14 48Z"/></g></g>`).join("")],
  8: [166, 121, () => `<g transform="translate(4 6) scale(1.3 1.2)"><path vector-effect="non-scaling-stroke" fill="#ff309c" d="${fsHeart}"/></g><g transform="translate(34 6) scale(1.3 1.2)"><path vector-effect="non-scaling-stroke" fill="#ff309c" d="${fsHeart}"/></g><g fill="#19052c" stroke="none"><circle cx="78" cy="54" r="5"/><circle cx="120" cy="54" r="5"/></g><g fill="#e8f23a" stroke="none"><circle cx="64" cy="68" r="7"/><circle cx="134" cy="68" r="7"/></g><path d="M90 66q9 10 18 0"/>`],
  9: [552, 764, () => `<path fill="#fff" stroke="none" d="M0 276A276 276 0 0 1 552 276V740Q552 764 528 764H24Q0 764 0 740Z"/>`],
  bird: [103, 57, () => `<g fill="#35e8c0" stroke-width="3"><path d="M3 45L25 34C36 30 48 30 56 34C58 22 68 14 80 18C88 20 90 26 90 28L100 30L89 35C86 48 70 54 52 54C36 54 20 52 3 45Z"/><path d="M52 40C36 34 26 20 24 5C34 10 40 10 44 8C46 16 52 18 56 18C62 26 62 36 52 40Z"/></g><circle cx="80" cy="27" r="2.5" fill="#19052c" stroke="none"/>`],
  grids: [1080, 1920, () => `<defs><pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 .5H24M.5 0V24" stroke="#9926f4" stroke-width="2"/></pattern></defs><rect width="1080" height="1920" fill="url(#g)" stroke="none"/>`],
  polygon1: [29, 41, () => `<path fill="#19052c" stroke-width="4" d="M3 4Q3 1 7 3L25 17Q28 20 25 23L7 38Q3 40 3 36Z" />`],
  rectangle11: [556, 96, () => `<path fill="#fff" stroke="none" d="M0 0H556V64Q556 96 524 96H32Q0 96 0 64Z"/>`],
  wave: [368, 190, () => ["#ff309c", "#b13ae8", "#e8f23a", "#35e8c0", "#23a8e8"].map((c, i) => `<path fill="${c}" d="M4 ${16 + i * 29}${"q23 -18 46 0t46 0".repeat(4).slice(0)}v29${"q-23 18 -46 0t-46 0".repeat(4)}Z"/>`).join("")],
};
const fsImg = {};
let fsP = null;
function fashionFonts() {
  const face = (name, src, weight = 400) => new FontFace(name, src, { weight: String(weight), unicodeRange: "U+0000-00FF,U+2000-206F" }).load().then((f) => document.fonts.add(f));
  const web = (file, w = 400) => `url(https://cdn.jsdelivr.net/npm/@fontsource/${file}@5/files/${file}-latin-${w}-normal.woff2)`;
  const pic = (n) => new Promise((ok, no) => { const [w, h, body] = FS_ART[n], i = new Image(); i.onload = () => { fsImg[n] = i; ok(); }; i.onerror = no; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(fsSvg(w, h, body())); });
  /* Hendangan is free for personal use only, so it is not shipped: it is used when installed on this computer, else a free script font stands in */
  return (fsP ||= Promise.all([fonts(), face("SwClimate", web("climate-crisis")), ...[500, 600, 700].map((w) => face("SwPublic", web("public-sans", w), w)), face("SwScript", `local("Hendangan"), local("HendanganRegular"), ${web("pacifico")}`), ...Object.keys(FS_ART).map(pic)]).catch((e) => { fsP = null; console.warn("90s fashion files", e); }));
}
function fsPlace(g, l, t) {
  const tr = l.tr; let p = tr.px !== undefined ? [scVal(tr.px, t), scVal(tr.py, t)] : scVal(tr.p, t) || [0, 0], s = scVal(tr.s, t) || [100, 100], r = scVal(tr.r, t) || 0;
  const a = scVal(tr.a, t) || [0, 0];
  if (l.pop) { /* Animation Composer "bounce in": an overshooting scale */
    const [t0, at, n, sc] = l.pop; if (t < at) { const u = clamp((t - t0) / (at - t0)), m = 1 - fsOver(u, n, 7) * (sc / -100 + 1); s = [s[0] * m, s[1] * m]; }
  }
  if (l.otb) { /* Animation Composer float: the stickers drift and swing */
    const [t0, k, [ax, ay], fx, fy, off, ang, fa, ta] = l.otb, u = t - t0;
    p = [p[0] + ax * k * Math.cos(u * fx), p[1] + ay * k * Math.cos(u * fy + off)]; r += ang * k * Math.cos((u - ta) * fa);
  }
  g.translate(p[0], p[1]); if (r) g.rotate((r * Math.PI) / 180); g.scale(Math.abs(s[0]) < 0.01 ? 0.0001 : s[0] / 100, Math.abs(s[1]) < 0.01 ? 0.0001 : s[1] / 100); g.translate(-a[0], -a[1]);
}
function fsOver(u, f, d) { const y = Math.cos(u * f * Math.PI * 2) / Math.exp(u * d); return u < 0.8 ? y : y * (1 - Math.min(1, (u - 0.8) / 0.2)); }
/* how much one letter is under an animator: i = its place (0 based), n = how many letters count */
function fsAmt(an, i, n, t, E) {
  if (an.kind === "cus") {
    /* the project's own letter expression: the last letter leads and each holds where its entrance ends. Its exit half belongs to the end of the 44 second composition, which a 6 second scene never reaches */
    const K = an.k, step = an.delay / 30, offset = (n - i - 1) * step, peak = K[K.length / 2 - 1][0], at = (u) => scVal({ k: K }, u);
    const v = t > peak + step * n ? at(peak + offset) : at(t - offset);
    return (v * (an.lo + (1 - an.lo) * rnd((i + 1) * 31 + 7))) / 100;
  }
  if (an.kind === "zd") { /* letter by letter fade, from the first letter (style 1) or from the middle out (style 4) */
    if (t < an.in) return 1; if (t > an.at) return 0;
    const half = an.style === 4 ? 2 : 1, spread = n / half - 1 + (n % 2) * (half - 1), tm = an.in + (an.at - an.in) / ((an.delay * spread) / 100 + 1), step = n / half > 1 ? (an.at - tm) / spread : 0;
    const who = an.style === 4 ? Math.floor(Math.abs(i + 1 - (n / 2 + 0.5))) : i;
    return 1 - frBez([0.47, 0, 0.3, 1], clamp((t - step * who - an.in) / (tm - an.in)));
  }
  if (an.kind === "xat") { /* letters spring up one after another */
    if (t >= an.at) return 0;
    const u = clamp((t - an.in) / (an.at - an.in)), d = an.delay / 100 / n, a = 1 - d * (n - 1), ta = i * d;
    return u > ta + a ? 0 : u < ta ? 1 : fsOver((u - ta) / a, an.freq / 100, an.decay / 10);
  }
  if (an.law) { const [t0, at] = an.law, off = -100 + 200 * clamp((t - t0) / (at - t0)); return clamp((((i + 0.5) / n) * 100 - off) / 100); }
  const s = (an.s === undefined ? 0 : scVal(an.s, t)) / 100; return clamp(((i + 1) / n - Math.max(s, i / n)) * n);
}
function fsText(g, l, t, E) {
  const x = l.t, ar = T("ar", "en") === "ar";
  let def = ar ? FS_AR[x.s] || x.s : x.s;
  if (x.s === FS_HEAD[E.story] && (S.title || spoken(E.pi))) { const w = String(S.title || spoken(E.pi)).trim().split(/\s+/), k = x.s.includes("\n") && w.length > 1 ? 2 : 1, per = Math.ceil(w.length / k); def = Array.from({ length: k }, (_, i) => w.slice(i * per, (i + 1) * per).join(" ")).join("\n"); }
  else if (x.s === "www.yoursiteurl.com" && S.cta) def = S.cta;
  else if (x.s === "Your Store Name" && S.tape1) def = S.tape1;
  const { key, str, k } = own(def); if (!str) return;
  const rtl = rtlOf(str), [fam, wt] = x.f.startsWith("Climate") ? ["SwClimate", 400] : x.f.startsWith("Hendangan") ? ["SwScript", 400] : ["SwPublic", /Bold$/.test(x.f) && !/Semi/.test(x.f) ? 700 : /Semi/.test(x.f) ? 600 : 500];
  g.save(); g.font = `${wt} ${x.px}px ${fam},SwLalezar,sans-serif`;
  const lines = str.split(/\r|\n/), width = (s) => g.measureText(s).width;
  /* other words are kept inside the room the original words take */
  const room = Math.max(...x.s.split(/\r|\n/).map(width)) * 1.12, wide = Math.max(1, ...lines.map(width)), z = k * Math.min(1, (room * Math.max(1, k)) / (wide * k));
  g.font = `${wt} ${x.px * z}px ${fam},SwLalezar,sans-serif`;
  const fill = E.col(E.fill || x.fill), ld = (lines.length > 1 ? x.ld * (rtl ? 1.12 : 1) : x.ld) * z, units = [], full = Math.max(1, ...lines.map(width));
  lines.forEach((s, li) => {
    const w = width(s), left = x.j === 7413 ? (rtl ? full - w : 0) : -w / 2; let before = "";
    (rtl ? s.split(/(?<=\s)/) : [...s]).forEach((u) => { const off = width(before), uw = width(u); before += u; units.push({ u, li, x: rtl ? left + w - off - uw / 2 : left + off + uw / 2, y: li * ld }); });
  });
  const nAll = units.length, nInk = units.filter((q) => q.u.trim()).length; let ink = 0;
  g.textBaseline = "alphabetic"; g.textAlign = "center"; g.direction = rtl ? "rtl" : "ltr"; g.fillStyle = fill;
  units.forEach((q, i) => {
    const inkI = ink; if (q.u.trim()) ink++;
    let dx = 0, dy = 0, sx = 1, sy = 1, rot = 0, al = 1;
    for (const an of x.an) {
      const chars = an.kind === "cus" || an.kind === "rg" ? an.by : 1, amt = fsAmt(an, chars === 2 ? inkI : i, chars === 2 ? nInk : nAll, t, E);
      if (!amt) continue;
      if (an.kind === "zd") al *= 1 - clamp(amt); else if (an.kind === "rg") al *= 1 + ((an.op || 0) / 100 - 1) * amt;
      if (an.p) { dx += an.p[0] * amt; dy += an.p[1] * amt; } if (an.sc) { sx *= 1 + (an.sc[0] / 100 - 1) * amt; sy *= 1 + (an.sc[1] / 100 - 1) * amt; }
      if (an.rot) rot += an.rot * amt;
    }
    if (al < 0.01 || Math.abs(sx) < 0.01 || Math.abs(sy) < 0.01 || !q.u.trim()) return;
    /* the titles turn and grow about a point set far to the left of each letter (grouping alignment) */
    const gx = ((x.ga || 0) / 100) * x.px * z;
    g.save(); g.globalAlpha *= clamp(al); g.translate(q.x + gx + dx, q.y + dy); if (rot) g.rotate((rot * Math.PI) / 180); g.scale(sx, sy); g.fillText(q.u, -gx, 0); g.restore();
  });
  const left = x.j === 7413 ? 0 : -full / 2; reg(g, key, left, -x.px * z, full, (lines.length - 1) * ld + x.px * z * 1.3);
  g.restore();
}
/* wave.png moves like a flag (After Effects "Wave Warp") */
function fsWave(g, img, w, h, t) { const n = 46, sw = w / n; for (let i = 0; i < n; i++) { const x = i * sw; g.drawImage(img, (x / w) * img.width, 0, (sw / w) * img.width, img.height, x, 10 * Math.sin((x / 200) * Math.PI * 2 - t * Math.PI * 2), sw + 0.8, h); } }
function fsContent(g, l, t, E) {
  const fx = l.fx, e = fx.fill ? { ...E, fill: fx.fill } : E;
  if (l.k === "s") scShapeLayer(g, l.sh, t, e);
  else if (l.k === "t") fsText(g, l, t, e);
  else if (l.k === "solid") { g.fillStyle = e.col(e.fill || l.col); g.fillRect(0, 0, l.w, l.h); }
  else if (l.k === "i") { const img = fsImg[l.f]; if (!img) return; if (l.f === "wave") fsWave(g, img, l.w, l.h, t); else g.drawImage(img, 0, 0, l.w, l.h); }
  else if (l.k === "m") { const n = l.n - 1; slot(g, "s" + E.story + "m" + l.n, E.src[(n + Math.floor(E.pi / FS_DATA.length)) % E.src.length], 0, 0, l.w, l.h, ZOOM[Math.floor(n / E.src.length) % 4], 1 + 0.05 * clamp(t / 6)); }
  else if (l.k === "c") { const sub = E.data.c[l.c], at = t - (l.st || 0); g.beginPath(); g.rect(0, 0, l.w, l.h); g.clip(); fsComp(g, sub, at, { ...e, end: E.end - (l.st || 0) }); }
}
function fsChain(g, comp, l, t) { if (l.par !== undefined) { const up = scFind(comp, l.par); if (up) fsChain(g, comp, up, t); } fsPlace(g, l, t); }
function fsPlaced(g, comp, l, t, E) { g.save(); fsChain(g, comp, l, t); fsContent(g, l, t, E); g.restore(); }
function fsLayer(g, comp, l, t, E) {
  const alpha = l.tr.o === undefined ? 1 : clamp(scVal(l.tr.o, t) / 100), fx = l.fx; if (alpha <= 0) return;
  if (!fx.line && !fx.sh && alpha >= 1) return fsPlaced(g, comp, l, t, E);
  const m = g.getTransform(), unit = Math.hypot(m.a, m.b);
  const body = frBuf(g); body.setTransform(m); fsPlaced(body, comp, l, t, E);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= alpha;
  const tintOf = (colour, src) => { const c = frBuf(g); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(src, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = E.col(colour); c.fillRect(0, 0, c.canvas.width, c.canvas.height); return c.canvas; };
  let edge = null;
  if (fx.line) { /* the outline is the shape pushed out all round */
    const sil = tintOf(fx.line.c, body.canvas), r = scVal(fx.line.s, t) * unit, o = frBuf(g); o.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 12; i++) o.drawImage(sil, r * Math.cos((i * Math.PI) / 6), r * Math.sin((i * Math.PI) / 6));
    o.drawImage(body.canvas, 0, 0); edge = o.canvas; frPool.push(sil);
  }
  if (fx.sh) { const a = (scVal(fx.sh.a, t) * Math.PI) / 180, d = scVal(fx.sh.d, t) * unit, s = tintOf(fx.sh.c, edge || body.canvas); /* a switched-off fill also hides the shadow behind the letters */
    if (l.hollow) { const k = s.getContext("2d"); k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = "destination-out"; k.drawImage(body.canvas, Math.cos(a) * d, -Math.sin(a) * d); k.restore(); }
    g.save(); g.globalAlpha *= scVal(fx.sh.o, t) / 100; g.drawImage(s, -Math.cos(a) * d, Math.sin(a) * d); g.restore(); frPool.push(s); }
  if (l.hollow && edge) { const c = frBuf(g); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(edge, 0, 0); c.globalCompositeOperation = "destination-out"; c.drawImage(body.canvas, 0, 0); g.drawImage(c.canvas, 0, 0); frPool.push(c.canvas, edge); }
  else if (edge) { g.drawImage(edge, 0, 0); frPool.push(edge); } else g.drawImage(body.canvas, 0, 0);
  g.restore(); frPool.push(body.canvas);
}
function fsComp(g, comp, t, E) {
  for (let i = comp.l.length - 1; i >= 0; i--) {
    const l = comp.l[i]; if (l.off || t < l.in || t >= l.out) continue;
    if (l.matte === undefined) { fsLayer(g, comp, l, t, E); continue; }
    const mask = scFind(comp, l.matte), m = g.getTransform();
    const body = frBuf(g); body.setTransform(m); fsLayer(body, comp, l, t, E);
    const cut = frBuf(g); cut.setTransform(m); if (mask && t >= mask.in && t < mask.out) fsLayer(cut, comp, mask, t, E);
    body.setTransform(1, 0, 0, 1, 0, 0); body.globalCompositeOperation = "destination-in"; body.drawImage(cut.canvas, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(body.canvas, 0, 0); g.restore(); frPool.push(body.canvas, cut.canvas);
  }
}
function fashionPages(g, t) {
  const P = pages(); let pi = P.findIndex((p) => t >= p.a && t < p.b); if (pi < 0) pi = P.length - 1;
  const speed = pace(P[pi]), a = Math.min(43, (t - P[pi].a) * speed), story = S.fash >= 0 ? S.fash : pi % FS_DATA.length, data = FS_DATA[story], s = segAt(t), pal = S.pals[22];
  const roles = [["#7d17da", "#480f7c"], ["#fdeb43", "#fce616"], ["#00ffd9"], ["#f117ad", "#f9217d", "#ff309c"], ["#19052c"]], tone = {};
  roles.forEach((list, i) => list.forEach((c, j) => { tone[c] = pal[i] === PAL23[0][i] ? c : j && i === 0 ? fsDark(pal[0]) : pal[i]; }));
  const E = { data, story, pi, end: Math.max(3, (P[pi].b - P[pi].a) * speed), src: sources(), col: (c) => tone[c] || c };
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  g.fillStyle = pal[0]; g.fillRect(0, 0, W, H);
  fsComp(g, data.c[data.root], a, E);
  /* where each scene has room for the spoken words */
  if (s && !S.capOff) {
    const box = [[110, 1290, 860, 170, 52], [90, 1700, 900, 170, 52], [110, 1330, 860, 170, 50], [110, 1330, 860, 170, 50], [110, 1300, 860, 170, 52], [110, 1590, 860, 170, 52]][story];
    g.fillStyle = "rgba(25,5,44,.72)"; g.beginPath(); g.roundRect(box[0] - 24, box[1] - 6, box[2] + 48, box[3] + 12, 30); g.fill();
    caption(g, s, t, box, { accent: pal[1], text: "#ffffff", bg1: pal[4] });
  }
  /* the originals carry no logo: only the person's own is added */
  if (S.logoOn && S.logo && S.logo.src !== LOGO_URL) { const f = Math.min(180 / S.logo.width, 64 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; g.globalAlpha = ez((a - 0.5) / 0.8); g.drawImage(S.logo, 540 - lw / 2, 62 - lh / 2, lw, lh); g.globalAlpha = 1; }
  g.restore();
}
function fsDark(h) { const n = parseInt(h.slice(1), 16); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * 0.57).toString(16).padStart(2, "0")).join(""); }

