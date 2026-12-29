/* Sawalef poster templates: three 9:16 "poster" looks built from loose elements, with 2.5D parallax.
   Every element draws itself around (0,0) in 1080x1920 units, so it can sit on any video. All art is drawn here;
   all words are our own. window.POSTERS = { W, H, fonts, elements, templates } */
(function () {
  const W = 1080, H = 1920, TAU = Math.PI * 2;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const out = (v) => 1 - Math.pow(1 - clamp(v), 3);
  const back = (v) => { v = clamp(v) - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; };
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const isAr = (s) => /[\u0590-\u08FF]/.test(s);
  const FONT = {
    tall: '400 {}px PAnton, PCairo, sans-serif', heavy: '900 {}px PCairo, PInter, sans-serif', wide: '400 {}px PArchivo, PCairo, sans-serif',
    hand: '700 {}px PCaveat, PRuqaa, cursive', brush: '400 {}px PMarker, PLalezar, cursive', text: '700 {}px PInter, PCairo, sans-serif',
  };
  const font = (k, px) => FONT[k].replace("{}", Math.round(px));
  function setText(g, str, kind, px, maxW) {
    g.direction = isAr(str) ? "rtl" : "ltr"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(kind, px);
    const w = g.measureText(str).width; if (maxW && w > maxW) { px *= maxW / w; g.font = font(kind, px); }
    return px;
  }
  function write(g, str, x, y, kind, px, color, maxW) { g.fillStyle = color; px = setText(g, str, kind, px, maxW); g.fillText(str, x, y); return px; }
  function shadow(g, blur = 30, y = 18, c = "rgba(0,0,0,.5)") { g.shadowColor = c; g.shadowBlur = blur; g.shadowOffsetY = y; g.shadowOffsetX = 0; }
  const noShadow = (g) => { g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0; };

  /* ---------- grain and paper, made once ---------- */
  const sprites = new Map();
  /* a w x h picture painted once around its middle, then stamped */
  function sprite(g, key, w, h, fn) {
    let c = sprites.get(key);
    if (!c) { c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); const k = c.getContext("2d"); k.translate(w / 2, h / 2); fn(k); sprites.set(key, c); if (sprites.size > 40) sprites.delete(sprites.keys().next().value); }
    g.drawImage(c, -w / 2, -h / 2, w, h);
  }
  const cache = {};
  function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function grain() {
    if (cache.grain) return cache.grain;
    const c = canvas(270, 480), g = c.getContext("2d"), d = g.createImageData(270, 480);
    for (let i = 0; i < d.data.length; i += 4) { const v = rnd(i) > 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = rnd(i + 7) * 26; }
    g.putImageData(d, 0, 0); return (cache.grain = c);
  }
  /* a rectangle with torn edges, centred */
  function torn(g, w, h, seed = 1, j = 10) {
    const x = -w / 2, y = -h / 2; let k = seed * 50; g.beginPath(); g.moveTo(x, y);
    const edge = (x0, y0, x1, y1, nx, ny) => { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 34)); for (let i = 1; i <= n; i++) { const u = i / n, o = (rnd(k++) - 0.5) * j; g.lineTo(x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o); } };
    edge(x, y, x + w, y, 0, 1); edge(x + w, y, x + w, y + h, 1, 0); edge(x + w, y + h, x, y + h, 0, 1); edge(x, y + h, x, y, 1, 0); g.closePath();
  }
  /* fake 3D: the shape is stacked into a side wall, then the face gets a gradient and a gloss line */
  function extrude(g, path, depth, face0, face1, side, size, white = 0) {
    g.save(); g.lineJoin = "round";
    g.save(); shadow(g, 34, 26); g.translate(depth * 0.55, depth); g.fillStyle = side; path(g); g.fill(); g.restore();
    for (let i = depth; i > 0; i -= 2) { g.save(); g.translate(i * 0.55, i); g.fillStyle = side; path(g); g.fill(); g.restore(); }
    if (white) { path(g); g.strokeStyle = "#fff"; g.lineWidth = white; g.stroke(); }
    const gr = g.createLinearGradient(-size * 0.4, -size * 0.6, size * 0.4, size * 0.6); gr.addColorStop(0, face0); gr.addColorStop(1, face1); g.fillStyle = gr; path(g); g.fill();
    g.save(); path(g); g.clip(); g.translate(6, 9); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 7; path(g); g.stroke(); g.restore();
    g.restore();
  }
  /* a hand-drawn line that draws itself */
  function stroke(g, pts, p, color, lw) {
    if (p <= 0) return; g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = "round"; g.lineJoin = "round";
    const P = []; for (let i = 0; i < pts.length - 1; i++) for (let u = 0; u < 1; u += 0.1) P.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u + (rnd(i * 9 + u * 90) - 0.5) * 3, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u + (rnd(i * 5 + u * 70) - 0.5) * 3]);
    P.push(pts[pts.length - 1]); g.beginPath(); P.slice(0, Math.max(2, Math.ceil(P.length * p))).forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); g.restore();
  }
  function bez(a, b, c, n = 14) { const r = []; for (let i = 0; i <= n; i++) { const u = i / n; r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]]); } return r; }

  /* ---------- the person (photo or video, already cut out or not) ---------- */
  const sil = new WeakMap();
  function silhouette(img, color) {
    let m = sil.get(img); if (!m) sil.set(img, (m = {}));
    const v = img._v || 0;
    if (!m[color] || m[color].v !== v) { const c = m[color]?.c || canvas(1, 1); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "source-over"; m[color] = { c, v }; }
    return m[color].c;
  }
  /* drawn w wide, its bottom middle at (0,0); style: torn (paper edge), sketch (yellow pencil line), glow */
  const rims = new WeakMap();
  function person(g, img, w, style, t = 0) {
    if (!img) return; const h = (w * img.height) / img.width, v = img._v || 0, j = style === "sketch" ? Math.floor(t * 8) % 3 : 0, key = style + j + ":" + Math.round(w);
    let m = rims.get(img); if (!m) rims.set(img, (m = {}));
    let r = m[key];
    if (!r || r.v !== v) {
      const pad = 90, c = r?.c || canvas(1, 1); c.width = Math.ceil((w + pad * 2) / 2); c.height = Math.ceil((h + pad * 2) / 2); const k = c.getContext("2d"); k.setTransform(0.5, 0, 0, 0.5, pad / 2, pad / 2);
      const ring = (color, n, rad) => { const sil_ = silhouette(img, color); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, d = rad(i); k.drawImage(sil_, Math.cos(a) * d, Math.sin(a) * d, w, h); } };
      if (style === "torn") { k.save(); shadow(k, 20, 7); k.drawImage(silhouette(img, "#f3efe6"), 0, 0, w, h); k.restore(); ring("#f3efe6", 22, (i) => 11 + rnd(i + 3) * 9); }
      else if (style === "sketch") { ring("#ffd93b", 16, (i) => 14 + rnd(i + j) * 4); ring("#0b1518", 12, () => 8); }
      else if (style === "glow") { k.save(); shadow(k, 36, 0, "rgba(255,170,60,.85)"); k.drawImage(silhouette(img, "#c9772e"), 0, 0, w, h); k.restore(); }
      m[key] = r = { c, v, pad };
    }
    g.drawImage(r.c, -w / 2 - r.pad, -h - r.pad, r.c.width * 2, r.c.height * 2); g.drawImage(img, -w / 2, -h, w, h);
  }

  /* ---------- elements ---------- */
  const E = [];
  const el = (id, tpl, en, ar, box, def, draw) => { E.push({ id, tpl, en, ar, box, def, draw }); };
  const byId = (id) => E.find((e) => e.id === id);
  const L = (o, k) => (o.ar ? o[k + "_ar"] ?? o[k] : o[k]);
  const HIT = { "rw-year": [780, 390, 0], "rw-label": [620, 130, 0], "rw-note": [360, 210, 35], "rw-stat": [380, 200, 0], "rw-scribble": [400, 250, 0], caption: [900, 180, 0], "rec-badge": [260, 140, 0], "rec-title": [880, 520, 0], "rec-sub": [820, 150, 0], brand: [300, 150, 0], "wr-brush": [740, 280, 0], "wr-big": [780, 300, 0], "wr-strip": [640, 170, 0], tag: [280, 130, 0] };
  function use(g, id, t, o) {
    const e = byId(id), p = Object.assign({}, e.def, o), b = HIT[id];
    if (!p.edit || !b) return e.draw(g, t, p);
    p.edit(g, L(p, "text").split("|").join("\n"), [-b[0] / 2, b[2] - b[1] / 2, b[0], b[1]], (str) => e.draw(g, t, Object.assign(p, { text: str, text_ar: str })));
  }

  /* --- year rewind --- */
  el("rw-year", "rewind", "Cut-paper year that flips", "سنة بقصاصات ورق", [820, 620], { text: "2026", text_ar: "٢٠٢٦" }, (g, t, o) => {
    const d = Array.from(L(o, "text")), last = d.pop(), set = ["0123456789", "٠١٢٣٤٥٦٧٨٩"].find((x) => x.includes(last)), old = set ? set[(set.indexOf(last) + 9) % 10] : last;
    const slot = Math.min(190, 760 / (d.length + 1)), x0 = -((d.length) * slot) / 2;
    d.forEach((c, i) => {
      const p = back((t - 0.15 - i * 0.13) / 0.45); if (!p) return; g.save(); g.translate(x0 + i * slot, (1 - p) * -260); g.rotate([-0.07, 0.03, -0.02][i % 3]); g.globalAlpha *= clamp(p * 2);
      if (i === 0) { g.save(); shadow(g, 30, 16); g.fillStyle = o.paper || "#f1ece0"; torn(g, 220, 380, 4, 12); g.fill(); g.restore(); write(g, c, 0, 14, "tall", 340, "#171310"); }
      else { shadow(g, 20, 10); write(g, c, 0, 20, "tall", 340, "#e9e2d2"); }
      g.restore();
    });
    const u = out((t - 1.3) / 0.7), lx = x0 + d.length * slot;
    g.save(); g.translate(lx, 0); g.save(); g.beginPath(); g.rect(-130, -340, 260, 650); g.clip(); shadow(g, 20, 10);
    g.globalAlpha *= out((t - 0.55) / 0.3);
    write(g, old, 0, 20 - 205 * u, "tall", 340 - 150 * u, `rgba(233,226,210,${1 - 0.55 * u})`);
    write(g, last, 0, 390 - 280 * u, "tall", 340, "#e9e2d2"); g.restore(); g.restore();
  });
  el("rw-label", "rewind", "REWIND bar with arrows", "شريط الإرجاع", [620, 150], { text: "REWIND", text_ar: "شريط السنة" }, (g, t, o) => {
    const p = out(t / 0.5); if (!p) return; const str = L(o, "text"), ar = isAr(str); g.save(); g.globalAlpha *= p; g.translate((1 - p) * 260, 0); shadow(g, 18, 8);
    g.direction = ar ? "rtl" : "ltr"; setText(g, str, "heavy", 100, 420); const w = g.measureText(str).width; g.fillStyle = o.accent || "#ffc63a"; g.fillText(str, 55, 0);
    g.fillStyle = "#f6f1e4"; const x = 55 - w / 2 - 40, beat = 6 * Math.abs(Math.sin(t * 6));
    for (let i = 0; i < 2; i++) { const ax = x - i * 44 - beat; g.beginPath(); g.moveTo(ax, -30); g.lineTo(ax - 42, 0); g.lineTo(ax, 30); g.closePath(); g.fill(); }
    g.restore();
  });
  el("rw-note", "rewind", "Handwritten note with arrow", "ملاحظة بخط اليد وسهم", [420, 330], { text: "big|thanks!", text_ar: "شكراً|لكم!", dir: 1 }, (g, t, o) => {
    const lines = L(o, "text").split(/[|\n]/), p = out(t / 0.6); g.save(); g.rotate(-0.05 * o.dir); g.globalAlpha *= p;
    lines.forEach((s, i) => { shadow(g, 10, 4); write(g, s, i * 12, i * 74 + (1 - p) * 30, "hand", 86, "#fbf6ea", 380); }); noShadow(g);
    const d = o.dir, pts = bez([-120 * d, -55], [-190 * d, -190], [-45 * d, -195]); stroke(g, pts, out((t - 0.4) / 0.7), "#fbf6ea", 6);
    if (t > 1.05) stroke(g, [[-76 * d, -220], [-42 * d, -195], [-80 * d, -175]], out((t - 1.05) / 0.25), "#fbf6ea", 6);
    g.restore();
  });
  el("rw-stat", "rewind", "Counting achievement number", "رقم إنجاز يعدّ", [380, 220], { text: "120+|videos made", text_ar: "+١٢٠|فيديو نشرناه" }, (g, t, o) => {
    const p = back(t / 0.5); if (!p) return; const [head, ...rest] = L(o, "text").split(/[|\n]/); g.save(); g.scale(p, p); g.rotate(-0.06);
    const AD = "٠١٢٣٤٥٦٧٨٩", n = head.replace(/[0-9٠-٩]+/, (m) => { const east = AD.includes(m[0]), v = +m.replace(/[٠-٩]/g, (c) => AD.indexOf(c)), k = String(Math.round(v * out(t / 1.4))); return east ? k.replace(/\d/g, (c) => AD[c]) : k; });
    shadow(g, 14, 6); g.direction = "ltr"; g.fillStyle = o.accent || "#ffc63a"; setText(g, n, "hand", 110, 380); g.direction = "ltr"; g.fillText(n, 0, -34); write(g, rest.join(" "), 0, 52, "hand", 66, "#fbf6ea", 380); g.restore();
  });
  el("rw-scribble", "rewind", "Small handwritten diary", "يوميات بخط صغير", [400, 260], { text: "early mornings, late edits|12 projects finished|1 studio built from zero|and a lot of coffee", text_ar: "صباحات مبكرة ومونتاج متأخر|أنهينا ١٢ مشروعاً|وبنينا استوديو من الصفر|مع قهوة كثيرة" }, (g, t, o) => {
    g.save(); g.rotate(-0.03); L(o, "text").split(/[|\n]/).forEach((s, i) => { const p = out((t - i * 0.18) / 0.5); g.globalAlpha = 0.82 * p; write(g, s, (1 - p) * 40, (i - 1.5) * 54, "hand", 44, "#fbf6ea", 380); }); g.restore();
  });
  el("rw-card", "rewind", "Collage photo card", "بطاقة صورة للكولاج", [340, 430], { img: null, tilt: 0 }, (g, t, o) => {
    g.save(); g.rotate(o.tilt); shadow(g, 26, 14); g.fillStyle = "#d9cfbb"; torn(g, 320, 400, 9, 14); g.fill(); noShadow(g);
    g.beginPath(); g.rect(-140, -180, 280, 320); g.clip(); g.fillStyle = "#4a3a30"; g.fillRect(-140, -180, 280, 320);
    const iw = o.img && (o.img.videoWidth || o.img.width), ih = o.img && (o.img.videoHeight || o.img.height); if (iw) { const k = Math.max(280 / iw, 320 / ih) * 1.12; g.filter = "sepia(.85) contrast(1.05) brightness(.82)"; g.drawImage(o.img, (-iw * k) / 2, -180 - (ih * k - 320) * 0.65, iw * k, ih * k); }
    g.restore();
  });
  el("caption", "shared", "Two-line caption", "عنوان سفلي بسطرين", [900, 190], { text: "THE MOMENTS THAT|MADE OUR YEAR", text_ar: "اللحظات التي|صنعت سنتنا" }, (g, t, o) => {
    L(o, "text").split(/[|\n]/).forEach((s, i) => { const p = out((t - i * 0.14) / 0.5); if (!p) return; g.save(); g.globalAlpha *= p; shadow(g, 22, 5, "rgba(0,0,0,.8)"); write(g, s, 0, i * 68 - 34 + (1 - p) * 40, "text", 56, "#fff", 900); g.restore(); });
  });

  /* --- how to (camera) --- */
  el("rec-frame", "howto", "Camera corner frame", "إطار زوايا الكاميرا", [960, 1740], {}, (g, t) => {
    const p = out(t / 0.6), w = 930 + (1 - p) * 160, h = 1700 + (1 - p) * 260; g.save(); g.globalAlpha *= p; g.strokeStyle = "#f5f7f8"; g.lineWidth = 7;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo((sx * w) / 2, (sy * h) / 2 - sy * 70); g.lineTo((sx * w) / 2, (sy * h) / 2); g.lineTo((sx * w) / 2 - sx * 70, (sy * h) / 2); g.stroke(); }
    g.restore();
  });
  el("rec-badge", "howto", "Blinking REC with timer", "علامة تسجيل مع عدّاد", [320, 150], { text: "REC", text_ar: "تسجيل" }, (g, t, o) => {
    const str = L(o, "text"); g.save(); g.globalAlpha *= out(t / 0.4); const px = setText(g, str, "text", 58), w = g.measureText(str).width, d = isAr(str) ? 1 : -1;
    g.fillStyle = "#fff"; g.fillText(str, -d * 24, -20);
    if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(d * (w / 2 + 6), -20, 19, 0, TAU); g.fill(); }
    const s = Math.floor(t), f = Math.floor((t % 1) * 30), two = (n) => String(n).padStart(2, "0"); g.direction = "ltr"; g.font = "500 34px monospace"; g.fillStyle = "#c9d3d6"; g.fillText(`00:${two(s)}:${two(f)}`, 0, 38); g.restore();
  });
  el("rec-title", "howto", "Three-line title with record dot", "عنوان بثلاثة أسطر ونقطة تسجيل", [900, 540], { text: "HOW TO|SHOOT|BETTER", text_ar: "كيف تصوّر|فيديو|باحتراف" }, (g, t, o) => {
    const [a, b, c] = L(o, "text").split(/[|\n]/), ar = isAr(b);
    const line = (i, fn, y) => { const p = back((t - i * 0.16) / 0.45); if (!p) return; g.save(); g.translate(0, y); g.scale(1.7 - 0.7 * p, 1.7 - 0.7 * p); g.globalAlpha *= clamp(p * 1.5); shadow(g, 16, 10); fn(); g.restore(); };
    line(0, () => write(g, a, 0, 0, "wide", ar ? 100 : 92, "#f7f4ee", 760), -175);
    line(1, () => {
      const px = setText(g, b, "wide", ar ? 210 : 196, 800), i = ar ? -1 : b.indexOf("O");
      if (i < 0) { const w = g.measureText(b).width; g.fillStyle = "#ef3a2d"; g.fillText(b, ar ? 45 : 0, 0); g.beginPath(); g.arc(-w / 2 - 25, 0, 40 + 3 * Math.sin(t * 6), 0, TAU); g.fill(); return; }
      const all = g.measureText(b).width, pre = g.measureText(b.slice(0, i)).width, ow = g.measureText("O").width; g.textAlign = "left"; g.fillStyle = "#ef3a2d";
      g.fillText(b.slice(0, i), -all / 2, 0); g.fillText(b.slice(i + 1), -all / 2 + pre + ow, 0); g.beginPath(); g.arc(-all / 2 + pre + ow / 2, -px * 0.02, ow * 0.45 * (1 + 0.04 * Math.sin(t * 6)), 0, TAU); g.fill();
    }, 0);
    line(2, () => write(g, c, 0, 0, "wide", ar ? 150 : 168, "#f7f4ee", 820), ar ? 205 : 172);
  });
  const qShape = (s) => (g) => {
    g.beginPath(); g.moveTo(-0.34 * s, -0.22 * s); g.bezierCurveTo(-0.34 * s, -0.62 * s, 0.36 * s, -0.64 * s, 0.36 * s, -0.22 * s);
    g.bezierCurveTo(0.36 * s, 0.02 * s, 0.1 * s, 0.01 * s, 0.1 * s, 0.2 * s); g.lineTo(-0.11 * s, 0.2 * s); g.bezierCurveTo(-0.12 * s, -0.08 * s, 0.13 * s, -0.08 * s, 0.13 * s, -0.23 * s);
    g.bezierCurveTo(0.13 * s, -0.39 * s, -0.11 * s, -0.39 * s, -0.11 * s, -0.2 * s); g.closePath(); g.moveTo(0.13 * s, 0.39 * s); g.arc(0, 0.39 * s, 0.13 * s, 0, TAU);
  };
  el("q-3d", "howto", "Gold 3D question mark", "علامة استفهام ذهبية 3D", [240, 320], { size: 300, rot: 0 }, (g, t, o) => {
    const p = back(t / 0.55); if (!p) return; g.save(); g.scale(p, p); g.rotate(o.rot + 0.09 * Math.sin(t * 2.2 + o.rot * 9)); g.translate(0, 9 * Math.sin(t * 2.6 + o.rot * 5)); if (o.ar) g.scale(-1, 1);
    sprite(g, "q" + o.size, o.size * 1.5, o.size * 1.8, (k) => extrude(k, qShape(o.size), o.size * 0.085, "#ffe866", "#d99a06", "#8a5a02", o.size, o.size * 0.035)); g.restore();
  });
  el("spark", "howto", "Hand-drawn attention lines", "خطوط انتباه مرسومة", [200, 200], { color: "#ffd93b" }, (g, t, o) => {
    const p = out(t / 0.4), j = 1 + 0.06 * Math.sin(t * 9); g.scale(j, j);
    stroke(g, [[-20, -30], [-44, -90]], p, o.color, 9); stroke(g, [[-44, -6], [-100, -20]], p, o.color, 9); stroke(g, [[-38, 24], [-92, 48]], p, o.color, 9);
  });
  el("rec-sub", "howto", "Subtitle pair, camera style", "سطران بأسلوب الكاميرا", [800, 150], { text: "PHONE FILMING BASICS|THREE SIMPLE STEPS", text_ar: "أساسيات التصوير بالجوال|ثلاث خطوات بسيطة" }, (g, t, o) => {
    const [a, b] = L(o, "text").split(/[|\n]/), type = (s, p) => (isAr(s) ? s : s.slice(0, Math.ceil(s.length * p)));
    shadow(g, 16, 4, "rgba(0,0,0,.85)"); const p = clamp(t / 0.8), q = clamp((t - 0.6) / 0.7); g.save(); if (isAr(a)) g.globalAlpha *= p; if (p) write(g, type(a, p), 0, -28, "text", 52, "#f4f6f7", 820); if (q) write(g, type(b, q), 0, 40, "text", 42, "#cfd8db", 780); g.restore();
  });
  el("brand", "howto", "Stacked brand tag", "اسم العلامة", [260, 150], { text: "YOUR|BRAND", text_ar: "اسم|علامتك" }, (g, t, o) => {
    const p = back(t / 0.5); if (!p) return; g.scale(p, p); L(o, "text").split(/[|\n]/).forEach((s, i) => write(g, s, 0, i * 62 - 31, "tall", 70, "#ffd93b", 300));
  });

  /* --- warning --- */
  el("wr-brush", "warning", "Brush-painted top word", "كلمة علوية بفرشاة", [760, 320], { text: "BAD", text_ar: "احذر", color: "#ffc928" }, (g, t, o) => {
    const str = L(o, "text"), p = out(t / 0.55); if (!p) return; g.save(); g.rotate(-0.045); g.beginPath(); const rtl = isAr(str); g.rect(rtl ? 450 - 900 * p : -450, -240, 900 * p, 480); g.clip();
    sprite(g, "brush" + str + o.color, 900, 480, (k) => { shadow(k, 14, 10); const px = write(k, str, 0, 0, "brush", 280, o.color, 720); noShadow(k);
      const c = canvas(900, 420), x = c.getContext("2d"); x.direction = rtl ? "rtl" : "ltr"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = font("brush", px); x.fillStyle = "#000"; x.fillText(str, 450, 210);
      x.globalCompositeOperation = "source-in"; for (let i = 0; i < 420; i++) { x.fillStyle = "rgba(120,62,0,.55)"; x.fillRect(rnd(i) * 900, rnd(i + 900) * 420, 2 + rnd(i + 5) * 5, 2 + rnd(i + 8) * 9); } k.drawImage(c, -450, -210); });
    g.restore();
  });
  el("wr-big", "warning", "Huge white word", "كلمة كبيرة بيضاء", [800, 330], { text: "AUDIO", text_ar: "الضجيج" }, (g, t, o) => {
    const p = back(t / 0.45); if (!p) return; g.save(); g.scale(2 - p, 2 - p); g.globalAlpha *= clamp(p * 1.4); shadow(g, 30, 16); g.direction = isAr(L(o, "text")) ? "rtl" : "ltr";
    write(g, L(o, "text"), 0, 0, "tall", isAr(L(o, "text")) ? 280 : 330, "#f4f1ea", 760); g.restore();
  });
  el("wr-strip", "warning", "Yellow label sticker", "ملصق أصفر", [640, 160], { text: "KILLS VIEWS", text_ar: "يقتل المشاهدات", color: "#ffc928" }, (g, t, o) => {
    const str = L(o, "text"), p = out(t / 0.45); if (!p) return; g.save(); g.rotate(-0.055); setText(g, str, "tall", 118, 580); const w = g.measureText(str).width + 56;
    g.beginPath(); g.rect(-w / 2, -90, w * p, 180); g.clip(); shadow(g, 20, 10); g.fillStyle = o.color; g.fillRect(-w / 2, -72, w, 144); noShadow(g); g.fillStyle = "#1c100a"; g.fillText(str, 0, 6); g.restore();
  });
  const tri = (s) => (g) => { const r = s * 0.1, P = [[0, -0.48 * s], [0.52 * s, 0.4 * s], [-0.52 * s, 0.4 * s]]; g.beginPath(); g.moveTo((P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2); for (let i = 0; i < 3; i++) g.arcTo(...P[i], ...P[(i + 1) % 3], r); g.closePath(); };
  el("warn-3d", "warning", "3D warning triangle", "مثلث تحذير 3D", [320, 300], { size: 280, rot: 0 }, (g, t, o) => {
    const p = back(t / 0.55); if (!p) return; const s = o.size; g.save(); g.scale(p, p); g.rotate(o.rot + 0.07 * Math.sin(t * 2.4 + o.rot * 7)); g.translate(0, 10 * Math.sin(t * 2 + o.rot * 3));
    sprite(g, "tri" + s, s * 1.6, s * 1.6, (g) => {
    extrude(g, tri(s), s * 0.09, "#ffd93b", "#f0a000", "#9a5b00", s);
    g.fillStyle = "#3a2312"; g.beginPath(); g.moveTo(-0.065 * s, -0.17 * s); g.quadraticCurveTo(0, -0.23 * s, 0.065 * s, -0.17 * s); g.lineTo(0.032 * s, 0.13 * s); g.quadraticCurveTo(0, 0.16 * s, -0.032 * s, 0.13 * s); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 0.25 * s, 0.062 * s, 0, TAU); g.fill();
    }); g.restore();
  });
  el("x-3d", "warning", "3D red X button", "زر خطأ أحمر 3D", [260, 280], { size: 240 }, (g, t, o) => {
    const p = back(t / 0.5); if (!p) return; const s = o.size; g.save(); g.scale(p, p); g.translate(0, 8 * Math.sin(t * 2.8));
    sprite(g, "x" + s, s * 1.6, s * 1.6, (k) => extrude(k, (c) => { c.beginPath(); c.arc(0, 0, s / 2, 0, TAU); }, s * 0.09, "#ff6a5c", "#b90f14", "#5a070c", s));
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = s * 0.03; g.beginPath(); g.arc(0, 0, s * 0.38, 0, TAU); g.stroke();
    g.strokeStyle = "#fff"; g.lineWidth = s * 0.09; g.lineCap = "round"; const k = s * 0.14; g.rotate((1 - out((t - 0.2) / 0.4)) * 2); g.beginPath(); g.moveTo(-k, -k); g.lineTo(k, k); g.moveTo(k, -k); g.lineTo(-k, k); g.stroke(); g.restore();
  });
  el("tape", "warning", "Moving hazard tape", "شريط تحذير متحرك", [1080, 200], { len: 1500, angle: 0.3, dir: 1 }, (g, t, o) => {
    const p = out(t / 0.6); if (!p) return; const w = o.len, h = 108; g.save(); g.rotate(o.angle); g.translate((1 - p) * -w * o.dir, 0); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(-w / 2 + 4, -h / 2 + 14, w, h); g.fillStyle = "#ffc420"; g.fillRect(-w / 2, -h / 2, w, h);
    g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); g.fillStyle = "#1d1610"; const off = (((t * 60 * o.dir) % 130) + 130) % 130;
    for (let x = -w / 2 - 260 + off; x < w / 2 + 130; x += 130) { g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 62, h / 2); g.lineTo(x + 62 + h, -h / 2); g.lineTo(x + h, -h / 2); g.closePath(); g.fill(); }
    g.restore();
  });
  el("tag", "warning", "Small side label", "وسم جانبي صغير", [280, 130], { text: "NOISY|ROOM", text_ar: "غرفة|مزعجة" }, (g, t, o) => {
    const p = out(t / 0.5); if (!p) return; g.save(); g.globalAlpha *= p; g.translate(0, (1 - p) * 30); shadow(g, 14, 4, "rgba(0,0,0,.8)"); L(o, "text").split(/[|\n]/).forEach((s, i) => write(g, s, i * 14, i * 50 - 25, "text", 46, "#fff4e2", 270)); g.restore();
  });
  el("cross", "warning", "Scribbled cross marks", "علامات خطأ مرسومة", [160, 200], { color: "#ffc928" }, (g, t, o) => {
    const p = out(t / 0.5); stroke(g, [[-36, -40], [34, 36]], p, o.color, 13); stroke(g, [[30, -44], [-32, 40]], p, o.color, 13); stroke(g, [[-60, 62], [-34, 88]], p, o.color, 9); stroke(g, [[-34, 62], [-60, 88]], p, o.color, 9);
  });

  /* ---------- the three templates ---------- */
  /* camera: a slow drift; a layer of depth z moves and grows by z, so near things slide over far ones */
  function cam(t, dur) { const u = t / dur; return { x: Math.sin(u * TAU * 0.75 - 0.9), y: Math.cos(u * TAU * 0.6) * 0.5, z: out(u) * 0.6 + u * 0.4, punch: Math.pow(1 - clamp(t / 0.7), 3) }; }
  function layer(g, C, z, fn) {
    g.save(); const s = 1 + z * 0.1 * C.z + z * 0.16 * C.punch; g.translate(W / 2 + C.x * z * 78, H / 2 + C.y * z * 50); g.scale(s, s); g.translate(-W / 2, -H / 2); fn(); g.restore();
  }
  function at(g, x, y, k, fn) { g.save(); g.translate(x, y); if (k !== 1) g.scale(k, k); fn(); g.restore(); }
  function finish(g, t, vignette) {
    const v = g.createRadialGradient(W / 2, H * 0.45, 500, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(0,0,0,${vignette})`); g.fillStyle = v; g.fillRect(0, 0, W, H);
    const n = grain(), ox = Math.floor(rnd(Math.floor(t * 12)) * 40), oy = Math.floor(rnd(Math.floor(t * 12) + 9) * 40); g.save(); g.globalAlpha = 0.55; g.drawImage(n, -ox * 4, -oy * 4, W + 160, H + 160); g.restore();
  }
  function bottomFade(g, color, from = 1400) { const gr = g.createLinearGradient(0, from, 0, H); gr.addColorStop(0, color + "00"); gr.addColorStop(1, color + "f0"); g.fillStyle = gr; g.fillRect(-80, from, W + 160, H - from + 80); }
  function soft(g, px, fn, key) {
    let c = sprites.get(key);
    if (!c) { const k = 1 / Math.max(2, px); c = canvas(Math.round((W + 240) * k), Math.round((H + 240) * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 120 * k, 120 * k); fn(x); sprites.set(key, c); }
    g.drawImage(c, -120, -120, W + 240, H + 240);
  }

  const T = [];
  /* a near object, out of focus: painted small once, stamped large, popping in and floating */
  function blurred(g, x, y, size, key, t, fn) {
    const p = back(t / 0.55); if (!p) return; let c = sprites.get(key);
    if (!c) { c = canvas(size / 4, size / 4); const k = c.getContext("2d"); k.setTransform(0.25, 0, 0, 0.25, size / 8, size / 8); fn(k); sprites.set(key, c); }
    g.save(); g.translate(x, y + 9 * Math.sin(t * 2.3)); g.scale(p, p); g.drawImage(c, -size / 2, -size / 2, size, size); g.restore();
  }
  const cards = new WeakMap();
  function drawCard(g, img, tilt) {
    let c = img && cards.get(img);
    if (!c) { c = canvas(360, 440); const k = c.getContext("2d"); k.translate(180, 220); byId("rw-card").draw(k, 0, { img, tilt: 0 }); if (img && (!img.tagName || img.tagName !== "VIDEO" || img.readyState >= 2)) cards.set(img, c); }
    g.rotate(tilt); g.drawImage(c, -180, -220);
  }
  function dots() {
    if (cache.dots) return cache.dots; const c = canvas(W + 80, 1520), g = c.getContext("2d"); g.fillStyle = "rgba(255,220,180,.13)";
    for (let y = 120; y < 1500; y += 22) for (let x = ((y / 22) % 2) * 11; x < W + 80; x += 22) { g.beginPath(); g.arc(x, y, 2.6 * (1 - Math.abs(y - 800) / 800), 0, TAU); g.fill(); }
    return (cache.dots = c);
  }
  T.push({ id: "rewind", en: "Year rewind", ar: "شريط السنة", elements: ["rw-year", "rw-label", "rw-note", "rw-stat", "rw-scribble", "rw-card", "caption"],
    draw(g, t, d) {
      const C = cam(t, d.dur), o = { ar: d.ar, edit: d.edit }, [accent, deep, warm, paper] = d.pal || ["#ffc63a", "#5a2c17", "#b0622c", "#f1ece0"];
      const who = (i, w) => (d.person ? d.person(g, i, w) : person(g, d.people[i], w, "torn"));
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#14100e"); bg.addColorStop(0.45, deep); bg.addColorStop(0.8, warm); bg.addColorStop(1, "#1c0f0a"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      layer(g, C, 0.15, () => { g.save(); g.globalAlpha = 0.6; [[120, 800, -0.14], [380, 900, 0.09], [700, 830, -0.06], [990, 790, 0.13], [90, 1180, 0.1], [960, 1210, -0.12], [330, 560, 0.05], [800, 530, -0.09]].forEach(([x, y, r], i) => at(g, x, y, 1, () => drawCard(g, d.pics[i % d.pics.length], r))); g.restore();
        g.drawImage(dots(), -40, 0); });
      const top = g.createLinearGradient(0, 0, 0, 760); top.addColorStop(0, "rgba(10,8,7,.92)"); top.addColorStop(1, "rgba(10,8,7,0)"); g.fillStyle = top; g.fillRect(0, 0, W, 760);
      layer(g, C, 0.45, () => { at(g, 540, 360, 1, () => use(g, "rw-year", t, { ...o, paper })); at(g, 500, 610, 1, () => use(g, "rw-label", t - 1.1, { ...o, accent })); });
      layer(g, C, 0.7, () => at(g, 540, 1650 + (1 - back((t - 0.5) / 0.7)) * 900, 1, () => who(0, 740)));
      layer(g, C, 0.85, () => { at(g, 195, 760, 1, () => use(g, "rw-note", t - 1.5, { ...o, dir: 1 })); at(g, 855, 760, 1, () => use(g, "rw-note", t - 1.8, { ...o, dir: -1, text: "new|chapter", text_ar: "القادم|أجمل" })); at(g, 835, 1010, 0.82, () => use(g, "rw-scribble", t - 2.2, o)); at(g, 205, 1060, 0.78, () => use(g, "rw-stat", t - 2.0, { ...o, accent, text: "60+|days of ideas", text_ar: "+٦٠|يوم من الأفكار" })); });
      layer(g, C, 1.15, () => { at(g, 190 - (1 - out((t - 0.85) / 0.6)) * 600, 1990, 1, () => who(1, 510)); at(g, 905 + (1 - out((t - 1.05) / 0.6)) * 600, 1990, 1, () => who(2, 540)); });
      bottomFade(g, "#140a06", 1520);
      layer(g, C, 1.3, () => { at(g, 540, 1330, 0.92, () => use(g, "rw-stat", t - 2.4, { ...o, accent })); if (!d.caption?.(g)) at(g, 540, 1735, 1, () => use(g, "caption", t - 2.1, o)); });
      finish(g, t, 0.55);
    } });
  T.push({ id: "howto", en: "How to (camera)", ar: "كيف تصوّر", elements: ["rec-frame", "rec-badge", "rec-title", "q-3d", "spark", "rec-sub", "brand"],
    draw(g, t, d) {
      const C = cam(t, d.dur), o = { ar: d.ar, edit: d.edit };
      g.fillStyle = "#06131a"; g.fillRect(0, 0, W, H);
      layer(g, C, 0.12, () => {
        for (let i = -2; i < 24; i++) { const x = i * 52 + Math.sin(t * 0.8 + i) * 5, gr = g.createLinearGradient(x, 0, x + 52, 0), k = 0.4 + 0.6 * rnd(i + 2); gr.addColorStop(0, "rgba(10,52,70,.9)"); gr.addColorStop(0.5, `rgba(${30 * k},${150 * k},${178 * k},.95)`); gr.addColorStop(1, "rgba(8,38,54,.9)"); g.fillStyle = gr; g.fillRect(x, -60, 53, H + 120); }
        const spot = g.createRadialGradient(610, 900, 60, 610, 900, 820); spot.addColorStop(0, "rgba(130,230,240,.55)"); spot.addColorStop(1, "rgba(4,14,20,0)"); g.fillStyle = spot; g.fillRect(-60, -60, W + 120, H + 120);
      });
      const top = g.createLinearGradient(0, 0, 0, 800); top.addColorStop(0, "rgba(3,8,11,.95)"); top.addColorStop(1, "rgba(3,8,11,0)"); g.fillStyle = top; g.fillRect(0, 0, W, 800);
      layer(g, C, 0.35, () => at(g, 870, 960, 1, () => use(g, "q-3d", t - 1.3, { ar: d.ar, size: 390, rot: 0.14 })));
      layer(g, C, 0.65, () => at(g, 540, 2020 + (1 - out((t - 0.2) / 0.7)) * 800, 1, () => (d.person ? d.person(g, "p3", 1010, "sketch", t) : person(g, d.people[0], 1010, "sketch", t))));
      layer(g, C, 0.5, () => at(g, 540, 620, 1, () => use(g, "rec-title", t - 0.7, o)));
      bottomFade(g, "#03090c", 1330);
      layer(g, C, 1.0, () => { at(g, 180, 1150, 1, () => use(g, "q-3d", t - 1.55, { ar: d.ar, size: 300, rot: -0.2 })); at(g, 150, 900, 1, () => use(g, "spark", t - 1.9, o)); at(g, 900, 300, 1, () => use(g, "q-3d", t - 1.8, { ar: d.ar, size: 140, rot: 0.25 })); });
      layer(g, C, 1.5, () => blurred(g, 885, 1400, 420, "fq" + d.ar, t - 2.05, (k) => use(k, "q-3d", 9, { ar: d.ar, size: 230, rot: 0.1 })));
      layer(g, C, 0.9, () => { if (d.caption?.(g)) return; at(g, 540, 1585, 1, () => use(g, "rec-sub", t - 1.9, o)); at(g, 540, 1765, 0.9, () => use(g, "brand", t - 2.5, o)); });
      g.fillStyle = "rgba(0,0,0,.2)"; for (let y = 0; y < H; y += 9) g.fillRect(0, y, W, 3);
      layer(g, C, 0.2, () => { at(g, 540, 960, 1, () => use(g, "rec-frame", t, o)); at(g, 540, 200, 1, () => use(g, "rec-badge", t - 0.3, o)); });
      finish(g, t, 0.6);
    } });
  T.push({ id: "warning", en: "Warning", ar: "تحذير", elements: ["wr-brush", "wr-big", "wr-strip", "warn-3d", "x-3d", "tape", "tag", "cross"],
    draw(g, t, d) {
      const C = cam(t, d.dur), o = { ar: d.ar, edit: d.edit };
      g.fillStyle = "#1a0b07"; g.fillRect(0, 0, W, H);
      layer(g, C, 0.12, () => {
        const sky = g.createRadialGradient(780, 850, 40, 600, 1000, 1100); sky.addColorStop(0, "#ffb060"); sky.addColorStop(0.3, "#b0481c"); sky.addColorStop(1, "#1a0905"); g.fillStyle = sky; g.fillRect(-60, -60, W + 120, H + 120);
        soft(g, 5, (k) => { for (let i = 0; i < 14; i++) { const left = i % 2 === 0, w = 70 + rnd(i) * 90, x = left ? rnd(i + 3) * 330 - 60 : W - rnd(i + 4) * 330, y = 520 + rnd(i + 8) * 500; k.fillStyle = `rgba(30,9,5,${0.5 + rnd(i + 2) * 0.35})`; k.fillRect(x, y, w, H); for (let n = 0; n < 9; n++) { k.fillStyle = "rgba(255,170,80,.55)"; k.fillRect(x + 14, y + 40 + n * 82, 16, 26); } } }, "city");
        g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(255,190,110,.06)"; g.beginPath(); g.moveTo(1180, 380); g.lineTo(150 + i * 190 + Math.sin(t + i) * 40, H); g.lineTo(240 + i * 190 + Math.sin(t + i) * 40, H); g.fill(); } g.restore();
      });
      const top = g.createLinearGradient(0, 0, 0, 820); top.addColorStop(0, "rgba(14,6,4,.97)"); top.addColorStop(1, "rgba(14,6,4,0)"); g.fillStyle = top; g.fillRect(0, 0, W, 820);
      layer(g, C, 0.35, () => { at(g, 860, 1010, 1, () => use(g, "tape", t - 0.6, { angle: -0.62, len: 900, dir: -1 })); at(g, 200, 1290, 1, () => use(g, "tape", t - 0.75, { angle: -0.62, len: 800, dir: 1 })); });
      layer(g, C, 0.5, () => { at(g, 540, 505, 1, () => use(g, "wr-big", t - 0.75, o)); at(g, 530, 275, 1, () => use(g, "wr-brush", t - 0.35, o)); at(g, 560, 725, 1, () => use(g, "wr-strip", t - 1.25, o)); at(g, 895, 250, 1, () => use(g, "cross", t - 1.5, o)); });
      layer(g, C, 0.75, () => at(g, 540, 1975 + (1 - out((t - 0.15) / 0.7)) * 800, 1, () => (d.person ? d.person(g, "p4", 930, "glow", t) : person(g, d.people[0], 930, "glow"))));
      bottomFade(g, "#220a08", 1400);
      layer(g, C, 0.95, () => { at(g, 140, 420, 1, () => use(g, "warn-3d", t - 1.55, { size: 200, rot: -0.2 })); at(g, 865, 870, 1, () => use(g, "x-3d", t - 1.75, { size: 250 })); at(g, 180, 1130, 1, () => use(g, "x-3d", t - 1.95, { size: 165 })); at(g, 165, 940, 1, () => use(g, "tag", t - 2.1, o)); at(g, 900, 1180, 1, () => use(g, "tag", t - 2.35, { ...o, text: "ECHO|FAIL", text_ar: "صدى|مزعج" })); });
      layer(g, C, 1.1, () => d.caption?.(g) || at(g, 540, 1665, 1, () => use(g, "caption", t - 2.2, { ...o, text: "SOUND MATTERS MORE|THAN YOU THINK", text_ar: "الصوت أهم|مما تتوقع" })));
      layer(g, C, 1.55, () => { at(g, 120, 1850, 1.15, () => use(g, "tape", t - 1.0, { angle: 0.42, len: 900, dir: 1 })); blurred(g, 955, 1800, 720, "ft", t - 1.9, (k) => use(k, "warn-3d", 9, { size: 420, rot: 0.3 })); });
      finish(g, t, 0.5);
    } });

  async function fonts(base, ver = "") {
    const f = (name, file, weight) => new FontFace(name, `url(${base}${file})`, { weight: String(weight) }).load().then((x) => document.fonts.add(x));
    const face = (name, pkg, sub, w) => f(name, `${pkg}${ver}/files/${pkg}-${sub}-${w}-normal.woff2`, w);
    await Promise.all([face("PAnton", "anton", "latin", 400), face("PArchivo", "archivo-black", "latin", 400), face("PCaveat", "caveat", "latin", 700), face("PMarker", "permanent-marker", "latin", 400), face("PInter", "inter", "latin", 700),
      face("PCairo", "cairo", "arabic", 900), face("PLalezar", "lalezar", "arabic", 400), face("PRuqaa", "aref-ruqaa", "arabic", 700)]);
  }
  window.POSTERS = { W, H, fonts, elements: E, templates: T, use, person };
})();
