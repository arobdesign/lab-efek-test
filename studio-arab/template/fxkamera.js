/* Studio Arab: "Kamera Hidup" template. Six camera moves (from @dawevision's "My 6 Camera Moves") as clips
   with kinetic words behind the person, hand-drawn lines and a paint-burst transition. The words are written
   by the AI from what is said (video) or what is seen (photo), and stay editable in the clip. */
(function () {
  if (!window.__saFx) return;
  function cl(x) { return Math.max(0, Math.min(1, x)); }
  function ease(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function W(a) { return a.canvas.width; }
  function H(a) { return a.canvas.height; }
  var ARX = /[\u0590-\u08FF]/;
  if (window.FontFace) [700, 800].forEach(function (w) {
    try { new FontFace("KmSyne", "url(https://cdn.jsdelivr.net/npm/@fontsource/syne/files/syne-latin-" + w + "-normal.woff2)", { weight: String(w) }).load().then(function (f) { document.fonts.add(f); if (window.__saRedraw) window.__saRedraw(); }, function () {}); } catch (er) {}
  });
  function font(px, s) { return "800 " + px + "px " + (ARX.test(s) ? "Cairo, 'IBM Plex Sans Arabic'" : "KmSyne, Unbounded, Montserrat") + ", sans-serif"; }
  var CYAN = ["#63e0ee", "#1690ad"], RED = ["#ff5148", "#b30f14"], WHITE = ["#ffffff", "#e6ebef"];
  function parts(e, def) { var p = String(e.text || def).split("|").map(function (s) { return s.trim(); }); var d = def.split("|"); return d.map(function (x, i) { return p[i] || x; }); }
  function out(e) { return cl((e.d - e.t) / 0.25); }

  // words fly in with motion blur (letter by letter; Arabic word by word, so the letters stay joined)
  function txt(a, s, x, y, px, col, t, t0, o) {
    o = o || {}; if (t < t0 || !s) return;
    var rtl = ARX.test(s); a.save(); a.translate(x, y); a.rotate(o.rot || 0); a.textBaseline = "middle"; a.textAlign = "center"; a.direction = rtl ? "rtl" : "ltr";
    a.font = font(px, s); var max = o.max || W(a) * 0.92, wid = a.measureText(s).width; if (wid > max) { px = px * max / wid; a.font = font(px, s); }
    var bits = rtl ? s.split(/\s+/) : Array.from(s), sp = rtl ? a.measureText(" ").width : (o.track || 0) * px;
    var ws = bits.map(function (c) { return a.measureText(c).width + sp; }), total = ws.reduce(function (m, v) { return m + v; }, 0); if (rtl) total -= sp;
    var cx = rtl ? total / 2 : -total / 2, gr = a.createLinearGradient(0, -px / 2, 0, px / 2); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
    var alpha = a.globalAlpha;
    bits.forEach(function (c, i) {
      var p = cl((t - t0 - i * (rtl ? 0.11 : 0.028)) / 0.3), k = 1 - Math.pow(1 - p, 3), w = ws[i] - sp, lx = rtl ? cx - w / 2 : cx + ws[i] / 2, ly = 0, r = 0;
      cx += rtl ? -ws[i] : ws[i]; if (p <= 0) return;
      if (o.arc) { var R = o.arc * W(a), th = lx / R; lx = Math.sin(th) * R; ly = (1 - Math.cos(th)) * R; r = th; }
      for (var b = p < 1 ? 4 : 0; b >= 0; b--) {
        a.save(); a.translate(lx + (1 - k) * px * 0.8 + b * (1 - p) * px * 0.14, ly); a.rotate(r); a.globalAlpha = alpha * (b ? 0.15 : Math.min(1, p * 1.8));
        a.shadowColor = "rgba(0,0,0,.55)"; a.shadowBlur = b ? 0 : px * 0.18; a.shadowOffsetY = b ? 0 : px * 0.04; a.fillStyle = gr; a.fillText(c, 0, 0); a.restore();
      }
    });
    a.restore();
  }
  function stroke(a, pts, t, t0, dur, head) {
    var p = cl((t - t0) / (dur || 0.45)); if (p <= 0) return; var n = (pts.length - 1) * p, lw = Math.max(2, W(a) * 0.004);
    a.save(); a.strokeStyle = "rgba(255,255,255,.92)"; a.lineWidth = lw; a.lineCap = "round"; a.lineJoin = "round"; a.beginPath(); a.moveTo(pts[0][0], pts[0][1]); var end = pts[0], from = pts[0];
    for (var i = 1; i <= Math.ceil(n); i++) { var k = Math.min(1, n - (i - 1)), A = pts[i - 1], B = pts[i]; end = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; from = A; a.lineTo(end[0], end[1]); }
    a.stroke();
    if (head && p >= 0.99) { var an = Math.atan2(end[1] - from[1], end[0] - from[0]); a.beginPath(); [-1, 1].forEach(function (s) { a.moveTo(end[0], end[1]); a.lineTo(end[0] - Math.cos(an + s * 0.5) * lw * 5, end[1] - Math.sin(an + s * 0.5) * lw * 5); }); a.stroke(); }
    a.restore();
  }
  function curve(x0, y0, cx, cy, x1, y1) { var r = []; for (var i = 0; i <= 24; i++) { var u = i / 24, v = 1 - u; r.push([v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1]); } return r; }
  function loop(cx, cy, rx, ry) { var r = []; for (var i = 0; i <= 48; i++) { var an = -2.6 + i / 48 * 6.9; r.push([cx + Math.cos(an) * rx * (1 + i * 0.0012), cy + Math.sin(an) * ry]); } return r; }
  // where the big word goes: behind the head with a person cutout, above it without one
  function titleY(a, e, px) { var h = H(a), hd = e.head; return Math.max(px * 0.62 + h * 0.03, hd.y - hd.r * (e.cut ? 1.6 : 1.9) - (e.cut ? 0 : px * 0.4)); }
  function unit(a) { return Math.min(W(a), H(a)); }
  function big(a, e, word, col, o) { var px = unit(a) * (o && o.size || 0.25); a.save(); a.globalAlpha *= out(e); txt(a, word, W(a) / 2, titleY(a, e, px), px, col, e.t, 0.12, o); a.restore(); }
  // the rest of the sentence, under the chin, in two sizes
  function sentence(a, e, s, t0) {
    if (!s) return; var w = s.split(/\s+/), mid = Math.ceil(w.length / 2), A = w.slice(0, mid).join(" "), B = w.slice(mid).join(" "), u = unit(a), h = H(a);
    var y = Math.min(h * 0.74, Math.max(h * 0.56, e.head.y + e.head.r * 2.6));
    a.save(); a.globalAlpha *= out(e); txt(a, A, W(a) / 2, y, u * 0.062, WHITE, e.t, t0, { max: W(a) * 0.8 }); if (B) txt(a, B, W(a) / 2, y + u * 0.1, u * 0.095, WHITE, e.t, t0 + 0.3, { max: W(a) * 0.8 }); a.restore();
    return y;
  }

  var SNAP = null;
  function snap(a) { var c = SNAP || (SNAP = document.createElement("canvas")); if (c.width !== W(a) || c.height !== H(a)) { c.width = W(a); c.height = H(a); } var g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); g.drawImage(a.canvas, 0, 0); return c; }
  var list = [];
  function add(o) { o.tpl = "kamera"; o.tag = o.tag || "KAMERA HIDUP"; list.push(o); }
  var BIG = '"KATA BESAR|sisa kalimatnya": 1 kata kunci pendek (maks 8 huruf) dari ucapannya, lalu |, lalu 2-6 kata lanjutan kalimat itu, dalam bahasa video';

  add({ id: "km-hook", name: "Hidup: hook raksasa", desc: "Pembuka: kalimat kecil di atas dan satu kata MERAH raksasa di belakang orang, kamera maju pelan. Pakai di detik pertama", dur: 3, sfx: "boom",
    text: "Your video ISN'T|BORING", text_ar: "فيديوك مو|ممل", text_en: "Your video ISN'T|BORING", ai: '"kalimat kecil pembuka|SATU KATA BESAR": 2-4 kata lalu | lalu 1 kata paling nendang (maks 8 huruf), dari ucapannya, dalam bahasa video',
    cam: function (e) { return 1 + 0.1 * cl(e.t / e.d); },
    back: function (a, e) { var p = parts(e, this.text), px = unit(a) * 0.27, y = titleY(a, e, px); a.save(); a.globalAlpha *= out(e); txt(a, p[0], W(a) / 2, y - px * 0.68, unit(a) * 0.07, WHITE, e.t, 0.08); txt(a, p[1], W(a) / 2, y, px, RED, e.t, 0.55); a.restore(); },
    front: function (a, e) { var px = unit(a) * 0.27; a.save(); a.globalAlpha *= out(e); stroke(a, loop(W(a) / 2, titleY(a, e, px), W(a) * 0.45, px * 0.16), e.t, 1.1, 0.6); a.restore(); } });

  add({ id: "km-push", name: "Hidup: push in", desc: "Kamera maju pelan ke muka (medium ke close-up). Saat ingin penonton menyimak kalimat penting", dur: 3.5, sfx: "whoosh",
    text: "PUSH IN|when you want them to lean closer", text_ar: "ركّز|لما تبغاهم يقربون أكثر", ai: BIG,
    cam: function (e) { return 1 + 0.6 * (cl(e.t / e.d) * 0.85 + ease(e.t / e.d) * 0.15); },
    back: function (a, e) { big(a, e, parts(e, this.text)[0], CYAN); },
    front: function (a, e) { var w = W(a), h = H(a); sentence(a, e, parts(e, this.text)[1], 0.7);
      a.save(); a.globalAlpha *= out(e); [[0.06, 0.95, 0.2, 0.85], [0.94, 0.95, 0.8, 0.85]].forEach(function (p, i) { stroke(a, [[p[0] * w, p[1] * h], [p[2] * w, p[3] * h]], e.t, 0.3 + i * 0.15, 0.3, true); }); a.restore(); } });

  add({ id: "km-roll", name: "Hidup: roll", desc: "Kamera miring pelan sampai 12 derajat. Saat cerita mulai retak, ada masalah atau sesuatu terasa aneh", dur: 3.5, sfx: "riser",
    text: "ROLL|when something in the story feels off", text_ar: "غلط|لما شي في القصة ما يضبط", ai: BIG,
    back: function (a, e) { big(a, e, parts(e, this.text)[0], RED, { arc: 0.9, track: 0.06 }); },
    front: function (a, e) { var w = W(a), h = H(a); sentence(a, e, parts(e, this.text)[1], 0.6);
      var y = titleY(a, e, unit(a) * 0.25); a.save(); a.globalAlpha *= out(e); stroke(a, curve(w * 0.18, y - h * 0.02, w * 0.5, y - h * 0.16, w * 0.82, y - h * 0.02), e.t, 0.5, 0.6, true); a.restore(); },
    post: function (a, e) { var w = W(a), h = H(a), q = ease(e.t / e.d) * (1 - ease((e.t - e.d + 0.3) / 0.3)), ang = q * 12 * Math.PI / 180, r = Math.max(w / h, h / w), sc = Math.cos(ang) + Math.abs(Math.sin(ang)) * r;
      var s = snap(a); a.save(); a.setTransform(1, 0, 0, 1, 0, 0); a.translate(w / 2, h / 2); a.rotate(-ang); a.scale(sc, sc); a.drawImage(s, -w / 2, -h / 2); a.restore(); } });

  add({ id: "km-orbit", name: "Hidup: orbit", desc: "Kamera bergeser melengkung dan cincin teks berputar mengelilingi orang. Saat membahas tempat, suasana, atau 'dunia' di sekitarnya", dur: 3.5, sfx: "whoosh",
    text: "ORBIT|to show there's a world around you", text_ar: "حولك|فيه عالم كامل حواليك", ai: BIG,
    cam: function () { return 1.14; },
    drift: function (e) { return [Math.sin((cl(e.t / e.d) - 0.5) * 2.2) * 0.045 * 1000 * (e.head.r / 150), 0]; },
    back: function (a, e) { big(a, e, parts(e, this.text)[0], CYAN, { arc: 1.6, track: 0.08 }); ring(a, e, parts(e, this.text)[0], false); },
    front: function (a, e) { ring(a, e, parts(e, this.text)[0], true); sentence(a, e, parts(e, this.text)[1], 0.7); } });
  function ring(a, e, word, front) {
    var cx = e.head.x, cy = e.head.y + e.head.r * 2.3, rx = Math.min(W(a) * 0.44, e.head.r * 3.4), ry = e.head.r * 0.75, spin = e.t * 1.5;
    a.save(); a.globalAlpha *= out(e) * ease(e.t / 0.4); a.strokeStyle = "rgba(255,255,255,.85)"; a.lineWidth = Math.max(2, W(a) * 0.004); a.lineCap = "round";
    a.beginPath(); if (front) a.ellipse(cx, cy, rx, ry, -0.08, 0, Math.PI); else a.ellipse(cx, cy, rx, ry, -0.08, Math.PI, Math.PI * 2); a.stroke();
    for (var i = 0; i < 3; i++) { var an = spin + i * 2.094, s = Math.sin(an); if ((s > 0) !== front) continue; a.fillStyle = "#63e0ee"; a.beginPath(); a.arc(cx + Math.cos(an) * rx, cy + s * ry - Math.cos(an) * rx * 0.08, W(a) * 0.011, 0, 7); a.fill(); }
    a.restore();
  }

  add({ id: "km-pull", name: "Hidup: pull out", desc: "Kamera mundur dari close-up, pelan lalu agak cepat. Saat ada pengungkapan atau kenyataan sebenarnya", dur: 3.5, sfx: "whoosh",
    text: "REVEAL|where you really are", text_ar: "الحقيقة|وين أنت فعلاً", ai: BIG,
    cam: function (e) { var u = cl(e.t / e.d); return 1.75 - 0.75 * (u * 0.35 + u * u * 0.65); },
    back: function (a, e) { big(a, e, parts(e, this.text)[0], CYAN, { arc: 0.8 }); },
    front: function (a, e) { var hd = e.head, r = hd.r; sentence(a, e, parts(e, this.text)[1], 0.7);
      a.save(); a.globalAlpha *= out(e); [[-1, -0.5], [1, -0.5], [-1, 0.6], [1, 0.6]].forEach(function (d) { stroke(a, [[hd.x + d[0] * r * 1.35, hd.y + d[1] * r * 1.1], [hd.x + d[0] * r * 2.1, hd.y + d[1] * r * 1.7]], e.t, 0.6, 0.3, true); }); a.restore(); } });

  add({ id: "km-slide", name: "Hidup: slide", desc: "Kamera geser dari balik benda gelap buram dekat lensa. Saat gambar perlu terasa punya kedalaman atau mengenalkan hal baru", dur: 3.2, sfx: "whoosh",
    text: "SLIDE|to give it depth", text_ar: "عمق|خلّها تحس بالعمق", ai: BIG,
    cam: function () { return 1.16; },
    drift: function (e) { var u = cl(e.t / e.d); return [(0.5 - (u * 0.85 + ease(u) * 0.15)) * e.head.r * 0.8, 0]; },
    back: function (a, e) { big(a, e, parts(e, this.text)[0], CYAN, { track: 0.05 }); },
    front: function (a, e) { var w = W(a), h = H(a), u = cl(e.t / e.d); sentence(a, e, parts(e, this.text)[1], 0.8);
      var x = -u * w * 1.25 + w * 0.02; if (x + w * 0.62 > 0) { a.save(); var g = a.createLinearGradient(x, 0, x + w * 0.62, 0); g.addColorStop(0, "rgba(6,8,10,.98)"); g.addColorStop(0.72, "rgba(6,8,10,.95)"); g.addColorStop(1, "rgba(6,8,10,0)"); a.fillStyle = g; a.fillRect(x - w, 0, w * 1.62, h); a.restore(); } } });

  add({ id: "km-rise", name: "Hidup: rise", desc: "Kamera naik pelan lalu berhenti lembut. Penutup yang tenang, saat cerita atau pembahasan selesai", dur: 3.2, sfx: "chime",
    text: "RISE|to leave them thinking", text_ar: "وبس|خلّهم يفكرون فيها", ai: BIG,
    cam: function (e) { return 1.28 - 0.26 * (1 - Math.pow(1 - cl(e.t / e.d), 2.4)); },
    drift: function (e) { return [0, (1 - Math.pow(1 - cl(e.t / e.d), 2.4) - 0.5) * e.head.r * 0.7]; },
    back: function (a, e) { big(a, e, parts(e, this.text)[0], CYAN, { track: 0.08 }); },
    front: function (a, e) { var w = W(a), h = H(a); sentence(a, e, parts(e, this.text)[1], 0.7); a.save(); a.globalAlpha *= out(e); stroke(a, [[w * 0.07, h * 0.68], [w * 0.07, h * 0.42]], e.t, 0.4, 0.9, true); a.restore(); } });

  add({ id: "km-cta", name: "Hidup: ajakan komentar", desc: "Penutup ajakan: COMMENT, satu kata kunci besar, lalu apa yang akan dikirim", dur: 3, sfx: "pop",
    text: "COMMENT|MOVE|and I'll send it to you", text_ar: "اكتب|حركة|وأرسلها لك", ai: '"ajakan|KATA KUNCI|janji singkat", contoh "COMMENT|MOVE|and I\'ll send it to you", dalam bahasa video. Hanya kalau dia mengajak komentar, follow, atau penutup',
    cam: function (e) { return 1 + 0.08 * cl(e.t / e.d); },
    front: function (a, e) { var p = parts(e, this.text), w = W(a), h = H(a), u = unit(a), y = h * 0.64; a.save(); a.globalAlpha *= out(e);
      txt(a, p[0], w / 2, y, u * 0.085, WHITE, e.t, 0.1, { rot: -0.05 }); txt(a, "“" + p[1] + "”", w / 2, y + u * 0.15, u * 0.17, CYAN, e.t, 0.4, { rot: -0.05 }); txt(a, p[2], w / 2, y + u * 0.28, u * 0.055, WHITE, e.t, 0.85);
      stroke(a, curve(w * 0.12, y - u * 0.05, w * 0.04, y + u * 0.14, w * 0.18, y + u * 0.2), e.t, 1, 0.45, true); a.restore(); } });

  add({ id: "km-burst", tag: "TRANSISI", name: "Hidup: pecahan cat", desc: "Transisi: serpihan cat meledak dari tengah. Di pergantian topik", dur: 0.6, sfx: "whoosh", text: "",
    post: function (a, e) {
      var w = W(a), h = H(a), k = Math.sin(cl(e.t / e.d) * Math.PI), p = cl(e.t / e.d), m = Math.max(w, h);
      function R(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
      a.save(); a.setTransform(1, 0, 0, 1, 0, 0); var C = ["#63e0ee", "#ff7a2a", "#ffffff", "#0b0d10"];
      for (var i = 0; i < 90; i++) { var an = R(i) * 6.283, d = R(i * 3) * m * 0.5 * (0.3 + p), r = k * m * (0.02 + R(i * 7) * 0.09); a.fillStyle = C[i % 4]; a.globalAlpha = k * (0.55 + R(i * 5) * 0.45); a.beginPath();
        for (var j = 0; j < 7; j++) { var b = an + j * 0.898, rr = r * (j % 2 ? 0.25 : 0.7 + R(i + j)); a.lineTo(w / 2 + Math.cos(an) * d + Math.cos(b) * rr, h / 2 + Math.sin(an) * d + Math.sin(b) * rr); } a.fill(); }
      a.lineCap = "round"; for (var q = 0; q < 220; q++) { var t = R(q + 9) * 6.283, s = m * (0.04 + R(q * 5) * 0.35 + p * 0.3), len = m * 0.07 * R(q * 9) * k; a.strokeStyle = C[q % 4]; a.globalAlpha = k * 0.8; a.lineWidth = 1 + R(q * 13) * w * 0.004; a.beginPath(); a.moveTo(w / 2 + Math.cos(t) * s, h / 2 + Math.sin(t) * s); a.lineTo(w / 2 + Math.cos(t) * (s + len), h / 2 + Math.sin(t) * (s + len)); a.stroke(); }
      a.restore(); } });

  window.__saFx = window.__saFx.concat(list);
  var gt = window.__saGt = window.__saGt || {};
  list.forEach(function (o) { gt[o.id] = o.ai || "kosongkan"; });

  var TPL = { id: "kamera-hidup", name: "Kamera Hidup", desc: "6 gerakan kamera sinematik dengan kata raksasa di belakang orang, coretan tangan, dan transisi pecahan cat. Teksnya ditulis AI dari omonganmu.",
    base: [], fx: list.map(function (o) { return o.id; }), cap: "bersih",
    demo: [["km-hook", 0, 3], ["km-burst", 2.75, 3.35], ["km-push", 3.1, 6.6], ["km-burst", 6.35, 6.95], ["km-roll", 6.7, 10.2], ["km-orbit", 10.2, 13.7], ["km-burst", 13.45, 14.05], ["km-pull", 13.8, 17.3], ["km-slide", 17.3, 20.5], ["km-rise", 20.5, 23.7], ["km-cta", 23.7, 26.7]] };
  window.__saTplX = [TPL];
  var EN = { "Kamera Hidup": "Living Camera", "Hidup: hook raksasa": "Living: giant hook", "Hidup: push in": "Living: push in", "Hidup: roll": "Living: roll", "Hidup: orbit": "Living: orbit", "Hidup: pull out": "Living: pull out", "Hidup: slide": "Living: slide", "Hidup: rise": "Living: rise", "Hidup: ajakan komentar": "Living: comment call", "Hidup: pecahan cat": "Living: paint burst" };
  var AR = { "Kamera Hidup": "الكاميرا الحية", "Hidup: hook raksasa": "حية: عنوان عملاق", "Hidup: push in": "حية: اقتراب", "Hidup: roll": "حية: ميلان", "Hidup: orbit": "حية: دوران", "Hidup: pull out": "حية: ابتعاد", "Hidup: slide": "حية: انزلاق", "Hidup: rise": "حية: ارتفاع", "Hidup: ajakan komentar": "حية: دعوة للتعليق", "Hidup: pecahan cat": "حية: انفجار طلاء" };
  EN[TPL.desc] = "Six cinematic camera moves with giant words behind the person, hand-drawn lines and paint-burst transitions. AI writes the words from your speech.";
  AR[TPL.desc] = "ست حركات كاميرا سينمائية مع كلمات عملاقة خلف الشخص ورسومات يدوية. الذكاء الاصطناعي يكتب النص من كلامك.";
  var be0 = window.__saBe; window.__saBe = function (Be) { if (be0) be0(Be); for (var k in EN) { if (Be.en) Be.en[k] = EN[k]; if (Be.ar) Be.ar[k] = AR[k]; } };

  // ---------- a photo as the source: it becomes an 8s clip, and the AI writes the words from what it sees ----------
  var LB = { id: ["Upload 1 foto", "Jadi video 8 detik dengan gerakan kamera dan teks dari AI", "Membuat video dari foto…", "Jadi! Teksnya bisa diedit di timeline.", "Gagal memakai foto ini"], en: ["Upload 1 photo", "Becomes an 8s video with camera moves and AI text", "Making a video from your photo…", "Done! Edit the words in the timeline.", "Could not use this photo"], ar: ["ارفع صورة", "تصير فيديو ٨ ثواني بحركة كاميرا ونص من الذكاء", "نحوّل الصورة إلى فيديو…", "جاهز! عدّل النص من الخط الزمني.", "تعذّر استخدام الصورة"] };
  function L() { return LB[document.documentElement.lang] || LB.id; }
  var waiting = {}, seq = 0;
  addEventListener("message", function (ev) { var d = ev.data || {}; if (d.type === "fx-asr-res" && waiting[d.id]) { waiting[d.id](d); delete waiting[d.id]; } });
  function askPhoto(buf, mime) {
    return new Promise(function (res) {
      if (window.parent === window) return res(null);
      var id = "km" + (++seq); waiting[id] = function (d) { res(d.data || null); }; setTimeout(function () { if (waiting[id]) { delete waiting[id]; res(null); } }, 60000);
      var lang = { ar: "Arab (dialek Saudi)", en: "English" }[document.documentElement.lang] || "Indonesia";
      var str = { type: "STRING" }, prompt = "Lihat foto ini. Tulis teks untuk video pendek 8 detik tentang foto ini, dalam bahasa " + lang + ". hook_kecil: 2-4 kata pembuka. hook_besar: 1 kata paling nendang (maks 8 huruf). kata: 1 kata kunci (maks 8 huruf). kalimat: 3-6 kata lanjutan.";
      parent.postMessage({ type: "fx-asr", id: id, wav: buf, mime: mime, prompt: prompt, schema: { type: "OBJECT", properties: { hook_kecil: str, hook_besar: str, kata: str, kalimat: str }, required: ["hook_kecil", "hook_besar", "kata", "kalimat"] } }, "*");
    });
  }
  function photoClip(img) {
    var land = img.width > img.height, c = document.createElement("canvas"); c.width = land ? 1280 : 720; c.height = land ? 720 : 1280;
    var g = c.getContext("2d"), s = Math.max(c.width / img.width, c.height / img.height);
    function paint() { g.drawImage(img, (c.width - img.width * s) / 2, (c.height - img.height * s) / 2, img.width * s, img.height * s); }
    paint();
    return new Promise(function (res, rej) {
      var mime = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].filter(function (m) { return window.MediaRecorder && MediaRecorder.isTypeSupported(m); })[0];
      if (!mime) return rej(new Error("MediaRecorder"));
      var rec = new MediaRecorder(c.captureStream(30), { mimeType: mime, videoBitsPerSecond: 8e6 }), data = [];
      rec.ondataavailable = function (e) { if (e.data.size) data.push(e.data); };
      rec.onstop = function () { var ext = mime.indexOf("mp4") > 0 ? "mp4" : "webm"; res({ file: new File(data, "foto." + ext, { type: mime.split(";")[0] }), aspect: land ? "16:9" : "9:16", canvas: c }); };
      rec.start(500); var iv = setInterval(paint, 33); setTimeout(function () { clearInterval(iv); rec.stop(); }, 8300);
    });
  }
  async function usePhoto(file, note) {
    if (!window.__saProj) return; note.textContent = L()[2];
    try {
      var img = await createImageBitmap(file), clip = await photoClip(img);
      var blob = await new Promise(function (r) { clip.canvas.toBlob(r, "image/jpeg", 0.85); });
      var ai = await askPhoto(await blob.arrayBuffer(), "image/jpeg");
      var lang = document.documentElement.lang, pick = function (o) { return (lang === "ar" && o.text_ar) || o.text; };
      var T = function (id, s, e, text) { var o = list.filter(function (x) { return x.id === id; })[0]; return { fx: id, start: s, end: e, text: text !== undefined ? text : pick(o) }; };
      var fx = [T("km-hook", 0, 2.8, ai ? ai.hook_kecil + "|" + ai.hook_besar : undefined), T("km-burst", 2.55, 3.15, ""), T("km-push", 2.9, 5.6, ai ? ai.kata + "|" + ai.kalimat : undefined), T("km-pull", 5.6, 8, ai ? ai.hook_besar + "|" + ai.kalimat : undefined)];
      await window.__saProj.set({ video: clip.file, aspect: clip.aspect, fx: fx, caps: { segs: [], on: false } });
      note.textContent = L()[3];
    } catch (er) { note.textContent = L()[4] + ": " + (er && er.message || er); }
  }
  function mount() {
    var pane = document.getElementById("p-media"), vid = document.getElementById("vid"); if (!pane || !vid || document.getElementById("kmPhoto")) return;
    var lab = vid.closest("label"), el = lab.cloneNode(true), inp = el.querySelector("input"), sp = el.querySelectorAll("span > *"), note = document.createElement("p"); note.className = "hint";
    inp.id = "kmPhoto"; inp.accept = "image/*"; if (sp.length > 1) { sp[0].textContent = L()[0]; sp[1].textContent = L()[1]; }
    inp.addEventListener("change", function () { var f = inp.files && inp.files[0]; inp.value = ""; if (f) usePhoto(f, note); });
    lab.after(el, note);
  }
  // the Templates page of the studio sends people here: show the Template tab, take their clip, apply Kamera Hidup
  var opening = false;
  addEventListener("message", function (ev) {
    var d = ev.data || {}, tab = document.getElementById("t-tpl"), vid = document.getElementById("vid");
    if (d.type !== "km-open" || ev.source !== window.parent || !window.__saProj || !tab || !vid) return;
    var use = function () { return document.querySelector('.tplc[data-t="kamera-hidup"] [data-use]'); };
    tab.click(); if (!use()) return;
    ev.source.postMessage({ type: "km-ack" }, "*");
    if (opening) return;
    var card = use().closest(".tplc"); card.scrollIntoView({ block: "nearest" });
    if (!d.file) return;
    opening = true;
    var old = document.getElementById("vid"), before = document.querySelector("video:not(#out)") && document.querySelector("video:not(#out)").src;
    var dt = new DataTransfer(); dt.items.add(d.file); old.files = dt.files; old.dispatchEvent(new Event("change", { bubbles: true }));
    var n = 0, iv = setInterval(function () {
      var v = document.querySelector("video:not(#out)"), ready = window.__saProj.has() && v && v.src !== before && v.readyState >= 2;
      if (!ready && ++n < 100) return;
      clearInterval(iv); opening = false;
      if (ready) setTimeout(function () { tab.click(); if (use()) use().click(); }, 800);
    }, 300);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else setTimeout(mount, 0);
})();
